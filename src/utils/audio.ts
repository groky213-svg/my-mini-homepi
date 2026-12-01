/**
 * Web Audio API synthesizer for Retro 2000s Cyworld BGM & Sound Effects
 * Runs client-side reliably without broken external audio URLs.
 */

// Note frequency map (Hz)
const NOTE_FREQS: Record<string, number> = {
  'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'B3': 246.94,
  'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
  'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'G#5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'B5': 987.77,
  'C6': 1046.50, 'REST': 0
};

// 2000s Korean Cyworld Iconic Melodies in Note Sequence
export const RETRO_TRACK_MELODIES: Record<string, Array<{ note: string; duration: number }>> = {
  // Free Style - Y (2004) - The definitive Cyworld national anthem
  'bgm_y': [
    { note: 'E5', duration: 0.4 }, { note: 'D5', duration: 0.4 }, { note: 'C5', duration: 0.4 }, { note: 'B4', duration: 0.4 },
    { note: 'C5', duration: 0.6 }, { note: 'G4', duration: 0.6 }, { note: 'REST', duration: 0.2 },
    { note: 'A4', duration: 0.4 }, { note: 'B4', duration: 0.4 }, { note: 'C5', duration: 0.4 }, { note: 'D5', duration: 0.4 },
    { note: 'B4', duration: 0.8 }, { note: 'G4', duration: 0.4 }, { note: 'REST', duration: 0.2 },
    { note: 'C5', duration: 0.4 }, { note: 'D5', duration: 0.4 }, { note: 'E5', duration: 0.6 }, { note: 'G5', duration: 0.6 },
    { note: 'F5', duration: 0.4 }, { note: 'E5', duration: 0.4 }, { note: 'D5', duration: 0.8 },
    { note: 'C5', duration: 0.4 }, { note: 'B4', duration: 0.4 }, { note: 'A4', duration: 0.8 }
  ],
  // Cherry Filter - 낭만고양이 (2002) - Energetic Punk
  'bgm_cat': [
    { note: 'E4', duration: 0.25 }, { note: 'G#4', duration: 0.25 }, { note: 'B4', duration: 0.25 }, { note: 'E5', duration: 0.5 },
    { note: 'D#5', duration: 0.3 }, { note: 'B4', duration: 0.3 }, { note: 'G#4', duration: 0.4 },
    { note: 'F#4', duration: 0.25 }, { note: 'A4', duration: 0.25 }, { note: 'C#5', duration: 0.25 }, { note: 'F#5', duration: 0.5 },
    { note: 'E5', duration: 0.3 }, { note: 'C#5', duration: 0.3 }, { note: 'A4', duration: 0.4 },
    { note: 'E5', duration: 0.4 }, { note: 'E5', duration: 0.2 }, { note: 'F#5', duration: 0.4 }, { note: 'G#5', duration: 0.6 }
  ],
  // YB - 사랑했나봐 (2005) - Nostalgic Rock Ballad
  'bgm_loved': [
    { note: 'G4', duration: 0.4 }, { note: 'A4', duration: 0.4 }, { note: 'B4', duration: 0.6 }, { note: 'D5', duration: 0.6 },
    { note: 'C5', duration: 0.4 }, { note: 'B4', duration: 0.4 }, { note: 'A4', duration: 0.8 },
    { note: 'F#4', duration: 0.4 }, { note: 'G4', duration: 0.4 }, { note: 'A4', duration: 0.6 }, { note: 'C5', duration: 0.6 },
    { note: 'B4', duration: 0.4 }, { note: 'A4', duration: 0.4 }, { note: 'G4', duration: 0.8 },
    { note: 'E4', duration: 0.4 }, { note: 'G4', duration: 0.4 }, { note: 'B4', duration: 0.6 }, { note: 'A4', duration: 0.8 }
  ],
  // Epik High - Fly (2005) - Upbeat Hip-Hop Synth
  'bgm_fly': [
    { note: 'A4', duration: 0.2 }, { note: 'C5', duration: 0.2 }, { note: 'E5', duration: 0.4 }, { note: 'A5', duration: 0.4 },
    { note: 'G5', duration: 0.2 }, { note: 'E5', duration: 0.2 }, { note: 'D5', duration: 0.4 }, { note: 'C5', duration: 0.4 },
    { note: 'D5', duration: 0.2 }, { note: 'E5', duration: 0.4 }, { note: 'D5', duration: 0.2 }, { note: 'C5', duration: 0.4 },
    { note: 'A4', duration: 0.6 }, { note: 'REST', duration: 0.2 }
  ],
  // Park Hyo Shin - 눈의 꽃 (2004) - Winter classic
  'bgm_snow': [
    { note: 'D4', duration: 0.5 }, { note: 'F#4', duration: 0.5 }, { note: 'A4', duration: 0.5 }, { note: 'D5', duration: 0.6 },
    { note: 'C#5', duration: 0.4 }, { note: 'B4', duration: 0.4 }, { note: 'A4', duration: 0.6 },
    { note: 'G4', duration: 0.4 }, { note: 'F#4', duration: 0.4 }, { note: 'E4', duration: 0.8 },
    { note: 'F#4', duration: 0.4 }, { note: 'G4', duration: 0.4 }, { note: 'A4', duration: 0.6 }, { note: 'F#4', duration: 0.8 }
  ],
  // Buzz - 가시 (2005) - Legendary rock ballad
  'bgm_thorn': [
    { note: 'E4', duration: 0.4 }, { note: 'G4', duration: 0.4 }, { note: 'A4', duration: 0.4 }, { note: 'B4', duration: 0.8 },
    { note: 'A4', duration: 0.4 }, { note: 'G4', duration: 0.4 }, { note: 'A4', duration: 0.6 }, { note: 'B4', duration: 0.4 },
    { note: 'C5', duration: 0.6 }, { note: 'B4', duration: 0.4 }, { note: 'A4', duration: 0.8 },
    { note: 'G4', duration: 0.4 }, { note: 'F#4', duration: 0.4 }, { note: 'E4', duration: 1.0 }
  ],
  // Kim Jong Kook - 사랑스러워 (2005) - Cute bouncy dance pop
  'bgm_lovely': [
    { note: 'C5', duration: 0.25 }, { note: 'D5', duration: 0.25 }, { note: 'E5', duration: 0.25 }, { note: 'G5', duration: 0.5 },
    { note: 'E5', duration: 0.3 }, { note: 'C5', duration: 0.3 }, { note: 'D5', duration: 0.4 },
    { note: 'D5', duration: 0.25 }, { note: 'E5', duration: 0.25 }, { note: 'F5', duration: 0.25 }, { note: 'A5', duration: 0.5 },
    { note: 'F5', duration: 0.3 }, { note: 'D5', duration: 0.3 }, { note: 'E5', duration: 0.6 }
  ],
  // Free Style - 수취인불명 (2006) - Nostalgic hip-hop follow-up
  'bgm_address': [
    { note: 'A4', duration: 0.4 }, { note: 'B4', duration: 0.4 }, { note: 'C5', duration: 0.6 }, { note: 'E5', duration: 0.6 },
    { note: 'D5', duration: 0.4 }, { note: 'C5', duration: 0.4 }, { note: 'B4', duration: 0.8 },
    { note: 'G4', duration: 0.4 }, { note: 'A4', duration: 0.4 }, { note: 'B4', duration: 0.6 }, { note: 'D5', duration: 0.6 },
    { note: 'C5', duration: 0.4 }, { note: 'B4', duration: 0.4 }, { note: 'A4', duration: 1.0 }
  ]
};

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private currentLoopTimer: number | null = null;
  private isPlayingTrack: boolean = false;
  private currentTrackKey: string = 'bgm_y';
  private masterGain: GainNode | null = null;
  private volume: number = 0.5;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx ? this.ctx.currentTime : 0);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public isPlaying(): boolean {
    return this.isPlayingTrack;
  }

  public getCurrentTrack(): string {
    return this.currentTrackKey;
  }

  // Play a retro melody loop
  public playBGM(trackKey: string) {
    this.initContext();
    this.stopBGM();

    this.currentTrackKey = trackKey;
    this.isPlayingTrack = true;

    const melody = RETRO_TRACK_MELODIES[trackKey] || RETRO_TRACK_MELODIES['bgm_y'];
    let noteIndex = 0;

    const playNextNote = () => {
      if (!this.isPlayingTrack || !this.ctx || !this.masterGain) return;

      const item = melody[noteIndex];
      const freq = NOTE_FREQS[item.note] || 0;

      if (freq > 0) {
        // Create 2000s vintage synth sound with dual oscillators (square + triangle)
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();

        osc1.type = 'triangle';
        osc2.type = 'sine';

        osc1.frequency.setValueAtTime(freq, this.ctx.currentTime);
        osc2.frequency.setValueAtTime(freq * 1.002, this.ctx.currentTime); // Slight warm chorus detune

        const now = this.ctx.currentTime;
        const dur = item.duration;

        // Envelope: soft vintage attack & decay
        noteGain.gain.setValueAtTime(0.001, now);
        noteGain.gain.linearRampToValueAtTime(0.2, now + 0.04);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

        osc1.connect(noteGain);
        osc2.connect(noteGain);
        noteGain.connect(this.masterGain);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + dur);
        osc2.stop(now + dur);
      }

      noteIndex = (noteIndex + 1) % melody.length;
      this.currentLoopTimer = window.setTimeout(playNextNote, item.duration * 1000);
    };

    playNextNote();
  }

  public stopBGM() {
    this.isPlayingTrack = false;
    if (this.currentLoopTimer) {
      clearTimeout(this.currentLoopTimer);
      this.currentLoopTimer = null;
    }
  }

  // Sound Effect: Dotori (도토리) buy / coin sound
  public playAcornSound() {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    const now = this.ctx.currentTime;

    osc.frequency.setValueAtTime(987.77, now); // B5
    osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  // Sound Effect: Wave surfing swoosh (파도타기)
  public playWaveSound() {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const now = this.ctx.currentTime;

    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.5);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.5);
  }

  // Sound Effect: Pin pop / tag click
  public playPinSound() {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    const now = this.ctx.currentTime;

    osc.frequency.setValueAtTime(659.25, now); // E5
    osc.frequency.setValueAtTime(880, now + 0.05); // A5

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  // Sound Effect: Button click
  public playClickSound() {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    const now = this.ctx.currentTime;

    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(220, now + 0.03);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.06);
  }

  // Sound Effect: Acorn gift fanfare / happy chime
  public playGiftFanfare() {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const now = this.ctx.currentTime;

    notes.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      const noteTime = now + (i * 0.08);

      osc.frequency.setValueAtTime(freq, noteTime);

      gain.gain.setValueAtTime(0.001, noteTime);
      gain.gain.linearRampToValueAtTime(0.18, noteTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.35);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(noteTime);
      osc.stop(noteTime + 0.35);
    });
  }
}

export const audio = new RetroAudioEngine();
