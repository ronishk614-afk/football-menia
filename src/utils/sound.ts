class SoundManager {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // ignore audio context errors
    }
  }

  public click() {
    this.playTone(540, 0.05, 'triangle', 0.05);
  }

  public correct() {
    this.playTone(523.25, 0.09, 'sine', 0.08, 0);
    this.playTone(659.25, 0.14, 'sine', 0.08, 0.07);
  }

  public wrong() {
    this.playTone(210, 0.14, 'sawtooth', 0.06, 0);
    this.playTone(165, 0.16, 'sawtooth', 0.05, 0.08);
  }

  public packOpen() {
    this.playTone(392, 0.12, 'triangle', 0.08, 0);
    this.playTone(523.25, 0.12, 'triangle', 0.08, 0.08);
    this.playTone(659.25, 0.14, 'triangle', 0.09, 0.16);
    this.playTone(783.99, 0.24, 'sine', 0.1, 0.24);
  }

  public win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(f, 0.16, 'triangle', 0.09, idx * 0.08);
    });
  }
}

export const sfx = new SoundManager();
