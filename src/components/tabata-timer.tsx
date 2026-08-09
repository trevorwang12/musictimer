'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AudioControls } from '@/components/audio-controls';
import { useTimerStore } from '@/lib/store';

type Phase = 'ready' | 'work' | 'rest' | 'done';
interface Protocol { name: string; work: number; rest: number; rounds: number; note: string }

const PROTOCOLS: Protocol[] = [
  { name: 'Classic', work: 20, rest: 10, rounds: 8, note: '4 minutes' },
  { name: 'Beginner', work: 20, rest: 20, rounds: 6, note: '4 minutes' },
  { name: 'Power', work: 30, rest: 15, rounds: 8, note: '6 minutes' },
];

function playCue(frequency: number, duration = 0.12) {
  try {
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = 'square';
    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
    oscillator.addEventListener('ended', () => void context.close());
  } catch {
    // Web Audio is optional; the visual timer remains fully functional.
  }
}

export function TabataTimer() {
  const [protocol, setProtocol] = useState(PROTOCOLS[0]);
  const [phase, setPhase] = useState<Phase>('ready');
  const [round, setRound] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(protocol.work);
  const [isRunning, setIsRunning] = useState(false);
  const { startTimer: startBackgroundAudio, pauseTimer: pauseBackgroundAudio, setSound } = useTimerStore();
  const phaseRef = useRef(phase);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { setSound('cafe'); }, [setSound]);
  useEffect(() => () => pauseBackgroundAudio(), [pauseBackgroundAudio]);

  const reset = useCallback((nextProtocol = protocol) => {
    setProtocol(nextProtocol);
    setPhase('ready');
    setRound(1);
    setSecondsLeft(nextProtocol.work);
    setIsRunning(false);
    pauseBackgroundAudio();
  }, [pauseBackgroundAudio, protocol]);

  const advance = useCallback(() => {
    if (phaseRef.current === 'work') {
      setPhase('rest');
      setSecondsLeft(protocol.rest);
      playCue(540);
      return;
    }
    if (phaseRef.current === 'rest' && round < protocol.rounds) {
      setRound((value) => value + 1);
      setPhase('work');
      setSecondsLeft(protocol.work);
      playCue(880);
      return;
    }
    setPhase('done');
    setSecondsLeft(0);
    setIsRunning(false);
    pauseBackgroundAudio();
    playCue(1040, 0.35);
  }, [pauseBackgroundAudio, protocol, round]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((value) => {
        if (value > 1) return value - 1;
        window.setTimeout(advance, 0);
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [advance, isRunning]);

  const toggle = () => {
    if (phase === 'done') reset();
    if (!isRunning) {
      if (phase === 'ready' || phase === 'done') {
        setPhase('work');
        setSecondsLeft(protocol.work);
        playCue(880);
      }
      setIsRunning(true);
      startBackgroundAudio();
    } else {
      setIsRunning(false);
      pauseBackgroundAudio();
    }
  };

  const totalActiveSeconds = protocol.work * protocol.rounds + protocol.rest * protocol.rounds;
  const elapsedRounds = Math.max(0, round - 1);
  const elapsedInPhase = phase === 'work' ? protocol.work - secondsLeft : phase === 'rest' ? protocol.rest - secondsLeft : 0;
  const elapsed = elapsedRounds * (protocol.work + protocol.rest) + (phase === 'rest' ? protocol.work : 0) + elapsedInPhase;
  const progress = phase === 'done' ? 100 : Math.min(100, (elapsed / totalActiveSeconds) * 100);
  const phaseLabel = phase === 'ready' ? 'READY' : phase === 'work' ? 'WORK' : phase === 'rest' ? 'REST' : 'DONE';
  const phaseClass = phase === 'work' ? 'bg-[#ff4d2e] text-[#130f0d]' : phase === 'rest' ? 'bg-[#d8ff45] text-[#130f0d]' : phase === 'done' ? 'bg-white text-[#130f0d]' : 'bg-[#27211d] text-white';
  const formatted = useMemo(() => `00:${secondsLeft.toString().padStart(2, '0')}`, [secondsLeft]);

  return (
    <div className="overflow-hidden rounded-[2rem] border border-white/15 bg-[#130f0d] text-white shadow-[0_35px_100px_-40px_rgba(255,77,46,0.65)]">
      <div className="h-2 bg-white/10"><div className="h-full bg-[#d8ff45] transition-[width] duration-300" style={{ width: `${progress}%` }} /></div>
      <div className="grid gap-0 lg:grid-cols-[1fr_0.72fr]">
        <div className="p-7 md:p-10">
          <div className="mb-8 flex flex-wrap gap-2">
            {PROTOCOLS.map((item) => (
              <button key={item.name} type="button" disabled={isRunning} onClick={() => reset(item)} className={`rounded-full border px-4 py-2 text-left transition ${protocol.name === item.name ? 'border-[#d8ff45] bg-[#d8ff45] text-[#130f0d]' : 'border-white/20 bg-white/5 text-white hover:border-white/50'} disabled:cursor-not-allowed disabled:opacity-50`}>
                <span className="block text-sm font-bold">{item.name}</span><span className="block text-[11px] opacity-65">{item.work}/{item.rest} · {item.rounds} rounds</span>
              </button>
            ))}
          </div>
          <div className={`inline-flex rounded-full px-4 py-2 text-xs font-black tracking-[0.24em] ${phaseClass}`}>{phaseLabel}</div>
          <div className="mt-7 font-mono text-7xl font-black tabular-nums tracking-[-0.08em] sm:text-8xl md:text-9xl" aria-live="polite">{formatted}</div>
          <div className="mt-6 flex items-center gap-3 text-sm text-white/60"><span>Round <strong className="text-white">{round}</strong> / {protocol.rounds}</span><span>•</span><span>{protocol.work}s work / {protocol.rest}s rest</span></div>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button onClick={toggle} size="lg" className="min-w-40 bg-[#d8ff45] text-[#130f0d] hover:bg-[#c7ef36]">
              {isRunning ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}{isRunning ? 'Pause' : phase === 'done' ? 'Start again' : 'Start interval'}
            </Button>
            <Button onClick={() => reset()} size="lg" variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"><RotateCcw className="mr-2 h-5 w-5" />Reset</Button>
          </div>
        </div>
        <div className="border-t border-white/10 bg-white/[0.045] p-7 lg:border-l lg:border-t-0 md:p-10">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#d8ff45]"><Volume2 className="h-4 w-4" /> Background sound</div>
          <p className="mt-4 text-sm leading-6 text-white/55">Choose ambience for the full interval. Short high-pitched cues still mark work, rest, and completion.</p>
          <div className="mt-6 text-[#130f0d]"><AudioControls /></div>
        </div>
      </div>
    </div>
  );
}
