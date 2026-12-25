export type FastingMode = 'fasting' | 'eating';

export type FastingFeeling = 'clear' | 'steady' | 'hungry' | 'low';

export interface FastingProtocol {
  id: string;
  label: string;
  name: string;
  badge: string;
  fastHours: number;
  eatHours: number;
  description: string;
}

export interface FastingStage {
  id: string;
  name: string;
  shortName: string;
  startHour: number;
  endHour: number | null;
  color: string;
  softBg: string;
  textClass: string;
  summary: string;
  tip: string;
}

export interface FastingLogEntry {
  id: string;
  protocolLabel: string;
  startedAt: string;
  endedAt: string;
  durationMinutes: number;
  targetHours: number;
  goalMet: boolean;
  waterGlasses: number;
  feeling: FastingFeeling;
  note?: string;
}

export const FASTING_PROTOCOLS: FastingProtocol[] = [
  {
    id: '12-12',
    label: '12:12',
    name: 'Circadian Start',
    badge: 'Beginner',
    fastHours: 12,
    eatHours: 12,
    description: 'Gentle overnight fast aligned with natural sleep cycles — easy first habit.',
  },
  {
    id: '14-10',
    label: '14:10',
    name: 'Daily Balance',
    badge: 'Gentle',
    fastHours: 14,
    eatHours: 10,
    description: 'Low-stress routine that gently trims late-night snacking.',
  },
  {
    id: '16-8',
    label: '16:8',
    name: 'Classic Lean Gains',
    badge: 'Most Popular',
    fastHours: 16,
    eatHours: 8,
    description: 'The everyday sweet spot: 16 hours fasting, an 8-hour balanced eating window.',
  },
  {
    id: '18-6',
    label: '18:6',
    name: 'Metabolic Push',
    badge: 'Intermediate',
    fastHours: 18,
    eatHours: 6,
    description: 'Extra two hours in the fat-burning window for experienced fasters.',
  },
  {
    id: '20-4',
    label: '20:4',
    name: 'Warrior Rhythm',
    badge: 'Advanced',
    fastHours: 20,
    eatHours: 4,
    description: 'Compact 4-hour nourishment window with a longer quiet digestive reset.',
  },
];

export const FASTING_STAGES: FastingStage[] = [
  {
    id: 'fed',
    name: 'Blood Sugar & Digestion',
    shortName: 'Digesting',
    startHour: 0,
    endHour: 4,
    color: '#6b7280',
    softBg: 'bg-stone-100 border-stone-200',
    textClass: 'text-stone-700',
    summary: 'Your body absorbs nutrients from your last meal while insulin levels gently peak and begin to settle.',
    tip: 'Brush your teeth or sip herbal tea to mark a clean transition into your fast.',
  },
  {
    id: 'early',
    name: 'Early Fasting & Glycogen Tap',
    shortName: 'Glycogen',
    startHour: 4,
    endHour: 12,
    color: '#5b7aa6',
    softBg: 'bg-sky-50 border-sky-200',
    textClass: 'text-sky-800',
    summary: 'Insulin drifts lower and your digestive tract rests as your body begins drawing on stored liver glycogen.',
    tip: 'Stay steady with plain water or unsweetened black coffee/tea.',
  },
  {
    id: 'fat-burning',
    name: 'Fat Burning Shift',
    shortName: 'Fat Burn',
    startHour: 12,
    endHour: 16,
    color: '#c9822d',
    softBg: 'bg-amber-50 border-amber-200',
    textClass: 'text-amber-900',
    summary: 'As glycogen drops, your body typically shifts more noticeably toward releasing stored fatty acids for fuel.',
    tip: 'Hunger often comes in brief 15-minute waves — sip cold water and take a short walk.',
  },
  {
    id: 'deep-fat',
    name: 'Deeper Fat Oxidation',
    shortName: 'Deep Burn',
    startHour: 16,
    endHour: 18,
    color: '#2e7d63',
    softBg: 'bg-emerald-50 border-emerald-200',
    textClass: 'text-emerald-900',
    summary: 'You have reached the classic 16:8 milestone with lower baseline insulin and steady fat-to-energy conversion.',
    tip: 'Breaking your fast soon? Start gently with protein, fiber, and healthy fats.',
  },
  {
    id: 'ketosis',
    name: 'Mild Ketosis & Cellular Renewal',
    shortName: 'Ketosis',
    startHour: 18,
    endHour: 24,
    color: '#6b5ca5',
    softBg: 'bg-violet-50 border-violet-200',
    textClass: 'text-violet-900',
    summary: 'Extended fasting windows may encourage higher ketone production and early cellular housekeeping signals.',
    tip: 'Pay attention to electrolytes (sodium, potassium, magnesium) and stop if you feel dizzy.',
  },
  {
    id: 'extended',
    name: 'Extended Fast Zone',
    shortName: 'Extended',
    startHour: 24,
    endHour: null,
    color: '#b05d52',
    softBg: 'bg-rose-50 border-rose-200',
    textClass: 'text-rose-900',
    summary: 'Long fasts beyond 24 hours place extra demand on hydration and electrolytes and are not right for everyone.',
    tip: 'Listen closely to your body and consult a healthcare professional for extended fasts.',
  },
];

