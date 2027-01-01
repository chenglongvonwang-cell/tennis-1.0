// Motion layer: everything here is decoration. The page is complete without it, and reduced-motion turns it off.
(function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const root = document.documentElement, view = document.getElementById('view')
  if (still.matches || !view) return
  root.classList.add('fx')

  // Sliding highlights for the side rail and the phone tab bar.
  const nav = document.querySelector('.nav'), tabbar = document.querySelector('.tabbar')
  const navPill = nav && nav.appendChild(Object.assign(document.createElement('span'), { className: 'nav-pill' }))
  const tabPill = tabbar && tabbar.insertBefore(Object.assign(document.createElement('span'), { className: 'tab-pill' }), tabbar.firstChild)
  function pills() {
    if (navPill) { const a = nav.querySelector('a[aria-current="page"]'); navPill.style.opacity = a ? 1 : 0; if (a) { navPill.style.setProperty('--y', a.offsetTop + 'px'); navPill.style.setProperty('--x', a.offsetLeft + 'px'); navPill.style.width = a.offsetWidth + 'px'; navPill.style.height = a.offsetHeight + 'px' } }
    if (tabPill) { const links = [...tabbar.querySelectorAll('a')], i = links.findIndex(a => a.getAttribute('aria-current') === 'page'); tabPill.classList.toggle('off', i < 0); if (i >= 0) tabPill.style.setProperty('--i', i) }
  }

  // The live ball on the home court. It follows the same path the strobe dots mark.
  let raf = 0
  function fly() {
    cancelAnimationFrame(raf)
    const box = document.getElementById('court-hero'); if (!box || !box._fly) return
    box.querySelectorAll('.fly-ball,.fly-shadow').forEach(e => e.remove())
    const ball = box.appendChild(Object.assign(document.createElement('i'), { className: 'fly-ball' })), sh = box.appendChild(Object.assign(document.createElement('i'), { className: 'fly-shadow' }))
    const f = box._fly, T = 5200, t0 = performance.now()
    const step = now => {
      if (!ball.isConnected) return
      const u = ((now - t0) % T) / T, q = f.at(f.x0 + (f.x1 - f.x0) * u), d = Math.max(7, q[2] * 2)
      ball.style.transform = `translate(${q[0] - d / 2}px,${q[1] - d / 2}px) scale(${d / 2})`
      sh.style.transform = `translate(${q[3] - d / 2}px,${q[4]}px) scale(${d / 2},${d / 2.4})`
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
  }

  // Scoreboard digits count up once per visit to the page.
  function count() {
    view.querySelectorAll('.scoreboard b').forEach(b => {
      const node = b.firstChild; if (!node || node.nodeType !== 3) return
      const end = parseInt(node.nodeValue, 10); if (!(end > 0)) return
      const t0 = performance.now(), run = now => { const u = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - u, 3); node.nodeValue = Math.round(end * e) + (u < 1 ? '' : ''); if (u < 1 && b.isConnected) requestAnimationFrame(run); else node.nodeValue = String(end) }
      requestAnimationFrame(run)
    })
  }

  const bar = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'read-bar' }))
  let reading = false
  function onScroll() {
    root.classList.toggle('scrolled', scrollY > 6)
    if (reading) { const h = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--p', h > 0 ? Math.min(1, scrollY / h) : 0) }
  }
  addEventListener('scroll', onScroll, { passive: true })

  function after(e) {
    const d = (e && e.detail) || { routeChanged: true, name: 'home' }
    pills()
    reading = d.name === 'article' || d.name === 'star' || d.name === 'event'; bar.classList.toggle('on', reading); onScroll()
    if (d.name === 'home' || d.name === 'course') fly()
    if (d.routeChanged) {
      view.querySelectorAll('.shelves, .tool-grid, .rows, .lessons, .band, .mo-grid, .mo-strip').forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--n', i)))
      view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter')
      if (d.name === 'course') count()
    }
  }
  // Opening: about a second and a half, once per visit. Any click, tap or key skips it.
  const intro = document.getElementById('intro')
  if (intro && root.classList.contains('intro')) { const end = () => { root.classList.add('intro-out'); setTimeout(() => { root.classList.remove('intro', 'intro-out'); intro.remove() }, 520) }; const t = setTimeout(end, 1650); ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { clearTimeout(t); end() }, { once: true })) }

  // Landing page: hero slides cross-fade, sections rise as they scroll in, clips play only while visible.
  let slideT = 0
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); const v = e.target.querySelector('video'); if (v) { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() } }), { rootMargin: '0px 0px -12% 0px' })
  function landing() {
    clearInterval(slideT); const s = [...document.querySelectorAll('.lp-slides img')]
    if (s.length > 1) { let n = 0; slideT = setInterval(() => { s[n].classList.remove('on'); n = (n + 1) % s.length; s[n].classList.add('on') }, 5200) }
    document.querySelectorAll('.lp-sec, .lp-tile, .lp-head').forEach(el => io.observe(el))
  }
  document.addEventListener('tn:render', landing)
  landing()

  document.addEventListener('tn:render', after)
  addEventListener('resize', () => { pills(); setTimeout(fly, 160) })
  after()
})()
