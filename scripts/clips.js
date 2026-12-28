// Records short silent loops of the real app for the landing page: site/media/<name>.mp4 + .jpg poster.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process')
const ROOT = '/home/user/tennis/site', THREE = '/home/user/tennis/node_modules/three/build/three.min.js', TMP = '/tmp/claude-0/s/980252313972/scratchpad/clips'
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' }
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': T[path.extname(u)] || 'text/plain' }); r.end(d) }) })
const sleep = ms => new Promise(r => setTimeout(r, ms)), W = 1000, H = 700, NAV = 68
const CLIPS = {
  motion: { hash: '#motion-' + (process.env.MOTION || 'forehand'), y: 150, pre: 2500, run: async p => { await p.mouse.move(500, 380); await p.mouse.down(); for (let i = 0; i < 60; i++) { await p.mouse.move(500 + i * 4, 380 - Math.sin(i / 10) * 20); await sleep(40) } await p.mouse.up(); await sleep(2600) } },
  warmup: { hash: '#tool-warmup', y: 0, pre: 800, run: async p => { const b = p.locator('#view button', { hasText: /开始/ }).first(); if (await b.count()) await b.click().catch(() => {}); await sleep(5000) } },
  score: { hash: '#tool-score', y: 0, pre: 800, run: async p => { for (const t of ['我得分', '我得分', '对手得分', '我得分', '我得分', '对手得分', '我得分']) { await p.locator('#view button', { hasText: t }).first().click().catch(() => {}); await sleep(650) } await sleep(600) } },
  stars: { hash: '#stars', y: 0, pre: 800, run: async p => { for (let i = 0; i < 150; i++) { await p.mouse.wheel(0, 9); await sleep(30) } await sleep(400) } },
  guide: { hash: '#a-l2-forehand-basic', y: 0, pre: 300, run: async p => { for (let i = 0; i < 110; i++) { await p.mouse.wheel(0, 9); await sleep(30) } } },
}
;(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}`
  fs.mkdirSync(ROOT + '/media', { recursive: true })
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  for (const [name, c] of Object.entries(CLIPS)) {
    if (process.argv[2] && process.argv[2] !== name) continue
    fs.rmSync(TMP, { recursive: true, force: true })
    const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: TMP, size: { width: W, height: H } } }), p = await ctx.newPage()
    await p.route(/three(@[\d.]+)?\/build\/three\.min\.js/, r => r.fulfill({ path: THREE, contentType: 'text/javascript' }))
    const t0 = Date.now(); await p.goto(`${base}/index.html?nointro${c.hash}`); await p.waitForSelector('#view > *'); await sleep(c.pre); if (c.y) await p.evaluate(y => scrollTo(0, y), c.y); await sleep(300)
    const skip = (Date.now() - t0) / 1000; await c.run(p); const dur = (Date.now() - t0) / 1000 - skip
    await ctx.close(); const f = path.join(TMP, fs.readdirSync(TMP)[0])
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(skip), '-t', String(dur), '-i', f, '-vf', `crop=${W}:${H - NAV}:0:${NAV},fps=24,scale=900:-2`, '-an', '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${ROOT}/media/${name}.mp4`])
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '1', '-i', `${ROOT}/media/${name}.mp4`, '-frames:v', '1', '-q:v', '4', `${ROOT}/media/${name}.jpg`])
    console.log(name, dur.toFixed(1), fs.statSync(`${ROOT}/media/${name}.mp4`).size)
  }
  await b.close(); srv.close()
})()
