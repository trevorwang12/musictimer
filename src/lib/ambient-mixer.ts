export type MixerTrackId =
  | 'rain'
  | 'library'
  | 'pages'
  | 'fireplace'
  | 'cafe'
  | 'kettle'
  | 'thunder'
  | 'brown';

export type MixerTrackCategory = 'rain' | 'space' | 'asmr' | 'warmth';

export interface MixerTrack {
  id: MixerTrackId;
  name: string;
  subtitle: string;
  url: string;
  category: MixerTrackCategory;
  /** Subtle per-track balance multiplier so every slider feels harmonious at 50%. */
  baseGain: number;
  /** Accent hex used for slider fill, active ring, and soft aura. */
  accent: string;
  /** Soft background glow class when track is active. */
  glow: string;
  /** Recommended default mix level for the landing view. */
  defaultVolume: number;
  /** Open-source attribution note. */
  credit: string;
}

export type MixerLevels = Record<MixerTrackId, number>;

export interface MixerPreset {
  id: string;
  name: string;
  description: string;
  mood: string;
  timerMinutes: number | null;
  fadeSeconds: number;
  levels: Partial<MixerLevels>;
}

export const MIXER_TRACKS: MixerTrack[] = [
  {
    id: 'rain',
    name: 'Rain on Window',
    subtitle: 'Soft droplets on reading-room glass',
    url: '/audio/mixer/rain-on-window.mp3',
    category: 'rain',
    baseGain: 0.85,
    accent: '#7aa7c7',
    glow: 'from-sky-400/20 via-sky-500/5 to-transparent',
    defaultVolume: 62,
    credit: 'Moodist (MIT / CC0 / Pixabay)',
  },
  {
    id: 'library',
    name: 'Library Hall',
    subtitle: 'Quiet wooden shelves & gentle room air',
    url: '/audio/mixer/library.mp3',
    category: 'space',
    baseGain: 0.95,
    accent: '#d8a657',
    glow: 'from-amber-400/20 via-amber-500/5 to-transparent',
    defaultVolume: 50,
    credit: 'Moodist (MIT / CC0 / Pixabay)',
  },
  {
    id: 'pages',
    name: 'Page Turning',
    subtitle: 'Subtle paper rustle & ASMR book turns',
    url: '/audio/mixer/paper-pages.mp3',
    category: 'asmr',
    baseGain: 1.0,
    accent: '#e2c799',
    glow: 'from-yellow-200/18 via-amber-300/5 to-transparent',
    defaultVolume: 30,
    credit: 'Moodist (MIT / CC0 / Pixabay)',
  },
  {
    id: 'fireplace',
    name: 'Hearth Fireplace',
    subtitle: 'Cozy crackling embers & warm wood pop',
    url: '/audio/mixer/fireplace.mp3',
    category: 'warmth',
    baseGain: 0.82,
    accent: '#e07a47',
    glow: 'from-orange-500/22 via-orange-600/5 to-transparent',
    defaultVolume: 28,
    credit: 'inchadney via Freesound / AmbientSounds (CC0)',
  },
  {
    id: 'cafe',
    name: 'Café & Tea House',
    subtitle: 'Muted conversation & ceramic cups',
    url: '/audio/cafe-ambiance.mp3',
    category: 'space',
    baseGain: 1.15,
    accent: '#c78c5d',
    glow: 'from-amber-600/20 via-stone-500/5 to-transparent',
    defaultVolume: 0,
    credit: 'Timer with Music Library',
  },
  {
    id: 'kettle',
    name: 'Tea Kettle Simmer',
    subtitle: 'Warm rising steam in a quiet tea room',
    url: '/audio/mixer/kettle-steam.mp3',
    category: 'asmr',
    baseGain: 0.72,
    accent: '#76a89a',
    glow: 'from-teal-400/20 via-emerald-500/5 to-transparent',
    defaultVolume: 0,
    credit: 'Moodist (MIT / CC0 / Pixabay)',
  },
  {
    id: 'thunder',
    name: 'Distant Thunder',
    subtitle: 'Slow rolling storm beyond the courtyard',
    url: '/audio/mixer/distant-thunder.mp3',
    category: 'rain',
    baseGain: 0.78,
    accent: '#8f96d1',
    glow: 'from-indigo-400/20 via-indigo-500/5 to-transparent',
    defaultVolume: 0,
    credit: 'Moodist (MIT / CC0 / Pixabay)',
  },
  {
    id: 'brown',
    name: 'Warm Brown Noise',
    subtitle: 'Deep low-end veil to block distractions',
    url: '/audio/mixer/brown-noise.mp3',
    category: 'warmth',
    baseGain: 0.62,
    accent: '#b48a6e',
    glow: 'from-stone-400/20 via-stone-500/5 to-transparent',
    defaultVolume: 0,
    credit: 'Moodist (MIT / CC0 / Pixabay)',
  },
];

export const EMPTY_LEVELS: MixerLevels = {
  rain: 0,
  library: 0,
  pages: 0,
  fireplace: 0,
  cafe: 0,
  kettle: 0,
  thunder: 0,
  brown: 0,
};

export function createLevels(overrides: Partial<MixerLevels>): MixerLevels {
  const result = { ...EMPTY_LEVELS };
  for (const track of MIXER_TRACKS) {
    const value = overrides[track.id];
    if (typeof value === 'number' && Number.isFinite(value)) {
      result[track.id] = Math.max(0, Math.min(100, Math.round(value)));
    }
  }
  return result;
}

