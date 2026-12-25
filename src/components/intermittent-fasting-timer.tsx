'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  BellOff,
  CheckCircle2,
  Clock,
  Download,
  Droplets,
  Flame,
  History,
  Minus,
  Play,
  Plus,
  ShieldCheck,
  Square,
  Trash2,
  Utensils,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  FASTING_PROTOCOLS,
  FASTING_STAGES,
  FEELING_OPTIONS,
  computeFastingStats,
  formatClockLabel,
  formatDurationCompact,
  formatHhMmSs,
  getNextStage,
  getStageForElapsedHours,
  logsToCsv,
  toDatetimeLocalValue,
  type FastingFeeling,
  type FastingLogEntry,
  type FastingMode,
} from '@/lib/fasting-timer';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'twm-fasting-tracker-v1';

interface PersistedFastingState {
  mode: FastingMode;
  isActive: boolean;
  startTimestamp: number | null;
  fastHours: number;
  eatHours: number;
  protocolId: string;
  waterGlasses: number;
  displayMode: 'remaining' | 'elapsed';
  notificationsEnabled: boolean;
  logs: FastingLogEntry[];
}

const MILESTONE_HOURS = [4, 12, 16, 18, 24];

export function IntermittentFastingTimer() {
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState<number>(0);

  // Protocol & timer state
  const [mode, setMode] = useState<FastingMode>('fasting');
  const [protocolId, setProtocolId] = useState<string>('16-8');
  const [fastHours, setFastHours] = useState<number>(16);
  const [eatHours, setEatHours] = useState<number>(8);
  const [showCustom, setShowCustom] = useState(false);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [startTimestamp, setStartTimestamp] = useState<number | null>(null);
  const [displayMode, setDisplayMode] = useState<'remaining' | 'elapsed'>('remaining');
  const [showStartEditor, setShowStartEditor] = useState(false);

  // Habits, logging & notifications
  const [waterGlasses, setWaterGlasses] = useState<number>(0);
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(false);
  const [pendingEnd, setPendingEnd] = useState<{
    startedAt: number;
    endedAt: number;
    durationMinutes: number;
    targetHours: number;
    protocolLabel: string;
    waterGlasses: number;
  } | null>(null);
  const [selectedFeeling, setSelectedFeeling] = useState<FastingFeeling>('steady');
  const [endNote, setEndNote] = useState('');
  const [logs, setLogs] = useState<FastingLogEntry[]>([]);

  const notifiedGoalRef = useRef<number | null>(null);
  const originalTitleRef = useRef<string | null>(null);

  // Load saved state cleanly on client
  useEffect(() => {
    setNowMs(Date.now());
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<PersistedFastingState>;
        if (saved.mode === 'fasting' || saved.mode === 'eating') setMode(saved.mode);
        if (typeof saved.protocolId === 'string') setProtocolId(saved.protocolId);
        if (typeof saved.fastHours === 'number' && Number.isFinite(saved.fastHours)) {
          setFastHours(Math.max(1, Math.min(72, Math.round(saved.fastHours))));
        }
        if (typeof saved.eatHours === 'number' && Number.isFinite(saved.eatHours)) {
          setEatHours(Math.max(1, Math.min(23, Math.round(saved.eatHours))));
        }
        if (typeof saved.isActive === 'boolean') setIsActive(saved.isActive);
        if (typeof saved.startTimestamp === 'number' && Number.isFinite(saved.startTimestamp)) {
          setStartTimestamp(saved.startTimestamp);
        }
        if (typeof saved.waterGlasses === 'number' && Number.isFinite(saved.waterGlasses)) {
          setWaterGlasses(Math.max(0, Math.min(40, Math.round(saved.waterGlasses))));
        }
        if (saved.displayMode === 'remaining' || saved.displayMode === 'elapsed') {
          setDisplayMode(saved.displayMode);
        }
        if (typeof saved.notificationsEnabled === 'boolean') {
          setNotificationsEnabled(saved.notificationsEnabled);
        }
        if (Array.isArray(saved.logs)) {
          setLogs(saved.logs.slice(0, 100));
        }
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedFastingState = {
        mode,
        isActive,
        startTimestamp,
        fastHours,
        eatHours,
        protocolId,
        waterGlasses,
        displayMode,
        notificationsEnabled,
        logs,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [
    hydrated,
    mode,
    isActive,
    startTimestamp,
    fastHours,
    eatHours,
    protocolId,
    waterGlasses,
    displayMode,
    notificationsEnabled,
    logs,
  ]);

  // Live 1-second clock tick while active
  useEffect(() => {
    if (!hydrated) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, isActive ? 1000 : 15000);
    return () => window.clearInterval(id);
  }, [hydrated, isActive]);

  const targetHours = mode === 'fasting' ? fastHours : eatHours;
  const targetSeconds = targetHours * 3600;
  const elapsedSeconds =
    isActive && startTimestamp !== null && nowMs > 0
      ? Math.max(0, Math.floor((nowMs - startTimestamp) / 1000))
      : 0;
  const elapsedHours = elapsedSeconds / 3600;
  const remainingSeconds = Math.max(0, targetSeconds - elapsedSeconds);
  const overtimeSeconds = Math.max(0, elapsedSeconds - targetSeconds);
  const goalReached = isActive && elapsedSeconds >= targetSeconds;
  const progress = targetSeconds > 0 ? Math.min(1, elapsedSeconds / targetSeconds) : 0;

  const currentStage = useMemo(
    () => getStageForElapsedHours(mode === 'fasting' && isActive ? elapsedHours : 0),
    [mode, isActive, elapsedHours]
  );
  const nextStage = useMemo(() => getNextStage(currentStage), [currentStage]);

  const stats = useMemo(() => computeFastingStats(logs), [logs]);

  const protocolLabel = useMemo(() => {
    const found = FASTING_PROTOCOLS.find((p) => p.id === protocolId);
    return found ? found.label : `${fastHours}:${eatHours}`;
  }, [protocolId, fastHours, eatHours]);

  // Optional browser notification when fasting/eating goal is hit
  useEffect(() => {
    if (!isActive || !goalReached || !startTimestamp || !notificationsEnabled) return;
    if (notifiedGoalRef.current === startTimestamp) return;
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      notifiedGoalRef.current = startTimestamp;
      try {
        new Notification(
          mode === 'fasting' ? `${targetHours}h Fast Complete` : 'Eating Window Ending',
          {
            body:
              mode === 'fasting'
                ? 'You hit your target! Break your fast gently whenever you are ready.'
                : 'Ready to start your next calm overnight fast?',
          }
        );
      } catch {
        // Ignore restricted notification contexts
      }
    }
  }, [isActive, goalReached, startTimestamp, notificationsEnabled, mode, targetHours]);

  // Mirror status in browser tab title
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (originalTitleRef.current === null) {
      originalTitleRef.current = document.title;
    }
    if (isActive) {
      const label = goalReached
        ? `+${formatHhMmSs(overtimeSeconds)}`
        : displayMode === 'elapsed'
          ? formatHhMmSs(elapsedSeconds)
          : formatHhMmSs(remainingSeconds);
      document.title = `${label} · ${mode === 'fasting' ? 'Fasting' : 'Eating'} | Timer`;
    } else if (originalTitleRef.current) {
      document.title = originalTitleRef.current;
    }
    return () => {
      if (originalTitleRef.current) document.title = originalTitleRef.current;
    };
  }, [isActive, goalReached, overtimeSeconds, elapsedSeconds, remainingSeconds, displayMode, mode]);

  const handleSelectProtocol = (id: string) => {
    const preset = FASTING_PROTOCOLS.find((p) => p.id === id);
    if (!preset) return;
    setProtocolId(preset.id);
    setFastHours(preset.fastHours);
    setEatHours(preset.eatHours);
    setShowCustom(false);
  };

  const handleStart = (customStart?: number) => {
    const ts = customStart ?? Date.now();
    setStartTimestamp(ts);
    setNowMs(Date.now());
    setIsActive(true);
    setPendingEnd(null);
    if (mode === 'fasting') {
      setWaterGlasses(0);
    }
    notifiedGoalRef.current = null;
  };

  const handleEndSession = () => {
    if (!isActive || startTimestamp === null) return;
    const endedAt = Date.now();
    const durationMinutes = Math.max(1, Math.round((endedAt - startTimestamp) / 60000));
    setIsActive(false);

    if (mode === 'fasting') {
      setPendingEnd({
        startedAt: startTimestamp,
        endedAt,
        durationMinutes,
        targetHours: fastHours,
        protocolLabel,
        waterGlasses,
      });
      setSelectedFeeling(durationMinutes >= fastHours * 60 ? 'clear' : 'steady');
      setEndNote('');
    } else {
      // Transition cleanly back to fasting mode ready to start
      setMode('fasting');
      setStartTimestamp(null);
      setShowStartEditor(false);
    }
  };

  const handleSaveFastLog = () => {
    if (!pendingEnd) return;
    const entry: FastingLogEntry = {
      id: `fast-${Date.now()}`,
      protocolLabel: pendingEnd.protocolLabel,
      startedAt: new Date(pendingEnd.startedAt).toISOString(),
      endedAt: new Date(pendingEnd.endedAt).toISOString(),
      durationMinutes: pendingEnd.durationMinutes,
      targetHours: pendingEnd.targetHours,
      goalMet: pendingEnd.durationMinutes >= pendingEnd.targetHours * 60,
      waterGlasses: pendingEnd.waterGlasses,
      feeling: selectedFeeling,
      note: endNote.trim().slice(0, 140) || undefined,
    };
    setLogs((prev) => [entry, ...prev].slice(0, 100));
    setPendingEnd(null);
    setStartTimestamp(null);
    setShowStartEditor(false);
    // Offer eating window right away
    setMode('eating');
  };

  const handleDiscardPending = () => {
    setPendingEnd(null);
    setStartTimestamp(null);
    setShowStartEditor(false);
  };

  const adjustStartByMinutes = (deltaMinutes: number) => {
    const base = startTimestamp ?? Date.now();
    const candidate = Math.min(Date.now(), base + deltaMinutes * 60_000);
    setStartTimestamp(candidate);
    setNowMs(Date.now());
  };

  const setStartToLastNightEightPm = () => {
    const d = new Date();
    d.setHours(20, 0, 0, 0);
    if (d.getTime() > Date.now()) {
      d.setDate(d.getDate() - 1);
    }
    setStartTimestamp(d.getTime());
    setNowMs(Date.now());
    if (!isActive) {
      setIsActive(true);
    }
  };

  const handleDatetimeChange = (val: string) => {
    const parsed = new Date(val).getTime();
    if (!Number.isFinite(parsed)) return;
    setStartTimestamp(Math.min(Date.now(), parsed));
    setNowMs(Date.now());
  };

  const handleToggleNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (notificationsEnabled) {
      setNotificationsEnabled(false);
      return;
    }
    if (Notification.permission === 'granted') {
      setNotificationsEnabled(true);
    } else if (Notification.permission !== 'denied') {
      const res = await Notification.requestPermission();
      setNotificationsEnabled(res === 'granted');
    }
  };

  const handleExportCsv = useCallback(() => {
    if (logs.length === 0) return;
    const csv = logsToCsv(logs);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fasting-history-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [logs]);

  const handleSwitchMode = (nextMode: FastingMode) => {
    if (isActive) return;
    setMode(nextMode);
    setPendingEnd(null);
    setStartTimestamp(null);
    setShowStartEditor(false);
  };

  // Ring geometry
  const radius = 122;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const ringColor =
    mode === 'eating'
      ? '#4b7a9e'
      : goalReached
        ? '#2e7d63'
        : isActive
          ? currentStage.color
          : '#2e7d63';

  const endTimestamp =
    startTimestamp !== null ? startTimestamp + targetSeconds * 1000 : null;

  const mainTimeText = !isActive
    ? formatHhMmSs(targetSeconds)
    : goalReached
      ? `+${formatHhMmSs(overtimeSeconds)}`
      : displayMode === 'elapsed'
        ? formatHhMmSs(elapsedSeconds)
        : formatHhMmSs(remainingSeconds);

  const stageProgressPct = useMemo(() => {
    if (!isActive || mode !== 'fasting') return 0;
    if (currentStage.endHour === null) return 100;
    const span = currentStage.endHour - currentStage.startHour;
    return Math.max(0, Math.min(100, Math.round(((elapsedHours - currentStage.startHour) / span) * 100)));
  }, [isActive, mode, currentStage, elapsedHours]);

  return (
    <div className="space-y-6">
      {/* Protocol strip */}
      <div className="rounded-2xl border border-stone-200/90 bg-white/95 p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-stone-800">
            <Flame className="h-4 w-4 text-amber-600" />
            <span>Choose Fasting Rhythm</span>
          </div>
          <div className="inline-flex rounded-full border border-stone-200 bg-stone-50 p-0.5 text-xs">
            <button
              type="button"
              disabled={isActive}
              onClick={() => handleSwitchMode('fasting')}
              className={cn(
                'rounded-full px-3 py-1 font-medium transition disabled:cursor-not-allowed',
                mode === 'fasting' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-900'
              )}
            >
              Fasting
            </button>
            <button
              type="button"
              disabled={isActive}
              onClick={() => handleSwitchMode('eating')}
              className={cn(
                'rounded-full px-3 py-1 font-medium transition disabled:cursor-not-allowed',
                mode === 'eating' ? 'bg-sky-700 text-white' : 'text-stone-600 hover:text-stone-900'
              )}
            >
              Eating Window
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {FASTING_PROTOCOLS.map((preset) => {
            const selected = protocolId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectProtocol(preset.id)}
                className={cn(
                  'rounded-xl border px-3 py-2.5 text-left transition',
                  selected
                    ? 'border-emerald-700/70 bg-emerald-50/90 shadow-sm ring-1 ring-emerald-700/20'
                    : 'border-stone-200 bg-stone-50/60 hover:border-emerald-300 hover:bg-white'
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={cn('font-mono text-base font-bold', selected ? 'text-emerald-950' : 'text-stone-900')}>
                    {preset.label}
                  </span>
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.5 text-[10px] font-medium',
                      selected ? 'bg-emerald-700 text-white' : 'bg-stone-200/70 text-stone-600'
                    )}
                  >
                    {preset.badge}
                  </span>
                </div>
                <div className="mt-0.5 truncate text-[11px] text-stone-500">{preset.name}</div>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setProtocolId('custom');
              setShowCustom((v) => !v);
            }}
            className={cn(
              'rounded-xl border px-3 py-2.5 text-left transition',
              protocolId === 'custom'
                ? 'border-emerald-700/70 bg-emerald-50/90 shadow-sm ring-1 ring-emerald-700/20'
                : 'border-dashed border-stone-300 bg-white hover:border-emerald-400'
            )}
          >
            <div className="font-mono text-base font-bold text-stone-800">Custom</div>
            <div className="mt-0.5 text-[11px] text-stone-500">1–72h fast</div>
          </button>
        </div>

        {showCustom && (
          <div className="mt-3 grid max-w-md grid-cols-2 gap-3 rounded-xl border border-stone-200 bg-stone-50/80 p-3">
            <label className="space-y-1 text-xs font-medium text-stone-600">
              <span>Fast Duration (1–72h)</span>
              <input
                type="number"
                min={1}
                max={72}
                value={fastHours}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(72, Math.round(Number(e.target.value) || 16)));
                  setProtocolId('custom');
                  setFastHours(val);
                  if (val < 24) setEatHours(Math.max(1, 24 - val));
                }}
                className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 font-mono text-sm font-semibold text-stone-900"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-stone-600">
              <span>Eating Window (1–23h)</span>
              <input
                type="number"
                min={1}
                max={23}
                value={eatHours}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(23, Math.round(Number(e.target.value) || 8)));
                  setProtocolId('custom');
                  setEatHours(val);
                }}
                className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 font-mono text-sm font-semibold text-stone-900"
              />
            </label>
          </div>
        )}
      </div>

      {/* Main tracker grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Arc ring timer */}
        <section
          className={cn(
            'rounded-3xl border border-stone-200/90 bg-gradient-to-br p-5 shadow-md sm:p-7 lg:col-span-7',
            mode === 'eating'
              ? 'from-sky-50/80 via-white to-stone-50'
              : 'from-[#f8f6ef] via-white to-emerald-50/40'
          )}
        >
          {/* Top metadata row */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
                mode === 'eating'
                  ? 'border-sky-200 bg-sky-50 text-sky-900'
                  : goalReached
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : isActive
                      ? `${currentStage.softBg} ${currentStage.textClass}`
                      : 'border-stone-200 bg-white text-stone-700'
              )}
            >
              {mode === 'eating' ? (
                <>
                  <Utensils className="h-3.5 w-3.5" />
                  Eating Window ({eatHours}h)
                </>
              ) : goalReached ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Goal Reached · {currentStage.shortName}
                </>
              ) : isActive ? (
                <>
                  <Flame className="h-3.5 w-3.5" />
                  {currentStage.name}
                </>
              ) : (
                <>
                  <Clock className="h-3.5 w-3.5" />
                  Ready · {protocolLabel} Fast
                </>
              )}
            </span>

            <div className="flex items-center gap-2">
              {isActive && !goalReached && (
                <button
                  type="button"
                  onClick={() =>
                    setDisplayMode((d) => (d === 'remaining' ? 'elapsed' : 'remaining'))
                  }
                  className="rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-600 transition hover:border-stone-400 hover:text-stone-900"
                >
                  Show {displayMode === 'remaining' ? 'Elapsed' : 'Remaining'}
                </button>
              )}
              <button
                type="button"
                onClick={handleToggleNotifications}
                className="inline-flex h-7 items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 text-[11px] font-medium text-stone-600 hover:text-stone-900"
                title="Browser alert when your fasting target finishes"
              >
                {notificationsEnabled ? (
                  <Bell className="h-3 w-3 text-emerald-700" />
                ) : (
                  <BellOff className="h-3 w-3" />
                )}
                {notificationsEnabled ? 'Alert On' : 'Alert'}
              </button>
            </div>
          </div>

          {/* Circular SVG gauge with stage markers */}
          <div className="relative mx-auto flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 288 288" aria-hidden="true">
              <circle
                cx="144"
                cy="144"
                r={radius}
                fill="rgba(255,255,255,0.78)"
                stroke="#e7e5e4"
                strokeWidth="16"
              />
              <circle
                cx="144"
                cy="144"
                r={radius}
                fill="transparent"
                stroke={ringColor}
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="progress-ring transition-all duration-700 ease-linear"
              />
              {/* Milestone ticks on fasting ring */}
              {mode === 'fasting' &&
                MILESTONE_HOURS.filter((h) => h <= fastHours).map((h) => {
                  const angle = (h / fastHours) * 2 * Math.PI;
                  const cx = 144 + Math.cos(angle) * radius;
                  const cy = 144 + Math.sin(angle) * radius;
                  const reached = isActive && elapsedHours >= h;
                  return (
                    <circle
                      key={h}
                      cx={cx}
                      cy={cy}
                      r={reached ? 5.5 : 4.5}
                      fill={reached ? '#ffffff' : '#fafaf9'}
                      stroke={reached ? '#2e7d63' : '#a8a29e'}
                      strokeWidth="2.5"
                    />
                  );
                })}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-stone-400">
                {!isActive
                  ? mode === 'fasting'
                    ? 'Target Fast'
                    : 'Target Window'
                  : goalReached
                    ? 'Past Target'
                    : displayMode === 'elapsed'
                      ? 'Elapsed Time'
                      : 'Remaining'}
              </span>
              <div className="timer-display mt-1 font-mono text-4xl font-bold tracking-tight text-stone-900 tabular-nums sm:text-5xl">
                {mainTimeText}
              </div>
              <div className="mt-2 text-xs font-medium text-stone-500">
                {isActive
                  ? `${Math.min(100, Math.round(progress * 100))}% of ${targetHours}h goal`
                  : `${protocolLabel} rhythm · ${targetHours} hours`}
              </div>
              {mode === 'fasting' && isActive && nextStage && (
                <div className="mt-2 rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] text-stone-600">
                  Next: <strong>{nextStage.shortName}</strong> at{' '}
                  {formatClockLabel((startTimestamp ?? nowMs) + nextStage.startHour * 3600 * 1000)}
                </div>
              )}
            </div>
          </div>

          {/* Primary action buttons */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {!isActive ? (
              <>
                <Button
                  type="button"
                  size="lg"
                  onClick={() => handleStart()}
                  className={cn(
                    'h-12 min-w-[180px] gap-2 rounded-full px-6 text-sm font-semibold text-white shadow-md',
                    mode === 'eating'
                      ? 'bg-sky-700 hover:bg-sky-800'
                      : 'bg-stone-900 hover:bg-stone-800'
                  )}
                >
                  <Play className="h-4 w-4" />
                  {mode === 'fasting' ? `Start ${fastHours}h Fast` : `Start ${eatHours}h Window`}
                </Button>
                {mode === 'fasting' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={setStartToLastNightEightPm}
                    className="h-12 rounded-full border-stone-300 bg-white px-4 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                  >
                    Started 8:00 PM Last Night
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button
                  type="button"
                  size="lg"
                  onClick={handleEndSession}
                  className="h-12 min-w-[180px] gap-2 rounded-full bg-emerald-700 px-6 text-sm font-semibold text-white shadow-md hover:bg-emerald-800"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  {mode === 'fasting' ? 'End & Log Fast' : 'Finish Eating Window'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => setShowStartEditor((v) => !v)}
                  className="h-12 rounded-full border-stone-300 bg-white px-4 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Edit Start Time
                </Button>
              </>
            )}
          </div>

          {/* Start & Target clock timestamps */}
          {isActive && startTimestamp !== null && endTimestamp !== null && (
            <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-stone-200/80 bg-white/80 p-3.5 text-center text-xs">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wide text-stone-400">
                  Started
                </div>
                <div className="mt-0.5 font-semibold text-stone-800">
                  {formatClockLabel(startTimestamp)}
                </div>
              </div>
              <div className="border-l border-stone-200">
                <div className="text-[11px] font-medium uppercase tracking-wide text-stone-400">
                  Target End
                </div>
                <div className="mt-0.5 font-semibold text-stone-800">
                  {formatClockLabel(endTimestamp)}
                </div>
              </div>
            </div>
          )}

          {/* Retroactive start editor */}
          {isActive && showStartEditor && startTimestamp !== null && (
            <div className="mt-3 rounded-2xl border border-stone-200 bg-white p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-stone-700">Adjust When You Actually Started</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => adjustStartByMinutes(-60)}
                    className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 font-medium text-stone-700 hover:bg-stone-100"
                  >
                    −1h
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustStartByMinutes(-30)}
                    className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 font-medium text-stone-700 hover:bg-stone-100"
                  >
                    −30m
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustStartByMinutes(30)}
                    className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 font-medium text-stone-700 hover:bg-stone-100"
                  >
                    +30m
                  </button>
                </div>
              </div>
              <input
                type="datetime-local"
                value={toDatetimeLocalValue(startTimestamp)}
                max={toDatetimeLocalValue(nowMs || Date.now())}
                onChange={(e) => handleDatetimeChange(e.target.value)}
                className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900"
              />
            </div>
          )}

          {/* End fast reflection & log save drawer */}
          {pendingEnd && (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-emerald-950">
                    Log Your {formatDurationCompact(pendingEnd.durationMinutes)} Fast
                  </h3>
                  <p className="text-xs text-emerald-800">
                    {pendingEnd.durationMinutes >= pendingEnd.targetHours * 60
                      ? `Target hit (${pendingEnd.protocolLabel})! Break gently with protein & hydration.`
                      : `Every hour counts — saved locally in your private browser history.`}
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                  How did you feel?
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {FEELING_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedFeeling(opt.id)}
                      className={cn(
                        'rounded-full border px-3 py-1 text-xs font-medium transition',
                        selectedFeeling === opt.id
                          ? 'border-emerald-700 bg-emerald-700 text-white'
                          : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                maxLength={140}
                value={endNote}
                onChange={(e) => setEndNote(e.target.value)}
                placeholder="Optional note (e.g. felt great after black coffee, broke fast with eggs)…"
                className="mt-3 w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-stone-800 placeholder:text-stone-400"
              />

              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleSaveFastLog}
                  className="rounded-full bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Save to Local History
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleDiscardPending}
                  className="rounded-full text-xs text-stone-600"
                >
                  Discard
                </Button>
              </div>
            </div>
          )}

          {/* Hydration companion strip */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200/80 bg-white/85 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <Droplets className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-stone-800">Hydration Check</div>
                <div className="text-[11px] text-stone-500">
                  {waterGlasses} glasses ({waterGlasses * 250} ml) this session
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-full border-stone-200"
                onClick={() => setWaterGlasses((g) => Math.max(0, g - 1))}
                aria-label="Remove one glass of water"
              >
                <Minus className="h-3.5 w-3.5" />
              </Button>
              <span className="w-7 text-center font-mono text-sm font-bold text-stone-800">
                {waterGlasses}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-full border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100"
                onClick={() => setWaterGlasses((g) => Math.min(40, g + 1))}
                aria-label="Add one glass of water"
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </section>

        {/* Right: Metabolic stages timeline */}
        <aside className="rounded-3xl border border-stone-200/90 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-stone-900">Metabolic Fasting Stages</h2>
              <p className="text-xs text-stone-500">
                Approximate hourly guide while fasting (individual timing varies)
              </p>
            </div>
          </div>

          <ol className="space-y-2.5">
            {FASTING_STAGES.map((stage) => {
              const isCurrent = mode === 'fasting' && isActive && currentStage.id === stage.id;
              const isCompleted =
                mode === 'fasting' &&
                isActive &&
                stage.endHour !== null &&
                elapsedHours >= stage.endHour;
              const rangeLabel =
                stage.endHour === null ? `${stage.startHour}h+` : `${stage.startHour}–${stage.endHour}h`;
              const etaMs =
                isActive && mode === 'fasting' && startTimestamp !== null && !isCompleted && !isCurrent
                  ? startTimestamp + stage.startHour * 3600 * 1000
                  : null;

              return (
                <li
                  key={stage.id}
                  className={cn(
                    'rounded-2xl border p-3.5 transition-all',
                    isCurrent
                      ? `${stage.softBg} shadow-sm`
                      : isCompleted
                        ? 'border-emerald-200/70 bg-emerald-50/30'
                        : 'border-stone-200/70 bg-stone-50/40'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: isCompleted ? '#2e7d63' : stage.color }}
                      />
                      <span className="text-xs font-bold text-stone-900">{stage.name}</span>
                    </div>
                    <span className="shrink-0 rounded-full bg-white/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-stone-600 ring-1 ring-stone-200/80">
                      {isCompleted ? 'Done' : rangeLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">{stage.summary}</p>
                  {isCurrent && (
                    <div className="mt-2.5 space-y-1.5">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/80">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${stageProgressPct}%`, backgroundColor: stage.color }}
                        />
                      </div>
                      <p className="text-[11px] font-medium text-stone-700">Tip: {stage.tip}</p>
                    </div>
                  )}
                  {etaMs !== null && (
                    <p className="mt-1.5 text-[11px] text-stone-400">
                      Estimated start: {formatClockLabel(etaMs)}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="mt-4 rounded-xl border border-stone-200/70 bg-stone-50 px-3 py-2.5 text-[11px] text-stone-600">
            Riding out a craving wave? Try a{' '}
            <Link href="/timer/5-minutes-music" className="font-semibold text-emerald-800 underline underline-offset-2">
              5-min distraction timer
            </Link>{' '}
            or calm down with the{' '}
            <Link href="/ambient-noise-mixer" className="font-semibold text-emerald-800 underline underline-offset-2">
              Ambient Noise Mixer
            </Link>
            .
          </div>
        </aside>
      </div>

      {/* Private Local History & Stats */}
      <section className="rounded-3xl border border-stone-200/90 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
              <History className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">Private Local Fasting Log</h2>
              <p className="flex items-center gap-1 text-xs text-stone-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                Stored only in your browser — never uploaded, zero account required
              </p>
            </div>
          </div>
          {logs.length > 0 && (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleExportCsv}
                className="h-8 gap-1.5 rounded-full border-stone-200 text-xs text-stone-700"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setLogs([])}
                className="h-8 rounded-full text-xs text-stone-500 hover:text-red-600"
              >
                Clear All
              </Button>
            </div>
          )}
        </div>

        {/* Summary stat cards */}
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-stone-100 bg-stone-50/70 p-3.5">
            <div className="text-[11px] font-medium text-stone-500">Total Fasts</div>
            <div className="mt-1 font-mono text-2xl font-bold text-stone-900">{stats.totalFasts}</div>
          </div>
          <div className="rounded-2xl border border-stone-100 bg-stone-50/70 p-3.5">
            <div className="text-[11px] font-medium text-stone-500">Current Streak</div>
            <div className="mt-1 font-mono text-2xl font-bold text-emerald-800">
              {stats.currentStreak}d
            </div>
          </div>
          <div className="rounded-2xl border border-stone-100 bg-stone-50/70 p-3.5">
            <div className="text-[11px] font-medium text-stone-500">Average Fast</div>
            <div className="mt-1 font-mono text-2xl font-bold text-stone-900">
              {stats.averageMinutes > 0 ? formatDurationCompact(stats.averageMinutes) : '—'}
            </div>
          </div>
          <div className="rounded-2xl border border-stone-100 bg-stone-50/70 p-3.5">
            <div className="text-[11px] font-medium text-stone-500">Longest Fast</div>
            <div className="mt-1 font-mono text-2xl font-bold text-amber-700">
              {stats.longestMinutes > 0 ? formatDurationCompact(stats.longestMinutes) : '—'}
            </div>
          </div>
        </div>

        {logs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-200 py-8 text-center text-sm text-stone-400">
            No completed fasts yet. Start a 16:8 fast above (or click &ldquo;Started 8:00 PM Last Night&rdquo;) to record your first cycle.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Plan</th>
                  <th className="py-2.5 pr-4">Duration</th>
                  <th className="py-2.5 pr-4">Water</th>
                  <th className="py-2.5 pr-4">Mood</th>
                  <th className="py-2.5 pr-4">Note</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {logs.map((entry) => (
                  <tr key={entry.id} className="align-middle">
                    <td className="py-3 pr-4 font-medium text-stone-800">
                      {new Intl.DateTimeFormat(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      }).format(new Date(entry.endedAt))}
                    </td>
                    <td className="py-3 pr-4 font-mono font-semibold text-stone-700">
                      {entry.protocolLabel}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={cn(
                          'inline-flex rounded-full px-2 py-0.5 font-mono font-semibold',
                          entry.goalMet
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-stone-100 text-stone-600'
                        )}
                      >
                        {formatDurationCompact(entry.durationMinutes)}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-stone-600">{entry.waterGlasses} glasses</td>
                    <td className="py-3 pr-4 capitalize text-stone-600">{entry.feeling}</td>
                    <td className="max-w-[200px] truncate py-3 pr-4 text-stone-500">
                      {entry.note || '—'}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setLogs((prev) => prev.filter((item) => item.id !== entry.id))}
                        className="rounded-md p-1 text-stone-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete log entry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
