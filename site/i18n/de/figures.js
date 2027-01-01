/* 底线 · drawing kit and the shared diagrams. Each figure returns an inline SVG string coloured from the page's theme tokens. */
(function () {
  'use strict'
  const c = { INK: 'var(--ink)', INK2: 'var(--ink-2)', LINE: 'var(--line)', ACC: 'var(--accent)', ACC_T: 'var(--accent-text)', BLUE: 'var(--blue)', GREEN: 'var(--green)', CLAY: 'var(--clay)', SOFT: 'var(--panel-2)', RED: 'var(--danger)', PANEL: 'var(--panel)', GOOD: 'var(--good)', WARN: 'var(--warn)', ACC_SOFT: 'var(--accent-soft)', INFO_SOFT: 'var(--info-soft)', WARN_SOFT: 'var(--warn-soft)', DANGER_SOFT: 'var(--danger-soft)', COURT: 'var(--court)', OUT: 'var(--court-out)', CLINE: 'var(--court-line)', BALL: '#DDF13C', SKIN: '#E3AE87', DARK: '#10201C' }
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" font-family="inherit"><title>${label}</title>${body}</svg>`
  const pic = (h, body, label) => svg(400, h, body, label)
  const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 16}" fill="${o.fill || c.INK}" text-anchor="${o.anchor || 'start'}" font-weight="${o.bold ? 700 : 400}">${s}</text>`
  const sub = (x, y, s, o = {}) => t(x, y, s, { size: 14, fill: c.INK2, ...o })
  const lead = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c.INK2}" stroke-width="1" fill="none"/><circle cx="${x1}" cy="${y1}" r="2.500" fill="${c.INK2}"/>`
  const arrow = (id, color) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0 10 5 0 10Z" fill="${color}"/></marker>`
  const ball = (x, y, r = 9) => `<g transform="translate(${x} ${y}) scale(${r / 10})"><circle r="10" fill="${c.BALL}" stroke="${c.DARK}" stroke-width="1.200"/><path d="M-7.500-6.500c4.500 3.500 4.500 9.500 0 13M7.500-6.500c-4.500 3.500-4.500 9.500 0 13" fill="none" stroke="#fff" stroke-width="1.800"/></g>`
  // Racket seen face-on. (x, y) is the butt, `a` turns it clockwise from pointing up, `s` is its length in units.
  const racket = (x, y, a = 0, s = 150, o = {}) => {
    const k = s / 685, m = []
    for (let i = -6; i <= 6; i++) { const X = i * 18, h = 152 * Math.sqrt(1 - (X / 122) ** 2); m.push(`M${X} ${-515 - h}V${-515 + h}`) }
    for (let i = -8; i <= 8; i++) { const Y = i * 17.5, w = 118 * Math.sqrt(1 - (Y / 158) ** 2); m.push(`M${-w} ${-515 + Y}H${w}`) }
    const fr = o.frame || c.INK
    return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${m.join('')}" stroke="${o.string || c.INK2}" stroke-width="4" stroke-opacity=".75"/><path d="M-14-190C-20-240-70-300-92-395M14-190C20-240 70-300 92-395" stroke="${fr}" stroke-width="20"/><ellipse cx="0" cy="-515" rx="130" ry="168" stroke="${fr}" stroke-width="20"/><path d="M0-200V-14" stroke="${o.grip || c.ACC}" stroke-width="38" stroke-linecap="butt"/><path d="M-22-6H22" stroke="${fr}" stroke-width="16"/></g>`
  }
  // Court from above, long side across the picture. Returns { body, x(m), y(m) }; metres from the centre of the net, x along the court.
  const court = (x0, y0, w, o = {}) => {
    const k = w / 23.77, X = m => x0 + (m + 11.885) * k, Y = m => y0 + (m + 5.485) * k, sw = o.line || 1.6
    return { k, x: X, y: Y, h: 10.97 * k, body: `<rect x="${x0}" y="${y0}" width="${w}" height="${10.97 * k}" fill="${c.COURT}"/><path d="M${X(-11.885)} ${Y(-5.485)}H${X(11.885)}V${Y(5.485)}H${X(-11.885)}ZM${X(-11.885)} ${Y(-4.115)}H${X(11.885)}M${X(-11.885)} ${Y(4.115)}H${X(11.885)}M${X(-6.4)} ${Y(-4.115)}V${Y(4.115)}M${X(6.4)} ${Y(-4.115)}V${Y(4.115)}M${X(-6.4)} ${Y(0)}H${X(6.4)}" fill="none" stroke="${c.CLINE}" stroke-width="${sw}"/><path d="M${X(0)} ${Y(-6.2)}V${Y(6.2)}" stroke="${c.INK}" stroke-width="3"/>` }
  }
  // A person with volume. Joints are absolute points: { head, neck, hip, l: [elbow, hand], r: [elbow, hand], fl: [knee, foot], fr: [knee, foot] }; the r/fr side is drawn in front.
  const person = (p, o = {}) => {
    const s = o.s || 1, shirt = o.shirt || c.BLUE, shorts = o.shorts || c.INK, skin = o.skin || c.SKIN, L = (a, b, w, col) => `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${col}" stroke-width="${w * s}" stroke-linecap="round"/>`, mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
    const leg = q => L(p.hip, q[0], 13, skin) + L(q[0], q[1], 11, skin) + L(p.hip, mid(p.hip, q[0], 0.55), 17, shorts) + `<path d="M${q[1][0] - 3 * s} ${q[1][1]}h${(o.face === 'l' ? -11 : 11) * s}" stroke="${c.INK}" stroke-width="${8 * s}" stroke-linecap="round"/>`
    const arm = q => (q ? L(p.neck, q[0], 9, skin) + L(q[0], q[1], 8, skin) + L(p.neck, mid(p.neck, q[0], 0.5), 12, shirt) : '')
    return `<g fill="none">${arm(p.l)}${p.fl ? leg(p.fl) : ''}${p.fr ? leg(p.fr) : ''}${L(p.neck, p.hip, 25, shirt)}${o.behind || ''}${arm(p.r)}</g><circle cx="${p.head[0]}" cy="${p.head[1]}" r="${12 * s}" fill="${skin}"/><path d="M${p.head[0] - 12.5 * s} ${p.head[1] - 2 * s}a${12.5 * s} ${12.5 * s} 0 0 1 ${25 * s} 0Z" fill="${c.INK}"/><path d="M${p.head[0]} ${p.head[1] - 2 * s}h${(o.face === 'l' ? -19 : 19) * s}" stroke="${c.INK}" stroke-width="${3 * s}" stroke-linecap="round"/>`
  }
  window.TN_FIGS = window.TN_FIGS || {}
  window.TN_FIG_KIT = { svg, pic, t, sub, lead, arrow, ball, racket, court, person, c }
  const F = window.TN_FIGS

  F['court-map'] = () => { const k = court(20, 34, 360); return pic(262, `<rect y="16" width="400" height="204" fill="${c.OUT}"/>${k.body}
    <rect x="${k.x(0)}" y="${k.y(-4.115)}" width="${6.4 * k.k}" height="${4.115 * k.k}" fill="${c.BALL}" fill-opacity=".5"/>
    ${t(k.x(3.2), k.y(-1.7), 'Aufschlagfeld', { anchor: 'middle', bold: 1, fill: c.DARK, size: 15 })}${t(k.x(-9.1), k.y(0.35), 'Hinterfeld', { anchor: 'middle', fill: '#fff', size: 15 })}${t(k.x(9.1), k.y(0.35), 'Hinterfeld', { anchor: 'middle', fill: '#fff', size: 15 })}${t(k.x(-3.2), k.y(2.4), 'Aufschlagfeld', { anchor: 'middle', fill: '#fff', size: 15 })}
    ${sub(20, 240, 'Grundlinie')}${sub(k.x(-6.4), 240, 'Aufschlaglinie', { anchor: 'middle' })}${sub(200, 240, 'Netz', { anchor: 'middle' })}${sub(k.x(6.4), 240, 'Aufschlaglinie', { anchor: 'middle' })}${sub(380, 240, 'Grundlinie', { anchor: 'end' })}
    <path d="M24 226V${k.y(5.485)}M${k.x(-6.4)} 226V${k.y(4.115)}M200 226V${k.y(6.2)}M${k.x(6.4)} 226V${k.y(4.115)}M376 226V${k.y(5.485)}" stroke="${c.INK2}" stroke-width="1"/>`, 'Tennisplatz von oben: Lage von Grundlinie, Aufschlaglinie, Netz und Aufschlagfeldern') }

  F['racket-parts'] = () => pic(330, `${racket(150, 312, 0, 296)}
    ${lead(150, 84, 236, 60)}${t(242, 65, 'Saitenbett', { bold: 1 })}${sub(242, 84, 'Groß: fehlerverzeihend; klein: Kontrolle')}
    ${lead(206, 128, 236, 130)}${t(242, 135, 'Rahmen', { bold: 1 })}
    ${lead(172, 196, 236, 178)}${t(242, 183, 'Schlägerherz', { bold: 1 })}${sub(242, 202, 'Modell und empfohlene Härte')}
    ${lead(158, 262, 236, 246)}${t(242, 251, 'Griff', { bold: 1 })}${sub(242, 270, 'Dicke: Griffgröße')}
    ${lead(154, 310, 236, 304)}${t(242, 309, 'Griffende', { bold: 1 })}`, 'Teile des Tennisschlägers: Saitenbett, Rahmen, Herz, Griff, Griffkappe')
})()
