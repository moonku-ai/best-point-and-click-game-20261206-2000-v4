// Synthesised sound: Web Audio only, no audio files. Lazy AudioContext (browsers
// block autoplay until a gesture), master/SFX/music buses, persisted volumes.
const MUSIC_NOTES = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
const MUSIC_PATTERN = [0, 2, 4, 3, 1, 2, 5, 4, 0, 2, 3, 4, 6, 5, 3, 2];

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxBus = null;
    this.musicBus = null;
    this.muted = false;
    this.musicOn = true;
    this.musicTimer = 0;
    this.musicStep = 0;
    this.voices = 0;
    try {
      const saved = JSON.parse(localStorage.getItem('mercusuarterakhir-settings') || '{}');
      this.muted = saved.muted === true;
    } catch {
      this.muted = false;
    }
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.9;
      this.sfxBus.connect(this.master);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.22;
      this.musicBus.connect(this.master);
    } catch {
      this.ctx = null;
      return false;
    }
    return true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
    try {
      const saved = JSON.parse(localStorage.getItem('mercusuarterakhir-settings') || '{}');
      saved.muted = muted;
      localStorage.setItem('mercusuarterakhir-settings', JSON.stringify(saved));
    } catch {
      // Private mode: sound still works, the preference just does not persist.
    }
  }

  tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!this.ensure() || this.voices > 12) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    this.voices += 1;
    osc.onended = () => {
      this.voices -= 1;
    };
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol, filterFreq, when = 0) {
    if (!this.ensure() || this.voices > 12) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    this.voices += 1;
    src.onended = () => {
      this.voices -= 1;
    };
    src.start(t0);
  }

  click() {
    this.tone(660, 0.07, 'square', 0.12);
  }

  pickup() {
    this.tone(523.25, 0.09, 'sine', 0.2);
    this.tone(783.99, 0.14, 'sine', 0.18, 0.07);
  }

  talk() {
    this.tone(392, 0.06, 'triangle', 0.12);
    this.tone(440, 0.06, 'triangle', 0.1, 0.06);
  }

  error() {
    this.tone(196, 0.16, 'sawtooth', 0.12, 0, 130);
  }

  success() {
    [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.18, i * 0.09));
  }

  combine() {
    this.tone(330, 0.1, 'triangle', 0.16);
    this.tone(494, 0.12, 'triangle', 0.16, 0.08);
    this.tone(659, 0.18, 'sine', 0.16, 0.16);
  }

  step() {
    this.noise(0.05, 0.05, 900);
  }

  splash() {
    this.noise(0.35, 0.14, 1200);
  }

  thunder() {
    this.noise(1.4, 0.22, 220);
  }

  win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.18, i * 0.12));
    this.noise(0.6, 0.06, 3000, 0.1);
  }

  // Slow minor-pentatonic arpeggio, one note per tick; intensity rises near the end.
  updateMusic(dt, danger) {
    if (!this.musicOn || !this.ctx) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    this.musicTimer = danger ? 0.34 : 0.52;
    const step = MUSIC_PATTERN[this.musicStep % MUSIC_PATTERN.length];
    this.musicStep += 1;
    const freq = MUSIC_NOTES[step] / 2;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(t0);
    osc.stop(t0 + 1);
  }
}
