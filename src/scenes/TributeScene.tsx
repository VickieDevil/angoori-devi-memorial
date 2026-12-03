import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ASSETS, MEMORIAL } from '../data/memorial';
import { Diya, JasmineSwag } from '../components/Ornaments';
import { Icon } from '../components/Icons';
import { audio } from '../lib/audio';

interface Props {
  reducedMotion: boolean;
  onMemories: () => void;
  onReplay: () => void;
  onShare: () => void;
}

const DIYAS = 7;
const BLOOM = `<svg viewBox="-10 -10 20 20" width="100%" height="100%" aria-hidden="true">${[0, 72, 144, 216, 288]
  .map((r) => `<ellipse cx="0" cy="-4.4" rx="2.9" ry="4.9" transform="rotate(${r})" fill="url(#g-jasmine)" stroke="#d9cba6" stroke-width=".4"/>`)
  .join('')}<circle r="1.5" fill="#e6c66a"/></svg>`;

export default function TributeScene({ reducedMotion, onMemories, onReplay, onShare }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const thali = useRef<HTMLDivElement>(null);
  // मध्य दीप पहले से प्रज्वलित — शेष visitor जलाते हैं (केंद्र से बाहर की ओर)
  const order = [3, 2, 4, 1, 5, 0, 6];
  const [lit, setLit] = useState<number[]>([3]);
  const [msg, setMsg] = useState('');
  const resting = useRef<HTMLElement[]>([]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const d = reducedMotion ? 0.01 : 1;
      gsap.from('.tr-anim', { opacity: 0, y: 22, filter: 'blur(8px)', stagger: 0.15, duration: 1.2 * d, ease: 'power3.out' });
      gsap.from('.tr-diyas .diya', { opacity: 0, y: 30, stagger: 0.08, duration: 1 * d, delay: 0.4 * d, ease: 'power3.out' });
    }, root);
    return () => {
      ctx.revert();
      resting.current = [];
    };
  }, [reducedMotion]);

  const lightDiya = () => {
    audio.unlock();
    const nextIdx = order.find((i) => !lit.includes(i));
    if (nextIdx === undefined) {
      audio.bell(0.12);
      setMsg('सभी दीप प्रज्वलित हैं — आपकी श्रद्धा स्वीकार हो।');
      return;
    }
    audio.bell();
    setLit((l) => [...l, nextIdx]);
    setMsg(lit.length + 1 === DIYAS ? 'सभी दीप प्रज्वलित हुए — आपकी श्रद्धा स्वीकार हो।' : 'दीप प्रज्वलित हुआ।');
  };

  const offerFlowers = () => {
    audio.unlock();
    audio.chime();
    const host = layer.current;
    const target = thali.current;
    if (!host || !target) return;
    const hr = host.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    const count = reducedMotion ? 5 : 12;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'offer-bloom';
      el.innerHTML = BLOOM;
      host.appendChild(el);
      const size = 16 + Math.random() * 12;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      const sx = tr.left - hr.left + tr.width / 2 + (Math.random() - 0.5) * hr.width * 0.7;
      const sy = -30 - Math.random() * 80;
      const ex = tr.left - hr.left + tr.width * (0.18 + Math.random() * 0.64) - size / 2;
      const ey = tr.top - hr.top + tr.height * (0.18 + Math.random() * 0.3) - size / 2;
      gsap.set(el, { x: sx, y: sy, rotation: Math.random() * 360, opacity: 0 });
      gsap
        .timeline({ delay: i * 0.08 })
        .to(el, { opacity: 1, duration: 0.3 })
        .to(el, { x: ex, duration: reducedMotion ? 0.6 : 2.4 + Math.random(), ease: 'sine.inOut' }, 0)
        .to(el, { y: ey, duration: reducedMotion ? 0.6 : 2.4 + Math.random(), ease: 'power1.in' }, 0)
        .to(el, { rotation: `+=${180 + Math.random() * 360}`, duration: 2.6, ease: 'none' }, 0)
        .call(() => {
          resting.current.push(el);
          if (resting.current.length > 42) {
            const old = resting.current.shift();
            if (old) gsap.to(old, { opacity: 0, duration: 0.8, onComplete: () => old.remove() });
          }
        });
    }
    setMsg('श्रद्धा-सुमन अर्पित हुए।');
  };

  return (
    <section ref={root} className="scene scene-tribute" aria-label="डिजिटल श्रद्धांजलि">
      <div ref={layer} className="offer-layer" aria-hidden="true" />
      <div className="tr-head tr-anim">
        <p className="kicker">डिजिटल श्रद्धांजलि</p>
        <p className="tr-name">{MEMORIAL.name}</p>
      </div>
      <div className="tr-altar tr-anim">
        <div className="tr-medallion">
          <img src={ASSETS.portraitSm} alt={`${MEMORIAL.name} का स्मृति चित्र`} width={640} height={853} loading="lazy" />
          <JasmineSwag className="tr-garland" width={220} sag={70} />
        </div>
        <div ref={thali} className="tr-thali" aria-hidden="true">
          <svg viewBox="0 0 200 50" width="100%" height="100%">
            <ellipse cx="100" cy="27" rx="96" ry="20" fill="url(#g-brass-h)" />
            <ellipse cx="100" cy="23" rx="84" ry="14" fill="url(#g-brass)" opacity=".85" />
            <ellipse cx="100" cy="23" rx="84" ry="14" fill="none" stroke="#ffe7a8" strokeWidth=".8" opacity=".6" />
          </svg>
        </div>
      </div>
      <div className="tr-diyas tr-anim" role="group" aria-label={`${lit.length} में से ${DIYAS} दीप प्रज्वलित`}>
        {Array.from({ length: DIYAS }, (_, i) => (
          <Diya key={i} lit={lit.includes(i)} size={i === 3 ? 82 : 62} delay={i * 0.37} style={{ ['--arc' as string]: Math.abs(i - 3) }} />
        ))}
      </div>
      <p className="tr-msg" aria-live="polite">{msg}</p>
      <div className="tr-actions tr-anim">
        <button className="btn btn-gold" onClick={lightDiya}>
          <Icon name="diya" /> दीप प्रज्वलित करें
        </button>
        <button className="btn btn-gold" onClick={offerFlowers}>
          <Icon name="flower" /> पुष्प अर्पित करें
        </button>
        <button className="btn btn-ghost" onClick={onMemories}>
          <Icon name="photos" /> स्मृतियाँ देखें
        </button>
        <button className="btn btn-ghost" onClick={onReplay}>
          <Icon name="replay" /> पुनः देखें
        </button>
        <button className="btn btn-wa" onClick={onShare}>
          <Icon name="share" /> परिवार के साथ साझा करें
        </button>
      </div>
    </section>
  );
}
