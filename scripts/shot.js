// usage: node scripts/shot.js '#tool-warmup' out.png [width] [clickSelector]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http')
const ROOT = '/home/user/tennis/site', THREE = '/home/user/tennis/node_modules/three/build/three.min.js'
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg' }
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'text/plain' }); r.end(d) }) })
;(async () => {
  const [hash, out, w, click] = process.argv.slice(2)
  await new Promise(ok => srv.listen(0, ok)); const port = srv.address().port
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: +(w || 390), height: 844 } })
  await page.route(/three(@[\d.]+)?\/build\/three\.min\.js/, r => r.fulfill({ path: THREE, contentType: 'text/javascript' }))
  page.on('pageerror', e => console.log('PAGEERROR', e.message))
  await page.goto(`http://localhost:${port}/index.html?nointro${hash}`); await page.waitForTimeout(900)
  if (click) { await page.click(click); await page.waitForTimeout(2300) }
  await page.screenshot({ path: '/home/user/tennis/shots/' + out, fullPage: process.env.FULL !== '0' }); await b.close(); srv.close()
})()
