// Procedural Web Audio API ASMR Sound Engine (Zero external audio files!)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.noiseBuffer = null;
    this.sizzleNode = null;
    this.sizzleGain = null;
    this.rainNode = null;
    this.rainGain = null;
    this.started = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.72;
    this.master.connect(this.ctx.destination);

    // Pre-generate 2 seconds of white noise buffer for sizzling, paper, bag, rain, slice
    const sampleRate = this.ctx.sampleRate;
    const len = sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this._startAmbientLoops();
    this.started = true;
  }

  _startAmbientLoops() {
    if (!this.ctx || !this.noiseBuffer) return;

    // 1. Gentle continuous meat warmer sizzle bed
    const sizzleSrc = this.ctx.createBufferSource();
    sizzleSrc.buffer = this.noiseBuffer;
    sizzleSrc.loop = true;

    const sizzleBP = this.ctx.createBiquadFilter();
    sizzleBP.type = 'bandpass';
    sizzleBP.frequency.value = 4600;
    sizzleBP.Q.value = 1.2;

    const sizzleHP = this.ctx.createBiquadFilter();
    sizzleHP.type = 'highpass';
    sizzleHP.frequency.value = 2600;

    this.sizzleGain = this.ctx.createGain();
    this.sizzleGain.gain.value = 0.028;

    sizzleSrc.connect(sizzleBP);
    sizzleBP.connect(sizzleHP);
    sizzleHP.connect(this.sizzleGain);
    this.sizzleGain.connect(this.master);
    sizzleSrc.start();
    this.sizzleNode = sizzleSrc;

    // 2. Rain ambient loop (volume adjusted dynamically by weather)
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = this.noiseBuffer;
    rainSrc.loop = true;

    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'lowpass';
    rainFilter.frequency.value = 1650;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.0;

    rainSrc.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.master);
    rainSrc.start();
    this.rainNode = rainSrc;
  }

  setMuted(flag) {
    this.muted = !!flag;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.03);
    }
  }

  updateAmbience(warmerHeat, isRaining, isPlaying) {
    if (!this.ctx || !this.sizzleGain || !this.rainGain) return;
    const now = this.ctx.currentTime;
    const sizzleVol = isPlaying ? Math.max(0.008, (warmerHeat / 100) * 0.042) : 0.005;
    this.sizzleGain.gain.setTargetAtTime(sizzleVol, now, 0.2);

    const rainVol = isPlaying && isRaining ? 0.055 : 0.0;
    this.rainGain.gain.setTargetAtTime(rainVol, now, 0.4);
  }

  // ASMR: Heavy Chinese cleaver chopping on thick wooden butcher block (tok-tok-tok!)
  playCleaverChop(comboStep = 0) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const pitchJitter = 0.92 + Math.random() * 0.16 + Math.min(comboStep * 0.015, 0.12);

    // 1. Woody butcher block knock ("TOK!")
    const woodOsc = this.ctx.createOscillator();
    const woodGain = this.ctx.createGain();
    woodOsc.type = 'triangle';
    woodOsc.frequency.setValueAtTime(215 * pitchJitter, now);
    woodOsc.frequency.exponentialRampToValueAtTime(78, now + 0.068);
    woodGain.gain.setValueAtTime(0.42, now);
    woodGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    woodOsc.connect(woodGain);
    woodGain.connect(this.master);
    woodOsc.start(now);
    woodOsc.stop(now + 0.08);

    // 2. Crisp impact transient + meaty chop snap
    const snapSrc = this.ctx.createBufferSource();
    snapSrc.buffer = this.noiseBuffer;
    const snapFilter = this.ctx.createBiquadFilter();
    snapFilter.type = 'bandpass';
    snapFilter.frequency.value = 1250 * pitchJitter;
    snapFilter.Q.value = 2.0;
    const snapGain = this.ctx.createGain();
    snapGain.gain.setValueAtTime(0.32, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    snapSrc.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(this.master);
    snapSrc.start(now, Math.random() * 0.8, 0.055);

    // 3. Subtle steel cleaver shimmer
    const steelOsc = this.ctx.createOscillator();
    const steelGain = this.ctx.createGain();
    steelOsc.type = 'sine';
    steelOsc.frequency.setValueAtTime(2480 * pitchJitter, now);
    steelGain.gain.setValueAtTime(0.032, now);
    steelGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.04);
    steelOsc.connect(steelGain);
    steelGain.connect(this.master);
    steelOsc.start(now);
    steelOsc.stop(now + 0.045);
  }

  // ASMR: Crispy toasted Baiji Mo flatbread being sliced open
  playBreadSlice() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // Serrated crunchy crust scrape in 2 quick sawing motions
    [0, 0.09].forEach((offset, idx) => {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2900 + idx * 500, now + offset);
      bp.frequency.linearRampToValueAtTime(4300, now + offset + 0.08);
      bp.Q.value = 1.6;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.26, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.master);
      src.start(now + offset, Math.random() * 0.6, 0.12);
    });
  }

  // ASMR: Hot oil & meat sizzle burst (stirring / refilling / scooping hot meat)
  playSizzleBoost(intensity = 1) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const dur = 0.28 + intensity * 0.16;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3200;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(7500, now);
    lp.frequency.exponentialRampToValueAtTime(3800, now + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22 * intensity, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(hp);
    hp.connect(lp);
    lp.connect(gain);
    gain.connect(this.master);
    src.start(now, Math.random() * 0.5, dur + 0.02);
  }

  // ASMR: Ladle pouring glossy broth (lu shui) or chili oil
  playLiquidPour() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // Filtered noise splash
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(850, now);
    bp.frequency.exponentialRampToValueAtTime(2100, now + 0.16);
    bp.Q.value = 2.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.master);
    src.start(now, Math.random() * 0.5, 0.22);

    // Subtle droplet plop
    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now + 0.02);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
    oGain.gain.setValueAtTime(0.09, now + 0.02);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(oGain);
    oGain.connect(this.master);
    osc.start(now + 0.02);
    osc.stop(now + 0.11);
  }

  // ASMR: Spice powder / sesame sprinkle rustle
  playSpiceSprinkle() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.06].forEach((offset) => {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 4800;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.16, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.065);
      src.connect(hp);
      hp.connect(gain);
      gain.connect(this.master);
      src.start(now + offset, Math.random() * 0.6, 0.07);
    });
  }

  // ASMR: Fresh veggies / tongs grab crunch
  playVeggieGrab() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2600;
    bp.Q.value = 1.4;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.master);
    src.start(now, Math.random() * 0.7, 0.1);
  }

  // ASMR: Stuffing juicy meat into warm flatbread
  playStuffBun() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.09);
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.11);
    this.playSizzleBoost(0.45);
  }

  // ASMR: Crisp street-food oil-proof wax paper folding around the Roujiamo
  playPaperWrap() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.08, 0.15].forEach((offset, i) => {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2100 + i * 650;
      bp.Q.value = 1.9;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.24, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.095);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.master);
      src.start(now + offset, Math.random() * 0.6, 0.1);
    });
  }

  // ASMR: Plastic shopping bag "KRESEK" rustle as wrapped bun slides into customer's bag!
  playPlasticBag() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.06, 0.13, 0.21].forEach((offset, i) => {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 3400 + (i % 2) * 1400;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 5200 + i * 420;
      bp.Q.value = 2.4;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.26 - i * 0.03, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.085);

      src.connect(hp);
      hp.connect(bp);
      bp.connect(gain);
      gain.connect(this.master);
      src.start(now + offset, Math.random() * 0.7, 0.095);
    });
  }

  // ASMR: Cash coin clink or Chinese QR payment chime (WeChat/Alipay style)
  playPayment(isQR = false, isPerfect = true) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    if (isQR) {
      // Pleasant 2-note digital chime
      const notes = isPerfect ? [880, 1174.66, 1567.98] : [783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        g.gain.setValueAtTime(0.001, now + i * 0.08);
        g.gain.linearRampToValueAtTime(0.18, now + i * 0.08 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.26);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.28);
      });
    } else {
      // Metallic coin clinks
      [0, 0.07, 0.14].forEach((offset, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(2450 + i * 420, now + offset);
        g.gain.setValueAtTime(0.16, now + offset);
        g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.18);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + offset);
        osc.stop(now + offset + 0.2);
      });
    }
  }

  playBunPickup() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.06);
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playError() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(135, now + 0.16);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  playUpgrade() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      g.gain.setValueAtTime(0.16, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.25);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.26);
    });
  }
}

export const sound = new SoundEngine();
