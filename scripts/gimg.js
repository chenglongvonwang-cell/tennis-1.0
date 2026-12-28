// usage: node scripts/gimg.js "<query>" out.png
const { chromium } = require('playwright')
;(async () => {
  const [q, out] = process.argv.slice(2)
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } })
  const page = await b.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' })
  const r = await page.goto('https://www.google.com/search?udm=2&hl=en&q=' + encodeURIComponent(q), { waitUntil: 'domcontentloaded', timeout: 45000 })
  await page.waitForTimeout(3000)
  console.log(r.status(), page.url().slice(0, 120), (await page.title()))
  await page.screenshot({ path: out }); await b.close()
})().catch(e => { console.log('ERR', e.message.slice(0, 300)); process.exit(1) })
