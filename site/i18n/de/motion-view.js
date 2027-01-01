// Motion viewer: draws the rig with three.js and provides the player used in lessons and in the motion library.
;(function () {
  'use strict'
  const R = window.TN_RIG
  const { v: V, clamp, lerp, rad } = R
  const CDNS = ['vendor/three.min.js', 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js', 'https://unpkg.com/three@0.149.0/build/three.min.js']
  let threeP = null
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE)
    if (threeP) return threeP
    const tryAt = i => new Promise((ok, no) => {
      const s = document.createElement('script')
      s.src = CDNS[i]
      s.onload = () => { const T = window.THREE; if (!T) return no(new Error('three')); if ('legacyMode' in T.ColorManagement) T.ColorManagement.legacyMode = false; T.ColorManagement.enabled = true; ok(T) }
      s.onerror = () => { s.remove(); i + 1 < CDNS.length ? tryAt(i + 1).then(ok, no) : no(new Error('three')) }
      document.head.appendChild(s)
    })
    threeP = tryAt(0)
    threeP.catch(() => { threeP = null })
    return threeP
  }

  const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const COL = { shirt: 0xF3F6F8, shirt2: 0xD5DEE6, shorts: 0x1D2E40, skin: 0xDDA988, hair: 0x2A211D, sock: 0xFFFFFF, shoe: 0xF7F9FA, sole: 0x2B3440, cap: 0xDDF13C, frame: 0xE2462F, frame2: 0x1A2027, grip: 0x20262C, string: 0xF6F8EC, ball: 0xDDF13C, steel: 0xB9C3CB, wood: 0xB98B57, right: 0xF0A62B, left: 0x2F7FD0, accent: 0xE2462F, base: 0x20262E }
  const SURFACE = { hard: { court: 0x2F6FAF, out: 0x3F8C66, dark: 0.62 }, clay: { court: 0xC0613A, out: 0xA94F2C, dark: 0.62 }, grass: { court: 0x5C9A4A, out: 0x447C3A, dark: 0.62 } }
  const surfaceOf = () => SURFACE[document.documentElement.dataset.surface] || SURFACE.hard

  // ───────── Kit: materials and shapes shared by the figure, the props and the gear models ─────────
  function makeKit(T) {
    const mats = {}
    const mat = (color, o) => { const k = color + JSON.stringify(o || {}); return mats[k] || (mats[k] = new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.72, metalness: 0.02, side: T.DoubleSide }, o))) }
    const mesh = (geo, m, shadow) => { const x = new T.Mesh(geo, typeof m === 'number' ? mat(m) : m); x.castShadow = shadow !== false; x.receiveShadow = true; return x }
    // Tapered capsule along +Y from 0 to l.
    const limb = (r1, r2, l, seg) => {
      const pts = [], n = 6
      for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI / 2; pts.push(new T.Vector2(Math.max(0.0001, Math.cos(a) * r1), Math.sin(a) * r1)) }
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; pts.push(new T.Vector2(Math.max(0.0001, Math.cos(a) * r2), l + Math.sin(a) * r2)) }
      return new T.LatheGeometry(pts, seg || 18)
    }
    // Surface of revolution from [radius, y] pairs, smoothed.
    const lathe = (prof, seg) => new T.LatheGeometry(new T.SplineCurve(prof.map(p => new T.Vector2(Math.max(0.0001, p[0]), p[1]))).getPoints(28), seg || 24)
    const box = (w, h, d, m, p) => { const b = mesh(new T.BoxGeometry(w, h, d), m); if (p) b.position.set(...p); return b }
    const ball = (r, m, p, s) => { const b = mesh(new T.SphereGeometry(r, 24, 18), m); if (p) b.position.set(...p); if (s) b.scale.set(...s); return b }
    const rod = (a, b, r, m, r2) => { const d = V.sub(b, a), l = V.len(d), x = mesh(new T.CylinderGeometry(r2 == null ? r : r2, r, l, 12), m); x.position.set(...V.mix(a, b, 0.5)); x.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...V.norm(d))); return x }
    const group = (...xs) => { const g = new T.Group(); xs.forEach(x => g.add(x)); return g }
    // A tube through points; flat > 1 makes it deeper along Z, like a racket beam.
    const tube = (pts, r, m, { closed = false, flat = 1, seg = 90 } = {}) => { const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed), seg, r, 10, closed); g.scale(1, 1, flat); g.computeVertexNormals(); return mesh(g, m) }
    const ellipse = (rx, ry, cy, n = 48, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.sin(a) * rx, cy - Math.cos(a) * ry, 0] })
    // Racket: butt at the origin, tip along +Y, string normal along Z.
    function racket(o = {}) {
      const q = Object.assign({ len: 0.685, headL: 0.34, headW: 0.262, beam: 0.0085, flat: 1.35, frame: COL.frame, accent: COL.frame2, grip: COL.grip, string: COL.string, mains: 16, crosses: 19, strings: true }, o)
      const g = new T.Group(), rx = q.headW / 2, ry = q.headL / 2, cy = q.len - ry, fm = mat(q.frame, { roughness: 0.32, metalness: 0.15 }), am = mat(q.accent, { roughness: 0.4 })
      const head = tube(ellipse(rx - q.beam * 0.5, ry - q.beam * 0.5, cy), q.beam, fm, { closed: true, flat: q.flat }); g.add(head)
      const hy = 0.215 * q.len / 0.685, sx = rx * 0.74, sy = cy - ry * 0.68
      ;[-1, 1].forEach(s => g.add(tube([[s * 0.011, hy - 0.02, 0], [s * 0.018, hy + 0.04, 0], [s * sx * 0.72, lerp(hy, sy, 0.62), 0], [s * sx, sy, 0]], q.beam * 1.02, am, { flat: q.flat, seg: 30 })))
      const grip = mesh(new T.CylinderGeometry(0.0165, 0.0165, hy - 0.012, 8), q.grip); grip.position.y = (hy - 0.012) / 2 + 0.01; grip.scale.z = 0.86; g.add(grip)
      const butt = mesh(new T.CylinderGeometry(0.0175, 0.0205, 0.018, 8), q.grip); butt.position.y = 0.009; butt.scale.z = 0.9; g.add(butt)
      let bed = null
      if (q.strings) {
        const pos = [], ax = rx - q.beam, ay = ry - q.beam
        for (let i = 0; i < q.mains; i++) { const x = ((i + 0.5) / q.mains * 2 - 1) * ax * 0.94, h = ay * Math.sqrt(1 - (x / ax) ** 2); pos.push(x, cy - h, 0, x, cy + h, 0) }
        for (let i = 0; i < q.crosses; i++) { const y = ((i + 0.5) / q.crosses * 2 - 1) * ay * 0.95, w = ax * Math.sqrt(1 - (y / ay) ** 2); pos.push(-w, cy + y, 0, w, cy + y, 0) }
        const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); bed = new T.LineSegments(lg, new T.LineBasicMaterial({ color: q.string, transparent: true, opacity: 0.9 })); g.add(bed)
        const film = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: q.string, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false })); film.scale.set(ax, ay, 1); film.position.y = cy; g.add(film)
      }
      g.userData = { head, grip, butt, bed, cy, rx, ry, hy }
      return g
    }
    const tennisBall = (r = 0.033, color = COL.ball) => { const g = new T.Group(); g.add(mesh(new T.SphereGeometry(r, 24, 18), mat(color, { roughness: 0.95 }))); const p = []; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, k = 0.44 * Math.PI / 2; const x = Math.cos(a) + 0.42 * Math.cos(3 * a), y = Math.sin(a) - 0.42 * Math.sin(3 * a), z = 2 * Math.sqrt(0.42) * Math.sin(2 * a), l = Math.hypot(x, y, z); p.push([x / l * r * 1.004, y / l * r * 1.004, z / l * r * 1.004]) } g.add(tube(p, r * 0.045, 0xFFFFFF, { closed: true })); return g }
    return { T, THREE: T, mat, mesh, limb, lathe, box, ball, rod, group, tube, ellipse, racket, tennisBall, COL, rad, lerp, clamp }
  }

  // Props an author can place. Positions are player-frame metres: x right, z forward to the net.
  function propKit(K) {
    const at = (o, x, z, y) => { o.position.set(x, y || 0, -z); return o }
    return {
      cone: (x, z, color) => at(K.group(K.mesh(new K.T.ConeGeometry(0.1, 0.2, 18), color || 0xF08A24)), x, z, 0.1),
      target: (x, z, w = 1, l = 1, color) => { const m = K.mesh(new K.T.PlaneGeometry(w, l), new K.T.MeshBasicMaterial({ color: color || 0xDDF13C, transparent: true, opacity: 0.42, depthWrite: false }), false); m.rotation.x = -Math.PI / 2; return at(m, x, z, 0.012) },
      wall: (z, w = 8, h = 3) => { const g = K.group(K.box(w, h, 0.2, 0x7E9A8C, [0, h / 2, 0]), K.box(w, 0.05, 0.02, 0xFFFFFF, [0, 0.93, 0.11])); return at(g, 0, z + 0.1) },
      basket: (x, z) => { const g = K.group(K.box(0.3, 0.22, 0.3, K.mat(0x5A6670, { transparent: true, opacity: 0.55 }), [0, 0.7, 0])); [-1, 1].forEach(a => [-1, 1].forEach(b => g.add(K.rod([a * 0.14, 0, b * 0.14], [a * 0.14, 0.62, b * 0.14], 0.008, K.COL.steel)))); for (let i = 0; i < 14; i++) g.add(K.ball(0.033, K.COL.ball, [((i * 37) % 24 - 12) / 100, 0.81 + (i % 3) * 0.012, ((i * 53) % 24 - 12) / 100])); return at(g, x, z) },
      ladder: (x, z, n = 6) => { const g = new K.T.Group(); for (let i = 0; i <= n; i++) g.add(K.box(0.5, 0.008, 0.035, 0xDDF13C, [0, 0.006, -i * 0.45])); [-1, 1].forEach(s => g.add(K.box(0.03, 0.008, n * 0.45, 0xDDF13C, [s * 0.25, 0.006, -n * 0.225]))); return at(g, x, z) },
      person: (x, z, color, facing = 180) => { const g = K.group(K.mesh(K.lathe([[0, 0.8], [0.15, 0.82], [0.16, 1.0], [0.19, 1.3], [0.11, 1.45], [0.05, 1.5], [0, 1.5]]), color || 0x8896A2), K.ball(0.105, K.COL.skin, [0, 1.62, 0])); [-1, 1].forEach(s => g.add(K.rod([s * 0.13, 0.03, 0], [s * 0.09, 0.85, 0], 0.055, K.COL.shorts), K.rod([s * 0.2, 1.36, 0], [s * 0.24, 1.0, 0.16], 0.04, color || 0x8896A2))); g.rotation.y = K.rad(180 - facing); return at(g, x, z) },
      rod: (a, b, r, color) => K.rod([a[0], a[1], -a[2]], [b[0], b[1], -b[2]], r || 0.01, color || 0xF0A62B),
      box: (x, z, w, h, l, color) => at(K.box(w, h, l, color || 0x3C6E9E), x, z, h / 2),
      add: (obj, x, z, y) => at(obj, x, z, y),
    }
  }

  // ───────── Stage: one motion drawn into one scene ─────────
  function makeStage(T, spec0, variant, opt = {}) {
    const K = makeKit(T), m = R.prepare(spec0, variant), spec = m.spec, C = R.COURT
    const dark = opt.dark == null ? isDark() : opt.dark, SF = surfaceOf()
    const scene = new T.Scene(), sky = dark ? 0x0D1814 : 0xDCE8EA
    scene.background = new T.Color(sky); scene.fog = new T.Fog(sky, 18, 60)
    scene.add(new T.HemisphereLight(dark ? 0xB9D0E0 : 0xFFFFFF, dark ? 0x25352F : 0xB9C9C2, dark ? 0.6 : 0.68))
    const sun = new T.DirectionalLight(dark ? 0xEAF2FF : 0xFFF4E4, dark ? 0.9 : 0.8)
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02
    Object.assign(sun.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 24 }); scene.add(sun, sun.target)
    const world = new T.Group(); scene.add(world); if (opt.mirror) world.scale.x = -1

    // Court: the player's origin sits at m.at = [metres right of the centre line, metres from the net].
    const [ox, D] = m.at, court = new T.Group(); court.position.set(-ox, 0, -D); world.add(court)
    const tone = h => { const c = new T.Color(h); return dark ? c.multiplyScalar(SF.dark) : c }
    const flat = (w, l, x, z, c, y) => { const q = new T.Mesh(new T.PlaneGeometry(w, l), new T.MeshStandardMaterial({ color: c, roughness: 0.95 })); q.rotation.x = -Math.PI / 2; q.position.set(x, y, z); q.receiveShadow = true; court.add(q); return q }
    if (spec.scene === 'plain') flat(60, 60, 0, D, tone(0x6F857C), 0)
    else {
      flat(60, 80, 0, 0, tone(SF.out), -0.02); flat(C.double * 2, C.L * 2, 0, 0, tone(SF.court), 0)
      const W = 0.05, line = (x0, z0, x1, z1, w = W) => { const q = new T.Mesh(new T.PlaneGeometry(Math.abs(x1 - x0) + w, Math.abs(z1 - z0) + w), new T.MeshBasicMaterial({ color: dark ? 0xD8E0DC : 0xFFFFFF, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); q.rotation.x = -Math.PI / 2; q.position.set((x0 + x1) / 2, 0.004, (z0 + z1) / 2); court.add(q) }
      ;[-1, 1].forEach(s => { line(s * C.double, -C.L, s * C.double, C.L); line(s * C.single, -C.L, s * C.single, C.L); line(-C.double, s * C.L, C.double, s * C.L, 0.1); line(-C.single, s * C.service, C.single, s * C.service); line(0, s * C.L, 0, s * (C.L - 0.15)) }); line(0, -C.service, 0, C.service)
      if (spec.net !== false) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c2 = cv.getContext('2d'); c2.clearRect(0, 0, 64, 64); c2.strokeStyle = dark ? 'rgba(210,225,220,.75)' : 'rgba(20,32,28,.72)'; c2.lineWidth = 5; for (let i = 0; i <= 64; i += 32) { c2.beginPath(); c2.moveTo(i, 0); c2.lineTo(i, 64); c2.moveTo(0, i); c2.lineTo(64, i); c2.stroke() }
        const tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(80, 7)
        const ng = new T.PlaneGeometry(12.8, 1, 40, 1), np = ng.attributes.position, top = x => lerp(C.netC, C.netP, Math.min(1, Math.abs(x) / 6.4) ** 1.4)
        for (let i = 0; i < np.count; i++) np.setY(i, np.getY(i) > 0 ? top(np.getX(i)) : 0.02)
        court.add(new T.Mesh(ng, new T.MeshBasicMaterial({ map: tx, transparent: true, side: T.DoubleSide, depthWrite: false })))
        const tape = K.tube(Array.from({ length: 21 }, (_, i) => { const x = -6.4 + i * 0.64; return [x, top(x) - 0.03, 0] }), 0.03, 0xFFFFFF, { flat: 0.4 }); court.add(tape)
        court.add(K.box(0.05, C.netC, 0.02, 0xFFFFFF, [0, C.netC / 2, 0.012])); [-6.4, 6.4].forEach(x => court.add(K.rod([x, 0, 0], [x, C.netP + 0.03, 0], 0.04, 0x26302C)))
      }
    }
    const props = propKit(K)
    if (spec.props) { const got = spec.props(K, props); (Array.isArray(got) ? got : got ? [got] : []).forEach(o => world.add(o)) }

    // Pre-sampled run: trails and camera path read from this, so scrubbing is exact.
    const HZ = 60, N = Math.ceil(spec.T * HZ), S = []
    for (let i = 0; i <= N; i++) S.push(m.solve(Math.min(spec.T, i / HZ)))

    // Figure
    const fig = new T.Group(); world.add(fig)
    const part = (geo2, color, o) => { const x = K.mesh(geo2, typeof color === 'number' ? K.mat(color, o) : color); x.matrixAutoUpdate = false; x.frustumCulled = false; fig.add(x); return x }
    const M4 = new T.Matrix4(), vx = new T.Vector3(), vy = new T.Vector3(), vz = new T.Vector3()
    const setF = (obj, o, f, sx = 1, sy = 1, sz = 1) => { M4.makeBasis(vx.set(...f.x).multiplyScalar(sx), vy.set(...f.y).multiplyScalar(sy), vz.set(...f.z).multiplyScalar(sz)); M4.setPosition(o[0], o[1], o[2]); obj.matrix.copy(M4); obj.matrixWorldNeedsUpdate = true }
    const bone = (obj, a, b, hint, sx, sz) => { const y = V.norm(V.sub(b, a)); let z = V.mad(hint, y, -V.dot(hint, y)); z = V.len(z) < 1e-4 ? [0, 0, 1] : V.norm(z); setF(obj, a, { x: V.cross(y, z), y, z }, sx || 1, 1, sz || 1) }
    const sk = { roughness: 0.62 }
    const P = {
      thigh: [0, 1].map(() => part(K.limb(0.078, 0.052, R.B.thigh), COL.skin, sk)), short: [0, 1].map(() => part(K.limb(0.094, 0.086, 0.2), COL.shorts)),
      shin: [0, 1].map(() => part(K.lathe([[0.0, -0.05], [0.05, -0.02], [0.054, 0.08], [0.048, 0.2], [0.037, 0.36], [0.036, 0.43], [0, 0.45]]), COL.skin, sk)), sock: [0, 1].map(() => part(K.limb(0.042, 0.043, 0.12), COL.sock)),
      hip: part(new T.SphereGeometry(1, 24, 16), COL.shorts),
      torso: part(K.lathe([[0.0, -0.1], [0.138, -0.09], [0.146, 0.0], [0.142, 0.12], [0.164, 0.28], [0.162, 0.39], [0.098, 0.468], [0.058, 0.495], [0.0, 0.5]]), COL.shirt),
      sleeve: [0, 1].map(() => part(K.limb(0.066, 0.056, 0.15), COL.shirt)), upper: [0, 1].map(() => part(K.limb(0.05, 0.039, R.B.upper), COL.skin, sk)), fore: [0, 1].map(() => part(K.limb(0.041, 0.028, R.B.fore - 0.05), COL.skin, sk)),
      yoke: part(K.limb(0.066, 0.066, R.B.shoulderW * 2), COL.shirt), hand: [0, 1].map(() => part(new T.SphereGeometry(0.043, 16, 12), COL.skin, sk)), band: [0, 1].map(i => part(K.limb(0.034, 0.034, 0.05), i ? COL.accent : COL.shirt2)),
      neck: part(K.limb(0.048, 0.046, 0.1), COL.skin, sk), face: part(new T.SphereGeometry(1, 28, 20), COL.skin, sk), hair: part(new T.SphereGeometry(1, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), COL.hair),
      cap: part(new T.TorusGeometry(0.098, 0.013, 8, 36).rotateX(Math.PI / 2), COL.cap), brim: part(new T.CylinderGeometry(0.1, 0.1, 0.008, 28, 1, false, -1.05, 2.1), COL.cap), nose: part(new T.SphereGeometry(0.014, 10, 8), COL.skin, sk),
    }
    const foot = [0, 1].map(() => { const g = new T.Group(); g.matrixAutoUpdate = false; g.add(K.mesh(new T.CapsuleGeometry(0.043, 0.17, 6, 14).rotateX(Math.PI / 2).scale(1.0, 0.9, 1), K.mat(COL.shoe, { roughness: 0.5 })).translateZ(0.06).translateY(-0.035)); g.add(K.box(0.088, 0.018, 0.27, COL.sole, [0, -0.071, 0.055])); g.add(K.box(0.02, 0.03, 0.12, COL.accent, [0.036, -0.035, 0.05]), K.box(0.02, 0.03, 0.12, COL.accent, [-0.036, -0.035, 0.05])); fig.add(g); return g })
    const racket = K.racket(spec.racket || {}); racket.matrixAutoUpdate = false; if (spec.noRacket) racket.visible = false; fig.add(racket)
    const ballM = K.tennisBall(0.036, spec.ballColor || COL.ball); world.add(ballM)

    // Teaching aids: path of the racket head, path of the ball, contact point, shoulder and hip lines.
    const aids = new T.Group(); world.add(aids)
    const flatM = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false })
    const trailC = dark ? 0xFFD84A : 0xF2B01E, dots = []
    const tg = new T.BufferGeometry(), tp = new Float32Array((N + 1) * 6), ti = []
    S.forEach((s, i) => tp.set([...V.mix(s.racket.sweet, s.racket.tip, 0.2), ...s.racket.tip], i * 6)); for (let i = 0; i < N; i++) { const a = i * 2; ti.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
    tg.setAttribute('position', new T.BufferAttribute(tp, 3)); tg.setIndex(ti)
    const trail = new T.Mesh(tg, flatM(trailC, 0.42)); trail.frustumCulled = false; if (!spec.noRacket) aids.add(trail)
    const tFrom = spec.trail ? spec.trail[0] : Math.max(0, (m.hits[0] || spec.T * 0.5) - 0.55), tTo = spec.trail ? spec.trail[1] : spec.T
    S.forEach((s, i) => { if (i % 3 || !s.ball) return; const inHand = m.wp.some((w, k) => w.hold && s.t >= w.t && s.t < (m.wp[k + 1] || { t: 1e9 }).t); if (inHand) return; const d = new T.Mesh(new T.SphereGeometry(0.02, 8, 6), flatM(dark ? 0xE9F58A : 0xF7FFB0, 0.85)); d.position.set(...s.ball); d.userData.t = s.t; aids.add(d); dots.push(d) })
    const rings = m.hits.map(h => { const s = m.solve(h), g = new T.Mesh(new T.TorusGeometry(0.075, 0.007, 8, 32), flatM(0xE2462F, 0.95)); g.position.set(...s.ball); g.lookAt(...V.add(s.ball, s.racket.f.z)); g.userData.t = h; aids.add(g); return g })
    const bar = c => { const b = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1, 8).translate(0, 0.5, 0), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, depthTest: false })); b.matrixAutoUpdate = false; b.renderOrder = 8; aids.add(b); return b }
    const shBar = bar(0xE2462F), hipBar = bar(0x1E62A8)

    let cur = null
    function update(t) {
      const s = cur = m.solve(clamp(t, 0, spec.T))
      for (let i = 0; i < 2; i++) {
        const g = s.legs[i], a = s.arms[i], kf = V.norm(V.add(g.foot.z, s.pel.z))
        bone(P.thigh[i], g.hip, g.knee, kf); bone(P.short[i], g.hip, g.knee, kf); bone(P.shin[i], g.knee, g.ankle, kf); bone(P.sock[i], V.mad(g.ankle, V.norm(V.sub(g.knee, g.ankle)), 0.0), g.knee, kf); setF(foot[i], g.ankle, g.foot)
        bone(P.sleeve[i], a.sh, a.el, s.chest.z); bone(P.upper[i], a.sh, a.el, s.chest.z); bone(P.fore[i], a.el, a.hand, s.chest.z); setF(P.hand[i], a.hand, s.chest)
        const u = V.norm(V.sub(a.hand, a.el)); bone(P.band[i], V.mad(a.hand, u, -0.1), a.hand, s.chest.z)
      }
      setF(P.hip, s.pelvis, s.pel, 0.142, 0.115, 0.108)
      bone(P.torso, V.mad(s.base, s.pel.y, 0.05), s.neck, s.chest.z, 1, 0.68); bone(P.yoke, s.arms[0].sh, s.arms[1].sh, s.chest.y)
      bone(P.neck, V.mad(s.neck, s.chest.y, -0.02), s.head, s.headF.z)
      setF(P.face, s.head, s.headF, 0.086, 0.112, 0.099); setF(P.hair, V.mad(V.mad(s.head, s.headF.y, 0.022), s.headF.z, -0.008), s.headF, 0.095, 0.1, 0.104); setF(P.cap, V.mad(s.head, s.headF.y, 0.04), s.headF); setF(P.brim, V.mad(V.mad(s.head, s.headF.y, 0.04), s.headF.z, 0.07), s.headF); setF(P.nose, V.mad(V.mad(s.head, s.headF.z, 0.1), s.headF.y, -0.012), s.headF)
      setF(racket, s.racket.butt, s.racket.f)
      ballM.visible = !!s.ball; if (s.ball) { ballM.position.set(...s.ball); ballM.rotation.set(-t * 14, 0, t * 2) }
      const seg = (o, a, b) => { const d = V.sub(b, a), y = V.norm(d), z = V.norm(V.cross([0.01, 0, 1], y)); setF(o, a, { x: V.cross(y, z), y, z }, 1, V.len(d), 1) }
      const ext = (a, b) => [V.mad(a, V.sub(a, b), 0.35), V.mad(b, V.sub(b, a), 0.35)]
      seg(shBar, ...ext(s.arms[0].sh, s.arms[1].sh)); seg(hipBar, ...ext(s.legs[0].hip, s.legs[1].hip))
      const i0 = clamp(Math.round(tFrom * HZ), 0, N), i1 = clamp(Math.floor(Math.min(t, tTo) * HZ), i0, N); tg.setDrawRange(i0 * 6, (i1 - i0) * 6)
      dots.forEach(d => { d.visible = d.userData.t <= t + 0.001 && t - d.userData.t < 1.2 }); rings.forEach(r => { const d = t - r.userData.t; r.visible = d >= -0.02 && (rings.length === 1 || d < 0.9) })
      if (spec.live) spec.live(world, t, s)
      return s
    }

    // Smoothed camera path.
    const tgt = S.map((s, i) => { let x = 0, z = 0, n = 0; for (let k = -30; k <= 30; k++) { const q = S[clamp(i + k, 0, N)].pelvis; x += q[0]; z += q[2]; n++ } return [x / n, 0, z / n] })
    const camera = new T.PerspectiveCamera(34, 1.6, 0.1, 120), tv = new T.Vector3()
    function aim(t, cam) {
      const f = clamp(t * HZ, 0, N), i = Math.floor(f), c = cam.court ? [-ox, 0, -D * 0.62] : V.mix(tgt[i], tgt[Math.min(N, i + 1)], f - i), sx = opt.mirror ? -1 : 1
      tv.set(sx * c[0], cam.court ? 0 : spec.camY == null ? 1.02 : spec.camY, c[2])
      const d = cam.dist * Math.max(1, (cam.court ? 1.0 : 1.12) / camera.aspect), az = opt.mirror ? -cam.az : cam.az
      let e = cam.el; for (let k = 0; k < 60 && tv.y + d * Math.sin(e) < 0.25; k++) e += 0.02
      camera.position.set(tv.x + d * Math.sin(az) * Math.cos(e), tv.y + d * Math.sin(e), tv.z + d * Math.cos(az) * Math.cos(e)); camera.lookAt(tv)
      const big = cam.court ? 3.4 : 1; ballM.scale.setScalar(big); dots.forEach(q => q.scale.setScalar(big)) // from the stands a real-size ball would be a speck
      sun.position.set(tv.x + 3.5, 8, tv.z + 3); sun.target.position.copy(tv)
      scene.fog.near = d + 14; scene.fog.far = d + 60
    }
    update(0)
    return { spec, scene, camera, update, aim, aids, hits: m.hits, get state() { return cur }, dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(q => { if (q.map) q.map.dispose(); q.dispose() }) }) } }
  }

  // Azimuth 0 looks from behind the player to the net; 90 is the player's right-hand side.
  const VIEWS = { front: { name: 'Schräg vorn', az: rad(142), el: rad(9), dist: 4.9 }, side: { name: 'Seite', az: rad(90), el: rad(6), dist: 4.9 }, back: { name: 'Hinten', az: rad(12), el: rad(14), dist: 5.4 }, top: { name: 'Von oben', az: 0, el: rad(80), dist: 7.5 }, court: { name: 'Ganzer Platz', az: rad(8), el: rad(27), dist: 21, court: true } }
  const camOf = (spec, k) => Object.assign({}, VIEWS[k], (spec.views || {})[k] && Object.fromEntries(Object.entries(spec.views[k]).map(([a, v]) => [a, a === 'dist' ? v : rad(v)])))

  const newRenderer = (T, w, h, pr) => { const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false }); r.outputEncoding = T.sRGBEncoding; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setPixelRatio(pr || Math.min(2, window.devicePixelRatio || 1)); r.setSize(w, h, false); return r }

  const live = new Set()
  const I = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l12.500-7.500Z" fill="currentColor"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z" fill="currentColor"/></svg>' }

  // ───────── Player ─────────
  function mount(el, ids, opt = {}) {
    const list = ids.map(id => window.TN_MOTIONS.find(x => x.id === id)).filter(Boolean)
    if (!list.length) return null
    let spec = list[0], variant = 'right', view = spec.view || 'front', speed = opt.speed || 0.5, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, t = 0
    let mirror = !!opt.left, aidsOn = true
    // captions are written for right-handers and the picture is mirrored, so left and right trade places too
    const side = t => mirror ? String(t || '').replace(/\b(link|recht)(s|e[rnms]?)\b/gi, (c, a, b) => { const o = a.toLowerCase() === 'link' ? 'recht' : 'link'; return (a[0] === a[0].toUpperCase() ? o[0].toUpperCase() + o.slice(1) : o) + b }) : t
    let cam = camOf(spec, view), stage = null, renderer = null, raf = 0, last = 0, seen = false, dead = false, lastCue = -2
    el.classList.add('mo')
    el.innerHTML = `
      ${list.length > 1 ? `<div class="mo-tabs" role="group" aria-label="Bewegung wählen">${list.map((s, i) => `<button type="button" data-mo="pick" data-i="${i}" aria-pressed="${!i}">${esc(s.title)}</button>`).join('')}</div>` : ''}
      <div class="mo-stage"><canvas class="mo-canvas" role="img" aria-label=""></canvas><p class="mo-wait">3D-Ansicht lädt…</p>
        <div class="mo-views" role="group" aria-label="Ansicht">${Object.entries(VIEWS).map(([k, x]) => `<button type="button" data-mo="view" data-k="${k}">${x.name}</button>`).join('')}</div>
        <div class="mo-zoom"><button type="button" data-mo="zoom" data-k="in" aria-label="Heranzoomen">＋</button><button type="button" data-mo="zoom" data-k="out" aria-label="Herauszoomen">－</button></div>
        <p class="mo-cue" aria-live="off"></p></div>
      <div class="mo-bar"><button type="button" class="mo-play" data-mo="play"></button><input type="range" class="mo-seek" min="0" max="1000" value="0" aria-label="Fortschritt">
        <div class="mo-speed" role="group" aria-label="Tempo">${[[0.25, '¼'], [0.5, '½'], [1, '1×']].map(([v, n]) => `<button type="button" data-mo="speed" data-v="${v}">${n}</button>`).join('')}</div></div>
      <div class="mo-opts"><div class="mo-variant" role="group" aria-label="Vergleich"><button type="button" data-mo="var" data-k="right">Richtig</button><button type="button" data-mo="var" data-k="wrong"></button></div>
        <button type="button" data-mo="aids">Schlägerweg und Hilfslinien</button><button type="button" data-mo="hand"></button></div>
      <div class="mo-text"></div>`
    const now = () => (variant === 'wrong' && spec.wrong ? Object.assign({}, spec, spec.wrong) : spec)
    let run = now() // the entry being played, with the error demo's own length when it has one
    const $ = s => el.querySelector(s), canvas = $('.mo-canvas'), seek = $('.mo-seek'), cueEl = $('.mo-cue')
    const cues = () => (variant === 'wrong' && spec.wrong && spec.wrong.cues) || (variant === 'wrong' ? [] : spec.cues || [])
    function chrome() {
      el.querySelectorAll('[data-mo="pick"]').forEach((b, i) => b.setAttribute('aria-pressed', String(list[i] === spec)))
      el.querySelectorAll('[data-mo="view"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === view)))
      el.querySelectorAll('[data-mo="speed"]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === speed)))
      el.querySelectorAll('[data-mo="var"]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.k === variant)); if (b.dataset.k === 'wrong' && spec.wrong) b.textContent = 'Häufiger Fehler:' + spec.wrong.title })
      $('.mo-variant').hidden = !spec.wrong
      $('[data-mo="hand"]').textContent = mirror ? 'Jetzt links, zu rechts wechseln' : 'Jetzt rechts, zu links wechseln'
      const a = $('[data-mo="aids"]'); a.setAttribute('aria-pressed', String(aidsOn))
      const p = $('.mo-play'); p.innerHTML = playing ? I.pause : I.play; p.setAttribute('aria-label', playing ? 'Pause' : 'Abspielen')
      canvas.setAttribute('aria-label', spec.title + ': 3D-Bewegung, zum Drehen ziehen')
      const w = variant === 'wrong' && spec.wrong
      $('.mo-text').innerHTML = `<p>${esc(side(w ? w.why : spec.summary))}</p>${cues().length ? `<ol class="mo-cues">${cues().map((c, i) => `<li><button type="button" data-mo="cue" data-i="${i}">${esc(side(c.text))}</button></li>`).join('')}</ol>` : ''}`
      lastCue = -2; cue()
    }
    function cue() {
      const c = cues(); let k = -1
      c.forEach((x, i) => { if (t >= x.t - 0.001) k = i })
      if (k === lastCue) return
      lastCue = k; cueEl.textContent = k >= 0 ? side(c[k].text) : ''; cueEl.hidden = k < 0
      el.querySelectorAll('[data-mo="cue"]').forEach((b, i) => b.toggleAttribute('data-on', i === k))
    }
    function size() { const r = canvas.parentElement.getBoundingClientRect(); if (renderer && r.width) { renderer.setSize(r.width, r.height, false); if (stage) { stage.camera.aspect = r.width / r.height; stage.camera.updateProjectionMatrix() } } }
    function build() { run = now(); t = Math.min(t, run.T); if (!renderer) return; if (stage) stage.dispose(); stage = makeStage(window.THREE, spec, variant, { mirror }); stage.aids.visible = aidsOn; size(); draw() }
    function draw() { if (!stage) return; stage.update(t); stage.aim(t, cam); renderer.render(stage.scene, stage.camera); if (document.activeElement !== seek || playing) seek.value = Math.round(t / run.T * 1000); cue() }
    function loop(now) {
      raf = 0
      if (dead) return
      if (!el.isConnected) return dispose()
      const dt = Math.min(0.06, (now - last) / 1000); last = now
      if (playing) { const near = speed <= 0.5 && stage && stage.hits.some(h => Math.abs(t - h) < 0.11); t += dt * speed * (near ? 0.4 : 1); if (t > run.T) t = run.once && t < run.T + 0.9 * speed ? t : 0 }
      const keep = t; t = Math.min(t, run.T); draw(); t = keep
      if (playing && seen && !document.hidden) raf = requestAnimationFrame(loop)
    }
    const kick = () => { if (!raf && !dead && renderer) { last = performance.now(); raf = requestAnimationFrame(loop) } }
    const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) { boot(); kick() } }, { rootMargin: '120px' })
    let booting = false
    function boot() {
      if (renderer || booting || dead) return
      booting = true
      loadThree().then(T => { if (dead) return; const r = canvas.parentElement.getBoundingClientRect(); renderer = new T.WebGLRenderer({ canvas, antialias: true }); renderer.outputEncoding = T.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(r.width, r.height, false); build(); $('.mo-wait').hidden = true; kick() })
        .catch(e => { booting = false; $('.mo-wait').textContent = e && e.message === 'three' ? 'Für die 3D-Ansicht brauchst du Internet. Öffne die Seite neu, wenn du online bist. Die Bewegungstipps unten kannst du trotzdem lesen.' : 'Der Browser auf diesem Gerät kann die 3D-Ansicht nicht anzeigen. Die Bewegungstipps unten kannst du trotzdem lesen.' })
    }
    const ro = new ResizeObserver(() => { size(); if (!playing) draw() })
    const mq = matchMedia('(prefers-color-scheme: dark)'), onScheme = () => build()
    mq.addEventListener('change', onScheme)
    const onVis = () => { if (!document.hidden) kick() }
    document.addEventListener('visibilitychange', onVis)
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-mo]'); if (!b) return
      const a = b.dataset.mo
      if (a === 'play') { playing = !playing; if (playing && t >= run.T) t = 0 }
      else if (a === 'speed') speed = +b.dataset.v
      else if (a === 'view') { view = b.dataset.k; cam = camOf(spec, view) }
      else if (a === 'zoom') cam.dist = clamp(cam.dist * (b.dataset.k === 'in' ? 0.82 : 1.22), 2, 34)
      else if (a === 'aids') { aidsOn = !aidsOn; if (stage) stage.aids.visible = aidsOn }
      else if (a === 'var') { variant = b.dataset.k; t = 0; build() }
      else if (a === 'hand') { mirror = !mirror; lastCue = null; build(); chrome() }
      else if (a === 'cue') { t = cues()[+b.dataset.i].t + 0.001; playing = false }
      else if (a === 'pick') { spec = list[+b.dataset.i]; variant = 'right'; t = 0; view = spec.view || 'front'; cam = camOf(spec, view); build() }
      if (a === 'cue') { const f = +b.dataset.i; chrome(); const n = el.querySelectorAll('[data-mo="cue"]')[f]; if (n) n.focus({ preventScroll: true }) } else chrome()
      draw(); kick()
    })
    seek.addEventListener('input', () => { playing = false; t = seek.value / 1000 * run.T; const p = $('.mo-play'); p.innerHTML = I.play; p.setAttribute('aria-label', 'Abspielen'); draw() })
    let drag = null
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, az: cam.az, el: cam.el }; try { canvas.setPointerCapture(e.pointerId) } catch (x) { /* pointer already gone */ } })
    canvas.addEventListener('pointermove', e => { if (!drag) return; cam.az = drag.az - (e.clientX - drag.x) * 0.009 * (mirror ? -1 : 1); if (e.pointerType !== 'touch' || Math.abs(e.clientX - drag.x) > 6) cam.el = clamp(drag.el + (e.clientY - drag.y) * 0.007, rad(-4), rad(86)); if (view) { view = ''; el.querySelectorAll('[data-mo="view"]').forEach(b => b.setAttribute('aria-pressed', 'false')) } if (!playing) draw() })
    ;['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => { drag = null }))
    function dispose() { if (dead) return; dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); mq.removeEventListener('change', onScheme); document.removeEventListener('visibilitychange', onVis); if (stage) stage.dispose(); if (renderer) { renderer.dispose(); renderer.forceContextLoss() } live.delete(api) }
    const setSurface = () => build(), setHand = v => { mirror = v; lastCue = null; build(); chrome() }
    const api = { dispose, setSurface, setHand, get t() { return t } }
    live.add(api); chrome(); io.observe(el); ro.observe(canvas.parentElement)
    return api
  }

  // ───────── Gear models with labelled parts ─────────
  function mountModel(el, id) {
    const spec = window.TN_MODELS.find(x => x.id === id)
    if (!spec) return null
    let renderer, scene, camera, got, raf = 0, seen = false, dead = false, booting = false, open = -1, ex = 0
    let az = rad(spec.az == null ? 35 : spec.az), elv = rad(spec.el == null ? 22 : spec.el), dist = spec.dist || 2.4, spin = !matchMedia('(prefers-reduced-motion: reduce)').matches, last = 0
    el.classList.add('mo', 'mo-model')
    el.innerHTML = `<div class="mo-stage"><canvas class="mo-canvas" role="img" aria-label="${esc(spec.title)}: 3D-Modell, zum Drehen ziehen"></canvas><p class="mo-wait">3D-Ansicht lädt…</p><div class="mo-pins"></div><div class="mo-zoom"><button type="button" data-mo="zoom" data-k="in" aria-label="Heranzoomen">＋</button><button type="button" data-mo="zoom" data-k="out" aria-label="Herauszoomen">－</button></div></div>
      ${spec.explode ? `<label class="mo-explode"><span>${esc(spec.explode)}</span><input type="range" min="0" max="100" value="0"></label>` : ''}
      <div class="mo-text"><p>${esc(spec.summary)}</p><ol class="mo-parts">${spec.parts.map((p, i) => `<li><button type="button" data-mo="part" data-i="${i}" aria-expanded="false"><b>${esc(p.name)}</b><span>${esc(p.text)}</span></button></li>`).join('')}</ol></div>`
    const canvas = el.querySelector('canvas'), stageEl = el.querySelector('.mo-stage'), pins = el.querySelector('.mo-pins')
    pins.innerHTML = spec.parts.map((p, i) => `<button type="button" class="mo-pin" data-mo="part" data-i="${i}" aria-label="${esc(p.name)}">${i + 1}</button>`).join('')
    const size = () => { const r = stageEl.getBoundingClientRect(); if (renderer && r.width) { renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix() } }
    function draw() {
      if (!renderer) return
      const c = spec.center || [0, 0, 0], d = dist * Math.max(1, 1.3 / camera.aspect)
      camera.position.set(c[0] + d * Math.sin(az) * Math.cos(elv), c[1] + d * Math.sin(elv), c[2] + d * Math.cos(az) * Math.cos(elv)); camera.lookAt(...c)
      if (got.explode) got.explode(ex)
      renderer.render(scene, camera)
      const r = stageEl.getBoundingClientRect(), T = window.THREE
      ;[...pins.children].forEach((b, i) => { const a = got.at ? got.at(i, ex) : spec.parts[i].at, q = new T.Vector3(...a).project(camera); b.style.transform = `translate(${(q.x * 0.5 + 0.5) * r.width}px,${(-q.y * 0.5 + 0.5) * r.height}px) translate(-50%,-50%)` })
    }
    function loop(now) { raf = 0; if (dead) return; if (!el.isConnected) return dispose(); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (spin) az += dt * 0.25; draw(); if (spin && seen && !document.hidden) raf = requestAnimationFrame(loop) }
    const kick = () => { if (!raf && renderer && !dead) { last = performance.now(); raf = requestAnimationFrame(loop) } }
    function boot() {
      if (renderer || booting || dead) return
      booting = true
      loadThree().then(T => {
        if (dead) return
        const K = makeKit(T), dark = isDark()
        renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.outputEncoding = T.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
        scene = new T.Scene(); scene.add(new T.HemisphereLight(0xFFFFFF, dark ? 0x56687E : 0xB9C9DA, 0.85)); const s = new T.DirectionalLight(0xFFF6EA, 0.9); s.position.set(2.5, 4, 3); scene.add(s)
        camera = new T.PerspectiveCamera(32, 1.6, 0.02, 40)
        got = spec.build(K); if (got.isObject3D) got = { group: got }
        scene.add(got.group); size(); el.querySelector('.mo-wait').hidden = true; draw(); kick()
      }).catch(e => { booting = false; el.querySelector('.mo-wait').textContent = e && e.message === 'three' ? 'Für das 3D-Modell brauchst du Internet. Die Teilebeschreibungen unten kannst du trotzdem lesen.' : 'Der Browser auf diesem Gerät kann das 3D-Modell nicht anzeigen. Die Teilebeschreibungen unten kannst du trotzdem lesen.' })
    }
    const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) { boot(); kick() } }, { rootMargin: '120px' }); io.observe(el)
    const ro = new ResizeObserver(() => { size(); draw() }); ro.observe(stageEl)
    el.addEventListener('click', e => { const b = e.target.closest('[data-mo]'); if (!b) return; if (b.dataset.mo === 'zoom') dist = clamp(dist * (b.dataset.k === 'in' ? 0.82 : 1.22), 0.3, 12); else { const i = +b.dataset.i; open = open === i ? -1 : i; spin = false; el.querySelectorAll('.mo-parts button').forEach((x, k) => { x.setAttribute('aria-expanded', String(k === open)) });[...pins.children].forEach((x, k) => x.toggleAttribute('data-on', k === open)) } draw() })
    const ex2 = el.querySelector('.mo-explode input'); if (ex2) ex2.addEventListener('input', () => { ex = ex2.value / 100; spin = false; draw() })
    let drag = null
    canvas.addEventListener('pointerdown', e => { spin = false; drag = { x: e.clientX, y: e.clientY, az, el: elv }; try { canvas.setPointerCapture(e.pointerId) } catch (x) { /* pointer already gone */ } })
    canvas.addEventListener('pointermove', e => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.009; elv = clamp(drag.el + (e.clientY - drag.y) * 0.007, rad(-60), rad(88)); draw() })
    ;['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => { drag = null }))
    function dispose() { if (dead) return; dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); if (renderer) { renderer.dispose(); renderer.forceContextLoss() } live.delete(api) }
    const api = { dispose }; live.add(api); return api
  }

  // ───────── Contact sheet for review (dev only) ─────────
  async function sheet(out, items, { w = 300, h = 240, dark = false, label = true } = {}) {
    const T = await loadThree(), r = newRenderer(T, w, h, 1)
    for (const it of items) {
      if (it.model) {
        const spec = window.TN_MODELS.find(x => x.id === it.model), K = makeKit(T), sc = new T.Scene(); sc.background = new T.Color(0xE9EEF3); sc.add(new T.HemisphereLight(0xFFFFFF, 0xB9C9DA, 0.85)); const s = new T.DirectionalLight(0xFFF6EA, 0.9); s.position.set(2.5, 4, 3); sc.add(s)
        let got = spec.build(K); if (got.isObject3D) got = { group: got }; sc.add(got.group)
        const row = document.createElement('div'); row.className = 'row'; row.innerHTML = `<b>${spec.id}</b>`; out.appendChild(row)
        for (const [a, e, x] of [[35, 22, 0], [90, 5, 0], [180, 25, 0], [0, 85, 0], [35, 22, 1]]) { const c = new T.PerspectiveCamera(32, w / h, 0.02, 40), d = spec.dist || 2.4, o = spec.center || [0, 0, 0]; c.position.set(o[0] + d * Math.sin(rad(a)) * Math.cos(rad(e)), o[1] + d * Math.sin(rad(e)), o[2] + d * Math.cos(rad(a)) * Math.cos(rad(e))); c.lookAt(...o); if (got.explode) got.explode(x); r.render(sc, c); const k = document.createElement('canvas'); k.width = w; k.height = h; const g2 = k.getContext('2d'); g2.drawImage(r.domElement, 0, 0); sc.updateMatrixWorld(); c.updateMatrixWorld(); if (label) spec.parts.forEach((p, i) => { const q = new T.Vector3(...(got.at ? got.at(i, x) : p.at)).project(c), px = (q.x * 0.5 + 0.5) * w, py = (-q.y * 0.5 + 0.5) * h; g2.fillStyle = '#C2212B'; g2.beginPath(); g2.arc(px, py, 8, 0, 7); g2.fill(); g2.fillStyle = '#fff'; g2.font = '11px sans-serif'; g2.textAlign = 'center'; g2.fillText(i + 1, px, py + 4) }); row.appendChild(k) }
        continue
      }
      const spec0 = window.TN_MOTIONS.find(x => x.id === it.id); if (it.variant === 'wrong' && !spec0.wrong) continue
      const spec = it.variant === 'wrong' ? Object.assign({}, spec0, spec0.wrong) : spec0, st = makeStage(T, spec0, it.variant, { dark, mirror: it.mirror }), n = it.n || 6
      if (!label) st.aids.visible = false
      const row = document.createElement('div'); row.className = 'row'; row.innerHTML = `<b>${spec.id}${it.variant === 'wrong' ? ' · Fehler' : ''} · ${it.view || 'front'}</b>`; out.appendChild(row)
      st.camera.aspect = w / h; st.camera.updateProjectionMatrix()
      for (let i = 0; i < n; i++) {
        const t0 = it.from || 0, t1 = it.to == null ? spec.T : it.to, t = t0 + (t1 - t0) * (n === 1 ? 0 : i / (spec.once || it.to != null ? n - 1 : n)); st.update(t); st.aim(t, camOf(spec, it.view || 'front')); r.render(st.scene, st.camera)
        const k = document.createElement('canvas'); k.width = w; k.height = h; const g2 = k.getContext('2d'); g2.drawImage(r.domElement, 0, 0); g2.fillStyle = dark ? '#fff' : '#0D1A29'; g2.font = '13px sans-serif'; if (label) g2.fillText('t=' + t.toFixed(2), 6, 16); row.appendChild(k)
      }
      st.dispose()
    }
    r.dispose()
  }

  window.TN_VIEW = { mount, mountModel, sheet, makeKit, loadThree, unmountAll: () => [...live].forEach(x => x.dispose()), each: f => [...live].forEach(f) }
})()
