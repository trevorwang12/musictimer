'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Circle,
  Clock,
  Headphones,
  ListTodo,
  Maximize2,
  Minimize2,
  Music2,
  Pause,
  Pin,
  Play,
  Plus,
  RotateCcw,
  Settings2,
  SkipForward,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { LofiAudioEngine } from '@/lib/lofi-audio';
import {
  DEFAULT_LOFI_TODOS,
  EMPTY_LOFI_LEVELS,
  LOFI_QUOTES,
  LOFI_SCENES,
  LOFI_TIMER_PRESETS,
  LOFI_TRACKS,
  formatMmSs,
  type LofiClockLayout,
  type LofiFontStyle,
  type LofiPhase,
  type LofiTodoItem,
  type LofiTrackId,
} from '@/lib/lofi-studio';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'twm-lofi-studio-v1';

// Deterministic coordinates so SSR and client hydration always match 100%
const RAIN_DROPS = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 3.7 + 2) % 100}%`,
  height: `${44 + (i % 5) * 16}px`,
  duration: `${1.1 + (i % 6) * 0.22}s`,
  delay: `-${(i * 0.37) % 2.4}s`,
}));

const FLOAT_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 5.9 + 6) % 92}%`,
  top: `${16 + (i * 11) % 72}%`,
  size: `${2 + (i % 3) * 1.5}px`,
  duration: `${6 + (i % 5) * 2.2}s`,
  delay: `-${(i * 0.8) % 6}s`,
}));

