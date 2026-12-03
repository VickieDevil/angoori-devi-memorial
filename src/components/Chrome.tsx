import { Component, forwardRef, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { Icon } from './Icons';
import { CHAPTERS, type Scene } from '../lib/machine';
import { copyLink, openWhatsApp, shareNative } from '../lib/share';
import { MEMORIAL } from '../data/memorial';

/* ---------------- प्रकाश-आवरण (golden-white dissolve) ---------------- */

export interface VeilApi {
  /** प्रकाश में विलय */
  in: (dur?: number) => void;
  /** प्रकाश से प्रकट */
  out: (dur?: number) => void;
}

export const LightVeil = forwardRef<VeilApi>(function LightVeil(_, ref) {
  const el = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => ({
    in: (dur = 0.9) => {
      gsap.killTweensOf(el.current);
      gsap.to(el.current, { opacity: 1, duration: dur, ease: 'power2.in' });
    },
    out: (dur = 1.4) => {
      gsap.killTweensOf(el.current);
      gsap.to(el.current, { opacity: 0, duration: dur, ease: 'power2.out' });
    },
  }));
  return <div ref={el} className="light-veil" aria-hidden="true" />;
});

/* ---------------- Toast ---------------- */

export function Toast({ msg }: { msg: string }) {
  return (
    <div className={`toast ${msg ? 'show' : ''}`} role="status" aria-live="polite">
      {msg}
    </div>
  );
}

/* ---------------- ऊपरी नियंत्रण ---------------- */

interface TopProps {
  muted: boolean;
  paused: boolean;
  showReplay: boolean;
  onMute: () => void;
  onPause: () => void;
  onReplay: () => void;
  toast: (m: string) => void;
}

export function TopControls({ muted, paused, showReplay, onMute, onPause, onReplay, toast }: TopProps) {
  const [open, setOpen] = useState(false);
  const pop = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (pop.current && !pop.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('pointerdown', close);
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div className="top-controls">
      <button className="icon-btn" onClick={onMute} aria-label={muted ? 'ध्वनि चालू करें' : 'ध्वनि बंद करें'} title={muted ? 'ध्वनि चालू करें' : 'ध्वनि बंद करें'} aria-pressed={!muted}>
        <Icon name={muted ? 'soundOff' : 'soundOn'} />
      </button>
      <button className="icon-btn" onClick={onPause} aria-label={paused ? 'Animation पुनः चलाएँ' : 'Animation रोकें'} title={paused ? 'Animation पुनः चलाएँ' : 'Animation रोकें'} aria-pressed={paused}>
        <Icon name={paused ? 'play' : 'pause'} />
      </button>
      {showReplay && (
        <button className="icon-btn" onClick={onReplay} aria-label="यात्रा पुनः देखें" title="यात्रा पुनः देखें">
          <Icon name="replay" />
        </button>
      )}
      <div className="share-wrap" ref={pop}>
        <button className="icon-btn" onClick={() => setOpen((o) => !o)} aria-label="साझा करें" title="साझा करें" aria-expanded={open}>
          <Icon name="share" />
        </button>
        {open && (
          <div className="share-pop" role="menu">
            <p className="share-title">{MEMORIAL.name} — श्रद्धांजलि साझा करें</p>
            <button role="menuitem" className="btn btn-wa" onClick={() => { openWhatsApp(); setOpen(false); }}>
              <Icon name="whatsapp" /> WhatsApp पर भेजें
            </button>
            <button role="menuitem" className="btn btn-ghost" onClick={async () => { toast((await copyLink()) ? 'लिंक कॉपी हो गया' : 'लिंक कॉपी नहीं हो सका'); setOpen(false); }}>
              <Icon name="link" /> लिंक कॉपी करें
            </button>
            {'share' in navigator && (
              <button role="menuitem" className="btn btn-ghost" onClick={() => { void shareNative(); setOpen(false); }}>
                <Icon name="share" /> अन्य ऐप से भेजें
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- intro के दौरान ---------------- */

export function IntroControls({ onSkip, onCeremony }: { onSkip: () => void; onCeremony: () => void }) {
  return (
    <div className="intro-controls">
      <button className="chip" onClick={onSkip}>
        <Icon name="skip" size={16} /> परिचय छोड़ें
      </button>
      <button className="chip" onClick={onCeremony}>
        <Icon name="calendar" size={16} /> कार्यक्रम तुरंत देखें
      </button>
    </div>
  );
}

/* ---------------- अध्याय-पट्टी ---------------- */

export function ChapterBar({ scene, onGo, onPrev, onNext }: { scene: Scene; onGo: (s: Scene) => void; onPrev: () => void; onNext: () => void }) {
  const i = CHAPTERS.findIndex((c) => c.id === scene);
  if (i < 0) return null;
  return (
    <nav className="chapter-bar" aria-label="अध्याय">
      <button className="icon-btn" onClick={onPrev} disabled={i === 0} aria-label="पिछला अध्याय">
        <Icon name="left" />
      </button>
      <div className="chapter-mid">
        <span className="chapter-label">{CHAPTERS[i].label}</span>
        <span className="chapter-dots">
          {CHAPTERS.map((c, j) => (
            <button key={c.id} className={j === i ? 'on' : ''} onClick={() => onGo(c.id)} aria-label={c.label} aria-current={j === i ? 'step' : undefined} />
          ))}
        </span>
      </div>
      <button className="icon-btn icon-btn-next" onClick={onNext} disabled={i === CHAPTERS.length - 1} aria-label="अगला अध्याय">
        <Icon name="right" />
      </button>
    </nav>
  );
}

/* ---------------- WebGL न होने पर CSS लिफ़ाफ़ा ---------------- */

export function CssEnvelope({ opening }: { opening: boolean }) {
  return (
    <div className={`css-env ${opening ? 'opening' : ''}`} aria-hidden="true">
      <div className="css-env-letter">
        <span className="om">ॐ</span>
        <span>{MEMORIAL.name}</span>
      </div>
      <div className="css-env-body" />
      <div className="css-env-flap" />
      <div className="css-env-seal">ॐ</div>
    </div>
  );
}

/* ---------------- Error boundary (WebGL failure) ---------------- */

export class SafeBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
