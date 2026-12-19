/* ==========================================================================
   OCARINA HERO — Web Audio API Ocarina Synthesizer & Backing Band Engine
   Physics-inspired Helmholtz ceramic ocarina + Temple of Time reverb
   ========================================================================== */

(function (global) {
  'use strict';

  class OcarinaAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.ocarinaBus = null;
      this.backingBus = null;
      this.reverbNode = null;
      this.reverbSend = null;
      this.dryBus = null;
      this.noiseBuffer = null;

      this.activeVoices = new Map(); // voiceId -> voice object
      this.settings = {
        ocarinaVol: 0.80,
        backingVol: 0.55,
        reverbWet: 0.35,
        breathAmt: 0.45
      };
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();

        // Master limiter/compressor to prevent clipping during dense chords
        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.value = -10;
        compressor.knee.value = 18;
        compressor.ratio.value = 6;
        compressor.attack.value = 0.005;
        compressor.release.value = 0.15;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.92;

        this.dryBus = this.ctx.createGain();
        this.dryBus.gain.value = 0.85;

        this.ocarinaBus = this.ctx.createGain();
        this.ocarinaBus.gain.value = this.settings.ocarinaVol;

        this.backingBus = this.ctx.createGain();
        this.backingBus.gain.value = this.settings.backingVol;

        // Algorithmic Cathedral / Temple of Time Reverb
        this.reverbNode = this.ctx.createConvolver();
        this.reverbNode.buffer = this._createReverbImpulse(2.1, 2.8);

        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = this.settings.reverbWet;

        // Routing
        this.ocarinaBus.connect(this.dryBus);
        this.ocarinaBus.connect(this.reverbSend);
        this.backingBus.connect(this.dryBus);
        this.backingBus.connect(this.reverbSend);

        this.reverbSend.connect(this.reverbNode);
        this.reverbNode.connect(compressor);
        this.dryBus.connect(compressor);

        compressor.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        // Shared 2-second white/pinkish noise buffer for realistic breath turbulence
        this.noiseBuffer = this._createBreathNoiseBuffer(2.0);
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    }

    get currentTime() {
      return this.ctx ? this.ctx.currentTime : 0;
    }

    setSettings(partial) {
      Object.assign(this.settings, partial);
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      if (this.ocarinaBus) this.ocarinaBus.gain.setTargetAtTime(this.settings.ocarinaVol, t, 0.02);
      if (this.backingBus) this.backingBus.gain.setTargetAtTime(this.settings.backingVol, t, 0.02);
      if (this.reverbSend) this.reverbSend.gain.setTargetAtTime(this.settings.reverbWet, t, 0.02);
    }

    _createReverbImpulse(durationSec, decay) {
      const rate = this.ctx.sampleRate;
      const len = Math.floor(rate * durationSec);
      const impulse = this.ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const env = Math.pow(1 - i / len, decay);
          const raw = (Math.random() * 2 - 1) * env;
          // Gentle warm low-pass smoothing for stone cathedral air
          lp = lp * 0.65 + raw * 0.35;
          data[i] = lp;
        }
      }
      return impulse;
    }

    _createBreathNoiseBuffer(seconds) {
      const rate = this.ctx.sampleRate;
      const len = Math.floor(rate * seconds);
      const buffer = this.ctx.createBuffer(1, len, rate);
      const out = buffer.getChannelData(0);
      // Pink-tinted noise sounds much closer to real breath than harsh white noise
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        out[i] = (b0 + b1 + b2 + white * 0.14) * 0.55;
      }
      return buffer;
    }

    /**
     * Start a sustained realistic Ocarina voice
     */
    startNote(voiceId, baseFreq, options = {}) {
      this.init();
      // Release any previous voice on this ID cleanly
      if (this.activeVoices.has(voiceId)) {
        this.stopNote(voiceId, 0.04);
      }

      const t = options.startTime || this.ctx.currentTime;
      const semitones = options.semitoneOffset || 0;
      const freq = baseFreq * Math.pow(2, semitones / 12);
      const gainScale = options.gainScale ?? 1.0;
      const extraVib = options.vibratoExtra ? 1.0 : 0.0;

      // 1. Primary Helmholtz cavity fundamental (pure sine)
      const fundOsc = this.ctx.createOscillator();
      fundOsc.type = 'sine';
      // Subtle organic breath attack pitch settle (16ms crisp tonguing)
      fundOsc.frequency.setValueAtTime(freq * 0.996, t);
      fundOsc.frequency.exponentialRampToValueAtTime(freq, t + 0.018);

      // 2. Ceramic warmth overtones (soft 2nd + delicate 3rd harmonic)
      const harmOsc = this.ctx.createOscillator();
      harmOsc.type = 'sine';
      harmOsc.frequency.setValueAtTime(freq * 2, t);

      const harmGain = this.ctx.createGain();
      // Slightly less upper harmonic on very high notes so they stay sweet & flute-like
      const highTame = freq > 620 ? 0.055 : 0.095;
      harmGain.gain.setValueAtTime(highTame, t);

      const thirdOsc = this.ctx.createOscillator();
      thirdOsc.type = 'sine';
      thirdOsc.frequency.setValueAtTime(freq * 3, t);
      const thirdGain = this.ctx.createGain();
      thirdGain.gain.setValueAtTime(freq > 620 ? 0.01 : 0.022, t);

      // 3. Natural delayed Vibrato LFO (~5.2 Hz) that blooms gently on held notes
      const vibLfo = this.ctx.createOscillator();
      vibLfo.type = 'sine';
      vibLfo.frequency.setValueAtTime(extraVib ? 6.0 : 5.2, t);

      const vibGain = this.ctx.createGain();
      const baseVibDepth = freq * (extraVib ? 0.015 : 0.0055);
      vibGain.gain.setValueAtTime(0.0001, t);
      vibGain.gain.setValueAtTime(0.0001, t + 0.14);
      vibGain.gain.linearRampToValueAtTime(baseVibDepth, t + 0.42);

      vibLfo.connect(vibGain);
      vibGain.connect(fundOsc.frequency);
      vibGain.connect(harmOsc.frequency);

      // 4. Breath turbulence & crisp labium "chiff"
      const noiseSrc = this.ctx.createBufferSource();
      noiseSrc.buffer = this.noiseBuffer;
      noiseSrc.loop = true;

      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(Math.min(3200, freq * 1.55), t);
      noiseFilter.Q.setValueAtTime(4.8, t);

      const breathScalar = this.settings.breathAmt;
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.0001, t);
      // Fast natural tonguing chiff (15ms), settling into soft warm air
      noiseGain.gain.linearRampToValueAtTime(0.095 * breathScalar * gainScale, t + 0.014);
      noiseGain.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.022 * breathScalar * gainScale), t + 0.075);

      // 5. Crisp, natural Ocarina Amplitude Envelope (agile on fast rhythms, warm on holds)
      const voiceGain = this.ctx.createGain();
      voiceGain.gain.setValueAtTime(0.0001, t);
      voiceGain.gain.linearRampToValueAtTime(0.44 * gainScale, t + 0.018);
      voiceGain.gain.setTargetAtTime(0.37 * gainScale, t + 0.04, 0.14);

      // Warm ceramic chamber low-pass resonance
      const bodyFilter = this.ctx.createBiquadFilter();
      bodyFilter.type = 'lowpass';
      bodyFilter.frequency.setValueAtTime(Math.min(2900, freq * 4.2), t);
      bodyFilter.Q.setValueAtTime(1.1, t);

      // Connect voice graph
      fundOsc.connect(bodyFilter);
      harmOsc.connect(harmGain);
      harmGain.connect(bodyFilter);
      thirdOsc.connect(thirdGain);
      thirdGain.connect(bodyFilter);
      bodyFilter.connect(voiceGain);

      noiseSrc.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.ocarinaBus);

      voiceGain.connect(this.ocarinaBus);

      fundOsc.start(t);
      harmOsc.start(t);
      thirdOsc.start(t);
      vibLfo.start(t);
      noiseSrc.start(t, Math.random() * 1.2);

      const voice = {
        baseFreq,
        fundOsc,
        harmOsc,
        thirdOsc,
        vibLfo,
        vibGain,
        noiseSrc,
        noiseFilter,
        noiseGain,
        voiceGain,
        stopped: false
      };

      this.activeVoices.set(voiceId, voice);

      if (options.autoStopAfter) {
        this._scheduleVoiceStop(voiceId, voice, t + options.autoStopAfter, 0.12);
      }

      return voice;
    }

    updateLiveModifiers(semitoneOffset, extraVibrato) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      for (const voice of this.activeVoices.values()) {
        if (voice.stopped) continue;
        const targetFreq = voice.baseFreq * Math.pow(2, semitoneOffset / 12);
        voice.fundOsc.frequency.setTargetAtTime(targetFreq, t, 0.022);
        voice.harmOsc.frequency.setTargetAtTime(targetFreq * 2, t, 0.022);
        voice.noiseFilter.frequency.setTargetAtTime(targetFreq * 1.48, t, 0.025);
        voice.vibLfo.frequency.setTargetAtTime(extraVibrato ? 6.4 : 5.3, t, 0.04);
        voice.vibGain.gain.setTargetAtTime(targetFreq * (extraVibrato ? 0.018 : 0.0065), t, 0.04);
      }
    }

    _scheduleVoiceStop(voiceId, voice, stopAt, releaseSec = 0.13) {
      if (!this.ctx || voice.stopped) return;
      voice.stopped = true;
      const t = Math.max(stopAt, this.ctx.currentTime);
      try {
        voice.voiceGain.gain.cancelScheduledValues(t);
        voice.voiceGain.gain.setValueAtTime(Math.max(0.0005, voice.voiceGain.gain.value), t);
        voice.voiceGain.gain.exponentialRampToValueAtTime(0.0001, t + releaseSec);

        voice.noiseGain.gain.cancelScheduledValues(t);
        voice.noiseGain.gain.setValueAtTime(Math.max(0.0002, voice.noiseGain.gain.value), t);
        voice.noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + releaseSec * 0.7);

        const killAt = t + releaseSec + 0.03;
        voice.fundOsc.stop(killAt);
        voice.harmOsc.stop(killAt);
        if (voice.thirdOsc) voice.thirdOsc.stop(killAt);
        voice.vibLfo.stop(killAt);
        voice.noiseSrc.stop(killAt);
      } catch (_) {
        // Already stopped
      }
      if (this.activeVoices.get(voiceId) === voice) {
        this.activeVoices.delete(voiceId);
      }
    }

    stopNote(voiceId, releaseSec = 0.13) {
      const voice = this.activeVoices.get(voiceId);
      if (!voice) return;
      this._scheduleVoiceStop(voiceId, voice, this.currentTime, releaseSec);
    }

    stopAllNotes() {
      for (const [id, voice] of Array.from(this.activeVoices.entries())) {
        this._scheduleVoiceStop(id, voice, this.currentTime, 0.07);
      }
    }

    /**
     * One-shot timed Ocarina note (for previews / auto-demo / reprises)
     */
    playTimedNote(freq, startTime, durationSec, gainScale = 0.9) {
      this.init();
      const id = 'timed_' + Math.random().toString(36).slice(2);
      const voice = this.startNote(id, freq, {
        startTime,
        gainScale,
        autoStopAfter: Math.max(0.12, durationSec)
      });
      return voice;
    }

    // ========================================================================
    // PROCEDURAL BACKING BAND INSTRUMENTS (Synced to Web Audio Master Clock)
    // ========================================================================

    playBackingChord(style, freqs, startTime, beatSec, durBeats) {
      if (!this.ctx || !freqs || !freqs.length) return;
      const totalSec = durBeats * beatSec;

      switch (style) {
        case 'harp-waltz':
        case 'water-harp':
          this._scheduleHarpArpeggio(freqs, startTime, beatSec, durBeats, style === 'water-harp');
          this._scheduleWarmPad(freqs, startTime, totalSec, 0.11);
          break;

        case 'accordion-waltz':
          // Iconic oom-pah-pah 3/4 waltz for Song of Storms!
          this._scheduleBassNote(freqs[0] * 0.5, startTime, beatSec * 0.85, 0.24);
          if (durBeats >= 2) this._scheduleAccordionChord(freqs, startTime + beatSec, beatSec * 0.65, 0.14);
          if (durBeats >= 3) this._scheduleAccordionChord(freqs, startTime + beatSec * 2, beatSec * 0.65, 0.12);
          break;

        case 'forest-groove':
          // Lost Woods bouncy marimba + woodblock pulse
          for (let b = 0; b < durBeats; b++) {
            const bt = startTime + b * beatSec;
            const noteIdx = b % freqs.length;
            this._schedulePluck(freqs[noteIdx] * (b === 0 ? 0.5 : 1), bt, 0.22, b === 0 ? 0.22 : 0.14, 'triangle');
            if (b % 2 === 1) {
              this._scheduleWoodblock(bt, 0.09);
            }
          }
          break;

        case 'bolero-percussion':
          // Driving Spanish bolero bass + snare/timpani march
          this._schedulePluck(freqs[0] * 0.5, startTime, 0.45, 0.26, 'sawtooth');
          this._schedulePluck(freqs[1] || freqs[0], startTime + beatSec * 1.5, 0.35, 0.16, 'triangle');
          this._schedulePluck(freqs[2] || freqs[0], startTime + beatSec * 2.5, 0.35, 0.16, 'triangle');
          for (let b = 0; b < durBeats; b++) {
            const bt = startTime + b * beatSec;
            this._scheduleSnareBrush(bt, b === 0 ? 0.15 : 0.08);
            if (b === 1 || b === 3) {
              this._scheduleSnareBrush(bt + beatSec * 0.5, 0.06);
              this._scheduleSnareBrush(bt + beatSec * 0.75, 0.06);
            }
          }
          break;

        case 'ranch-guitar':
        case 'desert-guitar':
          // Warm acoustic guitar arpeggio strum
          this._schedulePluck(freqs[0] * 0.5, startTime, totalSec * 0.7, 0.22, 'triangle');
          for (let i = 0; i < Math.min(durBeats * 2, 8); i++) {
            const f = freqs[i % freqs.length];
            this._schedulePluck(f, startTime + i * beatSec * 0.5, 0.55, 0.11, 'triangle');
          }
          break;

        case 'temple-organ':
          // Deep Cathedral organ + subtle chime
          this._scheduleWarmPad(freqs, startTime, totalSec * 0.96, 0.17);
          this._scheduleBassNote(freqs[0] * 0.5, startTime, totalSec * 0.9, 0.18);
          this._scheduleChime(freqs[freqs.length - 1] * 2, startTime, 1.2, 0.06);
          break;

        case 'celesta-radiant':
          // Sparkling high celesta arpeggios
          this._scheduleWarmPad(freqs, startTime, totalSec * 0.9, 0.10);
          freqs.forEach((f, idx) => {
            this._scheduleChime(f * 2, startTime + idx * beatSec * 0.35, 0.9, 0.11);
          });
          break;

        case 'shadow-mystic':
          // Haunting minor drone + dark harp pluck
          this._scheduleWarmPad([freqs[0] * 0.5, freqs[0]], startTime, totalSec * 0.98, 0.16);
          freqs.forEach((f, idx) => {
            this._schedulePluck(f, startTime + idx * beatSec * 0.75, 0.9, 0.12, 'sine');
          });
          break;

        case 'cumbia-sonidero':
          // Smooth, musical Cumbia backing: warm tumbao bass + gentle guiro + soft cowbell + Rhodes offbeat chops
          this._scheduleBassNote(freqs[0] * 0.5, startTime, beatSec * 0.85, 0.24);
          if (durBeats >= 2) this._scheduleBassNote((freqs[1] || freqs[0]) * 0.5, startTime + beatSec * 1.5, beatSec * 0.65, 0.20);
          if (durBeats >= 3) this._scheduleBassNote((freqs[2] || freqs[0]) * 0.5, startTime + beatSec * 2.5, beatSec * 0.65, 0.20);
          if (durBeats >= 4) this._scheduleBassNote(freqs[0] * 0.5, startTime + beatSec * 3.5, beatSec * 0.42, 0.18);
          for (let b = 0; b < durBeats; b++) {
            const bt = startTime + b * beatSec;
            // Subtle guiro groove
            this._scheduleSnareBrush(bt, 0.055);
            this._scheduleSnareBrush(bt + beatSec * 0.5, 0.035);
            this._scheduleSnareBrush(bt + beatSec * 0.75, 0.045);
            // Soft warm cowbell
            this._scheduleCowbell(bt, b % 2 === 0 ? 0.075 : 0.048);
            // Warm triangle piano/accordion offbeat chop (never harsh)
            freqs.forEach(f => {
              this._schedulePluck(f, bt + beatSec * 0.5, beatSec * 0.36, 0.048, 'triangle');
            });
          }
          break;

        case 'overworld-heroic':
          // Heroic Hyrule Overworld orchestral march: warm strings pad + marching snare + timpani bass
          this._scheduleWarmPad(freqs, startTime, totalSec * 0.94, 0.14);
          for (let b = 0; b < durBeats; b++) {
            const bt = startTime + b * beatSec;
            this._scheduleBassNote(freqs[0] * 0.5, bt, beatSec * 0.65, b === 0 ? 0.24 : 0.14);
            this._scheduleSnareBrush(bt, b === 0 ? 0.09 : 0.05);
            if (b === 1 || b === 3) {
              this._scheduleSnareBrush(bt + beatSec * 0.5, 0.045);
              this._scheduleSnareBrush(bt + beatSec * 0.75, 0.055);
            }
          }
          break;

        default:
          this._scheduleWarmPad(freqs, startTime, totalSec * 0.9, 0.14);
      }
    }

    _scheduleCowbell(time, peakGain) {
      [560, 845].forEach(f => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(f, time);
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(720, time);
        filter.Q.setValueAtTime(2.5, time);
        gain.gain.setValueAtTime(peakGain * 0.5, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.backingBus);
        osc.start(time);
        osc.stop(time + 0.1);
      });
    }

    _scheduleHarpArpeggio(freqs, startTime, beatSec, durBeats, glassy) {
      const steps = Math.max(3, Math.floor(durBeats * 2));
      for (let i = 0; i < steps; i++) {
        const f = freqs[i % freqs.length] * (i >= freqs.length ? 2 : 1);
        this._schedulePluck(f, startTime + i * beatSec * 0.5, 0.85, glassy ? 0.11 : 0.12, glassy ? 'sine' : 'triangle');
      }
    }

    _schedulePluck(freq, time, durSec, peakGain, waveType = 'triangle') {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = waveType;
      osc.frequency.setValueAtTime(freq, time);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(2600, freq * 4), time);
      filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.2), time + durSec);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakGain, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + durSec);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.backingBus);
      osc.start(time);
      osc.stop(time + durSec + 0.04);
    }

    _scheduleWarmPad(freqs, startTime, durSec, peakGain) {
      freqs.forEach(f => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, startTime);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(920, startTime);

        const g = peakGain / Math.max(1, freqs.length * 0.65);
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(g, startTime + Math.min(0.25, durSec * 0.25));
        gain.gain.setValueAtTime(g * 0.85, startTime + Math.max(0.26, durSec - 0.2));
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.backingBus);
        osc.start(startTime);
        osc.stop(startTime + durSec + 0.05);
      });
    }

    _scheduleAccordionChord(freqs, startTime, durSec, peakGain) {
      freqs.forEach(f => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, startTime);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1150, startTime);

        const g = peakGain / freqs.length;
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(g, startTime + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.backingBus);
        osc.start(startTime);
        osc.stop(startTime + durSec + 0.03);
      });
    }

    _scheduleBassNote(freq, startTime, durSec, peakGain) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.backingBus);
      osc.start(startTime);
      osc.stop(startTime + durSec + 0.04);
    }

    _scheduleChime(freq, startTime, durSec, peakGain) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec);
      osc.connect(gain);
      gain.connect(this.backingBus);
      osc.start(startTime);
      osc.stop(startTime + durSec + 0.03);
    }

    _scheduleWoodblock(time, peakGain) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(840, time);
      osc.frequency.exponentialRampToValueAtTime(520, time + 0.04);
      gain.gain.setValueAtTime(peakGain, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);
      osc.connect(gain);
      gain.connect(this.backingBus);
      osc.start(time);
      osc.stop(time + 0.06);
    }

    _scheduleSnareBrush(time, peakGain) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1600, time);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(peakGain, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.backingBus);
      src.start(time, Math.random());
      src.stop(time + 0.1);
    }

    // ========================================================================
    // GAME FEEDBACK SFX
    // ========================================================================

    playMetronomeTick(time, isAccent) {
      this.init();
      const t = time || this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isAccent ? 1180 : 780, t);
      gain.gain.setValueAtTime(isAccent ? 0.16 : 0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      osc.connect(gain);
      gain.connect(this.dryBus);
      osc.start(t);
      osc.stop(t + 0.055);
    }

    playMissSound() {
      this.init();
      const t = this.ctx.currentTime;
      // Subtle muffled off-breath wood tap (never annoying)
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(145, t);
      osc.frequency.exponentialRampToValueAtTime(92, t + 0.09);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      osc.connect(gain);
      gain.connect(this.dryBus);
      osc.start(t);
      osc.stop(t + 0.12);
    }

    playDiscoveryChime() {
      this.init();
      const t = this.ctx.currentTime;
      // Iconic Zelda magical song discovered chime (ascending sparkling arpeggio)
      const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
      notes.forEach((f, i) => {
        const st = t + i * 0.085;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.0001, st);
        gain.gain.linearRampToValueAtTime(0.22, st + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, st + 0.75);
        osc.connect(gain);
        gain.connect(this.ocarinaBus);
        osc.start(st);
        osc.stop(st + 0.8);
      });
    }

    playTriforceActivate() {
      this.init();
      const t = this.ctx.currentTime;
      [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
        const st = t + i * 0.04;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.0001, st);
        gain.gain.linearRampToValueAtTime(0.16, st + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, st + 0.9);
        osc.connect(gain);
        gain.connect(this.ocarinaBus);
        osc.start(st);
        osc.stop(st + 0.95);
      });
    }
  }

  global.OcarinaAudio = new OcarinaAudioEngine();
})(window);
