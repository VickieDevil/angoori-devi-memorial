/**
 * Procedural शांत ध्वनि — WebAudio से बना हल्का तानपुरा-जैसा drone और मंदिर घंटी।
 * कोई बाहरी audio file या paid API नहीं।
 * यदि बाद में public/media/audio/ambient.mp3 जोड़ें, तो AMBIENT_FILE में path दें।
 */
const AMBIENT_FILE: string | null = null;

class AudioEngine {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  droneBus: GainNode | null = null;
  reverb: ConvolverNode | null = null;
  timer: number | null = null;
  muted = false;
  ducked = false;
  running = false;
  fileEl: HTMLAudioElement | null = null;

  /** user gesture के भीतर call करें */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
    } catch {
      return;
    }
    const ctx = this.ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    this.master.connect(ctx.destination);
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulse(3.2);
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    this.reverb.connect(wet).connect(this.master);
    this.droneBus = ctx.createGain();
    this.droneBus.gain.value = 0;
    this.droneBus.connect(this.master);
    this.droneBus.connect(this.reverb);
  }

  private impulse(sec: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * sec);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    return buf;
  }

  /** एक तार का pluck — filtered sawtooth, लंबा decay */
  private pluck(freq: number, when: number, vol: number) {
    const ctx = this.ctx!;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = 'sawtooth';
    o2.type = 'triangle';
    o1.frequency.value = freq;
    o2.frequency.value = freq * 1.0016;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = 0.7;
    f.frequency.setValueAtTime(1400, when);
    f.frequency.exponentialRampToValueAtTime(380, when + 4.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(vol, when + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 6);
    o1.connect(f);
    o2.connect(f);
    f.connect(g).connect(this.droneBus!);
    o1.start(when);
    o2.start(when);
    o1.stop(when + 6.2);
    o2.stop(when + 6.2);
  }

  startAmbient() {
    if (!this.ctx || this.running) return;
    this.running = true;
    if (AMBIENT_FILE) {
      this.fileEl = new Audio(AMBIENT_FILE);
      this.fileEl.loop = true;
      this.fileEl.volume = 0.35;
      void this.fileEl.play().catch(() => undefined);
      return;
    }
    const ctx = this.ctx;
    // Sa = C#3 (138.6Hz) — शांत, गहरा स्वर
    const sa = 138.59;
    const pattern = [sa * 1.5 / 2, sa, sa, sa / 2]; // Pa, Sa, Sa, Sa(मन्द्र)
    let step = 0;
    let next = ctx.currentTime + 0.1;
    const tick = () => {
      if (!this.ctx) return;
      while (next < this.ctx.currentTime + 1.5) {
        this.pluck(pattern[step % 4], next, step % 4 === 3 ? 0.05 : 0.035);
        next += step % 4 === 3 ? 2.0 : 1.15;
        step++;
      }
    };
    tick();
    this.timer = window.setInterval(tick, 400);
    this.applyLevels();
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.fileEl) this.fileEl.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.15);
  }

  /** video चलते समय drone धीमा */
  duck(d: boolean) {
    this.ducked = d;
    this.applyLevels();
  }

  private applyLevels() {
    if (this.fileEl) this.fileEl.volume = this.ducked ? 0.05 : 0.35;
    if (!this.ctx || !this.droneBus) return;
    this.droneBus.gain.setTargetAtTime(this.ducked ? 0.08 : 0.55, this.ctx.currentTime, 0.6);
  }

  suspend(s: boolean) {
    if (!this.ctx) return;
    if (s) void this.ctx.suspend();
    else void this.ctx.resume();
    if (this.fileEl) {
      if (s) this.fileEl.pause();
      else void this.fileEl.play().catch(() => undefined);
    }
  }

  /** मंदिर घंटी — inharmonic partials */
  bell(vol = 0.18) {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + 0.01;
    const base = 554.4;
    [1, 2.76, 5.4, 8.93].forEach((r, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = base * r;
      const g = ctx.createGain();
      const v = vol / (i + 1.4);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6 / (1 + i * 0.6));
      o.connect(g);
      g.connect(this.master!);
      g.connect(this.reverb!);
      o.start(t);
      o.stop(t + 4);
    });
  }

  /** हल्की chime — पुष्प अर्पण */
  chime() {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    [0, 0.09, 0.2].forEach((d, i) => {
      const t = ctx.currentTime + d;
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = [1108.7, 1396.9, 1661.2][i];
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(g);
      g.connect(this.reverb!);
      g.connect(this.master!);
      o.start(t);
      o.stop(t + 1.8);
    });
  }

  stop() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
    this.running = false;
    this.fileEl?.pause();
    this.fileEl = null;
  }
}

export const audio = new AudioEngine();
