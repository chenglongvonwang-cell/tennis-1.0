/* 底线 · figures for levels 4–9: windows over the net, contact points, spin, pressure routine. */
(function () {
  'use strict'
  const { pic, t, sub, lead, arrow, ball, racket, court, person, c } = window.TN_FIG_KIT, F = window.TN_FIGS
  const n = v => Math.round(v * 10) / 10
  const path = (d, col, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`
  const pts = a => 'M' + a.map(p => n(p[0]) + ' ' + n(p[1])).join('L')
  const mid = (x, y, s, o) => t(x, y, s, { anchor: 'middle', ...o }), msub = (x, y, s, o) => sub(x, y, s, { anchor: 'middle', ...o })
  // Side view of a person: pose joints are in hundredths of body height, x forward (to the right), y up from the ground.
  const side = (x, y, H, q, o = {}) => {
    const d = o.face === 'l' ? -1 : 1, P = p => [n(x + d * p[0] * H / 100), n(y - p[1] * H / 100)], g = {}
    for (const k in q) g[k] = Array.isArray(q[k][0]) ? q[k].map(P) : P(q[k])
    return person(g, { s: H / 180, ...o })
  }
  const at = (x, y, H, p, d = 1) => [x + d * p[0] * H / 100, y - p[1] * H / 100]
  // Front or back view of a standing person, feet at (x, y).
  const facing = (x, y, H, o = {}) => {
    const k = H / 100, L = (a, b, w, col) => path(`M${n(x + a[0] * k)} ${n(y - a[1] * k)}L${n(x + b[0] * k)} ${n(y - b[1] * k)}`, col, n(w * k)), sh = o.shirt || c.BLUE, r = o.back ? 1 : -1
    return `<g>${L([-4, 48], [-8, 25], 7, c.SKIN)}${L([-8, 25], [-9, 4], 6, c.SKIN)}${L([4, 48], [8, 25], 7, c.SKIN)}${L([8, 25], [9, 4], 6, c.SKIN)}${L([-9, 2], [-10, 2], 6, c.INK)}${L([9, 2], [10, 2], 6, c.INK)}
      ${L([-4, 48], [-6, 36], 10, c.INK)}${L([4, 48], [6, 36], 10, c.INK)}
      ${racket(n(x + r * 11 * k), n(y - 54 * k), r * (o.tilt == null ? 38 : o.tilt), n(39 * k))}
      ${L([-10, 76], [-17, 62], 5, c.SKIN)}${L([-17, 62], [-9 * r * r, 56], 4.6, c.SKIN)}${L([10, 76], [17, 62], 5, c.SKIN)}${L([17, 62], [10, 56], 4.6, c.SKIN)}
      ${L([-10, 76], [-13.5, 69], 7, sh)}${L([10, 76], [13.5, 69], 7, sh)}
      <path d="M${n(x - 11 * k)} ${n(y - 80 * k)}Q${n(x)} ${n(y - 84 * k)} ${n(x + 11 * k)} ${n(y - 80 * k)}L${n(x + 8.5 * k)} ${n(y - 47 * k)}H${n(x - 8.500 * k)}Z" fill="${sh}"/>
      <circle cx="${n(x)}" cy="${n(y - 91 * k)}" r="${n(6.8 * k)}" fill="${c.SKIN}"/><path d="M${n(x - 7 * k)} ${n(y - (o.back ? 88 : 92) * k)}a${n(7 * k)} ${n((o.back ? 11 : 7.5) * k)} 0 0 1 ${n(14 * k)} 0Z" fill="${c.INK}"/></g>`
  }
  const ground = (y, x1 = 0, x2 = 400) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="9" fill="${c.COURT}"/>`
  const netSide = (x, y, h) => `<rect x="${x - 2}" y="${y - h}" width="4" height="${h}" fill="${c.INK}"/><rect x="${x - 3.5}" y="${y - h - 1}" width="7" height="7" fill="#fff" stroke="${c.INK}" stroke-width="1.2"/>`
  const mesh = (id, s = 9) => `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><path d="M0 0H${s}M0 0V${s}" stroke="${c.INK2}" stroke-width="1.1" fill="none"/></pattern>`
  // Pinhole camera above the court. Metres: x to the right, y away from the camera, z up; the net is y = 0.
  const cam = (cx, cy, cz, ty, f, ox, oy) => {
    const a = Math.atan2(cz, ty - cy), ca = Math.cos(a), sa = Math.sin(a)
    const pr = (x, y, z = 0) => { const dy = y - cy, dz = z - cz, w = dy * ca - dz * sa, v = dy * sa + dz * ca; return [ox + f * (x - cx) / w, oy - f * v / w, f / w] }
    return pr
  }
  const poly = (p, a, fill, more = '') => `<path d="${pts(a.map(q => p(...q)))}Z" fill="${fill}" ${more}/>`
  const courtLines = (p, near = -11.885) => [[[-5.485, near], [-5.485, 11.885], [5.485, 11.885], [5.485, near]], [[-4.115, near], [-4.115, 11.885]], [[4.115, near], [4.115, 11.885]], [[-4.115, -6.4], [4.115, -6.4]], [[-4.115, 6.4], [4.115, 6.4]], [[0, -6.4], [0, 6.4]], [[-5.485, near], [5.485, near]]].map(l => pts(l.map(q => p(...q)))).join('')
  const netH = x => 0.914 + 0.156 * Math.abs(x) / 6.4
  const net3 = (p, id) => { const top = [-6.4, 0, 6.4].map(x => p(x, 0, netH(x))), a = p(6.4, 0), b = p(-6.4, 0); return `<path d="${pts([...top, a, b])}Z" fill="${c.PANEL}" fill-opacity=".35"/><path d="${pts([...top, a, b])}Z" fill="url(#${id})"/>${path(pts(top), c.INK, 4.500)}${path(pts(top), '#fff', 2.600)}${path(pts([top[0], b]) + pts([top[2], a]), c.INK, 3)}` }
  const fly = (p, a, b, h, m = 30) => { const o = []; for (let i = 0; i <= m; i++) { const k = i / m; o.push(p(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] * (1 - k) + 4 * h * k * (1 - k))) } return o }

  // ── 第 4 级 ──
  F['play-net-window'] = () => {
    const k = 62, G = 304, T = G - 0.914 * k, Y = m => T - m * k
    const win = (x, w, a, b, l1, l2, col) => `<rect x="${x}" y="${n(Y(b))}" width="${w}" height="${n((b - a) * k)}" fill="${c.ACC_SOFT}" stroke="${col}" stroke-width="2.500" rx="2"/>${ball(x + w / 2, (Y(a) + Y(b)) / 2, 7)}${mid(x + w / 2, Y(b) - 26, l1, { bold: 1 })}${mid(x + w / 2, Y(b) - 8, l2, { fill: c.ACC_T })}`
    return pic(322, `<defs>${mesh('play-net-window-m')}</defs>${facing(330, G, 1.75 * k, { shirt: c.CLAY })}
      <rect x="0" y="${n(T)}" width="400" height="${n(G - T)}" fill="${c.PANEL}" fill-opacity=".45"/><rect x="0" y="${n(T)}" width="400" height="${n(G - T)}" fill="url(#play-net-window-m)"/><rect x="0" y="${n(T - 3)}" width="400" height="7" fill="#fff" stroke="${c.INK}" stroke-width="1.300"/>
      <rect x="0" y="${n(Y(0.914))}" width="272" height="${n(0.914 * k - 4)}" fill="url(#play-net-window-m)" opacity=".4"/>${path(`M0 ${n(Y(0.914))}H272`, c.INK2, 2, 'stroke-dasharray="7 5"')}
      ${win(14, 100, 0.6, 0.9, 'Just inside baseline', '0.6–0.9 m', c.ACC)}${win(136, 112, 0.9, 1.5, 'Near the baseline', '0.9–1.5 m', c.ACC)}${win(272, 116, 2.4, 3.0, 'About 3 m behind the baseline', '2.4–3.0 m', c.ACC)}
      ${ground(G)}<rect x="142" y="${n(T - 29)}" width="100" height="21" rx="4" fill="${c.PANEL}"/>${msub(192, T - 13, 'Imaginary second net')}${sub(8, 24, 'Numbers show height above the net band')}`, 'Looking at the net: the farther back you stand, the higher the window the ball must pass through; near the baseline it\'s about the height of a second net on top')
  }

  F['play-cross-line'] = () => {
    const p = cam(0, -25, 10.5, -0.6, 560, 200, 108), a = [4.115, -11.885], f1 = fly(p, [4.0, -11.6, 0.9], [-3.4, 9.6], 1.45), f2 = fly(p, [4.1, -11.6, 0.9], [3.6, 9.6], 1.45), f3 = '#FFB08F'
    const Z = 412, kx = 27, ky = 72, nx = x => 200 + x * kx, ny = x => Z - netH(x) * ky
    const line = (q, col) => path(pts(q), c.DARK, 5.5, 'stroke-opacity=".5"') + path(pts(q), col, 3), dot = (q, col, r) => `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${r}" fill="${col}" stroke="${c.DARK}" stroke-width="1.300"/>`
    return pic(426, `<defs>${mesh('play-cross-line-m', 6)}${mesh('play-cross-line-n', 9)}${arrow('play-cross-line-k', c.INK)}</defs>
      ${dot([64, 15], c.BALL, 6)}${t(76, 20, 'Cross-court 25.15 m', { bold: 1 })}${dot([222, 15], f3, 6)}${t(234, 20, 'Down the line 23.77 m', { bold: 1 })}
      ${poly(p, [[-8.6, -13.4], [-8.6, 15], [8.6, 15], [8.6, -13.4]], c.OUT)}${poly(p, [[-5.485, -11.885], [-5.485, 11.885], [5.485, 11.885], [5.485, -11.885]], c.COURT)}${path(courtLines(p), c.CLINE, 1.5)}
      ${path(pts([p(...a), p(-4.115, 11.885)]) + pts([p(...a), p(4.115, 11.885)]), '#fff', 2, 'stroke-dasharray="2 6"')}
      ${net3(p, 'play-cross-line-m')}${line(f1, c.BALL)}${line(f2, f3)}${dot(f1[30], c.BALL, 5)}${dot(f2[30], f3, 5)}
      ${facing(...p(3.3, -12.5).slice(0, 2), 64, { back: 1, tilt: 72 })}
      <path d="M${nx(-6.4)} ${Z}V${n(ny(-6.4))}L200 ${n(ny(0))}L${nx(6.4)} ${n(ny(6.4))}V${Z}Z" fill="url(#play-cross-line-n)"/>${path(`M${nx(-6.4)} ${n(ny(-6.4))}L200 ${n(ny(0))}L${nx(6.4)} ${n(ny(6.4))}`, c.INK, 7)}${path(`M${nx(-6.4)} ${n(ny(-6.4))}L200 ${n(ny(0))}L${nx(6.4)} ${n(ny(6.4))}`, '#fff', 4.400)}
      ${path(`M${nx(-6.4)} ${Z}V${n(ny(-6.4) - 3)}M${nx(6.4)} ${Z}V${n(ny(6.4) - 3)}`, c.INK, 5)}${path(`M200 ${n(ny(0))}V${Z}`, '#fff', 5)}${path(`M196.500 ${n(ny(0) + 4)}V${Z}M203.500 ${n(ny(0) + 4)}V${Z}`, c.INK, 1.2)}
      ${ground(Z)}${dot([200, ny(0) - 15], c.BALL, 8)}${dot([nx(4.1), ny(4.1) - 15], f3, 8)}
      <rect x="112" y="${Z - 38}" width="74" height="22" rx="4" fill="${c.PANEL}"/>${mid(149, Z - 21, '0.914 m', { fill: c.INK })}<rect x="294" y="${Z - 38}" width="70" height="22" rx="4" fill="${c.PANEL}"/>${mid(329, Z - 21, '1.07 m')}`, 'The court from behind you: cross-court flies 25.15 m over the lowest middle of the net; down the line is only 23.77 m and crosses higher near the post')
  }

  F['play-high-ball'] = () => {
    const G = 232, k = 52, H = 1.75 * k, BX = 372, v = 5.6, vz = Math.sqrt(2 * 9.8 * 1.95), pos = T => [BX - v * T * k, G - (vz * T - 4.9 * T * T) * k - 3], end = 1.02, arc = []
    for (let i = 0; i <= 40; i++) arc.push(pos(end * i / 40))
    const late = pos(0.36), hit = pos(end), X1 = hit[0] - 0.52 * k, X2 = late[0] - 0.36 * k
    const good = { head: [3, 92], neck: [0, 80], hip: [-2, 49], l: [[13, 66], [24, 72]], r: [[-1, 62], [13, 60]], fl: [[7, 26], [16, 2]], fr: [[-10, 26], [-17, 2]] }
    const bad = { head: [-3, 91], neck: [-3, 79], hip: [1, 49], l: [[6, 66], [13, 78]], r: [[-11, 72], [2, 80]], fl: [[7, 26], [8, 2]], fr: [[-4, 25], [-6, 2]] }
    const h1 = at(X1, G, H, good.r[1]), h2 = at(X2, G, H, bad.r[1])
    return pic(262, `<defs>${arrow('play-high-ball-a', c.ACC)}</defs>
      <rect x="0" y="${n(G - H * 0.77)}" width="170" height="${n(H * 0.21)}" fill="${c.ACC_SOFT}"/>${ground(G)}
      ${path(pts(arc), c.INK2, 2, 'stroke-dasharray="5 5"')}${path(`M400 ${n(G - 62)}L${BX + 5} ${G - 8}`, c.INK2, 2, 'stroke-dasharray="5 5"')}
      <g opacity=".5">${side(X2, G, H, bad, { shirt: c.CLAY, behind: racket(n(h2[0]), n(h2[1]), 40, 34) })}</g>
      ${side(X1, G, H, good, { behind: racket(n(h1[0] - 1), n(h1[1]), 74, 34) })}
      ${ball(...hit, 6)}${ball(...late, 6)}${ball(...pos(vz / 9.8), 6)}
      ${path(`M${n(X2 - 22)} ${G - 22}H${n(X1 + 44)}`, c.ACC, 3, 'marker-end="url(#play-high-ball-a)"')}${mid((X1 + X2) / 2 + 8, G - 32, 'Step back sideways 2–3 steps', { fill: c.ACC_T })}
      ${t(8, 28, 'Hit as it drops to waist–chest', { bold: 1 })}${sub(8, 48, 'Arm has room to drive forward')}${lead(hit[0], hit[1] - 9, hit[0] + 6, 56)}
      ${t(392, 76, 'Charging in', { anchor: 'end', bold: 1, fill: c.RED })}${sub(392, 96, 'Ball at shoulder, jams you', { anchor: 'end' })}
      ${msub(BX - 8, G + 26, 'Bounces up')}`, 'A high ball kicks over your shoulder: charge in and you\'re jammed at shoulder height; step back sideways and hit when it drops to between waist and chest')
  }

  // ── 第 5 级 ──
  F['play-volley-spot'] = () => {
    const G = 214, k = 76, H = 1.75 * k, NX = 196
    const reach = { head: [1, 92], neck: [0, 80], hip: [0, 49], l: [[-5, 64], [2, 52]], r: [[16, 68], [33, 58]], fl: [[-4, 26], [-6, 2]], fr: [[4, 26], [4, 2]] }
    const ready = { head: [8, 88], neck: [4, 76], hip: [-3, 47], l: [[8, 60], [22, 62]], r: [[6, 58], [19, 56]], fl: [[9, 27], [6, 2]], fr: [[1, 25], [-8, 2]] }
    const A = NX - 0.34 * H - 0.6 * k - 5, h = at(A, G, H, reach.r[1]), B = 396 - 1.86 * k, h2 = at(B, G, H, ready.r[1])
    return pic(262, `<defs>${arrow('play-volley-spot-a', c.ACC)}</defs>${ground(G, 0, NX + 6)}${ground(G, 212, 400)}
      ${netSide(NX, G, 0.93 * k)}${side(A, G, H, reach, { behind: racket(n(h[0] - 4), n(h[1]), 90, 0.685 * k) })}
      ${netSide(392, G, 0.93 * k)}<g opacity=".3">${side(392 - (NX - A), G, H, reach)}</g>${side(B, G, H, ready, { behind: racket(n(h2[0] - 2), n(h2[1] + 2), 34, 0.685 * k) })}
      ${path(`M${n(392 - (NX - A) - 2)} ${G + 20}H${n(B - 4)}`, c.ACC, 3, 'marker-end="url(#play-volley-spot-a)"')}
      ${t(6, 26, 'First straighten arm', { bold: 1 })}${sub(6, 46, 'Racket nearly touches net')}${t(216, 26, 'Then one step back', { bold: 1 })}${sub(216, 46, 'Racket at chest, head above wrist')}
      <path d="M208 12V248" stroke="${c.LINE}" stroke-width="1.500"/>`, 'Finding your volley position: straighten your arm so the racket almost touches the net, step back once, hold the racket at chest height with the head above your wrist')
  }

  F['play-overhead-window'] = () => {
    const k = 36, NX = 262, H = 1.75 * k, ch = 2.55
    const hit = { head: [1, 92], neck: [0, 80], hip: [-2, 50], l: [[8, 66], [2, 56]], r: [[7, 95], [11, 112]], fl: [[7, 27], [10, 2]], fr: [[-7, 26], [-14, 2]] }
    const row = (G, d) => {
      const X = NX - d * k, cy = G - ch * k, low = X + d * ch / (ch - 0.93) * k, yR = G - ch * k + ch * k * (400 - X) / ((d + 11.885) * k), h = at(X - 8, G, H, hit.r[1])
      return `<path d="M${n(X)} ${n(cy)}L400 ${n(yR)}V${G}H${n(low)}Z" fill="${c.GOOD}" fill-opacity=".3"/>${path(`M${n(X)} ${n(cy)}L${n(low)} ${G}`, c.GOOD, 2.2, 'stroke-dasharray="6 4"')}${path(`M${n(X)} ${n(cy)}L400 ${n(yR)}`, c.GOOD, 2.2, 'stroke-dasharray="6 4"')}
        ${ground(G)}${path(`M${n(NX - 6.4 * k)} ${G + 1}v7M${n(NX + 3.6 * k)} ${G + 1}`, '#fff', 3)}${netSide(NX, G, 0.93 * k)}${side(X - 8, G, H, hit, { behind: racket(n(h[0]), n(h[1] + 2), 8, 25) })}${ball(X, cy, 5)}`
    }
    return pic(312, `${row(134, 2)}${row(284, 6.4)}
      ${t(8, 28, 'Close to net', { bold: 1 })}${sub(8, 48, 'Lots of room to hit down')}
      ${t(92, 184, 'At service line', { bold: 1 })}${sub(164, 184, 'Only a narrow gap,')}${sub(262, 184, 'swing up and forward')}`, 'Room to hit an overhead down: close to the net the angle is wide; at the service line only a narrow gap is left, so swing up and forward')
  }

  F['play-slice-path'] = () => {
    // The racket head seen almost edge-on, handle pointing away from the reader.
    const head = (x, y, a, o = 1, r = 44) => { const m = []; for (let i = -4; i <= 4; i++) { const w = 0.24 * r * Math.sqrt(1 - (i / 5) ** 2); m.push(`M${n(-w)} ${n(i * r / 5)}H${n(w)}`) } return `<g transform="translate(${n(x)} ${n(y)}) rotate(${a})" opacity="${o}"><ellipse rx="${n(r * 0.26)}" ry="${r}" fill="${c.PANEL}" fill-opacity=".7" stroke="${c.INK}" stroke-width="${n(r * 0.13)}"/>${path(m.join('') + `M0 ${n(-r + 4)}V${n(r - 4)}`, c.INK2, 1.2)}</g>` }
    const mini = (x, ok) => { const G = 306, N = x + 88, col = ok ? c.GOOD : c.RED; return `${ground(G, x, x + 186)}${netSide(N, G, 34)}
      ${ok ? path(`M${x + 34} ${G - 34}Q${N - 10} ${G - 58} ${x + 172} ${G - 5}`, c.INK2, 2, 'stroke-dasharray="5 5"') + ball(x + 172, G - 6, 6) : path(`M${x + 34} ${G - 34}Q${N - 28} ${G - 40} ${N - 8} ${G - 20}`, c.INK2, 2, 'stroke-dasharray="5 5"') + ball(N - 9, G - 18, 6)}
      ${head(x + 24, G - 36, ok ? -5 : -30, 1, 17)}${ok ? path(`M${x + 4} ${G - 52}Q${x + 24} ${G - 38} ${x + 62} ${G - 34}`, col, 3.5, `marker-end="url(#play-slice-path-${ok ? 'g' : 'r'})"`) : path(`M${x + 14} ${G - 58}Q${x + 20} ${G - 32} ${x + 38} ${G - 8}`, col, 3.500, 'marker-end="url(#play-slice-path-r)"')}` }
    return pic(322, `<defs>${arrow('play-slice-path-a', c.ACC)}${arrow('play-slice-path-g', c.GOOD)}${arrow('play-slice-path-r', c.RED)}</defs>
      ${head(48, 66, -26, 0.55)}${head(338, 124, -12, 0.55)}${path('M48 66C96 102 140 122 194 130S292 138 366 112', c.ACC, 5, 'marker-end="url(#play-slice-path-a)"')}
      ${head(192, 128, -4)}${ball(217, 126, 15)}
      ${t(92, 40, 'Start high', { bold: 1 })}${sub(92, 60, 'Racket above ball, slightly open')}
      ${mid(200, 200, 'Face nearly vertical at contact', { bold: 1 })}${mid(332, 62, 'Drive forward', { bold: 1 })}
      <path d="M8 216H392" stroke="${c.LINE}" stroke-width="1.500"/>
      ${t(8, 240, 'More forward, less down', { fill: c.GOOD, bold: 1 })}${t(206, 240, 'Chopping down', { fill: c.RED, bold: 1 })}${mini(8, 1)}${mini(206, 0)}`, 'Backhand slice path: start above the ball, move mostly forward and slightly down, face nearly vertical at contact; chopping down easily finds the net')
  }

  F['play-drop-shot'] = () => {
    const k = 74, NX = 218, G = 186, P = [-1.2, 1.52], X = m => n(NX + m * k), Y = m => n(G - m * k), fl = [], b = []
    for (let i = 0; i <= 30; i++) { const m = -2.62 + (1.2 + 2.62) * i / 30; fl.push([X(m), Y(P[1] - P[1] * ((m - P[0]) / 2.4) ** 2) - (i > 28 ? 2 : 0)]) }
    let at0 = 1.2; for (const [w, h] of [[0.42, 0.42], [0.32, 0.24], [0.22, 0.12], [0.14, 0.06]]) { b.push(`M${X(at0)} ${G - 4}Q${X(at0 + w / 2)} ${n(G - 4 - 2 * h * k)} ${X(at0 + w)} ${G - 4}`); at0 += w }
    const px = X(P[0]), py = Y(P[1])
    return pic(236, `<defs>${arrow('play-drop-shot-a', c.INK2)}${arrow('play-drop-shot-b', c.ACC)}</defs>
      <rect x="${X(0.6)}" y="${G}" width="${n(1.2 * k)}" height="9" fill="${c.BALL}"/><rect x="0" y="${G}" width="${X(0.6)}" height="9" fill="${c.COURT}"/><rect x="${X(1.8)}" y="${G}" width="200" height="9" fill="${c.COURT}"/>
      <rect x="${X(0.6)}" y="${G}" width="${n(1.2 * k)}" height="9" fill="none" stroke="${c.INK}" stroke-width="1"/>
      ${path(pts(fl), c.INK2, 2.4, 'stroke-dasharray="6 5"')}${path(b.join(''), c.INK2, 2, 'stroke-dasharray="4 4"')}
      ${netSide(NX, G, 0.92 * k)}<rect x="${NX - 11}" y="${Y(0.914 + 0.3)}" width="22" height="${n(0.15 * k)}" fill="${c.ACC}" fill-opacity=".45" stroke="${c.ACC}" stroke-width="1.500"/>
      ${ball(px, py, 8)}${ball(X(0), Y(P[1] * 0.75), 6)}${ball(X(1.2), G - 6, 8)}
      ${mid(px, 30, 'Peak on your side', { bold: 1 })}${msub(px, 50, 'Already falling at the net')}
      ${lead(NX + 6, Y(1.13), 262, 72)}${t(256, 42, 'Above the tape', { bold: 1 })}${sub(256, 62, '15–30 cm')}
      ${mid(X(1.2), G + 32, '0.6–1.8 m from net', { bold: 1 })}${sub(394, 132, 'Bounces 3–5 times', { anchor: 'end' })}
      ${sub(8, 138, 'Played from inside baseline')}`, 'Drop shot arc: peaks on your side, clears the net by 15–30 cm, lands 0.6–1.8 m from the net and would bounce three to five times untouched')
  }

  // ── 第 6 级 ──
  F['play-serve-clock'] = () => {
    const R = 50, cy = 124, RED = '#C62B1E', bigBall = cx => `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${c.BALL}" stroke="${c.DARK}" stroke-width="2"/>${path(`M${cx - 36} ${cy - 34}C${cx - 14} ${cy - 16} ${cx - 14} ${cy + 16} ${cx - 36} ${cy + 34}M${cx + 36} ${cy - 34}C${cx + 14} ${cy - 16} ${cx + 14} ${cy + 16} ${cx + 36} ${cy + 34}`, '#fff', 5)}`
    const clock = (cx, hot) => {
      const o = []
      for (let h = 1; h <= 12; h++) { const a = h * Math.PI / 6, on = hot.includes(h), q = r => [n(cx + r * Math.sin(a)), n(cy - r * Math.cos(a))]; o.push(path(`M${q(R + 4).join(' ')}L${q(R + (h % 3 && !on ? 8 : 11)).join(' ')}`, on ? c.INK : c.INK2, on ? 4 : 1.6)); if (on || h % 3 === 0) { const [x, y] = q(R + 24); o.push(mid(x, y + 5.5, h, { bold: on, size: on ? 20 : 14, fill: on ? c.INK : c.INK2 })) } }
      return bigBall(cx) + o.join('')
    }
    const L = 98, K = 302, top = 222, stroke = (d, a) => path(d, '#fff', 9) + path(d, RED, 5, a ? 'marker-end="url(#play-serve-clock-a)"' : '')
    const scene = (x, id, a, b, bow, h, after) => {
      const p = cam(0.4, -20, 5, 1.5, 262, x + 92, top + 66), o = []
      for (let i = 0; i <= 30; i++) { const k = i / 30; o.push(p(a[0] + (b[0] - a[0]) * k + bow * 4 * k * (1 - k), a[1] + (b[1] - a[1]) * k, a[2] * (1 - k) + h * 4 * k * (1 - k))) }
      const e = []; for (let i = 0; i <= 12; i++) { const k = i / 12; e.push(p(b[0] + after[0] * k, b[1] + after[1] * k, after[2] * (1 - (1 - k) ** 2))) }
      return `<clipPath id="play-serve-clock-${id}"><rect x="${x}" y="${top}" width="184" height="138" rx="8"/></clipPath><g clip-path="url(#play-serve-clock-${id})"><rect x="${x}" y="${top}" width="184" height="138" fill="${c.OUT}"/>${poly(p, [[-5.485, -14], [-5.485, 11.885], [5.485, 11.885], [5.485, -14]], c.COURT)}${poly(p, [[-4.115, 0], [-4.115, 6.4], [0, 6.4], [0, 0]], c.BALL, 'fill-opacity=".35"')}${path(courtLines(p), c.CLINE, 1.3)}${net3(p, 'play-serve-clock-m')}
        ${path(pts(o), c.DARK, 6, 'stroke-opacity=".55"')}${path(pts(o), c.BALL, 3)}${path(pts(e), c.DARK, 5, 'stroke-opacity=".5"')}${path(pts(e), '#fff', 2.600, 'stroke-dasharray="5 5"')}${ball(e[12][0], e[12][1], 5)}</g>`
    }
    return pic(390, `<defs>${mesh('play-serve-clock-m', 5)}${arrow('play-serve-clock-a', RED)}</defs>
      ${mid(L, 22, 'Slice: brush right side, 3 o\'clock', { bold: 1 })}${mid(K, 22, 'Topspin: brush 7 to 1', { bold: 1 })}${clock(L, [3])}${clock(K, [7, 1])}
      ${stroke(`M${L - 6} ${cy + 20}Q${L + 34} ${cy + 16} ${L + 47} ${cy - 10}`, 1)}${stroke(`M${K - 24} ${cy + 38}L${K + 23} ${cy - 38}`, 1)}
      ${scene(6, 'l', [1.2, -11.6, 2.7], [-2.6, 5.4], 0.9, 0.5, [-2.2, 4.5, 0.7])}${scene(210, 'k', [0.6, -11.6, 2.7], [-1.6, 5.2], 0.2, 1.9, [0.3, 4.5, 1.7])}
      ${msub(L, 380, 'Stays low, swerves to your left')}${msub(K, 380, 'High over the net, high bounce')}`, 'The ball seen from behind the server: slice brushes the right side at 3 o\'clock, stays low and curves left; topspin brushes from 7 to 1 o\'clock, clears the net high and bounces high')
  }

  // ── 第 7 级 ──
  // A right-hander seen from above, net at the top. The racket is at right angles to where the ball goes.
  const above = (x, y, sh, hx, hy, ra, s = 1, shirt = c.BLUE) => {
    const a = sh * Math.PI / 180, dx = Math.cos(a) * 25 * s, dy = Math.sin(a) * 25 * s, r = ra * Math.PI / 180, hd = (q, w = 0) => [n(hx + Math.cos(r) * q * s + Math.sin(r) * w * s), n(hy - Math.sin(r) * q * s + Math.cos(r) * w * s)]
    return `${path(`M${n(x - dx)} ${n(y - dy)}L${n(x - dx + 2 * s)} ${n(y - dy - 34 * s)}`, c.SKIN, 9 * s)}${path(`M${n(x + dx)} ${n(y + dy)}L${n((x + dx + hx) / 2 + 6 * s)} ${n((y + dy + hy) / 2 + 8 * s)}L${n(hx)} ${n(hy)}`, c.SKIN, 9 * s)}
      ${path(`M${hd(0).join(' ')}L${hd(18).join(' ')}`, c.ACC, 6 * s)}${path(`M${hd(18).join(' ')}L${hd(34).join(' ')}`, c.INK, 4 * s)}<ellipse cx="${hd(51)[0]}" cy="${hd(51)[1]}" rx="${18 * s}" ry="${4 * s}" transform="rotate(${-ra} ${hd(51)[0]} ${hd(51)[1]})" fill="${c.PANEL}" stroke="${c.INK}" stroke-width="${3 * s}"/>
      ${path(`M${n(x - dx)} ${n(y - dy)}L${n(x + dx)} ${n(y + dy)}`, shirt, 24 * s)}<circle cx="${x}" cy="${n(y - 3 * s)}" r="${13 * s}" fill="${c.INK}"/><path d="M${n(x - 11 * s)} ${n(y - 9 * s)}Q${x} ${n(y - 30 * s)} ${n(x + 11 * s)} ${n(y - 9 * s)}Z" fill="${c.INK}"/>`
  }
  F['play-contact-point'] = () => {
    const G = 236, by1 = y => y - 36
    const one = (X, ang, hx, hy, id) => {
      const r = ang * Math.PI / 180, bx = hx + Math.cos(r) * 51 - Math.sin(r) * 12, by = hy - Math.sin(r) * 51 - Math.cos(r) * 12, e = q => [n(bx - Math.sin(r) * q), n(by - Math.cos(r) * q)]
      return `${path(`M${X - 84} ${G}H${X + 100}`, c.INK2, 1.5, 'stroke-dasharray="5 5"')}${above(X - 38, G, 8, hx, hy, ang)}${path(`M${e(14).join(' ')}L${e(id === 'a' ? 118 : 100).join(' ')}`, c.ACC, 4.5, 'marker-end="url(#play-contact-point-a)"')}${ball(n(bx), n(by), 9)}`
    }
    return pic(292, `<defs>${arrow('play-contact-point-a', c.ACC)}${arrow('play-contact-point-b', c.INK2)}</defs>
      ${mid(98, 24, 'Early contact: cross-court', { bold: 1 })}${mid(302, 24, 'Half a beat late: down the line', { bold: 1 })}
      ${path('M10 48H390', c.INK, 5)}${path('M10 48H390', '#fff', 2.600)}${sub(392, 68, 'Net', { anchor: 'end' })}
      ${one(98, 24, 100, 192, 'a')}${one(302, 0, 300, 226, 'b')}
      ${path(`M186 ${G - 4}V${by1(192)}`, c.INK2, 1.6, 'marker-end="url(#play-contact-point-b)" marker-start="url(#play-contact-point-b)"')}
      ${msub(98, 280, 'Ball well in front')}${msub(302, 280, 'Ball almost level with body')}`, 'Forehand from above: contact well in front sends the ball cross-court; let it come closer, almost level with your body, and it goes down the line')
  }

  F['play-short-angle'] = () => {
    const k = court(34, 70, 316), R = q => [k.x(q[0]), k.y(q[1])], end = (a, b, X) => [X, a[1] + (b[1] - a[1]) * (X - a[0]) / (b[0] - a[0])]
    const W = [-10, 4.2], M = [-10, 0.2], T = [5.3, -3.5], z = 0.42
    // Players are drawn larger than life; each one stands so that the racket meets the ball at the marked point.
    const who = (x, y, turn, shirt) => `<g transform="rotate(${turn} ${n(x)} ${n(y)})">${above(n(x), n(y), 8, n(x) + 10, n(y) - 12, 14, z, shirt)}</g>`, hitter = q => { const [x, y] = R(q); return who(x - 24, y - 32, 90, c.BLUE) }
    const line = (q, col, more) => { const d = pts([R(q), R(end(q, T, 12.5))]); return path(d, c.DARK, 5.5, 'stroke-opacity=".45"') + path(d, col, 3, more) }, o = R(end(W, T, 12.5))
    return pic(306, `<rect x="0" y="10" width="400" height="226" fill="${c.OUT}"/>${k.body}
      ${line(M, '#fff', 'stroke-dasharray="7 6"')}${line(W, c.BALL)}${hitter(W)}${hitter(M)}${who(o[0] + 24, o[1] + 32, -90, c.CLAY)}${ball(o[0], o[1], 5)}${ball(...R(W), 5)}${ball(...R(M), 5)}${ball(...R(T), 6)}
      ${mid(13, 144, 'You', { fill: '#fff', bold: 1 })}${mid(374, 128, 'Opponent', { fill: '#fff', bold: 1 })}
      <path d="M8 258H40" stroke="${c.DARK}" stroke-width="6" stroke-linecap="round"/><path d="M8 258H40" stroke="${c.BALL}" stroke-width="3.500" stroke-linecap="round"/>${t(50, 264, 'Wide ball: sharp angle, pulls them off court')}
      <path d="M8 286H40" stroke="${c.INK2}" stroke-width="3" stroke-dasharray="7 6"/>${t(50, 292, 'Central ball: same spot, small angle')}`, 'Top view: a short cross-court shot hit from wide keeps travelling off court and pulls your opponent farther; from the middle to the same spot, the angle is much smaller')
  }

  // ── 第 9 级 ──
  F['play-routine'] = () => {
    const G = 172, H = 112
    const legs = { fl: [[5, 26], [6, 2]], fr: [[-4, 26], [-6, 2]] }
    const A = { head: [5, 89], neck: [0, 79], hip: [-1, 49], l: [[9, 63], [22, 66]], r: [[4, 60], [17, 57]], fl: [[8, 27], [15, 2]], fr: [[-5, 26], [-13, 3]] }
    const B = { head: [1, 90], neck: [0, 77], hip: [0, 49], l: [[4, 62], [8, 48]], r: [[-1, 61], [5, 47]], ...legs }
    const C = { head: [2, 92], neck: [0, 80], hip: [0, 49], l: [[8, 65], [18, 62]], r: [[5, 62], [14, 57]], ...legs }
    const D = { head: [4, 90], neck: [1, 79], hip: [-3, 48], l: [[9, 64], [17, 52]], r: [[2, 62], [12, 56]], fl: [[8, 27], [10, 2]], fr: [[-6, 26], [-13, 2]] }
    const one = (x, q, rot, o = {}) => { const h = at(x, G, H, q.r[1], o.face === 'l' ? -1 : 1); return side(x, G, H, q, { ...o, behind: racket(n(h[0]), n(h[1]), rot, 42) }) }
    const lab = (x, i, a, b) => mid(x, G + 32, a, { bold: 1 }) + msub(x, G + 52, b)
    return pic(232, `${ground(G)}
      ${one(62, A, -40, { face: 'l' })}${one(150, B, 172)}${one(246, C, 50)}${one(344, D, 60)}
      ${path(`M48 73L30 77`, c.INK2, 1.8, 'stroke-dasharray="2 4"')}
      ${path('M172 74q8-5 14 0t13-1M171 82q8-4 13 0t11 0', c.BLUE, 2.4)}
      <path d="M212 8h72a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8h-26l-8 8-4-8h-34a8 8 0 0 1-8-8v-26a8 8 0 0 1 8-8Z" fill="${c.PANEL}" stroke="${c.INK2}" stroke-width="1.500"/><rect x="214" y="15" width="68" height="28" fill="${c.COURT}"/>${path('M248 15V43M214 15H282V43H214Z', c.CLINE, 1.3)}<circle cx="225" cy="29" r="7" fill="none" stroke="${c.BALL}" stroke-width="2.500"/><circle cx="225" cy="29" r="2.500" fill="${c.BALL}"/>
      <path d="M334 8h44a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-14l-8 9-3-9h-19a8 8 0 0 1-8-8v-20a8 8 0 0 1 8-8Z" fill="${c.PANEL}" stroke="${c.INK2}" stroke-width="1.500"/>${mid(356, 32, '“Let go”', { bold: 1 })}
      ${lab(56, 1, 'Turn', 'Look at strings')}${lab(152, 2, 'Exhale', 'Drop shoulders')}${lab(248, 3, 'Set a target', 'Say it in one line')}${lab(346, 4, 'Say one word', 'Then start')}`, 'Four steps between points: turn away and look at your strings, breathe out slowly and drop your shoulders, decide your target for the next point, walk into position and quietly say one word')
  }

  F['play-camera-height'] = () => {
    const view = (y, h, id) => {
      const x = 8, w = 262, H = 148, p = cam(0, -17.6, h, h > 2 ? 1 : 3, 172, x + w / 2, y + (h > 2 ? 62 : 74)), near = p(-0.25, -12.6), far = p(-1.1, 12.3), G = y + H + 1, k = 37
      return `<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${H + 10}" rx="14" fill="${c.DARK}" stroke="${c.INK2}" stroke-width="1.500"/><clipPath id="play-camera-height-${id}"><rect x="${x}" y="${y}" width="${w}" height="${H}" rx="8"/></clipPath><g clip-path="url(#play-camera-height-${id})"><rect x="${x}" y="${y}" width="${w}" height="${H}" fill="#BFD9E8"/>${poly(p, [[-60, -16.6], [-60, 18.3], [60, 18.3], [60, -16.6]], c.OUT)}${poly(p, [[-5.485, -11.885], [-5.485, 11.885], [5.485, 11.885], [5.485, -11.885]], c.COURT)}${path(courtLines(p), c.CLINE, 1.4)}
        ${facing(far[0], far[1], 1.75 * far[2], { shirt: c.CLAY })}${net3(p, 'play-camera-height-m')}${facing(near[0], near[1], 1.75 * near[2], { back: 1 })}</g>
        <rect x="292" y="${n(G - 3.85 * k)}" width="60" height="${n(3.85 * k)}" fill="url(#play-camera-height-f)"/>${path(`M292 ${G}V${n(G - 3.9 * k)}H352`, c.INK2, 3)}${facing(368, G, 1.75 * k, { back: 1, tilt: 22 })}<rect x="284" y="${G}" width="112" height="8" fill="${c.OUT}"/>
        <rect x="306" y="${n(G - h * k - 9)}" width="32" height="18" rx="4" fill="${c.DARK}" stroke="${c.ACC}" stroke-width="2.5"/><circle cx="313" cy="${n(G - h * k - 3)}" r="2.600" fill="#BFD9E8"/>`
    }
    return pic(396, `<defs>${mesh('play-camera-height-m', 5)}<pattern id="play-camera-height-f" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H9M0 0V9" stroke="${c.INK2}" stroke-width="1" fill="none" opacity=".7"/></pattern></defs>
      ${t(4, 20, 'Mounted low:', { bold: 1, fill: c.RED })}${t(68, 20, 'you block opponent, no depth')}${view(38, 0.9, 'l')}
      ${t(4, 222, 'Above head height:', { bold: 1, fill: c.GOOD })}${t(84, 222, 'both players and baselines in frame')}${view(240, 3.5, 'h')}`, 'Phone centered behind the baseline: mounted low, the near player blocks the opponent; above the heads of people by the fence, both players and both baselines are visible')
  }
})()
