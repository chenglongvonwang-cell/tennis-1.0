/* 底线 · figures for the fitness, people, safety and culture guides. */
;(function () {
  'use strict'
  const { pic, t, sub, lead, arrow, ball, racket, c } = window.TN_FIG_KIT, F = window.TN_FIGS
  const SKIN2 = '#C68F6A', S = d => Math.sin(d * Math.PI / 180), C = d => Math.cos(d * Math.PI / 180), deg = r => r * 180 / Math.PI
  const P = (o, a, l) => [o[0] + S(a) * l, o[1] + C(a) * l] // angle 0 = straight down, positive = towards the right of the picture
  const n = v => Math.round(v * 10) / 10
  const ln = (a, b, w, col, cap) => `<path d="M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="${cap || 'round'}" fill="none"/>`
  const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  const T = (x, y, s, o) => t(x, y, s, { bold: 1, anchor: 'middle', ...o })
  const U = (x, y, s, o) => sub(x, y, s, { anchor: 'middle', ...o })
  const yes = (x, y, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.GOOD}"/><path d="M${n(x - r * 0.45)} ${n(y + r * 0.05)}l${r * 0.33} ${r * 0.35} ${r * 0.6}-${r * 0.75}" fill="none" stroke="${c.PANEL}" stroke-width="${r * 0.24}" stroke-linecap="round" stroke-linejoin="round"/>`
  const no = (x, y, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.RED}"/><path d="M${n(x - r * 0.38)} ${n(y - r * 0.38)}l${r * 0.76} ${r * 0.76}M${n(x + r * 0.38)} ${n(y - r * 0.38)}l${-r * 0.76} ${r * 0.76}" stroke="${c.PANEL}" stroke-width="${r * 0.24}" stroke-linecap="round"/>`
  const arc = (d, id, col = c.ACC, w = 3, x = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#${id})" ${x}/>`
  const floor = (x1, x2, y) => `<path d="M${x1} ${y}H${x2}" stroke="${c.LINE}" stroke-width="3" stroke-linecap="round"/>`
  const glow = (x, y, rx, ry, a = 0) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${n(x)} ${n(y)})" fill="#FFB020" fill-opacity=".8" stroke="#8A4B00" stroke-width="1"/>`

  // Two-bone limb. q is [angle1, angle2] (each may be [angle, length factor]) or { to: [x, y], b: ±1 } solved so the end lands on the point; b = 0 foreshortens a straight limb.
  const limb = (o, q, l1, l2) => {
    if (!q.to) { const g = (a, v, l) => (Array.isArray(v) ? P(a, v[0], l * v[1]) : P(a, v, l)), j = g(o, q[0], l1); return [j, g(j, q[1], l2)] }
    const dx = q.to[0] - o[0], dy = q.to[1] - o[1], d = Math.hypot(dx, dy), a = deg(Math.atan2(dx, dy))
    if (!q.b || d >= l1 + l2) return [mid(o, q.to, l1 / (l1 + l2)), q.to]
    const k = deg(Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))))
    return [P(o, a + q.b * k, l1), q.to]
  }
  const cap = (h, a, s, kind) => `<g transform="translate(${n(h[0])} ${n(h[1])}) rotate(${n(a)}) scale(${n(s * 100) / 100})">` + ({
    side: `<circle r="12" fill="${c.SKIN}"/><path d="M-12.500-1a12.500 12.500 0 0 1 25 0Z" fill="${c.INK}"/><path d="M6-2H19" stroke="${c.INK}" stroke-width="3.200" stroke-linecap="round"/><circle cx="7" cy="3.500" r="1.300" fill="${c.DARK}"/>`,
    front: `<circle r="12" fill="${c.SKIN}"/><path d="M-12.500-2a12.500 12.500 0 0 1 25 0q-12.500 6-25 0Z" fill="${c.INK}"/><circle cx="-4.200" cy="4" r="1.300" fill="${c.DARK}"/><circle cx="4.200" cy="4" r="1.300" fill="${c.DARK}"/>`,
    back: `<circle r="12" fill="${c.SKIN}"/><path d="M-12.500 3a12.500 12.500 0 1 1 25 0q-12.500 5-25 0Z" fill="${c.INK}"/>`
  })[kind] + '</g>'
  // Seen from the side, facing right. an/af near and far arm, ln/lf near and far leg; nf/ff the foot angles. t is the lean of the trunk, h of the head. Returns the joints and { s: svg }.
  const side = (p, o = {}) => {
    const s = o.s || 1, shirt = o.shirt || c.BLUE, sh = P(p.hip, 180 - p.t, 50 * s), J = { sh, hip: p.hip }
    const leg = (q, near, ft = 90) => { const [k, a] = limb(p.hip, q, 41 * s, 40 * s), f = P(a, ft, 12 * s), col = near ? c.SKIN : SKIN2; J[near ? 'kn' : 'kf'] = k; J[near ? 'an' : 'af'] = a; return ln(k, a, 11.5 * s, col) + ln(p.hip, k, 15 * s, col) + ln(p.hip, mid(p.hip, k, 0.58), 18 * s, c.INK) + ln(a, f, 9.5 * s, c.INK) }
    const arm = (q, near) => { const [e, h] = limb(sh, q, 28 * s, 27 * s), col = near ? c.SKIN : SKIN2; J[near ? 'en' : 'ef'] = e; J[near ? 'hn' : 'hf'] = h; return ln(sh, e, 10.5 * s, col) + ln(e, h, 9 * s, col) + `<circle cx="${n(h[0])}" cy="${n(h[1])}" r="${n(5.6 * s)}" fill="${col}"/>` + ln(sh, mid(sh, e, 0.5), 13.5 * s, shirt) + (near ? '' : ln(sh, mid(sh, e, 0.5), 13.5 * s, 'rgba(0,0,0,.22)')) }
    const ha = p.h === undefined ? p.t : p.h, hd = P(sh, 180 - ha, (o.big ? 26 : 22) * s); J.head = hd
    J.s = `${p.af ? arm(p.af, 0) : ''}${p.lf ? leg(p.lf, 0, p.ff) : ''}${p.behind || ''}${p.ln ? leg(p.ln, 1, p.nf) : ''}${ln(sh, hd, 9 * s, c.SKIN)}${cap(hd, ha, s * (o.big || 1), 'side')}${ln(sh, p.hip, 23 * s, shirt)}${p.mid || ''}${p.an ? arm(p.an, 1) : ''}`
    return J
  }
  // Seen from the front (or back). l/r are the left and right of the picture.
  const front = (p, o = {}) => {
    const s = o.s || 1, shirt = o.shirt || c.BLUE, lean = p.t || 0, nk = P(p.hip, 180 - lean, 52 * s), up = o.shrug || 0, J = { nk, hip: p.hip }
    const at = (b, d, dy = 0) => [b[0] + (C(lean) * d - S(lean) * dy) * s, b[1] + (S(lean) * d + C(lean) * dy) * s]
    const leg = (q, d, k0, ft) => { const h = at(p.hip, d * 9), [k, a] = limb(h, q, 41 * s, 40 * s), f = ft || [d * 6, 3]; J['k' + k0] = k; J['a' + k0] = a; return ln(k, a, 11.5 * s, c.SKIN) + ln(h, k, 15 * s, c.SKIN) + ln(h, mid(h, k, 0.58), 18 * s, c.INK) + ln(a, [a[0] + f[0] * s, a[1] + f[1] * s], 11 * s, c.INK) }
    const arm = (q, d, k0) => { const h = at(nk, d * 15, 7 - up), [e, w] = limb(h, q, 28 * s, 27 * s); J['s' + k0] = h; J['e' + k0] = e; J['h' + k0] = w; return ln(h, e, 10.5 * s, c.SKIN) + ln(e, w, 9 * s, c.SKIN) + `<circle cx="${n(w[0])}" cy="${n(w[1])}" r="${n(5.6 * s)}" fill="${c.SKIN}"/>` + ln(h, mid(h, e, 0.5), 13.5 * s, shirt) }
    const hd = P(nk, 180 - lean, (o.big ? 23 : 19) * s); J.head = hd
    const q = [at(nk, -7, 2), at(nk, 7, 2), at(nk, 15, 7 - up), at(p.hip, 9, -2), at(p.hip, -9, -2), at(nk, -15, 7 - up)].map(v => `${n(v[0])} ${n(v[1])}`)
    const la = p.al ? arm(p.al, -1, 'l') : '', ra = p.ar ? arm(p.ar, 1, 'r') : ''
    J.s = `${p.ll ? leg(p.ll, -1, 'l', p.fl) : ''}${p.lr ? leg(p.lr, 1, 'r', p.fr) : ''}${ln(nk, hd, 10 * s, c.SKIN)}${o.armsBack ? la + ra : ''}<path d="M${q.join('L')}Z" fill="${shirt}" stroke="${shirt}" stroke-width="${10 * s}" stroke-linejoin="round"/>${cap(hd, lean, s * (o.big || 1), o.back ? 'back' : 'front')}${p.mid || ''}${o.armsBack ? '' : la + ra}`
    return J
  }
  const wall = (x, y1, y2, w = 8) => `<rect x="${x}" y="${y1}" width="${w}" height="${y2 - y1}" fill="${c.INK2}" fill-opacity=".55"/>`

  /* ── 体能 ── */
  F['body-warmup-four'] = () => {
    const A = 'body-warmup-four-a', g = 178
    const a = front({ hip: [92, 114], t: -4, ll: { to: [48, g - 7], b: -1 }, lr: { to: [160, g - 7] }, fl: [-5, 1], fr: [8, 1], al: [48, 118], ar: [-48, -118] })
    const b = side({ hip: [296, g - 86], t: -3, lf: [0, 0], af: { to: [232, 62], b: 1 }, ln: [70, 70], nf: 165, an: [-20, 5] })
    const d = front({ hip: [112, 312], ll: [0, 0], al: { to: [36, 262], b: 1 }, lr: [[72, 0.95], [0, 0.85]], fr: [7, 3], ar: [[42, 0.9], [-42, 0.9]] })
    const e = front({ hip: [300, 312], ll: { to: [282, 391] }, lr: { to: [318, 391] }, al: { to: [272, 290], b: -1 }, ar: { to: [310, 284], b: 1 }, mid: racket(258, 293, 80, 122) })
    return pic(456, `<defs>${arrow(A, c.ACC)}</defs>
      ${floor(14, 188, g)}${floor(222, 392, g)}
      ${a.s}${arc('M132 26H74', A)}
      ${wall(220, 22, g)}${b.s}${arc('M322 164Q366 150 374 112', A)}
      <g transform="translate(0 5)">${floor(22, 188, 398)}${floor(222, 392, 398)}${wall(24, 238, 398)}${d.s}${arc('M154 312C140 284 176 270 184 298C190 322 176 338 164 336', A)}
      ${e.s}${arc('M258 330C262 350 338 350 344 326', A)}
      ${T(102, 420, 'Hüftkreisen')}${U(102, 439, 'Knie heben, nach außen kreisen')}${T(306, 420, 'Rumpfdrehen mit Schläger')}${U(306, 439, 'Füße drücken, Hüfte dreht zuerst')}</g>${T(102, 198, 'Seitlicher Ausfallschritt')}${U(102, 217, 'Ein Bein beugen, eins strecken')}${T(306, 198, 'Beinschwung gestreckt')}${U(306, 217, 'Oberkörper bleibt ruhig')}`, 'Vier Aufwärmübungen: seitlicher Ausfallschritt, gestreckter Beinschwung an der Wand, Hüftkreisen an der Wand, Rumpfdrehen mit Schläger in beiden Händen') }

  F['body-band-shoulder'] = () => {
    const A = 'body-band-shoulder-a', band = c.CLAY
    const f = front({ hip: [92, 138], ll: { to: [80, 224] }, lr: { to: [104, 224] }, ar: [10, 4], al: [[0, 1], [-78, 0.95]] }, { s: 1.08 })
    const w = front({ hip: [98, 392], al: [-32, -158], ar: [32, 158] }, { s: 1.15, back: 1 }), z = front({ hip: [302, 392], al: [-52, -165], ar: [52, 165] }, { s: 1.15, back: 1, shrug: 13 })
    const el = f.el, g0 = P(el, 72, 27)
    return pic(462, `<defs>${arrow(A, c.ACC)}${arrow(A + 'r', c.RED)}${arrow(A + 'w', '#fff')}</defs>
      ${floor(20, 190, 232)}<rect x="170" y="34" width="16" height="198" fill="${c.INK2}" fill-opacity=".5"/><circle cx="168" cy="${n(el[1] + 5)}" r="5" fill="${c.INK}"/>
      ${f.s}<path d="M168 ${n(el[1] + 5)}L${n(f.hl[0])} ${n(f.hl[1])}" stroke="${band}" stroke-width="4.500" stroke-linecap="round"/>
      <g opacity=".45">${ln(el, g0, 9.500, c.SKIN)}<circle cx="${n(g0[0])}" cy="${n(g0[1])}" r="6" fill="${c.SKIN}"/></g>
      ${arc(`M${n(g0[0])} ${n(g0[1] + 14)}Q${n(el[0])} ${n(el[1] + 40)} ${n(f.hl[0] - 2)} ${n(f.hl[1] + 13)}`, A)}
      <circle cx="${n(el[0])}" cy="${n(el[1])}" r="9" fill="none" stroke="${c.ACC}" stroke-width="2.500"/>
      ${U(296, 34, 'Blick von oben')}
      <ellipse cx="300" cy="92" rx="42" ry="17" fill="${c.BLUE}"/><path d="M287 96q1 21 13 21t13-21Z" fill="${c.INK2}"/><circle cx="300" cy="90" r="15" fill="${c.INK}"/>
      <g opacity=".45">${ln([256, 98], [290, 134], 11, c.SKIN)}</g>${ln([256, 98], [224, 128], 11, c.SKIN)}<circle cx="223" cy="129" r="7" fill="${c.SKIN}"/>${ln([344, 96], [348, 118], 11, c.SKIN)}<circle cx="256" cy="97" r="9.500" fill="${c.BLUE}"/>
      <path d="M223 129L386 150" stroke="${band}" stroke-width="4.500" stroke-linecap="round"/><circle cx="386" cy="150" r="5" fill="${c.INK}"/>${arc('M284 152Q250 168 226 146', A)}
      ${t(206, 192, 'Ellbogen am Körper, 90° gebeugt', { bold: 1 })}${sub(206, 212, 'Band auf Türklinkenhöhe befestigen')}${sub(206, 231, 'Unterarm langsam nach außen drehen')}
      <path d="M12 250H388" stroke="${c.LINE}" stroke-width="1"/>
      <path d="M${n(w.hl[0])} ${n(w.hl[1])}H${n(w.hr[0])}" stroke="${band}" stroke-width="4.500"/>${w.s}${arc(`M${n(w.nk[0] - 24)} ${n(w.nk[1] + 26)}h17`, A + 'w', '#fff', 3.5)}${arc(`M${n(w.nk[0] + 24)} ${n(w.nk[1] + 26)}h-17`, A + 'w', '#fff', 3.5)}
      <path d="M${n(z.hl[0])} ${n(z.hl[1])}H${n(z.hr[0])}" stroke="${band}" stroke-width="4.500"/>${z.s}${arc('M244 318V292', A + 'r', c.RED)}${arc('M360 318V292', A + 'r', c.RED)}
      ${yes(28, 424)}${t(46, 430, 'W-Übung', { bold: 1 })}${sub(46, 450, 'Schulterblätter zusammenziehen')}${no(232, 424)}${t(250, 430, 'Schultern hochziehen', { bold: 1, fill: c.RED })}${sub(250, 450, 'Schultern zu den Ohren gezogen')}`, 'Außenrotation mit Band: Ellbogen am Körper, 90° gebeugt, Unterarm dreht nach außen; beim W Schulterblätter zusammenziehen, Schultern nicht hochziehen') }

  F['body-core-four'] = () => {
    const A = 'body-core-four-a', g = 104, G = 304
    const a = side({ hip: [106, g - 12], t: -90, af: [-112, -108], an: [180, 180], ln: [100, 98], nf: 180, lf: [178, 92], ff: 180 }, { s: 0.88 })
    const b = side({ hip: [290, g - 42], t: 88, h: 84, ln: [0, -90], nf: -90, lf: [-93, -93], ff: 0, af: [[0, 0.8], [0, 0.72]], an: [94, 94] }, { s: 0.86 })
    const d = front({ hip: [98, G - 33], t: -76, al: [[0, 1], [-90, 0.9]], ar: [70, -8], ll: [78, 78], lr: [78, 78], fl: [3, -8], fr: [3, -8] }, { s: 0.92 })
    return pic(376, `<defs>${arrow(A, c.ACC)}</defs>
      ${floor(10, 190, g)}${floor(212, 392, g)}${floor(10, 190, G)}
      ${a.s}${arc('M22 42Q10 48 8 64', A)}${arc('M172 44Q184 50 184 64', A)}
      ${b.s}${arc('M374 88V68', A)}${arc('M226 88V68', A)}
      ${d.s}
      <rect x="206" y="196" width="9" height="112" fill="${c.INK2}" fill-opacity=".55"/><circle cx="217" cy="222" r="4.500" fill="${c.INK}"/>
      <ellipse cx="312" cy="288" rx="42" ry="17" fill="${c.BLUE}"/>${ln([276, 284], [307, 224], 11, c.SKIN)}${ln([348, 284], [317, 224], 11, c.SKIN)}<circle cx="312" cy="222" r="9.500" fill="${c.SKIN}"/><path d="M217 222H308" stroke="${c.CLAY}" stroke-width="4.500" stroke-linecap="round"/><path d="M299 283q1-21 13-21t13 21Z" fill="${c.INK2}"/><circle cx="312" cy="288" r="15" fill="${c.INK}"/>
      ${arc('M344 254V212', A)}${U(250, 210, 'Band')}
      ${T(100, 130, 'Dead Bug')}${U(100, 150, 'Arm und Bein über Kreuz senken, Rücken am Boden')}${T(300, 130, 'Bird Dog')}${U(300, 150, 'Arm und Bein über Kreuz strecken, Becken ruhig')}
      ${T(100, 332, 'Seitstütz')}${U(100, 352, 'Kopf, Hüfte, Füße in einer Linie')}${T(300, 332, 'Antirotations-Press (von oben)')}${U(300, 352, 'Nach vorn drücken, nicht verdrehen lassen')}`, 'Vier Rumpfübungen: Dead Bug, Bird Dog, Seitstütz, Antirotations-Press') }

  F['body-stretch-four'] = () => {
    const A = 'body-stretch-four-a', g = 148, G = 370
    const a = side({ hip: [92, g - 47], t: 0, ln: [-22, -90], nf: -90, lf: { to: [142, g - 5], b: 1 }, af: [30, 62], an: [30, 62] })
    const chair = `<path d="M222 ${g - 96}V${g}M222 ${g - 52}H284M280 ${g - 52}V${g}" fill="none" stroke="${c.CLAY}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`
    const b = side({ hip: [272, g - 66], t: 32, h: 26, lf: { to: [306, g - 6], b: 1 }, ln: { to: [346, g - 7] }, nf: 168, af: [30, 62], an: [22, 60] })
    const d = side({ hip: [92, G - 78], t: 20, h: 12, ln: { to: [40, G - 6] }, lf: { to: [124, G - 6], b: 1 }, af: { to: [174, G - 124], b: -1 }, an: { to: [174, G - 116], b: -1 } })
    const e = side({ hip: [308, G - 84], t: 8, h: 2, lf: { to: [278, G - 6], b: 1 }, ln: { to: [336, G - 6], b: 1 }, an: [-86, 180] })
    const m = mid(a.hip, a.kn, 0.35), q = mid(b.hip, b.kn, 0.62), k = mid(d.kn, d.an, 0.36)
    return pic(428, `<defs>${arrow(A, c.ACC)}</defs>
      ${floor(14, 188, g)}${floor(212, 392, g)}${floor(14, 188, G)}${floor(212, 392, G)}
      <rect x="22" y="${g - 6}" width="80" height="6" rx="3" fill="${c.ACC}"/>${a.s}${glow(m[0] + 8, m[1] - 2, 6, 14, 20)}${arc('M106 92H134', A)}
      ${chair}${b.s}${glow(q[0] - 4, q[1] + 7, 14, 5, 38)}${arc('M306 4Q326 10 336 28', A)}
      ${wall(180, G - 154, G)}${d.s}${glow(k[0] - 4, k[1] - 2, 5.500, 13, 38)}${arc(`M22 ${G - 34}V${G - 12}`, A)}
      <rect x="${n(e.en[0] - 18)}" y="${G - 164}" width="12" height="164" fill="${c.INK2}" fill-opacity=".55"/>${e.s}${glow(e.sh[0] + 7, e.sh[1] + 9, 6, 12, 8)}${arc(`M${n(e.sh[0] + 26)} ${n(e.sh[1] + 12)}h30`, A)}
      ${T(100, 174, 'Hüftvorderseite')}${U(100, 194, 'Ein Knie aufs Polster, Becken vorschieben')}${T(302, 174, 'Oberschenkelrückseite')}${U(302, 194, 'Rücken gerade, nach vorn neigen')}
      ${T(100, 396, 'Waden')}${U(100, 416, 'Hinteres Bein gestreckt, Ferse am Boden')}${T(302, 396, 'Brust')}${U(302, 416, 'Ellbogen am Türrahmen, halber Schritt')}`, 'Vier statische Dehnungen, Gelb zeigt, wo du den Zug spüren sollst: Hüftvorderseite, Oberschenkelrückseite, Wade, Brust') }

  /* ── 不同人群 ── */
  F['body-kids-racket'] = () => {
    const g = 226, k = 1.7, kid = (x, al) => front({ hip: [x, g - 96], ll: { to: [x - 11, g - 7] }, lr: { to: [x + 11, g - 7] }, al, ar: [10, -4] }, { s: 1.08, big: 1.25, shirt: c.CLAY })
    const a = kid(112, [-14, -8]), b = kid(312, [-30, -14])
    const A = 'body-kids-racket-a', rk = (x, cm, col, name, s) => `${racket(x, 416, 0, cm * k, { grip: col })}<circle cx="${x + 38}" cy="402" r="10" fill="${col}" stroke="${c.DARK}" stroke-width="1.200"/>${T(x, 440, name)}${U(x, 460, s)}`
    return pic(470, `<defs>${arrow(A, c.ACC)}</defs>${floor(20, 180, g)}${floor(214, 384, g)}
      ${a.s}${racket(a.hl[0] + 1, a.hl[1] - 7, 183, 50 * k)}<circle cx="${n(a.hl[0])}" cy="${n(a.hl[1])}" r="7" fill="${c.SKIN}"/>
      <path d="M20 ${g - 9}H78" stroke="${c.ACC}" stroke-width="2" stroke-dasharray="4 4"/>${b.s}${racket(b.hl[0] + 4, b.hl[1] - 6, 214, 66 * k)}<circle cx="${n(b.hl[0])}" cy="${n(b.hl[1])}" r="7" fill="${c.SKIN}"/>
      ${yes(40, 246)}${t(58, 252, 'Passende Länge', { bold: 1 })}${sub(58, 271, 'Arm hängt locker, nichts schleift')}${no(236, 246)}${t(254, 252, 'Zu lang', { bold: 1, fill: c.RED })}${sub(254, 271, 'Kopf schleift, Handgelenk abgeknickt')}
      ${rk(66, 58, '#E0453A', 'Rote Bälle', '43–58 cm')}${rk(200, 63, '#F08A24', 'Orangener Ball', '58–63 cm')}${rk(334, 66, '#4FAE4A', 'Grüner Ball', '63–66 cm')}`, 'Schläger fürs Kind: Bei locker hängendem Arm darf der Schlägerkopf nicht am Boden schleifen; Schlägerlängen für die Stufen Rot, Orange und Grün') }

  F['body-wheelchair-upright'] = () => {
    const g = 304, A = 'body-wheelchair-upright-a'
    const chair = `<circle cx="84" cy="${g - 66}" r="62" fill="none" stroke="${c.INK}" stroke-width="7"/><circle cx="84" cy="${g - 66}" r="52" fill="none" stroke="${c.INK2}" stroke-width="2.500"/><path d="M84 ${g - 118}V${g - 14}M32 ${g - 66}H136M47 ${g - 103}L121 ${g - 29}M121 ${g - 103}L47 ${g - 29}" stroke="${c.INK2}" stroke-width="1.300"/><circle cx="84" cy="${g - 66}" r="7" fill="${c.INK}"/>`
    const frame = `<path d="M62 118V196H132L146 240H178M138 216V${g - 20}" fill="none" stroke="${c.INK2}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="138" cy="${g - 11}" r="9" fill="none" stroke="${c.INK}" stroke-width="5"/>`
    const p = side({ hip: [84, 178], t: 0, lf: [88, 4], ln: [88, 4], an: [16, 62], af: [20, 66] }, { s: 1.22 })
    const cuff = mid(p.sh, p.en, 0.72), tag = (x, y, i) => `<circle cx="${x}" cy="${y - 5}" r="11" fill="${c.ACC}"/><text x="${x}" y="${y}" font-size="14" font-weight="700" fill="${c.PANEL}" text-anchor="middle">${i}</text>`, num = (y, i) => tag(214, y, i)
    const q = side({ hip: [92, 386], t: -90, ln: [90, 90], nf: 178, an: [82, 86] }, { s: 0.8 })
    return pic(420, `<defs>${arrow(A, c.ACC)}</defs>${floor(10, 190, g)}
      ${frame}${p.s}
      <path d="M98 170C116 160 136 160 142 176L144 192" fill="none" stroke="#D9A514" stroke-width="3.500"/><rect x="135" y="190" width="18" height="26" rx="4" fill="#F2D675" stroke="#8A6A00" stroke-width="1.500"/>
      ${ln([cuff[0] - 9, cuff[1] - 2], [cuff[0] + 9, cuff[1] - 6], 16, c.RED, 'butt')}
      ${chair}<path d="M150 224q-12-2-16-12M152 226q14 0 20-10" fill="none" stroke="${c.ACC}" stroke-width="5" stroke-linecap="round"/>${tag(20, 58, 1)}${tag(186, 214, 2)}${tag(166, 184, 3)}${tag(124, 112, 4)}
      ${arc('M20 180V76', A)}
      ${num(52, 1)}${t(232, 53, 'Aufrecht sitzen, nicht hinlegen', { bold: 1 })}${sub(232, 73, 'Beine wenn möglich tief')}
      ${num(116, 2)}${t(232, 117, 'Alles Enge lösen:', { bold: 1 })}${sub(232, 137, 'Kleidung, Gurte, Schuhe, Socken')}
      ${num(180, 3)}${t(232, 181, 'Zuerst Katheter prüfen:', { bold: 1 })}${sub(232, 201, 'geknickt oder verstopft?')}${sub(232, 220, 'Dann Darm und Haut prüfen')}
      ${num(264, 4)}${t(232, 265, 'Blutdruck messen', { bold: 1 })}${sub(232, 285, 'alle 2–5 Minuten')}
      <rect x="10" y="326" width="380" height="84" rx="10" fill="${c.DANGER_SOFT}"/>${floor(24, 176, 397)}${q.s}${no(34, 346)}
      ${t(200, 354, 'Nicht flach hinlegen', { bold: 1, fill: c.RED })}${sub(200, 377, 'Keine rasche Besserung: 120 anrufen (in China)', { fill: c.INK })}${sub(200, 397, 'Niemand vor Ort kann helfen: 120 anrufen (in China)', { fill: c.INK })}`, 'Plötzlich starke Kopfschmerzen bei Querschnittlähmung ab Th6 aufwärts: aufrecht sitzen, nicht hinlegen, Enges lösen, Katheter prüfen, alle 2–5 Minuten Blutdruck messen, ohne rasche Besserung 120 anrufen (in China)') }

  /* ── 场上安全 ── */
  F['body-lightning-where'] = () => {
    const bolt = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M8 0-6 22H3L-4 42 14 16H5L14 0Z" fill="#F4C430" stroke="${c.DARK}" stroke-width="1.200" stroke-linejoin="round"/>`
    const win = (x, y) => `<rect x="${x}" y="${y}" width="20" height="22" fill="#FFE08A" stroke="${c.DARK}" stroke-width="1.500"/><path d="M${x + 10} ${y}v22M${x} ${y + 11}h20" stroke="${c.DARK}" stroke-width="1"/>`
    const cloud = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-34 12a13 13 0 0 1 3-25 20 20 0 0 1 37-7 16 16 0 0 1 27 12 10.500 10.500 0 0 1 1 20Z" fill="#7F8E99"/>`
    const man = (x, y, s) => front({ hip: [x, y - 86 * s], ll: [-4, 0], lr: [4, 0], al: [-12, 6], ar: [12, -6] }, { s, shirt: c.CLAY }).s
    let net = ''; for (let i = 0; i <= 8; i++) net += `M${286 + i * 12} 316V396`; for (let i = 0; i <= 6; i++) net += `M286 ${316 + i * 13}H382`
    return pic(442, `${yes(26, 24)}${t(44, 30, 'Hierhin', { bold: 1, fill: c.GOOD })}
      ${floor(14, 386, 178)}<rect x="36" y="58" width="150" height="120" fill="#C9D3D8" stroke="${c.DARK}" stroke-width="2"/><rect x="28" y="48" width="166" height="13" fill="#8796A0" stroke="${c.DARK}" stroke-width="2"/>${[50, 84, 118, 152].map(x => win(x, 72)).join('')}${win(50, 110)}${win(152, 110)}<rect x="94" y="122" width="34" height="56" fill="#5B6B75" stroke="${c.DARK}" stroke-width="2"/><circle cx="121" cy="151" r="2.500" fill="#fff"/>
      <path d="M232 160v-20q2-10 14-12l22-4 18-24q4-5 12-5h36q9 0 14 7l14 22q14 2 16 14l1 22Z" fill="${c.BLUE}" stroke="${c.DARK}" stroke-width="2" stroke-linejoin="round"/><path d="M280 124l12-17q3-4 8-4h9v21ZM316 103h17q6 0 9 5l10 16h-36Z" fill="#CFE6F5" stroke="${c.DARK}" stroke-width="1.500" stroke-linejoin="round"/><circle cx="266" cy="162" r="14" fill="#33434A" stroke="${c.INK2}" stroke-width="2.500"/><circle cx="266" cy="162" r="6" fill="#C9D3D8"/><circle cx="348" cy="162" r="14" fill="#33434A" stroke="${c.INK2}" stroke-width="2.500"/><circle cx="348" cy="162" r="6" fill="#C9D3D8"/>
      ${T(111, 202, 'Festes Gebäude mit Strom und Wasser')}${T(306, 202, 'Zweite Wahl: Auto mit Blechdach, Fenster zu')}
      <path d="M12 220H388" stroke="${c.LINE}" stroke-width="1"/>${no(26, 244)}${t(44, 250, 'Nicht hierhin', { bold: 1, fill: c.RED })}
      ${floor(10, 390, 398)}${cloud(150, 262)}${cloud(316, 258, 0.9)}${bolt(142, 276, 0.75)}${bolt(322, 270, 0.75)}
      ${man(52, 394, 0.38)}${man(82, 394, 0.38)}<path d="M22 322V396M114 322V396" stroke="#8A5A36" stroke-width="6"/><path d="M6 324L68 286L130 324Z" fill="${c.CLAY}" stroke="${c.DARK}" stroke-width="1.500" stroke-linejoin="round"/>
      <path d="M194 396V350" stroke="#8A5A36" stroke-width="13"/><circle cx="194" cy="330" r="27" fill="#3E8E57"/><circle cx="173" cy="346" r="19" fill="#3E8E57"/><circle cx="215" cy="346" r="19" fill="#3E8E57"/>${man(226, 394, 0.4)}
      <path d="${net}" stroke="${c.INK2}" stroke-width="1"/><path d="M286 396V312M382 396V312M286 314H382" stroke="${c.INK}" stroke-width="3.500"/><path d="M364 396V262" stroke="${c.INK}" stroke-width="5"/><path d="M350 262h28" stroke="${c.INK}" stroke-width="8" stroke-linecap="round"/>
      ${T(68, 422, 'Pavillon, Unterstand')}${T(200, 422, 'Unter großem Baum')}${T(330, 422, 'An Zaun oder Flutlichtmast')}`, 'Bei Gewitter in ein festes Gebäude mit Strom und Wasser oder in ein Metallauto mit festem Dach und geschlossenen Fenstern; nie Pavillon, Unterstand, großer Baum, Zaun oder Lichtmast') }

  F['body-heat-same-temp'] = () => {
    const A = 'body-heat-same-temp-a', g = 262, drop = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-7Q6 1 0 5Q-6 1 0-7Z" fill="#4FA3E0" stroke="${c.DARK}" stroke-width=".8"/>`
    const man = x => front({ hip: [x, g - 90], ll: [-7, -1], lr: [7, 1], al: [-24, 14], ar: [20, 10] }, { s: 1.04 })
    const th = (x, k, col) => `<rect x="${x - 7}" y="126" width="14" height="112" rx="7" fill="${c.PANEL}" stroke="${c.INK}" stroke-width="2"/><circle cx="${x}" cy="244" r="12" fill="${col}" stroke="${c.INK}" stroke-width="2"/><rect x="${x - 3.5}" y="${238 - k}" width="7" height="${k + 4}" rx="3" fill="${col}"/>`
    const a = man(56), b = man(256)
    let rays = ''; for (let i = 0; i < 12; i++) rays += `M${n(46 + S(i * 30) * 24)} ${n(46 + C(i * 30) * 24)}L${n(46 + S(i * 30) * 33)} ${n(46 + C(i * 30) * 33)}`
    return pic(352, `<defs>${arrow(A, c.BLUE)}</defs>
      <rect x="4" y="4" width="192" height="272" rx="10" fill="${c.WARN_SOFT}"/><rect x="204" y="4" width="192" height="272" rx="10" fill="${c.INFO_SOFT}"/>
      <circle cx="46" cy="46" r="18" fill="#F6A821"/><path d="${rays}" stroke="#F6A821" stroke-width="4" stroke-linecap="round"/>
      <path d="M116 146H386" stroke="${c.INK2}" stroke-width="1.500" stroke-dasharray="4 4"/>${floor(14, 100, g)}${floor(214, 304, g)}${a.s}${b.s}
      ${[[36, 116], [80, 112], [26, 150], [88, 146], [40, 136], [72, 158], [42, 222], [72, 228]].map(d => drop(...d)).join('')}
      <path d="M212 74Q212 24 262 22Q312 24 312 74Q300 66 287 74Q275 66 262 74Q249 66 237 74Q224 66 212 74Z" fill="${c.GREEN}" stroke="${c.DARK}" stroke-width="1.500"/><path d="M296 72V${g}" stroke="${c.INK2}" stroke-width="5"/><path d="M262 22V14" stroke="${c.INK2}" stroke-width="5" stroke-linecap="round"/>
      ${arc('M210 120q12-8 22 0', A, c.BLUE)}${arc('M210 214q12-8 22 0', A, c.BLUE)}
      ${th(126, 92, c.INK2)}${th(170, 76, c.RED)}${th(330, 92, c.INK2)}${th(372, 40, c.GOOD)}
      ${U(126, 116, 'Lufttemp.')}${U(170, 116, 'WBGT', { bold: 1 })}${U(330, 116, 'Lufttemp.')}${U(372, 116, 'WBGT', { bold: 1 })}
      ${T(100, 300, 'Sonne, schwül, windstill')}${U(100, 322, 'Schweiß und Hitze bleiben')}${T(300, 300, 'Schatten, trocken, windig')}${U(300, 322, 'Schweiß verdunstet, du kühlst schnell ab')}${U(200, 345, 'Gleiche Lufttemperatur, ganz andere Hitzebelastung')}`, 'Bei gleicher Lufttemperatur ist die WBGT in praller Sonne, bei Schwüle und Windstille höher, im trockenen, windigen Schatten niedriger') }

  F['body-court-hazards'] = () => {
    const k = 16.4, x0 = 12, W = 17.07 * k, y0 = 30, X = m => n(x0 + (m + 8.535) * k), Y = m => n(y0 + m * k), H = (11.885 + 5.48) * k, A = 'body-court-hazards-a', R = x0 + W
    const bag = (x, y) => `<rect x="${x - 15}" y="${y - 8}" width="30" height="16" rx="7" fill="#7A3E9D" stroke="${c.DARK}" stroke-width="1.500"/><path d="M${x - 7} ${y - 8}q7-8 14 0" fill="none" stroke="${c.DARK}" stroke-width="2"/>`
    const wet = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#BFE3FA" stroke="#fff" stroke-width="1.500"/><path d="M${x - rx * 0.5} ${y - 1}q${rx * 0.25}-4 ${rx * 0.5} 0" stroke="#4FA3E0" stroke-width="1.500" fill="none"/>`
    const L = (x1, y1, y2, a, b) => `${lead(x1, y1, R + 10, y2 - 5)}${t(R + 13, y2, a, { bold: 1, size: 15 })}${b ? sub(R + 13, y2 + 18, b) : ''}`
    return pic(388, `<defs>${arrow(A, '#fff')}</defs>
      <rect x="${x0}" y="${y0}" width="${n(W)}" height="${n(H)}" fill="${c.OUT}"/><rect x="${X(-5.485)}" y="${y0}" width="${n(10.97 * k)}" height="${n(11.885 * k)}" fill="${c.COURT}"/>
      <path d="M${X(-5.485)} ${y0}V${Y(11.885)}H${X(5.485)}V${y0}M${X(-4.115)} ${y0}V${Y(11.885)}M${X(4.115)} ${y0}V${Y(11.885)}M${X(-4.115)} ${Y(6.4)}H${X(4.115)}M${X(0)} ${y0}V${Y(6.4)}" fill="none" stroke="#fff" stroke-width="2"/>
      <path d="M${X(-6.4)} ${y0}H${X(6.4)}" stroke="${c.INK}" stroke-width="5"/><path d="M${x0} ${y0}V${n(y0 + H)}H${n(R)}V${y0}" fill="none" stroke="${c.INK}" stroke-width="4" stroke-dasharray="7 3"/>
      ${ball(X(-1.6), Y(1), 6)}${ball(X(2.3), Y(1.500), 6)}${ball(X(1.2), Y(9.6), 6)}${ball(X(-3.6), Y(13), 6)}
      ${wet(X(3.6), Y(12.7), 24, 9)}${wet(X(7), Y(8.6), 12, 18)}
      ${bag(X(0.2), Y(14.1))}${bag(X(-4.6), Y(16.5))}<path d="M${X(-1.1)} ${Y(14.5)}Q${X(-2.4)} ${Y(14.8)} ${X(-3.4)} ${Y(16)}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 5" marker-end="url(#${A})"/>${no(X(1.6), Y(13.6), 8)}${yes(X(-3), Y(16.8), 8)}
      <path d="M${X(-7.7)} ${Y(11.95)}V${Y(17.2)}" stroke="#fff" stroke-width="2" marker-start="url(#${A})" marker-end="url(#${A})"/><path d="M${X(5.55)} ${Y(4.6)}H${X(8.4)}" stroke="#fff" stroke-width="2" marker-start="url(#${A})" marker-end="url(#${A})"/><path d="M${X(-8.4)} ${Y(11.885)}H${X(-5.485)}" stroke="#fff" stroke-width="1.200" stroke-dasharray="3 3"/>
      <text x="${X(-7.3)}" y="${Y(14)}" font-size="14" font-weight="700" fill="#fff">5,48 m</text><text x="${X(7)}" y="${Y(4.2)}" font-size="14" fill="#fff" text-anchor="middle">3,05 m</text>
      ${L(X(2.7), Y(1.500), 60, 'Lose Bälle', 'Wegräumen')}${L(X(7.4), Y(8.3), 172, 'Nässe neben der Seitenlinie', 'trocknet zuletzt')}${L(X(5), Y(12.7), 246, 'Nässe hinter der Grundlinie')}${L(X(1), Y(14.2), 284, 'Taschen', 'An den Zaun stellen')}
      ${U(148, 20, 'Netz')}${U(152, 344, 'Zaun')}${sub(12, 372, 'Meter = empfohlener Auslauf, zum Abbremsen beim Hinterherlaufen')}`, 'Halbes Feld von oben: herumliegende Bälle, Taschen hinter der Grundlinie und Nässe hinter Grund- und Seitenlinie vor dem Spielen beseitigen') }

  F['body-eye-goggles'] = () => {
    const lens = '#A9DCF2', FR = '#4F6B7A', HAIR = '#4A3528'
    const eye = (x, y, r = 1) => `<g transform="translate(${x} ${y}) scale(${r})"><path d="M-14 0Q0-12 14 0Q0 11-14 0Z" fill="#fff" stroke="${c.DARK}" stroke-width="1.500"/><circle r="5.500" fill="#5A3A22"/><circle r="2.500" fill="${c.DARK}"/></g>`
    const mini = (x, body, a, b) => `<ellipse cx="${x}" cy="306" rx="38" ry="28" fill="${c.SKIN}"/>${eye(x - 17, 306, 0.75)}${eye(x + 17, 306, 0.75)}${body}${no(x + 34, 282, 9)}${U(x, 356, a, { fill: c.INK })}${b ? U(x, 374, b) : ''}`
    return pic(386, `<path d="M42 96Q42 34 108 32Q174 34 174 96V124Q172 176 108 190Q44 176 42 124Z" fill="${c.SKIN}"/><path d="M38 88Q34 22 108 20Q182 22 178 88Q160 60 108 60Q56 60 38 88Z" fill="${HAIR}"/><circle cx="40" cy="112" r="9" fill="${c.SKIN}"/><circle cx="176" cy="112" r="9" fill="${c.SKIN}"/>
      ${eye(82, 108, 1.1)}${eye(134, 108, 1.1)}<path d="M108 112v22q-7 4-3 6" fill="none" stroke="#A86F4B" stroke-width="2.500" stroke-linecap="round"/><path d="M92 158q16 9 32 0" fill="none" stroke="#A86F4B" stroke-width="3" stroke-linecap="round"/>
      <path d="M40 98H54M162 98H176" stroke="${FR}" stroke-width="13"/><path d="M50 92Q52 82 66 82H150Q164 82 166 92L164 118Q160 134 142 134Q124 134 116 122Q108 114 100 122Q92 134 74 134Q56 134 52 118Z" fill="${lens}" fill-opacity=".5" stroke="${FR}" stroke-width="6" stroke-linejoin="round"/><path d="M64 96l12-6M130 96l12-6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <path d="M292 28C326 28 334 52 334 74C334 84 330 88 331 94L349 122Q351 129 339 131L341 140Q342 145 337 147L339 153Q338 158 334 160Q338 175 326 179Q312 181 300 173L296 192H250V160C232 140 228 110 232 84C236 48 258 28 292 28Z" fill="${c.SKIN}"/><path d="M334 72C332 34 302 20 274 25C240 31 223 62 227 100C229 118 238 134 247 140L257 134C259 120 256 106 264 94L298 84C302 75 314 72 334 72Z" fill="${HAIR}"/><ellipse cx="270" cy="122" rx="8" ry="12" fill="${SKIN2}"/><path d="M318 151q10 3 19-3" fill="none" stroke="#A86F4B" stroke-width="2.500" stroke-linecap="round"/>
      <path d="M327 91Q311 93 311 99Q317 106 327 106Q331 98 327 91Z" fill="#fff" stroke="${c.DARK}" stroke-width="1.500"/><path d="M328 93Q321 98 328 104.500Q330 98 328 93Z" fill="#5A3A22"/>
      <path d="M229 102L318 95" stroke="${FR}" stroke-width="9"/><path d="M317 77Q350 74 362 92Q362 108 348 114Q332 121 317 117Z" fill="${lens}" fill-opacity=".45" stroke="${FR}" stroke-width="4.500" stroke-linejoin="round"/>
      <path d="M332 98H357" stroke="${c.RED}" stroke-width="2.500"/><path d="M332 94v8M357 94v8" stroke="${c.RED}" stroke-width="2"/>
      ${yes(20, 214)}${t(38, 220, '3-mm-Polycarbonatscheibe', { bold: 1 })}${sub(38, 240, 'Auf Norm ASTM F803 achten')}${t(236, 220, 'Abstand zwischen Rahmen und Auge', { bold: 1 })}${sub(236, 240, 'Rutscht nicht beim Schütteln und Hüpfen')}
      <path d="M12 256H388" stroke="${c.LINE}" stroke-width="1"/>
      ${mini(52, `<circle cx="35" cy="306" r="7" fill="none" stroke="${c.BLUE}" stroke-width="2" stroke-dasharray="2 2"/><circle cx="69" cy="306" r="7" fill="none" stroke="${c.BLUE}" stroke-width="2" stroke-dasharray="2 2"/>`, 'Kontaktlinsen')}
      ${mini(150, `<circle cx="133" cy="306" r="14" fill="${lens}" fill-opacity=".35" stroke="${c.DARK}" stroke-width="2.200"/><circle cx="167" cy="306" r="14" fill="${lens}" fill-opacity=".35" stroke="${c.DARK}" stroke-width="2.200"/><path d="M147 304q3-3 6 0M119 303l-7-3M181 303l7-3" stroke="${c.DARK}" stroke-width="2.200" fill="none"/>`, 'Normale Brille')}
      ${mini(250, `<path d="M216 296h68l-3 14q-4 10-16 9-10-1-13-13h-4q-3 12-13 13-12 1-16-9Z" fill="#2A2F33" stroke="${c.DARK}" stroke-width="2"/><path d="M224 301l8 0M256 301l8 0" stroke="#8FA2AC" stroke-width="3" stroke-linecap="round"/>`, 'Sonnen- oder Radbrille')}
      ${mini(348, `<rect x="316" y="292" width="29" height="28" rx="8" fill="none" stroke="${c.DARK}" stroke-width="5"/><rect x="351" y="292" width="29" height="28" rx="8" fill="none" stroke="${c.DARK}" stroke-width="5"/>`, 'Gestell ohne Gläser')}`, 'Sportschutzbrillen brauchen 3-mm-Polycarbonatscheiben mit Abstand zum Auge; Kontaktlinsen, normale Brillen, Sonnenbrillen und Gestelle ohne Gläser sind kein Ersatz') }

  /* ── 文化 ── */
  F['body-tv-scorebar'] = () => {
    const X0 = 200, pr = (x, d) => { const w = 74 + (d) * 84; return [n(X0 + x * w), n(74 + d * 112)] }
    const quad = (a, b, q, e) => `M${pr(a, q)}L${pr(b, q)}L${pr(b, e)}L${pr(a, e)}Z`
    const line = (a, q, b, e) => `M${pr(a, q)}L${pr(b, e)}`
    const row = (y, name, s1, g, p, serve, hot) => `<text x="60" y="${y}" font-size="19" font-weight="700" fill="#fff">${name}</text>${serve ? ball(88, y - 7, 7) : ''}<text x="146" y="${y}" font-size="19" fill="#C7D3DA" text-anchor="middle">${s1}</text><text x="220" y="${y}" font-size="19" font-weight="700" fill="#fff" text-anchor="middle">${g}</text><text x="312" y="${y}" font-size="19" font-weight="700" fill="${c.DARK}" text-anchor="middle">${p}</text>`
    const man = (x, y, s, col, back) => front({ hip: [x, y - 86 * s], ll: [-12, -4], lr: [12, 4], al: [-30, 40], ar: [38, 100] }, { s, shirt: col, back }).s
    return pic(432, `<rect x="24" y="8" width="352" height="212" rx="10" fill="${c.DARK}" stroke="${c.INK2}" stroke-width="2"/><path d="M160 220h80l10 12H150Z" fill="${c.INK2}"/><rect x="34" y="18" width="332" height="192" fill="#3F8C66"/><rect x="34" y="18" width="332" height="32" fill="#2C4A56"/>
      <path d="${quad(-1, 1, 0, 1)}" fill="#2F6FAF"/><path d="${quad(-1, 1, 0, 1)}${line(-0.75, 0, -0.75, 1)}${line(0.75, 0, 0.75, 1)}${line(-0.75, 0.17, 0.75, 0.17)}${line(-0.75, 0.66, 0.75, 0.66)}${line(0, 0.17, 0, 0.66)}" fill="none" stroke="#fff" stroke-width="1.600"/>
      <path d="M92 ${pr(0, 0.36)[1] - 12}H308V${pr(0, 0.36)[1]}H92Z" fill="#fff" fill-opacity=".28"/><path d="M92 ${pr(0, 0.36)[1] - 12}H308" stroke="#fff" stroke-width="2.500"/>
      ${man(174, 74, 0.24, '#F0B429')}${man(226, 200, 0.36, '#E8EEF2', 1)}
      <g transform="translate(0 138)"><rect x="44" y="26" width="104" height="38" rx="3" fill="#14242C" stroke="#F4C430" stroke-width="2"/><path d="M124 26h22a3 3 0 0 1 2 3v32a3 3 0 0 1-2 3h-22Z" fill="#F4C430"/><path d="M52 38h12M52 53h12" stroke="#fff" stroke-width="3.500"/><circle cx="72" cy="38" r="3" fill="${c.BALL}"/><path d="M88 34v8M108 34v8M88 49v8M108 49v8" stroke="#C7D3DA" stroke-width="3"/><path d="M131 38h10M131 53h10" stroke="${c.DARK}" stroke-width="3.500"/></g>
      <path d="M44 202L34 266M148 202L366 266" stroke="#F4C430" stroke-width="1.500" stroke-dasharray="4 4"/>
      <rect x="34" y="266" width="332" height="76" rx="6" fill="#14242C" stroke="#F4C430" stroke-width="2"/><path d="M266 267H360a5 5 0 0 1 5 5V336a5 5 0 0 1-5 5H266Z" fill="#F4C430"/><path d="M34 304H366M108 266V342M184 266V342" stroke="#4A5F69" stroke-width="1"/>
      ${row(292, 'A', 6, 3, 30, 1)}${row(330, 'B', 4, 3, 40, 0)}
      <path d="M88 344V358M146 344V384M220 344V358M312 344V384" stroke="${c.INK2}" stroke-width="1"/>
      ${T(88, 374, 'Wer aufschlägt', { size: 15 })}${T(146, 400, 'Beendete Sätze', { size: 15 })}${T(220, 374, 'Spiele im Satz', { size: 15 })}${T(312, 400, 'Punkte im Spiel', { size: 15 })}
      ${T(200, 425, 'A schlägt auf und liegt zurück: Ein Punkt noch, dann hat B das Break', { fill: c.ACC_T })}`, 'TV-Anzeige lesen: Der Ball markiert, wer aufschlägt; rechts folgen beendete Sätze, Spiele im laufenden Satz und Punkte im laufenden Spiel') }

  F['body-slam-surfaces'] = () => {
    const tile = (x, y, out, inn, id, arcs, extra, name, s) => {
      const q = (a, d) => [n(x + 92 + a * (44 + d * 38)), n(y + 14 + d * 60)], l = (a, d, b, e) => `M${q(a, d)}L${q(b, e)}`
      return `<rect x="${x}" y="${y}" width="184" height="86" rx="6" fill="${out}"/><path d="M${q(-1, 0)}L${q(1, 0)}L${q(1, 1)}L${q(-1, 1)}Z" fill="${inn}"/>${extra(q)}<path d="M${q(-1, 0)}L${q(1, 0)}L${q(1, 1)}L${q(-1, 1)}Z${l(-0.75, 0, -0.75, 1)}${l(0.75, 0, 0.75, 1)}${l(-0.75, 0.16, 0.75, 0.16)}${l(-0.75, 0.68, 0.75, 0.68)}${l(0, 0.16, 0, 0.68)}" fill="none" stroke="#fff" stroke-width="1.500"/><path d="M${x + 38} ${y + 30}H${x + 146}V${y + 38}H${x + 38}Z" fill="#fff" fill-opacity=".35"/><path d="M${x + 38} ${y + 30}H${x + 146}" stroke="#fff" stroke-width="2"/>
      <rect x="${x}" y="${y + 146}" width="184" height="9" rx="2" fill="${inn}"/><path d="M${x + 8} ${y + 98}L${x + 62} ${y + 139}Q${x + 62 + arcs[0]} ${y + 2 * arcs[1] - 139} ${x + 62 + 2 * arcs[0]} ${y + 139}" fill="none" stroke="${c.INK2}" stroke-width="2" stroke-dasharray="5 4"/>${ball(x + 62, y + 138, 7)}
      ${T(x + 92, y + 178, name)}${U(x + 92, y + 197, s)}` }
    const none = () => ''
    const worn = q => `<path d="M${q(-0.6, 0.93)}L${q(0.6, 0.93)}L${q(0.55, 1.1)}L${q(-0.55, 1.1)}Z" fill="#C2A878"/>`, marks = q => `<path d="M${q(-0.4, 0.9)}l20 5M${q(0.3, 0.88)}l-18 7M${q(0.5, 0.5)}l5 2" stroke="#8E3F1F" stroke-width="3" stroke-linecap="round"/>`
    const stripes = (x, y) => Array.from({ length: 6 }, (_, i) => `<rect x="${x + 6 + i * 30}" y="${y}" width="15" height="86" fill="#fff" fill-opacity=".08"/>`).join('')
    const B = (x, y, h) => `<path d="M${x + 114} ${y + h}H${x + 164}" stroke="${c.ACC}" stroke-width="1.500" stroke-dasharray="3 3"/><path d="M${x + 174} ${y + 143}V${y + h}" stroke="${c.ACC}" stroke-width="3"/><path d="M${x + 168} ${y + h}h12M${x + 168} ${y + 143}h12" stroke="${c.ACC}" stroke-width="3"/>`
    return pic(422, `${tile(8, 8, '#4E9BD1', '#1F62B0', 'a', [46, 110], none, 'Australian Open: Hartplatz', 'Gleichmäßiger Absprung')}${B(8, 8, 110)}
      ${tile(208, 8, '#C4622F', '#C4622F', 'b', [42, 96], marks, 'French Open: Sand', 'Langsam, hoher Absprung')}${B(208, 8, 96)}
      ${tile(8, 216, '#4C8F3C', '#4C8F3C', 'c', [49, 124], worn, 'Wimbledon: Rasen', 'Schnell, flacher Absprung')}${stripes(8, 216)}${B(8, 216, 124)}
      ${tile(208, 216, '#4B8B57', '#2B5C9E', 'd', [46, 110], none, 'US Open: Hartplatz', 'Das letzte im Jahr')}${B(208, 216, 110)}`, 'Beläge der Grand Slams: Australian Open und US Open auf blauem Hartplatz, French Open auf Sand (langsam, hoher Absprung), Wimbledon auf Rasen (schnell, flacher Absprung)') }
})()
