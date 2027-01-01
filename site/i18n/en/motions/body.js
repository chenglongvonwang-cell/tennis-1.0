/* 底线 · warm-up, strength and rehab exercises. Author space: x right, y up, z forward. Doses follow research/fitness-recovery.md and injury-*.md. */
;(function () {
  'use strict'
  const M = (window.TN_MOTIONS = window.TN_MOTIONS || [])
  const sin = d => Math.sin(d * Math.PI / 180), cos = d => Math.cos(d * Math.PI / 180)
  // Standing at ease, empty hands. rk points forward so the hidden racket never crosses the body in the checks.
  const STAND = { pel: [0, 0.965, 0], hipPitch: 2, chPitch: 4, rh: [0.25, 0.9, 0.05], lh: [-0.25, 0.9, 0.05], rk: [0, 0.3, 1], face: [-1, 0, 0], lt: 0, lg: 0, re: [0.35, -0.2, -1], le: [-0.35, -0.2, -1], rf: [0.12, 0.08, 6, 0, 0], lf: [-0.12, 0.08, -6, 0, 0] }
  const BARE = { group: 'body', noRacket: true, scene: 'plain', net: false, level: null, lessons: [] }
  const add = o => M.push(Object.assign({}, BARE, o))
  // Same key for the other side of the body.
  const flip = a => a && [-a[0], ...a.slice(1)], flipFoot = f => f && [-f[0], f[1], -f[2], f[3], f[4]]
  const other = (k, dt) => {
    const o = { t: +(k.t + dt).toFixed(3) }
    for (const n in k) { if (n === 't') continue; o[n] = /Yaw|Roll/.test(n) ? -k[n] : k[n] }
    const swap = (a, b, f) => { delete o[a]; delete o[b]; if (k[b]) o[a] = f(k[b]); if (k[a]) o[b] = f(k[a]) }
    swap('rh', 'lh', flip); swap('re', 'le', flip); swap('rkn', 'lkn', flip); swap('rf', 'lf', flipFoot); if (k.pel) o.pel = flip(k.pel)
    return o
  }

  /* ── 弓步转体 ── */
  const reach = (y, yaw, r = 0.5) => ({ rh: [r * sin(yaw) + 0.045 * cos(yaw), y, r * cos(yaw) - 0.045 * sin(yaw)], lh: [r * sin(yaw) - 0.045 * cos(yaw), y, r * cos(yaw) + 0.045 * sin(yaw)] })
  const LUNGE = [
    { t: 0.4, pel: [0.03, 0.93, 0.1], lf: [-0.13, 0.42, 0, 0.13, 0], ...reach(1.34, 0) },
    { t: 0.6, lf: [-0.135, 0.64, 0, 0.1, 0] },
    { t: 0.74, pel: [0, 0.77, 0.36], lf: [-0.14, 0.93, 0, 0.03, 0] },
    { t: 0.8, pel: [0, 0.74, 0.4], lf: [-0.14, 0.98, 0, 0, 0], rf: [0.13, 0.08, 0, 0, 34], ...reach(1.16, 0) },
    { t: 1.2, pel: [0, 0.56, 0.52], hipYaw: 0, chYaw: 0, rf: [0.13, 0.08, 0, 0, 56], ...reach(0.99, 0) },
    { t: 1.65, hipYaw: -5, chYaw: -30, ...reach(0.99, -32) },
    { t: 2.1, hipYaw: -8, chYaw: -56, ...reach(1.0, -64) },
    { t: 2.5, pel: [0, 0.56, 0.52], hipYaw: -8, chYaw: -56, rf: [0.13, 0.08, 0, 0, 56], ...reach(1.0, -64) },
    { t: 2.85, hipYaw: -4, chYaw: -26, ...reach(0.99, -28) },
    { t: 3.2, pel: [0, 0.57, 0.5], hipYaw: 0, chYaw: 0, lf: [-0.14, 0.98, 0, 0, 0], rf: [0.13, 0.08, 0, 0, 54], ...reach(1.0, 0) },
    { t: 3.6, pel: [0.03, 0.86, 0.2], lf: [-0.13, 0.55, 0, 0.12, 0], rf: [0.13, 0.08, 0, 0, 14], ...reach(1.28, 0) },
    { t: 4.0, pel: [0, 0.965, 0], lf: [-0.13, 0.08, 0, 0, 0], rf: [0.13, 0.08, 0, 0, 0], ...reach(1.36, 0) },
  ]
  add({
    id: 'bd-warmup-lunge', group: 'warmup', lessons: ['fitness-warmup'], title: 'Lunge with rotation warm-up', summary: 'Step, sink, then turn your chest toward the front leg. Before play, 6–8 per side, small to big. Stop if it hurts.',
    T: 8.2, place: 'baseline', poster: 2.3, camY: 0.92, views: { front: { dist: 4.5 }, side: { dist: 4.5 } },
    start: Object.assign({}, STAND, { re: [1, -0.7, 0], le: [-1, -0.7, 0], rf: [0.13, 0.08, 0, 0, 0], lf: [-0.13, 0.08, 0, 0, 0] }),
    keys: [{ t: 0, ...reach(1.36, 0) }, ...LUNGE, ...LUNGE.map(k => other(k, 4)), { t: 8.2 }],
    cues: [{ t: 0, text: 'Stand tall, hands together at chest' }, { t: 0.8, text: 'Big step forward, heel steady first' }, { t: 1.2, text: 'Sink down, knee over toes' }, { t: 2.1, text: 'Turn chest to front leg, hips stay' }, { t: 3.6, text: 'Push off the front foot, stand up' }, { t: 5.2, text: 'Switch legs, turn the other way' }],
    wrong: {
      title: 'Knee caves in, slumping forward', why: 'The step is too short, so the front knee caves in and passes your toes. You slump, can\'t turn your chest, and knee and lower back take the load.', T: 4.2,
      keys: [
        { t: 0, ...reach(1.36, 0) },
        { t: 0.35, pel: [0.03, 0.93, 0.08], lf: [-0.13, 0.32, 0, 0.1, 0], ...reach(1.3, 0) },
        { t: 0.75, pel: [0, 0.78, 0.3], hipPitch: 14, chPitch: 26, lf: [-0.16, 0.56, -8, 0, 0], rf: [0.13, 0.08, 0, 0, 34], lkn: [0.5, 0, 0], ...reach(1.08, 0) },
        { t: 1.2, pel: [0, 0.6, 0.42], hipPitch: 24, chPitch: 46, lf: [-0.16, 0.56, -8, 0, 22], rf: [0.13, 0.08, 0, 0, 58], lkn: [1.5, 0, 0], ...reach(0.78, 0, 0.56) },
        { t: 1.9, chYaw: -14, chPitch: 48, ...reach(0.78, -46, 0.52) },
        { t: 2.5, chYaw: -14, chPitch: 48, lf: [-0.16, 0.56, -8, 0, 22], ...reach(0.78, -46, 0.52) },
        { t: 3.1, pel: [0, 0.68, 0.36], chYaw: 0, chPitch: 36, lf: [-0.16, 0.56, -8, 0, 0], lkn: [0.9, 0, 0], ...reach(0.95, 0, 0.5) },
        { t: 3.5, pel: [0.03, 0.88, 0.14], chPitch: 14, hipPitch: 6, lf: [-0.13, 0.3, 0, 0.1, 0], rf: [0.13, 0.08, 0, 0, 10], lkn: [0, 0, 0], ...reach(1.26, 0) },
        { t: 3.9, pel: [0, 0.965, 0], hipPitch: 2, chPitch: 4, lf: [-0.13, 0.08, 0, 0, 0], rf: [0.13, 0.08, 0, 0, 0], ...reach(1.36, 0) },
        { t: 4.2 },
      ],
      cues: [{ t: 0.75, text: 'Step too short' }, { t: 1.2, text: 'Knee caves in, heel lifts' }, { t: 1.9, text: 'Only arms move, chest doesn\'t turn' }],
    },
  })

  /* ── 肩部绕环 ── */
  const both = (x, y, z) => ({ rh: [x, y, z], lh: [-x, y, z] })
  const small = (t0, d) => [1, 2, 3, 4].map(i => ({ t: +(t0 + d * i / 4).toFixed(3), ...both(0.805, 1.48 - 0.11 * sin(i * 90 + 90) + 0.11, 0.11 * cos(i * 90 + 90)) }))
  // a = 0 arms down, 90 in front, 180 overhead, 270 behind; the arms open wider behind the body.
  const big = (t0, d, R, lean) => Array.from({ length: 12 }, (_, j) => { const i = j + 1, a = i * 30, back = Math.max(0, -sin(a)), w = lean ? (1 - cos(a - 20)) / 2 : 0; return { t: +(t0 + d * i / 12).toFixed(3), ...both(0.25 + back * 0.4, 1.485 - R * cos(a) - w * w * 0.05, R * (sin(a) > 0 ? 1 : 0.55) * sin(a) + 0.03 - w * 0.1), chPitch: 4 - w * 34, hipPitch: 2 - w * 12, pel: [0, 0.965 - w * 0.01, w * 0.1] } })
  add({
    id: 'bd-arm-circles', group: 'warmup', lessons: ['fitness-warmup'], title: 'Shoulder circles', summary: 'Small circles with arms out, then big circles forward, up and back. 6–8 each; warm shoulders are enough. Stop at sharp pain in front.',
    T: 7.6, place: 'baseline', poster: 4.1, camY: 1.12, views: { front: { dist: 5.2 }, side: { dist: 5.2 } }, start: Object.assign({}, STAND, { re: [0.4, -1, -0.4], le: [-0.4, -1, -0.4] }),
    keys: [{ t: 0 }, { t: 0.6, ...both(0.805, 1.48, 0) }, ...small(0.6, 0.9), ...small(1.5, 0.9), { t: 3.1, ...both(0.25, 0.88, 0.03) }, ...big(3.1, 2.1, 0.605), ...big(5.2, 2.1, 0.605), { t: 7.6 }],
    cues: [{ t: 0, text: 'Stand tall, ribs down, no belly out' }, { t: 0.6, text: 'Arms out, start with small circles' }, { t: 3.1, text: 'Raise arms up in front' }, { t: 4.1, text: 'Overhead, shoulders away from ears' }, { t: 4.7, text: 'Down behind, circles get bigger' }],
    wrong: {
      title: 'Cheating with the lower back', why: 'Your shoulders can\'t get round, so your lower back arches to make up for it. The shoulders stay cold and your back tires first. Make smaller circles and keep your trunk still.', T: 4.6,
      keys: [{ t: 0 }, { t: 0.3 }, ...big(0.3, 2, 0.56, true), ...big(2.3, 2, 0.56, true), { t: 4.6 }],
      cues: [{ t: 0.3, text: 'Arms go up, belly pushes out' }, { t: 1.3, text: 'Back arches, shoulders don\'t turn' }],
    },
  })

  /* ── 前臂离心 ── */
  // The rig has no wrist joint. The right "hand" is parked on the wrist and a separate fist with a bottle turns around it, driven by the racket channels.
  const wrist = a => ({ rk: [0, sin(a), cos(a)], face: [0, cos(a), -sin(a)] })
  const FIST = 'bd-fist'
  const fist = K => {
    const s = K.mat(K.COL.skin, { roughness: 0.62 }), g = K.group(K.ball(0.036, s, [0, 0.045, 0.004], [1.05, 1.35, 0.72]), K.ball(0.04, s, [0, 0.092, -0.004], [1.08, 0.85, 0.95]))
    ;[-0.03, -0.01, 0.01, 0.03].forEach(x => g.add(K.tube([[x, 0.1, 0.03], [x, 0.135, 0.018], [x, 0.14, -0.018], [x, 0.112, -0.044], [x, 0.082, -0.04]], 0.0105, s, { seg: 14 })))
    const water = K.mat(0x3E97D1, { transparent: true, opacity: 0.82, roughness: 0.25 }), y = 0.104, z = -0.008
    g.add(K.rod([-0.1, y, z], [0.085, y, z], 0.03, water), K.rod([0.085, y, z], [0.112, y, z], 0.03, water, 0.013), K.rod([0.112, y, z], [0.13, y, z], 0.015, 0xF6F8FA), K.rod([-0.099, y, z], [-0.106, y, z], 0.03, 0x2B6F9E))
    g.name = FIST; return g
  }
  const chair = K => { const w = K.mat(K.COL.wood), leg = K.mat(0x55606A), g = K.group(K.box(0.42, 0.035, 0.42, w, [0, 0.4, 0]), K.box(0.4, 0.2, 0.025, w, [0, 0.78, 0.21])); [-1, 1].forEach(a => { g.add(K.rod([a * 0.18, 0, -0.18], [a * 0.18, 0.39, -0.18], 0.014, leg), K.rod([a * 0.18, 0, 0.2], [a * 0.18, 0.87, 0.21], 0.014, leg)) }); return g }
  const stand = K => K.group(K.box(0.3, 0.03, 0.4, 0xE8ECEF, [0, 0.683, 0]), K.box(0.28, 0.02, 0.36, 0xB9C3CB, [0.02, 0.7, 0]), K.rod([0.06, 0.02, 0], [0.06, 0.67, 0], 0.022, 0x55606A), K.box(0.26, 0.02, 0.36, 0x55606A, [0.06, 0.01, 0]))
  const hold = name => (world, t, s) => {
    const o = world.getObjectByName(name); if (!o) return
    const V = o.position.constructor, f = s.racket.f
    o.matrix.makeBasis(new V(...f.x), new V(...f.y), new V(...f.z)); o.quaternion.setFromRotationMatrix(o.matrix); o.position.set(...s.arms[1].hand)
  }
  const SIT = { pel: [0, 0.53, 0], hipPitch: 2, chPitch: 10, chYaw: 0, rh: [0.29, 0.752, 0.43], lh: [-0.14, 0.62, 0.3], re: [0.35, -1, -0.3], le: [-0.8, -1, -0.3], rf: [0.13, 0.52, 6, 0, 0], lf: [-0.14, 0.52, -6, 0, 0], lt: 0, lg: 0, ...wrist(-48) }
  const help = a => [0.29 - 0.115, 0.752 + 0.104 * sin(a) - 0.03, 0.43 + 0.104 * cos(a)]
  add({
    id: 'bd-wrist-eccentric', lessons: ['injury-tennis-elbow'], title: 'Slow forearm lowering (elbow care)', summary: 'Forearm on a table, palm down, holding a bottle. Help it up with the other hand, lower it slowly alone. Stop if pain is above 3; if your elbow has hurt for weeks, see a doctor first.',
    T: 7.6, place: 'baseline', poster: 1.9, view: 'side', camY: 0.78, views: { front: { dist: 3.4 }, side: { dist: 2.8 }, back: { dist: 4 }, top: { dist: 4 } }, look: [0.3, 0.5, 1.1],
    start: SIT, live: hold(FIST),
    props: (K, p) => [p.add(chair(K), 0, -0.02), p.add(stand(K), 0.3, 0.16), fist(K)],
    keys: [
      { t: 0 },
      { t: 0.7, lh: help(-46), ...wrist(-46) },
      { t: 1.15, lh: help(-10), ...wrist(-10) },
      { t: 1.6, lh: help(32), ...wrist(32) },
      { t: 1.9, lh: help(32), ...wrist(32) },
      { t: 2.35, lh: [-0.02, 0.72, 0.42], ...wrist(30) },
      { t: 2.8, lh: [-0.14, 0.62, 0.3], ...wrist(22) },
      { t: 4.4, ...wrist(-12) },
      { t: 6.2, ...wrist(-48) },
      { t: 7.6, lh: [-0.14, 0.62, 0.3], ...wrist(-48) },
    ],
    cues: [{ t: 0, text: 'Forearm flat on table, wrist over edge' }, { t: 0.7, text: 'Left hand helps lift the bottle' }, { t: 1.9, text: 'Let go with left, right holds it' }, { t: 2.8, text: 'Lower slowly, count to four' }, { t: 6.2, text: 'Pause at the bottom, repeat' }],
    wrong: {
      title: 'Drops as soon as you let go', why: 'The bottle drops instead of being lowered. The forearm gets no training and your elbow gets a tug each time. Too heavy? Use a smaller bottle.', T: 3.2,
      keys: [
        { t: 0 },
        { t: 0.35, chPitch: 16, rh: [0.29, 0.79, 0.42], ...wrist(-10) },
        { t: 0.65, chPitch: 4, rh: [0.3, 0.86, 0.38], re: [1, -0.7, -0.3], ...wrist(36) },
        { t: 0.85, chPitch: 5, rh: [0.3, 0.85, 0.38], ...wrist(34) },
        { t: 1.08, chPitch: 12, rh: [0.29, 0.752, 0.43], re: [0.35, -1, -0.3], ...wrist(-52) },
        { t: 1.6, chPitch: 10, ...wrist(-48) },
        { t: 1.95, chPitch: 16, rh: [0.29, 0.79, 0.42], ...wrist(-10) },
        { t: 2.25, chPitch: 4, rh: [0.3, 0.86, 0.38], re: [1, -0.7, -0.3], ...wrist(36) },
        { t: 2.45, chPitch: 5, rh: [0.3, 0.85, 0.38], ...wrist(34) },
        { t: 2.68, chPitch: 12, rh: [0.29, 0.752, 0.43], re: [0.35, -1, -0.3], ...wrist(-52) },
        { t: 3.2, chPitch: 10, ...wrist(-48) },
      ],
      cues: [{ t: 0.35, text: 'Swinging it up with shrug and elbow' }, { t: 0.85, text: 'Drops straight to the bottom' }, { t: 1.95, text: 'Faster and faster' }],
    },
  })

  /* ── 提踵 ── */
  const rise = (h, z = 0) => ({ rf: [0.1, 0.08, 4, 0, h], lf: [-0.1, 0.08, -4, 0, h], pel: [0, 0.97 + 0.13 * sin(h) - 0.06 * (1 - cos(h)), 0.01 + z + 0.13 * (1 - cos(h))] })
  const rest = (y, pz) => ({ rh: [0.17, y, 0.4 - pz], lh: [-0.17, y, 0.4 - pz] })
  const calf = (t, h) => { const r = rise(h); return { t, ...r, ...rest(1.1, r.pel[2]) } }
  add({
    id: 'bd-calf-raise', lessons: ['injury-calf-achilles', 'fitness-strength'], title: 'Slow calf raises', summary: 'Rise high, hold 1 second, lower over 3 seconds. Start with 3×12 on both feet, then one leg when easy. Stop if Achilles pain is above 3.',
    T: 6.2, place: 'baseline', poster: 1.9, view: 'side', camY: 0.9, views: { front: { dist: 3.9 }, side: { dist: 3.7 } },
    start: Object.assign({}, STAND, { hipPitch: 0, chPitch: 2, re: [0.5, -1, -0.3], le: [-0.5, -1, -0.3] }),
    props: (K, p) => [p.rod([-0.55, 1.06, 0.42], [0.55, 1.06, 0.42], 0.02, K.COL.wood), ...[-0.5, 0.5].flatMap(x => [p.rod([x, 0.02, 0.42], [x, 1.05, 0.42], 0.016, 0x55606A), p.box(x, 0.42, 0.05, 0.02, 0.36, 0x55606A)])],
    keys: [calf(0, 0), calf(0.4, 0), calf(0.9, 24), calf(1.4, 46), calf(2.4, 46), calf(3.4, 32), calf(4.4, 15), calf(5.4, 0), calf(6.2, 0)],
    cues: [{ t: 0, text: 'Touch rail or wall just for balance' }, { t: 0.4, text: 'Rise on both, weight to big toes' }, { t: 1.4, text: 'Hold 1 second at top, knees straight' }, { t: 2.4, text: 'Lower slowly, count to three' }, { t: 5.4, text: 'Touch heels lightly, go again' }],
    wrong: {
      title: 'Leaning and bouncing fast', why: 'You lean on the rail, lift your heels a little and slam back down. The calves do little and the Achilles takes extra pounding.', T: 3,
      keys: [0, 1, 2, 3, 4, 5, 6].map(i => { const r = rise(i % 2 ? 15 : 0, 0.02 + (i % 2 ? 0.02 : 0)); return { t: i * 0.45 + 0, ...r, hipPitch: 20, chPitch: 30, pel: [0, r.pel[1] - 0.045, r.pel[2] - 0.05], ...rest(1.1, r.pel[2] - 0.05) } }).concat([{ t: 3 }]),
      cues: [{ t: 0, text: 'Leaning your weight on the rail' }, { t: 0.45, text: 'Half a rise, then slam down' }, { t: 1.35, text: 'Bouncing instead of using calves' }],
    },
  })

  /* ── 单腿硬拉 ── */
  // One pose for each hinge angle: trunk and back leg tip together like a seesaw over the left leg.
  const hinge = (t, A, o = {}) => {
    const hp = A * 0.92, cp = 4 + A * 0.94, pel = [-0.02, 0.962 - 0.05 * sin(A), -0.1 * sin(A)], hip = [pel[1] - 0.04 * cos(hp), pel[2] - 0.04 * sin(hp)]
    const heel = Math.min(88, A * 1.12), an = [hip[0] - 0.852 * cos(A), hip[1] - 0.852 * sin(A)]
    const ball = A < 4 ? [0.08, 0] : [an[1] + 0.13 * cos(heel), Math.max(0.016, an[0] - 0.06 * cos(heel) - 0.13 * sin(heel) - 0.02)]
    const sh = [pel[1] + 0.14 * cos(hp) + 0.37 * cos(cp), 0.14 * sin(hp) + 0.37 * sin(cp)]
    return { t, hipPitch: hp, chPitch: cp, pel, rf: [0.08, ball[0], 2, ball[1], A < 4 ? 0 : heel], rh: [0.21, sh[0] - 0.6, sh[1] + 0.01], lh: [-0.21, sh[0] - 0.6, sh[1] + 0.01], ...o }
  }
  add({
    id: 'bd-hip-hinge', lessons: ['fitness-strength'], title: 'Single-leg deadlift (no weight)', summary: 'Like a seesaw: torso tips forward, back leg lifts; fold at the hip, not the waist. 8 per side, hold a wall if wobbly. Stop if your back hurts or your leg goes numb.',
    T: 7, place: 'baseline', poster: 3.4, view: 'side', camY: 0.88, views: { front: { dist: 5 }, side: { dist: 4.5 } }, look: [0, 0, 2.6],
    start: Object.assign({}, STAND, { lf: [-0.09, 0.08, 0, 0, 0], rf: [0.08, 0.08, 2, 0, 0] }),
    keys: [hinge(0, 0), hinge(0.5, 0), { t: 0.62, rf: [0.08, 0.07, 2, 0.03, 12] }, hinge(1.0, 14), hinge(1.5, 30), hinge(2.0, 48), hinge(2.5, 64), hinge(3.1, 76), hinge(4.0, 76), hinge(4.5, 62), hinge(4.95, 44), hinge(5.4, 26), hinge(5.75, 11), { t: 6.05, rf: [0.08, 0.075, 2, 0.02, 8] }, hinge(6.2, 0), hinge(7, 0)],
    cues: [{ t: 0, text: 'Stand on left, knee slightly bent' }, { t: 1, text: 'Hips back, torso tips forward' }, { t: 2.5, text: 'Back heel reaches back, one straight line' }, { t: 3.1, text: 'Both hips face the floor, pause' }, { t: 4.5, text: 'Press left foot, squeeze glutes, stand' }],
    wrong: {
      title: 'Rounding your back to reach down', why: 'Your back rounds, the hip rolls open and the back leg sags. The lower back takes the load while glutes and hamstrings do nothing.', T: 6,
      keys: [
        hinge(0, 0), hinge(0.4, 0),
        hinge(1.1, 14, { hipPitch: 12, chPitch: 36, rh: [0.19, 0.8, 0.32], lh: [-0.2, 0.8, 0.32] }),
        { t: 1.8, pel: [-0.04, 0.86, -0.1], hipPitch: 26, hipRoll: -10, hipYaw: 16, chYaw: 8, chPitch: 78, rh: [0.17, 0.5, 0.52], lh: [-0.2, 0.5, 0.5], rf: [0.17, -0.42, 26, 0.12, 52] },
        { t: 2.6, pel: [-0.05, 0.8, -0.14], hipPitch: 34, hipRoll: -16, hipYaw: 24, chYaw: 10, chPitch: 104, rh: [0.15, 0.24, 0.56], lh: [-0.18, 0.22, 0.52], rf: [0.24, -0.52, 38, 0.2, 60] },
        { t: 3.5, pel: [-0.05, 0.8, -0.14], hipPitch: 34, hipRoll: -16, hipYaw: 24, chYaw: 10, chPitch: 104, rh: [0.15, 0.24, 0.56], lh: [-0.18, 0.22, 0.52], rf: [0.24, -0.52, 38, 0.2, 60] },
        { t: 4.4, pel: [-0.04, 0.86, -0.08], hipPitch: 20, hipRoll: -8, hipYaw: 10, chYaw: 4, chPitch: 62, rh: [0.18, 0.62, 0.46], lh: [-0.2, 0.62, 0.45], rf: [0.13, -0.28, 14, 0.1, 40] },
        hinge(5.2, 0, { hipRoll: 0, hipYaw: 0, chYaw: 0 }), hinge(6, 0),
      ],
      cues: [{ t: 1.1, text: 'Bends at the waist, not the hip' }, { t: 2.6, text: 'Back rounds, hip rolls open' }, { t: 4.4, text: 'Yanking yourself up with your back' }],
    },
  })

  /* ── 影子挥拍 ── */
  const READY = { hipYaw: 0, hipPitch: 14, chYaw: 0, chPitch: 24, rh: [0.12, 0.98, 0.34], rk: [-0.35, 0.55, 0.75], face: [-0.7, 0.35, -0.6], lt: 1, lh: [-0.1, 1, 0.4] }
  add({
    id: 'bd-shadow', lessons: ['practice-at-home'], noRacket: false, title: 'Shadow swing (forehand)', summary: 'No ball: turn slowly, pause, swing and finish balanced. 10 reps; at home, check around and overhead first. Stop if elbow or shoulder hurts.',
    T: 4.4, place: 'baseline', poster: 2.1, trail: [1.7, 2.75],
    keys: [
      { t: 0 },
      { t: 0.3, pel: [0, 0.83, 0] },
      { t: 0.55, pel: [0.04, 0.83, 0], hipYaw: 20, chYaw: 40, chPitch: 18, rh: [0.3, 1.06, 0.3], rk: [0.1, 0.86, 0.42], face: [0.55, -0.35, 0.6], rf: [0.38, 0.04, 40, 0.05, 6] },
      { t: 0.8, pel: [0.08, 0.84, 0], hipYaw: 42, hipPitch: 12, chYaw: 78, chPitch: 12, rh: [0.34, 1.14, 0.12], rk: [0.14, 0.92, -0.12], face: [0.85, -0.1, 0.4], lt: 1, rf: [0.42, 0.0, 62, 0, 0], lf: [-0.3, 0.08, 8, 0, 12] },
      { t: 1.25, pel: [0.14, 0.8, -0.02], hipYaw: 56, hipPitch: 12, chYaw: 102, chPitch: 10, rh: [0.42, 1.28, -0.3], rk: [0.12, 0.72, -0.68], face: [0.92, -0.25, -0.05], lt: 0, lh: [0.5, 1.18, 0.46], rf: [0.42, 0.0, 62, 0, 0], lf: [-0.3, 0.08, 8, 0, 20] },
      { t: 1.7, pel: [0.14, 0.8, -0.02], hipYaw: 56, chYaw: 102, rh: [0.42, 1.28, -0.3], rk: [0.12, 0.72, -0.68], face: [0.92, -0.25, -0.05], lh: [0.5, 1.18, 0.46], rf: [0.42, 0.0, 62, 0, 0] },
      { t: 1.92, pel: [0.14, 0.8, 0.02], hipYaw: 34, chYaw: 82, chPitch: 10, rh: [0.52, 0.9, -0.2], rk: [0.3, -0.35, -0.88], face: [0.8, -0.5, 0.35], lh: [0.42, 1.12, 0.5], rf: [0.42, 0.0, 52, 0, 16] },
      { t: 2.02, pel: [0.12, 0.84, 0.05], hipYaw: 14, chYaw: 48, rh: [0.54, 0.84, 0.12], rk: [0.72, -0.42, -0.55], face: [0.62, -0.1, 0.78], lh: [0.16, 1.15, 0.42] },
      { t: 2.1, pel: [0.1, 0.87, 0.07], hipYaw: 2, chYaw: 18, chPitch: 8, rh: [0.44, 0.96, 0.4], rk: [0.95, -0.16, 0.18], face: [-0.18, 0.02, 0.98], lh: [-0.02, 1.16, 0.36] },
      { t: 2.2, pel: [0.08, 0.89, 0.09], hipYaw: -8, chYaw: -8, rh: [0.24, 1.16, 0.6], rk: [0.62, 0.52, 0.58], face: [-0.72, 0.08, 0.68], lh: [-0.18, 1.18, 0.3] },
      { t: 2.37, pel: [0.05, 0.9, 0.1], hipYaw: -22, chYaw: -44, chPitch: 6, rh: [-0.12, 1.38, 0.42], rk: [-0.55, 0.62, 0.3], face: [-0.7, -0.6, -0.3], lh: [-0.36, 1.16, 0.2], rf: [0.4, 0.03, 20, 0, 42] },
      { t: 2.58, pel: [0.02, 0.89, 0.1], hipYaw: -28, chYaw: -58, chPitch: 6, rh: [-0.27, 1.44, 0.24], rk: [-0.72, 0.1, -0.68], face: [-0.35, -0.86, 0.25], lh: [-0.4, 1.2, 0.18] },
      { t: 3.5, pel: [0.02, 0.89, 0.1], hipYaw: -28, chYaw: -58, rh: [-0.27, 1.44, 0.24], rk: [-0.72, 0.1, -0.68], face: [-0.35, -0.86, 0.25], lh: [-0.4, 1.2, 0.18], rf: [0.4, 0.03, 20, 0, 42], lf: [-0.3, 0.08, 8, 0, 10] },
      { t: 3.95, pel: [0, 0.86, 0.05], hipYaw: -6, hipPitch: 14, chYaw: -12, chPitch: 18, rh: [-0.02, 1.06, 0.38], rk: [-0.4, 0.66, 0.6], face: [-0.75, 0.3, -0.5], lt: 0.9, lh: [-0.14, 1.06, 0.38], rf: [0.34, 0.06, 14, 0.05, 20], lf: [-0.3, 0.08, -4, 0, 8] },
      { t: 4.4, pel: [0, 0.84, 0], ...READY, rf: [0.3, 0.08, 14, 0, 6], lf: [-0.3, 0.08, -14, 0, 6] },
    ],
    cues: [{ t: 0.3, text: 'Ball\'s coming: shoulders turn the racket' }, { t: 1.25, text: 'Pause: sideways? Left hand in front?' }, { t: 1.92, text: 'Turn hips, racket head drops' }, { t: 2.1, text: '“Hit” out front; whoosh goes here' }, { t: 2.58, text: 'Finish at left shoulder, hold 1 second' }, { t: 3.95, text: 'Back to ready, go again' }],
    wrong: {
      title: 'Swinging just the arm', why: 'Your chest stays front and only the arm swings. The more you repeat it, the deeper the bad habit, and elbow and shoulder tire first.', T: 2.8,
      keys: [
        { t: 0 },
        { t: 0.6, pel: [0.02, 0.9, 0], hipYaw: 4, hipPitch: 6, chYaw: 12, chPitch: 8, rh: [0.48, 1.0, -0.04], rk: [0.68, 0.1, -0.7], face: [0.62, -0.05, 0.75], lt: 0, lh: [-0.26, 0.95, 0.16] },
        { t: 0.96, rh: [0.5, 0.98, 0.02], rk: [0.82, -0.02, -0.5], face: [0.42, 0, 0.9] },
        { t: 1.1, chYaw: 4, rh: [0.44, 1.0, 0.3], rk: [0.97, 0.02, 0.14], face: [-0.14, 0, 0.99] },
        { t: 1.22, chYaw: -4, rh: [0.32, 1.04, 0.52], rk: [0.74, 0.12, 0.64], face: [-0.64, 0, 0.74] },
        { t: 1.42, chYaw: -8, rh: [0.08, 1.08, 0.5], rk: [-0.3, 0.2, 0.93], face: [-0.93, 0, -0.3] },
        { t: 2.0, pel: [0.02, 0.9, 0], chYaw: -4, rh: [0.14, 1.02, 0.42], rk: [0.0, 0.4, 0.9], face: [-0.9, 0.2, 0], lh: [-0.26, 0.95, 0.16] },
        { t: 2.8, pel: [0, 0.84, 0], ...READY },
      ],
      cues: [{ t: 0.6, text: 'No shoulder turn, just arm pulled back' }, { t: 1.1, text: 'Hips still, all arm' }, { t: 1.42, text: 'Racket stops halfway, no follow-through' }],
    },
  })
})()
