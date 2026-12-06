// Procedural Web Audio API Soundscape for Baker–Porter Station
// Inspired by Myst & Riven: louder, richer, spatially-faded signals across the halls —
// shortwave radio broadcasts, reel-to-reel taped lectures, bulkhead warning chimes,
// Riemannian prime-ratio alien pulses, pipe-organ resonance, telegraph relays,
// glass harmonica overtones, hydraulic hull pumps, and tactile mechanical feedback.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = false;
    this.muted = false;
    this.orbGain = null;
    this.stepTimer = 0;
    this.clockTimer = 0;
    this.steamTimer = 4.0;
    this.hullGroanTimer = 14.0;

    // Spatial signal channel gains
    this.gains = {};
    this.buses = {};
    this.signalTimers = {
      radio: 0.3,
      radio_bach: 0.05,
      radio_modern: 0.05,
      radio_ambient: 0.05,
      radio_ebs: 0.05,
      lecture: 0.25,
      warning: 1.8,
      riemann: 1.4,
      organ: 0.9,
      telegraph: 0.4,
      harmonica: 0.6,
      hydraulic: 1.0,
    };
    this.morseIdx = 0;
    this.bachStep = 0;
    this.bachFugueIdx = 0;
    this.modernStep = 0;
    this.ambientStep = 0;
    this.ebsStep = 0;
    this._ebsSpeaking = false;
    this._ebsLastProx = 0;
    this.harmonicBoost = 0; // increases as visitor activates Station Harmonic Relays!
    this.ionClarity = 0; // 0..1 while W3VC Gaiasphere Carrier Lock suppresses Riemannian static
    this.sharedNoiseBuf = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
    } catch (_) {
      return;
    }
    this.sharedNoiseBuf = this._makeNoiseBuffer(2);

    // Gentle mastering compressor so louder overlapping spatial cues stay clean and warm
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.01;
    comp.release.value = 0.2;
    comp.connect(this.ctx.destination);

    this.master = this.ctx.createGain();
    this.master.gain.value = 0.68;
    this.master.connect(comp);
    this.enabled = true;

    this._startShipAmbience();
    this._startOrbChoir();
    this._startSpatialChannels();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this._stopEbsSpeech();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.68, this.ctx.currentTime, 0.08);
    }
    return this.muted;
  }

  setHarmonicCount(n) {
    this.harmonicBoost = Math.min(4, Math.max(0, n));
  }

  setIonosphericClarity(v) {
    this.ionClarity = Math.max(0, Math.min(1, Number(v) || 0));
  }

  _makeNoiseBuffer(seconds = 2) {
    const len = this.ctx.sampleRate * seconds;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  _startShipAmbience() {
    const ctx = this.ctx;
    const ambGain = ctx.createGain();
    ambGain.gain.value = 0.16;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 190;
    filter.connect(ambGain);
    ambGain.connect(this.master);

    [55, 82.41, 110.2].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.55 : 0.22;
      osc.connect(g);
      g.connect(filter);
      osc.start();
    });

    // Subtle air-circulation room tone
    const bufLen = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufLen; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      data[i] = last * 3.0;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 340;
    bp.Q.value = 1.6;
    const nGain = ctx.createGain();
    nGain.gain.value = 0.075;
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.master);
    noise.start();
  }

  _startOrbChoir() {
    const ctx = this.ctx;
    this.orbGain = ctx.createGain();
    this.orbGain.gain.value = 0.0;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1650;
    lp.connect(this.orbGain);
    this.orbGain.connect(this.master);

    const freqs = [146.83, 220.0, 293.66, 369.99, 554.37, 659.25];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = 0.20 / (1 + idx * 0.22);

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.16 + idx * 0.06;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 1.3 + idx * 0.45;
      lfo.connect(lfoG);
      lfoG.connect(osc.frequency);
      lfo.start();

      osc.connect(g);
      g.connect(lp);
      osc.start();
    });
  }

  _startSpatialChannels() {
    const ctx = this.ctx;
    const noiseBuf = this.sharedNoiseBuf || this._makeNoiseBuffer(2);

    const makeChannel = (name, filterType, freq, q) => {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(this.master);
      this.gains[name] = g;
      if (filterType) {
        const flt = ctx.createBiquadFilter();
        flt.type = filterType;
        flt.frequency.value = freq;
        flt.Q.value = q;
        flt.connect(g);
        this.buses[name] = flt;
      } else {
        this.buses[name] = g;
      }
    };

    // 1. Shortwave Radio Broadcasts (WRCT / W3VC static + drifting carrier + voice/Morse)
    makeChannel('radio', 'bandpass', 1420, 2.0);
    const rStatic = ctx.createBufferSource();
    rStatic.buffer = noiseBuf;
    rStatic.loop = true;
    const rStaticG = ctx.createGain();
    rStaticG.gain.value = 0.20;
    rStatic.connect(rStaticG);
    rStaticG.connect(this.buses.radio);
    rStatic.start();

    const rCarrier = ctx.createOscillator();
    rCarrier.type = 'sine';
    rCarrier.frequency.value = 1040;
    const rLfo = ctx.createOscillator();
    rLfo.frequency.value = 0.19;
    const rLfoG = ctx.createGain();
    rLfoG.gain.value = 180;
    rLfo.connect(rLfoG);
    rLfoG.connect(rCarrier.frequency);
    const rCarG = ctx.createGain();
    rCarG.gain.value = 0.055;
    rCarrier.connect(rCarG);
    rCarG.connect(this.buses.radio);
    rCarrier.start();
    rLfo.start();

    // 1b. WRCT Early-Computer J. S. Bach Fugue Anthology (warm vintage cabinet lowpass + faint tube hiss)
    makeChannel('radio_bach', 'lowpass', 2850, 0.9);
    const bStatic = ctx.createBufferSource();
    bStatic.buffer = noiseBuf;
    bStatic.loop = true;
    const bStaticG = ctx.createGain();
    bStaticG.gain.value = 0.020;
    bStatic.connect(bStaticG);
    bStaticG.connect(this.buses.radio_bach);
    bStatic.start();

    // 1c. WRCT Modern Modular / Synthwave Arpeggiator Channel (clean stereo-feel analog lowpass + faint tape floor)
    makeChannel('radio_modern', 'lowpass', 4200, 0.85);
    const mStatic = ctx.createBufferSource();
    mStatic.buffer = noiseBuf;
    mStatic.loop = true;
    const mStaticG = ctx.createGain();
    mStaticG.gain.value = 0.010;
    mStatic.connect(mStaticG);
    mStaticG.connect(this.buses.radio_modern);
    mStatic.start();

    // 1d. CMU Computer Music Lab Generative FM-Bell & Pad Ambient Channel
    makeChannel('radio_ambient', 'lowpass', 5200, 0.7);
    const aStatic = ctx.createBufferSource();
    aStatic.buffer = noiseBuf;
    aStatic.loop = true;
    const aStaticG = ctx.createGain();
    aStaticG.gain.value = 0.007;
    aStatic.connect(aStaticG);
    aStaticG.connect(this.buses.radio_ambient);
    aStatic.start();

    // 1e. Synthesized Emergency Broadcast System (clear 3400 Hz AM voice lowpass + light carrier static)
    makeChannel('radio_ebs', 'lowpass', 3400, 0.7);
    const eStatic = ctx.createBufferSource();
    eStatic.buffer = noiseBuf;
    eStatic.loop = true;
    const eStaticG = ctx.createGain();
    eStaticG.gain.value = 0.032;
    eStatic.connect(eStaticG);
    eStaticG.connect(this.buses.radio_ebs);
    eStatic.start();

    // 2. Reel-to-Reel Tape-Recorded Lectures (warm hiss + formant vocal cadence)
    makeChannel('lecture', 'bandpass', 820, 1.4);
    const lHiss = ctx.createBufferSource();
    lHiss.buffer = noiseBuf;
    lHiss.loop = true;
    const lHissG = ctx.createGain();
    lHissG.gain.value = 0.10;
    lHiss.connect(lHissG);
    lHissG.connect(this.buses.lecture);
    lHiss.start();

    // 3-8. Bulkhead warnings, Riemannian pulses, Pipe Organ, Telegraph, Glass Harmonica, Hydraulics
    makeChannel('warning', null, 0, 0);
    makeChannel('riemann', null, 0, 0);
    makeChannel('organ', 'lowpass', 1200, 0.8);
    makeChannel('telegraph', 'bandpass', 2400, 1.8);
    makeChannel('harmonica', 'lowpass', 2800, 0.7);
    makeChannel('hydraulic', 'lowpass', 360, 1.0);
  }

  _playFormantSyllable(bus, basePitch, duration, vol) {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createOscillator();
    src.type = 'sawtooth';
    src.frequency.setValueAtTime(basePitch, t);
    src.frequency.linearRampToValueAtTime(basePitch * (0.86 + Math.random() * 0.28), t + duration);

    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = 380 + Math.random() * 540;
    f1.Q.value = 5.0;

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.value = 1100 + Math.random() * 1050;
    f2.Q.value = 6.0;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(vol, t + duration * 0.2);
    env.gain.exponentialRampToValueAtTime(0.001, t + duration);

    src.connect(f1);
    src.connect(f2);
    f1.connect(env);
    f2.connect(env);
    env.connect(bus);

    src.start(t);
    src.stop(t + duration + 0.02);
  }

  _midiFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  _initBachScore() {
    if (this._bachFugues) return;

    const expand = (seq, totalSteps) => {
      const grid = new Array(totalSteps).fill(null);
      let pos = 0;
      for (const [m, dur] of seq) {
        if (pos >= totalSteps) break;
        if (m > 0) grid[pos] = { midi: m, dur };
        pos += dur;
      }
      return grid;
    };

    const makeFugue = (name, stepDur, total, voices, v1, v2, v3) => ({
      name,
      stepDur,
      total,
      voices,
      tracks: [expand(v1, total), expand(v2, total), expand(v3, total)],
    });

    // 1. BWV 578 — "Little" Fugue in G Minor (3-voice exposition)
    const bwv578 = makeFugue(
      'BWV 578 · Little Fugue in G Minor',
      0.158,
      208,
      [
        { type: 'square',   gain: 0.085, detune: 0 },
        { type: 'sawtooth', gain: 0.068, detune: -3.5 },
        { type: 'square',   gain: 0.095, detune: 2.5 },
      ],
      [
        [67, 4], [74, 4], [70, 6], [69, 2],
        [67, 2], [70, 2], [69, 2], [67, 2], [66, 2], [69, 2], [62, 4],
        [67, 2], [62, 2], [69, 2], [62, 2], [70, 2], [69, 1], [67, 1], [69, 2], [62, 2],
        [67, 2], [62, 1], [67, 1], [69, 2], [62, 1], [69, 1], [70, 1], [69, 1], [67, 1], [69, 1], [66, 1], [67, 1], [69, 1], [66, 1],
        [67, 2], [69, 1], [70, 1], [72, 2], [74, 2], [72, 2], [70, 2], [69, 2], [67, 2],
        [66, 2], [67, 2], [69, 2], [73, 2], [74, 4], [67, 4],
        [69, 4], [70, 4], [64, 2], [67, 2], [65, 2], [64, 2],
        [65, 4], [73, 4], [74, 4], [67, 4],
        [65, 2], [64, 2], [65, 2], [67, 2], [69, 4], [67, 4],
        [70, 2], [69, 2], [70, 2], [74, 2], [74, 4], [72, 2], [70, 2],
        [69, 2], [70, 2], [72, 2], [70, 2], [69, 2], [66, 2], [67, 4],
        [70, 2], [67, 2], [72, 2], [69, 2], [74, 2], [72, 1], [70, 1], [72, 2], [69, 2],
        [70, 4], [69, 4], [71, 8],
      ],
      [
        [0, 16], [0, 16], [0, 16], [0, 16], [0, 16],
        [62, 4], [67, 4], [65, 6], [64, 2],
        [62, 2], [65, 2], [64, 2], [62, 2], [61, 2], [64, 2], [57, 4],
        [62, 2], [57, 2], [64, 2], [57, 2], [65, 2], [64, 1], [62, 1], [64, 2], [57, 2],
        [62, 2], [57, 1], [62, 1], [64, 2], [57, 1], [64, 1], [65, 1], [64, 1], [62, 1], [64, 1], [61, 1], [62, 1], [64, 1], [61, 1],
        [62, 2], [60, 2], [58, 2], [62, 2], [67, 4], [65, 2], [63, 2],
        [62, 2], [63, 2], [65, 2], [62, 2], [60, 2], [62, 2], [58, 4],
        [62, 4], [66, 4], [67, 4], [62, 4],
        [63, 4], [62, 4], [62, 8],
      ],
      [
        [0, 16], [0, 16], [0, 16], [0, 16], [0, 16],
        [0, 16], [0, 16], [0, 16], [0, 16],
        [55, 4], [62, 4], [58, 6], [57, 2],
        [55, 2], [58, 2], [57, 2], [55, 2], [54, 2], [57, 2], [50, 4],
        [55, 2], [50, 2], [57, 2], [50, 2], [58, 2], [57, 1], [55, 1], [57, 2], [50, 2],
        [51, 4], [50, 4], [43, 8],
      ]
    );

    // 2. BWV 847 — Well-Tempered Clavier I, Fugue No. 2 in C Minor (motoric 16th-note subject)
    const bwv847 = makeFugue(
      'BWV 847 · WTC I Fugue in C Minor',
      0.165,
      144,
      [
        { type: 'triangle', gain: 0.115, detune: 0 },
        { type: 'square',   gain: 0.072, detune: -2.0 },
        { type: 'sawtooth', gain: 0.082, detune: 3.0 },
      ],
      [
        // m.1–2: Tacet during Alto subject
        [0, 16], [0, 16],
        // m.3–4: Soprano Tonal Answer in G minor
        [0, 2], [79, 1], [78, 1], [79, 2], [72, 2], [75, 2], [79, 1], [78, 1], [79, 2], [81, 2],
        [74, 2], [79, 1], [78, 1], [79, 2], [81, 2], [72, 2], [74, 1], [75, 1], [74, 1], [72, 1], [70, 1], [69, 1],
        // m.5–6: Sequential episode
        [75, 1], [74, 1], [72, 1], [74, 1], [75, 1], [77, 1], [79, 1], [77, 1], [75, 1], [74, 1], [72, 1], [70, 1], [69, 1], [70, 1], [72, 1], [74, 1],
        [75, 2], [79, 2], [77, 2], [75, 2], [74, 2], [72, 2], [71, 2], [74, 2],
        // m.7–9: Countersubject over Bass entry + C minor cadence
        [72, 2], [75, 2], [74, 2], [72, 2], [71, 2], [74, 2], [79, 2], [77, 2],
        [75, 2], [74, 2], [72, 2], [75, 2], [74, 4], [72, 4],
        [75, 4], [74, 4], [72, 8],
      ],
      [
        // m.1–2: Alto Subject in C minor
        [0, 2], [72, 1], [71, 1], [72, 2], [67, 2], [68, 2], [72, 1], [71, 1], [72, 2], [74, 2],
        [67, 2], [72, 1], [71, 1], [72, 2], [74, 2], [65, 1], [67, 1], [68, 2], [67, 1], [65, 1], [63, 2],
        // m.3–4: Countersubject 1
        [63, 1], [62, 1], [60, 1], [62, 1], [63, 1], [65, 1], [67, 1], [65, 1], [63, 2], [67, 2], [66, 2], [69, 2],
        [67, 2], [65, 2], [63, 2], [62, 2], [63, 2], [65, 2], [62, 4],
        // m.5–6: Episode
        [67, 2], [68, 2], [67, 2], [65, 2], [63, 2], [62, 2], [60, 2], [62, 2],
        [63, 2], [67, 2], [65, 2], [63, 2], [62, 4], [67, 4],
        // m.7–9: Inner voice over Bass Subject
        [67, 2], [68, 2], [67, 2], [65, 2], [67, 2], [65, 2], [63, 2], [62, 2],
        [63, 2], [65, 2], [67, 2], [68, 2], [67, 4], [65, 4],
        [63, 4], [62, 4], [64, 8],
      ],
      [
        [0, 16], [0, 16], [0, 16], [0, 16], [0, 16], [0, 16],
        // m.7–9: Bass Subject entry in C minor!
        [0, 2], [60, 1], [59, 1], [60, 2], [55, 2], [56, 2], [60, 1], [59, 1], [60, 2], [62, 2],
        [55, 2], [60, 1], [59, 1], [60, 2], [62, 2], [53, 2], [55, 2], [56, 2], [55, 2],
        [53, 4], [55, 4], [48, 8],
      ]
    );

    // 3. BWV 846 — Well-Tempered Clavier I, Fugue No. 1 in C Major (stately stretto exposition)
    const bwv846 = makeFugue(
      'BWV 846 · WTC I Fugue in C Major',
      0.195,
      128,
      [
        { type: 'square',   gain: 0.078, detune: 1.5 },
        { type: 'triangle', gain: 0.112, detune: -1.5 },
        { type: 'square',   gain: 0.088, detune: 0 },
      ],
      [
        [0, 16], [0, 8],
        // Soprano Answer in G major
        [0, 2], [67, 2], [69, 2], [71, 2], [72, 3], [74, 1], [72, 1], [71, 1], [76, 2],
        [69, 2], [74, 2], [72, 2], [71, 1], [69, 1], [67, 2], [66, 2], [67, 2], [69, 2],
        [71, 2], [72, 2], [74, 2], [76, 2], [74, 2], [72, 2], [71, 2], [69, 2],
        // High C-major Stretto entry
        [72, 2], [74, 2], [76, 2], [77, 3], [79, 1], [77, 1], [76, 1], [81, 2],
        [74, 2], [79, 2], [77, 2], [76, 2], [74, 4], [72, 4],
        [74, 4], [71, 4], [72, 8],
      ],
      [
        // Alto Subject in C major
        [0, 2], [60, 2], [62, 2], [64, 2], [65, 3], [67, 1], [65, 1], [64, 1], [69, 2],
        [62, 2], [67, 2], [65, 2], [64, 1], [62, 1], [64, 2], [62, 2], [60, 2], [62, 2],
        [64, 2], [65, 2], [64, 2], [62, 2], [64, 2], [67, 2], [66, 2], [67, 2],
        [64, 2], [62, 2], [60, 2], [62, 2], [64, 4], [65, 4],
        [67, 2], [65, 2], [64, 2], [62, 2], [64, 2], [67, 2], [65, 2], [64, 2],
        [62, 2], [64, 2], [65, 2], [67, 2], [65, 4], [64, 4],
        [62, 4], [62, 4], [64, 8],
      ],
      [
        [0, 16], [0, 16], [0, 16], [0, 16],
        // Bass Subject entry in C major
        [0, 2], [48, 2], [50, 2], [52, 2], [53, 3], [55, 1], [53, 1], [52, 1], [57, 2],
        [50, 2], [55, 2], [53, 2], [52, 1], [50, 1], [52, 2], [53, 2], [55, 4],
        [53, 4], [55, 4], [48, 8],
      ]
    );

    // 4. BWV 542 — "Great" Fugue in G Minor (lively leaping organ subject)
    const bwv542 = makeFugue(
      'BWV 542 · Great Fugue in G Minor',
      0.148,
      144,
      [
        { type: 'sawtooth', gain: 0.075, detune: 2.5 },
        { type: 'square',   gain: 0.080, detune: -2.5 },
        { type: 'sawtooth', gain: 0.090, detune: 0 },
      ],
      [
        // Soprano Subject in G minor
        [0, 2], [67, 2], [74, 2], [70, 2], [69, 2], [67, 2], [70, 1], [69, 1], [67, 1], [66, 1],
        [69, 2], [62, 2], [67, 1], [62, 1], [69, 1], [62, 1], [70, 1], [69, 1], [67, 1], [69, 1], [66, 2], [62, 2],
        [67, 2], [70, 2], [74, 2], [72, 2], [70, 2], [69, 2], [67, 2], [66, 2],
        // Countersubject over Alto Answer in D minor
        [67, 2], [70, 2], [72, 2], [74, 2], [72, 2], [70, 2], [69, 2], [67, 2],
        [69, 2], [70, 2], [72, 2], [74, 2], [73, 2], [74, 2], [76, 2], [74, 2],
        [72, 2], [70, 2], [69, 2], [67, 2], [66, 2], [69, 2], [74, 4],
        // Upper counterpoint over Bass Subject + G-major Picardy cadence
        [74, 2], [72, 2], [70, 2], [69, 2], [70, 2], [74, 2], [72, 2], [70, 2],
        [69, 2], [67, 2], [66, 2], [67, 2], [69, 4], [70, 4],
        [72, 4], [69, 4], [71, 8],
      ],
      [
        [0, 16], [0, 16], [0, 16],
        // Alto Answer in D minor
        [0, 2], [62, 2], [69, 2], [65, 2], [64, 2], [62, 2], [65, 1], [64, 1], [62, 1], [61, 1],
        [64, 2], [57, 2], [62, 1], [57, 1], [64, 1], [57, 1], [65, 1], [64, 1], [62, 1], [64, 1], [61, 2], [57, 2],
        [62, 2], [65, 2], [69, 2], [67, 2], [65, 2], [64, 2], [62, 2], [61, 2],
        // Inner voice over Bass Subject
        [62, 2], [67, 2], [65, 2], [63, 2], [62, 2], [63, 2], [65, 2], [62, 2],
        [60, 2], [62, 2], [63, 2], [62, 2], [62, 4], [63, 4],
        [63, 4], [62, 4], [62, 8],
      ],
      [
        [0, 16], [0, 16], [0, 16], [0, 16], [0, 16], [0, 16],
        // Bass Pedal Subject in G minor
        [0, 2], [55, 2], [62, 2], [58, 2], [57, 2], [55, 2], [58, 1], [57, 1], [55, 1], [54, 1],
        [57, 2], [50, 2], [55, 2], [57, 2], [58, 2], [57, 2], [55, 2], [54, 2],
        [51, 4], [50, 4], [43, 8],
      ]
    );

    this._bachFugues = [bwv578, bwv847, bwv846, bwv542];
  }

  _stepBachFugue() {
    this._initBachScore();
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const fugue = this._bachFugues[this.bachFugueIdx % this._bachFugues.length];
    const idx = this.bachStep;
    this.bachStep++;

    // Brief tape-reel pause between fugues before advancing to the next Bach fugue!
    if (idx >= fugue.total) {
      this.bachStep = 0;
      this.bachFugueIdx = (this.bachFugueIdx + 1) % this._bachFugues.length;
      return 1.45;
    }

    const stepDur = fugue.stepDur;
    for (let v = 0; v < 3; v++) {
      const ev = fugue.tracks[v][idx];
      if (!ev) continue;
      const spec = fugue.voices[v];
      const noteDur = Math.max(0.08, ev.dur * stepDur * 0.84);
      const osc = ctx.createOscillator();
      osc.type = spec.type;
      osc.frequency.setValueAtTime(this._midiFreq(ev.midi), t);
      osc.detune.value = spec.detune;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0008, t);
      g.gain.linearRampToValueAtTime(spec.gain, t + 0.008);
      g.gain.setValueAtTime(spec.gain * 0.78, t + noteDur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0006, t + noteDur);

      osc.connect(g);
      g.connect(this.buses.radio_bach);
      osc.start(t);
      osc.stop(t + noteDur + 0.015);
    }

    return stepDur;
  }

  /**
   * 91.5 MHz · WRCT Modern Modular / Synthwave Arpeggiator:
   * 8-bar progression (Dm9 -> Bbmaj7 -> Fmaj9 -> Csus4 -> Gm9 -> Ebmaj7 -> Bbmaj9 -> A7sus4)
   * with resonant LFO-swept 16th-note arpeggio, warm chorused pads, sub-bass & soft 808 pulse.
   */
  _stepModernSynth() {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const bus = this.buses.radio_modern;
    const stepDur = 0.132; // ~114 BPM modern electronic pulse
    const s = this.modernStep++;
    const bar = Math.floor(s / 16) % 8;
    const sub = s % 16;

    const prog = [
      { bass: 38, pad: [50, 57, 60, 64], arp: [62, 65, 69, 72, 76, 72, 69, 65] }, // Dm9
      { bass: 34, pad: [46, 53, 57, 62], arp: [58, 62, 65, 69, 74, 69, 65, 62] }, // Bbmaj7
      { bass: 41, pad: [53, 57, 60, 67], arp: [60, 65, 69, 72, 79, 72, 69, 65] }, // Fmaj9
      { bass: 36, pad: [48, 55, 60, 65], arp: [60, 65, 67, 72, 77, 72, 67, 65] }, // Csus4
      { bass: 43, pad: [55, 58, 62, 65], arp: [67, 70, 74, 77, 81, 77, 74, 70] }, // Gm9
      { bass: 39, pad: [51, 55, 58, 62], arp: [63, 67, 70, 74, 79, 74, 70, 67] }, // Ebmaj7
      { bass: 34, pad: [46, 53, 58, 60], arp: [58, 62, 65, 72, 74, 72, 65, 62] }, // Bbadd9
      { bass: 33, pad: [45, 52, 57, 61], arp: [61, 64, 69, 73, 76, 73, 69, 64] }, // A7
    ][bar];

    // 1. Lush warm detuned pad chord at the start of every bar
    if (sub === 0) {
      const padDur = stepDur * 15.6;
      for (const midi of prog.pad) {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(this._midiFreq(midi), t);
        osc.detune.value = ((midi % 3) - 1) * 7.5;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(520, t);
        lp.frequency.linearRampToValueAtTime(1180, t + padDur * 0.45);
        lp.frequency.linearRampToValueAtTime(620, t + padDur);
        lp.Q.value = 1.4;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0005, t);
        g.gain.linearRampToValueAtTime(0.026, t + 0.28);
        g.gain.setValueAtTime(0.022, t + padDur - 0.35);
        g.gain.exponentialRampToValueAtTime(0.0005, t + padDur);
        osc.connect(lp);
        lp.connect(g);
        g.connect(bus);
        osc.start(t);
        osc.stop(t + padDur + 0.03);
      }
    }

    // 2. Pumping analog sub-bass on 8th-note syncopations
    if (sub === 0 || sub === 3 || sub === 6 || sub === 8 || sub === 11 || sub === 14) {
      const bNote = (sub === 14) ? prog.bass + 12 : prog.bass;
      const bDur = stepDur * (sub === 0 || sub === 8 ? 2.4 : 1.5);
      const bOsc = ctx.createOscillator();
      bOsc.type = 'triangle';
      bOsc.frequency.setValueAtTime(this._midiFreq(bNote), t);
      const bG = ctx.createGain();
      bG.gain.setValueAtTime(0.001, t);
      bG.gain.linearRampToValueAtTime(0.11, t + 0.010);
      bG.gain.exponentialRampToValueAtTime(0.0008, t + bDur);
      bOsc.connect(bG);
      bG.connect(bus);
      bOsc.start(t);
      bOsc.stop(t + bDur + 0.02);
    }

    // 3. Sparkling resonant LFO-swept 16th-note arpeggiator
    const arpMidi = prog.arp[sub % prog.arp.length] + (sub >= 8 && (bar % 2 === 1) ? 12 : 0);
    const aOsc = ctx.createOscillator();
    aOsc.type = 'sawtooth';
    aOsc.frequency.setValueAtTime(this._midiFreq(arpMidi), t);
    const aFilt = ctx.createBiquadFilter();
    aFilt.type = 'lowpass';
    const sweep = 900 + 1700 * (0.5 + 0.5 * Math.sin(s * 0.095));
    aFilt.frequency.setValueAtTime(sweep, t);
    aFilt.frequency.exponentialRampToValueAtTime(420, t + stepDur * 1.15);
    aFilt.Q.value = 3.2;
    const aG = ctx.createGain();
    const accent = (sub % 4 === 0) ? 0.072 : 0.048;
    aG.gain.setValueAtTime(0.0008, t);
    aG.gain.linearRampToValueAtTime(accent, t + 0.007);
    aG.gain.exponentialRampToValueAtTime(0.0006, t + stepDur * 1.2);
    aOsc.connect(aFilt);
    aFilt.connect(aG);
    aG.connect(bus);
    aOsc.start(t);
    aOsc.stop(t + stepDur * 1.25);

    // 4. Soft 808-style kick on beats 1 & 3 + delicate electronic closed hi-hat on off-beats
    if (sub % 4 === 0) {
      const kOsc = ctx.createOscillator();
      kOsc.type = 'sine';
      kOsc.frequency.setValueAtTime(118, t);
      kOsc.frequency.exponentialRampToValueAtTime(42, t + 0.095);
      const kG = ctx.createGain();
      kG.gain.setValueAtTime(0.11, t);
      kG.gain.exponentialRampToValueAtTime(0.0008, t + 0.14);
      kOsc.connect(kG);
      kG.connect(bus);
      kOsc.start(t);
      kOsc.stop(t + 0.15);
    } else if (sub % 2 === 1 && this.sharedNoiseBuf) {
      const hSrc = ctx.createBufferSource();
      hSrc.buffer = this.sharedNoiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6400;
      const hG = ctx.createGain();
      hG.gain.setValueAtTime(sub % 4 === 2 ? 0.024 : 0.014, t);
      hG.gain.exponentialRampToValueAtTime(0.0005, t + 0.032);
      hSrc.connect(hp);
      hp.connect(hG);
      hG.connect(bus);
      hSrc.start(t);
      hSrc.stop(t + 0.038);
    }

    return stepDur;
  }

  /**
   * 104.3 MHz · CMU Computer Music Lab · Generative Ambient:
   * Polyrhythmic D-Lydian / A-Maj9 FM glass bells & slowly breathing harmonic drone pads.
   */
  _stepAmbientLab() {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const bus = this.buses.radio_ambient;
    const s = this.ambientStep++;
    // D Lydian / A Maj9 pitch palette (evoking Eno / CMU Computer Music Project)
    const scale = [62, 64, 66, 69, 71, 73, 74, 76, 78, 81, 83];

    // Breathing low harmonic drone every 6 events
    if (s % 6 === 0) {
      const roots = [[50, 57, 61], [45, 52, 59], [47, 54, 61], [50, 54, 64]];
      const chord = roots[Math.floor(s / 6) % roots.length];
      for (const m of chord) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(this._midiFreq(m), t);
        osc.detune.value = ((m % 5) - 2) * 3.0;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0004, t);
        g.gain.linearRampToValueAtTime(0.042, t + 1.1);
        g.gain.setValueAtTime(0.036, t + 3.2);
        g.gain.exponentialRampToValueAtTime(0.0004, t + 4.8);
        osc.connect(g);
        g.connect(bus);
        osc.start(t);
        osc.stop(t + 4.9);
      }
    }

    // Generative FM glass-bell tone (2-operator FM with decaying modulation index)
    const noteMidi = scale[(s * 5 + Math.floor(s / 3) * 2) % scale.length];
    const freq = this._midiFreq(noteMidi);
    const dur = 1.8 + (s % 4) * 0.45;

    const car = ctx.createOscillator();
    car.type = 'sine';
    car.frequency.setValueAtTime(freq, t);

    const mod = ctx.createOscillator();
    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * (s % 3 === 0 ? 2.0 : 3.0), t);
    const modG = ctx.createGain();
    modG.gain.setValueAtTime(freq * 1.15, t);
    modG.gain.exponentialRampToValueAtTime(1.0, t + dur * 0.65);

    const outG = ctx.createGain();
    outG.gain.setValueAtTime(0.0006, t);
    outG.gain.linearRampToValueAtTime(0.078, t + 0.025);
    outG.gain.exponentialRampToValueAtTime(0.0005, t + dur);

    mod.connect(modG);
    modG.connect(car.frequency);
    car.connect(outG);
    outG.connect(bus);

    car.start(t);
    mod.start(t);
    car.stop(t + dur + 0.04);
    mod.stop(t + dur + 0.04);

    // Polyrhythmic spacing (0.48s .. 1.05s) so phrases drift organically
    return 0.48 + ((s * 7) % 5) * 0.14;
  }

  _selectEbsVoice() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    if (!voices || voices.length === 0) return null;
    const preferred = ['Daniel', 'Fred', 'Alex', 'Aaron', 'Google US English', 'Samantha', 'Karen'];
    for (const name of preferred) {
      const v = voices.find((vo) => vo.name && vo.name.includes(name));
      if (v) return v;
    }
    return voices.find((vo) => /^en/i.test(vo.lang || '')) || voices[0];
  }

  _stopEbsSpeech() {
    this._ebsSpeaking = false;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  _stepEmergencyBroadcast(prox = 0.5) {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const bus = this.buses.radio_ebs;
    this._ebsLastProx = prox;

    const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';

    // When Web Speech synthesis is available, play authentic SAME FSK + 853/960 Hz EBS tone,
    // followed by 3 crystal-clear radio-cadence spoken evacuation clauses!
    if (hasSpeech) {
      const step = this.ebsStep % 8;
      this.ebsStep = (this.ebsStep + 1) % 8;

      if (step <= 2) {
        // Digital SAME AFSK preamble burst ("brrrt!")
        const osc = ctx.createOscillator();
        osc.type = 'square';
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.088, t);
        for (let b = 0; b < 22; b++) {
          osc.frequency.setValueAtTime((b * 7 + step * 3) % 2 === 0 ? 2083.3 : 1562.5, t + b * 0.011);
        }
        g.gain.setValueAtTime(0.088, t + 0.23);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.255);
        osc.connect(g);
        g.connect(bus);
        osc.start(t);
        osc.stop(t + 0.27);
        return 0.40;
      }

      if (step === 3) {
        // Authentic US Emergency Broadcast System dual-tone alert: 853 Hz + 960 Hz
        for (const f of [853, 960]) {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = f;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.105, t + 0.03);
          g.gain.setValueAtTime(0.105, t + 1.32);
          g.gain.exponentialRampToValueAtTime(0.0008, t + 1.44);
          osc.connect(g);
          g.connect(bus);
          osc.start(t);
          osc.stop(t + 1.48);
        }
        return 1.65;
      }

      if (step >= 4 && step <= 6) {
        const clauses = [
          'Attention. This is an emergency broadcast.',
          'Dietrich College: evacuate to Miami Gaiasphere.',
          'Baker and Porter Hall personnel: proceed to transport.',
        ];
        const text = clauses[step - 4];
        if (!this.muted && prox > 0.04) {
          try {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(text);
            const voice = this._selectEbsVoice();
            if (voice) utter.voice = voice;
            utter.lang = 'en-US';
            utter.rate = 0.88;
            utter.pitch = 0.82;
            utter.volume = Math.max(0.06, Math.min(0.82, prox * 0.88));
            this._ebsSpeaking = true;
            utter.onend = () => { this._ebsSpeaking = false; };
            utter.onerror = () => { this._ebsSpeaking = false; };
            window.speechSynthesis.speak(utter);
          } catch (_) {}
        }
        return step === 4 ? 3.2 : (step === 5 ? 3.4 : 3.6);
      }

      // Step 7: End-of-message pause before next EBS cycle
      return 1.8;
    }

    // Fallback formant synthesizer (when Web Speech API is unavailable)
    const step = this.ebsStep % 32;
    this.ebsStep = (this.ebsStep + 1) % 32;

    if (step <= 2) {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.095, t);
      for (let b = 0; b < 22; b++) {
        osc.frequency.setValueAtTime((b * 7 + step * 3) % 2 === 0 ? 2083.3 : 1562.5, t + b * 0.011);
      }
      g.gain.setValueAtTime(0.095, t + 0.23);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.255);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.27);
      return 0.42;
    }

    if (step === 3) {
      for (const f of [853, 960]) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.115, t + 0.03);
        g.gain.setValueAtTime(0.115, t + 1.42);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 1.52);
        osc.connect(g);
        g.connect(bus);
        osc.start(t);
        osc.stop(t + 1.55);
      }
      return 1.75;
    }

    if (step === 31) return 0.85;

    const phonemes = [
      [116, 660, 1200, 0.14, false, 0.02], [122, 530, 1840, 0.19, true, 0.02], [110, 440, 1650, 0.24, true, 0.22],
      [118, 390, 1990, 0.16, true, 0.02],  [118, 390, 2050, 0.14, true, 0.02], [116, 660, 1720, 0.13, false, 0.02],
      [120, 290, 2260, 0.13, false, 0.01], [124, 490, 1380, 0.20, false, 0.01], [118, 440, 1850, 0.15, true, 0.01],
      [116, 280, 2290, 0.19, true, 0.05],  [120, 570,  880, 0.21, false, 0.02], [104, 680, 1680, 0.26, true, 0.30],
      [122, 280, 2250, 0.18, false, 0.02], [116, 400, 1920, 0.18, true, 0.03], [120, 620, 1050, 0.18, false, 0.02],
      [108, 430, 1950, 0.22, true, 0.26],  [120, 300, 2200, 0.13, false, 0.01], [124, 690, 1660, 0.18, false, 0.01],
      [118, 310, 1980, 0.14, false, 0.01], [116, 460, 2080, 0.21, true, 0.04], [114, 320,  920, 0.13, true, 0.03],
      [122, 680, 1320, 0.17, false, 0.01], [124, 710, 1680, 0.18, false, 0.01], [116, 290, 2240, 0.18, false, 0.05],
      [122, 700, 1380, 0.19, false, 0.01], [116, 520, 1500, 0.14, false, 0.01], [102, 310, 2180, 0.28, true, 0.35],
    ];
    const [f0, f1Hz, f2Hz, dur, sib, pause] = phonemes[(step - 4) % phonemes.length];
    const glot = ctx.createOscillator();
    glot.type = 'sawtooth';
    glot.frequency.setValueAtTime(f0, t);
    glot.frequency.setValueAtTime(f0 * 0.97, t + dur * 0.7);
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = f1Hz; f1.Q.value = 6.5;
    const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = f2Hz; f2.Q.value = 8.0;
    const f3 = ctx.createBiquadFilter(); f3.type = 'bandpass'; f3.frequency.value = 2650; f3.Q.value = 7.5;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(0.42, t + 0.015);
    env.gain.setValueAtTime(0.38, t + dur - 0.025);
    env.gain.exponentialRampToValueAtTime(0.001, t + dur);
    glot.connect(f1); glot.connect(f2); glot.connect(f3);
    f1.connect(env); f2.connect(env); f3.connect(env);
    env.connect(bus);
    glot.start(t); glot.stop(t + dur + 0.02);
    if (sib && this.sharedNoiseBuf) {
      const ns = ctx.createBufferSource(); ns.buffer = this.sharedNoiseBuf;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2900;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.085, t); ng.gain.exponentialRampToValueAtTime(0.0008, t + 0.045);
      ns.connect(hp); hp.connect(ng); ng.connect(bus);
      ns.start(t); ns.stop(t + 0.05);
    }
    return dur + pause;
  }

  _playMorsePulse(bus) {
    const pattern = [1, 3, 1, 1, 0, 3, 1, 3, 0, 1, 1, 3, 1, 0, 3, 3, 3, 0];
    const tok = pattern[this.morseIdx % pattern.length];
    this.morseIdx++;
    if (tok === 0) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const dur = tok === 1 ? 0.075 : 0.21;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 780;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.01);
    g.gain.setValueAtTime(0.16, t + dur - 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(bus);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _playWarningPing() {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    [[523.25, 0], [392.0, 0.40], [329.63, 0.80]].forEach(([freq, delay], i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1100;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t + delay);
      g.gain.linearRampToValueAtTime(i === 2 ? 0.14 : 0.22, t + delay + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0008, t + delay + 1.25);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.buses.warning);
      osc.start(t + delay);
      osc.stop(t + delay + 1.3);
    });
  }

  _playRiemannBurst() {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const primes = [233, 311, 419, 547, 709, 919, 1187];
    const base = primes[Math.floor(Math.random() * primes.length)];
    for (let k = 0; k < 4; k++) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * (1 + k * 0.37), t + k * 0.10);
      osc.frequency.exponentialRampToValueAtTime(base * (0.70 + k * 0.53), t + k * 0.10 + 0.26);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t + k * 0.10);
      g.gain.linearRampToValueAtTime(0.12, t + k * 0.10 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0005, t + k * 0.10 + 0.32);
      osc.connect(g);
      g.connect(this.buses.riemann);
      osc.start(t + k * 0.10);
      osc.stop(t + k * 0.10 + 0.34);
    }
  }

  _playOrganSwell() {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const chords = [
      [130.81, 196.0, 261.63, 329.63],
      [146.83, 220.0, 293.66, 369.99],
      [110.0, 164.81, 220.0, 277.18],
    ];
    const ch = chords[Math.floor(Math.random() * chords.length)];
    ch.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.085 / (1 + idx * 0.3), t + 0.7);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 3.2);
      osc.connect(g);
      g.connect(this.buses.organ);
      osc.start(t);
      osc.stop(t + 3.3);
    });
  }

  _playTelegraphClick() {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(2200 + Math.random() * 600, t);
    osc.frequency.exponentialRampToValueAtTime(480, t + 0.018);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.022);
    osc.connect(g);
    g.connect(this.buses.telegraph);
    osc.start(t);
    osc.stop(t + 0.025);
  }

  _playGlassHarmonicaNote() {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const notes = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66];
    const f = notes[Math.floor(Math.random() * notes.length)];
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0006, t + 2.4);
    osc.connect(g);
    g.connect(this.buses.harmonica);
    osc.start(t);
    osc.stop(t + 2.5);
  }

  _playHydraulicThump() {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 0.36);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    osc.connect(g);
    g.connect(this.buses.hydraulic);
    osc.start(t);
    osc.stop(t + 0.45);
  }

  _playHullGroan() {
    // Distant structural bulkhead creak across the drifting station
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(74 + Math.random() * 24, t);
    osc.frequency.linearRampToValueAtTime(52, t + 1.8);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.045, t + 0.55);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 2.1);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 2.2);
  }

  update(dt, isMoving, isSprinting, surfaceType, orbProximity, signalProx = null) {
    if (!this.enabled || !this.ctx || this.muted) return;

    if (this.orbGain) {
      const harmonicBonus = 1 + this.harmonicBoost * 0.14;
      const target = Math.pow(Math.max(0, Math.min(1, orbProximity)), 1.45) * 0.56 * harmonicBonus;
      this.orbGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
    }

    if (signalProx && this.gains.radio) {
      const now = this.ctx.currentTime;
      const prox = (k) => Math.max(0, Math.min(1, signalProx[k] || 0));

      const rP = prox('radio');
      const rbP = prox('radio_bach');
      const rmP = prox('radio_modern');
      const raP = prox('radio_ambient');
      const reP = prox('radio_ebs');
      const lP = prox('lecture');
      const wP = prox('warning');
      const riP = prox('riemann');
      const oP = prox('organ');
      const tP = prox('telegraph');
      const hP = prox('harmonica');
      const hyP = prox('hydraulic');

      const clarity = this.ionClarity || 0;
      this.gains.radio.gain.setTargetAtTime(rP * (0.72 + 0.14 * clarity), now, rP > 0.01 ? 0.14 : 0.06);
      this.gains.radio_bach.gain.setTargetAtTime(rbP * (0.78 + 0.18 * clarity), now, rbP > 0.01 ? 0.12 : 0.06);
      this.gains.radio_modern.gain.setTargetAtTime(rmP * (0.82 + 0.14 * clarity), now, rmP > 0.01 ? 0.12 : 0.06);
      this.gains.radio_ambient.gain.setTargetAtTime(raP * (0.85 + 0.12 * clarity), now, raP > 0.01 ? 0.14 : 0.06);
      this.gains.radio_ebs.gain.setTargetAtTime(reP * 0.80, now, reP > 0.01 ? 0.12 : 0.06);
      this.gains.lecture.gain.setTargetAtTime(lP * 0.78, now, 0.16);
      this.gains.warning.gain.setTargetAtTime(wP * 0.62 * (1 - 0.35 * clarity), now, 0.18);
      this.gains.riemann.gain.setTargetAtTime(riP * 0.58 * (1 - 0.82 * clarity), now, riP > 0.01 ? 0.16 : 0.06);
      this.gains.organ.gain.setTargetAtTime(oP * 0.65, now, 0.22);
      this.gains.telegraph.gain.setTargetAtTime(tP * (0.60 + 0.18 * clarity), now, 0.14);
      this.gains.harmonica.gain.setTargetAtTime(hP * 0.62, now, 0.20);
      this.gains.hydraulic.gain.setTargetAtTime(hyP * 0.68, now, 0.18);

      if (rP > 0.03) {
        this.signalTimers.radio -= dt;
        if (this.signalTimers.radio <= 0) {
          this.signalTimers.radio = 0.12 + Math.random() * 0.24;
          if (Math.random() < 0.34) this._playMorsePulse(this.buses.radio);
          else this._playFormantSyllable(this.buses.radio, 140 + Math.random() * 65, 0.11 + Math.random() * 0.17, 0.34);
        }
      }
      if (rbP > 0.03) {
        this.signalTimers.radio_bach -= dt;
        if (this.signalTimers.radio_bach <= 0) {
          this.signalTimers.radio_bach = this._stepBachFugue();
        }
      }
      if (rmP > 0.03) {
        this.signalTimers.radio_modern -= dt;
        if (this.signalTimers.radio_modern <= 0) {
          this.signalTimers.radio_modern = this._stepModernSynth();
        }
      }
      if (raP > 0.03) {
        this.signalTimers.radio_ambient -= dt;
        if (this.signalTimers.radio_ambient <= 0) {
          this.signalTimers.radio_ambient = this._stepAmbientLab();
        }
      }
      if (reP > 0.03) {
        this.signalTimers.radio_ebs -= dt;
        if (this.signalTimers.radio_ebs <= 0) {
          this.signalTimers.radio_ebs = this._stepEmergencyBroadcast(reP);
        }
      } else if (this._ebsSpeaking) {
        this._stopEbsSpeech();
      }
      if (lP > 0.03) {
        this.signalTimers.lecture -= dt;
        if (this.signalTimers.lecture <= 0) {
          this.signalTimers.lecture = Math.random() < 0.18 ? 0.45 + Math.random() * 0.60 : 0.11 + Math.random() * 0.16;
          this._playFormantSyllable(this.buses.lecture, 114 + Math.random() * 38, 0.14 + Math.random() * 0.18, 0.40);
        }
      }
      if (wP > 0.03) {
        this.signalTimers.warning -= dt;
        if (this.signalTimers.warning <= 0) {
          this.signalTimers.warning = 5.8 + Math.random() * 2.8;
          this._playWarningPing();
        }
      }
      if (riP > 0.03) {
        this.signalTimers.riemann -= dt;
        if (this.signalTimers.riemann <= 0) {
          this.signalTimers.riemann = 2.2 + Math.random() * 2.8;
          this._playRiemannBurst();
        }
      }
      if (oP > 0.03) {
        this.signalTimers.organ -= dt;
        if (this.signalTimers.organ <= 0) {
          this.signalTimers.organ = 3.8 + Math.random() * 2.4;
          this._playOrganSwell();
        }
      }
      if (tP > 0.03) {
        this.signalTimers.telegraph -= dt;
        if (this.signalTimers.telegraph <= 0) {
          this.signalTimers.telegraph = Math.random() < 0.16 ? 0.55 + Math.random() * 0.7 : 0.065 + Math.random() * 0.09;
          this._playTelegraphClick();
        }
      }
      if (hP > 0.03) {
        this.signalTimers.harmonica -= dt;
        if (this.signalTimers.harmonica <= 0) {
          this.signalTimers.harmonica = 1.6 + Math.random() * 1.8;
          this._playGlassHarmonicaNote();
        }
      }
      if (hyP > 0.03) {
        this.signalTimers.hydraulic -= dt;
        if (this.signalTimers.hydraulic <= 0) {
          this.signalTimers.hydraulic = 1.45 + Math.random() * 0.35;
          this._playHydraulicThump();
        }
      }
    }

    if (isMoving) {
      this.stepTimer -= dt * (isSprinting ? 1.55 : 1.0);
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.46;
        this.playFootstep(surfaceType);
      }
    } else {
      this.stepTimer = 0.12;
    }

    this.clockTimer -= dt;
    if (this.clockTimer <= 0) {
      this.clockTimer = 1.0;
      this.playClockTick();
    }

    this.steamTimer -= dt;
    if (this.steamTimer <= 0) {
      this.steamTimer = 8.0 + Math.random() * 12.0;
      this.playSteamHiss(0.055);
    }

    this.hullGroanTimer -= dt;
    if (this.hullGroanTimer <= 0) {
      this.hullGroanTimer = 18.0 + Math.random() * 22.0;
      this._playHullGroan();
    }
  }

  playFootstep(surface = 'terrazzo') {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const pitch = surface === 'wood' ? 115 : surface === 'metal' ? 210 : 155;
    osc.type = surface === 'metal' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(pitch + (Math.random() - 0.5) * 24, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.08);
    g.gain.setValueAtTime(0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  playClockTick() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920 + Math.random() * 120, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.025);
    g.gain.setValueAtTime(0.022, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.03);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.035);
  }

  playSteamHiss(vol = 0.09) {
    if (!this.ctx || this.muted || !this.sharedNoiseBuf) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.sharedNoiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.52);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.master);
    src.start(t, Math.random() * 1.2, 0.55);
  }

  playDoorSlide() {
    if (!this.ctx || this.muted || !this.sharedNoiseBuf) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.sharedNoiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(860, t);
    bp.frequency.exponentialRampToValueAtTime(1520, t + 0.2);
    bp.Q.value = 2.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.048, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(t, Math.random() * 1.5, 0.24);
  }

  playLeverClunk() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [320, 480, 180].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, t + i * 0.05);
      osc.frequency.exponentialRampToValueAtTime(f * 0.45, t + i * 0.05 + 0.09);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 950;
      g.gain.setValueAtTime(0.11, t + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.05 + 0.1);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      osc.start(t + i * 0.05);
      osc.stop(t + i * 0.05 + 0.12);
    });
    this.playSteamHiss(0.11);
  }

  playHydraulicSurge() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // 1. Heavy brass sluice-wheel turn clunk
    [260, 390].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t + i * 0.055);
      osc.frequency.exponentialRampToValueAtTime(f * 0.52, t + i * 0.055 + 0.11);
      g.gain.setValueAtTime(0.12, t + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.12);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + i * 0.055);
      osc.stop(t + i * 0.055 + 0.13);
    });

    // 2. Rushing water weir cascade through bandpass-filtered noise
    if (this.sharedNoiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = this.sharedNoiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(420, t + 0.04);
      bp.frequency.exponentialRampToValueAtTime(980, t + 0.34);
      bp.frequency.exponentialRampToValueAtTime(340, t + 0.92);
      bp.Q.value = 1.6;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, t + 0.04);
      ng.gain.linearRampToValueAtTime(0.11, t + 0.20);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.master);
      src.start(t + 0.04, Math.random() * 1.2, 0.95);
    }

    // 3. Five ascending borosilicate water-column bubble bloops
    [340, 415, 495, 580, 690].forEach((bf, k) => {
      const bt = t + 0.14 + k * 0.11;
      const osc = ctx.createOscillator();
      const bg = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(bf, bt);
      osc.frequency.exponentialRampToValueAtTime(bf * 1.85, bt + 0.085);
      bg.gain.setValueAtTime(0.001, bt);
      bg.gain.linearRampToValueAtTime(0.075, bt + 0.018);
      bg.gain.exponentialRampToValueAtTime(0.001, bt + 0.095);
      osc.connect(bg);
      bg.connect(this.master);
      osc.start(bt);
      osc.stop(bt + 0.105);
    });
  }

  playAppleIISeek(driveIdx = 1) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // 1. Iconic 1000 Hz 0.09s square-wave Apple //e speaker Ctrl-G beep
    const beep = ctx.createOscillator();
    const bg = ctx.createGain();
    beep.type = 'square';
    beep.frequency.setValueAtTime(driveIdx === 1 ? 1004 : 932, t);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2800;
    bg.gain.setValueAtTime(0.085, t);
    bg.gain.setValueAtTime(0.085, t + 0.075);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
    beep.connect(lp);
    lp.connect(bg);
    bg.connect(this.master);
    beep.start(t);
    beep.stop(t + 0.10);

    // 2. Alps Disk II 5.25" stepper-motor track-seek chatter (12 rapid steps)
    for (let s = 0; s < 12; s++) {
      const st = t + 0.12 + s * 0.042 + (s === 6 ? 0.04 : 0);
      const stepOsc = ctx.createOscillator();
      const sg = ctx.createGain();
      stepOsc.type = 'sawtooth';
      const f = 135 + ((s * 29 + driveIdx * 17) % 85);
      stepOsc.frequency.setValueAtTime(f, st);
      stepOsc.frequency.exponentialRampToValueAtTime(f * 0.65, st + 0.028);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 620;
      bp.Q.value = 1.8;
      sg.gain.setValueAtTime(0.075, st);
      sg.gain.exponentialRampToValueAtTime(0.001, st + 0.030);
      stepOsc.connect(bp);
      bp.connect(sg);
      sg.connect(this.master);
      stepOsc.start(st);
      stepOsc.stop(st + 0.032);
    }
  }

  playMacClassicAction(withFloppyEject = false) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // 1. Crisp ADB single-button mouse double-click
    [0, 0.075].forEach((dtOff, idx) => {
      const clickOsc = ctx.createOscillator();
      const cg = ctx.createGain();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(idx === 0 ? 1850 : 2150, t + dtOff);
      clickOsc.frequency.exponentialRampToValueAtTime(420, t + dtOff + 0.018);
      cg.gain.setValueAtTime(0.085, t + dtOff);
      cg.gain.exponentialRampToValueAtTime(0.001, t + dtOff + 0.022);
      clickOsc.connect(cg);
      cg.connect(this.master);
      clickOsc.start(t + dtOff);
      clickOsc.stop(t + dtOff + 0.024);
    });

    // 2. Classic Mac bright System 6 chordal alert/launch chime
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t + 0.14);
      g.gain.setValueAtTime(0.001, t + 0.14);
      g.gain.linearRampToValueAtTime(0.05 / (1 + i * 0.25), t + 0.165);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.56);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + 0.14);
      osc.stop(t + 0.58);
    });

    // 3. Motorized Sony 3.5" SuperDrive auto-eject / auto-inject servo gear whir!
    if (withFloppyEject) {
      for (const [wStart, f0, f1] of [[0.22, 310, 470], [0.68, 440, 290]]) {
        const servo = ctx.createOscillator();
        const sg = ctx.createGain();
        servo.type = 'sawtooth';
        servo.frequency.setValueAtTime(f0, t + wStart);
        servo.frequency.linearRampToValueAtTime(f1, t + wStart + 0.24);
        const lp = ctx.createBiquadFilter();
        lp.type = 'bandpass';
        lp.frequency.value = 780;
        lp.Q.value = 2.4;
        sg.gain.setValueAtTime(0.001, t + wStart);
        sg.gain.linearRampToValueAtTime(0.065, t + wStart + 0.04);
        sg.gain.exponentialRampToValueAtTime(0.001, t + wStart + 0.26);
        servo.connect(lp);
        lp.connect(sg);
        sg.connect(this.master);
        servo.start(t + wStart);
        servo.stop(t + wStart + 0.28);
      }
    }
  }

  playLiftBell() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [587.33, 880.0, 1174.66].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.15 / (i + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 1.5);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 1.55);
    });
  }

  playOrganChord(idx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const chords = [
      [146.83, 220.0, 293.66, 369.99, 440.0],
      [130.81, 196.0, 261.63, 329.63, 392.0],
      [164.81, 246.94, 329.63, 415.30, 493.88],
      [110.0, 164.81, 220.0, 293.66, 369.99],
    ];
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;
    lp.connect(this.master);
    chords[idx % chords.length].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11 / (1 + i * 0.25), t + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 2.8);
      osc.connect(g);
      g.connect(lp);
      osc.start(t);
      osc.stop(t + 2.9);
    });
  }

  playTuningFork(freq = 440) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [freq, freq * 2.002].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.20 : 0.05, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0004, t + 3.4);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 3.5);
    });
  }

  playPageTurn() {
    if (!this.ctx || this.muted || !this.sharedNoiseBuf) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.sharedNoiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2400;
    bp.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(t, Math.random() * 1.5, 0.18);
  }

  playShadowWhisper() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [659.25, 987.77].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.001, t + i * 0.09);
      g.gain.linearRampToValueAtTime(0.09, t + i * 0.09 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0004, t + i * 0.09 + 0.75);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + i * 0.09);
      osc.stop(t + i * 0.09 + 0.8);
    });
  }

  playDiscoveryMotif() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const notes = [293.66, 369.99, 440.0, 587.33]; // D major arpeggio
    notes.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t + i * 0.12);
      g.gain.linearRampToValueAtTime(0.14, t + i * 0.12 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0005, t + i * 0.12 + 1.8);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + i * 0.12);
      osc.stop(t + i * 0.12 + 1.9);
    });
  }

  playBBCMicroAction(mode = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // Authentic TI SN76489 square-wave two-tone Acorn MOS Ctrl-Break beep + cassette relay click & Cumana DFS seek
    const tones =
      mode === 0 ? [1024, 512] :       // Classic Ctrl-Break two-tone "BEEP-BOOP"
      mode === 1 ? [784, 1046.5, 1318.5] : // BBC BASIC SOUND 1,-15,p,4 harmonic triad
      mode === 2 ? [440, 587.3, 880] :     // Elite docking radar lock chime
                   [1244.5, 622.25];       // 6502 Tube second-processor monitor reset
    tones.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t + i * 0.085);
      g.gain.setValueAtTime(0.0008, t + i * 0.085);
      g.gain.linearRampToValueAtTime(0.055, t + i * 0.085 + 0.006);
      g.gain.setValueAtTime(0.05, t + i * 0.085 + 0.068);
      g.gain.exponentialRampToValueAtTime(0.0005, t + i * 0.085 + 0.084);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + i * 0.085);
      osc.stop(t + i * 0.085 + 0.09);
    });
    // Mechanical BBC cassette motor relay click + Cumana 5.25" stepper ticks
    for (let s = 0; s < 5; s++) {
      const st = t + 0.22 + s * 0.036;
      const click = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      click.type = 'triangle';
      click.frequency.setValueAtTime(s === 0 ? 1850 : 320 + (s % 2) * 90, st);
      cg.gain.setValueAtTime(s === 0 ? 0.05 : 0.03, st);
      cg.gain.exponentialRampToValueAtTime(0.0005, st + 0.02);
      click.connect(cg);
      cg.connect(this.master);
      click.start(st);
      click.stop(st + 0.024);
    }
  }

  playVT100Action(page = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // 1. Authentic DEC VT100 keyboard solenoid keyclick burst (crisp 1.85 kHz short pulses)
    const clicks = 6 + (page % 3);
    for (let i = 0; i < clicks; i++) {
      const ct = t + i * 0.026 + (i % 2) * 0.005;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1850 - (i % 3) * 110, ct);
      g.gain.setValueAtTime(0.032, ct);
      g.gain.exponentialRampToValueAtTime(0.0005, ct + 0.009);
      osc.connect(g);
      g.connect(this.master);
      osc.start(ct);
      osc.stop(ct + 0.012);
    }
    // 2. Classic DEC VT100 Ctrl-G (BEL) decaying ~800 Hz keyboard chime
    const bellStart = t + clicks * 0.026 + 0.03;
    const bell = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(page === 3 ? 880 : 792, bellStart);
    bg.gain.setValueAtTime(0.001, bellStart);
    bg.gain.linearRampToValueAtTime(0.075, bellStart + 0.005);
    bg.gain.exponentialRampToValueAtTime(0.0004, bellStart + 0.36);
    bell.connect(bg);
    bg.connect(this.master);
    bell.start(bellStart);
    bell.stop(bellStart + 0.38);
  }

  playPDP11Action(mode = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // 1. Rapid staggered snap-clack of DEC PDP-11/45 octal paddle toggle switches + LOAD ADRS / START throw
    for (let i = 0; i < 6; i++) {
      const st = t + i * 0.032 + (i === 5 ? 0.035 : 0);
      const snap = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      snap.type = 'triangle';
      snap.frequency.setValueAtTime(i === 5 ? 620 : 1420 + (i % 3) * 190, st);
      snap.frequency.exponentialRampToValueAtTime(210, st + 0.018);
      sg.gain.setValueAtTime(i === 5 ? 0.075 : 0.045, st);
      sg.gain.exponentialRampToValueAtTime(0.0005, st + 0.022);
      snap.connect(sg);
      sg.connect(this.master);
      snap.start(st);
      snap.stop(st + 0.025);
    }
    // 2. RK05 voice-coil head seek chatter (mode 1) or TU56 DECtape reel shuttle whir (mode 2)
    const driveStart = t + 0.24;
    if (mode === 1 || mode === 2) {
      const steps = mode === 1 ? 5 : 3;
      for (let k = 0; k < steps; k++) {
        const kt = driveStart + k * (mode === 1 ? 0.038 : 0.085);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = mode === 1 ? 'sawtooth' : 'sine';
        osc.frequency.setValueAtTime(mode === 1 ? 185 + (k % 2) * 55 : 290, kt);
        osc.frequency.linearRampToValueAtTime(mode === 1 ? 135 : (k % 2 === 0 ? 430 : 220), kt + 0.06);
        g.gain.setValueAtTime(0.032, kt);
        g.gain.exponentialRampToValueAtTime(0.0005, kt + 0.07);
        osc.connect(g);
        g.connect(this.master);
        osc.start(kt);
        osc.stop(kt + 0.075);
      }
    }
  }

  playAndrewWorkstationAction(appIdx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // 1. Crisp 3-button optical mouse microswitch click-release
    for (const [dtOff, freq, amp] of [[0.0, 2350, 0.042], [0.048, 1780, 0.026]]) {
      const mc = this.ctx.createOscillator();
      const mg = this.ctx.createGain();
      mc.type = 'triangle';
      mc.frequency.setValueAtTime(freq, t + dtOff);
      mg.gain.setValueAtTime(amp, t + dtOff);
      mg.gain.exponentialRampToValueAtTime(0.0005, t + dtOff + 0.012);
      mc.connect(mg);
      mg.connect(this.master);
      mc.start(t + dtOff);
      mc.stop(t + dtOff + 0.015);
    }
    // 2. Venus / AFS local SCSI disk cache burst + Andrew 'console' new-mail soft chime
    for (let s = 0; s < 5; s++) {
      const st = t + 0.08 + s * 0.028;
      const sk = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sk.type = 'sawtooth';
      sk.frequency.setValueAtTime(240 + ((s * 67) % 140), st);
      sg.gain.setValueAtTime(0.020, st);
      sg.gain.exponentialRampToValueAtTime(0.0004, st + 0.018);
      sk.connect(sg);
      sg.connect(this.master);
      sk.start(st);
      sk.stop(st + 0.022);
    }
    const chimeNotes = appIdx === 1 ? [880, 1174.66] : [1046.5, 1318.5];
    chimeNotes.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const ct = t + 0.16 + idx * 0.065;
      osc.frequency.setValueAtTime(f, ct);
      g.gain.setValueAtTime(0.0008, ct);
      g.gain.linearRampToValueAtTime(0.048, ct + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0004, ct + 0.22);
      osc.connect(g);
      g.connect(this.master);
      osc.start(ct);
      osc.stop(ct + 0.24);
    });
  }

  playTek4014Action(plotIdx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // 1. High-voltage flood-gun storage-mesh erase capacitor THUMP + 3.6 kHz HV discharge ring
    const thump = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(118, t);
    thump.frequency.exponentialRampToValueAtTime(46, t + 0.18);
    tg.gain.setValueAtTime(0.085, t);
    tg.gain.exponentialRampToValueAtTime(0.0005, t + 0.21);
    thump.connect(tg);
    tg.connect(this.master);
    thump.start(t);
    thump.stop(t + 0.23);

    const hv = this.ctx.createOscillator();
    const hvg = this.ctx.createGain();
    hv.type = 'triangle';
    hv.frequency.setValueAtTime(3650, t);
    hv.frequency.exponentialRampToValueAtTime(2400, t + 0.22);
    hvg.gain.setValueAtTime(0.024, t);
    hvg.gain.exponentialRampToValueAtTime(0.0004, t + 0.23);
    hv.connect(hvg);
    hvg.connect(this.master);
    hv.start(t);
    hv.stop(t + 0.24);

    // 2. Delicate magnetic deflection-yoke vector sweep chirps (0.25s .. 0.95s)
    for (let s = 0; s < 8; s++) {
      const st = t + 0.25 + s * 0.075;
      const yoke = this.ctx.createOscillator();
      const yg = this.ctx.createGain();
      yoke.type = 'sine';
      const f0 = 1480 + ((s * 317 + plotIdx * 211) % 1350);
      yoke.frequency.setValueAtTime(f0, st);
      yoke.frequency.linearRampToValueAtTime(f0 * (s % 2 === 0 ? 1.28 : 0.76), st + 0.065);
      yg.gain.setValueAtTime(0.018, st);
      yg.gain.exponentialRampToValueAtTime(0.0004, st + 0.07);
      yoke.connect(yg);
      yg.connect(this.master);
      yoke.start(st);
      yoke.stop(st + 0.074);
    }
  }

  playPET2001Action(prog = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // 1. Mechanical Datasette PLAY piano-key latch click-thunk
    const latch = this.ctx.createOscillator();
    const lg = this.ctx.createGain();
    latch.type = 'triangle';
    latch.frequency.setValueAtTime(520, t);
    latch.frequency.exponentialRampToValueAtTime(140, t + 0.032);
    lg.gain.setValueAtTime(0.065, t);
    lg.gain.exponentialRampToValueAtTime(0.0005, t + 0.038);
    latch.connect(lg);
    lg.connect(this.master);
    latch.start(t);
    latch.stop(t + 0.042);

    // 2. Commodore Datasette FSK header chirp + MOS 6522 VIA CB2 shift-register square-wave arpeggio!
    const notes =
      prog === 1 ? [523.25, 659.25, 783.99, 1046.5] :
      prog === 2 ? [880, 440, 1320, 660] :
      prog === 3 ? [587.33, 739.99, 880.0, 1174.66] :
                   [659.25, 783.99, 987.77, 1318.5];
    notes.forEach((f, idx) => {
      const st = t + 0.065 + idx * 0.058;
      const cb2 = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      cb2.type = 'square';
      cb2.frequency.setValueAtTime(f, st);
      cg.gain.setValueAtTime(0.0008, st);
      cg.gain.linearRampToValueAtTime(0.038, st + 0.004);
      cg.gain.exponentialRampToValueAtTime(0.0004, st + 0.052);
      cb2.connect(cg);
      cg.connect(this.master);
      cb2.start(st);
      cb2.stop(st + 0.056);
    });
  }

  playNeXTcubeAction(view = 0, ejectsMO = false) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Crisp NeXT two-button microswitch click
    const click = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(1650, t);
    click.frequency.exponentialRampToValueAtTime(340, t + 0.016);
    cg.gain.setValueAtTime(0.055, t);
    cg.gain.exponentialRampToValueAtTime(0.0006, t + 0.018);
    click.connect(cg);
    cg.connect(this.master);
    click.start(t);
    click.stop(t + 0.02);

    // 2. Canon 256 MB Magneto-Optical cartridge servo & voice-coil laser sled seek burst
    if (ejectsMO) {
      const spin = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      spin.type = 'sawtooth';
      spin.frequency.setValueAtTime(210, t + 0.02);
      spin.frequency.linearRampToValueAtTime(490, t + 0.24);
      spin.frequency.exponentialRampToValueAtTime(360, t + 0.42);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'bandpass';
      lp.frequency.value = 680;
      lp.Q.value = 3.2;
      sg.gain.setValueAtTime(0.0008, t + 0.02);
      sg.gain.linearRampToValueAtTime(0.032, t + 0.08);
      sg.gain.exponentialRampToValueAtTime(0.0005, t + 0.44);
      spin.connect(lp);
      lp.connect(sg);
      sg.connect(this.master);
      spin.start(t + 0.02);
      spin.stop(t + 0.45);

      for (let s = 0; s < 5; s++) {
        const st = t + 0.14 + s * 0.042;
        const sled = this.ctx.createOscillator();
        const lg = this.ctx.createGain();
        sled.type = 'square';
        sled.frequency.setValueAtTime(1180 + (s % 3) * 310, st);
        lg.gain.setValueAtTime(0.018, st);
        lg.gain.exponentialRampToValueAtTime(0.0005, st + 0.026);
        sled.connect(lg);
        lg.connect(this.master);
        sled.start(st);
        sled.stop(st + 0.028);
      }
    }

    // 3. Motorola DSP56001 MusicKit 2-operator FM glass marimba / warm fifth chime
    const chords = [
      [293.66, 440.00, 659.25], // Mach 2.5: D4 - A4 - E5 open fifths
      [329.63, 493.88, 739.99], // Mathematica: E4 - B4 - F#5
      [261.63, 392.00, 587.33], // Interface Builder: C4 - G4 - D5
      [349.23, 523.25, 783.99], // Digital Librarian / Webster: F4 - C5 - G5
    ];
    const notes = chords[view % chords.length];
    notes.forEach((f, i) => {
      const st = t + (ejectsMO ? 0.16 : 0.035) + i * 0.055;
      const car = this.ctx.createOscillator();
      const mod = this.ctx.createOscillator();
      const mg = this.ctx.createGain();
      const out = this.ctx.createGain();
      car.type = 'sine';
      mod.type = 'sine';
      car.frequency.setValueAtTime(f, st);
      mod.frequency.setValueAtTime(f * 2.0, st);
      mg.gain.setValueAtTime(f * 0.85, st);
      mg.gain.exponentialRampToValueAtTime(1.0, st + 0.28);
      out.gain.setValueAtTime(0.0008, st);
      out.gain.linearRampToValueAtTime(0.048, st + 0.012);
      out.gain.exponentialRampToValueAtTime(0.0005, st + 0.52);
      mod.connect(mg);
      mg.connect(car.frequency);
      car.connect(out);
      out.connect(this.master);
      mod.start(st);
      car.start(st);
      mod.stop(st + 0.55);
      car.stop(st + 0.55);
    });
  }

  playLispMachineAction(pane = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Chorded Micro Switch Hall-effect Space-Cadet bucky-bit keystrokes (Hyper + Meta + Eval)
    [0.0, 0.032, 0.074].forEach((ofs, idx) => {
      const st = t + ofs;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 2 ? 1320 : 1780 - idx * 210, st);
      osc.frequency.exponentialRampToValueAtTime(260, st + 0.018);
      g.gain.setValueAtTime(0.052, st);
      g.gain.exponentialRampToValueAtTime(0.0006, st + 0.022);
      osc.connect(g);
      g.connect(this.master);
      osc.start(st);
      osc.stop(st + 0.024);
    });

    // 2. Symbolics Genera console beep / Ephemeral Garbage-Collector scavenger pulse
    const seq =
      pane === 0 ? [587.33, 880.0] :                 // Listener eval lock: D5 -> A5
      pane === 1 ? [659.25, 783.99, 987.77] :        // Zmacs Meta-X compile triad
      pane === 2 ? [523.25, 659.25, 587.33, 783.99] :// Soar / ACT-R chunk firing
                   [440.0, 554.37, 659.25, 880.0, 1108.73]; // Ephemeral GC flip sweep!
    seq.forEach((f, i) => {
      const st = t + 0.11 + i * 0.046;
      const beep = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      beep.type = pane === 3 ? 'sawtooth' : 'square';
      beep.frequency.setValueAtTime(f, st);
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = 2100;
      bg.gain.setValueAtTime(0.0008, st);
      bg.gain.linearRampToValueAtTime(0.034, st + 0.005);
      bg.gain.exponentialRampToValueAtTime(0.0005, st + 0.048);
      beep.connect(flt);
      flt.connect(bg);
      bg.connect(this.master);
      beep.start(st);
      beep.stop(st + 0.052);
    });
  }

  playKeypunchAction(cardIdx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Heavy IBM 029 FEED + REG card-registration solenoid thunk
    const reg = this.ctx.createOscillator();
    const rg = this.ctx.createGain();
    reg.type = 'sawtooth';
    reg.frequency.setValueAtTime(165, t);
    reg.frequency.exponentialRampToValueAtTime(48, t + 0.055);
    rg.gain.setValueAtTime(0.085, t);
    rg.gain.exponentialRampToValueAtTime(0.0008, t + 0.065);
    reg.connect(rg);
    rg.connect(this.master);
    reg.start(t);
    reg.stop(t + 0.07);

    // 2. Rapid 11-stroke electromagnetic punch-die & dot-matrix interpreter clatter across columns 1..80!
    const cadence = 0.052;
    for (let k = 0; k < 11; k++) {
      const st = t + 0.085 + k * cadence + ((k + cardIdx) % 3 === 0 ? 0.009 : 0);
      // Punch-die punch snap
      const die = this.ctx.createOscillator();
      const dg = this.ctx.createGain();
      die.type = 'square';
      die.frequency.setValueAtTime(1420 + ((k * 197 + cardIdx * 83) % 520), st);
      die.frequency.exponentialRampToValueAtTime(220, st + 0.022);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150;
      bp.Q.value = 1.8;
      dg.gain.setValueAtTime(0.052, st);
      dg.gain.exponentialRampToValueAtTime(0.0006, st + 0.026);
      die.connect(bp);
      bp.connect(dg);
      dg.connect(this.master);
      die.start(st);
      die.stop(st + 0.028);

      // Escapement ratchet tick
      const esc = this.ctx.createOscillator();
      const eg = this.ctx.createGain();
      esc.type = 'triangle';
      esc.frequency.setValueAtTime(3100, st + 0.014);
      eg.gain.setValueAtTime(0.022, st + 0.014);
      eg.gain.exponentialRampToValueAtTime(0.0005, st + 0.024);
      esc.connect(eg);
      eg.connect(this.master);
      esc.start(st + 0.014);
      esc.stop(st + 0.026);
    }

    // 3. Column-80 release & angled card-stacker flip snap
    const relT = t + 0.085 + 11 * cadence + 0.03;
    const rel = this.ctx.createOscillator();
    const lg = this.ctx.createGain();
    rel.type = 'triangle';
    rel.frequency.setValueAtTime(540, relT);
    rel.frequency.exponentialRampToValueAtTime(135, relT + 0.05);
    lg.gain.setValueAtTime(0.065, relT);
    lg.gain.exponentialRampToValueAtTime(0.0006, relT + 0.055);
    rel.connect(lg);
    lg.connect(this.master);
    rel.start(relT);
    rel.stop(relT + 0.06);
  }

  playPaperTapeAction(mode = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Capstan pinch-roller solenoid clamp clack
    const clamp = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    clamp.type = 'triangle';
    clamp.frequency.setValueAtTime(980, t);
    clamp.frequency.exponentialRampToValueAtTime(190, t + 0.032);
    cg.gain.setValueAtTime(0.065, t);
    cg.gain.exponentialRampToValueAtTime(0.0006, t + 0.036);
    clamp.connect(cg);
    cg.connect(this.master);
    clamp.start(t);
    clamp.stop(t + 0.04);

    // 2. High-speed 300 char/sec punched paper-tape sprocket flutter & photodiode zip!
    const isRewind = mode === 3;
    const burstCount = isRewind ? 14 : 18;
    const stepDt = isRewind ? 0.024 : 0.028;
    for (let i = 0; i < burstCount; i++) {
      const st = t + 0.045 + i * stepDt;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      const baseF = isRewind
        ? 1450 + i * 55
        : 1680 + ((i * 271 + mode * 139) % 680);
      osc.frequency.setValueAtTime(baseF, st);
      osc.frequency.exponentialRampToValueAtTime(baseF * 0.58, st + 0.019);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = isRewind ? 1900 : 2350;
      bp.Q.value = 2.4;
      g.gain.setValueAtTime(0.028, st);
      g.gain.exponentialRampToValueAtTime(0.0005, st + 0.021);
      osc.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      osc.start(st);
      osc.stop(st + 0.023);
    }

    // 3. Synchronous capstan induction motor whir + brake release click
    const dur = 0.045 + burstCount * stepDt;
    const wh = this.ctx.createOscillator();
    const wg = this.ctx.createGain();
    wh.type = 'sawtooth';
    wh.frequency.setValueAtTime(isRewind ? 240 : 180, t + 0.04);
    wh.frequency.linearRampToValueAtTime(isRewind ? 390 : 300, t + dur);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520;
    wg.gain.setValueAtTime(0.0008, t + 0.04);
    wg.gain.linearRampToValueAtTime(0.024, t + 0.09);
    wg.gain.exponentialRampToValueAtTime(0.0005, t + dur + 0.04);
    wh.connect(lp);
    lp.connect(wg);
    wg.connect(this.master);
    wh.start(t + 0.04);
    wh.stop(t + 0.05 + dur);
  }

  playCurtaAction(opIdx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Setting-slider ball-detent clicks (or axial crank-lift snap on subtractive mode 1)
    const preClicks = opIdx === 1 ? 2 : 4;
    for (let c = 0; c < preClicks; c++) {
      const st = t + c * 0.028;
      const det = this.ctx.createOscillator();
      const dg = this.ctx.createGain();
      det.type = 'triangle';
      det.frequency.setValueAtTime(opIdx === 1 ? 1950 + c * 420 : 2850 + (c % 2) * 380, st);
      det.frequency.exponentialRampToValueAtTime(620, st + 0.012);
      dg.gain.setValueAtTime(0.036, st);
      dg.gain.exponentialRampToValueAtTime(0.0005, st + 0.015);
      det.connect(dg);
      dg.connect(this.master);
      det.start(st);
      det.stop(st + 0.017);
    }

    if (opIdx === 3) {
      // Mode 3: Silky 360-degree brass clearing-ring sweep zeroing all 23 register wheels!
      for (let w = 0; w < 16; w++) {
        const st = t + 0.09 + w * 0.019;
        const rk = this.ctx.createOscillator();
        const rg = this.ctx.createGain();
        rk.type = 'sine';
        rk.frequency.setValueAtTime(2400 + w * 115, st);
        rk.frequency.exponentialRampToValueAtTime(1100, st + 0.014);
        rg.gain.setValueAtTime(0.030, st);
        rg.gain.exponentialRampToValueAtTime(0.0005, st + 0.016);
        rk.connect(rg);
        rg.connect(this.master);
        rk.start(st);
        rk.stop(st + 0.018);
      }
      return;
    }

    // Modes 0..2: Precision Swiss stepped-drum crank revolutions (silky 15-tooth pinwheel purr + tens-carry bell snick!)
    const turns = opIdx === 2 ? 3 : 2;
    for (let rev = 0; rev < turns; rev++) {
      const revStart = t + 0.12 + rev * 0.34;
      for (let tooth = 0; tooth < 11; tooth++) {
        const st = revStart + tooth * 0.021;
        const pin = this.ctx.createOscillator();
        const pg = this.ctx.createGain();
        pin.type = 'triangle';
        pin.frequency.setValueAtTime(3200 + (tooth % 4) * 260, st);
        pin.frequency.exponentialRampToValueAtTime(980, st + 0.011);
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1400;
        pg.gain.setValueAtTime(tooth === 10 ? 0.048 : 0.024, st);
        pg.gain.exponentialRampToValueAtTime(0.0005, st + 0.013);
        pin.connect(hp);
        hp.connect(pg);
        pg.connect(this.master);
        pin.start(st);
        pin.stop(st + 0.015);
      }
    }
  }

  playLeibnizReckonerAction(opIdx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Heavy Baroque brass carriage detent & leadscrew rack shift clunk
    const shift = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    shift.type = 'sawtooth';
    shift.frequency.setValueAtTime(210, t);
    shift.frequency.exponentialRampToValueAtTime(68, t + 0.055);
    sg.gain.setValueAtTime(0.065, t);
    sg.gain.exponentialRampToValueAtTime(0.0006, t + 0.065);
    shift.connect(sg);
    sg.connect(this.master);
    shift.start(t);
    shift.stop(t + 0.07);

    // 2. Stepped-drum (Staffelwalze) 9-flute heavy brass clockwork gear engagement!
    const teeth = opIdx === 3 ? 9 : 14;
    for (let i = 0; i < teeth; i++) {
      const st = t + 0.075 + i * 0.044;
      const cog = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      cog.type = 'triangle';
      cog.frequency.setValueAtTime(780 + ((i * 137 + opIdx * 91) % 360), st);
      cog.frequency.exponentialRampToValueAtTime(195, st + 0.026);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 920;
      bp.Q.value = 2.1;
      cg.gain.setValueAtTime(0.048, st);
      cg.gain.exponentialRampToValueAtTime(0.0005, st + 0.030);
      cog.connect(bp);
      bp.connect(cg);
      cg.connect(this.master);
      cog.start(st);
      cog.stop(st + 0.032);
    }

    // 3. Silvered Baroque Tens-Carry Warning Bell strike at end of crank revolution!
    const bellT = t + 0.075 + teeth * 0.044 + 0.02;
    const partials = opIdx === 3 ? [1567.98, 2349.32, 3135.96] : [1760.0, 2637.02];
    partials.forEach((f, idx) => {
      const bt = bellT + (opIdx === 3 && idx === 2 ? 0.11 : 0);
      const bell = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(f, bt);
      bg.gain.setValueAtTime(0.0008, bt);
      bg.gain.linearRampToValueAtTime(idx === 0 ? 0.062 : 0.032, bt + 0.006);
      bg.gain.exponentialRampToValueAtTime(0.0004, bt + 0.62);
      bell.connect(bg);
      bg.connect(this.master);
      bell.start(bt);
      bell.stop(bt + 0.65);
    });
  }

  playCardSorterAction(modeIdx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Green START button latch & chute-blade magnet pull
    const clunk = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    clunk.type = 'triangle';
    clunk.frequency.setValueAtTime(320, t);
    clunk.frequency.exponentialRampToValueAtTime(85, t + 0.045);
    cg.gain.setValueAtTime(0.065, t);
    cg.gain.exponentialRampToValueAtTime(0.0006, t + 0.05);
    clunk.connect(cg);
    cg.connect(this.master);
    clunk.start(t);
    clunk.stop(t + 0.055);

    if (modeIdx === 3) {
      // Jogging card deck against steel alignment plate (two crisp wooden/cardboard taps!)
      [0.09, 0.22].forEach((ofs) => {
        const st = t + ofs;
        const tap = this.ctx.createOscillator();
        const tg = this.ctx.createGain();
        tap.type = 'sine';
        tap.frequency.setValueAtTime(480, st);
        tap.frequency.exponentialRampToValueAtTime(140, st + 0.038);
        tg.gain.setValueAtTime(0.058, st);
        tg.gain.exponentialRampToValueAtTime(0.0006, st + 0.042);
        tap.connect(tg);
        tg.connect(this.master);
        tap.start(st);
        tap.stop(st + 0.045);
      });
      return;
    }

    // 2. 650 cards/min (~11 Hz) high-speed Hollerith card riffle & brass chute-blade solenoid ticks!
    const cards = 14;
    for (let i = 0; i < cards; i++) {
      const st = t + 0.06 + i * 0.052;
      const snap = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      snap.type = 'sawtooth';
      snap.frequency.setValueAtTime(1250 + ((i * 211 + modeIdx * 97) % 480), st);
      snap.frequency.exponentialRampToValueAtTime(280, st + 0.024);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1550;
      bp.Q.value = 1.9;
      sg.gain.setValueAtTime(0.038, st);
      sg.gain.exponentialRampToValueAtTime(0.0005, st + 0.028);
      snap.connect(bp);
      bp.connect(sg);
      sg.connect(this.master);
      snap.start(st);
      snap.stop(st + 0.030);
    }

    // 3. Rubber transport-roller belt drive hum
    const dur = 0.06 + cards * 0.052;
    const hum = this.ctx.createOscillator();
    const hg = this.ctx.createGain();
    hum.type = 'triangle';
    hum.frequency.setValueAtTime(120, t + 0.05);
    hum.frequency.linearRampToValueAtTime(152, t + dur);
    hg.gain.setValueAtTime(0.0008, t + 0.05);
    hg.gain.linearRampToValueAtTime(0.028, t + 0.12);
    hg.gain.exponentialRampToValueAtTime(0.0005, t + dur + 0.05);
    hum.connect(hg);
    hg.connect(this.master);
    hum.start(t + 0.05);
    hum.stop(t + dur + 0.06);
  }

  playOscilloscopeAction(mode = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Heavy Tektronix ceramic-wafer TIME/DIV rotary turret detent clack (two-stage ball bearing snap)
    [0.0, 0.026].forEach((ofs, idx) => {
      const st = t + ofs;
      const det = this.ctx.createOscillator();
      const dg = this.ctx.createGain();
      det.type = 'triangle';
      det.frequency.setValueAtTime(idx === 0 ? 1150 : 1820, st);
      det.frequency.exponentialRampToValueAtTime(210, st + 0.022);
      dg.gain.setValueAtTime(0.062, st);
      dg.gain.exponentialRampToValueAtTime(0.0006, st + 0.025);
      det.connect(dg);
      dg.connect(this.master);
      det.start(st);
      det.stop(st + 0.028);
    });

    // 2. Audible test-point waveform monitor ping matching the selected CRT sweep mode!
    const pairs = [
      [440.0, 586.67, 'sine'],     // Mode 0: 3:4 Lissajous phase-locked fourth!
      [1000.0, 500.0, 'square'],   // Mode 1: 1 kHz PROBE ADJ square-wave calibrator + damped CH1
      [622.25, 630.5, 'sine'],     // Mode 2: Modulated beat-packet shimmer (8.25 Hz beat!)
      [880.0, 1760.0, 'triangle'], // Mode 3: Delayed B-sweep Manchester eye-diagram lock
    ];
    const [f1, f2, wave] = pairs[mode % pairs.length];
    [f1, f2].forEach((f, idx) => {
      const st = t + 0.065;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(f, st);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2200;
      g.gain.setValueAtTime(0.0008, st);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.032 : 0.022, st + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0004, st + 0.36);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      osc.start(st);
      osc.stop(st + 0.38);
    });
  }

  playInterferometerAction(mode = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Fine-pitch Gaertner vernier micrometer thimble ratchet ticks
    for (let i = 0; i < 8; i++) {
      const st = t + i * 0.032;
      const tick = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      tick.type = 'triangle';
      tick.frequency.setValueAtTime(2650 + (i % 3) * 240, st);
      tick.frequency.exponentialRampToValueAtTime(780, st + 0.012);
      tg.gain.setValueAtTime(0.028, st);
      tg.gain.exponentialRampToValueAtTime(0.0005, st + 0.015);
      tick.connect(tg);
      tg.connect(this.master);
      tick.start(st);
      tick.stop(st + 0.016);
    }

    // 2. Piezoelectric PZT mirror-stage fringe-crossing heterodyne beat tone!
    const freqs = [
      [523.25, 529.5], // Mode 0: He-Ne 632.8 nm steady fringe count beat
      [587.33, 591.0], // Mode 1: Sodium D1/D2 doublet visibility beat
      [659.25, 988.88],// Mode 2: Hg-198 546.1 nm Fizeau wedge tilt lock
      [440.0, 880.0],  // Mode 3: Zero-OPD white-light central fringe lock!
    ][mode % 4];
    freqs.forEach((f, idx) => {
      const st = t + 0.14;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.0008, st);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.034 : 0.026, st + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0004, st + 0.48);
      osc.connect(g);
      g.connect(this.master);
      osc.start(st);
      osc.stop(st + 0.50);
    });
  }

  playTachistoscopeAction(trialIdx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Pre-trial fixation cross warning tone (880 Hz pure sine pip)
    const warn = this.ctx.createOscillator();
    const wg = this.ctx.createGain();
    warn.type = 'sine';
    warn.frequency.setValueAtTime(880, t);
    wg.gain.setValueAtTime(0.0008, t);
    wg.gain.linearRampToValueAtTime(0.036, t + 0.008);
    wg.gain.exponentialRampToValueAtTime(0.0005, t + 0.065);
    warn.connect(wg);
    wg.connect(this.master);
    warn.start(t);
    warn.stop(t + 0.07);

    // 2. Gerbrands solenoid leaf-shutter & cold-cathode tachistoscope flash discharge (+0.09s)
    const stFlash = t + 0.09;
    const shut = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    shut.type = 'sawtooth';
    shut.frequency.setValueAtTime(1950, stFlash);
    shut.frequency.exponentialRampToValueAtTime(180, stFlash + 0.032);
    sg.gain.setValueAtTime(0.068, stFlash);
    sg.gain.exponentialRampToValueAtTime(0.0006, stFlash + 0.036);
    shut.connect(sg);
    sg.connect(this.master);
    shut.start(stFlash);
    shut.stop(stFlash + 0.04);

    // 3. Subject reaction-time microswitch button press + Nixie chronoscope relay latch!
    const rtDelay = [0.34, 0.24, 0.30, 0.38][trialIdx % 4];
    const stResp = stFlash + rtDelay;
    const btn = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    btn.type = 'triangle';
    btn.frequency.setValueAtTime(1420, stResp);
    btn.frequency.exponentialRampToValueAtTime(320, stResp + 0.022);
    bg.gain.setValueAtTime(0.055, stResp);
    bg.gain.exponentialRampToValueAtTime(0.0006, stResp + 0.026);
    btn.connect(bg);
    bg.connect(this.master);
    btn.start(stResp);
    btn.stop(stResp + 0.028);

    // Nixie counter stop-gate crystal chime
    const latch = this.ctx.createOscillator();
    const lg = this.ctx.createGain();
    latch.type = 'sine';
    latch.frequency.setValueAtTime(1318.51, stResp + 0.015);
    lg.gain.setValueAtTime(0.028, stResp + 0.015);
    lg.gain.exponentialRampToValueAtTime(0.0004, stResp + 0.16);
    latch.connect(lg);
    lg.connect(this.master);
    latch.start(stResp + 0.015);
    latch.stop(stResp + 0.17);
  }

  playChladniPlateAction(mode = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    const fundamentals = [587.33, 783.99, 1046.50, 1396.91]; // D5, G5, C6, F6
    const f0 = fundamentals[mode % fundamentals.length];

    // 1. Rosined horsehair violin-bow edge-friction attack swell
    const bow = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    bow.type = 'sawtooth';
    bow.frequency.setValueAtTime(f0 * 0.994, t);
    bow.frequency.linearRampToValueAtTime(f0, t + 0.18);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f0 * 2.0;
    bp.Q.value = 4.5;
    bg.gain.setValueAtTime(0.0008, t);
    bg.gain.linearRampToValueAtTime(0.036, t + 0.14);
    bg.gain.exponentialRampToValueAtTime(0.0004, t + 0.42);
    bow.connect(bp);
    bp.connect(bg);
    bg.connect(this.master);
    bow.start(t);
    bow.stop(t + 0.45);

    // 2. Singing Kirchhoff square-plate eigenmode resonance (fundamental + inharmonic plate partials!)
    [1.0, 2.004, 2.756].forEach((ratio, idx) => {
      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0 * ratio, t + 0.05);
      const peak = idx === 0 ? 0.068 : idx === 1 ? 0.022 : 0.012;
      const decay = idx === 0 ? 1.55 : 0.85;
      og.gain.setValueAtTime(0.0008, t + 0.05);
      og.gain.linearRampToValueAtTime(peak, t + 0.22);
      og.gain.exponentialRampToValueAtTime(0.0004, t + decay);
      osc.connect(og);
      og.connect(this.master);
      osc.start(t + 0.05);
      osc.stop(t + decay + 0.04);
    });

    // 3. Crystalline quartz sand skittering & settling onto nodal lines
    for (let s = 0; s < 9; s++) {
      const st = t + 0.08 + s * 0.038;
      const grain = this.ctx.createOscillator();
      const gg = this.ctx.createGain();
      grain.type = 'triangle';
      grain.frequency.setValueAtTime(3400 + ((s * 431 + mode * 199) % 1400), st);
      gg.gain.setValueAtTime(0.012, st);
      gg.gain.exponentialRampToValueAtTime(0.0004, st + 0.024);
      grain.connect(gg);
      gg.connect(this.master);
      grain.start(st);
      grain.stop(st + 0.026);
    }
  }

  playWheatstoneAction(mode = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Laminated phosphor-bronze wiper switch stepping across brass decade studs
    for (let s = 0; s < 5; s++) {
      const st = t + s * 0.036;
      const stud = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      stud.type = 'triangle';
      stud.frequency.setValueAtTime(2150 + (s % 3) * 290, st);
      stud.frequency.exponentialRampToValueAtTime(520, st + 0.015);
      sg.gain.setValueAtTime(0.038, st);
      sg.gain.exponentialRampToValueAtTime(0.0005, st + 0.018);
      stud.connect(sg);
      sg.connect(this.master);
      stud.start(st);
      stud.stop(st + 0.020);
    }

    // 2. Sequential BA (Battery) + GA (Galvanometer) spring tap-key contact clicks!
    [0.21, 0.29].forEach((ofs, idx) => {
      const st = t + ofs;
      const key = this.ctx.createOscillator();
      const kg = this.ctx.createGain();
      key.type = 'square';
      key.frequency.setValueAtTime(idx === 0 ? 920 : 1280, st);
      key.frequency.exponentialRampToValueAtTime(240, st + 0.022);
      kg.gain.setValueAtTime(0.045, st);
      kg.gain.exponentialRampToValueAtTime(0.0005, st + 0.025);
      key.connect(kg);
      kg.connect(this.master);
      key.start(st);
      key.stop(st + 0.028);
    });

    // 3. Null-detector audio tone (pure zero-beat lock on balanced modes 0 & 2; off-null beat on 1 & 3!)
    const isNull = mode === 0 || mode === 2;
    const freqs = isNull ? [523.25, 1046.5] : (mode === 3 ? [466.16, 473.5] : [415.30, 423.0]);
    freqs.forEach((f, idx) => {
      const st = t + 0.31;
      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, st);
      og.gain.setValueAtTime(0.0008, st);
      og.gain.linearRampToValueAtTime(idx === 0 ? 0.032 : 0.020, st + 0.02);
      og.gain.exponentialRampToValueAtTime(0.0004, st + 0.44);
      osc.connect(og);
      og.connect(this.master);
      osc.start(st);
      osc.stop(st + 0.46);
    });
  }

  playCloudChamberAction(eventIdx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. +1,200 V Electrostatic clearing-grid capacitor snap + brief vapor expansion hiss
    const zap = this.ctx.createOscillator();
    const zg = this.ctx.createGain();
    zap.type = 'sawtooth';
    zap.frequency.setValueAtTime(2200, t);
    zap.frequency.exponentialRampToValueAtTime(140, t + 0.065);
    zg.gain.setValueAtTime(0.055, t);
    zg.gain.exponentialRampToValueAtTime(0.0006, t + 0.075);
    zap.connect(zg);
    zg.connect(this.master);
    zap.start(t);
    zap.stop(t + 0.08);

    this.playSteamHiss(0.045);

    // 2. Authentic Geiger-Mueller counter avalanche clicks matching the ionizing shower!
    const clickTimes =
      eventIdx === 1
        ? [0.10, 0.14, 0.17, 0.22, 0.25, 0.31, 0.36, 0.44, 0.51] // dense Po-210 alpha burst!
        : [0.12, 0.19, 0.24, 0.35, 0.42, 0.56];
    clickTimes.forEach((ofs, idx) => {
      const st = t + ofs;
      const gm = this.ctx.createOscillator();
      const gg = this.ctx.createGain();
      gm.type = 'square';
      gm.frequency.setValueAtTime(3400 - (idx % 3) * 420, st);
      gm.frequency.exponentialRampToValueAtTime(480, st + 0.009);
      gg.gain.setValueAtTime(0.046, st);
      gg.gain.exponentialRampToValueAtTime(0.0005, st + 0.011);
      gm.connect(gg);
      gg.connect(this.master);
      gm.start(st);
      gm.stop(st + 0.013);
    });
  }

  playVacuumPumpAction(regime = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Ground-brass stopcock quarter-turn valve clunk
    const vlv = this.ctx.createOscillator();
    const vg = this.ctx.createGain();
    vlv.type = 'triangle';
    vlv.frequency.setValueAtTime(520, t);
    vlv.frequency.exponentialRampToValueAtTime(145, t + 0.04);
    vg.gain.setValueAtTime(0.055, t);
    vg.gain.exponentialRampToValueAtTime(0.0006, t + 0.045);
    vlv.connect(vg);
    vg.connect(this.master);
    vlv.start(t);
    vlv.stop(t + 0.05);

    if (regime === 3) {
      // Atmospheric N2 bleed hiss + now-audible bell clapper ringing through 760 Torr gas!
      this.playSteamHiss(0.09);
      [1174.66, 2349.32].forEach((f, idx) => {
        const st = t + 0.18;
        const bell = this.ctx.createOscillator();
        const bg = this.ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(f, st);
        bg.gain.setValueAtTime(0.0008, st);
        bg.gain.linearRampToValueAtTime(idx === 0 ? 0.045 : 0.022, st + 0.008);
        bg.gain.exponentialRampToValueAtTime(0.0004, st + 0.55);
        bell.connect(bg);
        bg.connect(this.master);
        bell.start(st);
        bell.stop(st + 0.58);
      });
      return;
    }

    // 2. Welch Duo-Seal rotary oil-vane pump rhythmic flap-valve chug!
    const chugs = 9;
    for (let i = 0; i < chugs; i++) {
      const st = t + 0.055 + i * 0.062;
      const chug = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      chug.type = 'sawtooth';
      chug.frequency.setValueAtTime(135 - i * 3, st);
      chug.frequency.exponentialRampToValueAtTime(52, st + 0.042);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 380;
      cg.gain.setValueAtTime(0.042, st);
      cg.gain.exponentialRampToValueAtTime(0.0005, st + 0.048);
      chug.connect(lp);
      lp.connect(cg);
      cg.connect(this.master);
      chug.start(st);
      chug.stop(st + 0.05);
    }

    // 3. Regime 1: High-voltage Paschen glow-discharge 120 Hz plasma hum & crackle!
    if (regime === 1) {
      const hum = this.ctx.createOscillator();
      const hg = this.ctx.createGain();
      hum.type = 'sawtooth';
      hum.frequency.setValueAtTime(120, t + 0.08);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 720;
      bp.Q.value = 3.0;
      hg.gain.setValueAtTime(0.0008, t + 0.08);
      hg.gain.linearRampToValueAtTime(0.036, t + 0.14);
      hg.gain.exponentialRampToValueAtTime(0.0004, t + 0.62);
      hum.connect(bp);
      bp.connect(hg);
      hg.connect(this.master);
      hum.start(t + 0.08);
      hum.stop(t + 0.65);
    }
  }

  playSpectrophotometerAction(assayIdx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Quartz cuvette turret index click + sample hatch latch
    const det = this.ctx.createOscillator();
    const dg = this.ctx.createGain();
    det.type = 'triangle';
    det.frequency.setValueAtTime(1480, t);
    det.frequency.exponentialRampToValueAtTime(290, t + 0.026);
    dg.gain.setValueAtTime(0.052, t);
    dg.gain.exponentialRampToValueAtTime(0.0006, t + 0.030);
    det.connect(dg);
    dg.connect(this.master);
    det.start(t);
    det.stop(t + 0.032);

    // 2. Centrifuge rotor turbine spool-up (modes 0..2) or dynamic brake spool-down (mode 3)!
    const wh = this.ctx.createOscillator();
    const wg = this.ctx.createGain();
    wh.type = 'sawtooth';
    const startF = assayIdx === 3 ? 520 : 165;
    const endF = assayIdx === 3 ? 95 : (380 + assayIdx * 95);
    wh.frequency.setValueAtTime(startF, t + 0.04);
    wh.frequency.exponentialRampToValueAtTime(endF, t + 0.58);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(startF * 2, t + 0.04);
    bp.frequency.exponentialRampToValueAtTime(endF * 2, t + 0.58);
    bp.Q.value = 3.4;
    wg.gain.setValueAtTime(0.0008, t + 0.04);
    wg.gain.linearRampToValueAtTime(0.034, t + 0.12);
    wg.gain.exponentialRampToValueAtTime(0.0004, t + 0.62);
    wh.connect(bp);
    bp.connect(wg);
    wg.connect(this.master);
    wh.start(t + 0.04);
    wh.stop(t + 0.65);

    // 3. Monochromator grating stepper & photomultiplier peak lock chime
    const lockF = [659.25, 523.25, 880.0, 440.0][assayIdx % 4];
    const pm = this.ctx.createOscillator();
    const pg = this.ctx.createGain();
    pm.type = 'sine';
    pm.frequency.setValueAtTime(lockF, t + 0.24);
    pg.gain.setValueAtTime(0.0008, t + 0.24);
    pg.gain.linearRampToValueAtTime(0.030, t + 0.26);
    pg.gain.exponentialRampToValueAtTime(0.0004, t + 0.56);
    pm.connect(pg);
    pg.connect(this.master);
    pm.start(t + 0.24);
    pm.stop(t + 0.58);
  }

  playMagneticTapeAction(mode = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Vacuum-column pneumatic suction thump + capstan pinch solenoid
    this.playSteamHiss(0.055);
    const cap = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    cap.type = 'triangle';
    cap.frequency.setValueAtTime(680, t);
    cap.frequency.exponentialRampToValueAtTime(160, t + 0.035);
    cg.gain.setValueAtTime(0.055, t);
    cg.gain.exponentialRampToValueAtTime(0.0006, t + 0.04);
    cap.connect(cg);
    cg.connect(this.master);
    cap.start(t);
    cap.stop(t + 0.045);

    // 2. Classic 9-track IBM/DEC start-stop inter-record-gap (IRG) servo zip bursts!
    const isRewind = mode === 3;
    const bursts = isRewind ? 1 : 5;
    for (let b = 0; b < bursts; b++) {
      const st = t + 0.06 + b * 0.095;
      const dur = isRewind ? 0.52 : 0.068;
      const srv = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      srv.type = 'sawtooth';
      srv.frequency.setValueAtTime(isRewind ? 260 : 310 + (b % 2) * 90, st);
      srv.frequency.linearRampToValueAtTime(isRewind ? 740 : 480, st + dur * 0.7);
      srv.frequency.exponentialRampToValueAtTime(210, st + dur);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = isRewind ? 950 : 680;
      bp.Q.value = 2.6;
      sg.gain.setValueAtTime(0.0008, st);
      sg.gain.linearRampToValueAtTime(0.034, st + 0.015);
      sg.gain.exponentialRampToValueAtTime(0.0005, st + dur);
      srv.connect(bp);
      bp.connect(sg);
      sg.connect(this.master);
      srv.start(st);
      srv.stop(st + dur + 0.01);
    }
  }

  playPunchCabinetAction(drawerIdx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Chrome thumb-latch release click
    const latch = this.ctx.createOscillator();
    const lg = this.ctx.createGain();
    latch.type = 'triangle';
    latch.frequency.setValueAtTime(1550, t);
    latch.frequency.exponentialRampToValueAtTime(360, t + 0.022);
    lg.gain.setValueAtTime(0.048, t);
    lg.gain.exponentialRampToValueAtTime(0.0006, t + 0.025);
    latch.connect(lg);
    lg.connect(this.master);
    latch.start(t);
    latch.stop(t + 0.028);

    // 2. Heavy steel ball-bearing suspension slide roll
    const roll = this.ctx.createOscillator();
    const rg = this.ctx.createGain();
    roll.type = 'sawtooth';
    roll.frequency.setValueAtTime(92 + (drawerIdx % 2) * 14, t + 0.03);
    roll.frequency.linearRampToValueAtTime(128, t + 0.28);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;
    rg.gain.setValueAtTime(0.0008, t + 0.03);
    rg.gain.linearRampToValueAtTime(0.036, t + 0.09);
    rg.gain.exponentialRampToValueAtTime(0.0005, t + 0.34);
    roll.connect(lp);
    lp.connect(rg);
    rg.connect(this.master);
    roll.start(t + 0.03);
    roll.stop(t + 0.36);

    // 3. Thumb-riffle across packed 80-column manila card tops
    for (let r = 0; r < 6; r++) {
      const st = t + 0.26 + r * 0.024;
      const card = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      card.type = 'triangle';
      card.frequency.setValueAtTime(1850 + r * 140, st);
      cg.gain.setValueAtTime(0.018, st);
      cg.gain.exponentialRampToValueAtTime(0.0004, st + 0.016);
      card.connect(cg);
      cg.connect(this.master);
      card.start(st);
      card.stop(st + 0.018);
    }
  }

  playReelTapeDeckAction(modeIdx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Heavy Ampex solenoid pinch-roller clunk
    const sol = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sol.type = 'triangle';
    sol.frequency.setValueAtTime(modeIdx === 3 ? 115 : 165, t);
    sol.frequency.exponentialRampToValueAtTime(48, t + 0.055);
    sg.gain.setValueAtTime(0.11, t);
    sg.gain.exponentialRampToValueAtTime(0.0006, t + 0.065);
    sol.connect(sg);
    sg.connect(this.master);
    sol.start(t);
    sol.stop(t + 0.07);

    if (modeIdx === 3) return; // Braked stop

    // 2. Capstan / fast-forward tape shuttle chirp ("monkey chatter" on FFWD)
    const dur = modeIdx === 2 ? 0.52 : 0.30;
    const baseF = modeIdx === 2 ? 780 : (modeIdx === 1 ? 340 : 210);
    for (let k = 0; k < (modeIdx === 2 ? 6 : 3); k++) {
      const st = t + 0.06 + k * 0.065;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = modeIdx === 2 ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(baseF + (k % 3) * 145, st);
      osc.frequency.linearRampToValueAtTime(baseF * 1.28, st + 0.055);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = modeIdx === 2 ? 1450 : 620;
      bp.Q.value = 3.2;
      g.gain.setValueAtTime(0.038, st);
      g.gain.exponentialRampToValueAtTime(0.0005, st + 0.062);
      osc.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      osc.start(st);
      osc.stop(st + 0.068);
    }
    void dur;
  }

  playShortwaveTuneAction(bandIdx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;

    // Rotary bandswitch detent click
    const clk = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    clk.type = 'square';
    clk.frequency.setValueAtTime(620, t);
    clk.frequency.exponentialRampToValueAtTime(140, t + 0.025);
    cg.gain.setValueAtTime(0.065, t);
    cg.gain.exponentialRampToValueAtTime(0.0005, t + 0.03);
    clk.connect(cg);
    cg.connect(this.master);
    clk.start(t);
    clk.stop(t + 0.035);

    if (bandIdx !== 4) this._stopEbsSpeech();
    if (bandIdx === 6) return; // Standby squelch closed

    // Cue the continuous spatial channel immediately so the new station starts right after the tuning whistle!
    if (bandIdx === 1) {
      this.signalTimers.radio_bach = 0.18;
    } else if (bandIdx === 2) {
      this.signalTimers.radio_modern = 0.16;
    } else if (bandIdx === 3) {
      this.signalTimers.radio_ambient = 0.18;
    } else if (bandIdx === 4) {
      this.ebsStep = 0; // start right at the AFSK + 853/960 Hz EBS alert!
      this.signalTimers.radio_ebs = 0.16;
    } else if (bandIdx === 5) {
      this.signalTimers.riemann = 0.22;
    } else {
      this.signalTimers.radio = 0.20;
    }

    // Brief analog tuning heterodyne sweep across the dial
    const het = this.ctx.createOscillator();
    const hg = this.ctx.createGain();
    het.type = 'sine';
    if (bandIdx === 0) {
      het.frequency.setValueAtTime(1680, t + 0.03);
      het.frequency.exponentialRampToValueAtTime(680, t + 0.18);
      hg.gain.setValueAtTime(0.038, t + 0.03);
      hg.gain.exponentialRampToValueAtTime(0.0005, t + 0.20);
    } else if (bandIdx === 1) {
      het.frequency.setValueAtTime(1180, t + 0.03);
      het.frequency.exponentialRampToValueAtTime(392, t + 0.16);
      hg.gain.setValueAtTime(0.035, t + 0.03);
      hg.gain.exponentialRampToValueAtTime(0.0005, t + 0.18);
    } else if (bandIdx === 2 || bandIdx === 3) {
      het.frequency.setValueAtTime(520, t + 0.03);
      het.frequency.exponentialRampToValueAtTime(bandIdx === 2 ? 880 : 1174, t + 0.16);
      hg.gain.setValueAtTime(0.034, t + 0.03);
      hg.gain.exponentialRampToValueAtTime(0.0005, t + 0.18);
    } else if (bandIdx === 4) {
      het.frequency.setValueAtTime(1440, t + 0.03);
      het.frequency.exponentialRampToValueAtTime(853, t + 0.14);
      hg.gain.setValueAtTime(0.038, t + 0.03);
      hg.gain.exponentialRampToValueAtTime(0.0005, t + 0.16);
    } else {
      het.frequency.setValueAtTime(1420, t + 0.03);
      het.frequency.setValueAtTime(1890, t + 0.14);
      hg.gain.setValueAtTime(0.042, t + 0.03);
      hg.gain.exponentialRampToValueAtTime(0.0005, t + 0.24);
    }
    het.connect(hg);
    hg.connect(this.master);
    het.start(t + 0.03);
    het.stop(t + 0.26);
  }

  playAchievementChime() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // Warm two-chord brass & bell Steam-style medal unlock fanfare (A4 -> C#5 -> E5 -> A5)
    const freqs = [440.0, 554.37, 659.25, 880.0];
    freqs.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      overtone.type = 'sine';
      osc.frequency.value = f;
      overtone.frequency.value = f * 2;
      const g2 = this.ctx.createGain();
      g2.gain.value = 0.22;
      const start = t + i * 0.068;
      g.gain.setValueAtTime(0.0008, start);
      g.gain.linearRampToValueAtTime(i === 3 ? 0.13 : 0.095, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0004, start + (i === 3 ? 1.35 : 0.72));
      osc.connect(g);
      overtone.connect(g2);
      g2.connect(g);
      g.connect(this.master);
      osc.start(start);
      overtone.start(start);
      osc.stop(start + 1.45);
      overtone.stop(start + 1.45);
    });
  }

  playSwitchboardPatch(modeIdx = 0) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // 1. Crisp 1/4-inch brass TRS patch-plug sleeve click
    const plug = ctx.createOscillator();
    const pg = ctx.createGain();
    plug.type = 'triangle';
    plug.frequency.setValueAtTime(1920, t);
    plug.frequency.exponentialRampToValueAtTime(240, t + 0.026);
    pg.gain.setValueAtTime(0.11, t);
    pg.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    plug.connect(pg);
    pg.connect(this.master);
    plug.start(t);
    plug.stop(t + 0.032);

    // 2. Strowger electromagnetic rotary stepping-switch wiper burst (8 rapid ratchet steps)
    const stepCount = modeIdx === 3 ? 5 : 8;
    for (let s = 0; s < stepCount; s++) {
      const st = t + 0.045 + s * 0.032;
      const wOsc = ctx.createOscillator();
      const wg = ctx.createGain();
      wOsc.type = 'sawtooth';
      const baseF = 310 + ((s * 37 + modeIdx * 53) % 140);
      wOsc.frequency.setValueAtTime(baseF * 1.6, st);
      wOsc.frequency.exponentialRampToValueAtTime(baseF * 0.55, st + 0.020);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150;
      bp.Q.value = 2.1;
      wg.gain.setValueAtTime(0.068, st);
      wg.gain.exponentialRampToValueAtTime(0.0008, st + 0.023);
      wOsc.connect(bp);
      bp.connect(wg);
      wg.connect(this.master);
      wOsc.start(st);
      wOsc.stop(st + 0.025);
    }

    // 3. Bell System R1 Multi-Frequency (MF) dual-tone trunk routing confirmation
    const mfPairs = [
      [700, 900],   // Trunk 01: Andrew Campus Token Ring
      [900, 1300],  // Trunk 02: ARPANET IMP #14
      [1100, 1700], // Trunk 03: Suite 219 Telemetry Bridge (KP)
      [700, 1100],  // Trunk 04: Night Bell & Loopback Test
    ];
    const pair = mfPairs[modeIdx % mfPairs.length];
    const toneStart = t + 0.06 + stepCount * 0.032;
    pair.forEach((freq) => {
      const mOsc = ctx.createOscillator();
      const mg = ctx.createGain();
      mOsc.type = 'sine';
      mOsc.frequency.value = freq;
      mg.gain.setValueAtTime(0.001, toneStart);
      mg.gain.linearRampToValueAtTime(0.048, toneStart + 0.015);
      mg.gain.exponentialRampToValueAtTime(0.0006, toneStart + 0.22);
      mOsc.connect(mg);
      mg.connect(this.master);
      mOsc.start(toneStart);
      mOsc.stop(toneStart + 0.24);
    });
  }

  playTelegraphBurst(modeIdx = 0) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // Circuit-closer lever snap when locking silent (mode 3)
    if (modeIdx === 3) {
      const lv = ctx.createOscillator();
      const lg = ctx.createGain();
      lv.type = 'triangle';
      lv.frequency.setValueAtTime(620, t);
      lv.frequency.exponentialRampToValueAtTime(140, t + 0.045);
      lg.gain.setValueAtTime(0.12, t);
      lg.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      lv.connect(lg);
      lg.connect(this.master);
      lv.start(t);
      lv.stop(t + 0.055);
      return;
    }

    // Authentic Western Electric camelback brass sounder down-stroke (heavy anvil) + up-stroke (light stop) clacks!
    // Morse patterns: 0 = 'C' (-.-.), 1 = 'L' (.-..), 2 = '2' (..---)
    const patterns = [
      [0.13, 0.05, 0.13, 0.05],
      [0.05, 0.13, 0.05, 0.05],
      [0.05, 0.05, 0.13, 0.13, 0.13],
    ];
    const pat = patterns[modeIdx % patterns.length];
    let cur = t + 0.02;
    for (let i = 0; i < pat.length; i++) {
      const dur = pat[i];
      for (const [off, pitch, amp] of [[0, 1480, 0.105], [dur, 2120, 0.072]]) {
        const cl = ctx.createOscillator();
        const cg = ctx.createGain();
        cl.type = 'square';
        cl.frequency.setValueAtTime(pitch, cur + off);
        cl.frequency.exponentialRampToValueAtTime(320, cur + off + 0.016);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = pitch * 0.85;
        bp.Q.value = 2.6;
        cg.gain.setValueAtTime(amp, cur + off);
        cg.gain.exponentialRampToValueAtTime(0.0008, cur + off + 0.019);
        cl.connect(bp);
        bp.connect(cg);
        cg.connect(this.master);
        cl.start(cur + off);
        cl.stop(cur + off + 0.021);
      }
      cur += dur + 0.065;
    }
  }

  playChalkStroke(isEraser = false) {
    if (!this.ctx || this.muted) return;
    const nowMs = performance.now();
    if (nowMs - (this._lastChalkMs || 0) < (isEraser ? 75 : 52)) return;
    this._lastChalkMs = nowMs;

    const ctx = this.ctx;
    const t = ctx.currentTime;
    const dur = isEraser ? 0.075 : 0.048;
    const src = ctx.createBufferSource();
    src.buffer = this.sharedNoiseBuf || this._makeNoiseBuffer(2);
    src.playbackRate.value = isEraser ? (0.75 + Math.random() * 0.2) : (1.05 + Math.random() * 0.35);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = isEraser ? (520 + Math.random() * 180) : (2450 + Math.random() * 950);
    bp.Q.value = isEraser ? 1.1 : 2.3;

    const g = ctx.createGain();
    const peak = isEraser ? 0.055 : 0.042;
    g.gain.setValueAtTime(0.0008, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0006, t + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(t, Math.random() * 0.8, dur + 0.01);
  }

  playPenInscribe() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const buf = this.sharedNoiseBuf || this._makeNoiseBuffer(2);
    for (const [off, dur, freq, amp] of [
      [0.00, 0.065, 3100, 0.038],
      [0.09, 0.085, 2750, 0.042],
      [0.20, 0.055, 3400, 0.032],
    ]) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = freq;
      bp.Q.value = 3.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0006, t + off);
      g.gain.linearRampToValueAtTime(amp, t + off + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0006, t + off + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(t + off, Math.random() * 0.7, dur + 0.01);
    }
  }

  playMorseCallsign(pattern = '-.-. --.-  .-- ...-- ...- -.-.') {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.015;
    const unit = 0.056; // ~21 WPM crisp CW timing
    let cur = t0;
    for (let i = 0; i < pattern.length; i++) {
      const ch = pattern[i];
      if (ch === ' ') {
        cur += unit * 2.2;
        continue;
      }
      const dur = ch === '-' ? unit * 3.0 : unit;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(688, cur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, cur);
      g.gain.linearRampToValueAtTime(0.075, cur + 0.006);
      g.gain.setValueAtTime(0.070, cur + dur - 0.008);
      g.gain.exponentialRampToValueAtTime(0.0005, cur + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(cur);
      osc.stop(cur + dur + 0.01);
      cur += dur + unit;
    }
  }

  playMolecularBeamPulse() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.01;
    // 1. Fizeau slotted-disk vacuum chopper spin-up hum
    const chop = ctx.createOscillator();
    chop.type = 'sawtooth';
    chop.frequency.setValueAtTime(165, t0);
    chop.frequency.exponentialRampToValueAtTime(390, t0 + 0.42);
    chop.frequency.exponentialRampToValueAtTime(240, t0 + 0.85);
    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(520, t0);
    lp.Q.value = 4.5;
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.0005, t0);
    cg.gain.linearRampToValueAtTime(0.048, t0 + 0.06);
    cg.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.88);
    chop.connect(lp);
    lp.connect(cg);
    cg.connect(this.master);
    chop.start(t0);
    chop.stop(t0 + 0.90);

    // 2. Crisp spin-1/2 doublet galvanometer bell ping (m_s = -1/2, +1/2)
    for (const [freq, delay] of [[783.99, 0.18], [1174.66, 0.31]]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0 + delay);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, t0 + delay);
      g.gain.linearRampToValueAtTime(0.065, t0 + delay + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0005, t0 + delay + 0.55);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t0 + delay);
      osc.stop(t0 + delay + 0.58);
    }
  }

  playHydraulicSurge() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.01;
    const buf = this.sharedNoiseBuf || this._makeNoiseBuffer(2);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(340, t0);
    bp.frequency.exponentialRampToValueAtTime(920, t0 + 0.28);
    bp.frequency.exponentialRampToValueAtTime(460, t0 + 1.15);
    bp.Q.value = 1.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0006, t0);
    g.gain.linearRampToValueAtTime(0.095, t0 + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0006, t0 + 1.22);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + 1.25);
  }

  playRelayProofStep() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.01;
    // Rapid 1956 JOHNNIAC / IPL-V telephone-relay stepping clicks + proof-complete bell
    const steps = [0.00, 0.055, 0.105, 0.165, 0.215, 0.275, 0.340];
    const buf = this.sharedNoiseBuf || this._makeNoiseBuffer(2);
    for (let i = 0; i < steps.length; i++) {
      const st = t0 + steps[i];
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450 + (i % 3) * 380, st);
      bp.Q.value = 5.5;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0006, st);
      g.gain.linearRampToValueAtTime(0.055, st + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0006, st + 0.032);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(st, (i * 0.13) % 0.8, 0.038);
    }
    // Crisp Q.E.D. carriage bell chime
    const bell = ctx.createOscillator();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(1567.98, t0 + 0.39); // G6
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.0005, t0 + 0.39);
    bg.gain.linearRampToValueAtTime(0.072, t0 + 0.402);
    bg.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.92);
    bell.connect(bg);
    bg.connect(this.master);
    bell.start(t0 + 0.39);
    bell.stop(t0 + 0.95);
  }

  playTachistoscopeShutter() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.008;
    const buf = this.sharedNoiseBuf || this._makeNoiseBuffer(2);
    // Double leaf-shutter snap (open at t=0, close at t=+18 ms) + 1000 Hz Hipp chronoscope tone
    for (const off of [0.0, 0.024]) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2100, t0 + off);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0008, t0 + off);
      g.gain.linearRampToValueAtTime(0.08, t0 + off + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + off + 0.020);
      src.connect(hp);
      hp.connect(g);
      g.connect(this.master);
      src.start(t0 + off, 0.2 + off, 0.025);
    }
    const chrono = ctx.createOscillator();
    chrono.type = 'triangle';
    chrono.frequency.setValueAtTime(1000, t0 + 0.05);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.0005, t0 + 0.05);
    cg.gain.linearRampToValueAtTime(0.045, t0 + 0.065);
    cg.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.34);
    chrono.connect(cg);
    cg.connect(this.master);
    chrono.start(t0 + 0.05);
    chrono.stop(t0 + 0.36);
  }

  playGyrostatSpinUp() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.01;
    for (const [fStart, fEnd, amp] of [
      [110, 220, 0.055],
      [165, 330, 0.038],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(fStart, t0);
      osc.frequency.exponentialRampToValueAtTime(fEnd, t0 + 0.65);
      osc.frequency.exponentialRampToValueAtTime(fStart * 1.4, t0 + 1.15);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, t0);
      g.gain.linearRampToValueAtTime(amp, t0 + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0005, t0 + 1.20);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + 1.24);
    }
  }

  playSpeakingTubeWhistle() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.01;
    // Airy brass speaking-tube call whistle + hollow copper pipe resonance
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, t0);
    osc.frequency.linearRampToValueAtTime(659.25, t0 + 0.12);
    osc.frequency.setValueAtTime(659.25, t0 + 0.42);
    osc.frequency.exponentialRampToValueAtTime(523.25, t0 + 0.62);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0005, t0);
    g.gain.linearRampToValueAtTime(0.068, t0 + 0.04);
    g.gain.setValueAtTime(0.058, t0 + 0.42);
    g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.68);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + 0.72);
  }

  playPolaroidSonarSweep() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.01;
    // Rapid 12-transducer 1983 Polaroid ultrasonic rangefinder tick-chirp ring
    for (let i = 0; i < 12; i++) {
      const st = t0 + i * 0.046;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2400 + (i % 4) * 180, st);
      osc.frequency.exponentialRampToValueAtTime(1150, st + 0.028);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, st);
      g.gain.linearRampToValueAtTime(0.045, st + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0005, st + 0.032);
      osc.connect(g);
      g.connect(this.master);
      osc.start(st);
      osc.stop(st + 0.036);
    }
  }

  playPneumaticDispatch() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.01;
    // 1. Hollow Lamson brass carrier-tube "THOOMP" pop
    const pop = ctx.createOscillator();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(195, t0);
    pop.frequency.exponentialRampToValueAtTime(68, t0 + 0.14);
    const pg = ctx.createGain();
    pg.gain.setValueAtTime(0.001, t0);
    pg.gain.linearRampToValueAtTime(0.14, t0 + 0.012);
    pg.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.16);
    pop.connect(pg);
    pg.connect(this.master);
    pop.start(t0);
    pop.stop(t0 + 0.18);

    // 2. Compressed-air suction whoosh ascending the ceiling riser + arrival bell
    const buf = this.sharedNoiseBuf || this._makeNoiseBuffer(2);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(420, t0 + 0.04);
    bp.frequency.exponentialRampToValueAtTime(1650, t0 + 0.55);
    bp.Q.value = 2.4;
    const wg = ctx.createGain();
    wg.gain.setValueAtTime(0.0006, t0 + 0.04);
    wg.gain.linearRampToValueAtTime(0.075, t0 + 0.14);
    wg.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.62);
    src.connect(bp);
    bp.connect(wg);
    wg.connect(this.master);
    src.start(t0 + 0.04, 0.1, 0.60);

    const bell = ctx.createOscillator();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(1318.51, t0 + 0.58);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.0005, t0 + 0.58);
    bg.gain.linearRampToValueAtTime(0.06, t0 + 0.59);
    bg.gain.exponentialRampToValueAtTime(0.0005, t0 + 1.02);
    bell.connect(bg);
    bg.connect(this.master);
    bell.start(t0 + 0.58);
    bell.stop(t0 + 1.05);
  }

  playLetterpressPull() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.01;
    // Heavy cast-iron Albion toggle dwell thud + crisp tacky ink peel
    const thud = ctx.createOscillator();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(128, t0);
    thud.frequency.exponentialRampToValueAtTime(46, t0 + 0.16);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.001, t0);
    tg.gain.linearRampToValueAtTime(0.13, t0 + 0.01);
    tg.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.18);
    thud.connect(tg);
    tg.connect(this.master);
    thud.start(t0);
    thud.stop(t0 + 0.20);

    const buf = this.sharedNoiseBuf || this._makeNoiseBuffer(2);
    const peel = ctx.createBufferSource();
    peel.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2600, t0 + 0.22);
    hp.Q.value = 3.0;
    const pg = ctx.createGain();
    pg.gain.setValueAtTime(0.0005, t0 + 0.22);
    pg.gain.linearRampToValueAtTime(0.048, t0 + 0.28);
    pg.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.48);
    peel.connect(hp);
    hp.connect(pg);
    pg.connect(this.master);
    peel.start(t0 + 0.22, 0.3, 0.28);
  }

  playBessemerBlow() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.01;
    const buf = this.sharedNoiseBuf || this._makeNoiseBuffer(2);
    const blast = ctx.createBufferSource();
    blast.buffer = buf;
    blast.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(260, t0);
    bp.frequency.exponentialRampToValueAtTime(780, t0 + 0.35);
    bp.frequency.exponentialRampToValueAtTime(320, t0 + 1.05);
    bp.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0006, t0);
    g.gain.linearRampToValueAtTime(0.088, t0 + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0006, t0 + 1.10);
    blast.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    blast.start(t0, Math.random() * 0.4);
    blast.stop(t0 + 1.14);
  }

  playPiNetworkBeat(swr = 2.0, overload = false) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.008;

    if (overload) {
      const buzz = ctx.createOscillator();
      const bg = ctx.createGain();
      buzz.type = 'sawtooth';
      buzz.frequency.setValueAtTime(120, t0);
      buzz.frequency.linearRampToValueAtTime(92, t0 + 0.26);
      bg.gain.setValueAtTime(0.065, t0);
      bg.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.28);
      buzz.connect(bg);
      bg.connect(this.master);
      buzz.start(t0);
      buzz.stop(t0 + 0.30);
      return;
    }

    // Crisp ceramic rotary tap detent click + heterodyne beat converging on 688 Hz CW sidetone
    const clk = ctx.createOscillator();
    const cg = ctx.createGain();
    clk.type = 'triangle';
    clk.frequency.setValueAtTime(980, t0);
    clk.frequency.exponentialRampToValueAtTime(240, t0 + 0.022);
    cg.gain.setValueAtTime(0.055, t0);
    cg.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.026);
    clk.connect(cg);
    cg.connect(this.master);
    clk.start(t0);
    clk.stop(t0 + 0.03);

    const beatOffset = Math.max(0, (swr - 1.0) * 340);
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(688 + beatOffset * 1.35, t0 + 0.02);
    osc.frequency.exponentialRampToValueAtTime(688 + beatOffset, t0 + 0.19);
    og.gain.setValueAtTime(0.042, t0 + 0.02);
    og.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.22);
    osc.connect(og);
    og.connect(this.master);
    osc.start(t0 + 0.02);
    osc.stop(t0 + 0.24);
  }

  playCabHatchDrop(fallSec = 0.44) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.01;
    const dur = Math.max(0.32, Math.min(1.6, Number(fallSec) || 0.44));
    const buf = this.sharedNoiseBuf || this._makeNoiseBuffer(2);

    // 1. Shaft-air whoosh scaled to actual 1-, 2-, or 3-story drop duration!
    const whoosh = ctx.createBufferSource();
    whoosh.buffer = buf;
    whoosh.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(280, t0);
    bp.frequency.exponentialRampToValueAtTime(760, t0 + dur * 0.88);
    bp.Q.value = 1.2;
    const wg = ctx.createGain();
    wg.gain.setValueAtTime(0.001, t0);
    wg.gain.linearRampToValueAtTime(0.065, t0 + dur * 0.65);
    wg.gain.exponentialRampToValueAtTime(0.0008, t0 + dur + 0.04);
    whoosh.connect(bp);
    bp.connect(wg);
    wg.connect(this.master);
    whoosh.start(t0, 0.1);
    whoosh.stop(t0 + dur + 0.06);

    // 2. Cushioned oak-and-brass elevator cab floor landing thud + spring suspension creak
    const tLand = t0 + dur;
    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(118, tLand);
    thud.frequency.exponentialRampToValueAtTime(38, tLand + 0.22);
    tg.gain.setValueAtTime(0.14, tLand);
    tg.gain.exponentialRampToValueAtTime(0.0008, tLand + 0.26);
    thud.connect(tg);
    tg.connect(this.master);
    thud.start(tLand);
    thud.stop(tLand + 0.28);

    const creak = ctx.createOscillator();
    const cg = ctx.createGain();
    creak.type = 'triangle';
    creak.frequency.setValueAtTime(280, tLand + 0.03);
    creak.frequency.linearRampToValueAtTime(196, tLand + 0.20);
    cg.gain.setValueAtTime(0.035, tLand + 0.03);
    cg.gain.exponentialRampToValueAtTime(0.0006, tLand + 0.24);
    creak.connect(cg);
    cg.connect(this.master);
    creak.start(tLand + 0.03);
    creak.stop(tLand + 0.26);
  }

  playLiftCallTravel(travelSec = 0.9) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.01;
    const dur = Math.max(0.4, Math.min(2.4, Number(travelSec) || 0.9));

    const hum = ctx.createOscillator();
    const hg = ctx.createGain();
    hum.type = 'triangle';
    hum.frequency.setValueAtTime(92, t0);
    hum.frequency.linearRampToValueAtTime(128, t0 + dur * 0.5);
    hum.frequency.linearRampToValueAtTime(104, t0 + dur);
    hg.gain.setValueAtTime(0.001, t0);
    hg.gain.linearRampToValueAtTime(0.045, t0 + 0.12);
    hg.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    hum.connect(hg);
    hg.connect(this.master);
    hum.start(t0);
    hum.stop(t0 + dur + 0.02);
  }

  playEvaPodTelemetry() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.01;
    // Pure Discovery-era 2-note sinusoidal computer telemetry tone + quiet servo whir
    for (const [idx, freq] of [[0, 880], [1, 1318.5]]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const ts = t0 + idx * 0.11;
      osc.frequency.setValueAtTime(freq, ts);
      g.gain.setValueAtTime(0.0005, ts);
      g.gain.linearRampToValueAtTime(0.042, ts + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, ts + 0.24);
      osc.connect(g);
      g.connect(this.master);
      osc.start(ts);
      osc.stop(ts + 0.26);
    }
    const servo = ctx.createOscillator();
    const sg = ctx.createGain();
    servo.type = 'triangle';
    servo.frequency.setValueAtTime(165, t0 + 0.06);
    servo.frequency.linearRampToValueAtTime(215, t0 + 0.48);
    sg.gain.setValueAtTime(0.0005, t0 + 0.06);
    sg.gain.linearRampToValueAtTime(0.028, t0 + 0.14);
    sg.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.52);
    servo.connect(sg);
    sg.connect(this.master);
    servo.start(t0 + 0.06);
    servo.stop(t0 + 0.54);
  }

  playEvaPodLatch(docking = false) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.01;

    // 1. Heavy pneumatic umbilical ring clamp & seal hiss
    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(docking ? 96 : 132, t0);
    thud.frequency.exponentialRampToValueAtTime(34, t0 + 0.22);
    tg.gain.setValueAtTime(0.16, t0);
    tg.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.24);
    thud.connect(tg);
    tg.connect(this.master);
    thud.start(t0);
    thud.stop(t0 + 0.26);

    if (this.noiseBuf) {
      const hiss = ctx.createBufferSource();
      hiss.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(docking ? 1850 : 2900, t0 + 0.04);
      bp.Q.value = 1.8;
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.001, t0 + 0.04);
      hg.gain.linearRampToValueAtTime(0.065, t0 + 0.08);
      hg.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.46);
      hiss.connect(bp);
      bp.connect(hg);
      hg.connect(this.master);
      hiss.start(t0 + 0.04);
      hiss.stop(t0 + 0.48);
    }

    // 2. Discovery confirmation 2-tone beacon
    const notes = docking ? [659.25, 987.77] : [987.77, 659.25];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const ts = t0 + 0.14 + i * 0.11;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ts);
      g.gain.setValueAtTime(0.0005, ts);
      g.gain.linearRampToValueAtTime(0.045, ts + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, ts + 0.24);
      osc.connect(g);
      g.connect(this.master);
      osc.start(ts);
      osc.stop(ts + 0.26);
    });
  }

  playRcsPuff(intensity = 0.7) {
    if (!this.ctx || this.muted || !this.noiseBuf) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.005;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2400, t0);
    hp.Q.value = 1.2;
    const g = ctx.createGain();
    const peak = Math.min(0.048, 0.022 * intensity);
    g.gain.setValueAtTime(0.0006, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.13);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.master);
    src.start(t0);
    src.stop(t0 + 0.14);
  }
}
