// Builds the open-source copy: same app, without the scanned book pictures (their copyright belongs to the publishers).
const fs = require('fs'), path = require('path')
const SRC = '/home/user/tennis/site', OUT = process.argv[2] || '/home/user/tennis/repo/site'
fs.rmSync(OUT, { recursive: true, force: true })
const copy = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b) }
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])
let imgs = 0
for (const f of walk(SRC)) {
  const rel = path.relative(SRC, f)
  if (rel.startsWith('img' + path.sep)) continue
  if (rel.startsWith('data' + path.sep)) {
    global.window = {}; require(f); const m = window.TN_MODULES[0]
    for (const a of m.articles || []) a.blocks = a.blocks.filter(b => !(b.type === 'info' && /关于书里的图/.test(b.title || ''))).map(b => { if (b.type === 'img') { imgs++; const { src, ...rest } = b; return rest } if (b.type === 'h' && /^书里的图[:：]/.test(b.text)) return { ...b, text: b.text.replace(/^书里的图[:：]\s*/, '') }; return b })
    fs.mkdirSync(path.dirname(path.join(OUT, rel)), { recursive: true })
    fs.writeFileSync(path.join(OUT, rel), `(window.TN_MODULES = window.TN_MODULES || []).push(${JSON.stringify(m)})\n`)
    delete require.cache[require.resolve(f)]
  } else copy(f, path.join(OUT, rel))
}
console.log('open build: pictures replaced by captions', imgs, '; files', walk(OUT).length)
