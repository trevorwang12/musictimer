export type LofiPhase = 'focus' | 'shortBreak' | 'longBreak';

export type LofiClockLayout = 'split' | 'timer' | 'clock';

export type LofiFontStyle = 'sans' | 'serif' | 'mono';

export type LofiTrackId = 'rain' | 'cafe' | 'fireplace' | 'library' | 'kettle' | 'brown';

export interface LofiScene {
  id: string;
  name: string;
  subtitle: string;
  effect: 'rain' | 'dust' | 'stars' | 'steam' | 'embers' | 'none';
  gradientClass: string;
  swatch: string;
  accentHex: string;
  glowColor: string;
  defaultLevels: Record<LofiTrackId, number>;
  lofiPadDefault: number;
}

export interface LofiTrack {
  id: LofiTrackId;
  name: string;
  url: string;
  baseGain: number;
  accent: string;
}

export interface LofiTimerPreset {
  id: string;
  label: string;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
}

export interface LofiTodoItem {
  id: string;
  text: string;
  done: boolean;
}

export const LOFI_SCENES: LofiScene[] = [
  {
    id: 'tokyo-rain',
    name: 'Rainy Window',
    subtitle: 'Midnight indigo & soft glass rain',
    effect: 'rain',
    gradientClass: 'from-[#0b1320] via-[#132033] to-[#1a2232]',
    swatch: 'linear-gradient(135deg, #0b1320, #2c4a6b)',
    accentHex: '#7eb6e6',
    glowColor: 'rgba(126, 182, 230, 0.18)',
    defaultLevels: { rain: 58, cafe: 24, fireplace: 0, library: 0, kettle: 0, brown: 20 },
    lofiPadDefault: 45,
  },
  {
    id: 'midnight-library',
    name: 'Night Library',
    subtitle: 'Warm lamplight & floating dust',
    effect: 'dust',
    gradientClass: 'from-[#14100d] via-[#221912] to-[#19130f]',
    swatch: 'linear-gradient(135deg, #1a120b, #7a542d)',
    accentHex: '#e2b275',
    glowColor: 'rgba(226, 178, 117, 0.18)',
    defaultLevels: { rain: 28, cafe: 0, fireplace: 32, library: 54, kettle: 0, brown: 18 },
    lofiPadDefault: 35,
  },
  {
    id: 'sunset-rooftop',
    name: 'Dusk Rooftop',
    subtitle: 'Twilight plum, peach & quiet stars',
    effect: 'stars',
    gradientClass: 'from-[#141024] via-[#2d1d3a] to-[#4a2b3d]',
    swatch: 'linear-gradient(135deg, #1a122e, #9c5b6e)',
    accentHex: '#e8a8b8',
    glowColor: 'rgba(232, 168, 184, 0.18)',
    defaultLevels: { rain: 0, cafe: 38, fireplace: 0, library: 0, kettle: 0, brown: 34 },
    lofiPadDefault: 55,
  },
  {
    id: 'kyoto-tea',
    name: 'Tea Room',
    subtitle: 'Deep cedar pine & rising steam',
    effect: 'steam',
    gradientClass: 'from-[#0d1614] via-[#172622] to-[#121c1a]',
    swatch: 'linear-gradient(135deg, #0d1614, #3a6b5f)',
    accentHex: '#8bc7b5',
    glowColor: 'rgba(139, 199, 181, 0.18)',
    defaultLevels: { rain: 40, cafe: 22, fireplace: 0, library: 0, kettle: 48, brown: 0 },
    lofiPadDefault: 40,
  },
  {
    id: 'storm-cabin',
    name: 'Hearth Cabin',
    subtitle: 'Charcoal night & warm embers',
    effect: 'embers',
    gradientClass: 'from-[#151110] via-[#271813] to-[#131010]',
    swatch: 'linear-gradient(135deg, #18100d, #9a4a2a)',
    accentHex: '#ee9b68',
    glowColor: 'rgba(238, 155, 104, 0.2)',
    defaultLevels: { rain: 46, cafe: 0, fireplace: 62, library: 0, kettle: 0, brown: 16 },
    lofiPadDefault: 30,
  },
  {
    id: 'obsidian',
    name: 'Obsidian Dark',
    subtitle: 'Pure ultra-minimal focus canvas',
    effect: 'none',
    gradientClass: 'from-[#09090b] via-[#111114] to-[#09090b]',
    swatch: 'linear-gradient(135deg, #09090b, #27272a)',
    accentHex: '#a1a1aa',
    glowColor: 'rgba(255, 255, 255, 0.08)',
    defaultLevels: { rain: 0, cafe: 0, fireplace: 0, library: 0, kettle: 0, brown: 45 },
    lofiPadDefault: 0,
  },
];

export const LOFI_TRACKS: LofiTrack[] = [
  { id: 'rain', name: 'Rain on Window', url: '/audio/mixer/rain-on-window.mp3', baseGain: 0.85, accent: '#7eb6e6' },
  { id: 'cafe', name: 'Café Murmur', url: '/audio/cafe-ambiance.mp3', baseGain: 1.05, accent: '#d69f72' },
  { id: 'fireplace', name: 'Fireplace', url: '/audio/mixer/fireplace.mp3', baseGain: 0.8, accent: '#ee9b68' },
  { id: 'library', name: 'Library Air', url: '/audio/mixer/library.mp3', baseGain: 0.9, accent: '#e2b275' },
  { id: 'kettle', name: 'Kettle Steam', url: '/audio/mixer/kettle-steam.mp3', baseGain: 0.72, accent: '#8bc7b5' },
  { id: 'brown', name: 'Brown Noise', url: '/audio/mixer/brown-noise.mp3', baseGain: 0.62, accent: '#b8a08a' },
];

export const EMPTY_LOFI_LEVELS: Record<LofiTrackId, number> = {
  rain: 0,
  cafe: 0,
  fireplace: 0,
  library: 0,
  kettle: 0,
  brown: 0,
};

export const LOFI_TIMER_PRESETS: LofiTimerPreset[] = [
  { id: '15-3', label: '15 / 3', focusMinutes: 15, shortBreakMinutes: 3, longBreakMinutes: 10 },
  { id: '25-5', label: '25 / 5', focusMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15 },
  { id: '50-10', label: '50 / 10', focusMinutes: 50, shortBreakMinutes: 10, longBreakMinutes: 20 },
  { id: '90-20', label: '90 / 20', focusMinutes: 90, shortBreakMinutes: 20, longBreakMinutes: 30 },
];

export const LOFI_QUOTES = [
  'Quiet progress is still progress.',
  'One calm block at a time.',
  'Close the noise, keep the rhythm.',
  'Deep focus feels lighter in the dark.',
  'Stay with this page until the chime.',
  'Small consistent hours build big things.',
];

export const DEFAULT_LOFI_TODOS: LofiTodoItem[] = [
  { id: 'lf-1', text: 'Pick one main task for this session', done: false },
  { id: 'lf-2', text: 'Mute phone & close extra browser tabs', done: false },
  { id: 'lf-3', text: 'Review notes for 5 minutes before break', done: false },
];

export function formatMmSs(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
