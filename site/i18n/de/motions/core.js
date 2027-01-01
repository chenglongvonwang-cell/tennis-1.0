/* 底线 · core strokes. Reference examples for every other motion file: author space is x right, y up, z to the net. */
;(function () {
  'use strict'
  const M = window.TN_MOTIONS
  M.push({
    id: 'fh-topspin', group: 'forehand', level: 2, title: 'Vorhand-Topspin (halboffene Stellung)', summary: 'Erst drehen, dann schwingen: von unten nach vorn oben bürsten, Ausschwung zur linken Schulter.', T: 2.7, place: 'baseline', poster: 1.2, lessons: ['l2-topspin', 'l2-forehand-basic', 'l2-contact-point', 'l2-stance', 'l7-height-spin'],
    keys: [
      { t: 0 },
      { t: 0.1, pel: [0, 0.88, 0], rf: [0.31, 0.08, 14, 0, 20], lf: [-0.28, 0.12, -2, 0.03, 20] },
      { t: 0.22, pel: [0, 0.8, 0], chPitch: 26, rf: [0.33, 0.06, 26, 0.02, 8], lf: [-0.28, 0.12, 12, 0, 8] },
      { t: 0.36, pel: [0.04, 0.82, 0], hipYaw: 20, chYaw: 40, chPitch: 18, rh: [0.3, 1.06, 0.3], rk: [0.1, 0.86, 0.42], face: [0.55, -0.35, 0.6], rf: [0.41, 0.01, 52, 0.05, 6] },
      { t: 0.5, pel: [0.08, 0.84, 0], hipYaw: 42, hipPitch: 12, chYaw: 78, chPitch: 12, rh: [0.34, 1.14, 0.12], rk: [0.14, 0.92, -0.12], face: [0.85, -0.1, 0.4], lt: 1, rf: [0.42, 0.0, 62, 0, 0], lf: [-0.28, 0.12, 12, 0, 14] },
      { t: 0.85, pel: [0.14, 0.8, -0.02], hipYaw: 56, hipPitch: 12, chYaw: 102, chPitch: 10, rh: [0.42, 1.28, -0.3], rk: [0.12, 0.72, -0.68], face: [0.92, -0.25, -0.05], lt: 0, lh: [0.5, 1.18, 0.46], rf: [0.42, 0.0, 62, 0, 0], lf: [-0.28, 0.12, 12, 0, 20] },
      { t: 1.04, pel: [0.14, 0.8, 0.02], hipYaw: 34, chYaw: 82, chPitch: 10, rh: [0.52, 0.9, -0.2], rk: [0.3, -0.35, -0.88], face: [0.8, -0.5, 0.35], lh: [0.42, 1.12, 0.5], rf: [0.42, 0.0, 52, 0, 16] },
      { t: 1.13, pel: [0.12, 0.84, 0.05], hipYaw: 14, chYaw: 48, rh: [0.54, 0.84, 0.12], rk: [0.72, -0.42, -0.55], face: [0.62, -0.1, 0.78], lh: [0.16, 1.15, 0.42] },
      { t: 1.2, pel: [0.1, 0.87, 0.07], hipYaw: 2, chYaw: 18, chPitch: 8, rh: [0.44, 0.96, 0.4], rk: [0.95, -0.16, 0.18], face: [-0.18, 0.02, 0.98], lh: [-0.02, 1.16, 0.36] },
      { t: 1.29, pel: [0.08, 0.89, 0.09], hipYaw: -8, chYaw: -8, rh: [0.24, 1.16, 0.6], rk: [0.62, 0.52, 0.58], face: [-0.72, 0.08, 0.68], lh: [-0.18, 1.18, 0.3] },
      { t: 1.44, pel: [0.05, 0.9, 0.1], hipYaw: -22, chYaw: -44, chPitch: 6, rh: [-0.12, 1.38, 0.42], rk: [-0.55, 0.62, 0.3], face: [-0.7, -0.6, -0.3], lh: [-0.36, 1.16, 0.2], rf: [0.4, 0.03, 20, 0, 42] },
      { t: 1.62, pel: [0.02, 0.89, 0.1], hipYaw: -28, chYaw: -58, chPitch: 6, rh: [-0.27, 1.44, 0.24], rk: [-0.72, 0.1, -0.68], face: [-0.35, -0.86, 0.25], lh: [-0.4, 1.2, 0.18] },
      { t: 2.1, pel: [0, 0.86, 0.05], hipYaw: -6, hipPitch: 14, chYaw: -12, chPitch: 18, rh: [-0.02, 1.06, 0.38], rk: [-0.4, 0.66, 0.6], face: [-0.75, 0.3, -0.5], lt: 0.9, lh: [-0.14, 1.06, 0.38], rf: [0.34, 0.06, 14, 0.05, 20], lf: [-0.28, 0.12, 4, 0, 10] },
      { t: 2.7, pel: [0, 0.84, 0], hipYaw: 0, chYaw: 0, chPitch: 24, rh: [0.12, 0.98, 0.34], rk: [-0.35, 0.55, 0.75], face: [-0.7, 0.35, -0.6], lt: 1, lh: [-0.1, 1, 0.4], rf: [0.3, 0.08, 14, 0, 6], lf: [-0.28, 0.12, -10, 0, 6] },
    ],
    ball: [{ t: 0, at: [-1.5, 1.4, 20], g: 1 }, { t: 0.86, at: [0.75, 0.033, 3.2], g: 1.1 }, { t: 1.2, at: 'racket', g: 1.7 }, { t: 2.35, at: [-3.2, 0.033, 21.5] }],
    cues: [{ t: 0.22, text: 'Split-Step beim Gegnerschlag' }, { t: 0.5, text: 'Schultern nehmen den Schläger mit' }, { t: 0.85, text: 'Seitlich, linke Hand zeigt zum Ball' }, { t: 1.04, text: 'Schlägerkopf fällt unter den Ball' }, { t: 1.2, text: 'Treffpunkt vor dem Körper' }, { t: 1.62, text: 'Zur linken Schulter, Hüfte ganz durch' }],
    wrong: {
      title: 'Nur mit dem Arm schieben', why: 'Keine Drehung: Der Schläger schiebt gerade nach vorn. Kein Spin, alle Kraft aus dem Arm, Ellbogen und Schulter ermüden.', T: 2.7,
      keys: [
        { t: 0 },
        { t: 0.7, pel: [0.05, 0.9, 0], hipYaw: 6, hipPitch: 6, chYaw: 14, chPitch: 8, rh: [0.46, 0.98, -0.02], rk: [0.72, 0.05, -0.66], face: [0.62, -0.05, 0.75], lt: 0, lh: [-0.26, 0.95, 0.2] },
        { t: 1.06, rh: [0.48, 0.96, 0.02], rk: [0.82, -0.02, -0.5], face: [0.42, 0, 0.9] },
        { t: 1.2, chYaw: 4, rh: [0.44, 0.98, 0.3], rk: [0.97, 0.02, 0.14], face: [-0.14, 0, 0.99] },
        { t: 1.32, chYaw: -6, rh: [0.34, 1.02, 0.54], rk: [0.8, 0.1, 0.55], face: [-0.55, 0, 0.8] },
        { t: 2.0, chYaw: 0, rh: [0.25, 1.0, 0.42], rk: [0.4, 0.4, 0.8], face: [-0.8, 0.2, 0.3] },
        { t: 2.7, pel: [0, 0.84, 0], rh: [0.12, 0.98, 0.34], rk: [-0.35, 0.55, 0.75], face: [-0.7, 0.35, -0.6], lt: 1, lh: [-0.1, 1, 0.4] },
      ],
      ball: [{ t: 0, at: [-1.5, 1.4, 20], g: 1 }, { t: 0.86, at: [0.75, 0.033, 3.2], g: 1.1 }, { t: 1.2, at: 'racket', g: 0.9 }, { t: 1.95, at: [-0.9, 0.5, 12.1] }],
      cues: [{ t: 0.7, text: 'Schultern bleiben frontal zum Netz' }, { t: 1.2, text: 'Gerade geschoben, nicht von unten' }, { t: 1.95, text: 'Ball ins Netz oder ins Aus' }],
    },
  })
  /* serve */
  M.push({
    id: 'sv-flat', group: 'serve', level: 3, camY: 1.4, views: { front: { dist: 6 }, side: { dist: 6 } }, title: 'Aufschlag (flach)', summary: 'Seitlich stehen, Wurf und Ausholen gleichzeitig, abdrücken, drehen, vorn am höchsten Punkt treffen.', T: 3, place: 'serve-deuce', poster: 1.75, jump: true, trail: [1.3, 2.3], lessons: ['l3-serve-swing', 'l3-serve-grip-stance'],
    start: { lt: 0 },
    keys: [
      { t: 0, pel: [0, 0.9, 0.02], hipYaw: 66, hipPitch: 6, chYaw: 72, chPitch: 10, rh: [0.3, 1.02, 0.24], rk: [-0.1, 0.35, 0.92], face: [-0.98, 0, -0.1], lh: [0.2, 1.08, 0.42], rf: [-0.04, -0.24, 95, 0, 0], lf: [0, 0.25, 42, 0, 0] },
      { t: 0.5, pel: [0, 0.89, 0.06], chYaw: 76, rh: [0.34, 0.8, 0.08], rk: [0.1, -0.72, 0.6], face: [-0.98, 0, 0.1], lh: [0.26, 0.86, 0.36] },
      { t: 0.76, pel: [0, 0.885, 0.02], hipYaw: 72, chYaw: 85, chPitch: 4, rh: [0.31, 0.84, -0.22], rk: [0.16, -0.7, -0.3], lh: [0.3, 1.3, 0.7] },
      { t: 0.95, pel: [-0.01, 0.88, 0], hipYaw: 76, hipPitch: 4, chYaw: 92, chPitch: 0, chRoll: 8, rh: [0.26, 0.98, -0.42], rk: [0.2, -0.35, -0.9], face: [-0.9, 0.3, -0.3], lh: [0.22, 1.86, 0.58] },
      { t: 1.3, pel: [0, 0.8, 0.12], hipYaw: 74, hipRoll: -8, chYaw: 98, chPitch: -2, chRoll: 22, rh: [0.28, 1.5, -0.36], rk: [-0.12, 0.93, 0.3], face: [-0.75, -0.2, 0.55], lh: [0.12, 1.94, 0.24], re: [0.3, -0.8, -0.9], rf: [-0.04, -0.24, 95, 0, 14], lf: [0, 0.25, 42, 0, 14] },
      { t: 1.48, pel: [0, 0.87, 0.19], hipYaw: 54, hipRoll: -10, chYaw: 78, chRoll: 12, rh: [0.28, 1.56, -0.3], rk: [0.15, 0.35, -0.9], face: [-0.5, -0.75, -0.35], lh: [0.08, 1.66, 0.42], rf: [-0.04, -0.24, 95, 0, 34], lf: [0, 0.25, 42, 0, 26] },
      { t: 1.61, pel: [0, 0.95, 0.23], hipYaw: 32, hipRoll: -8, chYaw: 48, chPitch: 4, chRoll: -6, rh: [0.32, 1.64, -0.2], rk: [0.22, -0.95, -0.12], face: [-0.9, -0.2, -0.3], lh: [0.06, 1.24, 0.34], re: [0.9, 0.1, 0.1], rf: [-0.03, -0.2, 88, 0.07, 56], lf: [0, 0.27, 40, 0.01, 44] },
      { t: 1.69, pel: [0, 1.0, 0.28], rf: [0.01, -0.15, 80, 0.1, 58], hipYaw: 20, chYaw: 24, chRoll: -18, rh: [0.3, 1.9, -0.02], rk: [0.62, 0.15, -0.77], face: [-0.35, -0.75, -0.45] },
      { t: 1.75, pel: [0, 1.03, 0.32], hipYaw: 13, hipRoll: -8, chYaw: 8, chPitch: 10, chRoll: -26, rh: [0.12, 2.1, 0.22], rk: [-0.1, 0.98, 0.12], face: [-0.24, -0.1, 0.96], lh: [-0.14, 1.2, 0.2], rf: [0.05, -0.12, 75, 0.1, 55], lf: [0, 0.38, 30, 0.08, 46] },
      { t: 1.81, pel: [0, 1.01, 0.37], chYaw: -8, chPitch: 18, chRoll: -22, rh: [0.16, 1.92, 0.46], rk: [-0.2, 0.35, 0.9], face: [0.75, -0.55, 0.3] },
      { t: 1.95, pel: [0, 0.93, 0.48], hipYaw: -4, chYaw: -28, chPitch: 28, chRoll: -8, rh: [0.02, 1.2, 0.6], rk: [-0.4, -0.78, 0.45], face: [0.7, -0.55, -0.35], lh: [-0.2, 1.05, 0.16], rf: [0.1, 0, 55, 0.3, 62], lf: [0, 0.56, 22, 0.01, 6] },
      { t: 2.2, pel: [0.02, 0.86, 0.62], hipYaw: -14, hipPitch: 16, chYaw: -40, chPitch: 24, chRoll: 0, rh: [-0.3, 0.92, 0.34], rk: [-0.62, -0.35, -0.68], face: [0.3, -0.9, 0.2], lh: [-0.34, 1.05, 0.22], rf: [0.2, 0.4, 25, 0.22, 40], lf: [0, 0.58, 20, 0, 4] },
      { t: 2.55, pel: [0.08, 0.84, 0.72], hipYaw: 0, chYaw: -10, chPitch: 22, rh: [0, 1.0, 0.38], rk: [-0.4, 0.5, 0.7], face: [-0.72, 0.35, -0.55], lt: 0.8, lh: [-0.14, 1.02, 0.4], re: [0.55, -1, -0.45], rf: [0.3, 0.84, 12, 0, 8], lf: [-0.1, 0.62, 0, 0, 10] },
      { t: 3, pel: [0.06, 0.84, 0.72], hipYaw: 0, chYaw: 0, chPitch: 24, rh: [0.12, 0.98, 0.34], rk: [-0.35, 0.55, 0.75], face: [-0.7, 0.35, -0.6], lt: 1 },
    ],
    ball: [{ t: 0, at: 'left', hold: true }, { t: 0.95, at: 'left' }, { t: 1.75, at: 'racket', g: 1.4 }, { t: 2.35, at: [-2.6, 0.033, 17.6] }, { t: 2.8, at: [-4.2, 1, 24.5] }],
    cues: [{ t: 0, text: 'Seitlich, Vorderfuß zum rechten Netzpfosten' }, { t: 0.95, text: 'Linker Arm gestreckt, kein Handgelenk' }, { t: 1.3, text: 'Trophy-Position: Knie gebeugt, links hoch' }, { t: 1.61, text: 'Abdrücken, Schläger fällt hinter den Rücken' }, { t: 1.75, text: 'Arm gestreckt, hoch vor dir treffen' }, { t: 2.2, text: 'Im Feld landen, links ausschwingen' }],
  })
  M.push({
    id: 'bh-two', group: 'backhand', level: 2, title: 'Beidhändige Rückhand', summary: 'Schultern nehmen den Schläger zurück; die linke Hand schiebt durch wie eine Vorhand mit links.', T: 2.7, place: 'baseline', poster: 1.2, lessons: ['l2-backhand-two-handed', 'l2-backhand-choice'],
    start: { lg: 0, lt: 1 },
    keys: [
      { t: 0 },
      { t: 0.1, pel: [0, 0.88, 0], lf: [-0.31, 0.08, -14, 0, 20] },
      { t: 0.22, pel: [0, 0.8, 0], chPitch: 26, lf: [-0.33, 0.06, -26, 0.02, 8] },
      { t: 0.38, pel: [-0.05, 0.82, 0], hipYaw: -20, chYaw: -36, chPitch: 18, rh: [-0.1, 1.04, 0.34], rk: [-0.35, 0.82, 0.3], face: [-0.3, 0.3, -0.85], lg: 0.5, lt: 0.5, lf: [-0.4, 0.02, -50, 0.05, 6], rf: [0.3, 0.08, 0, 0, 16] },
      { t: 0.56, pel: [-0.1, 0.84, 0], hipYaw: -40, hipPitch: 12, chYaw: -66, chPitch: 12, rh: [-0.3, 1.1, 0.18], rk: [-0.35, 0.8, -0.35], face: [0.6, -0.1, -0.75], lg: 1, lt: 0, lf: [-0.42, 0, -62, 0, 0], rf: [0.29, 0.09, -8, 0, 24] },
      { t: 0.62, rf: [0.28, 0.1, -10, 0.05, 28] },
      { t: 0.74, pel: [-0.13, 0.83, 0.02], rf: [0.13, 0.27, -26, 0.08, 16] },
      { t: 0.86, pel: [-0.14, 0.82, 0.06], hipYaw: -56, chYaw: -88, chPitch: 12, rh: [-0.4, 1.06, -0.04], rk: [-0.2, 0.45, -0.86], face: [0.95, 0.1, -0.2], rf: [0.0, 0.42, -38, 0, 0] },
      { t: 1.04, pel: [-0.12, 0.8, 0.12], hipYaw: -44, chYaw: -74, chPitch: 12, rh: [-0.4, 0.82, -0.08], rk: [-0.35, -0.42, -0.84], face: [0.9, 0.05, -0.4], lf: [-0.42, 0, -56, 0, 16] },
      { t: 1.13, pel: [-0.1, 0.83, 0.17], hipYaw: -32, chYaw: -42, rh: [-0.4, 0.82, 0.14], rk: [-0.72, -0.42, -0.55], face: [0.65, 0.05, -0.75] },
      { t: 1.2, pel: [-0.08, 0.86, 0.2], hipYaw: -22, chYaw: -16, chPitch: 10, rh: [-0.3, 0.92, 0.36], rk: [-0.96, -0.16, 0.1], face: [0.1, 0.05, -0.99] },
      { t: 1.29, pel: [-0.07, 0.88, 0.22], hipYaw: -12, chYaw: 4, rh: [-0.1, 1.08, 0.48], rk: [-0.66, 0.5, 0.56], face: [-0.62, 0.08, -0.78] },
      { t: 1.45, pel: [-0.05, 0.9, 0.22], hipYaw: 4, chYaw: 38, chPitch: 8, rh: [0.2, 1.34, 0.36], rk: [0.45, 0.78, 0.3], face: [-0.45, 0.55, -0.7], lf: [-0.4, 0.03, -20, 0, 42] },
      { t: 1.62, pel: [-0.04, 0.89, 0.2], hipYaw: 10, chYaw: 52, rh: [0.32, 1.42, 0.16], rk: [0.7, 0.2, -0.68], face: [0.25, 0.85, 0.45] },
      { t: 2.1, pel: [-0.02, 0.86, 0.14], hipYaw: 2, hipPitch: 14, chYaw: 12, chPitch: 18, rh: [0.14, 1.04, 0.36], rk: [-0.2, 0.75, 0.6], face: [-0.7, 0.35, -0.6], lg: 0, lt: 1, lf: [-0.36, 0.2, -14, 0.05, 20], rf: [0, 0.42, -38, 0, 8] },
      { t: 2.3, lf: [-0.34, 0.28, -14, 0, 8] },
      { t: 2.48, rf: [0.12, 0.36, -10, 0.05, 16] },
      { t: 2.7, pel: [-0.02, 0.84, 0.2], hipYaw: 0, chYaw: 0, chPitch: 24, rh: [0.12, 0.98, 0.34], rk: [-0.35, 0.55, 0.75], face: [-0.7, 0.35, -0.6], lf: [-0.34, 0.28, -14, 0, 6], rf: [0.24, 0.3, 14, 0, 6] },
    ],
    ball: [{ t: 0, at: [1.5, 1.4, 20], g: 1 }, { t: 0.86, at: [-0.85, 0.033, 3.2], g: 1.1 }, { t: 1.2, at: 'racket', side: 'back', g: 1.6 }, { t: 2.35, at: [3.2, 0.033, 21.5] }],
    cues: [{ t: 0.22, text: 'Split-Step beim Gegnerschlag' }, { t: 0.56, text: 'Drehen, linke Hand über die rechte' }, { t: 0.86, text: 'Rechter Fuß geht zum Ball' }, { t: 1.04, text: 'Schlägerkopf fällt unter den Ball' }, { t: 1.2, text: 'Linke Hand schiebt, Treffpunkt vor rechtem Fuß' }, { t: 1.62, text: 'Beide Hände über die rechte Schulter' }],
  })
})()
