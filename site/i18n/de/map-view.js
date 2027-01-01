/* 底线 · maps. A world map of tennis venues, and the tour season drawn as one path across it. */
(function () {
  'use strict'
  const M = window.TN_MAPS = window.TN_MAPS || { venues: [], land: '' }
  const NS = 'http://www.w3.org/2000/svg', esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  // Pan, wheel, pinch and buttons over an SVG viewBox. `view` is [x, y, w, h] in drawing units.
  function panZoom(box, svg, home, opt) {
    let v = home.slice(), raf = 0, tapped = true
    const aspect = () => { const r = box.getBoundingClientRect(); return (r.width || 4) / (r.height || 3) }
    const lim = () => (opt.max || Math.max(home[2], home[3] * aspect())) * 1.15, min = opt.min // widest view: the whole drawing, tall ones included
    const apply = () => { svg.setAttribute('viewBox', v.map(n => +n.toFixed(2)).join(' ')); opt.onView(v) }
    const fit = q => { // keep the box's aspect, and keep the drawing in sight
      const a = aspect()
      let [x, y, w, h] = q; const cx = x + w / 2, cy = y + h / 2
      if (w / h > a) h = w / a; else w = h * a
      const k = clamp(w, min, lim()) / w; w *= k; h *= k
      const B = opt.bounds, px = clamp(cx, B[0], B[0] + B[2]), py = clamp(cy, B[1], B[1] + B[3])
      return [px - w / 2, py - h / 2, w, h]
    }
    const set = q => { v = fit(q); apply() }
    function fly(q) {
      cancelAnimationFrame(raf); q = fit(q)
      if (calm() || document.hidden) { v = q; return apply() }
      const a = v.slice(), t0 = performance.now()
      const step = now => { const t = clamp((now - t0) / 520, 0, 1), e = t * t * (3 - 2 * t); v = a.map((n, i) => n + (q[i] - n) * e); apply(); if (t < 1) raf = requestAnimationFrame(step) }
      raf = requestAnimationFrame(step)
    }
    const zoom = (k, cx, cy, soft) => { const x = cx == null ? v[0] + v[2] / 2 : cx, y = cy == null ? v[1] + v[3] / 2 : cy, w = clamp(v[2] * k, min, lim()), s = w / v[2], q = [x - (x - v[0]) * s, y - (y - v[1]) * s, w, v[3] * s]; soft ? fly(q) : (cancelAnimationFrame(raf), set(q)) }
    const at = (x, y) => { const r = svg.getBoundingClientRect(); return [v[0] + (x - r.left) / r.width * v[2], v[1] + (y - r.top) / r.height * v[3]] }
    // Plain scrolling moves the page; the wheel zooms only with Ctrl or after the map has been clicked.
    let armed = false
    box.addEventListener('pointerleave', () => { armed = false })
    box.addEventListener('wheel', e => { if (!e.ctrlKey && !armed) return; e.preventDefault(); const p = at(e.clientX, e.clientY); zoom(Math.exp(clamp(e.deltaY, -120, 120) * 0.0022), p[0], p[1]) }, { passive: false })
    const P = new Map(); let gap = 0, start = null
    svg.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); armed = true; tapped = true; start = [e.clientX, e.clientY]; if (P.size === 2) { const q = [...P.values()]; gap = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) } })
    const move = e => {
      if (!P.has(e.pointerId)) return
      const was = P.get(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY])
      if (tapped && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 6) { P.set(e.pointerId, was); return }
      if (tapped) { tapped = false; cancelAnimationFrame(raf); try { svg.setPointerCapture(e.pointerId) } catch (x) { /* pointer already gone */ } }
      const r = svg.getBoundingClientRect()
      if (P.size >= 2) { const q = [...P.values()], g = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]), m = at((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2); if (gap && g) zoom(gap / g, m[0], m[1]); gap = g; return }
      set([v[0] - (e.clientX - was[0]) / r.width * v[2], v[1] - (e.clientY - was[1]) / r.height * v[3], v[2], v[3]])
    }
    svg.addEventListener('pointermove', move)
    ;['pointerup', 'pointercancel'].forEach(n => svg.addEventListener(n, e => { P.delete(e.pointerId); gap = 0 }))
    svg.addEventListener('click', e => { if (!tapped) { e.stopPropagation(); e.preventDefault() } }, true)
    const ro = new ResizeObserver(() => set(v)); ro.observe(box)
    set(home)
    return { fly, zoom, home: () => fly(home), get view() { return v }, at, dispose() { ro.disconnect(); cancelAnimationFrame(raf) } }
  }
  const zoomBtns = '<div class="mo-zoom"><button type="button" data-z="in" aria-label="Vergrößern">＋</button><button type="button" data-z="out" aria-label="Verkleinern">－</button><button type="button" data-z="home" aria-label="Ganze Karte">⌂</button></div>'
  const bindZoom = (el, pz) => el.querySelectorAll('[data-z]').forEach(b => b.addEventListener('click', () => { if (b.dataset.z === 'home') pz().home(); else pz().zoom(b.dataset.z === 'in' ? 0.6 : 1.65, null, null, true) }))

  // Shows as many names as fit, most important first.
  function placeLabels(items, W, H, taken, max = 1e9) {
    const used = taken ? [[0, H - 50, 130, H], ...taken] : [[W - 48, 0, W, 130]]
    let n = 0
    for (const it of items) {
      if (n >= max || it.x < -20 || it.y < -20 || it.x > W + 20 || it.y > H + 20) { it.el.style.display = 'none'; continue }
      const w = it.w, h = 17; let ok = null
      for (const [dx, dy] of [[9, -h / 2], [-9 - w, -h / 2], [-w / 2, -h - 8], [-w / 2, 9]]) {
        const r = [it.x + dx, it.y + dy, it.x + dx + w, it.y + dy + h]
        if (r[0] < 2 || r[1] < 2 || r[2] > W - 2 || r[3] > H - 2) continue
        if (!used.some(u => r[0] < u[2] + 3 && r[2] > u[0] - 3 && r[1] < u[3] + 1 && r[3] > u[1] - 1)) { ok = [dx, dy, r]; break }
      }
      it.el.style.display = ok ? '' : 'none'
      if (ok) { n++; used.push(ok[2]); it.el.style.transform = `translate(${it.x + ok[0]}px,${it.y + ok[1]}px)` }
    }
  }
  const textW = s => [...s].reduce((n, c) => n + (/[\u2e80-\uffff]/.test(c) ? 13 : 7.200), 4)

  // ───────── World ─────────
  const X = lon => ((lon + 540) % 360 - 180 + 180) * 1000 / 360, Y = lat => (84 - lat) * 1000 / 360 * 1.18 // equirectangular, slightly stretched so mid-latitudes keep their shape
  const KINDS = [['', 'Alle'], ['slam', 'Grand Slam'], ['tour', 'Turnierstätten'], ['china', 'Spielen in China'], ['abroad', 'Spielen im Ausland'], ['academy', 'Tennisschulen']]
  const inKind = (r, g) => !g || r.kind === g || (g === 'china' && r.open === true && r.home) || (g === 'abroad' && r.open === true && !r.home)
  // A court from above in the colours of its surface. Drawn from the rules' dimensions, not from a photo.
  function courtPicture(surface) {
    const C = { hard: ['#2F6FAF', '#3F8C66'], clay: ['#C0613A', '#A94F2C'], grass: ['#5C9A4A', '#447C3A'], carpet: ['#7A5B8E', '#4B5B6B'], mixed: ['#2F6FAF', '#C0613A'] }[surface] || ['#2F6FAF', '#3F8C66']
    const s = 11.4, x = m => 200 + m * s, y = m => 88 + m * s, L = 11.885, D = 5.485, S = 4.115, V = 6.4
    const mow = surface === 'grass' ? Array.from({ length: 12 }, (_, i) => `<rect x="${x(-L + i * 1.98)}" y="${y(-D)}" width="${0.99 * s}" height="${2 * D * s}" fill="#fff" fill-opacity=".07"/>`).join('') : ''
    return `<svg viewBox="0 0 400 176" role="img" aria-label="Schema eines Tennisplatzes von oben"><rect width="400" height="176" rx="6" fill="${C[1]}"/><rect x="${x(-L)}" y="${y(-D)}" width="${2 * L * s}" height="${2 * D * s}" fill="${C[0]}"/>${mow}<path d="M${x(-L)} ${y(-D)}H${x(L)}V${y(D)}H${x(-L)}ZM${x(-L)} ${y(-S)}H${x(L)}M${x(-L)} ${y(S)}H${x(L)}M${x(-V)} ${y(-S)}V${y(S)}M${x(V)} ${y(-S)}V${y(S)}M${x(-V)} ${y(0)}H${x(V)}" fill="none" stroke="#fff" stroke-width="1.600"/><path d="M${x(0)} ${y(-V)}V${y(V)}" stroke="#10201C" stroke-width="3"/><path d="M${x(0)} ${y(-V)}V${y(V)}" stroke="#fff" stroke-width="1.200" stroke-dasharray="2 2"/></svg>`
  }
  function mountWorld(el, region) {
    const state = { region }, rs = M.venues, home = [0, 0, 1000, Y(-57)]
    el.innerHTML = `<div class="map-box map-world"><svg class="map-svg" role="group" aria-label="Weltkarte der Plätze, ${rs.length} Orte"><defs><clipPath id="map-edge"><rect x="0" y="-20" width="1000" height="520"/></clipPath></defs><path class="map-land" clip-path="url(#map-edge)" d="${M.land}"/><g class="season" fill="none"></g></svg><div class="map-over"></div>${zoomBtns}</div><div class="season-bar"><button type="button" class="btn small ghost" data-season>Die Saison abfahren</button><p aria-live="polite">Die Profisaison beginnt im Januar auf australischem Hartplatz, im Frühling geht es auf Sand, im Sommer auf Rasen, im Herbst nach Asien.</p></div>`
    const box = el.querySelector('.map-box'), svg = el.querySelector('svg'), over = el.querySelector('.map-over')
    const pts = rs.map(r => { const a = document.createElement('a'); a.className = 'map-dot'; a.dataset.surface = r.surface || ''; a.href = '#venue-' + r.id; a.setAttribute('aria-label', `${r.cn}, ${r.city}`); const l = document.createElement('span'); l.className = 'map-name'; l.textContent = r.cn; l.setAttribute('aria-hidden', 'true'); over.append(a, l); return { r, a, el: l, X: X(r.lon), Y: Y(r.lat), w: textW(r.cn) } })
    const boundsOf = g => { const q = pts.filter(p => inKind(p.r, g)); const x = q.map(p => p.X), y = q.map(p => p.Y), a = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)], pad = Math.max(3, 0.16 * Math.max(a[2] - a[0], a[3] - a[1])); return [a[0] - pad, a[1] - pad, a[2] - a[0] + 2 * pad, a[3] - a[1] + 3.6 * pad] }
    let pz
    const onView = v => {
      const W = box.clientWidth, H = box.clientHeight; if (!W) return
      pts.forEach(p => { p.x = (p.X - v[0]) / v[2] * W; p.y = (p.Y - v[1]) / v[3] * H; const on = inKind(p.r, state.region); p.a.style.transform = `translate(${p.x}px,${p.y}px)`; p.a.classList.toggle('dim', !on); p.a.style.display = p.x < -10 || p.y < -10 || p.x > W + 10 || p.y > H + 10 ? 'none' : '' })
      placeLabels([...pts].sort((a, b) => inKind(b.r, state.region) - inKind(a.r, state.region) || (b.r.star || 0) - (a.r.star || 0)), W, H, pts.filter(p => p.x > -10 && p.x < W + 10).map(p => [p.x - 6, p.y - 6, p.x + 6, p.y + 6]))
    }
    pz = panZoom(box, svg, home, { min: 1.5, bounds: [0, 0, 1000, Y(-57)], onView })
    // Several venues under one finger: zoom in on them first. A keyboard press (detail 0) always opens the link.
    const near = (x, y, d) => pts.filter(p => p.a.style.display !== 'none' && Math.hypot(p.x - x, p.y - y) < d)
    box.addEventListener('click', e => {
      if (!e.detail || e.target.closest('.mo-zoom')) return
      const b = box.getBoundingClientRect(), hit = near(e.clientX - b.left, e.clientY - b.top, 17), link = e.target.closest('.map-dot')
      if (!hit.length) return
      const q = hit.map(p => [p.X, p.Y]), a = [Math.min(...q.map(v => v[0])), Math.min(...q.map(v => v[1])), Math.max(...q.map(v => v[0])), Math.max(...q.map(v => v[1]))]
      if (hit.length > 1 && pz.view[2] > 1.7) { e.preventDefault(); e.stopPropagation(); const w = Math.max(a[2] - a[0], a[3] - a[1], 0.5) * 2.4; pz.fly([(a[0] + a[2] - w) / 2, (a[1] + a[3] - w) / 2, w, w]) } else if (!link) { const c = b.left, d = b.top; hit.sort((m, n) => Math.hypot(m.x + c - e.clientX, m.y + d - e.clientY) - Math.hypot(n.x + c - e.clientX, n.y + d - e.clientY))[0].a.click() }
    }, true)
    bindZoom(el, () => pz)
    // The season: tour stops joined in calendar order. Each leg is drawn, then its stop is named.
    const stops = pts.filter(p => p.r.season).sort((a, b) => a.r.season.order - b.r.season.order), g = svg.querySelector('.season'), bar = el.querySelector('.season-bar'), btn = bar.querySelector('button'), say = bar.querySelector('p'), idle = say.textContent
    if (stops.length < 3) bar.hidden = true
    let run = 0, at = -1
    const stopSeason = () => { clearTimeout(run); at = -1; g.innerHTML = ''; pts.forEach(p => p.a.classList.remove('now')); btn.textContent = 'Die Saison abfahren'; say.textContent = idle }
    const leg = (a, b) => { const dx = b.X - a.X, dy = b.Y - a.Y, l = Math.hypot(dx, dy), k = Math.min(60, l * 0.22); return `M${a.X} ${a.Y}Q${(a.X + b.X) / 2} ${(a.Y + b.Y) / 2 - k} ${b.X} ${b.Y}` }
    const step = () => {
      at++; if (at >= stops.length) { btn.textContent = 'Noch einmal'; say.textContent = 'Eine ganze Saison geschafft. Tipp auf eine Station, um Belag und Anreise zu sehen.'; at = -1; pts.forEach(p => p.a.classList.remove('now')); return }
      const p = stops[at]; pts.forEach(q => q.a.classList.toggle('now', q === p))
      if (at) { const d = document.createElementNS(NS, 'path'); d.setAttribute('d', leg(stops[at - 1], p)); d.setAttribute('pathLength', '1'); g.append(d); if (!calm()) d.animate([{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 700, easing: 'ease-in-out' }) }
      say.innerHTML = `<b>${esc(p.r.season.label)}</b> ${esc(p.r.cn)}`
      run = setTimeout(step, calm() ? 2200 : 1500)
    }
    btn.addEventListener('click', () => { if (at >= 0) return stopSeason(); stopSeason(); state.region = ''; pz.fly(home); btn.textContent = 'Stopp'; step() })
    const go = v => { state.region = v; pz.fly(v ? boundsOf(v) : home) }
    if (state.region) pz.fly(boundsOf(state.region))
    return { go, dispose() { clearTimeout(run); pz.dispose() } }
  }

  window.TN_MAP_VIEW = { mountWorld, courtPicture, KINDS, inKind }
})()
