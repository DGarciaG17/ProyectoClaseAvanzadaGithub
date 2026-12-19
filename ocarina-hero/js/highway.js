/* ==========================================================================
   OCARINA HERO — Easy-Recorder / Guitar Hero 3D Highway, Vertical Ocarina SVG
   & Atmospheric Magic Renderer (Inspired by reference video z nueva pantalla)
   ========================================================================== */

(function (global) {
  'use strict';

  const { LANES } = global.OcarinaData;

  const THEME_PALETTES = {
    gold:   { glow: 'rgba(245, 206, 98, 0.24)',  edge: '#e7c46a', bgTop: '#241e12', particle: '#fde68a' },
    forest: { glow: 'rgba(52, 211, 153, 0.26)',  edge: '#86efac', bgTop: '#16291b', particle: '#86efac' },
    fire:   { glow: 'rgba(251, 113, 133, 0.28)', edge: '#fda4af', bgTop: '#2e1419', particle: '#fda4af' },
    water:  { glow: 'rgba(56, 189, 248, 0.26)',  edge: '#7dd3fc', bgTop: '#102438', particle: '#7dd3fc' },
    storm:  { glow: 'rgba(129, 140, 248, 0.30)', edge: '#a5b4fc', bgTop: '#171936', particle: '#c7d2fe' },
    shadow: { glow: 'rgba(192, 132, 252, 0.28)', edge: '#d8b4fe', bgTop: '#241236', particle: '#e9d5ff' },
    spirit: { glow: 'rgba(251, 146, 60, 0.26)',  edge: '#fdba74', bgTop: '#2d1c10', particle: '#fdba74' },
    sun:    { glow: 'rgba(253, 224, 71, 0.28)',  edge: '#fef08a', bgTop: '#2e260f', particle: '#fef08a' },
    ranch:  { glow: 'rgba(245, 158, 11, 0.26)',  edge: '#fcd34d', bgTop: '#2a1d0d', particle: '#fcd34d' },
    time:   { glow: 'rgba(96, 165, 250, 0.28)',  edge: '#93c5fd', bgTop: '#11203d', particle: '#93c5fd' },
    light:  { glow: 'rgba(254, 240, 138, 0.32)', edge: '#fef9c3', bgTop: '#2a2614', particle: '#fef9c3' }
  };

  /**
   * Tall Vertical Instrument Visualizer (placed on the left of the highway,
   * inspired by z nueva pantalla.mp4 — ceramic Ocarina/Flute with live glowing holes!)
   */
  function createVerticalOcarinaSVG(idPrefix) {
    return `
      <svg viewBox="0 0 110 380" width="92" height="318" style="max-width:108px;max-height:100%;width:auto;height:auto;" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ocarina vertical con digitación en vivo">
        <defs>
          <linearGradient id="${idPrefix}-ceramic" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#1e3a8a"/>
            <stop offset="35%" stop-color="#3b82f6"/>
            <stop offset="65%" stop-color="#2563eb"/>
            <stop offset="100%" stop-color="#0f1f4d"/>
          </linearGradient>
          <linearGradient id="${idPrefix}-ivory" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#cbd5e1"/>
            <stop offset="40%" stop-color="#f8fafc"/>
            <stop offset="100%" stop-color="#94a3b8"/>
          </linearGradient>
          <linearGradient id="${idPrefix}-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="100%" stop-color="#d97706"/>
          </linearGradient>
        </defs>

        <!-- Mouthpiece Cap (Top) -->
        <path d="M 40 12 C 40 6, 70 6, 70 12 L 73 46 L 37 46 Z"
              fill="url(#${idPrefix}-ivory)" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>
        <!-- Labium / Air Window -->
        <rect x="47" y="42" width="16" height="10" rx="2" fill="#091124" stroke="#93c5fd" stroke-width="1"/>

        <!-- Main Vertical Ceramic Body -->
        <path d="M 35 52 C 26 95, 22 175, 24 260 C 26 308, 34 338, 38 352 L 72 352 C 76 338, 84 308, 86 260 C 88 175, 84 95, 75 52 Z"
              fill="url(#${idPrefix}-ceramic)" stroke="#93c5fd" stroke-width="1.6" stroke-opacity="0.45"/>

        <!-- Ceramic Specular Sheen -->
        <path d="M 40 68 C 36 140, 35 235, 39 332" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="5" stroke-linecap="round"/>

        <!-- Silver Triforce Band -->
        <rect x="29" y="62" width="52" height="22" rx="4" fill="url(#${idPrefix}-ivory)" opacity="0.95"/>
        <polygon points="55,65 60,73 50,73" fill="url(#${idPrefix}-gold)"/>
        <polygon points="50,73 55,81 45,81" fill="url(#${idPrefix}-gold)"/>
        <polygon points="60,73 65,81 55,81" fill="url(#${idPrefix}-gold)"/>

        <!-- Bottom Ivory Foot Ring -->
        <rect x="33" y="346" width="44" height="14" rx="5" fill="url(#${idPrefix}-ivory)"/>
        <ellipse cx="55" cy="364" rx="18" ry="6" fill="url(#${idPrefix}-ivory)"/>

        <!-- 5 Interactive Vertical Tone Holes (High ▲ at top -> Low A at bottom) -->
        <!-- Lane 4: C-Up (D5) -->
        <g class="oca-hole" data-lane="4" transform="translate(55, 114)">
          <circle r="16" fill="#071024" stroke="#c084fc" stroke-width="2.5"/>
          <circle class="hole-glow" r="11" fill="#c084fc" opacity="0.18"/>
          <text y="4" text-anchor="middle" fill="#f3e8ff" font-size="11" font-weight="800">▲</text>
        </g>

        <!-- Lane 3: C-Left (B4) -->
        <g class="oca-hole" data-lane="3" transform="translate(55, 162)">
          <circle r="16" fill="#071024" stroke="#fbbf24" stroke-width="2.5"/>
          <circle class="hole-glow" r="11" fill="#fbbf24" opacity="0.18"/>
          <text y="4" text-anchor="middle" fill="#fef3c7" font-size="11" font-weight="800">◀</text>
        </g>

        <!-- Lane 2: C-Right (A4) -->
        <g class="oca-hole" data-lane="2" transform="translate(55, 210)">
          <circle r="16" fill="#071024" stroke="#fb7185" stroke-width="2.5"/>
          <circle class="hole-glow" r="11" fill="#fb7185" opacity="0.18"/>
          <text y="4" text-anchor="middle" fill="#ffe4e6" font-size="11" font-weight="800">▶</text>
        </g>

        <!-- Lane 1: C-Down (F4) -->
        <g class="oca-hole" data-lane="1" transform="translate(55, 258)">
          <circle r="16" fill="#071024" stroke="#34d399" stroke-width="2.5"/>
          <circle class="hole-glow" r="11" fill="#34d399" opacity="0.18"/>
          <text y="4" text-anchor="middle" fill="#d1fae5" font-size="11" font-weight="800">▼</text>
        </g>

        <!-- Lane 0: A (D4) -->
        <g class="oca-hole" data-lane="0" transform="translate(55, 306)">
          <circle r="16" fill="#071024" stroke="#38bdf8" stroke-width="2.5"/>
          <circle class="hole-glow" r="11" fill="#38bdf8" opacity="0.18"/>
          <text y="4" text-anchor="middle" fill="#e0f2fe" font-size="12" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">A</text>
        </g>
      </svg>
    `;
  }

  /**
   * Classic Horizontal Ocarina of Time SVG (used in Free Play mode)
   */
  function createOcarinaSVG(idPrefix) {
    return `
      <svg viewBox="0 0 340 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ocarina del Tiempo interactiva">
        <defs>
          <radialGradient id="${idPrefix}-body" cx="42%" cy="32%" r="65%">
            <stop offset="0%" stop-color="#3b82f6"/>
            <stop offset="48%" stop-color="#1d4ed8"/>
            <stop offset="88%" stop-color="#1e3a8a"/>
            <stop offset="100%" stop-color="#0f1e4c"/>
          </radialGradient>
          <linearGradient id="${idPrefix}-silver" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#f8fafc"/>
            <stop offset="45%" stop-color="#cbd5e1"/>
            <stop offset="75%" stop-color="#94a3b8"/>
            <stop offset="100%" stop-color="#e2e8f0"/>
          </linearGradient>
          <linearGradient id="${idPrefix}-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="100%" stop-color="#d97706"/>
          </linearGradient>
        </defs>

        <path d="M 118 118 C 92 126, 56 142, 34 156 C 24 162, 30 176, 44 174 C 70 170, 108 158, 138 148 Z"
              fill="url(#${idPrefix}-body)" stroke="#60a5fa" stroke-width="1.5" stroke-opacity="0.45"/>

        <path d="M 76 92 C 88 42, 162 18, 232 24 C 288 29, 326 60, 322 96 C 318 134, 274 158, 212 162 C 154 166, 102 152, 82 124 C 74 113, 73 103, 76 92 Z"
              fill="url(#${idPrefix}-body)" stroke="#93c5fd" stroke-width="2" stroke-opacity="0.45"/>

        <path d="M 118 54 C 156 36, 224 32, 276 46" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="6" stroke-linecap="round"/>

        <path d="M 105 123 L 122 156 L 146 147 L 128 114 Z" fill="url(#${idPrefix}-silver)" opacity="0.95"/>
        <polygon points="124,124 130,135 118,135" fill="url(#${idPrefix}-gold)"/>
        <polygon points="118,135 124,145 112,145" fill="url(#${idPrefix}-gold)"/>
        <polygon points="130,135 136,145 124,145" fill="url(#${idPrefix}-gold)"/>

        <g class="oca-hole" data-lane="0" transform="translate(154, 114)">
          <circle r="15" fill="#071024" stroke="#38bdf8" stroke-width="2.5"/>
          <circle class="hole-glow" r="10" fill="#38bdf8" opacity="0.18"/>
          <text y="4" text-anchor="middle" fill="#e0f2fe" font-size="11" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">A</text>
        </g>
        <g class="oca-hole" data-lane="1" transform="translate(190, 96)">
          <circle r="15" fill="#071024" stroke="#34d399" stroke-width="2.5"/>
          <circle class="hole-glow" r="10" fill="#34d399" opacity="0.18"/>
          <text y="4" text-anchor="middle" fill="#d1fae5" font-size="10" font-weight="800">▼</text>
        </g>
        <g class="oca-hole" data-lane="2" transform="translate(226, 82)">
          <circle r="15" fill="#071024" stroke="#fb7185" stroke-width="2.5"/>
          <circle class="hole-glow" r="10" fill="#fb7185" opacity="0.18"/>
          <text y="4" text-anchor="middle" fill="#ffe4e6" font-size="10" font-weight="800">▶</text>
        </g>
        <g class="oca-hole" data-lane="3" transform="translate(262, 74)">
          <circle r="15" fill="#071024" stroke="#fbbf24" stroke-width="2.5"/>
          <circle class="hole-glow" r="10" fill="#fbbf24" opacity="0.18"/>
          <text y="4" text-anchor="middle" fill="#fef3c7" font-size="10" font-weight="800">◀</text>
        </g>
        <g class="oca-hole" data-lane="4" transform="translate(294, 88)">
          <circle r="15" fill="#071024" stroke="#c084fc" stroke-width="2.5"/>
          <circle class="hole-glow" r="10" fill="#c084fc" opacity="0.18"/>
          <text y="4" text-anchor="middle" fill="#f3e8ff" font-size="10" font-weight="800">▲</text>
        </g>
      </svg>
    `;
  }

  /**
   * 3D Perspective Easy-Recorder / Guitar Hero Highway Renderer
   */
  class HighwayRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 640;
      this.height = 480;
      this.particles = [];
      this.popups = [];
      this.laneFlashes = [0, 0, 0, 0, 0];
      this.lightningAlpha = 0;
      this.resize();
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, Math.floor(rect.width));
      this.height = Math.max(280, Math.floor(rect.height));
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    _project(p, laneIndex) {
      const w = this.width;
      const h = this.height;
      const topY = h * 0.06;
      const hitY = h * 0.86;
      const topWidth = Math.min(w * 0.42, 270);
      const botWidth = Math.min(w * 0.90, 620);

      const clampedP = Math.max(-0.15, Math.min(1.18, p));
      const depth = Math.pow(Math.max(0, clampedP), 1.48);
      const y = clampedP >= 0
        ? topY + (hitY - topY) * depth
        : topY + clampedP * 50;

      const roadWidth = topWidth + (botWidth - topWidth) * Math.max(0, depth);
      const scale = roadWidth / botWidth;
      const laneWidth = roadWidth / 5;
      const leftEdge = (w - roadWidth) / 2;
      const x = leftEdge + laneWidth * (laneIndex + 0.5);

      return { x, y, scale, laneWidth, leftEdge, roadWidth };
    }

    spawnHitBurst(lane, color, judgmentText, isTriforce) {
      const pos = this._project(1.0, lane);
      this.laneFlashes[lane] = 1.0;

      const count = isTriforce ? 22 : 14;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * Math.random();
        const speed = 2.0 + Math.random() * 5.2;
        this.particles.push({
          x: pos.x + (Math.random() - 0.5) * 18,
          y: pos.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.4,
          life: 1.0,
          decay: 0.032 + Math.random() * 0.024,
          radius: 2.0 + Math.random() * 3.4,
          color: isTriforce && i % 2 === 0 ? '#fef08a' : color
        });
      }

      if (judgmentText) {
        let jColor = '#fde047';
        if (judgmentText === 'GENIAL') jColor = '#34d399';
        else if (judgmentText === 'BIEN') jColor = '#38bdf8';
        else if (judgmentText === 'FALLO') jColor = '#fb7185';
        this.popups.push({
          text: judgmentText,
          x: this.width * 0.5,
          y: pos.y - 52,
          life: 1.0,
          color: jColor
        });
      }
    }

    spawnSustainSpark(lane, color) {
      const pos = this._project(1.0, lane);
      this.laneFlashes[lane] = Math.max(this.laneFlashes[lane], 0.55);
      for (let i = 0; i < 2; i++) {
        this.particles.push({
          x: pos.x + (Math.random() - 0.5) * 14,
          y: pos.y,
          vx: (Math.random() - 0.5) * 2.8,
          vy: -1.8 - Math.random() * 2.8,
          life: 0.85,
          decay: 0.055,
          radius: 1.8 + Math.random() * 2.2,
          color
        });
      }
    }

    triggerLightning() {
      this.lightningAlpha = 0.55;
    }

    render(state) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const pal = THEME_PALETTES[state.theme] || THEME_PALETTES.gold;

      ctx.clearRect(0, 0, w, h);

      // 1. Soft Blurred Hyrule Atmospheric Backdrop behind highway
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.25, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      bgGrad.addColorStop(0, state.triforceActive ? 'rgba(254, 240, 138, 0.32)' : pal.glow);
      bgGrad.addColorStop(0.55, pal.bgTop);
      bgGrad.addColorStop(1, 'rgba(9, 13, 22, 0.88)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Warm Translucent Dark Highway Trapezoid (Easy-Recorder style!)
      const topL = this._project(0, -0.5);
      const topR = this._project(0, 4.5);
      const botL = this._project(1.09, -0.5);
      const botR = this._project(1.09, 4.5);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(topL.x, topL.y);
      ctx.lineTo(topR.x, topR.y);
      ctx.lineTo(botR.x, botR.y);
      ctx.lineTo(botL.x, botL.y);
      ctx.closePath();

      const deckGrad = ctx.createLinearGradient(0, topL.y, 0, botL.y);
      deckGrad.addColorStop(0, 'rgba(32, 25, 16, 0.52)');
      deckGrad.addColorStop(0.3, 'rgba(24, 20, 14, 0.80)');
      deckGrad.addColorStop(1, 'rgba(18, 15, 12, 0.90)');
      ctx.fillStyle = deckGrad;
      ctx.fill();

      // Golden outer frame rails
      ctx.lineWidth = state.triforceActive ? 3.2 : 1.8;
      ctx.strokeStyle = state.triforceActive ? '#fef08a' : 'rgba(245, 214, 130, 0.55)';
      ctx.beginPath();
      ctx.moveTo(topL.x, topL.y);
      ctx.lineTo(botL.x, botL.y);
      ctx.moveTo(topR.x, topR.y);
      ctx.lineTo(botR.x, botR.y);
      ctx.stroke();

      // Subtle lane press glow beams
      for (let i = 0; i < 5; i++) {
        if (state.pressedLanes[i] || this.laneFlashes[i] > 0.02) {
          const alpha = Math.max(state.pressedLanes[i] ? 0.16 : 0, this.laneFlashes[i] * 0.28);
          const tl = this._project(0, i - 0.5);
          const tr = this._project(0, i + 0.5);
          const bl = this._project(1.09, i - 0.5);
          const br = this._project(1.09, i + 0.5);
          ctx.beginPath();
          ctx.moveTo(tl.x, tl.y);
          ctx.lineTo(tr.x, tr.y);
          ctx.lineTo(br.x, br.y);
          ctx.lineTo(bl.x, bl.y);
          ctx.closePath();
          ctx.fillStyle = state.triforceActive ? `rgba(254, 240, 138, ${alpha})` : this._hexAlpha(LANES[i].color, alpha);
          ctx.fill();
        }
        this.laneFlashes[i] *= 0.88;
      }

      // Fine Golden Harp-Style Center Strings (one crisp golden string down each lane + faint dividers)
      for (let i = 0; i < 5; i++) {
        // Center guide string per lane (just like z nueva pantalla.mp4!)
        const tC = this._project(0, i);
        const bC = this._project(1.02, i);
        const cGrad = ctx.createLinearGradient(0, tC.y, 0, bC.y);
        cGrad.addColorStop(0, 'rgba(245, 214, 130, 0.08)');
        cGrad.addColorStop(0.45, 'rgba(245, 214, 130, 0.36)');
        cGrad.addColorStop(1, 'rgba(245, 214, 130, 0.52)');
        ctx.strokeStyle = cGrad;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(tC.x, tC.y);
        ctx.lineTo(bC.x, bC.y);
        ctx.stroke();

        // Subtle lane boundary dividers
        if (i > 0) {
          const tD = this._project(0, i - 0.5);
          const bD = this._project(1.09, i - 0.5);
          ctx.strokeStyle = 'rgba(255, 240, 200, 0.10)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(tD.x, tD.y);
          ctx.lineTo(bD.x, bD.y);
          ctx.stroke();
        }
      }

      // 3. Subtle Measure Lines scrolling down
      const lookahead = state.lookaheadSec || 1.95;
      const beatSec = 60 / (state.bpm * state.speedMult);
      const beatsPerBar = (state.timeSig && state.timeSig[0]) || 4;
      const firstVisibleBeat = Math.floor((state.songTime - 0.25) / beatSec);
      const lastVisibleBeat = Math.ceil((state.songTime + lookahead) / beatSec);

      for (let b = firstVisibleBeat; b <= lastVisibleBeat; b++) {
        const beatTime = b * beatSec;
        const p = 1 - (beatTime - state.songTime) / lookahead;
        if (p < 0 || p > 1.06) continue;
        const left = this._project(p, -0.5);
        const right = this._project(p, 4.5);
        const isMeasure = ((b % beatsPerBar) + beatsPerBar) % beatsPerBar === 0;
        ctx.strokeStyle = isMeasure ? 'rgba(245, 214, 130, 0.28)' : 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = isMeasure ? 1.6 : 0.8;
        ctx.beginPath();
        ctx.moveTo(left.x, left.y);
        ctx.lineTo(right.x, right.y);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Clean Translucent Receptor Pill Bar at Strikeline (p = 1.0)
      const sLeft = this._project(1.0, -0.5);
      const sRight = this._project(1.0, 4.5);
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.strokeStyle = state.triforceActive ? 'rgba(254, 240, 138, 0.85)' : 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1.5;
      const barH = 38;
      const rxBar = 19;
      this._roundRect(ctx, sLeft.x - 6, sLeft.y - barH / 2, (sRight.x - sLeft.x) + 12, barH, rxBar);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 5 Circular Pearl Receptors along the strikeline
      const keyLabels = state.keyLabels || ['A', 'S', 'D', 'F', 'G'];
      for (let i = 0; i < 5; i++) {
        const r = this._project(1.0, i);
        const lane = LANES[i];
        const pressed = Boolean(state.pressedLanes[i]);
        const rad = Math.min(18, r.laneWidth * 0.24);

        ctx.save();
        // Outer halo when pressed or hit
        if (pressed || this.laneFlashes[i] > 0.15) {
          ctx.beginPath();
          ctx.arc(r.x, r.y, rad * 1.48, 0, Math.PI * 2);
          ctx.fillStyle = this._hexAlpha(lane.color, pressed ? 0.35 : this.laneFlashes[i] * 0.35);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
        ctx.fillStyle = pressed ? lane.color : 'rgba(248, 250, 252, 0.88)';
        if (pressed) {
          ctx.shadowColor = lane.color;
          ctx.shadowBlur = 16;
        }
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.lineWidth = pressed ? 3 : 2.2;
        ctx.strokeStyle = pressed ? '#ffffff' : lane.color;
        ctx.stroke();

        // Key / Symbol cleanly inside receptor
        ctx.fillStyle = pressed ? '#070b14' : '#1e293b';
        ctx.font = `800 ${Math.round(rad * 0.72)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(keyLabels[i], r.x, r.y + 0.5);
        ctx.restore();
      }

      // 5. Render Slender Luminous Sustain Stems (Easy-Recorder aesthetic!)
      const notes = state.notes || [];
      for (let idx = 0; idx < notes.length; idx++) {
        const note = notes[idx];
        if (!note.isSustain || note.missed) continue;

        const headTime = note.hit ? Math.max(note.hitTime, state.songTime) : note.hitTime;
        const tailTime = note.endTime;
        if (tailTime < state.songTime - 0.1 || headTime > state.songTime + lookahead) continue;

        const pHead = Math.min(1.0, 1 - (headTime - state.songTime) / lookahead);
        const pTail = Math.max(0.0, 1 - (tailTime - state.songTime) / lookahead);
        if (pHead <= pTail) continue;

        const lane = LANES[note.lane];
        const headPt = this._project(pHead, note.lane);
        const tailPt = this._project(pTail, note.lane);
        const activeHold = note.holding;
        const stemColor = state.triforceActive ? '#fef08a' : lane.color;

        ctx.save();
        const stemGrad = ctx.createLinearGradient(0, tailPt.y, 0, headPt.y);
        stemGrad.addColorStop(0, this._hexAlpha(stemColor, 0.18));
        stemGrad.addColorStop(1, this._hexAlpha(stemColor, activeHold ? 0.95 : 0.78));

        ctx.strokeStyle = stemGrad;
        ctx.lineWidth = activeHold ? 6.5 : 4.2;
        ctx.lineCap = 'round';
        if (activeHold) {
          ctx.shadowColor = stemColor;
          ctx.shadowBlur = 14;
        }
        ctx.beginPath();
        ctx.moveTo(tailPt.x, tailPt.y);
        ctx.lineTo(headPt.x, headPt.y);
        ctx.stroke();

        // Bright thin core inside stem
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = activeHold ? 2 : 1.2;
        ctx.beginPath();
        ctx.moveTo(tailPt.x, tailPt.y);
        ctx.lineTo(headPt.x, headPt.y);
        ctx.stroke();
        ctx.restore();
      }

      // 6. Render Luminous Pearl Note Orbs (Easy-Recorder style!)
      for (let idx = 0; idx < notes.length; idx++) {
        const note = notes[idx];
        if (note.hit) continue;

        const dt = note.hitTime - state.songTime;
        if (dt > lookahead || dt < -0.22) continue;

        const p = 1 - dt / lookahead;
        if (p < 0) continue;

        const pt = this._project(p, note.lane);
        const lane = LANES[note.lane];
        const radius = Math.max(5.5, Math.min(16, pt.laneWidth * 0.21));
        const alpha = Math.min(1, p * 4.5) * (note.missed ? 0.30 : 1.0);
        const orbColor = state.triforceActive ? '#fde047' : lane.color;

        ctx.save();
        ctx.globalAlpha = alpha;

        // Soft glowing aura behind pearl
        const aura = ctx.createRadialGradient(pt.x, pt.y, radius * 0.2, pt.x, pt.y, radius * 1.9);
        aura.addColorStop(0, this._hexAlpha(orbColor, 0.55));
        aura.addColorStop(1, this._hexAlpha(orbColor, 0));
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, radius * 1.9, 0, Math.PI * 2);
        ctx.fill();

        // Pearl Body
        const pGrad = ctx.createRadialGradient(pt.x - radius * 0.28, pt.y - radius * 0.28, radius * 0.1, pt.x, pt.y, radius);
        pGrad.addColorStop(0, '#ffffff');
        pGrad.addColorStop(0.45, orbColor);
        pGrad.addColorStop(1, lane.dark);

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = pGrad;
        ctx.fill();

        ctx.lineWidth = Math.max(1.2, 1.8 * pt.scale);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.stroke();

        // N64 Symbol inside larger approaching pearls
        if (radius > 9.5) {
          ctx.fillStyle = '#070b14';
          ctx.font = `800 ${Math.round(radius * 0.85)}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(lane.symbol, pt.x, pt.y + 0.5);
        }

        ctx.restore();
      }

      // 7. Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.14;
        pt.life -= pt.decay;
        if (pt.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = pt.life;
        ctx.fillStyle = pt.color;
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.radius * pt.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 8. Judgment Text Popups
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.y -= 0.85;
        pop.life -= 0.028;
        if (pop.life <= 0) {
          this.popups.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.min(1, pop.life * 1.4);
        ctx.font = `800 20px "Cinzel", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = pop.color;
        ctx.shadowColor = pop.color;
        ctx.shadowBlur = 12;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }

      if (this.lightningAlpha > 0.01) {
        ctx.fillStyle = `rgba(224, 231, 255, ${this.lightningAlpha})`;
        ctx.fillRect(0, 0, w, h);
        this.lightningAlpha *= 0.85;
      }
    }

    _roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    _hexAlpha(hex, alpha) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }

  /**
   * Full-screen Atmospheric Magic Background Renderer
   */
  class AmbientRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.theme = 'gold';
      this.motes = [];
      this.flash = 0;
      this.flashColor = '#fde68a';
      this.resize();
      this._seedMotes();
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = this.width;
      this.canvas.height = this.height;
    }

    setTheme(theme) {
      this.theme = theme || 'gold';
      this._seedMotes();
    }

    triggerFlash(color) {
      this.flash = 0.40;
      this.flashColor = color || '#fef08a';
    }

    _seedMotes() {
      const count = this.theme === 'storm' ? 90 : 42;
      this.motes = [];
      for (let i = 0; i < count; i++) {
        this.motes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: this.theme === 'storm' ? 1.5 : 1.5 + Math.random() * 2.8,
          vx: this.theme === 'storm' ? -2.2 : (Math.random() - 0.5) * 0.45,
          vy: this.theme === 'storm' ? (10 + Math.random() * 8) : (this.theme === 'fire' ? -(0.6 + Math.random() * 1.4) : (Math.random() - 0.5) * 0.4),
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const pal = THEME_PALETTES[this.theme] || THEME_PALETTES.gold;

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < this.motes.length; i++) {
        const m = this.motes[i];
        m.x += m.vx;
        m.y += m.vy;
        m.phase += 0.03;

        if (m.y > h + 20) { m.y = -15; m.x = Math.random() * w; }
        if (m.y < -20) { m.y = h + 15; m.x = Math.random() * w; }
        if (m.x < -20) m.x = w + 15;
        if (m.x > w + 20) m.x = -15;

        if (this.theme === 'storm') {
          ctx.strokeStyle = 'rgba(165, 180, 252, 0.34)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - 4, m.y + 16);
          ctx.stroke();
        } else {
          const alpha = 0.22 + 0.32 * (0.5 + 0.5 * Math.sin(m.phase));
          ctx.fillStyle = pal.particle;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      if (this.flash > 0.005) {
        ctx.fillStyle = this.flashColor;
        ctx.globalAlpha = this.flash;
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1;
        this.flash *= 0.90;
      }
    }
  }

  global.OcarinaVisuals = {
    createVerticalOcarinaSVG,
    createOcarinaSVG,
    HighwayRenderer,
    AmbientRenderer
  };
})(window);
