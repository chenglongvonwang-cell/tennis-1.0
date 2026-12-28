/* 底线 · diagrams for rules, tactics, courts, practice and self-video articles. */
(function () {
  'use strict'
  const { pic, t, sub, lead, arrow, ball, racket, court, person, c } = window.TN_FIG_KIT, F = window.TN_FIGS
  const W = '#FFFFFF', D = c.DARK, YEL = '#DDF13C', HIT = '#D6333F', mid = { anchor: 'middle' }
  const line = (x1, y1, x2, y2, col = c.INK2, w = 1.5, more = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${col}" stroke-width="${w}" fill="none" ${more}/>`
  const box = (x, y, w, h, fill, r = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`
  const curve = (d, col, w = 2, more = '') => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${more}/>`
  const num = (x, y, n, fill = D, ink = W) => `<circle cx="${x}" cy="${y}" r="11" fill="${fill}" stroke="${W}" stroke-width="1.500"/>${t(x, y + 5, n, { size: 14, fill: ink, bold: 1, anchor: 'middle' })}`
  const tick = (x, y, s = 1) => curve(`M${x - 6 * s} ${y}l${4.5 * s} ${5 * s}l${8 * s}-${11 * s}`, c.GOOD, 3)
  const cross = (x, y, s = 1, col = c.RED) => curve(`M${x - 5 * s} ${y - 5 * s}l${10 * s} ${10 * s}m0-${10 * s}l-${10 * s} ${10 * s}`, col, 3)
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647
  // Side-view player; units are about 112 tall with the feet at (0, 0). f = 1 looks right, -1 looks left. The racket hand is the far one when looking left.
  const POSE = {
    ready: { head: [8, -98], neck: [2, -81], hip: [-6, -50], l: [[10, -62], [26, -62]], r: [[8, -60], [23, -56]], fl: [[8, -28], [-4, -4]], fr: [[14, -27], [8, -4]], rk: 48 },
    volley: { head: [8, -97], neck: [2, -80], hip: [-5, -49], l: [[14, -66], [22, -70]], r: [[15, -67], [31, -74]], fl: [[-6, -26], [-18, -4]], fr: [[13, -28], [14, -4]], rk: 14 },
    drive: { head: [6, -100], neck: [0, -83], hip: [-3, -51], l: [[12, -72], [18, -84]], r: [[12, -65], [28, -61]], fl: [[-13, -28], [-27, -5]], fr: [[14, -29], [17, -4]], rk: 74 },
    stand: { head: [1, -101], neck: [0, -84], hip: [0, -51], l: [[-5, -66], [2, -52]], r: [[7, -66], [12, -51]], fl: [[-3, -27], [-5, -4]], fr: [[4, -27], [5, -4]] },
    toss: { head: [3, -101], neck: [-1, -84], hip: [-2, -51], l: [[13, -101], [21, -122]], r: [[-20, -84], [-19, -104]], fl: [[8, -28], [14, -4]], fr: [[-9, -28], [-17, -4]], rk: -8 }
  }
  const man = (x, y, k, pose, o = {}) => {
    const p = POSE[pose], f = o.f || 1, P = q => [+(x + q[0] * k * f).toFixed(1), +(y + q[1] * k).toFixed(1)], Q = q => q.map(P)
    const j = { head: P(p.head), neck: P(p.neck), hip: P(p.hip), l: Q(f > 0 ? p.l : p.r), r: Q(f > 0 ? p.r : p.l), fl: Q(f > 0 ? p.fl : p.fr), fr: Q(f > 0 ? p.fr : p.fl) }
    const h = P(p.r[1]), rk = p.rk === undefined || o.bare ? '' : racket(h[0], h[1], (o.rk || p.rk) * f, 62 * k, { frame: c.INK })
    const body = person(j, { s: k, face: f > 0 ? 'r' : 'l', shirt: o.shirt || c.BLUE })
    return f > 0 ? body + rk : rk + body
  }
  // Player from above; a = 0 looks up the page, racket on the right-hand side.
  const top = (x, y, a, shirt, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M10-2L15-9" stroke="${c.SKIN}" stroke-width="4" stroke-linecap="round"/><path d="M15-9L18-14" stroke="${D}" stroke-width="2.500"/><ellipse cx="21" cy="-20" rx="5" ry="7" transform="rotate(25 21 -20)" fill="${W}" fill-opacity=".55" stroke="${D}" stroke-width="2"/><path d="M-10-2L-6-10" stroke="${c.SKIN}" stroke-width="4" stroke-linecap="round"/><ellipse rx="12.500" ry="7" fill="${shirt}" stroke="${W}" stroke-width="1.200"/><circle cy="-1" r="6" fill="${D}"/><path d="M-5-4Q0-13 5-4Z" fill="${D}"/></g>`
  // Court from above with the long side upright. cx, cy is the centre of the net, k is units per metre.
  const upright = (cx, cy, k, lw = 1.6) => {
    const X = m => +(cx + m * k).toFixed(1), Y = m => +(cy - m * k).toFixed(1)
    return { X, Y, body: `${box(X(-5.485), Y(11.885), 10.97 * k, 23.77 * k, c.COURT)}<path d="M${X(-5.485)} ${Y(11.885)}H${X(5.485)}V${Y(-11.885)}H${X(-5.485)}ZM${X(-4.115)} ${Y(11.885)}V${Y(-11.885)}M${X(4.115)} ${Y(11.885)}V${Y(-11.885)}M${X(-4.115)} ${Y(6.4)}H${X(4.115)}M${X(-4.115)} ${Y(-6.4)}H${X(4.115)}M${X(0)} ${Y(6.4)}V${Y(-6.4)}M${X(0)} ${Y(11.885)}v${0.35 * k}M${X(0)} ${Y(-11.885)}v${-0.35 * k}" stroke="${W}" stroke-width="${lw}" fill="none"/>${line(X(-6.2), Y(0), X(6.2), Y(0), D, 3)}` }
  }
  // Net seen from the side: a post with the white tape on top.
  const netSide = (x, g, h) => line(x, g, x, g - h, c.INK, 3.5) + `<rect x="${x - 3.5}" y="${g - h - 1}" width="7" height="7" rx="1.500" fill="${W}" stroke="${c.INK}" stroke-width="1.200"/>`

  F['court-line-call'] = () => {
    const mark = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="17" fill="${D}" fill-opacity=".72" stroke="${D}" stroke-width="1.500"/>`
    const side = (lx, bx, col) => box(lx - 40, 312, 180, 16, c.OUT) + box(lx - 40, 312, 40, 16, c.COURT) + box(lx, 312, 50, 7, W, 0, `stroke="${c.INK}" stroke-width="1"`) + `<g transform="translate(${bx} 281) scale(1 .92)">${ball(0, 0, 34)}</g>` + line(bx - 17, 311, bx + 17, 311, col, 5)
    return pic(384, `${box(0, 8, 400, 66, c.COURT)}${box(0, 74, 400, 30, W, 0, `stroke="${c.INK2}" stroke-width=".8"`)}${box(0, 104, 400, 54, c.OUT)}
      ${t(100, 38, '场内', { ...mid, fill: W })}${t(100, 95, '边线', { ...mid, fill: D })}${t(100, 137, '场外', { ...mid, fill: W })}
      ${mark(46, 42)}${mark(152, 88)}${mark(252, 116)}${mark(354, 135)}
      ${curve('M354 107V115', YEL, 3)}<circle cx="354" cy="111" r="11" fill="none" stroke="${YEL}" stroke-width="2"/><circle cx="252" cy="102" r="11" fill="none" stroke="${YEL}" stroke-width="2"/>
      ${['好球', '好球', '好球', '出界'].map((s, i) => t([46, 152, 252, 354][i], 180, s, { ...mid, bold: 1, fill: i < 3 ? c.GOOD : c.RED })).join('')}
      ${['在线里面', '压着线', '只擦到一点', '看得见空隙'].map((s, i) => sub([46, 152, 252, 354][i], 199, s, mid)).join('')}
      ${line(0, 214, 400, 214, c.LINE, 1)}
      ${sub(4, 234, '贴着地面看：')}
      ${side(50, 110, c.GOOD)}${side(250, 322, HIT)}
      ${t(100, 352, '底下碰到线：好球', { ...mid, bold: 1, fill: c.GOOD })}${t(302, 352, '底下没碰到：出界', { ...mid, bold: 1, fill: c.RED })}
      ${sub(100, 372, '大半个球在外面也算', mid)}${sub(302, 372, '球身悬在线上不算', mid)}`, '球印碰到边线一点点也是好球，球印和线之间看得见空隙才是出界')
  }

  F['court-foot-fault'] = () => {
    const shoe = (x, y, a, k = 1, bad = 0, faint = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})" opacity="${faint ? 0.45 : 1}"><path d="M0-20C8-20 9.500-12 9-5C8.500 1 6.500 3 6.800 9C7 16 5 20 0 20C-5 20-7 16-6.500 9C-6 3-8 1-8-6C-8-14-6-20 0-20Z" fill="${bad ? HIT : W}" stroke="${D}" stroke-width="1.600"/><ellipse cy="9" rx="4" ry="7" fill="${D}" fill-opacity=".75"/><path d="M-4-2H4M-4-6H4M-3.500-10H3.500" stroke="${D}" stroke-width="1.500"/></g>`
    const base = (x, y, w, h, l) => box(x, y, w, l - y, c.COURT) + box(x, l + 8, w, y + h - l - 8, c.OUT) + box(x, l, w, 8, W)
    const dash = (x, y1, y2) => line(x, y1, x, y2, YEL, 2.5, 'stroke-dasharray="6 5"')
    const P = (x, y, body, a, b) => base(x, y, 192, 96, y + 30) + body + cross(x + 10, y + 112, 0.9) + t(x + 22, y + 118, a, { bold: 1 }) + sub(x + 22, y + 137, b)
    return pic(450, `${base(0, 6, 400, 116, 42)}${box(42, 50, 318, 72, YEL, 0, 'fill-opacity=".22"')}${box(38, 32, 8, 10, W)}${box(356, 6, 8, 36, W)}${dash(42, 52, 122)}${dash(360, 52, 122)}
      ${shoe(176, 80, 42)}${shoe(222, 98, 84)}
      ${line(163, 51, 163, 64, W, 1.5)}${line(158, 51, 168, 51, W, 1.5)}${line(158, 64, 168, 64, W, 1.5)}${t(152, 70, '一拳宽', { fill: W, size: 15, anchor: 'end' })}
      ${t(54, 28, '中点标记', { fill: W, size: 14 })}${t(350, 28, '单打边线', { fill: W, size: 14, anchor: 'end' })}
      ${tick(12, 139)}${t(26, 145, '站在两条虚线之间，前脚离底线一拳', { bold: 1 })}
      ${P(0, 158, shoe(92, 187, 42, 1, 1) + shoe(134, 214, 84), '踩到底线或场内', '碰到一点也算')}
      ${P(208, 158, dash(304, 198, 254) + box(300, 178, 8, 10, W) + shoe(310, 216, 42, 1, 1) + shoe(356, 233, 84), '踩到中点延长线', '延长线要靠想象')}
      ${P(0, 306, box(118, 306, 8, 30, W) + dash(122, 346, 402) + shoe(92, 366, 42) + shoe(142, 380, 84, 1, 1), '越过边线延长线', '单打看单打边线')}
      ${P(208, 306, shoe(234, 382, 20, 0.85, 0, 1) + shoe(268, 378, 20, 0.85, 0, 1) + shoe(302, 372, 20, 0.85, 1) + shoe(336, 368, 20, 0.85, 1) + `<defs>${arrow('court-foot-fault-a', YEL)}</defs>` + curve('M232 359Q258 350 288 351', YEL, 2.5, 'marker-end="url(#court-foot-fault-a)"'), '走着、跑着发球', '脚下轻微移动可以')}`,
    '发球时双脚要在底线后、中点标记和边线的延长线之间；踩底线、踩中点延长线、越过边线延长线、走着发都是脚误')
  }

  F['court-serve-let'] = () => {
    const N = 104, k = 20, X = m => N + m * k
    const scene = (g, box1) => box(0, g, 400, 12, c.OUT) + box(X(-11.885) < 0 ? 0 : X(-11.885), g, X(11.885) - Math.max(0, X(-11.885)), 12, c.COURT) + (box1 ? box(N, g, 6.4 * k, 12, YEL) : '') + box(X(6.4) - 2, g - 2, 5, 14, W, 0, `stroke="${c.INK}" stroke-width=".8"`) + box(X(11.885) - 3, g - 2, 5, 14, W, 0, `stroke="${c.INK}" stroke-width=".8"`) + netSide(N, g, 34)
    const spark = g => curve(`M${N - 9} ${g - 45}l-4-6M${N} ${g - 48}v-8M${N + 9} ${g - 45}l4-6`, c.WARN, 2.5)
    return pic(400, `<defs>${arrow('court-serve-let-g', c.GOOD)}${arrow('court-serve-let-r', c.RED)}${arrow('court-serve-let-b', c.BLUE)}</defs>
      ${t(4, 22, '发球擦网', { bold: 1 })}${scene(172, 1)}${spark(172)}
      ${curve('M4 84Q56 98 100 131', c.INK2, 2.5)}
      ${curve('M108 131Q152 112 184 163', c.GOOD, 3, 'marker-end="url(#court-serve-let-g)"')}
      ${curve('M108 129Q196 74 268 163', c.RED, 3, 'marker-end="url(#court-serve-let-r)"')}
      ${curve('M108 127Q214 40 318 99', c.GOOD, 3, 'marker-end="url(#court-serve-let-g)"')}
      ${ball(26, 89, 6)}${man(374, 172, 0.82, 'ready', { f: -1, shirt: c.CLAY })}
      ${t(196, 54, '没落地就碰到人：重发', { ...mid, fill: c.GOOD, bold: 1, size: 15 })}
      ${t(168, 206, '进区：重发', { ...mid, fill: c.GOOD, bold: 1 })}${t(284, 206, '出区：失误', { ...mid, fill: c.RED, bold: 1 })}
      ${sub(168, 226, '压到发球线也算进', mid)}
      ${line(0, 242, 400, 242, c.LINE, 1)}
      ${t(4, 264, '对打擦网', { bold: 1 })}${scene(360, 0)}${spark(360)}
      ${curve('M4 284Q56 292 100 319', c.INK2, 2.5)}
      ${curve('M108 318Q180 258 262 351', c.BLUE, 3, 'marker-end="url(#court-serve-let-b)"')}
      ${ball(26, 288, 6)}${man(374, 360, 0.82, 'ready', { f: -1, shirt: c.CLAY })}
      ${t(236, 392, '落在界内：好球，接着打', { ...mid, fill: c.BLUE, bold: 1 })}`,
    '发球擦网后落进发球区或直接碰到接发的人要重发，落在区外算失误；对打擦网落进界内是好球，继续打')
  }

  F['court-scoreboard'] = () => {
    const board = (y, cols, rows, srv) => {
      const cx = [178, 246, 330]
      return line(60, y + 112, 60, y + 132, c.INK2, 6) + line(340, y + 112, 340, y + 132, c.INK2, 6) + box(6, y, 388, 114, D, 10, `stroke="${c.INK2}" stroke-width="2.500"`) +
        box(290, y + 28, 80, 78, '#2C4A41', 6) + cols.map((s, i) => t(cx[i], y + 21, s, { ...mid, size: 14, fill: '#B9CBC4' })).join('') +
        rows.map((r, j) => t(48, y + 58 + j * 38, r[0], { size: 20, fill: W, bold: 1 }) + r.slice(1).map((v, i) => t(cx[i], y + 60 + j * 38, v, { ...mid, size: 28, bold: 1, fill: i === 2 ? YEL : W })).join('')).join('') + ball(28, y + 51 + srv * 38, 8)
    }
    const up = (x, y1, y2) => line(x, y1, x, y2, c.INK2, 1) + `<circle cx="${x}" cy="${y1}" r="2.500" fill="${c.INK2}"/>`
    return pic(448, `${board(6, ['第一盘', '第二盘', '这一局'], [['甲', '6', '3', '40'], ['乙', '4', '2', '30']], 0)}
      ${up(28, 78, 156)}${up(178, 112, 156)}${up(330, 112, 156)}
      ${t(8, 174, '小球：', { bold: 1 })}${sub(8, 194, '甲在发球')}
      ${t(178, 174, '盘和局：', { ...mid, bold: 1 })}${sub(178, 194, '甲先赢一盘 6-4', mid)}${sub(178, 213, '第二盘 3-2', mid)}
      ${t(330, 174, '分：40-30', { ...mid, bold: 1 })}${sub(330, 194, '打了 5 分，单数', mid)}${sub(330, 213, '从左区发', mid)}
      ${line(0, 230, 400, 230, c.LINE, 1)}
      ${board(244, ['第一盘', '第二盘', '抢七'], [['甲', '6', '6', '4'], ['乙', '4', '6', '2']], 1)}
      ${up(246, 350, 394)}${up(330, 350, 394)}
      ${t(236, 412, '6-6：打抢七', { anchor: 'end', bold: 1 })}${sub(236, 432, '改数 1、2、3', { anchor: 'end' })}
      ${t(330, 412, '4+2=6 分', { ...mid, bold: 1 })}${sub(330, 432, '该换边了', mid)}`,
    '记分牌怎么读：小球标出谁发球，前面几列是每盘的局数，最后一列是这一局的分或抢七的分')
  }

  F['court-walk-in'] = () => {
    const k = 9.4, cy = 176, A = upright(122, cy, k, 1.3), B = upright(278, cy, k, 1.3), yb = 312
    const fence = (d) => curve(d, c.INK2, 4) + curve(d, c.PANEL, 1.2, 'stroke-dasharray="3 5"')
    return pic(404, `<defs>${arrow('court-walk-in-g', YEL)}${arrow('court-walk-in-r', '#FFD0D2')}</defs>
      ${box(46, 6, 308, 330, c.OUT)}${A.body}${B.body}${fence('M46 6H354V336H46V322M46 286V6')}
      ${line(46, 286, 24, 268, c.INK, 4)}
      ${top(A.X(0.8), A.Y(-12.8), 0, c.BLUE, 0.85)}${top(A.X(-1.2), A.Y(12.8), 180, c.CLAY, 0.85)}
      ${curve(`M${A.X(1.6)} ${A.Y(-10.5)}Q${A.X(1.8)} ${A.Y(1)} ${A.X(-1.8)} ${A.Y(9)}`, W, 1.5, 'stroke-dasharray="4 4"')}${ball(A.X(1.3), A.Y(0.8), 5)}
      ${curve(`M58 238L${A.X(5.9)} ${A.Y(-1.4)}L${B.X(-3.4)} ${B.Y(-1.4)}`, '#FFD0D2', 2.5, 'stroke-dasharray="7 5"')}
      <circle cx="${A.X(-3.2)}" cy="${A.Y(-3.9)}" r="12" fill="${HIT}" stroke="${W}" stroke-width="1.500"/>${curve(`M${A.X(-3.2) - 5} ${A.Y(-3.9) - 5}l10 10m0-10l-10 10`, W, 3)}
      ${curve(`M44 ${yb + 9}H240Q262 ${yb + 9} 262 ${yb - 8}`, YEL, 4, 'marker-end="url(#court-walk-in-g)"')}
      ${top(24, 312, 90, c.WARN, 0.85)}
      ${num(24, 340, '1')}${num(160, 321, '2')}${num(284, 298, '3')}
      ${t(122, 31, '别人在打', { ...mid, fill: W, size: 15, bold: 1 })}${t(278, 31, '你的场', { ...mid, fill: W, size: 15, bold: 1 })}
      ${t(4, 374, '1 门口等', { bold: 1 })}${t(98, 374, '2 一分打完，快步过', { bold: 1 })}${t(270, 374, '3 到自己的场', { bold: 1 })}
      ${sub(4, 396, '从最后面走，别停在别人的底线后')}`, '去里面的场地：先在门口等，隔壁一分打完再从场地最后面快步走过，不要从场地中间穿过')
  }

  F['court-bisector'] = () => {
    const k = 15.6, C = upright(104, 212, k), X = C.X, Y = C.Y, c0 = [-4.1, 12.3], tan = d => Math.tan(d * Math.PI / 180), at = (d, y) => c0[0] + (c0[1] - y) * tan(d), m = 11.4
    return pic(432, `<defs>${arrow('court-bisector-a', W)}</defs>${box(0, 0, 208, 432, c.OUT)}${C.body}
      <path d="M${X(c0[0])} ${Y(c0[1])}L${X(at(0, -12.9))} ${Y(-12.9)}L${X(at(22.8, -12.9))} ${Y(-12.9)}Z" fill="${YEL}" fill-opacity=".3"/>
      ${line(X(c0[0]), Y(c0[1] - 1), X(at(0, -11)), Y(-11), W, 2.5, 'marker-end="url(#court-bisector-a)"')}
      ${line(X(at(22.8, 11.4)), Y(11.4), X(at(22.8, -11)), Y(-11), W, 2.5, 'marker-end="url(#court-bisector-a)"')}
      ${line(X(at(m, 11)), Y(11), X(at(m, -13.3)), Y(-13.3), YEL, 2.5, 'stroke-dasharray="7 5"')}
      ${line(X(0), Y(-12.1), X(0), Y(-13.6), W, 1.5, 'stroke-dasharray="3 3"')}
      ${top(X(c0[0]), Y(c0[1]), 168, c.CLAY, 0.95)}${ball(X(-3.6), Y(11), 5)}
      ${top(X(at(m, -3)), Y(-3), -12, c.BLUE, 0.95)}${top(X(at(m, -12.4)), Y(-12.4), -12, c.BLUE, 0.95)}
      ${lead(X(c0[0]) + 11, Y(c0[1]), 216, 22)}${t(220, 27, '对手在你左前方', { bold: 1 })}
      ${lead(X(at(m, 3.6)), Y(3.6), 216, 122)}${t(220, 120, '黄色虚线：正中间')}${sub(220, 141, '两条白线是他最宽的')}${sub(220, 160, '两条路，离你一样远')}
      ${lead(X(at(m, -3)) + 11, Y(-3) - 1, 216, 252)}${t(220, 250, '网前：中线左边', { bold: 1, fill: c.BLUE })}${sub(220, 271, '跟着球走')}
      ${lead(X(at(m, -12.4)) + 11, Y(-12.4) - 1, 216, 380)}${t(220, 378, '底线：中点右边', { bold: 1, fill: c.BLUE })}${sub(220, 399, '站到球的对面一侧')}`,
    '对手在你左前方击球时，他最宽两条球路的角平分线从中线左边斜到中点右边，所以网前站左一点，底线站右一点')
  }

  F['court-net-clearance'] = () => {
    const g = 304, k = 68, n = g - 0.914 * k, u = 0.25 * k, col = [50, 146, 242, 342]
    let mesh = ''; for (let x = 0; x <= 400; x += 10) mesh += `M${x} ${n}V${g}`; for (let y = n + 10; y < g; y += 10) mesh += `M0 ${y}H400`
    let ghost = ''; for (let x = 0; x <= 400; x += 20) ghost += `M${x} ${n - 0.914 * k}V${n}`; for (let y = n - 20; y > n - 0.914 * k; y -= 20) ghost += `M0 ${y}H400`
    const head = (x, i, faint) => { const y = n - u * (i + 0.5), rx = u * 0.66, ry = u / 2 - 1; return `<g opacity="${faint ? 0.45 : 1}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c.PANEL}" stroke="${c.INK}" stroke-width="2"/><path d="M${x - 5} ${y - 6}v12M${x} ${y - 7}v14M${x + 5} ${y - 6}v12M${x - 9} ${y - 2.500}h18M${x - 9} ${y + 2.500}h18" stroke="${c.INK2}" stroke-width=".7"/></g>` }
    const stack = (x, a, b) => Array.from({ length: b }, (_, i) => head(x, i, i >= a)).join('') + ball(x + 26, n - u * (a + b) / 2, 7)
    return pic(392, `${box(0, g, 400, 8, c.COURT)}<path d="${ghost}" stroke="${c.LINE}" stroke-width="1"/>${line(0, n - 0.914 * k, 400, n - 0.914 * k, c.ACC, 2, 'stroke-dasharray="7 5"')}
      <path d="${mesh}" stroke="${c.INK2}" stroke-width=".8" stroke-opacity=".7"/>${box(0, n - 4, 400, 8, W, 0, `stroke="${c.INK}" stroke-width="1"`)}${box(197, n, 6, g - n, W, 0, `stroke="${c.INK2}" stroke-width=".8"`)}
      ${stack(col[0], 1, 2)}${stack(col[1], 3, 4)}${stack(col[2], 4, 5)}${stack(col[3], 10, 10)}<defs>${arrow('court-net-clearance-a', c.INK2)}</defs>${line(col[3], n - u * 10 - 3, col[3], n - u * 10 - 24, c.INK2, 2, 'marker-end="url(#court-net-clearance-a)"')}
      ${t(4, n - 0.914 * k - 30, '虚线：两倍网高', { fill: c.ACC_T })}${sub(4, n - 0.914 * k - 11, '想象上面再叠一张网')}
      ${sub(4, 24, '一个小拍面 = 约 25 厘米')}
      ${['发球线附近', '底线附近', '底线后', '被拉开'].map((s, i) => t(col[i], 332, s, { ...mid, bold: 1, size: 15 })).join('')}
      ${sub(col[2], 350, '一米以上', mid)}${sub(col[3], 350, '要救球', mid)}
      ${['0.25–0.5 米', '0.75–1 米', '1–1.25 米', '2.5 米以上'].map((s, i) => t(col[i], 378, s, { ...mid, size: 15, fill: c.ACC_T, bold: 1 })).join('')}`,
    '不同位置的过网高度：中前场一到两个拍面，底线附近三到四个，底线后四到五个，救球十个以上')
  }

  F['court-net-eye'] = () => {
    // Heights are stretched 2.6 times against lengths; straight sight lines stay straight.
    const N = 112, k = 17, v = 44, X = m => N + m * k
    const scene = (g, bx, eye, ok) => {
      const E = [X(bx), g - eye * v], T = X(6.4)
      const far = ok ? [T, g] : [X(-bx * 0.914 / (eye - 0.914)), g]
      return box(0, g, 262, 10, c.COURT) + netSide(N, g, 0.914 * v) + box(T - 3, g - 3, 6, 15, W, 0, `stroke="${c.INK}" stroke-width="1"`) +
        man(X(bx) - 5, g, eye * v / 99, 'ready', { rk: 122 }) +
        line(E[0] + 6, E[1], far[0], far[1], ok ? c.GOOD : c.RED, 2.5, ok ? '' : 'stroke-dasharray="6 5"')
    }
    const view = (y, ok) => {
      const tape = ok ? y + 62 : y + 44, id = 'court-net-eye-' + (ok ? 'a' : 'b')
      let m = ''; for (let x = 280; x <= 396; x += 8) m += `M${x} ${tape}V${y + 100}`; for (let q = tape + 8; q < y + 100; q += 8) m += `M276 ${q}H396`
      return `<clipPath id="${id}"><rect x="276" y="${y}" width="120" height="100" rx="10"/></clipPath><g clip-path="url(#${id})">${box(276, y, 120, 100, c.OUT)}<path d="M296 ${y + 22}H376L408 ${y + 100}H264Z" fill="${c.COURT}"/><path d="M296 ${y + 22}H376M296 ${y + 22}L264 ${y + 100}M376 ${y + 22}L408 ${y + 100}M281 ${y + 50}H391M336 ${y + 50}V${y + 100}" stroke="${W}" stroke-width="3" fill="none"/>${box(276, tape, 120, y + 100 - tape, c.COURT, 0, 'fill-opacity=".55"')}<path d="${m}" stroke="${D}" stroke-width="1.200"/>${box(276, tape - 4, 120, 9, W, 0, `stroke="${D}" stroke-width="1"`)}</g><rect x="276" y="${y}" width="120" height="100" rx="10" fill="none" stroke="${c.INK}" stroke-width="2"/>${ok ? `<circle cx="336" cy="${y + 50}" r="12" fill="none" stroke="${YEL}" stroke-width="3"/>` : ''}`
    }
    return pic(352, `${sub(336, 18, '你眼里看到的', mid)}
      ${scene(118, -3.2, 1.5, 1)}${view(26, 1)}${t(X(6.4), 98, 'T 点', { ...mid, size: 15 })}
      ${tick(12, 153)}${t(26, 159, '站在发球区中部，T 点露在网带上方', { bold: 1 })}
      ${line(0, 178, 400, 178, c.LINE, 1)}
      ${scene(290, -5.2, 1.5, 0)}${view(198, 0)}${t(X(6.4), 260, 'T 点', { ...mid, size: 15 })}
      ${cross(12, 325)}${t(26, 331, '站得太靠后，T 点被网带挡住', { bold: 1 })}`, '网前的人站在发球区中部时，视线能越过网带看到对面的 T 点；站得太靠后就会被网带挡住')
  }

  const pebble = (x, y, w, h, n, col, r, seed) => { const q = rnd(seed); let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(x + q() * w).toFixed(1)}" cy="${(y + q() * h).toFixed(1)}" r="${(r * (0.6 + q() * 0.7)).toFixed(1)}" fill="${col}"/>`; return s }
  F['court-surfaces'] = () => {
    const G = 122, w = 194
    const soil = {
      hard: x => box(x, G, w, 30, '#4B545C') + pebble(x + 4, G + 11, w - 8, 15, 34, '#7D8790', 3, 11) + box(x, G, w, 6, '#2F6FAF') + pebble(x + 2, G + 1.500, w - 4, 2, 30, '#A9CBEA', 0.8, 5),
      clay: x => box(x, G, w, 30, '#8A4327') + pebble(x + 4, G + 16, w - 8, 11, 26, '#5F2C18', 3, 7) + box(x, G, w, 7, '#CC6D43') + pebble(x + 2, G - 1, w - 4, 6, 70, '#E59A72', 1.1, 9),
      grass: x => { const q = rnd(21); let d = ''; for (let i = 0; i < 64; i++) { const a = x + 2 + i * 3; d += `M${a} ${G + 3}l${(q() * 4 - 2).toFixed(1)}-${(6 + q() * 4).toFixed(1)}` } return box(x, G, w, 30, '#5B4330') + pebble(x + 4, G + 9, w - 8, 17, 24, '#7B5E45', 2, 3) + box(x, G, w, 5, '#3F7A35') + curve(d, '#5FA64C', 1.8) },
      turf: x => { let d = ''; for (let i = 0; i < 39; i++) d += `M${x + 3 + i * 5} ${G + 14}l${i % 2 ? 1.5 : -1.5}-18`; return box(x, G, w, 30, '#59636A') + box(x, G + 14, w, 4, '#2B3338') + box(x, G + 3, w, 11, '#D9C48F') + curve(d, '#3C8F57', 1.6) + pebble(x + 2, G + 3, w - 4, 9, 80, '#F1E3B8', 1, 13) }
    }
    // Equal time steps between the ghost balls: far apart means fast.
    const P = (x, y, kind, H, n, span, name, a, b) => {
      const g = G - (kind === 'grass' ? 9 : kind === 'turf' ? 4 : 0) - 5, x0 = x + 44; let s = '', d = `M${x0} ${g}`
      for (let i = 0; i <= 24; i++) { const f = i / 24; d += `L${(x0 + span * f).toFixed(1)} ${(g - H * (1 - (1 - f) ** 2)).toFixed(1)}` }
      for (let i = 1; i <= n; i++) { const f = i / n; s += ball(+(x0 + span * f).toFixed(1), +(g - H * (1 - (1 - f) ** 2)).toFixed(1), 5.5) }
      return `<g transform="translate(0 ${y})">${box(x, 0, w, G, c.SOFT)}${line(x + 8, g - 52, x0, g, c.INK2, 1.5, 'stroke-dasharray="4 4"')}${curve(d, c.INK2, 1.5, 'stroke-dasharray="4 4"')}${man(x + 160, G, 0.94, 'stand', { f: -1 })}${soil[kind](x)}${ball(x + 20, g - 35, 5.5)}${s}${t(x + 2, 174, name, { bold: 1 })}${t(x + 2 + name.length * 16 + 10, 174, a, { fill: c.ACC_T, size: 15 })}${sub(x + 2, 194, b)}</g>`
    }
    return pic(412, P(0, 4, 'hard', 58, 4, 76, '硬地', '中到高', '面漆里砂多，球就慢') + P(206, 4, 'clay', 84, 7, 72, '红土', '慢，弹得高', '表面一层松土，可以滑') + P(0, 212, 'grass', 20, 3, 84, '天然草', '快，低', '软，滑，偶尔乱弹') + P(206, 212, 'turf', 38, 4, 84, '人造草', '偏快，偏低', '草丝间填沙，沙多会滑'),
      '四种场地的剖面和弹跳：硬地中到高，红土慢而高，天然草快而低，人造草偏快偏低')
  }

  F['court-badminton'] = () => {
    const k = 28.4, cx = 200, cy = 118, X = m => +(cx + m * k).toFixed(1), Y = m => +(cy + m * k).toFixed(1), L = 6.7, w = 3.05, R = 5.94
    return pic(334, `<defs>${arrow('court-badminton-a', c.INK2)}</defs>${box(0, 20, 400, 196, '#2F7D5B', 6)}
      ${box(X(-R), Y(-w), 2 * R * k, 2 * w * k, '#C0613A')}
      <path d="M${X(-L)} ${Y(-w)}H${X(L)}V${Y(w)}H${X(-L)}ZM${X(-L)} ${Y(-2.59)}H${X(L)}M${X(-L)} ${Y(2.59)}H${X(L)}M${X(-1.98)} ${Y(-w)}V${Y(w)}M${X(1.98)} ${Y(-w)}V${Y(w)}M${X(-L)} ${cy}H${X(-1.98)}M${X(1.98)} ${cy}H${X(L)}" stroke="${W}" stroke-width="1.500" stroke-opacity=".75" fill="none"/>
      <path d="M${X(-R)} ${Y(-w)}V${Y(w)}M${X(R)} ${Y(-w)}V${Y(w)}" stroke="${YEL}" stroke-width="5"/>
      ${line(cx, Y(-w) - 9, cx, Y(w) + 9, D, 4)}<circle cx="${cx}" cy="${Y(-w) - 9}" r="4" fill="${D}"/><circle cx="${cx}" cy="${Y(w) + 9}" r="4" fill="${D}"/>
      ${curve(`M${X(-4.9)} ${Y(0.3)}Q${cx} ${Y(-2)} ${X(3.6)} ${Y(-0.2)}`, W, 2, 'stroke-dasharray="5 5"')}
      <g><circle cx="${X(0.9)}" cy="${Y(-0.95)}" r="7" fill="#E8402E" stroke="${D}" stroke-width="1.200"/><path d="M${X(0.9) - 5} ${Y(-0.95) - 4}q4 4 0 8M${X(0.9) + 5} ${Y(-0.95) - 4}q-4 4 0 8" stroke="${W}" stroke-width="1.300" fill="none"/></g>
      ${top(X(-5.35), Y(0.9), 90, c.BLUE, 1.1)}${top(X(5.35), Y(-0.9), -90, c.CLAY, 1.1)}
      ${line(X(-R), 236, X(R), 236, c.INK2, 1.5, 'marker-start="url(#court-badminton-a)" marker-end="url(#court-badminton-a)"')}
      ${line(X(-R), 220, X(-R), 244, c.INK2, 1)}${line(X(R), 220, X(R), 244, c.INK2, 1)}
      ${box(136, 226, 128, 20, c.PANEL)}${t(200, 242, '长约 11.88 米', { ...mid, bold: 1 })}
      ${t(200, 276, '橙色这块，差不多就是红球场', mid)}
      ${box(4, 292, 22, 5, '#9DB53A')}${t(34, 300, '靠里的横线：当底线', { bold: 1 })}
      ${sub(34, 322, '最外面那条不用；两侧用最外边线，宽 6.10 米')}`, '羽毛球场当红球场用：两端各有两条横线，用靠里那条当底线，长约 11.88 米、宽 6.10 米')
  }

  F['court-wall-side'] = () => {
    const x0 = 26, k = 33, g = 172, v = 42, X = m => +(x0 + m * k).toFixed(1), Y = h => +(g - h * v).toFixed(1)
    let brick = ''; for (let i = 0, y = 26; y < g; y += 14, i++) brick += `M0 ${y}H${x0}M${i % 2 ? 8 : 18} ${y}v14`
    const mark = (m, y, col, a, b, o = {}) => `<circle cx="${X(m)}" cy="${g + 7}" r="5" fill="${col}" stroke="${W}" stroke-width="1.500"/>${line(X(m), g + 14, X(m), y - 16, c.INK2, 1)}${t(X(m) + (o.dx || 0), y, a, { bold: 1, anchor: o.anchor || 'middle' })}${sub(X(m) + (o.dx || 0), y + 19, b, { anchor: o.anchor || 'middle' })}`
    return pic(292, `<defs>${arrow('court-wall-side-a', c.ACC)}${arrow('court-wall-side-b', c.INK2)}</defs>
      ${box(0, 12, x0, g - 12, c.CLAY)}<path d="${brick}" stroke="${W}" stroke-opacity=".5" stroke-width="1.200" fill="none"/>${box(0, g, 400, 14, c.SOFT)}${line(0, g, 400, g, c.INK, 2)}
      ${box(x0 - 2, Y(0.914) - 4, 11, 8, YEL, 1, `stroke="${c.INK}" stroke-width="1"`)}${box(x0 - 2, Y(1.414) - 8, 10, 16, W, 2, `stroke="${HIT}" stroke-width="2.500"`)}
      ${curve(`M${X(9.05)} ${Y(1.05)}Q${X(5)} ${Y(3.7)} ${x0 + 12} ${Y(1.5)}`, c.ACC, 3, 'marker-end="url(#court-wall-side-a)"')}
      ${curve(`M${x0 + 9} ${Y(1.38)}Q${X(1.9)} ${Y(1.6)} ${X(3.9)} ${g - 6}Q${X(5.7)} ${Y(2.1)} ${X(7.3)} ${g - 6}Q${X(8.1)} ${Y(1.25)} ${X(8.8)} ${Y(0.85)}`, c.INK2, 2, 'stroke-dasharray="5 5" marker-end="url(#court-wall-side-b)"')}
      ${ball(X(3.9), g - 6, 5)}${ball(X(7.3), g - 6, 5)}${ball(X(5.2), Y(2.42), 6)}
      ${man(X(10), g, 0.72, 'drive', { f: -1 })}
      <g opacity=".6">${man(X(2.5), g, 0.72, 'volley', { f: -1, shirt: c.CLAY })}</g>
      ${t(X(10.7), 34, '打高、打慢，瞄线上方半米', { anchor: 'end', bold: 1, fill: c.ACC_T })}
      ${lead(x0 + 8, Y(1.414), 62, 72)}${sub(46, 66, '目标')}
      ${mark(2.5, 214, c.CLAY, '2–3 米', '截击')}${mark(3.5, 262, c.WARN, '3–4 米', '短拍热身')}${mark(6, 214, c.ACC, '约 6 米', '轻打找节奏')}${mark(10, 214, c.BLUE, '约 10 米', '弹两下再打')}
      ${sub(4, 214, '胶带')}${sub(4, 233, '0.914')}${sub(4, 251, '米高')}${curve(`M14 200V188H${x0 + 14}V${Y(0.914)}H${x0 + 9}`, c.INK2, 1)}`,
    '对墙练习侧面图：墙上 0.914 米贴胶带当网，瞄线上方半米；截击离墙两到三米，短拍三到四米，找节奏约六米，中速约十米')
  }

  F['court-phone'] = () => {
    const k = 11.6, C = upright(82, 158, k, 1.4), X = C.X, Y = C.Y
    const fan = (x, y, a, r, s, col) => { const p = d => `${(x + r * Math.sin(d * Math.PI / 180)).toFixed(1)} ${(y - r * Math.cos(d * Math.PI / 180)).toFixed(1)}`; return `<path d="M${x} ${y}L${p(a - s)}L${p(a + s)}Z" fill="${col}" fill-opacity=".42"/>` }
    const phone = (x, y, a) => `<rect x="${x - 4}" y="${y - 8}" width="8" height="16" rx="2" transform="rotate(${a} ${x} ${y})" fill="${D}" stroke="${W}" stroke-width="1.500"/>`
    const shot = (y, n, title, note, body) => { const id = 'court-phone-' + n; return `<clipPath id="${id}"><rect x="194" y="${y}" width="164" height="88" rx="4"/></clipPath>${box(182, y - 5, 188, 98, D, 11, `stroke="${c.INK2}" stroke-width="1.500"`)}<g clip-path="url(#${id})">${box(194, y, 164, 88, '#86B6C9')}${body}</g>${num(384, y + 10, n)}${t(182, y + 112, title, { bold: 1 })}${t(182 + title.length * 16 + 8, y + 112, note, { size: 14, fill: c.INK2 })}` }
    const ground = (y, h) => box(194, y + h, 164, 90 - h, '#3F8C66') + box(194, y + h, 164, 5, '#2F6FAF')
    return pic(396, `${box(0, 0, 166, 396, c.OUT, 6)}${C.body}
      ${fan(X(0), 384, 0, 366, 13, '#DDF13C')}${fan(X(5.9), Y(-12.3), 270, 72, 17, '#FFFFFF')}${fan(X(4.1), Y(-16.1), 318, 74, 17, '#FFFFFF')}
      ${top(X(0.6), Y(-12.5), 0, c.BLUE)}${top(X(-0.8), Y(12.5), 180, c.CLAY)}
      ${phone(X(5.9), Y(-12.3), 0)}${phone(X(4.1), Y(-16.1), 48)}${phone(X(0), 380, 90)}
      ${num(X(5.9), Y(-12.3) - 22, '1')}${num(X(4.1) + 19, Y(-16.1) + 6, '2')}${num(X(0) - 24, 380, '3')}
      ${shot(12, '1', '正反手', '侧面，腰到胸高', ground(12, 74) + man(264, 90, 0.68, 'drive') + ball(304, 41, 4))}
      ${shot(144, '2', '发球', '侧后方，拍到抛球顶', ground(144, 76) + man(270, 224, 0.45, 'toss') + ball(283, 154, 4))}
      ${shot(276, '3', '脚步和比赛', '后面高处', `${box(194, 276, 164, 90, '#3F8C66')}<path d="M248 301H304L342 356H210Z" fill="#2F6FAF"/><path d="M248 301H304L342 356H210ZM239 313.500H313M225 335H327M276 313.500V335" stroke="#fff" stroke-width="1.600" fill="none"/><path d="M228 325H324V316H228Z" fill="#10201C" fill-opacity=".45"/>${line(228, 316, 324, 316, W, 2)}${man(270, 303, 0.19, 'stand', { shirt: '#B8492A' })}${man(286, 363, 0.3, 'stand', { shirt: '#1E62A8' })}`)}`,
    '手机架在哪：拍正反手放在击球一侧的侧面，拍发球放在侧后方，拍脚步和比赛放在底线后方正中高处，右边是画面该有的样子')
  }
})()
