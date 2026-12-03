import * as THREE from 'three';

/**
 * सभी decorative textures यहीं code से बनती हैं (original, procedural) —
 * कोई external image / paid asset नहीं।
 *
 * हर envelope surface के लिए दो canvas:
 *  - color  : कागज़ + सोने की नक्काशी
 *  - mask   : R = bump (उभार), G = roughness, B = metalness
 *             (three.js roughnessMap → G, metalnessMap → B, bumpMap → R)
 */

const FONT_SERIF = '"Tiro Devanagari Hindi", "Noto Serif Devanagari", serif';

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function goldGradient(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#80602a');
  g.addColorStop(0.22, '#e8d3a6');
  g.addColorStop(0.45, '#b98f3e');
  g.addColorStop(0.62, '#f3e3b9');
  g.addColorStop(0.82, '#a07a35');
  g.addColorStop(1, '#705331');
  return g;
}

type Path = (ctx: CanvasRenderingContext2D) => void;

/** एक ही path को color व mask दोनों canvas पर बनाता है */
class Dual {
  c: CanvasRenderingContext2D;
  m: CanvasRenderingContext2D;
  w: number;
  h: number;
  constructor(public color: HTMLCanvasElement, public mask: HTMLCanvasElement) {
    this.c = color.getContext('2d')!;
    this.m = mask.getContext('2d')!;
    this.w = color.width;
    this.h = color.height;
    // mask का आधार: बिना उभार, खुरदरा कागज़, non-metal
    this.m.fillStyle = 'rgb(0,225,0)';
    this.m.fillRect(0, 0, this.w, this.h);
  }
  gold(path: Path, mode: 'fill' | 'stroke', lw = 2, raise = 255) {
    for (const [ctx, isMask] of [
      [this.c, false],
      [this.m, true],
    ] as const) {
      ctx.save();
      ctx.beginPath();
      path(ctx);
      if (isMask) {
        const s = `rgb(${raise},70,255)`;
        ctx.fillStyle = s;
        ctx.strokeStyle = s;
      } else {
        const g = goldGradient(ctx, 0, 0, this.w, this.h);
        ctx.fillStyle = g;
        ctx.strokeStyle = g;
      }
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (mode === 'fill') ctx.fill();
      else ctx.stroke();
      ctx.restore();
    }
  }
  /** केवल color पर (जैसे fold की छाया) */
  ink(path: Path, style: string, mode: 'fill' | 'stroke', lw = 2) {
    const ctx = this.c;
    ctx.save();
    ctx.beginPath();
    path(ctx);
    ctx.fillStyle = style;
    ctx.strokeStyle = style;
    ctx.lineWidth = lw;
    if (mode === 'fill') ctx.fill();
    else ctx.stroke();
    ctx.restore();
  }
  goldText(text: string, x: number, y: number, size: number, weight = '400') {
    for (const [ctx, isMask] of [
      [this.c, false],
      [this.m, true],
    ] as const) {
      ctx.save();
      ctx.font = `${weight} ${size}px ${FONT_SERIF}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (isMask) ctx.fillStyle = 'rgb(255,70,255)';
      else {
        // embossed foil: नीचे हल्की छाया, ऊपर सोना
        ctx.fillStyle = 'rgba(80,55,20,0.35)';
        ctx.fillText(text, x + size * 0.025, y + size * 0.035);
        ctx.fillStyle = goldGradient(ctx, x - size * 3, y - size, x + size * 3, y + size);
      }
      ctx.fillText(text, x, y);
      ctx.restore();
    }
  }
}

/** हस्तनिर्मित कागज़ — रेशे व दाने */
function paper(ctx: CanvasRenderingContext2D, w: number, h: number, base = '#FBF4E3', seed = 1) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  let s = seed * 9973;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // रेशे
  for (let i = 0; i < (w * h) / 900; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const l = 4 + rnd() * 18;
    const a = rnd() * Math.PI;
    ctx.strokeStyle = rnd() > 0.5 ? 'rgba(150,120,70,0.05)' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 0.6 + rnd();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + rnd() * 3, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  // दाने
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() - 0.5) * 9;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n * 0.8;
  }
  ctx.putImageData(img, 0, 0);
  // किनारों पर हल्की गर्म छाया
  const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(150,110,50,0.13)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
}

/** कमल — n पंखुड़ियाँ */
function lotusPath(cx: number, cy: number, r: number, petals = 8, rot = 0, inner = 0.18): Path {
  return (ctx) => {
    for (let i = 0; i < petals; i++) {
      const a = rot + (i / petals) * Math.PI * 2;
      const w = (Math.PI / petals) * 0.95;
      const x0 = cx + Math.cos(a - w) * r * inner;
      const y0 = cy + Math.sin(a - w) * r * inner;
      const x1 = cx + Math.cos(a + w) * r * inner;
      const y1 = cy + Math.sin(a + w) * r * inner;
      const tx = cx + Math.cos(a) * r;
      const ty = cy + Math.sin(a) * r;
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx + Math.cos(a - w * 1.25) * r * 0.85, cy + Math.sin(a - w * 1.25) * r * 0.85, tx, ty);
      ctx.quadraticCurveTo(cx + Math.cos(a + w * 1.25) * r * 0.85, cy + Math.sin(a + w * 1.25) * r * 0.85, x1, y1);
    }
  };
}

/** सामने से दिखता कमल (ऊपर की ओर खुला) */
function frontLotus(cx: number, cy: number, s: number): Path {
  return (ctx) => {
    const petal = (ang: number, len: number, wid: number) => {
      const tx = cx + Math.sin(ang) * len;
      const ty = cy - Math.cos(ang) * len;
      const nx = Math.cos(ang) * wid;
      const ny = Math.sin(ang) * wid;
      ctx.moveTo(cx, cy);
      ctx.bezierCurveTo(cx - nx + (tx - cx) * 0.3, cy - ny + (ty - cy) * 0.3, tx - nx * 0.6, ty - ny * 0.6, tx, ty);
      ctx.bezierCurveTo(tx + nx * 0.6, ty + ny * 0.6, cx + nx + (tx - cx) * 0.3, cy + ny + (ty - cy) * 0.3, cx, cy);
    };
    petal(0, s, s * 0.32);
    petal(-0.5, s * 0.9, s * 0.3);
    petal(0.5, s * 0.9, s * 0.3);
    petal(-1.05, s * 0.75, s * 0.26);
    petal(1.05, s * 0.75, s * 0.26);
  };
}

/** बेल — sine scroll के साथ पत्तियाँ */
function vinePath(x0: number, y0: number, x1: number, y1: number, amp: number, waves: number, leaf: number): { stem: Path; leaves: Path } {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  const pt = (t: number) => {
    const o = Math.sin(t * waves * Math.PI * 2) * amp;
    return [x0 + dx * t + px * o, y0 + dy * t + py * o] as const;
  };
  return {
    stem: (ctx) => {
      const [sx, sy] = pt(0);
      ctx.moveTo(sx, sy);
      for (let i = 1; i <= 120; i++) {
        const [x, y] = pt(i / 120);
        ctx.lineTo(x, y);
      }
    },
    leaves: (ctx) => {
      const n = waves * 2;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        const [x, y] = pt(t);
        const side = i % 2 === 0 ? 1 : -1;
        const lx = x + px * leaf * 1.3 * side + ux * leaf * 0.6;
        const ly = y + py * leaf * 1.3 * side + uy * leaf * 0.6;
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + px * leaf * side * 1.2 - ux * leaf * 0.4, y + py * leaf * side * 1.2 - uy * leaf * 0.4, lx, ly);
        ctx.quadraticCurveTo(x + px * leaf * side * 0.2 + ux * leaf * 1.1, y + py * leaf * side * 0.2 + uy * leaf * 1.1, x, y);
        // कली
        const [bx, by] = pt(Math.min(1, t + 0.25 / n));
        ctx.moveTo(bx - px * side * amp * 0.9 + leaf * 0.22, by - py * side * amp * 0.9);
        ctx.arc(bx - px * side * amp * 0.9, by - py * side * amp * 0.9, leaf * 0.22, 0, Math.PI * 2);
      }
    },
  };
}

function rect(x: number, y: number, w: number, h: number): Path {
  return (ctx) => ctx.rect(x, y, w, h);
}

function beadsLine(x0: number, y0: number, x1: number, y1: number, r: number, gap: number): Path {
  return (ctx) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.floor(len / gap);
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const y = y0 + ((y1 - y0) * i) / n;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
  };
}

/** कोने का अलंकरण: चौथाई rosette + बेलें */
function corner(d: Dual, x: number, y: number, sx: number, sy: number, s: number) {
  d.gold(lotusPath(x, y, s * 0.42, 12, 0, 0.25), 'fill');
  d.gold((ctx) => ctx.arc(x, y, s * 0.13, 0, Math.PI * 2), 'fill');
  d.ink((ctx) => ctx.arc(x, y, s * 0.07, 0, Math.PI * 2), 'rgba(112,83,49,0.6)', 'fill');
  d.gold((ctx) => ctx.arc(x, y, s * 0.5, 0, Math.PI * 2), 'stroke', s * 0.018);
  const v1 = vinePath(x + sx * s * 0.55, y, x + sx * s * 2.6, y, s * 0.09, 2, s * 0.11);
  const v2 = vinePath(x, y + sy * s * 0.55, x, y + sy * s * 2.0, s * 0.09, 2, s * 0.11);
  for (const v of [v1, v2]) {
    d.gold(v.stem, 'stroke', s * 0.022);
    d.gold(v.leaves, 'fill');
  }
}

export interface SurfaceTex {
  map: THREE.CanvasTexture;
  mask: THREE.CanvasTexture;
  dispose: () => void;
}

function toTex(color: HTMLCanvasElement, mask: HTMLCanvasElement, aniso: number): SurfaceTex {
  const map = new THREE.CanvasTexture(color);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = aniso;
  const m = new THREE.CanvasTexture(mask);
  m.anisotropy = aniso;
  return {
    map,
    mask: m,
    dispose: () => {
      map.dispose();
      m.dispose();
    },
  };
}

/** लिफ़ाफ़े का पिछला भाग (जिस पर flap बंद होता है) */
export function envelopeBody(W: number, H: number, aniso = 4): SurfaceTex {
  const color = canvas(W, H);
  const mask = canvas(W, H);
  const c = color.getContext('2d')!;
  paper(c, W, H, '#FBF3E1', 3);
  const d = new Dual(color, mask);
  const u = W / 100;
  // pocket की तहें (fold seams) — बाएँ, दाएँ और नीचे के flap
  const cx = W / 2;
  const cy = H * 0.56;
  d.ink((ctx) => {
    ctx.moveTo(0, H);
    ctx.lineTo(cx, cy);
    ctx.lineTo(W, H);
  }, 'rgba(120,90,45,0.18)', 'stroke', u * 0.35);
  d.ink((ctx) => {
    ctx.moveTo(0, H);
    ctx.lineTo(cx, cy);
    ctx.lineTo(W, H);
    ctx.closePath();
  }, 'rgba(255,255,255,0.18)', 'fill');
  d.ink((ctx) => {
    ctx.moveTo(0, 0);
    ctx.lineTo(cx * 0.92, cy * 0.98);
    ctx.lineTo(0, H);
    ctx.closePath();
  }, 'rgba(140,105,55,0.05)', 'fill');
  // नीचे के flap की बारीक सोने की रेखा
  d.gold((ctx) => {
    ctx.moveTo(u * 7, H - u * 3.2);
    ctx.lineTo(cx, cy + u * 4.2);
    ctx.lineTo(W - u * 7, H - u * 3.2);
  }, 'stroke', u * 0.18);
  // बाहरी दोहरी सीमा
  const m = u * 2.2;
  d.gold(rect(m, m, W - 2 * m, H - 2 * m), 'stroke', u * 0.5);
  d.gold(rect(m + u * 1.4, m + u * 1.4, W - 2 * (m + u * 1.4), H - 2 * (m + u * 1.4)), 'stroke', u * 0.16);
  const b = m + u * 0.7;
  d.gold(beadsLine(b + u * 6, b, W - b - u * 6, b, u * 0.16, u * 1.1), 'fill');
  d.gold(beadsLine(b + u * 6, H - b, W - b - u * 6, H - b, u * 0.16, u * 1.1), 'fill');
  d.gold(beadsLine(b, b + u * 6, b, H - b - u * 6, u * 0.16, u * 1.1), 'fill');
  d.gold(beadsLine(W - b, b + u * 6, W - b, H - b - u * 6, u * 0.16, u * 1.1), 'fill');
  const cs = u * 4.6;
  corner(d, m + u * 1.4, m + u * 1.4, 1, 1, cs);
  corner(d, W - m - u * 1.4, m + u * 1.4, -1, 1, cs);
  corner(d, m + u * 1.4, H - m - u * 1.4, 1, -1, cs);
  corner(d, W - m - u * 1.4, H - m - u * 1.4, -1, -1, cs);
  // नीचे के flap पर नाम — सोने की पन्नी
  d.gold(frontLotus(cx, H * 0.79, u * 3.4), 'fill');
  d.goldText('श्रीमती अंगूरी देवी', cx, H * 0.86, u * 3.3);
  d.gold((ctx) => {
    ctx.moveTo(cx - u * 13, H * 0.905);
    ctx.lineTo(cx + u * 13, H * 0.905);
  }, 'stroke', u * 0.14);
  return toTex(color, mask, aniso);
}

/** त्रिकोणीय flap — बाहरी भाग */
export function envelopeFlap(W: number, H: number, aniso = 4): SurfaceTex {
  // canvas = flap का bounding box; ऊपर hinge (y=0), नीचे नोक (y=H)
  const color = canvas(W, H);
  const mask = canvas(W, H);
  const c = color.getContext('2d')!;
  paper(c, W, H, '#FCF5E6', 7);
  const d = new Dual(color, mask);
  const u = W / 100;
  const tip = [W / 2, H] as const;
  // किनारे के साथ अंदर की सोने की रेखा
  const inset = (k: number) => (ctx: CanvasRenderingContext2D) => {
    const t = k / H;
    ctx.moveTo(u * 2 + k * 1.6, k * 0.6);
    ctx.lineTo(W - u * 2 - k * 1.6, k * 0.6);
    ctx.lineTo(tip[0], tip[1] - k * 1.9 - t);
    ctx.closePath();
  };
  d.gold(inset(u * 1.6), 'stroke', u * 0.42);
  d.gold(inset(u * 2.8), 'stroke', u * 0.14);
  // flap किनारों पर बेल
  const vL = vinePath(u * 12, u * 5.5, W / 2 - u * 7, H - u * 13, u * 0.9, 6, u * 1.05);
  const vR = vinePath(W - u * 12, u * 5.5, W / 2 + u * 7, H - u * 13, u * 0.9, 6, u * 1.05);
  for (const v of [vL, vR]) {
    d.gold(v.stem, 'stroke', u * 0.2);
    d.gold(v.leaves, 'fill');
  }
  // मध्य मंडल (seal के ऊपर)
  const mx = W / 2;
  const my = H * 0.42;
  d.gold(lotusPath(mx, my, u * 8.5, 16, 0, 0.42), 'stroke', u * 0.16);
  d.gold(lotusPath(mx, my, u * 6, 8, Math.PI / 8, 0.3), 'fill');
  d.gold((ctx) => ctx.arc(mx, my, u * 2.1, 0, Math.PI * 2), 'fill');
  d.ink((ctx) => ctx.arc(mx, my, u * 1.3, 0, Math.PI * 2), '#FCF5E6', 'fill');
  d.gold((ctx) => ctx.arc(mx, my, u * 9.6, 0, Math.PI * 2), 'stroke', u * 0.12);
  d.gold(beadsLine(u * 10, u * 3.6, W - u * 10, u * 3.6, u * 0.2, u * 1.3), 'fill');
  // नोक की ओर छाया (कागज़ की मोटाई)
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(120,85,40,0.10)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  return toTex(color, mask, aniso);
}

/** अंदर की परत — champagne पर सोने की बूटियाँ */
export function envelopeLining(W: number, H: number, aniso = 4): SurfaceTex {
  const color = canvas(W, H);
  const mask = canvas(W, H);
  const c = color.getContext('2d')!;
  paper(c, W, H, '#EAD6AA', 11);
  const d = new Dual(color, mask);
  const step = W / 12;
  for (let y = 0, r = 0; y < H + step; y += step * 0.8, r++) {
    for (let x = (r % 2) * step * 0.5; x < W + step; x += step) {
      d.gold(lotusPath(x, y, step * 0.2, 6, r * 0.3, 0.3), 'fill', 1, 160);
    }
  }
  return toTex(color, mask, aniso);
}

/** अंदर का पत्र — लिफ़ाफ़ा खुलने पर ऊपर आता है */
export function letterCard(W: number, H: number, aniso = 4): SurfaceTex {
  const color = canvas(W, H);
  const mask = canvas(W, H);
  const c = color.getContext('2d')!;
  paper(c, W, H, '#FFFBF2', 21);
  const d = new Dual(color, mask);
  const u = W / 100;
  d.gold(rect(u * 3, u * 3, W - u * 6, H - u * 6), 'stroke', u * 0.35);
  d.gold(rect(u * 4.2, u * 4.2, W - u * 8.4, H - u * 8.4), 'stroke', u * 0.12);
  corner(d, u * 4.2, u * 4.2, 1, 1, u * 3.6);
  corner(d, W - u * 4.2, u * 4.2, -1, 1, u * 3.6);
  d.goldText('ॐ', W / 2, H * 0.2, u * 9);
  d.goldText('विनम्र श्रद्धांजलि', W / 2, H * 0.4, u * 4.2);
  c.save();
  c.font = `400 ${u * 6.2}px ${FONT_SERIF}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#5b4126';
  c.fillText('श्रीमती अंगूरी देवी', W / 2, H * 0.56);
  c.restore();
  d.gold(frontLotus(W / 2, H * 0.74, u * 3), 'fill');
  return toTex(color, mask, aniso);
}

/** मुहर का मुख — ॐ उभरा हुआ */
export function sealFace(S = 512): SurfaceTex {
  const color = canvas(S, S);
  const mask = canvas(S, S);
  const c = color.getContext('2d')!;
  const m = mask.getContext('2d')!;
  const g = c.createRadialGradient(S * 0.4, S * 0.35, S * 0.05, S / 2, S / 2, S * 0.55);
  g.addColorStop(0, '#d9ae5c');
  g.addColorStop(0.6, '#a87a32');
  g.addColorStop(1, '#6e4c1f');
  c.fillStyle = g;
  c.fillRect(0, 0, S, S);
  m.fillStyle = 'rgb(90,120,200)';
  m.fillRect(0, 0, S, S);
  // भीतरी वृत्त
  for (const [ctx, isM] of [
    [c, false],
    [m, true],
  ] as const) {
    ctx.lineWidth = S * 0.022;
    ctx.strokeStyle = isM ? 'rgb(255,80,255)' : 'rgba(250,225,160,0.85)';
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, S * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = `400 ${S * 0.52}px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!isM) {
      ctx.fillStyle = 'rgba(60,35,10,0.55)';
      ctx.fillText('ॐ', S / 2 + S * 0.012, S * 0.53 + S * 0.016);
      ctx.fillStyle = '#f6e2ad';
    } else ctx.fillStyle = 'rgb(255,60,255)';
    ctx.fillText('ॐ', S / 2, S * 0.53);
  }
  const t = toTex(color, mask, 4);
  return t;
}

/* ---------------- वातावरण (clouds, petals, light) ---------------- */

export function cloudTexture(seed: number, S = 512) {
  const cv = canvas(S, S);
  const c = cv.getContext('2d')!;
  let s = seed * 7919 + 13;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const base = S * 0.64;
  // रुई-जैसे गुच्छे: सपाट तल, बीच में ऊँचे puffs
  const puffs: [number, number, number][] = [];
  for (let i = 0; i < 34; i++) {
    const u = rnd() * 2 - 1;
    const x = S / 2 + u * S * 0.36;
    const height = (1 - Math.abs(u) ** 1.6) * S * 0.24;
    const r = S * (0.05 + rnd() * 0.07) * (0.7 + (1 - Math.abs(u)) * 0.6);
    const y = base - rnd() * height - r * 0.2;
    puffs.push([x, y, r]);
  }
  // नीचे की छाया-परत (आयतन)
  for (const [x, y, r] of puffs) {
    const g = c.createRadialGradient(x, y + r * 0.35, 0, x, y + r * 0.35, r * 1.15);
    g.addColorStop(0, 'rgba(214,186,140,0.55)');
    g.addColorStop(1, 'rgba(214,186,140,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y + r * 0.35, r * 1.15, 0, Math.PI * 2);
    c.fill();
  }
  // प्रकाशित ऊपरी परत
  for (const [x, y, r] of puffs) {
    const g = c.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.55, 'rgba(255,252,246,0.92)');
    g.addColorStop(0.85, 'rgba(250,240,222,0.45)');
    g.addColorStop(1, 'rgba(250,240,222,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  // तल को नरम करें
  c.globalCompositeOperation = 'destination-out';
  const fade = c.createLinearGradient(0, base - S * 0.02, 0, base + S * 0.12);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(1, 'rgba(0,0,0,1)');
  c.fillStyle = fade;
  c.fillRect(0, base - S * 0.02, S, S);
  c.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** चमेली का फूल — 5 पंखुड़ियाँ */
export function jasmineTexture(S = 128) {
  const cv = canvas(S, S);
  const c = cv.getContext('2d')!;
  c.translate(S / 2, S / 2);
  for (let i = 0; i < 5; i++) {
    c.save();
    c.rotate((i / 5) * Math.PI * 2);
    const g = c.createLinearGradient(0, 0, 0, -S * 0.46);
    g.addColorStop(0, '#f4ecd6');
    g.addColorStop(0.35, '#ffffff');
    g.addColorStop(1, '#fbf7ee');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-S * 0.2, -S * 0.12, -S * 0.16, -S * 0.42, 0, -S * 0.46);
    c.bezierCurveTo(S * 0.16, -S * 0.42, S * 0.2, -S * 0.12, 0, 0);
    c.fill();
    c.strokeStyle = 'rgba(200,180,140,0.35)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, -S * 0.05);
    c.lineTo(0, -S * 0.36);
    c.stroke();
    c.restore();
  }
  const g = c.createRadialGradient(0, 0, 0, 0, 0, S * 0.08);
  g.addColorStop(0, '#e9c96a');
  g.addColorStop(1, 'rgba(233,201,106,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, S * 0.08, 0, Math.PI * 2);
  c.fill();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function glowTexture(S = 256, inner = 'rgba(255,250,235,1)', outer = 'rgba(255,230,170,0)') {
  const cv = canvas(S, S);
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.35, 'rgba(255,236,190,0.45)');
  g.addColorStop(1, outer);
  c.fillStyle = g;
  c.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** दिव्य किरणें (god rays) */
export function raysTexture(S = 1024) {
  const cv = canvas(S, S);
  const c = cv.getContext('2d')!;
  c.translate(S / 2, S / 2);
  let s = 4242;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 46; i++) {
    const a = rnd() * Math.PI * 2;
    const w = 0.015 + rnd() * 0.05;
    const g = c.createLinearGradient(0, 0, Math.cos(a) * S * 0.5, Math.sin(a) * S * 0.5);
    const al = 0.05 + rnd() * 0.12;
    g.addColorStop(0, `rgba(255,244,214,${al})`);
    g.addColorStop(1, 'rgba(255,244,214,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, S * 0.5, a - w, a + w);
    c.closePath();
    c.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function dotTexture(S = 64) {
  const cv = canvas(S, S);
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,240,200,0.8)');
  g.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
