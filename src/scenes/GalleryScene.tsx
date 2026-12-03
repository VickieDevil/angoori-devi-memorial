import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { createPortal } from 'react-dom';
import { ASSETS, MEMORIAL } from '../data/memorial';
import { Icon } from '../components/Icons';

/** optimized derivatives के वास्तविक आयाम (EXIF orientation लागू) */
const DIMS: [number, number][] = [
  [1350, 1800],
  [832, 1800],
  [832, 1800],
  [1013, 1800],
];

const PHOTOS = ASSETS.memories.map((m, i) => {
  const [w, h] = DIMS[i];
  const tw = Math.round((w * 640) / h);
  return {
    ...m,
    w,
    h,
    srcSet: `${m.thumb} ${tw}w, ${m.full} ${w}w`,
    alt: `${MEMORIAL.name} — स्मृति चित्र ${i + 1}`,
  };
});

function useSwipe(onLeft: () => void, onRight: () => void) {
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  const swiped = useRef(false);
  return {
    /** swipe के तुरंत बाद आने वाला click (mouse drag) अनदेखा करें */
    onClickCapture: (e: React.MouseEvent) => {
      if (swiped.current) {
        e.stopPropagation();
        e.preventDefault();
        swiped.current = false;
      }
    },
    onPointerDown: (e: React.PointerEvent) => {
      start.current = { x: e.clientX, y: e.clientY, t: Date.now() };
    },
    onPointerUp: (e: React.PointerEvent) => {
      const s = start.current;
      start.current = null;
      if (!s) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        swiped.current = true;
        window.setTimeout(() => (swiped.current = false), 400);
        if (dx < 0) onLeft();
        else onRight();
      }
    },
    onPointerCancel: () => {
      start.current = null;
    },
  };
}

function Lightbox({ index, onClose, onIndex }: { index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const n = PHOTOS.length;
  const prev = useCallback(() => onIndex((index - 1 + n) % n), [index, n, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % n), [index, n, onIndex]);
  const swipe = useSwipe(next, prev);

  useEffect(() => {
    closeBtn.current?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else return;
      e.stopPropagation();
      e.preventDefault();
    };
    window.addEventListener('keydown', k, true);
    return () => {
      window.removeEventListener('keydown', k, true);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    };
  }, [onClose, next, prev]);

  useLayoutEffect(() => {
    gsap.fromTo('.lightbox-img', { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' });
  }, [index]);

  const fs = () => {
    const el = ref.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else if (el.requestFullscreen) void el.requestFullscreen().catch(() => undefined);
  };

  const p = PHOTOS[index];
  return createPortal(
    <div ref={ref} className="lightbox" role="dialog" aria-modal="true" aria-label={`स्मृति चित्र ${index + 1} / ${n}`}>
      <div className="lightbox-stage" {...swipe}>
        <img className="lightbox-img" src={p.full} alt={p.alt} width={p.w} height={p.h} draggable={false} />
      </div>
      <div className="lightbox-bar">
        <button className="icon-btn" onClick={prev} aria-label="पिछला चित्र"><Icon name="left" /></button>
        <span className="lightbox-count">{index + 1} / {n}</span>
        <button className="icon-btn" onClick={next} aria-label="अगला चित्र"><Icon name="right" /></button>
        {'requestFullscreen' in document.documentElement && (
          <button className="icon-btn" onClick={fs} aria-label="पूर्ण स्क्रीन"><Icon name="expand" /></button>
        )}
        <button ref={closeBtn} className="icon-btn" onClick={onClose} aria-label="बंद करें"><Icon name="close" /></button>
      </div>
    </div>,
    document.body,
  );
}

export default function GalleryScene({ reducedMotion }: { reducedMotion: boolean }) {
  const [active, setActive] = useState(0);
  const [box, setBox] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const n = PHOTOS.length;
  const next = useCallback(() => setActive((a) => Math.min(n - 1, a + 1)), [n]);
  const prev = useCallback(() => setActive((a) => Math.max(0, a - 1)), []);
  const swipe = useSwipe(next, prev);

  // ← → पहले चित्र बदलें; किनारे पर पहुँचकर ही अगले/पिछले अध्याय पर जाएँ
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (box !== null) return;
      if (e.key === 'ArrowRight' && active < n - 1) next();
      else if (e.key === 'ArrowLeft' && active > 0) prev();
      else return;
      e.stopPropagation();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [active, box, n, next, prev]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const d = reducedMotion ? 0.01 : 1;
      gsap.from('.gallery-quote > *', { opacity: 0, y: 16, filter: 'blur(6px)', stagger: 0.18, duration: 1.1 * d, ease: 'power3.out' });
      gsap.from('.cf-item', { opacity: 0, y: 60, rotateY: 0, stagger: 0.12, duration: 1.2 * d, delay: 0.3 * d, ease: 'power3.out', clearProps: 'opacity,y' });
    }, root);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={root} className="scene scene-gallery" aria-label="स्मृतियाँ">
      <div className="gallery-quote">
        <p>एक शताब्दी से अधिक का जीवन,</p>
        <p>अनगिनत स्मृतियाँ और अनंत आशीर्वाद।</p>
      </div>
      <div className="coverflow" {...swipe} aria-roledescription="carousel">
        {PHOTOS.map((p, i) => {
          const off = i - active;
          const abs = Math.abs(off);
          return (
            <button
              key={p.full}
              className={`cf-item ${off === 0 ? 'is-active' : ''}`}
              style={{
                ['--off' as string]: off,
                ['--abs' as string]: abs,
                ['--ar' as string]: `${p.w} / ${p.h}`,
                zIndex: 10 - abs,
              }}
              onClick={() => (off === 0 ? setBox(i) : setActive(i))}
              aria-label={off === 0 ? `चित्र ${i + 1} पूर्ण स्क्रीन में देखें` : `चित्र ${i + 1} पर जाएँ`}
              aria-current={off === 0}
            >
              <span className="cf-frame">
                <img src={p.thumb} srcSet={p.srcSet} sizes="(max-width: 600px) 70vw, 34vh" alt={p.alt} width={p.w} height={p.h} loading={abs > 1 ? 'lazy' : 'eager'} decoding="async" draggable={false} />
                <span className="cf-gloss" aria-hidden="true" />
              </span>
              <span className="cf-reflect" aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <div className="gallery-nav">
        <button className="icon-btn" onClick={prev} disabled={active === 0} aria-label="पिछला चित्र"><Icon name="left" /></button>
        <div className="gallery-dots" role="tablist">
          {PHOTOS.map((_, i) => (
            <button key={i} role="tab" aria-selected={i === active} aria-label={`चित्र ${i + 1}`} className={i === active ? 'on' : ''} onClick={() => setActive(i)} />
          ))}
        </div>
        <button className="icon-btn" onClick={next} disabled={active === n - 1} aria-label="अगला चित्र"><Icon name="right" /></button>
        <button className="btn btn-ghost btn-sm" onClick={() => setBox(active)}>
          <Icon name="expand" /> पूर्ण स्क्रीन
        </button>
      </div>
      {box !== null && <Lightbox index={box} onClose={() => setBox(null)} onIndex={setBox} />}
    </section>
  );
}