const STARS = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 4.3 + 4) % 94}%`,
  top: `${6 + (i * 7.1) % 44}%`,
  size: `${1.5 + (i % 3)}px`,
  duration: `${3 + (i % 4) * 1.4}s`,
  delay: `-${(i * 0.5) % 4}s`,
}));

const STEAM_WISPS = Array.from({ length: 7 }, (_, i) => ({
  left: `${16 + i * 11}%`,
  width: `${60 + (i % 3) * 32}px`,
  duration: `${9 + (i % 3) * 2.5}s`,
  delay: `-${i * 1.7}s`,
}));

interface PersistedLofi {
  sceneId: string;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  clockLayout: LofiClockLayout;
  fontStyle: LofiFontStyle;
  showQuote: boolean;
  showMotion: boolean;
  bellEnabled: boolean;
  autoStartBreaks: boolean;
  levels: Record<LofiTrackId, number>;
  lofiPadLevel: number;
  masterVolume: number;
  todos: LofiTodoItem[];
  pinnedTodoId: string | null;
}

export function LofiPomodoroStudio() {
  const [hydrated, setHydrated] = useState(false);

  // Scene & aesthetics
  const [sceneId, setSceneId] = useState<string>(LOFI_SCENES[0].id);
  const [clockLayout, setClockLayout] = useState<LofiClockLayout>('split');
  const [fontStyle, setFontStyle] = useState<LofiFontStyle>('sans');
  const [showQuote, setShowQuote] = useState(true);
  const [showMotion, setShowMotion] = useState(true);
  const [zenMode, setZenMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'mixer' | 'todo' | 'settings'>('mixer');
  const [quoteIdx, setQuoteIdx] = useState(0);

  // Timer state
  const [phase, setPhase] = useState<LofiPhase>('focus');
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [shortBreakMinutes, setShortBreakMinutes] = useState(5);
  const [longBreakMinutes, setLongBreakMinutes] = useState(15);
  const [round, setRound] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [autoStartBreaks, setAutoStartBreaks] = useState(false);
  const [bellEnabled, setBellEnabled] = useState(true);

  // Live clock display
  const [clockText, setClockText] = useState('--:--');
  const [dateText, setDateText] = useState('');

  // Audio state
  const [levels, setLevels] = useState<Record<LofiTrackId, number>>(
    () => ({ ...LOFI_SCENES[0].defaultLevels })
  );
  const [lofiPadLevel, setLofiPadLevel] = useState(LOFI_SCENES[0].lofiPadDefault);
  const [masterVolume, setMasterVolume] = useState(72);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  // To-do state
  const [todos, setTodos] = useState<LofiTodoItem[]>(DEFAULT_LOFI_TODOS);
  const [todoInput, setTodoInput] = useState('');
  const [pinnedTodoId, setPinnedTodoId] = useState<string | null>(DEFAULT_LOFI_TODOS[0].id);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<LofiAudioEngine | null>(null);
  const originalTitleRef = useRef<string | null>(null);

  const getEngine = useCallback(() => {
    if (!audioRef.current) audioRef.current = new LofiAudioEngine();
    return audioRef.current;
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
      if (originalTitleRef.current !== null && typeof document !== 'undefined') {
        document.title = originalTitleRef.current;
      }
    };
  }, []);

  // Load persisted settings
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hour12: false }).format(now)
      );
      setDateText(
        new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(now)
      );
    };
    updateClock();
    const clk = window.setInterval(updateClock, 15000);

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw) as Partial<PersistedLofi>;
        if (typeof s.sceneId === 'string' && LOFI_SCENES.some((sc) => sc.id === s.sceneId)) {
          setSceneId(s.sceneId);
        }
        if (typeof s.focusMinutes === 'number' && Number.isFinite(s.focusMinutes)) {
          const fm = Math.max(1, Math.min(180, Math.round(s.focusMinutes)));
          setFocusMinutes(fm);
          setSecondsLeft(fm * 60);
        }
        if (typeof s.shortBreakMinutes === 'number') {
          setShortBreakMinutes(Math.max(1, Math.min(60, Math.round(s.shortBreakMinutes))));
        }
        if (typeof s.longBreakMinutes === 'number') {
          setLongBreakMinutes(Math.max(5, Math.min(60, Math.round(s.longBreakMinutes))));
        }
        if (s.clockLayout === 'split' || s.clockLayout === 'timer' || s.clockLayout === 'clock') {
          setClockLayout(s.clockLayout);
        }
        if (s.fontStyle === 'sans' || s.fontStyle === 'serif' || s.fontStyle === 'mono') {
          setFontStyle(s.fontStyle);
        }
        if (typeof s.showQuote === 'boolean') setShowQuote(s.showQuote);
        if (typeof s.showMotion === 'boolean') setShowMotion(s.showMotion);
        if (typeof s.bellEnabled === 'boolean') setBellEnabled(s.bellEnabled);
        if (typeof s.autoStartBreaks === 'boolean') setAutoStartBreaks(s.autoStartBreaks);
        if (s.levels && typeof s.levels === 'object') {
          const merged = { ...EMPTY_LOFI_LEVELS };
          for (const t of LOFI_TRACKS) {
            const v = s.levels[t.id];
            if (typeof v === 'number' && Number.isFinite(v)) {
              merged[t.id] = Math.max(0, Math.min(100, Math.round(v)));
            }
          }
          setLevels(merged);
        }
        if (typeof s.lofiPadLevel === 'number') {
          setLofiPadLevel(Math.max(0, Math.min(100, Math.round(s.lofiPadLevel))));
        }
        if (typeof s.masterVolume === 'number') {
          setMasterVolume(Math.max(0, Math.min(100, Math.round(s.masterVolume))));
        }
        if (Array.isArray(s.todos)) setTodos(s.todos);
        if (s.pinnedTodoId === null || typeof s.pinnedTodoId === 'string') {
          setPinnedTodoId(s.pinnedTodoId);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }

    return () => window.clearInterval(clk);
  }, []);

  // Persist locally
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedLofi = {
        sceneId,
        focusMinutes,
        shortBreakMinutes,
        longBreakMinutes,
        clockLayout,
        fontStyle,
        showQuote,
        showMotion,
        bellEnabled,
        autoStartBreaks,
        levels,
        lofiPadLevel,
        masterVolume,
        todos,
        pinnedTodoId,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [
    hydrated,
    sceneId,
    focusMinutes,
    shortBreakMinutes,
    longBreakMinutes,
    clockLayout,
    fontStyle,
    showQuote,
    showMotion,
    bellEnabled,
    autoStartBreaks,
    levels,
    lofiPadLevel,
    masterVolume,
    todos,
    pinnedTodoId,
  ]);

  // Listen to fullscreen changes
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const activeScene = useMemo(
    () => LOFI_SCENES.find((s) => s.id === sceneId) ?? LOFI_SCENES[0],
    [sceneId]
  );

  const pinnedTodo = useMemo(
    () => todos.find((t) => t.id === pinnedTodoId && !t.done) ?? null,
    [todos, pinnedTodoId]
  );

  const durationForPhase = useCallback(
    (p: LofiPhase) =>
      p === 'focus'
        ? focusMinutes * 60
        : p === 'shortBreak'
          ? shortBreakMinutes * 60
          : longBreakMinutes * 60,
    [focusMinutes, shortBreakMinutes, longBreakMinutes]
  );

  const advancePhase = useCallback(
    (natural: boolean) => {
      if (natural && bellEnabled) getEngine().playSoftBell();
      if (phase === 'focus') {
        const next: LofiPhase = round >= 4 ? 'longBreak' : 'shortBreak';
        setPhase(next);
        setSecondsLeft(durationForPhase(next));
        setIsRunning(natural && autoStartBreaks);
        setQuoteIdx((i) => (i + 1) % LOFI_QUOTES.length);
      } else {
        setRound((r) => (phase === 'longBreak' ? 1 : r + 1));
        setPhase('focus');
        setSecondsLeft(durationForPhase('focus'));
        setIsRunning(false);
      }
    },
    [phase, round, bellEnabled, autoStartBreaks, durationForPhase, getEngine]
  );

  // Countdown tick
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimeout(() => advancePhase(true), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, advancePhase]);

  // Tab title countdown
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (originalTitleRef.current === null) originalTitleRef.current = document.title;
    if (isRunning) {
      document.title = `${formatMmSs(secondsLeft)} · ${phase === 'focus' ? 'Focus' : 'Break'} | Lo-Fi Studio`;
    } else if (originalTitleRef.current) {
      document.title = originalTitleRef.current;
    }
  }, [isRunning, secondsLeft, phase]);

  // Sync Web Audio mixer + procedural lo-fi chord pad
  useEffect(() => {
    if (!hydrated || (!audioRef.current && !audioPlaying)) return;
    void audioRef.current?.sync(levels, lofiPadLevel, masterVolume, audioPlaying, muted);
  }, [hydrated, levels, lofiPadLevel, masterVolume, audioPlaying, muted]);

  const handleToggleRun = () => {
    setIsRunning((prev) => {
      const next = !prev;
      if (next && !audioPlaying) {
        const eng = getEngine();
        eng.ensureContext();
        setAudioPlaying(true);
        void eng.sync(levels, lofiPadLevel, masterVolume, true, muted);
      }
      return next;
    });
  };

  const handleToggleAudio = () => {
    const eng = getEngine();
    eng.ensureContext();
    setAudioPlaying((prev) => {
      const next = !prev;
      void eng.sync(levels, lofiPadLevel, masterVolume, next, muted);
      return next;
    });
  };

  const handleSelectScene = (id: string) => {
    const scene = LOFI_SCENES.find((s) => s.id === id);
    if (!scene) return;
    setSceneId(scene.id);
    setLevels({ ...scene.defaultLevels });
    setLofiPadLevel(scene.lofiPadDefault);
  };

  const handleApplyPreset = (presetId: string) => {
    const p = LOFI_TIMER_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setFocusMinutes(p.focusMinutes);
    setShortBreakMinutes(p.shortBreakMinutes);
    setLongBreakMinutes(p.longBreakMinutes);
    setPhase('focus');
    setIsRunning(false);
    setSecondsLeft(p.focusMinutes * 60);
  };

  const handleSwitchPhase = (target: LofiPhase) => {
    setPhase(target);
    setIsRunning(false);
    setSecondsLeft(durationForPhase(target));
  };

  const handleToggleFullscreen = async () => {
    if (!stageRef.current || typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      try {
        await stageRef.current.requestFullscreen();
      } catch {
        // Fallback to Zen mode visually
        setZenMode((v) => !v);
      }
    } else {
      await document.exitFullscreen();
    }
  };

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = todoInput.trim();
    if (!cleaned) return;
    const item: LofiTodoItem = {
      id: `lf-${Date.now()}`,
      text: cleaned,
      done: false,
    };
    setTodos((prev) => [...prev, item]);
    if (!pinnedTodoId) setPinnedTodoId(item.id);
    setTodoInput('');
  };

  const clockFontClass =
    fontStyle === 'serif'
      ? 'font-serif tracking-tight'
      : fontStyle === 'mono'
        ? 'font-mono tracking-tight'
        : 'font-sans tracking-[-0.04em]';

  const completedTodos = todos.filter((t) => t.done).length;

  return (
    <div
      ref={stageRef}
      className={cn(
        'relative flex min-h-[78vh] w-full flex-col justify-between overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br text-white shadow-2xl transition-colors duration-1000',
        activeScene.gradientClass,
        isFullscreen && 'min-h-screen rounded-none border-none'
      )}
    >
      {/* Animated atmospheric background layer */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Soft ambient aura glow */}
        <div
          className={cn(
            'absolute left-1/3 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl',
            showMotion && 'lofi-aura'
          )}
          style={{ background: activeScene.glowColor }}
        />

        {showMotion && activeScene.effect === 'rain' && (
          <div className="absolute inset-0">
            {RAIN_DROPS.map((d, i) => (
              <span
                key={i}
                className="lofi-raindrop absolute -top-16 w-px bg-gradient-to-b from-transparent via-sky-200/70 to-transparent"
                style={{
                  left: d.left,
                  height: d.height,
                  animationDuration: d.duration,
                  animationDelay: d.delay,
                }}
              />
            ))}
          </div>
        )}

        {showMotion && (activeScene.effect === 'dust' || activeScene.effect === 'embers') && (
          <div className="absolute inset-0">
            {FLOAT_PARTICLES.map((p, i) => (
              <span
                key={i}
                className="lofi-dust absolute rounded-full"
                style={{
                  left: p.left,
                  top: p.top,
                  width: p.size,
                  height: p.size,
                  backgroundColor:
                    activeScene.effect === 'embers' ? 'rgba(255,168,108,0.85)' : 'rgba(245,212,158,0.75)',
                  animationDuration: p.duration,
                  animationDelay: p.delay,
                }}
              />
            ))}
          </div>
        )}

        {showMotion && activeScene.effect === 'stars' && (
          <div className="absolute inset-0">
            {STARS.map((s, i) => (
              <span
                key={i}
                className="lofi-star absolute rounded-full bg-amber-100"
                style={{
                  left: s.left,
                  top: s.top,
                  width: s.size,
                  height: s.size,
                  animationDuration: s.duration,
                  animationDelay: s.delay,
                }}
              />
            ))}
          </div>
        )}

        {showMotion && activeScene.effect === 'steam' && (
          <div className="absolute inset-x-0 bottom-0 h-64">
            {STEAM_WISPS.map((w, i) => (
              <span
                key={i}
                className="lofi-steam absolute bottom-0 h-36 rounded-full bg-emerald-100/20 blur-2xl"
                style={{
                  left: w.left,
                  width: w.width,
                  animationDuration: w.duration,
                  animationDelay: w.delay,
                }}
              />
            ))}
          </div>
        )}

        {/* Subtle radial vignette for crisp legibility */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.45)_100%)]" />
      </div>

      {/* Top minimal studio bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-7">
        <div className="flex items-center gap-2.5">
          <span
            className="h-2.5 w-2.5 rounded-full shadow-sm"
            style={{ backgroundColor: activeScene.accentHex }}
          />
          <span className="text-xs font-medium tracking-wide text-white/80">
            {activeScene.name} · Round {round}/4
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Audio quick toggle */}
          <button
            type="button"
            onClick={handleToggleAudio}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition',
              audioPlaying && !muted
                ? 'border-white/25 bg-white/15 text-white'
                : 'border-white/10 bg-black/25 text-white/70 hover:bg-white/10 hover:text-white'
            )}
          >
            {audioPlaying && !muted ? <Music2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {audioPlaying && !muted ? 'Sound On' : 'Play Sound'}
          </button>

          <button
            type="button"
            onClick={() => setZenMode((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/25 px-3 py-1.5 text-xs font-medium text-white/75 backdrop-blur-md transition hover:bg-white/10 hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {zenMode ? 'Show Panels' : 'Zen'}
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-black/25 text-white/75 backdrop-blur-md transition hover:bg-white/10 hover:text-white"
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Main split-screen workspace */}
      <div
        className={cn(
          'relative z-10 grid flex-1 items-center gap-6 px-5 py-6 sm:px-8',
          zenMode ? 'grid-cols-1' : 'lg:grid-cols-12'
        )}
      >
        {/* Left: Split-screen aesthetic clock & timer */}
        <div
          className={cn(
            'flex flex-col items-center justify-center text-center',
            zenMode ? 'col-span-1' : 'lg:col-span-7'
          )}
        >
          {/* Phase tabs */}
          <div className="mb-5 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/30 p-1 backdrop-blur-md">
            {(['focus', 'shortBreak', 'longBreak'] as LofiPhase[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleSwitchPhase(p)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-medium transition',
                  phase === p
                    ? 'bg-white text-zinc-950 shadow-sm'
                    : 'text-white/70 hover:text-white'
                )}
              >
                {p === 'focus' ? 'Focus' : p === 'shortBreak' ? 'Short Break' : 'Long Break'}
              </button>
            ))}
          </div>

          {/* Pinned active task */}
          {pinnedTodo && (
            <div className="mb-4 inline-flex max-w-md items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs text-white/90 backdrop-blur-md">
              <Pin className="h-3 w-3 shrink-0" style={{ color: activeScene.accentHex }} />
              <span className="truncate">{pinnedTodo.text}</span>
            </div>
          )}

          {/* Split-screen / Timer / Clock display */}
          {clockLayout === 'split' ? (
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-baseline sm:gap-8">
              <div>
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45">
                  {phase === 'focus' ? 'Focus Timer' : 'Break Timer'}
                </div>
                <div
                  className={cn(
                    'text-6xl font-bold leading-none text-white tabular-nums drop-shadow-md sm:text-7xl md:text-8xl',
                    clockFontClass
                  )}
                >
                  {formatMmSs(secondsLeft)}
                </div>
              </div>
              <div className="hidden h-16 w-px bg-white/15 sm:block" />
              <div className="text-center sm:text-left">
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45">
                  {dateText || 'Local Time'}
                </div>
                <div
                  className={cn(
                    'text-3xl font-medium leading-none text-white/70 tabular-nums sm:text-4xl',
                    clockFontClass
                  )}
                >
                  {clockText}
                </div>
              </div>
            </div>
          ) : clockLayout === 'timer' ? (
            <div
              className={cn(
                'text-7xl font-bold leading-none text-white tabular-nums drop-shadow-lg sm:text-8xl md:text-[7.5rem]',
                clockFontClass
              )}
            >
              {formatMmSs(secondsLeft)}
            </div>
          ) : (
            <div>
              <div className="mb-2 text-xs uppercase tracking-[0.25em] text-white/50">{dateText}</div>
              <div
                className={cn(
                  'text-7xl font-bold leading-none text-white tabular-nums drop-shadow-lg sm:text-8xl md:text-[7.5rem]',
                  clockFontClass
                )}
              >
                {clockText}
              </div>
              <div className="mt-3 text-sm font-mono text-white/55">
                Session: {formatMmSs(secondsLeft)}
              </div>
            </div>
          )}

          {/* Soft whisper quote */}
          {showQuote && (
            <p className="mt-5 max-w-md text-sm font-light italic text-white/65">
              &ldquo;{LOFI_QUOTES[quoteIdx % LOFI_QUOTES.length]}&rdquo;
            </p>
          )}

          {/* Transport controls */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleToggleRun}
              className="inline-flex h-12 min-w-[148px] items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-zinc-950 shadow-lg transition hover:scale-[1.02] hover:bg-white/95"
            >
              {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isRunning ? 'Pause' : 'Start Focus'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setSecondsLeft(durationForPhase(phase));
              }}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20"
              aria-label="Reset timer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => advancePhase(false)}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20"
              aria-label="Next phase"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          {/* Quick preset pills */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
            {LOFI_TIMER_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleApplyPreset(p.id)}
                className={cn(
                  'rounded-full border px-3 py-1 font-mono text-[11px] transition',
                  focusMinutes === p.focusMinutes && shortBreakMinutes === p.shortBreakMinutes
                    ? 'border-white/40 bg-white/20 text-white'
                    : 'border-white/10 bg-black/20 text-white/60 hover:bg-white/10 hover:text-white'
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Frosted dark-glass split panel (Mixer / To-Do / Settings) */}
        {!zenMode && (
          <aside className="rounded-3xl border border-white/12 bg-black/35 p-4 shadow-2xl backdrop-blur-xl sm:p-5 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-white/8 p-1">
                <button
                  type="button"
                  onClick={() => setDrawerTab('mixer')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition',
                    drawerTab === 'mixer' ? 'bg-white text-zinc-950' : 'text-white/70 hover:text-white'
                  )}
                >
                  <Headphones className="h-3.5 w-3.5" />
                  Mixer
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('todo')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition',
                    drawerTab === 'todo' ? 'bg-white text-zinc-950' : 'text-white/70 hover:text-white'
                  )}
                >
                  <ListTodo className="h-3.5 w-3.5" />
                  To-Do ({completedTodos}/{todos.length})
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('settings')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition',
                    drawerTab === 'settings' ? 'bg-white text-zinc-950' : 'text-white/70 hover:text-white'
                  )}
                >
                  <Settings2 className="h-3.5 w-3.5" />
                  Style
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMuted((v) => !v)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/75 hover:bg-white/15 hover:text-white"
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>

            {drawerTab === 'mixer' && (
              <div className="space-y-3">
                {/* Procedural warm Lo-Fi chord pad */}
                <div className="rounded-2xl border border-white/12 bg-white/8 p-3">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                      <Music2 className="h-3.5 w-3.5" style={{ color: activeScene.accentHex }} />
                      Lo-Fi Warm Chords (Synth)
                    </span>
                    <span className="font-mono text-[11px] text-white/65">{lofiPadLevel}%</span>
                  </div>
                  <Slider
                    value={[lofiPadLevel]}
                    max={100}
                    step={1}
                    accentColor={activeScene.accentHex}
                    trackClassName="bg-white/15"
                    onValueChange={(v) => {
                      setLofiPadLevel(v[0] ?? 0);
                      if (!audioPlaying && (v[0] ?? 0) > 0) handleToggleAudio();
                    }}
                    aria-label="Lo-Fi chords volume"
                  />
                </div>

                {/* 6 ambient layers */}
                <div className="grid grid-cols-2 gap-2.5">
                  {LOFI_TRACKS.map((track) => (
                    <div key={track.id} className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                      <div className="mb-1.5 flex items-center justify-between text-[11px]">
                        <span className="truncate font-medium text-white/90">{track.name}</span>
                        <span className="font-mono text-white/55">{levels[track.id]}%</span>
                      </div>
                      <Slider
                        value={[levels[track.id]]}
                        max={100}
                        step={1}
                        accentColor={track.accent}
                        trackClassName="bg-white/15"
                        onValueChange={(v) => {
                          const val = v[0] ?? 0;
                          setLevels((prev) => ({ ...prev, [track.id]: val }));
                          if (val > 0 && muted) setMuted(false);
                          if (val > 0 && !audioPlaying) handleToggleAudio();
                        }}
                        aria-label={`${track.name} volume`}
                      />
                    </div>
                  ))}
                </div>

                {/* Master volume */}
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/25 px-3 py-2">
                  <span className="text-[11px] font-medium text-white/60">Master</span>
                  <Slider
                    value={[masterVolume]}
                    max={100}
                    step={1}
                    accentColor="#e4e4e7"
                    trackClassName="bg-white/15"
                    onValueChange={(v) => setMasterVolume(v[0] ?? 0)}
                    aria-label="Master volume"
                  />
                  <span className="w-8 text-right font-mono text-[11px] text-white/70">
                    {masterVolume}%
                  </span>
                </div>
              </div>
            )}

            {drawerTab === 'todo' && (
              <div className="space-y-3">
                <form onSubmit={handleAddTodo} className="flex gap-2">
                  <input
                    type="text"
                    value={todoInput}
                    onChange={(e) => setTodoInput(e.target.value)}
                    placeholder="Add a study task…"
                    className="flex-1 rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-white/35 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-zinc-950 transition hover:bg-white/90"
                    aria-label="Add task"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </form>

                <ul className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
                  {todos.map((item) => {
                    const isPinned = pinnedTodoId === item.id && !item.done;
                    return (
                      <li
                        key={item.id}
                        className={cn(
                          'flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition',
                          isPinned
                            ? 'border-white/30 bg-white/15'
                            : 'border-white/10 bg-white/5'
                        )}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setTodos((prev) =>
                              prev.map((t) => (t.id === item.id ? { ...t, done: !t.done } : t))
                            )
                          }
                          aria-label="Toggle done"
                          className="text-white/65 hover:text-white"
                        >
                          {item.done ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <Circle className="h-4 w-4" />
                          )}
                        </button>
                        <span
                          className={cn(
                            'flex-1 truncate',
                            item.done ? 'text-white/40 line-through' : 'text-white/90'
                          )}
                        >
                          {item.text}
                        </span>
                        {!item.done && (
                          <button
                            type="button"
                            onClick={() => setPinnedTodoId(isPinned ? null : item.id)}
                            className={cn(
                              'rounded p-1',
                              isPinned ? 'text-amber-300' : 'text-white/45 hover:text-white'
                            )}
                            title="Pin above timer"
                            aria-label="Pin task"
                          >
                            <Pin className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setTodos((prev) => prev.filter((t) => t.id !== item.id));
                            if (pinnedTodoId === item.id) setPinnedTodoId(null);
                          }}
                          className="rounded p-1 text-white/40 hover:text-rose-300"
                          aria-label="Delete task"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {completedTodos > 0 && (
                  <button
                    type="button"
                    onClick={() => setTodos((prev) => prev.filter((t) => !t.done))}
                    className="text-[11px] text-white/55 hover:text-white"
                  >
                    Clear completed tasks
                  </button>
                )}
              </div>
            )}

            {drawerTab === 'settings' && (
              <div className="space-y-4 text-xs">
                <div>
                  <div className="mb-1.5 text-[11px] uppercase tracking-wide text-white/50">
                    <Clock className="mr-1 inline h-3 w-3" />
                    Clock Layout
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['split', 'timer', 'clock'] as LofiClockLayout[]).map((layout) => (
                      <button
                        key={layout}
                        type="button"
                        onClick={() => setClockLayout(layout)}
                        className={cn(
                          'rounded-lg border py-1.5 font-medium capitalize',
                          clockLayout === layout
                            ? 'border-white/40 bg-white text-zinc-950'
                            : 'border-white/10 bg-white/5 text-white/70'
                        )}
                      >
                        {layout}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-[11px] uppercase tracking-wide text-white/50">
                    Clock Typography
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['sans', 'serif', 'mono'] as LofiFontStyle[]).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFontStyle(f)}
                        className={cn(
                          'rounded-lg border py-1.5 font-medium capitalize',
                          fontStyle === f
                            ? 'border-white/40 bg-white text-zinc-950'
                            : 'border-white/10 bg-white/5 text-white/70'
                        )}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <label className="space-y-1 text-[11px] text-white/60">
                    <span>Focus (m)</span>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={focusMinutes}
                      onChange={(e) => {
                        const v = Math.max(1, Math.min(180, Math.round(Number(e.target.value) || 25)));
                        setFocusMinutes(v);
                        if (phase === 'focus' && !isRunning) setSecondsLeft(v * 60);
                      }}
                      className="w-full rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-white"
                    />
                  </label>
                  <label className="space-y-1 text-[11px] text-white/60">
                    <span>Short (m)</span>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={shortBreakMinutes}
                      onChange={(e) =>
                        setShortBreakMinutes(Math.max(1, Math.min(60, Math.round(Number(e.target.value) || 5))))
                      }
                      className="w-full rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-white"
                    />
                  </label>
                  <label className="space-y-1 text-[11px] text-white/60">
                    <span>Long (m)</span>
                    <input
                      type="number"
                      min={5}
                      max={60}
                      value={longBreakMinutes}
                      onChange={(e) =>
                        setLongBreakMinutes(Math.max(5, Math.min(60, Math.round(Number(e.target.value) || 15))))
                      }
                      className="w-full rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-white"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-3 text-[11px] text-white/75">
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input type="checkbox" checked={showMotion} onChange={(e) => setShowMotion(e.target.checked)} />
                    Animations
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input type="checkbox" checked={showQuote} onChange={(e) => setShowQuote(e.target.checked)} />
                    Quotes
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input type="checkbox" checked={bellEnabled} onChange={(e) => setBellEnabled(e.target.checked)} />
                    End Bell
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={autoStartBreaks}
                      onChange={(e) => setAutoStartBreaks(e.target.checked)}
                    />
                    Auto Break
                  </label>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Bottom animated scene switcher strip */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-black/25 px-5 py-3.5 backdrop-blur-md sm:px-7">
        <div className="flex flex-wrap items-center gap-2">
          {LOFI_SCENES.map((scene) => {
            const active = scene.id === sceneId;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => handleSelectScene(scene.id)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs transition',
                  active
                    ? 'border-white/50 bg-white/15 font-semibold text-white'
                    : 'border-white/10 bg-black/20 text-white/65 hover:border-white/25 hover:text-white'
                )}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full ring-1 ring-white/30"
                  style={{ background: scene.swatch }}
                />
                {scene.name}
              </button>
            );
          })}
        </div>
        <Link
          href="/ambient-noise-mixer"
          className="text-[11px] font-medium text-white/55 transition hover:text-white"
        >
          Full 8-track mixer →
        </Link>
      </div>
    </div>
  );
}
