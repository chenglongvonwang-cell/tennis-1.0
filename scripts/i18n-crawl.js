// Open every page of the local site, report console errors, dead internal links and broken images.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http')
const ROOT = '/home/user/tennis/site', THREE = '/home/user/tennis/node_modules/three/build/three.min.js'
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' }
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d) }) })
;(async () => {
  await new Promise(ok => srv.listen(8766, ok))
  const b = await chromium.launch(), widths = (process.env.W || '390').split(',').map(Number)
  const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null
  let bad = 0
  for (const w of widths) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 } }), page = await ctx.newPage()
    await page.route(/three(@[\d.]+)?\/build\/three\.min\.js/, r => r.fulfill({ path: THREE, contentType: 'text/javascript' }))
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort())
    const errs = []; page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|net::ERR_FAILED/.test(m.text())) errs.push(m.text()) }); page.on('pageerror', e => errs.push('PAGEERROR ' + e.message))
    page.on('response', r => { if (r.status() === 404) errs.push('404 ' + r.url()) })
    await page.goto('http://localhost:8766/index.html?nointro&lang=' + (process.env.L || 'en') + '#home'); await page.waitForSelector('#view > *', { state: 'attached' })
    const seen = new Set(['#home']), queue = ['#home', '#guide', '#motions', '#tools', '#community', '#me', '#map', '#sos', '#glossary', '#drills', '#sources', '#search']
    queue.forEach(h => seen.add(h)); let n = 0
    while (queue.length) {
      const h = queue.shift(); if (only && !only.test(h) && !/^#(home|guide|motions|tools)$/.test(h)) continue
      errs.length = 0
      await page.evaluate(x => { location.hash = x }, h); await page.waitForTimeout(h.startsWith('#motion') ? 350 : 60)
      const r = await page.evaluate(() => { const v = document.getElementById('view'); return {
        nf: /没找到|找不到|不存在/.test((v.querySelector('h1') || {}).textContent || '') , empty: v.textContent.trim().length < 40,
        links: [...v.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')),
        imgs: [...v.querySelectorAll('img')].filter(i => i.complete && !i.naturalWidth && !i.loading).map(i => i.getAttribute('src').slice(0, 60)),
        wide: document.documentElement.scrollWidth > window.innerWidth + 2, han: (v.innerText.match(/[\u3400-\u9fff]/g) || []).length, hl: v.innerText.split('\n').filter(l => /[\u3400-\u9fff]/.test(l)).slice(0, 2).map(l => l.slice(0, 40)) } })
      n++
      const probs = [...errs]; if (r.nf) probs.push('NOT FOUND'); if (r.empty) probs.push('EMPTY'); if (r.imgs.length) probs.push('IMG ' + r.imgs.join(',')); if (r.wide) probs.push('OVERFLOW'); if (r.han) probs.push('HAN ' + r.han + ' ' + r.hl.join(' / '))
      if (probs.length) { bad++; console.log(w, h, '→', [...new Set(probs)].join(' | ').slice(0, 400)) }
      for (const l of r.links) if (!seen.has(l) && l.length > 1) { seen.add(l); queue.push(l) }
    }
    console.log(`width ${w}: ${n} pages`); await ctx.close()
  }
  // every book image file must exist and be referenced
  const used = new Set(); for (const f of fs.readdirSync(ROOT + '/data')) for (const m of fs.readFileSync(path.join(ROOT, 'data', f), 'utf8').matchAll(/img\/b\d\d-[a-z0-9-]+\.jpg/g)) used.add(m[0].slice(4))
  const have = new Set(fs.existsSync(ROOT + '/img') ? fs.readdirSync(ROOT + '/img') : [])
  for (const u of used) if (!have.has(u)) { bad++; console.log('缺图', u) }
  console.log('未被引用的图', [...have].filter(x => !used.has(x)).length, '问题页', bad)
  await b.close(); srv.close()
})()
