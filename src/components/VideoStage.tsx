import { useEffect, useRef, useState } from 'react';
import { getVideo, type VideoId } from '../lib/videos';
import { ASSETS } from '../data/memorial';
import { audio } from '../lib/audio';

interface Caption {
  lines: string[];
  from: number;
  to: number;
}

interface Props {
  id: VideoId;
  muted: boolean;
  paused: boolean;
  caption?: Caption;
  /** अंत से ~1s पहले — प्रकाश में विलय शुरू करने हेतु */
  onNearEnd: () => void;
  onEnd: () => void;
  onUnmute: () => void;
}

type Status = 'loading' | 'playing' | 'needs-tap' | 'error';

/**
 * Full-screen cinematic video:
 *  - मूल 9:16 अनुपात (कोई खिंचाव नहीं), native controls नहीं
 *  - desktop पर उसी video के रंगों से बना धुंधला atmospheric extension
 *  - एक बार चलता है (loop नहीं)
 *  - autoplay रुके तो muted retry → फिर भी रुके तो tap-to-play
 *  - load न हो तो अंतिम-frame poster के साथ आगे बढ़ता है
 */
export default function VideoStage({ id, muted, paused, caption, onNearEnd, onEnd, onUnmute }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const mirror = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<Status>('loading');
  const statusRef = useRef<Status>('loading');
  statusRef.current = status;
  const [t, setT] = useState(0);
  const [autoMuted, setAutoMuted] = useState(false);
  const near = useRef(false);
  const ended = useRef(false);
  const cb = useRef({ onNearEnd, onEnd });
  cb.current = { onNearEnd, onEnd };

  const finish = () => {
    if (ended.current) return;
    ended.current = true;
    if (!near.current) {
      near.current = true;
      cb.current.onNearEnd();
    }
    window.setTimeout(() => cb.current.onEnd(), 900);
  };

  useEffect(() => {
    const v = getVideo(id);
    host.current!.appendChild(v);
    near.current = false;
    ended.current = false;
    if (!v.src) {
      v.src = ASSETS[id].src;
      v.preload = 'auto';
    }
    v.loop = false;
    v.muted = muted;
    v.volume = 1;
    try {
      v.currentTime = 0;
    } catch {
      /* metadata अभी नहीं */
    }
    audio.duck(true);

    const onTime = () => {
      setT(v.currentTime);
      if (!near.current && v.duration && v.currentTime >= v.duration - 1.0) {
        near.current = true;
        cb.current.onNearEnd();
      }
    };
    const onEnded = () => finish();
    const onPlaying = () => setStatus('playing');
    const onError = () => {
      setStatus('error');
      window.setTimeout(finish, 4200);
    };
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('ended', onEnded);
    v.addEventListener('playing', onPlaying);
    v.addEventListener('error', onError);

    const tryPlay = async () => {
      try {
        await v.play();
      } catch (e) {
        if ((e as DOMException)?.name === 'AbortError') return;
        // ध्वनि सहित अनुमति नहीं — muted प्रयास
        try {
          v.muted = true;
          setAutoMuted(true);
          await v.play();
        } catch {
          setStatus('needs-tap');
        }
      }
    };
    void tryPlay();

    // stall guard: 12s तक शुरू न हो तो fallback
    const guard = window.setTimeout(() => {
      if (v.currentTime < 0.05 && statusRef.current === 'loading') {
        setStatus('error');
        window.setTimeout(finish, 4200);
      }
    }, 12000);

    // atmospheric mirror (धुंधला extension)
    let raf = 0;
    const cv = mirror.current;
    const ctx = cv?.getContext('2d', { alpha: false });
    const draw = () => {
      if (ctx && cv && v.readyState >= 2) {
        const vw = v.videoWidth || 720;
        const vh = v.videoHeight || 1280;
        // cover-crop: video का मध्य भाग canvas भरता है
        const ca = cv.width / cv.height;
        const va = vw / vh;
        let sw = vw;
        let sh = vh;
        if (va > ca) sw = vh * ca;
        else sh = vw / ca;
        ctx.drawImage(v, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, cv.width, cv.height);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(guard);
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('ended', onEnded);
      v.removeEventListener('playing', onPlaying);
      v.removeEventListener('error', onError);
      v.pause();
      if (v.parentNode) v.parentNode.removeChild(v);
      audio.duck(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    const v = getVideo(id);
    if (!autoMuted) v.muted = muted;
  }, [muted, id, autoMuted]);

  useEffect(() => {
    const v = getVideo(id);
    if (ended.current) return;
    if (paused) v.pause();
    else if (status === 'playing' || status === 'loading') void v.play().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const tapPlay = () => {
    const v = getVideo(id);
    v.muted = muted;
    setAutoMuted(false);
    void v.play().then(() => setStatus('playing')).catch(() => {
      setStatus('error');
      window.setTimeout(finish, 4200);
    });
  };

  const unmute = () => {
    const v = getVideo(id);
    v.muted = false;
    setAutoMuted(false);
    onUnmute();
  };

  const showCap = caption && t >= caption.from && t <= caption.to;

  return (
    <div className={`video-stage status-${status}`}>
      <canvas ref={mirror} className="video-mirror" width={48} height={27} aria-hidden="true" />
      <img className="video-mirror-fallback" src={ASSETS[id].poster} alt="" aria-hidden="true" />
      <div className="video-vignette" aria-hidden="true" />
      <div className="video-frame">
        <div ref={host} className="video-host" />
        {status === 'error' && <img className="video-poster-fallback" src={ASSETS[id].last} alt="" />}
        <div className="video-frame-glow" aria-hidden="true" />
      </div>
      {caption && (
        <div className={`video-caption ${showCap ? 'show' : ''}`} aria-live="polite">
          {caption.lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      )}
      {status === 'needs-tap' && (
        <button className="video-tap" onClick={tapPlay}>
          <span className="video-tap-icon" aria-hidden="true">▶</span>
          <span>यात्रा देखें</span>
        </button>
      )}
      {autoMuted && status === 'playing' && (
        <button className="chip video-unmute" onClick={unmute}>
          ध्वनि चालू करें
        </button>
      )}
      {status === 'loading' && <div className="video-loading" aria-label="चलचित्र लोड हो रहा है"><span /></div>}
    </div>
  );
}
