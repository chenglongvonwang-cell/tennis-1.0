/* 底线 · figures for the injury guide: where it hurts, what to press, how to hold the exercise. */
;(function () {
  'use strict'
  const { pic, t, sub, arrow, ball, racket, c } = window.TN_FIG_KIT, F = window.TN_FIGS
  const EDGE = '#9A6544', SKIN2 = '#CF9871', BONE = '#F6ECD8', BEDGE = '#A98E68', HOT = '#D3303C'
  const n = v => Math.round(v * 10) / 10, P = p => `${n(p[0])} ${n(p[1])}`
  const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  const M = (x, y, s, o) => t(x, y, s, { bold: 1, anchor: 'middle', ...o }), U = (x, y, s, o) => sub(x, y, s, { anchor: 'middle', ...o })
  // Smooth curve through the points; closed unless `open`.
  const sp = (p, open, k = 0.17) => {
    const L = p.length, g = i => (open ? p[Math.max(0, Math.min(L - 1, i))] : p[(i + L) % L]); let d = 'M' + P(p[0])
    for (let i = 0; i < (open ? L - 1 : L); i++) { const a = g(i - 1), b = g(i), e = g(i + 1), f = g(i + 2); d += `C${P([b[0] + (e[0] - a[0]) * k, b[1] + (e[1] - a[1]) * k])} ${P([e[0] - (f[0] - b[0]) * k, e[1] - (f[1] - b[1]) * k])} ${P(e)}` }
    return d + (open ? '' : 'Z')
  }
  // Tapered limb with round ends, as a closed path.
  const limb = (a, b, w1, w2) => { const A = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, u = [Math.cos(A), Math.sin(A)], r1 = w1 / 2, r2 = w2 / 2, q = (o, r) => P([o[0] + u[0] * r, o[1] + u[1] * r]); return `M${q(a, r1)}A${n(r1)} ${n(r1)} 0 0 1 ${q(a, -r1)}L${q(b, -r2)}A${n(r2)} ${n(r2)} 0 0 1 ${q(b, r2)}Z` }
  // Several closed paths drawn as one body: every outline first, then every fill, so joints show no seams.
  const one = (ds, fill = c.SKIN, edge = EDGE, w = 2.4) => `<g stroke="${edge}" stroke-width="${w}" stroke-linejoin="round" fill="${edge}">${ds.map(d => `<path d="${d}"/>`).join('')}</g><g fill="${fill}">${ds.map(d => `<path d="${d}"/>`).join('')}</g>`
  const line = (d, col = c.INK2, w = 1.5, x = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`
  const bone = (d, x = '') => `<path d="${d}" fill="${BONE}" stroke="${BEDGE}" stroke-width="1.5" stroke-linejoin="round" ${x}/>`
  const arc = (d, id, col = c.ACC, w = 3.5) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#${id})"/>`
  const hot = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="${HOT}" fill-opacity=".25"/><circle cx="${x}" cy="${y}" r="${r}" fill="${HOT}" stroke="#fff" stroke-width="1.500"/>`
  const num = (x, y, s) => `<circle cx="${x}" cy="${y}" r="10" fill="${HOT}"/>${t(x, y + 5, s, { size: 14, bold: 1, anchor: 'middle', fill: '#fff' })}`
  const wire = d => line(d, c.PANEL, 4) + line(d, c.INK, 1.4)
  const lead = (x1, y1, x2, y2) => wire(`M${x1} ${y1}L${x2} ${y2}`) + `<circle cx="${x1}" cy="${y1}" r="3" fill="${c.INK}" stroke="${c.PANEL}" stroke-width="1.200"/>`
  const floor = (a, b, y) => line(`M${a} ${y}H${b}`, c.LINE, 3)
  // Head with a cap. v: 'f' front, 's' side facing right, 'l' side facing left.
  const head = (x, y, r, v = 'f', o = {}) => `<g transform="translate(${x} ${y}) rotate(${o.a || 0}) scale(${v === 'l' ? -r / 12 : r / 12} ${r / 12})"><circle r="12" fill="${c.SKIN}" stroke="${EDGE}" stroke-width="1"/>${v === 'f'
    ? `<path d="M-12.600-1.500a12.600 12.600 0 0 1 25.200 0q-12.600 5.500-25.200 0Z" fill="${c.INK}"/>${o.shut ? `<path d="M-6.500 4.500q2.300 1.800 4.600 0M1.900 4.500q2.300 1.800 4.600 0" fill="none" stroke="${c.DARK}" stroke-width="1.300" stroke-linecap="round"/>` : `<circle cx="-4.200" cy="4.300" r="1.300" fill="${c.DARK}"/><circle cx="4.200" cy="4.300" r="1.300" fill="${c.DARK}"/>`}`
    : `<path d="M11 1.500q3.600 2.500.4 3.600Z" fill="${c.SKIN}" stroke="${EDGE}" stroke-width=".8"/><path d="M-12.600 0a12.600 12.600 0 0 1 25.200-1.500H20" fill="${c.INK}"/><path d="M4-1.500H20" stroke="${c.INK}" stroke-width="3" stroke-linecap="round"/><circle cx="7.500" cy="2.800" r="1.300" fill="${c.DARK}"/><path d="M-3 1.500q-3 2 0 4.500" fill="none" stroke="${EDGE}" stroke-width="1.200"/>`}</g>`
  const shoe = (a, dx, s = 1) => `<path d="${limb([a[0] - Math.sign(dx || 1) * 1.500 * s, a[1] + 4 * s], [a[0] + dx * s, a[1] + 5 * s], 13 * s, 10 * s)}" fill="${c.INK}"/>`
  const leg = (h, k, a, dx, s = 1, col = c.SKIN) => one([limb(k, a, 14 * s, 9.500 * s), limb(h, k, 19 * s, 13 * s)], col) + `<path d="${limb(h, mid(h, k, 0.55), 23 * s, 21 * s)}" fill="${c.INK}"/>` + shoe(a, dx, s)
  const arm = (h, e, w, s = 1, col = c.SKIN) => one([limb(h, e, 13 * s, 10.500 * s), limb(e, w, 10.500 * s, 8 * s), limb(w, [w[0] + 0.1, w[1]], 11.500 * s, 11.500 * s)], col) + `<path d="${limb(h, mid(h, e, 0.5), 16 * s, 15 * s)}" fill="${c.BLUE}"/>`

  F['hurt-light-curve'] = () => {
    const X = [62, 160, 262, 362], Y = v => 232 - v * 21, id = 'hurt-light-curve-a'
    const cur = (v, col, w = 4) => line(sp(v.map((q, i) => [X[i], Y(q)]), 1, 0.13), col, w) + v.map((q, i) => (i ? `<circle cx="${X[i]}" cy="${Y(q)}" r="5.500" fill="${col}" stroke="${c.PANEL}" stroke-width="2"/>` : '')).join('')
    const band = (a, b, col) => `<rect x="132" y="${Y(b)}" width="56" height="${Y(a) - Y(b)}" fill="${col}" fill-opacity=".2"/>`
    return pic(330, `<defs>${arrow(id, c.INK2)}</defs>
      ${band(0, 3.5, c.GOOD)}${band(3.5, 5.5, c.WARN)}${band(5.5, 10, c.RED)}
      ${line(`M34 ${Y(0)}V14`, c.INK2, 1.5, `marker-end="url(#${id})"`)}${line(`M34 ${Y(0)}H390`)}
      ${line(`M34 ${Y(0.6)}H386`, c.INK2, 1.5, 'stroke-dasharray="4 5"')}
      ${sub(42, 24, 'Schmerz')}
      ${cur([0.6, 7, 6, 7.4], c.RED)}${cur([0.6, 4.5, 3.1, 2.1], c.WARN)}${line(`${sp([[X[0], Y(0.6)], [X[1], Y(2.5)], [X[2], Y(0.6)]], 1, 0.15)}H${X[3]}`, c.GOOD, 4)}${[2.5, 0.6, 0.6].map((q, i) => `<circle cx="${X[i + 1]}" cy="${Y(q)}" r="5.500" fill="${c.GOOD}" stroke="${c.PANEL}" stroke-width="2"/>`).join('')}
      ${M(160, Y(8.6), 'Ab 6', { fill: c.RED, size: 14 })}${M(210, Y(4.7), '4–5', { fill: c.WARN, size: 14, anchor: 'start' })}${M(196, Y(2.3), '0–3', { fill: c.GOOD, size: 14, anchor: 'start' })}
      ${M(388, Y(8.4), 'Rot: deutlich schlimmer', { fill: c.RED, anchor: 'end' })}${M(388, Y(3.5), 'Gelb: noch etwas schlimmer', { fill: c.WARN, anchor: 'end' })}${M(388, Y(1.1), 'Grün: wie vorher', { fill: c.GOOD, anchor: 'end' })}
      ${racket(146, 290, 40, 48)}${ball(178, 268, 6)}
      <circle cx="262" cy="268" r="15" fill="${c.PANEL}" stroke="${c.INK}" stroke-width="3"/>${line('M262 259V268H269', c.INK, 2.5)}
      <circle cx="362" cy="268" r="9" fill="${c.WARN}"/>${line([0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180; return `M${n(362 + 13 * Math.cos(r))} ${n(268 + 13 * Math.sin(r))}L${n(362 + 18 * Math.cos(r))} ${n(268 + 18 * Math.sin(r))}` }).join(''), c.WARN, 2.5)}
      ${U(66, 314, 'Vor dem Spielen')}${U(160, 314, 'Beim Spielen')}${U(262, 314, '2 Stunden später')}${U(358, 314, 'Nächster Morgen')}`, 'Drei Beispielkurven: Grün ist nach zwei Stunden wie vorher, Gelb am nächsten Morgen noch etwas stärker, Rot am nächsten Tag deutlich schlimmer')
  }

  F['hurt-elbow-test'] = () => {
    const id = 'hurt-elbow-test-a', S = [104, 142], E = [200, 148], W = [282, 152]
    return pic(290, `<defs>${arrow(id, c.ACC)}</defs>
      ${one([limb([122, 140], [212, 92], 30, 24), limb([212, 92], [292, 124], 24, 17)], SKIN2)}<path d="${limb([118, 142], [164, 117], 38, 33)}" fill="${c.BLUE}"/>
      ${one([limb([98, 92], [92, 130], 26, 30)])}
      <path d="${sp([[66, 128], [92, 118], [122, 122], [138, 150], [138, 200], [134, 262], [134, 292], [56, 292], [54, 262], [50, 200], [50, 156]])}" fill="${c.BLUE}"/>
      ${head(102, 66, 31, 's')}
      ${one([limb(S, E, 34, 27), limb([192, 148], W, 30, 19), sp([[280, 142], [300, 137], [318, 140], [325, 152], [322, 166], [306, 173], [284, 166]])])}
      <path d="${limb(S, [152, 145], 42, 38)}" fill="${c.BLUE}"/>${line('M88 170Q110 178 134 166', c.INK, 1.5, 'stroke-opacity=".35"')}
      ${line('M304 172Q300 162 306 154M312 170Q308 161 313 153M320 166Q316 159 320 151M296 160Q306 166 316 160', EDGE, 1.6)}
      ${one([sp([[282, 116], [300, 114], [322, 122], [331, 134], [328, 142], [318, 140], [300, 137], [284, 134]])], SKIN2)}${line('M312 124Q320 130 322 139M304 121Q312 128 313 138', EDGE, 1.4)}
      ${hot(204, 148)}
      ${arc('M306 62V104', id)}${arc('M306 222V184', id)}
      ${M(306, 50, 'Andere Hand drückt runter')}${M(306, 246, 'Schmerzhand hält dagegen')}${sub(306, 266, 'Faust, Handfläche unten', { anchor: 'middle' })}
      ${lead(204, 160, 204, 210)}${M(196, 230, 'Tut es hier weh?')}`, 'Den schmerzenden rechten Arm nach vorn strecken, Faust, Handfläche nach unten; mit links auf den Handrücken drücken, rechts dagegenhalten und auf Schmerz außen am Ellbogen achten')
  }

  F['hurt-elbow-sides'] = () => pic(404, `
      <path d="M262 0V84C270 130 268 190 262 250C256 310 254 350 254 404H400V0Z" fill="${c.SOFT}"/>${line('M264 46C270 130 268 190 262 250C256 310 254 350 254 404', c.INK2, 1.5)}
      ${one([sp([[196, -30], [250, -20], [262, 40], [252, 100], [246, 142], [250, 168], [240, 212], [216, 262], [206, 292], [206, 304], [168, 298], [168, 284], [170, 250], [168, 206], [180, 168], [190, 140], [186, 90], [184, 30]]),
        sp([[170, 288], [206, 292], [214, 314], [208, 342], [186, 346], [164, 340], [160, 316]]), limb([169, 308], [146, 336], 21, 15), limb([146, 336], [136, 354], 15, 11),
        limb([170, 336], [164, 382], 13, 10), limb([182, 340], [179, 391], 13, 10), limb([194, 340], [194, 387], 13, 10), limb([205, 334], [208, 372], 12, 9)])}
      <path d="M150-20H280L264 46Q222 60 178 42Z" fill="${c.BLUE}"/>
      <path d="${sp([[184, 154], [174, 182], [170, 214], [175, 256], [183, 222], [191, 186]])}" fill="${EDGE}" fill-opacity=".28"/><path d="${sp([[246, 160], [243, 190], [228, 228], [207, 266], [213, 222], [227, 184]])}" fill="${EDGE}" fill-opacity=".28"/>
      ${line('M196 168Q218 178 240 166M172 296Q188 302 204 298', EDGE, 1.6)}${line('M168 330Q184 324 184 304M172 338Q190 328 210 326M176 344V338M188 346V340M200 344V338', EDGE, 1.3)}
      ${hot(188, 154)}${hot(245, 152)}
      ${lead(174, 154, 138, 154)}${M(72, 128, 'Ellbogen außen')}${U(72, 150, 'Daumenseite')}${M(72, 176, 'Tennisarm schmerzt hier', { fill: c.RED })}
      ${lead(259, 152, 282, 152)}${M(334, 128, 'Ellbogen innen')}${U(334, 150, 'Körpernahe Seite')}${M(334, 176, 'Golferarm', { fill: c.RED })}${M(334, 197, 'schmerzt hier', { fill: c.RED })}
      ${sub(14, 24, 'Rechter Arm')}${sub(14, 44, 'Von vorn, Handfläche vorn')}${U(334, 330, 'Körper')}`, 'Rechter Arm von vorn, Handfläche nach vorn: außen am Ellbogen (Daumenseite) schmerzt der Tennisarm, innen (körpernah) der Golferarm')

  F['hurt-wrist-spots'] = () => {
    const f = [[[158, 150], [136, 88], [126, 48], 22], [[182, 138], [176, 66], [174, 18], 24], [[208, 138], [212, 62], [214, 10], 25], [[232, 146], [246, 78], [252, 32], 24]]
    return pic(380, `${one([sp([[146, 150], [168, 134], [208, 128], [240, 138], [252, 170], [250, 206], [240, 238], [236, 262], [242, 300], [250, 360], [250, 420], [150, 420], [150, 360], [156, 300], [160, 262], [150, 226], [142, 184]]),
      ...f.flatMap(q => [limb(q[0], q[1], q[3], q[3] - 2), limb(q[1], q[2], q[3] - 2, q[3] - 5)]), limb([236, 222], [282, 172], 34, 25), limb([282, 172], [312, 134], 25, 19)])}
      ${f.map(q => `<path d="${limb(mid(q[1], q[2], 0.86), q[2], 11, 12)}" fill="#F3CDB2" stroke="${EDGE}" stroke-width="1"/>` + line(`M${P([q[1][0] - 6, q[1][1] + 1])}q6 3 12 0`, EDGE, 1.3)).join('')}<path d="${limb([305, 143], [312, 134], 11, 11)}" fill="#F3CDB2" stroke="${EDGE}" stroke-width="1"/>
      ${line('M150 165Q170 150 162 146M194 146V158M220 148V160', EDGE, 1.2)}
      <circle cx="170" cy="280" r="12" fill="#F0C5A6" stroke="${EDGE}" stroke-width="1.300"/>
      ${line('M172 372C168 330 163 300 163 276C163 256 160 240 158 218', '#FFF6E6', 6)}${line('M172 372C168 330 163 300 163 276C163 256 160 240 158 218', EDGE, 1.2, 'stroke-dasharray="3 4"')}
      <ellipse cx="186" cy="256" rx="14" ry="7" fill="${HOT}" fill-opacity=".55" stroke="${HOT}" stroke-width="1.500" stroke-dasharray="3 2"/>
      ${line('M238 262Q250 236 270 206M226 262Q240 230 262 194', EDGE, 1.4)}<path d="${sp([[232, 254], [244, 226], [250, 224], [246, 242], [239, 258]])}" fill="${EDGE}" fill-opacity=".4"/>
      ${hot(163, 262, 6)}${hot(240, 243, 6)}
      ${lead(152, 262, 112, 240)}${M(62, 206, 'Kleinfingerseite')}${M(62, 226, 'zum Handrücken', {})}${U(62, 246, 'ECU-Sehne')}
      ${lead(188, 257, 112, 310)}${M(62, 300, 'Kleinfingerseite')}${M(62, 320, 'Tief im Gelenk')}${U(62, 340, 'TFCC')}
      ${lead(251, 243, 292, 258)}${M(340, 254, 'Daumenseite')}${M(340, 274, 'Kleine Grube')}${U(340, 294, 'Gestürzt und druckempfindlich')}${U(340, 312, 'Wie Bruch behandeln')}
      ${sub(14, 24, 'Linke Hand')}${sub(14, 44, 'Handrücken')}`, 'Rücken der linken Hand: auf der Kleinfingerseite zum Handrücken liegt die ECU-Sehne, dort tief im Gelenk der TFCC, auf der Daumenseite entsteht beim Daumenheben eine kleine Grube')
  }

  F['hurt-shoulder-band'] = () => {
    const id = 'hurt-shoulder-band-a', Z = '#C9A227'
    // Left: seen from the front, so the right arm is on the left of the picture. Right: the same moment from above.
    return pic(330, `<defs>${arrow(id, c.ACC)}</defs>
      ${line('M182 66V282', c.INK2, 6)}${floor(14, 192, 284)}
      ${leg([80, 186], [76, 228], [74, 270], -6)}${leg([106, 186], [110, 228], [112, 270], 6)}
      <path d="${limb([93, 88], [93, 108], 14, 16)}" fill="${c.SKIN}"/>${head(93, 78, 17)}
      <path d="${sp([[66, 110], [93, 104], [120, 110], [118, 146], [112, 188], [74, 188], [68, 146]])}" fill="${c.BLUE}" stroke="${c.BLUE}" stroke-width="4"/>
      ${arm([122, 116], [132, 148], [130, 182])}
      ${line('M182 157C150 160 110 160 88 164', Z, 4, 'stroke-dasharray="6 5"')}<g opacity=".6">${one([limb([60, 153], [88, 164], 11, 9)])}</g>
      ${line('M182 157C130 170 70 174 30 158', Z, 4)}
      ${arm([64, 116], [58, 152], [28, 158])}
      ${arc('M84 184Q58 200 34 178', id)}
      ${U(100, 24, 'Von vorn')}${M(100, 308, 'Ellbogen an der Seite')}
      <g>${line('M382 120V120', c.INK2, 14)}
      <ellipse cx="298" cy="120" rx="56" ry="25" fill="${c.BLUE}"/>
      ${line('M382 126C350 150 320 172 288 178', Z, 4, 'stroke-dasharray="6 5"')}<g opacity=".6">${one([limb([248, 134], [286, 178], 15, 11)])}</g>
      ${line('M382 126C330 178 262 200 222 186', Z, 4)}
      ${one([limb([248, 122], [248, 134], 22, 18), limb([248, 134], [222, 184], 16, 12), limb([222, 186], [222.1, 186], 15, 15)])}<path d="${limb([250, 118], [249, 126], 27, 25)}" fill="${c.BLUE}"/>
      ${one([limb([346, 122], [348, 138], 20, 17)])}<path d="${limb([344, 118], [346, 128], 27, 25)}" fill="${c.BLUE}"/>
      <path d="M294 134L298 146L302 134Z" fill="${c.SKIN}" stroke="${EDGE}" stroke-width="1.200"/><path d="M279 122Q278 152 298 154Q318 152 317 122Z" fill="${c.INK}" stroke="${c.PANEL}" stroke-width="1.500"/><circle cx="298" cy="116" r="20" fill="${c.INK}" stroke="${c.PANEL}" stroke-width="1.500"/><path d="M298 96V136M280 107Q298 118 316 107" fill="none" stroke="${c.PANEL}" stroke-width="1" stroke-opacity=".6"/><circle cx="298" cy="114" r="2.500" fill="${c.PANEL}"/>
      ${arc('M282 202Q254 220 226 206', id)}</g>
      ${U(298, 24, 'Blick von oben')}${sub(206, 214, 'Rechte Hand', { anchor: 'middle' })}${M(298, 250, 'Hand nach außen')}${sub(28, 142, 'Rechte Hand', { anchor: 'middle' })}${U(298, 272, 'dann langsam zurück')}
      ${lead(382, 112, 366, 72)}${U(344, 64, 'Bandbefestigung')}`, 'Außenrotation rechts mit Band, von vorn und oben: Der Ellbogen bleibt an der Seite, nur die Hand zieht vom Bauch nach außen und geht langsam zurück')
  }

  // Right foot from its outer side: toes to the right. Coordinates start 30 px in so that the ruler fits.
  const footOuter = [[126, -14], [132, 40], [132, 80], [126, 112], [114, 140], [114, 166], [126, 180], [170, 182], [230, 180], [290, 183], [340, 184], [362, 178], [361, 164], [340, 154], [300, 144], [254, 126], [214, 104], [190, 80], [183, 44], [186, -14]]
  const footInner = [[126, -14], [132, 40], [132, 80], [126, 112], [114, 140], [114, 166], [126, 180], [160, 181], [200, 170], [240, 166], [276, 176], [306, 184], [344, 184], [366, 178], [368, 162], [350, 150], [310, 144], [262, 126], [218, 102], [192, 78], [183, 44], [186, -14]]
  F['hurt-ankle-press'] = () => {
    const mir = s => `<g transform="translate(400 0) scale(-1 1)">${s}</g>`
    const zone = d => line(d, HOT, 9, 'stroke-opacity=".75"')
    const outer = `${one([sp(footOuter)])}
      ${bone(sp([[157, -14], [160, 60], [156, 90], [160, 102], [184, 100], [186, 84], [178, 50], [176, -14]]))}
      ${bone(sp([[160, 104], [172, 100], [190, 104], [206, 116], [200, 126], [182, 128], [164, 122]]))}
      ${bone(sp([[122, 142], [140, 132], [164, 128], [184, 132], [200, 142], [196, 156], [170, 160], [146, 170], [126, 170], [118, 158]]))}
      ${bone(sp([[204, 118], [214, 118], [218, 130], [212, 138], [204, 132]]))}${bone(sp([[200, 142], [216, 140], [226, 150], [222, 162], [204, 160]]))}${bone(sp([[218, 124], [238, 128], [246, 142], [230, 148], [218, 138]]))}
      ${bone(limb([246, 140], [314, 160], 9, 9))}${bone(limb([240, 150], [312, 167], 9, 9))}${bone(limb([324, 163], [350, 170], 8, 7))}
      ${bone(sp([[216, 166], [224, 158], [238, 158], [262, 164], [296, 168], [304, 174], [296, 178], [262, 172], [236, 172], [224, 172]]))}${bone(limb([312, 175], [330, 177], 7, 6))}
      ${bone(sp([[138, -14], [142, 40], [142, 78], [136, 98], [140, 114], [148, 122], [157, 112], [158, 94], [152, 74], [150, 40], [149, -14]]))}`
    const inner = `${one([sp(footInner)])}<path d="M350 152Q364 154 368 163L352 160Z" fill="#F3CDB2" stroke="${EDGE}" stroke-width="1"/>
      ${bone(sp([[122, 142], [140, 132], [162, 130], [184, 134], [190, 144], [170, 158], [146, 170], [126, 170], [118, 158]]))}
      ${bone(sp([[150, 108], [170, 98], [192, 102], [212, 116], [210, 130], [188, 132], [166, 128]]))}
      ${bone(sp([[212, 118], [224, 120], [228, 134], [222, 144], [210, 138]]))}
      ${bone(sp([[230, 124], [254, 130], [262, 144], [250, 154], [230, 146]]))}
      ${bone(sp([[262, 134], [276, 138], [306, 150], [318, 152], [320, 166], [306, 170], [288, 162], [264, 152]]))}${bone(limb([328, 163], [342, 166], 13, 11))}${bone(limb([352, 169], [360, 171], 9, 8))}
      ${bone(sp([[142, -14], [146, 40], [142, 78], [140, 96], [144, 110], [154, 116], [164, 108], [184, 100], [186, 82], [178, 44], [176, -14]]))}`
    return pic(432, `<g>${outer}${zone('M148 122Q138 112 137 98Q143 82 143 62')}${hot(222, 165, 7)}
      ${line('M112 62H104V122H112', c.INK, 1.8)}${t(98, 97, '6 cm', { size: 14, anchor: 'end' })}
      ${M(292, 24, 'Rechter Fuß · außen', { fill: c.INK2 })}
      ${num(224, 56, '1')}${t(240, 62, 'Außenknöchel: Spitze, Hinterkante')}${wire('M213 58L152 118')}
      ${num(270, 92, '2')}${t(286, 98, 'Außenkante Mitte')}${wire('M264 101L226 156')}${sub(286, 118, 'Knochenvorsprung')}</g>
      <g transform="translate(0 232)">${mir(`${inner}${zone('M154 116Q143 110 141 96Q144 80 146 56')}${hot(219, 133, 7)}`)}
      ${line('M288 56H296V116H288', c.INK, 1.8)}${t(302, 91, '6 cm', { size: 14 })}
      ${M(108, 24, 'Rechter Fuß · innen', { fill: c.INK2 })}
      ${num(24, 56, '3')}${t(40, 62, 'Innenknöchel: Spitze, Hinterkante')}${wire('M176 62L244 113')}
      ${num(24, 92, '4')}${t(40, 98, 'Über dem Fußgewölbe')}${wire('M136 98L172 126')}${sub(40, 118, 'Knochenvorsprung')}</g>`, 'Rechter Fuß von außen und innen, vier Knochenstellen: Außenknöchel, Mitte der Außenkante, Innenknöchel, über dem Fußgewölbe; die Knöchel ab der Spitze 6 cm entlang der Hinterkante abtasten')
  }

  F['hurt-ankle-balance'] = () => {
    const sock = (a, b) => `<path d="${limb(mid(a, b, 0.72), b, 13, 13)}" fill="${c.ACC}"/>`
    const torso = (x, y) => `<path d="${sp([[x - 21, y], [x, y - 5], [x + 21, y], [x + 18, y + 34], [x + 14, y + 66], [x - 14, y + 66], [x - 18, y + 34]])}" fill="${c.BLUE}" stroke="${c.BLUE}" stroke-width="4"/>`
    const f = (x, shut) => { const a = [x - 6, 248], k = [x - 6, 208]; return `${leg([x + 10, 164], [x + 19, 193], [x + 15, 218], 4)}${leg([x - 8, 164], k, a, -4)}${sock(k, a)}${shoe(a, -4)}<path d="${limb([x, 72], [x, 92], 13, 15)}" fill="${c.SKIN}"/>${head(x, 60, 16, 'f', { shut })}${torso(x, 98)}` }
    return pic(344, `${floor(10, 390, 262)}
      ${line('M14 40V262', c.INK2, 8)}${f(74)}${arm([50, 102], [36, 130], [27, 108])}${arm([98, 102], [116, 128], [130, 148])}
      ${line('M262 40V262', c.INK2, 8)}
      ${leg([184, 164], [202, 198], [178, 226], 11, 1, SKIN2)}${leg([184, 164], [189, 207], [184, 248], 12)}${sock([189, 207], [184, 248])}${shoe([184, 248], 12)}
      <path d="${limb([183, 74], [181, 94], 13, 16)}" fill="${c.SKIN}"/>${head(185, 60, 16, 's')}${arm([184, 106], [200, 130], [221, 116], 1, SKIN2)}<path d="${limb([182, 106], [184, 158], 32, 28)}" fill="${c.BLUE}"/>${arm([182, 106], [196, 134], [219, 124])}
      ${line('M230 110Q246 92 256 88M254 98Q246 106 236 114', c.INK2, 1.6, 'stroke-dasharray="4 4"')}${ball(240, 96, 7)}
      ${`<g transform="translate(249 0)">${f(74, 1)}${arm([50, 102], [36, 130], [26, 112])}${arm([98, 102], [114, 128], [126, 150])}</g>`}
      ${M(72, 288, 'Hand griffbereit')}${U(72, 310, '30 Sekunden, 3-mal')}
      ${M(200, 288, 'Erst sicher, dann Ball')}${U(200, 310, 'Wandfangen')}
      ${M(328, 288, 'Augen zu erst zuletzt')}${U(328, 310, 'Nicht ab 60, bei Schwindel')}${U(328, 328, 'oder nach Stürzen')}${sub(28, 24, 'Grüne Socke = verletzter Fuß')}`, 'Einbeinstand in drei Schritten: auf dem verletzten Fuß an der Wand stehen; wenn sicher, Ball gegen die Wand werfen und fangen; erst zuletzt an der Wand die Augen schließen')
  }

  F['hurt-knee-where'] = () => {
    const id = 'hurt-knee-where-c', AM = '#E08A1E', area = d => `<path d="${d}" fill="${AM}" fill-opacity=".5" stroke="${AM}" stroke-width="1.500" stroke-dasharray="4 3"/>`
    return pic(388, `<defs><clipPath id="${id}1"><rect x="8" y="32" width="164" height="236" rx="10"/></clipPath><clipPath id="${id}2"><rect x="180" y="32" width="212" height="236" rx="10"/></clipPath></defs>
      <g clip-path="url(#${id}1)"><rect x="8" y="32" width="164" height="236" fill="${c.SOFT}"/><g transform="translate(-20 38)">
      ${one([sp([[50, -60], [58, 0], [68, 50], [72, 90], [69, 124], [72, 150], [66, 190], [72, 300], [142, 300], [156, 190], [148, 150], [150, 124], [148, 90], [156, 40], [168, -60]])])}
      ${line('M80 84Q84 104 78 124M140 84Q136 104 142 124', EDGE, 1.5)}
      ${area(sp([[110, 66], [138, 78], [144, 106], [134, 132], [110, 140], [86, 132], [76, 106], [82, 78]]))}
      <path d="M101 126L104 172Q110 178 116 172L119 126Z" fill="#EBD3BB" stroke="${BEDGE}" stroke-width="1.300"/>${bone(sp([[110, 82], [128, 90], [130, 108], [120, 124], [110, 130], [100, 124], [90, 108], [92, 90]]))}${hot(110, 139, 6)}</g></g>
      <g clip-path="url(#${id}2)"><rect x="180" y="32" width="212" height="236" fill="${c.SOFT}"/><g transform="translate(6 38)">
      ${one([sp([[140, 26], [200, 28], [260, 28], [312, 36], [346, 56], [360, 84], [355, 116], [342, 146], [336, 190], [326, 260], [320, 340], [262, 340], [250, 250], [254, 186], [270, 148], [256, 132], [220, 130], [140, 134]])])}
      ${bone(sp([[140, 64], [260, 65], [302, 60], [326, 68], [335, 86], [328, 106], [308, 112], [296, 100], [260, 88], [140, 88]]))}
      ${bone(sp([[284, 122], [300, 118], [326, 116], [330, 128], [322, 146], [310, 180], [300, 340], [276, 340], [286, 180], [281, 140]]))}
      ${area(sp([[322, 44], [350, 54], [366, 80], [360, 112], [346, 116], [336, 88], [324, 64]]))}
      <path d="M352 100Q344 124 322 146L317 140Q334 122 341 100Z" fill="#EBD3BB" stroke="${BEDGE}" stroke-width="1.300"/>${bone(sp([[336, 64], [348, 70], [356, 88], [351, 102], [342, 98], [339, 82]]))}${hot(345, 112, 6)}</g></g>
      ${U(90, 22, 'Rechtes Knie, von vorn')}${U(286, 22, 'Rechtes Knie gebeugt, außen')}
      <path d="${sp([[22, 296], [30, 286], [42, 290], [44, 302], [34, 310], [24, 306]])}" fill="${AM}" fill-opacity=".5" stroke="${AM}" stroke-width="1.500" stroke-dasharray="4 3"/>${t(56, 303, 'Dumpfer Schmerz vorn am Knie', { bold: 1 })}${sub(56, 323, 'Mehr bei Treppen, Hocken, langem Sitzen')}
      ${hot(33, 348, 6)}${t(56, 353, 'Spitzer Punkt unter der Kniescheibe', { bold: 1 })}${sub(56, 373, 'Bei Aufschlag, Stopps, Sprüngen')}`, 'Rechtes Knie von vorn und seitlich: Die orange Fläche zeigt den dumpfen Schmerz vorn, der rote Punkt den spitzen Schmerz direkt unter der Kniescheibe')
  }

  // Left leg from behind: the inner side is on the right of the picture.
  F['hurt-calf-where'] = () => {
    const mir = s => `<g transform="translate(192 0) scale(-1 1)">${s}</g>`
    return pic(400, `${mir(`
      ${one([sp([[62, -30], [66, 24], [52, 70], [46, 120], [54, 176], [70, 236], [76, 290], [70, 322], [74, 350], [97, 362], [121, 352], [125, 326], [119, 292], [126, 236], [142, 176], [146, 120], [138, 70], [128, 24], [134, -30]])])}
      <path d="${sp([[84, 42], [94, 60], [96, 110], [94, 158], [82, 170], [62, 148], [54, 110], [62, 66]])}" fill="#C4685A" fill-opacity=".85"/><path d="${sp([[108, 42], [100, 60], [100, 110], [102, 144], [114, 154], [130, 134], [138, 104], [130, 66]])}" fill="#C4685A" fill-opacity=".5"/>
      <path d="M72 176Q97 158 124 162Q114 210 105 256L108 322Q97 330 87 322L91 256Q86 206 72 176Z" fill="${BONE}" stroke="${BEDGE}" stroke-width="1.300"/>
      ${line('M66 28Q96 40 128 28M72 296Q68 304 70 312M124 300Q128 308 125 316', EDGE, 1.4)}`)}
      ${hot(122, 116, 7)}${hot(96, 276, 7)}
      ${U(22, 124, 'Außen')}${U(172, 168, 'Innen')}
      ${lead(136, 113, 204, 78)}${t(212, 76, 'Wadenzerrung', { bold: 1 })}${sub(212, 98, 'Oft oben innen')}${sub(212, 118, 'Wie vom Ball getroffen')}
      ${lead(110, 274, 204, 246)}${t(212, 244, 'Achillessehnenriss', { bold: 1 })}${sub(212, 266, 'Über der Ferse')}${sub(212, 286, 'Wie ein Tritt, Zehenstand unmöglich')}${t(212, 312, 'Noch heute Notaufnahme', { bold: 1, fill: c.RED })}
      ${U(96, 388, 'Linke Wade, von hinten')}`, 'Linke Wade von hinten: Zerrungen sitzen oft oben innen; ein Achillessehnenriss liegt über der Ferse, fühlt sich wie ein Tritt an, Zehenstand geht nicht – noch am selben Tag in die Notaufnahme')
  }

  // Slow Achilles pain: the two zones, 13 units per centimetre, measured up from the heel bone.
  F['hurt-achilles-zones'] = () => pic(244, `<g transform="translate(-116 -146)">
      ${one([sp([[300, 100], [294, 176], [288, 226], [284, 270], [274, 306], [270, 340], [282, 358], [330, 360], [370, 352], [420, 354], [470, 360], [504, 356], [506, 340], [470, 320], [420, 298], [384, 272], [368, 236], [370, 176], [374, 100]])])}
      ${bone(sp([[284, 318], [306, 312], [334, 308], [366, 316], [380, 330], [352, 344], [306, 350], [288, 342]]))}${bone(sp([[322, 300], [324, 286], [346, 280], [368, 290], [378, 304], [350, 308]]))}${bone(sp([[330, 100], [330, 230], [322, 268], [326, 284], [346, 276], [364, 280], [358, 250], [356, 100]]))}
      ${bone(sp([[384, 300], [402, 308], [408, 326], [396, 336], [386, 326]]))}${bone(limb([418, 322], [462, 340], 16, 11))}${bone(limb([474, 346], [494, 349], 10, 8))}
      <path d="M300 100L293 232L287 284L283 316Q286 330 292 326L298 284L304 232L313 100Z" fill="${BONE}" stroke="${BEDGE}" stroke-width="1.300"/>
      ${line('M300 224L292 288', '#E08A1E', 9, 'style="stroke-linecap:butt"')}${line('M292 291L288 316', HOT, 9, 'style="stroke-linecap:butt"')}
      ${line('M270 222H262V287H270M266 292H258V318H266', c.INK, 1.8)}</g>
      ${M(136, 98, '2–7 cm', { anchor: 'end' })}${sub(136, 119, 'An der Stufe okay', { anchor: 'end' })}
      ${M(136, 158, 'Unter 2 cm', { anchor: 'end' })}${sub(136, 179, 'Eben, nicht absenken', { anchor: 'end' })}
      ${M(282, 40, 'Achillessehne, seitlich', { anchor: 'start', size: 15 })}${sub(282, 62, 'Vom Fersenbein aufwärts messen')}${U(218, 236, 'Fersenbein')}${wire('M218 222V194')}`, 'Achillessehne von der Seite, vom Fersenbein aufwärts: Bei Schmerz auf 2 bis 7 cm Wadenheben an der Stufe; bei Schmerz innerhalb 2 cm erst eben üben, Ferse nicht absenken')

  F['hurt-toe-bump'] = () => {
    const id = 'hurt-toe-bump-a', foot = [[120, -40], [128, 40], [132, 80], [126, 112], [114, 140], [114, 166], [126, 180], [160, 181], [200, 175], [240, 174], [276, 179], [306, 184], [344, 184], [366, 178], [368, 162], [350, 150], [310, 144], [262, 126], [218, 102], [192, 78], [186, 40], [190, -40]]
    const shoe2 = (y, dx, bad) => `<clipPath id="${id}c${bad}"><rect x="0" y="0" width="400" height="190"/></clipPath><g transform="translate(0 ${y})"><g clip-path="url(#${id}c${bad})">
      <path d="M62 48Q56 90 58 152H342Q350 128 326 112Q296 108 262 ${bad ? 94 : 110}L${bad ? '222 74L160 32L138 40' : '252 107L207 90L166 67L138 42L128 34'}Q100 74 62 48Z" fill="${c.SOFT}" stroke="${c.INK}" stroke-width="5" stroke-linejoin="round"/>
      <g transform="translate(${dx} -24) scale(.95)">${one([sp(foot)])}<path d="M350 151Q365 153 368 164L351 161Z" fill="${bad ? '#4A2333' : '#F3CDB2'}" stroke="${EDGE}" stroke-width="1"/>${line('M336 172Q344 168 342 160', EDGE, 1.3)}</g>
      ${(bad ? [[164, 30], [186, 44], [208, 58]] : [[150, 52], [172, 69], [196, 84]]).map(p => bad ? line(`M${p[0]} ${p[1]}q18-10 22 4q0 12-14 18`, c.ACC, 4) : line(`M${p[0]} ${p[1]}q4 14 -8 30`, c.ACC, 5.5)).join('')}
      <path d="M50 150H348Q360 152 356 166Q352 174 336 174H64Q48 174 50 150Z" fill="${c.INK}"/>${line('M58 162H350', c.SOFT, 1.5, 'stroke-opacity=".6"')}</g>`
    return pic(400, `<defs>${arrow(id, c.RED)}${arrow(id + 'g', c.GOOD)}</defs>
      ${shoe2(4, -16, 1)}${arc('M190 124H268', id, c.RED, 4)}${line('M350 112L362 104M354 126H368M350 140L362 146', c.RED, 3)}
      ${M(296, 34, 'Lose: Fuß rutscht vor')}${U(296, 56, 'Zehennagel stößt immer an')}${wire('M318 64L333 110')}</g>
      ${shoe2(204, -38, 0)}${line('M317 140H337M317 134V146M337 134V146', c.GOOD, 2.5)}
      ${M(296, 34, 'Fest geschnürt: kein Rutschen')}${U(296, 56, 'Beim Stoppen kein Anstoßen')}${wire('M318 64L327 130')}</g>`, 'Zwei Schuhe im Schnitt: Bei losen Schnürsenkeln rutscht der Fuß vor und der große Zehennagel stößt an; am Spann fest und vorn Platz, dann stößt nichts')
  }

  F['hurt-abs-side'] = () => {
    const abs = (d, col, o) => `<path d="${d}" fill="${col}" fill-opacity="${o}" stroke="#fff" stroke-opacity=".7" stroke-width="1.200"/>`
    const tag = (d, x, y) => line(d, c.PANEL, 4.5) + line(d, c.INK, 1.5) + `<circle cx="${x}" cy="${y}" r="4" fill="${c.INK}" stroke="${c.PANEL}" stroke-width="1.500"/>`
    const cuts = s => line(s, '#fff', 1.6, 'stroke-opacity=".8"')
    return pic(388, `${floor(20, 384, 352)}
      ${racket(50, 236, 196, 104)}
      ${leg([82, 232], [78, 284], [75, 336], -7, 1.2)}${leg([112, 232], [116, 284], [119, 336], 7, 1.2)}
      <path d="${limb([97, 104], [97, 130], 17, 20)}" fill="${c.SKIN}"/>${head(97, 88, 20)}
      <path d="${sp([[64, 134], [97, 125], [130, 134], [127, 180], [120, 236], [74, 236], [67, 180]])}" fill="${c.BLUE}" stroke="${c.BLUE}" stroke-width="4"/>
      ${abs('M95 162V232H88Q78 200 80 166Q86 160 95 162Z', '#fff', 0.22)}${abs('M99 162V232H106Q116 200 114 166Q108 160 99 162Z', HOT, 0.9)}${cuts('M81 184H113M81 206H112')}
      ${arm([64, 142], [54, 188], [51, 228], 1.2)}${arm([130, 142], [141, 188], [144, 230], 1.2)}
      ${racket(212, 118, -14, 104)}
      ${leg([280, 236], [286, 288], [262, 334], -7, 1.2)}${leg([308, 236], [322, 286], [308, 336], 8, 1.2)}
      <path d="${limb([258, 104], [264, 130], 17, 20)}" fill="${c.SKIN}"/>${head(252, 88, 20, 'f', { a: -12 })}
      <path d="${sp([[234, 146], [262, 128], [294, 130], [314, 176], [317, 238], [272, 240], [262, 200], [246, 172]])}" fill="${c.BLUE}" stroke="${c.BLUE}" stroke-width="4"/>
      ${abs('M274 160Q290 194 291 236H283Q279 200 260 170Q266 162 274 160Z', '#fff', 0.22)}${abs('M278 158Q296 192 296 236H306Q306 190 292 156Q286 154 278 158Z', HOT, 0.9)}${cuts('M271 184L302 176M280 208L306 203')}
      ${arm([236, 146], [206, 154], [211, 112], 1.2)}${arm([294, 138], [316, 94], [322, 48], 1.2)}${ball(326, 22, 10)}
      ${tag('M152 126L110 174', 110, 174)}${M(168, 120, 'Linke Seite')}
      ${tag('M342 184L300 196', 300, 196)}${M(360, 172, 'Linke Seite')}${M(360, 192, 'gedehnt', {})}
      ${M(97, 376, 'Aufrecht')}${M(290, 376, 'Aufschlag: Körper im Bogen')}
      ${sub(14, 24, 'Rechtshänder,')}${sub(14, 44, 'dir zugewandt')}`, 'Rechtshänder von vorn: aufrecht und im Bogen beim Aufschlag, der linke gerade Bauchmuskel ist rot markiert und wird im Bogen gedehnt')
  }
})()
