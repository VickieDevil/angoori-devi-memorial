import { ASSETS } from '../data/memorial';

export type VideoId = 'journey' | 'blessings';

const pool = new Map<VideoId, HTMLVideoElement>();

export function getVideo(id: VideoId): HTMLVideoElement {
  let v = pool.get(id);
  if (!v) {
    v = document.createElement('video');
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.preload = 'none';
    v.loop = false;
    v.controls = false;
    v.disablePictureInPicture = true;
    v.setAttribute('disablepictureinpicture', '');
    v.setAttribute('controlslist', 'nodownload noplaybackrate nofullscreen');
    v.poster = ASSETS[id].poster;
    v.className = 'cine-video';
    v.setAttribute('aria-label', id === 'journey' ? 'स्वर्गारोहण यात्रा — चलचित्र' : 'अनंत आशीर्वाद — चलचित्र');
    pool.set(id, v);
  }
  return v;
}

/** पृष्ठभूमि में load शुरू करें (lazy) */
export function preloadVideo(id: VideoId) {
  const v = getVideo(id);
  if (!v.src) {
    v.src = ASSETS[id].src;
    v.preload = 'auto';
    v.load();
  }
}

/**
 * user gesture के भीतर call करें — iOS/Android पर बाद में ध्वनि सहित play की अनुमति हेतु।
 */
export function primeVideo(id: VideoId, muted: boolean) {
  const v = getVideo(id);
  preloadVideo(id);
  v.muted = muted;
  v.volume = 0; // desktop/Android पर unlock के दौरान कोई आवाज़ नहीं
  try {
    const p = v.play();
    if (p) {
      p.then(() => {
        v.pause();
        v.currentTime = 0;
        v.volume = 1;
      }).catch(() => {
        v.volume = 1;
      });
    }
  } catch {
    /* ignore */
  }
}

export function resetVideos() {
  pool.forEach((v) => {
    try {
      v.pause();
      v.currentTime = 0;
    } catch {
      /* ignore */
    }
  });
}
