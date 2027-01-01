/* 底线 · serves, returns and the ball after the serve. Author space: x right, y up, z to the net. Front toes start behind the baseline. */
;(function () {
  'use strict'
  const M = (window.TN_MOTIONS = window.TN_MOTIONS || [])
  // Ball flight with sideways curve: points on one parabola, pushed out by `bend` metres (right positive) in the middle. p0 is where the racket meets it.
  const fly = (t0, p0, t1, p1, g, bend, n = 8) => {
    const T = t1 - t0, A = 9.81 * g, vy = (p1[1] - p0[1]) / T + A * T / 2, o = []
    for (let i = 1; i <= n; i++) { const k = i / n, s = k * T; o.push({ t: +(t0 + s).toFixed(4), at: [p0[0] + (p1[0] - p0[0]) * k + bend * 4 * k * (1 - k), p0[1] + vy * s - A / 2 * s * s, p0[2] + (p1[2] - p0[2]) * k], g }) }
    return o
  }
  /* A key without `pel` only moves a foot or a hand. Held channels would freeze the whole body there and make it jump at the next key,
     so everything such a key leaves out (feet excepted: they stay planted) is read off a smooth curve through the full keys. */
  const smooth = (start, list) => {
    const cur = Object.assign({}, window.TN_RIG.READY, start), all = list.map(k => Object.assign({}, Object.assign(cur, k)))
    const at = (ts, ys, t) => {
      const h = [], d = [], m = ts.map(() => 0), n = ts.length; for (let i = 0; i < n - 1; i++) { h[i] = ts[i + 1] - ts[i]; d[i] = (ys[i + 1] - ys[i]) / h[i] }
      for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]) }
      let i = 0; while (i < n - 2 && t > ts[i + 1]) i++
      const s = (t - ts[i]) / h[i], e = s * s * (3 - 2 * s); return ys[i] * (1 - e) + ys[i + 1] * e + h[i] * (m[i] * s * (1 - s) * (1 - s) - m[i + 1] * s * s * (1 - s))
    }
    return list.map((k, i) => {
      if (k.pel) return k
      const o = Object.assign({}, k)
      for (const n of Object.keys(all[i])) {
        if (n === 't' || n === 'rf' || n === 'lf' || k[n] != null || all[i][n] == null) continue
        const own = all.filter((q, j) => (list[j].pel || list[j][n] != null) && q[n] != null), ts = own.map(q => q.t)
        if (own.length > 1) o[n] = Array.isArray(all[i][n]) ? all[i][n].map((_, d) => at(ts, own.map(q => q[n][d]), k.t)) : at(ts, own.map(q => q[n]), k.t)
      }
      return o
    })
  }
  const HIGH = { camY: 1.5, views: { front: { dist: 6.6 }, side: { dist: 6.4 }, back: { dist: 6.8 } } }
  const READY_UP = { rh: [0.12, 0.98, 0.34], rk: [-0.35, 0.55, 0.75], face: [-0.7, 0.35, -0.6], lh: [-0.1, 1, 0.4] }

  /* ───── toss ───── */
  M.push({
    id: 'sv-toss', group: 'serve', level: 3, ...HIGH, title: 'Ballwurf üben', summary: 'Nicht schlagen, nur werfen: Arm gestreckt heben, Ball soll ins Feld vor dem vorderen Fuß fallen.', T: 3.2, place: [0.7, 12.3], poster: 1.35, trail: [0, 0], lessons: ['l3-serve-toss', 'practice-serve-solo'],
    start: { lt: 0, rh: [0.3, 0.8, -0.02], rk: [0.12, -0.9, 0.42], face: [-0.98, 0, 0.1] },
    keys: [
      { t: 0, pel: [0, 0.9, 0.02], hipYaw: 66, hipPitch: 4, chYaw: 72, chPitch: 6, lh: [0.2, 1.06, 0.42], rf: [-0.04, -0.24, 95, 0, 0], lf: [0, 0.25, 42, 0, 0] },
      { t: 0.4, pel: [0, 0.89, -0.01], lh: [0.2, 0.8, 0.44] },
      { t: 0.62, pel: [0, 0.89, 0.02], chYaw: 74, lh: [0.28, 1.1, 0.71] },
      { t: 0.8, pel: [0, 0.9, 0.05], chPitch: 2, chRoll: 6, lh: [0.28, 1.54, 0.76] },
      { t: 0.92, pel: [0, 0.9, 0.06], chRoll: 9, lh: [0.24, 1.82, 0.65] },
      { t: 1.12, pel: [0, 0.9, 0.08], chYaw: 76, chPitch: 0, chRoll: 13, lh: [0.12, 2.1, 0.26] },
      { t: 1.9, pel: [0, 0.9, 0.08], chRoll: 13, lh: [0.12, 2.1, 0.26] },
      { t: 2.45, pel: [0, 0.9, 0.05], chYaw: 72, chPitch: 8, chRoll: 2, lh: [0.18, 1.3, 0.44] },
      { t: 3.2, pel: [0, 0.9, 0.02], chPitch: 8, chRoll: 0, lh: [0.2, 1.04, 0.42] },
    ],
    ball: [{ t: 0, at: 'left', hold: true }, { t: 0.92, at: 'left', g: 1 }, { t: 2.14, at: [0.24, 0.033, 0.78] }],
    props: (K, p) => [p.target(0.24, 0.78, 0.42, 0.42)],
    cues: [{ t: 0, text: 'Ball locker in den Fingern, seitlich' }, { t: 0.4, text: 'Arm erst tief, Ellbogen gestreckt' }, { t: 0.8, text: 'Aus der Schulter heben, wie ein Aufzug' }, { t: 0.92, text: 'Auf Augenhöhe Finger öffnen' }, { t: 1.2, text: 'Arm bleibt oben, Blick zum Ball' }, { t: 2.14, text: 'Fällt vor den Vorderfuß, leicht rechts' }],
    wrong: {
      title: 'Aus dem Handgelenk werfen', why: 'Gebeugter Ellbogen und Handgelenkschnipser schicken den Ball hinter den Kopf. Du musst nach hinten lehnen: schwacher Aufschlag, müder Rücken.', T: 3.2,
      keys: [
        { t: 0, pel: [0, 0.9, 0.02], hipYaw: 66, hipPitch: 4, chYaw: 72, chPitch: 6, lh: [0.16, 1.1, 0.38], rf: [-0.04, -0.24, 95, 0, 0], lf: [0, 0.25, 42, 0, 0] },
        { t: 0.55, lh: [0.18, 0.98, 0.36] },
        { t: 0.78, chPitch: 2, lh: [0.14, 1.22, 0.42] },
        { t: 0.9, pel: [0, 0.9, 0], chRoll: 6, lh: [0.12, 1.56, 0.3] },
        { t: 1.02, pel: [0, 0.89, 0], chRoll: 14, lh: [0.1, 1.68, 0.12] },
        { t: 1.45, pel: [0, 0.87, 0.06], hipRoll: 6, chPitch: -6, chRoll: 26, lh: [0.06, 1.5, 0.2] },
        { t: 1.85, pel: [0, 0.87, 0.05], chYaw: 88, chRoll: 26, lh: [0.08, 1.4, 0.24] },
        { t: 2.5, pel: [0, 0.9, 0.02], hipRoll: 0, chYaw: 84, chPitch: 8, chRoll: 4, lh: [0.2, 1.1, 0.36] },
        { t: 3.2, chYaw: 74, lh: [0.2, 1.04, 0.42] },
      ],
      ball: [{ t: 0, at: 'left', hold: true }, { t: 0.9, at: 'left', g: 1 }, { t: 2.12, at: [-0.06, 0.033, -0.62] }],
      cues: [{ t: 0.55, text: 'Ellbogen gebeugt, Handgelenk lauert' }, { t: 0.9, text: 'Handgelenk schnippt, Ball fliegt nach hinten' }, { t: 1.45, text: 'Dem Ball nach hinten nachlehnen' }, { t: 2.12, text: 'Fällt hinter dir, weit daneben' }],
    },
  })

  /* ───── half serve ───── */
  M.push({
    id: 'sv-half', group: 'serve', level: 3, ...HIGH, title: 'Halber Aufschlag (ab Trophy-Position)', summary: 'Hinter der T-Linie, Schläger schon hinterm Kopf, werfen und hochschwingen. Ohne Ausholen nur die wichtigste Hälfte üben.', T: 2.7, place: [0.5, 6.85], poster: 1.55, trail: [1, 2], lessons: ['l3-serve-in-first', 'l3-serve-swing'],
    start: { lt: 0, re: [0.3, -0.8, -0.9] },
    keys: smooth({ lt: 0, re: [0.3, -0.8, -0.9] }, [
      { t: 0, pel: [0, 0.88, 0.02], hipYaw: 70, hipPitch: 4, chYaw: 82, chPitch: 4, chRoll: 2, rh: [0.3, 1.46, -0.3], rk: [-0.12, 0.93, 0.3], face: [-0.75, -0.2, 0.55], lh: [0.2, 1.1, 0.42], rf: [-0.04, -0.24, 95, 0, 0], lf: [0, 0.25, 42, 0, 0] },
      { t: 0.35, pel: [0, 0.87, -0.01], lh: [0.22, 0.82, 0.44] },
      { t: 0.56, pel: [0, 0.86, 0.03], chYaw: 86, chRoll: 6, lh: [0.28, 1.25, 0.72] },
      { t: 0.78, pel: [0, 0.85, 0.07], hipYaw: 72, chYaw: 92, chPitch: 0, chRoll: 14, rh: [0.28, 1.48, -0.34], lh: [0.18, 1.86, 0.55] },
      { t: 1.1, pel: [0, 0.83, 0.12], hipRoll: -5, chYaw: 95, chRoll: 19, rh: [0.28, 1.5, -0.36], lh: [0.1, 2.03, 0.2], rf: [-0.04, -0.24, 95, 0, 10], lf: [0, 0.25, 42, 0, 6] },
      { t: 1.27, pel: [0, 0.87, 0.17], hipYaw: 54, chYaw: 78, chRoll: 11, rh: [0.28, 1.55, -0.3], rk: [0.15, 0.35, -0.9], face: [-0.5, -0.75, -0.35], lh: [0.08, 1.66, 0.42], rf: [-0.04, -0.24, 95, 0, 26], lf: [0, 0.25, 42, 0, 10] },
      { t: 1.41, pel: [0, 0.91, 0.21], hipYaw: 34, hipRoll: -7, chYaw: 50, chPitch: 4, chRoll: -5, rh: [0.32, 1.6, -0.2], rk: [0.22, -0.95, -0.12], face: [-0.9, -0.2, -0.3], lh: [0.1, 1.2, 0.32], re: [0.9, 0.1, 0.1], rf: [-0.04, -0.24, 88, 0.01, 54], lf: [0, 0.25, 42, 0, 20] },
      { t: 1.49, pel: [0, 0.93, 0.25], rf: [-0.03, -0.19, 82, 0.04, 58], hipYaw: 22, chYaw: 26, chRoll: -16, rh: [0.3, 1.85, -0.02], rk: [0.62, 0.15, -0.77], face: [-0.35, -0.75, -0.45], lh: [-0.04, 1.15, 0.32] },
      { t: 1.55, pel: [0, 0.95, 0.28], hipYaw: 14, chYaw: 9, chPitch: 9, chRoll: -23, rh: [0.13, 2.08, 0.24], rk: [-0.1, 0.98, 0.14], face: [-0.22, -0.12, 0.96], lh: [-0.14, 1.13, 0.26], rf: [-0.02, -0.16, 78, 0.06, 60], lf: [0, 0.25, 42, 0, 26] },
      { t: 1.62, pel: [0, 0.94, 0.31], chYaw: -8, chPitch: 16, chRoll: -19, rh: [0.16, 1.84, 0.48], rk: [-0.2, 0.35, 0.9], face: [0.75, -0.55, 0.3] },
      { t: 1.77, pel: [0, 0.91, 0.36], hipYaw: -2, chYaw: -26, chPitch: 24, chRoll: -7, rh: [0.02, 1.2, 0.6], rk: [-0.4, -0.78, 0.45], face: [0.7, -0.55, -0.35], lh: [-0.2, 1.05, 0.16], rf: [0.08, 0.04, 60, 0.12, 50] },
      { t: 1.95, rf: [0.26, 0.36, 34, 0.05, 24] },
      { t: 2.05, pel: [0.05, 0.87, 0.4], hipYaw: -10, hipPitch: 14, chYaw: -36, chPitch: 22, chRoll: 0, rh: [-0.3, 0.94, 0.34], rk: [-0.62, -0.35, -0.68], face: [0.3, -0.9, 0.2], lh: [-0.34, 1.05, 0.22], re: [0.55, -1, -0.45], rf: [0.3, 0.42, 25, 0, 12], lf: [0, 0.25, 42, 0, 22] },
      { t: 2.7, pel: [0.12, 0.86, 0.38], hipYaw: 0, chYaw: 0, chPitch: 22, rh: [0.12, 0.98, 0.34], rk: [-0.35, 0.55, 0.75], face: [-0.7, 0.35, -0.6], lt: 1, rf: [0.3, 0.42, 25, 0, 4], lf: [0, 0.25, 42, 0, 16] },
    ]),
    ball: [{ t: 0, at: 'left', hold: true }, { t: 0.78, at: 'left' }, { t: 1.55, at: 'racket', g: 1.3 }, { t: 2.2, at: [-1.9, 0.033, 11.9] }, { t: 2.55, at: [-2.8, 0.85, 16.2] }],
    cues: [{ t: 0, text: 'Schläger oben, Ellbogen auf Schulterhöhe' }, { t: 0.78, text: 'Linker Arm gestreckt, Ball hochgeben' }, { t: 1.1, text: 'Linke Hand hoch, Knie leicht gebeugt' }, { t: 1.41, text: 'Schläger fällt hinter den Rücken, weiter' }, { t: 1.55, text: 'Nach oben, Arm gestreckt' }, { t: 2.05, text: 'Außen am linken Bein ausschwingen' }],
  })

  /* ───── slice serve ───── */
  M.push({
    id: 'sv-slice', group: 'serve', level: 6, ...HIGH, title: 'Slice-Aufschlag (Seitspin)', summary: 'Etwas weiter rechts werfen als beim flachen; hinten rechts am Ball vorbeibürsten. Er dreht nach links und bleibt flach.', T: 3, place: [0.7, 12.3], poster: 1.75, jump: true, trail: [1.3, 2.3], lessons: ['l8-serve-tactics', 'l6-second-serve'],
    start: { lt: 0 },
    keys: smooth({ lt: 0 }, [
      { t: 0, pel: [0, 0.9, 0.02], hipYaw: 66, hipPitch: 6, chYaw: 72, chPitch: 10, rh: [0.3, 1.02, 0.24], rk: [-0.1, 0.35, 0.92], face: [-0.98, 0, -0.1], lh: [0.2, 1.08, 0.42], rf: [-0.04, -0.24, 95, 0, 0], lf: [0, 0.25, 42, 0, 0] },
      { t: 0.5, pel: [0, 0.89, 0.06], chYaw: 76, rh: [0.34, 0.8, 0.08], rk: [0.1, -0.72, 0.6], face: [-0.98, 0, 0.1], lh: [0.24, 0.84, 0.42] },
      { t: 0.76, lh: [0.32, 1.3, 0.7] },
      { t: 0.95, pel: [-0.01, 0.88, 0], hipYaw: 76, hipPitch: 4, chYaw: 92, chPitch: 0, chRoll: 8, rh: [0.26, 0.98, -0.42], rk: [0.2, -0.35, -0.9], face: [-0.9, 0.3, -0.3], lh: [0.25, 1.86, 0.57] },
      { t: 1.3, pel: [0, 0.8, 0.12], hipYaw: 75, hipRoll: -8, chYaw: 99, chPitch: -2, chRoll: 22, rh: [0.28, 1.5, -0.36], rk: [-0.12, 0.93, 0.3], face: [-0.75, -0.2, 0.55], lh: [0.14, 2.04, 0.2], re: [0.3, -0.8, -0.9], rf: [-0.04, -0.24, 95, 0, 14], lf: [0, 0.25, 42, 0, 14] },
      { t: 1.48, pel: [0, 0.87, 0.19], hipYaw: 58, hipRoll: -9, chYaw: 82, chRoll: 13, rh: [0.28, 1.56, -0.3], rk: [0.12, 0.35, -0.9], face: [-0.5, -0.75, -0.35], lh: [0.1, 1.66, 0.42], rf: [-0.04, -0.24, 95, 0, 34], lf: [0, 0.25, 42, 0, 26] },
      { t: 1.61, pel: [0, 0.95, 0.23], hipYaw: 38, hipRoll: -7, chYaw: 56, chPitch: 4, chRoll: -3, rh: [0.32, 1.64, -0.2], rk: [0.12, -0.95, -0.2], face: [-0.95, -0.12, -0.2], lh: [0.12, 1.22, 0.3], re: [0.9, 0.1, 0.1], rf: [-0.03, -0.2, 88, 0.07, 56], lf: [0, 0.27, 40, 0.01, 44] },
      { t: 1.69, pel: [0, 1.0, 0.28], rf: [0.01, -0.15, 80, 0.1, 58], hipYaw: 28, chYaw: 34, chRoll: -14, rh: [0.3, 1.9, -0.04], rk: [-0.12, 0.3, -0.94], face: [-0.98, -0.1, 0.05], lh: [-0.02, 1.17, 0.32] },
      { t: 1.75, pel: [0, 1.03, 0.32], hipYaw: 20, hipRoll: -7, chYaw: 20, chPitch: 9, chRoll: -21, rh: [0.24, 2.14, 0.2], rk: [0, 0.98, 0.1], face: [-0.34, -0.1, 0.93], lh: [-0.12, 1.14, 0.26], rf: [0.05, -0.12, 75, 0.1, 55], lf: [0, 0.38, 30, 0.08, 46] },
      { t: 1.81, pel: [0, 1.01, 0.37], chYaw: 6, chPitch: 16, chRoll: -19, rh: [0.32, 1.92, 0.44], rk: [0.4, 0.42, 0.8], face: [0.25, -0.9, 0.3] },
      { t: 1.95, pel: [0, 0.93, 0.48], hipYaw: 2, chYaw: -20, chPitch: 26, chRoll: -8, rh: [0.16, 1.24, 0.62], rk: [-0.1, -0.8, 0.55], face: [0.8, -0.4, -0.4], lh: [-0.2, 1.05, 0.16], rf: [0.1, 0, 55, 0.3, 62], lf: [0, 0.56, 22, 0.01, 6] },
      { t: 2.2, pel: [0.02, 0.86, 0.62], hipYaw: -12, hipPitch: 16, chYaw: -38, chPitch: 24, chRoll: 0, rh: [-0.28, 0.92, 0.36], rk: [-0.62, -0.35, -0.68], face: [0.3, -0.9, 0.2], lh: [-0.34, 1.05, 0.22], rf: [0.2, 0.4, 25, 0.22, 40], lf: [0, 0.58, 20, 0, 4] },
      { t: 2.55, pel: [0.08, 0.84, 0.72], hipYaw: 0, chYaw: -10, chPitch: 22, rh: [0, 1.0, 0.38], rk: [-0.4, 0.5, 0.7], face: [-0.72, 0.35, -0.55], lt: 0.8, lh: [-0.14, 1.02, 0.4], re: [0.55, -1, -0.45], rf: [0.3, 0.84, 12, 0, 8], lf: [-0.1, 0.62, 0, 0, 10] },
      { t: 3, pel: [0.06, 0.84, 0.72], chYaw: 0, chPitch: 24, ...READY_UP, lt: 1 },
    ]),
    ball: [{ t: 0, at: 'left', hold: true }, { t: 0.95, at: 'left' }, { t: 1.75, at: 'racket', g: 1.5 }, ...fly(1.75, [0.23, 2.59, 0.6], 2.42, [-3.9, 0.033, 17.3], 1.5, 0.45), { t: 2.9, at: [-6.6, 0.55, 23.6] }],
    cues: [{ t: 0, text: 'Continental-Griff, seitlich stehen' }, { t: 0.95, text: 'Wurf etwas rechts vom flachen' }, { t: 1.3, text: 'Gleiche Trophy-Position wie flach' }, { t: 1.69, text: 'Mit der Kante voran hochschwingen' }, { t: 1.75, text: 'Hinten rechts bürsten, etwa 3 Uhr' }, { t: 2.2, text: 'Tempo halten, links ausschwingen' }],
  })

  /* ───── kick serve ───── */
  M.push({
    id: 'sv-kick', group: 'serve', level: 7, ...HIGH, title: 'Kick-Aufschlag (Topspin)', summary: 'Über den Kopf, leicht links werfen, länger seitlich bleiben, von links unten nach rechts oben bürsten: hoch übers Netz, hoher Absprung.', T: 3.1, place: [0.7, 12.3], poster: 1.75, jump: true, trail: [1.3, 2.3], lessons: ['l6-second-serve', 'l8-serve-tactics'],
    start: { lt: 0 },
    keys: smooth({ lt: 0 }, [
      { t: 0, pel: [0, 0.9, 0.02], hipYaw: 70, hipPitch: 6, chYaw: 78, chPitch: 10, rh: [0.3, 1.02, 0.24], rk: [-0.1, 0.35, 0.92], face: [-0.98, 0, -0.1], lh: [0.2, 1.08, 0.42], rf: [-0.04, -0.24, 98, 0, 0], lf: [0, 0.25, 50, 0, 0] },
      { t: 0.5, pel: [0, 0.89, 0.05], chYaw: 82, rh: [0.34, 0.8, 0.08], rk: [0.1, -0.72, 0.6], face: [-0.98, 0, 0.1], lh: [0.22, 0.84, 0.42] },
      { t: 0.76, lh: [0.18, 1.36, 0.7] },
      { t: 0.95, pel: [-0.01, 0.87, 0], hipYaw: 80, hipPitch: 4, chYaw: 98, chPitch: 0, chRoll: 10, rh: [0.24, 0.98, -0.42], rk: [0.2, -0.35, -0.9], face: [-0.9, 0.3, -0.3], lh: [0.02, 1.95, 0.5] },
      { t: 1.3, pel: [0, 0.78, 0.13], hipYaw: 80, hipRoll: -10, chYaw: 108, chPitch: -4, chRoll: 26, rh: [0.24, 1.46, -0.36], rk: [-0.12, 0.93, 0.3], face: [-0.75, -0.2, 0.55], lh: [0.0, 2.02, 0.16], re: [0.3, -0.8, -0.9], rf: [-0.04, -0.24, 98, 0, 16], lf: [0, 0.25, 50, 0, 16] },
      { t: 1.48, pel: [0, 0.86, 0.18], hipYaw: 66, hipRoll: -12, chYaw: 92, chPitch: -4, chRoll: 14, rh: [0.24, 1.54, -0.32], rk: [0.1, 0.35, -0.9], face: [-0.5, -0.75, -0.35], lh: [0.06, 1.68, 0.42], rf: [-0.04, -0.24, 98, 0, 36], lf: [0, 0.25, 50, 0, 28] },
      { t: 1.61, pel: [0, 0.95, 0.21], hipYaw: 50, hipRoll: -11, chYaw: 68, chPitch: 0, chRoll: -6, rh: [0.28, 1.62, -0.26], rk: [0.05, -0.95, -0.2], face: [-0.95, -0.05, -0.3], lh: [0.16, 1.24, 0.28], re: [0.9, 0.1, 0.1], rf: [-0.04, -0.2, 92, 0.07, 56], lf: [0, 0.27, 48, 0.01, 44] },
      { t: 1.69, pel: [0, 1.0, 0.24], hipYaw: 42, chYaw: 48, chRoll: -20, rh: [0.18, 1.9, -0.12], rk: [-0.62, 0.1, -0.78], face: [-0.7, 0.2, 0.6], rf: [0, -0.16, 88, 0.1, 58], lh: [0.03, 1.2, 0.36] },
      { t: 1.75, pel: [0, 1.03, 0.27], hipYaw: 35, hipRoll: -11, chYaw: 36, chPitch: 4, chRoll: -29, rh: [0.0, 2.15, 0.1], rk: [-0.44, 0.89, 0.06], face: [-0.18, -0.02, 0.98], lh: [-0.08, 1.16, 0.36], rf: [0.04, -0.13, 84, 0.1, 55], lf: [0, 0.36, 40, 0.08, 46] },
      { t: 1.785, pel: [0, 1.03, 0.3], hipYaw: 32, chYaw: 30, chRoll: -26, rh: [0.12, 2.18, 0.2], rk: [0.1, 0.97, 0.2], face: [0, -0.2, 0.98] },
      { t: 1.83, pel: [0, 1.01, 0.32], hipYaw: 30, chYaw: 25, chPitch: 10, chRoll: -22, rh: [0.24, 2.0, 0.24], rk: [0.6, 0.68, 0.42], face: [0.1, -0.6, 0.8] },
      { t: 1.97, pel: [0, 0.93, 0.42], hipYaw: 20, hipRoll: -5, chYaw: 8, chPitch: 22, chRoll: -8, rh: [0.44, 1.45, 0.5], rk: [0.62, -0.5, 0.6], face: [0.4, -0.7, -0.6], lh: [-0.2, 1.05, 0.16], rf: [0.08, -0.05, 66, 0.26, 62], lf: [0, 0.5, 30, 0.01, 6] },
      { t: 2.25, pel: [0.02, 0.86, 0.54], hipYaw: 4, hipRoll: 0, hipPitch: 16, chYaw: -10, chPitch: 26, chRoll: 0, rh: [0.34, 0.94, 0.3], rk: [0.2, -0.7, -0.62], face: [0.95, 0, 0.2], lh: [-0.26, 1.05, 0.24], rf: [0.2, 0.34, 32, 0.2, 40], lf: [0, 0.52, 28, 0, 4] },
      { t: 2.62, pel: [0.08, 0.84, 0.64], hipYaw: 0, chYaw: 0, chPitch: 22, rh: [0.18, 0.98, 0.36], rk: [-0.2, 0.45, 0.85], face: [-0.85, 0.2, -0.4], lt: 0.7, lh: [-0.14, 1.02, 0.4], re: [0.55, -1, -0.45], rf: [0.32, 0.74, 14, 0, 8], lf: [-0.06, 0.55, 6, 0, 10] },
      { t: 3.1, pel: [0.08, 0.84, 0.64], chPitch: 24, ...READY_UP, lt: 1 },
    ]),
    ball: [{ t: 0, at: 'left', hold: true }, { t: 0.95, at: 'left' }, { t: 1.75, at: 'racket', g: 1.9 }, ...fly(1.75, [-0.2, 2.56, 0.43], 2.55, [-2.9, 0.033, 17.0], 1.9, 0.22), { t: 3.0, at: [-3.2, 1.55, 22.6] }],
    cues: [{ t: 0, text: 'Noch seitlicher, Continental-Griff' }, { t: 0.95, text: 'Über den Kopf, leicht links' }, { t: 1.3, text: 'Tief in die Knie, Brust zum Himmel' }, { t: 1.69, text: 'Nicht zu früh aufdrehen' }, { t: 1.75, text: 'Von 7 nach 1 Uhr hochbürsten' }, { t: 2.25, text: 'Neben dem rechten Bein ausschwingen' }],
  })
  /* ───── forehand return ───── */
  M.push({
    id: 'sv-return-fh', group: 'serve', level: 3, title: 'Return: kurz ausholen (Vorhand)', summary: 'Split-Step beim Treffen, beim Landen drehen. Schläger nur bis neben den Körper, vorn treffen.', T: 2.7, place: [3.3, 12.8], poster: 1.2, trail: [0.5, 1.7], lessons: ['l3-return-swing', 'l3-return-position', 'l8-return-attack'],
    keys: smooth({}, [
      { t: 0, pel: [0, 0.85, -0.04] },
      { t: 0.13, pel: [0, 0.84, -0.02], rf: [0.3, 0.08, 14, 0, 10], lf: [-0.3, 0.08, -14, 0, 10] },
      { t: 0.24, pel: [0, 0.9, 0], hipPitch: 10, chPitch: 18, rf: [0.32, 0.1, 14, 0.02, 24], lf: [-0.32, 0.1, -10, 0.02, 24] },
      { t: 0.36, pel: [0, 0.79, 0.02], hipPitch: 14, chPitch: 26, rf: [0.36, 0.1, 24, 0, 8], lf: [-0.33, 0.1, -4, 0, 8] },
      { t: 0.44, pel: [0.02, 0.79, 0.02], hipYaw: 14, chYaw: 28, chPitch: 20, rh: [0.24, 1.04, 0.32], rk: [-0.08, 0.84, 0.5], face: [-0.72, -0.35, 0.55], rf: [0.38, 0.07, 40, 0.05, 10] },
      { t: 0.56, pel: [0.05, 0.81, 0.02], hipYaw: 32, hipPitch: 12, chYaw: 56, chPitch: 14, rh: [0.38, 1.08, 0.24], rk: [0.2, 0.88, 0.1], face: [0.6, -0.2, 0.75], lh: [0.18, 1.1, 0.44], lt: 0.6, rf: [0.41, 0.05, 56, 0, 0] },
      { t: 0.78, pel: [0.08, 0.8, 0.03], hipYaw: 42, chYaw: 74, chPitch: 12, rh: [0.46, 1.08, 0.12], rk: [0.32, 0.78, -0.45], face: [0.8, -0.15, 0.5], lt: 0, lh: [0.32, 1.14, 0.48], lf: [-0.33, 0.1, 4, 0, 14] },
      { t: 0.83, lf: [-0.33, 0.11, 6, 0.03, 20] },
      { t: 0.96, lf: [-0.22, 0.42, 14, 0.03, 0] },
      { t: 1.0, pel: [0.09, 0.8, 0.08], hipYaw: 32, chYaw: 62, chPitch: 12, rh: [0.51, 0.94, 0.1], rk: [0.6, 0.05, -0.78], face: [0.76, -0.2, 0.58], lh: [0.28, 1.12, 0.48], lf: [-0.22, 0.42, 14, 0, 0], rf: [0.41, 0.05, 54, 0, 10] },
      { t: 1.1, pel: [0.08, 0.83, 0.13], hipYaw: 18, chYaw: 38, rh: [0.53, 0.92, 0.26], rk: [0.84, -0.18, -0.46], face: [0.5, -0.06, 0.86], lh: [0.1, 1.14, 0.42] },
      { t: 1.2, pel: [0.07, 0.86, 0.18], hipYaw: 4, chYaw: 16, chPitch: 10, rh: [0.42, 1.0, 0.47], rk: [0.96, -0.08, 0.2], face: [-0.2, 0.03, 0.97], lh: [-0.04, 1.14, 0.36], rf: [0.4, 0.05, 44, 0, 24] },
      { t: 1.3, pel: [0.06, 0.87, 0.21], hipYaw: -4, chYaw: -2, rh: [0.26, 1.12, 0.66], rk: [0.72, 0.28, 0.62], face: [-0.62, 0.02, 0.76], lh: [-0.18, 1.14, 0.3] },
      { t: 1.5, pel: [0.04, 0.88, 0.23], hipYaw: -14, chYaw: -28, chPitch: 8, rh: [-0.02, 1.32, 0.54], rk: [-0.3, 0.75, 0.55], face: [-0.88, -0.25, -0.1], lh: [-0.32, 1.14, 0.22], rf: [0.39, 0.06, 24, 0, 40] },
      { t: 1.72, pel: [0.03, 0.88, 0.24], hipYaw: -16, chYaw: -34, rh: [-0.16, 1.36, 0.4], rk: [-0.55, 0.72, 0.1], face: [-0.7, -0.55, -0.25] },
      { t: 1.95, rf: [0.38, 0.2, 18, 0.06, 26] },
      { t: 2.2, pel: [0.03, 0.85, 0.24], hipYaw: -2, hipPitch: 14, chYaw: -4, chPitch: 20, rh: [0.06, 1.0, 0.38], rk: [-0.4, 0.6, 0.68], face: [-0.72, 0.32, -0.6], lt: 0.9, lh: [-0.12, 1.02, 0.4], rf: [0.36, 0.34, 14, 0, 8], lf: [-0.22, 0.42, 6, 0, 8] },
      { t: 2.7, pel: [0.05, 0.84, 0.25], hipYaw: 0, chYaw: 0, chPitch: 24, ...READY_UP, lt: 1, lf: [-0.22, 0.42, 6, 0, 6] },
    ]),
    ball: [{ t: 0.22, at: [-3.8, 2.6, 24.6], g: 1 }, { t: 0.84, at: [-0.35, 0.033, 7.1], g: 1.05 }, { t: 1.2, at: 'racket', g: 1.3 }, { t: 2.3, at: [-3.5, 0.033, 22.2] }],
    props: (K, p) => [p.person(-3.8, 24.9, 0xC46A3A)],
    cues: [{ t: 0.24, text: 'Beim Aufschlagtreffer in der Luft' }, { t: 0.36, text: 'Landen, Richtung erkennen' }, { t: 0.56, text: 'Erst Schultern, Schläger folgt' }, { t: 0.78, text: 'Hier Stopp, Hand noch sichtbar' }, { t: 1.2, text: 'Links rein, vorn treffen' }, { t: 1.5, text: 'Lang durch die Mitte, voll ausschwingen' }],
    wrong: {
      title: 'Ausholen zu groß', why: 'Schläger geht hinter den Rücken und kommt nicht rechtzeitig vor. Zu spät getroffen, Ball fliegt rechts ins Aus.', T: 2.7,
      keys: [
        { t: 0, pel: [0, 0.88, -0.04] },
        { t: 0.4, pel: [0, 0.88, -0.02], chPitch: 18, rf: [0.3, 0.08, 14, 0, 4], lf: [-0.3, 0.08, -10, 0, 4] },
        { t: 0.5, pel: [0.02, 0.87, -0.02], hipYaw: 16, chYaw: 34, rh: [0.28, 1.12, 0.28], rk: [0, 0.9, 0.4], face: [-0.75, -0.2, 0.6], lt: 0.5, rf: [0.33, 0.05, 36, 0.05, 6] },
        { t: 0.66, pel: [0.04, 0.87, -0.03], hipYaw: 44, hipPitch: 8, chYaw: 82, chPitch: 8, rh: [0.44, 1.36, -0.06], rk: [0.2, 0.92, -0.3], face: [0.9, -0.1, 0.2], lt: 0, lh: [0.36, 1.15, 0.44], rf: [0.36, 0.02, 60, 0, 0] },
        { t: 0.9, pel: [0.06, 0.87, -0.06], hipYaw: 66, chYaw: 116, chPitch: 6, rh: [0.18, 1.34, -0.52], rk: [-0.35, 0.42, -0.84], face: [0.8, -0.4, -0.5], lh: [0.5, 1.15, 0.24], lf: [-0.3, 0.08, 6, 0, 16] },
        { t: 1.06, pel: [0.07, 0.87, -0.06], hipYaw: 58, chYaw: 104, rh: [0.4, 1.06, -0.46], rk: [0.1, -0.2, -0.97], face: [0.96, -0.2, 0.1], lh: [0.46, 1.12, 0.3] },
        { t: 1.17, pel: [0.06, 0.87, -0.05], hipYaw: 42, chYaw: 78, rh: [0.58, 0.96, -0.18], rk: [0.68, -0.2, -0.7], face: [0.76, 0.1, 0.62], lh: [0.34, 1.12, 0.38] },
        { t: 1.24, pel: [0.05, 0.87, -0.03], hipYaw: 32, chYaw: 58, rh: [0.6, 0.99, 0.06], rk: [0.9, -0.06, -0.4], face: [0.42, 0.14, 0.9], lh: [0.2, 1.12, 0.4] },
        { t: 1.34, pel: [0.04, 0.88, 0], hipYaw: 16, chYaw: 28, rh: [0.5, 1.08, 0.38], rk: [0.94, 0.2, 0.26], face: [-0.2, 0.1, 0.96], lh: [-0.02, 1.12, 0.36] },
        { t: 1.6, pel: [0.02, 0.88, 0], hipYaw: -6, chYaw: -12, rh: [0.08, 1.3, 0.52], rk: [-0.1, 0.8, 0.6], face: [-0.95, -0.1, 0.1], lh: [-0.28, 1.14, 0.24] },
        { t: 2.2, pel: [0, 0.86, 0], hipYaw: 0, hipPitch: 14, chYaw: 0, chPitch: 22, ...READY_UP, lt: 1 },
        { t: 2.7, chPitch: 22 },
      ],
      ball: [{ t: 0.22, at: [-3.8, 2.6, 24.6], g: 1 }, { t: 0.84, at: [-0.15, 0.033, 7.1], g: 1.05 }, { t: 1.24, at: 'racket', g: 1.1 }, { t: 2.3, at: [5.2, 0.033, 17.5] }],
      cues: [{ t: 0.4, text: 'Kein Split-Step, nur warten' }, { t: 0.9, text: 'Weit ausgeholt, Weg zu lang' }, { t: 1.24, text: 'Ball da, Schläger noch nicht' }, { t: 1.6, text: 'Ball fliegt rechts ins Seitenaus' }],
    },
  })

  /* ───── two-handed backhand return ───── */
  M.push({
    id: 'sv-return-bh', group: 'serve', level: 3, title: 'Return: beidhändige Rückhand', summary: 'Beim Landen drehen; beide Hände nur bis links neben den Körper. Links durchschieben, lang in die Mitte.', T: 2.7, place: [-3.3, 12.8], poster: 1.2, trail: [0.5, 1.7], lessons: ['l3-return-swing', 'l8-return-attack'],
    keys: smooth({}, [
      { t: 0, pel: [0, 0.85, -0.04] },
      { t: 0.13, pel: [0, 0.84, -0.02], rf: [0.3, 0.08, 14, 0, 10], lf: [-0.3, 0.08, -14, 0, 10] },
      { t: 0.24, pel: [0, 0.9, 0], hipPitch: 10, chPitch: 18, rf: [0.32, 0.1, 10, 0.02, 24], lf: [-0.32, 0.1, -14, 0.02, 24] },
      { t: 0.36, pel: [0, 0.79, 0.02], hipPitch: 14, chPitch: 26, rf: [0.33, 0.1, 4, 0, 8], lf: [-0.36, 0.1, -24, 0, 8] },
      { t: 0.45, pel: [-0.03, 0.8, 0.02], hipYaw: -14, chYaw: -28, chPitch: 18, rh: [-0.06, 1.02, 0.34], rk: [-0.35, 0.8, 0.4], face: [-0.2, 0.35, -0.9], lg: 0.5, lt: 0.5, lf: [-0.38, 0.07, -38, 0.05, 8] },
      { t: 0.58, pel: [-0.06, 0.81, 0.02], hipYaw: -32, hipPitch: 12, chYaw: -54, chPitch: 13, rh: [-0.24, 1.05, 0.24], rk: [-0.45, 0.8, -0.1], face: [0.35, 0.05, -0.92], lg: 1, lt: 0, lf: [-0.41, 0.05, -56, 0, 0], rf: [0.32, 0.1, -4, 0, 14] },
      { t: 0.8, pel: [-0.09, 0.8, 0.04], hipYaw: -42, chYaw: -72, chPitch: 12, rh: [-0.35, 1.02, 0.1], rk: [-0.4, 0.55, -0.72], face: [0.82, 0.1, -0.5], rf: [0.3, 0.12, -8, 0, 20] },
      { t: 0.84, rf: [0.3, 0.13, -9, 0.03, 22] },
      { t: 0.98, rf: [0.08, 0.44, -28, 0.03, 4] },
      { t: 1.02, pel: [-0.1, 0.81, 0.12], hipYaw: -34, chYaw: -58, chPitch: 12, rh: [-0.38, 0.86, 0.06], rk: [-0.5, -0.15, -0.85], face: [0.85, 0.05, -0.5], rf: [0.08, 0.44, -28, 0, 0], lf: [-0.41, 0.05, -54, 0, 12] },
      { t: 1.12, pel: [-0.09, 0.84, 0.16], hipYaw: -26, chYaw: -36, rh: [-0.37, 0.86, 0.2], rk: [-0.8, -0.24, -0.5], face: [0.55, 0.05, -0.82] },
      { t: 1.2, pel: [-0.08, 0.86, 0.19], hipYaw: -18, chYaw: -16, chPitch: 10, rh: [-0.29, 0.94, 0.37], rk: [-0.97, -0.1, 0.1], face: [0.08, -0.02, -0.99] },
      { t: 1.29, pel: [-0.07, 0.87, 0.21], hipYaw: -10, chYaw: 0, rh: [-0.14, 1.05, 0.5], rk: [-0.74, 0.34, 0.58], face: [-0.6, 0.05, -0.8] },
      { t: 1.47, pel: [-0.05, 0.88, 0.22], hipYaw: 2, chYaw: 26, chPitch: 8, rh: [0.14, 1.28, 0.42], rk: [0.25, 0.85, 0.45], face: [-0.6, 0.5, -0.6], lf: [-0.4, 0.07, -26, 0, 38] },
      { t: 1.68, pel: [-0.04, 0.88, 0.22], hipYaw: 6, chYaw: 36, rh: [0.24, 1.34, 0.26], rk: [0.6, 0.72, -0.3], face: [0.1, 0.4, -0.9] },
      { t: 1.95, lf: [-0.36, 0.24, -16, 0.06, 24] },
      { t: 2.2, pel: [-0.03, 0.85, 0.22], hipYaw: 0, hipPitch: 14, chYaw: 6, chPitch: 20, rh: [0.13, 1.0, 0.36], rk: [-0.3, 0.65, 0.68], face: [-0.7, 0.35, -0.6], lg: 0, lt: 1, lf: [-0.34, 0.36, -14, 0, 8], rf: [0.08, 0.44, -28, 0, 8] },
      { t: 2.25, rf: [0.09, 0.44, -27, 0.03, 12] },
      { t: 2.44, rf: [0.25, 0.36, 10, 0.03, 10] },
      { t: 2.5, rf: [0.26, 0.36, 12, 0, 6] },
      { t: 2.7, pel: [-0.04, 0.84, 0.24], chYaw: 0, chPitch: 24, ...READY_UP, rf: [0.26, 0.36, 12, 0, 6], lf: [-0.34, 0.36, -14, 0, 6] },
    ]),
    ball: [{ t: 0.22, at: [3.8, 2.6, 24.6], g: 1 }, { t: 0.84, at: [0.3, 0.033, 7.1], g: 1.05 }, { t: 1.2, at: 'racket', side: 'back', g: 1.3 }, { t: 2.3, at: [3.4, 0.033, 22.2] }],
    props: (K, p) => [p.person(3.8, 24.9, 0xC46A3A)],
    cues: [{ t: 0.24, text: 'Beim Aufschlagtreffer in der Luft' }, { t: 0.45, text: 'Beim Landen drehen, beide Hände dran' }, { t: 0.8, text: 'Stopp links neben dem Körper' }, { t: 1.02, text: 'Rechter Fuß geht zum Ball' }, { t: 1.2, text: 'Vorn treffen, linke Hand schiebt' }, { t: 1.47, text: 'In die Mitte, Fläche nicht kippen' }],
  })

  /* ───── serve + 1 ───── */
  M.push({
    id: 'sv-plus-one', group: 'serve', level: 8, ...HIGH, title: 'Aufschlag plus Vorhand', summary: 'Nach außen aufschlagen, beim Landen Split-Step, hinlaufen und mit der Vorhand ins freie Feld.', T: 5.3, place: [0.7, 12.3], poster: 4.1, jump: true, trail: [3.6, 4.7], lessons: ['l8-serve-plus-one'],
    start: { lt: 0 },
    keys: smooth({ lt: 0 }, [
      { t: 0, pel: [0, 0.89, 0.04], hipYaw: 68, hipPitch: 6, chYaw: 75, chPitch: 8, rh: [0.33, 0.86, 0.1], rk: [0.05, -0.6, 0.75], face: [-0.98, 0, 0.1], lh: [0.24, 0.9, 0.4], rf: [-0.04, -0.24, 95, 0, 0], lf: [0, 0.25, 42, 0, 0] },
      { t: 0.22, lh: [0.22, 0.84, 0.42] },
      { t: 0.46, pel: [0, 0.89, 0.02], chYaw: 84, chPitch: 3, chRoll: 4, rh: [0.32, 0.86, -0.22], rk: [0.2, -0.72, -0.5], face: [-0.98, 0.05, -0.1], lh: [0.28, 1.3, 0.7] },
      { t: 0.66, pel: [-0.01, 0.88, 0], hipYaw: 76, hipPitch: 4, chYaw: 92, chPitch: 0, chRoll: 8, rh: [0.26, 0.98, -0.42], rk: [0.2, -0.35, -0.9], face: [-0.9, 0.3, -0.3], lh: [0.17, 1.86, 0.6] },
      { t: 1.0, pel: [0, 0.8, 0.12], hipYaw: 74, hipRoll: -8, chYaw: 98, chPitch: -2, chRoll: 22, rh: [0.28, 1.5, -0.36], rk: [-0.12, 0.93, 0.3], face: [-0.75, -0.2, 0.55], lh: [0.1, 2.04, 0.2], re: [0.3, -0.8, -0.9], rf: [-0.04, -0.24, 95, 0, 14], lf: [0, 0.25, 42, 0, 14] },
      { t: 1.18, pel: [0, 0.87, 0.19], hipYaw: 54, hipRoll: -10, chYaw: 78, chRoll: 12, rh: [0.28, 1.56, -0.3], rk: [0.15, 0.35, -0.9], face: [-0.5, -0.75, -0.35], lh: [0.08, 1.66, 0.42], rf: [-0.04, -0.24, 95, 0, 34], lf: [0, 0.25, 42, 0, 26] },
      { t: 1.31, pel: [0, 0.95, 0.23], hipYaw: 32, hipRoll: -8, chYaw: 48, chPitch: 4, chRoll: -6, rh: [0.32, 1.64, -0.2], rk: [0.22, -0.95, -0.12], face: [-0.9, -0.2, -0.3], lh: [0.1, 1.22, 0.32], re: [0.9, 0.1, 0.1], rf: [-0.03, -0.2, 88, 0.07, 56], lf: [0, 0.27, 40, 0.01, 44] },
      { t: 1.39, pel: [0, 1.0, 0.28], hipYaw: 20, chYaw: 24, chRoll: -18, rh: [0.3, 1.9, -0.02], rk: [0.62, 0.15, -0.77], face: [-0.35, -0.75, -0.45], rf: [0.01, -0.15, 80, 0.1, 58], lh: [-0.04, 1.17, 0.32] },
      { t: 1.45, pel: [0, 1.03, 0.32], hipYaw: 13, chYaw: 8, chPitch: 10, chRoll: -26, rh: [0.12, 2.14, 0.22], rk: [-0.1, 0.98, 0.12], face: [-0.26, -0.1, 0.96], lh: [-0.14, 1.14, 0.26], rf: [0.05, -0.12, 75, 0.1, 55], lf: [0, 0.38, 30, 0.08, 46] },
      { t: 1.51, pel: [0, 1.01, 0.37], chYaw: -8, chPitch: 18, chRoll: -22, rh: [0.16, 1.92, 0.46], rk: [-0.2, 0.35, 0.9], face: [0.75, -0.55, 0.3] },
      { t: 1.65, pel: [0, 0.93, 0.48], hipYaw: -4, chYaw: -28, chPitch: 28, chRoll: -8, rh: [0.02, 1.2, 0.6], rk: [-0.4, -0.78, 0.45], face: [0.7, -0.55, -0.35], lh: [-0.2, 1.05, 0.16], rf: [0.1, 0, 55, 0.3, 62], lf: [0, 0.56, 22, 0.01, 6] },
      { t: 1.88, pel: [0.02, 0.86, 0.62], hipYaw: -14, hipRoll: 0, hipPitch: 16, chYaw: -38, chPitch: 24, chRoll: 0, rh: [-0.3, 0.92, 0.34], rk: [-0.62, -0.35, -0.68], face: [0.3, -0.9, 0.2], lh: [-0.34, 1.05, 0.22], rf: [0.2, 0.4, 25, 0.2, 40], lf: [0, 0.58, 20, 0, 4] },
      { t: 2.15, pel: [0.1, 0.85, 0.7], hipYaw: -2, chYaw: -10, chPitch: 22, rh: [0, 1.0, 0.38], rk: [-0.4, 0.5, 0.7], face: [-0.72, 0.35, -0.55], lt: 0.8, lh: [-0.14, 1.02, 0.4], re: [0.55, -1, -0.45], rf: [0.32, 0.72, 12, 0, 8], lf: [0, 0.58, 20, 0, 14] },
      { t: 2.27, lf: [-0.14, 0.64, 0, 0.05, 16] },
      { t: 2.38, pel: [0.1, 0.84, 0.7], hipYaw: 0, hipPitch: 14, chYaw: 0, chPitch: 23, ...READY_UP, lt: 1, lf: [-0.22, 0.7, -10, 0, 8], rf: [0.36, 0.72, 12, 0, 8] },
      { t: 2.56, pel: [0.1, 0.9, 0.71], chPitch: 18, lf: [-0.23, 0.72, -8, 0.02, 24], rf: [0.39, 0.72, 12, 0.02, 24] },
      { t: 2.68, pel: [0.12, 0.79, 0.72], chPitch: 26, lf: [-0.24, 0.72, 0, 0, 8], rf: [0.42, 0.72, 24, 0, 8] },
      { t: 2.71, rf: [0.42, 0.72, 26, 0.02, 10] },
      { t: 2.8, pel: [0.24, 0.8, 0.73], hipYaw: 14, chYaw: 24, chPitch: 22, rh: [0.2, 1.04, 0.34], rk: [-0.1, 0.84, 0.5], face: [-0.72, -0.35, 0.55], rf: [0.56, 0.72, 46, 0.06, 10], lf: [-0.24, 0.72, 10, 0, 22] },
      { t: 2.84, lf: [-0.24, 0.72, 13, 0.02, 30] },
      { t: 2.92, pel: [0.42, 0.82, 0.75], hipYaw: 30, chYaw: 48, chPitch: 18, rh: [0.3, 1.08, 0.24], rk: [0.1, 0.92, 0.2], face: [0.6, -0.2, 0.7], rf: [0.8, 0.72, 58, 0, 4], lf: [-0.16, 0.74, 20, 0.02, 40] },
      { t: 3.08, pel: [0.72, 0.83, 0.79], hipYaw: 40, chYaw: 66, chPitch: 15, lf: [0.42, 0.8, 36, 0.09, 24], rf: [0.8, 0.72, 58, 0, 16] },
      { t: 3.17, lf: [0.75, 0.95, 34, 0.03, 8] },
      { t: 3.2, pel: [0.92, 0.83, 0.82], hipYaw: 44, chYaw: 76, rh: [0.33, 1.14, 0.14], rk: [0.14, 0.94, -0.1], face: [0.85, -0.1, 0.4], lf: [0.76, 0.96, 34, 0, 6], rf: [0.86, 0.72, 58, 0.03, 36] },
      { t: 3.36, pel: [1.14, 0.82, 0.85], hipYaw: 48, hipPitch: 12, chYaw: 86, chPitch: 12, lt: 0.6, lh: [0.34, 1.14, 0.46], rf: [1.28, 0.74, 60, 0.08, 14], lf: [0.76, 0.96, 34, 0, 22] },
      { t: 3.5, pel: [1.3, 0.8, 0.86], hipYaw: 52, chYaw: 96, rh: [0.38, 1.24, -0.12], rk: [0.14, 0.88, -0.45], face: [0.92, -0.15, 0.1], lt: 0, lh: [0.44, 1.16, 0.48], rf: [1.6, 0.76, 62, 0, 0], lf: [0.78, 0.98, 32, 0.02, 34] },
      { t: 3.62, lf: [0.98, 1.11, 19, 0.03, 20] },
      { t: 3.66, pel: [1.37, 0.79, 0.87], hipYaw: 57, chYaw: 103, chPitch: 10, rh: [0.42, 1.28, -0.3], rk: [0.12, 0.72, -0.68], face: [0.92, -0.25, -0.05], lh: [0.5, 1.18, 0.46], lf: [1.0, 1.12, 18, 0, 18] },
      { t: 3.78, pel: [1.38, 0.79, 0.88], hipYaw: 54, chYaw: 100, rh: [0.44, 1.2, -0.32], rk: [0.14, 0.4, -0.9], face: [0.95, -0.25, 0] },
      { t: 3.94, pel: [1.38, 0.8, 0.92], hipYaw: 34, chYaw: 82, rh: [0.52, 0.9, -0.2], rk: [0.3, -0.35, -0.88], face: [0.8, -0.5, 0.35], lh: [0.42, 1.12, 0.5], rf: [1.6, 0.76, 52, 0, 16] },
      { t: 4.03, pel: [1.36, 0.84, 0.96], hipYaw: 14, chYaw: 48, rh: [0.54, 0.84, 0.12], rk: [0.72, -0.42, -0.55], face: [0.62, -0.1, 0.78], lh: [0.16, 1.15, 0.42] },
      { t: 4.1, pel: [1.34, 0.87, 0.99], hipYaw: 2, chYaw: 18, chPitch: 8, rh: [0.44, 0.98, 0.4], rk: [0.95, -0.14, 0.18], face: [0.02, 0.02, 1], lh: [-0.02, 1.16, 0.36], rf: [1.6, 0.76, 46, 0, 26] },
      { t: 4.19, pel: [1.32, 0.89, 1.01], hipYaw: -8, chYaw: -8, rh: [0.24, 1.18, 0.6], rk: [0.62, 0.52, 0.58], face: [-0.72, 0.08, 0.68], lh: [-0.18, 1.18, 0.3] },
      { t: 4.34, pel: [1.3, 0.9, 1.03], hipYaw: -22, chYaw: -44, chPitch: 6, rh: [-0.12, 1.38, 0.42], rk: [-0.55, 0.62, 0.3], face: [-0.7, -0.6, -0.3], lh: [-0.36, 1.16, 0.2], rf: [1.59, 0.78, 20, 0, 42] },
      { t: 4.52, pel: [1.28, 0.89, 1.05], hipYaw: -28, chYaw: -56, rh: [-0.27, 1.44, 0.24], rk: [-0.72, 0.1, -0.68], face: [-0.35, -0.86, 0.25], lh: [-0.4, 1.2, 0.18] },
      { t: 4.72, rf: [1.58, 0.96, 16, 0.06, 26] },
      { t: 4.92, pel: [1.28, 0.86, 1.07], hipYaw: -6, hipPitch: 14, chYaw: -10, chPitch: 18, rh: [-0.02, 1.06, 0.38], rk: [-0.4, 0.66, 0.6], face: [-0.75, 0.3, -0.5], lt: 0.9, lh: [-0.14, 1.06, 0.38], rf: [1.57, 1.1, 14, 0, 8], lf: [1.0, 1.12, 4, 0, 10] },
      { t: 5.3, pel: [1.28, 0.84, 1.06], hipYaw: 0, chYaw: 0, chPitch: 24, ...READY_UP, lt: 1, lf: [1.0, 1.12, -4, 0, 6], rf: [1.57, 1.1, 14, 0, 6] },
    ]),
    ball: [{ t: 0, at: 'left', hold: true }, { t: 0.66, at: 'left' }, { t: 1.45, at: 'racket', g: 1.4 }, { t: 2.07, at: [-4.3, 0.033, 17.4], g: 1.05 }, { t: 2.55, at: [-6.0, 0.95, 24.6], g: 1 }, { t: 3.66, at: [1.5, 0.033, 4.6], g: 1.1 }, { t: 4.1, at: 'racket', g: 1.6 }, { t: 5.05, at: [2.5, 0.033, 21.6] }],
    props: (K, p) => [p.person(-5.6, 24.9, 0xC46A3A), p.target(2.5, 21.6, 1.6, 2)],
    cues: [{ t: 0.3, text: 'Plan: außen, dann ins freie Feld' }, { t: 1.45, text: 'Nach außen, Gegner rausziehen' }, { t: 1.95, text: 'Landen und bereit, nicht zuschauen' }, { t: 2.56, text: 'Beim Gegnerschlag Split-Step' }, { t: 3.2, text: 'Drehen und hin, Schläger bereit' }, { t: 4.1, text: 'Ins Feld, Vorhand in die Lücke' }],
  })

  /* ───── common mistake for the core flat serve ───── */
  const f = M.find(m => m.id === 'sv-flat')
  if (f) f.wrong = {
    title: 'Frontal zum Netz schieben', why: 'Du stehst früh frontal, wirfst tief und nach hinten und schiebst mit gebeugtem Arm neben dem Kopf. Kein Druck, meist ins Netz, schlecht für die Schulter.', T: 3,
    keys: [
      { t: 0, pel: [0, 0.9, 0.02], hipYaw: 34, hipPitch: 6, chYaw: 34, chPitch: 10, rh: [0.28, 1.04, 0.3], rk: [-0.1, 0.45, 0.88], face: [-0.98, 0, -0.1], lh: [0.0, 1.08, 0.42], rf: [0.16, -0.18, 60, 0, 0], lf: [-0.06, 0.25, 14, 0, 0] },
      { t: 0.5, pel: [0, 0.9, 0.02], chYaw: 32, rh: [0.38, 0.9, 0.14], rk: [0.2, 0.2, 0.95], face: [-0.95, 0.2, 0.15], lh: [0, 0.94, 0.4] },
      { t: 0.8, hipYaw: 26, chYaw: 26, rh: [0.44, 1.2, 0.06], rk: [0.25, 0.85, 0.35], face: [-0.5, -0.2, 0.85], lh: [0.02, 1.3, 0.42] },
      { t: 1.0, pel: [0, 0.9, 0.02], hipYaw: 20, chYaw: 20, chPitch: 4, rh: [0.42, 1.42, 0.02], rk: [0.12, 0.96, -0.15], face: [-0.2, 0.15, 0.96], lh: [0.04, 1.6, 0.34] },
      { t: 1.3, pel: [0, 0.89, 0.01], hipYaw: 14, chYaw: 12, chPitch: -4, chRoll: 4, rh: [0.38, 1.46, -0.06], rk: [0.08, 0.86, -0.5], face: [-0.15, 0.5, 0.85], lh: [0, 1.5, 0.3], re: [0.7, -1, -0.2] },
      { t: 1.46, pel: [0, 0.89, 0.01], hipYaw: 10, chYaw: 8, chPitch: -4, rh: [0.36, 1.52, -0.06], rk: [0.06, 0.78, -0.62], face: [-0.12, 0.62, 0.78], lh: [-0.12, 1.24, 0.3] },
      { t: 1.56, pel: [0, 0.9, 0.02], chYaw: 5, chPitch: 0, rh: [0.33, 1.6, 0.06], rk: [0.04, 0.97, -0.22], face: [-0.14, 0.2, 0.97], lh: [-0.16, 1.12, 0.26] },
      { t: 1.66, pel: [0, 0.9, 0.04], chYaw: 0, chPitch: 8, rh: [0.28, 1.6, 0.28], rk: [0, 0.94, 0.34], face: [-0.14, -0.34, 0.93] },
      { t: 1.85, pel: [0, 0.89, 0.06], hipYaw: 6, chYaw: -8, chPitch: 18, chRoll: 0, rh: [0.18, 1.34, 0.52], rk: [-0.05, 0.45, 0.9], face: [-0.2, -0.88, 0.42], lh: [-0.24, 1.05, 0.22] },
      { t: 2.3, pel: [0, 0.89, 0.05], chYaw: -4, chPitch: 14, rh: [0.18, 1.08, 0.42], rk: [-0.2, 0.55, 0.8], face: [-0.7, -0.3, 0.1] },
      { t: 3, chYaw: 6, chPitch: 12, rh: [0.2, 1.0, 0.36], rk: [-0.3, 0.55, 0.78], face: [-0.8, 0.2, -0.45], lh: [-0.1, 1.0, 0.34] },
    ],
    ball: [{ t: 0, at: 'left', hold: true }, { t: 1.0, at: 'left' }, { t: 1.56, at: 'racket', g: 1 }, { t: 2.38, at: [-1.7, 0.5, 11.9] }, { t: 2.72, at: [-1.75, 0.033, 11.55] }],
    cues: [{ t: 0, text: 'Von Anfang an fast frontal' }, { t: 1.0, text: 'Wurf tief und hinter dem Kopf' }, { t: 1.56, text: 'Treffpunkt tief und spät, Ellbogen gebeugt' }, { t: 1.85, text: 'Nur nach vorn, nicht nach oben' }, { t: 2.38, text: 'Kraftlos ins Netz' }],
  }
})()
