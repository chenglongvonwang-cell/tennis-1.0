// Walks the reading flow on a phone-sized screen and saves screenshots to shots/ux-*.png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http')
const ROOT = process.env.ROOT || '/home/user/tennis/site', OUT = '/home/user/tennis/shots/'
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' }
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': T[path.extname(u)] || 'text/plain' }); r.end(d) }) })
;(async () => {
  await new Promise(ok => srv.listen(0, ok)); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } })
  p.on('pageerror', e => console.log('PAGEERROR', e.message))
  await p.route(/three/, r => r.abort())
  await p.goto(`http://localhost:${srv.address().port}/index.html?nointro#a-l2-forehand-basic`); await p.waitForTimeout(900)
  await p.screenshot({ path: OUT + 'ux-1-top.png' })
  await p.click('.topbar .search input'); await p.waitForTimeout(300); await p.screenshot({ path: OUT + 'ux-2-search.png', clip: { x: 0, y: 0, width: 390, height: 160 } })
  await p.keyboard.press('Escape')
  await p.click('[data-act="done"]'); await p.waitForTimeout(500)
  await p.locator('.next-up').scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await p.screenshot({ path: OUT + 'ux-3-next.png' })
  console.log('toTop hidden:', await p.locator('.to-top').isHidden())
  const fig = p.locator('figure.shot img').first()
  if (await fig.count()) { await fig.scrollIntoViewIfNeeded(); await fig.click(); await p.waitForTimeout(400); await p.screenshot({ path: OUT + 'ux-4-zoom.png' }); await p.keyboard.press('Escape'); console.log('zoom closed:', await p.locator('.zoom').isHidden()) }
  await p.evaluate(() => window.scrollTo(0, 0)); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(500); console.log('after →', await p.evaluate(() => location.hash))
  await p.goto(`http://localhost:${srv.address().port}/index.html?nointro#me`); await p.waitForTimeout(500); await p.click('[data-act="fs"][data-v="xl"]'); await p.waitForTimeout(300)
  await p.evaluate(() => { location.hash = '#a-l2-forehand-basic' }); await p.waitForTimeout(700); await p.evaluate(() => window.scrollTo(0, 500)); await p.waitForTimeout(300); await p.screenshot({ path: OUT + 'ux-5-xl.png' })
  await b.close(); srv.close()
})()
