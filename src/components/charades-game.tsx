'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronRight,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Shuffle,
  Smartphone,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CharadesSfx } from '@/lib/charades-sfx';
import {
  CHARADES_CATEGORIES,
  ROUND_DURATION_OPTIONS,
  buildDeck,
  shuffleWords,
  type CharadesDifficulty,
  type CharadesWordItem,
} from '@/lib/charades-words';
import { cn } from '@/lib/utils';

type GameScreen = 'lobby' | 'countdown' | 'playing' | 'summary';
type FlashState = 'none' | 'correct' | 'pass' | 'timeout';

interface PlayedRecord {
  item: CharadesWordItem;
  status: 'correct' | 'pass';
}

const CUSTOM_STORAGE_KEY = 'twm-charades-custom-v1';

interface DeviceOrientationWithPerm {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export function CharadesGame() {
  // Lobby settings
  const [categoryId, setCategoryId] = useState<string>('all');
  const [difficulty, setDifficulty] = useState<CharadesDifficulty>('all');
  const [roundSeconds, setRoundSeconds] = useState<number>(60);
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [teamMode, setTeamMode] = useState<boolean>(false);
  const [activeTeam, setActiveTeam] = useState<'A' | 'B'>('A');
  const [teamScores, setTeamScores] = useState<{ A: number; B: number }>({ A: 0, B: 0 });
  const [customText, setCustomText] = useState<string>(
    'Moonwalk\nDrinking bubble tea\nStepping on Lego\nCat knocking a cup\nFinding WiFi signal\nOpening a tight jar'
  );
  const [tiltEnabled, setTiltEnabled] = useState<boolean>(false);
  const [tiltStatus, setTiltStatus] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Runtime state
  const [screen, setScreen] = useState<GameScreen>('lobby');
  const [readyCount, setReadyCount] = useState<number>(3);
  const [deck, setDeck] = useState<CharadesWordItem[]>([]);
  const [deckIndex, setDeckIndex] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [played, setPlayed] = useState<PlayedRecord[]>([]);
  const [flash, setFlash] = useState<FlashState>('none');

  const stageRef = useRef<HTMLDivElement | null>(null);
  const sfxRef = useRef<CharadesSfx | null>(null);
  const tiltLockedRef = useRef<boolean>(false);
  const playedRef = useRef<PlayedRecord[]>([]);

  useEffect(() => {
    playedRef.current = played;
  }, [played]);

