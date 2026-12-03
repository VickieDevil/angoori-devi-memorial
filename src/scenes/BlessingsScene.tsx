import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ASSETS } from '../data/memorial';
import VideoStage from '../components/VideoStage';
import { Icon } from '../components/Icons';
import { Divider } from '../components/Ornaments';
import { preloadVideo } from '../lib/videos';

interface Props {
  muted: boolean;
  paused: boolean;
  reducedMotion: boolean;
  onVideo: (playing: boolean) => void;
  onVeil: () => void;
  onUnmute: () => void;
  onNext: () => void;
}

export default function BlessingsScene({ muted, paused, reducedMotion, onVideo, onVeil, onUnmute, onNext }: Props) {
  const [phase, setPhase] = useState<'invite' | 'video' | 'message'>('invite');
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    preloadVideo('blessings');
  }, []);

  useEffect(() => {
    onVideo(phase === 'video');
    return () => onVideo(false);
  }, [phase, onVideo]);

  useLayoutEffect(() => {
    if (!root.current || phase === 'video') return;
    const ctx = gsap.context(() => {
      const d = reducedMotion ? 0.01 : 1;
      gsap.from('.bl-anim', { opacity: 0, y: 18, filter: 'blur(8px)', stagger: 0.22, duration: 1.3 * d, ease: 'power3.out' });
    }, root);
    return () => ctx.revert();
  }, [phase, reducedMotion]);

  if (phase === 'video') {
    return (
      <section className="scene scene-video" aria-label="अनंत आशीर्वाद — चलचित्र">
        <VideoStage id="blessings" muted={muted} paused={paused} onNearEnd={onVeil} onEnd={() => setPhase('message')} onUnmute={onUnmute} />
        <button className="chip skip-video" onClick={() => setPhase('message')}>
          <Icon name="skip" size={16} /> संदेश पर जाएँ
        </button>
      </section>
    );
  }

  return (
    <section ref={root} className={`scene scene-blessings phase-${phase}`} aria-label="अनंत आशीर्वाद">
      <div className="bl-backdrop" aria-hidden="true" style={{ backgroundImage: `url(${phase === 'message' ? ASSETS.blessings.last : ASSETS.blessings.poster})` }} />
      {phase === 'invite' ? (
        <div className="bl-invite">
          <button className="bl-poster bl-anim" onClick={() => setPhase('video')} aria-label="अनंत आशीर्वाद चलचित्र चलाएँ">
            <img src={ASSETS.blessings.poster} alt="" width={720} height={1280} />
            <span className="bl-play"><Icon name="play" size={28} /></span>
          </button>
          <p className="bl-title bl-anim">अनंत आशीर्वाद</p>
          <div className="bl-actions bl-anim">
            <button className="btn btn-gold" onClick={() => setPhase('video')}>
              <Icon name="play" /> चलचित्र देखें
            </button>
            <button className="btn btn-ghost" onClick={() => setPhase('message')}>
              सीधे संदेश पढ़ें
            </button>
          </div>
        </div>
      ) : (
        <div className="bl-message">
          <p className="bl-dear bl-anim">दादी माँ,</p>
          <p className="bl-anim">आपका स्नेह हमारी धरोहर है।</p>
          <p className="bl-anim">आपका आशीर्वाद हमारी शक्ति है।</p>
          <p className="bl-anim">आपकी स्मृतियाँ हमारे हृदय में सदैव जीवित रहेंगी।</p>
          <Divider className="bl-anim" />
          <p className="bl-shanti bl-anim">ॐ शान्तिः शान्तिः शान्तिः</p>
          <div className="bl-actions bl-anim">
            <button className="btn btn-gold" onClick={onNext}>
              <Icon name="diya" /> दीप प्रज्वलित करें
            </button>
            <button className="btn btn-ghost" onClick={() => setPhase('video')}>
              <Icon name="replay" /> चलचित्र पुनः देखें
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
