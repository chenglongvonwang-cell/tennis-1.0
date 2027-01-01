/* 底线 · gear models: racket, string bed, shoe, ball. Generic shapes, no brand marks. See app/motion-view.js for the kit (K). */
;(function () {
  'use strict'
  const L = (window.TN_MODELS = window.TN_MODELS || [])
  const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  // Smooth reading of a [[x, y], …] table.
  const table = pts => x => {
    if (x <= pts[0][0]) return pts[0][1]
    for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const t = (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return mix(pts[i - 1][1], pts[i][1], t * t * (3 - 2 * t) * 0.5 + t * 0.5) }
    return pts[pts.length - 1][1]
  }
  // Grid surface from f(i / nu, j / nv) → [x, y, z].
  const grid = (K, nu, nv, f, m) => {
    const p = [], ix = []
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) p.push(...f(i / nu, j / nv))
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, b, a + 1, b, b + 1, a + 1) }
    const g = new K.T.BufferGeometry(); g.setAttribute('position', new K.T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals()
    return K.mesh(g, m)
  }

  /* ── 球拍 ── drawn along +Y, then laid over at an angle so it fills a wide picture */
  const TILT = -52 * Math.PI / 180, RC = [0, 0.375]
  const lay = ([x, y, z]) => { const a = x - RC[0], b = y - RC[1]; return [a * Math.cos(TILT) - b * Math.sin(TILT), a * Math.sin(TILT) + b * Math.cos(TILT), z] }
  const strings = (K, rx, ry, cy, r, m, wave, seg = 72) => {
    const out = [], NM = 16, NC = 19, mx = i => ((i + 0.5) / NM * 2 - 1) * rx * 0.93, cyAt = i => cy + ((i + 0.5) / NC * 2 - 1) * ry * 0.93
    const dx = mx(1) - mx(0), dy = cyAt(1) - cyAt(0)
    for (let i = 0; i < NM; i++) { const x = mx(i), h = ry * Math.sqrt(1 - (x / rx) ** 2); out.push(K.tube(Array.from({ length: seg }, (_, k) => { const y = cy - h + 2 * h * k / (seg - 1); return [x, y, wave * Math.cos((y - cyAt(0)) / dy * Math.PI) * (i % 2 ? 1 : -1)] }), r, m, { seg: seg * 2 })) }
    for (let i = 0; i < NC; i++) { const y = cyAt(i), w = rx * Math.sqrt(1 - ((y - cy) / ry) ** 2); out.push(K.tube(Array.from({ length: seg }, (_, k) => { const x = -w + 2 * w * k / (seg - 1); return [x, y, -wave * Math.cos((x - mx(0)) / dx * Math.PI) * (i % 2 ? -1 : 1)] }), r, m, { seg: seg * 2 })) }
    return out
  }
  L.push({
    id: 'model-racket', title: 'Schläger: zerlegt', lessons: ['racket-specs', 'racket-first'], summary: 'Der Rahmen ist ein gebogenes Carbonrohr, der Rest sind Wechselteile. Als Anfänger achte zuerst auf Kopfgröße, Gewicht und Griffstärke.',
    az: 16, el: 12, dist: 1.28, center: [0, 0, 0], explode: 'Zerlegen',
    parts: [
      { name: 'Schlägerkopf', text: 'Größer gibt mehr Power und verzeiht Fehltreffer. Erwachsene Anfänger: 100–105 Quadratzoll.', at: [0, 0, 0] },
      { name: 'Schlägerherz', text: 'Zwei Arme zwischen Kopf und Griff. Die Steifigkeit steht als RA-Wert; bei empfindlichem Arm zuerst unter 66 schauen.', at: [0, 0, 0] },
      { name: 'Griff und Basisband', text: 'Das Basisband liegt auf dem Griff: weich und dämpfend. Zwischen zwei Größen nimm die kleinere und wickle ein Griffband drüber.', at: [0, 0, 0] },
      { name: 'Endkappe', text: 'Breiter als der Griff, damit die Hand nicht rausrutscht. Hier ertastest du die Kanten für deinen Griff.', at: [0, 0, 0] },
      { name: 'Kopfschutzband', text: 'Kunststoffleiste außen am Kopf, die Saiten laufen durch kleine Löcher. Sie fängt die Schrammen ab; ist sie durch, tausch sie, bevor Rahmen und Saiten leiden.', at: [0, 0, 0] },
      { name: 'Saitenbett', text: 'Hier wird der Ball wirklich getroffen. 16×19 ist offener und gibt mehr Spin; 18×20 ist dichter, der Ball fliegt flacher und gerader.', at: [0, 0, 0] },
      { name: 'Vibrationsdämpfer', text: 'Er ändert nur Klang und Gefühl, nicht die Vibration im Arm. Wenn du magst, setz ihn unter die unterste Quersaite.', at: [0, 0, 0] },
    ],
    build(K) {
      const root = K.group(), inner = K.group(); root.add(inner)
      inner.rotation.z = TILT; const o = lay([0, 0, 0]); inner.position.set(...o)
      const rx = 0.128, ry = 0.168, cy = 0.517, b = 0.0098, hy = 0.2, flat = 1.25
      const paint = K.mat(0x17606B, { roughness: 0.28, metalness: 0.2 }), dark = K.mat(0x1C2730, { roughness: 0.35, metalness: 0.15 }), foam = K.mat(0x3B444C, { roughness: 0.9 })
      const frame = K.group(); inner.add(frame)
      frame.add(K.tube(K.ellipse(rx, ry, cy, 72), b, paint, { closed: true, flat, seg: 150 }))
      // Throat: each arm leaves the hoop along its curve and runs into the shaft.
      const a0 = 0.66
      ;[-1, 1].forEach(s => frame.add(K.tube([[s * Math.sin(a0 + 0.28) * rx, cy - Math.cos(a0 + 0.28) * ry, 0], [s * Math.sin(a0) * rx, cy - Math.cos(a0) * ry - 0.002, 0], [s * 0.05, cy - ry - 0.012, 0], [s * 0.027, hy + 0.075, 0], [s * 0.0125, hy + 0.028, 0], [s * 0.0105, hy - 0.02, 0]], b * 1.04, dark, { flat, seg: 60 })))
      const oct = (r1, r2, h, m, y) => { const c = K.mesh(new K.T.CylinderGeometry(r2, r1, h, 8), m); c.geometry.rotateY(Math.PI / 8); c.geometry = c.geometry.toNonIndexed(); c.geometry.computeVertexNormals(); c.scale.z = 0.86; c.position.y = y; return c }
      frame.add(oct(0.0135, 0.0135, hy - 0.005, foam, hy / 2 + 0.004), K.box(0.04, 0.022, 0.02, dark, [0, hy + 0.004, 0]))
      // Replacement grip: eight-sided sleeve with an overlapping spiral seam.
      const grip = K.group(oct(0.0168, 0.0165, hy - 0.022, K.mat(0x2B3036, { roughness: 0.95 }), hy / 2 + 0.008)); inner.add(grip)
      const face = a => { const k = Math.PI / 4, q = ((a % k) + k) % k - k / 2; return Math.cos(k / 2) / Math.cos(q) } // radius of an octagon with flats on the axes
      grip.add(K.tube(Array.from({ length: 200 }, (_, i) => { const t = i / 199, a = t * TAU * 7.5, r = 0.0171 * face(a + Math.PI / 8); return [Math.sin(a) * r, mix(0.022, hy - 0.006, t), Math.cos(a) * r * 0.86] }), 0.0009, 0x5B636B, { seg: 420 }))
      const collar = K.mesh(new K.T.CylinderGeometry(0.0178, 0.0184, 0.02, 24), 0x111519); collar.scale.z = 0.88; collar.position.y = hy - 0.002; grip.add(collar)
      const butt = K.group(oct(0.0212, 0.0176, 0.02, K.mat(0x11161B, { roughness: 0.5 }), 0.01), oct(0.0196, 0.0196, 0.003, K.mat(0x17606B), -0.001)); inner.add(butt)
      // Bumper guard: a strip outside the top of the hoop with grommet barrels inside it.
      const guard = K.group(), gm = K.mat(0xE8C33A, { roughness: 0.55 }), ga = [Math.PI * 0.5, Math.PI * 1.5]
      guard.add(grid(K, 80, 8, (u, v) => { const a = mix(ga[0], ga[1], u), w = (v * 2 - 1), n = [Math.sin(a) / rx, -Math.cos(a) / ry], l = Math.hypot(...n), e = b * (1.12 - 0.42 * w * w), edge = Math.min(1, Math.min(u, 1 - u) * 14); return [Math.sin(a) * rx + n[0] / l * e, cy - Math.cos(a) * ry + n[1] / l * e, w * b * flat * 0.92 * (0.55 + 0.45 * edge)] }, gm))
      for (let i = 0; i < 26; i++) { const a = mix(ga[0] + 0.1, ga[1] - 0.1, i / 25), n = [Math.sin(a) / rx, -Math.cos(a) / ry], l = Math.hypot(...n), p = d => [Math.sin(a) * rx + n[0] / l * d, cy - Math.cos(a) * ry + n[1] / l * d, 0]; guard.add(K.rod(p(b * 1.05), p(-b * 1.35), 0.0019, gm)) }
      inner.add(guard)
      const bed = K.group(...strings(K, rx - b * 0.6, ry - b * 0.6, cy, 0.00085, K.mat(0xF1F3E4, { roughness: 0.45 }), 0.0007, 60)); inner.add(bed)
      const dy = cy - ry + b, damp = K.group(K.mesh(new K.T.CylinderGeometry(0.0085, 0.0085, 0.009, 24).rotateX(Math.PI / 2), 0xE2462F)); damp.position.set(0, dy + 0.0045, 0); inner.add(damp)
      const off = k => ({ guard: [0, 0.085 * k, 0], bed: [0, 0, 0.13 * k], damp: [0, 0, 0.2 * k], grip: [0, -0.13 * k, 0], butt: [0, -0.2 * k, 0] })
      const plus = (a, d) => [a[0] + d[0], a[1] + d[1], a[2] + d[2]]
      return {
        group: root,
        explode(k) { const f = off(k); guard.position.set(...f.guard); bed.position.set(...f.bed); damp.position.set(0, dy + 0.0045, f.damp[2]); grip.position.set(...f.grip); butt.position.set(...f.butt); inner.position.set(...plus(o, lay([0, RC[1] + 0.015 * k, 0]))) },
        at(i, k) { const f = off(k), p = [[-rx - 0.004, cy, 0], [-0.04, hy + 0.1, 0], plus([0.017, 0.1, 0.012], f.grip), plus([0, 0.0, 0.01], f.butt), plus([0.03, cy + ry + 0.012, 0], f.guard), plus([0.012, cy + 0.02, 0], f.bed), plus([0, dy + 0.004, 0.006], f.damp)][i]; return lay(p).map((v, j) => v + (j < 2 ? lay([0, RC[1] + 0.015 * k, 0])[j] : 0)) },
      }
    },
  })

  /* ── 线床与甜区 ── the slider presses a ball into the strings */
  L.push({
    id: 'model-string-bed', title: 'Saitenbett und Sweetspot', lessons: ['strings-types', 'strings-tension'], summary: 'In der Mitte fühlt es sich am besten an und der Ball fliegt ruhig. Außen verdreht sich der Schläger, der Ball wird langsamer, die Hand vibriert. Zieh am Regler und sieh, wie die Saiten den Ball fangen.',
    az: 30, el: 14, dist: 0.9, center: [0, 0, 0.02], explode: 'Ball in die Saiten drücken',
    parts: [
      { name: 'Sweetspot', text: 'Ein kleiner Bereich nahe der Mitte, wo die Hand kaum vibriert. Größerer Kopf, größerer Sweetspot.', at: [0, 0, 0] },
      { name: 'Leicht daneben', text: 'Er geht rüber, aber kürzer, und der Schläger dreht sich etwas. Schau auf den Ball und triff ihn vor dem Körper.', at: [0, 0, 0] },
      { name: 'Rahmennähe', text: 'Hier verdreht und vibriert es am meisten. Passiert das oft, schaust du wohl zu früh weg oder stehst zu nah.', at: [0, 0, 0] },
      { name: 'Längssaiten (16)', text: 'Sie laufen vom Kopf zum Herz. Beim Bürsten verrutschen sie und schnellen zurück, das gibt Spin. Kerben an den Kreuzungen heißen: bald neu bespannen.', at: [0, 0, 0] },
      { name: 'Quersaiten (19)', text: 'Abwechselnd über und unter den Längssaiten verwoben, sie stützen diese. Weitere Abstände erleichtern Spin.', at: [0, 0, 0] },
      { name: 'Ball und Saiten', text: 'Der Kontakt dauert nur ca. 5 ms: Die Saiten geben nach und schleudern den Ball weg. Weich bespannt: mehr Power; hart bespannt: fester und kontrollierter.', at: [0, 0, 0] },
    ],
    build(K) {
      const T = K.T, g = K.group(), rx = 0.128, ry = 0.168, b = 0.0105, ix = rx - b * 0.7, iy = ry - b * 0.7
      g.add(K.tube(K.ellipse(rx, ry, 0, 72), b, K.mat(0x17606B, { roughness: 0.28, metalness: 0.2 }), { closed: true, flat: 1.25, seg: 150 }))
      ;[-1, 1].forEach(s => g.add(K.tube([[s * 0.101, -0.103, 0], [s * 0.079, -0.1335, 0], [s * 0.05, -0.18, 0], [s * 0.034, -0.215, 0]], b * 1.04, K.mat(0x1C2730, { roughness: 0.35 }), { flat: 1.25, seg: 40 })))
      const tubes = strings(K, ix, iy, 0, 0.00095, K.mat(0xFBFBF2, { roughness: 0.4 }), 0.0009, 72); tubes.forEach(t => g.add(t))
      // How far the bed gives at a point when a ball presses the middle.
      const DEEP = 0.026, dip = (x, y) => { const q = Math.hypot(x / ix, y / iy), r = Math.hypot(x, y); if (q >= 1) return 0; const t = clamp((r - 0.012) / (Math.max(r, 1e-6) / Math.max(q, 1e-6) - 0.012), 0, 1); return (1 - t) ** 1.6 }
      const zone = (a, c, inner, color, op, z) => { const m = grid(K, 72, 10, (u, v) => { const t = u * TAU, r = mix(inner, 1, v); return [Math.sin(t) * a * r, Math.cos(t) * c * r - 0.004, z] }, new T.MeshBasicMaterial({ color, transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false })); m.castShadow = false; m.receiveShadow = false; return m }
      const zones = [zone(0.036, 0.05, 0, 0x2FB36A, 0.72, -0.0022), zone(0.076, 0.104, 0.475, 0xF2B632, 0.5, -0.0022), zone(ix, iy, 0.62, 0xE2564A, 0.3, -0.0022)]; zones.forEach(z => g.add(z))
      const soft = [...tubes, ...zones].map(m => ({ a: m.geometry.attributes.position, base: m.geometry.attributes.position.array.slice() }))
      const ball = K.tennisBall(0.033); g.add(ball)
      let was = 0
      const ballZ = k => mix(0.115, 0.033 - DEEP + 0.0035, k), press = k => clamp((0.0345 - ballZ(k)) / DEEP, 0, 1)
      return {
        group: g,
        explode(k) {
          const p = press(k); ball.position.set(0, 0, ballZ(k)); ball.scale.set(1 + 0.1 * p, 1 + 0.1 * p, 1 - 0.13 * p)
          if (p === was) return; was = p
          soft.forEach(({ a, base }) => { for (let i = 0; i < a.count; i++) a.array[i * 3 + 2] = base[i * 3 + 2] - DEEP * p * dip(base[i * 3], base[i * 3 + 1]); a.needsUpdate = true })
        },
        at(i, k) { const p = press(k), d = (x, y) => [x, y, -DEEP * p * dip(x, y) + 0.003]; return [d(0.012, -0.036), d(-0.056, -0.03), d(0.082, 0.078), d(-0.022, 0.118), d(-0.09, 0.05), [0.012, 0.018, ballZ(k) + 0.03]][i] },
      }
    },
  })

  /* ── 网球鞋 ── toe along +X, outside of the foot along +Z; metres × 3 */
  L.push({
    id: 'model-shoe', title: 'Tennisschuh: zerlegt', lessons: ['wear-why-tennis-shoes', 'wear-fit'], summary: 'Tennis heißt harte Stopps zur Seite: Der Schuh muss seitlich stützen und eine abriebfeste Sohle haben. Laufschuhe sind weich und hoch, man knickt leicht um.',
    az: 32, el: 20, dist: 2.1, center: [0, 0.14, 0], explode: 'Zerlegen',
    parts: [
      { name: 'Sohle', text: 'Hartplatz: abriebfestes Gummi, Fischgrätprofil; Sand: tieferes, durchgehendes Profil. Neu, wenn der Vorfuß glatt ist oder die Zwischensohle durchkommt.', at: [0, 0, 0] },
      { name: 'Zwischensohle', text: 'Sorgt für die Dämpfung. Zu dick oder weich wackelt; teste vor allem den Vorfuß. Nach 45–60 Stunden kann sie platt sein, auch wenn sie heil aussieht.', at: [0, 0, 0] },
      { name: 'Seitenführung', text: 'Hält den Fuß bei seitlichen Stopps, der größte Unterschied zum Laufschuh. Beim Anprobieren 10-mal links und rechts abdrücken; der Fuß darf nicht rutschen.', at: [0, 0, 0] },
      { name: 'Schuhspitze', text: 'Abriebfestes Gummi an der Spitze fängt das Schleifen beim Aufschlag und Ausfallschritt ab. Vor den Zehen etwas Luft lassen.', at: [0, 0, 0] },
      { name: 'Fersenkappe', text: 'Eine feste Schale umfasst die Ferse. Geschnürt die Ferse heben: Der Schuh muss mitgehen. Lässt sie sich leicht eindrücken, brauchst du neue.', at: [0, 0, 0] },
      { name: 'Schnürsenkel und Zunge', text: 'Von vorn Öse für Öse festziehen: fest, aber nicht taub. Bei lockerer Schnürung hilft auch die beste Seitenführung nicht.', at: [0, 0, 0] },
      { name: 'Einlegesohle', text: 'Liegt unter der Fußsohle, zum Lüften herausnehmen. Feucht oder platt: austauschen. Beim Anprobieren Tennissocken tragen.', at: [0, 0, 0] },
    ],
    build(K) {
      const S = 3, g = K.group(), T = K.T
      const M = { rubber: K.mat(0x2C3742, { roughness: 0.9 }), tread: K.mat(0x3C4854, { roughness: 0.95 }), foam: K.mat(0xF4F6F7, { roughness: 0.8 }), foam2: K.mat(0x2FA39A, { roughness: 0.7 }), upper: K.mat(0xE9EEF1, { roughness: 0.85 }), wall: K.mat(0x1F6F8B, { roughness: 0.45 }), sail: K.mat(0x8FBFCB, { roughness: 0.6 }), toe: K.mat(0x2C3742, { roughness: 0.8 }), heel: K.mat(0x1F6F8B, { roughness: 0.4 }), lace: K.mat(0xF2A33A, { roughness: 0.9 }), tongue: K.mat(0xC9D5DB, { roughness: 0.95 }), sole: K.mat(0xF0B95A, { roughness: 0.95 }), lining: K.mat(0x55646F, { roughness: 1 }) }
      const X = u => mix(-0.142, 0.15, u)
      const half0 = table([[0, 0.031], [0.1, 0.0335], [0.25, 0.034], [0.4, 0.0335], [0.55, 0.0385], [0.7, 0.0465], [0.8, 0.0465], [0.9, 0.0415], [1, 0.034]])
      const round = u => u < 0.11 ? Math.sqrt(Math.max(0, 1 - (1 - u / 0.11) ** 2)) : u > 0.84 ? Math.sqrt(Math.max(0, 1 - ((u - 0.84) / 0.16) ** 2.2)) : 1
      const half = u => half0(u) * round(u), mid = table([[0, 0.001], [0.35, 0.004], [0.7, 0], [1, -0.009]]) // the outline bends toward the big toe
      const lift = table([[0, 0.003], [0.08, 0], [0.72, 0], [0.88, 0.005], [1, 0.015]]) // toe spring
      const TO = 0.0055, topMid = table([[0, 0.031], [0.3, 0.0285], [0.55, 0.0225], [0.8, 0.0175], [1, 0.0165]])
      const ease = v => (1 - Math.cos(v * Math.PI)) / 2 // denser toward both ends so the outline closes round
      const sp = (x, p) => Math.sign(x) * Math.abs(x) ** p
      const slab = (y0, y1, grow, m, bulge = 0) => grid(K, 90, 36, (u0, v) => { const u = ease(u0), a = v * TAU, w = half(u) + grow * round(u), lo = y0(u), hi = y1(u), s = Math.sin(a); return [X(u) + (u < 0.5 ? -1 : 1) * grow * (1 - round(u)), mix(lo, hi, (sp(s, 0.45) + 1) / 2), mid(u) + w * sp(Math.cos(a), 0.4) * (1 + bulge * (1 - s * s))] }, m)

      const outsole = K.group(slab(u => lift(u), u => lift(u) + TO, 0.0015, M.rubber))
      // Herringbone tread: zigzag ribs across the sole.
      const rp = [], rib = (u0, dir, z0) => { const n = 26, w = 0.0011, amp = 0.0042; for (let i = 0; i < n; i++) { const e = []; for (const q of [i, i + 1]) { const tri = Math.abs(((q * 0.5) % 2) - 1) * 2 - 1, s = q / n * 2 - 1, ux = u0 + dir * tri * amp / 0.292, uu = clamp(ux, 0.012, 0.988), h = half(uu) - 0.003; e.push([X(uu), lift(uu), mid(uu) + s * Math.max(0, h)]) } const [a, c] = e, y = -0.0022, V = [[a[0] - w, a[1] + 0.001, a[2]], [a[0] - w * 0.7, a[1] + y, a[2]], [a[0] + w * 0.7, a[1] + y, a[2]], [a[0] + w, a[1] + 0.001, a[2]]], W = [[c[0] - w, c[1] + 0.001, c[2]], [c[0] - w * 0.7, c[1] + y, c[2]], [c[0] + w * 0.7, c[1] + y, c[2]], [c[0] + w, c[1] + 0.001, c[2]]]; for (let j = 0; j < 3; j++) rp.push(...V[j], ...W[j], ...V[j + 1], ...W[j], ...W[j + 1], ...V[j + 1]) } }
      for (let i = 0; i < 40; i++) { const u = 0.035 + i * 0.024; if (u > 0.4 && u < 0.5) continue; if (u < 0.975) rib(u, 1) }
      const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); rg.computeVertexNormals(); outsole.add(K.mesh(rg, M.tread))

      const midsole = K.group(slab(u => lift(u) + TO, u => lift(u) * 0.8 + topMid(u), 0.0022, M.foam, 0.05))
      // A firmer frame under the arch and up the outside, the part that resists twisting.
      ;[-1, 1].forEach(s => midsole.add(grid(K, 40, 6, (u0, v) => { const u = mix(0.24, 0.62, u0), taper = Math.sin(u0 * Math.PI) ** 0.6, c = lift(u) + TO + (topMid(u) - TO) * 0.5, h = (topMid(u) - TO) * 0.36 * taper; return [X(u), c + (v * 2 - 1) * h, mid(u) + s * ((half(u) + 0.0022) * 1.05 + 0.0008)] }, M.foam2)))

      const insole = K.group(slab(u => lift(u) * 0.8 + topMid(u) + 0.0005, u => lift(u) * 0.8 + topMid(u) + 0.0045, -0.005, M.sole))

      // Upper: each side wall runs from the midsole edge up to the collar, the lacing gap or, at the toe, the centre line.
      const rise = table([[0, 0.066], [0.06, 0.071], [0.14, 0.064], [0.24, 0.052], [0.33, 0.056], [0.4, 0.069], [0.47, 0.068], [0.58, 0.057], [0.7, 0.043], [0.82, 0.034], [0.92, 0.029], [1, 0.018]])
      const open = table([[0, 0.02], [0.1, 0.0225], [0.24, 0.026], [0.36, 0.021], [0.42, 0.0135], [0.6, 0.0105], [0.7, 0.007], [0.735, 0], [1, 0]])
      const base = u => lift(u) * 0.8 + topMid(u) - 0.004
      const side = (s, out = 0) => (u, v) => {
        const w = half(u) + (0.001 + out) * round(u), e = Math.min(open(u) * round(u), w * 0.86), a = v * Math.PI / 2, closed = clamp((u - 0.38) / 0.3, 0, 1), y0 = base(u)
        const y = y0 + (rise(u) + 0.004 + out * v) * Math.sin(a) ** mix(1.0, 0.86, closed)
        const back = u < 0.2 ? (0.2 - u) / 0.2 : 0 // heel curve: in at the top, out at the middle
        return [X(u) + back * (0.004 * Math.sin(v * Math.PI) - 0.002 * v) + (u < 0.11 ? -out * (1 - round(u)) : u > 0.84 ? out * (1 - round(u)) : 0), y, mid(u) + s * (e + (w - e) * Math.cos(a) ** mix(0.55, 0.72, closed))]
      }
      const patch = (s, out, u0, u1, v0, v1, m, n = 40) => { const f = side(s, out); return grid(K, n, 16, (a, c) => { const u = mix(typeof u0 === 'function' ? u0(c) : u0, typeof u1 === 'function' ? u1(c) : u1, a); return f(u, mix(typeof v0 === 'function' ? v0(u) : v0, typeof v1 === 'function' ? v1(u) : v1, c)) }, m) }
      const upper = K.group(); [-1, 1].forEach(s => {
        const f = side(s); upper.add(grid(K, 110, 26, (a, v) => f(ease(a), v), M.upper))
        const line = side(s, -0.0025); upper.add(grid(K, 60, 16, (a, v) => line(mix(0.004, 0.66, ease(a)), mix(0, 0.985, v)), M.lining))
        // Padded collar and eyelet edge.
        upper.add(K.tube(Array.from({ length: 46 }, (_, i) => f(mix(0.0, 0.41, ease(i / 45)), 1)), 0.0032, M.wall, { seg: 110 }), K.tube(Array.from({ length: 20 }, (_, i) => f(mix(0.4, 0.725, i / 19), 0.985)), 0.0017, M.wall, { seg: 60 }))
      })
      const wall = K.group(), wallL = K.group(), wallR = K.group(); wall.add(wallL, wallR)
      ;[[-1, wallL], [1, wallR]].forEach(([s, h]) => {
        h.add(patch(s, 0.0016, 0.4, 0.86, 0, u => 0.17 + 0.2 * Math.sin(clamp((u - 0.4) / 0.46, 0, 1) * Math.PI), M.wall))
        // One broad sail from the shell up to the eyelets, with vent holes; deliberately no stripes or swooshes.
        h.add(patch(s, 0.0014, v => 0.45 + 0.03 * v, v => mix(0.79, 0.68, v), 0.1, 0.9, M.sail, 40))
        for (let a = 0; a < 5; a++) for (let c = 0; c < 3; c++) h.add(K.ball(0.0017, M.lining, side(s, 0.0014)(0.51 + a * 0.04 - c * 0.006, 0.47 + c * 0.13), [1, 1, 1]))
      })
      const toe = K.group(...[-1, 1].map(s => patch(s, 0.0018, v => 0.865 + 0.05 * v * v, () => 1, 0, u => 0.42 + 0.2 * clamp((u - 0.87) / 0.1, 0, 1), M.toe, 50)))
      const heel = K.group(...[-1, 1].map(s => patch(s, 0.0018, 0, v => 0.27 - 0.16 * v ** 1.5, 0, 0.72, M.heel, 50)))
      const ridge = u => base(u) + rise(u) + 0.004
      const lace = K.group(grid(K, 40, 10, (a, c) => { const u = mix(0.345, 0.74, a), s = c * 2 - 1, w = Math.max(0.004, open(u) + 0.006); return [X(u) - (a < 0.12 ? (0.12 - a) * 0.09 : 0), ridge(u) - 0.0035 - s * s * 0.004 + (a < 0.12 ? (0.12 - a) * 0.14 : 0), mid(u) + s * w] }, M.tongue))
      const eye = (i, s) => { const u = 0.435 + i * 0.05, q = side(s, 0.001)(u, 0.86); return [q[0], q[1] + 0.0012, q[2]] }
      for (let i = 0; i < 6; i++) { [-1, 1].forEach(s => { const p = eye(i, s); lace.add(K.ball(0.0024, M.rubber, p, [1, 0.5, 1])); if (i < 5) { const q = eye(i + 1, -s), c = [(p[0] + q[0]) / 2, Math.max(p[1], q[1]) + 0.003 + (s > 0 ? 0.0016 : 0), (p[2] + q[2]) / 2]; lace.add(K.tube([p, c, q], 0.0019, M.lace, { seg: 24 })) } }) }
      const knot = eye(0, 1), kc = [knot[0] - 0.004, ridge(0.42) + 0.0035, mid(0.43)]
      lace.add(K.tube([eye(0, -1), kc, eye(0, 1)], 0.0019, M.lace, { seg: 24 }), K.ball(0.0042, M.lace, kc)); [-1, 1].forEach(s => { lace.add(K.tube([kc, [kc[0] - 0.004, kc[1] + 0.008, s * 0.014], [kc[0] + 0.004, kc[1] + 0.002, s * 0.027], [kc[0] + 0.007, kc[1] - 0.001, s * 0.015], kc], 0.0016, M.lace, { seg: 40 }), K.tube([kc, [kc[0] + 0.01, kc[1] + 0.001, s * 0.012], [kc[0] + 0.022, kc[1] - 0.008, s * 0.021]], 0.0016, M.lace, { seg: 24 })) })

      const inner = K.group(outsole, midsole, insole, upper, wall, toe, heel, lace); inner.scale.setScalar(S); g.add(inner)
      const off = k => ({ outsole: [0, -0.052 * k, 0], midsole: [0, -0.022 * k, 0], insole: [0, 0.008 * k, 0], upper: [0, 0.05 * k, 0], wallL: [0, 0.05 * k, -0.055 * k], wallR: [0, 0.05 * k, 0.055 * k], toe: [0.06 * k, 0.05 * k, 0], heel: [-0.06 * k, 0.05 * k, 0], lace: [0.01 * k, 0.095 * k, 0] })
      const map = { outsole, midsole, insole, upper, wallL, wallR, toe, heel, lace }
      const pins = [['outsole', [X(0.78), 0.003, mid(0.78) + half(0.78)]], ['midsole', [X(0.17), 0.019, mid(0.17) + half(0.17) + 0.004]], ['wallR', side(1, 0.002)(0.6, 0.3)], ['toe', side(1, 0.002)(0.955, 0.4)], ['heel', side(1, 0.002)(0.07, 0.45)], ['lace', [X(0.52), ridge(0.52) + 0.004, 0]], ['insole', [X(0.2), base(0.2) + 0.012, 0]]]
      return { group: g, explode(k) { const f = off(k); for (const n in map) map[n].position.set(...f[n]) }, at(i, k) { const [n, p0] = pins[i], f = off(k)[n], p = i === 6 ? [mix(X(0.13), X(0.84), k), mix(base(0.13) + 0.058, base(0.84) + 0.009, k), mix(0, half(0.84) - 0.008, k)] : p0; return p.map((v, j) => (v + f[j]) * S) } }
    },
  })

  /* ── 网球剖面 ── poles along X; a wedge is left out of every layer; metres × 10 */
  L.push({
    id: 'model-ball', title: 'Tennisball: aufgeschnitten', lessons: ['strings-balls'], summary: 'Der Ball springt durch die Gummihülle und die Luft darin. Nach dem Öffnen der Dose entweicht sie langsam, alte Bälle sind weich und dumpf.',
    az: 24, el: 20, dist: 1.75, center: [0, 0, 0], explode: 'Schicht für Schicht öffnen',
    parts: [
      { name: 'Filz', text: 'Er bremst den Ball in der Luft und hilft den Saiten zu greifen. Kahle Bälle nicht im Match spielen.', at: [0, 0, 0] },
      { name: 'Naht', text: 'Zwei gleiche Filzstücke ergeben den Ball, die geschwungene Linie ist Kleber. Reißt oder hebt sie sich, sortier den Ball aus.', at: [0, 0, 0] },
      { name: 'Gummikern', text: 'Zwei Halbschalen, zu einer Hohlkugel verklebt. Drucklose Bälle springen vor allem dadurch; sie halten länger, fühlen sich aber härter an.', at: [0, 0, 0] },
      { name: 'Innendruck', text: 'Druckbälle haben innen mehr Druck als außen und springen deshalb hoch. Ab dem Öffnen entweicht er; aus Augenhöhe fallen lassen, kommt er nicht bis zur Hüfte, ersetzen.', at: [0, 0, 0] },
      { name: 'Größe', text: 'Ein Standardball hat 6.54–6.86 cm Durchmesser und wiegt 56.0–59.4 g. Rote Bälle sind größer, leichter und langsamer: ideal zum Einstieg.', at: [0, 0, 0] },
    ],
    build(K) {
      const g = K.group(), T = K.T, RO = 0.333, RF = 0.302, RI = 0.266
      // Seam: at each longitude the curve sits at one height, z = seam(φ); the piece above it and the piece below it are identical.
      const B = 10.95, seam = f => { const s = Math.sin(f) * Math.cos(f); return Math.abs(s) < 1e-5 ? B * s : (Math.sqrt(1 + 4 * B * B * s * s) - 1) / (2 * B * s) }
      const F0 = 100 * Math.PI / 180, F1 = F0 + 268 * Math.PI / 180, gap = 0.028
      const dir = (th, f) => [Math.cos(th), Math.sin(th) * Math.sin(f), Math.sin(th) * Math.cos(f)] // th from the +X pole; f = 0 toward +Z, 90° up
      const P = (r, th, f) => dir(th, f).map(v => v * r)
      const fuzz = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#d3e63a'; x.fillRect(0, 0, 256, 256); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5200; i++) { x.strokeStyle = ['rgba(255,255,190,.35)', 'rgba(120,140,10,.28)', 'rgba(235,250,110,.5)'][i % 3]; x.beginPath(); const a = rnd() * 256, b = rnd() * 256; x.moveTo(a, b); x.lineTo(a + rnd() * 9 - 4.5, b + rnd() * 9 - 4.5); x.stroke() } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return t })()
      const felt = new T.MeshStandardMaterial({ map: fuzz, roughness: 1, side: T.DoubleSide }), feltCut = K.mat(0xB9CB2C, { roughness: 1 }), rubber = K.mat(0x3B3F45, { roughness: 0.75 }), rubberIn = K.mat(0x50565E, { roughness: 0.85 }), glue = K.mat(0xF4F4EA, { roughness: 0.6 })
      const uv = (m, a, b) => { const q = m.geometry.attributes.position, u = []; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i); u.push(Math.atan2(y, z) * a + x * 2, x * b + y) } m.geometry.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return m }
      // One layer between polar limits a(φ)…b(φ): outer skin, inner skin, the two wedge cuts and the rims.
      const shell = (r0, r1, a, b, mOut, mIn, mCut) => {
        const h = K.group(), NF = 150, NT = 40, fi = u => mix(F0, F1, u)
        const outer = grid(K, NF, NT, (u, v) => { const f = fi(u); return P(r1, mix(a(f), b(f), v), f) }, mOut); h.add(outer); if (mOut === felt) uv(outer, 1.3, 5)
        h.add(grid(K, NF, NT, (u, v) => { const f = fi(u); return P(r0, mix(a(f), b(f), v), f) }, mIn))
        ;[F0, F1].forEach(f => h.add(grid(K, NT, 2, (u, v) => P(mix(r0, r1, v), mix(a(f), b(f), u), f), mCut)))
        ;[a, b].forEach(e => h.add(grid(K, NF, 2, (u, v) => P(mix(r0, r1, v), e(fi(u)), fi(u)), mCut)))
        return h
      }
      const th = f => Math.acos(clamp(seam(f + 0.6), -1, 1)), zero = () => 0.0001, pi = () => Math.PI - 0.0001, half = () => Math.PI / 2
      const feltR = shell(RF + 0.001, RO, zero, f => th(f) - gap, felt, feltCut, feltCut), feltL = shell(RF + 0.001, RO, f => th(f) + gap, pi, felt, feltCut, feltCut)
      const coreR = shell(RI, RF, zero, half, rubber, rubberIn, rubber), coreL = shell(RI, RF, half, pi, rubber, rubberIn, rubber)
      const line = K.tube(Array.from({ length: 220 }, (_, i) => { const f = mix(F0, F1, i / 219); return P(RO - 0.007, th(f), f) }), 0.0085, glue, { seg: 440 })
      // Air: a soft glow with arrows pushing outward.
      const air = K.group(), puff = new T.Mesh(new T.SphereGeometry(RI * 0.8, 40, 28), new T.MeshBasicMaterial({ color: 0x6CC5EE, transparent: true, opacity: 0.3, depthWrite: false })); air.add(puff)
      const am = K.mat(0x1E86C2, { roughness: 0.5 })
      ;[[0, 45], [180, 45], [90, 45], [90, -5], [90, 95], [45, 45], [135, 45], [45, 5], [135, 85]].forEach(([t, f]) => { const d = dir(t * Math.PI / 180, f * Math.PI / 180), at = r => d.map(v => v * r); air.add(K.rod(at(0.07), at(0.165), 0.0065, am), K.rod(at(0.165), at(0.215), 0.019, am, 0.0005)) })
      for (let i = 0; i < 40; i++) { const y = 1 - (i + 0.5) / 20, r = Math.sqrt(1 - y * y), a = i * 2.39996, q = RI * (0.3 + 0.48 * ((i * 7) % 10) / 10); air.add(K.ball(0.006, 0x8ED4F4, [Math.cos(a) * r * q, y * q, Math.sin(a) * r * q])) }
      g.add(feltR, feltL, coreR, coreL, line, air)
      const off = k => ({ feltR: 0.36 * k, feltL: -0.36 * k, coreR: 0.15 * k, coreL: -0.15 * k })
      const S1 = mix(F0, F1, 0.965), fT = F1 - 0.12
      return {
        group: g,
        explode(k) { const f = off(k); feltR.position.x = f.feltR; feltL.position.x = f.feltL; coreR.position.x = f.coreR; coreL.position.x = f.coreL; line.visible = k < 0.02; g.scale.setScalar(1 - 0.22 * k) },
        at(i, k) { const f = off(k), s = 1 - 0.22 * k, p = [P(RO, 0.62, F1 - 0.55), P(RO, th(S1), S1), P((RI + RF) / 2, 2.0, F0), [0, 0.0, 0.03], P(RO, 2.75, fT)][i], d = [f.feltR, f.feltL, f.coreL, 0, f.feltL][i]; if (i === 1) p[0] += -gap * RO * k; return [(p[0] + d) * s, p[1] * s, p[2] * s] },
      }
    },
  })
})()
