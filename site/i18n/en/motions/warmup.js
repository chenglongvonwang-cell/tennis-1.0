/* 底线 · warm-up before play and static stretches after. Author space: x right, y up, z forward, metres, degrees.
   Doses are deliberately small: dynamic moves 6–8 per side, growing from small to large; static holds 20–30 s per side, only after play. */
;(function () {
  'use strict'
  const M = (window.TN_MOTIONS = window.TN_MOTIONS || [])
  const sin = d => Math.sin(d * Math.PI / 180), cos = d => Math.cos(d * Math.PI / 180)
  const lerp = (a, b, k) => a + (b - a) * k, r3 = x => +x.toFixed(3)
  // Standing at ease, empty hands. rk points forward so the hidden racket never crosses the body in the checks.
  const STAND = { pel: [0, 0.965, 0], hipYaw: 0, hipPitch: 2, hipRoll: 0, chYaw: 0, chPitch: 4, chRoll: 0, rh: [0.25, 0.9, 0.05], lh: [-0.25, 0.9, 0.05], rk: [0, 0.3, 1], face: [-1, 0, 0], lt: 0, lg: 0, re: [0.35, -0.2, -1], le: [-0.35, -0.2, -1], rf: [0.12, 0.08, 6, 0, 0], lf: [-0.12, 0.08, -6, 0, 0], rkn: [0, 0, 0], lkn: [0, 0, 0] }
  const BARE = { group: 'warmup', noRacket: true, scene: 'plain', net: false, level: null, lessons: ['fitness-warmup'] }
  const COOL = ['fitness-recovery', 'fitness-flexibility']
  const add = o => M.push(Object.assign({}, BARE, o))
  // Same key for the other side of the body.
  const flip = a => a && [-a[0], ...a.slice(1)], flipFoot = f => f && [-f[0], f[1], -f[2], f[3], f[4]]
  const other = (k, dt) => {
    const o = { t: r3(k.t + dt) }
    for (const n in k) { if (n === 't') continue; o[n] = /Yaw|Roll/.test(n) ? -k[n] : k[n] }
    const swap = (a, b, f) => { delete o[a]; delete o[b]; if (k[b]) o[a] = f(k[b]); if (k[a]) o[b] = f(k[a]) }
    swap('rh', 'lh', flip); swap('re', 'le', flip); swap('rkn', 'lkn', flip); swap('rf', 'lf', flipFoot); if (k.pel) o.pel = flip(k.pel)
    return o
  }
  // A foot given by where its ankle is: [x, ankle z, ankle y, heel pitch (+ heel up, − toes up), yaw].
  const foot = (x, az, ay, h = 0, yaw = 0) => [x, r3(az + 0.13 * cos(h)), yaw, r3(ay - 0.06 * cos(h) - 0.13 * sin(h) - 0.02), h]

  /* ── 1 前后摆腿 ── */
  // a > 0 swings the right leg forward. The foot stays square to the shin, the trunk barely moves.
  const swing = (t, a, bad) => {
    const f = Math.max(0, a), b = Math.max(0, -a), L = 0.832 + 0.012 * Math.min(1, f / 30) - 0.03 * Math.min(1, b / 25)
    const hp = bad ? 2 - f * 0.22 + b * 0.5 : 2 + b * 0.22, cp = bad ? 4 - f * 0.42 + b * 0.2 : 4 + b * 0.3 - f * 0.04
    const pz = bad ? -f * 0.0012 : 0, hy = 0.921, hz = pz - 0.04 * sin(hp)
    return {
      t: r3(t), pel: [-0.04, bad ? 0.96 + f * 0.0006 : 0.96, pz], hipPitch: hp, chPitch: cp, chYaw: -a * 0.18, hipYaw: -a * 0.05,
      rf: foot(0.06, hz + L * sin(a), hy - L * cos(a), -a * 0.8), lf: [-0.1, 0.08, -4, 0, bad ? f * 0.3 : 0],
      rh: [0.27 + 0.03 * Math.abs(a) / 50, 0.9 + 0.1 * Math.abs(a) / 55, 0.05 - 0.34 * a / 55], lh: [-0.41, 1.12, 0.03 - pz],
    }
  }
  const swings = (t0, per, F, Bk, bad) => {
    const ks = [], n = F.length
    for (let i = 1; i <= n * 12; i++) { const j = Math.min(n - 1, Math.floor((i - 0.5) / 12)), s = sin(i * 30); ks.push(swing(t0 + per * i / 12, s > 0 ? s * F[j] : s * Bk[j], bad)) }
    return ks
  }
  const post = (K, p) => [p.rod([-0.5, 0, 0.03], [-0.5, 1.07, 0.03], 0.035, 0x55606A), p.add(K.ball(0.042, 0x55606A), -0.5, 0.03, 1.07), p.add(K.box(0.16, 0.012, 0.16, 0x3C4650), -0.5, 0.03, 0.006)]
  const SWING0 = Object.assign({}, STAND, { re: [0.5, -1, -0.4], le: [-1, -0.6, -0.3] }, swing(0, 0))
  add({
    id: 'wu-leg-swing', title: 'Front-to-back leg swings', summary: 'Hold a net post or wall and swing the outside leg like a pendulum, small to big. 6–8 per leg, no yanking; if the hamstring tightens, go smaller; stop if it hurts.',
    T: 6.6, place: 'baseline', poster: 3.43, view: 'side', camY: 0.92, views: { front: { dist: 5 }, side: { dist: 4.8 } },
    start: SWING0, props: post,
    keys: [{ t: 0 }, swing(0.5, 0), ...swings(0.5, 1.3, [22, 38, 52, 52], [14, 20, 26, 26]), swing(6.1, 0), { ...swing(6.6, 0) }],
    cues: [{ t: 0, text: 'Side to post, hold lightly, stand tall' }, { t: 0.6, text: 'Relax outer leg, small swings first' }, { t: 2.0, text: 'A bit higher each time, torso still' }, { t: 3.3, text: 'Front to waist height, squeeze glutes back' }, { t: 5.9, text: 'After 6–8, turn and switch legs' }],
    wrong: {
      title: 'Kicking hard with your back', why: 'You kick as high as possible from the start, lean back and rise onto your toes. Your back does the swinging and cold muscles get yanked.', T: 4.2,
      keys: [{ t: 0 }, swing(0.3, 0, true), ...swings(0.3, 0.85, [84, 88, 88, 88], [34, 36, 36, 36], true), swing(4.0, 0, true), swing(4.2, 0, true)],
      cues: [{ t: 0.3, text: 'Maximum height on the first swing' }, { t: 1.2, text: 'Leaning back, back helps swing' }, { t: 2.2, text: 'Standing on toes, wobbling' }],
    },
  })

  /* ── 2 侧弓步 ── */
  const clasp = (y, z, x = 0) => ({ rh: [x + 0.045, y, z], lh: [x - 0.045, y, z] })
  const WIDE = { pel: [0, 0.885, 0], hipPitch: 4, chPitch: 6, hipRoll: 0, chRoll: 0, rf: [0.42, 0.08, 14, 0, 0], lf: [-0.42, 0.08, -14, 0, 0], rkn: [0, 0, 0], lkn: [0, 0, 0], ...clasp(1.26, 0.3) }
  const SIDE = [
    { t: 0.5, pel: [0.1, 0.86, -0.04], hipPitch: 12, chPitch: 14, ...clasp(1.22, 0.36) },
    { t: 1.0, pel: [0.25, 0.7, -0.19], hipPitch: 34, chPitch: 31, hipRoll: 3, chRoll: 2, ...clasp(1.07, 0.5) },
    { t: 1.6, pel: [0.26, 0.69, -0.2], hipPitch: 35, chPitch: 31, hipRoll: 3, chRoll: 2, ...clasp(1.06, 0.5) },
    { t: 2.1, pel: [0.1, 0.84, -0.06], hipPitch: 14, chPitch: 15, hipRoll: 0, chRoll: 0, ...clasp(1.2, 0.38) },
    { t: 2.5, ...WIDE },
  ]
  add({
    id: 'wu-side-lunge', title: 'Side lunge', summary: 'Wide stance, sit back to one side with the other leg straight, then switch. 6–8 per side, as deep as suits you; stop if knee or inner thigh hurts.',
    T: 5.2, place: 'baseline', poster: 1.3, camY: 0.82, views: { front: { az: 168, dist: 5.2 }, side: { dist: 5 } },
    start: Object.assign({}, STAND, { re: [1, -0.7, 0.1], le: [-1, -0.7, 0.1] }, WIDE),
    keys: [{ t: 0 }, ...SIDE, ...SIDE.map(k => other(k, 2.5)), { t: 5.2 }],
    cues: [{ t: 0, text: 'Feet twice shoulder width, toes slightly out' }, { t: 0.5, text: 'Sit back, shift weight to right' }, { t: 1.0, text: 'Right knee over toes, left straight, feet flat' }, { t: 2.1, text: 'Push off right, back to center' }, { t: 3.0, text: 'Now left, chest stays forward' }],
    wrong: {
      title: 'Knee caves in, heel lifts', why: 'You drop straight down instead of sitting back. The bent knee caves in, the heel lifts and your back rounds. The knee takes the load and the inner thigh isn\'t stretched.', T: 3.4,
      keys: [
        { t: 0 },
        { t: 0.5, pel: [0.12, 0.84, 0.02], hipPitch: 8, chPitch: 26, ...clasp(1.1, 0.4) },
        { t: 1.0, pel: [0.24, 0.7, 0.05], hipPitch: 12, chPitch: 54, rf: [0.42, 0.08, 14, 0, 30], rkn: [-1.7, 0, 0], ...clasp(0.82, 0.5) },
        { t: 1.9, pel: [0.25, 0.69, 0.05], hipPitch: 12, chPitch: 56, rf: [0.42, 0.08, 14, 0, 32], rkn: [-1.8, 0, 0], ...clasp(0.8, 0.5) },
        { t: 2.6, pel: [0.1, 0.84, 0.02], hipPitch: 8, chPitch: 24, rf: [0.42, 0.08, 14, 0, 6], rkn: [-0.5, 0, 0], ...clasp(1.1, 0.4) },
        { t: 3.1, ...WIDE }, { t: 3.4 },
      ],
      cues: [{ t: 0.5, text: 'Dropping straight down, hips not back' }, { t: 1.0, text: 'Knee caves, heel comes up' }, { t: 1.9, text: 'Back rounded, head near knee' }],
    },
  })

  /* ── 3 抱膝走 ── */
  // One step for side s (1 = right knee comes up) starting with the pelvis over z. The step ends balanced on the foot that was hugged.
  const hug = (s, z, t0, first) => {
    const U = s > 0 ? 'rf' : 'lf', D = s > 0 ? 'lf' : 'rf', ux = s * 0.1, hands = (y, dz) => ({ rh: [ux * 0.9 + 0.05 + 0.03 * s, y, dz], lh: [ux * 0.9 - 0.05 + 0.03 * s, y, dz] }), side = { rh: [0.25, 0.9, 0.05], lh: [-0.25, 0.9, 0.05] }
    const down = h => [-ux, r3(z + 0.08), -s * 4, 0, h], k = []
    if (first) k.push({ t: r3(t0 + 0.45), pel: [-s * 0.035, 0.965, z], hipPitch: 2, chPitch: 4, [U]: foot(ux, z + 0.1, 0.3, 25), [D]: down(0), ...side })
    k.push(
      { t: r3(t0 + 0.85), pel: [-s * 0.04, 0.965, z], hipPitch: 0, chPitch: 7, [U]: foot(ux, z + 0.26, 0.6, 18), [D]: down(0), ...hands(1.06, 0.4) },
      { t: r3(t0 + 1.2), pel: [-s * 0.04, 0.97, z], hipPitch: -2, chPitch: 3, [U]: foot(ux, z + 0.2, 0.76, 12), [D]: down(0), ...hands(1.075, 0.37) },
      { t: r3(t0 + 1.9), pel: [-s * 0.04, 0.97, z], hipPitch: -2, chPitch: 3, [U]: foot(ux, z + 0.2, 0.77, 12), [D]: down(0), ...hands(1.08, 0.37) },
      { t: r3(t0 + 2.25), pel: [-s * 0.03, 0.96, z + 0.08], hipPitch: 2, chPitch: 4, [U]: foot(ux, z + 0.36, 0.3, -8), [D]: down(6), rh: [0.25, 0.95, 0.2], lh: [-0.25, 0.95, 0.2] },
      { t: r3(t0 + 2.6), pel: [0, 0.95, z + 0.25], [U]: [ux, r3(z + 0.53), s * 4, 0, 0], [D]: down(26), ...side },
      { t: r3(t0 + 3.0), pel: [s * 0.035, 0.965, z + 0.45], [U]: [ux, r3(z + 0.53), s * 4, 0, 0], [D]: foot(-ux, z + 0.17, 0.2, 42), ...side },
    )
    return k
  }
  add({
    id: 'wu-knee-hug', title: 'Knee hug walk', summary: 'Step, hug the knee to your chest 1 second, step on. 6–8 per leg, stay tall; slow down if wobbly, stop if hip or knee hurts.',
    T: 6.6, place: 'baseline', poster: 1.5, camY: 0.95, views: { front: { dist: 5 }, side: { dist: 4.8 } },
    start: Object.assign({}, STAND, { rf: [0.1, 0.08, 4, 0, 0], lf: [-0.1, 0.08, -4, 0, 0], re: [0.7, -1, -0.2], le: [-0.7, -1, -0.2] }),
    keys: [{ t: 0 }, ...hug(1, 0, 0, true), ...hug(-1, 0.45, 2.55), { t: 6.0, pel: [0, 0.965, 0.9], rf: [0.1, 0.98, 4, 0, 0], lf: [-0.1, 0.98, -4, 0, 0] }, { t: 6.6 }],
    cues: [{ t: 0, text: 'Stand tall, eyes ahead' }, { t: 0.45, text: 'Lift right knee, hold the shin' }, { t: 1.2, text: 'Hug to chest, stand tall, 1 second' }, { t: 2.25, text: 'Let go, step forward' }, { t: 3.4, text: 'Now left knee, walk and hug' }],
    wrong: {
      title: 'Rounding down to the knee', why: 'The knee doesn\'t come up; you bend down to it, and the standing leg bends too. Glutes and hip don\'t stretch.', T: 3.6,
      keys: [
        { t: 0 },
        { t: 0.45, pel: [-0.035, 0.95, 0], [`rf`]: foot(0.1, 0.1, 0.26, 25) },
        { t: 0.95, pel: [-0.04, 0.9, -0.05], hipPitch: 16, chPitch: 44, rf: foot(0.1, 0.24, 0.4, 14), rh: [0.17, 0.8, 0.42], lh: [0.07, 0.8, 0.42] },
        { t: 1.3, pel: [-0.04, 0.89, -0.06], hipPitch: 18, chPitch: 50, rf: foot(0.1, 0.22, 0.44, 14), rh: [0.17, 0.82, 0.4], lh: [0.07, 0.82, 0.4] },
        { t: 2.3, pel: [-0.04, 0.89, -0.06], hipPitch: 18, chPitch: 50, rf: foot(0.1, 0.22, 0.44, 14), rh: [0.17, 0.82, 0.4], lh: [0.07, 0.82, 0.4] },
        { t: 2.8, pel: [-0.03, 0.94, -0.02], hipPitch: 6, chPitch: 14, rf: foot(0.1, 0.12, 0.2, 10), rh: [0.25, 0.9, 0.1], lh: [-0.25, 0.9, 0.1] },
        { t: 3.2, pel: [0, 0.965, 0], hipPitch: 2, chPitch: 4, rf: [0.1, 0.08, 4, 0, 0], rh: [0.25, 0.9, 0.05], lh: [-0.25, 0.9, 0.05] },
        { t: 3.6 },
      ],
      cues: [{ t: 0.45, text: 'Knee only comes halfway' }, { t: 0.95, text: 'Bending down to meet the knee' }, { t: 1.6, text: 'Rounded back, standing leg bent' }],
    },
  })

  /* ── 4 站立转体 ── */
  // Forearms folded in front of the chest turn with it. The far heel lifts and pivots so the knee is not twisted.
  const twist = (t, a, o = {}) => {
    const k = o.stiff ? 0 : a / 55, R = Math.max(0, -k), L = Math.max(0, k), hy = o.y || 1.3, hand = r => [r3(r * cos(a) + 0.3 * sin(a)), hy, r3(-r * sin(a) + 0.3 * cos(a))]
    return { t: r3(t), pel: [0.02 * k, o.stiff ? 0.965 : 0.94, 0], hipYaw: o.stiff ? 0 : a * 0.42, chYaw: a, hipPitch: 3, chPitch: 5, rh: hand(0.13), lh: hand(-0.13), rf: [0.2, 0.08, 8 - 34 * R, 0, 38 * R], lf: [-0.2, 0.08, -8 + 34 * L, 0, 38 * L] }
  }
  const twists = (t0, half, amps, o) => { const ks = []; let prev = 0; amps.forEach((A, i) => { const to = (i % 2 ? -1 : 1) * A; for (let j = 1; j <= 4; j++) { const u = j / 4, e = (1 - cos(u * 180)) / 2; ks.push(twist(t0 + half * (i + u), lerp(prev, to, e), o)) } prev = to }); return ks }
  add({
    id: 'wu-torso-twist', title: 'Standing trunk rotations', summary: 'Feet planted, turn chest and arms left and right, letting the back heel lift. 6–8 per side, small to big, no whipping; stop if your back hurts.',
    T: 6.4, place: 'baseline', poster: 4.15, camY: 1.0, views: { front: { az: 172, el: 12, dist: 4.8 }, side: { dist: 4.8 } },
    start: Object.assign({}, STAND, { re: [1, -0.35, 0], le: [-1, -0.35, 0] }, twist(0, 0)),
    keys: [{ t: 0 }, twist(0.4, 0), ...twists(0.4, 0.75, [32, 32, 44, 44, 55, 55, 0]), twist(6.4, 0)],
    cues: [{ t: 0, text: 'Shoulder-width, knees soft, forearms at chest' }, { t: 0.5, text: 'Chest right, left heel lifts and turns' }, { t: 1.3, text: 'Now left, shoulders loose, arms follow' }, { t: 2.4, text: 'Bigger each time, same speed' }, { t: 4.0, text: 'Full range, keep breathing, hips turn too' }],
    wrong: {
      title: 'Feet stuck, swinging hard', why: 'Feet glued, knees locked, momentum whips your torso round. Knees and lower back take all the twist, and faster means riskier.', T: 3.6,
      keys: [{ t: 0 }, twist(0.3, 0, { stiff: true }), ...twists(0.3, 0.42, [58, 60, 60, 60, 60, 60, 0], { stiff: true }), twist(3.6, 0, { stiff: true })],
      cues: [{ t: 0.3, text: 'Knees locked, heels stay put' }, { t: 0.9, text: 'Momentum only, faster and faster' }, { t: 1.8, text: 'Hips still, all twist in back' }],
    },
  })

  /* ── 5 手走毛毛虫 ── */
  // u = 0 folded over the feet, u = 1 straight plank. fz = where the balls of the feet are, hz = where the hands are (both world z).
  // The legs pivot over the toes; the trunk pitch is solved so the shoulders sit one arm's length above the hands.
  const worm = (u, fz, hz, L) => {
    const h = 70 * u, an = [fz - 0.13 * cos(h), 0.02 + 0.06 * cos(h) + 0.13 * sin(h)], phi = lerp(-9, 69, u), hip = [an[0] + L * sin(phi), an[1] + L * cos(phi)]
    const at = P => { const hp = P - 18 * (1 - u), cp = P + 26 * (1 - u), pel = [hip[0] + 0.04 * sin(hp), hip[1] + 0.04 * cos(hp)], sh = [pel[0] + 0.14 * sin(hp) + 0.37 * sin(cp), pel[1] + 0.14 * cos(hp) + 0.37 * cos(cp)]; return { hp, cp, pel, d: Math.hypot(sh[0] - hz, sh[1] - 0.045) } }
    let lo = 55, hi = 150; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; at(m).d > 0.6 ? lo = m : hi = m }
    const g = at((lo + hi) / 2)
    return { pel: [0, r3(g.pel[1]), r3(g.pel[0])], hipPitch: r3(g.hp), chPitch: r3(g.cp), heel: h }
  }
  // Alternating stair: two limbs cover D in 8 moves, never more than half a stride apart, together at both ends.
  const STAIR = [[0.14, 0], [0.14, 0.28], [0.42, 0.28], [0.42, 0.56], [0.7, 0.56], [0.7, 0.84], [0.98, 0.84], [0.98, 0.98]], REACH = 0.98, HZ0 = 0.37, FZ0 = 0.08
  const wormKeys = (t0, dt, feet) => {
    const ks = []; let prev = [0, 0]
    STAIR.forEach((cur, i) => {
      for (const half of [0.5, 1]) {
        const a = lerp(prev[0], cur[0], half), b = lerp(prev[1], cur[1], half), mean = (a + b) / 2 / REACH, lift = half === 0.5, mv = i % 2 // mover: 0 = right, 1 = left
        const u = feet ? 1 - mean : mean, fz = feet ? FZ0 + mean * REACH : FZ0, hz = feet ? HZ0 + REACH : HZ0 + mean * REACH
        const w = worm(u, fz, hz, feet ? 0.845 - 0.1 * sin(180 * u) : lerp(0.82, 0.845, u)), pz = w.pel[2]
        const k = { t: r3(t0 + dt * (i + half)), pel: w.pel, hipPitch: w.hipPitch, chPitch: w.chPitch }
        if (feet) {
          k.rh = [0.17, 0.045, r3(hz - pz)]; k.lh = [-0.17, 0.045, r3(hz - pz)]
          k.rf = [0.1, r3(FZ0 + a), 0, lift && mv === 0 ? 0.07 : 0, w.heel]; k.lf = [-0.1, r3(FZ0 + b), 0, lift && mv === 1 ? 0.07 : 0, w.heel]
        } else {
          k.rh = [0.17, lift && mv === 0 ? 0.13 : 0.045, r3(HZ0 + a - pz)]; k.lh = [-0.17, lift && mv === 1 ? 0.13 : 0.045, r3(HZ0 + b - pz)]
          k.rf = [0.1, FZ0, 0, 0, w.heel]; k.lf = [-0.1, FZ0, 0, 0, w.heel]
        }
        ks.push(k)
      }
      prev = cur
    })
    return ks
  }
  const fold = (t, fz, hz, o = {}) => { const w = worm(0, fz, hz, 0.82); return { t, pel: w.pel, hipPitch: w.hipPitch, chPitch: w.chPitch, rh: [0.17, 0.045, r3(hz - w.pel[2])], lh: [-0.17, 0.045, r3(hz - w.pel[2])], rf: [0.1, fz, 0, 0, 0], lf: [-0.1, fz, 0, 0, 0], ...o } }
  const WORM0 = Object.assign({}, STAND, { rf: [0.1, 0.08, 0, 0, 0], lf: [-0.1, 0.08, 0, 0, 0], re: [0.6, -1, -0.5], le: [-0.6, -1, -0.5] })
  add({
    id: 'wu-inchworm', title: 'Inchworm walk', summary: 'Bend, walk your hands out to a plank, then walk your feet to your hands. 4–6 times, soft knees are fine; stop if wrist, shoulder or back hurts.',
    T: 9.6, place: 'baseline', poster: 3.2, view: 'side', camY: 0.78, look: [0, 0.1, 3.4], views: { front: { az: 128, el: 14, dist: 6 }, side: { dist: 5.8 }, back: { dist: 6 } },
    start: WORM0,
    keys: [
      { t: 0 },
      { t: 0.6, pel: [0, 0.93, -0.08], hipPitch: 40, chPitch: 62, rh: [0.2, 0.6, 0.42], lh: [-0.2, 0.6, 0.42] },
      fold(1.2, FZ0, HZ0), fold(1.5, FZ0, HZ0),
      ...wormKeys(1.5, 0.34, false),
      { ...wormKeys(1.5, 0.34, false).pop(), t: 4.9 },
      ...wormKeys(4.9, 0.34, true),
      fold(7.9, FZ0 + REACH, HZ0 + REACH),
      { t: 8.5, pel: [0, 0.93, REACH - 0.08], hipPitch: 40, chPitch: 62, rh: [0.2, 0.6, 0.42], lh: [-0.2, 0.6, 0.42] },
      { t: 9.1, pel: [0, 0.965, REACH], hipPitch: 2, chPitch: 4, rh: [0.25, 0.9, 0.05], lh: [-0.25, 0.9, 0.05] },
      { t: 9.6 },
    ],
    cues: [{ t: 0, text: 'Stand tall, feet close together' }, { t: 0.6, text: 'Bend, hands to floor, soft knees ok' }, { t: 1.5, text: 'Walk hands out, feet stay' }, { t: 4.2, text: 'Plank: shoulders over hands, no sag' }, { t: 4.9, text: 'Hands stay, small steps toward them' }, { t: 8.0, text: 'Roll up slowly, repeat' }],
  })

  /* ── 6 小跳接分腿垫步 ── */
  const RDY = { pel: [0, 0.86, 0], hipYaw: 0, chYaw: 0, hipPitch: 14, chPitch: 22, rh: [0.15, 1.0, 0.32], lh: [-0.15, 1.0, 0.32], rf: [0.22, 0.08, 10, 0, 8], lf: [-0.22, 0.08, -10, 0, 8] }
  const feet = (w, lift, h, yaw = 10) => ({ rf: [w, 0.08, yaw, lift, h], lf: [-w, 0.08, -yaw, lift, h] })
  const hop = t0 => [
    { t: r3(t0), pel: [0, 0.835, 0], ...feet(0.22, 0, 6) },
    { t: r3(t0 + 0.16), pel: [0, 0.9, 0], ...feet(0.22, 0.035, 26) },
    { t: r3(t0 + 0.32), pel: [0, 0.85, 0], ...feet(0.22, 0, 10) },
  ]
  const SPLIT = [
    { t: 1.2, pel: [0, 0.825, 0], hipPitch: 16, chPitch: 24, ...feet(0.22, 0, 6) },
    { t: 1.38, pel: [0, 0.93, 0], hipPitch: 12, chPitch: 20, ...feet(0.27, 0.075, 28) },
    { t: 1.56, pel: [0, 0.82, 0], hipPitch: 16, chPitch: 24, ...feet(0.35, 0, 14, 14) },
    { t: 1.7, pel: [0.03, 0.78, 0], hipPitch: 18, chPitch: 26, ...feet(0.35, 0, 10, 14) },
    { t: 1.76, pel: [0.08, 0.785, 0], rf: [0.36, 0.08, 16, 0.025, 12] },
    { t: 1.9, pel: [0.22, 0.81, 0], hipYaw: 8, chYaw: 12, rf: [0.68, 0.08, 26, 0.07, 6], lf: [-0.35, 0.08, -8, 0, 32] },
    { t: 1.96, lf: [-0.34, 0.08, -6, 0.025, 34] },
    { t: 2.03, rf: [0.935, 0.08, 31, 0.02, 2] },
    { t: 2.08, pel: [0.4, 0.79, 0], hipYaw: 12, chYaw: 16, rf: [0.95, 0.08, 32, 0, 0], lf: [-0.12, 0.08, 0, 0.05, 24] },
    { t: 2.22, pel: [0.5, 0.75, 0], lf: [0.125, 0.08, 4, 0.02, 16] },
    { t: 2.28, pel: [0.52, 0.735, 0], hipYaw: 12, chYaw: 16, hipPitch: 22, chPitch: 30, rf: [0.95, 0.08, 32, 0, 0], lf: [0.14, 0.08, 4, 0, 12] },
    { t: 2.62, pel: [0.52, 0.735, 0], hipYaw: 12, chYaw: 16, hipPitch: 22, chPitch: 30, rf: [0.95, 0.08, 32, 0, 0], lf: [0.14, 0.08, 4, 0, 12] },
    { t: 2.68, lf: [0.13, 0.08, 2, 0.025, 14] },
    { t: 2.84, pel: [0.36, 0.81, 0], hipYaw: 6, chYaw: 8, hipPitch: 16, chPitch: 24, rf: [0.95, 0.08, 28, 0, 24], lf: [-0.06, 0.08, -6, 0.05, 10] },
    { t: 2.9, rf: [0.93, 0.08, 26, 0.025, 26] },
    { t: 2.98, lf: [-0.21, 0.08, -9, 0.02, 9] },
    { t: 3.04, pel: [0.14, 0.84, 0], hipYaw: 0, chYaw: 0, rf: [0.56, 0.08, 16, 0.06, 12], lf: [-0.22, 0.08, -10, 0, 8] },
    { t: 3.2, rf: [0.24, 0.08, 11, 0.02, 9] },
    { t: 3.26, ...RDY },
    { t: 3.4, ...RDY },
  ]
  const marks = (K, p) => [p.target(0, 0.08, 0.9, 0.05, 0xFFFFFF), p.cone(-1.3, 0.9), p.cone(1.3, 0.9)]
  add({
    id: 'wu-split-hop', title: 'Hops into split step', summary: 'Two small hops, land feet apart on the third, push one step sideways, brake, return. 6–8 each side, land softly; stop if calf or Achilles hurts.',
    T: 5.9, place: 'baseline', poster: 2.3, jump: true, props: marks, camY: 0.9, views: { front: { az: 172, el: 10, dist: 5.4 }, side: { dist: 5.2 }, back: { dist: 6 } },
    start: Object.assign({}, STAND, { re: [0.6, -1, -0.4], le: [-0.6, -1, -0.4] }, RDY),
    keys: [{ t: 0 }, ...hop(0.3), ...hop(0.75), ...SPLIT, ...SPLIT.filter(k => k.t >= 1.2).map(k => other(k, 2.3)), { t: 5.9 }],
    cues: [{ t: 0, text: 'Ready stance, weight on forefeet' }, { t: 0.3, text: 'Small hops, a centimeter or two' }, { t: 1.38, text: 'Split: feet apart, land softly' }, { t: 1.76, text: 'Land and go: push left, step right' }, { t: 2.28, text: 'Brake on outside foot, torso upright' }, { t: 2.84, text: 'Push back to center' }, { t: 3.5, text: 'Split again, now go left' }],
    wrong: {
      title: 'Jumping high, landing stiff', why: 'You jump too high and slam down flat-footed on straight legs. You\'re stuck, can\'t take the next step, and knees and heels get a needless jolt.', T: 3.4,
      keys: [
        { t: 0 },
        { t: 0.4, pel: [0, 0.8, 0], ...feet(0.22, 0, 6) },
        { t: 0.62, pel: [0, 1.09, 0], hipPitch: 6, chPitch: 8, ...feet(0.16, 0.2, 30, 4) },
        { t: 0.84, pel: [0, 0.955, 0], hipPitch: 4, chPitch: 6, ...feet(0.15, 0, 0, 4) },
        { t: 1.5, pel: [0, 0.955, 0], hipPitch: 4, chPitch: 6, ...feet(0.15, 0, 0, 4) },
        { t: 1.9, pel: [0.1, 0.93, 0], hipPitch: 6, chPitch: 16, chRoll: 10, rf: [0.38, 0.08, 14, 0.05, 0], lf: [-0.15, 0.08, -4, 0, 0] },
        { t: 2.2, pel: [0.2, 0.9, 0], hipPitch: 8, chPitch: 20, chRoll: 14, rf: [0.56, 0.08, 20, 0, 0], lf: [-0.15, 0.08, -4, 0, 16] },
        { t: 2.7, pel: [0.2, 0.9, 0], hipPitch: 8, chPitch: 20, chRoll: 14, rf: [0.56, 0.08, 20, 0, 0], lf: [-0.15, 0.08, -4, 0, 16] },
        { t: 3.0, pel: [0.08, 0.9, 0], chRoll: 0, rf: [0.56, 0.08, 14, 0, 10], lf: [-0.2, 0.08, -8, 0, 6] },
        { t: 3.06, rf: [0.545, 0.08, 14, 0.02, 12] },
        { t: 3.2, pel: [0.03, 0.88, 0], hipPitch: 12, chPitch: 20, chRoll: 0, rf: [0.4, 0.08, 12, 0.04, 8], lf: [-0.22, 0.08, -10, 0, 8] },
        { t: 3.34, rf: [0.24, 0.08, 10, 0.02, 8] },
        { t: 3.4, ...RDY },
      ],
      cues: [{ t: 0.4, text: 'Too high, wastes time' }, { t: 0.84, text: 'Stiff legs, flat-footed slam' }, { t: 1.9, text: 'Stuck, half a beat late' }],
    },
  })

  /* ── 7 肩外旋 ── */
  // Elbows stay on the ribs; the forearms open like two doors. a = 0 forearms straight ahead.
  const door = (t, a, o = {}) => {
    const lift = o.flare || 0, x = 0.2 + 0.33 * sin(a) + lift * 0.22, y = 1.165 + lift * 0.2, z = 0.035 + 0.33 * cos(a) - lift * 0.08
    return { t: r3(t), rh: [r3(x), r3(y), r3(z)], lh: [r3(-x), r3(y), r3(z)], re: [0.15 + lift * 1.6, -1, -0.25], le: [-0.15 - lift * 1.6, -1, -0.25], chPitch: 4 - (o.arch || 0), hipPitch: 2 - (o.arch || 0) * 0.4, pel: [0, 0.965, (o.arch || 0) * 0.004] }
  }
  const doors = (t0, open, hold, close, A, o) => [0.25, 0.5, 0.75, 1].map(u => door(t0 + open * u, A * (1 - cos(u * 180)) / 2, o && { flare: o.flare * u, arch: o.arch * u }))
    .concat([door(t0 + open + hold, A, o)], [0.25, 0.5, 0.75, 1].map(u => door(t0 + open + hold + close * u, A * (1 + cos(u * 180)) / 2, o && { flare: o.flare * (1 - u), arch: o.arch * (1 - u) })))
  add({
    id: 'wu-shoulder-er', title: 'Shoulder external rotation (open door)', summary: 'Elbows at ribs, bent 90 degrees, open forearms like doors, hold 1 second, return slowly. 8–10 reps, with a band if you have one; stop at sharp pain in front.',
    T: 7.6, place: 'baseline', poster: 1.75, camY: 1.15, views: { front: { az: 160, el: 16, dist: 3.9 }, side: { dist: 4.2 }, top: { dist: 3.8 } },
    start: Object.assign({}, STAND, { re: [0.15, -1, -0.25], le: [-0.15, -1, -0.25] }),
    keys: [{ t: 0 }, door(0.6, 0), ...doors(0.7, 0.8, 0.5, 0.9, 52), ...doors(2.95, 0.8, 0.5, 0.9, 56), ...doors(5.2, 0.8, 0.5, 0.9, 60), { t: 7.6, rh: [0.25, 0.9, 0.05], lh: [-0.25, 0.9, 0.05] }],
    cues: [{ t: 0, text: 'Stand tall, shoulders relaxed, down' }, { t: 0.6, text: 'Elbows 90° at ribs, like holding a towel' }, { t: 0.9, text: 'Open forearms, elbows stay in' }, { t: 1.5, text: 'Hold 1 second, squeeze shoulder blades' }, { t: 2.0, text: 'Return slower than you opened' }],
    wrong: {
      title: 'Elbows flare, shoulders shrug', why: 'Elbows leave the ribs, shoulders shrug and hips push forward. The whole arm lifts and the small rotator cuff muscles never wake up.', T: 5.2,
      keys: [{ t: 0 }, door(0.5, 0), ...doors(0.6, 0.6, 0.5, 0.6, 62, { flare: 1, arch: 9 }), ...doors(2.6, 0.6, 0.5, 0.6, 62, { flare: 1, arch: 9 }), { t: 5.2, rh: [0.25, 0.9, 0.05], lh: [-0.25, 0.9, 0.05] }],
      cues: [{ t: 0.6, text: 'Elbows off the ribs' }, { t: 1.2, text: 'Shoulders shrug, belly pushes out' }, { t: 2.9, text: 'Whole arm lifts, no rotation' }],
    },
  })

  /* ── 8 小腿拉伸（推墙） ── */
  const WALLZ = 0.5, onWall = (y, pz, w = 0.2) => ({ rh: [w, y, r3(WALLZ - 0.045 - pz)], lh: [-w, y, r3(WALLZ - 0.045 - pz)] })
  const wall = (K, p) => [p.add(K.group(K.box(1.7, 2.1, 0.12, 0x8FA79B, [0, 1.05, 0]), K.box(1.7, 0.04, 0.125, 0xFFFFFF, [0, 0.93, 0])), 0, WALLZ + 0.06)]
  const CALF0 = { pel: [0, 0.955, -0.02], hipPitch: 3, chPitch: 6, rf: [0.1, 0.08, 0, 0, 0], lf: [-0.1, 0.08, 0, 0, 0], ...onWall(1.36, -0.02) }
  const CALF = [
    { t: 0.5, pel: [-0.03, 0.95, -0.02], rf: [0.1, 0.02, 0, 0.03, 20], ...onWall(1.36, -0.02) },
    { t: 0.9, pel: [-0.03, 0.93, -0.05], hipPitch: 6, chPitch: 10, rf: [0.1, -0.24, 0, 0.06, 26], ...onWall(1.35, -0.05) },
    { t: 1.25, pel: [-0.01, 0.9, -0.08], hipPitch: 8, chPitch: 13, rf: [0.1, -0.45, 0, 0, 30], lf: [-0.1, 0.08, 0, 0, 0], ...onWall(1.34, -0.08) },
    { t: 1.9, pel: [0, 0.845, -0.125], hipPitch: 11, chPitch: 17, rf: [0.1, -0.45, 0, 0, 0], ...onWall(1.33, -0.125) },
    { t: 4.3, pel: [0, 0.835, -0.105], hipPitch: 12, chPitch: 19, rf: [0.1, -0.45, 0, 0, 0], lf: [-0.1, 0.08, 0, 0, 0], ...onWall(1.33, -0.105) },
    { t: 4.7, pel: [-0.02, 0.9, -0.07], hipPitch: 7, chPitch: 11, rf: [0.1, -0.45, 0, 0, 28], ...onWall(1.34, -0.07) },
    { t: 4.78, rf: [0.1, -0.435, 0, 0.025, 30] },
    { t: 5.0, pel: [-0.03, 0.94, -0.04], hipPitch: 4, chPitch: 7, rf: [0.1, -0.2, 0, 0.06, 22], ...onWall(1.36, -0.04) },
    { t: 5.4, ...CALF0 },
  ]
  add({
    id: 'cd-calf-stretch', lessons: COOL, title: 'Calf stretch (wall push)', summary: 'After play. Hands on the wall, one foot far back, heel down, hips forward. 20–30 seconds per side, just “tight”, no bouncing; stop at Achilles pain.',
    T: 11, place: 'baseline', poster: 3.2, view: 'side', camY: 0.9, views: { front: { az: 58, el: 10, dist: 4.6 }, side: { dist: 4.4 }, back: { dist: 4.8 } },
    start: Object.assign({}, STAND, { re: [0.6, -1, -0.3], le: [-0.6, -1, -0.3] }, CALF0), props: wall,
    keys: [{ t: 0 }, ...CALF, ...CALF.map(k => other(k, 5.4)), { t: 11 }],
    cues: [{ t: 0, text: 'Face wall, hands at shoulder height' }, { t: 0.5, text: 'Right foot far back, toes forward' }, { t: 1.9, text: 'Heel down, leg straight, hips forward' }, { t: 2.6, text: 'Calf tight: hold 20–30 s, breathe' }, { t: 4.7, text: 'Ease back slowly' }, { t: 5.9, text: 'Left foot back, 20–30 s' }],
  })

  /* ── 9 肩后侧拉伸 ── */
  const CROSS = [
    { t: 0.7, rh: [-0.12, 1.3, 0.34], re: [0, -0.5, 1], lh: [-0.2, 1.05, 0.3], le: [-0.6, -1, 0.1] },
    { t: 1.3, rh: [-0.3, 1.41, 0.27], re: [0, -0.2, 1], lh: [-0.04, 1.37, 0.42], le: [-0.5, -1, 0.2] },
    { t: 1.8, rh: [-0.36, 1.425, 0.2], lh: [-0.06, 1.41, 0.32], chYaw: 0 },
    { t: 4.2, rh: [-0.37, 1.425, 0.19], re: [0, -0.2, 1], lh: [-0.065, 1.41, 0.31], le: [-0.5, -1, 0.2] },
    { t: 4.7, rh: [-0.08, 1.2, 0.36], re: [0.2, -0.8, 0.4], lh: [-0.2, 1.1, 0.3], le: [-0.6, -1, 0] },
    { t: 5.2, rh: [0.25, 0.9, 0.05], re: [0.5, -1, -0.3], lh: [-0.25, 0.9, 0.05], le: [-0.5, -1, -0.3] },
  ]
  add({
    id: 'cd-cross-arm', lessons: COOL, title: 'Rear shoulder stretch (arm hug)', summary: 'After play. Arm across your chest, other hand above the elbow draws it in. 20–30 seconds per side, gentle tightness, no bouncing; stop if the front pinches.',
    T: 10.6, place: 'baseline', poster: 2.8, camY: 1.15, views: { front: { az: 160, el: 14, dist: 3.9 }, side: { dist: 4.2 }, top: { dist: 3.8 } },
    start: Object.assign({}, STAND, { re: [0.5, -1, -0.3], le: [-0.5, -1, -0.3] }),
    keys: [{ t: 0 }, ...CROSS, ...CROSS.map(k => other(k, 5.2)), { t: 10.6 }],
    cues: [{ t: 0, text: 'Stand tall, shoulders relaxed' }, { t: 0.7, text: 'Right arm across chest, shoulder height' }, { t: 1.3, text: 'Left hand above right elbow, draw in' }, { t: 1.9, text: 'Shoulder down, don\'t turn, 20–30 s' }, { t: 4.7, text: 'Release slowly' }, { t: 5.9, text: 'Switch to left arm, 20–30 s' }],
  })

  /* ── 10 大腿后侧拉伸 ── */
  const HAM0 = { pel: [0, 0.965, 0], hipPitch: 2, chPitch: 4, rf: [0.1, 0.08, 0, 0, 0], lf: [-0.1, 0.08, -4, 0, 0], rh: [0.25, 0.9, 0.05], lh: [-0.25, 0.9, 0.05] }
  const heelDown = h => foot(0.1, 0.31, 0.08 * cos(h) + 0.08 * sin(h), -h)
  const HAM = [
    { t: 0.45, pel: [-0.03, 0.955, 0], rf: foot(0.1, 0.02, 0.14, 12) },
    { t: 0.85, pel: [-0.03, 0.94, -0.02], rf: foot(0.1, 0.27, 0.15, -18) },
    { t: 1.15, pel: [-0.02, 0.925, -0.03], hipPitch: 6, chPitch: 8, rf: heelDown(22), rh: [0.22, 0.86, 0.1], lh: [-0.22, 0.86, 0.1] },
    { t: 2.0, pel: [0, 0.81, -0.17], hipPitch: 40, chPitch: 43, rf: heelDown(30), rh: [0.12, 0.69, 0.14], lh: [-0.12, 0.68, 0.17] },
    { t: 2.4, pel: [0, 0.8, -0.18], hipPitch: 42, chPitch: 45, rf: heelDown(32), rh: [0.12, 0.68, 0.14], lh: [-0.12, 0.67, 0.17] },
    { t: 4.6, pel: [0, 0.795, -0.185], hipPitch: 44, chPitch: 47, rf: heelDown(32), lf: [-0.1, 0.08, -4, 0, 0], rh: [0.12, 0.675, 0.14], lh: [-0.12, 0.665, 0.17] },
    { t: 5.2, pel: [-0.02, 0.925, -0.03], hipPitch: 6, chPitch: 8, rf: heelDown(20), rh: [0.22, 0.86, 0.1], lh: [-0.22, 0.86, 0.1] },
    { t: 5.5, pel: [-0.03, 0.945, -0.01], hipPitch: 3, chPitch: 5, rf: foot(0.1, 0.2, 0.14, -6) },
    { t: 5.9, ...HAM0, rf: [0.1, 0.08, 4, 0, 0], lf: [-0.1, 0.08, -4, 0, 0] },
  ]
  add({
    id: 'cd-hamstring', lessons: COOL, title: 'Hamstring stretch', summary: 'After play. Half step forward, heel down, toes up; back straight, fold at the hips, sit back. 20–30 seconds per side, no bouncing; stop at tingling or sharp pain.',
    T: 12, place: 'baseline', poster: 3.4, view: 'side', camY: 0.85, look: [0, 0.2, 3], views: { front: { dist: 4.6 }, side: { dist: 4.4 } },
    start: Object.assign({}, STAND, { re: [1, -0.3, -0.6], le: [-1, -0.3, -0.6] }, HAM0, { rf: [0.1, 0.08, 4, 0, 0] }),
    keys: [{ t: 0 }, ...HAM, ...HAM.map(k => other(k, 5.9)), { t: 12 }],
    cues: [{ t: 0, text: 'Stand tall, arms hanging' }, { t: 0.45, text: 'Right half step, heel down, toes up' }, { t: 1.2, text: 'Bend back leg, sit back, fold flat' }, { t: 2.4, text: 'Feel tightness, hold 20–30 s, no bouncing' }, { t: 5.2, text: 'Hands on thighs, rise slowly' }, { t: 6.4, text: 'Left leg forward, 20–30 s' }],
  })
})()
