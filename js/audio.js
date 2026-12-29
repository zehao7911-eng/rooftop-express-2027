// 124 BPM Adaptive Jet-Set-Radio / Hi-Fi Rush Funk-Synth Web Audio Engine + Crisp Parkour, Grapple, Smash & DJ Radio SFX!
const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);

export class FunkAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.started = false;
    this.nextStep = 0;
    this.step = 0;
    this.intensity = 1; // 1..4 scales dynamically with Style Rank (C -> B -> A -> S/SSS)!
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const c = this.ctx;
      this.comp = c.createDynamicsCompressor();
      this.comp.threshold.value = -12;
      this.comp.ratio.value = 4.5;
      this.master = c.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(this.comp);
      this.comp.connect(c.destination);

      this.music = c.createGain();
      this.music.gain.value = 0.28;
      this.music.connect(this.master);

      this.sfx = c.createGain();
      this.sfx.gain.value = 0.95;
      this.sfx.connect(this.master);

      const len = c.sampleRate * 1.2;
      this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setIntensity(level) {
    this.intensity = Math.max(1, Math.min(4, level));
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime, 0.03);
    return this.muted;
  }

  _tone(freq, t, dur, { type = 'sine', gain = 0.18, attack = 0.004, glide = null, dest = null } = {}) {
    if (!this.ctx) return;
    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(28, glide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest || this.sfx);
    o.start(t);
    o.stop(t + dur + 0.04);
  }

  _noise(t, dur, { type = 'bandpass', freq = 2400, q = 1.8, gain = 0.22, sweep = null, dest = null } = {}) {
    if (!this.ctx) return;
    const c = this.ctx;
    const s = c.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(90, sweep), t + dur);
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(dest || this.sfx);
    s.start(t, Math.random());
    s.stop(t + dur + 0.04);
  }

  startMusic() {
    if (!this.ctx || this.started) return;
    this.started = true;
    this.nextStep = this.ctx.currentTime + 0.06;
    this.step = 0;
    this.timer = setInterval(() => this._schedule(), 35);
  }

  _schedule() {
    const c = this.ctx;
    // 124 BPM sixteenth-note groove (0.1209s per 16th)
    const stepDur = 60 / 124 / 4;
    // Upbeat Funk / Future-Disco bassline in E minor / G major pentatonic
    const bassSeq = [40, -1, 40, 52, -1, 43, 45, -1, 47, -1, 52, 47, 45, -1, 43, 42];
    const chordSteps = { 0: [64, 67, 71, 74], 6: [67, 71, 74, 78], 10: [69, 72, 76, 79], 14: [67, 71, 74, 76] };
    const leadSeq = [-1, 76, -1, 79, 81, -1, 79, 76, -1, 74, 76, -1, 83, -1, 81, 79];

    while (this.nextStep < c.currentTime + 0.14) {
      const t = this.nextStep;
      const s16 = this.step % 16;

      // Four-on-the-floor punchy kick
      if (s16 % 4 === 0) {
        this._tone(135, t, 0.13, { type: 'sine', gain: 0.48, glide: 42, dest: this.music });
      }
      // Crisp funk snare/clap on beats 2 & 4
      if (s16 === 4 || s16 === 12) {
        this._noise(t, 0.11, { type: 'bandpass', freq: 2100, q: 1.2, gain: 0.28, dest: this.music });
        this._tone(220, t, 0.06, { type: 'triangle', gain: 0.16, glide: 120, dest: this.music });
      }
      // Syncopated hi-hat
      if (s16 % 2 === 1) {
        this._noise(t, 0.038, { type: 'highpass', freq: 7200, gain: s16 % 4 === 3 ? 0.12 : 0.07, dest: this.music });
      }

      // Bouncy octave slap-bassline
      const bn = bassSeq[s16];
      if (bn > 0) {
        this._tone(NOTE(bn), t, 0.14, { type: 'sawtooth', gain: 0.13, dest: this.music });
        this._tone(NOTE(bn), t, 0.16, { type: 'triangle', gain: 0.18, dest: this.music });
      }

      // Electric-piano funk stabs (layer in at Intensity >= 2)
      if (this.intensity >= 2 && chordSteps[s16]) {
        for (const cn of chordSteps[s16]) {
          this._tone(NOTE(cn), t, 0.19, { type: 'triangle', gain: 0.075, dest: this.music });
        }
      }

      // Sparkling disco synth-lead melody (layers in at Intensity >= 3, S-Rank flow!)
      if (this.intensity >= 3 && leadSeq[s16] > 0) {
        this._tone(NOTE(leadSeq[s16]), t, 0.14, { type: 'square', gain: 0.045, dest: this.music });
      }

      this.nextStep += stepDur;
      this.step++;
    }
  }

  vaultJump() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(240, t, 0.14, { type: 'triangle', gain: 0.28, glide: 560 });
    this._noise(t, 0.09, { type: 'bandpass', freq: 1800, sweep: 3800, gain: 0.16 });
  }

  airTrick(combo = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const base = NOTE(67 + Math.min(12, combo * 2));
    this._tone(base, t, 0.18, { type: 'triangle', gain: 0.24, glide: base * 1.45 });
    this._tone(base * 1.5, t + 0.04, 0.22, { type: 'sine', gain: 0.14 });
    this._noise(t, 0.11, { type: 'highpass', freq: 3400, sweep: 7200, gain: 0.15 });
  }

  grappleZip() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Electric spark-hook zip + funky harmonic ping!
    this._tone(620, t, 0.18, { type: 'sawtooth', gain: 0.14, glide: 1920 });
    this._tone(NOTE(79), t + 0.05, 0.28, { type: 'triangle', gain: 0.22 });
    this._noise(t, 0.15, { type: 'bandpass', freq: 3200, sweep: 6800, q: 2.4, gain: 0.22 });
  }

  droneSmash() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Hi-Fi Rush comic POW! sub-punch + brassy major chord smash!
    this._tone(165, t, 0.16, { type: 'sine', gain: 0.52, glide: 48 });
    this._noise(t, 0.14, { type: 'bandpass', freq: 1600, q: 1.0, gain: 0.34 });
    [64, 68, 71, 76].forEach((n, i) => {
      this._tone(NOTE(n), t + 0.02 + i * 0.015, 0.32, { type: 'triangle', gain: 0.15 });
    });
  }

  ringCollect(streak = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = [76, 79, 81, 83, 86, 88, 91];
    const f = NOTE(notes[streak % notes.length]);
    this._tone(f, t, 0.18, { type: 'sine', gain: 0.18 });
    this._tone(f * 2, t + 0.02, 0.12, { type: 'triangle', gain: 0.07 });
  }

  bouncePad() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(210, t, 0.22, { type: 'sine', gain: 0.34, glide: 880 });
    this._tone(NOTE(83), t + 0.06, 0.26, { type: 'triangle', gain: 0.18 });
  }

  slideWhoosh() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._noise(t, 0.18, { type: 'bandpass', freq: 2600, sweep: 900, q: 1.6, gain: 0.20 });
  }

  stumble() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(180, t, 0.22, { type: 'sawtooth', gain: 0.26, glide: 75 });
    this._noise(t, 0.16, { type: 'lowpass', freq: 950, gain: 0.24 });
  }

  djCue() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Crisp 98.6 FM radio twin-chime ping!
    this._tone(NOTE(76), t, 0.10, { type: 'sine', gain: 0.11 });
    this._tone(NOTE(83), t + 0.07, 0.16, { type: 'sine', gain: 0.13 });
  }

  midnight2027Fanfare() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Midnight Boom + Sparkling Comic Fireworks + Major-9 Victory Chord!
    this._tone(110, t, 0.45, { type: 'sine', gain: 0.55, glide: 38 });
    this._noise(t + 0.04, 0.42, { type: 'bandpass', freq: 1400, sweep: 3400, q: 0.9, gain: 0.32 });
    [64, 68, 71, 74, 78, 83, 88].forEach((n, i) => {
      this._tone(NOTE(n), t + 0.08 + i * 0.055, 0.95, { type: 'triangle', gain: 0.17 });
      this._tone(NOTE(n + 12), t + 0.08 + i * 0.055, 0.65, { type: 'sine', gain: 0.06 });
    });
  }
}
