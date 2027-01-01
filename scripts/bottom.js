const { chromium, devices } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http')
const ROOT = '/home/user/tennis/site'
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' }
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': T[path.extname(u)] || 'text/plain' }); r.end(d) }) })
;(async () => {
  await new Promise(ok => srv.listen(0, ok)); const b = await chromium.launch()
  const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage()
  const ext = []; p.on('request', q => { if (!q.url().startsWith('http://localhost')) ext.push(q.url()) })
  for (const h of ['#course', '#a-l2-forehand-basic', '#lv-2', '#stars', '#me', '#tools', '#guide', '#motions', '#tool-score', '#community']) {
    await p.goto(`http://localhost:${srv.address().port}/index.html?nointro${h}`); await p.waitForTimeout(700); await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 1e7) }); await p.waitForTimeout(600)
    const m = await p.evaluate(() => { const v = document.getElementById('view'), last = [...v.querySelectorAll('*')].filter(e => e.offsetParent && e.getBoundingClientRect().height > 0).pop(); const tb = document.querySelector('.tabbar').getBoundingClientRect(); const ft = document.querySelector('.foot'); return { sh: document.documentElement.scrollHeight, y: scrollY, ih: innerHeight, viewBottom: Math.round(v.getBoundingClientRect().bottom), tabTop: Math.round(tb.top), foot: ft ? Math.round(ft.getBoundingClientRect().bottom) : null, ovf: getComputedStyle(document.documentElement).overflow + '/' + getComputedStyle(document.body).overflow, cls: document.documentElement.className } })
    console.log(h, JSON.stringify(m))
    if (h === '#a-l2-forehand-basic' || h === '#course') await p.screenshot({ path: '/home/user/tennis/shots/bot' + h.replace('#', '-') + '.png' })
  }
  await p.goto(`http://localhost:${srv.address().port}/index.html?nointro#motion-fh-open`); await p.waitForTimeout(3500); await p.screenshot({ path: '/home/user/tennis/shots/bot-3d.png' }); console.log('3D canvas:', await p.locator('canvas').count(), 'THREE:', await p.evaluate(() => !!window.THREE), 'external requests:', ext.filter(u => /three/.test(u)))
  await b.close(); srv.close()
})()
