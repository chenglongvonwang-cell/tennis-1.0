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
    id: 'wu-leg-swing', title: '前后摆腿', summary: '一只手扶网柱或墙，外侧腿伸直前后摆，像钟摆，由小到大。每条腿 6–8 次，不猛甩；大腿后侧发紧就把幅度收小，疼就停。',
    T: 6.6, place: 'baseline', poster: 3.43, view: 'side', camY: 0.92, views: { front: { dist: 5 }, side: { dist: 4.8 } },
    start: SWING0, props: post,
    keys: [{ t: 0 }, swing(0.5, 0), ...swings(0.5, 1.3, [22, 38, 52, 52], [14, 20, 26, 26]), swing(6.1, 0), { ...swing(6.6, 0) }],
    cues: [{ t: 0, text: '侧对网柱，手轻轻扶住，站直' }, { t: 0.6, text: '外侧腿放松，先小幅度前后摆' }, { t: 2.0, text: '一次比一次高一点，上身不跟着晃' }, { t: 3.3, text: '往前到腰的高度就够，往后收紧屁股' }, { t: 5.9, text: '做完 6–8 次，转身换另一条腿' }],
    wrong: {
      title: '猛踢借腰', why: '一上来就往最高处踢，上身后仰，支撑脚也踮了起来。拉的不是腿，是腰在甩，肌肉还没热就被猛扯一下。', T: 4.2,
      keys: [{ t: 0 }, swing(0.3, 0, true), ...swings(0.3, 0.85, [84, 88, 88, 88], [34, 36, 36, 36], true), swing(4.0, 0, true), swing(4.2, 0, true)],
      cues: [{ t: 0.3, text: '第一下就踢到最高' }, { t: 1.2, text: '上身往后仰，腰在帮忙甩' }, { t: 2.2, text: '支撑脚踮起来，站不稳' }],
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
    id: 'wu-side-lunge', title: '侧弓步', summary: '两脚开大步，屁股往后坐到一侧，另一条腿伸直，再换边。每侧 6–8 次，蹲多深看自己，膝盖或大腿内侧疼就停。',
    T: 5.2, place: 'baseline', poster: 1.3, camY: 0.82, views: { front: { az: 168, dist: 5.2 }, side: { dist: 5 } },
    start: Object.assign({}, STAND, { re: [1, -0.7, 0.1], le: [-1, -0.7, 0.1] }, WIDE),
    keys: [{ t: 0 }, ...SIDE, ...SIDE.map(k => other(k, 2.5)), { t: 5.2 }],
    cues: [{ t: 0, text: '两脚开到肩宽的两倍，脚尖朝前略外' }, { t: 0.5, text: '屁股往后坐，重心移到右脚' }, { t: 1.0, text: '右膝对着脚尖，左腿伸直，两脚全掌贴地' }, { t: 2.1, text: '右脚蹬地，回到中间' }, { t: 3.0, text: '换左边，胸口始终朝前' }],
    wrong: {
      title: '膝盖内扣脚跟离地', why: '屁股没往后坐，人直接往下跪。弯的那条腿膝盖朝里倒、脚跟翘起来，背也弓了。力压在膝盖上，大腿内侧反而没拉到。', T: 3.4,
      keys: [
        { t: 0 },
        { t: 0.5, pel: [0.12, 0.84, 0.02], hipPitch: 8, chPitch: 26, ...clasp(1.1, 0.4) },
        { t: 1.0, pel: [0.24, 0.7, 0.05], hipPitch: 12, chPitch: 54, rf: [0.42, 0.08, 14, 0, 30], rkn: [-1.7, 0, 0], ...clasp(0.82, 0.5) },
        { t: 1.9, pel: [0.25, 0.69, 0.05], hipPitch: 12, chPitch: 56, rf: [0.42, 0.08, 14, 0, 32], rkn: [-1.8, 0, 0], ...clasp(0.8, 0.5) },
        { t: 2.6, pel: [0.1, 0.84, 0.02], hipPitch: 8, chPitch: 24, rf: [0.42, 0.08, 14, 0, 6], rkn: [-0.5, 0, 0], ...clasp(1.1, 0.4) },
        { t: 3.1, ...WIDE }, { t: 3.4 },
      ],
      cues: [{ t: 0.5, text: '直接往下跪，屁股没往后坐' }, { t: 1.0, text: '膝盖往里倒，脚跟翘起来' }, { t: 1.9, text: '背弓着，头快碰到膝盖' }],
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
    id: 'wu-knee-hug', title: '抱膝走', summary: '走一步，把膝盖抱向胸口停 1 秒，放下再走下一步。每条腿 6–8 次，人站高、不弓背；站不稳就放慢，髋或膝疼就停。',
    T: 6.6, place: 'baseline', poster: 1.5, camY: 0.95, views: { front: { dist: 5 }, side: { dist: 4.8 } },
    start: Object.assign({}, STAND, { rf: [0.1, 0.08, 4, 0, 0], lf: [-0.1, 0.08, -4, 0, 0], re: [0.7, -1, -0.2], le: [-0.7, -1, -0.2] }),
    keys: [{ t: 0 }, ...hug(1, 0, 0, true), ...hug(-1, 0.45, 2.55), { t: 6.0, pel: [0, 0.965, 0.9], rf: [0.1, 0.98, 4, 0, 0], lf: [-0.1, 0.98, -4, 0, 0] }, { t: 6.6 }],
    cues: [{ t: 0, text: '站直，眼睛看前方' }, { t: 0.45, text: '提起右膝，两手抱住小腿上端' }, { t: 1.2, text: '往胸口轻轻抱，支撑腿站直，停 1 秒' }, { t: 2.25, text: '松手，脚往前落一步' }, { t: 3.4, text: '换左膝，一步一抱往前走' }],
    wrong: {
      title: '弓背去够膝盖', why: '膝盖没抬起来，是上身弯下去凑它。支撑腿也弯了。屁股和髋没有拉开，只是在低头弯腰。', T: 3.6,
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
      cues: [{ t: 0.45, text: '膝盖只抬到一半' }, { t: 0.95, text: '上身弯下去凑膝盖' }, { t: 1.6, text: '背弓着，支撑腿也弯了' }],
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
    id: 'wu-torso-twist', title: '站立转体', summary: '两脚站稳，胸口带着手臂左右转，后脚跟跟着抬起来转。每边 6–8 次，由小到大，慢慢转不甩；腰疼就停。',
    T: 6.4, place: 'baseline', poster: 4.15, camY: 1.0, views: { front: { az: 172, el: 12, dist: 4.8 }, side: { dist: 4.8 } },
    start: Object.assign({}, STAND, { re: [1, -0.35, 0], le: [-1, -0.35, 0] }, twist(0, 0)),
    keys: [{ t: 0 }, twist(0.4, 0), ...twists(0.4, 0.75, [32, 32, 44, 44, 55, 55, 0]), twist(6.4, 0)],
    cues: [{ t: 0, text: '两脚与肩同宽，膝盖微弯，前臂抬到胸前' }, { t: 0.5, text: '胸口往右转，左脚跟抬起跟着转' }, { t: 1.3, text: '再往左转，肩膀放松，手臂跟着胸口走' }, { t: 2.4, text: '一次比一次大一点，速度不变' }, { t: 4.0, text: '转到最大也不憋气，髋跟着转一点' }],
    wrong: {
      title: '脚钉死猛甩', why: '两脚钉在地上，膝盖锁直，靠惯性把上身甩过去。转动全拧在腰和膝盖上，越甩越快就更危险。', T: 3.6,
      keys: [{ t: 0 }, twist(0.3, 0, { stiff: true }), ...twists(0.3, 0.42, [58, 60, 60, 60, 60, 60, 0], { stiff: true }), twist(3.6, 0, { stiff: true })],
      cues: [{ t: 0.3, text: '膝盖锁直，脚跟不动' }, { t: 0.9, text: '靠惯性甩，越甩越快' }, { t: 1.8, text: '髋没转，全拧在腰上' }],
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
    id: 'wu-inchworm', title: '手走毛毛虫', summary: '弯腰手撑地，两手一步步往前走到平板，再两脚小步走向手。来回 4–6 次，膝盖可以微弯；手腕、肩或腰疼就停。',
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
    cues: [{ t: 0, text: '站直，两脚并拢一点' }, { t: 0.6, text: '弯腰，手撑到脚前的地上，膝盖可以微弯' }, { t: 1.5, text: '两手交替往前走，脚不动' }, { t: 4.2, text: '走到平板：肩在手的正上方，腰不塌' }, { t: 4.9, text: '手不动，两脚小碎步走向手' }, { t: 8.0, text: '慢慢卷起来站直，再来一次' }],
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
    id: 'wu-split-hop', title: '小跳接分腿垫步', summary: '原地轻轻小跳两下，第三下两脚分开落地，马上向一侧蹬出一步刹住，再回中间。左右各 6–8 次，落地要轻；小腿或跟腱疼就停。',
    T: 5.9, place: 'baseline', poster: 2.3, jump: true, props: marks, camY: 0.9, views: { front: { az: 172, el: 10, dist: 5.4 }, side: { dist: 5.2 }, back: { dist: 6 } },
    start: Object.assign({}, STAND, { re: [0.6, -1, -0.4], le: [-0.6, -1, -0.4] }, RDY),
    keys: [{ t: 0 }, ...hop(0.3), ...hop(0.75), ...SPLIT, ...SPLIT.filter(k => k.t >= 1.2).map(k => other(k, 2.3)), { t: 5.9 }],
    cues: [{ t: 0, text: '准备姿势，重心在前脚掌' }, { t: 0.3, text: '原地小跳，离地一两厘米就够' }, { t: 1.38, text: '分腿：两脚打开，前脚掌轻轻落地' }, { t: 1.76, text: '落地就蹬：左脚蹬地，右脚跨出去' }, { t: 2.28, text: '外侧脚踩住刹车，膝盖弯，上身不倒' }, { t: 2.84, text: '蹬回中间' }, { t: 3.5, text: '再分腿，这次往左' }],
    wrong: {
      title: '跳太高直腿落地', why: '跳得太高，落地时腿是直的，整个脚掌砸在地上。人被钉在原地，下一步出不去，膝盖和脚跟还白挨一下冲击。', T: 3.4,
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
      cues: [{ t: 0.4, text: '跳得太高，浪费时间' }, { t: 0.84, text: '直腿、全脚掌砸地' }, { t: 1.9, text: '人被钉在原地，起步慢半拍' }],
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
    id: 'wu-shoulder-er', title: '肩外旋（开门）', summary: '肘贴住肋骨弯 90 度，前臂像开门一样向外打开，停 1 秒再慢慢回来。做 8–10 次，有弹力带就两手拉着做；肩前面刺痛就停。',
    T: 7.6, place: 'baseline', poster: 1.75, camY: 1.15, views: { front: { az: 160, el: 16, dist: 3.9 }, side: { dist: 4.2 }, top: { dist: 3.8 } },
    start: Object.assign({}, STAND, { re: [0.15, -1, -0.25], le: [-0.15, -1, -0.25] }),
    keys: [{ t: 0 }, door(0.6, 0), ...doors(0.7, 0.8, 0.5, 0.9, 52), ...doors(2.95, 0.8, 0.5, 0.9, 56), ...doors(5.2, 0.8, 0.5, 0.9, 60), { t: 7.6, rh: [0.25, 0.9, 0.05], lh: [-0.25, 0.9, 0.05] }],
    cues: [{ t: 0, text: '站直，肩膀放松下沉' }, { t: 0.6, text: '肘弯 90 度贴住肋骨，像夹着一条毛巾' }, { t: 0.9, text: '前臂向外打开，肘不离开身体' }, { t: 1.5, text: '停 1 秒，肩胛骨轻轻往中间夹' }, { t: 2.0, text: '慢慢回来，比打开时更慢' }],
    wrong: {
      title: '肘离身耸肩', why: '肘离开了肋骨，肩膀耸起来，腰还往前顶。变成整条手臂在抬，肩袖这几块小肌肉没有被叫醒。', T: 5.2,
      keys: [{ t: 0 }, door(0.5, 0), ...doors(0.6, 0.6, 0.5, 0.6, 62, { flare: 1, arch: 9 }), ...doors(2.6, 0.6, 0.5, 0.6, 62, { flare: 1, arch: 9 }), { t: 5.2, rh: [0.25, 0.9, 0.05], lh: [-0.25, 0.9, 0.05] }],
      cues: [{ t: 0.6, text: '肘离开了肋骨' }, { t: 1.2, text: '肩膀耸起来，肚子往前顶' }, { t: 2.9, text: '整条手臂在抬，不是在转' }],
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
    id: 'cd-calf-stretch', lessons: COOL, title: '小腿拉伸（推墙）', summary: '打完球再做。双手推墙，一脚退后一大步，脚跟踩实，胯往前送。每侧停 20–30 秒，只到“发紧”，不弹不压；跟腱刺痛就停。',
    T: 11, place: 'baseline', poster: 3.2, view: 'side', camY: 0.9, views: { front: { az: 58, el: 10, dist: 4.6 }, side: { dist: 4.4 }, back: { dist: 4.8 } },
    start: Object.assign({}, STAND, { re: [0.6, -1, -0.3], le: [-0.6, -1, -0.3] }, CALF0), props: wall,
    keys: [{ t: 0 }, ...CALF, ...CALF.map(k => other(k, 5.4)), { t: 11 }],
    cues: [{ t: 0, text: '面对墙站，两手扶墙，与肩同高' }, { t: 0.5, text: '右脚向后退一大步，脚尖朝正前' }, { t: 1.9, text: '后脚跟踩实，后腿伸直，胯往墙那边送' }, { t: 2.6, text: '小腿后面发紧就停住，保持 20–30 秒，正常呼吸' }, { t: 4.7, text: '慢慢收回来' }, { t: 5.9, text: '换左脚在后，同样 20–30 秒' }],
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
    id: 'cd-cross-arm', lessons: COOL, title: '肩后侧拉伸（抱臂）', summary: '打完球再做。一只手臂横过胸前，另一只手托住肘上方往身体这边带。每侧停 20–30 秒，肩膀后面发紧即可，不弹；肩前面夹痛就停。',
    T: 10.6, place: 'baseline', poster: 2.8, camY: 1.15, views: { front: { az: 160, el: 14, dist: 3.9 }, side: { dist: 4.2 }, top: { dist: 3.8 } },
    start: Object.assign({}, STAND, { re: [0.5, -1, -0.3], le: [-0.5, -1, -0.3] }),
    keys: [{ t: 0 }, ...CROSS, ...CROSS.map(k => other(k, 5.2)), { t: 10.6 }],
    cues: [{ t: 0, text: '站直，肩膀放松' }, { t: 0.7, text: '右臂横过胸前，大约与肩同高' }, { t: 1.3, text: '左手托住右肘上方，往胸口轻轻带' }, { t: 1.9, text: '肩膀沉下去，身体不跟着转，保持 20–30 秒' }, { t: 4.7, text: '慢慢松开' }, { t: 5.9, text: '换左臂，同样 20–30 秒' }],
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
    id: 'cd-hamstring', lessons: COOL, title: '大腿后侧拉伸', summary: '打完球再做。一脚向前半步，脚跟着地脚尖翘起，背挺直从髋往前折，屁股往后坐。每侧停 20–30 秒，不弹；腿后面发麻或刺痛就停。',
    T: 12, place: 'baseline', poster: 3.4, view: 'side', camY: 0.85, look: [0, 0.2, 3], views: { front: { dist: 4.6 }, side: { dist: 4.4 } },
    start: Object.assign({}, STAND, { re: [1, -0.3, -0.6], le: [-1, -0.3, -0.6] }, HAM0, { rf: [0.1, 0.08, 4, 0, 0] }),
    keys: [{ t: 0 }, ...HAM, ...HAM.map(k => other(k, 5.9)), { t: 12 }],
    cues: [{ t: 0, text: '站直，两手自然放下' }, { t: 0.45, text: '右脚向前半步，脚跟着地，脚尖翘起来' }, { t: 1.2, text: '后腿弯一点，屁股往后坐，背挺直往前折' }, { t: 2.4, text: '前腿后面发紧就停，保持 20–30 秒，不弹不压' }, { t: 5.2, text: '手撑大腿，慢慢起来' }, { t: 6.4, text: '换左腿在前，同样 20–30 秒' }],
  })
})()
