/* 底线 · figures for course L0–L3: grips, contact, topspin, stances, split step, toss, small court. */
(function () {
  'use strict'
  const { pic, t, sub, lead, arrow, ball, racket, c } = window.TN_FIG_KIT
  const F = window.TN_FIGS, N = v => +v.toFixed(1), RAD = Math.PI / 180
  const line = (x1, y1, x2, y2, col, w = 2, more = '') => `<path d="M${N(x1)} ${N(y1)}L${N(x2)} ${N(y2)}" stroke="${col}" stroke-width="${w}" fill="none" ${more}/>`
  const path = (d, col, w = 2, more = '') => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" ${more}/>`
  const dash = 'stroke-dasharray="5 5"', round = 'stroke-linecap="round" stroke-linejoin="round"'
  // Two-bone joint: from a to b with bone lengths l1, l2; s picks the side the joint points to.
  const ik = (a, b, l1, l2, s) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(Math.abs(l1 - l2) + 0.1, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.1))
    const g = Math.atan2(dy, dx) + s * Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))
    return [a[0] + l1 * Math.cos(g), a[1] + l1 * Math.sin(g)]
  }
  const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  const limb = (pts, w, col) => `<path d="M${pts.map(p => N(p[0]) + ' ' + N(p[1])).join('L')}" stroke="${col}" stroke-width="${w}" ${round} fill="none"/>`
  const edged = (pts, w, col) => limb(pts, w + 2.4, c.DARK) + limb(pts, w, col)
  // Seen from the front or from behind, in centimetres, feet at y = 0, up is negative. l… is the picture's left side.
  const front = (x, y, k, p, o = {}) => {
    const shirt = o.shirt || c.BLUE, skin = c.SKIN, sh = p.sh, hip = p.hip, tilt = (p.tilt || 0) * RAD, pt = (m, w, s) => [m[0] + s * w * Math.cos(tilt), m[1] + s * w * Math.sin(tilt)]
    const sl = pt(sh, 18, -1), sr = pt(sh, 18, 1), hl = [hip[0] - 9, hip[1]], hr = [hip[0] + 9, hip[1]]
    const leg = (h, f, s) => { const kn = ik(h, f, 45, 42, s); return edged([h, kn, f], 11, skin) + limb([h, mid(h, kn, 0.62)], 16, c.INK) + edged([[f[0], f[1] + 3], [f[0] + (f[2] === undefined ? s * -5 : f[2]), f[1] + 4]], 9, '#F4F7F5') }
    const arm = (a, h, s) => { const e = ik(a, h, 29, 28, s); return edged([a, e, h], 8.5, skin) + limb([a, mid(a, e, 0.55)], 12, shirt) }
    const torso = `<path d="M${N(sl[0])} ${N(sl[1])}L${N(sr[0])} ${N(sr[1])}L${N(hr[0])} ${N(hr[1])}L${N(hl[0])} ${N(hl[1])}Z" fill="${shirt}" stroke="${shirt}" stroke-width="12" stroke-linejoin="round"/>`
    const H = p.head, face = o.view === 'front'
    const head = `${limb([sh, H], 9, skin)}<circle cx="${H[0]}" cy="${H[1]}" r="11.500" fill="${skin}"/>` + (face ? `<path d="M${H[0] - 12} ${H[1] - 2}a12 12 0 0 1 24 0Z" fill="${c.INK}"/><path d="M${H[0] - 9} ${H[1] - 1.5}h18" stroke="${c.INK}" stroke-width="4" stroke-linecap="round"/>` : `<path d="M${H[0] - 12} ${H[1] + 2.5}a12 12 0 1 1 24 0Z" fill="${c.INK}"/>`)
    const L = p.lh ? arm(sl, p.lh, p.lb || 1) : '', R = p.rh ? arm(sr, p.rh, p.rb || -1) : ''
    return `<g transform="translate(${x} ${y}) scale(${k})">${o.under || ''}${p.armsBack ? L + R : ''}${leg(hl, p.lf, 1)}${leg(hr, p.rf, -1)}${torso}${head}${o.behindArms || ''}${p.armsBack ? '' : L + R}${o.over || ''}</g>`
  }
  // Seen from the side, facing right (facing left with o.flip). near = the arm/leg closer to us.
  const side = (x, y, k, p, o = {}) => {
    const shirt = o.shirt || c.BLUE, skin = c.SKIN
    const leg = f => { const kn = ik(p.hip, f, 45, 42, -1); return edged([p.hip, kn, f], 11, skin) + limb([p.hip, mid(p.hip, kn, 0.62)], 17, c.INK) + edged([[f[0] - 3, f[1] + 3], [f[0] + 13, f[1] + 3 + (f[2] || 0)]], 8, '#F4F7F5') }
    const arm = (h, s) => { const e = ik(p.sh, h, 29, 28, s); return edged([p.sh, e, h], 8.5, skin) + limb([p.sh, mid(p.sh, e, 0.55)], 12, shirt) }
    const H = p.head
    return `<g transform="translate(${x} ${y}) scale(${o.flip ? -k : k} ${k})">${p.far ? arm(p.far, p.farB || 1) : ''}${o.behind || ''}${leg(p.ff)}${leg(p.nf)}${limb([p.sh, p.hip], 26, shirt)}${limb([p.sh, H], 9, skin)}<circle cx="${H[0]}" cy="${H[1]}" r="11.500" fill="${skin}"/><path d="M${H[0] - 12} ${H[1] - 2}a12 12 0 0 1 24 0Z" fill="${c.INK}"/><path d="M${H[0]} ${H[1] - 2}h18" stroke="${c.INK}" stroke-width="3.200" stroke-linecap="round"/>${o.mid || ''}${p.near ? arm(p.near, p.nearB || 1) : ''}${o.over || ''}</g>`
  }
  // Racket head seen edge-on from the side of the court: a tall thin oval; tilt > 0 closes the face towards the right.
  const edgeOn = (x, y, tilt, o = {}) => `<g transform="translate(${N(x)} ${N(y)}) rotate(${tilt}) scale(${o.k || 1})" opacity="${o.op || 1}"><ellipse rx="4.200" ry="15" fill="${c.PANEL}" stroke="${o.col || c.INK}" stroke-width="3.400"/><path d="M0-12V12" stroke="${c.INK2}" stroke-width="1"/></g>`
  // Shoe print, toe up, centimetres. Right foot; the left one is mirrored.
  const shoe = (x, y, a, right, o = {}) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${(right ? 1 : -1) * (o.k || 1)} ${o.k || 1})"><path d="M-1.500-15.500C3.500-16 6-9.500 5.600-4.500C5.200 0 4 2.500 4.300 8C4.500 13 2.500 15.500 0 15.500C-3 15.500-4.300 12.500-4 8C-3.800 3-5.200 0-5.600-5C-5.900-11-4.800-15.200-1.500-15.500Z" fill="${o.fill || c.INK}" ${o.ghost ? `fill-opacity="0" stroke="${c.INK2}" stroke-width="1.300" stroke-dasharray="3 2.500"` : ''}/>${o.ghost ? '' : `<path d="M-3.500-9.500H3.800M-4-6H4M-3.500-2.500H3.500M-2.600 8.500H2.800M-2.300 11.500H2.300" stroke="${c.PANEL}" stroke-width="1.300" stroke-linecap="round"/>`}</g>`

  /* ---------- 拍柄八个面 ---------- */
  // Handle from the butt end with the strings vertical: taller than wide, bevels 1 and 5 narrow, 3 and 7 broad.
  const OCT = [[-10, -34], [10, -34], [27, -18], [27, 18], [10, 34], [-10, 34], [-27, 18], [-27, -18]]
  const octD = OCT.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('') + 'Z'
  const faceMid = n => { const a = OCT[(n - 1) % 8], b = OCT[n % 8]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }
  const handle = (x, y, k, o = {}) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="${octD}" fill="${c.PANEL}" stroke="${c.INK}" stroke-width="${3 / k}" stroke-linejoin="round"/>${o.plain ? '' : `<path d="${octD}" transform="scale(.7)" fill="${c.SOFT}" stroke="${c.INK2}" stroke-width="${1 / k}"/>`}${o.hot ? `<path d="M${OCT[o.hot - 1]}L${OCT[o.hot % 8]}" stroke="${c.ACC}" stroke-width="${6 / k}" stroke-linecap="round"/>` : ''}</g>`
  const knuckle = (x, y, r = 7) => `<circle cx="${N(x)}" cy="${N(y)}" r="${r}" fill="#D8412F" stroke="#fff" stroke-width="2"/>`
  // Slice through a hand closed round the handle: palm on the side `a` points to, thumb over the top, fingers underneath.
  const fist = (x, y, a, left) => {
    const P = (r1, r2, g) => `${N(r1 * Math.cos(g * RAD))} ${N(r2 * Math.sin(g * RAD))}`, arc = (A, B, r) => { let d = ''; for (let i = 0; i <= 24; i++) d += (i ? 'L' : 'M') + P(r, r, A + (B - A) * i / 24); return d }
    const dr = (d, w) => path(d, '#8A5A3C', w + 3, round) + path(d, c.SKIN, w, round)
    return `<g transform="translate(${x} ${y}) scale(${left ? -1 : 1} 1) rotate(${a})">${dr(arc(60, 192, 38), 13)}${dr(arc(-58, -128, 39), 14)}${dr(arc(-46, 58, 42), 22)}${path(`M${P(32, 32, 98)}L${P(44, 44, 98)}M${P(32, 32, 146)}L${P(44, 44, 146)}`, '#8A5A3C', 1.6)}</g>`
  }

  F['grip-bevels'] = () => {
    const cx = 134, cy = 146, k = 1.75, num = n => { const m = faceMid(n); return t(cx + m[0] * k * 0.7, cy + m[1] * k * 0.74 + 6, n, { anchor: 'middle', bold: n > 1 && n < 5 ? 1 : 0, fill: n > 1 && n < 5 ? c.ACC_T : c.INK2 }) }
    const at = n => { const m = faceMid(n); return [cx + m[0] * k, cy + m[1] * k] }, dot = n => knuckle(...at(n), 8), to = (n, y) => line(at(n)[0] + 8, at(n)[1], 220, y, c.INK2, 1)
    const mini = (x, n, a, name, what) => { const m = faceMid(n), y = 312; return `${fist(x, y, a)}${handle(x, y, 0.8)}${knuckle(x + m[0] * 0.8, y + m[1] * 0.8, 6)}${t(x, 392, name, { anchor: 'middle', bold: 1 })}${sub(x, 412, what, { anchor: 'middle' })}` }
    // The racket runs away from the reader: head up on the left, the butt end large in front.
    const E = (u, v) => [44 + 31 * u, 66 + 25 * u - 50 * v], el = Array.from({ length: 41 }, (_, i) => { const g = i / 40 * 2 * Math.PI, p = E(Math.cos(g), Math.sin(g)); return (i ? 'L' : 'M') + N(p[0]) + ' ' + N(p[1]) }).join('') + 'Z'
    let st = ''; for (let i = -4; i <= 4; i++) { const u = i / 5, h = Math.sqrt(1 - u * u), a = E(u, h), b = E(u, -h), e = E(h, u), g = E(-h, u); st += `M${N(a[0])} ${N(a[1])}L${N(b[0])} ${N(b[1])}M${N(e[0])} ${N(e[1])}L${N(g[0])} ${N(g[1])}` }
    return pic(424, `${path(st, c.INK2, 0.9)}${path(el, c.INK, 7)}${path('M70 62Q86 86 100 108M66 122Q84 116 100 122', c.INK, 7, round)}<path d="M94 102L116 86L152 86L116 206L87 178L94 124Z" fill="${c.INK}"/>
      ${handle(cx, cy, k, { plain: 1 })}${[1, 2, 3, 4, 5, 6, 7, 8].map(num).join('')}${to(2, 72)}${to(3, 138)}${to(4, 204)}${dot(2)}${dot(3)}${dot(4)}
      ${t(226, 70, 'Continental', { bold: 1 })}${sub(226, 89, '2, Fläche oben rechts')}${t(226, 136, 'Eastern-Vorhand', { bold: 1 })}${sub(226, 155, '3, breite Fläche rechts')}${t(226, 202, 'Semi-Western', { bold: 1 })}${sub(226, 221, '4, Fläche unten rechts')}
      ${knuckle(200, 24, 6)}${sub(212, 29, 'Auf welcher Fläche das Zeigefingergrundgelenk liegt')}${sub(cx, 232, 'Griffende zu dir', { anchor: 'middle' })}
      ${mini(68, 2, -45, 'Continental', 'Wie ein Hammer')}${mini(200, 3, 0, 'Eastern-Vorhand', 'Wie ein Handschlag')}${mini(332, 4, 42, 'Semi-Western', 'Hand weiter nach unten gedreht')}`, 'Griff vom Ende gesehen, Schlägerfläche senkrecht: Zeigefingergrundgelenk auf Fläche 2 (oben rechts) ist Continental, auf 3 (rechts) Eastern-Vorhand, auf 4 (unten rechts) Semi-Western')
  }

  /* ---------- 双反握拍 ---------- */
  F['grip-two-hands'] = () => {
    const sk = (d, w) => path(d, '#8A5A3C', w + 3, round) + path(d, c.SKIN, w, round)
    const sec = (x, left, n, a) => { const m = faceMid(n), y = 262; return `${fist(x, y, a, left)}${handle(x, y, 0.95)}${knuckle(x + m[0] * 0.95, y + m[1] * 0.95, 7)}` }
    // Racket pointing left, seen from the side of bevel 7: the left hand shows its back, the right palm is behind the handle and only its thumb and fingertips come round.
    return pic(376, `<path d="M-30 60C10 48 60 78 118 88M-30 136C10 148 60 118 118 108" fill="none" stroke="${c.INK}" stroke-width="11" stroke-linecap="round"/><path d="M2 58V138M22 62V134M42 68V128M-10 78H34M-10 98H50M-10 118H34" stroke="${c.INK2}" stroke-width="1.200"/>
      <g transform="translate(-9 0)">${sk('M420 9L336 60', 26)}<path d="M262 84C262 66 280 54 304 52C326 48 346 52 352 66C355 74 352 82 346 88Z" fill="${c.SKIN}" stroke="#8A5A3C" stroke-width="1.500"/>${path('M322 66L342 54', c.SKIN, 22)}</g>
      <rect x="112" y="82" width="252" height="32" rx="5" fill="${c.INK}"/><path d="M130 82l-10 32M156 82l-10 32M330 82l-10 32M356 82l-10 32" stroke="${c.PANEL}" stroke-width="1.200" opacity=".6"/><rect x="358" y="78" width="10" height="40" rx="4" fill="${c.INK}"/>
      <g transform="translate(-9 0)">${[0, 1, 2, 3].map(i => sk(`M${288 + i * 17} 119C${285 + i * 17} 112 ${282 + i * 17} 104 ${280 + i * 17} 93`, 14) + path(`M${276 + i * 17} 91a4.500 5 0 0 1 8 -1`, '#8A5A3C', 1.2)).join('')}${sk('M272 74C268 84 264 92 258 98', 15)}</g>
      ${sk('M262 14L238 58', 26)}<path d="M160 74C176 56 214 44 240 54C254 62 252 84 244 100C236 112 220 122 200 122L166 122C152 112 150 88 160 74Z" fill="${c.SKIN}" stroke="#8A5A3C" stroke-width="1.500"/>${[0, 1, 2, 3].map(i => sk(`M${164 + i * 19} ${98 + i * 1}C${163 + i * 19} 108 ${165 + i * 19} 118 ${170 + i * 18} 123`, 14)).join('')}
      ${t(150, 34, 'Linke Hand oben', { anchor: 'end', bold: 1 })}${t(330, 158, 'Rechte Hand unten', { anchor: 'middle', bold: 1 })}
      ${sub(200, 200, 'Vom Griffende gesehen', { anchor: 'middle' })}${sec(104, true, 7, 0)}${sec(296, false, 2, -45)}
      ${t(104, 336, 'Links: Eastern-Vorhand', { anchor: 'middle', bold: 1 })}${sub(104, 358, 'Fest, gibt Richtung', { anchor: 'middle' })}${t(296, 336, 'Rechts: Continental', { anchor: 'middle', bold: 1 })}${sub(296, 358, 'Locker, stützt', { anchor: 'middle' })}`, 'Griff der beidhändigen Rückhand: linke Hand oben im Eastern-Vorhandgriff, Zeigefingergrundgelenk auf der breiten linken Fläche; rechte Hand unten Continental, Grundgelenk auf der Fläche oben rechts; Hände direkt aneinander')
  }

  /* ---------- 小场站位（透视） ---------- */
  F['grip-mini-court'] = () => {
    const f = 560, yc = -22, zc = 9, hy = -128, V = (x, y, z = 0) => { const k = f / (y - yc); return [200 + x * k, hy + (zc - z) * k, k / 100] }
    const pl = pts => pts.map((p, i) => (i ? 'L' : 'M') + V(...p).slice(0, 2).map(N).join(' ')).join(''), seg = (...pts) => path(pl(pts), c.CLINE, 2.4)
    const near = [0.2, -7.3], far = [0, 7.3], a = [0.95, -6.7, 0.75], b = [0.2, 4.4, 0], T = 1.25, arc = []
    const vz = (b[2] - a[2] + 4.9 * T * T) / T
    for (let i = 0; i <= 20; i++) { const s = i / 20, q = s * T; arc.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + vz * q - 4.9 * q * q]) }
    const P = V(...near), Q = V(...far), B = V(...a), Bf = V(...arc[7]), nl = V(-6, 0), nr = V(6, 0), nlt = V(-6, 0, 1.07), nrt = V(6, 0, 1.07), nm = V(0, 0, 0.914), L1 = V(4.9, -6.4), L2 = V(4.9, 6.4)
    const lb = V(0, -9.7)
    return pic(384, `<defs>${arrow('grip-mini-court-a', c.BALL)}${arrow('grip-mini-court-b', '#fff')}</defs><rect width="400" height="384" fill="${c.OUT}"/><path d="${pl([[-5.485, -11.885], [-5.485, 11.885], [5.485, 11.885], [5.485, -11.885]])}Z" fill="${c.COURT}"/>
      <path d="${pl([[-4.115, 0], [-4.115, 6.4], [4.115, 6.4], [4.115, 0]])}Z" fill="${c.BALL}" fill-opacity=".45"/><path d="${pl([[-5.485, -11.885], [-5.485, -6.4], [5.485, -6.4], [5.485, -11.885]])}Z" fill="${c.DARK}" fill-opacity=".38"/><path d="${pl([[-5.485, 11.885], [-5.485, 6.4], [5.485, 6.4], [5.485, 11.885]])}Z" fill="${c.DARK}" fill-opacity=".38"/>
      ${seg([-5.485, -11.885], [-5.485, 11.885], [5.485, 11.885], [5.485, -11.885], [-5.485, -11.885])}${seg([-4.115, -11.885], [-4.115, 11.885])}${seg([4.115, -11.885], [4.115, 11.885])}${seg([-4.115, -6.4], [4.115, -6.4])}${seg([-4.115, 6.4], [4.115, 6.4])}${seg([0, -6.4], [0, 6.4])}
      ${front(Q[0], Q[1], Q[2], { hip: [0, -86], sh: [0, -132], head: [0, -156], lh: [-16, -98], rh: [8, -100], lb: 1, rb: -1, lf: [-24, -6], rf: [24, -6] }, { view: 'front', shirt: '#C9543A', over: racket(-16, -98, 20, 68) })}
      <path d="M${N(nl[0])} ${N(nl[1])}L${N(nlt[0])} ${N(nlt[1])}Q${N(nm[0])} ${N(nm[1] + 2)} ${N(nrt[0])} ${N(nrt[1])}L${N(nr[0])} ${N(nr[1])}Z" fill="${c.DARK}" fill-opacity=".55"/><path d="M${N(nlt[0])} ${N(nlt[1])}Q${N(nm[0])} ${N(nm[1] + 2)} ${N(nrt[0])} ${N(nrt[1])}" stroke="#fff" stroke-width="4" fill="none"/>${line(nl[0], nl[1], nlt[0], nlt[1] - 2, c.DARK, 5)}${line(nr[0], nr[1], nrt[0], nrt[1] - 2, c.DARK, 5)}
      ${path(pl(arc), c.BALL, 3, 'stroke-dasharray="7 5" marker-end="url(#grip-mini-court-a)"')}
      ${front(P[0], P[1], P[2], { hip: [0, -86], sh: [4, -132], head: [5, -157], lh: [-34, -112], rh: [44, -92], lb: 1, rb: -1, lf: [-22, -10], rf: [26, -4], tilt: 4 }, { under: '', over: racket(42, -90, 82, 68) })}
      ${ball(Bf[0], Bf[1], 6)}
      ${path(pl([[4.9, -6.4], [4.9, 6.4]]), '#fff', 1.6, 'marker-start="url(#grip-mini-court-b)" marker-end="url(#grip-mini-court-b)"')}
      ${t(190, 256, 'Kleiner Schritt hinter der Aufschlaglinie', { anchor: 'end', fill: '#fff', bold: 1 })}${t(lb[0], lb[1] + 38, 'Den hinteren Bereich erst mal frei lassen', { anchor: 'middle', fill: '#fff' })}<rect x="286" y="148" width="72" height="24" rx="5" fill="${c.DARK}"/>${t(322, 166, '12,80 m', { anchor: 'middle', fill: '#fff' })}`, 'Kleinfeld: Du und dein Partner stehen je einen kleinen Schritt hinter der eigenen Aufschlaglinie, der Ball fliegt in flachem Bogen übers Netz ins gegnerische Aufschlagfeld; der Bereich dahinter bleibt noch ungenutzt')
  }

  /* ---------- 拍面角度 ---------- */
  F['grip-face-angle'] = () => {
    const NET = 178, SL = 272
    const row = (y, tilt, col, name, what, d, id) => {
      const g = y + 112, bx = 84, by = g - 50, tl = tilt * RAD, nx = Math.cos(tl), ny = Math.sin(tl)
      return `<rect x="0" y="${g}" width="400" height="7" fill="${c.COURT}"/><rect x="${NET - 2}" y="${g - 33}" width="4" height="33" fill="${c.INK}"/><rect x="${NET - 3}" y="${g - 36}" width="6" height="5" fill="${c.PANEL}" stroke="${c.INK}" stroke-width="1"/><rect x="${SL}" y="${g}" width="5" height="7" fill="#fff"/>
        ${side(40, g, 0.6, { hip: [0, -84], sh: [6, -130], head: [12, -154], near: [54, -88], nearB: 1, far: [44, -118], farB: 1, ff: [30, -6], nf: [-22, -6] })}
        ${path(d(bx + 10 * nx, by + 10 * ny, g), col, 2.6, `stroke-dasharray="7 5" marker-end="url(#${id})"`)}
        ${line(bx - 5, by - 32, bx - 5, by + 32, c.INK2, 1.2, 'stroke-dasharray="3 3"')}${edgeOn(bx - 5, by, tilt, { k: 1.35 })}${ball(bx + 8 * nx, by + 8 * ny, 6.5)}
        ${t(392, y + 28, name, { anchor: 'end', bold: 1, fill: col })}${sub(392, y + 48, what, { anchor: 'end' })}`
    }
    return pic(406, `<defs>${arrow('grip-face-angle-1', c.WARN)}${arrow('grip-face-angle-2', c.GOOD)}${arrow('grip-face-angle-3', c.RED)}</defs>
      ${row(4, -32, c.WARN, 'Fläche zeigt zum Himmel', 'Segelt über die Aufschlaglinie', (x, yy, g) => `M${N(x)} ${N(yy)}Q${178} ${g - 168} 316 ${g - 4}`, 'grip-face-angle-1')}
      ${row(132, -3, c.GOOD, 'Fläche senkrecht', 'Flacher Bogen, ins Feld', (x, yy, g) => `M${N(x)} ${N(yy)}Q${172} ${g - 98} 246 ${g - 4}`, 'grip-face-angle-2')}
      ${row(260, 26, c.RED, 'Fläche zum Boden', 'Direkt ins Netz', (x, yy, g) => `M${N(x)} ${N(yy)}Q${140} ${g - 34} 172 ${g - 14}`, 'grip-face-angle-3')}
      ${sub(NET, 397, 'Netz', { anchor: 'middle' })}${sub(SL + 2, 397, 'Gegenüber an der Aufschlaglinie', { anchor: 'middle' })}`, 'Gleicher Schwung: Fläche nach oben, der Ball segelt hoch über die gegnerische Aufschlaglinie; senkrecht, flacher Bogen ins Aufschlagfeld; nach unten, der Ball geht ins Netz')
  }

  /* ---------- 击球点俯视 ---------- */
  // Player from above, centimetres, net at the top. sl/sr shoulders, lh/rh hands, face = where the nose points (deg, 0 = net).
  const above = (x, y, k, p, o = {}) => {
    const H = p.head || [0, 0], arm = (s, h, b) => { const e = ik(s, h, 29, 28, b); return edged([s, e, h], 9, c.SKIN) + limb([s, mid(s, e, 0.55)], 13, c.BLUE) }
    return `<g transform="translate(${x} ${y}) scale(${k})">${o.under || ''}${p.feet || ''}${p.lh ? arm(p.sl, p.lh, p.lb || 1) : ''}${limb([p.sl, p.sr], 23, c.BLUE)}${o.mid || ''}${arm(p.sr, p.rh, p.rb || 1)}<circle cx="${H[0]}" cy="${H[1]}" r="11.500" fill="${c.INK}"/><g transform="translate(${H[0]} ${H[1]}) rotate(${p.face || 0})"><path d="M-8.500-8C-8-20 8-20 8.500-8Z" fill="${c.INK}" stroke="${c.PANEL}" stroke-width="1.200"/><circle r="2" fill="${c.PANEL}"/></g>${o.over || ''}</g>`
  }
  // Racket from above with the strings vertical: a thin bar. a = degrees from pointing right, positive swings the tip back.
  const bar = (h, a) => `<g transform="translate(${h[0]} ${h[1]}) rotate(${a})"><path d="M-6 0H24" stroke="${c.ACC}" stroke-width="5.500" stroke-linecap="round"/><path d="M24 0H34" stroke="${c.INK}" stroke-width="3.500"/><rect x="33" y="-3" width="31" height="6" rx="3" fill="${c.PANEL}" stroke="${c.INK}" stroke-width="2.400"/></g>`
  const hit = (h, a, d = 49) => [h[0] + d * Math.cos(a * RAD) + 9 * Math.sin(a * RAD), h[1] + d * Math.sin(a * RAD) - 9 * Math.cos(a * RAD)]

  F['grip-contact-timing'] = () => {
    const k = 0.82, y0 = 216, net = 30
    const one = (i, p, a, col, name, w1, w2, len, id) => {
      const x = (i ? 34 : 45) + i * 133, b = hit(p.rh, a), bx = x + b[0] * k, by = y0 + b[1] * k, ux = Math.sin(a * RAD), uy = -Math.cos(a * RAD)
      return `${i ? line(i * 133, 10, i * 133, 352, c.LINE, 1) : ''}
        ${line(i * 133 + 4, y0 - 30 * k, i * 133 + 129, y0 - 30 * k, c.INK2, 1.3, dash)}
        ${line(bx, by, bx + ux * len, by + uy * len, col, 3, `marker-end="url(#${id})"`)}
        ${above(x, y0, k, p, { mid: '', over: bar(p.rh, a) })}${ball(bx, by, 7)}
        ${t(i * 133 + 67, 306, name, { anchor: 'middle', bold: 1, fill: col })}${sub(i * 133 + 67, 328, w1, { anchor: 'middle' })}${sub(i * 133 + 67, 347, w2, { anchor: 'middle' })}`
    }
    const feet = (r) => shoe(-4, -30, 20, false, { k: 0.95 }) + shoe(-2, 34, r, true, { k: 0.95 })
    return pic(362, `<defs>${arrow('grip-contact-timing-1', c.WARN)}${arrow('grip-contact-timing-2', c.GOOD)}${arrow('grip-contact-timing-3', c.RED)}</defs>
      <rect x="0" y="${net - 5}" width="400" height="10" fill="${c.SOFT}"/>${path(`M0 ${net - 5}H400M0 ${net + 5}H400`, c.INK, 2)}${path(Array.from({ length: 50 }, (_, i) => `M${i * 8 + 4} ${net - 5}V${net + 5}`).join(''), c.INK2, 0.8)}
      ${one(0, { sl: [-19, -4], sr: [18, -4], lh: [-20, -44], lb: -1, rh: [26, -62], rb: 1, face: 25, head: [0, -8], feet: feet(60) }, -24, c.WARN, 'Zu früh', 'Arm durchgestreckt', 'Oft ins Netz', 62, 'grip-contact-timing-1')}
      ${one(1, { sl: [-13, -14], sr: [13, 13], lh: [12, -36], lb: 1, rh: [38, -34], rb: 1, face: 45, head: [0, -2], feet: feet(80) }, -4, c.GOOD, 'Genau richtig', 'Vor der linken Hüfte', 'Fläche zeigt zum Ziel', 128, 'grip-contact-timing-2')}
      ${one(2, { sl: [-3, -19], sr: [3, 19], lh: [26, -20], lb: 1, rh: [44, 4], rb: 1, face: 75, head: [0, 0], feet: feet(92) }, 24, c.RED, 'Zu spät', 'Neben oder hinter dir', 'Geht nach rechts', 48, 'grip-contact-timing-3')}
      ${sub(6, 18, 'Netz')}`, 'Vorhand-Treffpunkt von oben: zu früh ist der Arm gestreckt und der Ball geht oft ins Netz; vor der linken Hüfte zeigt die Fläche zum Ziel; neben oder hinter dir zeigt sie nach rechts und der Ball geht rechts weg')
  }

  /* ---------- 挤住 / 正好 / 够着（从背后看） ---------- */
  F['grip-contact-spacing'] = () => {
    const G = 172, k = 0.79
    const one = (x0, w, x, p, ra, bx, by, col, name, w1, w2) => `<rect x="${x0}" y="${G}" width="${w}" height="8" fill="${c.COURT}"/>${front(x, G, k, p, { over: racket(p.rh[0], p.rh[1], ra, 68) })}${ball(x + bx * k, G + by * k, 7)}${t(x0 + w / 2, 208, name, { anchor: 'middle', bold: 1, fill: col })}${sub(x0 + w / 2, 229, w1, { anchor: 'middle' })}${sub(x0 + w / 2, 248, w2, { anchor: 'middle' })}`
    return pic(262, `${one(2, 112, 38, { hip: [0, -88], sh: [-3, -133], head: [-5, -157], lh: [-20, -88], lb: 1, rh: [30, -98], rb: 1, lf: [-14, -6], rf: [16, -6], tilt: -4 }, 80, 63, -103, c.RED, 'Eingeklemmt', 'Ellbogen klebt am Körper', 'Trifft Rahmen oder Herz')}
      ${one(126, 126, 154, { hip: [0, -87], sh: [2, -132], head: [3, -156], lh: [-6, -108], lb: 1, rh: [55, -93], rb: 1, lf: [-17, -6], rf: [17, -6], tilt: 3 }, 84, 105, -98, c.GOOD, 'Genau richtig', 'Ellbogen leicht gebeugt', 'Arm hat Platz')}
      ${one(264, 134, 285, { hip: [-2, -84], sh: [12, -127], head: [21, -149], lh: [2, -98], lb: 1, rh: [81, -99], rb: 1, lf: [-20, -6], rf: [18, -6], tilt: 13 }, 66, 127, -119, c.WARN, 'Zu gestreckt', 'Arme gestreckt', 'Körper kippt zur Seite')}`, 'Drei Abstände von hinten: zu nah klebt der Ellbogen am Körper; passend ist er leicht gebeugt; beim Strecken ist der Arm gerade und der Körper kippt')
  }

  /* ---------- 分腿垫步时间轴 ---------- */
  F['grip-split-timeline'] = () => {
    const X = [54, 152, 250, 346], gA = 118, gB = 326, ax = 156, kA = 0.6, kB = 0.68
    const opp = (i, p, a, extra = '') => front(X[i] + (i ? 0 : 0), gA, kA, { hip: [0, -88], sh: [0, -133], head: [0, -158], lf: [-17, -6], rf: [18, -6], ...p }, { view: 'front', shirt: c.CLAY, over: racket(p.lh[0], p.lh[1], a, 68) }) + extra
    const me = (i, p, a, lift = 0, dx = 0) => `<ellipse cx="${X[i] + dx}" cy="${gB + 3}" rx="${lift ? 24 : 32}" ry="4" fill="${c.INK}" opacity="${lift ? 0.18 : 0.28}"/>` + front(X[i] + dx, gB - lift, kB, p, { under: racket(p.rh[0], p.rh[1], a, 68) })
    const tick = i => `<circle cx="${X[i]}" cy="${ax}" r="5" fill="${i === 1 || i === 2 ? c.ACC : c.INK2}"/>`
    return pic(400, `<defs>${arrow('grip-split-timeline-t', c.INK2)}${arrow('grip-split-timeline-u', c.ACC)}${arrow('grip-split-timeline-b', c.INK2)}</defs>
      ${[1, 2].map(i => `<rect x="${X[i] - 48}" y="8" width="96" height="384" rx="8" fill="${c.ACC_SOFT}" opacity=".55"/>`).join('')}
      ${opp(0, { lh: [-40, -108], lb: 1, rh: [12, -112], rb: -1 }, -28)}
      ${opp(1, { lh: [-32, -92], lb: 1, rh: [28, -112], rb: -1 }, -88, ball(X[1] - 46, gA - 54, 6))}
      ${opp(2, { lh: [8, -138], lb: 1, rh: [26, -118], rb: -1 }, 42)}${ball(X[2] + 14, gA + 20, 7)}
      ${opp(3, { lh: [-10, -98], lb: 1, rh: [12, -100], rb: -1 }, -48)}
      ${line(8, ax, 392, ax, c.INK2, 2, 'marker-end="url(#grip-split-timeline-t)"')}${X.map((_, i) => tick(i)).join('')}
      ${sub(X[0], ax + 24, 'Der Schwung beginnt', { anchor: 'middle' })}${sub(X[1], ax + 24, 'Der Ball wird getroffen', { anchor: 'middle', fill: c.INK })}${sub(X[2], ax + 24, 'Richtung erkennen', { anchor: 'middle', fill: c.INK })}${sub(X[3], ax + 24, 'Ball kommt rechts', { anchor: 'middle' })}
      ${me(0, { hip: [0, -84], sh: [0, -130], head: [0, -155], lh: [-14, -100], rh: [10, -94], lb: 1, rb: -1, lf: [-18, -7], rf: [18, -7], armsBack: 1 }, -52)}
      ${me(1, { hip: [0, -84], sh: [0, -130], head: [0, -155], lh: [-14, -102], rh: [10, -96], lb: 1, rb: -1, lf: [-24, -8], rf: [24, -8], armsBack: 1 }, -52, 11)}
      ${me(2, { hip: [0, -66], sh: [0, -111], head: [0, -136], lh: [-14, -84], rh: [10, -78], lb: 1, rb: -1, lf: [-36, -5], rf: [36, -5], armsBack: 1 }, -52)}
      ${me(3, { hip: [2, -74], sh: [14, -117], head: [20, -141], lh: [18, -92], rh: [40, -94], lb: 1, rb: -1, lf: [-42, -6], rf: [36, -18], tilt: 10, armsBack: 1 }, 12)}${ball(X[3] + 42, ax + 44, 7)}
      ${line(X[1] + 38, gB - 2, X[1] + 38, gB - 24, c.ACC, 2.5, 'marker-end="url(#grip-split-timeline-u)"')}${line(X[3] - 36, gB + 12, X[3] + 36, gB + 12, c.ACC, 2.5, 'marker-end="url(#grip-split-timeline-u)"')}
      ${t(X[0], 362, 'Leicht wippen', { anchor: 'middle', bold: 1 })}${t(X[1], 362, 'Du bist in der Luft', { anchor: 'middle', bold: 1, fill: c.ACC_T })}${t(X[2], 362, 'Du landest', { anchor: 'middle', bold: 1, fill: c.ACC_T })}${t(X[3], 362, 'Links abdrücken', { anchor: 'middle', bold: 1 })}
      ${sub(X[0], 382, 'Fersen hoch', { anchor: 'middle' })}${sub(X[1], 382, 'Ein wenig reicht', { anchor: 'middle' })}${sub(X[2], 382, 'Knie beugen', { anchor: 'middle' })}${sub(X[3], 382, 'Rechter Fuß geht', { anchor: 'middle' })}`, 'Split-Step-Ablauf: beim Ausholen des Gegners leicht wippen, bei seinem Treffpunkt in der Luft sein, beim Landen die Richtung erkennen, dann links abdrücken und rechts losgehen')
  }

  /* ---------- 对墙 ---------- */
  F['grip-wall'] = () => {
    const m = 50, W = 352, G = 208, X = d => W - d * m, H = h => G - h * m
    const pose = { hip: [0, -84], sh: [6, -130], head: [12, -154], near: [54, -90], nearB: 1, far: [42, -118], farB: 1, ff: [28, -6], nf: [-22, -6] }
    return pic(286, `<defs>${arrow('grip-wall-a', c.ACC)}${arrow('grip-wall-b', c.INK2)}${arrow('grip-wall-c', c.INK2)}</defs>
      <rect x="0" y="${G}" width="400" height="8" fill="${c.COURT}"/><rect x="${W}" y="44" width="26" height="${G - 44}" fill="${c.SOFT}" stroke="${c.INK}" stroke-width="2"/>${path(Array.from({ length: 10 }, (_, i) => `M${W} ${59 + i * 15}H${W + 26}M${W + (i % 2 ? 8 : 18)} ${59 + i * 15}V${44 + i * 15}`).join(''), c.INK2, 0.9)}
      <rect x="${W - 3}" y="${H(0.91) - 2}" width="36" height="5" fill="${c.RED}"/><rect x="${W - 6}" y="${H(1.41) - 9}" width="7" height="18" fill="${c.ACC}"/>
      <g opacity=".38">${side(X(6) - 26, G, 0.5, pose, { over: edgeOn(60, -90, 0, { k: 1.05 }) })}</g>
      ${side(X(3.5) - 26, G, 0.5, pose, { over: edgeOn(60, -90, -4, { k: 1.05 }) })}
      ${path(`M${X(3.5) + 14} ${G - 47}Q${X(1.6)} ${H(2.05)} ${W - 13} ${H(1.45)}`, c.ACC, 2.4, 'marker-end="url(#grip-wall-a)"')}
      ${path(`M${W - 9} ${H(1.3)}Q${X(1)} ${H(1.15)} ${X(1.75)} ${G - 6}Q${X(2.3)} ${H(1.1)} ${X(2.85)} ${H(0.62)}`, c.ACC, 2, 'stroke-dasharray="5 5" marker-end="url(#grip-wall-a)"')}${ball(X(1.75), G - 6, 5)}
      ${lead(W - 3, H(1.41), 318, 78)}${t(312, 76, 'Ziel: ca. 0,5 m über der Linie', { anchor: 'end' })}
      ${line(W + 33, H(0.91), W + 33, 34, c.RED, 1.2)}${t(392, 28, 'Netzlinie: ca. 0,91 m', { anchor: 'end', fill: c.RED })}
      ${line(X(3.5), 232, W - 2, 232, c.INK2, 1.5, 'marker-start="url(#grip-wall-b)" marker-end="url(#grip-wall-b)"')}${line(X(6), 262, W - 2, 262, c.INK2, 1.5, 'marker-start="url(#grip-wall-b)" marker-end="url(#grip-wall-b)"')}
      <rect x="${X(1.75) - 50}" y="222" width="100" height="20" fill="${c.PANEL}"/>${t(X(1.75), 238, 'Erst 3–4 m', { anchor: 'middle', bold: 1 })}<rect x="${X(3) - 72}" y="252" width="144" height="20" fill="${c.PANEL}"/>${t(X(3), 268, 'Dann auf ca. 6 m', { anchor: 'middle' })}`, 'Wandtraining von der Seite: erst 3 bis 4 m vor der Wand, den Ball sanft auf ein Ziel etwa einen halben Meter über der Netzlinie spielen, aufspringen lassen, weiterspielen; wenn es sicher klappt, auf etwa 6 m zurück')
  }

  /* ---------- 站位脚印 ---------- */
  F['grip-stances'] = () => {
    const cell = (cx, cy, L, R, sh, name, w, star, i) => {
      const k = 1.75, b = [cx + 74, cy - 42]
      return `<g transform="translate(${cx + sh[0]} ${cy + sh[1]}) rotate(${sh[2]}) scale(${k})" opacity=".3">${limb([[-17, 0], [17, 0]], 21, c.BLUE)}<circle r="11" fill="${c.INK}"/></g>
        ${line(cx + (L[0] * k), cy + L[1] * k, cx + R[0] * k, cy + R[1] * k, c.ACC, 2, dash)}
        ${shoe(cx + L[0] * k, cy + L[1] * k, L[2], false, { k, fill: c.BLUE })}${shoe(cx + R[0] * k, cy + R[1] * k, R[2], true, { k })}
        ${line(b[0], b[1] - 4, b[0], b[1] - 38, c.INK2, 2, 'marker-end="url(#grip-stances-a)"')}${ball(b[0], b[1], 7)}
        ${t(cx, cy + 74, name, { anchor: 'middle', bold: 1, fill: star ? c.ACC_T : c.INK })}${sub(cx, cy + 94, w, { anchor: 'middle' })}`
    }
    return pic(446, `<defs>${arrow('grip-stances-a', c.INK2)}</defs>
      ${path('M4 10H396M4 18H396', c.INK, 2)}${path(Array.from({ length: 49 }, (_, i) => `M${i * 8 + 8} 10V18`).join(''), c.INK2, 0.8)}
      <rect x="156" y="2" width="88" height="24" fill="${c.PANEL}"/>${sub(200, 19, 'Hier ist das Netz', { anchor: 'middle' })}
      ${cell(101, 130, [-8, -27, 40], [-14, 20, 88], [-16, -4, 88], 'Neutral (zuerst lernen)', 'Linker Fuß zum Ball', 1)}
      ${cell(299, 130, [-26, -15, 25], [4, 18, 78], [-18, 0, 68], 'Halboffen', 'Links vorn, nicht gekreuzt')}
      ${cell(101, 336, [-32, 0, 5], [14, 6, 72], [-16, -4, 50], 'Offen', 'Füße parallel zum Netz')}
      ${cell(299, 336, [10, -25, 72], [-24, 20, 98], [-14, -2, 118], 'Geschlossen (selten)', 'Links zu weit gekreuzt')}
      ${path('M200 44V438M8 240H392', c.LINE, 1.5)}`, 'Fußabdrücke der vier Vorhandstellungen von oben: neutral geht der linke Fuß zum Ball, halboffen steht er vorn, ohne zu kreuzen, offen stehen die Füße parallel zum Netz, geschlossen kreuzt der linke Fuß weit')
  }

  /* ---------- 上旋路径 ---------- */
  F['grip-topspin-path'] = () => {
    const G = 300, k = 1.32, x = 104, P = (a, b) => [x + a * k, G + b * k], C = P(66, -84), lo = P(14, -42), hi = P(84, -140), fin = P(20, -172)
    const inset = (cy, a, col, name, id) => { const X = 296, L = 74; return `${line(X, cy, X + 78, cy, c.INK2, 1.2, dash)}${line(X - 34 * Math.cos(a * RAD), cy + 34 * Math.sin(a * RAD), X + L * Math.cos(a * RAD), cy - L * Math.sin(a * RAD), col, 3.5, `marker-end="url(#${id})"`)}${path(`M${X + 44} ${cy}A44 44 0 0 0 ${N(X + 44 * Math.cos(a * RAD))} ${N(cy - 44 * Math.sin(a * RAD))}`, col, 1.5)}${ball(X, cy, 9)}${t(X - 34, cy + 38, name, { bold: 1, fill: col })}` }
    return pic(352, `<defs>${arrow('grip-topspin-path-a', c.ACC)}${arrow('grip-topspin-path-b', c.BLUE)}</defs><rect x="0" y="${G}" width="236" height="8" fill="${c.COURT}"/>
      ${side(x, G, k, { hip: [-2, -78], sh: [6, -123], head: [16, -146], near: [56, -80], nearB: 1, far: [36, -112], farB: 1, ff: [34, -6], nf: [-34, -8] })}
      ${path(`M${N(lo[0])} ${N(lo[1])}C${N(lo[0] + 36)} ${N(lo[1] + 14)} ${N(C[0] - 30)} ${N(C[1] + 27)} ${N(C[0] - 4)} ${N(C[1])}C${N(C[0] + 26)} ${N(C[1] - 26)} ${N(hi[0] + 12)} ${N(hi[1] + 26)} ${N(hi[0] - 4)} ${N(hi[1] - 6)}C${N(hi[0] - 18)} ${N(hi[1] - 36)} ${N(fin[0] + 40)} ${N(fin[1] - 14)} ${N(fin[0] + 18)} ${N(fin[1] + 2)}`, c.ACC, 4, `${round} marker-end="url(#grip-topspin-path-a)"`)}
      ${edgeOn(lo[0], lo[1], 0, { k: 1.5 })}${edgeOn(hi[0], hi[1], 12, { k: 1.5, op: 0.55 })}${edgeOn(C[0] - 6, C[1], 5, { k: 1.6 })}${ball(C[0] + 10, C[1] - 1, 8)}
      ${t(6, 326, '1 Kopf fällt unter den Ball', { bold: 1 })}${sub(6, 345, 'Nur von unten geht\'s nach oben')}
      ${lead(C[0] + 2, C[1] + 22, 214, 262)}${t(206, 280, '2 Fläche beim Treffen senkrecht', { bold: 1 })}
      ${t(150, 30, '3 Über linker Schulter enden', { bold: 1 })}
      ${inset(130, 40, c.ACC, 'Topspin ca. 40°', 'grip-topspin-path-a')}${inset(206, 20, c.BLUE, 'Flach ca. 20°', 'grip-topspin-path-b')}`, 'Topspin-Schwung von der Seite: Der Kopf fällt unter den Ball, die senkrechte Fläche zieht von hinten mit etwa 40° nach vorn oben und endet über der linken Schulter; flach sind es nur etwa 20°')
  }

  /* ---------- 抛球 ---------- */
  F['grip-toss'] = () => {
    const m = 72, G = 262, BL = 196, top = 372, X = d => BL + d * m, k = m / 100
    const bx = X(0.42), tip = G - 2.44 * m, by = tip - 0.3 * m, land = [bx, top + 0.38 * m]
    return pic(456, `<defs>${arrow('grip-toss-a', c.ACC)}${arrow('grip-toss-b', c.INK2)}</defs>
      <rect x="0" y="${G}" width="${BL}" height="8" fill="${c.OUT}"/><rect x="${BL}" y="${G}" width="204" height="8" fill="${c.COURT}"/><rect x="${BL - 4}" y="${G}" width="6" height="8" fill="#fff"/>
      <rect x="0" y="298" width="${BL}" height="158" fill="${c.OUT}"/><rect x="${BL}" y="298" width="204" height="158" fill="${c.COURT}"/><rect x="${BL - 4}" y="298" width="6" height="158" fill="#fff"/>
      ${line(bx, by, bx, land[1], c.INK2, 1.6, dash)}
      ${front(X(-0.42), G, k, { hip: [2, -90], sh: [3, -135], head: [7, -159], lh: [-12, -190], lb: -1, rh: [38, -191], rb: 1, lf: [-26, -6, -2], rf: [28, -6, 8], tilt: -6 }, { view: 'front', over: racket(-12, -185, 0, 68) })}
      ${path(`M${X(0.02)} ${G - 1.98 * m}Q${X(0.2)} ${by + 40} ${bx} ${by + 13}`, c.ACC, 2.6, 'marker-end="url(#grip-toss-a)"')}${ball(bx, by, 9)}
      ${line(X(-0.75), tip, X(0.62), tip, c.INK2, 1.2, 'stroke-dasharray="3 3"')}${line(X(0.62), tip, X(0.62), by, c.INK2, 1.5, 'marker-start="url(#grip-toss-b)" marker-end="url(#grip-toss-b)"')}
      ${t(X(0.62) + 12, 44, 'Etwa eine Schlägerfläche', {})}${t(X(0.62) + 12, 64, 'über dem gestreckten Schläger', {})}
      ${lead(X(0.03), G - 1.88 * m, 262, 142)}${t(262, 160, 'Linker Arm gestreckt', { bold: 1 })}${sub(262, 180, 'Auf Augenhöhe loslassen')}
      ${sub(8, 252, 'Von der Seite')}${sub(392, 252, 'Netz', { anchor: 'end' })}
      ${shoe(X(-0.38), top + 2, 112, false, { k: 1.25, fill: '#fff' })}${shoe(X(-1), top + 8, 180, true, { k: 1.25, fill: '#fff' })}
      ${ball(land[0], land[1], 9)}<circle cx="${land[0]}" cy="${land[1]}" r="17" fill="none" stroke="${c.BALL}" stroke-width="2" stroke-dasharray="4 4"/>
      ${t(248, 390, 'Landet im Feld', { fill: '#fff', bold: 1, size: 15 })}${t(248, 410, 'Rechts vor dem Körper', { fill: '#fff', size: 15 })}
      ${t(8, 318, 'Von oben', { fill: '#fff', size: 14 })}${t(BL + 10, 318, 'Grundlinie', { fill: '#fff', size: 14 })}`, 'Wurfposition: von der Seite linker Arm gestreckt, Ball vor dem Körper etwa eine Schlägerfläche über dem gestreckten Schläger; von oben landet der Ball im Feld, rechts vor dem Körper')
  }

  /* ---------- 为什么往上挥 ---------- */
  F['grip-serve-line'] = () => {
    const m = 18.6, v = 37.2, G = 186, x0 = 40, X = d => x0 + d * m, H = h => G - h * v, net = 11.885, sv = 18.285
    const h0 = 2.5, d1 = 17, T = 1, vy = 4.9 * T - h0 / T, arc = Array.from({ length: 25 }, (_, i) => { const q = i / 24 * T; return (i ? 'L' : 'M') + N(X(0.35 + (d1 - 0.35) * i / 24)) + ' ' + N(H(h0 + vy * q - 4.9 * q * q)) }).join('')
    return pic(250, `<defs>${arrow('grip-serve-line-a', c.GOOD)}${arrow('grip-serve-line-b', c.RED)}${arrow('grip-serve-line-c', c.INK2)}</defs>
      <rect x="0" y="${G}" width="400" height="8" fill="${c.COURT}"/><rect x="${X(net)}" y="${G}" width="${6.4 * m}" height="8" fill="${c.BALL}"/><rect x="${X(0) - 2}" y="${G}" width="4" height="8" fill="#fff"/><rect x="${X(sv) - 2}" y="${G}" width="4" height="8" fill="#fff"/>
      <rect x="${X(net) - 2}" y="${H(0.914)}" width="4" height="${0.914 * v}" fill="${c.INK}"/><rect x="${X(net) - 4}" y="${H(0.914) - 2}" width="8" height="5" fill="${c.PANEL}" stroke="${c.INK}"/>
      ${path(arc, c.GOOD, 3, 'stroke-dasharray="7 5" marker-end="url(#grip-serve-line-a)"')}${line(X(0.2), H(2.61), X(sv), G - 2, c.RED, 2.5, 'marker-end="url(#grip-serve-line-b)"')}
      ${front(X(0) - 1, G, 0.37, { hip: [0, -92], sh: [2, -138], head: [2, -162], lh: [-6, -196], lb: -1, rh: [20, -112], rb: -1, lf: [-14, -6], rf: [14, -6] }, { view: 'front', over: racket(-6, -194, 6, 68) })}${ball(X(0) + 6, H(2.6), 5)}
      ${line(14, G - 2, 14, H(2.61), c.INK2, 1.5, 'marker-start="url(#grip-serve-line-c)" marker-end="url(#grip-serve-line-c)"')}${line(8, H(2.61), 34, H(2.61), c.INK2, 1.2)}${t(6, 74, 'Ca. 2,61 m')}
      ${t(108, 40, 'Anfänger: nach oben, Ball fällt rein', { bold: 1, fill: c.GOOD })}${lead(X(6.2), H(2.61 * (1 - 6.2 / sv)) + 2, 128, 158)}${t(76, 174, 'Gerade: knapp übers Netz', { bold: 1, fill: c.RED, size: 15 })}
      ${sub(X(0), 212, 'Grundlinie', { anchor: 'middle' })}${sub(X(net), 212, 'Netz', { anchor: 'middle' })}${sub(396, 212, 'Gegenüber an der Aufschlaglinie', { anchor: 'end' })}${sub(200, 238, 'Höhe 2-fach vergrößert', { anchor: 'middle' })}`, 'Aufschlag von der Seite: Für eine gerade Bahn von der Grundlinie zur gegnerischen Aufschlaglinie knapp übers Netz braucht es etwa 2,61 m Treffhöhe; langsame Anfängerbälle schlägt man im Bogen nach oben ins Feld')
  }
})()
