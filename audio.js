// Web Audio API Retro Sound Effects (Tanpa file eksternal)
class RetroAudio {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  playTone(freq, type, duration, delay = 0) {
    if (!this.enabled) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
    gain.gain.setValueAtTime(0.12, this.ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(this.ctx.currentTime + delay);
    osc.stop(this.ctx.currentTime + delay + duration);
  }

  jump() {
    this.playTone(300, 'square', 0.08, 0);
    this.playTone(520, 'square', 0.14, 0.06);
  }

  coin() {
    this.playTone(987.77, 'square', 0.08, 0);
    this.playTone(1318.51, 'square', 0.25, 0.08);
  }

  blockHit() {
    this.playTone(220, 'triangle', 0.12, 0);
  }

  correct() {
    this.playTone(523.25, 'square', 0.1, 0);
    this.playTone(659.25, 'square', 0.1, 0.1);
    this.playTone(783.99, 'square', 0.1, 0.2);
    this.playTone(1046.50, 'square', 0.25, 0.3);
  }

  wrong() {
    this.playTone(200, 'sawtooth', 0.18, 0);
    this.playTone(140, 'sawtooth', 0.28, 0.16);
  }

  win() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((n, i) => this.playTone(n, 'square', 0.14, i * 0.12));
  }
}

const sfx = new RetroAudio();
