// Procedural Web Audio API Christmas soundscape & SFX engine
// Zero external MP3 dependencies — works instantaneously and offline.

const NOTE_FREQS = {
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
  D6: 1174.66,
  E6: 1318.51,
};

// "Jingle Bells" chorus in C/G feel (music-box tones)
const JINGLE_MELODY = [
  ['E5', 0.25], ['E5', 0.25], ['E5', 0.5],
  ['E5', 0.25], ['E5', 0.25], ['E5', 0.5],
  ['E5', 0.25], ['G5', 0.25], ['C5', 0.35], ['D5', 0.15], ['E5', 0.8],
  ['F5', 0.25], ['F5', 0.25], ['F5', 0.35], ['F5', 0.15],
  ['F5', 0.25], ['E5', 0.25], ['E5', 0.25], ['E5', 0.125], ['E5', 0.125],
  ['E5', 0.25], ['D5', 0.25], ['D5', 0.25], ['E5', 0.25],
  ['D5', 0.5], ['G5', 0.5],
];

export class ChristmasAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this.unlocked = false;
    this.windNode = null;
    this.sleighInterval = null;
    this.musicTimer = null;
  }

  unlock() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      this.master.connect(this.ctx.destination);
      this.startWinterWind();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
  }

  setEnabled(flag) {
    this.enabled = flag;
    if (this.master && this.ctx) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.linearRampToValueAtTime(flag ? 0.55 : 0.0, now + 0.15);
    }
    if (!flag) {
      this.stopSleighBells();
    }
  }

  startWinterWind() {
    if (!this.ctx || this.windNode) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.9;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.06;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    noise.start();
    this.windNode = noise;
  }

  playTone(freq, startOffset = 0, duration = 0.65, volume = 0.18, type = 'sine') {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  playSparkle(count = 7, spread = 0.65, baseFreq = 980) {
    if (!this.ctx || !this.enabled) return;
    for (let i = 0; i < count; i++) {
      const delay = (i / count) * spread + Math.random() * 0.05;
      const ratio = [1, 1.122, 1.25, 1.5, 1.68, 2.0][i % 6];
      this.playTone(baseFreq * ratio, delay, 0.55, 0.08, 'triangle');
    }
  }

  playLanternIgnite() {
    this.unlock();
    if (!this.ctx || !this.enabled) return;
    // Warm cozy chime + rising light cascade
    this.playTone(NOTE_FREQS.G4, 0, 1.4, 0.16, 'sine');
    this.playTone(NOTE_FREQS.B4, 0.08, 1.3, 0.14, 'sine');
    this.playTone(NOTE_FREQS.D5, 0.18, 1.4, 0.15, 'triangle');
    this.playTone(NOTE_FREQS.G5, 0.3, 1.6, 0.12, 'sine');
    this.playSparkle(6, 0.85, 880);
  }

  playTreeDecorate() {
    this.unlock();
    if (!this.ctx || !this.enabled) return;
    const notes = ['C5', 'E5', 'G5', 'B5', 'C6', 'E6'];
    notes.forEach((n, i) => {
      this.playTone(NOTE_FREQS[n], i * 0.09, 1.1, 0.13, 'triangle');
      this.playTone(NOTE_FREQS[n] * 2, i * 0.09 + 0.02, 0.5, 0.04, 'sine');
    });
    this.playSparkle(10, 1.2, 1046);
  }

  playSleighBellHit(timeOffset = 0, intensity = 0.08) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime + timeOffset;
    const bufferLen = Math.floor(this.ctx.sampleRate * 0.09);
    const buffer = this.ctx.createBuffer(1, bufferLen, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferLen, 2.4);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5200 + Math.random() * 1400;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.master);
    src.start(now);

    // Metallic bell shimmer
    this.playTone(2650 + Math.random() * 450, timeOffset, 0.18, intensity * 0.4, 'sine');
  }

  startSleighBells() {
    this.unlock();
    if (!this.ctx || !this.enabled || this.sleighInterval) return;
    let step = 0;
    this.sleighInterval = setInterval(() => {
      if (!this.enabled) return;
      const accent = step % 2 === 0 ? 0.075 : 0.045;
      this.playSleighBellHit(0, accent);
      if (step % 4 === 0) {
        this.playSleighBellHit(0.09, 0.04);
      }
      step++;
    }, 210);
  }

  stopSleighBells() {
    if (this.sleighInterval) {
      clearInterval(this.sleighInterval);
      this.sleighInterval = null;
    }
  }

  playFireworkBurst() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const dur = 0.35;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.0);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1100, now);
    lp.frequency.exponentialRampToValueAtTime(180, now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(lp);
    lp.connect(g);
    g.connect(this.master);
    src.start(now);

    this.playSparkle(4, 0.32, 1200 + Math.random() * 400);
  }

  playJingleMelody() {
    this.unlock();
    if (!this.ctx || !this.enabled) return;
    if (this.musicTimer) clearTimeout(this.musicTimer);

    let cursor = 0.1;
    JINGLE_MELODY.forEach(([note, beats]) => {
      const dur = beats * 0.78;
      const freq = NOTE_FREQS[note];
      if (freq) {
        this.playTone(freq, cursor, dur * 1.45, 0.12, 'triangle');
        this.playTone(freq * 2, cursor, dur * 0.9, 0.03, 'sine');
      }
      cursor += dur;
    });

    // Loop softly while in finale
    this.musicTimer = setTimeout(() => {
      if (this.enabled) {
        this.playJingleMelody();
      }
    }, (cursor + 3.2) * 1000);
  }

  playSantaSummon() {
    this.unlock();
    this.startSleighBells();
    this.playSparkle(12, 1.3, 1046);
    setTimeout(() => {
      this.playJingleMelody();
    }, 850);
  }

  stopAllCelebration() {
    this.stopSleighBells();
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
