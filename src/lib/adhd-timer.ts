export type AdhdPhase = 'focus' | 'shortBreak' | 'longBreak';

export type ChimeStyle = 'bowl' | 'marimba' | 'chime' | 'silent';

export type AdhdTrackId = 'rain' | 'cafe' | 'brown' | 'library' | 'white';

export type BreakAudioMode = 'duck' | 'pause' | 'keep';

export type CheckInIntent = 'starting' | 'continuing' | 'finishing';

export type SprintReflection = 'done' | 'progress' | 'stuck';

export interface AdhdRhythmPreset {
  id: string;
  name: string;
  badge: string;
  description: string;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  roundsBeforeLongBreak: number;
}

export interface AdhdAmbientTrack {
  id: AdhdTrackId;
  name: string;
  subtitle: string;
  url: string;
  baseGain: number;
  accent: string;
}

export interface CompanionRoom {
  id: string;
  name: string;
  statusLine: string;
  vibe: string;
  defaultLevels: Record<AdhdTrackId, number>;
  nudges: string[];
}

export interface MicroTask {
  id: string;
  text: string;
  done: boolean;
  estimatedSprints: number;
}

export interface TaskTemplate {
  id: string;
  label: string;
  steps: string[];
}

export interface SessionLogEntry {
  id: string;
  finishedAt: string;
  focusMinutes: number;
  taskLabel: string;
  reflection: SprintReflection;
}

export const ADHD_RHYTHM_PRESETS: AdhdRhythmPreset[] = [
  {
    id: 'micro-start',
    name: '5 / 2 Micro-Start',
    badge: 'Beat Inertia',
    description: 'Tiny commitment to bypass starting paralysis. Once rolling, keep going if flow hits.',
    focusMinutes: 5,
    shortBreakMinutes: 2,
    longBreakMinutes: 10,
    roundsBeforeLongBreak: 4,
  },
  {
    id: 'gentle-sprint',
    name: '10 / 3 Gentle Sprint',
    badge: 'Low Friction',
    description: 'Easy short focus blocks with quick breathers before attention drifts.',
    focusMinutes: 10,
    shortBreakMinutes: 3,
    longBreakMinutes: 12,
    roundsBeforeLongBreak: 4,
  },
  {
    id: 'adhd-classic',
    name: '15 / 5 ADHD Rhythm',
    badge: 'Most Popular',
    description: 'Short enough to feel safe, long enough to finish one meaningful micro-step.',
    focusMinutes: 15,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    roundsBeforeLongBreak: 4,
  },
  {
    id: 'pomodoro',
    name: '25 / 5 Pomodoro',
    badge: 'Classic',
    description: 'Traditional structured work block paired with gentle transitions and ambient noise.',
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 20,
    roundsBeforeLongBreak: 4,
  },
  {
    id: 'hyperfocus-guard',
    name: '45 / 10 Guardrail',
    badge: 'Deep Flow',
    description: 'Longer runway with a built-in halfway nudge so hyperfocus does not burn you out.',
    focusMinutes: 45,
    shortBreakMinutes: 10,
    longBreakMinutes: 25,
    roundsBeforeLongBreak: 3,
  },
];

export const ADHD_AMBIENT_TRACKS: AdhdAmbientTrack[] = [
  {
    id: 'rain',
    name: 'Rain on Window',
    subtitle: 'Soft glass droplets',
    url: '/audio/mixer/rain-on-window.mp3',
    baseGain: 0.85,
    accent: '#4a8ea8',
  },
  {
    id: 'cafe',
    name: 'Café Murmur',
    subtitle: 'Body-double coffee buzz',
    url: '/audio/cafe-ambiance.mp3',
    baseGain: 1.05,
    accent: '#b47849',
  },
  {
    id: 'brown',
    name: 'Warm Brown Noise',
    subtitle: 'Blocks racing thoughts',
    url: '/audio/mixer/brown-noise.mp3',
    baseGain: 0.62,
    accent: '#8a6b55',
  },
  {
    id: 'library',
    name: 'Library Hall',
    subtitle: 'Quiet shared study air',
    url: '/audio/mixer/library.mp3',
    baseGain: 0.9,
    accent: '#b58d3f',
  },
  {
    id: 'white',
    name: 'Soft White Noise',
    subtitle: 'Steady sound blanket',
    url: '/audio/white-noise.mp3',
    baseGain: 0.36,
    accent: '#64748b',
  },
];

