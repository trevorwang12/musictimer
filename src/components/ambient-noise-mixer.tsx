"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  BookOpen,
  Check,
  CloudLightning,
  CloudRain,
  Coffee,
  Flame,
  Link2,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Save,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
  Waves,
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { getAudioManager } from "@/lib/audio";
import {
  createLevels,
  decodeMixFromSearch,
  DEFAULT_MIXER_LEVELS,
  EMPTY_LEVELS,
  encodeMixToQuery,
  FADE_WINDOW_OPTIONS,
  formatCountdown,
  MIXER_PRESETS,
  MIXER_TRACKS,
  TIMER_DURATION_OPTIONS,
  type MixerLevels,
  type MixerPreset,
  type MixerTrack,
  type MixerTrackId,
} from "@/lib/ambient-mixer";

const STORAGE_KEY_CUSTOM_PRESETS = "ambient-mixer-custom-presets-v1";
const STORAGE_KEY_LAST_STATE = "ambient-mixer-last-state-v1";

interface SavedCustomPreset {
  id: string;
  name: string;
  levels: MixerLevels;
  timerMinutes: number | null;
  fadeSeconds: number;
}

interface TrackNode {
  buffer?: AudioBuffer;
  source?: AudioBufferSourceNode;
  gain?: GainNode;
  fallbackAudio?: HTMLAudioElement;
  loading?: Promise<void>;
  failed?: boolean;
}

function TrackIcon({ id, className }: { id: MixerTrackId; className?: string }) {
  switch (id) {
    case "rain":
      return <CloudRain className={className} />;
    case "library":
      return <BookOpen className={className} />;
    case "pages":
      return <Sparkles className={className} />;
    case "fireplace":
      return <Flame className={className} />;
    case "cafe":
      return <Coffee className={className} />;
    case "kettle":
      return <Waves className={className} />;
    case "thunder":
      return <CloudLightning className={className} />;
    case "brown":
      return <SlidersHorizontal className={className} />;
  }
}

