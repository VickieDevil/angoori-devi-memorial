/**
 * Cinematic state machine
 *
 *  envelope ──OPEN──▶ opening ──▶ celestial ──▶ journey ──(ended)──▶ portrait
 *                                                                     │
 *  portrait ⇄ invitation ⇄ gallery ⇄ blessings ⇄ tribute  (NEXT / PREV / GOTO)
 *
 *  SKIP_INTRO  → portrait (किसी भी intro अवस्था से)
 *  VIEW_CEREMONY → invitation
 *  REPLAY → envelope, runId++ (सभी scenes व videos पूरी तरह remount/reset)
 */
export type Scene =
  | 'envelope'
  | 'opening'
  | 'celestial'
  | 'journey'
  | 'portrait'
  | 'invitation'
  | 'gallery'
  | 'blessings'
  | 'tribute';

export const INTRO_SCENES: Scene[] = ['envelope', 'opening', 'celestial', 'journey'];
export const CHAPTERS: { id: Scene; label: string; hash: string }[] = [
  { id: 'portrait', label: 'श्रद्धांजलि', hash: 'shraddhanjali' },
  { id: 'invitation', label: 'श्राद्ध कार्यक्रम', hash: 'karyakram' },
  { id: 'gallery', label: 'स्मृतियाँ', hash: 'smritiyan' },
  { id: 'blessings', label: 'आशीर्वाद', hash: 'aashirwad' },
  { id: 'tribute', label: 'दीप व पुष्प', hash: 'deep' },
];

export interface State {
  scene: Scene;
  runId: number;
  paused: boolean;
  muted: boolean;
  /** visitor ने intro पूरा देखा / skip किया — chapter bar दिखाने हेतु */
  introDone: boolean;
}

export type Action =
  | { type: 'OPEN' }
  | { type: 'ADVANCE_INTRO' }
  | { type: 'SKIP_INTRO' }
  | { type: 'VIEW_CEREMONY' }
  | { type: 'GOTO'; scene: Scene }
  | { type: 'NEXT' }
  | { type: 'PREV' }
  | { type: 'REPLAY' }
  | { type: 'TOGGLE_PAUSE' }
  | { type: 'SET_PAUSED'; paused: boolean }
  | { type: 'TOGGLE_MUTE' }
  | { type: 'SET_MUTED'; muted: boolean };

const INTRO_NEXT: Partial<Record<Scene, Scene>> = {
  opening: 'celestial',
  celestial: 'journey',
  journey: 'portrait',
};

export function sceneFromHash(): Scene | null {
  const h = window.location.hash.replace('#', '');
  return CHAPTERS.find((c) => c.hash === h)?.id ?? null;
}

export function initialState(): State {
  const fromHash = sceneFromHash();
  return {
    scene: fromHash ?? 'envelope',
    runId: 0,
    paused: false,
    muted: false,
    introDone: !!fromHash,
  };
}

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'OPEN':
      return s.scene === 'envelope' ? { ...s, scene: 'opening', paused: false } : s;
    case 'ADVANCE_INTRO': {
      const n = INTRO_NEXT[s.scene];
      if (!n) return s;
      return { ...s, scene: n, introDone: n === 'portrait' ? true : s.introDone };
    }
    case 'SKIP_INTRO':
      return { ...s, scene: 'portrait', introDone: true, paused: false };
    case 'VIEW_CEREMONY':
      return { ...s, scene: 'invitation', introDone: true, paused: false };
    case 'GOTO':
      return { ...s, scene: a.scene, introDone: true, paused: false };
    case 'NEXT':
    case 'PREV': {
      const i = CHAPTERS.findIndex((c) => c.id === s.scene);
      if (i < 0) return s;
      const j = a.type === 'NEXT' ? i + 1 : i - 1;
      if (j < 0 || j >= CHAPTERS.length) return s;
      return { ...s, scene: CHAPTERS[j].id, paused: false };
    }
    case 'REPLAY':
      return { ...s, scene: 'envelope', runId: s.runId + 1, paused: false, introDone: false };
    case 'TOGGLE_PAUSE':
      return { ...s, paused: !s.paused };
    case 'SET_PAUSED':
      return { ...s, paused: a.paused };
    case 'TOGGLE_MUTE':
      return { ...s, muted: !s.muted };
    case 'SET_MUTED':
      return { ...s, muted: a.muted };
  }
}
