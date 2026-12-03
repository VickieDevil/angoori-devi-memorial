import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ASSETS, MEMORIAL } from '../data/memorial';
import { CARVED_BAND, Diya, Divider, JasmineSwag, Lotus, ShrineArch } from '../components/Ornaments';

export default function PortraitScene({ reducedMotion }: { reducedMotion: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [imgOk, setImgOk] = useState(true);

  useLayoutEffect(() => {
    if (!root.current) return;
    const ctx = gsap.context(() => {
      const d = reducedMotion ? 0.01 : 1;
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.shrine-light', { opacity: 0, scale: 0.6, duration: 2.2 * d }, 0)
        .from('.shrine', { opacity: 0, scale: 1.12, y: 30, filter: 'blur(10px)', duration: 2 * d }, 0.1)
        .from('.shrine-arch', { opacity: 0, y: -24, duration: 1.4 * d }, 0.9 * d)
        .from('.shrine-swag', { opacity: 0, y: -18, duration: 1.2 * d, stagger: 0.15 }, 1.1 * d)
        .from('.shrine-base > *', { opacity: 0, y: 26, duration: 1.1 * d, stagger: 0.12 }, 1.2 * d)
        .from('.tribute-text > *', { opacity: 0, y: 18, filter: 'blur(6px)', duration: 1.1 * d, stagger: 0.14 }, 1.0 * d);
    }, root);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={root} className="scene scene-portrait" aria-labelledby="portrait-name">
      <div className="portrait-layout">
        <div className="shrine-wrap">
          <div className="shrine-light" aria-hidden="true" />
          <div className="shrine">
            <ShrineArch className="shrine-arch" />
            <div className="shrine-frame" style={{ borderImageSource: CARVED_BAND }}>
              <div className="shrine-inner">
                {imgOk ? (
                  <img
                    src={ASSETS.portrait}
                    alt={`${MEMORIAL.honorific} ${MEMORIAL.name} का स्मृति चित्र`}
                    width={1086}
                    height={1448}
                    decoding="async"
                    onError={() => setImgOk(false)}
                  />
                ) : (
                  <img src={ASSETS.portraitSm} alt={`${MEMORIAL.name} का स्मृति चित्र`} width={640} height={853} />
                )}
                <div className="portrait-sheen" aria-hidden="true" />
              </div>
            </div>
            <JasmineSwag className="shrine-swag swag-top" width={320} sag={46} />
            <div className="shrine-base">
              <Diya size={78} delay={0.2} />
              <Lotus size={74} />
              <Lotus size={92} />
              <Lotus size={74} />
              <Diya size={78} delay={0.9} />
            </div>
          </div>
        </div>

        <div className="tribute-text">
          <p className="om" aria-hidden="true">ॐ</p>
          <p className="kicker">विनम्र श्रद्धांजलि</p>
          <p className="honorific">{MEMORIAL.honorific}</p>
          <h1 id="portrait-name" className="name">{MEMORIAL.name}</h1>
          <p className="age">({MEMORIAL.age})</p>
          <p className="passing">
            स्वर्गवास : <strong>{MEMORIAL.passing}</strong>
          </p>
          <Divider />
          <blockquote className="shloka">
            <p>{MEMORIAL.shloka[0]}</p>
            <p>{MEMORIAL.shloka[1]}</p>
            <cite>{MEMORIAL.shlokaSource}</cite>
          </blockquote>
          <div className="blessing-lines">
            {MEMORIAL.blessing.map((b) => (
              <p key={b}>{b}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
