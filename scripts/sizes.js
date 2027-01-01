// Screenshots of key pages at several screen sizes, joined into shots/sizes-*.png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http')
const ROOT = process.env.ROOT || '/home/user/tennis/site', OUT = '/home/user/tennis/shots/'
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' }
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': T[path.extname(u)] || 'text/plain' }); r.end(d) }) })
;(async () => {
  await new Promise(ok => srv.listen(0, ok)); const b = await chromium.launch()
  for (const [w, h] of [[320, 568], [768, 1024], [844, 390]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true })
    p.on('pageerror', e => console.log('PAGEERROR', w, e.message))
    for (const hash of ['', '#lv-2', '#a-l2-forehand-basic', '#stars', '#tool-score', '#motion-fh-open', '#tools', '#me']) {
      await p.goto(`http://localhost:${srv.address().port}/index.html?nointro${hash}`); await p.waitForTimeout(hash.startsWith('#motion') ? 2500 : 700)
      await p.screenshot({ path: `${OUT}sz-${w}-${hash.replace('#', '') || 'start'}.png` })
    }
    await p.close()
  }
  await b.close(); srv.close()
})()
