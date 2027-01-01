// Opens pages in a language and reports script errors and how much Chinese is still on screen.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http')
const ROOT = process.env.ROOT || '/home/user/tennis/site', LANG = process.env.L || 'en', W = +(process.env.W || 390)
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': T[path.extname(u)] || 'text/plain' }); r.end(d) }) })
;(async () => {
  await new Promise(ok => srv.listen(0, ok)); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: W < 800 ? 780 : 860 } })
  const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160))); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url().split('/').slice(3).join('/')) })
  const pages = (process.env.PAGES || ',#course,#lv-2,#a-l2-forehand-basic,#motions,#motion-fh-open,#guide,#stars,#star-federer,#event-wimbledon,#tools,#tool-score,#tool-warmup,#tool-diagnose,#tool-plan,#community,#me,#search').split(',')
  for (const h of pages) {
    await p.goto(`http://localhost:${srv.address().port}/index.html?nointro&lang=${LANG}${h}`); await p.waitForTimeout(h.includes('motion-') ? 2500 : 600)
    const m = await p.evaluate(() => { const t = document.body.innerText, han = (t.match(/[\u3400-\u9fff]/g) || []).length; const lines = t.split('\n').filter(l => /[\u3400-\u9fff]/.test(l)); return { len: t.length, han, lines: lines.slice(0, 4).map(l => l.slice(0, 50)), wide: document.documentElement.scrollWidth > innerWidth + 1, lang: document.documentElement.lang } })
    console.log((h || '(start)').padEnd(24), 'chars', String(m.len).padStart(6), 'chinese', String(m.han).padStart(5), m.wide ? 'OVERFLOW' : '', m.han && process.env.SHOW ? JSON.stringify(m.lines) : '')
    if (process.env.SHOT && process.env.SHOT.split(',').includes(h)) await p.screenshot({ path: `/home/user/tennis/shots/i18n-${LANG}-${W}-${h.replace('#', '') || 'start'}.png` })
  }
  console.log('errors', errs.length, [...new Set(errs)].slice(0, 8).join(' | ')); await b.close(); srv.close()
})()