  const getSfx = useCallback(() => {
    if (!sfxRef.current) sfxRef.current = new CharadesSfx();
    return sfxRef.current;
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_STORAGE_KEY);
      if (saved) setCustomText(saved);
    } catch {
      // Ignore storage errors
    }
    return () => {
      sfxRef.current?.dispose();
      sfxRef.current = null;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_STORAGE_KEY, customText);
    } catch {
      // Ignore storage errors
    }
  }, [customText]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const currentCard = deck[deckIndex] ?? null;

  const previewCount = useMemo(
    () => buildDeck(categoryId, difficulty, customText).length,
    [categoryId, difficulty, customText]
  );

  const triggerFlash = useCallback((state: FlashState) => {
    setFlash(state);
    window.setTimeout(() => setFlash('none'), 360);
  }, []);

  const finishRound = useCallback(
    (records: PlayedRecord[], dueToTimeout: boolean) => {
      if (dueToTimeout && soundOn) getSfx().buzzer();
      if (dueToTimeout) setFlash('timeout');
      const roundScore = records.filter((r) => r.status === 'correct').length;
      if (teamMode) {
        setTeamScores((prev) => ({
          ...prev,
          [activeTeam]: prev[activeTeam] + roundScore,
        }));
      }
      setScreen('summary');
      if (dueToTimeout) {
        window.setTimeout(() => setFlash('none'), 700);
      }
    },
    [soundOn, getSfx, teamMode, activeTeam]
  );

  const handleCardAction = useCallback(
    (status: 'correct' | 'pass') => {
      if (screen !== 'playing' || !currentCard) return;
      if (soundOn) {
        if (status === 'correct') getSfx().correct();
        else getSfx().pass();
      }
      triggerFlash(status);
      const nextRecords: PlayedRecord[] = [...played, { item: currentCard, status }];
      playedRef.current = nextRecords;
      setPlayed(nextRecords);

      if (deckIndex + 1 < deck.length) {
        setDeckIndex((idx) => idx + 1);
      } else {
        // Reshuffle seamlessly if endless mode, else wrap up cleanly
        if (roundSeconds === 0) {
          setDeck(shuffleWords(deck));
          setDeckIndex(0);
        } else {
          finishRound(nextRecords, false);
        }
      }
    },
    [screen, currentCard, soundOn, getSfx, triggerFlash, played, deckIndex, deck, roundSeconds, finishRound]
  );

  const startRound = (customDeck?: CharadesWordItem[]) => {
    const nextDeck = customDeck ?? buildDeck(categoryId, difficulty, customText);
    if (nextDeck.length === 0) return;
    getSfx().unlock();
    setDeck(nextDeck);
    setDeckIndex(0);
    setPlayed([]);
    setTimeLeft(roundSeconds);
    setReadyCount(3);
    setFlash('none');
    setScreen('countdown');
  };

  // 3-2-1 ready countdown
  useEffect(() => {
    if (screen !== 'countdown') return;
    if (soundOn) getSfx().countdownBeep();
    const id = window.setInterval(() => {
      setReadyCount((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          if (soundOn) getSfx().goBeep();
          setScreen('playing');
          return 0;
        }
        if (soundOn) getSfx().countdownBeep();
        return prev - 1;
      });
    }, 850);
    return () => window.clearInterval(id);
  }, [screen, soundOn, getSfx]);

  // Playing countdown timer (skip if unlimited 0)
  useEffect(() => {
    if (screen !== 'playing' || roundSeconds === 0) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimeout(() => finishRound(playedRef.current, true), 0);
          return 0;
        }
        const next = prev - 1;
        if (next <= 10 && soundOn) {
          getSfx().urgentTick();
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, roundSeconds, soundOn, getSfx, finishRound]);

  // Keyboard shortcuts during play
  useEffect(() => {
    if (screen !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight' || e.code === 'ArrowUp' || e.code === 'Enter') {
        e.preventDefault();
        handleCardAction('correct');
      } else if (e.code === 'ArrowLeft' || e.code === 'ArrowDown' || e.code === 'Space') {
        e.preventDefault();
        handleCardAction('pass');
      } else if (e.code === 'Escape') {
        finishRound(played, false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, handleCardAction, finishRound, played]);

  // Optional forehead tilt gesture (Heads-Up style)
  useEffect(() => {
    if (!tiltEnabled || screen !== 'playing' || typeof window === 'undefined') return;

    const onOrientation = (e: DeviceOrientationEvent) => {
      // In landscape forehead hold, gamma controls forward/back wrist tilt; in portrait beta does.
      const isLandscape = window.innerWidth > window.innerHeight;
      const angle = isLandscape ? e.gamma : e.beta;
      if (angle === null || !Number.isFinite(angle)) return;

      if (Math.abs(angle) < 28) {
        tiltLockedRef.current = false;
        return;
      }

      if (tiltLockedRef.current) return;

      if (isLandscape) {
        if (angle > 48) {
          tiltLockedRef.current = true;
          handleCardAction('correct');
        } else if (angle < -48) {
          tiltLockedRef.current = true;
          handleCardAction('pass');
        }
      } else {
        if (angle > 115) {
          tiltLockedRef.current = true;
          handleCardAction('pass');
        } else if (angle < 55) {
          tiltLockedRef.current = true;
          handleCardAction('correct');
        }
      }
    };

    window.addEventListener('deviceorientation', onOrientation);
    return () => window.removeEventListener('deviceorientation', onOrientation);
  }, [tiltEnabled, screen, handleCardAction]);

  const handleToggleTilt = async () => {
    if (tiltEnabled) {
      setTiltEnabled(false);
      setTiltStatus(null);
      return;
    }
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setTiltStatus('Motion sensor not supported here — use Left/Right tap zones.');
      return;
    }
    const maybePerm = DeviceOrientationEvent as unknown as DeviceOrientationWithPerm;
    if (typeof maybePerm.requestPermission === 'function') {
      try {
        const res = await maybePerm.requestPermission();
        if (res === 'granted') {
          setTiltEnabled(true);
          setTiltStatus('Tilt ON: tilt forward for GOT IT, back for PASS.');
        } else {
          setTiltStatus('Motion denied — Left/Right tap zones still work.');
        }
      } catch {
        setTiltStatus('Unable to access motion sensor — tap zones work.');
      }
    } else {
      setTiltEnabled(true);
      setTiltStatus('Tilt ON (works best holding phone horizontally on forehead).');
    }
  };

  const handleToggleFullscreen = async () => {
    if (!stageRef.current || typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      try {
        await stageRef.current.requestFullscreen();
      } catch {
        // Ignore if unsupported
      }
    } else {
      await document.exitFullscreen();
    }
  };

  const togglePlayedStatus = (index: number) => {
    const target = played[index];
    if (!target) return;
    const nextStatus = target.status === 'correct' ? 'pass' : 'correct';
    setPlayed((prev) =>
      prev.map((rec, i) => (i === index ? { ...rec, status: nextStatus } : rec))
    );
    if (teamMode) {
      const delta = nextStatus === 'correct' ? 1 : -1;
      setTeamScores((prev) => ({
        ...prev,
        [activeTeam]: Math.max(0, prev[activeTeam] + delta),
      }));
    }
  };

  const roundCorrectCount = played.filter((r) => r.status === 'correct').length;
  const skippedItems = played.filter((r) => r.status === 'pass').map((r) => r.item);
  const progressPct =
    roundSeconds > 0 ? Math.max(0, Math.min(100, (timeLeft / roundSeconds) * 100)) : 100;

  return (
    <div
      ref={stageRef}
      className={cn(
        'relative overflow-hidden rounded-[2rem] border border-amber-200/80 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70 shadow-xl',
        isFullscreen && 'flex min-h-screen flex-col justify-center rounded-none border-none'
      )}
    >
      {/* Top bar inside stage */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/60 bg-white/80 px-5 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          {teamMode ? (
            <div className="flex items-center gap-2 text-xs font-bold">
              <span
                className={cn(
                  'rounded-full px-3 py-1',
                  activeTeam === 'A'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-600'
                )}
              >
                Team A: {teamScores.A}
              </span>
              <span
                className={cn(
                  'rounded-full px-3 py-1',
                  activeTeam === 'B'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-600'
                )}
              >
                Team B: {teamScores.B}
              </span>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              {screen === 'playing'
                ? `Score: ${roundCorrectCount}`
                : `${previewCount} actable cards ready`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSoundOn((v) => !v)}
            className={cn(
              'inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-xs font-medium transition',
              soundOn
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-stone-200 bg-stone-100 text-stone-500'
            )}
          >
            {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {soundOn ? 'SFX' : 'Muted'}
          </button>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen projector mode'}
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* LOBBY SCREEN */}
      {screen === 'lobby' && (
        <div className="space-y-6 p-5 sm:p-7">
          {/* Quick mode toggles */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Family, Party &amp; ESL Classroom Ready
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setTeamMode((v) => !v)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                  teamMode
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                    : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                )}
              >
                <Users className="h-3.5 w-3.5" />
                {teamMode ? 'Team A vs B On' : 'Team Scoreboard'}
              </button>
              <button
                type="button"
                onClick={handleToggleTilt}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                  tiltEnabled
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                    : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                )}
              >
                <Smartphone className="h-3.5 w-3.5" />
                {tiltEnabled ? 'Forehead Tilt On' : 'Enable Tilt'}
              </button>
            </div>
          </div>

          {tiltStatus && (
            <p className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs text-indigo-900">
              {tiltStatus}
            </p>
          )}

          {/* Category deck picker */}
          <div>
            <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-stone-500">
              1. Pick a Word Deck
            </h2>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => setCategoryId('all')}
                className={cn(
                  'rounded-2xl border p-3.5 text-left transition',
                  categoryId === 'all'
                    ? 'border-stone-900 bg-stone-900 text-white shadow-md'
                    : 'border-stone-200 bg-white text-stone-800 hover:border-amber-400'
                )}
              >
                <div className="flex items-center gap-1.5 text-sm font-bold">
                  <Shuffle className="h-4 w-4" />
                  Mix All Decks
                </div>
                <div
                  className={cn(
                    'mt-0.5 text-[11px]',
                    categoryId === 'all' ? 'text-stone-300' : 'text-stone-500'
                  )}
                >
                  180+ curated words
                </div>
              </button>

              {CHARADES_CATEGORIES.map((cat) => {
                const active = categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={cn(
                      'rounded-2xl border p-3.5 text-left transition',
                      active
                        ? 'border-stone-900 bg-white shadow-md ring-2 ring-amber-400'
                        : 'border-stone-200 bg-white hover:border-amber-300'
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: cat.accent }}
                      />
                      <span className="truncate text-sm font-bold text-stone-900">
                        {cat.name}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-stone-500">
                      {cat.words.length} cards
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setCategoryId('custom')}
                className={cn(
                  'rounded-2xl border p-3.5 text-left transition',
                  categoryId === 'custom'
                    ? 'border-amber-500 bg-amber-50 shadow-md ring-2 ring-amber-400'
                    : 'border-dashed border-stone-300 bg-white hover:border-amber-400'
                )}
              >
                <div className="text-sm font-bold text-stone-900">Custom Words</div>
                <div className="mt-0.5 text-[11px] text-stone-500">Paste your own list</div>
              </button>
            </div>

            {categoryId === 'custom' && (
              <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50/50 p-3.5">
                <label htmlFor="charades-custom-words" className="mb-1.5 block text-xs font-semibold text-stone-700">
                  Enter words separated by new lines or commas (saved locally):
                </label>
                <textarea
                  id="charades-custom-words"
                  rows={4}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  className="w-full rounded-xl border border-amber-200 bg-white p-3 text-sm text-stone-800 focus:border-amber-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Timer duration & difficulty */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-stone-500">
                2. Round Timer
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {ROUND_DURATION_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setRoundSeconds(opt.seconds)}
                    className={cn(
                      'rounded-full border px-3.5 py-1.5 font-mono text-xs font-bold transition',
                      roundSeconds === opt.seconds
                        ? 'border-stone-900 bg-stone-900 text-white'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-amber-400'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-stone-500">
                3. Difficulty
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'easy', 'medium', 'wild'] as CharadesDifficulty[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={cn(
                      'rounded-full border px-3.5 py-1.5 text-xs font-bold capitalize transition',
                      difficulty === d
                        ? 'border-amber-600 bg-amber-600 text-white'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-amber-400'
                    )}
                  >
                    {d === 'all' ? 'All Levels' : d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Launch button */}
          <div className="flex flex-col items-center gap-2 pt-2">
            <Button
              type="button"
              size="lg"
              disabled={previewCount === 0}
              onClick={() => startRound()}
              className="h-14 min-w-[240px] gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-8 text-base font-bold text-white shadow-lg transition hover:from-amber-600 hover:to-orange-600"
            >
              <Play className="h-5 w-5 fill-current" />
              {teamMode ? `Start Team ${activeTeam} Round` : 'Start Party Round'}
            </Button>
            <p className="text-xs text-stone-500">
              Desktop: ← Pass · → Got It · Phone: Tap left/right half (or flip wrist in Forehead Tilt mode)
            </p>
          </div>
        </div>
      )}

      {/* 3-2-1 READY COUNTDOWN */}
      {screen === 'countdown' && (
        <div className="flex min-h-[420px] flex-col items-center justify-center bg-gradient-to-br from-amber-500 to-orange-500 p-8 text-center text-white">
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-100">
            {tiltEnabled ? 'Place phone on forehead now!' : 'Get ready to act!'}
          </p>
          <div className="my-4 font-mono text-[8rem] font-black leading-none drop-shadow-lg sm:text-[10rem]">
            {readyCount}
          </div>
          <p className="text-sm text-amber-50">
            {teamMode ? `Team ${activeTeam}'s turn` : 'First card coming right up…'}
          </p>
        </div>
      )}

      {/* ACTIVE BIG-WORD CARD SCREEN */}
      {screen === 'playing' && currentCard && (
        <div
          className={cn(
            'relative flex min-h-[440px] flex-col justify-between transition-colors duration-200 sm:min-h-[500px]',
            flash === 'correct'
              ? 'bg-emerald-600 text-white'
              : flash === 'pass'
                ? 'bg-amber-500 text-white'
                : flash === 'timeout'
                  ? 'bg-rose-600 text-white'
                  : 'bg-stone-950 text-white'
          )}
        >
          {/* Timer bar */}
          {roundSeconds > 0 && (
            <div className="h-2.5 w-full bg-white/10">
              <div
                className={cn(
                  'h-full transition-all duration-1000 linear',
                  timeLeft <= 10 ? 'bg-rose-500' : 'bg-amber-400'
                )}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}

          {/* HUD */}
          <div className="flex items-center justify-between px-6 pt-4">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/85">
              Card {deckIndex + 1} / {deck.length}
            </span>
            <span
              className={cn(
                'font-mono text-3xl font-black tabular-nums sm:text-4xl',
                roundSeconds > 0 && timeLeft <= 10 ? 'animate-pulse text-rose-400' : 'text-amber-300'
              )}
            >
              {roundSeconds === 0 ? '∞' : `${timeLeft}s`}
            </span>
            <button
              type="button"
              onClick={() => finishRound(played, false)}
              className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80 hover:bg-white/20"
            >
              End
            </button>
          </div>

          {/* Center giant word */}
          <div className="relative flex flex-1 flex-col items-center justify-center px-6 py-8 text-center">
            {flash === 'correct' ? (
              <div className="text-5xl font-black uppercase tracking-wide sm:text-7xl">
                GOT IT!
              </div>
            ) : flash === 'pass' ? (
              <div className="text-5xl font-black uppercase tracking-wide sm:text-7xl">
                PASS
              </div>
            ) : (
              <>
                <div className="max-w-4xl text-balance text-5xl font-black leading-tight tracking-tight sm:text-7xl md:text-8xl">
                  {currentCard.word}
                </div>
                <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-white/60">
                  {currentCard.difficulty}
                  {tiltEnabled && ' · Tilt Down = Got It / Up = Pass'}
                </div>
              </>
            )}
          </div>

          {/* Giant thumb-friendly touch action zones */}
          <div className="grid grid-cols-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => handleCardAction('pass')}
              className="flex h-24 items-center justify-center gap-2 border-r border-white/10 bg-amber-500/20 text-lg font-black uppercase tracking-wide text-amber-200 transition hover:bg-amber-500/35 active:bg-amber-500/50 sm:h-28 sm:text-xl"
            >
              <X className="h-6 w-6" />
              Pass (←)
            </button>
            <button
              type="button"
              onClick={() => handleCardAction('correct')}
              className="flex h-24 items-center justify-center gap-2 bg-emerald-500/25 text-lg font-black uppercase tracking-wide text-emerald-200 transition hover:bg-emerald-500/40 active:bg-emerald-500/55 sm:h-28 sm:text-xl"
            >
              <Check className="h-6 w-6" />
              Got It! (→)
            </button>
          </div>
        </div>
      )}

      {/* SUMMARY RECAP SCREEN */}
      {screen === 'summary' && (
        <div className="space-y-6 p-6 sm:p-8">
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <Trophy className="h-7 w-7" />
            </div>
            <h2 className="text-3xl font-black text-stone-900">
              {teamMode ? `Team ${activeTeam}: ` : ''}
              {roundCorrectCount} Point{roundCorrectCount === 1 ? '' : 's'}!
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Tap any word below to adjust close calls.
            </p>
          </div>

          {played.length > 0 && (
            <div className="mx-auto grid max-w-2xl gap-2 sm:grid-cols-2">
              {played.map((rec, idx) => (
                <button
                  key={`${rec.item.id}-${idx}`}
                  type="button"
                  onClick={() => togglePlayedStatus(idx)}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition',
                    rec.status === 'correct'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                      : 'border-amber-200 bg-amber-50/70 text-amber-900 line-through opacity-80'
                  )}
                >
                  <span className="truncate font-semibold">
                    {rec.item.word}
                  </span>
                  <span className="shrink-0 text-xs font-bold uppercase">
                    {rec.status === 'correct' ? '✓' : 'Pass'}
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              size="lg"
              onClick={() => {
                if (teamMode) setActiveTeam((t) => (t === 'A' ? 'B' : 'A'));
                startRound();
              }}
              className="gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-6 font-bold text-white shadow-md hover:from-amber-600 hover:to-orange-600"
            >
              {teamMode ? `Next: Team ${activeTeam === 'A' ? 'B' : 'A'}` : 'Play Again'}
              <ChevronRight className="h-4 w-4" />
            </Button>
            {skippedItems.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => startRound(shuffleWords(skippedItems))}
                className="gap-2 rounded-full border-stone-300 bg-white font-semibold text-stone-800"
              >
                <RotateCcw className="h-4 w-4" />
                Replay {skippedItems.length} Skipped
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={() => setScreen('lobby')}
              className="rounded-full text-stone-600"
            >
              Change Deck
            </Button>
          </div>

          {teamMode && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setTeamScores({ A: 0, B: 0 });
                  setActiveTeam('A');
                }}
                className="text-xs text-stone-400 underline hover:text-stone-700"
              >
                Reset Team Scores
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