export const EMPTY_ADHD_LEVELS: Record<AdhdTrackId, number> = {
  rain: 0,
  cafe: 0,
  brown: 0,
  library: 0,
  white: 0,
};

export const COMPANION_ROOMS: CompanionRoom[] = [
  {
    id: 'quiet-desk',
    name: 'Quiet Desk Mate',
    statusLine: 'Working calmly beside you',
    vibe: 'Rain + Library',
    defaultLevels: { rain: 48, cafe: 0, brown: 24, library: 42, white: 0 },
    nudges: [
      'Pick one tiny step — you do not have to finish the whole thing.',
      'Quick posture check: drop your shoulders and unclench your jaw.',
      'If a random thought pops up, drop it in the Parking Lot and stay here.',
      'Done poorly today beats planned perfectly next week.',
    ],
  },
  {
    id: 'cafe-table',
    name: 'Corner Café Table',
    statusLine: 'Gentle coffee-shop presence',
    vibe: 'Café + Rain',
    defaultLevels: { rain: 34, cafe: 56, brown: 0, library: 0, white: 0 },
    nudges: [
      'Just keep this tab open and work beside the soft café hum.',
      'Close the one extra browser tab that keeps pulling your eyes away.',
      'Drink a sip of water before diving into the next micro-step.',
      'Staying started is the hardest part — you are already past it.',
    ],
  },
  {
    id: 'brown-cocoon',
    name: 'Deep Focus Cocoon',
    statusLine: 'Low-stimulus noise blanket',
    vibe: 'Brown + Rain',
    defaultLevels: { rain: 28, cafe: 0, brown: 60, library: 0, white: 14 },
    nudges: [
      'Let the low rumble smooth out background chatter and restlessness.',
      'Notice the ring shrinking steadily — time is moving, just stay gentle.',
      'If you feel stuck, lower the bar by half and do the easiest line first.',
      'You can stop the moment the soft chime rings — no extra guilt.',
    ],
  },
  {
    id: 'silent-buddy',
    name: 'Silent Study Room',
    statusLine: 'Visual presence, zero noise',
    vibe: 'Quiet Mode',
    defaultLevels: { rain: 0, cafe: 0, brown: 0, library: 0, white: 0 },
    nudges: [
      'Quiet room, clear desk, one small win this block.',
      'Feel free to breathe slowly when the ring enters its final amber stretch.',
      'Stuck on a sentence? Write an ugly placeholder and move forward.',
      'Every checked box counts as momentum.',
    ],
  },
];

export const TASK_TEMPLATES: TaskTemplate[] = [
  {
    id: 'writing',
    label: 'Write a Doc',
    steps: [
      'Open the blank document and type the title only',
      'List 3 messy bullet points (zero editing)',
      'Turn bullet #1 into 2 rough sentences',
      'Read once and fix only the obvious typo',
    ],
  },
  {
    id: 'inbox',
    label: 'Inbox Zero',
    steps: [
      'Archive or delete 5 obvious newsletters/promo emails',
      'Reply to the 1 shortest, easiest message',
      'Star anything that takes more than 5 minutes for later',
      'Close the inbox tab when this sprint ends',
    ],
  },
  {
    id: 'study',
    label: 'Study Block',
    steps: [
      'Open the notes/chapter and skim just the headings',
      'Pick 1 concept to explain in your own words',
      'Write 3 quick bullets from memory without peeking',
      'Check gaps and park hard questions for the next block',
    ],
  },
  {
    id: 'reset',
    label: 'Desk Reset',
    steps: [
      'Put all trash and stray cups into one spot',
      'Stack loose papers into a single neat pile',
      'Wipe the space right in front of your keyboard',
      'Set a glass of water down for the next sprint',
    ],
  },
];

export const CHIME_OPTIONS: Array<{ id: ChimeStyle; label: string; description: string }> = [
  { id: 'bowl', label: 'Singing Bowl', description: 'Warm slow harmonic bell' },
  { id: 'marimba', label: 'Soft Marimba', description: 'Gentle two-note wood cue' },
  { id: 'chime', label: 'Wind Chime', description: 'Airy soft chord shimmer' },
  { id: 'silent', label: 'Visual Only', description: 'Pulse glow, zero alert sound' },
];