export const DEFAULT_MIXER_LEVELS: MixerLevels = createLevels({
  rain: 62,
  library: 50,
  pages: 30,
  fireplace: 28,
});

export const MIXER_PRESETS: MixerPreset[] = [
  {
    id: 'rainy-library',
    name: 'Rainy Library',
    description: 'Glass-pane rainfall over a quiet wooden reading hall with soft page turns and distant embers.',
    mood: 'Deep Study',
    timerMinutes: 45,
    fadeSeconds: 60,
    levels: { rain: 62, library: 50, pages: 30, fireplace: 28 },
  },
  {
    id: 'cozy-tea-house',
    name: 'Rainy Tea House',
    description: 'Gentle rain, simmering tea kettle, warm room chatter, and low hearth crackle for relaxed focus.',
    mood: 'Café & Tea',
    timerMinutes: 30,
    fadeSeconds: 60,
    levels: { rain: 38, cafe: 48, kettle: 42, fireplace: 22 },
  },
  {
    id: 'midnight-reading',
    name: 'Late-Night Archive',
    description: 'Distraction-blocking brown noise blended beneath library air, light rain, and turning pages.',
    mood: 'Anti-Distraction',
    timerMinutes: 60,
    fadeSeconds: 120,
    levels: { rain: 44, library: 52, pages: 24, brown: 34 },
  },
  {
    id: 'stormy-hearth',
    name: 'Stormy Reading Nook',
    description: 'Heavy storm texture, rolling distant thunder, crackling fireplace, and quiet shelter inside.',
    mood: 'Cozy ASMR',
    timerMinutes: 45,
    fadeSeconds: 60,
    levels: { rain: 72, thunder: 45, fireplace: 55, library: 24 },
  },
  {
    id: 'deep-sleep-fade',
    name: 'Sleep Fade-Out',
    description: 'Low-frequency brown noise, soft rain, faraway thunder, and gentle hearth that fades silently to zero.',
    mood: 'Sleep Aid',
    timerMinutes: 60,
    fadeSeconds: 300,
    levels: { rain: 50, fireplace: 38, thunder: 20, brown: 44 },
  },
];

export const TIMER_DURATION_OPTIONS: Array<{ label: string; minutes: number | null }> = [
  { label: '∞', minutes: null },
  { label: '15m', minutes: 15 },
  { label: '30m', minutes: 30 },
  { label: '45m', minutes: 45 },
  { label: '60m', minutes: 60 },
  { label: '90m', minutes: 90 },
  { label: '120m', minutes: 120 },
];

export const FADE_WINDOW_OPTIONS: Array<{ label: string; seconds: number }> = [
  { label: '15s', seconds: 15 },
  { label: '30s', seconds: 30 },
  { label: '1m', seconds: 60 },
  { label: '2m', seconds: 120 },
  { label: '5m', seconds: 300 },
];

export const VALID_TRACK_IDS = new Set<string>(MIXER_TRACKS.map((t) => t.id));

/** Encode active mix + optional timer settings into compact URL search params. */
export function encodeMixToQuery(
  levels: MixerLevels,
  timerMinutes: number | null,
  fadeSeconds: number
): string {
  const parts = MIXER_TRACKS.filter((t) => levels[t.id] > 0).map(
    (t) => `${t.id}:${levels[t.id]}`
  );
  const params = new URLSearchParams();
  if (parts.length > 0) {
    params.set('mix', parts.join(','));
  }
  if (timerMinutes !== null) {
    params.set('t', String(timerMinutes));
    params.set('fade', String(fadeSeconds));
  }
  return params.toString();
}

/** Parse mix query params back into validated state, returning null if absent/invalid. */
export function decodeMixFromSearch(search: string): {
  levels?: MixerLevels;
  timerMinutes?: number | null;
  fadeSeconds?: number;
} | null {
  const params = new URLSearchParams(search);
  const mixRaw = params.get('mix');
  const tRaw = params.get('t');
  const fadeRaw = params.get('fade');

  if (!mixRaw && !tRaw && !fadeRaw) return null;

  const result: {
    levels?: MixerLevels;
    timerMinutes?: number | null;
    fadeSeconds?: number;
  } = {};

  if (mixRaw) {
    const overrides: Partial<MixerLevels> = {};
    let foundValid = false;
    for (const pair of mixRaw.split(',')) {
      const [id, valStr] = pair.split(':');
      if (!id || !VALID_TRACK_IDS.has(id)) continue;
      const num = Number.parseInt(valStr ?? '', 10);
      if (Number.isFinite(num) && num >= 0 && num <= 100) {
        overrides[id as MixerTrackId] = num;
        foundValid = true;
      }
    }
    if (foundValid) {
      result.levels = createLevels(overrides);
    }
  }

  if (tRaw !== null) {
    if (tRaw === '0' || tRaw === 'inf') {
      result.timerMinutes = null;
    } else {
      const mins = Number.parseInt(tRaw, 10);
      if (Number.isFinite(mins) && mins >= 1 && mins <= 480) {
        result.timerMinutes = mins;
      }
    }
  }

  if (fadeRaw !== null) {
    const secs = Number.parseInt(fadeRaw, 10);
    if (Number.isFinite(secs) && secs >= 5 && secs <= 600) {
      result.fadeSeconds = secs;
    }
  }

  return Object.keys(result).length > 0 ? result : null;
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
