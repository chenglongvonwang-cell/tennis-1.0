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
      ${t(X(16), 280, 'Vom Griffende zum Stift', { anchor: 'middle', bold: 1 })}${sub(X(16), 300, 'Beispiel: 32 cm, grifflastig', mid)}
      ${P(`M${X(34.3)} 238V262`, c.RED, 1.6)}${t(X(34.3) + 8, 262, 'Längenmitte 34,3', { fill: c.RED, bold: 1 })}${sub(X(34.3) + 8, 282, 'Stift links davon: grifflastig')}${sub(X(34.3) + 8, 302, 'Stift rechts davon: kopflastig')}
      ${t(X(32) - 14, 30, 'Runder Stift', { anchor: 'end' })}${lead(X(32) - 2, 39, X(32) - 11, 29)}${sub(X(34.3) + 10, 28, 'Schieben, bis nichts kippt')}`, 'Schläger quer auf einen runden Stift legen, Balancepunkt suchen, vom Griffende bis zum Stift messen; die Mitte eines 27-Zoll-Schlägers liegt bei 34,3 cm: darunter grifflastig, darüber kopflastig')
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
      ${t(268, 76, 'An der Ringfingerspitze ablesen', { bold: 1 })}${sub(268, 96, 'Beispiel: 11,0 cm')}${sub(268, 115, 'Laut Tabelle Größe 2')}
      ${lead(98, y0, 270, 205)}${t(274, 190, 'Nullpunkt an', { bold: 1 })}${t(274, 211, 'diese rote Linie', { bold: 1 })}
      ${lead(174, 410, 262, 400)}${no(278, 397)}${t(294, 397, 'Nicht ab', { fill: c.RED })}${t(294, 417, 'Handgelenkfalte', { fill: c.RED })}`, 'Rechte Hand flach, Finger zusammen, Lineal parallel zum Ringfinger, Nullpunkt an der handgelenknahen Querlinie der Handfläche, an der Ringfingerspitze ablesen; nicht ab der Handgelenkfalte messen')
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
      ${lead(183, 66, 160, 26)}${t(156, 24, 'Rechter Ringfinger', { anchor: 'end', bold: 1 })}
      ${lead(60, 190, 60, 222)}${t(20, 240, 'Linken Zeigefinger in die Lücke', { bold: 1 })}
      ${sub(380, 88, 'Zum Kopf', { anchor: 'end' })}
      ${sub(20, 266, 'Vom Griffende gesehen:')}
      ${cut(72, 19, 122, 124, 0, 'Zu dünn', 'Passt nicht rein')}${cut(200, 25, 86, 118, 1, 'Passt', 'Genau ein Finger')}${cut(326, 32, 40, 112, 0, 'Zu dick', 'Noch Platz')}`, 'Griff rechts fassen und den linken Zeigefinger in die Lücke zwischen Ringfingerspitze und Handballen schieben: passt er nicht, ist der Griff zu dünn, passt er genau, stimmt er, bleibt Platz, ist er zu dick')
  }

  // Second-hand racket: where cracks hide, and what a scratch looks like next to a crack.
  F['gear-used-check'] = () => {
    const ring = (x, y) => C(x, y, 19, c.RED, c.RED, 2.4, 'fill-opacity=".14"')
    const tube = (y, inner) => `${P(`M232 ${y + 20}Q300 ${y - 4} 368 ${y + 20}`, DK, 37)}${P(`M232 ${y + 20}Q300 ${y - 4} 368 ${y + 20}`, '#3F78A8', 34)}${P(`M232 ${y + 9}Q300 ${y - 15} 368 ${y + 9}`, '#86B2D6', 5)}${inner}`
    return pic(400, `${racket(104, 386, 0, 356)}
      ${ring(104, 32)}${ring(36, 118)}${ring(172, 118)}${ring(72, 224)}${ring(136, 224)}
      ${t(130, 26, 'Kopfspitze', { bold: 1 })}${t(198, 124, 'Beide Seiten', { bold: 1 })}${lead(62, 232, 44, 262)}${t(20, 280, 'Schlägerherz', { bold: 1 })}${lead(118, 378, 136, 378)}${t(142, 384, 'Griffgröße am Griffende')}
      ${sub(210, 172, 'Schräg beleuchten, genau hinsehen:')}
      ${tube(194, P('M262 192l14 13M271 190l9 8M318 191l-12 15M329 194l-7 9', '#EAF2F8', 2))}
      ${yes(222, 245)}${t(238, 251, 'Lackkratzer, harmlos', { bold: 1 })}
      ${tube(284, P('M242 299Q264 286 284 288T330 288T358 298', '#0B1512', 3.4) + P('M284 288l8-5M326 289l9 4', '#0B1512', 2.2))}
      ${no(222, 335)}${t(238, 341, 'Feine Linie im Rahmen', { bold: 1 })}${sub(238, 360, 'gibt nach: Finger weg')}`, 'Gebrauchten Schläger prüfen: Kopfspitze, beide Seiten und Schlägerherz bei schrägem Licht ansehen; Lackkratzer sind harmlos, bei einer feinen Linie im Rahmen, die auf Druck nachgibt, lass die Finger davon')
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
      ${t(66, 180, 'Multifilament', { anchor: 'middle', bold: 1 })}${sub(66, 199, 'Viele feine Fasern', mid)}
      ${t(194, 180, 'Synthetikdarm', { anchor: 'middle', bold: 1 })}${sub(194, 199, 'Kern mit Faserhülle', mid)}
      ${t(322, 180, 'Harte Polyestersaiten', { anchor: 'middle', bold: 1 })}${sub(322, 199, 'Ein massiver Faden', mid)}
      ${sub(24, 228, 'Weich')}${P('M46 223H352', c.INK2, 2, 'marker-end="url(#gear-string-section-a)"')}${sub(376, 228, 'Hart', { anchor: 'end' })}
      ${main.map(x => P(`M${x} 250V346`, DK, 9) + P(`M${x} 250V346`, '#A9BAC6', 6.5)).join('')}
      ${cross.map((y, j) => P(`M50 ${y}H174`, DK, 9) + P(`M50 ${y}H174`, '#F3E3B4', 6.5) + main.map((x, i) => (i + j) % 2 ? P(`M${x} ${y - 9}v18`, DK, 9, 'stroke-linecap="butt"') + P(`M${x} ${y - 10}v20`, '#A9BAC6', 6.5, 'stroke-linecap="butt"') : '').join('')).join('')}
      ${t(200, 282, 'Hybridbespannung', { bold: 1 })}${t(200, 306, 'Längs hart, quer weich')}`, 'Querschnitte dreier Saiten: Multifilament aus vielen feinen Fasern, Synthetikdarm aus Kern mit Faserhülle, Polyester aus einem massiven Faden; beim Hybrid kommt die harte Saite längs, die weiche quer')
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
      ${t(66, 154, 'Neu, glatt', mid)}${t(200, 154, 'Eingekerbt', { anchor: 'middle', bold: 1, fill: c.WARN })}${t(334, 154, 'Tiefe Kerbe, fasert', { anchor: 'middle', bold: 1, fill: c.RED })}
      ${sub(20, 190, 'Längssaite wegschieben, loslassen:')}
      ${bed(100, 1)}${P('M134 266H112', c.GOOD, 3, 'marker-end="url(#gear-string-wear-a)"')}${bed(300, 0)}
      ${yes(48, 350)}${t(64, 356, 'Springt zurück', { bold: 1 })}${no(248, 350)}${t(264, 356, 'Bleibt verschoben', { bold: 1 })}${sub(264, 376, 'Saite ist müde')}`, 'Saitenverschleiß: Neue Saiten sind an den Kreuzungen glatt, dann entstehen Kerben, die tiefer werden und ausfasern; zur Seite geschoben: springt die Saite zurück, geht sie noch, bleibt sie liegen, ist sie müde')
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
      ${t(340, 28, 'Straff ziehen', { bold: 1 })}
      ${lead(58, 104, 58, 66)}${t(20, 38, 'Ganz unten ansetzen', { bold: 1 })}${sub(20, 57, 'Erst eine flache Runde')}
      ${lead(192, 146, 214, 186)}${t(196, 206, 'Jede Runde überlappt', { bold: 1 })}${sub(196, 226, 'etwa ein Drittel')}
      ${sub(394, 184, 'Basisgriffband', { anchor: 'end' })}${sub(20, 192, 'Griffende')}
      ${R(30, 262, 292, 66, 2, '#F4F1E6', DK, 1.6)}${P([0, 1, 2, 3, 4, 5, 6].map(i => `M${66 + i * 36} 328L${92 + i * 36} 262`).join(''), DK, 1.6)}${A('M334 262H402V328H322Z', '#4A5652', DK, 1.4)}${R(318, 258, 26, 74, 2, c.BLUE, DK, 1.4)}${R(14, 252, 20, 86, 6, c.INK)}
      ${lead(322, 322, 300, 352)}${t(296, 362, 'Rest schräg abschneiden, fest abkleben', { anchor: 'end', bold: 1 })}${sub(20, 386, 'Keine Falten und Wülste, verdreht sich nicht')}`, 'Overgrip wickeln: ganz unten ansetzen, eine flache Runde, dann schräg nach oben mit etwa einem Drittel Überlappung; oben schräg abschneiden und fest abkleben')
  }

  // Dampener position at the bottom of the string bed.
  F['gear-dampener'] = () => {
    const xs = [-105, -75, -45, -15, 15, 45, 75, 105].map(v => 170 + v), bottom = x => 226 - ((x - 170) / 150) ** 2 * 92; let s = ''
    ;[40, 72, 104, 136].forEach((y, j) => { const w = [146, 142, 134, 120][j]; s += P(`M${170 - w} ${y}H${170 + w}`, c.INK2, 3) })
    xs.forEach(x => { s += P(`M${x} 12V${bottom(x)}`, c.INK, 3) })
    return pic(330, `${A('M20 12C20 62 30 104 50 136H290C310 104 320 62 320 12Z', c.RED, 'none', 0, 'fill-opacity=".12"')}${s}
      ${P('M18 12C18 130 80 232 170 232S322 130 322 12', c.INK, 15)}${P('M96 214C120 262 146 290 152 330M244 214C220 262 194 290 188 330', c.INK, 15)}
      ${R(149, 146, 42, 36, 12, c.BALL, DK, 2)}${P('M155 146v36M185 146v36', DK, 2.4)}${C(170, 164, 7, 'none', DK, 2)}
      ${lead(186, 170, 276, 240)}${yes(256, 256)}${t(272, 262, 'Unter der untersten', { bold: 1 })}${t(272, 283, 'Quersaite', { bold: 1 })}${sub(272, 304, 'Zwischen den mittleren Längssaiten')}
      ${lead(130, 88, 336, 60)}${no(350, 62)}${t(338, 92, 'Kreuzungsbereich', { fill: c.RED })}${t(338, 112, 'innerhalb davon', { fill: c.RED })}${sub(338, 131, 'Verboten')}`, 'Der Dämpfer sitzt unter der untersten Quersaite zwischen den beiden mittleren Längssaiten; im Bereich der gekreuzten Saiten ist er nicht erlaubt')
  }

  // Bounce heights from a 254 cm drop. 1 cm = 1.25 px, ground at y = 344.
  F['gear-ball-bounce'] = () => {
    const G = 344, k = 1.25, Y = h => G - h * k, B = (x, y, col) => ball(x, y, 12) + (col === 'dot' ? C(x, y, 4, '#2E9B4E', DK, 0.8) : col ? A(`M${x - 12} ${y}a12 12 0 0 1 24 0Z`, col, DK, 1.2) : '')
    const col = (x, lo, hi, paint, name, tone) => `${P(`M${x - 13} ${Y(254) + 14}V${G - 10}`, c.INK2, 1.6, 'stroke-dasharray="3 5"')}${R(x - 26, Y(hi), 52, (hi - lo) * k, 3, tone, 'none', 0, 'fill-opacity=".38"')}${P(`M${x - 26} ${Y(hi)}h52M${x - 26} ${Y(lo)}h52`, c.INK, 1.4)}${P(`M${x - 13} ${G - 10}Q${x - 6} ${Y(lo) + 20} ${x} ${Y((lo + hi) / 2) + 14}`, c.INK, 2)}${B(x - 13, Y(254), paint)}${B(x, Y((lo + hi) / 2), paint)}${t(x, G + 24, name, { anchor: 'middle', bold: 1 })}${sub(x, G + 43, lo + '–' + hi, mid)}`
    const L = (d, col, w) => P(d, col, w)
    return pic(396, `${P(`M12 ${G}H390`, c.INK, 3)}
      <g>${L('M44 256L36 300L34 336', SK, 14)}${L('M56 256L62 300L64 336', SK, 14)}${L('M44 256L40 282M56 256L60 282', c.INK, 20)}${L('M34 339h-6M64 339h10', c.INK, 9)}${L('M36 182L24 220L26 252', SK, 9)}${L('M64 182L76 220L74 252', SK, 9)}${L('M37 182L30 204M63 182L70 204', c.BLUE, 13)}${A('M34 174Q50 168 66 174L64 250H36Z', c.BLUE, c.BLUE, 6)}${L('M50 160v12', SK, 11)}${C(50, 146, 15, SK)}${A('M34.500 144a15.500 15.500 0 0 1 31 0Z', c.INK)}${L('M52 143h22', c.INK, 3.5)}</g>
      ${P(`M96 ${Y(254)}H112`, c.INK2, 1.4)}${sub(16, Y(254) + 5, '254 cm')}${sub(16, Y(254) + 23, 'Loslassen')}
      ${col(136, 90, 105, '#D9432F', 'Rote Bälle', '#D9432F')}${col(206, 105, 120, '#F08A24', 'Orangener Ball', '#F08A24')}${col(276, 120, 135, 'dot', 'Grüner Ball', '#2E9B4E')}${col(346, 135, 147, '', 'Gelber Ball', '#D2D21E')}
      ${sub(16, G + 43, 'Absprung cm')}`, 'Sprunghöhe von vier Bällen aus 254 cm auf Hartplatz: Rot 90 bis 105 cm, Orange 105 bis 120, Grün 120 bis 135, Gelb 135 bis 147')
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
      ${lead(146, 172, 160, 118)}${sub(148, 92, 'Feste Seiten')}${sub(148, 110, 'halten')}
      ${lead(362, 172, 368, 118)}${sub(348, 92, 'Schuh')}${sub(348, 110, 'kippt außen')}
      ${yes(26, 256)}${t(42, 262, 'Tennisschuhe', { bold: 1 })}${sub(16, 284, 'Flache Sohle, Fuß bleibt gerade')}
      ${no(226, 256)}${t(242, 262, 'Laufschuhe', { bold: 1 })}${sub(216, 284, 'Dicke weiche Sohle, Außenseite wird gequetscht')}
      ${P('M20 304h20', c.RED, 4, 'marker-end="url(#gear-shoe-lateral-a)"')}${sub(48, 309, 'Druckrichtung des Körpers beim Sprint nach rechts und Bremsen rechts')}`, 'Bremsen mit rechts von hinten: Der Tennisschuh mit festen Seiten und flacher Sohle hält den Fuß gerade; beim Laufschuh wird die dicke weiche Sohle außen gequetscht und der Schuh kippt')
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
      ${t(52, 240, 'Hartplatz (HC)', { anchor: 'middle', bold: 1, size: 15 })}${t(150, 240, 'Sandplatz (Clay)', { anchor: 'middle', bold: 1, size: 15 })}${t(248, 240, 'Allcourt (AC)', { anchor: 'middle', bold: 1, size: 15 })}${t(346, 240, 'Rasen', { anchor: 'middle', bold: 1, size: 15 })}
      ${sub(52, 262, 'Profil je Zone', mid)}${sub(52, 280, 'verschieden', mid)}${sub(150, 262, 'Durchgehend', mid)}${sub(150, 280, 'tiefes Fischgrät', mid)}${sub(248, 262, 'Zwischen Hart-', mid)}${sub(248, 280, 'und Sandplatz', mid)}${sub(346, 262, 'Viele kleine', mid)}${sub(346, 280, 'runde Noppen', mid)}`, 'Vier Tennissohlen: Hartplatz mit je Zone verschiedenem Profil, Sand mit durchgehend tiefem Fischgrät, Allcourt dazwischen, Rasen mit vielen kleinen runden Noppen')
  }

  // Right foot inside the shoe, from above, toes to the right.
  F['gear-toe-room'] = () => {
    const foot = `${A('M0 0C0 -26 20 -32 45 -30C82 -26 112 -30 150 -42C170 -47 186 -44 194 -34L186 32C180 46 168 50 150 49C116 44 92 36 60 33C28 33 0 28 0 0Z', SK, SKD, 1.6)}${[[207, -28, 27, 15], [207, -4, 21, 9.5], [200, 13, 19, 8.5], [190, 27, 17, 8], [176, 40, 16, 8]].map(q => `<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2]}" ry="${q[3]}" fill="${SK}" stroke="${SKD}" stroke-width="1.600"/>`).join('')}${A('M150 -38C170 -42 184 -40 190 -34L182 30C176 42 164 45 150 45Z', SK)}${P('M224 -36q8 8 0 16', SKD, 1.4)}`
    const shoe = (x, y, L, w) => { const e = L, q = 'M-9 0C-9 -36 18 -42 46 -40C84 -36 112 -40 150 ' + (-52 - w) + 'C' + (e - 62) + ' ' + (-60 - w) + ' ' + e + ' -48 ' + e + ' -8C' + e + ' 30 ' + (e - 44) + ' ' + (58 + w) + ' 150 ' + (58 + w) + 'C114 54 92 46 60 43C22 43 -9 36 -9 0Z'; return A(q, c.SOFT, c.INK, 7) }
    return pic(400, `<defs>${arrow('gear-toe-room-a', c.GOOD)}${arrow('gear-toe-room-b', c.RED)}</defs>
      <g transform="translate(56 108) scale(1.12)">${shoe(0, 0, 260, 2)}${foot}
        ${R(236, -66, 19, 66, 9.5, '#F4CDB0', SKD, 1.6)}${R(239.500, -17, 12, 13, 5, '#FBE7DA', SKD, 1)}</g>
      ${lead(331, 40, 316, 24)}${t(312, 28, 'Vor den Zehen etwa eine Daumenbreite', { anchor: 'end', bold: 1 })}
      ${lead(56, 116, 40, 190)}${t(20, 208, 'Ferse sitzt, rutscht nicht')}${lead(238, 158, 246, 190)}${t(226, 208, 'Breiteste Stelle drückt den kleinen Zeh nicht')}
      <g transform="translate(56 304) scale(1.12)">${shoe(0, 0, 238, -9)}${foot}</g>
      ${A('M319 262l14-8M324 276l17-2M322 290l15 5', 'none', c.RED, 4, 'stroke-linecap="round"')}${P('M224 366l-4 14M244 364l3 14', c.RED, 4)}
      ${no(30, 240)}${t(46, 246, 'Zu kurz, zu schmal', { bold: 1, fill: c.RED })}${sub(346, 270, 'Abstoppen', {})}${sub(346, 288, 'Zehen stoßen an')}${sub(256, 384, 'Schmerz außen am kleinen Zeh')}`, 'Fuß im Schuh von oben: Passt er, bleibt vor den Zehen etwa eine Daumenbreite, die Ferse sitzt und an der breitesten Stelle drückt nichts; zu kurz stößt an den Zehen, zu schmal schmerzt am kleinen Zeh')
  }
})()