export const SOUND_SCENES: Array<{
  id: string;
  label: string;
  levels: Record<AdhdTrackId, number>;
}> = [
  {
    id: 'rain-library',
    label: 'Rain + Library',
    levels: { rain: 50, cafe: 0, brown: 20, library: 42, white: 0 },
  },
  {
    id: 'cafe-rain',
    label: 'Café + Rain',
    levels: { rain: 34, cafe: 56, brown: 0, library: 0, white: 0 },
  },
  {
    id: 'pure-brown',
    label: 'Warm Brown',
    levels: { rain: 0, cafe: 0, brown: 62, library: 0, white: 0 },
  },
  {
    id: 'mute-all',
    label: 'Silence',
    levels: { rain: 0, cafe: 0, brown: 0, library: 0, white: 0 },
  },
];

export const DEFAULT_TASKS: MicroTask[] = [
  { id: 'starter-1', text: 'Pick one small task and write it above', done: false, estimatedSprints: 1 },
  { id: 'starter-2', text: 'Close distracting tabs & put phone face down', done: false, estimatedSprints: 1 },
  { id: 'starter-3', text: 'Work on just the first easy 2 minutes', done: false, estimatedSprints: 1 },
];

export function formatMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function clampMinutes(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function encodeAdhdRoomQuery(state: {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  roundsBeforeLongBreak: number;
  roomId: string;
  chime: ChimeStyle;
  levels: Record<AdhdTrackId, number>;
  goal: string;
}): string {
  const params = new URLSearchParams();
  params.set('f', String(state.focusMinutes));
  params.set('sb', String(state.shortBreakMinutes));
  params.set('lb', String(state.longBreakMinutes));
  params.set('r', String(state.roundsBeforeLongBreak));
  params.set('room', state.roomId);
  params.set('chime', state.chime);
  const mixParts = ADHD_AMBIENT_TRACKS.filter((t) => state.levels[t.id] > 0).map(
    (t) => `${t.id}:${state.levels[t.id]}`
  );
  if (mixParts.length > 0) {
    params.set('mix', mixParts.join(','));
  }
  const trimmedGoal = state.goal.trim().slice(0, 80);
  if (trimmedGoal) {
    params.set('goal', trimmedGoal);
  }
  return params.toString();
}

export function decodeAdhdRoomFromSearch(search: string): Partial<{
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  roundsBeforeLongBreak: number;
  roomId: string;
  chime: ChimeStyle;
  levels: Record<AdhdTrackId, number>;
  goal: string;
}> | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  if (
    !params.has('f') &&
    !params.has('sb') &&
    !params.has('room') &&
    !params.has('mix') &&
    !params.has('goal')
  ) {
    return null;
  }

  const out: Partial<{
    focusMinutes: number;
    shortBreakMinutes: number;
    longBreakMinutes: number;
    roundsBeforeLongBreak: number;
    roomId: string;
    chime: ChimeStyle;
    levels: Record<AdhdTrackId, number>;
    goal: string;
  }> = {};

  if (params.has('f')) out.focusMinutes = clampMinutes(Number(params.get('f')), 1, 90, 15);
  if (params.has('sb')) out.shortBreakMinutes = clampMinutes(Number(params.get('sb')), 1, 30, 5);
  if (params.has('lb')) out.longBreakMinutes = clampMinutes(Number(params.get('lb')), 5, 45, 15);
  if (params.has('r')) out.roundsBeforeLongBreak = clampMinutes(Number(params.get('r')), 2, 6, 4);

  const room = params.get('room');
  if (room && COMPANION_ROOMS.some((r) => r.id === room)) {
    out.roomId = room;
  }

  const chime = params.get('chime');
  if (chime === 'bowl' || chime === 'marimba' || chime === 'chime' || chime === 'silent') {
    out.chime = chime;
  }

  const mixRaw = params.get('mix');
  if (mixRaw) {
    const validIds = new Set<string>(ADHD_AMBIENT_TRACKS.map((t) => t.id));
    const parsed: Record<AdhdTrackId, number> = { ...EMPTY_ADHD_LEVELS };
    for (const pair of mixRaw.split(',')) {
      const [id, val] = pair.split(':');
      if (id && validIds.has(id)) {
        const num = Number(val);
        if (Number.isFinite(num)) {
          parsed[id as AdhdTrackId] = Math.max(0, Math.min(100, Math.round(num)));
        }
      }
    }
    out.levels = parsed;
  }

  const goal = params.get('goal');
  if (goal) {
    out.goal = goal.slice(0, 80);
  }

  return out;
}
