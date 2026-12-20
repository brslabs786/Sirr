/**
 * Original Midnight Luxury Ambient Birthday Synthesizer (Web Audio API)
 * Zero external files or copyrighted tracks — plays only after user gesture.
 */

const NOTE_FREQ = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
};

// Original warm celebratory nocturnal progression (16 steps = 1 full cycle)
const CHORD_PROGRESSION = [
  ['C3', 'G3', 'D4', 'E4', 'B4'], // Cmaj9
  ['A3', 'E4', 'G4', 'B4', 'C5'], // Am9
  ['F3', 'C4', 'G4', 'A4', 'E5'], // Fmaj9
  ['G3', 'D4', 'A4', 'B4', 'D5'], // G6/9
];

const MELODY_SEQUENCE = [
  // Bar 1 (Cmaj9)
  { step: 0, note: 'E5', dur: 1.6, vel: 0.14 },
  { step: 1.5, note: 'G5', dur: 1.2, vel: 0.12 },
  { step: 2.5, note: 'B5', dur: 1.8, vel: 0.11 },
  { step: 3.5, note: 'G5', dur: 1.0, vel: 0.09 },
  // Bar 2 (Am9)
  { step: 4, note: 'E5', dur: 1.8, vel: 0.13 },
  { step: 5.5, note: 'C5', dur: 1.4, vel: 0.11 },
  { step: 6.5, note: 'D5', dur: 1.5, vel: 0.12 },
  { step: 7.5, note: 'E5', dur: 1.2, vel: 0.1 },
  // Bar 3 (Fmaj9)
  { step: 8, note: 'A5', dur: 1.8, vel: 0.13 },
  { step: 9.5, note: 'G5', dur: 1.2, vel: 0.11 },
  { step: 10.5, note: 'E5', dur: 1.6, vel: 0.12 },
  { step: 11.5, note: 'C5', dur: 1.2, vel: 0.1 },
  // Bar 4 (G6/9)
  { step: 12, note: 'D5', dur: 2.0, vel: 0.14 },
  { step: 13.5, note: 'E5', dur: 1.2, vel: 0.1 },
  { step: 14.5, note: 'G5', dur: 2.0, vel: 0.12 },
  { step: 15.5, note: 'D5', dur: 1.0, vel: 0.09 },
];

class BirthdayAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.delayNode = null;
    this.isStarted = false;
    this.muted = false;
    this.loopTimer = null;
    this.stepDuration = 0.68; // ~88 BPM gentle nocturnal pace
    this.cycleIndex = 0;
  }

  _initContext() {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.72;
    this.masterGain.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.8;

    // Warm shimmer delay bus
    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.38;

    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.36;

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 2100;

    this.delayNode.connect(lowpass);
    lowpass.connect(feedback);
    feedback.connect(this.delayNode);
    lowpass.connect(this.masterGain);

    this.musicGain.connect(this.masterGain);
    this.musicGain.connect(this.delayNode);
    return true;
  }

  async start() {
    if (!this._initContext()) return false;
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }

    if (!this.isStarted) {
      this.isStarted = true;
      this._scheduleCycle();
    }
    return true;
  }

  _playPadChord(notes, startTime, duration) {
    if (!this.ctx || !this.musicGain) return;
    notes.forEach((noteName, idx) => {
      const freq = NOTE_FREQ[noteName];
      if (!freq) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      // Subtle warm detune
      osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 3.5, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(idx === 0 ? 480 : 950, startTime);

      const peak = idx === 0 ? 0.065 : 0.024;
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peak, startTime + duration * 0.28);
      gain.gain.setValueAtTime(peak * 0.85, startTime + duration * 0.7);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.08);
    });
  }

  _playBellNote(noteName, startTime, duration, velocity = 0.12) {
    if (!this.ctx || !this.musicGain) return;
    const freq = NOTE_FREQ[noteName];
    if (!freq) return;

    // Fundamental + soft harmonic overtone for celesta / warm felt piano feel
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.14;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(velocity, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(velocity * 0.35, startTime + duration * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(gain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.musicGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.1);
    osc2.stop(startTime + duration + 0.1);
  }

  _scheduleCycle() {
    if (!this.isStarted || !this.ctx) return;

    const now = this.ctx.currentTime + 0.08;
    const barDur = this.stepDuration * 4;
    const cycleDur = barDur * 4;

    // Schedule 4 pad chords
    CHORD_PROGRESSION.forEach((chord, barIndex) => {
      this._playPadChord(chord, now + barIndex * barDur, barDur * 1.04);
    });

    // Schedule gentle melody notes
    MELODY_SEQUENCE.forEach((item) => {
      this._playBellNote(
        item.note,
        now + item.step * this.stepDuration,
        item.dur * this.stepDuration * 1.25,
        item.vel
      );
    });

    this.cycleIndex += 1;
    this.loopTimer = window.setTimeout(() => {
      this._scheduleCycle();
    }, (cycleDur - 0.15) * 1000);
  }

  playCelebrationChime() {
    if (!this._initContext() || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const notes = ['C5', 'E5', 'G5', 'B5', 'C6'];
    const now = this.ctx.currentTime + 0.02;
    notes.forEach((note, idx) => {
      this._playBellNote(note, now + idx * 0.09, 1.5, 0.13);
    });
  }

  playExtinguishSound() {
    if (!this._initContext() || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.65;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(280, now + 0.55);
    filter.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  setMuted(mute) {
    this.muted = mute;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.72, now, 0.08);
    }
  }

  async toggleMute() {
    if (!this.isStarted) {
      this.muted = false;
      await this.start();
      return this.muted;
    }
    this.setMuted(!this.muted);
    return this.muted;
  }

  dispose() {
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    this.isStarted = false;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const birthdayAudio = new BirthdayAudioEngine();
