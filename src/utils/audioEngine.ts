import { MIXTAPE_TRACKS } from '../types/gift';

interface NoteStep {
  freq: number;
  harmony?: number;
  bass?: number;
  beats: number;
}

// Frequencies in Hz
const NOTE: Record<string, number> = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
};

const TRACK_SEQUENCES: Record<string, NoteStep[]> = {
  'happy-birthday-musicbox': [
    { freq: NOTE.G4, bass: NOTE.C3, beats: 0.75 },
    { freq: NOTE.G4, beats: 0.25 },
    { freq: NOTE.A4, harmony: NOTE.F4, bass: NOTE.F3, beats: 1 },
    { freq: NOTE.G4, harmony: NOTE.E4, bass: NOTE.C3, beats: 1 },
    { freq: NOTE.C5, harmony: NOTE.G4, bass: NOTE.C3, beats: 1 },
    { freq: NOTE.B4, harmony: NOTE.G4, bass: NOTE.G3, beats: 2 },
    { freq: NOTE.G4, bass: NOTE.G3, beats: 0.75 },
    { freq: NOTE.G4, beats: 0.25 },
    { freq: NOTE.A4, harmony: NOTE.F4, bass: NOTE.G3, beats: 1 },
    { freq: NOTE.G4, harmony: NOTE.F4, bass: NOTE.G3, beats: 1 },
    { freq: NOTE.D5, harmony: NOTE.G4, bass: NOTE.G3, beats: 1 },
    { freq: NOTE.C5, harmony: NOTE.E4, bass: NOTE.C3, beats: 2 },
    { freq: NOTE.G4, bass: NOTE.C3, beats: 0.75 },
    { freq: NOTE.G4, beats: 0.25 },
    { freq: NOTE.G5, harmony: NOTE.C5, bass: NOTE.C3, beats: 1 },
    { freq: NOTE.E5, harmony: NOTE.C5, bass: NOTE.E3, beats: 1 },
    { freq: NOTE.C5, harmony: NOTE.A4, bass: NOTE.F3, beats: 1 },
    { freq: NOTE.B4, harmony: NOTE.G4, bass: NOTE.D3, beats: 1 },
    { freq: NOTE.A4, harmony: NOTE.F4, bass: NOTE.F3, beats: 2 },
    { freq: NOTE.F5, bass: NOTE.F3, beats: 0.75 },
    { freq: NOTE.F5, beats: 0.25 },
    { freq: NOTE.E5, harmony: NOTE.C5, bass: NOTE.C3, beats: 1 },
    { freq: NOTE.C5, harmony: NOTE.G4, bass: NOTE.E3, beats: 1 },
    { freq: NOTE.D5, harmony: NOTE.B4, bass: NOTE.G3, beats: 1 },
    { freq: NOTE.C5, harmony: NOTE.E4, bass: NOTE.C3, beats: 2.5 },
  ],
  'starlight-waltz': [
    { freq: NOTE.E5, harmony: NOTE.C5, bass: NOTE.C3, beats: 1 },
    { freq: NOTE.G4, beats: 1 },
    { freq: NOTE.C5, beats: 1 },
    { freq: NOTE.D5, harmony: NOTE.B4, bass: NOTE.G3, beats: 1 },
    { freq: NOTE.G4, beats: 1 },
    { freq: NOTE.B4, beats: 1 },
    { freq: NOTE.C5, harmony: NOTE.A4, bass: NOTE.A3, beats: 1 },
    { freq: NOTE.E4, beats: 1 },
    { freq: NOTE.A4, beats: 1 },
    { freq: NOTE.B4, harmony: NOTE.G4, bass: NOTE.E3, beats: 1 },
    { freq: NOTE.G4, beats: 1 },
    { freq: NOTE.E4, beats: 1 },
    { freq: NOTE.A4, harmony: NOTE.F4, bass: NOTE.F3, beats: 1 },
    { freq: NOTE.C5, beats: 1 },
    { freq: NOTE.F5, beats: 1 },
    { freq: NOTE.E5, harmony: NOTE.C5, bass: NOTE.C3, beats: 1 },
    { freq: NOTE.G4, beats: 1 },
    { freq: NOTE.C5, beats: 1 },
    { freq: NOTE.D5, harmony: NOTE.A4, bass: NOTE.D3, beats: 1.5 },
    { freq: NOTE.B4, harmony: NOTE.G4, bass: NOTE.G3, beats: 1.5 },
    { freq: NOTE.C5, harmony: NOTE.E4, bass: NOTE.C3, beats: 3 },
  ],
  'golden-hour-lullaby': [
    { freq: NOTE.A4, harmony: NOTE.F4, bass: NOTE.F3, beats: 1.5 },
    { freq: NOTE.C5, beats: 0.5 },
    { freq: NOTE.E5, harmony: NOTE.A4, bass: NOTE.F3, beats: 2 },
    { freq: NOTE.D5, harmony: NOTE.G4, bass: NOTE.G3, beats: 1.5 },
    { freq: NOTE.B4, beats: 0.5 },
    { freq: NOTE.G4, harmony: NOTE.D4, bass: NOTE.G3, beats: 2 },
    { freq: NOTE.C5, harmony: NOTE.E4, bass: NOTE.A3, beats: 1.5 },
    { freq: NOTE.E5, beats: 0.5 },
    { freq: NOTE.G5, harmony: NOTE.C5, bass: NOTE.C3, beats: 2 },
    { freq: NOTE.E5, harmony: NOTE.A4, bass: NOTE.F3, beats: 1 },
    { freq: NOTE.D5, harmony: NOTE.G4, bass: NOTE.G3, beats: 1 },
    { freq: NOTE.C5, harmony: NOTE.E4, bass: NOTE.C3, beats: 2 },
  ],
};

class BirthdayAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private volume = 0.65;

  private isPlayingTrack = false;
  private activeTrackIndex = 0;
  private stepIndex = 0;
  private timerId: number | null = null;
  private progressElapsed = 0;
  private progressTickId: number | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private currentAudioUrl: string | null = null;
  private memoryAudio: HTMLAudioElement | null = null;
  private onProgressCb: ((elapsed: number, duration: number, playing: boolean) => void) | null = null;
  private onTrackChangeCb: ((trackIndex: number) => void) | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
    if (this.htmlAudio) {
      this.htmlAudio.muted = muted;
    }
    if (this.memoryAudio) {
      this.memoryAudio.muted = muted;
    }
    if (muted && this.isPlayingTrack) {
      this.pauseTrack();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.htmlAudio) {
      this.htmlAudio.volume = this.volume;
    }
    if (this.memoryAudio) {
      this.memoryAudio.volume = this.volume;
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setProgressListener(cb: ((elapsed: number, duration: number, playing: boolean) => void) | null) {
    this.onProgressCb = cb;
  }

  public setTrackChangeListener(cb: ((trackIndex: number) => void) | null) {
    this.onTrackChangeCb = cb;
  }

  public playKeyClick(pitchShift = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 + pitchShift * 26, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.055);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11 * this.volume, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playErrorTone() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(165, now + 0.18);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14 * this.volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playUnlockChime() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.A5, 1046.5];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.08;
      this.playBellNote(ctx, freq, start, 0.7, 0.12 * this.volume);
    });
  }

  public playShutterClick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Crisp mechanical shutter click using filtered short noise burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.045);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24 * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playPaperRustle() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.45;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1100;

    const gain = ctx.createGain();
    gain.gain.value = 0.14 * this.volume;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  public playCandleWish() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Gentle breath puff
    const bufferSize = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.6;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 650;
    const gain = ctx.createGain();
    gain.gain.value = 0.2 * this.volume;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Celebratory chord bloom
    const chord = [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.B4, NOTE.D5, NOTE.G5];
    chord.forEach((f, idx) => {
      this.playBellNote(ctx, f, now + 0.18 + idx * 0.065, 1.4, 0.1 * this.volume);
    });
  }

  public playPlayfulBoing(pitchStep = 0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 360 + (pitchStep % 5) * 48;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.65, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(base * 1.15, now + 0.19);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14 * this.volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  public playRomanticChord() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const arp = [NOTE.F3, NOTE.C4, NOTE.E4, NOTE.A4, NOTE.C5, NOTE.E5, NOTE.A5];
    arp.forEach((freq, idx) => {
      this.playBellNote(ctx, freq, now + idx * 0.085, 1.85, 0.11 * this.volume);
    });
  }

  private playBellNote(ctx: AudioContext, freq: number, startTime: number, duration: number, peakGain: number) {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    overGain.gain.setValueAtTime(0.0001, startTime);
    overGain.gain.linearRampToValueAtTime(peakGain * 0.22, startTime + 0.01);
    overGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.45);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.04);
    overtone.stop(startTime + duration + 0.04);
  }

  public startMemoryAudio(url: string, onPlayState?: (playing: boolean) => void): () => void {
    // Always stop any active playlist track so two songs never overlap
    this.pauseTrack();
    if (this.memoryAudio && this.memoryAudio.src.endsWith(url)) {
      this.memoryAudio.volume = this.volume;
      this.memoryAudio.muted = this.muted;
      if (!this.memoryAudio.paused) {
        onPlayState?.(true);
        return () => {};
      }
      this.memoryAudio
        .play()
        .then(() => onPlayState?.(true))
        .catch(() => onPlayState?.(false));
      return () => {};
    }
    this.stopMemoryAudio();

    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.loop = true;
    audio.volume = this.volume;
    audio.muted = this.muted;
    this.memoryAudio = audio;

    audio
      .play()
      .then(() => onPlayState?.(true))
      .catch(() => onPlayState?.(false));

    return () => {
      if (this.memoryAudio === audio) {
        this.stopMemoryAudio();
      }
    };
  }

  public isMemoryAudioPlaying(): boolean {
    return Boolean(this.memoryAudio && !this.memoryAudio.paused);
  }

  public toggleMemoryAudio(): boolean {
    const audio = this.memoryAudio;
    if (!audio) return false;
    if (audio.paused) {
      this.pauseTrack();
      audio.play().catch(() => {});
      return true;
    }
    audio.pause();
    return false;
  }

  public stopMemoryAudio() {
    if (this.memoryAudio) {
      this.memoryAudio.pause();
      this.memoryAudio.currentTime = 0;
      this.memoryAudio.src = '';
      this.memoryAudio = null;
    }
  }

  public playTrack(trackIndex: number) {
    // Ensure memory soundtrack is stopped before starting a playlist song
    this.stopMemoryAudio();
    this.activeTrackIndex = ((trackIndex % MIXTAPE_TRACKS.length) + MIXTAPE_TRACKS.length) % MIXTAPE_TRACKS.length;
    this.muted = false;
    this.stopTimersOnly();
    this.isPlayingTrack = true;

    const track = MIXTAPE_TRACKS[this.activeTrackIndex];

    if (track.audioUrl) {
      const isSameSrc = this.htmlAudio && this.currentAudioUrl === track.audioUrl;
      if (!isSameSrc) {
        if (this.htmlAudio) {
          this.htmlAudio.pause();
          this.htmlAudio.src = '';
        }
        const audio = new Audio(track.audioUrl);
        audio.loop = false;
        this.htmlAudio = audio;
        this.currentAudioUrl = track.audioUrl;
        this.progressElapsed = 0;

        audio.addEventListener('loadedmetadata', () => {
          if (this.htmlAudio === audio) {
            const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : track.durationSec;
            this.onProgressCb?.(audio.currentTime, dur, this.isPlayingTrack);
          }
        });
        audio.addEventListener('timeupdate', () => {
          if (this.htmlAudio === audio && this.isPlayingTrack) {
            this.progressElapsed = audio.currentTime;
            const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : track.durationSec;
            this.onProgressCb?.(audio.currentTime, dur, true);
          }
        });
        audio.addEventListener('ended', () => {
          if (this.htmlAudio === audio && this.isPlayingTrack) {
            const nextIdx = (this.activeTrackIndex + 1) % MIXTAPE_TRACKS.length;
            this.onTrackChangeCb?.(nextIdx);
            this.playTrack(nextIdx);
          }
        });
      }

      const audio = this.htmlAudio!;
      audio.volume = this.volume;
      audio.muted = this.muted;
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : track.durationSec;
      this.onProgressCb?.(audio.currentTime, dur, true);
      audio.play().catch(() => {});
      return;
    }

    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }

    this.progressElapsed = 0;
    this.stepIndex = 0;

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.scheduleNextStep();

    this.onProgressCb?.(0, track.durationSec, true);

    this.progressTickId = window.setInterval(() => {
      if (!this.isPlayingTrack) return;
      this.progressElapsed += 0.25;
      if (this.progressElapsed >= track.durationSec) {
        this.progressElapsed = 0;
      }
      this.onProgressCb?.(this.progressElapsed, track.durationSec, true);
    }, 250);
  }

  public toggleTrack(trackIndex: number): boolean {
    if (this.isPlayingTrack && this.activeTrackIndex === trackIndex) {
      this.pauseTrack();
      return false;
    }
    this.playTrack(trackIndex);
    return true;
  }

  public pauseTrack() {
    this.isPlayingTrack = false;
    this.stopTimersOnly();
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.progressElapsed = this.htmlAudio.currentTime;
    }
    const track = MIXTAPE_TRACKS[this.activeTrackIndex];
    const dur =
      this.htmlAudio && Number.isFinite(this.htmlAudio.duration) && this.htmlAudio.duration > 0
        ? this.htmlAudio.duration
        : track.durationSec;
    this.onProgressCb?.(this.progressElapsed, dur, false);
  }

  public isTrackPlaying(): boolean {
    return this.isPlayingTrack;
  }

  private stopTimersOnly() {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.progressTickId !== null) {
      window.clearInterval(this.progressTickId);
      this.progressTickId = null;
    }
  }

  private scheduleNextStep() {
    if (!this.isPlayingTrack || this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const track = MIXTAPE_TRACKS[this.activeTrackIndex];
    const seq = TRACK_SEQUENCES[track.id] || TRACK_SEQUENCES['happy-birthday-musicbox'];
    const step = seq[this.stepIndex % seq.length];
    const beatMs = (60 / track.bpm) * 1000;
    const stepMs = step.beats * beatMs;
    const now = ctx.currentTime;

    this.playBellNote(ctx, step.freq, now, Math.max(0.45, (stepMs / 1000) * 1.15), 0.11 * this.volume);
    if (step.harmony) {
      this.playBellNote(ctx, step.harmony, now + 0.015, Math.max(0.5, (stepMs / 1000) * 1.1), 0.055 * this.volume);
    }
    if (step.bass) {
      this.playBellNote(ctx, step.bass, now, Math.max(0.8, (stepMs / 1000) * 1.35), 0.075 * this.volume);
    }

    this.stepIndex = (this.stepIndex + 1) % seq.length;
    this.timerId = window.setTimeout(() => this.scheduleNextStep(), stepMs);
  }

  public dispose() {
    this.stopTimersOnly();
    this.stopMemoryAudio();
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.src = '';
      this.htmlAudio = null;
      this.currentAudioUrl = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const audioEngine = new BirthdayAudioEngine();
