/**
 * Original SVG अलंकरण — दीया, कमल, चमेली माला, मेहराब, विभाजक।
 * सब code में बनाए गए हैं; कोई बाहरी image नहीं।
 */
import type { CSSProperties } from 'react';

export function GoldDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7d5c28" />
          <stop offset=".22" stopColor="#ecd8a8" />
          <stop offset=".45" stopColor="#b88e3d" />
          <stop offset=".62" stopColor="#f5e6be" />
          <stop offset=".84" stopColor="#9c7634" />
          <stop offset="1" stopColor="#6c4f2d" />
        </linearGradient>
        <linearGradient id="g-gold-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e7c0" />
          <stop offset=".35" stopColor="#c9a45c" />
          <stop offset=".7" stopColor="#8d6a33" />
          <stop offset="1" stopColor="#e8d3a6" />
        </linearGradient>
        <linearGradient id="g-brass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2d48f" />
          <stop offset=".3" stopColor="#c99a45" />
          <stop offset=".65" stopColor="#7a5524" />
          <stop offset="1" stopColor="#3e2a12" />
        </linearGradient>
        <linearGradient id="g-brass-h" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5a3d18" />
          <stop offset=".3" stopColor="#d9b066" />
          <stop offset=".5" stopColor="#ffe9b0" />
          <stop offset=".72" stopColor="#b5873c" />
          <stop offset="1" stopColor="#4a3215" />
        </linearGradient>
        <radialGradient id="g-oil" cx=".5" cy=".4" r=".6">
          <stop offset="0" stopColor="#8a5a1a" />
          <stop offset="1" stopColor="#3a220a" />
        </radialGradient>
        <linearGradient id="g-petal" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#efe2c4" />
          <stop offset=".45" stopColor="#fffdf8" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id="g-petal-in" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e6d2a4" />
          <stop offset=".6" stopColor="#fbf4e4" />
          <stop offset="1" stopColor="#fffefb" />
        </linearGradient>
        <radialGradient id="g-jasmine" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#f3dc8e" />
          <stop offset=".25" stopColor="#fffdf6" />
          <stop offset="1" stopColor="#efe6d2" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/** पीतल का दीया + जीवंत लौ (CSS layers) */
export function Diya({ lit = true, size = 96, style, delay = 0 }: { lit?: boolean; size?: number; style?: CSSProperties; delay?: number }) {
  return (
    <div className={`diya ${lit ? 'lit' : ''}`} style={{ width: size, height: size, ...style, ['--fd' as string]: `${delay}s` }}>
      <div className="diya-glow" aria-hidden="true" />
      <div className="flame-wrap" aria-hidden="true">
        <div className="flame-halo" />
        <div className="flame">
          <div className="flame-core" />
          <div className="flame-blue" />
        </div>
      </div>
      <svg viewBox="0 0 120 70" className="diya-body" aria-hidden="true">
        {/* कटोरी */}
        <path d="M8 26 C 14 58, 42 66, 64 64 C 88 62, 104 50, 112 30 L 104 28 C 94 34, 84 36, 72 36 L 60 36 C 40 36, 22 33, 8 26 Z" fill="url(#g-brass)" />
        <path d="M8 26 C 22 33, 40 36, 60 36 L 72 36 C 84 36, 94 34, 104 28 L 112 30" fill="none" stroke="#ffe7a8" strokeWidth="1.2" opacity=".7" />
        {/* किनारा व तेल */}
        <ellipse cx="56" cy="27" rx="47" ry="8.5" fill="url(#g-brass-h)" />
        <ellipse cx="56" cy="27.5" rx="40" ry="5.6" fill="url(#g-oil)" />
        {/* नोक (बत्ती का स्थान) */}
        <path d="M96 24 C 104 20, 112 16, 118 16 C 116 22, 110 30, 100 32 Z" fill="url(#g-brass-h)" />
        {/* बत्ती */}
        <path d="M108 19 q 3 -5 4 -9" stroke="#3a2510" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        {/* पाया */}
        <path d="M44 62 C 46 68, 70 68, 72 62 L 74 66 C 70 71, 46 71, 42 66 Z" fill="url(#g-brass-h)" />
        {/* उकेरी रेखाएँ */}
        <path d="M18 40 C 34 50, 80 52, 100 40" fill="none" stroke="#f7d995" strokeWidth=".8" opacity=".55" />
        <path d="M26 48 C 40 56, 76 57, 92 47" fill="none" stroke="#3b260f" strokeWidth=".8" opacity=".35" />
      </svg>
    </div>
  );
}

