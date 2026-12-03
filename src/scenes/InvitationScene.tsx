import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { MAP_URL, MEMORIAL, TEL_URL } from '../data/memorial';
import { Divider } from '../components/Ornaments';
import { copyLink, openWhatsApp } from '../lib/share';
import { Icon } from '../components/Icons';

interface Props {
  reducedMotion: boolean;
  onMemories: () => void;
  toast: (m: string) => void;
}

function LetterContent({ onMemories, toast, interactive }: { onMemories: () => void; toast: (m: string) => void; interactive: boolean }) {
  const c = MEMORIAL.ceremony;
  const tab = interactive ? 0 : -1;
  return (
    <div className="letter-content">
      <div className="letter-corner tl" aria-hidden="true" />
      <div className="letter-corner tr" aria-hidden="true" />
      <div className="letter-corner bl" aria-hidden="true" />
      <div className="letter-corner br" aria-hidden="true" />
      <p className="om" aria-hidden="true">ॐ</p>
      <h2 className="letter-title">श्राद्ध कार्यक्रम</h2>
      <p className="letter-sub">
        {MEMORIAL.honorific} <strong>{MEMORIAL.name}</strong> की पुण्य स्मृति में
      </p>
      <Divider />
      <p className="rituals">{c.rituals}</p>
      <div className="facts">
        <div className="fact">
          <span className="fact-icon"><Icon name="calendar" /></span>
          <span className="fact-label">दिनांक</span>
          <span className="fact-value">
            {c.day}, <b>{c.date}</b>
          </span>
        </div>
        <div className="fact">
          <span className="fact-icon"><Icon name="clock" /></span>
          <span className="fact-label">समय</span>
          <span className="fact-value"><b>{c.time}</b></span>
        </div>
        <div className="fact fact-wide">
          <span className="fact-icon"><Icon name="pin" /></span>
          <span className="fact-label">स्थान</span>
          <span className="fact-value"><b>{c.venue}</b></span>
        </div>
      </div>
      <aside className="special-note" aria-labelledby="special-note-h">
        <span className="special-note-flower" aria-hidden="true">
          <svg viewBox="-12 -12 24 24" width="20" height="20">
            {[0, 45, 90, 135].map((r) => (
              <ellipse key={r} rx="3.2" ry="9" transform={`rotate(${r})`} fill="#fff9ee" opacity=".92" />
            ))}
            <circle r="3" fill="#c9a45c" />
          </svg>
        </span>
        <h3 id="special-note-h" className="special-note-h">{MEMORIAL.specialNote.heading}</h3>
        <p className="special-note-text">{MEMORIAL.specialNote.text}</p>
      </aside>
      <p className="letter-request">आपकी गरिमामयी उपस्थिति प्रार्थनीय है।</p>
      <section className="family" aria-labelledby="family-h">
        <Divider className="reveal" />
        <h3 id="family-h" className="family-h reveal">शोकाकुल परिवार</h3>
        {MEMORIAL.familyGroups.map((g) => (
          <div key={g.relation} className={`family-group reveal fg-${g.names.length > 2 ? 'many' : 'few'}`}>
            <p className="family-rel">{g.relation}</p>
            <ul className="family-names">
              {g.names.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        ))}
        <Divider className="reveal" />
        <p className="family-all reveal">{MEMORIAL.family}</p>
        <p className="family-contact reveal">
          <span className="lbl">संपर्क :</span> {MEMORIAL.contact.name} —{' '}
          <a href={TEL_URL} tabIndex={tab} className="phone">
            {MEMORIAL.contact.phone}
          </a>
        </p>
      </section>
      <div className="letter-actions">
        <a className="btn btn-gold" href={MAP_URL} target="_blank" rel="noopener noreferrer" tabIndex={tab}>
          <Icon name="pin" /> रास्ता देखें
        </a>
        <a className="btn btn-gold" href={TEL_URL} tabIndex={tab}>
          <Icon name="phone" /> कॉल करें
        </a>
        <button className="btn btn-wa" onClick={openWhatsApp} tabIndex={tab}>
          <Icon name="whatsapp" /> WhatsApp पर भेजें
        </button>
        <button
          className="btn btn-ghost"
          tabIndex={tab}
          onClick={async () => toast((await copyLink()) ? 'लिंक कॉपी हो गया' : 'लिंक कॉपी नहीं हो सका')}
        >
          <Icon name="link" /> लिंक कॉपी करें
        </button>
        <button className="btn btn-ghost" onClick={onMemories} tabIndex={tab}>
          <Icon name="photos" /> स्मृतियाँ देखें
        </button>
      </div>
      <p className="map-note">"रास्ता देखें" से Google Maps में श्री दाऊजी मंदिर तक दिशा-निर्देश खुलेंगे।</p>
    </div>
  );
}

/**
 * तीन-तह (tri-fold) पत्र — हर panel में पूरी सामग्री की प्रति, अपने तिहाई भाग पर clip।
 * Unfold के बाद एकल accessible पत्र रह जाता है।
 */
export default function InvitationScene({ reducedMotion, onMemories, toast }: Props) {
  const measure = useRef<HTMLDivElement>(null);
  const fold = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(0);
  const [phase, setPhase] = useState<'measure' | 'fold' | 'open'>(reducedMotion ? 'open' : 'measure');

  useLayoutEffect(() => {
    if (phase !== 'measure' || !measure.current) return;
    setH(measure.current.offsetHeight);
    setPhase('fold');
  }, [phase]);

  useLayoutEffect(() => {
    if (phase !== 'fold' || !fold.current) return;
    const ctx = gsap.context(() => {
      // बंद अवस्था: ऊपरी तह नीचे की ओर, निचली तह ऊपर की ओर मुड़ी हुई
      gsap.set('.panel-top', { transformOrigin: '50% 100%', rotateX: -179.5, z: 1 });
      gsap.set('.panel-bottom', { transformOrigin: '50% 0%', rotateX: 179.5, z: 2 });
      const tl = gsap.timeline({ onComplete: () => setPhase('open') });
      tl.from('.fold-stack', { y: 60, rotateX: 18, scale: 0.86, opacity: 0, duration: 0.9, ease: 'power3.out' })
        .to('.panel-bottom', { rotateX: 0, duration: 1.1, ease: 'power2.inOut' }, 0.6)
        .to('.panel-top', { rotateX: 0, duration: 1.1, ease: 'power2.inOut' }, 1.3)
        .to('.fold-stack', { rotateX: 0, duration: 0.6 }, 1.9);
    }, fold);
    return () => ctx.revert();
  }, [phase]);

  // शोकाकुल परिवार व निवेदन — scroll में आने पर हल्का reveal
  useEffect(() => {
    if (phase !== 'open') return;
    const els = document.querySelectorAll('.letter-open .reveal');
    if (reducedMotion || !('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.15 },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [phase, reducedMotion]);

  useLayoutEffect(() => {
    if (phase !== 'open') return;
    gsap.fromTo('.scene-invite .letter-actions .btn', { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.5, ease: 'power2.out' });
  }, [phase]);

  const third = h / 3;
  const panel = (cls: string, i: number, children: ReactNode) => (
    <div className={`panel ${cls}`} style={{ height: third, top: i * third }}>
      <div className="panel-front">
        <div className="panel-clip" style={{ top: -i * third, height: h }}>
          {children}
        </div>
      </div>
      <div className="panel-back" aria-hidden="true" />
    </div>
  );

  return (
    <section className="scene scene-invite" aria-label="श्राद्ध कार्यक्रम निमंत्रण">
      <div className="invite-wrap">
        {phase === 'measure' && (
          <div ref={measure} className="letter letter-measure" aria-hidden="true">
            <LetterContent onMemories={onMemories} toast={toast} interactive={false} />
          </div>
        )}
        {phase === 'fold' && (
          <div ref={fold} className="fold-scene" style={{ height: h }} aria-hidden="true">
            <div className="fold-stack" style={{ height: h }}>
              {panel('panel-top', 0, <div className="letter"><LetterContent onMemories={onMemories} toast={toast} interactive={false} /></div>)}
              {panel('panel-mid', 1, <div className="letter"><LetterContent onMemories={onMemories} toast={toast} interactive={false} /></div>)}
              {panel('panel-bottom', 2, <div className="letter"><LetterContent onMemories={onMemories} toast={toast} interactive={false} /></div>)}
            </div>
          </div>
        )}
        {phase === 'open' && (
          <div className="letter letter-open">
            <LetterContent onMemories={onMemories} toast={toast} interactive />
          </div>
        )}
      </div>
    </section>
  );
}
