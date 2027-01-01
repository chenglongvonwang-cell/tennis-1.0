/* 底线 · figures for the first-aid guides. */
;(function () {
  'use strict'
  const { pic, t, sub, arrow, ball, c } = window.TN_FIG_KIT, F = window.TN_FIGS
  const SK = c.SKIN, SKF = '#CF9870', EDGE = '#9A6442', BONE = '#F6EBD6', BONE_E = '#8C7A5C', HAIR = '#3A2A20', ICE = '#BFE3F5', ICE_E = '#2F7FA8', CLOTH = '#F3F6F5', CLOTH_E = '#7E918B'
  const n = v => Math.round(v * 10) / 10
  const T = (x, y, s, o) => t(x, y, s, { bold: 1, ...o })
  const M = (x, y, s, o) => t(x, y, s, { bold: 1, anchor: 'middle', ...o })
  const U = (x, y, s, o) => sub(x, y, s, { anchor: 'middle', ...o })
  // Leader line with a casing, so it stays visible over skin and clothes in both themes.
  const lead = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c.PANEL}" stroke-width="4" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c.INK}" stroke-width="1.400" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="3.200" fill="${c.INK}" stroke="${c.PANEL}" stroke-width="1.300"/>`
  const yes = (x, y, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.GOOD}"/><path d="M${x - r * 0.45} ${y + r * 0.05}l${r * 0.33} ${r * 0.35} ${r * 0.6}-${r * 0.75}" fill="none" stroke="${c.PANEL}" stroke-width="${r * 0.24}" stroke-linecap="round" stroke-linejoin="round"/>`
  const no = (x, y, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.RED}"/><path d="M${x - r * 0.38} ${y - r * 0.38}l${r * 0.76} ${r * 0.76}M${x + r * 0.38} ${y - r * 0.38}l${-r * 0.76} ${r * 0.76}" stroke="${c.PANEL}" stroke-width="${r * 0.24}" stroke-linecap="round"/>`
  const go = (d, id, col = c.ACC, w = 3.5) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#${id})"/>`
  // A tapered limb: the outline around two circles.
  const hull = (a, b, ra, rb) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, g = Math.atan2(dy, dx), h = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / d)))
    const p = (o, r, q) => `${n(o[0] + r * Math.cos(q))} ${n(o[1] + r * Math.sin(q))}`
    return `M${p(a, ra, g + h)}A${ra} ${ra} 0 ${h < Math.PI / 2 ? 1 : 0} 1 ${p(a, ra, g - h)}L${p(b, rb, g - h)}A${rb} ${rb} 0 ${h > Math.PI / 2 ? 1 : 0} 1 ${p(b, rb, g + h)}Z`
  }
  // Several shapes drawn as one body: outline first, fills on top, so joints show no seams. Items: [path, colour] or [a, b, ra, rb, colour].
  const body = (list, edge = EDGE, w = 2.6) => { const q = list.map(i => (i.length === 2 ? i : [hull(i[0], i[1], i[2], i[3]), i[4]])); return `<g stroke-linejoin="round">${q.map(i => `<path d="${i[0]}" fill="${i[1]}" stroke="${edge}" stroke-width="${w}"/>`).join('')}${q.map(i => `<path d="${i[0]}" fill="${i[1]}"/>`).join('')}</g>` }
  const at = (x, y, s, r, g, m) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${r || 0}) scale(${m ? -s : s} ${s})">${g}</g>`
  // Head from the side, facing right, about 26 units tall; `cap` swaps the hair for a cap.
  const headS = (x, y, s, r, o = {}) => at(x, y, s, r, `<path d="M-6 8L-7 17H4L5 11Z" fill="${SK}"/><path d="M-11 0C-12-9-5-14 2-13.500 9-13 12-8 12-3L15 2.200 12.300 3.600 12.600 6 11.400 7.200 11.600 9C11 12 7 13 3 12.500L-2 11C-8 9-10.500 5-11 0Z" fill="${SK}" stroke="${EDGE}" stroke-width="${n(1.3 / s)}"/>${o.shut ? `<path d="M7-1.500q1.800 1.300 3.600 0" stroke="${c.DARK}" stroke-width="1" fill="none" stroke-linecap="round"/>` : `<circle cx="8.600" cy="-1.800" r="1.150" fill="${c.DARK}"/>`}${o.cap ? `<path d="M-12.300 0C-13-10-5-15 2-14.800 9-14.500 12.500-9.500 12.500-5L22-4Q22-2.200 20-2L4-3.500-6-2-9 5Z" fill="${c.INK}"/>` : `<path d="M-11.500 5C-14.500-6-9-15.500 2-15 9-14.700 12.500-11 11.800-7.500 6-10 3-8.500 1.500-6L0-1-3-2-6 7-9 9Z" fill="${o.hair || HAIR}"/>`}<path d="M-3.500 0.500c2.600-2 4.200 0 3.400 2.200s-2.400 2.400-3 .8Z" fill="${SK}" stroke="${EDGE}" stroke-width=".8"/>`, o.flip)
  // Head from the front, 22 x 29 half-axes at scale 1.
  const headF = (x, y, s = 1, o = {}) => at(x, y, s, o.r, `<path d="M-14 14V38H14V14Z" fill="${SK}"/><ellipse cx="-22" cy="2" rx="4" ry="7" fill="${SK}" stroke="${EDGE}" stroke-width="1.300"/><ellipse cx="22" cy="2" rx="4" ry="7" fill="${SK}" stroke="${EDGE}" stroke-width="1.300"/><path d="M-22-6C-22-24-12-30 0-30S22-24 22-6C22 12 14 28 0 28S-22 12-22-6Z" fill="${SK}" stroke="${EDGE}" stroke-width="1.300"/><path d="M-23 0C-27-22-16-34 0-34S27-22 23 0L20-9C12-13 6-18 3-20-4-14-14-11-20-9Z" fill="${HAIR}"/><g stroke="${c.DARK}" fill="none" stroke-linecap="round" stroke-width="1.800">${o.shut ? '<path d="M-13 0q4 3 8 0M5 0q4 3 8 0"/>' : `<path d="M-13-6q4-2.500 8 0M5-6q4-2.500 8 0"/><circle cx="-9" cy="0" r="1.500" fill="${c.DARK}"/><circle cx="9" cy="0" r="1.500" fill="${c.DARK}"/>`}<path d="M-1 3-3 10H2M-6 17H6" stroke="${EDGE}"/></g>`)
  const TORSO = 'M-15-24C-15-6-28-1-44 3-62 7-68 22-63 40L-49 58C-46 90-41 108-43 130L-47 166H47L43 130C41 108 46 90 49 58L63 40C68 22 62 7 44 3 28-1 15-6 15-24Z'
  // Bare foot seen from the outside of the right foot, toes to the right; the ankle joint is at 0,0 and the foot is 180 long.
  const FOOT = 'M-34-150C-44-104-30-50-27-22-26-2-44 10-51 32-55 50-46 62-30 62L18 60C38 55 60 58 80 62H118C134 62 139 51 131 43 120 34 104 30 92 23 66 9 45-4 35-24 28-52 38-104 42-150Z'
  const TOES = `<path d="M130 52q-10-5-18-1M122 41q-7-1-10 3" fill="none" stroke="${EDGE}" stroke-width="1.500" stroke-linecap="round"/>`

  /* ── collapse ── */
  F['aid-compress'] = () => {
    const sh = [138, 64], hd = [138, 141], hip = [208, 118], kn = [184, 178], an = [262, 182]
    const far = body([[hip, kn, 19, 14, c.INK], [kn, an, 13, 8, SK], [an, [276, 184], 8, 6, c.INK]], EDGE)
    const vict = body([[[104, 176], [198, 178], 20, 17, c.ACC], [[196, 179], [246, 181], 17, 14, c.INK], [[246, 181], [284, 183], 14, 11, SK], [[284, 183], [350, 188], 12, 8, SK], [[354, 190], [360, 164], 8, 6, c.INK]], EDGE)
    const chest = 'M210 330C226 304 250 298 274 300 286 302 290 328 304 328S322 302 336 300C356 298 372 306 392 316V404H210Z'
    return pic(448, `<defs>${arrow('aid-compress-a', c.ACC)}${arrow('aid-compress-b', c.BLUE)}<clipPath id="aid-compress-c"><rect x="212" y="222" width="176" height="184" rx="10"/></clipPath></defs>
      <path d="M8 199H392" stroke="${c.LINE}" stroke-width="4" stroke-linecap="round"/>
      ${far}${body([[[148, 66], [149, 104], 11, 9, SKF], [[149, 104], [148, 142], 9, 7, SKF]], EDGE)}${body([[sh, hip, 22, 19, c.BLUE]], EDGE)}
      ${headS(108, 38, 1.65, -48, { flip: 1 })}
      ${vict}${headS(62, 174, 1.6, -90, { shut: 1, hair: '#6B5A48' })}
      ${body([[[112, 180], [160, 187], 9, 7, c.ACC], [[158, 187], [206, 190], 7, 5.5, SK]], EDGE)}
      ${body([[sh, [140, 104], 12, 9, SK], [[140, 104], [139, 142], 9, 7, SK], [[142, 148], [120, 150], 7, 5, SK], [sh, [139, 84], 14, 13, c.BLUE]], EDGE)}
      <path d="M138 8V150" stroke="${c.WARN}" stroke-width="2.200" stroke-dasharray="6 5"/>
      ${lead(152, 62, 238, 34)}${T(244, 32, 'Schultern genau über den Händen')}
      ${lead(150, 106, 262, 70)}${T(268, 75, 'Arme gestreckt')}
      ${sub(268, 98, 'Mit dem Oberkörpergewicht drücken')}${sub(268, 124, 'Neben der Person knien')}
      <path d="M200 216V438" stroke="${c.LINE}" stroke-width="1.500"/>
      ${at(100, 276, 0.92, 0, body([[TORSO, SK], [[-54, 24], [-72, 92], 15, 11, SK], [[54, 24], [72, 92], 15, 11, SK]]) + `<path d="M-49 58 -54 38M49 58 54 38M-14 6Q-34 8-50 10M14 6Q34 8 50 10M-30 50q-5 0-5 0M30 50q5 0 5 0" stroke="${EDGE}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-40 88Q-14 82 0 66 14 82 40 88" stroke="${EDGE}" stroke-width="1.600" fill="none" stroke-opacity=".6"/><path d="M-10 4H10L7 20V34H-7V20Z" fill="${BONE}" stroke="${BONE_E}" stroke-width="1.500"/><path d="M-4 57H4L3 63 0 69-3 63Z" fill="${BONE}" stroke="${BONE_E}" stroke-width="1.500"/><path d="M-7.500 32H7.500L9 54 4 58H-4L-9 54Z" fill="${c.ACC}" stroke="${BONE_E}" stroke-width="1.500"/>`)}
      ${lead(102, 286, 146, 238)}${sub(150, 234, 'Brustbein', { anchor: 'start' })}
      <path d="M8 392H192V440H8Z" fill="${c.PANEL}"/>${M(100, 412, 'Handballen hierhin')}${U(100, 433, 'Brustmitte, untere Hälfte des Brustbeins')}
      <g clip-path="url(#aid-compress-c)"><path d="${chest}" fill="${c.ACC}"/><path d="M212 326C228 300 250 297 274 299H336C356 297 372 304 392 314" fill="none" stroke="${c.INK}" stroke-width="2.200" stroke-dasharray="6 5"/></g>
      ${body([[[307, 316], [280, 310], 9, 7, SK], [[282, 310], [262, 302], 6, 4.5, SK]])}<g clip-path="url(#aid-compress-c)">${body([[[312, 200], [307, 292], 15, 9, SK], [[307, 303], [278, 296], 10, 7, SK], [[280, 296], [258, 287], 6, 4.5, SK]])}</g>${go('M246 236V272', 'aid-compress-b', c.BLUE)}
      <path d="M212 404H388" stroke="${c.LINE}" stroke-width="4" stroke-linecap="round"/>
      ${go('M340 326V304', 'aid-compress-b', c.BLUE)}
      <path d="M352 299H374M352 328H374" stroke="${c.INK}" stroke-width="2"/><path d="M363 299V328" stroke="${c.INK}" stroke-width="2"/>
      ${T(394, 288, '5–6 cm', { anchor: 'end' })}${t(300, 372, 'Brustkorb jedes Mal ganz entlasten', { size: 14, anchor: 'middle', fill: c.PANEL })}
      ${M(300, 433, 'Hände übereinander, Finger verschränkt')}`, 'Herzdruckmassage: Schultern genau über den Händen, Arme gestreckt, Handballen auf die Brustmitte, untere Hälfte des Brustbeins. Jedes Mal 5 bis 6 cm tief drücken und den Brustkorb wieder ganz zurückfedern lassen') }

  F['aid-aed'] = () => {
    const pad = (x, y, r) => at(x, y, 1, r, `<rect x="-23" y="-28" width="46" height="56" rx="10" fill="${CLOTH}" stroke="${CLOTH_E}" stroke-width="2"/><rect x="-17" y="-22" width="34" height="44" rx="6" fill="none" stroke="${CLOTH_E}" stroke-width="1.500"/><path d="M3-16-8 3H0L-3 17 9-3H1Z" fill="#B8492A"/>`)
    return pic(424, `<defs><clipPath id="aid-aed-c"><path transform="translate(150 128) scale(1.32)" d="${TORSO}"/></clipPath></defs>
      ${at(150, 128, 1.32, 0, body([[TORSO, SK], [[-54, 24], [-74, 92], 15, 11, SK], [[-74, 92], [-78, 150], 11, 7.5, SK], [[-78, 154], [-76, 176], 9, 6, SK], [[-72, 156], [-64, 170], 5, 4, SK], [[54, 24], [74, 92], 15, 11, SK], [[74, 92], [78, 150], 11, 7.5, SK], [[78, 154], [76, 176], 9, 6, SK], [[72, 156], [64, 170], 5, 4, SK], ['M-47 158H47L52 196H-52Z', c.INK]]) + headF(0, -54, 1, { shut: 1 }) + `<path d="M-49 58-55 40M49 58 55 40M-13 6Q-34 7-50 11M13 6Q34 7 50 11M0 20V62M-36 70Q-14 78 0 66 14 78 36 70M0 128v5" stroke="${EDGE}" stroke-width="1.800" fill="none" stroke-linecap="round" stroke-opacity=".75"/><path d="M-27 54h.1M27 54h.1" stroke="${EDGE}" stroke-width="6" stroke-linecap="round"/>`)}
      <path d="M114 190C130 250 190 316 296 342M200 262C222 300 254 324 296 334" fill="none" stroke="${c.INK2}" stroke-width="3"/>
      ${pad(112, 175, 8)}<g clip-path="url(#aid-aed-c)">${pad(200, 239, -18)}</g>
      <g transform="translate(290 318)"><path d="M22 6V-6H72V6" fill="none" stroke="${c.INK2}" stroke-width="6" stroke-linejoin="round"/><rect width="94" height="72" rx="10" fill="${c.ACC}"/><rect x="8" y="8" width="78" height="56" rx="6" fill="${CLOTH}"/><path d="M34 27C28 18 16 25 20 35 23 42 30 46 34 51 38 46 45 42 48 35 52 25 40 18 34 27Z" fill="#B8492A"/><path d="M36 26 29 37H35L32 46 41 34H35Z" fill="#fff"/><text x="68" y="42" font-size="14" font-weight="700" text-anchor="middle" fill="${c.DARK}">AED</text></g>
      ${T(8, 34, 'Rechte Körperseite')}${sub(8, 54, 'Unterm Schlüsselbein')}${lead(98, 156, 44, 62)}
      ${T(306, 132, 'Linke Körperseite')}${sub(306, 152, 'Linke Brustseite außen')}${lead(205, 220, 318, 160)}
      ${sub(306, 190, 'Auf die nackte')}${sub(306, 208, 'Haut kleben')}
      ${U(200, 414, 'Von vorn gesehen. So kleben, wie auf dem Gerät abgebildet')}`, 'Lage der beiden AED-Elektroden: von vorn gesehen eine unter das rechte Schlüsselbein, eine seitlich links an den Brustkorb; maßgeblich ist das Bild auf dem Gerät') }

  /* ── heat ── */
  F['aid-cool'] = () => {
    // Two helpers stand behind; the patient lies on his right side in front, facing us, seen from slightly above.
    const legs = (x, d) => body([[[x - 9, 168], [x - 12 * d - 4, 222], 13, 10, c.INK], [[x - 12 * d - 4, 222], [x - 14, 272], 10, 7, SK], [[x + 9, 168], [x + 14, 222], 13, 10, c.INK], [[x + 14, 222], [x + 14, 272], 10, 7, SK], [[x - 14, 278], [x - 14 + 14 * d, 281], 7, 5.5, c.INK], [[x + 14, 278], [x + 14 + 14 * d, 281], 7, 5.5, c.INK]])
    const drop = (x, y) => `<path d="M${x} ${y}c-4 6-5 8-5 11a5 5 0 0 0 10 0c0-3-1-5-5-11Z" fill="${ICE}" stroke="${ICE_E}" stroke-width="1.300"/>`
    return pic(446, `<defs>${arrow('aid-cool-a', c.ACC)}</defs>
      <path d="M0 12H400L372 48H28Z" fill="${c.ACC}"/><path d="M80 12 98 48H148L144 12ZM208 12V48H258L272 12ZM336 12 316 48H372L400 12Z" fill="${CLOTH}"/><path d="M28 48H372" stroke="${c.INK2}" stroke-width="3"/><path d="M20 48V290M380 48V290" stroke="${c.INK2}" stroke-width="4"/>
      <path d="M0 286H400V392H0Z" fill="${c.SOFT}"/>
      ${legs(84, 1)}${body([[[84, 104], [84, 160], 23, 19, c.BLUE]])}${headS(90, 74, 1.25, 8, { cap: 1 })}
      ${body([[[92, 104], [128, 132], 10, 8, SK], [[128, 132], [150, 112], 8, 6, SK], [[92, 104], [112, 120], 11, 10, c.BLUE]])}
      <path d="M140 74 190 90 180 150 134 138Z" fill="#C9A06A" stroke="#7D5C31" stroke-width="2" stroke-linejoin="round"/><path d="M165 83 156 143" stroke="#7D5C31" stroke-width="1.500" stroke-dasharray="4 4"/>${body([[[148, 114], [152, 110], 6, 5, SK]])}
      ${go('M196 128Q214 148 214 176', 'aid-cool-a')}${go('M172 160Q188 176 190 202', 'aid-cool-a')}
      ${legs(330, -1)}${body([[[330, 104], [330, 160], 23, 19, c.BLUE]])}${headS(324, 74, 1.25, -8, { cap: 1, flip: 1 })}
      <path d="M266 146C300 150 330 176 352 210S384 300 396 302" fill="none" stroke="${c.GREEN}" stroke-width="8" stroke-linecap="round"/><path d="M252 142 270 147" stroke="${c.WARN}" stroke-width="11"/>
      ${body([[[322, 104], [306, 142], 10, 8, SK], [[306, 142], [278, 148], 8, 6.5, SK], [[322, 104], [313, 124], 11, 10, c.BLUE]])}
      ${body([[[232, 328], [300, 330], 17, 13, c.INK], [[296, 330], [360, 332], 12, 8, SK], [[364, 332], [374, 346], 7, 5, SK]])}
      ${body([[[128, 316], [122, 362], 9, 8, SK], [[122, 362], [82, 366], 8, 6, SK], [[78, 366], [66, 364], 6, 4.5, SK]])}
      ${body([[[128, 322], [226, 328], 25, 21, c.CLAY]])}
      ${body([[[228, 320], [270, 366], 17, 13, c.INK], [[268, 364], [312, 372], 12, 8, SK], [[316, 372], [330, 380], 7, 5, SK]])}
      ${at(82, 330, 1.02, -84, headF(0, 0, 1, { shut: 1 }))}
      ${body([[[134, 312], [144, 350], 10, 8, SK], [[144, 350], [106, 350], 8, 6, SK], [[104, 350], [92, 344], 6, 4.5, SK], [[134, 312], [139, 332], 12, 11, c.CLAY]])}
      <g fill="none" stroke="${ICE_E}" stroke-width="3" stroke-linecap="round"><path d="M248 144C226 160 200 210 190 292M246 147C240 190 236 240 234 296M248 150C262 200 280 250 292 308"/></g><g fill="none" stroke="${ICE}" stroke-width="1.400"><path d="M248 144C226 160 200 210 190 292M246 147C240 190 236 240 234 296M248 150C262 200 280 250 292 308"/></g>
      ${drop(176, 286)}${drop(214, 292)}${drop(256, 296)}${drop(312, 304)}${drop(340, 310)}
      ${M(226, 78, 'Im Schatten')}
      ${M(200, 415, 'Ganzen Körper abspritzen und fächeln, nicht auf Mund und Nase')}${U(200, 437, 'Bewusstlos, aber atmend: in Seitenlage kühlen')}`, 'Hitzschlag vor Ort kühlen: Die bewusstlose, aber atmende Person liegt in Seitenlage im Schatten; eine Person spritzt den ganzen Körper ab, ohne Mund und Nase, eine zweite fächelt gleichzeitig') }

  F['aid-ice'] = () => {
    const man = () => body([[[-20, 160], [-26, 232], 21, 14, c.INK], [[-26, 232], [-28, 306], 14, 8, SK], [[20, 160], [26, 232], 21, 14, c.INK], [[26, 232], [28, 306], 14, 8, SK], [[-28, 312], [-36, 326], 8, 6, SK], [[28, 312], [36, 326], 8, 6, SK], [TORSO, SK], [[-54, 24], [-84, 88], 15, 11, SK], [[-84, 88], [-100, 142], 11, 7.5, SK], [[-101, 148], [-104, 166], 8, 6, SK], [[54, 24], [84, 88], 15, 11, SK], [[84, 88], [100, 142], 11, 7.5, SK], [[101, 148], [104, 166], 8, 6, SK], ['M-44 136H44L48 172 4 186H-4L-48 172Z', c.INK]]) + headF(0, -54) + `<path d="M-30 50h.1M30 50h.1" stroke="${EDGE}" stroke-width="5" stroke-linecap="round"/>`
    const bag = (x, y, r = 0) => at(x, y, 1, r, `<path d="M-13-9C-15-15-7-15-5-12H5C7-15 15-15 13-9 17-2 17 7 13 13 6 17-6 17-13 13-17 7-17-2-13-9Z" fill="${ICE}" stroke="${ICE_E}" stroke-width="2"/><path d="M-9-2 -2-5 1 2-6 5ZM3 4 9 1 11 8 5 10Z" fill="#fff" stroke="${ICE_E}" stroke-width="1"/>`)
    const towel = d => `<path d="${d}" fill="${ICE}" fill-opacity=".92" stroke="${ICE_E}" stroke-width="2" stroke-linejoin="round"/>`
    return pic(444, `${at(100, 86, 0.86, 0, man())}${at(300, 86, 0.86, 0, man() + towel('M-24-58C-26-80-14-90 0-90S26-80 24-58Q0-70-24-58Z') + towel('M-48 26H48L46 128H-46Z') + towel('M-68 26-46 36-72 94-88 142-111 136-98 88ZM68 26 46 36 72 94 88 142 111 136 98 88Z') + towel('M-46 178-6 184-10 298-45 298ZM46 178 6 184 10 298 45 298Z') + `<path d="M-32 44H32M-32 60H20M-34 200-18 202M34 200 18 202" stroke="${ICE_E}" stroke-width="1.400"/>`)}
      ${bag(82, 72, 14)}${bag(118, 72, -14)}${bag(52, 124, 24)}${bag(148, 124, -24)}${bag(82, 232, 18)}${bag(118, 232, -18)}
      <path d="M200 20V392" stroke="${c.LINE}" stroke-width="1.500"/>
      ${lead(70, 70, 34, 52)}${T(4, 46, 'Seiten des Halses', { size: 15 })}${lead(48, 122, 28, 102)}${T(4, 98, 'Achseln', { size: 15 })}${lead(76, 238, 40, 272)}${T(4, 290, 'Leisten', { size: 15 })}
      ${M(100, 412, 'Eisbeutel')}${U(100, 434, 'An diese drei Stellen, beidseitig')}
      ${M(300, 412, 'Eistücher')}${U(300, 434, 'Arme, Beine, Rumpf, Kopf; ständig wechseln')}`, 'Nur Eis und Handtücher da: Eisbeutel an Halsseiten, Achseln und Leisten, Arme, Beine, Rumpf und Kopf mit Eistüchern bedecken und diese ständig wechseln') }

  /* ── chest ── */
  F['aid-chest'] = () => {
    const hot = (d, o = 0.55) => `<path d="${d}" fill="#BE2633" fill-opacity="${o}"/>`
    const arms = [[[-54, 24], [-76, 92], 15, 11, SK], [[-76, 92], [-84, 150], 11, 7.5, SK], [[-85, 155], [-86, 174], 8.5, 6, SK], [[54, 24], [76, 92], 15, 11, SK], [[76, 92], [84, 150], 11, 7.5, SK], [[85, 155], [86, 174], 8.5, 6, SK]]
    const shorts = ['M-47 158H47L51 190H-51Z', c.INK]
    return pic(394, `${at(134, 122, 1.2, 0, body([[TORSO, SK], ...arms, shorts]) + headF(0, -54) + `<path d="M-49 58-55 40M49 58 55 40M-13 6Q-34 7-50 11M13 6Q34 7 50 11M0 124v5" stroke="${EDGE}" stroke-width="1.800" fill="none" stroke-linecap="round"/><path d="M-30 52h.1M30 52h.1" stroke="${EDGE}" stroke-width="5" stroke-linecap="round"/>` + hot('M0 14C22 12 36 28 34 46 32 66 16 74 0 74S-32 66-34 46C-36 28-22 12 0 14Z', 0.75) + hot('M-19-43-11-33H11L19-43C15-31 8-26 0-26S-15-31-19-43Z', 0.7) + hot('M-14-20H14C14-10 16-6 20-3Q0 6-20-3C-16-6-14-10-14-20Z', 0.45) + hot('M4 86C22 80 32 92 24 104 16 116-8 116-12 106-8 98 0 98 4 86Z', 0.5) + hot(hull([-58, 32], [-76, 92], 11, 8) + hull([-76, 92], [-84, 148], 8, 5), 0.45) + hot(hull([58, 32], [76, 92], 11, 8) + hull([76, 92], [84, 148], 8, 5), 0.45))}
      ${at(334, 218, 0.62, 0, body([[TORSO, SK], ...arms, shorts]) + at(0, -54, 1, 0, `<path d="M-14 14V38H14V14Z" fill="${SK}"/><ellipse cx="-22" cy="2" rx="4" ry="7" fill="${SK}" stroke="${EDGE}" stroke-width="2"/><ellipse cx="22" cy="2" rx="4" ry="7" fill="${SK}" stroke="${EDGE}" stroke-width="2"/><path d="M-23-4C-24-26-12-33 0-33S24-26 23-4C23 10 16 22 0 22S-23 10-23-4Z" fill="${HAIR}"/>`) + `<path d="M0 0V126M-14 34C-30 30-40 36-42 44L-24 74ZM14 34C30 30 40 36 42 44L24 74Z" stroke="${EDGE}" stroke-width="2.200" fill="none" stroke-linejoin="round"/>` + hot('M0 12C26 10 34 30 32 58S20 96 0 96-30 86-32 58-26 10 0 12Z', 0.5))}
      ${lead(144, 82, 236, 34)}${T(242, 39, 'Kiefer')}${lead(146, 108, 236, 72)}${T(242, 77, 'Hals')}
      ${lead(158, 172, 242, 116)}${T(248, 121, 'Brust')}${sub(290, 121, 'Druck, Enge')}
      ${lead(152, 234, 246, 214)}${T(250, 219, 'Magen')}
      ${lead(42, 214, 34, 96)}${T(8, 68, 'Egal welche Seite')}${T(8, 88, 'Arm')}
      ${U(134, 382, 'Vorne')}${U(334, 352, 'Hinten')}${T(334, 382, 'Rücken', { anchor: 'middle' })}`, 'Wo bei Herzproblemen Schmerzen auftreten oder ausstrahlen können: Brust, jeder der beiden Arme, Hals, Kiefer, Rücken und Magen') }

  /* ── eye ── */
  F['aid-eye-shield'] = () => {
    const CUP = '#F4EFE4', CE = '#8A7B60'
    return pic(446, `<defs>${arrow('aid-eye-shield-a', c.ACC)}${arrow('aid-eye-shield-b', c.INK)}<clipPath id="aid-eye-shield-c"><rect x="4" y="232" width="250" height="206" rx="12"/></clipPath></defs>
      <path d="M34 28 46 104H98L110 28Z" fill="${CUP}" fill-opacity=".45" stroke="${CE}" stroke-width="2" stroke-dasharray="5 4"/><ellipse cx="72" cy="28" rx="38" ry="9" fill="${CUP}" fill-opacity=".6" stroke="${CE}" stroke-width="2" stroke-dasharray="5 4"/>
      <path d="M45 98 51 136Q72 146 93 136L99 98Q72 109 45 98Z" fill="${CUP}" stroke="${CE}" stroke-width="2.400" stroke-linejoin="round"/><path d="M36 95Q72 112 108 95" fill="none" stroke="${c.RED}" stroke-width="2.500" stroke-dasharray="7 4"/>
      <path d="M112 100V138" stroke="${c.INK}" stroke-width="2"/><path d="M107 100H117M107 138H117" stroke="${c.INK}" stroke-width="2"/>
      ${T(8, 172, 'Becherboden abschneiden')}${sub(8, 193, '2–3 cm Rand lassen')}
      ${go('M130 118H176', 'aid-eye-shield-a')}
      ${headF(292, 96, 2.55, { r: 0 })}
      <circle cx="269" cy="95" r="27" fill="${CUP}" stroke="${CE}" stroke-width="2.400"/><circle cx="269" cy="95" r="20.500" fill="#E6DECB" stroke="${CE}" stroke-width="1.600"/>
      <g stroke="#B9A77F" stroke-width="1.200" fill="#F2E3B8" fill-opacity=".9"><path d="M272 77 294 47 306 56 284 86ZM255 108 268 112 260 146 247 142Z"/></g>
      ${sub(292, 208, 'Rechtes Auge, zwei schräge Pflasterstreifen', { anchor: 'middle' })}
      <path d="M8 222H392" stroke="${c.LINE}" stroke-width="1.500"/>
      <g clip-path="url(#aid-eye-shield-c)"><path d="M0 226H118C126 236 142 240 148 254 152 266 134 276 136 288 146 300 152 312 151 326 150 340 140 348 136 356 140 368 156 376 156 396 156 416 146 430 140 446H0Z" fill="${SK}" stroke="${EDGE}" stroke-width="2.200"/>
      <path d="M0 236H104C122 240 138 248 139 257 138 266 124 270 104 272 70 272 40 276 0 276ZM0 376C40 376 70 372 104 372 126 370 146 382 146 396 146 412 130 420 112 424 70 430 30 428 0 428Z" fill="${BONE}" stroke="${BONE_E}" stroke-width="1.800"/>
      <path d="M0 312C40 312 60 318 82 322" stroke="#E8CF9C" stroke-width="9" fill="none"/><circle cx="110" cy="324" r="33" fill="#fff" stroke="${BONE_E}" stroke-width="2"/><path d="M135 303Q150 324 135 345Q128 324 135 303Z" fill="#BFDDEB" stroke="${BONE_E}" stroke-width="1.500"/><path d="M132 305Q126 324 132 343" stroke="#5B7F54" stroke-width="5" fill="none"/>
      <path d="M137 290Q155 308 152 326M137 354Q147 346 152 330" fill="none" stroke="${EDGE}" stroke-width="4"/></g>
      <path d="M149 246 218 258V390L156 402" fill="none" stroke="${CE}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><path d="M149 246 218 258V390L156 402" fill="none" stroke="${CUP}" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M161 338H209" stroke="${c.INK}" stroke-width="2.200" marker-start="url(#aid-eye-shield-b)" marker-end="url(#aid-eye-shield-b)"/>
      ${lead(150, 247, 250, 246)}${T(256, 252, 'Liegt auf dem Brauenbogen')}
      ${lead(188, 313, 250, 313)}${T(256, 318, 'Mitte bleibt hohl')}${sub(256, 339, 'Schutz berührt den Augapfel nicht')}
      ${lead(156, 401, 250, 396)}${T(256, 396, 'Liegt auf dem Wangenknochen')}${sub(256, 417, 'Seitlicher Schnitt')}`, 'Harter Augenschutz nach Balltreffer: Boden eines Pappbechers mit 2–3 cm Rand abschneiden, auf Brauenbogen und Wangenknochen setzen, schräg festkleben; zwischen Schutz und Augapfel bleibt Abstand') }

  F['aid-eye-signs'] = () => {
    const W = 184, H = 100, id = 'aid-eye-signs-', cell = (i, name, over, base) => { const x = i % 2 ? 208 : 8, y = 8 + Math.floor(i / 2) * 138; return `<g transform="translate(${x} ${y})"><g clip-path="url(#${id}c)">${base || scene}${over}</g><rect width="${W}" height="${H}" rx="12" fill="none" stroke="${c.INK2}" stroke-width="2"/></g>${M(x + W / 2, y + 121, name)}` }
    const man = body([[[96, 40], [96, 52], 5.5, 5, '#B8492A'], [[94, 54], [91, 70], 3.5, 2.5, SK], [[98, 54], [102, 70], 3.5, 2.5, SK], [[100, 38], [109, 44], 2.5, 2, SK]], EDGE, 1.4) + `<circle cx="96" cy="29" r="5" fill="${SK}"/><path d="M90.500 28a5.500 5.500 0 0 1 11 0Z" fill="#10201C"/><ellipse cx="115" cy="38" rx="5" ry="7" fill="#F3F6F5" stroke="#10201C" stroke-width="1.500"/>`
    const play = `<g transform="translate(192 0) scale(-1 1)">${man}</g><path d="M-4 66V60H190V66" fill="#F3F6F5"/><path d="M0 62H184V80H0Z" fill="#10201C" fill-opacity=".35"/><path d="M0 62H184" stroke="#fff" stroke-width="4"/>${ball(50, 30, 7)}`
    const back = `<path d="M0 0H184V46H0Z" fill="#A9D3EA"/><path d="M0 26Q20 14 44 24T92 20 140 24 184 18V46H0Z" fill="#4E8A5C"/><path d="M0 44H184V100H0Z" fill="#2C6FAE"/><path d="M20 48H164M36 48 4 100M148 48 180 100" stroke="#fff" stroke-width="2" fill="none"/>`
    const scene = back + play
    return pic(452, `<defs><clipPath id="${id}c"><rect width="${W}" height="${H}" rx="12"/></clipPath><filter id="${id}f"><feGaussianBlur stdDeviation="3.600"/></filter><filter id="${id}g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter></defs>
      ${cell(0, 'Plötzlich unscharf', '', `<g filter="url(#${id}f)">${scene}</g>`)}
      ${cell(1, 'Ein Teil fehlt', `<path d="M100-10H200V74C160 84 122 70 108 44 100 26 96 8 100-10Z" fill="#0A0F0D" filter="url(#${id}g)"/>`)}
      ${cell(2, 'Wie ein Vorhang', `<path d="M-10-10H194V34C170 52 150 42 124 50 96 58 70 44 44 54 24 60 6 52-10 58Z" fill="#141A18" fill-opacity=".93" filter="url(#${id}g)"/>`)}
      ${cell(3, 'Lichtblitze', `<path d="M0 0H184V100H0Z" fill="#0A0F0D" fill-opacity=".45"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M150 8 166 26 156 34 174 54 164 62 176 84M22 10 14 22 24 28 12 46" stroke="#FFF3A6" stroke-width="8" stroke-opacity=".5"/><path d="M150 8 166 26 156 34 174 54 164 62 176 84M22 10 14 22 24 28 12 46" stroke="#fff" stroke-width="3"/></g>`)}
      ${cell(4, 'Plötzlich viele Flusen', `<g fill="none" stroke="#10201C" stroke-width="2.200" stroke-linecap="round" stroke-opacity=".85"><path d="M20 18q8 6 4 14t6 12M50 74q10-8 18 0t14-4M126 14q-8 8 2 12t0 12M150 56q8-6 12 2t10 2M118 82q6 6 14 0M30 58q6-2 6 6"/></g><g fill="#10201C" fill-opacity=".85"><circle cx="44" cy="22" r="3"/><circle cx="78" cy="14" r="2.400"/><circle cx="136" cy="66" r="3.200"/><circle cx="160" cy="28" r="2.600"/><circle cx="18" cy="80" r="2.600"/><circle cx="74" cy="54" r="2.200"/><circle cx="100" cy="88" r="2.800"/><circle cx="168" cy="82" r="2.200"/></g>`)}
      ${cell(5, 'Doppelbilder', '', `${back}<g opacity=".95">${play}</g><g opacity=".5" transform="translate(17 -9)">${play}</g>`)}
      ${M(200, 442, 'Schon eins davon: sofort in eine Klinik mit Augen-Notdienst', { fill: c.RED })}`, 'Nach einem Balltreffer am Auge: plötzlich unscharfes Sehen, Ausfälle, ein Vorhang, Lichtblitze, plötzlich viele Flusen oder Doppelbilder – schon eins davon heißt sofort in eine Klinik mit Augen-Notdienst') }

  /* ── limbs ── */
  // Bones of the right foot in the FOOT frame; `med` gives the inner side.
  const bones = med => { const b = d => `<path d="${d}" fill="${BONE}" stroke="${BONE_E}" stroke-width="1.600" stroke-linejoin="round"/>`
    const toes = b('M108 40 126 46Q132 50 126 54L106 52Z')
    return med
      ? b('M-22-160-14-160-10-20-12 4-20 0Z') + b('M-46 30C-48 22-36 18-22 18L14 16C22 18 24 28 18 34L-8 44C-20 56-44 56-48 46-50 40-46 36-46 30Z') + b('M-8 6C0-6 24-8 34 2 40 8 46 10 46 18 44 26 34 28 26 24L0 20C-8 18-12 12-8 6Z') + b('M44 10C52 8 58 14 58 22 58 32 50 36 44 32 40 26 40 16 44 10Z') + b('M60 16 76 22C80 30 78 38 72 40L60 36Z') + b('M78 24C92 26 100 36 112 40 118 44 116 56 108 56 96 54 86 44 76 42Z') + b('M118 42 134 48Q138 54 132 57L116 56Z') + b('M-8-160H30L28-34C32-22 34-12 32-4L6-2C6 8 0 12-5 8-12 2-14-14-12-34Z')
      : b('M2-160H34L32-34C36-22 38-12 36-4H-2V-34Z') + b('M-2 0C6-8 30-8 38 2 46 8 48 14 44 22 34 28 10 24-2 20-8 14-8 6-2 0Z') + b('M-46 30C-48 22-36 18-22 18L8 22 38 28C42 34 40 44 34 46L-10 52C-24 58-44 58-48 48-50 42-46 36-46 30Z') + b('M46 10 58 14 60 28 46 26Z') + b('M62 18 104 38 108 46 100 46 60 30Z') + b('M42 28 60 30 62 44 42 46Z') + toes + b('M54 44C64 40 84 46 106 50 114 52 112 60 104 60L72 58C62 60 52 58 50 54 48 50 50 46 54 44Z') + b('M-14-160H-4L0-30C6-16 6 4 0 12-4 17-10 14-12 6-16-8-14-24-14-40Z') }
  const FOOTM = 'M-34-150C-44-104-30-50-27-22-26-2-44 10-51 32-55 50-46 62-30 62H-14C4 62 10 48 34 46 58 46 66 62 88 62H120C136 62 141 50 132 42 120 34 104 28 92 20 66 6 45-4 35-24 28-52 38-104 42-150Z'
  F['aid-ankle-bones'] = () => {
    const mark = d => `<path d="${d}" fill="none" stroke="${c.PANEL}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#BE2633" stroke-width="9" stroke-linecap="round"/>`
    const spot = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r - 1}" fill="#BE2633" stroke="${c.PANEL}" stroke-width="2"/>`
    const foot = (d, med, m) => `<g clip-path="url(#aid-ankle-bones-c)"><path d="${d}" fill="${SK}" stroke="${EDGE}" stroke-width="2.200"/>${bones(med)}</g>${m}`
    return pic(436, `<defs><clipPath id="aid-ankle-bones-c"><path d="M-70-118H160V80H-70Z"/></clipPath></defs>
      <g transform="translate(112 130)">${foot(FOOT, 0, mark('M-13-30C-14-12-13 6-6 12') + spot(56, 50, 10))}</g>
      <path d="M62 100V144M57 100H67M57 144H67" stroke="${c.INK}" stroke-width="2" fill="none"/>${T(8, 127, '6 cm', { size: 14 })}
      ${T(180, 28, 'Rechter Fuß, Außenseite')}
      ${lead(108, 141, 194, 72)}${T(200, 66, 'Außenknöchel')}${sub(200, 87, 'Spitze oder bis 6 cm')}${sub(200, 105, 'darüber, Hinterkante')}
      ${lead(178, 177, 268, 150)}${T(274, 148, 'Fußaußenkante Mitte,', { size: 15 })}${T(274, 168, 'Knochenvorsprung', { size: 15 })}
      <path d="M8 212H392" stroke="${c.LINE}" stroke-width="1.500"/>
      <g transform="translate(288 344) scale(-1 1)">${foot(FOOTM, 1, mark('M-12-38C-14-18-13 0-5 7') + spot(50, 24, 10))}</g>
      <path d="M338 306V350M333 306H343M333 350H343" stroke="${c.INK}" stroke-width="2" fill="none"/>${T(392, 333, '6 cm', { size: 14, anchor: 'end' })}
      ${T(8, 242, 'Rechter Fuß, Innenseite')}
      ${lead(294, 351, 148, 291)}${T(8, 276, 'Innenknöchel')}${sub(8, 297, 'Spitze oder bis 6 cm')}${sub(8, 315, 'darüber, Hinterkante')}
      ${lead(228, 364, 132, 350)}${T(8, 348, 'Innen, über dem Fußgewölbe', { size: 15 })}${T(8, 368, 'Knochenvorsprung', { size: 15 })}
      ${U(200, 428, 'Druckschmerz an einer roten Stelle: röntgen')}`, 'Vier Knochenstellen zum Abtasten nach dem Umknicken (rechter Fuß): außen die Spitze des Außenknöchels und die Hinterkante bis 6 cm darüber sowie der Vorsprung in der Mitte der Fußaußenkante; innen dieselbe Stelle am Innenknöchel und der Vorsprung über dem Fußgewölbe') }

  F['aid-hold'] = () => {
    const roll = (x, d) => `<path d="M${x - 13} 128H${x + 13}V318H${x - 13}Z" fill="${CLOTH}" stroke="${CLOTH_E}" stroke-width="2"/><path d="M${x - 4 * d} 134V312M${x + 5 * d} 134V312" stroke="${CLOTH_E}" stroke-width="1.200"/><ellipse cx="${x}" cy="318" rx="13" ry="8" fill="${CLOTH}" stroke="${CLOTH_E}" stroke-width="2"/><path d="M${x} 318c4-3 7 1 3 3s-11 0-9-4 13-4 14 2" fill="none" stroke="${CLOTH_E}" stroke-width="1.500"/>`
    return pic(444, `<g transform="translate(104 108) scale(1.18)">${body([[TORSO, c.BLUE], [[54, 24], [72, 94], 15, 11, SK], [[72, 94], [76, 150], 11, 7.5, SK], [[76, 154], [74, 174], 8.5, 6, SK], [[54, 22], [64, 58], 17, 15, c.BLUE], ['M-47 158H47L50 184H-50Z', c.INK]])}<path d="M-17-26V-10Q0 14 17-10V-26Z" fill="${SK}"/>${headF(0, -54, 1)}
      ${body([[[-54, 24], [-66, 96], 15, 11, SK], [[-54, 22], [-61, 58], 17, 15, c.BLUE]])}
      <g transform="rotate(-11 -66 100)">${body([[[-66, 100], [20, 112], 11, 7.5, SK], [[24, 112], [38, 114], 8, 7, SK], [[38, 110], [54, 111], 3.8, 3.2, SK], [[38, 116], [55, 118], 3.8, 3.2, SK], [[36, 121], [50, 124], 3.6, 3, SK], [[26, 108], [38, 99], 4, 3.4, SK]])}</g>
      <path d="M-13-20C-34 0-66 50-82 96-84 112-76 122-62 122L14 114C24 113 26 106 25 97L20 54 15-20C18-4 14 24 8 60L-6 72C-20 50-18 10-13-20Z" fill="${CLOTH}" stroke="${CLOTH_E}" stroke-width="2.200" stroke-linejoin="round"/>
      <path d="M-64 92 18 85M-66 112 18 104" stroke="${CLOTH_E}" stroke-width="1.800" stroke-dasharray="5 4" fill="none"/></g>
      <path d="M212 20V428" stroke="${c.LINE}" stroke-width="1.500"/>
      ${roll(270, 1)}${roll(348, -1)}
      ${body([[[309, 76], [309, 128], 29, 22, SK], [[309, 128], [309, 176], 23, 24, SK], [[309, 176], [309, 270], 24, 14, SK], [[309, 276], [309, 304], 15, 17, SK], ['M274 40H344L340 88H278Z', c.INK]])}
      <path d="M296 126q13-9 26 0M297 142q12 8 24 0M309 158V262" fill="none" stroke="${EDGE}" stroke-width="1.700" stroke-linecap="round" stroke-opacity=".7"/>
      ${body([[[319, 316], [319, 326], 6.5, 6, SK], [[309, 318], [309, 325], 4.2, 4, SK], [[301, 316], [301, 322], 4, 3.6, SK], [[295, 314], [295, 319], 3.5, 3.1, SK], [[290, 309], [289, 313], 3.3, 2.9, SK]])}
      ${M(106, 356, 'So stützen, wie er gebeugt ist')}${U(106, 378, 'Schlinge aus Handtuch oder Kleidung')}${U(106, 398, 'Von vorn, rechter Arm verletzt')}
      ${M(308, 356, 'Gerollte Handtücher beidseitig')}${U(308, 378, 'Verdacht auf Beinbruch: nicht hochlagern')}${U(308, 398, 'Von oben, rechtes Bein verletzt')}
      ${no(30, 425, 9)}${t(46, 431, 'Nicht geradebiegen, nicht einrenken', { bold: 1, fill: c.RED })}
      ${no(236, 425, 9)}${t(250, 431, 'Kein „Lauf mal ein paar Schritte“', { bold: 1, fill: c.RED })}`, 'Nach der Verletzung so ruhigstellen: rechten Arm gebeugt lassen und in eine Schlinge aus Handtuch oder Kleidung legen; rechtes Bein beidseitig mit gerollten Handtüchern stützen; nicht geradebiegen, nicht einrenken') }

  /* ── small injuries ── */
  F['aid-calf'] = () => {
    const hip = [92, 206], sh = [152, 118]
    return pic(286, `<defs>${arrow('aid-calf-a', c.ACC)}</defs><path d="M8 232H392" stroke="${c.LINE}" stroke-width="4" stroke-linecap="round"/>
      ${body([[hip, [168, 158], 20, 14, c.INK], [[150, 169], [178, 156], 14, 13, SKF], [[178, 156], [206, 214], 12, 8, SKF], [[204, 220], [226, 223], 7.5, 5.5, SKF]])}
      ${body([[sh, [212, 142], 10, 8, SKF], [[212, 142], [276, 160], 8, 6, SKF]])}
      ${body([[hip, [182, 211], 21, 15, SK], [[178, 211], [214, 215], 15, 14.5, SK], [[214, 215], [286, 218], 14.5, 8, SK], [[288, 219], [280, 162], 9.5, 6, SK], [[290, 222], [291, 221], 10, 9, SK], [hip, [152, 209], 22, 18, c.INK]])}
      <path d="M192 226C212 238 244 232 266 226 246 224 214 222 192 218Z" fill="#BE2633" fill-opacity=".7"/>
      ${body([[sh, hip, 23, 21, c.BLUE]])}${headS(184, 84, 1.65, 26, { cap: 1 })}
      ${body([[sh, [212, 158], 11, 9, SK], [[212, 158], [270, 168], 9, 6.5, SK], [[274, 166], [287, 160], 7, 5, SK], [sh, [182, 138], 14, 13, c.BLUE]])}
      ${go('M306 154Q296 134 270 130', 'aid-calf-a')}
      ${T(292, 118, 'Zehen zu dir ziehen')}
      ${lead(196, 203, 196, 256)}${M(196, 276, 'Knie gestreckt')}
      ${lead(238, 226, 292, 256)}${T(298, 262, 'Wade mit Krampf')}
      ${T(8, 30, 'Langsam bis zur Spannung ziehen')}${sub(8, 52, 'Halten, nicht wippen,')}${sub(8, 71, 'bis er sich löst')}`, 'Bei Wadenkrampf hinsetzen, Knie strecken und die Zehen mit der Hand langsam zu dir ziehen; bei Spannung halten, nicht wippen') }

  /* ── kit ── */
  F['aid-wrap'] = () => {
    const bands = ['M92 14 78 70', 'M74 2 56 70', 'M58-10 32 70', 'M44-22-24 70', 'M-52 24 44-34', 'M-46-26 48-44', 'M-46-48 48-66', 'M-48-70 50-88', 'M-50-92 52-110']
    return pic(330, `<defs>${arrow('aid-wrap-a', c.ACC)}<clipPath id="aid-wrap-c"><path d="M-70-150H160V80H-70Z"/></clipPath><clipPath id="aid-wrap-d"><path d="${FOOT}"/></clipPath></defs>
      <g transform="translate(92 200) scale(1.25)"><g clip-path="url(#aid-wrap-c)"><path d="${FOOT}" fill="${SK}" stroke="${EDGE}" stroke-width="2"/>${TOES}</g>
      <g clip-path="url(#aid-wrap-d)">${bands.map(d => `<path d="${d}" stroke="#8F8468" stroke-width="29"/><path d="${d}" stroke="#EFE4CB" stroke-width="26.500"/><path d="${d}" stroke="#D9CBA9" stroke-width="1.500" transform="translate(3 -4)"/>`).join('')}</g>
      <path d="M34-104 70-116" stroke="#8F8468" stroke-width="28"/><path d="M33-104 70-116" stroke="#EFE4CB" stroke-width="25.500"/><ellipse cx="72" cy="-116" rx="12" ry="16" transform="rotate(-18 72 -116)" fill="#EFE4CB" stroke="#8F8468" stroke-width="2"/><path d="M72-116c4-4 7 2 3 6s-10-1-8-8 12-6 13 2" fill="none" stroke="#8F8468" stroke-width="1.500"/></g>
      ${go('M214 196C178 178 160 150 160 108', 'aid-wrap-a', c.ACC, 5)}
      ${T(204, 40, 'Vom Fuß zur Wade wickeln')}${sub(204, 62, 'Nicht zu fest; zum Schlafen lösen')}
      ${lead(250, 262, 268, 222)}${T(236, 190, 'Freie Zehen kontrollieren')}${sub(236, 211, 'Farbe, Kälte, Taubheit')}
      ${sub(204, 104, 'Rechter Fuß, Außenseite')}
      ${M(200, 318, 'Taub, kalt, verfärbt, mehr Schmerz: sofort lösen', { fill: c.RED })}`, 'Druckverband nach Verstauchung am rechten Fuß: elastische Binde vom Fuß zur Wade wickeln, nicht zu fest, dann die Zehen prüfen; werden sie taub, kalt, verfärbt oder nimmt der Schmerz zu, sofort lösen') }
})()