/** श्वेत कमल — सामने से */
export function Lotus({ size = 110, style }: { size?: number; style?: CSSProperties }) {
  const petal = (rot: number, len: number, w: number, fill: string, op = 1) => (
    <path
      key={`${rot}-${len}`}
      d={`M60 70 C ${60 - w} ${70 - len * 0.35}, ${60 - w * 0.55} ${70 - len * 0.9}, 60 ${70 - len} C ${60 + w * 0.55} ${70 - len * 0.9}, ${60 + w} ${70 - len * 0.35}, 60 70 Z`}
      transform={`rotate(${rot} 60 70)`}
      fill={fill}
      stroke="#d8c08a"
      strokeWidth=".6"
      opacity={op}
    />
  );
  return (
    <svg viewBox="0 0 120 84" width={size} height={(size * 84) / 120} style={style} className="lotus" aria-hidden="true">
      <ellipse cx="60" cy="74" rx="46" ry="7" fill="#7a5a2c" opacity=".18" />
      {[-78, 78].map((r) => petal(r, 40, 13, 'url(#g-petal-in)', 0.95))}
      {[-56, 56].map((r) => petal(r, 50, 15, 'url(#g-petal)'))}
      {[-30, 30].map((r) => petal(r, 56, 15, 'url(#g-petal-in)'))}
      {[-14, 14].map((r) => petal(r, 58, 13, 'url(#g-petal)'))}
      {petal(0, 62, 14, 'url(#g-petal)')}
      <ellipse cx="60" cy="56" rx="7" ry="4" fill="#e9c96a" opacity=".85" />
    </svg>
  );
}

