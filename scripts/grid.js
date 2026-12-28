const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http')
const ROOT = '/home/user/tennis/site'
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg' }
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': T[path.extname(u)] || 'text/plain' }); r.end(d) }) })
;(async () => { await new Promise(ok => srv.listen(0, ok)); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 900 } })
  await p.goto(`http://localhost:${srv.address().port}/index.html?nointro#stars`); await p.waitForTimeout(1200)
  await p.evaluate(() => document.querySelectorAll('img').forEach(i => i.loading = 'eager')); await p.waitForTimeout(800)
  await p.locator('.st-grid').first().screenshot({ path: '/home/user/tennis/shots/ph-grid.png' }); await b.close(); srv.close() })()