export function AmbientNoiseMixer() {
  const [levels, setLevels] = useState<MixerLevels>(DEFAULT_MIXER_LEVELS);
  const [masterVolume, setMasterVolume] = useState<number>(80);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [loadingTracks, setLoadingTracks] = useState<Record<string, boolean>>({});
  const [errorTracks, setErrorTracks] = useState<Record<string, boolean>>({});
  const [activePresetId, setActivePresetId] = useState<string | null>("rainy-library");

  // Sleep / focus auto fade-out timer
  const [timerMinutes, setTimerMinutes] = useState<number | null>(45);
  const [customMinutesInput, setCustomMinutesInput] = useState<string>("45");
  const [fadeSeconds, setFadeSeconds] = useState<number>(60);
  const [secondsLeft, setSecondsLeft] = useState<number>(45 * 60);
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const [timerCompleted, setTimerCompleted] = useState<boolean>(false);

  // Local custom presets (no login!)
  const [customPresets, setCustomPresets] = useState<SavedCustomPreset[]>([]);
  const [newPresetName, setNewPresetName] = useState<string>("");
  const [showSaveForm, setShowSaveForm] = useState<boolean>(false);
  const [copiedShareLink, setCopiedShareLink] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState<boolean>(false);

  // Audio engine refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const nodesRef = useRef<Partial<Record<MixerTrackId, TrackNode>>>({});
  const lastNonZeroRef = useRef<Partial<Record<MixerTrackId, number>>>({
    rain: 62,
    library: 50,
    pages: 30,
    fireplace: 28,
    cafe: 48,
    kettle: 42,
    thunder: 40,
    brown: 38,
  });

  // Live refs for smooth timer loop without stale closures
  const timerEndAtRef = useRef<number | null>(null);
  const isPlayingRef = useRef<boolean>(false);
  const levelsRef = useRef<MixerLevels>(levels);
  const masterVolumeRef = useRef<number>(masterVolume);
  const isMutedRef = useRef<boolean>(isMuted);
  const fadeFactorRef = useRef<number>(1);
  const fadeSecondsRef = useRef<number>(fadeSeconds);
  const timerMinutesRef = useRef<number | null>(timerMinutes);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    levelsRef.current = levels;
  }, [levels]);
  useEffect(() => {
    masterVolumeRef.current = masterVolume;
  }, [masterVolume]);
  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);
  useEffect(() => {
    fadeSecondsRef.current = fadeSeconds;
  }, [fadeSeconds]);
  useEffect(() => {
    timerMinutesRef.current = timerMinutes;
  }, [timerMinutes]);

  // Compute effective master gain (0..1)
  const computeMasterGain = useCallback((vol: number, muted: boolean, fadeFactor: number) => {
    if (muted) return 0;
    const normalized = Math.max(0, Math.min(1, vol / 100));
    // Gentle perceptual curve for smoother low-volume control
    return Math.pow(normalized, 1.35) * Math.max(0, Math.min(1, fadeFactor));
  }, []);

  const applyMasterGain = useCallback(
    (rampSeconds = 0.08) => {
      const target = computeMasterGain(
        masterVolumeRef.current,
        isMutedRef.current,
        fadeFactorRef.current
      );
      const ctx = audioCtxRef.current;
      const master = masterGainRef.current;
      if (ctx && master) {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(target, now, Math.max(0.01, rampSeconds / 3));
      }
      // Keep fallback HTMLAudioElements synced if any
      for (const track of MIXER_TRACKS) {
        const node = nodesRef.current[track.id];
        if (node?.fallbackAudio) {
          const trackVol = (levelsRef.current[track.id] / 100) * track.baseGain;
          node.fallbackAudio.volume = Math.max(0, Math.min(1, trackVol * target));
        }
      }
    },
    [computeMasterGain]
  );

  const ensureAudioContext = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = computeMasterGain(
        masterVolumeRef.current,
        isMutedRef.current,
        fadeFactorRef.current
      );
      master.connect(ctx.destination);
      audioCtxRef.current = ctx;
      masterGainRef.current = master;
    }
    return audioCtxRef.current;
  }, [computeMasterGain]);

  const stopTrackSource = useCallback((id: MixerTrackId) => {
    const node = nodesRef.current[id];
    if (!node) return;
    if (node.source) {
      try {
        node.source.stop();
        node.source.disconnect();
      } catch {
        // Already stopped
      }
      node.source = undefined;
    }
    if (node.fallbackAudio) {
      node.fallbackAudio.pause();
    }
  }, []);

  const ensureTrackLoadedAndPlaying = useCallback(
    async (track: MixerTrack, volumePercent: number) => {
      const targetTrackGain = (volumePercent / 100) * track.baseGain;
      if (targetTrackGain <= 0) {
        stopTrackSource(track.id);
        return;
      }

      const ctx = ensureAudioContext();
      const master = masterGainRef.current;

      let node = nodesRef.current[track.id];
      if (!node) {
        node = {};
        nodesRef.current[track.id] = node;
      }

      // If Web Audio unavailable, go straight to HTMLAudioElement fallback
      if (!ctx || !master) {
        if (!node.fallbackAudio) {
          const audio = new Audio(track.url);
          audio.loop = true;
          audio.preload = "auto";
          node.fallbackAudio = audio;
        }
        const mGain = computeMasterGain(
          masterVolumeRef.current,
          isMutedRef.current,
          fadeFactorRef.current
        );
        node.fallbackAudio.volume = Math.max(0, Math.min(1, targetTrackGain * mGain));
        if (isPlayingRef.current && node.fallbackAudio.paused) {
          node.fallbackAudio.play().catch(() => {});
        }
        return;
      }

      if (!node.gain) {
        node.gain = ctx.createGain();
        node.gain.gain.value = 0;
        node.gain.connect(master);
      }

      // Decode audio buffer lazily for gapless looping
      if (!node.buffer && !node.failed) {
        if (!node.loading) {
          setLoadingTracks((prev) => ({ ...prev, [track.id]: true }));
          node.loading = (async () => {
            try {
              const res = await fetch(track.url);
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              const arrayBuf = await res.arrayBuffer();
              node!.buffer = await ctx.decodeAudioData(arrayBuf.slice(0));
              setErrorTracks((prev) => {
                if (!prev[track.id]) return prev;
                const next = { ...prev };
                delete next[track.id];
                return next;
              });
            } catch (err) {
              console.warn(`Web Audio decode failed for ${track.id}, falling back to HTMLAudio`, err);
              node!.failed = true;
              const audio = new Audio(track.url);
              audio.loop = true;
              audio.preload = "auto";
              audio.addEventListener("error", () => {
                setErrorTracks((prev) => ({ ...prev, [track.id]: true }));
              });
              node!.fallbackAudio = audio;
            } finally {
              node!.loading = undefined;
              setLoadingTracks((prev) => {
                const next = { ...prev };
                delete next[track.id];
                return next;
              });
            }
          })();
        }
        await node.loading;
      }

      // Re-check latest state after async load
      if (!isPlayingRef.current) return;
      const latestPercent = levelsRef.current[track.id];
      const latestGain = (latestPercent / 100) * track.baseGain;
      if (latestGain <= 0) {
        stopTrackSource(track.id);
        return;
      }

      if (node.buffer && ctx && node.gain) {
        if (!node.source) {
          const source = ctx.createBufferSource();
          source.buffer = node.buffer;
          source.loop = true;
          source.connect(node.gain);
          source.start(0);
          node.source = source;
        }
        const now = ctx.currentTime;
        node.gain.gain.cancelScheduledValues(now);
        node.gain.gain.setTargetAtTime(latestGain, now, 0.08);
      } else if (node.fallbackAudio) {
        const mGain = computeMasterGain(
          masterVolumeRef.current,
          isMutedRef.current,
          fadeFactorRef.current
        );
        node.fallbackAudio.volume = Math.max(0, Math.min(1, latestGain * mGain));
        if (node.fallbackAudio.paused) {
          node.fallbackAudio.play().catch(() => {});
        }
      }
    },
    [computeMasterGain, ensureAudioContext, stopTrackSource]
  );

  const stopAllAudio = useCallback(() => {
    for (const track of MIXER_TRACKS) {
      stopTrackSource(track.id);
    }
    const ctx = audioCtxRef.current;
    if (ctx && ctx.state === "running") {
      ctx.suspend().catch(() => {});
    }
  }, [stopTrackSource]);

  const startPlayback = useCallback(
    async (overrideLevels?: MixerLevels, restartTimerIfDone = false) => {
      // Silence global single-track timer audio so tracks never double up
      try {
        await getAudioManager().stop();
      } catch {
        // Ignore if global audio is idle
      }

      const ctx = ensureAudioContext();
      if (ctx && ctx.state === "suspended") {
        try {
          await ctx.resume();
        } catch {
          // Will retry on next user gesture
        }
      }

      const nextLevels = overrideLevels ?? levelsRef.current;
      levelsRef.current = nextLevels;

      fadeFactorRef.current = 1;
      setIsFadingOut(false);
      setTimerCompleted(false);
      isPlayingRef.current = true;
      setIsPlaying(true);

      const mins = timerMinutesRef.current;
      if (mins !== null) {
        const baseSecs =
          restartTimerIfDone || secondsLeft <= 0 ? mins * 60 : secondsLeft;
        setSecondsLeft(baseSecs);
        timerEndAtRef.current = Date.now() + baseSecs * 1000;
      } else {
        timerEndAtRef.current = null;
      }

      applyMasterGain(0.18);

      await Promise.all(
        MIXER_TRACKS.map((track) => {
          const val = nextLevels[track.id];
          if (val > 0) {
            return ensureTrackLoadedAndPlaying(track, val);
          }
          stopTrackSource(track.id);
          return Promise.resolve();
        })
      );
    },
    [applyMasterGain, ensureAudioContext, ensureTrackLoadedAndPlaying, secondsLeft, stopTrackSource]
  );

  const pausePlayback = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    setIsFadingOut(false);

    if (timerEndAtRef.current) {
      const remaining = Math.max(0, Math.round((timerEndAtRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
      timerEndAtRef.current = null;
    }

    // Gentle short fade before suspending
    const ctx = audioCtxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(0, now, 0.05);
      window.setTimeout(() => {
        if (!isPlayingRef.current) {
          stopAllAudio();
        }
      }, 180);
    } else {
      stopAllAudio();
    }
  }, [stopAllAudio]);

  const togglePlayPause = useCallback(() => {
    if (isPlayingRef.current) {
      pausePlayback();
    } else {
      // If all sliders are 0, restore default rainy library mix so Play always produces sound
      const hasAnyActive = MIXER_TRACKS.some((t) => levelsRef.current[t.id] > 0);
      if (!hasAnyActive) {
        setLevels(DEFAULT_MIXER_LEVELS);
        setActivePresetId("rainy-library");
        void startPlayback(DEFAULT_MIXER_LEVELS, true);
      } else {
        void startPlayback(undefined, timerCompleted);
      }
    }
  }, [pausePlayback, startPlayback, timerCompleted]);

  // Hydrate URL query mix + localStorage custom presets/last state
  useEffect(() => {
    try {
      const storedPresets = localStorage.getItem(STORAGE_KEY_CUSTOM_PRESETS);
      if (storedPresets) {
        const parsed = JSON.parse(storedPresets);
        if (Array.isArray(parsed)) {
          setCustomPresets(parsed.slice(0, 12));
        }
      }
    } catch {
      // Ignore invalid localStorage
    }

    const fromUrl = decodeMixFromSearch(window.location.search);
    if (fromUrl) {
      if (fromUrl.levels) {
        setLevels(fromUrl.levels);
        setActivePresetId(null);
      }
      if (fromUrl.timerMinutes !== undefined) {
        setTimerMinutes(fromUrl.timerMinutes);
        setCustomMinutesInput(String(fromUrl.timerMinutes ?? 45));
        setSecondsLeft((fromUrl.timerMinutes ?? 45) * 60);
      }
      if (fromUrl.fadeSeconds !== undefined) {
        setFadeSeconds(fromUrl.fadeSeconds);
      }
    } else {
      try {
        const lastRaw = localStorage.getItem(STORAGE_KEY_LAST_STATE);
        if (lastRaw) {
          const parsed = JSON.parse(lastRaw) as {
            levels?: Partial<MixerLevels>;
            masterVolume?: number;
            timerMinutes?: number | null;
            fadeSeconds?: number;
            activePresetId?: string | null;
          };
          if (parsed.levels) {
            setLevels(createLevels(parsed.levels));
          }
          if (typeof parsed.masterVolume === "number") {
            setMasterVolume(Math.max(0, Math.min(100, parsed.masterVolume)));
          }
          if (parsed.timerMinutes !== undefined) {
            setTimerMinutes(parsed.timerMinutes);
            if (parsed.timerMinutes !== null) {
              setCustomMinutesInput(String(parsed.timerMinutes));
              setSecondsLeft(parsed.timerMinutes * 60);
            }
          }
          if (typeof parsed.fadeSeconds === "number") {
            setFadeSeconds(parsed.fadeSeconds);
          }
          if (parsed.activePresetId !== undefined) {
            setActivePresetId(parsed.activePresetId);
          }
        }
      } catch {
        // Ignore corrupt storage
      }
    }
    setHydrated(true);
  }, []);

  // Persist last state locally (no login)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY_LAST_STATE,
        JSON.stringify({ levels, masterVolume, timerMinutes, fadeSeconds, activePresetId })
      );
    } catch {
      // Ignore quota errors
    }
  }, [activePresetId, fadeSeconds, hydrated, levels, masterVolume, timerMinutes]);

  // Sync master volume / mute changes live
  useEffect(() => {
    applyMasterGain(0.06);
  }, [applyMasterGain, masterVolume, isMuted]);

  // Accurate clock-based sleep timer + smooth auto fade-out
  useEffect(() => {
    if (!isPlaying || timerMinutes === null) return;

    const tick = () => {
      const endAt = timerEndAtRef.current;
      if (!endAt) return;
      const msLeft = endAt - Date.now();
      const secsLeft = Math.max(0, Math.ceil(msLeft / 1000));
      setSecondsLeft(secsLeft);

      const effectiveFadeMs = Math.min(
        fadeSecondsRef.current * 1000,
        (timerMinutesRef.current ?? 1) * 60 * 1000
      );

      if (msLeft <= 0) {
        fadeFactorRef.current = 0;
        applyMasterGain(0.02);
        isPlayingRef.current = false;
        setIsPlaying(false);
        setIsFadingOut(false);
        setTimerCompleted(true);
        timerEndAtRef.current = null;
        stopAllAudio();
        return;
      }

      if (msLeft <= effectiveFadeMs && effectiveFadeMs > 0) {
        const progress = msLeft / effectiveFadeMs; // 1 -> 0
        // Smooth equal-power-feeling curve for natural silence transition
        fadeFactorRef.current = Math.pow(progress, 1.5);
        setIsFadingOut(true);
        applyMasterGain(0.25);
      } else {
        if (fadeFactorRef.current !== 1) {
          fadeFactorRef.current = 1;
          applyMasterGain(0.15);
        }
        setIsFadingOut(false);
      }
    };

    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [applyMasterGain, isPlaying, stopAllAudio, timerMinutes]);

  // Cleanup audio on unmount
  useEffect(() => {
    const nodes = nodesRef.current;
    return () => {
      isPlayingRef.current = false;
      for (const track of MIXER_TRACKS) {
        const node = nodes[track.id];
        if (node?.source) {
          try {
            node.source.stop();
          } catch {
            // ignore
          }
        }
        if (node?.fallbackAudio) {
          node.fallbackAudio.pause();
        }
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Keyboard shortcut: Space to toggle play/pause (when not typing in an input)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) {
        return;
      }
      if (e.code === "Space" && target?.getAttribute("role") !== "slider") {
        e.preventDefault();
        togglePlayPause();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [togglePlayPause]);

  const handleTrackVolumeChange = useCallback(
    (track: MixerTrack, value: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(value)));
      if (clamped > 0) {
        lastNonZeroRef.current[track.id] = clamped;
      }
      setActivePresetId(null);
      setLevels((prev) => {
        const next = { ...prev, [track.id]: clamped };
        levelsRef.current = next;
        return next;
      });

      if (isPlayingRef.current) {
        const node = nodesRef.current[track.id];
        if (clamped === 0) {
          if (node?.gain && audioCtxRef.current) {
            const now = audioCtxRef.current.currentTime;
            node.gain.gain.cancelScheduledValues(now);
            node.gain.gain.setTargetAtTime(0, now, 0.05);
            window.setTimeout(() => {
              if (levelsRef.current[track.id] === 0) {
                stopTrackSource(track.id);
              }
            }, 180);
          } else {
            stopTrackSource(track.id);
          }
        } else {
          void ensureTrackLoadedAndPlaying(track, clamped);
        }
      }
    },
    [ensureTrackLoadedAndPlaying, stopTrackSource]
  );

  const handleTrackToggle = useCallback(
    (track: MixerTrack) => {
      const current = levelsRef.current[track.id];
      if (current > 0) {
        lastNonZeroRef.current[track.id] = current;
        handleTrackVolumeChange(track, 0);
      } else {
        const restore = lastNonZeroRef.current[track.id] || 45;
        handleTrackVolumeChange(track, restore);
      }
    },
    [handleTrackVolumeChange]
  );

  const applyPreset = useCallback(
    (preset: MixerPreset | SavedCustomPreset, autoPlay = true) => {
      const nextLevels = createLevels(preset.levels);
      setLevels(nextLevels);
      levelsRef.current = nextLevels;
      setActivePresetId(preset.id);
      setTimerCompleted(false);
      setIsFadingOut(false);
      fadeFactorRef.current = 1;

      setTimerMinutes(preset.timerMinutes);
      timerMinutesRef.current = preset.timerMinutes;
      setFadeSeconds(preset.fadeSeconds);
      fadeSecondsRef.current = preset.fadeSeconds;

      if (preset.timerMinutes !== null) {
        setCustomMinutesInput(String(preset.timerMinutes));
        setSecondsLeft(preset.timerMinutes * 60);
        if (isPlayingRef.current || autoPlay) {
          timerEndAtRef.current = Date.now() + preset.timerMinutes * 60 * 1000;
        }
      } else {
        timerEndAtRef.current = null;
      }

      if (isPlayingRef.current || autoPlay) {
        void startPlayback(nextLevels, true);
      }
    },
    [startPlayback]
  );

  const handleSelectTimerMinutes = useCallback((mins: number | null) => {
    setTimerMinutes(mins);
    timerMinutesRef.current = mins;
    setTimerCompleted(false);
    setIsFadingOut(false);
    fadeFactorRef.current = 1;

    if (mins === null) {
      timerEndAtRef.current = null;
      if (isPlayingRef.current) {
        applyMasterGain(0.15);
      }
    } else {
      setCustomMinutesInput(String(mins));
      setSecondsLeft(mins * 60);
      if (isPlayingRef.current) {
        timerEndAtRef.current = Date.now() + mins * 60 * 1000;
        applyMasterGain(0.15);
      }
    }
  }, [applyMasterGain]);

  const handleApplyCustomMinutes = useCallback(() => {
    const parsed = Number.parseInt(customMinutesInput, 10);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.max(1, Math.min(480, parsed));
    handleSelectTimerMinutes(clamped);
  }, [customMinutesInput, handleSelectTimerMinutes]);

  const handleRandomize = useCallback(() => {
    const pool: MixerTrackId[] = MIXER_TRACKS.map((t) => t.id);
    // Guarantee a pleasing base (rain or library or cafe) + 2-3 companions
    const bases: MixerTrackId[] = ["rain", "library", "cafe"];
    const base = bases[Math.floor(Math.random() * bases.length)];
    const shuffled = pool.filter((id) => id !== base).sort(() => Math.random() - 0.5);
    const pickedCount = 2 + Math.floor(Math.random() * 2); // 3-4 total active tracks
    const overrides: Partial<MixerLevels> = {
      [base]: 45 + Math.floor(Math.random() * 32),
    };
    for (const id of shuffled.slice(0, pickedCount)) {
      overrides[id] = 20 + Math.floor(Math.random() * 42);
    }
    const nextLevels = createLevels(overrides);
    setLevels(nextLevels);
    setActivePresetId(null);
    if (isPlayingRef.current) {
      void startPlayback(nextLevels, false);
    }
  }, [startPlayback]);

  const handleClearMix = useCallback(() => {
    setLevels({ ...EMPTY_LEVELS });
    levelsRef.current = { ...EMPTY_LEVELS };
    setActivePresetId(null);
    for (const track of MIXER_TRACKS) {
      stopTrackSource(track.id);
    }
  }, [stopTrackSource]);

  const handleSaveCustomPreset = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = newPresetName.trim();
      if (!trimmed) return;
      const activeCount = MIXER_TRACKS.filter((t) => levels[t.id] > 0).length;
      if (activeCount === 0) return;

      const entry: SavedCustomPreset = {
        id: `custom-${Date.now()}`,
        name: trimmed.slice(0, 28),
        levels: { ...levels },
        timerMinutes,
        fadeSeconds,
      };
      const updated = [entry, ...customPresets].slice(0, 12);
      setCustomPresets(updated);
      setActivePresetId(entry.id);
      setNewPresetName("");
      setShowSaveForm(false);
      try {
        localStorage.setItem(STORAGE_KEY_CUSTOM_PRESETS, JSON.stringify(updated));
      } catch {
        // Ignore quota error
      }
    },
    [customPresets, fadeSeconds, levels, newPresetName, timerMinutes]
  );

  const handleDeleteCustomPreset = useCallback(
    (id: string) => {
      const updated = customPresets.filter((p) => p.id !== id);
      setCustomPresets(updated);
      if (activePresetId === id) setActivePresetId(null);
      try {
        localStorage.setItem(STORAGE_KEY_CUSTOM_PRESETS, JSON.stringify(updated));
      } catch {
        // Ignore
      }
    },
    [activePresetId, customPresets]
  );

  const handleCopyShareLink = useCallback(async () => {
    const query = encodeMixToQuery(levels, timerMinutes, fadeSeconds);
    const url = `${window.location.origin}${window.location.pathname}${query ? `?${query}` : ""}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShareLink(true);
      window.setTimeout(() => setCopiedShareLink(false), 2000);
    } catch {
      window.prompt("Copy your shareable soundscape URL:", url);
    }
  }, [fadeSeconds, levels, timerMinutes]);

  const activeTracksCount = useMemo(
    () => MIXER_TRACKS.filter((t) => levels[t.id] > 0).length,
    [levels]
  );

  const progressPercent = useMemo(() => {
    if (timerMinutes === null || timerMinutes <= 0) return 0;
    const total = timerMinutes * 60;
    return Math.max(0, Math.min(100, ((total - secondsLeft) / total) * 100));
  }, [secondsLeft, timerMinutes]);

  // Listen for preset triggers from below-the-fold SEO recipe cards
  useEffect(() => {
    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<{ presetId: string }>;
      const preset = MIXER_PRESETS.find((p) => p.id === customEvent.detail?.presetId);
      if (preset) {
        applyPreset(preset, true);
        const topEl = document.getElementById("mixer-studio");
        topEl?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    window.addEventListener("ambient-mixer:apply-preset", handler);
    return () => window.removeEventListener("ambient-mixer:apply-preset", handler);
  }, [applyPreset]);

  return (
    <div id="mixer-studio" className="scroll-mt-6">
      {/* Main Studio Console */}
      <div className="relative overflow-hidden rounded-[2rem] border border-amber-100/12 bg-[#16110e]/85 p-5 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-7 lg:p-8">
        {/* Soft candlelit / rain top bar glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl"
        />

        {/* Top Control Bar: Play / Master / Timer Readout */}
        <div className="relative z-10 flex flex-col gap-5 border-b border-amber-100/10 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <Button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? "Pause ambient mix" : "Play ambient mix"}
              className="h-14 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 px-7 text-base font-semibold text-[#1a110a] shadow-lg shadow-amber-900/40 transition hover:brightness-105"
            >
              {isPlaying ? (
                <>
                  <Pause className="mr-2 h-5 w-5 fill-current" />
                  Pause Mix
                </>
              ) : (
                <>
                  <Play className="mr-2 h-5 w-5 fill-current" />
                  {timerCompleted ? "Play Again" : "Start Mixing"}
                </>
              )}
            </Button>

            {/* Master volume */}
            <div className="flex items-center gap-3 rounded-full border border-amber-100/10 bg-black/25 px-4 py-2.5">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? "Unmute master volume" : "Mute master volume"}
                className="text-amber-100/75 transition hover:text-amber-200"
              >
                {isMuted || masterVolume === 0 ? (
                  <VolumeX className="h-4 w-4 text-rose-300" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <div className="w-24 sm:w-32">
                <Slider
                  value={[isMuted ? 0 : masterVolume]}
                  min={0}
                  max={100}
                  step={1}
                  aria-label="Master volume"
                  accentColor="#fcd34d"
                  trackClassName="bg-white/15 h-1.5"
                  onValueChange={(vals) => {
                    const next = vals[0] ?? 0;
                    setMasterVolume(next);
                    if (next > 0 && isMuted) setIsMuted(false);
                  }}
                  className="[&_[role=slider]]:h-4 [&_[role=slider]]:w-4 [&_[role=slider]]:bg-[#1d1510]"
                />
              </div>
              <span className="w-9 text-right font-mono text-xs tabular-nums text-amber-100/75">
                {isMuted ? "0%" : `${masterVolume}%`}
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-100/10 bg-white/[0.04] px-3 py-1.5 text-xs text-amber-100/70">
              <span
                className={`h-2 w-2 rounded-full ${
                  isPlaying ? "animate-pulse bg-emerald-400" : "bg-amber-100/30"
                }`}
              />
              {activeTracksCount} {activeTracksCount === 1 ? "layer" : "layers"} active
            </span>
          </div>

          {/* Utility actions */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRandomize}
              className="rounded-full border-amber-100/15 bg-white/[0.04] text-amber-100/85 hover:bg-white/[0.09] hover:text-amber-50"
            >
              <Shuffle className="mr-1.5 h-3.5 w-3.5" />
              Shuffle
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowSaveForm((s) => !s)}
              className="rounded-full border-amber-100/15 bg-white/[0.04] text-amber-100/85 hover:bg-white/[0.09] hover:text-amber-50"
            >
              <Bookmark className="mr-1.5 h-3.5 w-3.5" />
              Save Mix
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyShareLink}
              className="rounded-full border-amber-100/15 bg-white/[0.04] text-amber-100/85 hover:bg-white/[0.09] hover:text-amber-50"
            >
              {copiedShareLink ? (
                <>
                  <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-300" />
                  Link Copied
                </>
              ) : (
                <>
                  <Link2 className="mr-1.5 h-3.5 w-3.5" />
                  Share URL
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClearMix}
              className="rounded-full text-amber-100/55 hover:bg-white/[0.06] hover:text-amber-100"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Mute All
            </Button>
          </div>
        </div>

        {/* Optional Save Custom Mix Bar (localStorage, no login) */}
        {showSaveForm && (
          <form
            onSubmit={handleSaveCustomPreset}
            className="relative z-10 mt-4 flex flex-col gap-2.5 rounded-2xl border border-amber-200/15 bg-amber-500/[0.06] p-3.5 sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={newPresetName}
              onChange={(e) => setNewPresetName(e.target.value)}
              maxLength={28}
              placeholder="Name this mix (saved in your browser, no login)…"
              className="flex-1 rounded-xl border border-amber-100/15 bg-black/35 px-3.5 py-2 text-sm text-amber-50 placeholder:text-amber-100/35 focus:border-amber-300/60 focus:outline-none"
            />
            <div className="flex gap-2">
              <Button
                type="submit"
                size="sm"
                disabled={!newPresetName.trim() || activeTracksCount === 0}
                className="rounded-xl bg-amber-300 text-[#1a110a] hover:bg-amber-200"
              >
                <Save className="mr-1.5 h-3.5 w-3.5" />
                Save Locally
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowSaveForm(false)}
                className="rounded-xl text-amber-100/65 hover:text-amber-50"
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {/* Preset Strip */}
        <div className="relative z-10 mt-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-100/45">
            Scenes
          </span>
          {MIXER_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset, true)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-amber-300/60 bg-amber-300/18 text-amber-100 shadow-sm shadow-amber-900/30"
                    : "border-amber-100/12 bg-white/[0.03] text-amber-100/70 hover:border-amber-100/30 hover:text-amber-50"
                }`}
              >
                {preset.name}
              </button>
            );
          })}
          {customPresets.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <div
                key={preset.id}
                className={`inline-flex items-center rounded-full border pl-3 pr-1.5 py-1 text-xs font-medium transition ${
                  active
                    ? "border-emerald-300/60 bg-emerald-400/15 text-emerald-100"
                    : "border-amber-100/15 bg-white/[0.04] text-amber-100/75"
                }`}
              >
                <button
                  type="button"
                  onClick={() => applyPreset(preset, true)}
                  className="mr-1.5 hover:text-white"
                >
                  {preset.name}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCustomPreset(preset.id)}
                  aria-label={`Delete saved mix ${preset.name}`}
                  className="rounded-full p-0.5 text-amber-100/45 transition hover:bg-white/10 hover:text-rose-300"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>

        {/* 8-Track Multi-Slider Grid */}
        <div className="relative z-10 mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MIXER_TRACKS.map((track) => {
            const vol = levels[track.id];
            const isActive = vol > 0;
            const isLoading = Boolean(loadingTracks[track.id]);
            const hasError = Boolean(errorTracks[track.id]);

            return (
              <article
                key={track.id}
                className={`group relative overflow-hidden rounded-2xl border p-4 transition-all duration-300 ${
                  isActive
                    ? "border-amber-100/25 bg-[#201915]/90 shadow-lg shadow-black/30"
                    : "border-amber-100/8 bg-[#120e0c]/70 hover:border-amber-100/18"
                }`}
              >
                {/* Soft active track tint */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${track.glow} transition-opacity duration-500`}
                  style={{ opacity: isActive ? Math.max(0.28, vol / 100) : 0 }}
                />

                <div className="relative z-10 flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleTrackToggle(track)}
                    aria-pressed={isActive}
                    aria-label={`${isActive ? "Mute" : "Enable"} ${track.name}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-transform active:scale-95"
                    style={{
                      borderColor: isActive ? `${track.accent}66` : "rgba(255,244,214,0.1)",
                      backgroundColor: isActive ? `${track.accent}22` : "rgba(255,255,255,0.03)",
                      color: isActive ? track.accent : "rgba(255,244,214,0.5)",
                    }}
                  >
                    {isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <TrackIcon id={track.id} className="h-5 w-5" />
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    {/* Subtle animated bars when track is playing */}
                    {isPlaying && isActive && !isLoading && (
                      <span
                        aria-hidden="true"
                        className="flex h-3.5 items-end gap-[2px]"
                      >
                        {[0, 1, 2].map((bar) => (
                          <span
                            key={bar}
                            className="w-[2.5px] rounded-full animate-pulse"
                            style={{
                              backgroundColor: track.accent,
                              height: `${Math.max(30, Math.min(100, vol + (bar === 1 ? 18 : -10)))}%`,
                              animationDuration: `${0.9 + bar * 0.25}s`,
                              animationDelay: `${bar * 120}ms`,
                            }}
                          />
                        ))}
                      </span>
                    )}
                    <span
                      className="min-w-[2.5rem] text-right font-mono text-xs font-medium tabular-nums"
                      style={{
                        color: isActive ? track.accent : "rgba(255,244,214,0.38)",
                      }}
                    >
                      {vol}%
                    </span>
                  </div>
                </div>

                <div className="relative z-10 mt-3.5">
                  <button
                    type="button"
                    onClick={() => handleTrackToggle(track)}
                    className="text-left text-[15px] font-semibold tracking-tight text-amber-50 hover:text-white"
                  >
                    {track.name}
                  </button>
                  <p className="mt-0.5 text-xs leading-relaxed text-amber-100/52">
                    {hasError ? "Audio unavailable right now" : track.subtitle}
                  </p>
                </div>

                <div className="relative z-10 mt-4 pt-1">
                  <Slider
                    value={[vol]}
                    min={0}
                    max={100}
                    step={1}
                    aria-label={`${track.name} volume`}
                    accentColor={isActive ? track.accent : "rgba(255,244,214,0.32)"}
                    trackClassName="bg-white/10 h-2"
                    onValueChange={(vals) => handleTrackVolumeChange(track, vals[0] ?? 0)}
                    className="[&_[role=slider]]:h-4 [&_[role=slider]]:w-4 [&_[role=slider]]:bg-[#16110e]"
                  />
                </div>
              </article>
            );
          })}
        </div>

        {/* Sleep & Focus Auto Fade-Out Timer Dock */}
        <div className="relative z-10 mt-6 rounded-2xl border border-amber-100/10 bg-black/30 p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3 sm:items-center">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                  isFadingOut
                    ? "border-amber-300/60 bg-amber-400/20 text-amber-200"
                    : "border-amber-100/12 bg-white/[0.04] text-amber-200/80"
                }`}
              >
                <Timer className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-sm font-semibold text-amber-50">
                    Auto Fade-Out Timer
                  </span>
                  {isFadingOut && (
                    <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                      Fading out gently…
                    </span>
                  )}
                  {timerCompleted && (
                    <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200">
                      Session ended silently
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-amber-100/52">
                  {timerMinutes === null
                    ? "Continuous playback until you press pause."
                    : `Plays for ${timerMinutes} min, then fades smoothly to silence over the final ${
                        fadeSeconds >= 60 ? `${fadeSeconds / 60} min` : `${fadeSeconds} sec`
                      }.`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-amber-100 sm:text-3xl">
                {timerMinutes === null ? "∞" : formatCountdown(secondsLeft)}
              </div>
            </div>
          </div>

          {/* Progress strip when timed */}
          {timerMinutes !== null && (
            <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-300/80 via-amber-300/90 to-orange-400 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}

          {/* Duration & Fade Controls */}
          <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1.5 text-[11px] uppercase tracking-[0.16em] text-amber-100/42">
                Duration
              </span>
              {TIMER_DURATION_OPTIONS.map((opt) => {
                const active = timerMinutes === opt.minutes;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleSelectTimerMinutes(opt.minutes)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "border-amber-300/60 bg-amber-300/18 text-amber-100"
                        : "border-amber-100/10 bg-white/[0.03] text-amber-100/65 hover:border-amber-100/25 hover:text-amber-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
              <div className="ml-1 inline-flex items-center gap-1 rounded-full border border-amber-100/12 bg-black/30 px-2.5 py-0.5">
                <input
                  type="number"
                  min={1}
                  max={480}
                  value={customMinutesInput}
                  onChange={(e) => setCustomMinutesInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleApplyCustomMinutes();
                    }
                  }}
                  aria-label="Custom timer minutes"
                  className="w-11 bg-transparent text-center font-mono text-xs text-amber-50 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyCustomMinutes}
                  className="text-[11px] font-medium text-amber-300 hover:text-amber-200"
                >
                  Set
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1.5 text-[11px] uppercase tracking-[0.16em] text-amber-100/42">
                Fade-Out
              </span>
              {FADE_WINDOW_OPTIONS.map((opt) => {
                const active = fadeSeconds === opt.seconds;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setFadeSeconds(opt.seconds)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? "border-sky-300/60 bg-sky-300/15 text-sky-100"
                        : "border-amber-100/10 bg-white/[0.03] text-amber-100/65 hover:border-amber-100/25 hover:text-amber-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-3 text-[11px] text-amber-100/40">
            Shortcut: press <kbd className="rounded border border-amber-100/20 px-1.5 py-0.5 font-mono text-[10px] text-amber-100/65">Space</kbd> to play or pause. Everything runs free in your browser — no account or subscription needed.
          </p>
        </div>
      </div>
    </div>
  );
}

/** Lightweight client button inside Server Component recipe cards */
export function ApplyPresetButton({
  presetId,
  label = "Load this mix",
}: {
  presetId: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        window.dispatchEvent(
          new CustomEvent("ambient-mixer:apply-preset", { detail: { presetId } })
        );
      }}
      className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-200/25 bg-amber-300/10 px-4 py-1.5 text-xs font-semibold text-amber-100 transition hover:bg-amber-300/20"
    >
      <Play className="h-3 w-3 fill-current" />
      {label}
    </button>
  );
}
