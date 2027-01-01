/* 底线 · net play and solo drills. Author space is x right, y up, z to the net (see content/MOTIONS.md).
   Footwork and upper body are written as separate tracks and merged into ordinary keys by seq(). */
;(function () {
  'use strict'
  const M = (window.TN_MOTIONS = window.TN_MOTIONS || [])

  // Same monotone cubic as the rig, so merging tracks does not change how they move.
  function curve(ts, ys) {
    const n = ts.length; if (n === 1) return () => ys[0]
    const h = [], d = [], m = new Array(n).fill(0)
    for (let i = 0; i < n - 1; i++) { h[i] = ts[i + 1] - ts[i]; d[i] = (ys[i + 1] - ys[i]) / h[i] }
    for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]) }
    return t => {
      if (t <= ts[0]) return ys[0]; if (t >= ts[n - 1]) return ys[n - 1]
      let i = 0; while (t > ts[i + 1]) i++
      const s = (t - ts[i]) / h[i], a = s * s * (3 - 2 * s)
      return ys[i] * (1 - a) + ys[i + 1] * a + h[i] * (m[i] * s * (1 - s) * (1 - s) - m[i + 1] * s * s * (1 - s))
    }
  }
  const r3 = x => Math.round(x * 1000) / 1000

  // One foot: start [x, z, yaw], then steps [off, on, x, z, yaw, lift, heel] or heel raises [t, heel].
  function foot(start, steps) {
    let p = start.slice(0, 3), heel = 6, last = 0
    const out = [[0, [...p, 0, heel]]], put = (t, q, lift, hl) => out.push([r3(t), [...q, lift, hl]])
    const hold = t => { if (t > last + 0.012) put(t, p, 0, heel) }
    for (const s of steps) {
      if (s.length === 2) { hold(s[0] - 0.12); put(s[0], p, 0, s[1]); heel = s[1]; last = s[0]; continue }
      const [off, on, x, z, yaw, lift = 0.08, end = 4] = s, q = [x, z, yaw], d = on - off, mix = k => p.map((a, i) => a + (q[i] - a) * k), push = Math.min(52, 16 + 26 * Math.hypot(q[0] - p[0], q[1] - p[1]))
      hold(Math.max(last + 0.02, off - 0.16))
      if (off > last + 0.004) put(off, p, 0, Math.max(heel, push))
      put(off + d * 0.15, mix(0.03), lift * 0.5, push + 6); put(off + d * 0.5, mix(0.5), lift, 18); put(off + d * 0.85, mix(0.97), lift * 0.4, 6); put(on, q, 0, end)
      p = q; heel = end; last = on
    }
    return out
  }

  // Merge tracks. Each channel is interpolated between the keys that mention it.
  function seq(T, feet, ...lists) {
    const ch = { rf: foot(...feet.r), lf: foot(...feet.l) }, all = [].concat(...lists).sort((a, b) => a.t - b.t)
    for (const k of all) for (const n in k) if (n !== 't') (ch[n] = ch[n] || []).push([r3(k.t), k[n]])
    const times = [...new Set([0, T, ...Object.values(ch).flatMap(c => c.map(q => q[0]))])].filter(t => t >= 0 && t <= T).sort((a, b) => a - b)
    const f = {}
    for (const n in ch) {
      const ts = ch[n].map(q => q[0]), v = ch[n].map(q => q[1])
      if (Array.isArray(v[0])) { const cs = v[0].map((_, i) => curve(ts, v.map(q => q[i]))); f[n] = t => cs.map(c => r3(c(t))) } else { const c = curve(ts, v); f[n] = t => r3(c(t)) }
    }
    return times.map(t => { const k = { t }; for (const n in f) k[n] = f[n](t); return k })
  }
  const shift = (list, dt) => list.map(k => Object.assign({}, k, { t: k.t + dt }))

  // Ready position at the net: racket head above the hand, edge toward the ball, so both sides are equally near.
  const UPRIGHT = { rh: [0.13, 1.1, 0.4], rk: [-0.2, 0.78, 0.56], face: [-0.95, 0.05, -0.3], lt: 1, lh: [-0.1, 1.1, 0.42] }
  const READY = { rh: [0.12, 0.98, 0.34], rk: [-0.35, 0.55, 0.75], face: [-0.7, 0.35, -0.6], lt: 1, lh: [-0.1, 1, 0.4] }
  const SQUARE = { hipYaw: 0, hipPitch: 14, hipRoll: 0, chYaw: 0, chPitch: 22, chRoll: 0 }
  const at = (t, ...o) => Object.assign({ t }, ...o)

  // Forehand volley, contact at t = 0. No backswing: the shoulders turn, the hand goes out to the ball and stops.
  const fhVolley = [
    { t: -0.55, hipYaw: 10, hipPitch: 13, chYaw: 20, chPitch: 18, rh: [0.28, 1.13, 0.4], rk: [0.12, 0.92, 0.36], face: [-0.35, -0.2, 0.9], lt: 0.7, lh: [0.0, 1.14, 0.46] },
    { t: -0.32, hipYaw: 26, hipPitch: 12, chYaw: 46, chPitch: 14, rh: [0.42, 1.15, 0.27], rk: [0.34, 0.92, 0.1], face: [0.18, -0.1, 0.97], lt: 0, lh: [0.12, 1.16, 0.5] },
    { t: -0.13, hipYaw: 25, chYaw: 45, chPitch: 14, rh: [0.45, 1.13, 0.24], rk: [0.45, 0.88, 0.03], face: [0.16, 0.06, 0.98], lh: [0.08, 1.16, 0.48] },
    { t: -0.05, hipYaw: 20, chYaw: 35, chPitch: 15, rh: [0.47, 1.08, 0.31], rk: [0.6, 0.79, 0.02], face: [0.05, 0.1, 0.99], lh: [-0.02, 1.14, 0.42] },
    { t: 0, hipYaw: 16, hipPitch: 13, chYaw: 25, chPitch: 16, rh: [0.44, 1.02, 0.5], rk: [0.74, 0.64, 0.14], face: [-0.1, 0.12, 0.98], lh: [-0.1, 1.13, 0.36] },
    { t: 0.08, hipYaw: 12, chYaw: 16, chPitch: 17, rh: [0.37, 0.98, 0.64], rk: [0.72, 0.62, 0.28], face: [-0.26, 0.16, 0.95], lh: [-0.2, 1.12, 0.3] },
    { t: 0.4, hipYaw: 11, chYaw: 14, chPitch: 17, rh: [0.35, 1.0, 0.63], rk: [0.7, 0.64, 0.3], face: [-0.28, 0.16, 0.94], lt: 0, lh: [-0.22, 1.12, 0.3] },
  ]
  M.push({
    id: 'nt-fh-volley', group: 'net', level: 5, title: 'Vorhandvolley', summary: 'Nur Schultern drehen, nicht ausholen. Links vor, vorn treffen, stoppen.', T: 2.5, place: 'net', poster: 1.1, jump: true, trail: [0.75, 1.35], lessons: ['l5-volley', 'l5-net-practice'],
    views: { front: { az: 156 } },
    keys: seq(2.5, {
      r: [[0.28, 0.02, 12], [[0.08, 0.24, 0.36, 0.12, 16, 0.045, 10], [0.46, 0.62, 0.46, 0.2, 48, 0.05], [0.98, 24], [1.7, 1.95, 0.34, 0.5, 14, 0.07]]],
      l: [[-0.28, 0.02, -12], [[0.08, 0.26, -0.34, 0.12, -14, 0.045, 10], [0.78, 1.08, 0.06, 0.8, 18, 0.09, 0], [1.95, 2.2, -0.3, 0.52, -12, 0.07]]],
    }, [
      { t: 0, pel: [0, 0.84, 0] }, { t: 0.06, pel: [0, 0.82, 0.02] }, { t: 0.15, pel: [0, 0.86, 0.06] }, { t: 0.3, pel: [0.01, 0.77, 0.12] }, { t: 0.55, pel: [0.08, 0.79, 0.15] }, { t: 0.8, pel: [0.14, 0.8, 0.22] }, { t: 1.05, pel: [0.14, 0.79, 0.46] }, { t: 1.2, pel: [0.13, 0.78, 0.53] }, { t: 1.55, pel: [0.13, 0.79, 0.53] }, { t: 2.1, pel: [0.02, 0.83, 0.48] }, { t: 2.5, pel: [0, 0.84, 0.46] },
    ], [at(0, SQUARE, UPRIGHT), at(0.32, SQUARE, UPRIGHT)], shift(fhVolley, 1.05), [at(2.1, SQUARE, UPRIGHT), at(2.5, SQUARE, UPRIGHT)]),
    ball: [{ t: 0.1, at: [-0.8, 1, 14.6], g: 1 }, { t: 1.05, at: 'racket', g: 0.9 }, { t: 1.8, at: [-1.6, 0.033, 12] }],
    cues: [{ t: 0.24, text: 'Split-Step beim Gegnerschlag' }, { t: 0.73, text: 'Nur drehen, nicht hinter die Schulter' }, { t: 0.92, text: 'Linker Fuß geht zum Ball' }, { t: 1.05, text: 'Vorn treffen, fest greifen' }, { t: 1.3, text: 'Stoppen, Fläche zeigt zum Ziel' }],
    wrong: {
      title: 'Großes Ausholen', why: 'Du holst weit aus und schwingst. Der Ball ist schon da, der Schläger noch hinten: zu spät, ins Netz oder ins Aus.', T: 2.5,
      keys: seq(2.5, {
        r: [[0.28, 0.02, 12], [[0.62, 0.8, 0.4, -0.06, 60, 0.05], [1.05, 28]]],
        l: [[-0.28, 0.02, -12], [[1.1, 1.32, -0.2, 0.3, 0, 0.07], [2.0, 2.2, -0.28, 0.08, -10, 0.05]]],
      }, [
        { t: 0, pel: [0, 0.88, 0] }, { t: 0.5, pel: [0, 0.88, 0] }, { t: 0.85, pel: [0.08, 0.88, -0.05] }, { t: 1.12, pel: [0.06, 0.89, 0.02] }, { t: 1.4, pel: [0.02, 0.89, 0.14] }, { t: 2.5, pel: [0, 0.88, 0.08] },
      ], [
        at(0, SQUARE, UPRIGHT, { hipPitch: 8, chPitch: 12 }), at(0.4, SQUARE, UPRIGHT, { hipPitch: 8, chPitch: 12 }),
        { t: 0.62, hipYaw: 25, chYaw: 50, chPitch: 8, rh: [0.46, 1.22, 0.16], rk: [0.3, 0.92, -0.2], face: [0.7, 0, 0.6], lt: 0, lh: [0.1, 1.05, 0.4] },
        { t: 0.86, hipYaw: 45, chYaw: 92, chPitch: 6, rh: [0.42, 1.34, -0.4], rk: [0.2, 0.45, -0.88], face: [0.95, 0.1, 0.25], lh: [0.25, 1.0, 0.36] },
        { t: 1.0, hipYaw: 32, chYaw: 66, rh: [0.6, 1.2, -0.2], rk: [0.6, 0.12, -0.8], face: [0.78, -0.05, 0.6], lh: [0.08, 0.98, 0.34] },
        { t: 1.09, hipYaw: 16, chYaw: 34, chPitch: 8, rh: [0.6, 1.1, 0.08], rk: [0.94, 0.1, -0.3], face: [0.3, -0.1, 0.95], lh: [-0.1, 0.98, 0.26] },
        { t: 1.16, hipYaw: 6, chYaw: 8, rh: [0.48, 1.03, 0.38], rk: [0.9, 0.02, 0.4], face: [-0.4, -0.15, 0.9], lh: [-0.22, 0.98, 0.16] },
        { t: 1.3, hipYaw: -8, chYaw: -26, chPitch: 14, rh: [0.08, 1.02, 0.56], rk: [-0.5, 0.2, 0.84], face: [-0.8, -0.3, -0.45], lh: [-0.36, 0.98, 0.04] },
        { t: 1.5, hipYaw: -16, chYaw: -46, chPitch: 14, rh: [-0.2, 1.18, 0.38], rk: [-0.88, 0.3, 0.1], face: [-0.1, -0.4, -0.9], lh: [-0.42, 1.0, 0.02] },
        at(2.2, SQUARE, UPRIGHT, { hipPitch: 8, chPitch: 12 }), at(2.5, SQUARE, UPRIGHT, { hipPitch: 8, chPitch: 12 }),
      ]),
      ball: [{ t: 0.1, at: [-0.8, 1, 14.6], g: 1 }, { t: 1.11, at: 'racket', g: 1 }, { t: 1.3, at: [0.6, 0.62, 2.94], g: 1 }, { t: 1.62, at: [0.5, 0.033, 2.5] }],
      cues: [{ t: 0.86, text: 'Weit ausgeholt wie an der Grundlinie' }, { t: 1.11, text: 'Spät getroffen, neben dem Körper' }, { t: 1.4, text: 'Zu weit geschwungen für den nächsten Ball' }],
    },
  })

  // One-handed backhand volley: the left hand sets the racket, lets go and stays back.
  M.push({
    id: 'nt-bh-volley', group: 'net', level: 5, title: 'Einhändiger Rückhandvolley', summary: 'Linke Hand dreht mit, rechts vor, mit der Rückseite vorn blocken.', T: 2.5, place: 'net', poster: 1.1, jump: true, trail: [0.75, 1.35], lessons: ['l5-volley', 'l5-net-practice'],
    views: { front: { az: 142 } },
    keys: seq(2.5, {
      r: [[0.28, 0.02, 12], [[0.08, 0.26, 0.34, 0.12, 14, 0.045, 10], [0.78, 1.08, -0.1, 0.82, -22, 0.09, 0], [1.95, 2.2, 0.3, 0.52, 12, 0.07]]],
      l: [[-0.28, 0.02, -12], [[0.08, 0.24, -0.36, 0.12, -16, 0.045, 10], [0.46, 0.62, -0.46, 0.2, -52, 0.05], [0.98, 24], [1.7, 1.95, -0.34, 0.5, -14, 0.07]]],
    }, [
      { t: 0, pel: [0, 0.84, 0] }, { t: 0.06, pel: [0, 0.82, 0.02] }, { t: 0.15, pel: [0, 0.86, 0.06] }, { t: 0.3, pel: [-0.01, 0.77, 0.12] }, { t: 0.55, pel: [-0.08, 0.79, 0.15] }, { t: 0.8, pel: [-0.16, 0.8, 0.22] }, { t: 1.05, pel: [-0.17, 0.79, 0.46] }, { t: 1.2, pel: [-0.16, 0.78, 0.53] }, { t: 1.55, pel: [-0.16, 0.79, 0.53] }, { t: 2.1, pel: [-0.02, 0.83, 0.48] }, { t: 2.5, pel: [0, 0.84, 0.46] },
    ], [
      at(0, SQUARE, UPRIGHT), at(0.32, SQUARE, UPRIGHT),
      { t: 0.5, hipYaw: -12, hipPitch: 13, chYaw: -24, chPitch: 18, rh: [0.0, 1.12, 0.4], rk: [-0.36, 0.85, 0.32], face: [-0.7, 0.0, -0.7], lt: 1 },
      { t: 0.73, hipYaw: -32, hipPitch: 12, chYaw: -62, chPitch: 14, rh: [-0.12, 1.12, 0.33], rk: [-0.5, 0.86, 0.0], face: [-0.2, -0.08, -0.98], lt: 1, lh: [-0.36, 1.35, 0.3] },
      { t: 0.92, hipYaw: -34, chYaw: -62, chPitch: 14, rh: [-0.16, 1.11, 0.33], rk: [-0.54, 0.83, -0.04], face: [-0.18, -0.12, -0.98], lt: 1, lh: [-0.4, 1.32, 0.28] },
      { t: 1.0, hipYaw: -32, chYaw: -56, chPitch: 15, rh: [-0.22, 1.08, 0.36], rk: [-0.6, 0.79, -0.04], face: [-0.04, -0.13, -0.99], lt: 0.35, lh: [-0.42, 1.2, 0.2] },
      { t: 1.05, hipYaw: -30, hipPitch: 13, chYaw: -50, chPitch: 16, rh: [-0.26, 1.02, 0.52], rk: [-0.75, 0.64, 0.12], face: [0.1, -0.13, -0.98], lt: 0, lh: [-0.46, 1.12, 0.06] },
      { t: 1.13, hipYaw: -28, chYaw: -46, chPitch: 17, rh: [-0.22, 0.98, 0.64], rk: [-0.74, 0.62, 0.24], face: [0.24, -0.16, -0.95], lt: 0, lh: [-0.54, 1.06, -0.1] },
      { t: 1.45, hipYaw: -28, chYaw: -45, chPitch: 17, rh: [-0.21, 1.0, 0.63], rk: [-0.72, 0.64, 0.25], face: [0.26, -0.16, -0.95], lt: 0, lh: [-0.54, 1.06, -0.1] },
      at(2.1, SQUARE, UPRIGHT), at(2.5, SQUARE, UPRIGHT),
    ]),
    ball: [{ t: 0.1, at: [0.8, 1, 14.6], g: 1 }, { t: 1.05, at: 'racket', side: 'back', g: 0.9 }, { t: 1.8, at: [1.6, 0.033, 12] }],
    cues: [{ t: 0.24, text: 'Split-Step beim Gegnerschlag' }, { t: 0.73, text: 'Linke Hand am Hals, gemeinsam drehen' }, { t: 0.92, text: 'Rechter Fuß geht zum Ball' }, { t: 1.05, text: 'Vor der rechten Schulter blocken' }, { t: 1.3, text: 'Linke Hand bleibt hinten, Schultern zu' }],
  })

  // Overhead. The hitting action is a serve without the wind-up; contact at t = 0.
  const smash = [
    { t: -0.34, hipYaw: 74, hipPitch: 4, hipRoll: -6, chYaw: 92, chPitch: -4, chRoll: 14, rh: [0.28, 1.46, -0.32], rk: [-0.12, 0.93, 0.3], face: [-0.75, -0.2, 0.55], lt: 0, lh: [0.12, 1.86, 0.28], re: [0.3, -0.8, -0.9] },
    { t: -0.24, hipYaw: 56, hipRoll: -8, chYaw: 76, chPitch: -2, chRoll: 10, rh: [0.28, 1.48, -0.3], rk: [0.15, 0.35, -0.9], face: [-0.5, -0.75, -0.35], lh: [0.08, 1.62, 0.42] },
    { t: -0.13, hipYaw: 34, hipRoll: -8, chYaw: 48, chPitch: 2, chRoll: -4, rh: [0.32, 1.54, -0.2], rk: [0.22, -0.95, -0.12], face: [-0.9, -0.2, -0.3], lh: [0.08, 1.2, 0.33], re: [0.9, 0.1, 0.1] },
    { t: -0.06, hipYaw: 22, hipRoll: -8, chYaw: 25, chPitch: 6, chRoll: -14, rh: [0.3, 1.78, -0.02], rk: [0.62, 0.15, -0.77], face: [-0.35, -0.75, -0.45], lh: [-0.07, 1.14, 0.34] },
    { t: 0, hipYaw: 14, hipRoll: -7, chYaw: 9, chPitch: 10, chRoll: -20, rh: [0.13, 2.02, 0.25], rk: [-0.08, 0.98, 0.14], face: [-0.18, -0.12, 0.97], lh: [-0.18, 1.1, 0.28] },
    { t: 0.06, hipYaw: 8, chYaw: -7, chPitch: 17, chRoll: -17, rh: [0.17, 1.8, 0.46], rk: [-0.2, 0.35, 0.9], face: [0.75, -0.55, 0.3], lh: [-0.22, 1.06, 0.16] },
    { t: 0.2, hipYaw: -4, hipRoll: -2, chYaw: -27, chPitch: 26, chRoll: -7, rh: [0.03, 1.14, 0.58], rk: [-0.4, -0.72, 0.55], face: [0.7, -0.55, -0.35], lh: [-0.26, 1.0, 0.18] },
    { t: 0.42, hipYaw: -12, hipRoll: 0, chYaw: -36, chPitch: 24, chRoll: 0, rh: [-0.28, 0.92, 0.36], rk: [-0.7, -0.3, -0.45], face: [0.3, -0.9, 0.2], lh: [-0.36, 1.05, 0.22], re: [0.9, 0.1, 0.1] },
  ]
  M.push({
    id: 'nt-overhead', group: 'net', level: 5, title: 'Smash', summary: 'Seitlich drehen, mit links zeigen, zurück. Vor und über dem Kopf treffen.', T: 3.1, place: [0, 4], poster: 1.55, jump: true, lob: true, trail: [1.5, 2.35], camY: 1.4, lessons: ['l5-overhead'],
    views: { front: { dist: 6.4, az: 128 }, side: { dist: 6.4 }, back: { dist: 6.6 } },
    keys: seq(3.1, {
      r: [[0.28, 0.02, 12], [[0.08, 0.24, 0.34, 0.02, 20, 0.045, 10], [0.34, 0.56, -0.28, -0.5, 98, 0.07], [0.82, 1.06, -0.02, -1.24, 98, 0.08], [1.26, 1.46, 0, -1.66, 98, 0.06, 0], [1.76, 46], [1.87, 2.2, 0.26, -0.78, 22, 0.14], [2.5, 2.72, 0.32, -0.5, 12, 0.06]]],
      l: [[-0.28, 0.02, -12], [[0.08, 0.25, -0.3, 0.02, -8, 0.045, 10], [0.36, 28], [0.56, 0.83, 0.3, -0.86, 88, 0.09], [1.06, 1.27, 0.02, -1.0, 78, 0.06], [1.46, 1.66, -0.04, -1.06, 44, 0.06], [1.9, 24], [2.22, 2.48, -0.28, -0.52, -8, 0.07]]],
    }, [
      { t: 0, pel: [0, 0.84, 0] }, { t: 0.15, pel: [0, 0.86, 0] }, { t: 0.3, pel: [0.02, 0.79, -0.02] }, { t: 0.56, pel: [-0.02, 0.84, -0.3] }, { t: 0.83, pel: [0.04, 0.86, -0.76] }, { t: 1.06, pel: [0.02, 0.86, -1.06] }, { t: 1.27, pel: [0, 0.86, -1.24] }, { t: 1.46, pel: [0, 0.82, -1.42] }, { t: 1.62, pel: [0, 0.81, -1.45] }, { t: 1.78, pel: [0, 0.88, -1.32] }, { t: 1.9, pel: [0, 0.94, -1.2] }, { t: 2.1, pel: [0.02, 0.9, -1.04] }, { t: 2.35, pel: [0.02, 0.84, -0.86] }, { t: 2.75, pel: [0.02, 0.84, -0.62] }, { t: 3.1, pel: [0.02, 0.84, -0.6] },
    ], [
      at(0, SQUARE, UPRIGHT), at(0.3, SQUARE, UPRIGHT),
      { t: 0.43, hipYaw: 34, chYaw: 40, chPitch: 12, rh: [0.38, 1.27, 0.2], rk: [-0.1, 0.88, 0.46], face: [-0.92, 0, 0.1], lt: 0.4, lh: [0.08, 1.36, 0.46] },
      { t: 0.56, hipYaw: 66, hipPitch: 8, chYaw: 74, chPitch: 4, chRoll: 4, rh: [0.3, 1.38, -0.06], rk: [0.0, 0.92, 0.38], face: [-0.85, -0.1, 0.4], lt: 0, lh: [0.2, 1.6, 0.42], re: [0.3, -0.8, -0.9] },
      { t: 0.83, hipYaw: 84, hipPitch: 6, chYaw: 88, chPitch: 0, chRoll: 6, rh: [0.28, 1.46, -0.26], rk: [-0.08, 0.93, 0.32], face: [-0.78, -0.18, 0.52], lt: 0, lh: [0.16, 1.88, 0.36], re: [0.3, -0.8, -0.9] },
      { t: 1.4, hipYaw: 78, hipPitch: 5, hipRoll: -3, chYaw: 92, chPitch: -3, chRoll: 10, rh: [0.28, 1.46, -0.3], rk: [-0.1, 0.93, 0.3], face: [-0.76, -0.2, 0.55], lt: 0, lh: [0.14, 1.9, 0.32], re: [0.3, -0.8, -0.9] },
    ], shift(smash, 1.9), [at(2.75, SQUARE, UPRIGHT, { re: [0.55, -1, -0.45] }), at(3.1, SQUARE, UPRIGHT, { re: [0.55, -1, -0.45] })]),
    ball: [{ t: 0.1, at: [-0.6, 0.9, 15.6], g: 1 }, { t: 1.9, at: 'racket', g: 1.2 }, { t: 2.45, at: [-2.4, 0.033, 11.4] }, { t: 2.95, at: [-3.8, 1.6, 17.4] }],
    cues: [{ t: 0.4, text: 'Hoher Ball: rechts zuerst zurück' }, { t: 0.72, text: 'Seitlich, linke Hand zeigt zum Ball' }, { t: 0.95, text: 'Seitlich mit Kreuzschritten zurück' }, { t: 1.56, text: 'Stabil, Schläger an der Schulter' }, { t: 1.9, text: 'Vor und über dem Kopf treffen' }, { t: 2.4, text: 'Sofort zurück ans Netz' }],
    wrong: {
      title: 'Frontal rückwärts', why: 'Rückwärts mit Brust zum Netz ist langsam und sturzgefährlich. Du lehnst dich zurück, der Ball fällt hinter den Kopf, keine Kraft.', T: 3.1,
      keys: seq(3.1, {
        r: [[0.28, 0.02, 12], [[0.4, 0.58, 0.24, -0.34, 10, 0.06, 20], [0.76, 0.94, 0.24, -0.76, 10, 0.06, 20], [1.12, 1.3, 0.24, -1.14, 12, 0.06, 20], [1.48, 1.68, 0.26, -1.5, 16, 0.06, 6], [2.2, 2.46, 0.24, -1.92, 14, 0.07]]],
        l: [[-0.28, 0.02, -12], [[0.58, 0.76, -0.22, -0.52, -8, 0.06, 20], [0.94, 1.12, -0.22, -0.94, -8, 0.06, 20], [1.3, 1.48, -0.22, -1.28, -8, 0.06, 6], [1.98, 2.2, -0.24, -1.8, -8, 0.08]]],
      }, [
        { t: 0, pel: [0, 0.86, 0] }, { t: 0.35, pel: [0, 0.86, -0.02] }, { t: 0.76, pel: [0, 0.88, -0.5] }, { t: 1.12, pel: [0, 0.88, -0.92] }, { t: 1.48, pel: [0, 0.88, -1.3] }, { t: 1.7, pel: [0, 0.87, -1.42] }, { t: 1.95, pel: [0, 0.9, -1.54] }, { t: 2.2, pel: [0, 0.88, -1.72] }, { t: 2.5, pel: [0, 0.86, -1.84] }, { t: 3.1, pel: [0, 0.86, -1.84] },
      ], [
        at(0, SQUARE, UPRIGHT), at(0.35, SQUARE, UPRIGHT),
        { t: 0.8, hipYaw: 4, hipPitch: 2, chYaw: 6, chPitch: -4, chRoll: 0, rh: [0.3, 1.12, 0.3], rk: [0.0, 0.85, 0.5], face: [-0.9, 0.1, 0.1], lt: 0, lh: [-0.3, 1.1, 0.28], re: [0.7, -0.7, -0.3] },
        { t: 1.2, hipYaw: 6, hipPitch: -5, chYaw: 10, chPitch: -12, rh: [0.36, 1.22, 0.16], rk: [0.05, 0.9, 0.35], face: [-0.8, 0, 0.5], lt: 0, lh: [-0.36, 1.12, 0.2], re: [0.7, -0.6, -0.4] },
        { t: 1.66, hipYaw: 8, hipPitch: -7, chYaw: 20, chPitch: -17, chRoll: 2, rh: [0.36, 1.52, -0.12], rk: [0.1, 0.7, -0.6], face: [-0.6, -0.6, -0.5], lt: 0, lh: [-0.4, 1.24, 0.16], re: [0.9, -0.1, -0.1] },
        { t: 1.8, hipYaw: 7, chYaw: 16, chPitch: -18, rh: [0.36, 1.68, -0.2], rk: [0.3, -0.2, -0.92], face: [-0.5, -0.8, 0.0], lh: [-0.42, 1.2, 0.14] },
        { t: 1.9, hipYaw: 4, hipPitch: -7, chYaw: 8, chPitch: -17, chRoll: -5, rh: [0.24, 1.9, -0.2], rk: [0.05, 0.96, -0.24], face: [-0.1, 0.3, 0.95], lh: [-0.42, 1.12, 0.12] },
        { t: 1.97, hipYaw: 2, chYaw: 0, chPitch: -9, rh: [0.2, 1.84, 0.16], rk: [-0.1, 0.5, 0.85], face: [0.1, -0.65, 0.7], lh: [-0.42, 1.06, 0.1] },
        { t: 2.2, hipYaw: -2, hipPitch: 4, chYaw: -10, chPitch: 4, chRoll: 0, rh: [0.06, 1.36, 0.5], rk: [-0.4, 0.1, 0.9], face: [-0.2, -0.95, 0.0], lh: [-0.4, 1.0, 0.1] },
        at(2.75, SQUARE, UPRIGHT, { re: [0.55, -1, -0.45] }), at(3.1, SQUARE, UPRIGHT, { re: [0.55, -1, -0.45] }),
      ]),
      ball: [{ t: 0.1, at: [-0.6, 0.9, 15.6], g: 1 }, { t: 1.9, at: 'racket', g: 1 }, { t: 3, at: [1.2, 3, 15.5] }],
      cues: [{ t: 0.8, text: 'Brust bleibt zum Netz' }, { t: 1.5, text: 'Rückwärts trippeln: Sturzgefahr' }, { t: 1.9, text: 'Ball hinterm Kopf, nur noch löffeln' }],
    },
  })

  // Forehand drive on the run-up (from the core forehand, a little shorter), contact at t = 0.
  const drive = [
    { t: -0.72, hipYaw: 20, hipPitch: 14, chYaw: 42, chPitch: 18, rh: [0.3, 1.08, 0.28], rk: [0.1, 0.88, 0.34], face: [0.55, -0.35, 0.6], lt: 0.9, lh: [0.05, 1.1, 0.4] },
    { t: -0.36, hipYaw: 50, hipPitch: 12, chYaw: 94, chPitch: 10, rh: [0.42, 1.22, -0.22], rk: [0.14, 0.76, -0.6], face: [0.92, -0.25, -0.02], lt: 0, lh: [0.48, 1.16, 0.44] },
    { t: -0.16, hipYaw: 36, chYaw: 80, chPitch: 10, rh: [0.52, 0.94, -0.18], rk: [0.32, -0.28, -0.88], face: [0.8, -0.5, 0.35], lh: [0.42, 1.12, 0.48] },
    { t: -0.07, hipYaw: 20, chYaw: 48, chPitch: 9, rh: [0.54, 0.88, 0.12], rk: [0.72, -0.36, -0.55], face: [0.62, -0.1, 0.78], lh: [0.16, 1.14, 0.42] },
    { t: 0, hipYaw: 10, chYaw: 18, chPitch: 9, rh: [0.44, 0.99, 0.4], rk: [0.95, -0.14, 0.18], face: [-0.1, 0.02, 0.98], lh: [-0.02, 1.14, 0.36] },
    { t: 0.09, hipYaw: 0, chYaw: -6, chPitch: 9, rh: [0.24, 1.17, 0.6], rk: [0.62, 0.52, 0.58], face: [-0.72, 0.08, 0.68], lh: [-0.18, 1.16, 0.3] },
    { t: 0.24, hipYaw: -14, chYaw: -38, chPitch: 8, rh: [-0.1, 1.36, 0.42], rk: [-0.5, 0.66, 0.36], face: [-0.7, -0.6, -0.3], lh: [-0.36, 1.14, 0.2] },
  ]
  const run = (t, s, yaw) => ({ t, hipYaw: 8 * s, hipPitch: 16, chYaw: yaw == null ? -7 * s : yaw, chPitch: 20, chRoll: 0, rh: [0.18, 1.06, 0.36 + 0.03 * s], rk: [-0.28, 0.72, 0.62], face: [-0.88, 0.2, -0.4], lt: 0.85, lh: [-0.14, 1.08, 0.38 - 0.03 * s] })
  M.push({
    id: 'nt-approach', group: 'net', level: 5, title: 'Netzangriff', summary: 'Lang spielen, vorlaufen, beim Gegnerschlag Split-Step, dann Volley.', T: 5.1, place: [0.4, 9], poster: 3.95, jump: true, trail: [1.1, 1.8], lessons: ['l5-approach'],
    views: { front: { dist: 5.6, az: 148 }, side: { dist: 5.6 } },
    keys: seq(5.1, {
      r: [[0.28, 0.02, 12], [[0.06, 0.22, 0.34, 0.06, 14, 0.04, 10], [0.4, 0.62, 0.34, 0.42, 30, 0.08], [0.84, 1.06, 0.4, 0.98, 64, 0.08], [1.42, 34], [1.52, 1.82, 0.28, 2.24, 10, 0.16], [2.03, 2.3, 0.16, 3.66, 4, 0.18], [2.56, 2.8, 0.2, 4.72, 6, 0.14], [2.94, 3.12, 0.38, 5.0, 14, 0.05, 10], [3.36, 3.5, 0.48, 5.06, 46, 0.05], [3.86, 24], [4.5, 4.74, 0.34, 5.36, 14, 0.07]]],
      l: [[-0.28, 0.02, -12], [[0.06, 0.24, -0.28, 0.06, -8, 0.04, 10], [0.22, 0.42, -0.1, 0.36, 6, 0.06], [0.62, 0.85, 0.02, 0.86, 26, 0.08], [1.16, 1.38, 0.06, 1.55, 24, 0.08, 0], [1.76, 2.06, -0.06, 2.98, 0, 0.18], [2.28, 2.56, -0.12, 4.3, -2, 0.18], [2.83, 3.12, -0.34, 5.0, -14, 0.06, 10], [3.66, 3.94, 0.06, 5.66, 18, 0.09, 0], [4.72, 4.95, -0.3, 5.38, -12, 0.07]]],
    }, [
      { t: 0, pel: [0, 0.84, 0] }, { t: 0.14, pel: [0, 0.87, 0.03] }, { t: 0.26, pel: [0, 0.8, 0.1] }, { t: 0.62, pel: [0.1, 0.86, 0.46] }, { t: 0.85, pel: [0.16, 0.84, 0.76] }, { t: 1.1, pel: [0.2, 0.8, 1.0] }, { t: 1.3, pel: [0.2, 0.8, 1.14] }, { t: 1.45, pel: [0.18, 0.85, 1.32] }, { t: 1.6, pel: [0.15, 0.88, 1.56] }, { t: 1.84, pel: [0.12, 0.88, 2.06] }, { t: 1.96, pel: [0.1, 0.86, 2.38] }, { t: 2.2, pel: [0.06, 0.87, 3.04] }, { t: 2.45, pel: [0.04, 0.88, 3.78] }, { t: 2.7, pel: [0.02, 0.87, 4.4] }, { t: 2.92, pel: [0.03, 0.85, 4.78] }, { t: 3.04, pel: [0.02, 0.86, 4.92] }, { t: 3.2, pel: [0.02, 0.77, 5.0] }, { t: 3.45, pel: [0.1, 0.79, 5.04] }, { t: 3.7, pel: [0.15, 0.8, 5.12] }, { t: 3.93, pel: [0.14, 0.79, 5.34] }, { t: 4.08, pel: [0.13, 0.78, 5.4] }, { t: 4.4, pel: [0.13, 0.79, 5.4] }, { t: 4.85, pel: [0.02, 0.83, 5.34] }, { t: 5.1, pel: [0.02, 0.84, 5.32] },
    ], [at(0, SQUARE, READY), at(0.28, SQUARE, READY)], shift(drive, 1.45), [run(1.96, -1), run(2.2, 1), run(2.45, -1), run(2.7, 1), at(3.0, SQUARE, UPRIGHT), at(3.22, SQUARE, UPRIGHT)], shift(fhVolley, 3.93), [at(4.85, SQUARE, UPRIGHT), at(5.1, SQUARE, UPRIGHT)]),
    ball: [{ t: 0.05, at: [-1.4, 1, 20.6], g: 1 }, { t: 0.98, at: [0.6, 0.033, 5.2], g: 1.1 }, { t: 1.45, at: 'racket', g: 1.5 }, { t: 2.5, at: [1.8, 0.033, 18.4], g: 1.1 }, { t: 2.96, at: [2.1, 1, 21.2], g: 1 }, { t: 3.93, at: 'racket', g: 0.9 }, { t: 4.7, at: [-2.4, 0.033, 17.4] }],
    cues: [{ t: 0.5, text: 'Kurzer Ball: nach vorn' }, { t: 1.45, text: 'Lang spielen, kein Gewaltschlag' }, { t: 1.9, text: 'Dem Ball nachlaufen' }, { t: 3.0, text: 'Beim Gegnerschlag Split-Step' }, { t: 3.7, text: 'Schultern drehen, links vor' }, { t: 3.93, text: 'Vorn Volley, dann stoppen' }],
  })

  // Drop shot: the same turn as a forehand, then the head slides under the ball from high to low and stops early.
  M.push({
    id: 'nt-drop', group: 'net', level: 6, title: 'Vorhand-Stopp', summary: 'Wie eine Vorhand antäuschen, dann Fläche öffnen und sanft unter den Ball gleiten.', T: 3.1, place: [1.4, 8], poster: 1.3, jump: true, trail: [0.8, 1.7], lessons: ['l5-drop-shot', 'l7-slice-drop'],
    keys: seq(3.1, {
      r: [[0.28, 0.02, 12], [[0.06, 0.22, 0.34, 0.06, 14, 0.04, 10], [0.36, 0.56, 0.42, 0.1, 64, 0.06], [1.24, 24], [1.85, 2.15, 0.34, 1.16, 14, 0.1], [2.5, 2.74, 0.34, 1.5, 12, 0.07]]],
      l: [[-0.28, 0.02, -12], [[0.06, 0.24, -0.28, 0.06, -8, 0.04, 10], [0.84, 1.1, 0.04, 0.72, 22, 0.08, 0], [2.15, 2.46, -0.22, 1.46, -8, 0.1]]],
    }, [
      { t: 0, pel: [0, 0.84, 0] }, { t: 0.14, pel: [0, 0.87, 0.02] }, { t: 0.26, pel: [0, 0.8, 0.06] }, { t: 0.55, pel: [0.12, 0.83, 0.08] }, { t: 0.85, pel: [0.18, 0.81, 0.1] }, { t: 1.1, pel: [0.18, 0.79, 0.28] }, { t: 1.28, pel: [0.17, 0.78, 0.4] }, { t: 1.5, pel: [0.16, 0.79, 0.46] }, { t: 1.8, pel: [0.14, 0.81, 0.52] }, { t: 2.15, pel: [0.1, 0.84, 0.86] }, { t: 2.46, pel: [0.05, 0.84, 1.24] }, { t: 2.78, pel: [0.05, 0.84, 1.42] }, { t: 3.1, pel: [0.05, 0.84, 1.42] },
    ], [
      at(0, SQUARE, READY), at(0.28, SQUARE, READY),
      { t: 0.39, rk: [-0.12, 0.8, 0.58], face: [-0.8, -0.28, 0.5] },
      { t: 0.5, hipYaw: 26, hipPitch: 13, chYaw: 50, chPitch: 16, rh: [0.32, 1.1, 0.24], rk: [0.12, 0.92, 0.2], face: [0.6, -0.15, 0.7], lt: 0.9, lh: [0.1, 1.1, 0.4] },
      { t: 0.86, hipYaw: 48, hipPitch: 12, chYaw: 90, chPitch: 11, rh: [0.42, 1.28, -0.14], rk: [0.2, 0.86, -0.46], face: [0.93, 0.02, 0.2], lt: 0, lh: [0.46, 1.16, 0.44] },
      { t: 1.06, hipYaw: 42, chYaw: 74, chPitch: 12, rh: [0.5, 1.18, 0.02], rk: [0.55, 0.62, -0.5], face: [0.66, 0.3, 0.66], lh: [0.36, 1.12, 0.46] },
      { t: 1.2, hipYaw: 32, chYaw: 52, chPitch: 13, rh: [0.51, 1.05, 0.22], rk: [0.8, 0.36, -0.22], face: [0.24, 0.42, 0.88], lh: [0.18, 1.1, 0.42] },
      { t: 1.28, hipYaw: 24, chYaw: 36, chPitch: 15, rh: [0.46, 0.93, 0.42], rk: [0.9, 0.16, 0.12], face: [-0.06, 0.5, 0.86], lh: [0.02, 1.1, 0.36] },
      { t: 1.36, hipYaw: 18, chYaw: 27, chPitch: 17, rh: [0.4, 0.87, 0.57], rk: [0.84, 0.16, 0.34], face: [-0.2, 0.68, 0.7], lh: [-0.1, 1.08, 0.32] },
      { t: 1.56, hipYaw: 14, chYaw: 18, chPitch: 17, rh: [0.32, 0.92, 0.62], rk: [0.74, 0.28, 0.5], face: [-0.34, 0.76, 0.55], lh: [-0.18, 1.08, 0.3] },
      { t: 1.85, hipYaw: 12, chYaw: 15, chPitch: 17, rh: [0.31, 0.94, 0.61], rk: [0.72, 0.32, 0.5], face: [-0.36, 0.74, 0.56], lt: 0, lh: [-0.2, 1.08, 0.3] },
      at(2.4, SQUARE, READY), at(3.1, SQUARE, READY),
    ]),
    ball: [{ t: 0.05, at: [-1.6, 1, 18.5], g: 1 }, { t: 0.86, at: [0.7, 0.033, 3.2], g: 1.1 }, { t: 1.28, at: 'racket', g: 0.88 }, { t: 2.42, at: [0.3, 0.033, 9.7], g: 1 }, { t: 2.86, at: [0.24, 0.033, 10.5] }],
    cues: [{ t: 0.24, text: 'Split-Step beim Gegnerschlag' }, { t: 0.86, text: 'Wie Vorhand drehen, kürzer ausholen' }, { t: 1.12, text: 'Fläche offen, von oben nach unten' }, { t: 1.28, text: 'Lockere Hand, unter den Ball gleiten' }, { t: 1.6, text: 'Kurz ausschwingen, übers Netz heben' }, { t: 2.2, text: 'Dann vor für den nächsten Ball' }],
  })

  // Defensive lob on the run: short take-back, open face, lift from under the ball.
  M.push({
    id: 'nt-lob', group: 'net', level: 5, title: 'Vorhand-Lob', summary: 'Hinlaufen, tief gehen, Fläche zum Himmel öffnen, von unten nach vorn oben spielen.', T: 3.6, place: [1.6, 12.6], poster: 1.45, jump: true, lob: true, trail: [0.95, 2], camY: 1.3, lessons: ['l5-lob-defense'],
    views: { front: { dist: 6 }, side: { dist: 6 } },
    keys: seq(3.6, {
      r: [[0.28, 0.02, 12], [[0.06, 0.22, 0.34, 0.02, 24, 0.04, 10], [0.36, 0.58, 0.66, 0.0, 60, 0.07], [0.84, 1.1, 1.3, 0.02, 62, 0.08, 0], [1.38, 22], [2.3, 2.55, 0.98, 0.2, 14, 0.08]]],
      l: [[-0.28, 0.02, -12], [[0.06, 0.24, -0.28, 0.02, 0, 0.04, 10], [0.58, 0.86, 0.72, 0.32, 50, 0.09], [1.1, 1.3, 0.78, 0.46, 30, 0.05, 0], [2.0, 2.28, 0.4, 0.22, -8, 0.08]]],
    }, [
      { t: 0, pel: [0, 0.84, 0] }, { t: 0.14, pel: [0, 0.87, 0] }, { t: 0.26, pel: [0.02, 0.8, 0] }, { t: 0.56, pel: [0.34, 0.84, 0.03] }, { t: 0.84, pel: [0.76, 0.84, 0.1] }, { t: 1.1, pel: [1.02, 0.75, 0.14] }, { t: 1.28, pel: [1.06, 0.7, 0.18] }, { t: 1.42, pel: [1.06, 0.76, 0.23] }, { t: 1.62, pel: [1.04, 0.86, 0.27] }, { t: 1.9, pel: [1.0, 0.88, 0.27] }, { t: 2.3, pel: [0.76, 0.86, 0.22] }, { t: 2.7, pel: [0.68, 0.84, 0.18] }, { t: 3.6, pel: [0.68, 0.84, 0.18] },
    ], [
      at(0, SQUARE, READY), at(0.28, SQUARE, READY),
      { t: 0.46, rk: [-0.12, 0.8, 0.58], face: [-0.8, -0.28, 0.5] },
      { t: 0.66, hipYaw: 40, hipPitch: 14, chYaw: 62, chPitch: 18, rh: [0.34, 1.04, 0.2], rk: [0.3, 0.8, 0.2], face: [0.75, 0.0, 0.6], lt: 0.7, lh: [0.16, 1.06, 0.4] },
      { t: 0.92, hipYaw: 52, hipPitch: 15, chYaw: 84, chPitch: 18, rh: [0.44, 0.96, -0.08], rk: [0.45, 0.4, -0.72], face: [0.82, 0.25, 0.4], lt: 0, lh: [0.46, 1.06, 0.42] },
      { t: 1.18, hipYaw: 44, hipPitch: 18, chYaw: 72, chPitch: 22, rh: [0.5, 0.72, -0.06], rk: [0.5, -0.12, -0.84], face: [0.7, 0.45, 0.45], lh: [0.42, 0.98, 0.46] },
      { t: 1.335, hipYaw: 32, hipPitch: 18, chYaw: 52, chPitch: 20, rh: [0.52, 0.66, 0.18], rk: [0.84, -0.18, -0.36], face: [0.22, 0.62, 0.74], lh: [0.22, 0.98, 0.46] },
      { t: 1.42, hipYaw: 22, hipPitch: 16, chYaw: 32, chPitch: 14, rh: [0.46, 0.8, 0.4], rk: [0.94, -0.08, 0.08], face: [-0.06, 0.66, 0.74], lh: [0.02, 1.02, 0.42] },
      { t: 1.51, hipYaw: 14, chYaw: 16, chPitch: 8, rh: [0.36, 1.12, 0.55], rk: [0.8, 0.32, 0.34], face: [-0.32, 0.82, 0.42], lh: [-0.12, 1.04, 0.34] },
      { t: 1.72, hipYaw: 6, hipPitch: 10, chYaw: 0, chPitch: 4, rh: [0.2, 1.5, 0.5], rk: [0.4, 0.78, 0.4], face: [-0.62, 0.55, -0.45], lh: [-0.24, 1.08, 0.28] },
      { t: 2.0, hipYaw: 2, chYaw: -10, chPitch: 5, rh: [0.06, 1.52, 0.42], rk: [0.05, 0.92, 0.3], face: [-0.78, 0.2, -0.58], lt: 0, lh: [-0.28, 1.1, 0.28] },
      at(2.7, SQUARE, READY), at(3.6, SQUARE, READY),
    ]),
    ball: [{ t: 0.05, at: [-1, 1.2, 23], g: 1 }, { t: 1.02, at: [1.7, 0.033, 3], g: 1.1 }, { t: 1.42, at: 'racket', g: 0.95 }, { t: 3.5, at: [-2.6, 0.033, 22.6] }],
    cues: [{ t: 0.4, text: 'Weit außen: erst hinter den Ball' }, { t: 0.95, text: 'Kurz ausholen, Fläche schon offen' }, { t: 1.25, text: 'In die Knie, Schläger unter den Ball' }, { t: 1.42, text: 'Nach vorn oben schieben, nicht lupfen' }, { t: 1.72, text: 'Hoch ausschwingen, Kopf unten lassen' }, { t: 2.2, text: 'Solange er fliegt: zurück' }],
  })

  // Poach: the server's partner leaves early, crosses on the diagonal and volleys down through the middle.
  M.push({
    id: 'nt-poach', group: 'net', level: 6, title: 'Poaching im Doppel', summary: 'Los, wenn der Rückschläger ausholt, schräg nach vorn und den Cross-Ball abfangen.', T: 2.8, place: [-2.1, 3.4], poster: 1.4, jump: true, trail: [1.0, 1.7], lessons: ['l6-doubles-poach'],
    view: 'back', views: { front: { dist: 5.6, az: 152 }, back: { dist: 6.4, az: 4, el: 18 } },
    props: (K, p) => [p.person(-2, 16.5, 0x8896A2), p.person(4.2, 9.8, 0x8896A2), p.person(5.2, -7.6, 0xF4F6F4, 0)],
    keys: seq(2.8, {
      r: [[0.28, 0.02, 12], [[0.1, 0.26, 0.34, 0.06, 26, 0.045, 10], [0.4, 0.58, 0.74, 0.26, 56, 0.08], [0.92, 1.16, 1.86, 0.62, 48, 0.1], [1.4, 26], [1.52, 1.8, 2.5, 1.12, 24, 0.09], [2.28, 2.5, 2.62, 1.2, 12, 0.06]]],
      l: [[-0.28, 0.02, -12], [[0.1, 0.28, -0.32, 0.06, 0, 0.045, 10], [0.55, 0.9, 1.28, 0.6, 54, 0.11], [1.18, 1.46, 1.86, 1.26, 24, 0.1, 0], [1.98, 2.24, 2.0, 1.22, -8, 0.07]]],
    }, [
      { t: 0, pel: [0, 0.84, 0] }, { t: 0.18, pel: [0, 0.87, 0.02] }, { t: 0.32, pel: [0.03, 0.78, 0.05] }, { t: 0.62, pel: [0.42, 0.81, 0.19] }, { t: 0.92, pel: [1.1, 0.84, 0.46] }, { t: 1.16, pel: [1.56, 0.82, 0.66] }, { t: 1.42, pel: [1.88, 0.79, 0.94] }, { t: 1.58, pel: [2.02, 0.79, 1.02] }, { t: 1.8, pel: [2.16, 0.82, 1.08] }, { t: 2.2, pel: [2.28, 0.83, 1.14] }, { t: 2.8, pel: [2.3, 0.84, 1.14] },
    ], [
      at(0, SQUARE, UPRIGHT), at(0.34, SQUARE, UPRIGHT),
      { t: 0.62, hipYaw: 34, hipPitch: 16, chYaw: 24, chPitch: 22, rh: [0.24, 1.1, 0.38], rk: [-0.02, 0.86, 0.46], face: [-0.8, -0.1, 0.3], lt: 0.8, lh: [-0.02, 1.12, 0.42] },
      { t: 0.92, hipYaw: 44, hipPitch: 16, chYaw: 40, chPitch: 20, rh: [0.38, 1.13, 0.3], rk: [0.26, 0.92, 0.2], face: [0.0, -0.2, 0.96], lt: 0, lh: [0.06, 1.14, 0.46] },
    ], shift(fhVolley.slice(2), 1.42), [at(2.3, SQUARE, UPRIGHT), at(2.8, SQUARE, UPRIGHT)]),
    ball: [{ t: 0.06, at: [-1.0, 0.033, 9.6], g: 1 }, { t: 0.56, at: [-1.8, 1, 16], g: 1 }, { t: 1.42, at: 'racket', g: 1 }, { t: 1.95, at: [2.9, 0.033, 10.2] }],
    cues: [{ t: 0.26, text: 'Partner schlägt auf: Split-Step' }, { t: 0.45, text: 'Gegner holt aus: sofort los' }, { t: 0.8, text: 'Schräg nach vorn, nicht quer' }, { t: 1.42, text: 'Vorn blocken, nicht schwingen' }, { t: 1.95, text: 'In die Mitte oder vor die Füße' }, { t: 2.3, text: 'Drüben bleiben, Partner deckt die andere Seite' }],
  })

  // Wall rally: three identical cycles of 1.8 s, so the loop has no seam. Ball leaves the wall at t = 0, contact at 1.05.
  const WALL = 6.6, P = 1.8
  const rally = [
    at(0, SQUARE, READY),
    { t: 0.24, hipYaw: 18, hipPitch: 14, chYaw: 34, chPitch: 18, rh: [0.28, 1.04, 0.3], rk: [0.06, 0.84, 0.46], face: [0.45, -0.35, 0.65], lt: 0.9, lh: [0.04, 1.08, 0.4] },
    { t: 0.66, hipYaw: 44, hipPitch: 12, chYaw: 80, chPitch: 11, rh: [0.42, 1.14, -0.12], rk: [0.2, 0.74, -0.62], face: [0.9, -0.25, 0.1], lt: 0, lh: [0.42, 1.14, 0.46] },
    { t: 0.86, hipYaw: 32, chYaw: 66, chPitch: 11, rh: [0.5, 0.88, -0.1], rk: [0.36, -0.3, -0.86], face: [0.78, -0.45, 0.4], lh: [0.34, 1.1, 0.46] },
    { t: 0.97, hipYaw: 16, chYaw: 40, chPitch: 10, rh: [0.53, 0.84, 0.15], rk: [0.75, -0.36, -0.5], face: [0.55, 0.0, 0.82], lh: [0.12, 1.12, 0.42] },
    { t: 1.05, hipYaw: 4, chYaw: 16, chPitch: 10, rh: [0.45, 0.95, 0.4], rk: [0.95, -0.14, 0.18], face: [-0.16, 0.14, 0.97], lh: [-0.04, 1.12, 0.36] },
    { t: 1.15, hipYaw: -5, chYaw: -6, chPitch: 10, rh: [0.26, 1.14, 0.58], rk: [0.62, 0.52, 0.58], face: [-0.7, 0.14, 0.68], lh: [-0.18, 1.12, 0.32] },
    { t: 1.34, hipYaw: -14, chYaw: -30, chPitch: 10, rh: [-0.04, 1.3, 0.46], rk: [-0.4, 0.74, 0.4], face: [-0.8, -0.5, -0.2], lt: 0.2, lh: [-0.3, 1.14, 0.26] },
    at(1.62, SQUARE, READY),
  ]
  const spots = [0, 0.16, -0.08, 0] // where each ball asks the player to stand, a little left or right
  const wallFeet = { r: [], l: [] }, wallPel = [], wallBody = [], wallBall = [{ t: 0, at: [0.35, 1.35, WALL - 0.04], g: 1 }]
  for (let i = 0; i < 3; i++) {
    const o = i * P, a = spots[i], b = spots[(i + 1) % 3], x = i === 2 ? 0 : b
    // Little adjusting steps: open the right foot, settle, come back to square.
    wallFeet.r.push([o + 0.2, o + 0.4, 0.42 + a, 0, 54, 0.05], [o + 0.98, 26], [o + 1.4, o + 1.6, 0.3 + x, 0.04, 14, 0.05])
    wallFeet.l.push([o + 0.42, o + 0.6, -0.22 + a, 0.24, 14, 0.05], [o + 1.6, o + 1.78, -0.28 + x, 0.04, -10, 0.05])
    wallPel.push({ t: o, pel: [a, 0.82, 0.02] }, { t: o + 0.3, pel: [a + 0.05, 0.82, 0.03] }, { t: o + 0.66, pel: [a + 0.13, 0.81, 0.02] }, { t: o + 0.88, pel: [a + 0.13, 0.8, 0.05] }, { t: o + 1.05, pel: [a + 0.09, 0.85, 0.1] }, { t: o + 1.34, pel: [a + 0.04, 0.87, 0.12] }, { t: o + 1.62, pel: [x, 0.84, 0.05] })
    wallBody.push(...shift(rally, o))
    wallBall.push({ t: o + 0.5, at: [0.62 + a, 0.033, 2.75], g: 1.05 }, { t: o + 1.05, at: 'racket', g: 1.3 }, { t: o + P, at: [0.35 + b, 1.35, WALL - 0.04], g: 1 })
  }
  wallPel.push({ t: 3 * P, pel: [0, 0.82, 0.02] }); wallBody.push(at(3 * P, SQUARE, READY))
  M.push({
    id: 'dr-wall', group: 'drill', level: 1, title: 'Vorhand gegen die Wand', summary: 'Etwa 6 m vor der Wand, sanft und hoch. Ein oder zwei Aufsprünge sind okay; Hauptsache viele am Stück.', T: 3 * P, place: 'baseline', scene: 'plain', net: false, poster: 1.05, trail: [0.5, 1.5], lessons: ['l1-wall-first', 'practice-wall'],
    view: 'back', views: { front: { dist: 5.2, az: 125 }, side: { dist: 9, az: 66, el: 10 }, back: { dist: 6.5, az: 30, el: 13 } },
    props: (K, p) => [p.wall(WALL)],
    keys: seq(3 * P, { r: [[0.3, 0.04, 14], wallFeet.r], l: [[-0.28, 0.04, -10], wallFeet.l] }, wallPel, wallBody),
    ball: wallBall,
    cues: [{ t: 0.24, text: 'Ball prallt ab, sofort drehen' }, { t: 0.66, text: 'Kurz ausholen, Aufsprung abwarten' }, { t: 1.05, text: '30–40 % Kraft, über die weiße Linie' }, { t: 1.62, text: 'Schläger vorn, bevor er die Wand trifft' }, { t: 2.1, text: 'Kleine Schritte, nicht nur strecken' }, { t: 3.9, text: 'Zu spät? Schritt zurück oder sanfter' }],
  })

  // Self-feed: side-on, racket already back, the left hand lets the ball fall.
  const SIDE = { hipYaw: 52, hipPitch: 10, chYaw: 72, chPitch: 14, chRoll: 0, rh: [0.42, 1.08, -0.16], rk: [0.2, 0.7, -0.66], face: [0.92, -0.2, 0.1], lt: 0 }
  M.push({
    id: 'dr-self-feed', group: 'drill', level: 1, title: 'Vorhand mit Selbstzuspiel', summary: 'Seitlich stehen, Schläger hinten, Ball mit links fallen lassen, nach dem Aufsprung schlagen.', T: 3.6, place: 'service', poster: 1.9, trail: [1.45, 2.5], lessons: ['l2-forehand-basic', 'l1-feed-partner'],
    props: (K, p) => [p.basket(-0.75, 0.15), p.target(-0.6, 13.2, 1.6, 1.6)],
    keys: seq(3.6, {
      r: [[0.26, -0.14, 78], [[1.84, 32], [2.2, 44]]],
      l: [[0.02, 0.42, 34], [[1.9, 0], [3.3, 4]]],
    }, [
      { t: 0, pel: [0.12, 0.87, 0.08] }, { t: 0.55, pel: [0.12, 0.87, 0.08] }, { t: 0.95, pel: [0.12, 0.86, 0.06] }, { t: 1.4, pel: [0.13, 0.82, 0.04] }, { t: 1.68, pel: [0.12, 0.81, 0.08] }, { t: 1.86, pel: [0.1, 0.84, 0.17] }, { t: 2.1, pel: [0.07, 0.87, 0.23] }, { t: 2.6, pel: [0.07, 0.88, 0.23] }, { t: 3.3, pel: [0.12, 0.87, 0.1] }, { t: 3.6, pel: [0.12, 0.87, 0.08] },
    ], [
      at(0, SIDE, { lh: [0.42, 1.02, 0.44] }), at(0.4, SIDE, { lh: [0.42, 1.0, 0.44] }), at(0.68, SIDE, { lh: [0.46, 1.1, 0.46] }), at(0.84, SIDE, { lh: [0.47, 1.2, 0.47] }),
      { t: 1.4, hipYaw: 52, hipPitch: 12, chYaw: 82, chPitch: 14, rh: [0.44, 1.1, -0.24], rk: [0.2, 0.62, -0.75], face: [0.92, -0.25, 0.02], lt: 0, lh: [0.46, 1.1, 0.44] },
      { t: 1.68, hipYaw: 38, hipPitch: 13, chYaw: 74, chPitch: 14, rh: [0.52, 0.78, -0.16], rk: [0.34, -0.26, -0.9], face: [0.8, -0.45, 0.38], lh: [0.38, 1.06, 0.46] },
      { t: 1.78, hipYaw: 22, chYaw: 46, chPitch: 13, rh: [0.54, 0.7, 0.1], rk: [0.74, -0.34, -0.55], face: [0.6, 0.0, 0.8], lh: [0.14, 1.08, 0.42] },
      { t: 1.86, hipYaw: 8, hipPitch: 13, chYaw: 18, chPitch: 13, rh: [0.45, 0.82, 0.4], rk: [0.95, -0.14, 0.18], face: [-0.16, 0.18, 0.96], lh: [-0.02, 1.08, 0.36] },
      { t: 1.96, hipYaw: -4, chYaw: -8, chPitch: 11, rh: [0.25, 1.06, 0.6], rk: [0.62, 0.52, 0.58], face: [-0.72, 0.12, 0.68], lh: [-0.18, 1.12, 0.32] },
      { t: 2.12, hipYaw: -16, hipPitch: 11, chYaw: -40, chPitch: 8, rh: [-0.1, 1.34, 0.44], rk: [-0.52, 0.64, 0.34], face: [-0.7, -0.6, -0.3], lh: [-0.34, 1.16, 0.22] },
      { t: 2.3, hipYaw: -20, chYaw: -50, chPitch: 7, rh: [-0.25, 1.42, 0.27], rk: [-0.72, 0.1, -0.68], face: [-0.35, -0.86, 0.25], lh: [-0.38, 1.18, 0.2] },
      { t: 2.6, hipYaw: -18, chYaw: -46, chPitch: 8, rh: [-0.24, 1.4, 0.28], rk: [-0.72, 0.12, -0.66], face: [-0.35, -0.86, 0.25], lt: 0, lh: [-0.38, 1.16, 0.2] },
      { t: 2.95, hipYaw: 12, chYaw: 10, chPitch: 12, rh: [0.14, 1.12, 0.4], rk: [-0.1, 0.84, 0.5], face: [-0.7, 0.1, 0.1], lh: [-0.02, 1.06, 0.4] },
      at(3.45, SIDE, { lh: [0.42, 1.0, 0.44] }), at(3.6, SIDE, { lh: [0.42, 1.02, 0.44] }),
    ]),
    ball: [{ t: 0, at: 'left', hold: true }, { t: 0.84, at: 'left', g: 1 }, { t: 1.44, at: [0.82, 0.033, 0.62], g: 1 }, { t: 1.86, at: 'racket', g: 1.3 }, { t: 2.95, at: [-0.6, 0.033, 13.2] }],
    cues: [{ t: 0, text: 'Seitlich, Schläger schon hinten' }, { t: 0.6, text: 'Linke Hand vor linken Fuß, fallen lassen' }, { t: 1.44, text: 'Ball fällt, Aufsprung abwarten' }, { t: 1.86, text: 'Fast hüfthoch, vorn schlagen' }, { t: 2.3, text: 'Zur linken Schulter, dann schauen' }],
  })
})()
