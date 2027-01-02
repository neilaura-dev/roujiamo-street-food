// Procedural Web Audio API ASMR Sound Engine (Dual Cleavers on Hot Zinc Plate, LPG Flame, Sliding Glass, Realistic Rain)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.bgmMuted = false;
    this.bgmMode = 'cozy'; // 'cozy' (Senja Kaki Lima Nusantara) | 'newyear' (Iconic Auld Lang Syne!)
    this.bgmGain = null;
    this.bgmDelay = null;
    this.bgmStep = 0;
    this.bgmNextTime = 0;
    this.bgmTimer = null;
    this.bgmRunning = false;
    this.noiseBuffer = null;
    this.sizzleGain = null;
    this.flameGain = null;
    this.rainGain = null;
    this.started = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this._ensureBgmScheduler();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    // Clean Studio Mastering Chain — Loud, Crisp & Crystal-Clear ("Nyaring Tanpa Pecah", ZERO WaveShaper fuzz, ZERO 4x CPU burn!):
    // Master -> Presence Clarity EQ (+3 dB @ 2.8kHz) -> Glue Compressor -> Makeup Gain -> Brickwall Limiter (-1.5 dBFS) -> Speakers!
    this.MASTER_VOL = 1.45;
    this.BGM_VOL = 0.68;
    this.MAKEUP_GAIN = 1.55;
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.MASTER_VOL;

    // Psychoacoustic phone-speaker clarity boost (2.8 kHz presence makes music & ASMR sound bright/nyaring without clipping peaks!)
    const presence = this.ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 2800;
    presence.Q.value = 0.85;
    if (presence.gain) presence.gain.value = 3.0;

    // Stage 1: Smooth musical Glue Compressor (evens quiet/loud passages transparently without pumping)
    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
    compressor.knee.setValueAtTime(14, this.ctx.currentTime);
    compressor.ratio.setValueAtTime(2.8, this.ctx.currentTime);
    compressor.attack.setValueAtTime(0.008, this.ctx.currentTime);
    compressor.release.setValueAtTime(0.16, this.ctx.currentTime);

    // Stage 2: Clean post-compressor Makeup Gain for full, clear loudness on mobile speakers
    const makeup = this.ctx.createGain();
    makeup.gain.value = this.MAKEUP_GAIN;

    // Stage 3: Transparent Brickwall Peak Limiter (catches rare peaks cleanly below -1.5 dBFS -> 0% harmonic distortion / anti-pecah!)
    const limiter = this.ctx.createDynamicsCompressor();
    limiter.threshold.setValueAtTime(-1.5, this.ctx.currentTime);
    limiter.knee.setValueAtTime(0, this.ctx.currentTime);
    limiter.ratio.setValueAtTime(20, this.ctx.currentTime);
    limiter.attack.setValueAtTime(0.001, this.ctx.currentTime);
    limiter.release.setValueAtTime(0.06, this.ctx.currentTime);
    this.limiter = limiter;

    this.master.connect(presence);
    presence.connect(compressor);
    compressor.connect(makeup);
    makeup.connect(limiter);
    limiter.connect(this.ctx.destination);

    // TRUE WIDE STEREO Backsound (BGM) Bus: High-Pass 95Hz (anti phone-speaker buzz!) + Clear Warm Low-Pass + Ping-Pong Stereo Hall!
    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.value = this.bgmMuted ? 0 : this.BGM_VOL;
    const bgmHP = this.ctx.createBiquadFilter();
    bgmHP.type = 'highpass';
    bgmHP.frequency.value = 95;
    bgmHP.Q.value = 0.7;

    const bgmWarmLP = this.ctx.createBiquadFilter();
    bgmWarmLP.type = 'lowpass';
    bgmWarmLP.frequency.value = 5200;
    bgmWarmLP.Q.value = 0.55;

    // Stereo Ping-Pong Delay Network (Left 0.28s <-> Right 0.42s cross-feedback!)
    const splitter = this.ctx.createChannelSplitter(2);
    const merger = this.ctx.createChannelMerger(2);
    const delayL = this.ctx.createDelay(1.0);
    const delayR = this.ctx.createDelay(1.0);
    delayL.delayTime.value = 0.28;
    delayR.delayTime.value = 0.42;
    const fbL = this.ctx.createGain();
    const fbR = this.ctx.createGain();
    fbL.gain.value = 0.22;
    fbR.gain.value = 0.22;
    const lpL = this.ctx.createBiquadFilter(); lpL.type = 'lowpass'; lpL.frequency.value = 2600;
    const lpR = this.ctx.createBiquadFilter(); lpR.type = 'lowpass'; lpR.frequency.value = 2600;
    const wetGain = this.ctx.createGain();
    wetGain.gain.value = 0.18;

    this.bgmGain.connect(bgmHP);
    bgmHP.connect(bgmWarmLP);
    bgmWarmLP.connect(this.master);

    bgmWarmLP.connect(splitter);
    splitter.connect(delayL, 0);
    splitter.connect(delayR, 1);
    delayL.connect(lpL);
    delayR.connect(lpR);
    // Cross-feed Left -> Right & Right -> Left for true expansive stereo imaging!
    lpL.connect(fbL); fbL.connect(delayR);
    lpR.connect(fbR); fbR.connect(delayL);
    lpL.connect(merger, 0, 0);
    lpR.connect(merger, 0, 1);
    merger.connect(wetGain);
    wetGain.connect(this.master);

    const sampleRate = this.ctx.sampleRate;
    const len = sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this._startAmbientLoops();
    this._ensureBgmScheduler();
    this.started = true;
  }

  _connectStereo(node, pan = 0, dest = null) {
    const target = dest || this.bgmGain;
    if (!this.ctx || !target) return;
    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      node.connect(panner);
      panner.connect(target);
    } else {
      node.connect(target);
    }
  }

  setBgmMuted(flag) {
    this.bgmMuted = !!flag;
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(this.bgmMuted ? 0 : (this.BGM_VOL || 0.68), this.ctx.currentTime, 0.08);
    }
  }

  setBgmMode(mode = 'cozy') {
    const next = mode === 'newyear' ? 'newyear' : 'cozy';
    if (this.bgmMode !== next) {
      this.bgmMode = next;
      this.bgmStep = 0;
    }
  }

  pauseBgm(paused) {
    if (!this.ctx) return;
    if (paused) {
      if (this.ctx.state === 'running' && typeof this.ctx.suspend === 'function') {
        this.ctx.suspend().catch(() => {});
      }
      return;
    }
    if (this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
      this.ctx.resume().catch(() => {});
    }
    if (this.bgmGain) {
      const target = this.bgmMuted ? 0 : (this.BGM_VOL || 0.68);
      this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
    }
  }

  _midiToHz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Lush Wide Stereo Pad Chords (alternating Left/Right voice spread + subtle stereo chorus detune!)
  _playWarmPadChord(time, midiNotes, dur, vol = 0.085) {
    if (!this.ctx || !this.bgmGain) return;
    const count = midiNotes.length;
    midiNotes.forEach((m, idx) => {
      const freq = this._midiToHz(m);
      const pan = count <= 1 ? 0 : (-0.52 + (idx / Math.max(1, count - 1)) * 1.04);
      const oscL = this.ctx.createOscillator();
      const oscR = this.ctx.createOscillator();
      const gL = this.ctx.createGain();
      const gR = this.ctx.createGain();

      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(freq * 0.9986, time);
      oscR.type = 'triangle';
      oscR.frequency.setValueAtTime(freq * 1.0018, time);

      const voiceVol = vol / Math.max(1, Math.sqrt(count));
      gL.gain.setValueAtTime(0.0001, time);
      gL.gain.linearRampToValueAtTime(voiceVol, time + 0.13);
      gL.gain.exponentialRampToValueAtTime(0.0005, time + dur);

      gR.gain.setValueAtTime(0.0001, time);
      gR.gain.linearRampToValueAtTime(voiceVol * 0.36, time + 0.16);
      gR.gain.exponentialRampToValueAtTime(0.0005, time + dur);

      oscL.connect(gL);
      oscR.connect(gR);
      this._connectStereo(gL, pan);
      this._connectStereo(gR, -pan * 0.7);
      oscL.start(time);
      oscR.start(time);
      oscL.stop(time + dur + 0.05);
      oscR.stop(time + dur + 0.05);
    });
  }

  // Soft wooden kalimba / acoustic nylon evening pluck in Stereo!
  _playCozyPluck(time, midi, dur = 1.15, vol = 0.15, pan = 0) {
    if (!this.ctx || !this.bgmGain || !midi) return;
    const freq = this._midiToHz(midi);
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const og = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, time);

    og.gain.setValueAtTime(vol * 0.28, time);
    og.gain.exponentialRampToValueAtTime(0.0004, time + Math.min(0.28, dur * 0.35));

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0005, time + dur);

    osc.connect(g);
    overtone.connect(og);
    this._connectStereo(g, pan);
    this._connectStereo(og, -pan * 0.6);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + dur + 0.04);
    overtone.stop(time + Math.min(0.32, dur));
  }

  // Shimmering iconic Stereo Music-Box / Celesta Bell (for New Year / Holiday Auld Lang Syne theme!)
  _playMusicBoxBell(time, midi, dur = 1.45, vol = 0.155, pan = 0) {
    if (!this.ctx || !this.bgmGain || !midi) return;
    const freq = this._midiToHz(midi);
    const f1 = this.ctx.createOscillator();
    const f2 = this.ctx.createOscillator();
    const f3 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    const g3 = this.ctx.createGain();

    f1.type = 'sine'; f1.frequency.setValueAtTime(freq, time);
    f2.type = 'sine'; f2.frequency.setValueAtTime(freq * 2.0, time);
    f3.type = 'sine'; f3.frequency.setValueAtTime(freq * 3.005, time);

    g1.gain.setValueAtTime(0.0001, time);
    g1.gain.linearRampToValueAtTime(vol, time + 0.008);
    g1.gain.exponentialRampToValueAtTime(0.0004, time + dur);

    g2.gain.setValueAtTime(0.0001, time);
    g2.gain.linearRampToValueAtTime(vol * 0.30, time + 0.006);
    g2.gain.exponentialRampToValueAtTime(0.0004, time + dur * 0.48);

    g3.gain.setValueAtTime(0.0001, time);
    g3.gain.linearRampToValueAtTime(vol * 0.11, time + 0.004);
    g3.gain.exponentialRampToValueAtTime(0.0004, time + 0.18);

    f1.connect(g1); this._connectStereo(g1, pan);
    f2.connect(g2); this._connectStereo(g2, Math.max(-0.85, Math.min(0.85, pan + 0.32)));
    f3.connect(g3); this._connectStereo(g3, Math.max(-0.85, Math.min(0.85, -pan - 0.32)));

    f1.start(time); f2.start(time); f3.start(time);
    f1.stop(time + dur + 0.05);
    f2.stop(time + dur * 0.52 + 0.04);
    f3.stop(time + 0.22);
  }

  _playSoftBass(time, midi, dur = 1.6, vol = 0.095) {
    if (!this.ctx || !this.bgmGain || !midi) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this._midiToHz(midi), time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.045);
    g.gain.exponentialRampToValueAtTime(0.0005, time + dur);
    osc.connect(g);
    this._connectStereo(g, 0);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  _ensureBgmScheduler() {
    if (this.bgmRunning || !this.ctx) return;
    this.bgmRunning = true;
    this.bgmNextTime = this.ctx.currentTime + 0.15;

    // TRACK 1: "SENJA KAKI LIMA" — Cozy Iconic Nusantara Lo-Fi Acoustic (64 eighth-note steps = 8 bars in F Maj / Pentatonic!)
    const cozyChords = [
      [53, 57, 60, 64], // Fmaj7
      [52, 55, 59, 62], // Em7
      [50, 53, 57, 60, 64], // Dm9
      [48, 52, 55, 57, 62], // C6/9
      [46, 50, 53, 57], // Bbmaj7
      [45, 52, 55, 60], // Am7
      [43, 50, 53, 57], // Gm7
      [48, 53, 55, 60]  // Csus4 -> resolve to Fmaj7!
    ];
    const cozyBass = [41, 40, 38, 36, 34, 33, 31, 36];
    // Memorable, warm, breathing acoustic motif (null = peaceful rest!)
    const cozyLead = [
      // Bar 0 (Fmaj7)
      69, null, 72, null, 74, null, 72, 69,
      // Bar 1 (Em7)
      67, null, null, 69, 67, null, 64, null,
      // Bar 2 (Dm9)
      65, null, 69, null, 72, null, 69, 65,
      // Bar 3 (C6/9)
      67, null, null, 64, 62, null, 60, null,
      // Bar 4 (Bbmaj7)
      69, null, 70, null, 74, null, 72, 70,
      // Bar 5 (Am7)
      69, null, 72, null, 69, null, 67, null,
      // Bar 6 (Gm7)
      65, null, 67, 69, 72, null, 69, null,
      // Bar 7 (Csus4)
      67, null, null, 65, 64, null, 60, null
    ];

    // TRACK 2: "AULD LANG SYNE" — Iconic Warm New Year Music-Box & Strings (64 eighth-note steps = 8 bars in F Major!)
    const nyChords = [
      [53, 57, 60, 65], // F
      [48, 55, 58, 64], // C7
      [50, 53, 57, 62], // Dm
      [46, 53, 58, 62], // Bb
      [53, 57, 60, 65], // F
      [48, 55, 60, 64], // C
      [50, 53, 57, 60], // Dm7
      [53, 57, 60, 65]  // F (Home!)
    ];
    const nyBass = [41, 36, 38, 34, 41, 36, 38, 41];
    // Iconic Auld Lang Syne melody (Verse + Chorus hook!)
    const nyLead = [
      // Bar 0: (pickup C5) F5.. F5 F5 A5
      60, null, 65, null, null, 65, 65, 69,
      // Bar 1: G5.. F5 G5 A5
      67, null, null, 65, 67, null, 69, null,
      // Bar 2: F5.. F5 A5 C6
      65, null, null, 65, 69, null, 72, null,
      // Bar 3: D6...... (hold + C6 pickup!)
      74, null, null, null, null, null, 74, null,
      // Bar 4: C6.. A5 A5 F5
      72, null, null, 69, 69, null, 65, null,
      // Bar 5: G5.. F5 G5 A5
      67, null, null, 65, 67, null, 69, null,
      // Bar 6: F5.. D5 D5 C5
      65, null, null, 62, 62, null, 60, null,
      // Bar 7: F5...... (warm resolve + shimmer!)
      65, null, null, null, null, null, null, null
    ];

    const scheduleAhead = () => {
      if (!this.ctx || !this.bgmRunning) return;
      if (this.ctx.state !== 'running') return;
      const lookahead = this.ctx.currentTime + 0.34;
      if (this.bgmNextTime < this.ctx.currentTime - 0.2) {
        this.bgmNextTime = this.ctx.currentTime + 0.06;
      }

      while (this.bgmNextTime < lookahead) {
        const isNY = this.bgmMode === 'newyear';
        const stepDur = isNY ? 0.41 : 0.44; // ~73 BPM NYE / ~68 BPM Cozy Nusantara!
        const step = this.bgmStep % 64;
        const bar = Math.floor(step / 8);
        const sub = step % 8;
        const t = this.bgmNextTime;

        if (!this.muted && !this.bgmMuted) {
          const swayPan = Math.sin(step * 0.42) * 0.36;
          if (isNY) {
            if (sub === 0) {
              this._playWarmPadChord(t, nyChords[bar], stepDur * 7.8, 0.062);
              this._playSoftBass(t, nyBass[bar], stepDur * 4.2, 0.068);
              // Wide stereo sleigh/chime harmonic sparkle on Left & Right channels!
              this._playMusicBoxBell(t + 0.015, nyChords[bar][3] + 12, stepDur * 3.8, 0.042, -0.68);
              this._playMusicBoxBell(t + 0.045, nyChords[bar][2] + 12, stepDur * 3.4, 0.038, 0.68);
            } else if (sub === 4) {
              this._playSoftBass(t, nyBass[bar] + 7, stepDur * 3.4, 0.048);
            }
            const note = nyLead[step];
            if (note) {
              // Dual stereo lead + soft counter-octave shimmer on opposite speaker!
              this._playMusicBoxBell(t, note + 12, stepDur * 3.2, 0.118, swayPan);
              this._playMusicBoxBell(t + 0.025, note, stepDur * 2.6, 0.056, -swayPan * 0.85);
            }
          } else {
            if (sub === 0) {
              this._playWarmPadChord(t, cozyChords[bar], stepDur * 7.8, 0.065);
              this._playSoftBass(t, cozyBass[bar], stepDur * 4.4, 0.068);
            } else if (sub === 4) {
              this._playWarmPadChord(t, cozyChords[bar].slice(1), stepDur * 3.2, 0.034);
            }
            const note = cozyLead[step];
            if (note) {
              this._playCozyPluck(t, note, stepDur * 2.6, 0.115, swayPan);
              if (sub === 0 || sub === 4) {
                this._playCozyPluck(t + 0.03, note - 12, stepDur * 2.2, 0.042, -swayPan);
              }
            }
          }
        }

        this.bgmNextTime += stepDur;
        this.bgmStep = (this.bgmStep + 1) % 64;
      }
    };

    this.bgmTimer = setInterval(scheduleAhead, 150);
  }

  _startAmbientLoops() {
    if (!this.ctx || !this.noiseBuffer) return;

    // 1. Hot aluminum/zinc griddle sizzle bed (scales with plate temperature & meat on plate)
    const sizzleSrc = this.ctx.createBufferSource();
    sizzleSrc.buffer = this.noiseBuffer;
    sizzleSrc.loop = true;
    const sizzleBP = this.ctx.createBiquadFilter();
    sizzleBP.type = 'bandpass';
    sizzleBP.frequency.value = 4800;
    sizzleBP.Q.value = 1.1;
    this.sizzleGain = this.ctx.createGain();
    this.sizzleGain.gain.value = 0.0;
    sizzleSrc.connect(sizzleBP);
    sizzleBP.connect(this.sizzleGain);
    this.sizzleGain.connect(this.master);
    sizzleSrc.start();

    // 2. LPG Gas burner low rushing hiss (scales with flame level 0..3)
    const flameSrc = this.ctx.createBufferSource();
    flameSrc.buffer = this.noiseBuffer;
    flameSrc.loop = true;
    const flameLP = this.ctx.createBiquadFilter();
    flameLP.type = 'bandpass';
    flameLP.frequency.value = 520;
    flameLP.Q.value = 0.9;
    this.flameGain = this.ctx.createGain();
    this.flameGain.gain.value = 0.0;
    flameSrc.connect(flameLP);
    flameLP.connect(this.flameGain);
    this.flameGain.connect(this.master);
    flameSrc.start();

    // 3. Rain on corrugated zinc cart roof (muffled when glass window closed!)
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = this.noiseBuffer;
    rainSrc.loop = true;
    this.rainFilter = this.ctx.createBiquadFilter();
    this.rainFilter.type = 'lowpass';
    this.rainFilter.frequency.value = 1800;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.0;
    rainSrc.connect(this.rainFilter);
    this.rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.master);
    rainSrc.start();

    // 4. Cozy Indonesian Evening Street Breeze Bed (subtle outdoor life, muffled when sliding glass closes!)
    const breezeSrc = this.ctx.createBufferSource();
    breezeSrc.buffer = this.noiseBuffer;
    breezeSrc.loop = true;
    this.breezeFilter = this.ctx.createBiquadFilter();
    this.breezeFilter.type = 'bandpass';
    this.breezeFilter.frequency.value = 420;
    this.breezeFilter.Q.value = 0.7;
    this.breezeGain = this.ctx.createGain();
    this.breezeGain.gain.value = 0.0;
    breezeSrc.connect(this.breezeFilter);
    this.breezeFilter.connect(this.breezeGain);
    this.breezeGain.connect(this.master);
    breezeSrc.start();
  }

  setMuted(flag) {
    this.muted = !!flag;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : (this.MASTER_VOL || 1.45), this.ctx.currentTime, 0.03);
    }
  }

  updateAmbience(plateTemp, hasMeatOnPlate, flameLevel, isRaining, glassOpenRatio, isPlaying, wokOilPct = 80) {
    if (!this.ctx || !this.sizzleGain || !this.rainGain || !this.flameGain) return;
    const now = this.ctx.currentTime;

    const heatFactor = Math.max(0, Math.min(2.1, (plateTemp - 55) / 95));
    const oilRichness = 0.35 + Math.max(0, Math.min(1, wokOilPct / 100)) * 0.65;
    const sizzleVol = isPlaying && hasMeatOnPlate ? heatFactor * oilRichness * 0.068 : (isPlaying ? heatFactor * oilRichness * 0.016 : 0);
    this.sizzleGain.gain.setTargetAtTime(sizzleVol, now, 0.2);

    const flameVol = isPlaying && flameLevel > 0 ? 0.014 + Math.min(6, flameLevel) * 0.011 : 0;
    this.flameGain.gain.setTargetAtTime(flameVol, now, 0.15);

    // Rain sounds clearer when sliding glass is open, cozy muffled when closed!
    const rainVol = isPlaying && isRaining ? (0.062 + glassOpenRatio * 0.052) : 0;
    this.rainGain.gain.setTargetAtTime(rainVol, now, 0.35);
    if (this.rainFilter) {
      this.rainFilter.frequency.setTargetAtTime(1150 + glassOpenRatio * 1400, now, 0.25);
    }
    if (this.breezeGain) {
      const breezeVol = isPlaying && !isRaining ? (0.008 + glassOpenRatio * 0.012) : 0;
      this.breezeGain.gain.setTargetAtTime(breezeVol, now, 0.4);
    }
  }

  // ASMR: Dual Cleavers alternating on hot aluminum/zinc griddle ("TAK-TAK-TAK!")
  playDualCleaverChop(handSide = 0, comboStep = 0) {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Slight tonal difference between left cleaver and right cleaver!
    const sideTone = handSide === 0 ? 0.96 : 1.07;
    const pitch = sideTone * (0.95 + Math.random() * 0.1 + Math.min(comboStep * 0.008, 0.08));

    // 1. Metallic zinc sheet thump + resonance
    const plateOsc = this.ctx.createOscillator();
    const plateGain = this.ctx.createGain();
    plateOsc.type = 'triangle';
    plateOsc.frequency.setValueAtTime(265 * pitch, now);
    plateOsc.frequency.exponentialRampToValueAtTime(98, now + 0.055);
    plateGain.gain.setValueAtTime(0.36, now);
    plateGain.gain.exponentialRampToValueAtTime(0.001, now + 0.068);
    plateOsc.connect(plateGain);
    plateGain.connect(this.master);
    plateOsc.start(now);
    plateOsc.stop(now + 0.075);

    // 2. Crisp steel-on-aluminum clack + juicy meat chop snap
    const snapSrc = this.ctx.createBufferSource();
    snapSrc.buffer = this.noiseBuffer;
    const snapBP = this.ctx.createBiquadFilter();
    snapBP.type = 'bandpass';
    snapBP.frequency.value = 1850 * pitch;
    snapBP.Q.value = 2.4;
    const snapGain = this.ctx.createGain();
    snapGain.gain.setValueAtTime(0.32, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
    snapSrc.connect(snapBP);
    snapBP.connect(snapGain);
    snapGain.connect(this.master);
    snapSrc.start(now, Math.random() * 0.7, 0.05);

    // 3. Twin steel blade ring harmonic
    const ringOsc = this.ctx.createOscillator();
    const ringGain = this.ctx.createGain();
    ringOsc.type = 'sine';
    ringOsc.frequency.setValueAtTime(3100 * pitch, now);
    ringGain.gain.setValueAtTime(0.045, now);
    ringGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.05);
    ringOsc.connect(ringGain);
    ringGain.connect(this.master);
    ringOsc.start(now);
    ringOsc.stop(now + 0.055);
  }

  // ASMR: LPG stove knob click + gas flame ignition whoosh
  playStoveKnob(newLevel) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // Mechanical piezo click
    const clickOsc = this.ctx.createOscillator();
    const clickG = this.ctx.createGain();
    clickOsc.type = 'square';
    clickOsc.frequency.setValueAtTime(950, now);
    clickOsc.frequency.exponentialRampToValueAtTime(220, now + 0.025);
    clickG.gain.setValueAtTime(0.18, now);
    clickG.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    clickOsc.connect(clickG);
    clickG.connect(this.master);
    clickOsc.start(now);
    clickOsc.stop(now + 0.035);

    // Gas ignition WHOOSH when turning flame up
    if (newLevel > 0 && this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(400 + Math.min(6, newLevel) * 115, now + 0.02);
      bp.frequency.exponentialRampToValueAtTime(180, now + 0.24);
      bp.Q.value = 1.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now + 0.02);
      g.gain.linearRampToValueAtTime(0.14 + newLevel * 0.05, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now + 0.02, Math.random() * 0.5, 0.28);
    }
  }

  // ASMR: Sliding glass window on aluminum track ("SSSHHH-KLAK!")
  playGlassSlide(opening = true) {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(opening ? 1500 : 2100, now);
    bp.frequency.linearRampToValueAtTime(opening ? 2300 : 1300, now + 0.18);
    bp.Q.value = 3.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.20);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(now, Math.random() * 0.5, 0.22);

    // Subtle glass latch clack at end
    const clack = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    clack.type = 'triangle';
    clack.frequency.setValueAtTime(opening ? 580 : 420, now + 0.16);
    clack.frequency.exponentialRampToValueAtTime(160, now + 0.20);
    cg.gain.setValueAtTime(0.12, now + 0.16);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    clack.connect(cg);
    cg.connect(this.master);
    clack.start(now + 0.16);
    clack.stop(now + 0.22);
  }

  playBreadSlice() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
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

  playSizzleBoost(intensity = 1) {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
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

  playLiquidPour() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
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
    this.playSizzleBoost(0.55);
  }

  playSpiceSprinkle() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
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

  playVeggieGrab() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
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
    this.playSizzleBoost(0.4);
  }

  playPaperWrap() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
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

  playPlasticBag() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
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

  playPayment(isQRIS = false, isHot = true) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    if (isQRIS) {
      const notes = isHot ? [880, 1174.66, 1567.98] : [783.99, 1046.5];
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

  // Distinctive crisp DANA QRIS payment received chime!
  playDanaQris() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [987.77, 1318.51, 1567.98].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      g.gain.setValueAtTime(0.001, now + i * 0.075);
      g.gain.linearRampToValueAtTime(0.20, now + i * 0.075 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.24);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.26);
    });
  }

  // Cart light switch crisp click ("CETEK!")
  playSwitchClick() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.022);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  // Quick meal / drink refreshment sound
  playEatMeal() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    [0, 0.14, 0.28].forEach((offset) => {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1800;
      bp.Q.value = 1.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(0.18, now + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now + offset, Math.random() * 0.5, 0.1);
    });
  }

  // Indonesian prepaid meter low-kWh beep ("TIT-TIT!")
  playTokenBeep() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.18].forEach((offset) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2850, now + offset);
      g.gain.setValueAtTime(0.08, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + offset);
      osc.stop(now + offset + 0.1);
    });
  }

  // New Year 2027 distant celebratory firework boom + crackle!
  playFirework() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.24);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.3);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2600, now + 0.03);
    bp.frequency.exponentialRampToValueAtTime(900, now + 0.36);
    bp.Q.value = 1.4;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.001, now + 0.02);
    ng.gain.linearRampToValueAtTime(0.11, now + 0.06);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.master);
    src.start(now + 0.02, Math.random() * 0.6, 0.4);
  }

  // Scraping / cleaning the hot aluminum zinc griddle
  playScrapeClean() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    [0, 0.11].forEach((off) => {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2200, now + off);
      bp.frequency.linearRampToValueAtTime(3400, now + off + 0.08);
      bp.Q.value = 3.0;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(0.14, now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.09);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now + off, Math.random() * 0.5, 0.1);
    });
  }

  // Refreshing iced tea / drink scoop & clink
  playDrinkServe() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    this.playLiquidPour();
    [1850, 2450].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.06 + i * 0.05);
      g.gain.setValueAtTime(0.08, now + 0.06 + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15 + i * 0.05);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + 0.06 + i * 0.05);
      osc.stop(now + 0.17 + i * 0.05);
    });
  }

  // ==================== AUTHENTIC MARTABAK TELOR ASMR SOUNDS ====================
  // 1. Banting-Putar Kulit Adonan ("PLAK-WUSH!" oily dough slap & spin)
  playDoughSlap(step = 0) {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const pitch = 0.94 + Math.min(step * 0.05, 0.25) + Math.random() * 0.06;
    const thump = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(195 * pitch, now);
    thump.frequency.exponentialRampToValueAtTime(68, now + 0.075);
    tg.gain.setValueAtTime(0.32, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    thump.connect(tg); tg.connect(this.master);
    thump.start(now); thump.stop(now + 0.09);

    const slap = this.ctx.createBufferSource();
    slap.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1150 * pitch; bp.Q.value = 1.6;
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.24, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    slap.connect(bp); bp.connect(sg); sg.connect(this.master);
    slap.start(now, Math.random() * 0.5, 0.08);
  }

  // 2. Pecah Telur ("KRAK-PLOP!")
  playEggCrack() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass'; hp.frequency.value = 3400; hp.Q.value = 2.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.26, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    src.connect(hp); hp.connect(g); g.connect(this.master);
    src.start(now, Math.random() * 0.4, 0.04);

    const plop = this.ctx.createOscillator();
    const pg = this.ctx.createGain();
    plop.type = 'sine';
    plop.frequency.setValueAtTime(320, now + 0.04);
    plop.frequency.exponentialRampToValueAtTime(520, now + 0.095);
    pg.gain.setValueAtTime(0.14, now + 0.04);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    plop.connect(pg); pg.connect(this.master);
    plop.start(now + 0.04); plop.stop(now + 0.12);
  }

  // 3. Kocok Telur di Gelas Stainless ("KLOTOK-KLOTOK-KLOTOK!" signature Abang Martabak sound!)
  playCupWhisk(step = 0) {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    [0, 0.055, 0.11].forEach((off, idx) => {
      const f = (1650 + (step % 3) * 140 + idx * 110) * (0.96 + Math.random() * 0.08);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + off);
      osc.frequency.exponentialRampToValueAtTime(f * 0.58, now + off + 0.032);
      g.gain.setValueAtTime(0.19, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.038);
      osc.connect(g); g.connect(this.master);
      osc.start(now + off); osc.stop(now + off + 0.042);

      const ring = this.ctx.createOscillator();
      const rg = this.ctx.createGain();
      ring.type = 'sine';
      ring.frequency.setValueAtTime(3650 + idx * 200, now + off);
      rg.gain.setValueAtTime(0.05, now + off);
      rg.gain.exponentialRampToValueAtTime(0.0005, now + off + 0.03);
      ring.connect(rg); rg.connect(this.master);
      ring.start(now + off); ring.stop(now + off + 0.035);
    });
  }

  // 4. Siram Minyak Panas / Tuang Telur ke Wajan ("CSSSSSHHH!")
  playOilSplash(intensity = 1.0) {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(4600, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + 0.28);
    bp.Q.value = 0.9;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24 * intensity, now + 0.035);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
    src.connect(bp); bp.connect(g); g.connect(this.master);
    src.start(now, Math.random() * 0.4, 0.32);
  }

  // 5. Lipat 4 Sisi Amplop / Balik Martabak di Wajan
  playMartabakFlip() {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    this.playScrapeClean();
    setTimeout(() => this.playOilSplash(0.85), 65);
  }

  // 6. Potong Martabak Krispi Pakai Kape ("KRESS! KRESS!" ultra-crispy flaky crunch!)
  playMartabakCut(step = 0) {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const p = 0.95 + (step % 3) * 0.06;
    // Crispy pastry shatter burst
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3600 * p, now);
    bp.frequency.linearRampToValueAtTime(1750, now + 0.095);
    bp.Q.value = 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.36, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    src.connect(bp); bp.connect(g); g.connect(this.master);
    src.start(now, Math.random() * 0.5, 0.12);

    // Kape metal blade hits wooden cutting board
    const thud = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(220 * p, now + 0.03);
    thud.frequency.exponentialRampToValueAtTime(85, now + 0.09);
    tg.gain.setValueAtTime(0.28, now + 0.03);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.10);
    thud.connect(tg); tg.connect(this.master);
    thud.start(now + 0.03); thud.stop(now + 0.11);
  }
}

export const sound = new SoundEngine();
