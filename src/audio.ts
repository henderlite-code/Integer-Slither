import Phaser from 'phaser';

// Pentatonic-ish bright major arcade scale intervals (semitones above C5 = 523.25 Hz)
const STREAK_SEMITONES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31];

export class SoundManager {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private muted = false;
  private unlocked = false;
  private webAudioCtx: AudioContext | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    this.scene.sound.mute = mute;
    if (this.bgm) {
      if (mute && this.bgm.isPlaying) {
        this.bgm.pause();
      } else if (!mute && this.unlocked) {
        if (this.bgm.isPaused) {
          this.bgm.resume();
        } else if (!this.bgm.isPlaying) {
          this.bgm.play();
        }
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) {
      if (!this.muted && this.bgm && !this.bgm.isPlaying) {
        if (this.bgm.isPaused) this.bgm.resume();
        else this.bgm.play();
      }
      return;
    }
    this.unlocked = true;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx && !this.webAudioCtx) {
        this.webAudioCtx = new AudioCtx();
      }
      if (this.webAudioCtx && this.webAudioCtx.state === 'suspended') {
        void this.webAudioCtx.resume();
      }
    } catch {
      // ignore audio context errors in headless environments
    }

    try {
      if (!this.bgm && this.scene.cache.audio.exists('bgm_classroom')) {
        this.bgm = this.scene.sound.add('bgm_classroom', {
          loop: true,
          volume: 0.28,
        });
      }
      this.scene.sound.mute = this.muted;
      if (!this.muted && this.bgm && !this.bgm.isPlaying) {
        this.bgm.play();
      }
    } catch {
      // ignore autoplay issues
    }
  }

  public playCorrectBleep(streak: number): void {
    if (this.muted || !this.unlocked) return;
    try {
      const ctx = this.webAudioCtx;
      if (!ctx) return;
      if (ctx.state === 'suspended') void ctx.resume();

      const idx = Math.min(Math.max(0, streak - 1), STREAK_SEMITONES.length - 1);
      const semis = STREAK_SEMITONES[idx];
      const baseFreq = 523.25 * Math.pow(2, semis / 12);
      const now = ctx.currentTime;

      // Two-note crisp retro arcade bleep (root -> perfect fifth sparkle)
      const notes = [
        { freq: baseFreq, start: now, dur: 0.085, gain: 0.16 },
        { freq: baseFreq * 1.498, start: now + 0.065, dur: 0.15, gain: 0.14 },
      ];

      for (const n of notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(n.freq, n.start);

        // Soft lowpass filter so the retro bleep sounds warm and classroom-friendly
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3200, n.start);

        gain.gain.setValueAtTime(0.001, n.start);
        gain.gain.linearRampToValueAtTime(n.gain, n.start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, n.start + n.dur);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(n.start);
        osc.stop(n.start + n.dur + 0.01);
      }
    } catch {
      // ignore audio errors
    }
  }

  public playSfx(
    key: 'sfx_click' | 'sfx_wrong' | 'sfx_hazard' | 'sfx_gameover' | 'sfx_turn',
    volume = 0.55
  ): void {
    if (this.muted || !this.unlocked) return;
    try {
      if (this.scene.cache.audio.exists(key)) {
        this.scene.sound.play(key, { volume });
      }
    } catch {
      // ignore
    }
  }

  public destroy(): void {
    try {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = undefined;
      }
    } catch {
      // ignore
    }
  }
}
