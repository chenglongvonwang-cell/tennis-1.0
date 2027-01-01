/* 底线 · tennis skeleton. Pure maths, no drawing: keyframes in, joint positions, racket and ball out.
   Authoring space: x = player's right, y = up, z = forward to the net, metres, degrees. solve() returns three.js space (z negated). */
;(function (root) {
  'use strict'
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a || 1e-9), 0, 1); return t * t * (3 - 2 * t) }
  const v = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], mad: (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: a => Math.hypot(a[0], a[1], a[2]), mix: (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)],
    norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1e-9; return [a[0] / l, a[1] / l, a[2] / l] },
  }
  const UP = [0, 1, 0]
  // Body of a 1.75 m adult, metres. fore reaches to the middle of the fist on the handle.
  const B = { hipW: 0.09, thigh: 0.43, shin: 0.43, ankle: 0.08, toe: 0.13, spine: 0.1, torso: 0.42, shoulderW: 0.185, upper: 0.3, fore: 0.33, head: 0.2 }
  const RACKET = { len: 0.685, hand: 0.075, sweet: 0.53, headL: 0.34, headW: 0.262, two: 0.105 } // distances from the butt
  const COURT = { L: 11.885, single: 4.115, double: 5.485, service: 6.4, netC: 0.914, netP: 1.07, base: 12.2 }
  const PLACE = { baseline: [0, 12.2], midcourt: [0, 7.6], net: [0, 3], service: [0, 6.4], 'serve-deuce': [0.7, 12.3], 'serve-ad': [-0.7, 12.3], home: [0, 12.2] }

  const READY = {
    pel: [0, 0.84, 0], hipYaw: 0, hipPitch: 14, hipRoll: 0, chYaw: 0, chPitch: 24, chRoll: 0,
    rh: [0.12, 0.98, 0.34], rk: [-0.35, 0.55, 0.75], face: [-0.7, 0.35, -0.6], lh: [-0.1, 1.0, 0.4], lg: 0, lt: 1,
    re: [0.55, -1, -0.45], le: [-0.55, -1, -0.45], rf: [0.3, 0.08, 14, 0, 6], lf: [-0.3, 0.08, -14, 0, 6], rkn: [0, 0, 0], lkn: [0, 0, 0],
  }
  const SCALAR = ['hipYaw', 'hipPitch', 'hipRoll', 'chYaw', 'chPitch', 'chRoll', 'lg', 'lt'], VEC = ['pel', 'rh', 'lh', 're', 'le', 'rf', 'lf', 'rkn', 'lkn']

  // Racket orientation as a quaternion: Y axis = butt to tip, Z axis = string normal (the side that hits a forehand).
  function quat(rk, face) {
    const y = v.norm(rk); let z = v.mad(face, y, -v.dot(face, y)); z = v.len(z) < 1e-4 ? v.norm(v.cross(y, [0.3, 0.9, 0.2])) : v.norm(z)
    const x = v.cross(y, z), m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], tr = m[0] + m[4] + m[8]
    let q
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4] }
    else if (m[0] > m[4] && m[0] > m[8]) { const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s] }
    else if (m[4] > m[8]) { const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s] }
    else { const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s] }
    return q
  }
  const axes = q => { const l = Math.hypot(...q) || 1, [x, y, z, w] = q.map(k => k / l); return { y: [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], z: [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)] } }

  // Monotone cubic through the keys: never overshoots, so a planted foot stays planted.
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

  // Two-bone reach. Returns the joint in between and how far the target is out of range.
  function bend2(a, c, l1, l2, hint) {
    const d = v.sub(c, a), D = v.len(d), max = (l1 + l2) * 0.998, min = Math.abs(l1 - l2) + 0.02, L = clamp(D, min, max), y = v.norm(d)
    const e = L === D ? c : v.mad(a, y, L), k = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)
    let h = v.mad(hint, y, -v.dot(hint, y)); h = v.len(h) < 1e-4 ? [0, 0, 1] : v.norm(h)
    return { mid: v.add(v.mad(a, y, k * l1), v.mul(h, Math.sqrt(1 - k * k) * l1)), end: e, over: Math.max(0, D - max) }
  }

  // Yaw: positive turns to the player's right. Pitch: lean toward the way you face. Roll: lean to the right.
  function frame(yaw, pitch, roll) {
    const y = rad(yaw), p = rad(pitch), q = rad(roll), f0 = [Math.sin(y), 0, Math.cos(y)], r0 = [Math.cos(y), 0, -Math.sin(y)]
    const u = v.add(v.mul(UP, Math.cos(p)), v.mul(f0, Math.sin(p))), f = v.sub(v.mul(f0, Math.cos(p)), v.mul(UP, Math.sin(p)))
    return { f, u: v.add(v.mul(u, Math.cos(q)), v.mul(r0, Math.sin(q))), r: v.sub(v.mul(r0, Math.cos(q)), v.mul(u, Math.sin(q))) }
  }

  const G = 9.81
  function prepare(spec0, variant) {
    const spec = variant === 'wrong' && spec0.wrong ? Object.assign({}, spec0, spec0.wrong, { id: spec0.id }) : spec0
    const keys = [], cur = Object.assign({}, READY, spec.start || {})
    for (const k of spec.keys) { Object.assign(cur, k); keys.push(Object.assign({}, cur)) }
    keys.sort((a, b) => a.t - b.t)
    const ts = keys.map(k => k.t), ch = {}
    for (const n of SCALAR) ch[n] = curve(ts, keys.map(k => k[n]))
    for (const n of VEC) { const fs = READY[n].map((_, i) => curve(ts, keys.map(k => k[n][i] || 0))); ch[n] = t => fs.map(f => f(t)) }
    const qs = keys.map(k => quat(k.rk, k.face)); for (let i = 1; i < qs.length; i++) if (qs[i].reduce((n, x, j) => n + x * qs[i - 1][j], 0) < 0) qs[i] = qs[i].map(x => -x)
    const qf = [0, 1, 2, 3].map(i => curve(ts, qs.map(q => q[i])))
    const at = Array.isArray(spec.place) ? spec.place : PLACE[spec.place || 'baseline'] || PLACE.baseline

    function body(t) {
      const p = {}; for (const n in ch) p[n] = ch[n](t)
      const H = frame(p.hipYaw, p.hipPitch, p.hipRoll), C = frame(p.chYaw, p.chPitch, p.chRoll)
      const base = v.mad(p.pel, H.u, 0.04), neck = v.mad(v.mad(base, H.u, B.spine), C.u, B.torso)
      const off = q => [p.pel[0] + q[0], q[1], p.pel[2] + q[2]] // hands are given beside the pelvis, heights above the ground
      const ax = axes(qf.map(f => f(t))), over = {}
      const inChest = q => v.add(v.add(v.mul(C.r, q[0]), v.mul(C.u, q[1])), v.mul(C.f, q[2]))
      const arm = (s, target, hint, name) => {
        let sh = v.add(v.mad(neck, C.u, -0.05), v.mul(C.r, s * B.shoulderW))
        const d = v.sub(target, sh), D = v.len(d), reach = (B.upper + B.fore) * 0.94 // the shoulder blade gives a little when reaching
        if (D > reach) sh = v.mad(sh, v.norm(d), Math.min(0.075, D - reach))
        const k = bend2(sh, target, B.upper, B.fore, inChest(hint)); over[name] = k.over
        return { sh, el: k.mid, hand: k.end }
      }
      const R = arm(1, off(p.rh), p.re, 'arm R'), butt = v.mad(R.hand, ax.y, -RACKET.hand)
      const pt = d => v.mad(butt, ax.y, d)
      let lh = off(p.lh)
      if (p.lt > 0) lh = v.mix(lh, v.mad(pt(0.3), ax.z, -0.02), p.lt)
      if (p.lg > 0) lh = v.mix(lh, pt(RACKET.hand + RACKET.two), p.lg)
      const L = arm(-1, lh, p.le, 'arm L')
      const leg = (s, f, kn, name) => {
        const y = rad(f[2]), dir = [Math.sin(y), 0, Math.cos(y)], h = rad(f[4] || 0), ball = [f[0], (f[3] || 0) + 0.02, f[1]]
        const an = v.add(v.mad(ball, dir, -B.toe * Math.cos(h)), [0, (B.ankle - 0.02) * Math.cos(h) + B.toe * Math.sin(h), 0])
        const hip = v.add(v.mad(p.pel, H.u, -0.04), v.mul(H.r, s * B.hipW)), k = bend2(hip, an, B.thigh, B.shin, v.add(v.add(v.mul(dir, 1.2), v.mul(H.f, 0.5)), kn))
        over[name] = k.over
        return { hip, knee: k.mid, ankle: k.end, dir, heel: h, ball, up: v.add(v.mul(UP, Math.cos(h)), v.mul(dir, Math.sin(h))) }
      }
      return { t, p, H, C, base, neck, arms: [L, R], legs: [leg(-1, p.lf, p.lkn, 'leg L'), leg(1, p.rf, p.rkn, 'leg R')], rk: ax, butt, tip: pt(RACKET.len), sweet: pt(RACKET.sweet), handR: R.hand, handL: L.hand, over }
    }

    // Ball: waypoints joined by parabolas. `at` is a point, 'racket', 'left' or 'right'; `hold` keeps it in that hand until the next one.
    const wp = (spec.ball || []).map(w => Object.assign({}, w))
    const palm = (b, side) => v.add(side === 'left' ? b.handL : b.handR, side === 'left' ? [0, 0.06, 0.02] : [0, 0.05, 0.05])
    const spot = (w, t) => Array.isArray(w.at) ? w.at : w.at === 'racket' ? v.mad(body(t).sweet, body(t).rk.z, w.side === 'back' ? -0.035 : 0.035) : palm(body(t), w.at)
    wp.forEach(w => { if (!w.hold) w.pos = spot(w, w.t) })
    function ball(t) {
      if (!wp.length || t < wp[0].t) return wp.length && wp[0].hold ? spot(wp[0], t) : null
      let i = 0; while (i < wp.length - 1 && t >= wp[i + 1].t) i++
      const a = wp[i], b = wp[i + 1]
      if (a.hold) return spot(a, t)
      if (!b) { // after the last point: one low bounce, then gone
        const d = wp[i - 1], T = t - a.t; if (!d || T > 0.7) return null
        const vv = v.mul(v.sub(a.pos, d.pos || a.pos), 0.55 / Math.max(0.1, a.t - d.t)), y = a.pos[1] + 2.6 * T - G / 2 * T * T
        return a.pos[1] > 0.3 ? null : [a.pos[0] + vv[0] * T, Math.max(0.033, y), a.pos[2] + vv[2] * T]
      }
      const bp = b.pos || spot(b, b.t), T = b.t - a.t, s = t - a.t, g = G * (a.g == null ? 1 : a.g), k = s / T
      return [lerp(a.pos[0], bp[0], k), a.pos[1] + ((bp[1] - a.pos[1]) / T + g * T / 2) * s - g / 2 * s * s, lerp(a.pos[2], bp[2], k)]
    }
    const hits = wp.filter(w => w.at === 'racket').map(w => w.t)

    // Gaze: the ball while it is in play for this shot, otherwise the net. Averaged over a short window so the head never snaps.
    const lookAt = t => { const l = spec.look; if (Array.isArray(l)) return l; const q = ball(t); const last = hits.filter(h => h <= t).pop(); if (q && !(last != null && t > last + 0.16 && !hits.some(h => h > t))) return q; const b = body(t); return [b.p.pel[0] * 0.5, 1.1, b.p.pel[2] + 9] }
    function gaze(t, b) {
      let d = [0, 0, 0]; const e = v.mad(b.neck, b.C.u, 0.16)
      for (let k = -4; k <= 4; k++) d = v.add(d, v.norm(v.sub(lookAt(clamp(t + k * 0.035, 0, spec.T)), e)))
      d = v.norm(d)
      let yaw = deg(Math.atan2(d[0], d[2])) - b.p.chYaw; yaw = ((yaw + 540) % 360) - 180
      const y = b.p.chYaw + clamp(yaw, -78, 78), pitch = clamp(deg(Math.asin(clamp(-d[1], -1, 1))), -62, 48)
      return frame(y, pitch, b.p.chRoll * 0.35)
    }

    const Z = a => [a[0], a[1], -a[2]]
    function solve(t) {
      const b = body(t), F = gaze(t, b), bl = ball(t), fr = o => { const y = Z(o.u || o.y), z = Z(o.f || o.z); return { x: v.cross(y, z), y, z } }
      return {
        t, p: b.p, pelvis: Z(b.p.pel), base: Z(b.base), neck: Z(b.neck), pel: fr(b.H), chest: fr(b.C), headF: fr(F), head: Z(v.add(v.mad(b.neck, b.C.u, 0.085), v.mul(F.u, 0.095))),
        arms: b.arms.map(a => ({ sh: Z(a.sh), el: Z(a.el), hand: Z(a.hand) })),
        legs: b.legs.map(l => ({ hip: Z(l.hip), knee: Z(l.knee), ankle: Z(l.ankle), foot: fr({ y: l.up, z: v.sub(v.mul(l.dir, Math.cos(l.heel)), v.mul(UP, Math.sin(l.heel))) }) })),
        racket: Object.assign({ butt: Z(b.butt), tip: Z(b.tip), sweet: Z(b.sweet) }, { f: fr(b.rk) }), ball: bl && Z(bl), over: b.over,
      }
    }
    return { spec, solve, body, ball, hits, wp, at, T: spec.T }
  }

  // Automatic checks a motion must pass before anyone looks at it.
  function check(spec0, variant) {
    const e = [], wrong = variant === 'wrong'
    let m; try { m = prepare(spec0, variant) } catch (x) { return ['Nicht lesbar: ' + x.message] }
    const s = m.spec, HZ = 60, N = Math.ceil(s.T * HZ), seen = new Set(), say = (k, msg) => { if (!seen.has(k)) { seen.add(k); e.push(msg) } }
    if (!s.keys || s.keys.length < 3) e.push('keys braucht mindestens 3')
    const ts = s.keys.map(k => k.t); if (ts.some((t, i) => i && t <= ts[i - 1])) e.push('t in keys muss ansteigen'); if (ts[0] !== 0) e.push('t des ersten key muss 0 sein')
    let prev = null
    const seg = (a, b, q) => { const d = v.sub(b, a), t = clamp(v.dot(v.sub(q, a), d) / (v.dot(d, d) || 1), 0, 1); return v.len(v.sub(q, v.mad(a, d, t))) }
    for (let i = 0; i <= N; i++) {
      const t = i / HZ, b = m.body(Math.min(t, s.T)), T = 't=' + t.toFixed(2)
      for (const k in b.over) if (b.over[k] > 0.03) say(k, `${T} ${{ 'arm R': 'Rechte Hand', 'arm L': 'Linke Hand', 'leg R': 'rechter Fuß', 'leg L': 'linker Fuß' }[k]} erreicht das Ziel nicht, ${Math.round(b.over[k] * 100)} cm fehlen (Becken zu hoch oder zu weit weg, oder Handposition zu weit)`)
      if (b.tip[1] < 0.02 || b.butt[1] < 0.02) say('ground', T + ' Schläger steckt im Boden')
      const sep = Math.abs(((b.p.chYaw - b.p.hipYaw + 540) % 360) - 180); if (sep > 62) say('sep', `${T} Schulter- und Hüftdrehung weichen um ${Math.round(sep)}° ab, mehr als 62°`)
      const headC = v.mad(b.neck, b.C.u, 0.18)
      for (const d of [0.25, 0.4, 0.53, 0.68]) { const q = v.mad(b.butt, b.rk.y, d); if (v.len(v.sub(q, headC)) < 0.115) say('rhead', T + ' Schläger geht durch den Kopf'); if (seg(b.base, v.mad(b.neck, b.C.u, -0.08), q) < 0.1) say('rbody', T + ' Schläger geht durch den Rumpf') }
      b.arms.forEach((a, k) => { if (seg(b.base, v.mad(b.neck, b.C.u, -0.12), a.hand) < 0.105) say('hbody' + k, `${T} Hand (${k ? 'Rechts' : 'Links'}) steckt im Rumpf`); if (v.len(v.sub(a.hand, headC)) < 0.1) say('hhead' + k, `${T} Hand (${k ? 'Rechts' : 'Links'}) steckt im Kopf`) })
      if (prev) {
        b.legs.forEach((l, k) => { const f = k ? b.p.rf : b.p.lf, g = k ? prev.p.rf : prev.p.lf; const slide = Math.hypot(f[0] - g[0], f[1] - g[1]) * HZ; if ((f[3] || 0) < 0.008 && (g[3] || 0) < 0.008 && slide > 0.5) say('slide' + k, `${T} Fuß (${k ? 'Rechts' : 'Links'}) rutscht mit ${slide.toFixed(1)} m/s am Boden (bewegtem Fuß lift geben oder slide:true setzen)`) })
        const tip = v.len(v.sub(b.tip, prev.tip)) * HZ; if (tip > 48) say('tip', `${T} Schlägerkopftempo ${Math.round(tip)} m/s, zu schnell`)
        const hv = v.len(v.sub(b.handR, prev.handR)) * HZ; if (hv > 16) say('hand', `${T} Tempo der rechten Hand ${Math.round(hv)} m/s, zu schnell`)
      }
      if (Math.max(...b.legs.map((l, k) => 0)) === 0 && (b.p.rf[3] || 0) > 0.02 && (b.p.lf[3] || 0) > 0.02 && !s.jump) say('air', T + ' beide Füße gleichzeitig in der Luft (für einen echten Sprung jump:true setzen)')
      prev = b
    }
    if (s.slide) { for (let i = e.length - 1; i >= 0; i--) if (/贴地滑动/.test(e[i])) e.splice(i, 1) }
    const D = m.at[1]
    for (const h of m.hits) {
      const a = m.body(h - 0.008), b = m.body(h + 0.008), sv = v.mul(v.sub(b.sweet, a.sweet), 1 / 0.016), sp = v.len(sv), out = v.sub(m.ball(h + 0.03) || [0, 0, 0], m.ball(h + 0.002) || [0, 0, 0]), o = v.norm(out), c = m.body(h)
      const w = m.wp.find(q => q.at === 'racket' && q.t === h), n = w.side === 'back' ? v.mul(c.rk.z, -1) : c.rk.z, dot = v.dot(n, o)
      if (sp < (w.soft ? 0.3 : 4)) e.push(`Treffer t=${h}: Schlägerkopftempo nur ${sp.toFixed(1)} m/s (bei Volley oder sanftem Schieben soft:true am ball-Punkt setzen)`)
      if (sp > 1 && v.dot(v.norm(sv), o) < 0.2) e.push(`Treffer t=${h}: Schlägerbewegung passt nicht zur Flugrichtung des Balls`)
      if (!wrong && dot < 0.88) e.push(`Treffer t=${h}: Schlägerfläche weicht ${Math.round(deg(Math.acos(clamp(dot, -1, 1))))}° von der Flugrichtung ab, erlaubt sind unter 28° ${dot < -0.5 ? '(Rückseite wird benutzt; für Rückhand side:"back" setzen)' : ''}`)
      if (h < 0.05 || h > s.T - 0.2) e.push(`Treffer t=${h}: zu nah am Anfang oder Ende der Bewegung`)
    }
    if (!s.noNet) for (let i = 1; i < m.wp.length; i++) {
      const a = m.wp[i - 1], b = m.wp[i]; if (a.hold || !a.pos || !b.pos) continue
      if ((a.pos[2] - D) * (b.pos[2] - D) < 0) { const k = (D - a.pos[2]) / (b.pos[2] - a.pos[2]), q = m.ball(a.t + k * (b.t - a.t)); if (q && q[1] < 0.95 && !wrong) e.push(`t=${(a.t + k * (b.t - a.t)).toFixed(2)} Ball quert das Netz in ${q[1].toFixed(2)} m Höhe, in der Mitte ist es schon 0.914 m hoch`); if (q && q[1] > 5 && !s.lob) e.push(`Ball quert das Netz in ${q[1].toFixed(1)} m Höhe, zu hoch (für Lob lob:true setzen)`) }
      const sp = v.len(v.sub(b.pos, a.pos)) / (b.t - a.t); if (sp > 55) e.push(`ball[${i - 1}]→[${i}] mittleres Balltempo ${Math.round(sp * 3.6)} km/h, zu schnell`)
      if (b.t <= a.t) e.push('t in ball muss ansteigen')
    }
    return e
  }

  root.TN_RIG = { rad, deg, clamp, lerp, smooth, v, B, RACKET, COURT, PLACE, READY, prepare, check, frame }
  root.TN_MOTIONS = root.TN_MOTIONS || []
  root.TN_MODELS = root.TN_MODELS || []
})(typeof window !== 'undefined' ? window : globalThis)
