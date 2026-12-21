// Procedural Web Audio API sound synthesizer for war-room feedback
class WarAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.08,
    endFreq?: number,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSelect() {
    const jitter = 0.96 + Math.random() * 0.08;
    this.playTone(340 * jitter, 0.07, 'triangle', 0.055, 220 * jitter);
  }

  public playCoin() {
    this.playTone(880, 0.09, 'sine', 0.06, 1320, 0);
    this.playTone(1320, 0.14, 'sine', 0.05, 1760, 0.055);
  }

  public playBuild() {
    this.playTone(165, 0.08, 'square', 0.04, 110, 0);
    this.playTone(220, 0.1, 'triangle', 0.06, 330, 0.07);
  }

  public playRecruit() {
    // Low tactical march drum double-tap
    this.playTone(110, 0.09, 'sine', 0.09, 55, 0);
    this.playTone(145, 0.12, 'triangle', 0.07, 75, 0.08);
  }

  public playBattle(conquered: boolean) {
    // Cannon boom + outcome chord
    this.playTone(125, 0.24, 'sawtooth', 0.09, 36, 0);
    this.playTone(90, 0.28, 'triangle', 0.08, 30, 0.09);
    if (conquered) {
      this.playTone(392, 0.18, 'triangle', 0.07, 392, 0.2);
      this.playTone(493.88, 0.2, 'triangle', 0.07, 493.88, 0.3);
      this.playTone(587.33, 0.32, 'triangle', 0.08, 587.33, 0.42);
    } else {
      this.playTone(246.94, 0.2, 'sawtooth', 0.05, 196, 0.2);
      this.playTone(185, 0.28, 'triangle', 0.06, 146.83, 0.34);
    }
  }

  public playDiplomacy() {
    this.playTone(523.25, 0.12, 'sine', 0.055, 523.25, 0);
    this.playTone(659.25, 0.18, 'sine', 0.055, 659.25, 0.09);
  }

  public playTurnEnd() {
    this.playTone(293.66, 0.1, 'triangle', 0.05, 329.63, 0);
    this.playTone(440, 0.16, 'triangle', 0.05, 440, 0.08);
  }

  public playVictory() {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.28, 'triangle', 0.08, n, idx * 0.12);
    });
  }

  public playDefeat() {
    const notes = [293.66, 261.63, 220, 174.61];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.28, 'sawtooth', 0.05, n * 0.96, idx * 0.14);
    });
  }
}

export const warAudio = new WarAudioEngine();
