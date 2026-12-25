import { LOFI_TRACKS, type LofiTrackId } from '@/lib/lofi-studio';

interface TrackNode {
  source: AudioBufferSourceNode | null;
  gain: GainNode;
  buffer: AudioBuffer | null;
  loading: Promise<AudioBuffer | null> | null;
}

// Warm mellow jazz-lofi chord progression (Hz): Fmaj7 -> Em7 -> Dm7 -> Cmaj7
const LOFI_CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63],
  [164.81, 196.0, 246.94, 293.66],
  [146.83, 174.61, 220.0, 261.63],
  [130.81, 164.81, 196.0, 246.94],
];

/** Multi-track ambient MP3 mixer + procedural warm Lo-Fi electric piano chord pad. */
export class LofiAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padGain: GainNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private padTimer: number | null = null;
  private chordIndex = 0;
  private nodes = new Map<LofiTrackId, TrackNode>();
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
      this.masterGain.gain.value = 0.72;
      this.masterGain.connect(this.ctx.destination);

      // Soft low-passed bus for the procedural lo-fi chord pad
      this.padFilter = this.ctx.createBiquadFilter();
      this.padFilter.type = 'lowpass';
      this.padFilter.frequency.value = 920;
      this.padFilter.Q.value = 0.7;

      this.padGain = this.ctx.createGain();
      this.padGain.gain.value = 0;
      this.padFilter.connect(this.padGain);
      this.padGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getOrCreateNode(trackId: LofiTrackId): TrackNode | null {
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

  private async loadBuffer(trackId: LofiTrackId): Promise<AudioBuffer | null> {
    const ctx = this.ensureContext();
    const node = this.getOrCreateNode(trackId);
    const meta = LOFI_TRACKS.find((t) => t.id === trackId);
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

  private triggerChord() {
    if (!this.ctx || !this.padFilter || this.disposed) return;
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.05;
    const chord = LOFI_CHORDS[this.chordIndex % LOFI_CHORDS.length];
    this.chordIndex += 1;

    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      // Slight subtle detune gives warm analog tape character
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 3.5, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(idx === 0 ? 0.16 : 0.08, now + 0.45);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);

      osc.connect(env);
      env.connect(this.padFilter!);
      osc.start(now);
      osc.stop(now + 4.5);
    });
  }

  private startPadLoop() {
    if (this.padTimer !== null) return;
    this.triggerChord();
    this.padTimer = window.setInterval(() => {
      this.triggerChord();
    }, 4200);
  }

  private stopPadLoop() {
    if (this.padTimer !== null) {
      window.clearInterval(this.padTimer);
      this.padTimer = null;
    }
  }

  async sync(
    levels: Record<LofiTrackId, number>,
    lofiPadLevel: number,
    masterVolume: number,
    active: boolean,
    muted: boolean
  ) {
    if (this.disposed) return;
    const anyWanted =
      active && !muted && (lofiPadLevel > 0 || LOFI_TRACKS.some((t) => levels[t.id] > 0));
    if (!anyWanted && !this.ctx) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.padGain) return;

    const now = ctx.currentTime;
    const targetMaster = active && !muted ? Math.max(0, Math.min(1, masterVolume / 100)) : 0;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(targetMaster, now, 0.28);

    // Sync synthesized lo-fi chord pad
    const targetPad = active && !muted && lofiPadLevel > 0 ? (lofiPadLevel / 100) * 0.45 : 0;
    this.padGain.gain.cancelScheduledValues(now);
    this.padGain.gain.setTargetAtTime(targetPad, now, 0.35);
    if (active && !muted && lofiPadLevel > 0) {
      this.startPadLoop();
    } else {
      this.stopPadLoop();
    }

    // Sync ambient MP3 tracks
    await Promise.all(
      LOFI_TRACKS.map(async (track) => {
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

          targetNode.gain.gain.cancelScheduledValues(ctx.currentTime);
          targetNode.gain.gain.setTargetAtTime((vol / 100) * track.baseGain, ctx.currentTime, 0.22);
        } else if (node) {
          node.gain.gain.cancelScheduledValues(now);
          node.gain.gain.setTargetAtTime(0, now, 0.2);
          if (!active && node.source) {
            const s = node.source;
            node.source = null;
            setTimeout(() => {
              try {
                s.stop();
                s.disconnect();
              } catch {
                // Already stopped
              }
            }, 350);
          }
        }
      })
    );
  }

  playSoftBell() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.02;
    [392.0, 523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      env.gain.setValueAtTime(0.0001, now + idx * 0.14);
      env.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.14 + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 1.8);
      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 1.9);
    });
  }

  dispose() {
    this.disposed = true;
    this.stopPadLoop();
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
      this.padGain = null;
      this.padFilter = null;
    }
  }
}
