// Records the promo: drives the real app in Chromium, grabs frames over CDP, ffmpeg joins them.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process')
const ROOT = process.env.SITE || '/home/user/tennis/repo/site', PROMO = '/home/user/tennis/promo', THREE = '/home/user/tennis/node_modules/three/build/three.min.js'
const OUT = process.argv[2] || 'desktop', PHONE = OUT === 'phone'
const W = PHONE ? 600 : 1920, H = PHONE ? 1300 : 1080, DSF = 1, Z = PHONE ? 600 / 390 : 1.5
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' }
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = u.startsWith('/promo/') ? path.join(PROMO, u.slice(7)) : path.join(ROOT, u === '/' ? 'index.html' : u); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'text/plain' }); r.end(d) }) })
const K = +(process.env.K || 1), sleep = ms => new Promise(r => setTimeout(r, ms * K))
;(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}`
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DSF, colorScheme: process.env.DARK ? 'dark' : 'light', hasTouch: false })
  const page = await ctx.newPage()
  await page.route(/three(@[\d.]+)?\/build\/three\.min\.js/, r => r.fulfill({ path: THREE, contentType: 'text/javascript' }))
  await page.addInitScript(([Z, PH]) => { addEventListener('DOMContentLoaded', () => { const isCard = location.pathname.includes('card'); if (!isCard) document.documentElement.style.zoom = Z; dispatchEvent(new Event('resize'));
    const st = document.createElement('style'); st.textContent = `#pcur{position:fixed;left:0;top:0;z-index:99999;width:22px;height:22px;margin:-4px 0 0 -4px;pointer-events:none;transition:transform .12s}#pcur svg{display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}#pcur.dn{transform:scale(.8)}
      #pcap{position:fixed;left:50%;bottom:${PH ? 96 : 34}px;z-index:99998;transform:translate(-50%,20px);opacity:0;transition:opacity .35s,transform .35s cubic-bezier(.2,.8,.2,1);padding:${PH ? '8px 16px' : '10px 26px'};border-radius:99px;background:rgba(7,23,32,.9);color:#fff;font:900 ${PH ? 16 : 23}px "Noto Sans SC",sans-serif;white-space:nowrap;box-shadow:0 14px 40px -10px rgba(0,0,0,.6);pointer-events:none}#pcap.on{opacity:1;transform:translate(-50%,0)}#pcap em{font-style:normal;color:#DDF13C}`
    document.head.appendChild(st)
    if (!isCard) { const c = document.createElement('div'); c.id = 'pcur'; c.innerHTML = '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 2l15 7.5-6.500 1.800L9.200 18Z" fill="#10201C" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'; if (!PH) document.body.appendChild(c)
      addEventListener('mousemove', e => { c.style.left = e.clientX / Z + 'px'; c.style.top = e.clientY / Z + 'px' }, true); addEventListener('mousedown', () => c.classList.add('dn'), true); addEventListener('mouseup', () => c.classList.remove('dn'), true)
      const cap = document.createElement('div'); cap.id = 'pcap'; document.body.appendChild(cap) }
  }) }, [Z, PHONE])
  // frames
  const cdp = await ctx.newCDPSession(page), dir = `${PROMO}/frames-${OUT}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true })
  const frames = []; let on = false
  let last = null
  const put = (data, ts, g) => { const n = `${dir}/${String(frames.length).padStart(5, '0')}.jpg`; fs.writeFileSync(n, Buffer.from(data, 'base64')); frames.push([n, ts, g]) }
  const rec = v => { if (v === on) return; if (last) put(last, Date.now() / 1000, v); on = v }
  cdp.on('Page.screencastFrame', f => { cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); last = f.data; if (!on) return; const gap = false; const n = `${dir}/${String(frames.length).padStart(5, '0')}.jpg`; fs.writeFileSync(n, Buffer.from(f.data, 'base64')); frames.push([n, Date.now() / 1000, false]) })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1, maxWidth: Math.round(W * DSF), maxHeight: Math.round(H * DSF) })
  let mx = W / 2, my = H / 2
  const move = async (x, y, ms = 600) => { const n = Math.max(2, Math.round(ms / 16)); for (let i = 1; i <= n; i++) { const u = i / n, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; await page.mouse.move(mx + (x - mx) * e, my + (y - my) * e); await sleep(14) } mx = x; my = y }
  const to = async (sel, ms, nth = 0) => { const el = page.locator(sel).nth(nth); await el.scrollIntoViewIfNeeded().catch(() => {}); const bb = await el.boundingBox(); if (!bb) throw new Error('no ' + sel); await move(bb.x + bb.width / 2, bb.y + bb.height / 2, ms) }
  const click = async (sel, nth = 0, ms = 650) => { await to(sel, ms, nth); await sleep(160); await page.mouse.down(); await sleep(70); await page.mouse.up() }
  const cap = async t => { await page.evaluate(t => { const c = document.getElementById('pcap'); if (!c) return; c.classList.remove('on'); setTimeout(() => { c.innerHTML = t.replace(/\[(.*?)\]/g, '<em>$1</em>'); if (t) c.classList.add('on') }, t ? 180 : 0) }, t || '') }
  const scroll = async (dy, ms = 900) => { const n = Math.round(ms / 16); for (let i = 0; i < n; i++) { await page.mouse.wheel(0, dy / n); await sleep(15) } }
  const go = async h => { await page.evaluate(h => { location.hash = h }, h); await sleep(350) }
  const card = async (qs, ms) => { await page.goto(`${base}/promo/card.html?${qs}`); await new Promise(r => setTimeout(r, 120)); rec(true); await new Promise(r => setTimeout(r, ms)); rec(false) }
  const app = async h => { await page.goto(`${base}/index.html${h || ''}`); await sleep(500) }

  if (OUT === 'desktop') {
    await page.goto(`${base}/index.html`); await new Promise(r => setTimeout(r, 60)); rec(true); await new Promise(r => setTimeout(r, 2600)); await move(900, 300, 10)
    await cap('[底线] 开源的网球自学应用'); await sleep(7600)
    await cap('[十级课程] 从颠球打到能赢一场比赛'); await scroll(700, 1500); await sleep(900)
    await to('a.shot[href="#lv-4"]', 700); await sleep(500); await to('a.shot[href="#lv-7"]', 700); await sleep(400)
    await click('.surface button[data-v="clay"]'); await sleep(1100); await click('.surface button[data-v="grass"]'); await sleep(1100); await click('.surface button[data-v="hard"]'); await sleep(500)
    await cap('学、练、看，[都在这里]'); await move(1500, 600, 300); await scroll(640, 1500); await sleep(1900); await scroll(430, 1300); await sleep(2000); await scroll(400, 1300); await sleep(1800); await scroll(380, 1300); await sleep(1600)
    await cap('每一级：课程、练习、[过关标准]'); await go('#lv-2'); await sleep(1500); await scroll(420); await sleep(900)
    await click('.lesson', 0); await sleep(1300)
    await cap('[56 个 3D 动作] 能转视角、慢放、看常见错误'); await scroll(420, 800); await sleep(2600)
    await click('.mo-views button', 1); await sleep(1800); await click('.mo-views button', 2); await sleep(1800); await click('.mo-views button', 0); await sleep(900)
    await scroll(900, 1400); await sleep(700); await scroll(900, 1400); await sleep(500)
    await cap('上场前，跟着倒计时 [热身]'); await go('#tool-warmup'); await sleep(900); await click('.wu-btns .btn.primary'); await sleep(3400)
    await cap('[270 多篇] 课程与知识：装备、规则、战术、体能'); await click('.rail .nav a[data-tab="guide"]'); await sleep(1500); await scroll(520, 1100); await sleep(900)
    await cap('[球星与赛事] 看球也能学球'); await click('.rail .nav a[data-tab="stars"]'); await sleep(1500); await scroll(600, 1300); await sleep(900); await scroll(700, 1300); await sleep(700)
    await cap('记分牌、选拍助手、练习计划……[十几个小工具]'); await click('.rail .nav a[data-tab="tools"]'); await sleep(1400); await scroll(380, 900); await sleep(1000)
    await cap(''); await sleep(300); rec(false)
  } else if (OUT === 'outro') {
    await card('t=' + encodeURIComponent('[开源] · 免费 · 无需安装') + '&s=' + encodeURIComponent('纯静态网页，打开就能用。欢迎一起完善。') + '&tags=' + encodeURIComponent('底线 从零学网球|MIT + CC BY-SA|手机电脑都能用'), 4200)
  } else {
    await app('?nointro'); rec(true); await cap(''); await sleep(2600)
    await page.mouse.move(300, 700); await scroll(700, 1300); await sleep(700)
    await go('#lv-3'); await sleep(1400); await scroll(600, 1200); await sleep(600)
    await go('#tool-score'); await cap('场边随手用的 [记分牌]'); await sleep(2200)
    await go('#motions'); await cap('夜场模式也有'); await page.emulateMedia({ colorScheme: "dark" }); await page.evaluate(() => { document.documentElement.dataset.theme = "dark" }); await sleep(1400); await scroll(600, 1200); await sleep(1200); await cap(''); await sleep(300); rec(false)
  }
  await cdp.send('Page.stopScreencast'); await b.close(); srv.close()
  // join frames by their real timestamps
  let list = ''; for (let i = 0; i < frames.length; i++) { const d = i + 1 < frames.length && !frames[i + 1][2] ? Math.min(6, Math.max(.008, frames[i + 1][1] - frames[i][1])) : .5; list += `file '${frames[i][0]}'\nduration ${d.toFixed(4)}\n` } list += `file '${frames[frames.length - 1][0]}'\n`
  fs.writeFileSync(`${dir}/list.txt`, list)
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', `${dir}/list.txt`, '-vf', 'fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', `${PROMO}/${OUT}.mp4`])
  console.log(OUT, 'frames', frames.length, 'seconds', frames.length)
})().catch(e => { console.error(e); process.exit(1) })
