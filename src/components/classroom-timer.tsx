'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useTimerStore } from '@/lib/store';
import { AudioControls } from '@/components/audio-controls';
import { Play, Pause, RotateCcw, Maximize, Minimize } from 'lucide-react';
import { useAudio } from '@/hooks/useAudio';

const CLASSROOM_PRESETS = [
  { minutes: 3, label: 'Brain Break' },
  { minutes: 5, label: 'Quick Task' },
  { minutes: 10, label: 'Independent Work' },
  { minutes: 15, label: 'Reading Time' },
  { minutes: 20, label: 'Test / Writing' },
];

/** Classroom-focused timer: big projector-readable display, one-click fullscreen,
 *  a full-width progress bar, and a clear end reminder. Distinct from the generic
 *  timer — not a page with a different number. */
interface ClassroomTimerProps {
  initialMinutes?: number;
}

export function ClassroomTimer({ initialMinutes = 5 }: ClassroomTimerProps) {
  const {
    secondsLeft,
    totalSeconds,
    isRunning,
    isCompleted,
    startTimer,
    pauseTimer,
    resetTimer,
    setMinutes,
    tick,
  } = useTimerStore();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const initializedMinutesRef = useRef<number | null>(null);

  useAudio();

  // Use the route's classroom duration without resetting a running countdown.
  useEffect(() => {
    if (initializedMinutesRef.current !== initialMinutes) {
      initializedMinutesRef.current = initialMinutes;
      setMinutes(initialMinutes);
    }
  }, [initialMinutes, setMinutes]);

  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, secondsLeft, tick]);

  // Track fullscreen state.
  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (containerRef.current) {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Fullscreen unavailable (e.g. embedded iframe) — ignore.
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;

  return (
    <Card ref={containerRef} className="w-full max-w-3xl mx-auto overflow-hidden">
      {/* Fullscreen progress bar — readable from across the room */}
      <div className="h-2 w-full bg-muted" aria-hidden="true">
        <div
          className={`h-full transition-all duration-1000 ease-linear ${isCompleted ? 'bg-green-500' : 'bg-primary'}`}
          style={{ width: `${progress}%` }}
        />
      </div>

      <CardContent className={`p-8 text-center ${isFullscreen ? 'py-16' : ''}`}>
        {/* Preset selector */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {CLASSROOM_PRESETS.map((preset) => (
            <Button
              key={preset.minutes}
              variant="outline"
              size="sm"
              onClick={() => setMinutes(preset.minutes)}
              aria-label={`Set ${preset.minutes} minute timer (${preset.label})`}
            >
              {preset.label} · {preset.minutes}m
            </Button>
          ))}
        </div>

        {/* Big time display */}
        <div
          className="mb-2"
          aria-live="polite"
          aria-atomic="true"
          aria-label={`Time remaining: ${formatTime(secondsLeft)}`}
        >
          <span
            className={`font-mono font-bold text-7xl md:text-9xl tabular-nums ${
              isCompleted ? 'text-green-500' : isRunning ? 'text-primary' : 'text-foreground'
            }`}
          >
            {formatTime(secondsLeft)}
          </span>
        </div>
        <p className="text-sm text-muted-foreground mb-8">
          {isCompleted ? 'Time is up!' : isRunning ? 'Countdown running' : 'Ready when you are'}
        </p>

        {/* Controls */}
        <div className="flex flex-wrap gap-4 justify-center mb-6">
          <Button
            onClick={() => (isRunning ? pauseTimer() : startTimer())}
            size="lg"
            className="px-10"
            aria-label={isRunning ? 'Pause timer' : 'Start timer'}
          >
            {isRunning ? (
              <>
                <Pause className="h-5 w-5 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-5 w-5 mr-2" />
                Start
              </>
            )}
          </Button>

          <Button onClick={resetTimer} variant="outline" size="lg" aria-label="Reset timer">
            <RotateCcw className="h-5 w-5 mr-2" />
            Reset
          </Button>

          <Button
            onClick={toggleFullscreen}
            variant="outline"
            size="lg"
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Go fullscreen'}
          >
            {isFullscreen ? (
              <>
                <Minimize className="h-5 w-5 mr-2" />
                Exit Fullscreen
              </>
            ) : (
              <>
                <Maximize className="h-5 w-5 mr-2" />
                Fullscreen
              </>
            )}
          </Button>
        </div>

        {/* Completion banner — big and clear for the whole class */}
        {isCompleted && (
          <div className="p-6 bg-green-100 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800 mb-6">
            <div className="text-3xl md:text-4xl font-bold text-green-800 dark:text-green-200 mb-1">
              🎉 Time&apos;s Up!
            </div>
            <div className="text-green-700 dark:text-green-300">
              Great job — time to move on to the next activity.
            </div>
          </div>
        )}
      </CardContent>

      {/* Audio controls */}
      <div className="px-8 pb-8">
        <AudioControls />
      </div>
    </Card>
  );
}

export default ClassroomTimer;