/** चमेली की माला — catenary curve पर कलियाँ */
export function JasmineSwag({ width = 300, sag = 60, flip = false, style, className }: { width?: number; sag?: number; flip?: boolean; style?: CSSProperties; className?: string }) {
  const n = 22;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const x = t * width;
    const y = 6 + Math.sin(t * Math.PI) * sag;
    return [x, y] as const;
  });
  const h = sag + 26;
  return (
    <svg viewBox={`0 0 ${width} ${h}`} width="100%" style={{ transform: flip ? 'scaleX(-1)' : undefined, ...style }} className={className} aria-hidden="true">
      <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')}`} fill="none" stroke="#9c8a5e" strokeWidth="1" opacity=".6" />
      {pts.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i * 37})`}>
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="0" cy="-4.2" rx="2.6" ry="4.6" transform={`rotate(${r})`} fill="url(#g-jasmine)" stroke="#d9cba6" strokeWidth=".4" />
          ))}
          <circle r="1.4" fill="#e6c66a" />
        </g>
      ))}
      {/* लटकती लड़ियाँ */}
      {[0, n].map((i) => (
        <g key={`d${i}`}>
          {[1, 2, 3].map((k) => (
            <ellipse key={k} cx={pts[i][0] + (i === 0 ? 2 : -2)} cy={pts[i][1] + k * 7} rx="2.3" ry="3.6" fill="url(#g-jasmine)" stroke="#d9cba6" strokeWidth=".4" />
          ))}
        </g>
      ))}
    </svg>
  );
}

/** मंदिर-शैली मेहराब (portrait frame के ऊपर) */
export function ShrineArch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 150" className={className} aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      {/* कलश */}
      <g transform="translate(200 6)">
        <path d="M0 0 C 3 6, 3 10, 0 14 C -3 10, -3 6, 0 0 Z" fill="url(#g-gold)" />
        <ellipse cx="0" cy="20" rx="7" ry="5" fill="url(#g-gold)" />
        <ellipse cx="0" cy="31" rx="11" ry="8" fill="url(#g-gold)" />
        <rect x="-14" y="38" width="28" height="4" rx="2" fill="url(#g-gold)" />
      </g>
      {/* बहु-वक्र मेहराब (cusped arch) */}
      <path
        d="M10 150 L 10 112 C 10 92, 30 84, 44 86 C 46 70, 62 60, 78 64 C 84 48, 104 40, 120 46 C 132 26, 160 22, 176 34 C 184 24, 194 46, 200 48 C 206 46, 216 24, 224 34 C 240 22, 268 26, 280 46 C 296 40, 316 48, 322 64 C 338 60, 354 70, 356 86 C 370 84, 390 92, 390 112 L 390 150 Z"
        fill="url(#g-gold)"
        stroke="#6e5130"
        strokeWidth="1.2"
      />
      <path
        d="M28 150 L 28 116 C 28 104, 40 98, 52 100 C 54 88, 66 80, 80 82 C 86 68, 104 62, 120 66 C 132 50, 158 46, 172 56 C 182 50, 192 62, 200 64 C 208 62, 218 50, 228 56 C 242 46, 268 50, 280 66 C 296 62, 314 68, 320 82 C 334 80, 346 88, 348 100 C 360 98, 372 104, 372 116 L 372 150 Z"
        fill="#fff6e2"
        opacity=".18"
      />
      {/* उकेरे मोती */}
      {Array.from({ length: 19 }, (_, i) => {
        const t = i / 18;
        const x = 40 + t * 320;
        const y = 104 - Math.sin(t * Math.PI) * 52;
        return <circle key={i} cx={x} cy={y} r="3" fill="#fff1cc" stroke="#7a5a2c" strokeWidth=".6" />;
      })}
      {/* केंद्र कमल पदक */}
      <g transform="translate(200 92)">
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse key={i} cx="0" cy="-13" rx="5" ry="11" transform={`rotate(${i * 30})`} fill="url(#g-gold-v)" stroke="#6e5130" strokeWidth=".5" />
        ))}
        <circle r="8" fill="#f8ecd0" stroke="#6e5130" strokeWidth=".8" />
        <text y="5" textAnchor="middle" fontSize="13" fill="#705331" fontFamily="Tiro Devanagari Hindi, serif">ॐ</text>
      </g>
    </svg>
  );
}

/** सुनहरा विभाजक */
export function Divider({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 20" className={`divider ${className ?? ''}`} aria-hidden="true">
      <path d="M4 10 H 96" stroke="url(#g-gold)" strokeWidth="1.2" />
      <path d="M144 10 H 236" stroke="url(#g-gold)" strokeWidth="1.2" />
      <circle cx="100" cy="10" r="2" fill="#c9a45c" />
      <circle cx="140" cy="10" r="2" fill="#c9a45c" />
      <g transform="translate(120 10)">
        {[0, 45, 90, 135].map((r) => (
          <ellipse key={r} rx="3" ry="8" transform={`rotate(${r})`} fill="url(#g-gold)" />
        ))}
        <circle r="2.6" fill="#fff6dc" />
      </g>
    </svg>
  );
}

/** नक्काशीदार frame-band के लिए border-image SVG (data URI) */
export const CARVED_BAND = (() => {
  const s = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'>
<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#7d5c28'/><stop offset='.25' stop-color='#efdcab'/><stop offset='.5' stop-color='#b88e3d'/><stop offset='.72' stop-color='#f6e8c2'/><stop offset='1' stop-color='#6c4f2d'/></linearGradient>
<linearGradient id='h' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#f7e8c0'/><stop offset='1' stop-color='#9a7434'/></linearGradient></defs>
<rect width='96' height='96' fill='url(#g)'/>
<rect x='3' y='3' width='90' height='90' fill='none' stroke='#5e4325' stroke-width='1.2'/>
<rect x='29' y='29' width='38' height='38' fill='none' stroke='#5e4325' stroke-width='1.2'/>
<g fill='url(#h)' stroke='#5e4325' stroke-width='.7'>
<circle cx='16' cy='16' r='8'/><circle cx='80' cy='16' r='8'/><circle cx='16' cy='80' r='8'/><circle cx='80' cy='80' r='8'/>
<path d='M48 6 C 54 12, 54 20, 48 24 C 42 20, 42 12, 48 6 Z'/><path d='M48 72 C 54 76, 54 84, 48 90 C 42 84, 42 76, 48 72 Z'/>
<path d='M6 48 C 12 42, 20 42, 24 48 C 20 54, 12 54, 6 48 Z'/><path d='M72 48 C 76 42, 84 42, 90 48 C 84 54, 76 54, 72 48 Z'/>
</g>
<g fill='#fff3d2' stroke='#5e4325' stroke-width='.5'>
<circle cx='16' cy='16' r='3'/><circle cx='80' cy='16' r='3'/><circle cx='16' cy='80' r='3'/><circle cx='80' cy='80' r='3'/>
<circle cx='32' cy='15' r='2'/><circle cx='64' cy='15' r='2'/><circle cx='32' cy='81' r='2'/><circle cx='64' cy='81' r='2'/>
<circle cx='15' cy='32' r='2'/><circle cx='15' cy='64' r='2'/><circle cx='81' cy='32' r='2'/><circle cx='81' cy='64' r='2'/>
</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
})();
