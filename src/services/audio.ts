// Web Audio API Synthesizer for 3D Snake Music & Ambient FX

class SoundManager {
  private ctx: AudioContext | null = null;
  private musicVolume: number = 0.5;
  private sfxVolume: number = 0.7;
  private isMuted: boolean = false;
  private isMusicPlaying: boolean = false;
  private musicLoopTimer: number | null = null;

  constructor() {
    // Lazy AudioContext initialization on first user touch / keypress
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolumes(musicVol: number, sfxVol: number) {
    this.musicVolume = Math.max(0, Math.min(1, musicVol));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVol));
  }

  // Play Eat / Food Munch SFX
  public playEatSFX(type: 'standard' | 'golden' | 'speed' | 'multiplier' = 'standard') {
    this.initCtx();
    if (!this.ctx || this.isMuted || this.sfxVolume === 0) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    if (type === 'golden') {
      // High pitch double chime
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(880, now + 0.08); // A5
      osc.frequency.setValueAtTime(1174.66, now + 0.16); // D6
      gain.gain.setValueAtTime(this.sfxVolume * 0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === 'speed') {
      // Glissando / slide up
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.15);
      gain.gain.setValueAtTime(this.sfxVolume * 0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else {
      // Standard cheerful pop
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(784, now + 0.08);
      gain.gain.setValueAtTime(this.sfxVolume * 0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  }

  // Direction Turn SFX
  public playTurnSFX() {
    this.initCtx();
    if (!this.ctx || this.isMuted || this.sfxVolume === 0) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.04);

    gain.gain.setValueAtTime(this.sfxVolume * 0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  // Collision / Crash SFX
  public playCrashSFX() {
    this.initCtx();
    if (!this.ctx || this.isMuted || this.sfxVolume === 0) return;

    const now = this.ctx.currentTime;

    // Noise buffer for explosion rumble
    const bufferSize = this.ctx.sampleRate * 0.3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(80, now + 0.3);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(this.sfxVolume * 0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    whiteNoise.start(now);
    whiteNoise.stop(now + 0.3);
  }

  // Button Click / Unlock SFX
  public playUnlockSFX() {
    this.initCtx();
    if (!this.ctx || this.isMuted || this.sfxVolume === 0) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);

      gain.gain.setValueAtTime(this.sfxVolume * 0.3, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.15);
    });
  }

  // Background Synth Ambient Music Loop
  public startBackgroundMusic() {
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    this.loopBackgroundSynth();
  }

  public stopBackgroundMusic() {
    this.isMusicPlaying = false;
    if (this.musicLoopTimer) {
      window.clearTimeout(this.musicLoopTimer);
      this.musicLoopTimer = null;
    }
  }

  private loopBackgroundSynth() {
    if (!this.isMusicPlaying) return;
    this.initCtx();

    if (this.ctx && !this.isMuted && this.musicVolume > 0) {
      const now = this.ctx.currentTime;
      // Arpeggiated retro synth chords in C minor: C3, Eb3, G3, Bb3
      const bassNotes = [130.81, 155.56, 196.0, 233.08, 196.0, 155.56];
      const stepDuration = 0.25;

      bassNotes.forEach((freq, stepIdx) => {
        if (!this.ctx) return;
        const startTime = now + stepIdx * stepDuration;

        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, startTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(600, startTime);
        filter.frequency.exponentialRampToValueAtTime(250, startTime + stepDuration);

        gain.gain.setValueAtTime(this.musicVolume * 0.08, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + stepDuration - 0.02);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + stepDuration);
      });
    }

    // Schedule next loop sequence
    this.musicLoopTimer = window.setTimeout(() => {
      if (this.isMusicPlaying) {
        this.loopBackgroundSynth();
      }
    }, 1500);
  }
}

export const soundManager = new SoundManager();
