/* 底线 · gear diagrams: rackets, strings, grips, balls and shoes. */
(function () {
  'use strict'
  const { pic, t, sub, lead, arrow, ball, racket, c } = window.TN_FIG_KIT, F = window.TN_FIGS
  const SK = c.SKIN, SKD = '#B97F58', DK = c.DARK, RUB = '#CBD3CF', mid = { anchor: 'middle' }
  const P = (d, stroke, w, o = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" ${/linecap/.test(o) ? '' : 'stroke-linecap="round"'} stroke-linejoin="round" ${o}/>`
  const A = (d, fill, stroke = 'none', w = 0, o = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" ${o}/>`
  const C = (x, y, r, fill, stroke = 'none', w = 0, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${o}/>`
  const R = (x, y, w, h, r, fill, stroke = 'none', sw = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${o}/>`
  const yes = (x, y) => C(x, y, 10, c.GOOD) + P(`M${x - 4.5} ${y}l3.500 3.800 6-7`, c.PANEL, 2.4)
  const no = (x, y) => C(x, y, 10, c.RED) + P(`M${x - 3.8} ${y - 3.8}l7.600 7.600m0-7.600l-7.600 7.600`, c.PANEL, 2.4)

  // Balance point: racket lying across a round pencil, ruler measured from the butt. 1 cm = 5 px.
  F['gear-balance'] = () => {
    const x0 = 28, k = 5, X = m => x0 + m * k, y = 112; let tick = ''
    for (let i = 0; i <= 68; i++) tick += `M${X(i)} 208v${i % 10 ? (i % 5 ? 5 : 8) : 12}`
    return pic(330, `<defs>${arrow('gear-balance-a', c.ACC)}</defs>
      <g transform="translate(${X(32)} 0)">${R(-5, 44, 10, 134, 0, '#E9B53C', DK, 1.2)}${P('M-1.500 45V177', '#C48D1E', 1.4)}${A('M-5 178h10l-5 16z', '#EBCFA0', DK, 1.2)}${A('M-1.800 188.500h3.600l-1.800 5.500z', DK)}${R(-5, 34, 10, 11, 2, '#D97B7B', DK, 1.2)}</g>
      ${racket(x0, y, 90, 343)}
      ${R(x0 - 6, 208, 356, 30, 3, '#F3E2B8', DK, 1)}${P(tick, DK, 1)}
      ${[0, 10, 20, 30, 40, 50, 60].map(v => t(X(v), 234, v, { size: 14, fill: DK, anchor: 'middle' })).join('')}
      ${P(`M${X(34.3)} 30V238`, c.RED, 1.6, 'stroke-dasharray="5 4"')}
      ${P(`M${x0} 254H${X(32)}`, c.ACC, 3, 'marker-end="url(#gear-balance-a)"')}${P(`M${x0} 246v16`, c.ACC, 3)}
      ${t(X(16), 280, '从拍底量到铅笔', { anchor: 'middle', bold: 1 })}${sub(X(16), 300, '例：32 厘米，头轻', mid)}
      ${P(`M${X(34.3)} 238V262`, c.RED, 1.6)}${t(X(34.3) + 8, 262, '拍长中点 34.3', { fill: c.RED, bold: 1 })}${sub(X(34.3) + 8, 282, '铅笔在它左边：头轻')}${sub(X(34.3) + 8, 302, '铅笔在它右边：头重')}
      ${t(X(32) - 14, 30, '圆铅笔', { anchor: 'end' })}${lead(X(32) - 2, 39, X(32) - 11, 29)}${sub(X(34.3) + 10, 28, '前后挪，到两头都不掉')}`, '把球拍横架在圆铅笔上找平衡点，再从拍柄底部量到铅笔；27 英寸球拍的中点是 34.3 厘米，小于它是头轻，大于它是头重')
  }

  // Right palm seen by its owner: little finger on the left, thumb on the right. 1 cm = 19 px.
  F['gear-grip-ruler'] = () => {
    const f = (x, top, base, w) => R(x - w / 2, top, w, base - top + 40, w / 2, SK, SKD, 1.6), k = 19, y0 = 290; let tick = ''
    for (let i = 0; i <= 24; i++) tick += `M98 ${y0 - i * k / 2}h${i % 2 ? 5 : 9}`
    return pic(436, `
      ${A('M180 300C206 296 222 268 232 240C238 222 262 224 262 246C262 292 244 346 186 392Z', SK, SKD, 1.6)}
      ${f(59, 124, 230, 35)}${f(97, 81, 214, 37)}${f(136, 62, 210, 38)}${f(174, 84, 216, 37)}
      ${A('M41.500 226C40 290 42 350 62 392L64 436H186L188 402C194 389 203 379 212 368L196 296C193 276 193 250 192.500 224Z', SK)}
      ${P('M41.500 226C40 290 42 350 62 392L64 436M186 436L188 402Q193 389 203 378M192.500 224C193 250 193 270 196 290', SKD, 1.6)}
      ${P('M78.200 220v14M116.800 214v18M155.200 214v18', SKD, 1.6)}
      ${P('M46 172q13 5 26 0M46 206q13 5 26 0M83 134q14 5 28 0M83 176q14 5 28 0M121 120q15 5 30 0M121 168q15 5 30 0M160 136q14 5 28 0M160 178q14 5 28 0', SKD, 1.2, 'stroke-opacity=".7"')}
      ${P('M44 262C76 262 112 258 146 236', SKD, 1.8)}${P('M194 268C150 270 110 292 62 320', c.RED, 3.4)}${P('M192 280C156 296 138 340 144 396', SKD, 1.8)}${P('M66 408C100 416 150 416 184 408', SKD, 1.8)}
      ${R(98, 42, 32, 258, 2, '#fff', DK, 1.2, 'fill-opacity=".82"')}${P(tick, DK, 1.2)}
      ${[0, 5, 10].map(v => t(119, y0 - v * k + 5, v, { size: 14, fill: DK, anchor: 'middle' })).join('')}
      ${P(`M80 ${y0 - 11 * k}H262`, c.ACC, 2, 'stroke-dasharray="5 4"')}
      ${t(268, 76, '读到无名指尖', { bold: 1 })}${sub(268, 96, '例：11.0 厘米')}${sub(268, 115, '查表取 2 号')}
      ${lead(98, y0, 270, 205)}${t(274, 190, '零刻度对准', { bold: 1 })}${t(274, 211, '红色这条横纹', { bold: 1 })}
      ${lead(174, 410, 262, 400)}${no(278, 397)}${t(294, 397, '别从手腕', { fill: c.RED })}${t(294, 417, '折痕量起', { fill: c.RED })}`, '右手摊平、手指并拢，尺子和无名指平行，零刻度对准手掌上靠手腕那一侧的横纹，读到无名指指尖，不要从手腕折痕量起')
  }

  // Finger test: the whole hand first, then a slice through the handle at the ring finger.
  F['gear-grip-finger'] = () => {
    const f = (x, top, tip, w) => R(x - w / 2, top, w, tip - top, w / 2, SK, SKD, 1.6)
    const cut = (x, r, tip, gap, ok, a, b) => {
      const y = 322, q = r * 0.924, s = r * 0.383, rr = r + 12, at = d => [x + rr * Math.cos(d * Math.PI / 180), y + rr * Math.sin(d * Math.PI / 180)], e = at(tip), g = at(gap), s0 = at(180)
      return `${P(`M${x - rr - 5} ${y - 16}Q${x - rr - 8} ${y + 24} ${x - rr + 12} ${y + rr + 6}`, SKD, 27)}${P(`M${s0[0]} ${s0[1]}A${rr} ${rr} 0 1 1 ${e[0]} ${e[1]}`, SKD, 23)}
        ${P(`M${x - rr - 5} ${y - 16}Q${x - rr - 8} ${y + 24} ${x - rr + 12} ${y + rr + 6}`, SK, 24)}${P(`M${s0[0]} ${s0[1]}A${rr} ${rr} 0 1 1 ${e[0]} ${e[1]}`, SK, 20)}
        ${A(`M${x - s} ${y - q}H${x + s}L${x + q} ${y - s}V${y + s}L${x + s} ${y + q}H${x - s}L${x - q} ${y + s}V${y - s}Z`, c.ACC, DK, 1.4)}
        ${C(g[0], g[1], 10, '#F4CDB0', ok ? c.GOOD : c.RED, 2.4, gap === 124 ? 'stroke-dasharray="4 3"' : '')}
        ${(ok ? yes : no)(x - 32, 396)}${t(x - 17, 402, a, { bold: 1, fill: ok ? c.GOOD : c.RED })}${sub(x, 424, b, mid)}`
    }
    return pic(436, `
      ${A('M130 100C124 130 126 180 142 212C162 230 250 230 276 212C296 190 292 130 278 100Z', SK, SKD, 1.6)}
      ${R(26, 96, 354, 48, 3, c.ACC, DK, 1.4)}${R(18, 88, 16, 64, 5, c.INK)}${P('M34 109H380M34 131H380', DK, 1, 'stroke-opacity=".45"')}
      ${f(146, 58, 160, 33)}${f(183, 48, 172, 36)}${f(221, 44, 174, 37)}${f(260, 52, 168, 36)}
      ${P('M288 206C276 176 250 164 222 160', SKD, 33)}${P('M288 206C276 176 250 164 222 160', SK, 30)}${P('M214 151q-8 8 0 18', SKD, 1.4)}
      ${P('M20 186H186', SKD, 25)}${P('M20 186H186', '#F4CDB0', 22)}${P('M184 178q6 8 0 16', SKD, 1.4)}
      ${lead(183, 66, 160, 26)}${t(156, 24, '右手无名指', { anchor: 'end', bold: 1 })}
      ${lead(60, 190, 60, 222)}${t(20, 240, '左手食指塞进这条缝', { bold: 1 })}
      ${sub(380, 88, '往拍头', { anchor: 'end' })}
      ${sub(20, 266, '从拍底看过去：')}
      ${cut(72, 19, 122, 124, 0, '太细', '塞不进')}${cut(200, 25, 86, 118, 1, '合适', '刚好一根')}${cut(326, 32, 40, 112, 0, '太粗', '还有空')}`, '右手握住拍柄，把左手食指塞进无名指指尖和掌根之间的缝：塞不进是太细，刚好一根合适，还有空是太粗')
  }

  // Second-hand racket: where cracks hide, and what a scratch looks like next to a crack.
  F['gear-used-check'] = () => {
    const ring = (x, y) => C(x, y, 19, c.RED, c.RED, 2.4, 'fill-opacity=".14"')
    const tube = (y, inner) => `${P(`M232 ${y + 20}Q300 ${y - 4} 368 ${y + 20}`, DK, 37)}${P(`M232 ${y + 20}Q300 ${y - 4} 368 ${y + 20}`, '#3F78A8', 34)}${P(`M232 ${y + 9}Q300 ${y - 15} 368 ${y + 9}`, '#86B2D6', 5)}${inner}`
    return pic(400, `${racket(104, 386, 0, 356)}
      ${ring(104, 32)}${ring(36, 118)}${ring(172, 118)}${ring(72, 224)}${ring(136, 224)}
      ${t(130, 26, '拍头顶部', { bold: 1 })}${t(198, 124, '左右两侧', { bold: 1 })}${lead(62, 232, 44, 262)}${t(20, 280, '拍喉', { bold: 1 })}${lead(118, 378, 136, 378)}${t(142, 384, '拍底看几号柄')}
      ${sub(210, 172, '斜着打光，凑近看：')}
      ${tube(194, P('M262 192l14 13M271 190l9 8M318 191l-12 15M329 194l-7 9', '#EAF2F8', 2))}
      ${yes(222, 245)}${t(238, 251, '漆面划痕，没关系', { bold: 1 })}
      ${tube(284, P('M242 299Q264 286 284 288T330 288T358 298', '#0B1512', 3.4) + P('M284 288l8-5M326 289l9 4', '#0B1512', 2.2))}
      ${no(222, 335)}${t(238, 341, '顺着框走的细线', { bold: 1 })}${sub(238, 360, '按下去会动，直接退')}`, '检查二手拍：斜着打光看拍头顶部、左右两侧和拍喉；漆面划痕没关系，顺着拍框走、按下去会动的细线要直接退')
  }

  // Cut ends of three strings, soft to hard, and which way a hybrid goes in.
  F['gear-string-section'] = () => {
    const stub = (x, y, body, face) => `${P(`M${x} ${y}L${x + 26} ${y - 46}`, DK, 87)}${P(`M${x} ${y}L${x + 26} ${y - 46}`, body, 84)}${C(x, y, 42, face, DK, 1.6)}`
    let many = '', wrap = ''
    for (let r = -6; r <= 6; r++) for (let q = -6; q <= 6; q++) { const X = (q + r / 2) * 6.6, Y = r * 5.72; if (X * X + Y * Y < 37 * 37) many += C((66 + X).toFixed(1), (112 + Y).toFixed(1), 2.9, '#FFF9E8', '#A58A4E', 0.9) }
    for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; wrap += C((194 + 35.5 * Math.cos(a)).toFixed(1), (112 + 35.5 * Math.sin(a)).toFixed(1), 5.6, '#FFF9E8', '#A58A4E', 1) }
    const main = [70, 98, 126, 154], cross = [270, 296, 322]
    return pic(360, `<defs>${arrow('gear-string-section-a', c.INK2)}</defs>
      ${stub(66, 112, '#E6D3A1', '#D9C48C')}${many}
      ${stub(194, 112, '#E6D3A1', '#D9C48C')}${wrap}${C(194, 112, 28, '#FFF9E8', '#A58A4E', 1.4)}
      ${stub(322, 112, '#7F93A3', '#A9BAC6')}${P('M300 96Q308 84 322 82', '#DCE6EC', 4)}
      ${t(66, 180, '多股软线', { anchor: 'middle', bold: 1 })}${sub(66, 199, '许多细丝', mid)}
      ${t(194, 180, '合成尼龙', { anchor: 'middle', bold: 1 })}${sub(194, 199, '一根芯，外包细丝', mid)}
      ${t(322, 180, '聚酯硬线', { anchor: 'middle', bold: 1 })}${sub(322, 199, '一根实心', mid)}
      ${sub(24, 228, '软')}${P('M46 223H352', c.INK2, 2, 'marker-end="url(#gear-string-section-a)"')}${sub(376, 228, '硬', { anchor: 'end' })}
      ${main.map(x => P(`M${x} 250V346`, DK, 9) + P(`M${x} 250V346`, '#A9BAC6', 6.5)).join('')}
      ${cross.map((y, j) => P(`M50 ${y}H174`, DK, 9) + P(`M50 ${y}H174`, '#F3E3B4', 6.5) + main.map((x, i) => (i + j) % 2 ? P(`M${x} ${y - 9}v18`, DK, 9, 'stroke-linecap="butt"') + P(`M${x} ${y - 10}v20`, '#A9BAC6', 6.5, 'stroke-linecap="butt"') : '').join('')).join('')}
      ${t(200, 282, '混穿', { bold: 1 })}${t(200, 306, '竖线穿硬线，横线穿软线')}`, '三种球线的切口：多股软线是许多细丝，合成尼龙是一根芯外包细丝，聚酯硬线是一根实心；混穿时竖线用硬线、横线用软线')
  }

  // String wear: the crossing under a magnifier, then the push test.
  F['gear-string-wear'] = () => {
    const Y1 = '#F3E3B4', lens = (x, id, inner) => `<clipPath id="${id}"><circle cx="${x}" cy="76" r="54"/></clipPath><g clip-path="url(#${id})">${R(x - 60, 16, 120, 120, 0, '#DCE6E2')}${inner}</g>${C(x, 76, 54, 'none', c.INK, 4)}`
    const cr = x => P(`M${x - 60} 76H${x + 60}`, DK, 29) + P(`M${x - 60} 76H${x + 60}`, '#E2CB8C', 26) + P(`M${x - 60} 69H${x + 60}`, '#F7ECCB', 4)
    const mn = (x, n) => { const e = `C${x - 14} 58 ${x - 14 + n} 60 ${x - 14 + n} 68V84C${x - 14 + n} 92 ${x - 14} 94 ${x - 14} 100`, g = `C${x + 14} 94 ${x + 14 - n} 92 ${x + 14 - n} 84V68C${x + 14 - n} 60 ${x + 14} 58 ${x + 14} 52`; return A(`M${x - 14} 10V52${e}V142H${x + 14}V100${g}V10Z`, Y1, DK, 1.6) + P(`M${x - 5} 14V${n ? 54 : 138}${n ? `M${x - 5} 100V138` : ''}`, '#FFFBEF', 4) }
    const fuzz = x => P(`M${x - 5} 66q-16-4-22-18M${x - 5} 72q-20 0-28-8M${x - 5} 84q-16 6-20 20M${x + 5} 66q14-6 18-20M${x + 5} 76q20-2 26-12M${x + 5} 86q16 4 24 18M${x + 5} 84q8 14 6 26`, DK, 2.8) + P(`M${x - 5} 66q-16-4-22-18M${x - 5} 72q-20 0-28-8M${x - 5} 84q-16 6-20 20M${x + 5} 66q14-6 18-20M${x + 5} 76q20-2 26-12M${x + 5} 86q16 4 24 18M${x + 5} 84q8 14 6 26`, Y1, 1.4)
    const bed = (x, back) => { let s = ''; for (let j = 0; j < 5; j++) s += P(`M${x - 62} ${222 + j * 22}H${x + 62}`, c.INK2, 2.4); for (let i = -2; i <= 2; i++) if (i) s += P(`M${x + i * 24} 208V324`, c.INK, 3); return s + (back ? P(`M${x} 208V324`, c.GOOD, 4.5) + P(`M${x} 208Q${x + 34} 266 ${x} 324`, c.GOOD, 2, 'stroke-dasharray="4 4"') : P(`M${x} 208V324`, c.RED, 2, 'stroke-dasharray="4 4"') + P(`M${x} 208Q${x + 34} 266 ${x} 324`, c.RED, 4.5)) }
    return pic(386, `<defs>${arrow('gear-string-wear-a', c.GOOD)}</defs>
      ${lens(66, 'gear-string-wear-1', cr(66) + mn(66, 0))}${lens(200, 'gear-string-wear-2', cr(200) + mn(200, 5))}${lens(334, 'gear-string-wear-3', cr(334) + mn(334, 9) + fuzz(334))}
      ${t(66, 154, '新线，光滑', mid)}${t(200, 154, '磨出沟', { anchor: 'middle', bold: 1, fill: c.WARN })}${t(334, 154, '沟深又起毛', { anchor: 'middle', bold: 1, fill: c.RED })}
      ${sub(20, 190, '用指尖把竖线推到一边，松手：')}
      ${bed(100, 1)}${P('M134 266H112', c.GOOD, 3, 'marker-end="url(#gear-string-wear-a)"')}${bed(300, 0)}
      ${yes(48, 350)}${t(64, 356, '自己弹回原位', { bold: 1 })}${no(248, 350)}${t(264, 356, '停在原地', { bold: 1 })}${sub(264, 376, '线疲了')}`, '球线磨损：新线交叉处光滑，用久了磨出沟，再往后沟变深并起毛；把竖线推开后，能弹回还可以用，停在原地说明线疲了')
  }

  // Overgrip on the handle, butt at the left. Band 54 px wide, each turn moves up by two thirds of that.
  F['gear-overgrip'] = () => {
    const band = (x, o = 1) => A(`M${x} 160L${x + 26} 90H${x + 80}L${x + 54} 160Z`, '#F4F1E6', DK, 1.6, `fill-opacity="${o}"`)
    let s = ''; for (let i = 0; i < 5; i++) s += band(30 + i * 36)
    return pic(400, `<defs>${arrow('gear-overgrip-a', c.ACC)}<clipPath id="gear-overgrip-c"><rect x="30" y="80" width="370" height="90"/></clipPath></defs>
      ${R(30, 92, 372, 66, 2, '#4A5652', DK, 1.4)}${P('M250 158L274 92M300 158L324 92M350 158L374 92', '#2B3431', 2)}${R(14, 82, 20, 86, 6, c.INK)}
      ${A('M30 90H86V160H30Z', '#F4F1E6', DK, 1.6)}<g clip-path="url(#gear-overgrip-c)">${s}</g>
      ${A('M174 160L200 90L217 90L191 160Z', c.ACC, 'none', 0, 'fill-opacity=".5"')}
      ${A('M200 90L254 90L300 18L250 8Z', '#FFFDF5', DK, 1.6)}${P('M286 26Q312 10 330 22', c.ACC, 3, 'marker-end="url(#gear-overgrip-a)"')}
      ${t(340, 28, '拉紧', { bold: 1 })}
      ${lead(58, 104, 58, 66)}${t(20, 38, '起头对准最底端', { bold: 1 })}${sub(20, 57, '先平着绕一整圈')}
      ${lead(192, 146, 214, 186)}${t(196, 206, '每圈盖住前一圈', { bold: 1 })}${sub(196, 226, '约三分之一')}
      ${sub(394, 184, '底把', { anchor: 'end' })}${sub(20, 192, '拍底')}
      ${R(30, 262, 292, 66, 2, '#F4F1E6', DK, 1.6)}${P([0, 1, 2, 3, 4, 5, 6].map(i => `M${66 + i * 36} 328L${92 + i * 36} 262`).join(''), DK, 1.6)}${A('M334 262H402V328H322Z', '#4A5652', DK, 1.4)}${R(318, 258, 26, 74, 2, c.BLUE, DK, 1.4)}${R(14, 252, 20, 86, 6, c.INK)}
      ${lead(322, 322, 300, 352)}${t(296, 362, '斜着剪掉多余的，胶带压紧', { anchor: 'end', bold: 1 })}${sub(20, 386, '缠好以后没有褶子和鼓包，拧一下不滑')}`, '缠手胶：从拍柄最底端起头，先平绕一圈，再斜着往上，每圈盖住前一圈约三分之一，到顶端斜剪并用胶带压紧')
  }

  // Dampener position at the bottom of the string bed.
  F['gear-dampener'] = () => {
    const xs = [-105, -75, -45, -15, 15, 45, 75, 105].map(v => 170 + v), bottom = x => 226 - ((x - 170) / 150) ** 2 * 92; let s = ''
    ;[40, 72, 104, 136].forEach((y, j) => { const w = [146, 142, 134, 120][j]; s += P(`M${170 - w} ${y}H${170 + w}`, c.INK2, 3) })
    xs.forEach(x => { s += P(`M${x} 12V${bottom(x)}`, c.INK, 3) })
    return pic(330, `${A('M20 12C20 62 30 104 50 136H290C310 104 320 62 320 12Z', c.RED, 'none', 0, 'fill-opacity=".12"')}${s}
      ${P('M18 12C18 130 80 232 170 232S322 130 322 12', c.INK, 15)}${P('M96 214C120 262 146 290 152 330M244 214C220 262 194 290 188 330', c.INK, 15)}
      ${R(149, 146, 42, 36, 12, c.BALL, DK, 2)}${P('M155 146v36M185 146v36', DK, 2.4)}${C(170, 164, 7, 'none', DK, 2)}
      ${lead(186, 170, 276, 240)}${yes(256, 256)}${t(272, 262, '装在最下面一根', { bold: 1 })}${t(272, 283, '横线的下方', { bold: 1 })}${sub(272, 304, '中间两根竖线之间')}
      ${lead(130, 88, 336, 60)}${no(350, 62)}${t(338, 92, '交叉区', { fill: c.RED })}${t(338, 112, '里面', { fill: c.RED })}${sub(338, 131, '规则不许')}`, '避震器装在最下面一根横线的下方、中间两根竖线之间；不能装在横竖线交叉的区域里')
  }

  // Bounce heights from a 254 cm drop. 1 cm = 1.25 px, ground at y = 344.
  F['gear-ball-bounce'] = () => {
    const G = 344, k = 1.25, Y = h => G - h * k, B = (x, y, col) => ball(x, y, 12) + (col === 'dot' ? C(x, y, 4, '#2E9B4E', DK, 0.8) : col ? A(`M${x - 12} ${y}a12 12 0 0 1 24 0Z`, col, DK, 1.2) : '')
    const col = (x, lo, hi, paint, name, tone) => `${P(`M${x - 13} ${Y(254) + 14}V${G - 10}`, c.INK2, 1.6, 'stroke-dasharray="3 5"')}${R(x - 26, Y(hi), 52, (hi - lo) * k, 3, tone, 'none', 0, 'fill-opacity=".38"')}${P(`M${x - 26} ${Y(hi)}h52M${x - 26} ${Y(lo)}h52`, c.INK, 1.4)}${P(`M${x - 13} ${G - 10}Q${x - 6} ${Y(lo) + 20} ${x} ${Y((lo + hi) / 2) + 14}`, c.INK, 2)}${B(x - 13, Y(254), paint)}${B(x, Y((lo + hi) / 2), paint)}${t(x, G + 24, name, { anchor: 'middle', bold: 1 })}${sub(x, G + 43, lo + '–' + hi, mid)}`
    const L = (d, col, w) => P(d, col, w)
    return pic(396, `${P(`M12 ${G}H390`, c.INK, 3)}
      <g>${L('M44 256L36 300L34 336', SK, 14)}${L('M56 256L62 300L64 336', SK, 14)}${L('M44 256L40 282M56 256L60 282', c.INK, 20)}${L('M34 339h-6M64 339h10', c.INK, 9)}${L('M36 182L24 220L26 252', SK, 9)}${L('M64 182L76 220L74 252', SK, 9)}${L('M37 182L30 204M63 182L70 204', c.BLUE, 13)}${A('M34 174Q50 168 66 174L64 250H36Z', c.BLUE, c.BLUE, 6)}${L('M50 160v12', SK, 11)}${C(50, 146, 15, SK)}${A('M34.500 144a15.500 15.500 0 0 1 31 0Z', c.INK)}${L('M52 143h22', c.INK, 3.5)}</g>
      ${P(`M96 ${Y(254)}H112`, c.INK2, 1.4)}${sub(16, Y(254) + 5, '254 厘米')}${sub(16, Y(254) + 23, '松手')}
      ${col(136, 90, 105, '#D9432F', '红球', '#D9432F')}${col(206, 105, 120, '#F08A24', '橙球', '#F08A24')}${col(276, 120, 135, 'dot', '绿球', '#2E9B4E')}${col(346, 135, 147, '', '黄球', '#D2D21E')}
      ${sub(16, G + 43, '弹高 厘米')}`, '四种球从 254 厘米落到硬地后的弹跳高度：红球 90 到 105 厘米，橙球 105 到 120，绿球 120 到 135，黄球 135 到 147')
  }

  // Right foot from behind, braking on a run to the right: outside of the foot is at the right.
  F['gear-shoe-lateral'] = () => {
    const leg = x => P(`M${x - 62} -14L${x - 4} 158`, SKD, 40) + P(`M${x - 62} -14L${x - 4} 158`, SK, 37) + P(`M${x - 16} 122L${x - 4} 158`, '#F7F7F2', 43, 'stroke-linecap="butt"') + P(`M${x - 38} 134l40-14`, '#C9D1CD', 2)
    const force = x => P(`M${x - 92} 84L${x - 64} 168`, c.RED, 5, 'marker-end="url(#gear-shoe-lateral-a)"')
    // upper of a shoe from behind, heel seam in the middle, standing on (0, 0)
    const upper = (side, o) => `${A('M-40 0C-45 -36 -36 -60 -27 -66Q0 -56 24 -70C38 -60 44 -34 40 0Z', '#EEF1EE', DK, 2)}${side}${A('M-16 0C-18 -26 -14 -38 0 -44C14 -38 18 -26 16 0Z', o, DK, 1.4)}${R(-6, -74, 12, 22, 4, o, DK, 1.4)}${P('M-27 -66Q0 -56 24 -70', DK, 3)}`
    return pic(326, `<defs>${arrow('gear-shoe-lateral-a', c.RED)}</defs>
      ${R(8, 224, 184, 8, 0, c.COURT)}${R(208, 224, 184, 8, 0, c.COURT)}
      ${leg(112)}<g transform="translate(112 206)">${upper(A('M24 -70C38 -60 44 -34 40 0H24C28 -28 28 -50 14 -64Z', c.ACC, DK, 1.6), '#B9C6C0')}${A('M-46 -4H46L49 18H-49Z', '#7D8B86', DK, 2)}${P('M-47 8H47', '#5F6D68', 2)}</g>
      ${force(112)}
      ${leg(312)}<g transform="translate(320 196) rotate(14)">${upper('', '#D6DDD9')}</g>
      ${A('M272 182L366 205Q378 210 374 224H270Q262 204 272 182Z', '#FFD9A8', DK, 2)}${P('M268 217H374', '#7D8B86', 6)}${P('M346 205q9 3 7 9M358 208q8 2 7 7', DK, 1.6)}
      ${force(312)}
      ${lead(146, 172, 160, 118)}${sub(148, 92, '侧面硬')}${sub(148, 110, '撑得住')}
      ${lead(362, 172, 368, 118)}${sub(348, 92, '鞋身')}${sub(348, 110, '往外翻')}
      ${yes(26, 256)}${t(42, 262, '网球鞋', { bold: 1 })}${sub(16, 284, '底低一些，脚还是正的')}
      ${no(226, 256)}${t(242, 262, '跑鞋', { bold: 1 })}${sub(216, 284, '底又厚又软，外侧压扁')}
      ${P('M20 304h20', c.RED, 4, 'marker-end="url(#gear-shoe-lateral-a)"')}${sub(48, 309, '向右冲、右脚刹住时，身体压过来的方向')}`, '从身后看右脚向右刹车：网球鞋侧面硬、鞋底低，脚保持端正；跑鞋鞋底厚软，外侧被压扁，鞋身往外翻')
  }

  // Four outsoles from below.
  F['gear-outsole'] = () => {
    const shape = 'M50 6C78 4 92 34 88 74C86 100 78 116 76 140C75 160 82 176 78 200C74 222 28 222 24 200C20 176 27 160 26 140C24 114 8 98 10 66C12 32 26 8 50 6Z'
    const zig = (y0, y1, step, n, w) => { let d = ''; const s = 100 / n; for (let y = y0; y < y1; y += step) { d += `M0 ${y}`; for (let i = 0; i < n; i++) d += `l${s / 2} ${-s / 2}l${s / 2} ${s / 2}` } return P(d, DK, w) }
    const zone = (y, h, inner, id) => `<clipPath id="${id}"><rect x="0" y="${y}" width="100" height="${h}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`
    const sole = (x, id, inner) => `<g transform="translate(${x} 8) scale(.96)"><clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${RUB}"/><g clip-path="url(#${id})">${inner}</g><path d="${shape}" fill="none" stroke="${c.INK}" stroke-width="3"/></g>`
    let nub = ''; for (let r = 0; r < 20; r++) for (let q = 0; q < 9; q++) nub += C(6 + q * 12 + (r % 2) * 6, 12 + r * 11, 3.4, DK)
    let bar = ''; for (let y = 158; y < 216; y += 9) bar += `M0 ${y}H100`
    const n = id => 'gear-outsole-' + id
    return pic(306, `
      ${sole(4, n('h'), zone(0, 60, zig(16, 80, 9, 5, 2.4), n('h1')) + C(48, 84, 18, 'none', DK, 2.4) + C(48, 84, 11, 'none', DK, 2.4) + C(48, 84, 4, DK) + P('M0 60H100M0 108H100M0 150H100', DK, 2.4) + P(bar, DK, 2.6) + P('M14 72h10M12 84h12M14 96h10M74 72h12M74 84h12M74 96h10', DK, 2.6))}
      ${sole(102, n('c'), zig(12, 240, 10, 5, 4.2))}
      ${sole(200, n('a'), zone(0, 116, zig(14, 130, 10, 5, 3), n('a1')) + P('M0 116H100M0 150H100', DK, 2.4) + zone(150, 70, zig(162, 240, 10, 5, 3), n('a2')))}
      ${sole(298, n('g'), nub)}
      ${t(52, 240, '硬地 HC', { anchor: 'middle', bold: 1, size: 15 })}${t(150, 240, '红土 Clay', { anchor: 'middle', bold: 1, size: 15 })}${t(248, 240, '全场 AC', { anchor: 'middle', bold: 1, size: 15 })}${t(346, 240, '草地 Grass', { anchor: 'middle', bold: 1, size: 15 })}
      ${sub(52, 262, '局部花纹', mid)}${sub(52, 280, '不一样', mid)}${sub(150, 262, '整面都是', mid)}${sub(150, 280, '深人字纹', mid)}${sub(248, 262, '介于硬地', mid)}${sub(248, 280, '和红土之间', mid)}${sub(346, 262, '一粒粒', mid)}${sub(346, 280, '小圆胶钉', mid)}`, '四种网球鞋底：硬地底局部花纹不同，红土底整面深人字纹，全场底介于两者之间，草地底是一粒粒小圆胶钉')
  }

  // Right foot inside the shoe, from above, toes to the right.
  F['gear-toe-room'] = () => {
    const foot = `${A('M0 0C0 -26 20 -32 45 -30C82 -26 112 -30 150 -42C170 -47 186 -44 194 -34L186 32C180 46 168 50 150 49C116 44 92 36 60 33C28 33 0 28 0 0Z', SK, SKD, 1.6)}${[[207, -28, 27, 15], [207, -4, 21, 9.5], [200, 13, 19, 8.5], [190, 27, 17, 8], [176, 40, 16, 8]].map(q => `<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2]}" ry="${q[3]}" fill="${SK}" stroke="${SKD}" stroke-width="1.600"/>`).join('')}${A('M150 -38C170 -42 184 -40 190 -34L182 30C176 42 164 45 150 45Z', SK)}${P('M224 -36q8 8 0 16', SKD, 1.4)}`
    const shoe = (x, y, L, w) => { const e = L, q = 'M-9 0C-9 -36 18 -42 46 -40C84 -36 112 -40 150 ' + (-52 - w) + 'C' + (e - 62) + ' ' + (-60 - w) + ' ' + e + ' -48 ' + e + ' -8C' + e + ' 30 ' + (e - 44) + ' ' + (58 + w) + ' 150 ' + (58 + w) + 'C114 54 92 46 60 43C22 43 -9 36 -9 0Z'; return A(q, c.SOFT, c.INK, 7) }
    return pic(400, `<defs>${arrow('gear-toe-room-a', c.GOOD)}${arrow('gear-toe-room-b', c.RED)}</defs>
      <g transform="translate(56 108) scale(1.12)">${shoe(0, 0, 260, 2)}${foot}
        ${R(236, -66, 19, 66, 9.5, '#F4CDB0', SKD, 1.6)}${R(239.500, -17, 12, 13, 5, '#FBE7DA', SKD, 1)}</g>
      ${lead(331, 40, 316, 24)}${t(312, 28, '脚趾前约一个拇指宽', { anchor: 'end', bold: 1 })}
      ${lead(56, 116, 40, 190)}${t(20, 208, '脚跟贴住，提起来不滑')}${lead(238, 158, 246, 190)}${t(226, 208, '最宽处不挤小脚趾')}
      <g transform="translate(56 304) scale(1.12)">${shoe(0, 0, 238, -9)}${foot}</g>
      ${A('M319 262l14-8M324 276l17-2M322 290l15 5', 'none', c.RED, 4, 'stroke-linecap="round"')}${P('M224 366l-4 14M244 364l3 14', c.RED, 4)}
      ${no(30, 240)}${t(46, 246, '短了，窄了', { bold: 1, fill: c.RED })}${sub(346, 270, '急停', {})}${sub(346, 288, '顶脚趾')}${sub(256, 384, '小脚趾外侧疼')}`, '从上往下看脚在鞋里的位置：合脚时脚趾前约留一个拇指宽，脚跟贴住，最宽处不挤；短了会顶脚趾，窄了小脚趾外侧疼')
  }
})()
