/* ==========================================================================
   OCARINA HERO — Musical Research Database & All 12 Official OoT Songs
   Authentic N64 pitches: A=D4, C-Down=F4, C-Right=A4, C-Left=B4, C-Up=D5
   ========================================================================== */

(function (global) {
  'use strict';

  const NOTE_FREQ = {
    C3: 130.81, 'C#3': 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, 'F#3': 185.00,
    G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, 'C#4': 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, 'F#4': 369.99,
    G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, 'C#5': 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, 'F#5': 739.99,
    G5: 783.99, Ab5: 830.61, A5: 880.00
  };

  // The 5 canonical Ocarina of Time buttons ordered low -> high for Guitar Hero ergonomics
  const LANES = [
    { id: 0, n64: 'A', symbol: 'A', note: 'D4', spanish: 'Re 4', freq: NOTE_FREQ.D4, color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.75)', dark: '#0369a1' },
    { id: 1, n64: 'C-Down', symbol: '▼', note: 'F4', spanish: 'Fa 4', freq: NOTE_FREQ.F4, color: '#34d399', glow: 'rgba(52, 211, 153, 0.75)', dark: '#047857' },
    { id: 2, n64: 'C-Right', symbol: '▶', note: 'A4', spanish: 'La 4', freq: NOTE_FREQ.A4, color: '#fb7185', glow: 'rgba(251, 113, 133, 0.75)', dark: '#be123c' },
    { id: 3, n64: 'C-Left', symbol: '◀', note: 'B4', spanish: 'Si 4', freq: NOTE_FREQ.B4, color: '#fbbf24', glow: 'rgba(251, 191, 36, 0.75)', dark: '#b45309' },
    { id: 4, n64: 'C-Up', symbol: '▲', note: 'D5', spanish: 'Re 5', freq: NOTE_FREQ.D5, color: '#c084fc', glow: 'rgba(192, 132, 252, 0.75)', dark: '#7e22ce' }
  ];

  const KEY_PRESETS = {
    asdfg: {
      name: 'Guitar Hero (A S D F G)',
      codes: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG'],
      labels: ['A', 'S', 'D', 'F', 'G']
    },
    dfjkl: {
      name: '2 Manos (D F J K L)',
      codes: ['KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL'],
      labels: ['D', 'F', 'J', 'K', 'L']
    },
    n64: {
      name: 'N64 Flechas (Espacio + ↓→←↑)',
      codes: ['Space', 'ArrowDown', 'ArrowRight', 'ArrowLeft', 'ArrowUp'],
      labels: ['ESP', '↓', '→', '←', '↑']
    }
  };

  // Helper to construct chart events concisely: n(beat, lane, dur, pitchOverride?)
  function n(beat, lane, dur, pitch) {
    const base = LANES[lane];
    const resolvedPitch = pitch || base.note;
    return {
      beat,
      lane,
      dur: dur || 0.5,
      pitch: resolvedPitch,
      freq: NOTE_FREQ[resolvedPitch] || base.freq,
      isBent: Boolean(pitch && pitch !== base.note)
    };
  }

  // Helper to build a chord progression entry: c(beat, dur, notesArray, style)
  function c(beat, dur, notes) {
    return { beat, dur, freqs: notes.map(k => NOTE_FREQ[k]) };
  }

  // Build "Motivo Clásico" (official N64 sequence played cleanly twice) from motif definition
  function buildClassicChart(motifEvents, repeatGapBeats) {
    const firstPass = motifEvents.map(e => ({ ...e }));
    const endBeat = Math.max(...firstPass.map(e => e.beat + e.dur));
    const offset = Math.ceil(endBeat) + (repeatGapBeats || 1);
    const secondPass = motifEvents.map(e => ({ ...e, beat: e.beat + offset }));
    return [...firstPass, ...secondPass];
  }

  const SONGS = [
    // ========================================================================
    // 1. ZELDA'S LULLABY (Nana de Zelda) — ◀ ▲ ▶ ◀ ▲ ▶
    // ========================================================================
    {
      id: 'zeldas-lullaby',
      title: "Zelda's Lullaby",
      spanishTitle: 'Nana de Zelda',
      category: 'regular',
      bpm: 88,
      timeSig: [3, 4],
      stars: 2,
      theme: 'gold',
      emblem: '👑',
      backingStyle: 'harp-waltz',
      description: 'Melodía real de Hyrule en compás de vals 3/4. Su motivo de 3 notas ascendente-descendente (Si–Re–La) evoca el tema principal de la Princesa Zelda.',
      effectText: '¡El poder de la Familia Real de Hyrule resplandece!',
      motif: [3, 4, 2, 3, 4, 2],
      classicChart: buildClassicChart([
        n(0, 3, 1.8), n(2, 4, 0.9), n(3, 2, 2.4),
        n(6, 3, 1.8), n(8, 4, 0.9), n(9, 2, 2.6)
      ], 1),
      heroChart: [
        // Phrase 1: Classic motif with graceful passing tones
        n(0, 3, 1.8), n(2, 4, 0.9), n(3, 2, 1.8), n(5, 1, 0.45, 'G4'), n(5.5, 2, 0.45),
        n(6, 3, 1.8), n(8, 4, 0.9), n(9, 2, 2.6),
        // Phrase 2: High soaring lift (B4 -> D5 -> A5 -> G5 -> D5 -> C5-B4-A4)
        n(12, 3, 1.8), n(14, 4, 0.9), n(15, 4, 1.8, 'A5'), n(17, 3, 0.9, 'G5'),
        n(18, 4, 1.8, 'D5'), n(20, 3, 0.45, 'C5'), n(20.5, 3, 0.45, 'B4'), n(21, 2, 2.6),
        // Phrase 3: Majestic reprise
        n(24, 3, 1.8), n(26, 4, 0.9), n(27, 2, 1.8), n(29, 1, 0.45, 'G4'), n(29.5, 2, 0.45),
        n(30, 3, 1.8), n(32, 4, 0.9), n(33, 2, 2.4),
        // Finale resolution
        n(36, 1, 1.4, 'G4'), n(37.5, 2, 0.45), n(38, 3, 0.9), n(39, 4, 2.8)
      ],
      chords: [
        c(0, 3, ['C3', 'G3', 'E4']), c(3, 3, ['D3', 'A3', 'F#4']),
        c(6, 3, ['C3', 'G3', 'E4']), c(9, 3, ['D3', 'A3', 'F#4']),
        c(12, 3, ['C3', 'G3', 'E4']), c(15, 3, ['B3', 'D4', 'F#4']),
        c(18, 3, ['E3', 'B3', 'G4']), c(21, 3, ['D3', 'A3', 'F#4']),
        c(24, 3, ['C3', 'G3', 'E4']), c(27, 3, ['D3', 'A3', 'F#4']),
        c(30, 3, ['C3', 'G3', 'E4']), c(33, 3, ['D3', 'A3', 'F#4']),
        c(36, 3, ['G3', 'D4', 'B4']), c(39, 3, ['G3', 'D4', 'G4'])
      ]
    },

    // ========================================================================
    // 2. SONG OF STORMS (Canción de las Tormentas) — A ▼ ▲ A ▼ ▲
    // ========================================================================
    {
      id: 'song-of-storms',
      title: 'Song of Storms',
      spanishTitle: 'Canción de las Tormentas',
      category: 'regular',
      bpm: 152,
      timeSig: [3, 4],
      stars: 4,
      theme: 'storm',
      emblem: '⛈️',
      backingStyle: 'accordion-waltz',
      description: 'Frenético vals en Re menor tocado en el Molino de Kakariko. Ideal para el estilo Guitar Hero por su ritmo vertiginoso y sus giros rápidos.',
      effectText: '¡Nubes oscuras cubren Hyrule y comienza la tormenta!',
      motif: [0, 1, 4, 0, 1, 4],
      classicChart: buildClassicChart([
        n(0, 0, 0.45), n(0.5, 1, 0.45), n(1, 4, 1.8),
        n(3, 0, 0.45), n(3.5, 1, 0.45), n(4, 4, 1.8)
      ], 0),
      heroChart: [
        // Cycle 1: Iconic opening
        n(0, 0, 0.45), n(0.5, 1, 0.45), n(1, 4, 1.8),
        n(3, 0, 0.45), n(3.5, 1, 0.45), n(4, 4, 1.8),
        n(6, 4, 1.35, 'E5'), n(7.5, 4, 0.45, 'F5'), n(8, 3, 0.45, 'E5'), n(8.5, 4, 0.45, 'F5'),
        n(9, 3, 0.45, 'E5'), n(9.5, 2, 0.45, 'C5'), n(10, 2, 1.8),
        // B Phrase
        n(12, 2, 0.9), n(13, 0, 0.9), n(14, 1, 0.45), n(14.5, 2, 0.45, 'G4'),
        n(15, 2, 2.5),
        n(18, 2, 0.9), n(19, 0, 0.9), n(20, 1, 0.45), n(20.5, 2, 0.45, 'G4'),
        n(21, 0, 2.5, 'E4'),
        // Cycle 2: Full intensity reprise
        n(24, 0, 0.45), n(24.5, 1, 0.45), n(25, 4, 1.8),
        n(27, 0, 0.45), n(27.5, 1, 0.45), n(28, 4, 1.8),
        n(30, 4, 1.35, 'E5'), n(31.5, 4, 0.45, 'F5'), n(32, 3, 0.45, 'E5'), n(32.5, 4, 0.45, 'F5'),
        n(33, 3, 0.45, 'E5'), n(33.5, 2, 0.45, 'C5'), n(34, 2, 1.8),
        // Ending storm rush
        n(36, 2, 0.9), n(37, 0, 0.9), n(38, 1, 0.45), n(38.5, 2, 0.45, 'G4'),
        n(39, 2, 1.4), n(40.5, 1, 0.45), n(41, 0, 0.9),
        n(42, 0, 0.45), n(42.5, 1, 0.45), n(43, 4, 2.6)
      ],
      chords: [
        c(0, 3, ['D3', 'F3', 'A3']), c(3, 3, ['Bb3', 'D4', 'F4']),
        c(6, 3, ['C3', 'G3', 'E4']), c(9, 3, ['A3', 'C4', 'E4']),
        c(12, 3, ['D3', 'F3', 'A3']), c(15, 3, ['F3', 'A3', 'C4']),
        c(18, 3, ['G3', 'Bb3', 'D4']), c(21, 3, ['A3', 'C#4', 'E4']),
        c(24, 3, ['D3', 'F3', 'A3']), c(27, 3, ['Bb3', 'D4', 'F4']),
        c(30, 3, ['C3', 'G3', 'E4']), c(33, 3, ['A3', 'C4', 'E4']),
        c(36, 3, ['D3', 'F3', 'A3']), c(39, 3, ['A3', 'E4', 'G4']),
        c(42, 3, ['D3', 'A3', 'D4'])
      ]
    },

    // ========================================================================
    // 3. SARIA'S SONG (Canción de Saria / Lost Woods) — ▼ ▶ ◀ ▼ ▶ ◀
    // ========================================================================
    {
      id: 'sarias-song',
      title: "Saria's Song",
      spanishTitle: 'Canción de Saria (Lost Woods)',
      category: 'regular',
      bpm: 140,
      timeSig: [4, 4],
      stars: 4,
      theme: 'forest',
      emblem: '🍃',
      backingStyle: 'forest-groove',
      description: 'La inolvidable melodía alegre del Bosque Perdido. Saltos rítmicos en corcheas llenos de energía que recorren los cinco carriles.',
      effectText: '¡La melodía del bosque resuena entre luciérnagas esmeralda!',
      motif: [1, 2, 3, 1, 2, 3],
      classicChart: buildClassicChart([
        n(0, 1, 0.45), n(0.5, 2, 0.45), n(1, 3, 0.9),
        n(2, 1, 0.45), n(2.5, 2, 0.45), n(3, 3, 1.3)
      ], 1),
      heroChart: [
        // A1
        n(0, 1, 0.45), n(0.5, 2, 0.45), n(1, 3, 0.9),
        n(2, 1, 0.45), n(2.5, 2, 0.45), n(3, 3, 0.9),
        n(4, 1, 0.45), n(4.5, 2, 0.45), n(5, 3, 0.45), n(5.5, 4, 0.45, 'E5'),
        n(6, 4, 0.9), n(7, 3, 0.45), n(7.5, 3, 0.45, 'C5'),
        n(8, 3, 0.45), n(8.5, 1, 0.45, 'G4'), n(9, 0, 1.8, 'E4'),
        n(11, 0, 0.45), n(11.5, 0, 0.45, 'E4'), n(12, 1, 0.45, 'G4'), n(12.5, 0, 2.2, 'E4'),
        // A2
        n(16, 1, 0.45), n(16.5, 2, 0.45), n(17, 3, 0.9),
        n(18, 1, 0.45), n(18.5, 2, 0.45), n(19, 3, 0.9),
        n(20, 1, 0.45), n(20.5, 2, 0.45), n(21, 3, 0.45), n(21.5, 4, 0.45, 'E5'),
        n(22, 4, 0.9), n(23, 3, 0.45), n(23.5, 3, 0.45, 'C5'),
        n(24, 4, 0.45, 'E5'), n(24.5, 3, 0.45), n(25, 1, 1.8, 'G4'),
        n(27, 3, 0.45), n(27.5, 1, 0.45, 'G4'), n(28, 0, 0.45), n(28.5, 0, 2.2, 'E4'),
        // B Section (Climbing forest dance!)
        n(32, 0, 0.45), n(32.5, 0, 0.45, 'E4'), n(33, 1, 0.9),
        n(34, 1, 0.45, 'G4'), n(34.5, 2, 0.45), n(35, 3, 0.9),
        n(36, 3, 0.45, 'C5'), n(36.5, 3, 0.45), n(37, 0, 2.2, 'E4'),
        n(40, 0, 0.45), n(40.5, 0, 0.45, 'E4'), n(41, 1, 0.9),
        n(42, 1, 0.45, 'G4'), n(42.5, 2, 0.45), n(43, 3, 0.9),
        n(44, 3, 0.45, 'C5'), n(44.5, 4, 0.45), n(45, 4, 2.2, 'E5'),
        // Grand Motif Finish
        n(48, 1, 0.45), n(48.5, 2, 0.45), n(49, 3, 0.9),
        n(50, 1, 0.45), n(50.5, 2, 0.45), n(51, 3, 0.9),
        n(52, 1, 0.45), n(52.5, 2, 0.45), n(53, 3, 0.45), n(53.5, 4, 0.45, 'E5'), n(54, 4, 2.0)
      ],
      chords: [
        c(0, 4, ['F3', 'A3', 'C4']), c(4, 4, ['G3', 'B3', 'D4']),
        c(8, 4, ['E3', 'G3', 'B3']), c(12, 4, ['A3', 'C4', 'E4']),
        c(16, 4, ['F3', 'A3', 'C4']), c(20, 4, ['G3', 'B3', 'D4']),
        c(24, 4, ['E3', 'G3', 'B3']), c(28, 4, ['A3', 'C4', 'E4']),
        c(32, 4, ['D3', 'F3', 'A3']), c(36, 4, ['E3', 'G3', 'B3']),
        c(40, 4, ['F3', 'A3', 'C4']), c(44, 4, ['G3', 'B3', 'D4']),
        c(48, 4, ['F3', 'A3', 'C4']), c(52, 4, ['G3', 'B3', 'D4'])
      ]
    },

    // ========================================================================
    // 4. EPONA'S SONG (Canción de Epona) — ▲ ◀ ▶ ▲ ◀ ▶
    // ========================================================================
    {
      id: 'eponas-song',
      title: "Epona's Song",
      spanishTitle: 'Canción de Epona (Rancho Lon Lon)',
      category: 'regular',
      bpm: 104,
      timeSig: [4, 4],
      stars: 2,
      theme: 'ranch',
      emblem: '🐎',
      backingStyle: 'ranch-guitar',
      description: 'Cálida canción pastoral cantada por Malon en el Rancho Lon Lon. Frases fluidas y relajadas con notas largas ideales para dominar los sustains.',
      effectText: '¡El galope de Epona resuena en la pradera dorada!',
      motif: [4, 3, 2, 4, 3, 2],
      classicChart: buildClassicChart([
        n(0, 4, 0.9), n(1, 3, 0.9), n(2, 2, 1.8),
        n(4, 4, 0.9), n(5, 3, 0.9), n(6, 2, 1.8)
      ], 0),
      heroChart: [
        n(0, 4, 0.9), n(1, 3, 0.9), n(2, 2, 1.8),
        n(4, 4, 0.9), n(5, 3, 0.9), n(6, 2, 1.8),
        n(8, 4, 0.9), n(9, 3, 0.9), n(10, 2, 0.9), n(11, 3, 0.9),
        n(12, 2, 3.2),
        // Warm ranch bridge
        n(16, 1, 0.9, 'F#4'), n(17, 2, 0.9), n(18, 3, 1.8),
        n(20, 4, 0.9), n(21, 3, 0.9), n(22, 2, 1.8),
        n(24, 3, 0.9), n(25, 1, 0.9, 'G4'), n(26, 1, 0.9, 'F#4'), n(27, 0, 0.9, 'E4'),
        n(28, 0, 3.0),
        // Final reprise
        n(32, 4, 0.9), n(33, 3, 0.9), n(34, 2, 1.8),
        n(36, 4, 0.9), n(37, 3, 0.9), n(38, 2, 1.8),
        n(40, 4, 0.9), n(41, 3, 0.9), n(42, 2, 0.9), n(43, 3, 0.9),
        n(44, 2, 3.4)
      ],
      chords: [
        c(0, 4, ['G3', 'B3', 'D4']), c(4, 4, ['D3', 'A3', 'F#4']),
        c(8, 4, ['G3', 'B3', 'D4']), c(12, 4, ['A3', 'C#4', 'E4']),
        c(16, 4, ['B3', 'D4', 'F#4']), c(20, 4, ['G3', 'B3', 'D4']),
        c(24, 4, ['E3', 'G3', 'B3']), c(28, 4, ['D3', 'A3', 'F#4']),
        c(32, 4, ['G3', 'B3', 'D4']), c(36, 4, ['D3', 'A3', 'F#4']),
        c(40, 4, ['G3', 'B3', 'D4']), c(44, 4, ['D3', 'A3', 'D4'])
      ]
    },

    // ========================================================================
    // 5. SUN'S SONG (Canción del Sol) — ▶ ▼ ▲ ▶ ▼ ▲
    // ========================================================================
    {
      id: 'suns-song',
      title: "Sun's Song",
      spanishTitle: 'Canción del Sol',
      category: 'regular',
      bpm: 120,
      timeSig: [4, 4],
      stars: 3,
      theme: 'sun',
      emblem: '☀️',
      backingStyle: 'celesta-radiant',
      description: 'Brillante arpegio místico hallado en la Tumba de la Familia Real. Convierte la noche en día con saltos ágiles hacia la nota más aguda.',
      effectText: '¡El sol emerge en el horizonte e ilumina todo Hyrule!',
      motif: [2, 1, 4, 2, 1, 4],
      classicChart: buildClassicChart([
        n(0, 2, 0.45), n(0.5, 1, 0.45), n(1, 4, 1.8),
        n(3, 2, 0.45), n(3.5, 1, 0.45), n(4, 4, 1.8)
      ], 2),
      heroChart: [
        n(0, 2, 0.45), n(0.5, 1, 0.45), n(1, 4, 1.8),
        n(4, 2, 0.45), n(4.5, 1, 0.45), n(5, 4, 1.8),
        // Radiant sunrise cascade
        n(8, 2, 0.45), n(8.5, 3, 0.45), n(9, 3, 0.45, 'C5'), n(9.5, 4, 0.45),
        n(10, 4, 0.9, 'E5'), n(11, 4, 0.9, 'F5'),
        n(12, 4, 0.45, 'E5'), n(12.5, 4, 0.45), n(13, 2, 2.4),
        // Dawn arpeggios
        n(16, 0, 0.45), n(16.5, 1, 0.45), n(17, 2, 0.45), n(17.5, 4, 1.4),
        n(19.5, 3, 0.45), n(20, 2, 0.45), n(20.5, 1, 0.45), n(21, 4, 1.8),
        // Iconic Finale
        n(24, 2, 0.45), n(24.5, 1, 0.45), n(25, 4, 1.3),
        n(26.5, 2, 0.45), n(27, 1, 0.45), n(27.5, 4, 1.3),
        n(29, 1, 0.45), n(29.5, 2, 0.45), n(30, 4, 2.6)
      ],
      chords: [
        c(0, 4, ['D3', 'F3', 'A3']), c(4, 4, ['F3', 'A3', 'C4']),
        c(8, 4, ['G3', 'B3', 'D4']), c(12, 4, ['A3', 'C#4', 'E4']),
        c(16, 4, ['D3', 'F3', 'A3']), c(20, 4, ['Bb3', 'D4', 'F4']),
        c(24, 4, ['C3', 'G3', 'E4']), c(28, 4, ['D3', 'A3', 'F#4'])
      ]
    },

    // ========================================================================
    // 6. SONG OF TIME (Canción del Tiempo) — ▶ A ▼ ▶ A ▼
    // ========================================================================
    {
      id: 'song-of-time',
      title: 'Song of Time',
      spanishTitle: 'Canción del Tiempo',
      category: 'regular',
      bpm: 86,
      timeSig: [4, 4],
      stars: 2,
      theme: 'time',
      emblem: '⏳',
      backingStyle: 'temple-organ',
      description: 'El himno sagrado del Templo del Tiempo en modo Dórico. Notas solemnes y resonantes que abren la Puerta del Tiempo hacia la Espada Maestra.',
      effectText: '¡La Puerta del Tiempo vibra con luz zafiro!',
      motif: [2, 0, 1, 2, 0, 1],
      classicChart: buildClassicChart([
        n(0, 2, 0.9), n(1, 0, 1.8), n(3, 1, 0.9),
        n(4, 2, 0.9), n(5, 0, 1.8), n(7, 1, 1.1)
      ], 0),
      heroChart: [
        // Verse 1: Exact OoT Temple of Time Ocarina melody
        n(0, 2, 0.9), n(1, 0, 1.8), n(3, 1, 0.9),
        n(4, 2, 0.9), n(5, 0, 1.8), n(7, 1, 0.9),
        n(8, 2, 0.45), n(8.5, 4, 0.45, 'C5'), n(9, 3, 0.9), n(10, 1, 0.9, 'G4'),
        n(11, 1, 0.45), n(11.5, 1, 0.45, 'G4'),
        n(12, 2, 0.9), n(13, 0, 0.9), n(14, 0, 0.45, 'C4'), n(14.5, 0, 0.45, 'E4'), n(15, 0, 2.2),
        // Verse 2: Soaring Cathedral variation
        n(18, 2, 0.9), n(19, 0, 1.8), n(21, 1, 0.9),
        n(22, 2, 0.9), n(23, 0, 1.8), n(25, 1, 0.9),
        n(26, 2, 0.45), n(26.5, 4, 0.45, 'C5'), n(27, 3, 0.9), n(28, 4, 0.9),
        n(29, 3, 0.45), n(29.5, 2, 0.45),
        n(30, 1, 0.9), n(31, 0, 0.9), n(32, 0, 0.45, 'C4'), n(32.5, 0, 0.45, 'E4'), n(33, 0, 2.8)
      ],
      chords: [
        c(0, 4, ['D3', 'A3', 'F4']), c(4, 4, ['D3', 'A3', 'F4']),
        c(8, 4, ['G3', 'B3', 'D4']), c(12, 4, ['A3', 'C4', 'E4']),
        c(15, 3, ['D3', 'A3', 'D4']), c(18, 4, ['D3', 'A3', 'F4']),
        c(22, 4, ['C3', 'G3', 'E4']), c(26, 4, ['G3', 'B3', 'D4']),
        c(30, 3, ['A3', 'C4', 'E4']), c(33, 3, ['D3', 'A3', 'D4'])
      ]
    },

    // ========================================================================
    // 7. MINUET OF FOREST (Minueto del Bosque) — A ▲ ◀ ▶ ◀ ▶
    // ========================================================================
    {
      id: 'minuet-of-forest',
      title: 'Minuet of Forest',
      spanishTitle: 'Minueto del Bosque',
      category: 'warp',
      bpm: 112,
      timeSig: [3, 4],
      stars: 3,
      theme: 'forest',
      emblem: '🌿',
      backingStyle: 'harp-waltz',
      description: 'Elegante minueto barroco enseñado por Sheik en la Pradera Sagrada del Bosque. Destaca por su salto de octava inicial (Re4 → Re5).',
      effectText: '¡Un remolino de hojas esmeralda te transporta al Templo del Bosque!',
      motif: [0, 4, 3, 2, 3, 2],
      classicChart: buildClassicChart([
        n(0, 0, 0.45), n(0.5, 4, 0.45), n(1, 3, 0.9), n(2, 2, 0.9),
        n(3, 3, 0.9), n(4, 2, 1.8)
      ], 0),
      heroChart: [
        n(0, 0, 0.45), n(0.5, 4, 0.45), n(1, 3, 0.9), n(2, 2, 0.9),
        n(3, 3, 0.9), n(4, 2, 1.8),
        n(6, 0, 0.45), n(6.5, 4, 0.45), n(7, 3, 0.9), n(8, 2, 0.9),
        n(9, 3, 0.9), n(10, 4, 1.8),
        // Baroque turnaround
        n(12, 4, 0.9, 'E5'), n(13, 4, 0.9), n(14, 3, 0.9),
        n(15, 2, 0.9), n(16, 1, 0.9, 'G4'), n(17, 1, 0.9, 'F#4'),
        n(18, 1, 0.9, 'G4'), n(19, 2, 0.9), n(20, 3, 0.9),
        n(21, 2, 2.4),
        // Grand Reprise
        n(24, 0, 0.45), n(24.5, 4, 0.45), n(25, 3, 0.9), n(26, 2, 0.9),
        n(27, 3, 0.9), n(28, 2, 0.9), n(29, 1, 0.9, 'G4'),
        n(30, 0, 2.8)
      ],
      chords: [
        c(0, 3, ['G3', 'B3', 'D4']), c(3, 3, ['D3', 'A3', 'F#4']),
        c(6, 3, ['E3', 'G3', 'B3']), c(9, 3, ['B3', 'D4', 'F#4']),
        c(12, 3, ['C3', 'G3', 'E4']), c(15, 3, ['D3', 'A3', 'F#4']),
        c(18, 3, ['G3', 'B3', 'D4']), c(21, 3, ['A3', 'C#4', 'E4']),
        c(24, 3, ['G3', 'B3', 'D4']), c(27, 3, ['D3', 'A3', 'F#4']),
        c(30, 3, ['G3', 'B3', 'D4'])
      ]
    },

    // ========================================================================
    // 8. BOLERO OF FIRE (Bolero del Fuego) — ▼ A ▼ A ▶ ▼ ▶ ▼
    // ========================================================================
    {
      id: 'bolero-of-fire',
      title: 'Bolero of Fire',
      spanishTitle: 'Bolero del Fuego',
      category: 'warp',
      bpm: 126,
      timeSig: [4, 4],
      stars: 5,
      theme: 'fire',
      emblem: '🔥',
      backingStyle: 'bolero-percussion',
      description: 'El tema más intenso y rítmico de la Ocarina. Ocho notas rápidas al estilo bolero español que escalan en tensión volcánica.',
      effectText: '¡Llamas carmesí te envuelven rumbo al Cráter de la Montaña de la Muerte!',
      motif: [1, 0, 1, 0, 2, 1, 2, 1],
      classicChart: buildClassicChart([
        n(0, 1, 0.45), n(0.5, 0, 0.45), n(1, 1, 0.45), n(1.5, 0, 0.45),
        n(2, 2, 0.45), n(2.5, 1, 0.45), n(3, 2, 0.45), n(3.5, 1, 0.45)
      ], 1),
      heroChart: [
        // Bar 1: Canonical 8-note Bolero motif
        n(0, 1, 0.45), n(0.5, 0, 0.45), n(1, 1, 0.45), n(1.5, 0, 0.45),
        n(2, 2, 0.45), n(2.5, 1, 0.45), n(3, 2, 0.45), n(3.5, 1, 0.45),
        // Bar 2: Volcanic answer
        n(4, 2, 0.45, 'G4'), n(4.5, 0, 0.45, 'E4'), n(5, 2, 0.45, 'G4'), n(5.5, 0, 0.45, 'E4'),
        n(6, 2, 0.45), n(6.5, 1, 0.45), n(7, 2, 0.45), n(7.5, 1, 0.45),
        // Bar 3: Rising tension
        n(8, 3, 0.45, 'Bb4'), n(8.5, 1, 0.45, 'G4'), n(9, 3, 0.45, 'Bb4'), n(9.5, 1, 0.45, 'G4'),
        n(10, 4, 0.45, 'C5'), n(10.5, 2, 0.45), n(11, 4, 0.45, 'C5'), n(11.5, 2, 0.45),
        // Bar 4: Dramatic high peak
        n(12, 4, 0.9), n(13, 3, 0.45, 'C5'), n(13.5, 3, 0.45, 'Bb4'),
        n(14, 2, 0.9), n(15, 1, 0.9, 'G4'),
        // Bar 5-6: Double-time reprise & fiery finish!
        n(16, 1, 0.45), n(16.5, 0, 0.45), n(17, 1, 0.45), n(17.5, 0, 0.45),
        n(18, 2, 0.45), n(18.5, 1, 0.45), n(19, 2, 0.45), n(19.5, 1, 0.45),
        n(20, 2, 0.45), n(20.5, 1, 0.45), n(21, 3, 0.45, 'Bb4'), n(21.5, 2, 0.45),
        n(22, 4, 0.45), n(22.5, 2, 0.45), n(23, 1, 0.45), n(23.5, 0, 0.45),
        n(24, 0, 2.8)
      ],
      chords: [
        c(0, 4, ['D3', 'F3', 'A3']), c(4, 4, ['C3', 'E3', 'G3']),
        c(8, 4, ['Bb3', 'D4', 'F4']), c(12, 4, ['A3', 'C#4', 'E4']),
        c(16, 4, ['D3', 'F3', 'A3']), c(20, 4, ['A3', 'C#4', 'E4']),
        c(24, 4, ['D3', 'A3', 'D4'])
      ]
    },

    // ========================================================================
    // 9. SERENADE OF WATER (Serenata del Agua) — A ▼ ▶ ▶ ◀
    // ========================================================================
    {
      id: 'serenade-of-water',
      title: 'Serenade of Water',
      spanishTitle: 'Serenata del Agua',
      category: 'warp',
      bpm: 82,
      timeSig: [4, 4],
      stars: 1,
      theme: 'water',
      emblem: '💧',
      backingStyle: 'water-harp',
      description: 'La canción más serena y corta en motivo (5 notas). Su cadencia líquida te lleva al Lago Hylia con notas largas y arpegios cristalinos.',
      effectText: '¡Ondas cristalinas de agua te transportan al Lago Hylia!',
      motif: [0, 1, 2, 2, 3],
      classicChart: buildClassicChart([
        n(0, 0, 0.9), n(1, 1, 0.9), n(2, 2, 0.9), n(3, 2, 0.9), n(4, 3, 2.6)
      ], 1),
      heroChart: [
        n(0, 0, 0.9), n(1, 1, 0.9), n(2, 2, 0.9), n(3, 2, 0.9), n(4, 3, 2.8),
        n(8, 2, 0.9), n(9, 1, 0.9), n(10, 0, 0.9), n(11, 1, 0.9), n(12, 2, 2.8),
        n(16, 0, 0.9), n(17, 1, 0.9), n(18, 2, 0.9), n(19, 4, 0.9, 'C5'),
        n(20, 3, 1.4), n(21.5, 2, 0.45), n(22, 1, 0.9, 'G4'), n(23, 1, 0.9),
        n(24, 0, 0.9), n(25, 1, 0.9), n(26, 2, 0.9), n(27, 2, 0.9),
        n(28, 3, 1.8), n(30, 4, 2.5)
      ],
      chords: [
        c(0, 4, ['D3', 'F3', 'A3']), c(4, 4, ['G3', 'B3', 'D4']),
        c(8, 4, ['F3', 'A3', 'C4']), c(12, 4, ['A3', 'C4', 'E4']),
        c(16, 4, ['D3', 'F3', 'A3']), c(20, 4, ['G3', 'B3', 'D4']),
        c(24, 4, ['D3', 'F3', 'A3']), c(28, 4, ['G3', 'B3', 'D4'])
      ]
    },

    // ========================================================================
    // 10. REQUIEM OF SPIRIT (Réquiem del Espíritu) — A ▼ A ▶ ▼ A
    // ========================================================================
    {
      id: 'requiem-of-spirit',
      title: 'Requiem of Spirit',
      spanishTitle: 'Réquiem del Espíritu',
      category: 'warp',
      bpm: 78,
      timeSig: [4, 4],
      stars: 2,
      theme: 'spirit',
      emblem: '🏜️',
      backingStyle: 'desert-guitar',
      description: 'Nostálgica balada del Coloso del Desierto. Combina notas sostenidas y emotivas sobre arpegios de guitarra acústica árida.',
      effectText: '¡Arena dorada del desierto gira hacia el Templo del Espíritu!',
      motif: [0, 1, 0, 2, 1, 0],
      classicChart: buildClassicChart([
        n(0, 0, 1.4), n(1.5, 1, 0.45), n(2, 0, 0.9), n(3, 2, 1.8), n(5, 1, 0.9), n(6, 0, 2.0)
      ], 0),
      heroChart: [
        n(0, 0, 1.4), n(1.5, 1, 0.45), n(2, 0, 0.9), n(3, 2, 1.8), n(5, 1, 0.9), n(6, 0, 1.8),
        n(8, 0, 1.4), n(9.5, 1, 0.45), n(10, 0, 0.9), n(11, 2, 0.9), n(12, 3, 0.9),
        n(13, 2, 0.9), n(14, 1, 1.8),
        // Desert sunset climax
        n(16, 1, 0.9), n(17, 2, 0.9), n(18, 4, 1.4), n(19.5, 3, 0.45, 'C5'),
        n(20, 2, 0.9), n(21, 1, 0.9), n(22, 0, 0.9, 'E4'), n(23, 0, 0.9),
        // Iconic Finale
        n(24, 0, 1.4), n(25.5, 1, 0.45), n(26, 0, 0.9), n(27, 2, 1.8), n(29, 1, 0.9), n(30, 0, 2.6)
      ],
      chords: [
        c(0, 4, ['D3', 'F3', 'A3']), c(4, 4, ['Bb3', 'D4', 'F4']),
        c(8, 4, ['D3', 'F3', 'A3']), c(12, 4, ['G3', 'B3', 'D4']),
        c(16, 4, ['F3', 'A3', 'C4']), c(20, 4, ['A3', 'C#4', 'E4']),
        c(24, 4, ['D3', 'F3', 'A3']), c(28, 4, ['D3', 'A3', 'D4'])
      ]
    },

    // ========================================================================
    // 11. NOCTURNE OF SHADOW (Nocturno de la Sombra) — ◀ ▶ ▶ A ◀ ▶ ▼
    // ========================================================================
    {
      id: 'nocturne-of-shadow',
      title: 'Nocturne of Shadow',
      spanishTitle: 'Nocturno de la Sombra',
      category: 'warp',
      bpm: 94,
      timeSig: [4, 4],
      stars: 3,
      theme: 'shadow',
      emblem: '🌙',
      backingStyle: 'shadow-mystic',
      description: 'Enigmática y sombría melodía enseñada frente al Cementerio de Kakariko. Su secuencia de 7 notas alterna agudos espectrales con un bajo profundo.',
      effectText: '¡Niebla violeta te envuelve rumbo al Templo de las Sombras!',
      motif: [3, 2, 2, 0, 3, 2, 1],
      classicChart: buildClassicChart([
        n(0, 3, 0.9), n(1, 2, 0.9), n(2, 2, 0.45), n(2.5, 0, 0.45),
        n(3, 3, 0.9), n(4, 2, 0.9), n(5, 1, 2.2)
      ], 1),
      heroChart: [
        n(0, 3, 0.9), n(1, 2, 0.9), n(2, 2, 0.45), n(2.5, 0, 0.45),
        n(3, 3, 0.9), n(4, 2, 0.9), n(5, 1, 2.4),
        n(8, 3, 0.9), n(9, 2, 0.9), n(10, 2, 0.45), n(10.5, 0, 0.45),
        n(11, 3, 0.9), n(12, 2, 0.9), n(13, 1, 2.4, 'G4'),
        // Spectral middle section
        n(16, 2, 0.9), n(17, 3, 0.9), n(18, 4, 1.4), n(19.5, 3, 0.45),
        n(20, 2, 0.9), n(21, 1, 0.9), n(22, 0, 0.9, 'E4'), n(23, 0, 0.9),
        // Final haunting motif
        n(24, 3, 0.9), n(25, 2, 0.9), n(26, 2, 0.45), n(26.5, 0, 0.45),
        n(27, 3, 0.9), n(28, 2, 0.9), n(29, 1, 2.8)
      ],
      chords: [
        c(0, 4, ['E3', 'G3', 'B3']), c(4, 4, ['D3', 'F3', 'A3']),
        c(8, 4, ['E3', 'G3', 'B3']), c(12, 4, ['C3', 'G3', 'E4']),
        c(16, 4, ['B3', 'D4', 'F#4']), c(20, 4, ['A3', 'C4', 'E4']),
        c(24, 4, ['E3', 'G3', 'B3']), c(28, 4, ['D3', 'F3', 'A3'])
      ]
    },

    // ========================================================================
    // 12. PRELUDE OF LIGHT (Preludio de la Luz) — ▲ ▶ ▲ ▶ ◀ ▲
    // ========================================================================
    {
      id: 'prelude-of-light',
      title: 'Prelude of Light',
      spanishTitle: 'Preludio de la Luz',
      category: 'warp',
      bpm: 114,
      timeSig: [4, 4],
      stars: 3,
      theme: 'light',
      emblem: '✨',
      backingStyle: 'celesta-radiant',
      description: 'Luminoso preludio de arpa en el Templo del Tiempo. Alterna rápidos rebotes agudos entre Re5, La4 y Si4 llenos de claridad celestial.',
      effectText: '¡Haces de luz sagrada te llevan al Templo del Tiempo!',
      motif: [4, 2, 4, 2, 3, 4],
      classicChart: buildClassicChart([
        n(0, 4, 0.45), n(0.5, 2, 1.35), n(2, 4, 0.45), n(2.5, 2, 0.45),
        n(3, 3, 0.45), n(3.5, 4, 2.2)
      ], 1),
      heroChart: [
        n(0, 4, 0.45), n(0.5, 2, 1.35), n(2, 4, 0.45), n(2.5, 2, 0.45),
        n(3, 3, 0.45), n(3.5, 4, 2.2),
        n(6, 4, 0.45), n(6.5, 2, 1.35), n(8, 4, 0.45), n(8.5, 2, 0.45),
        n(9, 3, 0.45), n(9.5, 2, 0.45), n(10, 1, 0.45, 'G4'), n(10.5, 1, 0.45, 'F#4'), n(11, 0, 1.8),
        // Celestial ascending harp run
        n(14, 0, 0.45), n(14.5, 1, 0.45, 'F#4'), n(15, 2, 0.45), n(15.5, 3, 0.45),
        n(16, 4, 0.9), n(17, 3, 0.9), n(18, 2, 0.45), n(18.5, 3, 0.45),
        n(19, 4, 0.9), n(20, 4, 0.9, 'E5'), n(21, 4, 1.6),
        // Final Radiant Motif
        n(24, 4, 0.45), n(24.5, 2, 1.35), n(26, 4, 0.45), n(26.5, 2, 0.45),
        n(27, 3, 0.45), n(27.5, 4, 2.8)
      ],
      chords: [
        c(0, 4, ['D3', 'A3', 'F#4']), c(4, 4, ['G3', 'B3', 'D4']),
        c(8, 4, ['A3', 'C#4', 'E4']), c(12, 2, ['D3', 'A3', 'F#4']),
        c(14, 4, ['B3', 'D4', 'F#4']), c(18, 4, ['G3', 'B3', 'D4']),
        c(22, 2, ['A3', 'C#4', 'E4']), c(24, 4, ['D3', 'A3', 'F#4']),
        c(28, 4, ['D3', 'A3', 'D4'])
      ]
    },

    // ========================================================================
    // 13. LOST WOODS (Tema Completo del Bosque Perdido — OST Bonus)
    // ========================================================================
    {
      id: 'lost-woods',
      title: 'Lost Woods (Full Theme)',
      spanishTitle: 'Bosque Perdido — Tema Completo OST',
      category: 'bonus',
      skipRecognizer: true,
      bpm: 142,
      timeSig: [4, 4],
      stars: 5,
      theme: 'forest',
      emblem: '🌲',
      backingStyle: 'forest-groove',
      description: 'Versión completa de la legendaria banda sonora del Bosque Perdido (Secciones A1, A2, Puente ascendente B1 y el solo rápido en terceras B2). ¡El reto definitivo estilo Guitar Hero!',
      effectText: '¡La magia completa del Bosque Perdido envuelve el escenario!',
      motif: [1, 2, 3, 1, 2, 3],
      classicChart: [
        // Classic iconic A1 phrase of Lost Woods
        n(0, 1, 0.45), n(0.5, 2, 0.45), n(1, 3, 0.9),
        n(2, 1, 0.45), n(2.5, 2, 0.45), n(3, 3, 0.9),
        n(4, 1, 0.45), n(4.5, 2, 0.45), n(5, 3, 0.45), n(5.5, 4, 0.45, 'E5'),
        n(6, 4, 0.9), n(7, 3, 0.45), n(7.5, 3, 0.45, 'C5'),
        n(8, 3, 0.45), n(8.5, 1, 0.45, 'G4'), n(9, 0, 1.8, 'E4'),
        n(11, 0, 0.45), n(11.5, 0, 0.45, 'E4'), n(12, 1, 0.45, 'G4'), n(12.5, 0, 2.4, 'E4')
      ],
      heroChart: [
        // Section A1: Main Lost Woods Hook
        n(0, 1, 0.45), n(0.5, 2, 0.45), n(1, 3, 0.9),
        n(2, 1, 0.45), n(2.5, 2, 0.45), n(3, 3, 0.9),
        n(4, 1, 0.45), n(4.5, 2, 0.45), n(5, 3, 0.45), n(5.5, 4, 0.45, 'E5'),
        n(6, 4, 0.9), n(7, 3, 0.45), n(7.5, 3, 0.45, 'C5'),
        n(8, 3, 0.45), n(8.5, 1, 0.45, 'G4'), n(9, 0, 1.8, 'E4'),
        n(11, 0, 0.45), n(11.5, 0, 0.45, 'E4'), n(12, 1, 0.45, 'G4'), n(12.5, 0, 2.6, 'E4'),

        // Section A2: High Turnaround
        n(16, 1, 0.45), n(16.5, 2, 0.45), n(17, 3, 0.9),
        n(18, 1, 0.45), n(18.5, 2, 0.45), n(19, 3, 0.9),
        n(20, 1, 0.45), n(20.5, 2, 0.45), n(21, 3, 0.45), n(21.5, 4, 0.45, 'E5'),
        n(22, 4, 0.9), n(23, 3, 0.45), n(23.5, 3, 0.45, 'C5'),
        n(24, 4, 0.45, 'E5'), n(24.5, 3, 0.45), n(25, 1, 1.8, 'G4'),
        n(27, 3, 0.45), n(27.5, 1, 0.45, 'G4'), n(28, 0, 0.45), n(28.5, 0, 2.6, 'E4'),

        // Section B1: Iconic Ascending Bridge
        n(32, 0, 0.45), n(32.5, 0, 0.45, 'E4'), n(33, 1, 0.9),
        n(34, 1, 0.45, 'G4'), n(34.5, 2, 0.45), n(35, 3, 0.9),
        n(36, 3, 0.45, 'C5'), n(36.5, 3, 0.45), n(37, 0, 2.5, 'E4'),
        n(40, 1, 0.45), n(40.5, 1, 0.45, 'G4'), n(41, 2, 0.9),
        n(42, 3, 0.45), n(42.5, 3, 0.45, 'C5'), n(43, 4, 0.9),
        n(44, 4, 0.45, 'E5'), n(44.5, 4, 0.45, 'F5'), n(45, 4, 2.5, 'G5'),

        // Section B2: Famous Staircase Shred Solo!
        n(48, 0, 0.45), n(48.5, 0, 0.45, 'E4'), n(49, 1, 0.9),
        n(50, 1, 0.45, 'G4'), n(50.5, 2, 0.45), n(51, 3, 0.9),
        n(52, 3, 0.45, 'C5'), n(52.5, 3, 0.45), n(53, 0, 2.4, 'E4'),
        n(56, 1, 0.45), n(56.5, 0, 0.45, 'E4'), n(57, 2, 0.45, 'G4'), n(57.5, 1, 0.45),
        n(58, 2, 0.45), n(58.5, 1, 0.45, 'G4'), n(59, 3, 0.45), n(59.5, 2, 0.45),
        n(60, 3, 0.45, 'C5'), n(60.5, 3, 0.45), n(61, 4, 0.45), n(61.5, 3, 0.45, 'C5'),
        n(62, 4, 0.45, 'E5'), n(62.5, 4, 0.45), n(63, 4, 0.45, 'F5'), n(63.5, 4, 0.45, 'E5'),

        // Section A3: Triumphant Final Reprise
        n(64, 1, 0.45), n(64.5, 2, 0.45), n(65, 3, 0.9),
        n(66, 1, 0.45), n(66.5, 2, 0.45), n(67, 3, 0.9),
        n(68, 1, 0.45), n(68.5, 2, 0.45), n(69, 3, 0.45), n(69.5, 4, 0.45, 'E5'),
        n(70, 4, 0.9), n(71, 3, 0.45), n(71.5, 3, 0.45, 'C5'),
        n(72, 3, 0.45), n(72.5, 1, 0.45, 'G4'), n(73, 0, 1.4, 'E4'),
        n(74.5, 0, 0.45), n(75, 0, 0.45, 'E4'), n(75.5, 1, 0.45, 'G4'),
        n(76, 2, 0.45), n(76.5, 3, 0.45), n(77, 4, 0.45), n(77.5, 4, 0.45, 'E5'), n(78, 4, 2.4)
      ],
      chords: [
        c(0, 4, ['F3', 'A3', 'C4']), c(4, 4, ['G3', 'B3', 'D4']),
        c(8, 4, ['E3', 'G3', 'B3']), c(12, 4, ['A3', 'C4', 'E4']),
        c(16, 4, ['F3', 'A3', 'C4']), c(20, 4, ['G3', 'B3', 'D4']),
        c(24, 4, ['E3', 'G3', 'B3']), c(28, 4, ['A3', 'C4', 'E4']),
        c(32, 4, ['D3', 'F3', 'A3']), c(36, 4, ['E3', 'G3', 'B3']),
        c(40, 4, ['F3', 'A3', 'C4']), c(44, 4, ['G3', 'B3', 'D4']),
        c(48, 4, ['D3', 'F3', 'A3']), c(52, 4, ['E3', 'G3', 'B3']),
        c(56, 4, ['F3', 'A3', 'C4']), c(60, 4, ['G3', 'B3', 'D4']),
        c(64, 4, ['F3', 'A3', 'C4']), c(68, 4, ['G3', 'B3', 'D4']),
        c(72, 4, ['E3', 'G3', 'B3']), c(76, 4, ['G3', 'B3', 'D4'])
      ]
    },

    // ========================================================================
    // 14. CUMBIÓN DE LA OCARINA (Lon Lon Cumbia — del video canciones ocarina 1)
    // ========================================================================
    {
      id: 'cumbia-ocarina',
      title: 'Cumbión de la Ocarina',
      spanishTitle: 'Lon Lon Cumbia (Ocarina Sonidera)',
      category: 'bonus',
      skipRecognizer: true,
      bpm: 102,
      timeSig: [4, 4],
      stars: 4,
      theme: 'ranch',
      emblem: '🕺',
      backingStyle: 'cumbia-sonidero',
      description: '¡Hold my lechita Lon Lon! Cumbia sonidera extraída directamente de tu video, con base de cencerro, güiro y tumbao en Re menor sobre los 5 botones de la Ocarina.',
      effectText: '¡Se armó el cumbión en el Rancho Lon Lon!',
      motif: [0, 1, 2, 4, 1, 4],
      classicChart: [
        // Hook principal del cumbión (Fácil — 20 notas)
        n(0, 0, 0.45), n(0.5, 1, 0.45), n(1, 2, 0.45), n(1.5, 4, 0.9), n(2.5, 1, 0.45), n(3, 4, 0.9),
        n(4, 0, 0.45), n(4.5, 1, 0.45), n(5, 2, 0.45), n(5.5, 4, 0.9, 'E5'), n(6.5, 4, 0.45), n(7, 2, 0.9),
        n(8, 0, 0.45), n(8.5, 1, 0.45), n(9, 2, 0.45), n(9.5, 4, 0.9),
        n(10.5, 3, 0.45), n(11, 2, 0.45), n(11.5, 1, 0.45), n(12, 0, 1.8)
      ],
      heroChart: [
        // Intro llamada de ocarina + caída del cumbión (ritmo sincopado original del video)
        n(0, 0, 0.45), n(0.5, 1, 0.45), n(1, 2, 0.70), n(1.75, 4, 1.5),

        // Riff A1 (El cumbión principal — ritmo sincopado natural)
        n(4, 0, 0.35), n(4.5, 1, 0.35), n(5, 2, 0.45), n(5.5, 4, 0.9), n(6.5, 1, 0.45), n(7, 4, 0.85),
        n(8, 0, 0.35), n(8.5, 1, 0.35), n(9, 2, 0.45), n(9.5, 4, 0.70, 'E5'), n(10.25, 4, 0.45), n(10.75, 4, 0.45, 'E5'), n(11.25, 4, 0.65),
        n(12, 0, 0.35), n(12.5, 1, 0.35), n(13, 2, 0.45), n(13.5, 4, 0.45, 'E5'), n(14, 4, 0.45), n(14.5, 1, 0.45), n(15, 4, 0.45), n(15.5, 3, 0.45),
        // Bajada cumbiera (F - A - E5 - D5 - C5 - B4 - A4)
        n(16, 1, 0.35), n(16.5, 2, 0.35), n(17, 4, 0.45, 'E5'), n(17.5, 4, 0.45),
        n(18, 3, 0.35, 'C5'), n(18.5, 3, 0.35), n(19, 2, 0.9),

        // Riff B1 (Coro bailable con síncopa de cumbia)
        n(20, 0, 0.35), n(20.5, 0, 0.25), n(20.75, 1, 0.45), n(21.5, 2, 0.45),
        n(22, 1, 0.35), n(22.5, 0, 0.25), n(22.75, 1, 0.45), n(23.5, 2, 0.45),
        n(24, 4, 0.35), n(24.5, 4, 0.25), n(24.75, 3, 0.45, 'C5'), n(25.5, 2, 0.45),
        n(26, 3, 0.35), n(26.5, 2, 0.35), n(27, 1, 0.35), n(27.5, 0, 0.45),

        // Riff B2 (Subida sonidera)
        n(28, 2, 0.35), n(28.5, 3, 0.35), n(29, 4, 0.65), n(29.75, 3, 0.25),
        n(30, 2, 0.35), n(30.5, 1, 0.35), n(31, 0, 0.45), n(31.5, 1, 0.45),
        n(32, 2, 0.35), n(32.5, 3, 0.35), n(33, 4, 0.45), n(33.5, 4, 0.45, 'E5'),
        n(34, 4, 0.45), n(34.5, 3, 0.45), n(35, 2, 0.9),

        // Riff C (Cierre explosivo del cumbión)
        n(36, 0, 0.35), n(36.5, 1, 0.35), n(37, 2, 0.45), n(37.5, 4, 0.9), n(38.5, 1, 0.45), n(39, 4, 0.85),
        n(40, 0, 0.35), n(40.5, 1, 0.35), n(41, 2, 0.45), n(41.5, 4, 0.45, 'E5'),
        n(42, 4, 0.45), n(42.5, 3, 0.45, 'C5'), n(43, 3, 0.45), n(43.5, 2, 0.45),
        n(44, 0, 0.35), n(44.5, 1, 0.35), n(45, 2, 0.45), n(45.5, 4, 2.2)
      ],
      chords: [
        c(0, 4, ['D3', 'F3', 'A3']), c(4, 4, ['D3', 'F3', 'A3']),
        c(8, 4, ['A3', 'C#4', 'E4']), c(12, 4, ['D3', 'F3', 'A3']),
        c(16, 4, ['A3', 'C#4', 'E4']), c(20, 4, ['D3', 'F3', 'A3']),
        c(24, 4, ['G3', 'Bb3', 'D4']), c(28, 4, ['A3', 'C#4', 'E4']),
        c(32, 4, ['D3', 'F3', 'A3']), c(36, 4, ['D3', 'F3', 'A3']),
        c(40, 4, ['A3', 'C#4', 'E4']), c(44, 4, ['D3', 'A3', 'D4'])
      ]
    },

    // ========================================================================
    // 15. CÓMO TE VOY A OLVIDAR — Los Ángeles Azules (Partitura Oficial Adaptada)
    // ========================================================================
    {
      id: 'como-te-voy-a-olvidar',
      title: 'Cómo Te Voy a Olvidar',
      spanishTitle: 'Los Ángeles Azules • Partitura en Bm',
      category: 'bonus',
      skipRecognizer: true,
      bpm: 84,
      timeSig: [4, 4],
      stars: 4,
      theme: 'water',
      emblem: '💙',
      backingStyle: 'cumbia-sonidero',
      description: 'Adaptación fiel de la partitura en Si menor (Bm, 84 BPM) de Los Ángeles Azules: intro oficial de acordeón (Si–Re–Fa#–Si’–La–Sol#–Fa#–Re–Si), puente rítmico, verso "Amor, amor" y coro completo.',
      effectText: '¡De Iztapalapa para Hyrule! 💙',
      motif: [0, 1, 2, 4, 3, 2],
      classicChart: [
        // Intro oficial de acordeón (2 frases) + motivo Re-Re-Re-Do#-Re-La (Fácil — 24 notas)
        n(0, 0, 0.42, 'B3'), n(0.5, 1, 0.42, 'D4'), n(1, 2, 0.42, 'F#4'), n(1.5, 4, 0.42, 'B4'),
        n(2, 3, 0.42, 'A4'), n(2.5, 3, 0.42, 'Ab4'), n(3, 2, 0.42, 'F#4'), n(3.5, 1, 0.42, 'D4'), n(4, 0, 1.4, 'B3'),

        n(6, 0, 0.42, 'B3'), n(6.5, 1, 0.42, 'D4'), n(7, 2, 0.42, 'F#4'), n(7.5, 4, 0.42, 'B4'),
        n(8, 3, 0.42, 'A4'), n(8.5, 3, 0.42, 'Ab4'), n(9, 2, 0.42, 'F#4'), n(9.5, 1, 0.42, 'D4'), n(10, 0, 1.4, 'B3'),

        // Puente icónico: Re - Re - Re - Do# - Re - La
        n(12, 4, 0.25, 'D5'), n(12.25, 4, 0.25, 'D5'), n(12.5, 4, 0.45, 'D5'),
        n(13, 3, 0.45, 'C#5'), n(13.5, 4, 0.45, 'D5'), n(14, 2, 1.8, 'A4')
      ],
      heroChart: [
        // 1. INTRODUCCIÓN OFICIAL DE ACORDEÓN (Si - Re - Fa# - Si' - La - Sol# - Fa# - Re - Si)
        n(0, 0, 0.42, 'B3'), n(0.5, 1, 0.42, 'D4'), n(1, 2, 0.42, 'F#4'), n(1.5, 4, 0.42, 'B4'),
        n(2, 3, 0.42, 'A4'), n(2.5, 3, 0.42, 'Ab4'), n(3, 2, 0.42, 'F#4'), n(3.5, 1, 0.42, 'D4'), n(4, 0, 1.4, 'B3'),

        n(6, 0, 0.42, 'B3'), n(6.5, 1, 0.42, 'D4'), n(7, 2, 0.42, 'F#4'), n(7.5, 4, 0.42, 'B4'),
        n(8, 3, 0.42, 'A4'), n(8.5, 3, 0.42, 'Ab4'), n(9, 2, 0.42, 'F#4'), n(9.5, 1, 0.42, 'D4'), n(10, 0, 1.4, 'B3'),

        // 2. PUENTE MELÓDICO (Re-Re-Re-Do#-Re-La / Fa#-Fa#-Fa#-Mi-Fa#-Do# / Sol-Sol-Sol-Sol-Mi-Re-Do#)
        n(12, 4, 0.25, 'D5'), n(12.25, 4, 0.25, 'D5'), n(12.5, 4, 0.45, 'D5'),
        n(13, 3, 0.45, 'C#5'), n(13.5, 4, 0.45, 'D5'), n(14, 2, 1.4, 'A4'),

        n(16, 4, 0.25, 'D5'), n(16.25, 4, 0.45, 'D5'), n(16.75, 3, 0.45, 'C#5'),
        n(17.25, 4, 0.45, 'D5'), n(17.75, 2, 1.4, 'A4'),

        n(20, 2, 0.25, 'F#4'), n(20.25, 2, 0.25, 'F#4'), n(20.5, 2, 0.45, 'F#4'),
        n(21, 1, 0.45, 'E4'), n(21.5, 2, 0.45, 'F#4'), n(22, 0, 1.4, 'C#4'),

        n(24, 2, 0.25, 'G4'), n(24.25, 2, 0.25, 'G4'), n(24.5, 2, 0.25, 'G4'), n(24.75, 2, 0.25, 'G4'),
        n(25, 1, 0.45, 'E4'), n(25.5, 0, 0.45, 'D4'), n(26, 0, 1.4, 'C#4'),

        // 3. VERSO ("Amor, amor, amor...")
        n(28, 3, 0.45, 'A4'), n(28.5, 2, 0.45, 'F#4'), n(29, 1, 0.45, 'E4'), n(29.5, 0, 1.4, 'D4'),
        n(31.5, 4, 0.45, 'B4'), n(32, 2, 0.45, 'F#4'), n(32.5, 1, 0.45, 'E4'), n(33, 0, 1.4, 'D4'),
        n(35, 2, 0.45, 'G4'), n(35.5, 2, 0.45, 'F#4'), n(36, 1, 0.45, 'E4'), n(36.5, 3, 0.70, 'A4'),
        n(37.25, 2, 0.45, 'F#4'), n(37.75, 1, 0.45, 'E4'), n(38.25, 0, 1.5, 'D4'),

        // 4. CORO ("Cómo te voy a olvidar...")
        n(40, 4, 0.45, 'B4'), n(40.5, 2, 0.45, 'F#4'), n(41, 1, 0.45, 'E4'), n(41.5, 0, 1.2, 'D4'),
        n(43, 0, 0.45, 'D4'), n(43.5, 2, 0.45, 'F#4'), n(44, 3, 0.45, 'A4'),
        n(44.5, 2, 0.45, 'F#4'), n(45, 3, 0.45, 'A4'), n(45.5, 4, 1.4, 'B4'),
        n(47.5, 0, 0.45, 'D4'), n(48, 2, 0.45, 'F#4'), n(48.5, 3, 0.45, 'A4'),
        n(49, 2, 0.45, 'F#4'), n(49.5, 0, 1.3, 'D4'),
        n(51, 4, 0.45, 'B4'), n(51.5, 4, 0.45, 'B4'), n(52, 4, 0.45, 'D5'), n(52.5, 3, 0.45, 'C#5'),
        n(53, 3, 0.45, 'A4'), n(53.5, 1, 0.45, 'E4'), n(54, 0, 0.45, 'D4'), n(54.5, 0, 1.2, 'C#4'),
        // Cierre en Si menor
        n(56, 0, 0.45, 'B3'), n(56.5, 1, 0.45, 'D4'), n(57, 2, 0.45, 'F#4'), n(57.5, 4, 2.3, 'B4')
      ],
      chords: [
        c(0, 4, ['B3', 'D4', 'F#4']), c(4, 4, ['B3', 'D4', 'F#4']),
        c(8, 4, ['B3', 'D4', 'F#4']), c(12, 4, ['D3', 'F#3', 'A3']),
        c(16, 4, ['D3', 'F#3', 'A3']), c(20, 4, ['F#3', 'A3', 'C#4']),
        c(24, 4, ['G3', 'B3', 'D4']), c(28, 4, ['D3', 'F#3', 'A3']),
        c(32, 4, ['B3', 'D4', 'F#4']), c(36, 4, ['G3', 'B3', 'D4']),
        c(40, 4, ['B3', 'D4', 'F#4']), c(44, 4, ['D3', 'F#3', 'A3']),
        c(48, 4, ['G3', 'B3', 'D4']), c(52, 4, ['A3', 'C#4', 'E4']),
        c(56, 4, ['B3', 'D4', 'F#4'])
      ]
    },

    // ========================================================================
    // 16. ZELDA MAIN THEME (Overworld Fanfare — del video de referencia)
    // ========================================================================
    {
      id: 'zelda-main-theme',
      title: 'Zelda Main Theme',
      spanishTitle: 'Tema Principal de Hyrule (Overworld)',
      category: 'bonus',
      skipRecognizer: true,
      bpm: 126,
      timeSig: [4, 4],
      stars: 4,
      theme: 'forest',
      emblem: '⚔️',
      backingStyle: 'overworld-heroic',
      description: 'El legendario tema heroico de The Legend of Zelda (Overworld Theme), el mismo del video tutorial de referencia. Fanfarria épica con marchas triunfales y escalas heroicas.',
      effectText: '¡La leyenda del Héroe de Hyrule cobra vida! ⚔️',
      motif: [2, 0, 2, 1, 2, 3],
      classicChart: [
        // Frase heroica principal (Fácil — 22 notas)
        n(0, 2, 1.4, 'A4'), n(1.5, 0, 0.9, 'D4'), n(2.5, 2, 0.45, 'A4'), n(3, 2, 0.25, 'A4'),
        n(3.25, 3, 0.25, 'B4'), n(3.5, 3, 0.25, 'C#5'), n(3.75, 4, 0.25, 'D5'),
        n(4, 4, 1.8, 'E5'), n(6, 4, 0.45, 'E5'), n(6.5, 4, 0.45, 'E5'),
        n(7, 4, 0.45, 'F5'), n(7.5, 4, 0.45, 'G5'), n(8, 4, 1.8, 'A5'),
        n(10, 4, 0.45, 'A5'), n(10.5, 4, 0.45, 'G5'), n(11, 4, 0.45, 'F5'),
        n(11.5, 4, 0.9, 'G5'), n(12.5, 4, 0.45, 'F5'), n(13, 4, 1.8, 'E5'),
        n(15, 4, 0.45, 'D5'), n(15.5, 4, 0.45, 'E5'), n(16, 4, 1.8, 'D5')
      ],
      heroChart: [
        // 1. Fanfarria de apertura (A4 — D4 — A4 — A-B-C#-D — E5!)
        n(0, 2, 1.4, 'A4'), n(1.5, 0, 0.9, 'D4'), n(2.5, 2, 0.45, 'A4'),
        n(3, 2, 0.25, 'A4'), n(3.25, 3, 0.25, 'B4'), n(3.5, 3, 0.25, 'C#5'), n(3.75, 4, 0.25, 'D5'),
        n(4, 4, 1.8, 'E5'), n(6, 4, 0.45, 'E5'), n(6.5, 4, 0.45, 'E5'),
        n(7, 4, 0.45, 'F5'), n(7.5, 4, 0.45, 'G5'),
        n(8, 4, 1.8, 'A5'), n(10, 4, 0.45, 'A5'), n(10.5, 4, 0.45, 'A5'),
        n(11, 4, 0.45, 'G5'), n(11.5, 4, 0.45, 'F5'),
        n(12, 4, 1.2, 'G5'), n(13.25, 4, 0.45, 'F5'), n(13.75, 4, 1.8, 'E5'),

        // 2. Respuesta épica
        n(16, 4, 0.9, 'D5'), n(17, 3, 0.45, 'C5'), n(17.5, 4, 1.4, 'D5'),
        n(19, 3, 0.45, 'C5'), n(19.5, 3, 0.45, 'B4'), n(20, 3, 1.4, 'C5'),
        n(21.5, 3, 0.45, 'B4'), n(22, 2, 0.45, 'A4'), n(22.5, 2, 1.2, 'A4'),
        n(24, 1, 0.45, 'F4'), n(24.5, 1, 0.45, 'G4'), n(25, 2, 1.2, 'A4'),
        n(26.5, 1, 0.45, 'G4'), n(27, 1, 0.45, 'F4'), n(27.5, 0, 1.4, 'E4'),

        // 3. Marcha triunfal de Hyrule (Segunda vuelta en gloria)
        n(29.5, 2, 0.45, 'A4'), n(30, 0, 0.45, 'D4'), n(30.5, 1, 0.45, 'F4'), n(31, 2, 0.9, 'A4'),
        n(32, 2, 1.4, 'A4'), n(33.5, 0, 0.9, 'D4'), n(34.5, 2, 0.45, 'A4'),
        n(35, 2, 0.25, 'A4'), n(35.25, 3, 0.25, 'B4'), n(35.5, 3, 0.25, 'C#5'), n(35.75, 4, 0.25, 'D5'),
        n(36, 4, 1.8, 'E5'), n(38, 4, 0.45, 'E5'), n(38.5, 4, 0.45, 'F5'), n(39, 4, 0.45, 'G5'),
        n(39.5, 4, 1.8, 'A5'), n(41.5, 4, 0.45, 'G5'), n(42, 4, 0.45, 'F5'),
        n(42.5, 4, 0.9, 'E5'), n(43.5, 4, 2.4, 'D5')
      ],
      chords: [
        c(0, 4, ['D3', 'F3', 'A3']), c(4, 4, ['C3', 'E3', 'G3']),
        c(8, 4, ['F3', 'A3', 'C4']), c(12, 4, ['C3', 'E3', 'G3']),
        c(16, 4, ['Bb3', 'D4', 'F4']), c(20, 4, ['F3', 'A3', 'C4']),
        c(24, 4, ['G3', 'Bb3', 'D4']), c(28, 4, ['A3', 'C#4', 'E4']),
        c(32, 4, ['D3', 'F3', 'A3']), c(36, 4, ['C3', 'E3', 'G3']),
        c(40, 4, ['Bb3', 'D4', 'F4']), c(44, 4, ['D3', 'A3', 'D4'])
      ]
    }
  ];

  // Build "Difícil" (Hard) chart preserving 100% of the authentic song rhythm!
  // Instead of chopping held melody notes into random fills, it keeps every original
  // phrase intact and extends the song with a full musical reprise / second chorus
  // aligned strictly to the song's time signature.
  function buildHardChart(song) {
    const src = song.heroChart;
    const out = src.map(ev => ({ ...ev }));

    const beatsPerBar = (song.timeSig && song.timeSig[0]) || 4;
    const lastEv = src[src.length - 1];
    const totalBeats = lastEv ? (lastEv.beat + lastEv.dur) : 16;
    const repriseOffset = Math.ceil(totalBeats / beatsPerBar) * beatsPerBar;

    // Append an authentic second chorus / musical reprise (first ~55% of the melody)
    // aligned cleanly to the bar boundary so the groove and phrasing stay 100% natural!
    const repriseCount = Math.max(song.motif.length * 2, Math.ceil(src.length * 0.55));
    const repriseSlice = src.slice(0, Math.min(src.length, repriseCount));
    for (let i = 0; i < repriseSlice.length; i++) {
      const ev = repriseSlice[i];
      out.push({
        ...ev,
        beat: ev.beat + repriseOffset
      });
    }

    out.sort((a, b) => a.beat - b.beat);
    return out;
  }

  // Attach explicit easyChart, mediumChart, hardChart & hardChords to every song
  SONGS.forEach(song => {
    song.easyChart = song.classicChart;
    song.mediumChart = song.heroChart;
    song.hardChart = buildHardChart(song);

    // Extend backing chords smoothly to cover the Hard encore finale
    const lastHard = song.hardChart[song.hardChart.length - 1];
    const hardEndBeat = lastHard ? lastHard.beat + lastHard.dur : 32;
    const hardChords = song.chords.map(ch => ({ ...ch }));
    const lastChord = hardChords[hardChords.length - 1];
    let nextBeat = lastChord ? lastChord.beat + lastChord.dur : 0;
    let srcIdx = 0;
    while (nextBeat < hardEndBeat && song.chords.length > 0) {
      const tpl = song.chords[srcIdx % song.chords.length];
      hardChords.push({ beat: nextBeat, dur: tpl.dur, freqs: tpl.freqs });
      nextBeat += tpl.dur;
      srcIdx++;
    }
    song.hardChords = hardChords;
  });

  // Helper: convert international pitch (e.g. 'F#4', 'Bb4', 'D5') to Spanish solfège ('Fa#', 'Sib', 'Re')
  function toSpanishNote(pitch) {
    if (!pitch) return '';
    const map = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
    const m = /^([A-G])([#b]?)(\d)$/.exec(pitch);
    if (!m) return pitch;
    const acc = m[2] === '#' ? '♯' : (m[2] === 'b' ? '♭' : '');
    return `${map[m[1]]}${acc}`;
  }

  // Export onto namespace
  global.OcarinaData = {
    NOTE_FREQ,
    LANES,
    KEY_PRESETS,
    SONGS,
    toSpanishNote
  };
})(window);
