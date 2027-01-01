/* 底线 · groundstroke variations. Same author space as core.js: x right, y up, z to the net. */
;(function () {
  'use strict'
  const M = (window.TN_MOTIONS = window.TN_MOTIONS || [])
  const R0 = window.TN_RIG.READY

  /* flow(poses, steps) → ordinary keys.
     poses: like core.js keys, but a channel left out is interpolated between the poses that do give it, instead of being held.
     steps: { rf: [[lift-off t, landing t, [x, z, toe, 0, heel], lift]], lf: … }. Give every foot move here or as an rf/lf in a pose. */
  function flow(poses, steps) {
    const keys = poses.map(k => Object.assign({}, k)); Object.assign(keys[0], Object.assign({}, R0, keys[0]))
    const T = keys[keys.length - 1].t, r = x => Math.round(x * 1000) / 1000
    const put = (t, n, val) => { t = r(t); let k = keys.find(q => Math.abs(q.t - t) < 0.0005); if (!k) keys.push(k = { t }); k[n] = val }
    for (const n of ['rf', 'lf']) for (const [a, b, to, lift] of (steps || {})[n] || []) {
      const from = keys.filter(k => k[n] && k.t < a - 0.001).sort((p, q) => q.t - p.t)[0], p = from[n], h = lift || 0.07
      if (a - from.t > 0.16) put(a - 0.12, n, p)
      put(a, n, [p[0], p[1], p[2], 0, Math.max(p[4] || 0, 24)])
      // Up first, across in the air, down last, so the sole never scrapes.
      for (const [u, w, up, heel] of [[0.2, 0.07, 0.6, 34], [0.5, 0.5, 1, 26], [0.8, 0.93, 0.5, 12]]) put(a + (b - a) * u, n, [p[0] + (to[0] - p[0]) * w, p[1] + (to[1] - p[1]) * w, p[2] + (to[2] - p[2]) * w, h * up, heel])
      put(b, n, to)
    }
    keys.sort((p, q) => p.t - q.t)
    // Monotone cubic through the poses that name a channel, sampled at every key time.
    for (const n of Object.keys(R0)) {
      const own = keys.filter(k => k[n] != null), ts = own.map(k => k.t), vec = Array.isArray(R0[n]), dim = vec ? R0[n].length : 1
      const val = (i, d) => vec ? own[i][n][d] || 0 : own[i][n], out = []
      for (const k of keys) {
        if (k[n] != null) continue
        const t = k.t, last = ts.length - 1; let i = 0
        if (t >= ts[last]) { out.push([k, own[last][n]]); continue }
        while (t > ts[i + 1]) i++
        const w = []
        for (let d = 0; d < dim; d++) {
          const sl = j => (val(j + 1, d) - val(j, d)) / (ts[j + 1] - ts[j])
          const tan = j => { if (j <= 0 || j >= last) return 0; const a = sl(j - 1), b = sl(j); if (a * b <= 0) return 0; const h0 = ts[j] - ts[j - 1], h1 = ts[j + 1] - ts[j], w0 = 2 * h1 + h0, w1 = h1 + 2 * h0; return (w0 + w1) / (w0 / a + w1 / b) }
          const h = ts[i + 1] - ts[i], s = (t - ts[i]) / h, e = s * s * (3 - 2 * s)
          w.push(val(i, d) * (1 - e) + val(i + 1, d) * e + h * (tan(i) * s * (1 - s) * (1 - s) - tan(i + 1) * s * s * (1 - s)))
        }
        out.push([k, vec ? w : w[0]])
      }
      out.forEach(([k, x]) => { k[n] = x })
    }
    return keys.filter(k => k.t <= T)
  }
  const ready = (t, x, z) => ({ t, pel: [x, 0.84, z], hipYaw: 0, hipPitch: 14, chYaw: 0, chPitch: 24, rh: [0.12, 0.98, 0.34], rk: [-0.35, 0.55, 0.75], face: [-0.7, 0.35, -0.6], lg: 0, lt: 1, lh: [-0.1, 1, 0.4] })

  /* ---------- forehand ---------- */
  M.push({
    id: 'fh-mini', group: 'forehand', level: 1, title: 'Vorhand im Kleinfeld', summary: 'An der T-Linie: kurz ausholen, kleiner Schritt, Ball sanft rüberspielen.', T: 2.9, place: 'service', poster: 1.5, trail: [1.0, 2.0], lessons: ['l1-short-swing', 'l1-contact-point', 'l1-first-rally'],
    keys: flow([
      { t: 0 },
      { t: 0.12, pel: [0, 0.87, 0] },
      { t: 0.26, pel: [0, 0.81, 0], hipYaw: 0, chYaw: 0, chPitch: 24, rh: R0.rh, rk: R0.rk, face: R0.face, lt: 1 },
      { t: 0.42, rk: [-0.12, 0.8, 0.58], face: [-0.8, -0.28, 0.5] },
      { t: 0.6, pel: [0.05, 0.84, 0], hipYaw: 26, hipPitch: 12, chYaw: 46, chPitch: 14, rh: [0.32, 1.06, 0.2], rk: [0.12, 0.86, 0.3], face: [0.8, -0.2, 0.5], lt: 1 },
      { t: 1.0, pel: [0.06, 0.83, 0], hipYaw: 40, chYaw: 66, chPitch: 10, rh: [0.42, 1.04, 0], rk: [0.3, 0.5, -0.78], face: [0.9, -0.2, 0.25], lt: 0, lh: [0.3, 1.12, 0.46] },
      { t: 1.24, pel: [0.05, 0.81, 0.09], hipYaw: 34, chYaw: 60, rh: [0.46, 0.88, -0.04], rk: [0.45, -0.15, -0.88], face: [0.85, -0.25, 0.4], lh: [0.28, 1.12, 0.48] },
      { t: 1.4, pel: [0.02, 0.82, 0.17], hipYaw: 18, chYaw: 36, rf: [0.36, 0, 46, 0, 10], rh: [0.48, 0.82, 0.14], rk: [0.75, -0.35, -0.5], face: [0.6, -0.1, 0.8], lh: [0.1, 1.12, 0.42] },
      { t: 1.5, pel: [0, 0.84, 0.21], hipYaw: 6, chYaw: 16, chPitch: 9, rh: [0.42, 0.9, 0.38], rk: [0.96, -0.15, 0.15], face: [-0.14, 0.05, 0.99], lh: [-0.04, 1.12, 0.36] },
      { t: 1.62, pel: [-0.01, 0.86, 0.24], hipYaw: -4, chYaw: -6, rh: [0.26, 1.06, 0.56], rk: [0.72, 0.4, 0.56], face: [-0.6, 0.06, 0.78], lh: [-0.16, 1.14, 0.3] },
      { t: 1.86, pel: [-0.01, 0.87, 0.27], hipYaw: -14, chYaw: -30, chPitch: 8, rf: [0.35, 0.02, 22, 0, 40], rh: [-0.06, 1.24, 0.46], rk: [-0.35, 0.8, 0.4], face: [-0.85, -0.4, 0.05], lh: [-0.32, 1.12, 0.24] },
      ready(2.5, 0.05, 0.38), ready(2.9, 0.05, 0.38),
    ], { rf: [[0.34, 0.54, [0.36, 0, 48, 0, 0], 0.05], [2.02, 2.28, [0.35, 0.44, 14, 0, 8]]], lf: [[1.02, 1.26, [-0.12, 0.44, 16, 0, 0]], [2.32, 2.5, [-0.25, 0.44, -12, 0, 6], 0.05]] }),
    ball: [{ t: 0, at: [-0.6, 0.95, 12.2], g: 1 }, { t: 0.95, at: [0.62, 0.033, 2.7], g: 1 }, { t: 1.5, at: 'racket', g: 1.15 }, { t: 2.5, at: [-0.7, 0.033, 10.8] }],
    cues: [{ t: 0.26, text: 'Beim Gegnerschlag Split-Step' }, { t: 0.6, text: 'Erst Schultern, Schläger folgt' }, { t: 1.0, text: 'Kurz ausholen, Hand nicht nach hinten' }, { t: 1.26, text: 'Kleiner Schritt mit links' }, { t: 1.5, text: 'Vorn treffen, sanft rüberspielen' }],
  })
  M.push({
    id: 'fh-open', group: 'forehand', level: 4, title: 'Offene Vorhand (weit außen)', jump: true, summary: 'Rechten Fuß setzen, frontal schlagen, mit rechts zurück zur Mitte abdrücken.', T: 3.3, place: 'baseline', poster: 1.46, trail: [0.95, 2.0], lessons: ['l2-stance', 'l4-footwork'],
    keys: flow([
      { t: 0 },
      { t: 0.1, pel: [0, 0.88, 0] },
      { t: 0.22, pel: [0.02, 0.8, 0], hipYaw: 0, chYaw: 0, chPitch: 26, rh: R0.rh, rk: R0.rk, face: R0.face },
      { t: 0.32, rk: [-0.12, 0.8, 0.58], face: [-0.8, -0.28, 0.5] },
      { t: 0.42, pel: [0.2, 0.82, 0], hipYaw: 42, chYaw: 54, chPitch: 18, rh: [0.3, 1.08, 0.28], rk: [0.1, 0.88, 0.36], face: [0.65, -0.3, 0.55] },
      { t: 0.66, pel: [0.72, 0.86, 0], hipYaw: 62, hipPitch: 12, chYaw: 80, chPitch: 14, rh: [0.36, 1.14, 0.1], rk: [0.16, 0.9, -0.1], face: [0.9, -0.1, 0.3], lt: 1 },
      { t: 0.94, pel: [1.38, 0.82, -0.02], hipYaw: 52, chYaw: 94, rh: [0.42, 1.22, -0.16], rk: [0.14, 0.8, -0.5], face: [0.92, -0.18, 0.1], lt: 0, lh: [0.42, 1.16, 0.5] },
      { t: 1.14, pel: [1.66, 0.75, -0.02], hipYaw: 48, chYaw: 98, chPitch: 10, rh: [0.42, 1.2, -0.3], rk: [0.12, 0.7, -0.7], face: [0.92, -0.25, -0.05], lh: [0.5, 1.12, 0.44] },
      { t: 1.3, pel: [1.68, 0.77, 0.01], rf: [1.98, -0.04, 32, 0, 14], hipYaw: 30, chYaw: 80, rh: [0.52, 0.88, -0.2], rk: [0.3, -0.35, -0.88], face: [0.8, -0.5, 0.35], lh: [0.42, 1.1, 0.5] },
      { t: 1.39, pel: [1.67, 0.82, 0.03], hipYaw: 12, chYaw: 47, rh: [0.54, 0.84, 0.12], rk: [0.72, -0.42, -0.55], face: [0.62, -0.1, 0.78], lh: [0.16, 1.13, 0.42] },
      { t: 1.46, pel: [1.65, 0.86, 0.04], hipYaw: 0, chYaw: 16, chPitch: 8, rh: [0.44, 0.98, 0.4], rk: [0.95, -0.16, 0.18], face: [-0.24, 0.06, 0.97], lh: [-0.02, 1.15, 0.36] },
      { t: 1.55, pel: [1.62, 0.89, 0.05], hipYaw: -10, chYaw: -10, rh: [0.24, 1.2, 0.58], rk: [0.6, 0.55, 0.56], face: [-0.74, 0.08, 0.66], lh: [-0.18, 1.18, 0.3] },
      { t: 1.7, pel: [1.58, 0.9, 0.06], rf: [1.97, -0.02, 6, 0, 40], hipYaw: -22, chYaw: -46, chPitch: 6, rh: [-0.12, 1.4, 0.42], rk: [-0.55, 0.62, 0.3], face: [-0.7, -0.6, -0.3], lh: [-0.36, 1.16, 0.2] },
      { t: 1.88, pel: [1.53, 0.88, 0.07], hipYaw: -26, chYaw: -56, rh: [-0.27, 1.44, 0.24], rk: [-0.72, 0.1, -0.68], face: [-0.35, -0.86, 0.25], lh: [-0.4, 1.18, 0.18], lt: 0 },
      { t: 2.3, pel: [1.22, 0.83, 0.08], hipYaw: -4, hipPitch: 14, chYaw: -8, chPitch: 20, rh: [0.04, 1.02, 0.36], rk: [-0.38, 0.62, 0.68], face: [-0.72, 0.32, -0.55], lt: 1 },
      ready(2.85, 0.6, 0.08), ready(3.3, 0.56, 0.08),
    ], {
      rf: [[0.26, 0.44, [0.62, 0, 62, 0, 4]], [0.64, 0.94, [1.98, -0.04, 36, 0, 0]], [2.18, 2.38, [1.42, 0.1, 14, 0, 10]], [2.64, 2.84, [0.88, 0.14, 14, 0, 6]]],
      lf: [[0.38, 0.68, [1.12, 0.2, 66, 0, 10]], [0.97, 1.14, [1.26, 0.1, 12, 0, 6]], [1.96, 2.17, [0.86, 0.12, -6, 0, 10]], [2.43, 2.62, [0.28, 0.14, -14, 0, 6]]],
    }),
    ball: [{ t: 0, at: [-2.6, 1.3, 22], g: 1 }, { t: 1.08, at: [1.9, 0.033, 3.4], g: 1.1 }, { t: 1.46, at: 'racket', g: 1.35 }, { t: 2.75, at: [-2.9, 0.033, 21.4] }],
    cues: [{ t: 0.42, text: 'Im Lauf nach rechts Schultern drehen' }, { t: 0.94, text: 'Rechts zuletzt aufsetzen und stoppen' }, { t: 1.14, text: 'Gewicht auf rechts, Füße zum Netz' }, { t: 1.46, text: 'Rechts abdrücken, Hüfte drehen, vorn treffen' }, { t: 1.88, text: 'Höher und cross bringt Zeit' }, { t: 2.3, text: 'Sofort mit Sidesteps zur Mitte' }],
  })
  M.push({
    id: 'fh-high', group: 'forehand', level: 4, title: 'Hohe Vorhand', summary: 'Zwei Schritte zurück für Platz, Schlägerkopf hoch, auf Schulterhöhe durchziehen.', T: 3, place: 'baseline', poster: 1.62, camY: 1.15, trail: [1.1, 2.15], lessons: ['l4-high-ball'],
    keys: flow([
      { t: 0 },
      { t: 0.12, pel: [0, 0.88, 0] },
      { t: 0.26, pel: [0, 0.8, 0], hipYaw: 0, chYaw: 0, chPitch: 26, rh: R0.rh, rk: R0.rk, face: R0.face },
      { t: 0.38, rk: [-0.12, 0.8, 0.58], face: [-0.8, -0.28, 0.5] },
      { t: 0.52, pel: [0.08, 0.84, -0.08], hipYaw: 42, hipPitch: 10, chYaw: 64, chPitch: 12, rh: [0.34, 1.16, 0.16], rk: [0.12, 0.92, 0.04], face: [0.85, -0.1, 0.4], lt: 1 },
      { t: 0.88, pel: [0.12, 0.85, -0.36], hipYaw: 56, chYaw: 92, chPitch: 8, rh: [0.38, 1.32, -0.02], rk: [0.12, 0.92, -0.3], face: [0.94, -0.1, 0.1], lt: 0.7, lh: [0.44, 1.3, 0.4] },
      { t: 1.2, pel: [0.16, 0.79, -0.54], hipYaw: 58, chYaw: 104, chPitch: 6, rh: [0.44, 1.46, -0.26], rk: [0.12, 0.76, -0.62], face: [0.94, -0.15, -0.05], lt: 0, lh: [0.5, 1.34, 0.42] },
      { t: 1.43, pel: [0.16, 0.81, -0.51], rf: [0.5, -0.74, 56, 0, 14], hipYaw: 36, chYaw: 82, rh: [0.54, 1.22, -0.2], rk: [0.36, 0, -0.93], face: [0.85, -0.4, 0.32], lh: [0.4, 1.3, 0.46] },
      { t: 1.54, pel: [0.14, 0.86, -0.46], hipYaw: 16, chYaw: 48, rh: [0.6, 1.2, 0.1], rk: [0.74, -0.14, -0.62], face: [0.62, -0.1, 0.78], lh: [0.14, 1.28, 0.4] },
      { t: 1.62, pel: [0.12, 0.9, -0.42], hipYaw: 2, chYaw: 18, chPitch: 6, rh: [0.54, 1.32, 0.4], rk: [0.96, 0.1, 0.18], face: [-0.18, 0, 0.98], lh: [-0.04, 1.26, 0.34] },
      { t: 1.71, pel: [0.1, 0.91, -0.39], hipYaw: -8, chYaw: -8, rh: [0.24, 1.43, 0.56], rk: [0.6, 0.55, 0.58], face: [-0.76, -0.06, 0.65], lh: [-0.2, 1.22, 0.28] },
      { t: 1.87, pel: [0.08, 0.89, -0.38], rf: [0.48, -0.69, 22, 0, 52], hipYaw: -22, chYaw: -42, rh: [-0.1, 1.36, 0.46], rk: [-0.72, 0.42, 0.4], face: [-0.55, -0.72, -0.3], lh: [-0.38, 1.18, 0.16] },
      { t: 2.05, pel: [0.04, 0.88, -0.34], hipYaw: -28, chYaw: -56, rh: [-0.28, 1.18, 0.26], rk: [-0.7, -0.22, -0.66], face: [-0.35, -0.88, 0.2], lh: [-0.42, 1.16, 0.1] },
      ready(2.6, 0, -0.32), ready(3, 0, -0.32),
    ], {
      rf: [[0.34, 0.54, [0.44, -0.34, 60, 0, 4]], [0.76, 0.98, [0.5, -0.74, 64, 0, 0]], [2.12, 2.36, [0.3, -0.26, 14, 0, 8]]],
      lf: [[0.56, 0.75, [-0.12, -0.22, 24, 0, 12]], [1.0, 1.18, [-0.2, -0.42, 14, 0, 14]], [2.4, 2.58, [-0.3, -0.24, -12, 0, 6], 0.05]],
    }),
    ball: [{ t: 0, at: [-1.4, 1.5, 21.5], g: 1.35 }, { t: 1.1, at: [0.75, 0.033, 3], g: 1 }, { t: 1.62, at: 'racket', g: 1.35 }, { t: 2.72, at: [-1.6, 0.033, 21.4] }],
    cues: [{ t: 0.54, text: 'Höhe erkennen, seitlich zurück' }, { t: 1.2, text: 'Schlägerkopf hoch, Gewicht auf rechts' }, { t: 1.43, text: 'Kopf nur bis Brusthöhe senken' }, { t: 1.62, text: 'Auf Schulterhöhe vorn durchziehen' }, { t: 2.05, text: 'Nach unten zum linken Ellbogen' }],
  })
  M.push({
    id: 'fh-low', group: 'forehand', level: 4, title: 'Tiefe Vorhand', summary: 'Knie beugen, nicht den Rücken; Schlägerkopf unter den Ball, danach aufrichten.', T: 2.9, place: 'baseline', poster: 1.34, camY: 0.9, trail: [0.85, 1.9], lessons: ['l4-low-short-ball'],
    keys: flow([
      { t: 0 },
      { t: 0.1, pel: [0, 0.87, 0] },
      { t: 0.22, pel: [0, 0.8, 0], hipYaw: 0, chYaw: 0, chPitch: 26, rh: R0.rh, rk: R0.rk, face: R0.face },
      { t: 0.36, rk: [-0.12, 0.8, 0.58], face: [-0.8, -0.28, 0.5] },
      { t: 0.52, pel: [0.08, 0.8, 0], hipYaw: 42, hipPitch: 14, chYaw: 72, chPitch: 14, rh: [0.34, 1.08, 0.14], rk: [0.14, 0.9, -0.1], face: [0.86, -0.1, 0.4], lt: 1 },
      { t: 0.86, pel: [0.12, 0.7, 0.08], hipYaw: 54, chYaw: 92, chPitch: 14, rh: [0.44, 0.94, -0.2], rk: [0.22, 0.5, -0.84], face: [0.92, -0.25, 0.05], lt: 0, lh: [0.46, 0.96, 0.44] },
      { t: 1.12, pel: [0.08, 0.59, 0.25], rf: [0.42, 0, 60, 0, 30], hipYaw: 42, hipPitch: 16, chYaw: 78, chPitch: 18, rh: [0.5, 0.56, -0.16], rk: [0.4, -0.28, -0.87], face: [0.82, -0.4, 0.4], lh: [0.38, 0.92, 0.48] },
      { t: 1.25, pel: [0.06, 0.57, 0.31], hipYaw: 22, chYaw: 48, rh: [0.54, 0.5, 0.12], rk: [0.76, -0.38, -0.52], face: [0.6, 0, 0.8], lh: [0.12, 0.92, 0.42] },
      { t: 1.34, pel: [0.04, 0.58, 0.35], hipYaw: 8, chYaw: 20, chPitch: 18, rh: [0.44, 0.58, 0.4], rk: [0.96, -0.14, 0.18], face: [-0.18, 0.12, 0.98], lh: [-0.06, 0.92, 0.36] },
      { t: 1.44, pel: [0.03, 0.6, 0.38], hipYaw: 0, chYaw: -4, rh: [0.26, 0.82, 0.58], rk: [0.66, 0.5, 0.56], face: [-0.7, 0.1, 0.7], lh: [-0.2, 0.92, 0.28] },
      { t: 1.6, pel: [0.02, 0.67, 0.41], rf: [0.41, 0.02, 30, 0, 54], hipYaw: -12, chYaw: -34, chPitch: 12, rh: [-0.06, 1.14, 0.48], rk: [-0.4, 0.78, 0.35], face: [-0.8, -0.5, -0.1], lh: [-0.36, 0.98, 0.18] },
      { t: 1.82, pel: [0.02, 0.76, 0.43], hipYaw: -20, chYaw: -52, chPitch: 8, rh: [-0.26, 1.3, 0.26], rk: [-0.72, 0.15, -0.68], face: [-0.35, -0.86, 0.25], lh: [-0.4, 1.06, 0.16] },
      ready(2.5, 0.06, 0.52), ready(2.9, 0.06, 0.52),
    ], {
      rf: [[0.32, 0.5, [0.42, 0, 66, 0, 0], 0.05], [2.0, 2.26, [0.36, 0.6, 14, 0, 8]]],
      lf: [[0.76, 1.02, [-0.1, 0.74, 20, 0, 0]], [2.3, 2.48, [-0.24, 0.6, -12, 0, 6], 0.05]],
    }),
    ball: [{ t: 0, at: [-1.2, 1.1, 21], g: 0.95 }, { t: 0.94, at: [0.7, 0.033, 3.5], g: 1 }, { t: 1.34, at: 'racket', g: 1.4 }, { t: 2.5, at: [-2, 0.033, 20.6] }],
    cues: [{ t: 0.52, text: 'Früh drehen, Ball springt flach' }, { t: 1.02, text: 'Großer Schritt mit links' }, { t: 1.12, text: 'Knie beugen, Rücken gerade' }, { t: 1.25, text: 'Hand und Schläger unter den Ball' }, { t: 1.34, text: 'Kniehöhe, vor dem Körper treffen' }, { t: 1.82, text: 'Dann aufrichten, über die Schulter' }],
  })
  M.push({
    id: 'fh-short', group: 'forehand', level: 5, title: 'Angriff auf den kurzen Ball', jump: true, summary: 'Kurzen Ball erkennen, vorlaufen, kurz ausholen, mit links rein und ans Netz nachrücken.', T: 3.2, place: [0.5, 8.5], poster: 1.62, trail: [1.15, 2.1], lessons: ['l4-low-short-ball', 'l5-approach'], views: { back: { dist: 6 } },
    keys: flow([
      { t: 0, pel: [0, 0.84, -2.9], rf: [0.3, -2.82, 14, 0, 6], lf: [-0.3, -2.82, -14, 0, 6] },
      { t: 0.1, pel: [0, 0.87, -2.9] },
      { t: 0.22, pel: [0, 0.8, -2.86], hipYaw: 0, chYaw: 0, chPitch: 28, rh: R0.rh, rk: R0.rk, face: R0.face },
      { t: 0.34, rk: [-0.12, 0.8, 0.58], face: [-0.8, -0.28, 0.5] },
      { t: 0.46, pel: [0.02, 0.84, -2.48], hipYaw: 14, chYaw: 24, chPitch: 24, rh: [0.24, 1.04, 0.32], rk: [-0.05, 0.84, 0.5], face: [0.3, -0.2, 0.7] },
      { t: 0.7, pel: [0.06, 0.86, -1.78], hipYaw: 22, chYaw: 42, chPitch: 20, rh: [0.3, 1.1, 0.22], rk: [0.1, 0.9, 0.24], face: [0.75, -0.2, 0.55], lt: 1 },
      { t: 0.94, pel: [0.08, 0.84, -1.08], hipYaw: 34, chYaw: 62, chPitch: 15, rh: [0.36, 1.16, 0.1], rk: [0.14, 0.92, -0.05], face: [0.88, -0.1, 0.38], lt: 1 },
      { t: 1.14, pel: [0.1, 0.83, -0.52], hipYaw: 46, hipPitch: 12, chYaw: 82, chPitch: 10, rh: [0.42, 1.24, -0.1], rk: [0.14, 0.8, -0.5], face: [0.92, -0.2, 0.15], lt: 0.3, lh: [0.44, 1.2, 0.46] },
      { t: 1.32, pel: [0.1, 0.81, -0.12], hipYaw: 48, chYaw: 88, rh: [0.46, 1.2, -0.2], rk: [0.2, 0.55, -0.8], face: [0.92, -0.25, 0], lt: 0, lh: [0.46, 1.18, 0.46] },
      { t: 1.46, pel: [0.07, 0.81, 0.13], rf: [0.38, -0.1, 54, 0, 30], hipYaw: 32, chYaw: 72, rh: [0.53, 1.0, -0.12], rk: [0.4, -0.12, -0.9], face: [0.8, -0.4, 0.4], lh: [0.34, 1.16, 0.46] },
      { t: 1.55, pel: [0.05, 0.85, 0.25], hipYaw: 16, chYaw: 42, rh: [0.55, 1.0, 0.14], rk: [0.76, -0.2, -0.56], face: [0.6, -0.08, 0.8], lh: [0.12, 1.16, 0.4] },
      { t: 1.62, pel: [0.04, 0.86, 0.31], hipYaw: 4, chYaw: 18, chPitch: 9, rh: [0.45, 1.09, 0.4], rk: [0.97, -0.06, 0.12], face: [-0.03, 0.02, 0.99], lh: [-0.03, 1.16, 0.34] },
      { t: 1.71, pel: [0.04, 0.85, 0.38], rf: [0.37, -0.07, 34, 0, 58], hipYaw: -6, chYaw: -8, rh: [0.26, 1.22, 0.58], rk: [0.68, 0.42, 0.6], face: [-0.68, 0.04, 0.72], lh: [-0.18, 1.18, 0.28] },
      { t: 1.87, pel: [0.02, 0.87, 0.55], hipYaw: -16, chYaw: -38, rh: [-0.1, 1.38, 0.44], rk: [-0.5, 0.68, 0.3], face: [-0.72, -0.58, -0.25], lh: [-0.36, 1.16, 0.2] },
      { t: 2.04, pel: [0.02, 0.87, 0.8], hipYaw: -16, chYaw: -44, chPitch: 10, rh: [-0.24, 1.38, 0.28], rk: [-0.72, 0.2, -0.64], face: [-0.35, -0.86, 0.2], lh: [-0.4, 1.16, 0.2], lt: 0 },
      { t: 2.4, pel: [0.02, 0.83, 1.26], hipYaw: 0, hipPitch: 14, chYaw: -6, chPitch: 22, rh: [0.06, 1.08, 0.36], rk: [-0.36, 0.62, 0.7], face: [-0.7, 0.34, -0.55], lt: 1 },
      ready(2.72, 0.02, 1.5), ready(3.2, 0.02, 1.5),
    ], {
      rf: [[0.26, 0.45, [0.24, -2.2, 26, 0, 10]], [0.62, 0.91, [0.34, -0.8, 40, 0, 6]], [1.06, 1.28, [0.38, -0.1, 62, 0, 0], 0.05], [1.72, 2.0, [0.26, 0.9, 14, 0, 6]], [2.38, 2.6, [0.34, 1.54, 14, 0, 6]]],
      lf: [[0.4, 0.68, [-0.06, -1.5, 10, 0, 10], 0.1], [0.85, 1.09, [-0.08, -0.45, 20, 0, 10], 0.1], [1.3, 1.5, [-0.08, 0.6, 16, 0, 0]], [2.03, 2.27, [-0.3, 1.54, -8, 0, 8]]],
    }),
    ball: [{ t: 0, at: [-1.2, 1.2, 19.5], g: 1.1 }, { t: 1.12, at: [0.75, 0.033, 2.9], g: 1 }, { t: 1.62, at: 'racket', g: 1.35 }, { t: 2.55, at: [1.7, 0.033, 18.9] }],
    cues: [{ t: 0.46, text: 'Ball kurz? Sofort vor' }, { t: 0.94, text: 'Im Lauf drehen, Schläger bereit' }, { t: 1.14, text: 'Kleine Bremsschritte, nicht überlaufen' }, { t: 1.5, text: 'Linker Fuß geht zum Ball' }, { t: 1.62, text: 'Vorn über Hüfthöhe, lang spielen' }, { t: 2.4, text: 'Ans Netz, Split-Step' }],
  })
  M.push({
    id: 'fh-inside-out', group: 'forehand', level: 8, title: 'Umlaufene Vorhand', summary: 'Umlauf die Rückhand, Ball rechts lassen, mit der Vorhand in die gegnerische Rückhand.', T: 3.5, place: 'baseline', poster: 1.64, view: 'back', trail: [1.15, 2.15], lessons: ['l8-forehand-weapon'], views: { back: { dist: 6 } },
    keys: flow([
      { t: 0 },
      { t: 0.1, pel: [0, 0.88, 0] },
      { t: 0.22, pel: [-0.03, 0.8, 0], hipYaw: 0, chYaw: 0, chPitch: 26, rh: R0.rh, rk: R0.rk, face: R0.face },
      { t: 0.34, rk: [-0.12, 0.8, 0.58], face: [-0.8, -0.28, 0.5] },
      { t: 0.46, pel: [-0.4, 0.83, -0.04], hipYaw: 26, hipPitch: 12, chYaw: 52, chPitch: 16, rh: [0.3, 1.1, 0.24], rk: [0.1, 0.9, 0.2], face: [0.75, -0.2, 0.55], lt: 1 },
      { t: 0.86, pel: [-1.14, 0.84, -0.1], hipYaw: 42, chYaw: 78, chPitch: 12, rh: [0.36, 1.18, 0.06], rk: [0.14, 0.92, -0.14], face: [0.9, -0.1, 0.3], lt: 1 },
      { t: 1.22, pel: [-1.84, 0.8, -0.13], hipYaw: 54, chYaw: 98, chPitch: 10, rh: [0.42, 1.28, -0.2], rk: [0.12, 0.76, -0.6], face: [0.92, -0.2, 0], lt: 0, lh: [0.5, 1.2, 0.46] },
      { t: 1.4, pel: [-1.92, 0.78, -0.1], hipYaw: 50, chYaw: 96, rh: [0.46, 1.16, -0.3], rk: [0.16, 0.4, -0.9], face: [0.92, -0.35, 0], lh: [0.48, 1.18, 0.46] },
      { t: 1.5, pel: [-1.92, 0.8, -0.07], rf: [-1.6, -0.24, 58, 0, 12], hipYaw: 38, chYaw: 82, rh: [0.52, 0.94, -0.16], rk: [0.34, -0.32, -0.88], face: [0.82, -0.45, 0.36], lh: [0.4, 1.16, 0.48] },
      { t: 1.58, pel: [-1.91, 0.84, -0.03], hipYaw: 24, chYaw: 54, rh: [0.55, 0.9, 0.12], rk: [0.76, -0.36, -0.52], face: [0.64, -0.08, 0.78], lh: [0.2, 1.18, 0.42] },
      { t: 1.64, pel: [-1.9, 0.88, 0], hipYaw: 14, chYaw: 30, chPitch: 9, rh: [0.46, 1.02, 0.34], rk: [0.98, -0.12, -0.08], face: [0.18, 0.03, 0.98], lh: [0.04, 1.18, 0.36] },
      { t: 1.73, pel: [-1.88, 0.9, 0.04], hipYaw: 2, chYaw: 2, rh: [0.32, 1.22, 0.56], rk: [0.74, 0.5, 0.42], face: [-0.52, 0.06, 0.82], lh: [-0.14, 1.2, 0.3] },
      { t: 1.89, pel: [-1.84, 0.91, 0.08], rf: [-1.61, -0.21, 26, 0, 42], hipYaw: -16, chYaw: -38, chPitch: 6, rh: [-0.06, 1.42, 0.46], rk: [-0.45, 0.72, 0.35], face: [-0.76, -0.55, -0.2], lh: [-0.36, 1.18, 0.2] },
      { t: 2.08, pel: [-1.8, 0.89, 0.1], hipYaw: -26, chYaw: -56, rh: [-0.27, 1.44, 0.24], rk: [-0.72, 0.1, -0.68], face: [-0.35, -0.86, 0.25], lh: [-0.4, 1.18, 0.18], lt: 0 },
      { t: 2.5, pel: [-1.5, 0.84, 0.1], hipYaw: 0, hipPitch: 14, chYaw: -6, chPitch: 20, rh: [0.04, 1.02, 0.36], rk: [-0.38, 0.62, 0.68], face: [-0.72, 0.32, -0.55], lt: 1 },
      ready(3.02, -0.92, 0.1), ready(3.5, -0.9, 0.1),
    ], {
      lf: [[0.25, 0.43, [-0.86, 0.02, 14, 0, 8]], [0.65, 0.83, [-1.56, 0.02, 14, 0, 8]], [1.05, 1.22, [-2.2, 0.12, 14, 0, 8]], [2.42, 2.62, [-1.6, 0.18, -10, 0, 8]], [2.84, 3.0, [-1.2, 0.18, -14, 0, 6], 0.05]],
      rf: [[0.45, 0.63, [-0.42, -0.16, 46, 0, 8]], [0.85, 1.03, [-1.16, -0.26, 56, 0, 8]], [1.24, 1.4, [-1.6, -0.24, 62, 0, 0], 0.05], [2.16, 2.38, [-1.06, 0.16, 14, 0, 8]], [2.64, 2.82, [-0.6, 0.18, 14, 0, 6]]],
    }),
    ball: [{ t: 0, at: [0.6, 1.3, 21.8], g: 1.1 }, { t: 1.16, at: [-0.8, 0.033, 3.5], g: 1 }, { t: 1.64, at: 'racket', g: 1.55 }, { t: 2.64, at: [3, 0.033, 21.5] }],
    cues: [{ t: 0.46, text: 'Langsamer Ball: drehen, links zuerst' }, { t: 0.86, text: 'Seitlich umlaufen, Brust nach rechts' }, { t: 1.22, text: 'Etwas weiter, Ball rechts lassen' }, { t: 1.4, text: 'Rechts fest, dann schlagen' }, { t: 1.64, text: 'Fläche schickt ihn auf die Rückhand' }, { t: 2.5, text: 'Zur Mitte, rechte Lücke schließen' }],
  })

  /* ---------- backhand ---------- */
  M.push({
    id: 'bh-mini', group: 'backhand', level: 1, title: 'Beidhändige Rückhand im Kleinfeld', summary: 'An der T-Linie: beide Hände, Schultern drehen, kurz ausholen, linke Hand schiebt den Ball rüber.', T: 2.9, place: 'service', poster: 1.5, trail: [1.0, 2.0], lessons: ['l1-first-rally', 'l1-short-swing'],
    keys: flow([
      { t: 0 },
      { t: 0.12, pel: [0, 0.87, 0] },
      { t: 0.26, pel: [0, 0.81, 0], hipYaw: 0, chYaw: 0, chPitch: 24, rh: R0.rh, rk: R0.rk, face: R0.face, lg: 0, lt: 1 },
      { t: 0.6, pel: [-0.05, 0.84, 0], hipYaw: -28, hipPitch: 12, chYaw: -46, chPitch: 14, rh: [-0.2, 1.06, 0.26], rk: [-0.4, 0.85, 0.05], face: [0.2, 0.1, -0.95], lg: 1, lt: 0 },
      { t: 1.0, pel: [-0.08, 0.83, 0], hipYaw: -40, chYaw: -64, chPitch: 12, rh: [-0.34, 1.02, 0.08], rk: [-0.35, 0.4, -0.84], face: [0.9, 0.1, -0.35] },
      { t: 1.24, pel: [-0.07, 0.81, 0.09], hipYaw: -36, chYaw: -58, rh: [-0.38, 0.86, 0.02], rk: [-0.45, -0.25, -0.85], face: [0.86, 0.05, -0.5] },
      { t: 1.4, pel: [-0.05, 0.82, 0.17], lf: [-0.36, 0, -46, 0, 10], hipYaw: -28, chYaw: -36, rh: [-0.38, 0.83, 0.18], rk: [-0.76, -0.36, -0.5], face: [0.6, 0.05, -0.78] },
      { t: 1.5, pel: [-0.03, 0.84, 0.21], hipYaw: -20, chYaw: -18, chPitch: 10, rh: [-0.28, 0.91, 0.36], rk: [-0.97, -0.14, 0.1], face: [0.1, -0.02, -0.99] },
      { t: 1.62, pel: [-0.02, 0.86, 0.24], hipYaw: -12, chYaw: 0, rh: [-0.12, 1.03, 0.48], rk: [-0.74, 0.4, 0.52], face: [-0.58, 0.06, -0.8] },
      { t: 1.88, pel: [-0.01, 0.87, 0.27], lf: [-0.35, 0.02, -22, 0, 40], hipYaw: 0, chYaw: 24, chPitch: 9, rh: [0.12, 1.22, 0.42], rk: [0.15, 0.85, 0.45], face: [-0.72, 0.45, -0.5], lg: 1, lt: 0 },
      ready(2.5, -0.05, 0.38), ready(2.9, -0.05, 0.38),
    ], { lf: [[0.34, 0.54, [-0.36, 0, -48, 0, 0], 0.05], [2.02, 2.28, [-0.35, 0.44, -14, 0, 8]]], rf: [[1.02, 1.26, [0.1, 0.44, -18, 0, 0]], [2.32, 2.5, [0.25, 0.44, 12, 0, 6], 0.05]] }),
    ball: [{ t: 0, at: [0.6, 0.95, 12.2], g: 1 }, { t: 0.95, at: [-0.55, 0.033, 2.7], g: 1 }, { t: 1.5, at: 'racket', side: 'back', g: 1.15 }, { t: 2.5, at: [0.7, 0.033, 10.8] }],
    cues: [{ t: 0.26, text: 'Beim Gegnerschlag Split-Step' }, { t: 0.6, text: 'Drehen, linke Hand über die rechte' }, { t: 1.0, text: 'Kurz ausholen, Hand nicht nach hinten' }, { t: 1.26, text: 'Kleiner Schritt mit rechts' }, { t: 1.5, text: 'Linke Handfläche schiebt ihn rüber' }],
  })
  M.push({
    id: 'bh-one', group: 'backhand', level: 2, title: 'Einhändige Rückhand', summary: 'Seitlich ausholen, Arm gestreckt, vor dem rechten Fuß treffen, linke Hand nach hinten.', T: 2.9, place: 'baseline', poster: 1.3, camY: 1.15, views: { front: { dist: 5.3 }, side: { dist: 5.3 } }, trail: [0.8, 1.85], lessons: ['l2-backhand-choice'],
    keys: flow([
      { t: 0 },
      { t: 0.1, pel: [0, 0.88, 0] },
      { t: 0.22, pel: [0, 0.8, 0], hipYaw: 0, chYaw: 0, chPitch: 26, rh: R0.rh, rk: R0.rk, face: R0.face },
      { t: 0.44, pel: [-0.05, 0.83, 0], hipYaw: -28, chYaw: -46, chPitch: 16, rh: [-0.14, 1.08, 0.3], rk: [-0.38, 0.85, 0.2], face: [0, 0.2, -0.95], lt: 1 },
      { t: 0.7, pel: [-0.12, 0.84, 0], hipYaw: -56, hipPitch: 12, chYaw: -90, chPitch: 12, rh: [-0.36, 1.14, 0.06], rk: [-0.3, 0.8, -0.5], face: [0.85, 0, -0.45], lt: 1 },
      { t: 0.98, pel: [-0.12, 0.82, 0.07], hipYaw: -72, chYaw: -112, rh: [-0.38, 1.1, -0.1], rk: [-0.2, 0.45, -0.87], face: [0.96, 0.1, -0.15], lt: 1 },
      { t: 1.12, pel: [-0.1, 0.79, 0.15], lf: [-0.42, 0, -66, 0, 14], hipYaw: -67, chYaw: -103, rh: [-0.42, 0.86, -0.02], rk: [-0.35, -0.35, -0.86], face: [0.9, 0.05, -0.4], lt: 0.35, lh: [-0.38, 0.98, -0.2] },
      { t: 1.22, pel: [-0.08, 0.81, 0.21], hipYaw: -60, chYaw: -84, rh: [-0.5, 0.8, 0.2], rk: [-0.74, -0.42, -0.52], face: [0.65, 0.05, -0.75], lt: 0, lh: [-0.36, 1.0, -0.32] },
      { t: 1.3, pel: [-0.07, 0.84, 0.25], hipYaw: -54, chYaw: -66, chPitch: 12, rh: [-0.42, 0.92, 0.53], rk: [-0.96, -0.14, 0.14], face: [0.08, -0.04, -0.99], lh: [-0.32, 1.02, -0.42] },
      { t: 1.39, pel: [-0.06, 0.86, 0.28], lf: [-0.42, 0.01, -58, 0, 34], hipYaw: -49, chYaw: -60, rh: [-0.17, 1.17, 0.7], rk: [-0.68, 0.48, 0.55], face: [-0.58, 0.08, -0.8], lh: [-0.3, 1.04, -0.48] },
      { t: 1.55, pel: [-0.05, 0.89, 0.3], hipYaw: -42, chYaw: -50, chPitch: 8, rh: [0.2, 1.5, 0.68], rk: [0.05, 0.94, 0.34], face: [-0.8, 0.2, -0.5], lh: [-0.3, 1.08, -0.52] },
      { t: 1.78, pel: [-0.05, 0.89, 0.3], hipYaw: -38, chYaw: -42, chPitch: 4, rh: [0.5, 1.68, 0.5], rk: [0.4, 0.9, 0.1], face: [-0.72, 0.4, -0.45], lh: [-0.3, 1.1, -0.54] },
      { t: 1.95, pel: [-0.05, 0.88, 0.3], hipYaw: -34, chYaw: -38, rh: [0.48, 1.64, 0.48], rk: [0.38, 0.9, 0.14], face: [-0.72, 0.4, -0.45], lh: [-0.3, 1.1, -0.5], lt: 0 },
      { t: 2.2, lh: [-0.46, 1.04, 0], lt: 0 },
      ready(2.55, -0.02, 0.36), ready(2.9, -0.02, 0.36),
    ], {
      lf: [[0.32, 0.52, [-0.42, 0, -68, 0, 0], 0.05], [2.05, 2.3, [-0.34, 0.42, -14, 0, 8]]],
      rf: [[0.8, 1.06, [0.02, 0.52, -40, 0, 0]], [2.34, 2.52, [0.27, 0.44, 14, 0, 6], 0.05]],
    }),
    ball: [{ t: 0, at: [1.4, 1.4, 20.5], g: 1 }, { t: 0.92, at: [-0.7, 0.033, 3.4], g: 1.1 }, { t: 1.3, at: 'racket', side: 'back', g: 1.35 }, { t: 2.45, at: [3, 0.033, 21.4] }],
    cues: [{ t: 0.44, text: 'Linke Hand am Hals, Schultern mitdrehen' }, { t: 0.98, text: 'Drehen, bis der Rücken zum Gegner zeigt' }, { t: 1.06, text: 'Rechter Fuß geht zum Ball' }, { t: 1.3, text: 'Arm gestreckt, vor rechtem Fuß treffen' }, { t: 1.78, text: 'Nach oben, linke Hand bleibt hinten' }],
    wrong: {
      title: 'Ellbogen führt', why: 'Der Ellbogen geht voraus, der Schlägerkopf hängt nach, das Handgelenk ist beim Treffen abgeknickt. Schwacher Flatterball, Stress außen am Ellbogen, Gefahr für Tennisarm.', T: 2.9,
      keys: flow([
        { t: 0 },
        { t: 0.22, pel: [0, 0.82, 0], hipYaw: 0, chYaw: 0, chPitch: 24, rh: R0.rh, rk: R0.rk, face: R0.face },
        { t: 0.7, pel: [-0.05, 0.88, 0], hipYaw: -22, hipPitch: 8, chYaw: -40, chPitch: 10, rh: [-0.2, 1.06, 0.24], rk: [-0.35, 0.86, 0.05], face: [0.2, 0.1, -0.95], lt: 1, re: [0.55, -1, -0.45] },
        { t: 1.02, pel: [-0.05, 0.88, 0], hipYaw: -26, chYaw: -46, rh: [-0.26, 1.08, 0.16], rk: [-0.45, 0.55, -0.7], face: [0.8, 0.1, -0.5], lt: 0, lh: [-0.36, 1.0, 0.1], re: [0.5, 0.2, 0.9] },
        { t: 1.21, chYaw: -36, rh: [-0.25, 1.1, 0.16], rk: [-0.6, 0.12, -0.79], face: [0.66, -0.1, -0.74], re: [0.6, 0.6, 1] },
        { t: 1.3, pel: [-0.04, 0.89, 0.02], hipYaw: -18, chYaw: -24, rh: [-0.2, 1.08, 0.26], rk: [-0.93, -0.12, -0.32], face: [0.3, -0.25, -0.92], lh: [-0.36, 0.98, 0.14], re: [0.6, 0.6, 1] },
        { t: 1.39, chYaw: -12, rh: [-0.12, 1.1, 0.34], rk: [-0.92, 0.1, 0.36], face: [-0.35, -0.4, -0.85], re: [0.7, 0.5, 0.9] },
        { t: 1.7, hipYaw: -8, chYaw: 0, rh: [0.06, 1.16, 0.36], rk: [-0.55, 0.6, 0.6], face: [-0.6, 0.1, -0.7], lh: [-0.34, 0.98, 0.16], re: [0.8, 0.2, 0.6], lt: 0 },
        Object.assign(ready(2.4, 0, 0), { re: [0.55, -1, -0.45] }), ready(2.9, 0, 0),
      ], {}),
      ball: [{ t: 0, at: [1.4, 1.4, 20.5], g: 1 }, { t: 0.92, at: [-0.5, 0.033, 3.2], g: 1.1 }, { t: 1.3, at: 'racket', side: 'back', g: 0.9 }, { t: 2.4, at: [1.1, 0.033, 15] }],
      cues: [{ t: 0.7, text: 'Zu wenig gedreht, kein Schritt' }, { t: 1.2, text: 'Ellbogen voraus, Schläger hinkt nach' }, { t: 1.3, text: 'Geknicktes Handgelenk, Stoß in den Ellbogen' }, { t: 1.7, text: 'Ball flattert und bleibt kurz' }],
    },
  })
  M.push({
    id: 'bh-slice', group: 'backhand', level: 5, title: 'Rückhand-Slice', summary: 'Schläger über die Schulter, seitlich nach vorn und leicht runter: flacher Ball mit Spin.', T: 2.9, place: 'baseline', poster: 1.3, camY: 1.1, trail: [0.85, 1.9], lessons: ['l5-slice', 'l7-slice-drop'],
    keys: flow([
      { t: 0 },
      { t: 0.1, pel: [0, 0.88, 0] },
      { t: 0.22, pel: [0, 0.8, 0], hipYaw: 0, chYaw: 0, chPitch: 26, rh: R0.rh, rk: R0.rk, face: R0.face },
      { t: 0.44, pel: [-0.05, 0.84, 0], hipYaw: -30, chYaw: -50, chPitch: 14, rh: [-0.16, 1.18, 0.28], rk: [-0.35, 0.92, 0.1], face: [0, -0.1, -0.98], lt: 1 },
      { t: 0.72, pel: [-0.12, 0.86, 0], hipYaw: -62, hipPitch: 10, chYaw: -98, chPitch: 10, rh: [-0.34, 1.36, 0.06], rk: [-0.3, 0.76, -0.58], face: [0.3, -0.5, -0.8], lt: 1 },
      { t: 1.0, pel: [-0.12, 0.84, 0.07], hipYaw: -76, chYaw: -113, rh: [-0.36, 1.38, -0.04], rk: [-0.3, 0.62, -0.72], face: [0.35, -0.62, -0.68], lt: 1 },
      { t: 1.15, pel: [-0.1, 0.83, 0.15], lf: [-0.42, 0, -70, 0, 14], hipYaw: -78, chYaw: -107, rh: [-0.44, 1.26, 0.06], rk: [-0.56, 0.34, -0.75], face: [0.45, -0.5, -0.72], lt: 0.2, lh: [-0.34, 1.24, -0.24] },
      { t: 1.23, pel: [-0.09, 0.83, 0.2], hipYaw: -78, chYaw: -99, rh: [-0.57, 1.08, 0.22], rk: [-0.82, 0.18, -0.54], face: [0.5, -0.28, -0.8], lt: 0, lh: [-0.3, 1.18, -0.38] },
      { t: 1.3, pel: [-0.08, 0.83, 0.24], hipYaw: -78, chYaw: -91, chPitch: 14, rh: [-0.54, 0.94, 0.47], rk: [-0.98, 0.02, 0.04], face: [0.06, -0.12, -0.98], lh: [-0.26, 1.14, -0.46] },
      { t: 1.39, pel: [-0.07, 0.83, 0.28], lf: [-0.42, 0.01, -66, 0, 32], hipYaw: -77, chYaw: -89, rh: [-0.4, 0.88, 0.6], rk: [-0.82, 0.02, 0.57], face: [-0.5, -0.32, -0.76], lh: [-0.24, 1.12, -0.5] },
      { t: 1.56, pel: [-0.06, 0.84, 0.3], hipYaw: -74, chYaw: -84, rh: [-0.2, 0.92, 0.7], rk: [-0.35, 0.12, 0.93], face: [-0.5, -0.82, -0.08], lh: [-0.24, 1.14, -0.52] },
      { t: 1.85, pel: [-0.05, 0.86, 0.32], hipYaw: -68, chYaw: -76, chPitch: 10, rh: [-0.06, 1.12, 0.74], rk: [-0.12, 0.42, 0.9], face: [-0.5, -0.76, 0.3], lh: [-0.24, 1.16, -0.5], lt: 0 },
      { t: 2.2, lh: [-0.46, 1.06, 0], lt: 0 },
      ready(2.55, -0.02, 0.38), ready(2.9, -0.02, 0.38),
    ], {
      lf: [[0.32, 0.52, [-0.42, 0, -72, 0, 0], 0.05], [2.05, 2.3, [-0.34, 0.44, -14, 0, 8]]],
      rf: [[0.82, 1.08, [-0.02, 0.54, -48, 0, 0]], [2.34, 2.52, [0.27, 0.46, 14, 0, 6], 0.05]],
    }),
    ball: [{ t: 0, at: [1.4, 1.4, 20.5], g: 1 }, { t: 0.92, at: [-0.7, 0.033, 3.4], g: 1.1 }, { t: 1.3, at: 'racket', side: 'back', g: 0.62 }, { t: 2.65, at: [2.4, 0.033, 21.2] }],
    cues: [{ t: 0.72, text: 'Linke Hand stützt, Schläger über Schulter' }, { t: 1.08, text: 'Rechter Fuß vor, seitlich bleiben' }, { t: 1.3, text: 'Fläche beim Treffen fast senkrecht' }, { t: 1.56, text: 'Mehr nach vorn als nach unten' }, { t: 1.85, text: 'Seitlich bleiben, linke Hand nach hinten' }],
    wrong: {
      title: 'Runterhacken', why: 'Der Schläger hackt von oben gerade runter, nichts geht nach vorn. Der Ball hat keinen Druck und landet im oder kurz vorm Netz.', T: 2.9,
      keys: flow([
        { t: 0 },
        { t: 0.22, pel: [0, 0.82, 0], hipYaw: 0, chYaw: 0, chPitch: 24, rh: R0.rh, rk: R0.rk, face: R0.face },
        { t: 0.7, pel: [-0.05, 0.89, 0], hipYaw: -36, hipPitch: 6, chYaw: -62, chPitch: 6, rh: [-0.28, 1.4, 0.2], rk: [-0.3, 0.92, -0.15], face: [0.1, -0.25, -0.95], lt: 1 },
        { t: 1.04, pel: [-0.05, 0.9, 0.02], hipYaw: -40, chYaw: -70, rh: [-0.32, 1.54, 0.18], rk: [-0.4, 0.88, -0.25], face: [0.1, -0.35, -0.92], lt: 0, lh: [-0.34, 1.2, 0.0] },
        { t: 1.2, chYaw: -58, chPitch: 12, rh: [-0.36, 1.32, 0.1], rk: [-0.78, 0.58, -0.2], face: [0.05, -0.4, -0.9], lh: [-0.36, 1.1, -0.04] },
        { t: 1.3, pel: [-0.05, 0.86, 0.04], hipYaw: -32, chYaw: -44, chPitch: 20, rh: [-0.38, 1.06, 0.4], rk: [-0.98, 0.1, 0.06], face: [0, -0.3, -0.95], lh: [-0.38, 1.02, -0.02] },
        { t: 1.4, chYaw: -32, chPitch: 26, rh: [-0.34, 0.8, 0.44], rk: [-0.86, -0.42, 0.25], face: [-0.15, -0.35, -0.92] },
        { t: 1.6, pel: [-0.04, 0.83, 0.05], hipYaw: -20, chYaw: -20, chPitch: 30, rh: [-0.18, 0.7, 0.36], rk: [-0.5, -0.66, 0.55], face: [-0.6, -0.2, -0.75], lh: [-0.38, 0.96, 0.04] },
        { t: 1.85, chYaw: -16, rh: [-0.14, 0.7, 0.36], rk: [-0.45, -0.62, 0.62], face: [-0.65, -0.15, -0.72], lt: 0 },
        ready(2.5, 0, 0), ready(2.9, 0, 0),
      ], {}),
      ball: [{ t: 0, at: [1.4, 1.4, 20.5], g: 1 }, { t: 0.92, at: [-0.6, 0.033, 3.2], g: 1.1 }, { t: 1.3, at: 'racket', side: 'back', g: 0.8 }, { t: 1.95, at: [0.5, 0.45, 12.1] }],
      cues: [{ t: 1.04, text: 'Schläger über Kopf, bereit zum Hacken' }, { t: 1.3, text: 'Gerade runtergehackt, Körper dreht auf' }, { t: 1.6, text: 'Stoppt am Knie, nichts nach vorn' }, { t: 2.1, text: 'Kraftloser Ball ins Netz' }],
    },
  })
})()
