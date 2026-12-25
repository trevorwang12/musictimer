/** Zero-asset Web Audio API party game sound effects (beep, go, correct, pass, tick, buzzer). */
export class CharadesSfx {
  private ctx: AudioContext | null = null;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  unlock() {
    this.ensure();
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    gainPeak: number,
    type: OscillatorType,
    offset = 0
  ) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime + offset;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  countdownBeep() {
    this.tone(523.25, 523.25, 0.14, 0.18, 'triangle');
  }

  goBeep() {
    this.tone(783.99, 1046.5, 0.25, 0.22, 'triangle');
  }

  correct() {
    this.tone(587.33, 587.33, 0.12, 0.2, 'triangle', 0);
    this.tone(880.0, 880.0, 0.24, 0.22, 'sine', 0.09);
  }

  pass() {
    this.tone(330, 220, 0.18, 0.16, 'sine', 0);
  }

  urgentTick() {
    this.tone(920, 860, 0.06, 0.09, 'square', 0);
  }

  buzzer() {
    this.tone(175, 165, 0.65, 0.2, 'sawtooth', 0);
    this.tone(220, 208, 0.65, 0.14, 'square', 0);
  }

  dispose() {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
