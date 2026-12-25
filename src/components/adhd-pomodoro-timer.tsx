'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  BellOff,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Coffee,
  Copy,
  Headphones,
  ListChecks,
  Maximize2,
  Minimize2,
  NotebookPen,
  Pause,
  Pin,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { AdhdAmbientEngine } from '@/lib/adhd-audio';
import {
  ADHD_AMBIENT_TRACKS,
  ADHD_RHYTHM_PRESETS,
  CHIME_OPTIONS,
  COMPANION_ROOMS,
  DEFAULT_TASKS,
  EMPTY_ADHD_LEVELS,
  SOUND_SCENES,
  TASK_TEMPLATES,
  clampMinutes,
  decodeAdhdRoomFromSearch,
  encodeAdhdRoomQuery,
  formatMmSs,
  type AdhdPhase,
  type AdhdTrackId,
  type BreakAudioMode,
  type CheckInIntent,
  type ChimeStyle,
  type MicroTask,
  type SessionLogEntry,
  type SprintReflection,
} from '@/lib/adhd-timer';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'twm-adhd-room-v1';

interface PersistedState {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  roundsBeforeLongBreak: number;
  roomId: string;
  chime: ChimeStyle;
  halfwayNudge: boolean;
  autoStartBreaks: boolean;
  showNudges: boolean;
  breakAudioMode: BreakAudioMode;
  masterVolume: number;
  levels: Record<AdhdTrackId, number>;
  goal: string;
  tasks: MicroTask[];
  activeTaskId: string | null;
  parkingLot: string;
  logs: SessionLogEntry[];
}

const PHASE_META: Record<
  AdhdPhase,
  {
    label: string;
    shortLabel: string;
    ringColor: string;
    softBg: string;
    badgeClass: string;
    accentText: string;
  }
> = {
  focus: {
    label: 'Focus Sprint',
    shortLabel: 'Focus',
    ringColor: '#1f7a6d',
    softBg: 'from-teal-50/90 via-emerald-50/40 to-stone-50',
    badgeClass: 'bg-teal-100/90 text-teal-900 border-teal-200',
    accentText: 'text-teal-800',
  },
  shortBreak: {
    label: 'Gentle Recharge',
    shortLabel: 'Break',
    ringColor: '#5273a8',
    softBg: 'from-sky-50/90 via-indigo-50/40 to-stone-50',
    badgeClass: 'bg-sky-100/90 text-sky-900 border-sky-200',
    accentText: 'text-sky-800',
  },
  longBreak: {
    label: 'Long Reset',
    shortLabel: 'Long Break',
    ringColor: '#b56e5c',
    softBg: 'from-amber-50/85 via-rose-50/35 to-stone-50',
    badgeClass: 'bg-orange-100/90 text-orange-900 border-orange-200',
    accentText: 'text-orange-800',
  },
};

