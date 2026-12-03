import { lazy, Suspense, useCallback, useEffect, useReducer, useRef, useState } from 'react';
import gsap from 'gsap';
import { CHAPTERS, INTRO_SCENES, initialState, reducer, sceneFromHash, type Scene } from './lib/machine';
import { audio } from './lib/audio';
import { startPointer } from './lib/pointer';
import { preloadVideo, primeVideo, resetVideos } from './lib/videos';
import { shareNative } from './lib/share';
import { ASSETS, MEMORIAL } from './data/memorial';
import type { WorldMode } from './three/World';
import VideoStage from './components/VideoStage';
import { ChapterBar, CssEnvelope, IntroControls, LightVeil, SafeBoundary, Toast, TopControls, type VeilApi } from './components/Chrome';
import { GoldDefs } from './components/Ornaments';
import { Icon } from './components/Icons';
import PortraitScene from './scenes/PortraitScene';
import InvitationScene from './scenes/InvitationScene';
import GalleryScene from './scenes/GalleryScene';
import BlessingsScene from './scenes/BlessingsScene';
import TributeScene from './scenes/TributeScene';

const World = lazy(() => import('./three/World'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

const reducedMotionQuery = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const lowPowerGuess = () => {
  const n = navigator as Navigator & { deviceMemory?: number };
  return (n.deviceMemory !== undefined && n.deviceMemory <= 3) || (navigator.hardwareConcurrency ?? 8) <= 4 || Math.min(window.innerWidth, window.innerHeight) < 420;
};

export default function App() {
  const [s, dispatch] = useReducer(reducer, undefined, initialState);
  const [webgl, setWebgl] = useState(hasWebGL);
  const [worldReady, setWorldReady] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [blessVideo, setBlessVideo] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [reducedMotion] = useState(reducedMotionQuery);
  const [lowPower] = useState(lowPowerGuess);
  const veil = useRef<VeilApi>(null);
  const toastTimer = useRef(0);

  const toast = useCallback((m: string) => {
    setToastMsg(m);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(''), 2600);
  }, []);

  /* fonts — canvas textures में देवनागरी हेतु */
  useEffect(() => {
    const t = window.setTimeout(() => setFontsReady(true), 2500);
    Promise.all([
      document.fonts?.load('400 48px "Tiro Devanagari Hindi"', 'ॐ अंगूरी देवी'),
      document.fonts?.load('400 24px "Noto Serif Devanagari"', 'श्रद्धांजलि'),
    ])
      .catch(() => undefined)
      .finally(() => {
        window.clearTimeout(t);
        setFontsReady(true);
      });
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => startPointer(), []);

  /* WebGL नहीं → तुरंत तैयार */
  useEffect(() => {
    if (!webgl) setWorldReady(true);
  }, [webgl]);

  /* envelope दिखते ही primary video पृष्ठभूमि में load */
  useEffect(() => {
    if (s.scene === 'envelope' && worldReady) {
      const t = window.setTimeout(() => preloadVideo('journey'), 1200);
      return () => window.clearTimeout(t);
    }
  }, [s.scene, worldReady]);

  /* portrait के बाद gallery images पहले से ले आएँ */
  useEffect(() => {
    if (s.scene === 'portrait' || s.scene === 'invitation') {
      const t = window.setTimeout(() => {
        ASSETS.memories.forEach((m) => {
          const i = new Image();
          i.decoding = 'async';
          i.src = m.thumb;
        });
      }, 2500);
      return () => window.clearTimeout(t);
    }
  }, [s.scene]);

  /* pause */
  useEffect(() => {
    document.documentElement.classList.toggle('is-paused', s.paused);
    if (s.paused) gsap.globalTimeline.pause();
    else gsap.globalTimeline.resume();
    audio.suspend(s.paused);
  }, [s.paused]);

  /* mute */
  useEffect(() => audio.setMuted(s.muted), [s.muted]);

  /* hash sync — direct link / browser back */
  useEffect(() => {
    const c = CHAPTERS.find((x) => x.id === s.scene);
    const want = c ? `#${c.hash}` : '';
    if (window.location.hash !== want) history.replaceState(null, '', want || window.location.pathname + window.location.search);
  }, [s.scene]);

  /* hash बदलने पर (browser back/forward, साझा deep link) */
  useEffect(() => {
    const on = () => {
      const sc = sceneFromHash();
      if (sc) dispatch({ type: 'GOTO', scene: sc });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  /* chapter बदलने पर ऊपर scroll */
  useEffect(() => {
    document.querySelector('.scene-holder .scene')?.scrollTo?.({ top: 0 });
  }, [s.scene]);

  /* keyboard */
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input,textarea')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') dispatch({ type: 'NEXT' });
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') dispatch({ type: 'PREV' });
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  /* WebGL fallback: celestial को समयबद्ध CSS दृश्य से चलाएँ */
  useEffect(() => {
    if (webgl) return;
    if (s.scene === 'opening') {
      const t1 = window.setTimeout(() => veil.current?.in(0.7), 1700);
      const t2 = window.setTimeout(() => dispatch({ type: 'ADVANCE_INTRO' }), 2500);
      return () => [t1, t2].forEach(clearTimeout);
    }
    if (s.scene === 'celestial') {
      const t = window.setTimeout(() => dispatch({ type: 'ADVANCE_INTRO' }), reducedMotion ? 1500 : 3600);
      return () => clearTimeout(t);
    }
  }, [s.scene, webgl, reducedMotion]);

  /* celestial शुरू — प्रकाश से प्रकट */
  useEffect(() => {
    if (s.scene === 'celestial') veil.current?.out(1.6);
  }, [s.scene]);

  /* ---------- actions ---------- */

  const open = () => {
    if (s.scene !== 'envelope') return;
    audio.unlock();
    audio.startAmbient();
    primeVideo('journey', s.muted);
    dispatch({ type: 'OPEN' });
  };

  const jump = (type: 'SKIP_INTRO' | 'VIEW_CEREMONY') => {
    audio.unlock();
    audio.startAmbient();
    resetVideos();
    veil.current?.in(0.35);
    window.setTimeout(() => {
      dispatch({ type });
      veil.current?.out(1.2);
    }, 380);
  };

  const replay = () => {
    veil.current?.in(0.5);
    window.setTimeout(() => {
      resetVideos();
      gsap.globalTimeline.resume();
      dispatch({ type: 'REPLAY' });
      veil.current?.out(1.4);
    }, 520);
  };

  const go = (sc: Scene) => dispatch({ type: 'GOTO', scene: sc });

  const share = async () => {
    const r = await shareNative();
    if (r === 'shared') toast('धन्यवाद — साझा हो गया');
  };

  const onBlessVideo = useCallback((p: boolean) => setBlessVideo(p), []);

  /* ---------- 3D world mode ---------- */
  const mode: WorldMode =
    s.scene === 'envelope'
      ? 'envelope'
      : s.scene === 'opening'
        ? 'opening'
        : s.scene === 'celestial'
          ? 'celestial'
          : s.scene === 'journey' || (s.scene === 'blessings' && blessVideo)
            ? 'video'
            : s.scene === 'tribute'
              ? 'dusk'
              : 'ambient';

  const isIntro = INTRO_SCENES.includes(s.scene);
  const sky = mode === 'envelope' || mode === 'opening' || mode === 'dusk' ? 'sky-dusk' : 'sky-heaven';
  const ready = fontsReady && worldReady;

  return (
    <div className={`app ${sky} scene-${s.scene} ${reducedMotion ? 'reduced' : ''}`}>
      <GoldDefs />

      {/* पृष्ठभूमि आकाश (CSS layers) */}
      <div className="sky" aria-hidden="true">
        <div className="sky-layer sky-dusk-layer" />
        <div className="sky-layer sky-heaven-layer" />
        <div className="sky-sun" />
        {!webgl && (
          <div className="css-clouds">
            <span /><span /><span /><span />
          </div>
        )}
      </div>

      {/* 3D world */}
      {webgl && fontsReady && (
        <SafeBoundary onError={() => setWebgl(false)}>
          <Suspense fallback={null}>
            <World
              key={s.runId}
              mode={mode}
              paused={s.paused}
              reducedMotion={reducedMotion}
              lowPower={lowPower}
              onReady={() => setWorldReady(true)}
              onFlash={() => veil.current?.in(0.7)}
              onOpened={() => dispatch({ type: 'ADVANCE_INTRO' })}
              onCelestialDone={() => dispatch({ type: 'ADVANCE_INTRO' })}
            />
          </Suspense>
        </SafeBoundary>
      )}

      {/* Scene 01 — लिफ़ाफ़ा overlay */}
      {(s.scene === 'envelope' || s.scene === 'opening') && (
        <div className={`envelope-ui ${s.scene === 'opening' ? 'leaving' : ''}`}>
          {!webgl && <CssEnvelope opening={s.scene === 'opening'} />}
          <button className="envelope-hit" onClick={open} aria-label="स्मृति संदेश खोलें" tabIndex={-1} />
          <header className="envelope-title">
            <p className="om">ॐ</p>
            <p className="kicker">विनम्र श्रद्धांजलि</p>
            <h1 className="name">{MEMORIAL.name}</h1>
          </header>
          <div className="envelope-cta">
            <button className="btn btn-seal" onClick={open} disabled={!ready}>
              {ready ? 'स्मृति संदेश खोलें' : 'तैयार हो रहा है…'}
            </button>
            <p className="hint">लिफ़ाफ़े को स्पर्श करें</p>
          </div>
        </div>
      )}

      {/* Scene 03 — स्वर्गारोहण */}
      {s.scene === 'journey' && (
        <section className="scene scene-video" aria-label="एक सफर पूरा हुआ — चलचित्र" key={`j${s.runId}`}>
          <VideoStage
            id="journey"
            muted={s.muted}
            paused={s.paused}
            caption={{ lines: ['एक सफर पूरा हुआ,', 'एक अनंत यात्रा आरम्भ हुई।'], from: 1.4, to: 6.6 }}
            onNearEnd={() => veil.current?.in(1.0)}
            onEnd={() => {
              dispatch({ type: 'ADVANCE_INTRO' });
              veil.current?.out(2.0);
            }}
            onUnmute={() => dispatch({ type: 'SET_MUTED', muted: false })}
          />
        </section>
      )}

      {/* Scenes 04–08 */}
      <main className="scene-holder" key={`m${s.runId}`}>
        {s.scene === 'portrait' && <PortraitScene reducedMotion={reducedMotion} />}
        {s.scene === 'invitation' && <InvitationScene reducedMotion={reducedMotion} onMemories={() => go('gallery')} toast={toast} />}
        {s.scene === 'gallery' && <GalleryScene reducedMotion={reducedMotion} />}
        {s.scene === 'blessings' && (
          <BlessingsScene
            muted={s.muted}
            paused={s.paused}
            reducedMotion={reducedMotion}
            onVideo={onBlessVideo}
            onVeil={() => veil.current?.in(0.9)}
            onUnmute={() => dispatch({ type: 'SET_MUTED', muted: false })}
            onNext={() => go('tribute')}
          />
        )}
        {s.scene === 'tribute' && <TributeScene reducedMotion={reducedMotion} onMemories={() => go('gallery')} onReplay={replay} onShare={share} />}
      </main>

      {/* blessings video समाप्त → veil हटाएँ */}
      <BlessVeilWatcher active={s.scene === 'blessings' && !blessVideo} veil={veil} />

      <LightVeil ref={veil} />

      {/* नियंत्रण */}
      <TopControls
        muted={s.muted}
        paused={s.paused}
        showReplay={s.introDone}
        onMute={() => {
          audio.unlock();
          dispatch({ type: 'TOGGLE_MUTE' });
        }}
        onPause={() => dispatch({ type: 'TOGGLE_PAUSE' })}
        onReplay={replay}
        toast={toast}
      />
      {isIntro && <IntroControls onSkip={() => jump('SKIP_INTRO')} onCeremony={() => jump('VIEW_CEREMONY')} />}
      {!isIntro && !(s.scene === 'blessings' && blessVideo) && (
        <ChapterBar scene={s.scene} onGo={go} onPrev={() => dispatch({ type: 'PREV' })} onNext={() => dispatch({ type: 'NEXT' })} />
      )}
      {s.paused && (
        <button className="paused-badge" onClick={() => dispatch({ type: 'TOGGLE_PAUSE' })}>
          <Icon name="play" size={16} /> रुका हुआ — जारी रखें
        </button>
      )}
      <Toast msg={toastMsg} />

      {!ready && (
        <div className="loader" role="status">
          <span className="loader-om">ॐ</span>
          <span className="loader-text">स्मृति संदेश तैयार हो रहा है…</span>
        </div>
      )}
    </div>
  );
}

function BlessVeilWatcher({ active, veil }: { active: boolean; veil: React.RefObject<VeilApi> }) {
  useEffect(() => {
    if (active) veil.current?.out(1.6);
  }, [active, veil]);
  return null;
}
