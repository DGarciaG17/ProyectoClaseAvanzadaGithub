/* ==========================================================================
   OCARINA HERO — Main Game Controller, Timing Engine & Free Play Recognizer
   ========================================================================== */

(function (global) {
  'use strict';

  const { LANES, KEY_PRESETS, SONGS, toSpanishNote } = global.OcarinaData;
  const Audio = global.OcarinaAudio;
  const { createVerticalOcarinaSVG, createOcarinaSVG, HighwayRenderer, AmbientRenderer } = global.OcarinaVisuals;

  const STORAGE_KEY = 'ocarina_hero_scores_v1';

  const DIFFICULTY_CFG = {
    easy: { label: 'Fácil', lookahead: 2.35, perfect: 0.078, great: 0.140, good: 0.205 },
    medium: { label: 'Medio', lookahead: 1.95, perfect: 0.065, great: 0.120, good: 0.180 },
    hard: { label: 'Difícil', lookahead: 1.48, perfect: 0.048, great: 0.095, good: 0.140 }
  };

  class OcarinaHeroApp {
    constructor() {
      // App State
      this.mode = 'hero'; // 'hero' | 'freeplay' | 'songbook'
      this.filter = 'all';
      this.selectedSong = SONGS[0];
      this.difficulty = 'medium';
      this.speedMult = 1.0;
      this.keyPreset = 'asdfg';
      this.backingEnabled = true;
      this.metronomeEnabled = false;
      this.autoPlay = false;

      // Gameplay State
      this.playState = 'idle'; // 'idle' | 'playing' | 'paused' | 'finished'
      this.songStartAudioTime = 0;
      this.pausedAtSongTime = 0;
      this.songTime = 0;
      this.countInBeats = 4;
      this.songEndTime = 0;
      this.chartNotes = [];
      this.scheduledChordIdx = 0;
      this.scheduledBeatIdx = -999;
      this.lastCountNum = null;

      // Score & Stats
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.magic = 0; // 0..100
      this.triforceActive = false;
      this.counts = { perf: 0, great: 0, good: 0, miss: 0 };
      this.highScores = this._loadHighScores();

      // Input State
      this.pressedLanes = [false, false, false, false, false];
      this.activeSustainByLane = [null, null, null, null, null];
      this.freeplayModifiers = { sharp: false, flat: false, vibrato: false };
      this.freeplayBuffer = []; // last 12 lanes played
      this.lastRecognizedSong = null;

      // Renderers
      this.highway = null;
      this.ambient = null;
      this.lastFrameTs = performance.now();

      this._cacheDOM();
      this._initVisuals();
      this._bindEvents();
      this._renderSongList();
      this._renderSongbook();
      this._renderFreeplayCheatSheet();
      this._selectSong(SONGS[0]);
      this._applyKeyPreset('asdfg');
      this._startMainLoop();
    }

    _cacheDOM() {
      this.el = {
        songList: document.getElementById('songList'),
        staffCategoryBadge: document.getElementById('staffCategoryBadge'),
        staffSongTitle: document.getElementById('staffSongTitle'),
        staffSongSub: document.getElementById('staffSongSub'),
        staffPattern: document.getElementById('staffPattern'),
        staffNotesTrack: document.getElementById('staffNotesTrack'),

        // Views
        viewHero: document.getElementById('viewHero'),
        viewFreeplay: document.getElementById('viewFreeplay'),
        viewSongbook: document.getElementById('viewSongbook'),

        // HUD
        hudScore: document.getElementById('hudScore'),
        hudBest: document.getElementById('hudBest'),
        hudCombo: document.getElementById('hudCombo'),
        hudMultiplier: document.getElementById('hudMultiplier'),
        multiplierRing: document.getElementById('multiplierRing'),
        streakDots: document.getElementById('streakDots'),
        magicCard: document.getElementById('magicCard'),
        hudMagicPct: document.getElementById('hudMagicPct'),
        magicBarFill: document.getElementById('magicBarFill'),
        btnTriforcePower: document.getElementById('btnTriforcePower'),
        hudAccuracy: document.getElementById('hudAccuracy'),
        cntPerf: document.getElementById('cntPerf'),
        cntGreat: document.getElementById('cntGreat'),
        cntGood: document.getElementById('cntGood'),
        cntMiss: document.getElementById('cntMiss'),
        livePitchReadout: document.getElementById('livePitchReadout'),
        songProgressFill: document.getElementById('songProgressFill'),

        // Highway Overlay & Controls
        highwayCanvas: document.getElementById('highwayCanvas'),
        ambientCanvas: document.getElementById('ambientCanvas'),
        highwayOverlay: document.getElementById('highwayOverlay'),
        overlayEmblem: document.getElementById('overlayEmblem'),
        overlayTitle: document.getElementById('overlayTitle'),
        overlayDesc: document.getElementById('overlayDesc'),
        overlayKeyHint: document.getElementById('overlayKeyHint'),
        diffCountEasy: document.getElementById('diffCountEasy'),
        diffCountMedium: document.getElementById('diffCountMedium'),
        diffCountHard: document.getElementById('diffCountHard'),
        countdownBanner: document.getElementById('countdownBanner'),
        magicToast: document.getElementById('magicToast'),
        magicToastText: document.getElementById('magicToastText'),

        btnStartSong: document.getElementById('btnStartSong'),
        btnDemoSong: document.getElementById('btnDemoSong'),
        btnPause: document.getElementById('btnPause'),
        btnRestart: document.getElementById('btnRestart'),
        chkBacking: document.getElementById('chkBacking'),
        chkMetronome: document.getElementById('chkMetronome'),
        chkAutoPlay: document.getElementById('chkAutoPlay'),
        keyPresetSelect: document.getElementById('keyPresetSelect'),

        // Ocarina SVG wrappers & 5-Pill Live Note Ticker
        heroOcarinaWrap: document.getElementById('heroOcarinaWrap'),
        freeplayOcarinaWrap: document.getElementById('freeplayOcarinaWrap'),
        keyLegendMini: document.getElementById('keyLegendMini'),
        tickM2: document.getElementById('tickM2'),
        tickM1: document.getElementById('tickM1'),
        tickNow: document.getElementById('tickNow'),
        tickNowPitch: document.getElementById('tickNowPitch'),
        tickNowSub: document.getElementById('tickNowSub'),
        tickP1: document.getElementById('tickP1'),
        tickP2: document.getElementById('tickP2'),

        // Freeplay
        recognitionBanner: document.getElementById('recognitionBanner'),
        recognitionText: document.getElementById('recognitionText'),
        btnClearBuffer: document.getElementById('btnClearBuffer'),
        btnPlayRecognized: document.getElementById('btnPlayRecognized'),
        freeplayCheatSheet: document.getElementById('freeplayCheatSheet'),
        modFlat: document.getElementById('modFlat'),
        modSharp: document.getElementById('modSharp'),
        modVibrato: document.getElementById('modVibrato'),

        // Songbook
        songbookCards: document.getElementById('songbookCards'),

        // Results Modal
        resultsModal: document.getElementById('resultsModal'),
        resRank: document.getElementById('resRank'),
        resSongTitle: document.getElementById('resSongTitle'),
        resDifficultyText: document.getElementById('resDifficultyText'),
        resScore: document.getElementById('resScore'),
        resAccuracy: document.getElementById('resAccuracy'),
        resMaxCombo: document.getElementById('resMaxCombo'),
        resBestTag: document.getElementById('resBestTag'),
        resPerf: document.getElementById('resPerf'),
        resGreat: document.getElementById('resGreat'),
        resGood: document.getElementById('resGood'),
        resMiss: document.getElementById('resMiss'),
        btnResReplay: document.getElementById('btnResReplay'),
        btnResNext: document.getElementById('btnResNext'),
        btnResClose: document.getElementById('btnResClose'),

        // Settings Modal
        settingsModal: document.getElementById('settingsModal'),
        btnAudioSettings: document.getElementById('btnAudioSettings'),
        btnCloseSettings: document.getElementById('btnCloseSettings'),
        btnDoneSettings: document.getElementById('btnDoneSettings'),
        rngOcarinaVol: document.getElementById('rngOcarinaVol'),
        rngBackingVol: document.getElementById('rngBackingVol'),
        rngReverb: document.getElementById('rngReverb'),
        rngBreath: document.getElementById('rngBreath'),
        valOcarinaVol: document.getElementById('valOcarinaVol'),
        valBackingVol: document.getElementById('valBackingVol'),
        valReverb: document.getElementById('valReverb'),
        valBreath: document.getElementById('valBreath')
      };
    }

    _initVisuals() {
      this.el.heroOcarinaWrap.innerHTML = createVerticalOcarinaSVG('vertOca');
      this.el.freeplayOcarinaWrap.innerHTML = createOcarinaSVG('freeOca');
      this.highway = new HighwayRenderer(this.el.highwayCanvas);
      this.ambient = new AmbientRenderer(this.el.ambientCanvas);
    }

    _bindEvents() {
      window.addEventListener('resize', () => {
        this.highway.resize();
        this.ambient.resize();
      });

      // Mode Tabs
      document.querySelectorAll('.mode-tab').forEach(btn => {
        btn.addEventListener('click', () => this._switchMode(btn.dataset.mode));
      });

      // Sidebar Filters
      document.querySelectorAll('.filter-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.filter = btn.dataset.filter;
          this._renderSongList();
        });
      });

      // Difficulty Selector (Overlay + Sidebar Practice Panel synchronized)
      const setDifficulty = (diff, restartIfActive) => {
        if (!DIFFICULTY_CFG[diff]) return;
        this.difficulty = diff;
        document.querySelectorAll('.diff-btn, .side-diff-btn').forEach(b => {
          b.classList.toggle('active', b.dataset.diff === diff);
        });
        if (restartIfActive && (this.playState === 'playing' || this.playState === 'paused')) {
          this.startSong(this.autoPlay);
        }
      };

      document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.addEventListener('click', () => setDifficulty(btn.dataset.diff, false));
      });
      document.querySelectorAll('.side-diff-btn').forEach(btn => {
        btn.addEventListener('click', () => setDifficulty(btn.dataset.diff, true));
      });

      // Speed Selector
      document.querySelectorAll('#speedPills .speed-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#speedPills .speed-pill').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.speedMult = parseFloat(btn.dataset.speed);
          if (this.playState === 'playing' || this.playState === 'paused') {
            this.startSong(this.autoPlay);
          }
        });
      });

      // Start / Demo / Pause / Restart / Triforce Power
      this.el.btnStartSong.addEventListener('click', () => {
        this.autoPlay = false;
        this.el.chkAutoPlay.checked = false;
        this.startSong(false);
      });
      this.el.btnDemoSong.addEventListener('click', () => {
        this.autoPlay = true;
        this.el.chkAutoPlay.checked = true;
        this.startSong(true);
      });
      this.el.btnPause.addEventListener('click', () => this.togglePause());
      this.el.btnRestart.addEventListener('click', () => this.startSong(this.autoPlay));
      this.el.btnTriforcePower.addEventListener('click', () => this.activateTriforcePower());

      this.el.chkBacking.addEventListener('change', e => { this.backingEnabled = e.target.checked; e.target.blur(); });
      this.el.chkMetronome.addEventListener('change', e => { this.metronomeEnabled = e.target.checked; e.target.blur(); });
      this.el.chkAutoPlay.addEventListener('change', e => {
        this.autoPlay = e.target.checked;
        if (!this.autoPlay) this._releaseAllInputs();
        e.target.blur();
      });

      this.el.keyPresetSelect.addEventListener('change', e => {
        this._applyKeyPreset(e.target.value);
        e.target.blur();
      });

      // Freeplay controls
      this.el.btnClearBuffer.addEventListener('click', () => this._clearFreeplayBuffer());
      this.el.btnPlayRecognized.addEventListener('click', () => {
        if (this.lastRecognizedSong) this.previewSongMotif(this.lastRecognizedSong);
      });

      // Touch & Mouse bindings for receptors, freeplay pads, and Ocarina SVG holes
      const bindLaneTriggers = selector => {
        document.querySelectorAll(selector).forEach(el => {
          const lane = parseInt(el.dataset.lane, 10);
          const down = ev => {
            ev.preventDefault();
            this._onLaneDown(lane);
          };
          const up = ev => {
            ev.preventDefault();
            this._onLaneUp(lane);
          };
          el.addEventListener('pointerdown', down);
          el.addEventListener('pointerup', up);
          el.addEventListener('pointerleave', () => { if (this.pressedLanes[lane]) this._onLaneUp(lane); });
          el.addEventListener('pointercancel', up);
        });
      };
      bindLaneTriggers('.lane-touch-btn');
      bindLaneTriggers('.note-pad');
      bindLaneTriggers('.oca-hole');

      // Keyboard Events
      window.addEventListener('keydown', e => this._handleKeyDown(e));
      window.addEventListener('keyup', e => this._handleKeyUp(e));
      window.addEventListener('blur', () => this._releaseAllInputs());

      // Results Modal Buttons
      this.el.btnResReplay.addEventListener('click', () => {
        this.el.resultsModal.classList.add('hidden');
        this.startSong(this.autoPlay);
      });
      this.el.btnResNext.addEventListener('click', () => {
        this.el.resultsModal.classList.add('hidden');
        const idx = SONGS.findIndex(s => s.id === this.selectedSong.id);
        const next = SONGS[(idx + 1) % SONGS.length];
        this._selectSong(next);
        this.startSong(false);
      });
      this.el.btnResClose.addEventListener('click', () => {
        this.el.resultsModal.classList.add('hidden');
        this._showOverlay();
      });

      // Settings Modal
      const closeSettings = () => this.el.settingsModal.classList.add('hidden');
      this.el.btnAudioSettings.addEventListener('click', () => this.el.settingsModal.classList.remove('hidden'));
      this.el.btnCloseSettings.addEventListener('click', closeSettings);
      this.el.btnDoneSettings.addEventListener('click', closeSettings);

      const bindSlider = (input, label, key) => {
        input.addEventListener('input', () => {
          const val = parseInt(input.value, 10);
          label.textContent = `${val}%`;
          Audio.setSettings({ [key]: val / 100 });
        });
      };
      bindSlider(this.el.rngOcarinaVol, this.el.valOcarinaVol, 'ocarinaVol');
      bindSlider(this.el.rngBackingVol, this.el.valBackingVol, 'backingVol');
      bindSlider(this.el.rngReverb, this.el.valReverb, 'reverbWet');
      bindSlider(this.el.rngBreath, this.el.valBreath, 'breathAmt');
    }

    // ========================================================================
    // KEYBOARD MAPPING & INPUT HANDLING
    // ========================================================================

    _applyKeyPreset(presetId) {
      this.keyPreset = presetId;
      const preset = KEY_PRESETS[presetId] || KEY_PRESETS.asdfg;

      document.querySelectorAll('[data-keylabel]').forEach(el => {
        const lane = parseInt(el.dataset.keylabel, 10);
        el.textContent = preset.labels[lane];
      });

      this.el.overlayKeyHint.textContent = `Teclas activas: ${preset.labels.join(' • ')} (y también números 1–5)`;

      // Update mini legend under Hero Ocarina
      this.el.keyLegendMini.innerHTML = LANES.map((lane, i) => `
        <div class="kl-chip" style="border-color: ${lane.color}55">
          <b style="color: ${lane.color}">${lane.symbol}</b>
          <span class="mono">${preset.labels[i]}</span>
        </div>
      `).join('');
    }

    _resolveLaneFromKey(code) {
      const preset = KEY_PRESETS[this.keyPreset] || KEY_PRESETS.asdfg;
      const idx = preset.codes.indexOf(code);
      if (idx !== -1) return idx;
      // Number keys 1..5 always work across all presets!
      const digits = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'];
      return digits.indexOf(code);
    }

    _handleKeyDown(e) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

      // Global shortcuts in Hero mode
      if (this.mode === 'hero') {
        if ((e.code === 'Escape' || e.code === 'KeyP') && (this.playState === 'playing' || this.playState === 'paused')) {
          e.preventDefault();
          this.togglePause();
          return;
        }
        if (e.code === 'KeyR' && (this.playState === 'playing' || this.playState === 'paused')) {
          e.preventDefault();
          this.startSong(this.autoPlay);
          return;
        }
        if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'Enter') && this.playState === 'playing') {
          if (this.magic >= 50 && !this.triforceActive) {
            e.preventDefault();
            this.activateTriforcePower();
            return;
          }
        }
      }

      // Expressive Modifiers in Free Play (Sharp / Flat / Vibrato)
      if (this.mode === 'freeplay') {
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          this.freeplayModifiers.sharp = true;
          this._syncFreeplayModifiers();
          return;
        }
        if (e.code === 'ControlLeft' || e.code === 'ControlRight' || e.code === 'AltLeft') {
          this.freeplayModifiers.flat = true;
          this._syncFreeplayModifiers();
          return;
        }
        if (e.code === 'KeyV') {
          this.freeplayModifiers.vibrato = true;
          this._syncFreeplayModifiers();
          return;
        }
      }

      const lane = this._resolveLaneFromKey(e.code);
      if (lane === -1) return;

      e.preventDefault();
      if (e.repeat) return; // Crucial: prevent OS key-repeat phantom hits!
      this._onLaneDown(lane);
    }

    _handleKeyUp(e) {
      if (this.mode === 'freeplay') {
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          this.freeplayModifiers.sharp = false;
          this._syncFreeplayModifiers();
          return;
        }
        if (e.code === 'ControlLeft' || e.code === 'ControlRight' || e.code === 'AltLeft') {
          this.freeplayModifiers.flat = false;
          this._syncFreeplayModifiers();
          return;
        }
        if (e.code === 'KeyV') {
          this.freeplayModifiers.vibrato = false;
          this._syncFreeplayModifiers();
          return;
        }
      }

      const lane = this._resolveLaneFromKey(e.code);
      if (lane !== -1) {
        this._onLaneUp(lane);
      }
    }

    _syncFreeplayModifiers() {
      this.el.modSharp.classList.toggle('active', this.freeplayModifiers.sharp);
      this.el.modFlat.classList.toggle('active', this.freeplayModifiers.flat);
      this.el.modVibrato.classList.toggle('active', this.freeplayModifiers.vibrato);
      const offset = (this.freeplayModifiers.sharp ? 1 : 0) - (this.freeplayModifiers.flat ? 1 : 0);
      Audio.updateLiveModifiers(offset, this.freeplayModifiers.vibrato);
    }

    _releaseAllInputs() {
      for (let i = 0; i < 5; i++) {
        if (this.pressedLanes[i]) this._onLaneUp(i);
      }
      this.freeplayModifiers = { sharp: false, flat: false, vibrato: false };
      this._syncFreeplayModifiers();
    }

    _onLaneDown(lane) {
      Audio.init();
      this.pressedLanes[lane] = true;
      this._setVisualLaneActive(lane, true);

      if (this.mode === 'hero' && this.playState === 'playing' && !this.autoPlay) {
        this._evaluateHeroHit(lane);
      } else {
        // Free play or idle Hero test-play
        const offset = this.mode === 'freeplay'
          ? (this.freeplayModifiers.sharp ? 1 : 0) - (this.freeplayModifiers.flat ? 1 : 0)
          : 0;
        const vib = this.mode === 'freeplay' && this.freeplayModifiers.vibrato;
        Audio.startNote('lane_' + lane, LANES[lane].freq, { semitoneOffset: offset, vibratoExtra: vib });
        const modLabel = offset > 0 ? '♯' : (offset < 0 ? '♭' : '');
        this.el.livePitchReadout.textContent = `${LANES[lane].note}${modLabel} (${LANES[lane].n64})`;

        if (this.mode === 'freeplay') {
          this._recordFreeplayNote(lane);
        }
      }
    }

    _onLaneUp(lane) {
      this.pressedLanes[lane] = false;
      this._setVisualLaneActive(lane, false);

      // End active Guitar Hero sustain if player releases early
      if (this.activeSustainByLane[lane]) {
        this.activeSustainByLane[lane].holding = false;
        this.activeSustainByLane[lane] = null;
        Audio.stopNote('ocarina_lead', 0.09);
      }
      Audio.stopNote('lane_' + lane);
    }

    _setVisualLaneActive(lane, active) {
      document.querySelectorAll(`.lane-touch-btn[data-lane="${lane}"], .note-pad[data-lane="${lane}"]`).forEach(el => {
        el.classList.toggle('pressed', active);
      });
      document.querySelectorAll(`.oca-hole[data-lane="${lane}"]`).forEach(el => {
        el.classList.toggle('active', active);
        const glow = el.querySelector('.hole-glow');
        if (glow) glow.setAttribute('opacity', active ? '0.92' : '0.18');
      });
    }

    // ========================================================================
    // MODE SWITCHING & SONG LIST RENDERING
    // ========================================================================

    _switchMode(newMode) {
      if (this.playState === 'playing') {
        this.stopSong();
      }
      Audio.stopAllNotes();
      this.mode = newMode;

      document.querySelectorAll('.mode-tab').forEach(btn => {
        const active = btn.dataset.mode === newMode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      this.el.viewHero.classList.toggle('active', newMode === 'hero');
      this.el.viewFreeplay.classList.toggle('active', newMode === 'freeplay');
      this.el.viewSongbook.classList.toggle('active', newMode === 'songbook');

      if (newMode === 'hero') {
        this._renderStaffForSong(this.selectedSong);
        requestAnimationFrame(() => this.highway.resize());
      } else if (newMode === 'freeplay') {
        this._renderStaffFromFreeplayBuffer();
      }
    }

    _renderSongList() {
      const filtered = SONGS.filter(s => this.filter === 'all' || s.category === this.filter);
      this.el.songList.innerHTML = filtered.map(song => {
        const best = this.highScores[song.id];
        const active = this.selectedSong && this.selectedSong.id === song.id ? 'active' : '';
        const stars = '★'.repeat(song.stars) + '☆'.repeat(5 - song.stars);
        const motifDots = song.motif.map(l => `<span class="m-dot l${l}">${LANES[l].symbol}</span>`).join('');
        return `
          <button class="song-item ${active}" data-songid="${song.id}" role="option" aria-selected="${active ? 'true' : 'false'}">
            <div class="song-item-top">
              <span class="song-item-title">${song.emblem} ${song.title}</span>
              ${best ? `<span class="song-item-rank">${best.rank}</span>` : ''}
            </div>
            <div class="song-item-meta">
              <span>${song.spanishTitle}</span>
              <span class="song-stars">${stars}</span>
            </div>
            <div class="mini-motif">${motifDots}</div>
          </button>
        `;
      }).join('');

      this.el.songList.querySelectorAll('.song-item').forEach(btn => {
        btn.addEventListener('click', () => {
          const song = SONGS.find(s => s.id === btn.dataset.songid);
          if (song) {
            this._selectSong(song);
            if (this.mode !== 'hero') this._switchMode('hero');
          }
        });
      });
    }

    _selectSong(song) {
      if (this.playState === 'playing' || this.playState === 'paused') {
        this.stopSong();
      }
      this.selectedSong = song;
      document.body.setAttribute('data-theme', song.theme);
      this.ambient.setTheme(song.theme);

      // Update sidebar active state
      this.el.songList.querySelectorAll('.song-item').forEach(btn => {
        const isSel = btn.dataset.songid === song.id;
        btn.classList.toggle('active', isSel);
        btn.setAttribute('aria-selected', String(isSel));
      });

      // Update Staff & Overlay
      this._renderStaffForSong(song);
      this.el.overlayEmblem.textContent = song.emblem;
      this.el.overlayTitle.textContent = song.title;
      this.el.overlayDesc.textContent = song.description;
      this.el.diffCountEasy.textContent = `${song.easyChart.length} notas`;
      this.el.diffCountMedium.textContent = `${song.mediumChart.length} notas`;
      this.el.diffCountHard.textContent = `${song.hardChart.length} notas`;
      this._updateNoteTicker(song.mediumChart, 0);

      const best = this.highScores[song.id];
      this.el.hudBest.textContent = best ? best.score.toLocaleString() : '0';
      this._showOverlay();
    }

    _renderStaffForSong(song) {
      const catLabel = song.category === 'warp'
        ? 'CANCIÓN DE TELETRANSPORTE'
        : song.category === 'bonus'
          ? 'TEMA BONUS (OST COMPLETO)'
          : 'CANCIÓN NORMAL';
      this.el.staffCategoryBadge.textContent = catLabel;
      this.el.staffSongTitle.textContent = song.title;
      this.el.staffSongSub.textContent = `${song.spanishTitle} • ${song.timeSig[0]}/${song.timeSig[1]} • ${song.bpm} BPM`;

      this.el.staffPattern.innerHTML = song.motif.map((l, idx) =>
        `<span class="motif-pill l${l}" data-motif-idx="${idx}" title="${LANES[l].n64} (${LANES[l].note})">${LANES[l].symbol}</span>`
      ).join('');

      this.el.staffNotesTrack.innerHTML = song.motif.map((l, idx) =>
        `<div class="staff-note-icon l${l}" data-staff-idx="${idx}">${LANES[l].symbol}</div>`
      ).join('');
    }

    _renderSongbook() {
      this.el.songbookCards.innerHTML = SONGS.map(song => {
        const pills = song.motif.map(l => `<span class="motif-pill l${l}">${LANES[l].symbol}</span>`).join('');
        const pitches = song.motif.map(l => LANES[l].note).join(' – ');
        return `
          <article class="sb-card">
            <div class="sb-card-head">
              <div>
                <h3>${song.emblem} ${song.title}</h3>
                <div class="sb-card-sub">${song.spanishTitle} &bull; ${song.timeSig[0]}/${song.timeSig[1]} &bull; ${song.bpm} BPM</div>
              </div>
              <span class="song-stars">${'★'.repeat(song.stars)}</span>
            </div>
            <div class="staff-pattern">${pills}</div>
            <div class="sb-pitches mono">Notas N64: ${pitches}</div>
            <p class="sb-card-desc">${song.description}</p>
            <div class="sb-actions">
              <button class="btn-secondary sb-listen" data-id="${song.id}">🔊 Escuchar Motivo</button>
              <button class="btn-primary sb-play" data-id="${song.id}">🎵 Tocar en Hero</button>
            </div>
          </article>
        `;
      }).join('');

      this.el.songbookCards.querySelectorAll('.sb-listen').forEach(btn => {
        btn.addEventListener('click', () => {
          const song = SONGS.find(s => s.id === btn.dataset.id);
          if (song) this.previewSongMotif(song);
        });
      });

      this.el.songbookCards.querySelectorAll('.sb-play').forEach(btn => {
        btn.addEventListener('click', () => {
          const song = SONGS.find(s => s.id === btn.dataset.id);
          if (song) {
            this._selectSong(song);
            this._switchMode('hero');
          }
        });
      });
    }

    _renderFreeplayCheatSheet() {
      this.el.freeplayCheatSheet.innerHTML = SONGS.map(song => {
        const dots = song.motif.map(l => `<span class="m-dot l${l}">${LANES[l].symbol}</span>`).join('');
        return `
          <div class="cheat-card" data-id="${song.id}" title="Clic para escuchar esta canción">
            <div class="cheat-card-title">
              <span>${song.emblem} ${song.title}</span>
              <span style="color: var(--text-dim); font-size: 0.7rem;">🔊</span>
            </div>
            <div class="mini-motif">${dots}</div>
          </div>
        `;
      }).join('');

      this.el.freeplayCheatSheet.querySelectorAll('.cheat-card').forEach(card => {
        card.addEventListener('click', () => {
          const song = SONGS.find(s => s.id === card.dataset.id);
          if (song) this.previewSongMotif(song);
        });
      });
    }

    previewSongMotif(song) {
      Audio.init();
      Audio.stopAllNotes();
      document.body.setAttribute('data-theme', song.theme);
      this.ambient.setTheme(song.theme);

      const beatSec = 60 / song.bpm;
      const start = Audio.currentTime + 0.08;
      // Play the first pass of the classic motif!
      const motifCount = song.motif.length;
      const events = song.classicChart.slice(0, motifCount);

      events.forEach(ev => {
        const st = start + ev.beat * beatSec;
        const dur = Math.max(0.18, ev.dur * beatSec * 0.92);
        Audio.playTimedNote(ev.freq, st, dur, 0.95);
        // Animate ocarina hole in sync
        const delayMs = Math.max(0, (st - Audio.currentTime) * 1000);
        setTimeout(() => this._setVisualLaneActive(ev.lane, true), delayMs);
        setTimeout(() => this._setVisualLaneActive(ev.lane, false), delayMs + dur * 1000);
      });

      // Play first 2 backing chords gently
      song.chords.slice(0, 2).forEach(ch => {
        Audio.playBackingChord(song.backingStyle, ch.freqs, start + ch.beat * beatSec, beatSec, ch.dur);
      });
    }

    // ========================================================================
    // GUITAR HERO ENGINE (AUDIO-SYNCED PLAYBACK, HIT DETECTION & SCORING)
    // ========================================================================

    startSong(isDemo) {
      Audio.init();
      Audio.stopAllNotes();

      this.autoPlay = Boolean(isDemo);
      this.el.chkAutoPlay.checked = this.autoPlay;

      const song = this.selectedSong;
      const rawChart = this.difficulty === 'easy'
        ? song.easyChart
        : this.difficulty === 'hard'
          ? song.hardChart
          : song.mediumChart;
      this.activeChords = this.difficulty === 'hard' ? song.hardChords : song.chords;
      const beatSec = 60 / (song.bpm * this.speedMult);
      this.countInBeats = song.timeSig[0]; // 3 beats for 3/4 waltzes, 4 beats for 4/4!
      const countInSec = this.countInBeats * beatSec;

      this.chartNotes = rawChart.map((ev, idx) => {
        const hitTime = countInSec + ev.beat * beatSec;
        const durSec = ev.dur * beatSec;
        return {
          id: idx,
          beat: ev.beat,
          lane: ev.lane,
          pitch: ev.pitch,
          freq: ev.freq,
          isBent: ev.isBent,
          hitTime,
          durSec,
          endTime: hitTime + durSec,
          isSustain: ev.dur >= 1.15,
          hit: false,
          missed: false,
          holding: false,
          sustainTickAccum: 0
        };
      });

      const lastNote = this.chartNotes[this.chartNotes.length - 1];
      this.songEndTime = (lastNote ? lastNote.endTime : 6) + beatSec * 2.2;

      // Reset stats
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.magic = 0;
      this.triforceActive = false;
      this.counts = { perf: 0, great: 0, good: 0, miss: 0 };
      this.activeSustainByLane = [null, null, null, null, null];
      this.scheduledChordIdx = 0;
      this.scheduledBeatIdx = -1;
      this.lastCountNum = null;

      this.songStartAudioTime = Audio.currentTime + 0.08;
      this.songTime = -0.08;
      this.playState = 'playing';

      this.el.highwayOverlay.classList.add('hidden');
      this.el.resultsModal.classList.add('hidden');
      this.el.btnPause.disabled = false;
      this.el.btnPause.textContent = '⏸ Pausa';
      this.el.btnRestart.disabled = false;
      this._updateHUD();
    }

    togglePause() {
      if (this.playState === 'playing') {
        this.playState = 'paused';
        this.pausedAtSongTime = this.songTime;
        Audio.stopAllNotes();
        this.el.btnPause.textContent = '▶ Reanudar';
        this.el.overlayTitle.textContent = 'En Pausa';
        this.el.overlayDesc.textContent = `${this.selectedSong.title} — Presiona P, Esc o Reanudar para continuar.`;
        this.el.highwayOverlay.classList.remove('hidden');
      } else if (this.playState === 'paused') {
        Audio.init();
        this.songStartAudioTime = Audio.currentTime - this.pausedAtSongTime;
        this.playState = 'playing';
        this.el.btnPause.textContent = '⏸ Pausa';
        this.el.highwayOverlay.classList.add('hidden');
      }
    }

    stopSong() {
      this.playState = 'idle';
      this._releaseAllInputs();
      Audio.stopAllNotes();
      this.el.countdownBanner.classList.add('hidden');
      this.el.btnPause.disabled = true;
      this.el.btnRestart.disabled = true;
      this.el.songProgressFill.style.width = '0%';
      this._showOverlay();
    }

    _showOverlay() {
      this.el.overlayEmblem.textContent = this.selectedSong.emblem;
      this.el.overlayTitle.textContent = this.selectedSong.title;
      this.el.overlayDesc.textContent = this.selectedSong.description;
      this.el.highwayOverlay.classList.remove('hidden');
    }

    activateTriforcePower() {
      if (this.playState !== 'playing' || this.triforceActive || this.magic < 50) return;
      this.triforceActive = true;
      Audio.playTriforceActivate();
      this.ambient.triggerFlash('#fef08a');
      this._showMagicToast('✨ ¡PODER TRIFUERZA ACTIVO (2x)! ✨');
      this._updateHUD();
    }

    _getMultiplier() {
      const base = this.combo >= 30 ? 4 : this.combo >= 20 ? 3 : this.combo >= 10 ? 2 : 1;
      return this.triforceActive ? base * 2 : base;
    }

    _evaluateHeroHit(lane) {
      const cfg = DIFFICULTY_CFG[this.difficulty] || DIFFICULTY_CFG.medium;
      let bestNote = null;
      let bestDelta = Infinity;

      for (let i = 0; i < this.chartNotes.length; i++) {
        const note = this.chartNotes[i];
        if (note.hit || note.missed || note.lane !== lane) continue;
        const delta = Math.abs(note.hitTime - this.songTime);
        if (delta <= cfg.good && delta < bestDelta) {
          bestDelta = delta;
          bestNote = note;
        }
      }

      if (!bestNote) {
        // Stray press (only penalize once count-in finishes!)
        if (this.songTime > (this.countInBeats * (60 / (this.selectedSong.bpm * this.speedMult))) - 0.15) {
          Audio.playMissSound();
          this._registerMiss(lane, false);
        } else {
          // Allow warming up during count-in without penalty
          Audio.startNote('lane_' + lane, LANES[lane].freq, { gainScale: 0.7 });
        }
        return;
      }

      this._completeNoteHit(bestNote, bestDelta);
    }

    _completeNoteHit(note, absDelta) {
      const cfg = DIFFICULTY_CFG[this.difficulty] || DIFFICULTY_CFG.medium;
      note.hit = true;

      let judgment = 'BIEN';
      let basePts = 40;
      if (absDelta <= cfg.perfect) {
        judgment = 'PERFECTO';
        basePts = 100;
        this.counts.perf++;
      } else if (absDelta <= cfg.great) {
        judgment = 'GENIAL';
        basePts = 75;
        this.counts.great++;
      } else {
        this.counts.good++;
      }

      this.combo++;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      this.score += basePts * this._getMultiplier();

      if (!this.triforceActive) {
        this.magic = Math.min(100, this.magic + (judgment === 'PERFECTO' ? 7 : 4));
      }

      // Play authentic MONOPHONIC Ocarina sound for the exact note pitch!
      // Real ocarinas are monophonic: starting a new note naturally replaces the previous breath.
      if (note.isSustain) {
        note.holding = true;
        this.activeSustainByLane[note.lane] = note;
        Audio.startNote('ocarina_lead', note.freq, { gainScale: 0.96 });
      } else {
        Audio.startNote('ocarina_lead', note.freq, {
          gainScale: 0.96,
          autoStopAfter: Math.max(0.14, note.durSec * 0.96)
        });
      }

      this.el.livePitchReadout.textContent = `${note.pitch} (${LANES[note.lane].n64})`;
      this.highway.spawnHitBurst(note.lane, LANES[note.lane].color, judgment, this.triforceActive);

      // Storm theme triggers occasional dramatic lightning on high streaks!
      if (this.selectedSong.theme === 'storm' && this.combo > 0 && this.combo % 6 === 0) {
        this.highway.triggerLightning();
      }

      // Highlight matching motif pill on top Zelda Staff
      const motifLen = this.selectedSong.motif.length;
      if (note.id < motifLen) {
        const pill = this.el.staffPattern.querySelector(`[data-motif-idx="${note.id}"]`);
        if (pill) {
          pill.classList.add('lit');
          setTimeout(() => pill.classList.remove('lit'), 400);
        }
        if (note.id === motifLen - 1 && this.counts.miss === 0) {
          this._showMagicToast(this.selectedSong.effectText);
          this.ambient.triggerFlash(LANES[note.lane].color);
        }
      }

      this._updateHUD();
    }

    _registerMiss(lane, countInStats = true) {
      if (countInStats) this.counts.miss++;
      this.combo = 0;
      this.magic = Math.max(0, this.magic - 6);
      this.highway.spawnHitBurst(lane, '#fb7185', 'FALLO', false);
      this._updateHUD();
    }

    _updatePlaying(dtSec) {
      const song = this.selectedSong;
      const cfg = DIFFICULTY_CFG[this.difficulty] || DIFFICULTY_CFG.medium;
      const beatSec = 60 / (song.bpm * this.speedMult);
      const countInSec = this.countInBeats * beatSec;

      this.songTime = Audio.currentTime - this.songStartAudioTime;

      // 1. Visual Countdown during Count-In
      if (this.songTime < countInSec) {
        const rem = Math.ceil((countInSec - this.songTime) / beatSec);
        if (rem >= 1 && rem <= this.countInBeats && rem !== this.lastCountNum) {
          this.lastCountNum = rem;
          this.el.countdownBanner.textContent = String(rem);
          this.el.countdownBanner.classList.remove('hidden');
        }
      } else if (!this.el.countdownBanner.classList.contains('hidden')) {
        this.el.countdownBanner.classList.add('hidden');
      }

      // 2. Lookahead Web Audio Scheduling (Metronome + Backing Band)
      const lookaheadAudio = 0.18;
      const currentBeatFloat = this.songTime / beatSec;
      const targetBeat = Math.floor((this.songTime + lookaheadAudio) / beatSec);

      while (this.scheduledBeatIdx < targetBeat) {
        this.scheduledBeatIdx++;
        const beatAudioTime = this.songStartAudioTime + this.scheduledBeatIdx * beatSec;
        if (beatAudioTime < Audio.currentTime - 0.05) continue;

        const isCountIn = this.scheduledBeatIdx < this.countInBeats;
        if (isCountIn || this.metronomeEnabled) {
          const isAccent = (this.scheduledBeatIdx % song.timeSig[0]) === 0;
          Audio.playMetronomeTick(beatAudioTime, isAccent);
        }
      }

      if (this.backingEnabled) {
        const chords = this.activeChords || song.chords;
        while (this.scheduledChordIdx < chords.length) {
          const ch = chords[this.scheduledChordIdx];
          const chordSongTime = countInSec + ch.beat * beatSec;
          if (chordSongTime > this.songTime + lookaheadAudio) break;
          const chordAudioTime = this.songStartAudioTime + chordSongTime;
          if (chordAudioTime >= Audio.currentTime - 0.05) {
            Audio.playBackingChord(song.backingStyle, ch.freqs, chordAudioTime, beatSec, ch.dur);
          }
          this.scheduledChordIdx++;
        }
      }

      // 3. Auto-Play Demo Mode & Miss Detection & Sustain Ticks
      for (let i = 0; i < this.chartNotes.length; i++) {
        const note = this.chartNotes[i];

        // Auto-play triggers exact hits and holds!
        if (this.autoPlay && !note.hit && !note.missed && this.songTime >= note.hitTime) {
          this._setVisualLaneActive(note.lane, true);
          this.pressedLanes[note.lane] = true;
          this._completeNoteHit(note, 0);
          const holdDurMs = Math.max(120, note.durSec * 940);
          setTimeout(() => {
            if (this.autoPlay) {
              this.pressedLanes[note.lane] = false;
              this._setVisualLaneActive(note.lane, false);
              if (note.holding) {
                note.holding = false;
                Audio.stopNote('ocarina_lead', 0.08);
              }
            }
          }, holdDurMs);
        }

        // Check missed notes past timing window
        if (!note.hit && !note.missed && this.songTime > note.hitTime + cfg.good) {
          note.missed = true;
          Audio.playMissSound();
          this._registerMiss(note.lane, true);
        }

        // Sustain hold rewards & sparks
        if (note.holding) {
          if (this.songTime >= note.endTime) {
            note.holding = false;
            if (this.activeSustainByLane[note.lane] === note) {
              this.activeSustainByLane[note.lane] = null;
              Audio.stopNote('ocarina_lead', 0.09);
            }
          } else {
            note.sustainTickAccum += dtSec;
            if (note.sustainTickAccum >= 0.08) {
              note.sustainTickAccum = 0;
              this.score += 6 * this._getMultiplier();
              this.highway.spawnSustainSpark(note.lane, this.triforceActive ? '#fef08a' : LANES[note.lane].color);
              this._updateHUD();
            }
          }
        }
      }

      // 4. Drain Triforce Power smoothly while active
      if (this.triforceActive) {
        this.magic = Math.max(0, this.magic - dtSec * 12.5);
        if (this.magic <= 0) {
          this.triforceActive = false;
        }
        this._updateHUD();
      }

      // 5. Progress Bar, Live 5-Pill Note Ticker & Song Completion
      const pct = Math.max(0, Math.min(100, (this.songTime / this.songEndTime) * 100));
      this.el.songProgressFill.style.width = `${pct}%`;

      // Find current/upcoming focus note for the 5-pill ticker
      let focusIdx = this.chartNotes.findIndex(n => !n.hit && !n.missed);
      if (focusIdx === -1) focusIdx = Math.max(0, this.chartNotes.length - 1);
      // If a note was just hit and is still ringing/sustain, show it briefly as active
      if (focusIdx > 0) {
        const prev = this.chartNotes[focusIdx - 1];
        if (prev.hit && this.songTime < prev.endTime + 0.08 && this.songTime < this.chartNotes[focusIdx].hitTime - 0.12) {
          focusIdx = focusIdx - 1;
        }
      }
      this._updateNoteTicker(this.chartNotes, focusIdx);

      if (this.songTime >= this.songEndTime) {
        this._finishSong();
      }
    }

    _updateNoteTicker(notes, idx) {
      if (!notes || !notes.length || !this.el.tickNow) return;
      const safe = i => (i >= 0 && i < notes.length ? notes[i] : null);
      const setSide = (el, note) => {
        if (!el) return;
        const span = el.querySelector('.tk-note');
        if (!note) {
          span.textContent = '·';
          el.style.borderColor = 'rgba(255,255,255,0.12)';
          return;
        }
        span.textContent = note.pitch;
        el.style.borderColor = `${LANES[note.lane].color}88`;
      };

      setSide(this.el.tickM2, safe(idx - 2));
      setSide(this.el.tickM1, safe(idx - 1));
      setSide(this.el.tickP1, safe(idx + 1));
      setSide(this.el.tickP2, safe(idx + 2));

      const cur = safe(idx);
      if (cur) {
        const lane = LANES[cur.lane];
        this.el.tickNowPitch.textContent = cur.pitch;
        this.el.tickNowSub.textContent = `${toSpanishNote(cur.pitch)} • ${lane.symbol}`;
        this.el.tickNow.style.background = `linear-gradient(135deg, ${lane.color}ee, ${lane.dark}dd)`;
        this.el.tickNow.style.boxShadow = `0 0 24px ${lane.glow}, 0 6px 18px rgba(0,0,0,0.4)`;
      }
    }

    _finishSong() {
      this.playState = 'finished';
      Audio.stopAllNotes();
      Audio.playDiscoveryChime();
      this.el.btnPause.disabled = true;

      const total = this.counts.perf + this.counts.great + this.counts.good + this.counts.miss;
      const acc = total > 0
        ? Math.round(((this.counts.perf + this.counts.great * 0.75 + this.counts.good * 0.45) / total) * 100)
        : 100;

      let rank = 'D';
      if (acc >= 95 && this.counts.miss === 0) rank = 'S';
      else if (acc >= 88) rank = 'A';
      else if (acc >= 75) rank = 'B';
      else if (acc >= 60) rank = 'C';

      // Save High Score (only for real human runs, not Auto-Demo)
      let isNewRecord = false;
      if (!this.autoPlay) {
        const prev = this.highScores[this.selectedSong.id];
        if (!prev || this.score > prev.score) {
          this.highScores[this.selectedSong.id] = { score: this.score, rank, acc };
          this._saveHighScores();
          isNewRecord = true;
          this._renderSongList();
        }
      }

      this.el.resRank.textContent = rank;
      this.el.resSongTitle.textContent = this.selectedSong.title;
      this.el.resDifficultyText.textContent = `${DIFFICULTY_CFG[this.difficulty].label} • ${this.speedMult}x${this.autoPlay ? ' • Modo Demo' : ''}`;
      this.el.resScore.textContent = this.score.toLocaleString();
      this.el.resAccuracy.textContent = `${acc}%`;
      this.el.resMaxCombo.textContent = String(this.maxCombo);
      this.el.resBestTag.textContent = this.autoPlay ? 'Demo' : (isNewRecord ? '🏆 ¡RÉCORD!' : (this.highScores[this.selectedSong.id]?.score.toLocaleString() || '0'));
      this.el.resPerf.textContent = String(this.counts.perf);
      this.el.resGreat.textContent = String(this.counts.great);
      this.el.resGood.textContent = String(this.counts.good);
      this.el.resMiss.textContent = String(this.counts.miss);

      this.el.resultsModal.classList.remove('hidden');
    }

    _updateHUD() {
      this.el.hudScore.textContent = String(this.score).padStart(6, '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      this.el.hudCombo.textContent = String(this.combo);
      const mult = this._getMultiplier();
      this.el.hudMultiplier.textContent = `${mult}x`;
      this.el.multiplierRing.classList.toggle('triforce-active', this.triforceActive);

      const dotsFilled = this.combo >= 30 ? 10 : (this.combo % 10);
      this.el.streakDots.querySelectorAll('span').forEach((sp, i) => {
        sp.classList.toggle('filled', i < dotsFilled);
      });

      const pct = Math.round(this.magic);
      this.el.hudMagicPct.textContent = `${pct}%`;
      this.el.magicBarFill.style.width = `${pct}%`;
      this.el.magicCard.classList.toggle('ready', pct >= 50 && !this.triforceActive);
      this.el.magicCard.classList.toggle('active', this.triforceActive);
      this.el.btnTriforcePower.disabled = !(pct >= 50 && !this.triforceActive && this.playState === 'playing');

      const total = this.counts.perf + this.counts.great + this.counts.good + this.counts.miss;
      const acc = total > 0
        ? Math.round(((this.counts.perf + this.counts.great * 0.75 + this.counts.good * 0.45) / total) * 100)
        : 100;
      this.el.hudAccuracy.textContent = `${acc}%`;
      this.el.cntPerf.textContent = String(this.counts.perf);
      this.el.cntGreat.textContent = String(this.counts.great);
      this.el.cntGood.textContent = String(this.counts.good);
      this.el.cntMiss.textContent = String(this.counts.miss);
    }

    _showMagicToast(text) {
      this.el.magicToastText.textContent = text;
      this.el.magicToast.classList.remove('hidden');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        this.el.magicToast.classList.add('hidden');
      }, 3200);
    }

    // ========================================================================
    // FREE PLAY MODE: AUTOMATIC 12-SONG RECOGNIZER
    // ========================================================================

    _recordFreeplayNote(lane) {
      this.freeplayBuffer.push(lane);
      if (this.freeplayBuffer.length > 10) {
        this.freeplayBuffer.shift();
      }
      this._renderStaffFromFreeplayBuffer();

      // Check suffix match against all 12 official OoT songs!
      for (const song of SONGS) {
        if (song.skipRecognizer) continue;
        const m = song.motif;
        if (this.freeplayBuffer.length >= m.length) {
          const tail = this.freeplayBuffer.slice(-m.length);
          const matched = m.every((val, idx) => val === tail[idx]);
          if (matched) {
            this._onFreeplaySongRecognized(song);
            return;
          }
        }
      }
    }

    _onFreeplaySongRecognized(song) {
      this.lastRecognizedSong = song;
      document.body.setAttribute('data-theme', song.theme);
      this.ambient.setTheme(song.theme);
      this.ambient.triggerFlash('#fde047');

      setTimeout(() => Audio.playDiscoveryChime(), 180);

      this.el.recognitionBanner.classList.add('matched');
      this.el.recognitionText.innerHTML = `✨ <strong>¡Canción reconocida: ${song.title} (${song.spanishTitle})!</strong> — ${song.effectText}`;
      this.el.btnPlayRecognized.classList.remove('hidden');

      this.el.staffNotesTrack.querySelectorAll('.staff-note-icon').forEach(el => el.classList.add('discovered'));
      // Reset buffer cleanly after brief celebration so next song starts fresh
      setTimeout(() => { this.freeplayBuffer = []; }, 400);
    }

    _renderStaffFromFreeplayBuffer() {
      this.el.staffCategoryBadge.textContent = 'MODO OCARINA LIBRE';
      this.el.staffSongTitle.textContent = 'Pentagrama en Vivo';
      this.el.staffSongSub.textContent = 'Toca una secuencia de Ocarina of Time para descubrir canciones';
      this.el.staffPattern.innerHTML = '';

      this.el.staffNotesTrack.innerHTML = this.freeplayBuffer.map(l =>
        `<div class="staff-note-icon l${l}">${LANES[l].symbol}</div>`
      ).join('');
    }

    _clearFreeplayBuffer() {
      this.freeplayBuffer = [];
      this.lastRecognizedSong = null;
      this.el.recognitionBanner.classList.remove('matched');
      this.el.recognitionText.innerHTML = 'Toca una secuencia... por ejemplo: <b>◀ ▲ ▶ ◀ ▲ ▶</b> (Nana de Zelda)';
      this.el.btnPlayRecognized.classList.add('hidden');
      this._renderStaffFromFreeplayBuffer();
    }

    // ========================================================================
    // MAIN 60FPS RENDER LOOP & PERSISTENCE
    // ========================================================================

    _startMainLoop() {
      const tick = now => {
        const dtSec = Math.min(0.05, (now - this.lastFrameTs) / 1000);
        this.lastFrameTs = now;

        if (this.mode === 'hero') {
          if (this.playState === 'playing') {
            this._updatePlaying(dtSec);
          }
          const cfg = DIFFICULTY_CFG[this.difficulty] || DIFFICULTY_CFG.medium;
          const preset = KEY_PRESETS[this.keyPreset] || KEY_PRESETS.asdfg;
          this.highway.render({
            songTime: this.playState === 'playing' || this.playState === 'paused' ? this.songTime : 0,
            notes: this.playState === 'playing' || this.playState === 'paused' ? this.chartNotes : [],
            bpm: this.selectedSong.bpm,
            timeSig: this.selectedSong.timeSig,
            speedMult: this.speedMult,
            lookaheadSec: cfg.lookahead,
            pressedLanes: this.pressedLanes,
            keyLabels: preset.labels,
            theme: this.selectedSong.theme,
            triforceActive: this.triforceActive,
            combo: this.combo
          });
        }

        this.ambient.render();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    _loadHighScores() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      } catch (_) {
        return {};
      }
    }

    _saveHighScores() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.highScores));
      } catch (_) { }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    global.ocarinaApp = new OcarinaHeroApp();
  });
})(window);