export const FEELING_OPTIONS: Array<{ id: FastingFeeling; label: string }> = [
  { id: 'clear', label: 'Clear-headed' },
  { id: 'steady', label: 'Steady' },
  { id: 'hungry', label: 'Hungry' },
  { id: 'low', label: 'Low energy' },
];

export function getStageForElapsedHours(hours: number): FastingStage {
  const safe = Math.max(0, hours);
  for (let i = FASTING_STAGES.length - 1; i >= 0; i -= 1) {
    if (safe >= FASTING_STAGES[i].startHour) {
      return FASTING_STAGES[i];
    }
  }
  return FASTING_STAGES[0];
}

export function getNextStage(current: FastingStage): FastingStage | null {
  const idx = FASTING_STAGES.findIndex((s) => s.id === current.id);
  if (idx === -1 || idx >= FASTING_STAGES.length - 1) return null;
  return FASTING_STAGES[idx + 1];
}

export function formatHhMmSs(totalSeconds: number): string {
  const abs = Math.max(0, Math.floor(Math.abs(totalSeconds)));
  const hours = Math.floor(abs / 3600);
  const mins = Math.floor((abs % 3600) / 60);
  const secs = abs % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationCompact(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function toDatetimeLocalValue(timestampMs: number): string {
  const d = new Date(timestampMs);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatClockLabel(timestampMs: number): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestampMs));
}

export function computeFastingStats(logs: FastingLogEntry[]): {
  totalFasts: number;
  goalsMet: number;
  averageMinutes: number;
  longestMinutes: number;
  currentStreak: number;
} {
  if (logs.length === 0) {
    return {
      totalFasts: 0,
      goalsMet: 0,
      averageMinutes: 0,
      longestMinutes: 0,
      currentStreak: 0,
    };
  }

  const totalMinutes = logs.reduce((acc, l) => acc + l.durationMinutes, 0);
  const longestMinutes = logs.reduce((max, l) => Math.max(max, l.durationMinutes), 0);
  const goalsMet = logs.filter((l) => l.goalMet).length;

  // Count consecutive distinct calendar days ending today or yesterday
  const uniqueDays = Array.from(
    new Set(
      logs.map((l) => {
        const d = new Date(l.endedAt);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      })
    )
  ).sort((a, b) => b - a);

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dayMs = 86_400_000;
  let currentStreak = 0;

  if (uniqueDays.length > 0 && todayStart - uniqueDays[0] <= dayMs) {
    let expected = uniqueDays[0];
    for (const day of uniqueDays) {
      if (day === expected) {
        currentStreak += 1;
        expected -= dayMs;
      } else {
        break;
      }
    }
  }

  return {
    totalFasts: logs.length,
    goalsMet,
    averageMinutes: Math.round(totalMinutes / logs.length),
    longestMinutes,
    currentStreak,
  };
}

export function logsToCsv(logs: FastingLogEntry[]): string {
  const header = [
    'Protocol',
    'Started At',
    'Ended At',
    'Duration (min)',
    'Target (h)',
    'Goal Met',
    'Water (glasses)',
    'Feeling',
    'Note',
  ];
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const rows = logs.map((l) => [
    escape(l.protocolLabel),
    escape(l.startedAt),
    escape(l.endedAt),
    String(l.durationMinutes),
    String(l.targetHours),
    l.goalMet ? 'Yes' : 'No',
    String(l.waterGlasses),
    escape(l.feeling),
    escape(l.note ?? ''),
  ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