export function AdhdPomodoroTimer() {
  const [hydrated, setHydrated] = useState(false);

  // Rhythm settings
  const [focusMinutes, setFocusMinutes] = useState(15);
  const [shortBreakMinutes, setShortBreakMinutes] = useState(5);
  const [longBreakMinutes, setLongBreakMinutes] = useState(15);
  const [roundsBeforeLongBreak, setRoundsBeforeLongBreak] = useState(4);
  const [showCustomRhythm, setShowCustomRhythm] = useState(false);

  // Timer runtime
  const [phase, setPhase] = useState<AdhdPhase>('focus');
  const [round, setRound] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [totalPhaseSeconds, setTotalPhaseSeconds] = useState(15 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [autoStartBreaks, setAutoStartBreaks] = useState(false);
  const [transitionPulse, setTransitionPulse] = useState(false);
  const [calmMode, setCalmMode] = useState(false);

  // Body doubling companion
  const [roomId, setRoomId] = useState(COMPANION_ROOMS[0].id);
  const [goal, setGoal] = useState('');
  const [intent, setIntent] = useState<CheckInIntent>('starting');
  const [showNudges, setShowNudges] = useState(true);
  const [nudgeIndex, setNudgeIndex] = useState(0);
  const [pendingReflection, setPendingReflection] = useState<{
    focusMinutes: number;
    taskLabel: string;
  } | null>(null);
  const [logs, setLogs] = useState<SessionLogEntry[]>([]);

  // Tasks & brain dump
  const [panelTab, setPanelTab] = useState<'tasks' | 'parking'>('tasks');
  const [tasks, setTasks] = useState<MicroTask[]>(DEFAULT_TASKS);
  const [newTaskText, setNewTaskText] = useState('');
  const [activeTaskId, setActiveTaskId] = useState<string | null>(DEFAULT_TASKS[0].id);
  const [parkingLot, setParkingLot] = useState('');

  // Audio & transitions
  const [chime, setChime] = useState<ChimeStyle>('bowl');
  const [halfwayNudge, setHalfwayNudge] = useState(true);
  const [breakAudioMode, setBreakAudioMode] = useState<BreakAudioMode>('duck');
  const [masterVolume, setMasterVolume] = useState(72);
  const [muted, setMuted] = useState(false);
  const [levels, setLevels] = useState<Record<AdhdTrackId, number>>(
    () => ({ ...COMPANION_ROOMS[0].defaultLevels })
  );
  const [showMixerDetails, setShowMixerDetails] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const engineRef = useRef<AdhdAmbientEngine | null>(null);
  const halfwayFiredRef = useRef(false);
  const originalTitleRef = useRef<string | null>(null);
  const rootCardRef = useRef<HTMLDivElement | null>(null);

  const getEngine = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = new AdhdAmbientEngine();
    }
    return engineRef.current;
  }, []);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
      if (originalTitleRef.current !== null && typeof document !== 'undefined') {
        document.title = originalTitleRef.current;
      }
    };
  }, []);

  // Load persisted state + URL query overrides once on client
  useEffect(() => {
    try {
      const savedRaw = localStorage.getItem(STORAGE_KEY);
      let loadedFocus = 15;
      if (savedRaw) {
        const saved = JSON.parse(savedRaw) as Partial<PersistedState>;
        if (typeof saved.focusMinutes === 'number') {
          loadedFocus = clampMinutes(saved.focusMinutes, 1, 90, 15);
          setFocusMinutes(loadedFocus);
        }
        if (typeof saved.shortBreakMinutes === 'number') {
          setShortBreakMinutes(clampMinutes(saved.shortBreakMinutes, 1, 30, 5));
        }
        if (typeof saved.longBreakMinutes === 'number') {
          setLongBreakMinutes(clampMinutes(saved.longBreakMinutes, 5, 45, 15));
        }
        if (typeof saved.roundsBeforeLongBreak === 'number') {
          setRoundsBeforeLongBreak(clampMinutes(saved.roundsBeforeLongBreak, 2, 6, 4));
        }
        if (typeof saved.roomId === 'string' && COMPANION_ROOMS.some((r) => r.id === saved.roomId)) {
          setRoomId(saved.roomId);
        }
        if (
          saved.chime === 'bowl' ||
          saved.chime === 'marimba' ||
          saved.chime === 'chime' ||
          saved.chime === 'silent'
        ) {
          setChime(saved.chime);
        }
        if (typeof saved.halfwayNudge === 'boolean') setHalfwayNudge(saved.halfwayNudge);
        if (typeof saved.autoStartBreaks === 'boolean') setAutoStartBreaks(saved.autoStartBreaks);
        if (typeof saved.showNudges === 'boolean') setShowNudges(saved.showNudges);
        if (
          saved.breakAudioMode === 'duck' ||
          saved.breakAudioMode === 'pause' ||
          saved.breakAudioMode === 'keep'
        ) {
          setBreakAudioMode(saved.breakAudioMode);
        }
        if (typeof saved.masterVolume === 'number') {
          setMasterVolume(Math.max(0, Math.min(100, Math.round(saved.masterVolume))));
        }
        if (saved.levels && typeof saved.levels === 'object') {
          const merged = { ...EMPTY_ADHD_LEVELS };
          for (const t of ADHD_AMBIENT_TRACKS) {
            const v = saved.levels[t.id];
            if (typeof v === 'number' && Number.isFinite(v)) {
              merged[t.id] = Math.max(0, Math.min(100, Math.round(v)));
            }
          }
          setLevels(merged);
        }
        if (typeof saved.goal === 'string') setGoal(saved.goal.slice(0, 80));
        if (Array.isArray(saved.tasks) && saved.tasks.length > 0) setTasks(saved.tasks);
        if (saved.activeTaskId === null || typeof saved.activeTaskId === 'string') {
          setActiveTaskId(saved.activeTaskId);
        }
        if (typeof saved.parkingLot === 'string') setParkingLot(saved.parkingLot);
        if (Array.isArray(saved.logs)) setLogs(saved.logs.slice(0, 20));
      }

      const decoded = decodeAdhdRoomFromSearch(window.location.search);
      if (decoded) {
        if (decoded.focusMinutes !== undefined) {
          loadedFocus = decoded.focusMinutes;
          setFocusMinutes(decoded.focusMinutes);
        }
        if (decoded.shortBreakMinutes !== undefined) setShortBreakMinutes(decoded.shortBreakMinutes);
        if (decoded.longBreakMinutes !== undefined) setLongBreakMinutes(decoded.longBreakMinutes);
        if (decoded.roundsBeforeLongBreak !== undefined) {
          setRoundsBeforeLongBreak(decoded.roundsBeforeLongBreak);
        }
        if (decoded.roomId) setRoomId(decoded.roomId);
        if (decoded.chime) setChime(decoded.chime);
        if (decoded.levels) setLevels(decoded.levels);
        if (decoded.goal !== undefined) setGoal(decoded.goal);
      }

      setSecondsLeft(loadedFocus * 60);
      setTotalPhaseSeconds(loadedFocus * 60);
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist user preferences locally
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = {
        focusMinutes,
        shortBreakMinutes,
        longBreakMinutes,
        roundsBeforeLongBreak,
        roomId,
        chime,
        halfwayNudge,
        autoStartBreaks,
        showNudges,
        breakAudioMode,
        masterVolume,
        levels,
        goal,
        tasks,
        activeTaskId,
        parkingLot,
        logs,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [
    hydrated,
    focusMinutes,
    shortBreakMinutes,
    longBreakMinutes,
    roundsBeforeLongBreak,
    roomId,
    chime,
    halfwayNudge,
    autoStartBreaks,
    showNudges,
    breakAudioMode,
    masterVolume,
    levels,
    goal,
    tasks,
    activeTaskId,
    parkingLot,
    logs,
  ]);

  const activeRoom = useMemo(
    () => COMPANION_ROOMS.find((r) => r.id === roomId) ?? COMPANION_ROOMS[0],
    [roomId]
  );

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId && !t.done) ?? null,
    [tasks, activeTaskId]
  );

  const completedCount = useMemo(() => tasks.filter((t) => t.done).length, [tasks]);
  const taskProgress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const isAnyTrackOn = useMemo(
    () => ADHD_AMBIENT_TRACKS.some((t) => levels[t.id] > 0),
    [levels]
  );

  const todayLogs = useMemo(() => {
    if (!hydrated) return [];
    const todayStr = new Date().toDateString();
    return logs.filter((l) => new Date(l.finishedAt).toDateString() === todayStr);
  }, [logs, hydrated]);

  const todayFocusMinutes = useMemo(
    () => todayLogs.reduce((acc, item) => acc + item.focusMinutes, 0),
    [todayLogs]
  );

  const durationForPhase = useCallback(
    (p: AdhdPhase) => {
      if (p === 'focus') return focusMinutes * 60;
      if (p === 'shortBreak') return shortBreakMinutes * 60;
      return longBreakMinutes * 60;
    },
    [focusMinutes, shortBreakMinutes, longBreakMinutes]
  );

  const triggerVisualPulse = useCallback(() => {
    setTransitionPulse(true);
    setTimeout(() => setTransitionPulse(false), 1800);
  }, []);

  const notifyIfAllowed = useCallback(
    (title: string, body: string) => {
      if (!notificationsEnabled || typeof window === 'undefined' || !('Notification' in window)) {
        return;
      }
      if (Notification.permission === 'granted') {
        try {
          new Notification(title, { body });
        } catch {
          // Ignore browser restrictions
        }
      }
    },
    [notificationsEnabled]
  );

  const advancePhase = useCallback(
    (completedNaturally: boolean) => {
      const currentTaskLabel =
        goal.trim() || activeTask?.text || `${focusMinutes}m focus block`;

      if (completedNaturally) {
        getEngine().playChime(chime, 'phaseEnd');
        triggerVisualPulse();
      }

      halfwayFiredRef.current = false;

      if (phase === 'focus') {
        if (completedNaturally) {
          setPendingReflection({ focusMinutes, taskLabel: currentTaskLabel });
          notifyIfAllowed(
            'Focus sprint complete',
            `Nice work on "${currentTaskLabel}". Time for a gentle breather.`
          );
        }
        const shouldLongBreak = round >= roundsBeforeLongBreak;
        const nextPhase: AdhdPhase = shouldLongBreak ? 'longBreak' : 'shortBreak';
        const nextDuration = durationForPhase(nextPhase);
        setPhase(nextPhase);
        setSecondsLeft(nextDuration);
        setTotalPhaseSeconds(nextDuration);
        setIsRunning(completedNaturally && autoStartBreaks);
      } else {
        const nextRound = phase === 'longBreak' ? 1 : round + 1;
        const nextDuration = durationForPhase('focus');
        setPhase('focus');
        setRound(nextRound);
        setSecondsLeft(nextDuration);
        setTotalPhaseSeconds(nextDuration);
        setIsRunning(false);
        if (completedNaturally) {
          notifyIfAllowed('Break finished', 'Ready for your next short focus block whenever you are.');
        }
      }
    },
    [
      phase,
      round,
      roundsBeforeLongBreak,
      durationForPhase,
      chime,
      autoStartBreaks,
      focusMinutes,
      goal,
      activeTask,
      getEngine,
      triggerVisualPulse,
      notifyIfAllowed,
    ]
  );

  // Sync ambient audio smoothly with timer state & break audio mode
  useEffect(() => {
    if (!hydrated) return;
    if (!engineRef.current && !isRunning) return;

    const isBreak = phase !== 'focus';
    const shouldPlay =
      isRunning && (isBreak ? breakAudioMode !== 'pause' : true);
    const inFinalTen = isRunning && secondsLeft <= 10 && secondsLeft > 0;
    const duckFactor = isBreak && breakAudioMode === 'duck' ? 0.25 : inFinalTen ? 0.65 : 1;

    void engineRef.current?.sync(levels, masterVolume, shouldPlay, muted, duckFactor);
  }, [hydrated, isRunning, phase, breakAudioMode, levels, masterVolume, muted, secondsLeft]);

  // Countdown tick loop
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          // Defer phase transition out of updater
          setTimeout(() => advancePhase(true), 0);
          return 0;
        }
        const next = prev - 1;
        if (
          phase === 'focus' &&
          halfwayNudge &&
          !halfwayFiredRef.current &&
          totalPhaseSeconds >= 120 &&
          next === Math.floor(totalPhaseSeconds / 2)
        ) {
          halfwayFiredRef.current = true;
          getEngine().playChime(chime, 'halfway');
          triggerVisualPulse();
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, phase, halfwayNudge, totalPhaseSeconds, advancePhase, chime, getEngine, triggerVisualPulse]);

  // Rotate body doubling nudge gently every 90 seconds while running
  useEffect(() => {
    if (!isRunning || !showNudges) return;
    const id = window.setInterval(() => {
      setNudgeIndex((i) => (i + 1) % activeRoom.nudges.length);
    }, 90_000);
    return () => window.clearInterval(id);
  }, [isRunning, showNudges, activeRoom.nudges.length]);

  // Mirror countdown in browser tab title
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (originalTitleRef.current === null) {
      originalTitleRef.current = document.title;
    }
    if (isRunning) {
      document.title = `${formatMmSs(secondsLeft)} · ${PHASE_META[phase].shortLabel} | ADHD Timer`;
    } else if (originalTitleRef.current) {
      document.title = originalTitleRef.current;
    }
  }, [isRunning, secondsLeft, phase]);

  const handleToggleRun = useCallback(() => {
    const engine = getEngine();
    engine.ensureContext();
    setIsRunning((prev) => {
      const next = !prev;
      if (next && secondsLeft === totalPhaseSeconds && phase === 'focus') {
        engine.playChime(chime, 'start');
      }
      if (next) {
        const isBreak = phase !== 'focus';
        const allowAudio = isBreak ? breakAudioMode !== 'pause' : true;
        void engine.sync(
          levels,
          masterVolume,
          allowAudio,
          muted,
          isBreak && breakAudioMode === 'duck' ? 0.25 : 1
        );
      } else {
        void engine.sync(levels, masterVolume, false, muted, 1);
      }
      return next;
    });
  }, [getEngine, secondsLeft, totalPhaseSeconds, phase, chime, levels, masterVolume, muted, breakAudioMode]);

  const handleReset = useCallback(() => {
    setIsRunning(false);
    halfwayFiredRef.current = false;
    const nextDuration = durationForPhase(phase);
    setSecondsLeft(nextDuration);
    setTotalPhaseSeconds(nextDuration);
  }, [durationForPhase, phase]);

  const handleQuickFiveMinStart = useCallback(() => {
    setPhase('focus');
    setFocusMinutes(5);
    setSecondsLeft(5 * 60);
    setTotalPhaseSeconds(5 * 60);
    halfwayFiredRef.current = false;
    setIsRunning(false);
    setPendingReflection(null);
  }, []);

  const handleAddTwoMinutes = useCallback(() => {
    setSecondsLeft((prev) => prev + 120);
    setTotalPhaseSeconds((prev) => prev + 120);
  }, []);

  const applyPreset = (presetId: string) => {
    const preset = ADHD_RHYTHM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setFocusMinutes(preset.focusMinutes);
    setShortBreakMinutes(preset.shortBreakMinutes);
    setLongBreakMinutes(preset.longBreakMinutes);
    setRoundsBeforeLongBreak(preset.roundsBeforeLongBreak);
    setPhase('focus');
    setRound(1);
    setIsRunning(false);
    halfwayFiredRef.current = false;
    setSecondsLeft(preset.focusMinutes * 60);
    setTotalPhaseSeconds(preset.focusMinutes * 60);
  };

  const switchPhaseManually = (target: AdhdPhase) => {
    setPhase(target);
    setIsRunning(false);
    halfwayFiredRef.current = false;
    const dur = durationForPhase(target);
    setSecondsLeft(dur);
    setTotalPhaseSeconds(dur);
  };

  const handleCustomDuration = (
    kind: 'focus' | 'shortBreak' | 'longBreak' | 'rounds',
    raw: number
  ) => {
    if (kind === 'focus') {
      const val = clampMinutes(raw, 1, 90, 15);
      setFocusMinutes(val);
      if (phase === 'focus' && !isRunning) {
        setSecondsLeft(val * 60);
        setTotalPhaseSeconds(val * 60);
      }
    } else if (kind === 'shortBreak') {
      const val = clampMinutes(raw, 1, 30, 5);
      setShortBreakMinutes(val);
      if (phase === 'shortBreak' && !isRunning) {
        setSecondsLeft(val * 60);
        setTotalPhaseSeconds(val * 60);
      }
    } else if (kind === 'longBreak') {
      const val = clampMinutes(raw, 5, 45, 15);
      setLongBreakMinutes(val);
      if (phase === 'longBreak' && !isRunning) {
        setSecondsLeft(val * 60);
        setTotalPhaseSeconds(val * 60);
      }
    } else {
      setRoundsBeforeLongBreak(clampMinutes(raw, 2, 6, 4));
    }
  };

  const handleSelectRoom = (id: string) => {
    const room = COMPANION_ROOMS.find((r) => r.id === id);
    if (!room) return;
    setRoomId(room.id);
    setNudgeIndex(0);
    setLevels({ ...room.defaultLevels });
  };

  const handleTrackChange = (id: AdhdTrackId, value: number) => {
    setLevels((prev) => ({ ...prev, [id]: value }));
    if (value > 0 && muted) setMuted(false);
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
      const result = await Notification.requestPermission();
      setNotificationsEnabled(result === 'granted');
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTaskText.trim();
    if (!cleaned) return;
    const item: MicroTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: cleaned,
      done: false,
      estimatedSprints: 1,
    };
    setTasks((prev) => [...prev, item]);
    if (!activeTaskId) setActiveTaskId(item.id);
    setNewTaskText('');
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const nextDone = !task.done;
        if (nextDone) {
          getEngine().playChime(chime, 'taskDone');
        }
        return { ...task, done: nextDone };
      })
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (activeTaskId === id) setActiveTaskId(null);
  };

  const handleApplyTemplate = (templateId: string) => {
    const template = TASK_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;
    const now = Date.now();
    const created: MicroTask[] = template.steps.map((text, idx) => ({
      id: `tpl-${now}-${idx}`,
      text,
      done: false,
      estimatedSprints: 1,
    }));
    setTasks(created);
    setActiveTaskId(created[0]?.id ?? null);
    setPanelTab('tasks');
  };

  const handleLogReflection = (reflection: SprintReflection) => {
    if (!pendingReflection) return;
    const entry: SessionLogEntry = {
      id: `log-${Date.now()}`,
      finishedAt: new Date().toISOString(),
      focusMinutes: pendingReflection.focusMinutes,
      taskLabel: pendingReflection.taskLabel,
      reflection,
    };
    setLogs((prev) => [entry, ...prev].slice(0, 20));
    setPendingReflection(null);
    if (reflection === 'stuck') {
      handleQuickFiveMinStart();
    }
  };

  const handleShareRoom = async () => {
    const query = encodeAdhdRoomQuery({
      focusMinutes,
      shortBreakMinutes,
      longBreakMinutes,
      roundsBeforeLongBreak,
      roomId,
      chime,
      levels,
      goal,
    });
    const url = `${window.location.origin}/adhd-pomodoro-timer?${query}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopyFeedback('Room link copied! Send it to a friend to body-double together.');
    } catch {
      setCopyFeedback('Copy failed — use the address bar URL instead.');
    }
    setTimeout(() => setCopyFeedback(null), 3200);
  };

  const handlePreviewChime = () => {
    getEngine().playChime(chime, 'phaseEnd');
    triggerVisualPulse();
  };

  // Keyboard shortcuts (ignored while typing inside form elements)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleToggleRun();
      } else if (e.key.toLowerCase() === 'r') {
        handleReset();
      } else if (e.key.toLowerCase() === 'n') {
        advancePhase(false);
      } else if (e.key.toLowerCase() === 'm') {
        setMuted((prev) => !prev);
      } else if (e.key.toLowerCase() === 'f') {
        setCalmMode((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleRun, handleReset, advancePhase]);

  const inFinalTen = isRunning && secondsLeft > 0 && secondsLeft <= 10;
  const progress =
    totalPhaseSeconds > 0 ? Math.max(0, Math.min(1, secondsLeft / totalPhaseSeconds)) : 0;
  const radius = 118;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const phaseMeta = PHASE_META[phase];
  const ringStroke = inFinalTen ? '#d98a2b' : phaseMeta.ringColor;

  const currentNudge = activeRoom.nudges[nudgeIndex % activeRoom.nudges.length];

  return (
    <div ref={rootCardRef} className="space-y-6">
      {/* Rhythm preset strip */}
      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200/90 bg-white/90 p-4 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-stone-700">
            <Sparkles className="h-4 w-4 text-teal-700" />
            <span>Pick a Low-Friction Focus Rhythm</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowCustomRhythm((v) => !v)}
              className="h-8 gap-1 text-xs text-stone-600 hover:text-stone-900"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Custom
              {showCustomRhythm ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCalmMode((v) => !v)}
              className="h-8 gap-1.5 border-stone-200 text-xs text-stone-700"
              title="Toggle Calm Focus Mode (F)"
            >
              {calmMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              {calmMode ? 'Exit Calm Mode' : 'Calm Mode'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {ADHD_RHYTHM_PRESETS.map((preset) => {
            const isSelected =
              focusMinutes === preset.focusMinutes &&
              shortBreakMinutes === preset.shortBreakMinutes;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={cn(
                  'group rounded-xl border px-3 py-2.5 text-left transition-all',
                  isSelected
                    ? 'border-teal-600/70 bg-teal-50/90 shadow-sm ring-1 ring-teal-600/20'
                    : 'border-stone-200/80 bg-stone-50/60 hover:border-teal-300 hover:bg-white'
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={cn('text-sm font-semibold', isSelected ? 'text-teal-900' : 'text-stone-800')}>
                    {preset.name.split(' ')[0]} {preset.name.split(' ')[1]} {preset.name.split(' ')[2]}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-1">
                  <span className="truncate text-[11px] text-stone-500">
                    {preset.name.split(' ').slice(3).join(' ')}
                  </span>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium',
                      isSelected ? 'bg-teal-600 text-white' : 'bg-stone-200/70 text-stone-600'
                    )}
                  >
                    {preset.badge}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {showCustomRhythm && (
          <div className="mt-1 grid grid-cols-2 gap-4 rounded-xl border border-stone-200/80 bg-stone-50/80 p-3.5 sm:grid-cols-4">
            <label className="space-y-1 text-xs font-medium text-stone-600">
              <span>Focus (1–90 min)</span>
              <input
                type="number"
                min={1}
                max={90}
                value={focusMinutes}
                onChange={(e) => handleCustomDuration('focus', Number(e.target.value))}
                className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-stone-900"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-stone-600">
              <span>Short Break (1–30m)</span>
              <input
                type="number"
                min={1}
                max={30}
                value={shortBreakMinutes}
                onChange={(e) => handleCustomDuration('shortBreak', Number(e.target.value))}
                className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-stone-900"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-stone-600">
              <span>Long Break (5–45m)</span>
              <input
                type="number"
                min={5}
                max={45}
                value={longBreakMinutes}
                onChange={(e) => handleCustomDuration('longBreak', Number(e.target.value))}
                className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-stone-900"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-stone-600">
              <span>Sprints / Cycle (2–6)</span>
              <input
                type="number"
                min={2}
                max={6}
                value={roundsBeforeLongBreak}
                onChange={(e) => handleCustomDuration('rounds', Number(e.target.value))}
                className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-stone-900"
              />
            </label>
          </div>
        )}
      </div>

      {/* Main workspace grid */}
      <div className={cn('grid gap-6', calmMode ? 'mx-auto max-w-2xl grid-cols-1' : 'lg:grid-cols-12')}>
        {/* Left: Body doubling timer sanctuary */}
        <section
          className={cn(
            'relative overflow-hidden rounded-3xl border border-stone-200/90 bg-gradient-to-br p-5 shadow-md transition-all sm:p-7',
            phaseMeta.softBg,
            transitionPulse && 'ring-4 ring-amber-300/70',
            calmMode ? 'col-span-1' : 'lg:col-span-7'
          )}
        >
          {/* Body doubling companion status bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/75 px-4 py-2.5 shadow-sm backdrop-blur">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                {isRunning && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-500 opacity-60" />
                )}
                <span
                  className={cn(
                    'relative inline-flex h-2.5 w-2.5 rounded-full',
                    isRunning ? 'bg-teal-600' : 'bg-stone-300'
                  )}
                />
              </span>
              <div className="text-xs leading-tight">
                <span className="font-semibold text-stone-800">{activeRoom.name}</span>
                <span className="mx-1.5 text-stone-300">·</span>
                <span className="text-stone-600">
                  {isRunning ? activeRoom.statusLine : 'Ready to start beside you'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 text-[11px] font-medium text-stone-600">
                Round {round} / {roundsBeforeLongBreak}
              </span>
              <button
                type="button"
                onClick={handleShareRoom}
                className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-700 transition hover:border-teal-400 hover:text-teal-800"
                title="Copy shareable room link to body-double with a friend"
              >
                <Copy className="h-3 w-3" />
                Share Room
              </button>
            </div>
          </div>

          {copyFeedback && (
            <div className="mb-4 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-center text-xs font-medium text-teal-900">
              {copyFeedback}
            </div>
          )}

          {/* Phase selector pills */}
          <div className="mb-4 flex items-center justify-center gap-1.5">
            {(['focus', 'shortBreak', 'longBreak'] as AdhdPhase[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => switchPhaseManually(p)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-medium transition-all',
                  phase === p
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'bg-white/70 text-stone-600 hover:bg-white hover:text-stone-900'
                )}
              >
                {p === 'focus'
                  ? `Focus · ${focusMinutes}m`
                  : p === 'shortBreak'
                    ? `Break · ${shortBreakMinutes}m`
                    : `Long · ${longBreakMinutes}m`}
              </button>
            ))}
          </div>

          {/* Anchor goal input */}
          <div className="mx-auto mb-5 max-w-md">
            <label htmlFor="adhd-anchor-goal" className="sr-only">
              One anchor goal for this sprint
            </label>
            <input
              id="adhd-anchor-goal"
              type="text"
              maxLength={80}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder={
                activeTask
                  ? `Anchored to: ${activeTask.text}`
                  : 'One tiny goal for this sprint… (optional)'
              }
              className="w-full rounded-xl border border-stone-200/90 bg-white/85 px-3.5 py-2 text-center text-sm text-stone-800 placeholder:text-stone-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          {/* Visual Time-Timer ring */}
          <div className="relative mx-auto flex h-72 w-72 items-center justify-center">
            <svg
              className="h-full w-full -rotate-90"
              viewBox="0 0 280 280"
              aria-hidden="true"
            >
              <circle
                cx="140"
                cy="140"
                r={radius}
                fill="rgba(255,255,255,0.68)"
                stroke="#e7e5e4"
                strokeWidth="14"
              />
              <circle
                cx="140"
                cy="140"
                r={radius}
                fill="transparent"
                stroke={ringStroke}
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="progress-ring transition-all duration-700 ease-linear"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <span
                className={cn(
                  'mb-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
                  inFinalTen
                    ? 'border-amber-300 bg-amber-100 text-amber-900'
                    : phaseMeta.badgeClass
                )}
              >
                {inFinalTen ? 'Soft Landing' : phaseMeta.label}
              </span>
              <div
                className="timer-display font-mono text-6xl font-bold tracking-tight text-stone-900 tabular-nums"
                aria-live="off"
              >
                {formatMmSs(secondsLeft)}
              </div>
              <p className="mt-2 max-w-[180px] truncate text-xs text-stone-500">
                {goal.trim() || activeTask?.text || `${Math.round(progress * 100)}% of block left`}
              </p>
              {/* Sprint cycle dots */}
              <div className="mt-3 flex items-center gap-1.5" aria-label={`Round ${round} of ${roundsBeforeLongBreak}`}>
                {Array.from({ length: roundsBeforeLongBreak }).map((_, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      'h-2 w-2 rounded-full transition-all',
                      idx < round - 1
                        ? 'bg-teal-600'
                        : idx === round - 1
                          ? 'scale-125 bg-stone-800'
                          : 'bg-stone-300'
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Gentle body-doubling nudge */}
          {showNudges && (
            <div className="mx-auto mt-2 max-w-md text-center">
              <p className="text-xs italic text-stone-600">&ldquo;{currentNudge}&rdquo;</p>
            </div>
          )}

          {/* Primary controls */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <Button
              type="button"
              size="lg"
              onClick={handleToggleRun}
              className="h-12 min-w-[152px] gap-2 rounded-full bg-stone-900 px-6 text-sm font-semibold text-white shadow-md hover:bg-stone-800"
            >
              {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isRunning ? 'Pause' : secondsLeft < totalPhaseSeconds ? 'Resume' : `Start ${phaseMeta.shortLabel}`}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleReset}
              className="h-12 w-12 rounded-full border-stone-300 bg-white/90 text-stone-700 hover:bg-white"
              aria-label="Reset current block (R)"
              title="Reset (R)"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => advancePhase(false)}
              className="h-12 w-12 rounded-full border-stone-300 bg-white/90 text-stone-700 hover:bg-white"
              aria-label="Skip to next phase (N)"
              title="Skip phase (N)"
            >
              <SkipForward className="h-4 w-4" />
            </Button>
          </div>

          {/* ADHD rescue buttons */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleAddTwoMinutes}
              className="rounded-full border border-stone-200 bg-white/80 px-3 py-1 font-medium text-stone-700 transition hover:border-teal-400 hover:text-teal-800"
            >
              +2 min (in flow)
            </button>
            <button
              type="button"
              onClick={handleQuickFiveMinStart}
              className="rounded-full border border-stone-200 bg-white/80 px-3 py-1 font-medium text-stone-700 transition hover:border-teal-400 hover:text-teal-800"
            >
              Reset to 5m easy start
            </button>
            <span className="hidden text-stone-400 sm:inline">·</span>
            <span className="hidden text-[11px] text-stone-500 sm:inline">
              Space Start · R Reset · N Next · M Mute · F Calm
            </span>
          </div>

          {/* Quick check-in reflection after natural sprint completion */}
          {pendingReflection && (
            <div className="mt-5 rounded-2xl border border-teal-200 bg-white/95 p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-stone-900">
                    Sprint complete — how did that feel?
                  </p>
                  <p className="text-xs text-stone-500">
                    {pendingReflection.focusMinutes}m on &ldquo;{pendingReflection.taskLabel}&rdquo;
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleLogReflection('done')}
                    className="rounded-full bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
                  >
                    Finished it
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLogReflection('progress')}
                    className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
                  >
                    Made progress
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLogReflection('stuck')}
                    className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100"
                  >
                    Got stuck (try 5m)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Check-in intent & body doubling room selector */}
          {!calmMode && (
            <div className="mt-6 grid gap-3 border-t border-stone-200/70 pt-5 sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                  <Users className="h-3.5 w-3.5" />
                  Body-Doubling Room Vibe
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {COMPANION_ROOMS.map((room) => (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => handleSelectRoom(room.id)}
                      className={cn(
                        'rounded-xl border px-2.5 py-2 text-left transition',
                        roomId === room.id
                          ? 'border-teal-600 bg-teal-50/90 text-teal-950'
                          : 'border-stone-200/80 bg-white/70 text-stone-700 hover:bg-white'
                      )}
                    >
                      <div className="text-xs font-semibold leading-tight">{room.name}</div>
                      <div className="mt-0.5 text-[10px] text-stone-500">{room.vibe}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                  Session Check-In &amp; Nudges
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['starting', 'continuing', 'finishing'] as CheckInIntent[]).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setIntent(item)}
                      className={cn(
                        'rounded-full border px-3 py-1 text-xs font-medium capitalize transition',
                        intent === item
                          ? 'border-stone-800 bg-stone-800 text-white'
                          : 'border-stone-200 bg-white/80 text-stone-600 hover:bg-white'
                      )}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-stone-600">
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={showNudges}
                      onChange={(e) => setShowNudges(e.target.checked)}
                      className="rounded border-stone-300 text-teal-700"
                    />
                    Gentle nudges
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={autoStartBreaks}
                      onChange={(e) => setAutoStartBreaks(e.target.checked)}
                      className="rounded border-stone-300 text-teal-700"
                    />
                    Auto-start break
                  </label>
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs text-stone-500">
                  <button
                    type="button"
                    onClick={handleToggleNotifications}
                    className="inline-flex items-center gap-1 hover:text-stone-800"
                  >
                    {notificationsEnabled ? (
                      <Bell className="h-3.5 w-3.5 text-teal-700" />
                    ) : (
                      <BellOff className="h-3.5 w-3.5" />
                    )}
                    {notificationsEnabled ? 'Browser alerts on' : 'Enable browser alert'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right: Micro-step task breakdown & brain dump parking lot */}
        {!calmMode && (
          <aside className="flex flex-col gap-5 lg:col-span-5">
            <div className="flex-1 rounded-3xl border border-stone-200/90 bg-white p-5 shadow-sm">
              {/* Tabs */}
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-stone-100 p-1">
                  <button
                    type="button"
                    onClick={() => setPanelTab('tasks')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                      panelTab === 'tasks'
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-500 hover:text-stone-800'
                    )}
                  >
                    <ListChecks className="h-3.5 w-3.5" />
                    Micro-Steps ({completedCount}/{tasks.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanelTab('parking')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                      panelTab === 'parking'
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-500 hover:text-stone-800'
                    )}
                  >
                    <NotebookPen className="h-3.5 w-3.5" />
                    Parking Lot
                  </button>
                </div>

                {panelTab === 'tasks' && completedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setTasks((prev) => prev.filter((t) => !t.done))}
                    className="text-[11px] font-medium text-stone-500 hover:text-stone-800"
                  >
                    Clear done
                  </button>
                )}
              </div>

              {panelTab === 'tasks' ? (
                <>
                  {/* Progress bar */}
                  <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full bg-teal-600 transition-all duration-500"
                      style={{ width: `${taskProgress}%` }}
                    />
                  </div>

                  {/* Quick breakdown templates */}
                  <div className="mb-4">
                    <p className="mb-1.5 text-[11px] font-medium text-stone-500">
                      Quick breakdown starter:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {TASK_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleApplyTemplate(tpl.id)}
                          className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-600 transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-900"
                        >
                          {tpl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Add micro-step input */}
                  <form onSubmit={handleAddTask} className="mb-3 flex gap-2">
                    <input
                      type="text"
                      value={newTaskText}
                      onChange={(e) => setNewTaskText(e.target.value)}
                      placeholder="Add a tiny 5-minute step…"
                      className="flex-1 rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-sm text-stone-800 placeholder:text-stone-400 focus:border-teal-500 focus:bg-white focus:outline-none"
                    />
                    <Button
                      type="submit"
                      size="icon"
                      className="h-10 w-10 shrink-0 rounded-xl bg-teal-700 text-white hover:bg-teal-800"
                      aria-label="Add micro-step"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </form>

                  {/* Task list */}
                  <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {tasks.length === 0 ? (
                      <li className="rounded-xl border border-dashed border-stone-200 py-8 text-center text-xs text-stone-400">
                        No steps yet — add one tiny action or click a starter template above.
                      </li>
                    ) : (
                      tasks.map((task) => {
                        const isPinned = activeTaskId === task.id && !task.done;
                        return (
                          <li
                            key={task.id}
                            className={cn(
                              'group flex items-start gap-2.5 rounded-xl border px-3 py-2.5 transition',
                              isPinned
                                ? 'border-teal-300 bg-teal-50/60'
                                : task.done
                                  ? 'border-stone-100 bg-stone-50/60'
                                  : 'border-stone-200/80 bg-white hover:border-stone-300'
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleTask(task.id)}
                              className="mt-0.5 shrink-0 text-stone-400 transition hover:text-teal-700"
                              aria-label={task.done ? 'Mark incomplete' : 'Mark complete'}
                            >
                              {task.done ? (
                                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                              ) : (
                                <Circle className="h-4 w-4" />
                              )}
                            </button>
                            <span
                              className={cn(
                                'flex-1 text-sm leading-snug',
                                task.done ? 'text-stone-400 line-through' : 'text-stone-800'
                              )}
                            >
                              {task.text}
                            </span>
                            <div className="flex shrink-0 items-center gap-1 opacity-70 transition group-hover:opacity-100">
                              {!task.done && (
                                <button
                                  type="button"
                                  onClick={() => setActiveTaskId(isPinned ? null : task.id)}
                                  className={cn(
                                    'rounded-md p-1',
                                    isPinned
                                      ? 'text-teal-700'
                                      : 'text-stone-400 hover:bg-stone-100 hover:text-stone-700'
                                  )}
                                  aria-label={isPinned ? 'Unpin from timer' : 'Pin as current focus'}
                                  title="Pin under timer"
                                >
                                  <Pin className="h-3.5 w-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteTask(task.id)}
                                className="rounded-md p-1 text-stone-400 hover:bg-red-50 hover:text-red-600"
                                aria-label="Delete step"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </li>
                        );
                      })
                    )}
                  </ul>
                </>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-stone-500">
                    Distracting thought? Park it here so your brain trusts it won&apos;t be forgotten — then return to your current sprint.
                  </p>
                  <textarea
                    value={parkingLot}
                    onChange={(e) => setParkingLot(e.target.value)}
                    placeholder="e.g. Reply to Alex later, buy coffee beans, check dentist appointment…"
                    rows={10}
                    className="w-full resize-none rounded-xl border border-stone-200 bg-amber-50/40 p-3 text-sm leading-relaxed text-stone-800 placeholder:text-stone-400 focus:border-teal-500 focus:bg-white focus:outline-none"
                  />
                  <div className="flex items-center justify-between text-[11px] text-stone-400">
                    <span>Saved automatically in your browser</span>
                    {parkingLot && (
                      <button
                        type="button"
                        onClick={() => setParkingLot('')}
                        className="text-stone-500 hover:text-red-600"
                      >
                        Clear note
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Today's momentum log */}
            <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-700">
                  <Check className="h-3.5 w-3.5 text-teal-600" />
                  Today&apos;s Momentum
                </div>
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                  {todayLogs.length} sprints · {todayFocusMinutes}m
                </span>
              </div>
              {todayLogs.length > 0 ? (
                <ul className="mt-2.5 space-y-1.5">
                  {todayLogs.slice(0, 3).map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-2 text-xs text-stone-600"
                    >
                      <span className="truncate">{entry.taskLabel}</span>
                      <span className="shrink-0 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium capitalize text-stone-600">
                        {entry.focusMinutes}m · {entry.reflection}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-stone-400">
                  Finish a focus block to start logging quiet wins — stored only on this device.
                </p>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Integrated Ambient Noise & Gentle Chime Bar */}
      <div className="rounded-3xl border border-stone-200/90 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Headphones className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-stone-900">
                Focus Soundscape &amp; Gentle Transition Chime
              </h2>
              <p className="text-xs text-stone-500">
                Plays automatically with your sprint — seamlessly looped via Web Audio.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              {SOUND_SCENES.map((scene) => (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => {
                    setLevels({ ...scene.levels });
                    if (scene.id !== 'mute-all' && muted) setMuted(false);
                  }}
                  className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-600 transition hover:border-teal-400 hover:bg-white hover:text-teal-800"
                >
                  {scene.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setMuted((v) => !v)}
              className={cn(
                'inline-flex h-8 w-8 items-center justify-center rounded-full border transition',
                muted || !isAnyTrackOn
                  ? 'border-stone-200 bg-stone-100 text-stone-500'
                  : 'border-teal-200 bg-teal-50 text-teal-700'
              )}
              aria-label={muted ? 'Unmute ambient sound' : 'Mute ambient sound'}
            >
              {muted || !isAnyTrackOn ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setShowMixerDetails((v) => !v)}
              className="text-xs font-medium text-stone-500 hover:text-stone-800"
            >
              {showMixerDetails ? 'Compact' : 'Expand'}
            </button>
          </div>
        </div>

        {showMixerDetails && (
          <div className="mt-5 grid gap-6 lg:grid-cols-12">
            {/* 5 ambient sliders */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
              {ADHD_AMBIENT_TRACKS.map((track) => {
                const value = levels[track.id];
                return (
                  <div
                    key={track.id}
                    className={cn(
                      'rounded-2xl border p-3 transition',
                      value > 0
                        ? 'border-stone-300 bg-stone-50/70'
                        : 'border-stone-100 bg-white'
                    )}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-stone-800">
                          {track.name}
                        </div>
                        <div className="truncate text-[10px] text-stone-500">{track.subtitle}</div>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-stone-600">
                        {value}%
                      </span>
                    </div>
                    <Slider
                      value={[value]}
                      max={100}
                      step={1}
                      accentColor={track.accent}
                      onValueChange={(vals) => handleTrackChange(track.id, vals[0] ?? 0)}
                      aria-label={`${track.name} volume`}
                    />
                  </div>
                );
              })}

              {/* Master + break behavior card */}
              <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-stone-50/80 p-3">
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs font-semibold text-stone-800">
                    <span>Master Volume</span>
                    <span className="font-mono text-[11px] text-stone-600">{masterVolume}%</span>
                  </div>
                  <Slider
                    value={[masterVolume]}
                    max={100}
                    step={1}
                    accentColor="#1f7a6d"
                    onValueChange={(vals) => setMasterVolume(vals[0] ?? 0)}
                    aria-label="Master ambient volume"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-1 text-[10px]">
                  <span className="inline-flex items-center gap-1 text-stone-500">
                    <Coffee className="h-3 w-3" />
                    On break:
                  </span>
                  <div className="inline-flex rounded-lg border border-stone-200 bg-white p-0.5">
                    {(['duck', 'pause', 'keep'] as BreakAudioMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setBreakAudioMode(mode)}
                        className={cn(
                          'rounded-md px-1.5 py-0.5 font-medium capitalize',
                          breakAudioMode === mode
                            ? 'bg-teal-700 text-white'
                            : 'text-stone-500 hover:text-stone-800'
                        )}
                      >
                        {mode === 'duck' ? '25%' : mode}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Gentle transition chime picker */}
            <div className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4 lg:col-span-4">
              <div className="mb-2.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-800">
                  <Wind className="h-3.5 w-3.5 text-teal-700" />
                  Gentle Transition Chime
                </div>
                <button
                  type="button"
                  onClick={handlePreviewChime}
                  className="rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-teal-800 hover:border-teal-400"
                >
                  Preview
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {CHIME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setChime(opt.id);
                      if (opt.id !== 'silent') getEngine().playChime(opt.id, 'phaseEnd');
                    }}
                    className={cn(
                      'rounded-xl border px-2.5 py-2 text-left transition',
                      chime === opt.id
                        ? 'border-teal-600 bg-teal-50 text-teal-950'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                    )}
                  >
                    <div className="text-xs font-semibold">{opt.label}</div>
                    <div className="text-[10px] text-stone-500">{opt.description}</div>
                  </button>
                ))}
              </div>
              <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-stone-600">
                <input
                  type="checkbox"
                  checked={halfwayNudge}
                  onChange={(e) => setHalfwayNudge(e.target.checked)}
                  className="rounded border-stone-300 text-teal-700"
                />
                Play a soft whisper chime halfway through focus
              </label>
              <p className="mt-2.5 text-[11px] text-stone-500">
                Want fireplace, page turning &amp; sleep fade-out?{' '}
                <Link href="/ambient-noise-mixer" className="font-medium text-teal-700 underline underline-offset-2">
                  Open 8-track Ambient Mixer →
                </Link>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
