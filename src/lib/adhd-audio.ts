import {
  ADHD_AMBIENT_TRACKS,
  type AdhdTrackId,
  type ChimeStyle,
} from '@/lib/adhd-timer';

/** Soft synthesized Web Audio transition chimes — zero jarring alarms or extra fetches. */
export function playGentleChime(
  ctx: AudioContext,
  style: ChimeStyle,
  kind: 'phaseEnd' | 'halfway' | 'taskDone' | 'start' = 'phaseEnd'
) {
  if (style === 'silent') return;

  const now = ctx.currentTime + 0.02;
  const master = ctx.createGain();
  master.gain.setValueAtTime(kind === 'halfway' ? 0.09 : kind === 'taskDone' ? 0.1 : 0.18, now);
  master.connect(ctx.destination);

  const playTone = (
    freq: number,
    startOffset: number,
    duration: number,
    peakGain: number,
    type: OscillatorType = 'sine'
  ) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    env.gain.setValueAtTime(0.0001, now + startOffset);
    env.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
    osc.connect(env);
    env.connect(master);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.05);
  };

  if (kind === 'taskDone') {
    playTone(523.25, 0, 0.35, 0.55, 'sine');
    playTone(659.25, 0.08, 0.45, 0.45, 'triangle');
    return;
  }

  if (kind === 'halfway') {
    playTone(style === 'marimba' ? 392 : 432, 0, 1.1, 0.65, 'sine');
    return;
  }

  if (kind === 'start') {
    playTone(392, 0, 0.6, 0.38, 'sine');
    playTone(523.25, 0.12, 0.75, 0.32, 'sine');
    return;
  }

  // phaseEnd
  if (style === 'bowl') {
    playTone(261.63, 0, 2.8, 0.55, 'sine');
    playTone(523.25, 0.01, 2.2, 0.25, 'sine');
    playTone(784.0, 0.02, 1.5, 0.12, 'triangle');
    return;
  }

  if (style === 'marimba') {
    playTone(392.0, 0, 0.7, 0.6, 'triangle');
    playTone(523.25, 0.22, 0.9, 0.55, 'triangle');
    playTone(659.25, 0.44, 1.2, 0.45, 'sine');
    return;
  }

  // Wind chime chord
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(freq, idx * 0.16, 1.8 - idx * 0.15, 0.32, 'sine');
  });
}

interface TrackNode {
  source: AudioBufferSourceNode | null;
  gain: GainNode;
  buffer: AudioBuffer | null;
  loading: Promise<AudioBuffer | null> | null;
}

/** Lightweight multi-track gapless Web Audio engine reusing existing local MP3 loops. */
export class AdhdAmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private nodes = new Map<AdhdTrackId, TrackNode>();
  private disposed = false;

  ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || this.disposed) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.7;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getOrCreateNode(trackId: AdhdTrackId): TrackNode | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return null;
    const existing = this.nodes.get(trackId);
    if (existing) return existing;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.masterGain);
    const node: TrackNode = { source: null, gain, buffer: null, loading: null };
    this.nodes.set(trackId, node);
    return node;
  }

  private async loadBuffer(trackId: AdhdTrackId): Promise<AudioBuffer | null> {
    const ctx = this.ensureContext();
    const node = this.getOrCreateNode(trackId);
    const meta = ADHD_AMBIENT_TRACKS.find((t) => t.id === trackId);
    if (!ctx || !node || !meta) return null;
    if (node.buffer) return node.buffer;
    if (node.loading) return node.loading;

    node.loading = (async () => {
      try {
        const res = await fetch(meta.url);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        if (this.disposed) return null;
        const decoded = await ctx.decodeAudioData(arr);
        node.buffer = decoded;
        return decoded;
      } catch {
        return null;
      } finally {
        node.loading = null;
      }
    })();

    return node.loading;
  }

  async sync(
    levels: Record<AdhdTrackId, number>,
    masterVolume: number,
    active: boolean,
    muted: boolean,
    duckFactor = 1
  ) {
    if (this.disposed) return;

    const anyWanted = active && !muted && ADHD_AMBIENT_TRACKS.some((t) => levels[t.id] > 0);
    if (!anyWanted && !this.ctx) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const targetMaster = active && !muted ? Math.max(0, Math.min(1, masterVolume / 100)) * duckFactor : 0;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(targetMaster, now, 0.25);

    await Promise.all(
      ADHD_AMBIENT_TRACKS.map(async (track) => {
        const vol = levels[track.id] ?? 0;
        const node = this.nodes.get(track.id);

        if (active && !muted && vol > 0) {
          const targetNode = node ?? this.getOrCreateNode(track.id);
          if (!targetNode) return;
          const buffer = await this.loadBuffer(track.id);
          if (!buffer || this.disposed) return;

          if (!targetNode.source) {
            const src = ctx.createBufferSource();
            src.buffer = buffer;
            src.loop = true;
            src.connect(targetNode.gain);
            src.start(0);
            targetNode.source = src;
          }

          const gainVal = (vol / 100) * track.baseGain;
          targetNode.gain.gain.cancelScheduledValues(ctx.currentTime);
          targetNode.gain.gain.setTargetAtTime(gainVal, ctx.currentTime, 0.2);
        } else if (node) {
          node.gain.gain.cancelScheduledValues(now);
          node.gain.gain.setTargetAtTime(0, now, 0.18);
          if (!active && node.source) {
            const srcToStop = node.source;
            node.source = null;
            setTimeout(() => {
              try {
                srcToStop.stop();
                srcToStop.disconnect();
              } catch {
                // Already stopped
              }
            }, 350);
          }
        }
      })
    );
  }

  playChime(style: ChimeStyle, kind: 'phaseEnd' | 'halfway' | 'taskDone' | 'start' = 'phaseEnd') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    playGentleChime(ctx, style, kind);
  }

  dispose() {
    this.disposed = true;
    this.nodes.forEach((node) => {
      if (node.source) {
        try {
          node.source.stop();
          node.source.disconnect();
        } catch {
          // Ignore
        }
      }
      try {
        node.gain.disconnect();
      } catch {
        // Ignore
      }
    });
    this.nodes.clear();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
