// Procedural WebAudio: every sound is synthesized, no audio assets.
// Context is created lazily on first user gesture; M toggles mute.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    return true;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, dur, { type = 'sine', gain = 0.18, slideTo = null, delay = 0 } = {}) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, { gain = 0.12, freq = 900, delay = 0 } = {}) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(filter).connect(g).connect(this.master);
    src.start(t0);
  }

  cast()  { this.noise(0.35, { freq: 1400, gain: 0.10 }); this.tone(520, 0.25, { slideTo: 180, gain: 0.06 }); }
  splash(){ this.noise(0.3, { freq: 700, gain: 0.16 }); }
  bite()  { this.tone(980, 0.12, { type: 'square', gain: 0.10 }); this.tone(1310, 0.16, { type: 'square', gain: 0.10, delay: 0.1 }); }
  hook()  { this.tone(220, 0.18, { type: 'triangle', slideTo: 440, gain: 0.2 }); }
  reelTick() { this.tone(1500, 0.03, { type: 'square', gain: 0.035 }); }
  surge() { this.tone(160, 0.4, { type: 'sawtooth', slideTo: 90, gain: 0.12 }); }
  snap()  { this.noise(0.18, { freq: 2600, gain: 0.2 }); this.tone(800, 0.3, { slideTo: 90, gain: 0.14 }); }
  escape(){ this.tone(600, 0.35, { slideTo: 240, gain: 0.12 }); }
  buy()   { this.tone(880, 0.1, { type: 'triangle', gain: 0.14 }); this.tone(1320, 0.16, { type: 'triangle', gain: 0.14, delay: 0.08 }); }
  deny()  { this.tone(180, 0.16, { type: 'square', gain: 0.08 }); }
  catchFanfare(legendary) {
    const notes = legendary ? [523, 659, 784, 1047, 1319] : [523, 659, 784, 1047];
    notes.forEach((f, i) => this.tone(f, 0.28, { type: 'triangle', gain: 0.16, delay: i * 0.11 }));
    this.splash();
  }
}
