/* 底线 · basics: ready position, grip, ball feel and footwork. Author space is x right, y up, z to the net. */
;(function () {
  'use strict'
  const M = (window.TN_MOTIONS = window.TN_MOTIONS || [])
  const opponent = x => (K, p) => [p.person(x, 24.4, 0x8896A2)]

  M.push({
    id: 'bs-ready', group: 'basics', level: 1, title: 'Bereitschaftsstellung und Split-Step', summary: 'Gegner schlägt, ich hüpfe; ich erkenne, ich lande; und drücke sofort ab.', T: 2.9, place: 'baseline', poster: 1.36, jump: true, trail: [0, 0], lessons: ['l1-split-step', 'l0-ready-watch'],
    props: opponent(0.8),
    keys: [
      { t: 0, pel: [0, 0.86, 0], rf: [0.25, 0.08, 10, 0, 8], lf: [-0.25, 0.08, -10, 0, 16] },
      { t: 0.3, pel: [0.025, 0.865, 0], rf: [0.25, 0.08, 10, 0, 6], lf: [-0.25, 0.08, -10, 0, 24] },
      { t: 0.62, pel: [-0.025, 0.865, 0], rf: [0.25, 0.08, 10, 0, 24], lf: [-0.25, 0.08, -10, 0, 6] },
      { t: 0.92, pel: [0, 0.81, 0], chPitch: 26, rf: [0.25, 0.08, 10, 0, 6], lf: [-0.25, 0.08, -10, 0, 6] },
      { t: 1.1, pel: [0, 0.91, 0.01], hipPitch: 12, chPitch: 20, rh: [0.12, 1.0, 0.35], rf: [0.26, 0.08, 10, 0.01, 40], lf: [-0.26, 0.08, -10, 0.01, 40] },
      { t: 1.18, pel: [0, 0.94, 0.01], rf: [0.32, 0.08, 12, 0.05, 30], lf: [-0.32, 0.08, -12, 0.05, 30] },
      { t: 1.26, pel: [0, 0.9, 0.01], rf: [0.37, 0.08, 16, 0.012, 16], lf: [-0.37, 0.08, -16, 0.012, 16] },
      { t: 1.38, pel: [0, 0.745, 0.01], hipPitch: 18, chPitch: 30, rh: [0.12, 0.96, 0.37], rf: [0.37, 0.08, 16, 0, 5], lf: [-0.37, 0.08, -16, 0, 5] },
      { t: 1.75, pel: [0, 0.79, 0.01], chPitch: 28 },
      { t: 2.1, pel: [-0.05, 0.84, 0], hipPitch: 14, chPitch: 24, rh: [0.12, 0.98, 0.34], rf: [0.37, 0.08, 16, 0.01, 14], lf: [-0.37, 0.08, -16, 0, 5] },
      { t: 2.22, rf: [0.3, 0.08, 12, 0.05, 14] },
      { t: 2.34, pel: [0.02, 0.85, 0], rf: [0.25, 0.08, 10, 0.012, 6], lf: [-0.37, 0.08, -16, 0.01, 14] },
      { t: 2.46, lf: [-0.3, 0.08, -12, 0.05, 16], rf: [0.25, 0.08, 10, 0, 6] },
      { t: 2.58, pel: [0, 0.86, 0], lf: [-0.25, 0.08, -10, 0.012, 8] },
      { t: 2.9, rf: [0.25, 0.08, 10, 0, 8], lf: [-0.25, 0.08, -10, 0, 16] },
    ],
    ball: [{ t: 0, at: [0.9, 2.1, 15] }, { t: 0.55, at: [1.1, 0.033, 21.4] }, { t: 1.1, at: [1.2, 1, 24], g: 1 }, { t: 1.9, at: [0.9, 0.7, 12.35] }, { t: 2.25, at: [0.9, 0.033, 12.75] }],
    cues: [{ t: 0, text: 'Schlägerkopf vor der Brust, linke Hand am Schlägerhals' }, { t: 0.3, text: 'Fersen leicht, Füße in Bewegung' }, { t: 1.1, text: 'Beim Treffen leicht abheben' }, { t: 1.26, text: 'Breiter als schulterbreit, auf dem Vorfuß landen' }, { t: 1.38, text: 'Knie beugen, bereit zum Abdrücken' }],
    wrong: {
      title: 'Aufrecht warten', why: 'Knie durchgestreckt, Fersen am Boden, Schläger hängt am Bein. Kommt der Ball, musst du erst in die Knie, und der erste Schritt ist zu spät.', T: 2.9,
      keys: [
        { t: 0, pel: [0, 0.945, 0], hipPitch: 2, chPitch: 3, rh: [0.3, 0.86, 0.16], rk: [-0.05, -0.62, 0.78], face: [-0.98, 0, 0], lt: 0, lh: [-0.29, 0.82, 0.05], rf: [0.13, 0.08, 12, 0, 0], lf: [-0.13, 0.08, -12, 0, 0] },
        { t: 0.7, pel: [0.02, 0.945, 0] },
        { t: 1.45, pel: [0, 0.945, 0] },
        { t: 1.66, pel: [0.05, 0.92, 0], hipPitch: 8, chPitch: 14, chRoll: 6, rh: [0.32, 0.92, 0.2], lh: [-0.36, 0.95, 0.12], rf: [0.13, 0.08, 12, 0.01, 6], lf: [-0.13, 0.08, -12, 0, 10] },
        { t: 1.8, pel: [0.14, 0.91, 0], rf: [0.3, 0.09, 24, 0.06, 10] },
        { t: 1.94, pel: [0.23, 0.88, 0.02], hipYaw: 8, hipPitch: 10, chYaw: 12, chPitch: 20, chRoll: 12, rh: [0.4, 0.92, 0.22], rk: [0.25, -0.3, 0.9], lh: [-0.4, 1.0, 0.1], rf: [0.48, 0.1, 30, 0.012, 0], lf: [-0.13, 0.08, -12, 0, 26] },
        { t: 2.25, pel: [0.2, 0.9, 0.02], rf: [0.48, 0.1, 30, 0.01, 0], lf: [-0.13, 0.08, -12, 0, 10] },
        { t: 2.45, pel: [0.06, 0.93, 0], hipYaw: 0, hipPitch: 4, chYaw: 0, chPitch: 8, chRoll: 2, rf: [0.3, 0.09, 20, 0.05, 10], lf: [-0.13, 0.08, -12, 0, 0] },
        { t: 2.62, pel: [0, 0.945, 0], hipPitch: 2, chPitch: 3, chRoll: 0, rh: [0.3, 0.86, 0.16], rk: [-0.05, -0.62, 0.78], lh: [-0.29, 0.82, 0.05], rf: [0.13, 0.08, 12, 0.012, 0] },
        { t: 2.9, rf: [0.13, 0.08, 12, 0, 0] },
      ],
      cues: [{ t: 0, text: 'Knie gestreckt, Fersen kleben' }, { t: 1.1, text: 'Ball geschlagen, Füße stehen noch' }, { t: 1.8, text: 'Du kommst nur schief ran' }],
    },
  })

  /* Grip: the palm stays put while the free hand turns the racket. Orange arrow = where the palm faces, blue = where the strings face. */
  const gripTurn = t => { const s = (a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }; return Math.PI / 4 * (s(4.1, 5) - s(8.1, 8.9)) }
  M.push({
    id: 'bs-grip-forehand', group: 'basics', level: 0, title: 'Vorhandgriff: Eastern und Semi-Western', summary: 'Orange: Richtung der Handfläche. Blau: Schlägerfläche. Bei Eastern sind beide gleich, bei Semi-Western zeigt die Hand mehr nach oben.', T: 9.2, scene: 'plain', net: false, place: 'home', poster: 2.4, camY: 1.16, trail: [0, 0], lessons: ['l0-two-grips'],
    views: { front: { az: 166, el: 14, dist: 2.9 }, side: { dist: 3.2 }, back: { dist: 3 }, top: { dist: 4 } },
    start: { lt: 1 },
    props: K => {
      const g = K.group(), skin = K.mat(K.COL.skin, { roughness: 0.62 })
      const hand = K.group(), palm = K.group(), face = K.group()
      hand.name = 'grip-hand'; palm.name = 'grip-palm'; face.name = 'grip-face'
      // Local axes of the hand: Y along the handle, Z from the handle out to the palm.
      hand.add(K.ball(1, skin, [0, 0, 0.026], [0.04, 0.05, 0.026]))
      for (let i = 0; i < 4; i++) { const f = K.mesh(new K.T.TorusGeometry(0.036, 0.0115, 8, 20, Math.PI * 1.25).rotateX(Math.PI / 2), skin); f.rotation.y = -0.2; f.position.y = -0.033 + i * 0.023; hand.add(f) }
      const arrow = (c, l) => { const m = new K.T.MeshBasicMaterial({ color: c }), a = K.mesh(new K.T.CylinderGeometry(0.008, 0.008, l, 10).translate(0, l / 2, 0), m, false), b = K.mesh(new K.T.ConeGeometry(0.024, 0.06, 16).translate(0, l + 0.03, 0), m, false); return [a, b] }
      palm.add(...arrow(0xE8751A, 0.25)); face.add(...arrow(0x1E62A8, 0.2))
      g.add(hand, palm, face); return [g]
    },
    live: (world, t, s) => {
      const hand = world.getObjectByName('grip-hand'); if (!hand) return
      const V = window.TN_RIG.v, f = s.racket.f, a = gripTurn(t), out = V.norm(V.add(V.mul(f.z, -Math.cos(a)), V.mul(f.x, -Math.sin(a)))), H = s.arms[1].hand
      const put = (o, pos, y, z) => { const x = V.cross(y, z); o.matrixAutoUpdate = false; o.matrix.set(x[0], y[0], z[0], pos[0], x[1], y[1], z[1], pos[1], x[2], y[2], z[2], pos[2], 0, 0, 0, 1); o.matrixWorldNeedsUpdate = true }
      const facing = V.mul(out, -1)
      put(hand, H, f.y, out); put(world.getObjectByName('grip-palm'), V.mad(H, facing, 0.05), facing, f.y); put(world.getObjectByName('grip-face'), s.racket.sweet, f.z, f.y)
    },
    keys: [
      { t: 0, pel: [0, 0.92, 0], hipPitch: 5, chPitch: 8, rh: [0.18, 1.02, 0.36], rk: [-0.05, 0.66, 0.75], face: [-1, 0, 0], rf: [0.2, 0.08, 12, 0, 0], lf: [-0.2, 0.08, -12, 0, 0] },
      { t: 1.1 },
      { t: 1.5, lt: 0.5, lh: [-0.2, 1.1, 0.34] },
      { t: 2.2, hipYaw: 4, chYaw: 8, rh: [0.38, 1.03, 0.4], rk: [0.93, 0.02, 0.3], face: [-0.3, 0, 0.95], lt: 0, lh: [-0.24, 1.1, 0.32] },
      { t: 3.1 },
      { t: 3.55, lt: 0.4 },
      { t: 3.95, hipYaw: 0, chYaw: 0, rh: [0.18, 1.02, 0.36], rk: [-0.05, 0.66, 0.75], face: [-1, 0, 0], lt: 1 },
      { t: 4.1 },
      { t: 5, face: [-0.72, -0.52, 0.46] },
      { t: 5.7 },
      { t: 6.1, lt: 0.5, lh: [-0.2, 1.16, 0.34] },
      { t: 6.8, hipYaw: 4, chYaw: 8, rh: [0.36, 1.2, 0.45], rk: [0.92, 0.04, 0.32], face: [-0.32, 0, 0.94], lt: 0, lh: [-0.24, 1.14, 0.32] },
      { t: 7.5 },
      { t: 8.05, hipYaw: 0, chYaw: 0, rh: [0.18, 1.02, 0.36], rk: [-0.05, 0.66, 0.75], face: [-0.72, -0.52, 0.46], lt: 1 },
      { t: 8.1 },
      { t: 8.9, face: [-1, 0, 0] },
      { t: 9.2 },
    ],
    cues: [{ t: 0, text: 'Linke Hand am Hals, Fläche senkrecht' }, { t: 0.7, text: 'Eastern: wie Händeschütteln mit dem Griff' }, { t: 2.2, text: 'Handfläche vorn, Schlagfläche vorn' }, { t: 4.1, text: 'Rechte Hand locker, linke dreht' }, { t: 5, text: 'Semi-Western: Handfläche rechts unter dem Griff' }, { t: 6.8, text: 'Fläche gerade: Treffpunkt liegt höher' }],
  })

  M.push({
    id: 'bs-bounce-up', group: 'basics', level: 0, title: 'Ball nach oben tippen', summary: 'Fläche nach oben wie ein Tablett; tipp den Ball bis auf Augenhöhe.', T: 2.72, scene: 'plain', net: false, noNet: true, place: 'home', poster: 0.5, trail: [0, 0], look: [0.2, 1.36, 0.8], lessons: ['l0-ball-feel', 'practice-at-home'],
    views: { front: { dist: 4 }, side: { dist: 4 } }, start: { lt: 0 },
    keys: [
      { t: 0, pel: [0, 0.865, 0], hipPitch: 10, chPitch: 14, rh: [0.25, 0.98, 0.33], rk: [-0.1, 0.02, 1], face: [0, 1, 0], lh: [-0.36, 0.98, 0.2], rf: [0.24, 0.1, 12, 0, 4], lf: [-0.24, 0.06, -12, 0, 4] },
      { t: 0.2, pel: [0, 0.85, 0], rh: [0.25, 0.95, 0.33] },
      { t: 0.34, pel: [0, 0.865, 0], rh: [0.25, 1.01, 0.33] },
      { t: 0.45, pel: [0, 0.88, 0], rh: [0.25, 1.05, 0.33] },
      { t: 0.68, pel: [0, 0.865, 0], rh: [0.27, 0.98, 0.34] },
      { t: 0.88, pel: [0.01, 0.85, 0], rh: [0.29, 0.95, 0.35] },
      { t: 1.02, pel: [0.01, 0.865, 0], rh: [0.29, 1.01, 0.35] },
      { t: 1.13, pel: [0.01, 0.88, 0], rh: [0.29, 1.05, 0.35] },
      { t: 1.36, pel: [0, 0.865, 0], rh: [0.25, 0.98, 0.33] },
      { t: 1.56, pel: [-0.01, 0.85, 0], rh: [0.22, 0.95, 0.3] },
      { t: 1.7, pel: [-0.01, 0.865, 0], rh: [0.22, 1.01, 0.3] },
      { t: 1.81, pel: [-0.01, 0.88, 0], rh: [0.22, 1.05, 0.3] },
      { t: 2.04, pel: [0, 0.865, 0], rh: [0.24, 0.98, 0.32] },
      { t: 2.24, pel: [0, 0.85, 0], rh: [0.25, 0.95, 0.33] },
      { t: 2.38, pel: [0, 0.865, 0], rh: [0.25, 1.01, 0.33] },
      { t: 2.49, pel: [0, 0.88, 0], rh: [0.25, 1.05, 0.33] },
      { t: 2.72, pel: [0, 0.865, 0], rh: [0.25, 0.98, 0.33] },
    ],
    ball: [{ t: 0, at: [0.205, 1.62, 0.783] }, { t: 0.34, at: 'racket', soft: true }, { t: 1.02, at: 'racket', soft: true }, { t: 1.7, at: 'racket', soft: true }, { t: 2.38, at: 'racket', soft: true }, { t: 2.73, at: [0.205, 1.62, 0.783] }],
    cues: [{ t: 0, text: 'Schau auf den Ball, nicht den Schläger' }, { t: 0.34, text: 'Fläche flach wie ein Tablett' }, { t: 0.68, text: 'Augenhöhe reicht' }, { t: 1.02, text: 'Handgelenk stabil, Unterarm hebt sanft' }, { t: 1.56, text: 'Knie locker, geh mit dem Ball' }],
  })

  M.push({
    id: 'bs-bounce-down', group: 'basics', level: 0, title: 'Ball nach unten prellen', summary: 'Fläche nach unten, drück den Ball auf Hüfthöhe runter; nicht hinterherschlagen.', T: 2.24, scene: 'plain', net: false, noNet: true, place: 'home', poster: 0.86, camY: 0.95, trail: [0, 0], look: [0.25, 0.42, 0.85], lessons: ['l0-ball-feel', 'practice-at-home'],
    views: { front: { dist: 4 }, side: { dist: 4 } }, start: { lt: 0 },
    keys: [
      { t: 0, pel: [0, 0.84, 0], hipPitch: 16, chPitch: 22, rh: [0.27, 0.93, 0.36], rk: [-0.08, -0.12, 1], face: [0, -1, -0.12], lh: [-0.36, 0.95, 0.22], rf: [0.26, 0.02, 12, 0, 4], lf: [-0.26, 0.14, -12, 0, 4] },
      { t: 0.18, pel: [0, 0.848, 0], rh: [0.27, 0.95, 0.36] },
      { t: 0.3, pel: [0, 0.84, 0], rh: [0.27, 0.88, 0.36] },
      { t: 0.4, pel: [0, 0.83, 0], rh: [0.27, 0.82, 0.36] },
      { t: 0.56, pel: [0, 0.84, 0], rh: [0.27, 0.93, 0.36] },
      { t: 0.74, pel: [0, 0.848, 0], rh: [0.27, 0.95, 0.36] },
      { t: 0.86, pel: [0, 0.84, 0], rh: [0.27, 0.88, 0.36] },
      { t: 0.96, pel: [0, 0.83, 0], rh: [0.27, 0.82, 0.36] },
      { t: 1.12, pel: [0, 0.84, 0], rh: [0.27, 0.93, 0.36] },
      { t: 1.3, pel: [0, 0.848, 0], rh: [0.27, 0.95, 0.36] },
      { t: 1.42, pel: [0, 0.84, 0], rh: [0.27, 0.88, 0.36] },
      { t: 1.52, pel: [0, 0.83, 0], rh: [0.27, 0.82, 0.36] },
      { t: 1.68, pel: [0, 0.84, 0], rh: [0.27, 0.93, 0.36] },
      { t: 1.86, pel: [0, 0.848, 0], rh: [0.27, 0.95, 0.36] },
      { t: 1.98, pel: [0, 0.84, 0], rh: [0.27, 0.88, 0.36] },
      { t: 2.08, pel: [0, 0.83, 0], rh: [0.27, 0.82, 0.36] },
      { t: 2.24, pel: [0, 0.84, 0], rh: [0.27, 0.93, 0.36] },
    ],
    ball: [{ t: -0.085, at: [0.234, 0.033, 0.83] }, { t: 0.3, at: 'racket', soft: true }, { t: 0.475, at: [0.234, 0.033, 0.83] }, { t: 0.86, at: 'racket', soft: true }, { t: 1.035, at: [0.234, 0.033, 0.83] }, { t: 1.42, at: 'racket', soft: true }, { t: 1.595, at: [0.234, 0.033, 0.83] }, { t: 1.98, at: 'racket', soft: true }, { t: 2.155, at: [0.234, 0.033, 0.83] }, { t: 2.54, at: [0.234, 0.79, 0.81] }],
    cues: [{ t: 0, text: 'Handfläche und Fläche nach unten' }, { t: 0.3, text: 'Ball auf Hüfthöhe, runterdrücken' }, { t: 0.56, text: 'Mit dem Ball hoch, wieder drücken' }, { t: 1.12, text: 'Locker greifen, nicht draufhauen' }, { t: 1.42, text: 'Aufsprung vor dem rechten Fuß halten' }],
  })

  M.push({
    id: 'bs-toss-catch', group: 'basics', level: 0, title: 'Werfen und Fangen fürs Auge', summary: 'Wirf den Ball hin und her, dann mit Aufsprung. Augen immer am Ball.', T: 4.85, noRacket: true, scene: 'plain', net: false, noNet: true, place: 'home', poster: 0.85, lessons: ['l0-ball-feel', 'practice-at-home'],
    views: { front: { dist: 4.2 }, side: { dist: 4.2 } }, start: { lt: 0 },
    keys: [
      { t: 0, pel: [0, 0.87, 0], hipPitch: 10, chPitch: 12, rh: [0.24, 1.0, 0.38], lh: [-0.24, 1.0, 0.38], rk: [0, -0.3, 1], face: [-1, 0, 0], rf: [0.24, 0.08, 12, 0, 4], lf: [-0.24, 0.08, -12, 0, 4] },
      { t: 0.28, pel: [0, 0.845, 0], rh: [0.24, 0.9, 0.36] },
      { t: 0.45, pel: [0, 0.88, 0], rh: [0.21, 1.12, 0.4] },
      { t: 0.6, rh: [0.2, 1.2, 0.41] },
      { t: 0.95, pel: [0, 0.87, 0], rh: [0.24, 1.02, 0.38], lh: [-0.22, 1.1, 0.4] },
      { t: 1.15, lh: [-0.22, 1.06, 0.4] },
      { t: 1.35, pel: [0, 0.845, 0], lh: [-0.23, 0.92, 0.37] },
      { t: 1.6, lh: [-0.24, 0.9, 0.36] },
      { t: 1.77, pel: [0, 0.88, 0], lh: [-0.21, 1.12, 0.4] },
      { t: 1.92, lh: [-0.2, 1.2, 0.41] },
      { t: 2.27, pel: [0, 0.87, 0], lh: [-0.24, 1.02, 0.38], rh: [0.22, 1.1, 0.4] },
      { t: 2.47, rh: [0.22, 1.06, 0.4] },
      { t: 2.67, pel: [0, 0.85, 0], rh: [0.24, 0.95, 0.36] },
      { t: 2.92, pel: [0, 0.88, 0], rh: [0.21, 1.12, 0.42] },
      { t: 3.06, rh: [0.21, 1.14, 0.42] },
      { t: 3.32, pel: [0, 0.86, 0], hipPitch: 14, chPitch: 18, rh: [0.24, 0.98, 0.32], lh: [-0.24, 0.96, 0.38] },
      { t: 3.62, pel: [0, 0.79, 0.02], hipPitch: 22, chPitch: 30, rh: [0.22, 0.72, 0.5], lh: [-0.24, 0.86, 0.4] },
      { t: 3.95, pel: [0, 0.76, 0.03], hipPitch: 26, chPitch: 34, rh: [0.19, 0.66, 0.62] },
      { t: 4.12, rh: [0.19, 0.64, 0.61] },
      { t: 4.55, pel: [0, 0.86, 0], hipPitch: 12, chPitch: 14, rh: [0.23, 0.96, 0.4], lh: [-0.24, 0.99, 0.38] },
      { t: 4.85, pel: [0, 0.87, 0], hipPitch: 10, chPitch: 12, rh: [0.24, 1.0, 0.38], lh: [-0.24, 1.0, 0.38] },
    ],
    ball: [{ t: 0, at: 'right', hold: true }, { t: 0.45, at: 'right' }, { t: 1.15, at: 'left', hold: true }, { t: 1.77, at: 'left' }, { t: 2.47, at: 'right', hold: true }, { t: 2.92, at: 'right' }, { t: 3.6, at: [0.2, 0.033, 0.6] }, { t: 4.02, at: 'right', hold: true }, { t: 4.95, at: 'right' }],
    cues: [{ t: 0, text: 'Ball auf der offenen Hand' }, { t: 0.45, text: 'Bis auf Stirnhöhe hochgeben' }, { t: 0.95, text: 'Schau zum Ball, nicht zur Hand' }, { t: 1.15, text: 'Beim Fangen weich nachgeben' }, { t: 3.6, text: 'Einmal aufspringen lassen, tief fangen' }],
  })

  M.push({
    id: 'bs-side-shuffle', group: 'basics', level: 4, title: 'Zurück mit Sidesteps', summary: 'Nach dem Schlag mit dem Außenfuß abdrücken und mit der Brust zum Netz zurückgleiten. Split-Step vor dem Gegnerschlag.', T: 2.5, place: 'baseline', poster: 0.84, view: 'back', jump: true, trail: [0, 0], lessons: ['l4-footwork', 'l2-back-to-baseline', 'fitness-footwork'],
    views: { front: { dist: 5.6 }, back: { dist: 6 } },
    props: (K, p) => [p.person(-2.4, 24.4, 0x8896A2), p.target(0, 0.05, 1, 0.7)],
    start: { lt: 0 },
    keys: [
      { t: 0, pel: [1.92, 0.89, 0.06], hipYaw: -28, hipPitch: 12, chYaw: -56, chPitch: 8, rh: [-0.27, 1.44, 0.24], rk: [-0.72, 0.1, -0.68], face: [-0.35, -0.86, 0.25], lh: [-0.4, 1.2, 0.18], rf: [2.2, 0.02, 20, 0, 30], lf: [1.6, 0.1, 4, 0, 6] },
      { t: 0.2, pel: [1.92, 0.81, 0.05], hipYaw: -8, hipPitch: 14, chYaw: -20, chPitch: 18, rh: [-0.06, 1.12, 0.38], rk: [-0.45, 0.66, 0.5], face: [-0.72, 0.1, -0.5], lt: 0.7, lh: [-0.2, 1.08, 0.38], rf: [2.2, 0.02, 16, 0, 6], lf: [1.6, 0.1, 0, 0.01, 14] },
      { t: 0.33, pel: [1.77, 0.82, 0.04], hipYaw: 0, chYaw: -4, chPitch: 22, rh: [0.1, 1.0, 0.36], rk: [-0.35, 0.55, 0.75], face: [-0.7, 0.35, -0.6], lt: 1, rf: [2.2, 0.02, 14, 0, 26], lf: [1.4, 0.08, -6, 0.06, 8] },
      { t: 0.44, pel: [1.58, 0.8, 0.03], chYaw: 0, chPitch: 24, rh: [0.12, 0.98, 0.34], rf: [2.18, 0.03, 14, 0.01, 40], lf: [1.18, 0.07, -10, 0.012, 2] },
      { t: 0.53, pel: [1.42, 0.81, 0.03], rf: [1.82, 0.04, 12, 0.06, 20], lf: [1.18, 0.07, -10, 0, 4] },
      { t: 0.62, pel: [1.26, 0.82, 0.03], rf: [1.48, 0.05, 10, 0.012, 8], lf: [1.18, 0.07, -10, 0.01, 16] },
      { t: 0.73, pel: [1.07, 0.82, 0.03], rf: [1.48, 0.05, 10, 0, 22], lf: [0.82, 0.07, -8, 0.06, 8] },
      { t: 0.84, pel: [0.88, 0.8, 0.02], rf: [1.46, 0.05, 12, 0.01, 40], lf: [0.48, 0.07, -10, 0.012, 2] },
      { t: 0.93, pel: [0.72, 0.81, 0.02], rf: [1.1, 0.06, 12, 0.06, 20], lf: [0.48, 0.07, -10, 0, 4] },
      { t: 1.02, pel: [0.57, 0.82, 0.02], rf: [0.78, 0.07, 10, 0.012, 8], lf: [0.48, 0.07, -10, 0.01, 16] },
      { t: 1.13, pel: [0.4, 0.82, 0.01], rf: [0.78, 0.07, 10, 0, 22], lf: [0.16, 0.08, -8, 0.06, 8] },
      { t: 1.24, pel: [0.24, 0.8, 0.01], rf: [0.77, 0.07, 12, 0.01, 36], lf: [-0.2, 0.08, -10, 0.012, 2] },
      { t: 1.33, pel: [0.13, 0.81, 0], rf: [0.5, 0.08, 10, 0.05, 18], lf: [-0.2, 0.08, -10, 0, 4] },
      { t: 1.42, pel: [0.07, 0.8, 0], rf: [0.28, 0.08, 10, 0.012, 8] , lf: [-0.2, 0.08, -10, 0, 8] },
      { t: 1.6, pel: [0.02, 0.9, 0], chPitch: 20, rf: [0.28, 0.08, 10, 0.01, 38], lf: [-0.2, 0.08, -10, 0.01, 38] },
      { t: 1.68, pel: [0, 0.93, 0], rf: [0.33, 0.08, 12, 0.05, 28], lf: [-0.3, 0.08, -12, 0.05, 28] },
      { t: 1.76, pel: [0, 0.89, 0], rf: [0.36, 0.08, 16, 0, 14], lf: [-0.36, 0.08, -16, 0.012, 14] },
      { t: 1.88, pel: [0, 0.75, 0], hipPitch: 18, chPitch: 30, rf: [0.36, 0.08, 16, 0, 5], lf: [-0.36, 0.08, -16, 0, 5] },
      { t: 2.5, pel: [0, 0.81, 0], hipPitch: 14, chPitch: 26 },
    ],
    ball: [{ t: 0, at: [0.9, 2.2, 6], g: 1.2 }, { t: 1.05, at: [-2.4, 0.033, 21], g: 1 }, { t: 1.6, at: [-2.7, 1, 24], g: 1.1 }, { t: 2.8, at: [0.3, 0.033, 3] }],
    cues: [{ t: 0.2, text: 'Sofort mit dem Außenfuß abdrücken' }, { t: 0.44, text: 'Brust und Schläger zum Netz' }, { t: 0.62, text: 'Ran, auseinander: Füße nie kreuzen' }, { t: 1.02, text: 'Flach gleiten, nicht hüpfen' }, { t: 1.6, text: 'Vor dem Gegnerschlag Split-Step' }],
  })

  M.push({
    id: 'bs-crossover', group: 'basics', level: 4, title: 'Kreuzschritte bei weiten Bällen', summary: 'Mit Kreuzschritt los, große Schritte zum Ball, kleine zum Stabilisieren, nach dem Schlag zurückkreuzen.', T: 3.6, place: 'baseline', poster: 0.74, view: 'back', jump: true, trail: [1.5, 2.4], lessons: ['l4-footwork', 'fitness-footwork'],
    views: { front: { dist: 5.8 }, side: { dist: 6 }, back: { dist: 6.2 } },
    props: opponent(-2.6),
    keys: [
      { t: 0, pel: [0, 0.82, 0], rf: [0.27, 0.08, 10, 0, 8], lf: [-0.27, 0.08, -10, 0, 8] },
      { t: 0.12, pel: [0, 0.9, 0], chPitch: 20, rf: [0.27, 0.08, 10, 0.01, 36], lf: [-0.27, 0.08, -10, 0.01, 36] },
      { t: 0.2, pel: [0.01, 0.92, 0], rf: [0.31, 0.07, 16, 0.05, 24], lf: [-0.32, 0.08, -8, 0.04, 22] },
      { t: 0.28, pel: [0.03, 0.87, 0], rf: [0.31, 0.05, 36, 0.03, 10], lf: [-0.34, 0.08, -6, 0, 10] },
      { t: 0.35, pel: [0.08, 0.8, 0], hipYaw: 14, chYaw: 20, chPitch: 22, chRoll: 5, rh: [0.18, 1.02, 0.32], rk: [-0.12, 0.78, 0.58], face: [-0.8, -0.28, 0.5], rf: [0.3, 0.02, 58, 0.012, 4], lf: [-0.34, 0.08, 0, 0, 14] },
      { t: 0.48, pel: [0.25, 0.81, 0], hipYaw: 42, hipPitch: 18, chYaw: 48, chPitch: 22, rh: [0.28, 1.02, 0.24], rk: [0.36, 0.66, 0.3], face: [0.3, -0.45, 0.7], rf: [0.3, 0.02, 64, 0, 8], lf: [-0.34, 0.08, 20, 0.01, 42] },
      { t: 0.61, pel: [0.52, 0.83, 0], hipYaw: 62, chYaw: 68, chRoll: 0, rh: [0.36, 1.02, 0.1], rk: [0.62, 0.6, -0.16], face: [0.55, -0.45, 0.5], rf: [0.3, 0.02, 68, 0.01, 34], lf: [0.3, 0.2, 60, 0.12, 36] },
      { t: 0.74, pel: [0.86, 0.82, 0], hipYaw: 68, chYaw: 74, rf: [0.42, 0, 76, 0.1, 62], lf: [1.02, 0.16, 78, 0.012, 0] },
      { t: 0.86, pel: [1.2, 0.84, 0], hipYaw: 62, chYaw: 74, rf: [1.12, -0.06, 82, 0.17, 30], lf: [1.02, 0.16, 78, 0.01, 20] },
      { t: 0.98, pel: [1.54, 0.82, 0], hipYaw: 58, chYaw: 74, rf: [1.74, -0.08, 82, 0.012, 0], lf: [1.12, 0.14, 80, 0.08, 62] },
      { t: 1.1, pel: [1.88, 0.84, 0], hipYaw: 62, chYaw: 76, rf: [1.74, -0.08, 82, 0.01, 20], lf: [1.84, 0.12, 78, 0.16, 30] },
      { t: 1.22, pel: [2.22, 0.82, 0], hipYaw: 66, chYaw: 80, rf: [1.84, -0.06, 80, 0.08, 60], lf: [2.42, 0.12, 66, 0.012, 0] },
      { t: 1.34, pel: [2.5, 0.8, 0], hipYaw: 62, chYaw: 88, rf: [2.55, -0.04, 72, 0.1, 18], lf: [2.42, 0.12, 60, 0, 16] },
      { t: 1.46, pel: [2.72, 0.79, 0], hipYaw: 58, hipPitch: 12, chYaw: 96, chPitch: 12, rh: [0.36, 1.2, 0.0], rk: [0.14, 0.88, -0.4], face: [0.9, -0.15, 0.15], lt: 0.7, lh: [0.5, 1.18, 0.46], rf: [3.14, -0.02, 62, 0.012, 0], lf: [2.42, 0.12, 50, 0.01, 30] },
      { t: 1.6, pel: [2.86, 0.78, 0], hipYaw: 56, chYaw: 102, chPitch: 10, rh: [0.42, 1.28, -0.3], rk: [0.12, 0.72, -0.68], face: [0.92, -0.25, -0.05], lt: 0, lf: [2.56, 0.18, 34, 0.05, 20], rf: [3.14, -0.02, 62, 0, 0] },
      { t: 1.71, pel: [2.9, 0.78, 0.01], hipYaw: 50, chYaw: 98, rh: [0.47, 1.12, -0.3], rk: [0.2, 0.3, -0.92], face: [0.88, -0.38, 0.1], lf: [2.66, 0.22, 20, 0.012, 10] },
      { t: 1.79, pel: [2.9, 0.79, 0.02], hipYaw: 34, chYaw: 82, chPitch: 10, rh: [0.52, 0.9, -0.2], rk: [0.3, -0.35, -0.88], face: [0.8, -0.5, 0.35], lh: [0.42, 1.12, 0.5], rf: [3.14, -0.02, 52, 0, 14], lf: [2.66, 0.22, 20, 0, 10] },
      { t: 1.88, pel: [2.88, 0.83, 0.05], hipYaw: 14, chYaw: 48, rh: [0.54, 0.84, 0.12], rk: [0.72, -0.42, -0.55], face: [0.62, -0.1, 0.78], lh: [0.16, 1.15, 0.42] },
      { t: 1.95, pel: [2.86, 0.86, 0.07], hipYaw: 2, chYaw: 18, chPitch: 8, rh: [0.44, 0.96, 0.4], rk: [0.95, -0.16, 0.18], face: [-0.24, 0.02, 0.96], lh: [-0.02, 1.16, 0.36] },
      { t: 2.04, pel: [2.83, 0.88, 0.09], hipYaw: -8, chYaw: -8, rh: [0.24, 1.16, 0.6], rk: [0.62, 0.52, 0.58], face: [-0.72, 0.08, 0.68], lh: [-0.18, 1.18, 0.3], rf: [3.14, -0.02, 36, 0, 30] },
      { t: 2.18, pel: [2.76, 0.87, 0.1], hipYaw: -20, chYaw: -42, chPitch: 8, rh: [-0.12, 1.38, 0.42], rk: [-0.55, 0.62, 0.3], face: [-0.7, -0.6, -0.3], lh: [-0.36, 1.16, 0.2], rf: [3.12, 0, 10, 0.01, 44], lf: [2.66, 0.22, 4, 0, 6] },
      { t: 2.34, pel: [2.6, 0.83, 0.1], hipYaw: -28, chYaw: -40, chPitch: 12, rh: [-0.22, 1.36, 0.3], rk: [-0.75, 0.3, -0.5], face: [-0.45, -0.75, 0.2], rf: [2.7, 0.44, -20, 0.1, 24] },
      { t: 2.5, pel: [2.36, 0.82, 0.12], hipYaw: -30, hipPitch: 14, chYaw: -20, chPitch: 18, rh: [-0.06, 1.12, 0.38], rk: [-0.45, 0.66, 0.5], face: [-0.72, 0.1, -0.5], lt: 0.7, lh: [-0.2, 1.08, 0.38], rf: [2.14, 0.4, -28, 0.012, 2], lf: [2.64, 0.22, 0, 0.01, 44] },
      { t: 2.64, pel: [2.08, 0.83, 0.1], hipYaw: -14, chYaw: -6, chPitch: 22, rh: [0.1, 1.0, 0.36], rk: [-0.35, 0.55, 0.75], face: [-0.7, 0.35, -0.6], lt: 1, rf: [2.14, 0.4, -20, 0, 14], lf: [2.0, 0.1, -12, 0.08, 20] },
      { t: 2.78, pel: [1.82, 0.81, 0.08], hipYaw: 0, chYaw: 0, chPitch: 24, rh: [0.12, 0.98, 0.34], rf: [2.14, 0.38, -6, 0.01, 34], lf: [1.46, 0.1, -10, 0.012, 2] },
      { t: 2.89, pel: [1.64, 0.82, 0.06], rf: [1.94, 0.24, 6, 0.06, 18], lf: [1.46, 0.1, -10, 0, 4] },
      { t: 3.0, pel: [1.48, 0.82, 0.05], rf: [1.74, 0.1, 10, 0.012, 6], lf: [1.46, 0.1, -10, 0.01, 16] },
      { t: 3.11, pel: [1.3, 0.82, 0.04], rf: [1.74, 0.1, 10, 0, 20], lf: [1.12, 0.1, -10, 0.06, 8] },
      { t: 3.22, pel: [1.14, 0.8, 0.03], rf: [1.74, 0.1, 12, 0.01, 36], lf: [0.8, 0.1, -10, 0.012, 2] },
      { t: 3.32, pel: [1.06, 0.81, 0.03], rf: [1.54, 0.1, 12, 0.05, 18], lf: [0.8, 0.1, -10, 0, 4] },
      { t: 3.42, pel: [1.05, 0.81, 0.03], rf: [1.34, 0.1, 12, 0.012, 6] },
      { t: 3.6, pel: [1.05, 0.82, 0.03], rf: [1.34, 0.1, 12, 0, 10], lf: [0.8, 0.1, -10, 0, 10] },
    ],
    ball: [{ t: 0, at: [-2.6, 1.15, 24.6] }, { t: 0.13, at: [-2.5, 1, 24], g: 1.1 }, { t: 1.33, at: [3.05, 0.033, 4], g: 1.1 }, { t: 1.95, at: 'racket', g: 1.6 }, { t: 3.1, at: [-2.4, 0.033, 21.3] }],
    cues: [{ t: 0.28, text: 'Rechte Fußspitze dreht zum Ball' }, { t: 0.61, text: 'Links abdrücken, vorn überkreuzen' }, { t: 0.98, text: 'Im Lauf Schultern drehen, Schläger geht mit' }, { t: 1.46, text: 'Zwei kleine Schritte, rechten Fuß belasten' }, { t: 1.95, text: 'Erst stehen, dann cross schlagen' }, { t: 2.34, text: 'Zurückkreuzen, dann Sidesteps' }],
  })

  M.push({
    id: 'bs-first-step', group: 'basics', level: 4, title: 'Der erste Schritt', summary: 'Nach dem Split-Step Fußspitze drehen, mit dem anderen Fuß abdrücken; Schultern gehen mit dem ersten Schritt.', T: 2.3, place: 'baseline', poster: 1.3, view: 'back', jump: true, trail: [0, 0], lessons: ['l4-footwork', 'fitness-footwork'],
    props: opponent(-1.6),
    keys: [
      { t: 0, pel: [0, 0.86, 0], rf: [0.26, 0.08, 10, 0, 8], lf: [-0.26, 0.08, -10, 0, 18] },
      { t: 0.3, pel: [0.02, 0.86, 0], rf: [0.26, 0.08, 10, 0, 6], lf: [-0.26, 0.08, -10, 0, 22] },
      { t: 0.6, pel: [0, 0.8, 0], chPitch: 26, lf: [-0.26, 0.08, -10, 0, 6] },
      { t: 0.77, pel: [0, 0.9, 0], hipPitch: 12, chPitch: 20, rf: [0.26, 0.08, 10, 0.01, 38], lf: [-0.26, 0.08, -10, 0.01, 38] },
      { t: 0.85, pel: [0, 0.93, 0], rf: [0.32, 0.08, 14, 0.055, 26], lf: [-0.33, 0.08, -10, 0.045, 26] },
      { t: 0.92, pel: [0.01, 0.89, 0], rf: [0.35, 0.06, 30, 0.035, 14], lf: [-0.36, 0.08, -8, 0, 12] },
      { t: 1.0, pel: [0.04, 0.8, 0], hipYaw: 10, hipPitch: 16, chYaw: 14, chPitch: 26, chRoll: 4, rh: [0.16, 1.0, 0.34], rk: [-0.25, 0.7, 0.65], face: [-0.4, 0.5, -0.7], rf: [0.32, 0.02, 56, 0.012, 4], lf: [-0.36, 0.08, -2, 0, 6] },
      { t: 1.14, pel: [0.17, 0.78, 0], hipYaw: 34, hipPitch: 20, chYaw: 48, chPitch: 26, chRoll: 6, rh: [0.28, 1.0, 0.24], rk: [0.36, 0.66, 0.3], face: [0.3, -0.45, 0.7], rf: [0.32, 0.02, 62, 0, 4], lf: [-0.36, 0.08, 12, 0.01, 34] },
      { t: 1.3, pel: [0.45, 0.82, 0], hipYaw: 58, chYaw: 72, chPitch: 24, chRoll: 2, rh: [0.36, 1.01, 0.1], rk: [0.62, 0.6, -0.16], face: [0.55, -0.45, 0.5], rf: [0.32, 0.02, 66, 0, 22], lf: [0.2, 0.22, 52, 0.12, 38] },
      { t: 1.44, pel: [0.78, 0.81, 0.02], hipYaw: 66, chYaw: 80, chPitch: 20, rf: [0.34, 0.01, 72, 0.03, 56], lf: [0.96, 0.2, 74, 0.012, 0] },
      { t: 1.57, pel: [1.08, 0.82, 0.02], hipYaw: 60, hipPitch: 16, chYaw: 84, chPitch: 16, rf: [1.05, -0.04, 74, 0.13, 28], lf: [0.96, 0.2, 70, 0, 18] },
      { t: 1.7, pel: [1.33, 0.8, 0.02], hipYaw: 56, hipPitch: 12, chYaw: 92, chPitch: 12, rh: [0.36, 1.2, 0.0], rk: [0.14, 0.88, -0.4], face: [0.9, -0.15, 0.15], lt: 0.7, lh: [0.5, 1.18, 0.46], rf: [1.68, -0.02, 64, 0.012, 0], lf: [0.96, 0.2, 56, 0.01, 34] },
      { t: 1.84, pel: [1.43, 0.78, 0.02], chYaw: 100, chPitch: 10, rh: [0.42, 1.28, -0.3], rk: [0.12, 0.72, -0.68], face: [0.92, -0.25, -0.05], lt: 0, lf: [1.12, 0.22, 36, 0.05, 20], rf: [1.68, -0.02, 64, 0, 0] },
      { t: 1.96, pel: [1.46, 0.78, 0.02], lf: [1.22, 0.24, 22, 0.012, 10] },
      { t: 2.3, pel: [1.47, 0.785, 0.02], chYaw: 101, lf: [1.22, 0.24, 22, 0, 10] },
    ],
    ball: [{ t: 0, at: [-1.2, 1.9, 19], g: 1 }, { t: 0.3, at: [-1.6, 0.033, 21.6] }, { t: 0.78, at: [-1.8, 1, 24], g: 1.1 }, { t: 1.98, at: [2.0, 0.033, 3.8], g: 1.1 }, { t: 2.6, at: [2.35, 0.95, 0.4] }],
    cues: [{ t: 0.77, text: 'Beim Gegnerschlag bist du in der Luft' }, { t: 0.92, text: 'Links landet zuerst, Richtung erkannt' }, { t: 1, text: 'Rechte Fußspitze zum Ball' }, { t: 1.14, text: 'Links abdrücken, Schultern drehen' }, { t: 1.44, text: 'Links überkreuzen, großer erster Schritt' }, { t: 1.84, text: 'Schläger schon hinten, warten' }],
  })
})()
