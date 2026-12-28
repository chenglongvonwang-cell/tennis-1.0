// Rebuild site/data from orig-data + new/*.json. Re-runnable.
const fs = require('fs'), path = require('path')
const ROOT = '/home/user/tennis', OUT = ROOT + '/site/data'
const mods = {} // file -> module object
for (const f of fs.readdirSync(ROOT + '/orig-data')) { global.window = {}; require(path.join(ROOT, 'orig-data', f)); mods[f] = window.TN_MODULES[0]; delete require.cache[require.resolve(path.join(ROOT, 'orig-data', f))] }
const byId = new Map(); for (const m of Object.values(mods)) for (const a of m.articles || []) byId.set(a.id, a)
const levels = new Map(); for (const m of Object.values(mods)) for (const l of m.levels || []) levels.set(l.n, l)
const report = [], newMods = []
const order = (process.env.ORDER || '').split(',').filter(Boolean)
const files = fs.readdirSync(ROOT + '/new').filter(f => f.endsWith('.json')).sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99) || a.localeCompare(b))
const seenTitle = new Map()
const REVIEWS = fs.readdirSync(ROOT).filter(x => /^review-.*\.json$/.test(x)).map(x => JSON.parse(fs.readFileSync(path.join(ROOT, x), 'utf8'))); let fixed = 0
for (const f of files) {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'new', f), 'utf8')), name = f.replace('.json', '')
  // medical review: exact-text fixes and block removals, per article or patch
  for (const rv of REVIEWS) {
    const items = id => [...(j.articles || []), ...(j.patches || [])].filter(x => x.id === id)
    for (const x of (rv.fixes || []).filter(x => x.file === f)) { let hit = 0; for (const it of items(x.where)) { const t = JSON.stringify(it.blocks), q = JSON.stringify(x.find).slice(1, -1), r = JSON.stringify(x.replace || '').slice(1, -1); if (t.includes(q)) { it.blocks = JSON.parse(t.split(q).join(r)); hit++ } else if (it.takeaways && JSON.stringify(it.takeaways).includes(q)) { it.takeaways = JSON.parse(JSON.stringify(it.takeaways).split(q).join(r)); hit++ } else if ((it.summary || '').includes(x.find)) { it.summary = it.summary.split(x.find).join(x.replace || ''); hit++ } } if (!hit) report.push(`?? 复核修改未命中 ${f} ${x.where}: ${x.find.slice(0, 24)}`); else fixed++ }
    for (const x of (rv.remove_blocks || []).filter(x => x.file === f)) { let hit = 0; for (const it of items(x.where)) { const n = it.blocks.length; it.blocks = it.blocks.filter(b => !JSON.stringify(b).includes(JSON.stringify(x.match).slice(1, -1))); hit += n - it.blocks.length } if (!hit) report.push(`?? 复核删除未命中 ${f} ${x.where}`); else fixed++ }
  }
  const arts = []
  for (const a of j.articles || []) {
    if (byId.has(a.id)) { report.push(`!! ${name}: 重复 id ${a.id}，跳过`); continue }
    const after = a.after; delete a.after
    if (a.section === 'course') {
      const l = levels.get(a.level); if (!l) { report.push(`!! ${name}: ${a.id} level 不存在`); continue }
      const i = l.lessons.indexOf(after); l.lessons.splice(i < 0 ? l.lessons.length : i + 1, 0, a.id)
    }
    a.sources = a.sources || []; byId.set(a.id, a); arts.push(a)
    if (seenTitle.has(a.title)) report.push(`?? 标题重复：${a.title}（${seenTitle.get(a.title)} / ${a.id}）`); seenTitle.set(a.title, a.id)
  }
  for (const p of j.patches || []) {
    const a = byId.get(p.id); if (!a) { report.push(`!! ${name}: 补丁目标不存在 ${p.id}`); continue }
    let at = a.blocks.length; for (let i = a.blocks.length - 1; i >= 0; i--) if (a.blocks[i].type === 'quiz') { at = i; break }
    a.blocks.splice(at, 0, ...p.blocks)
    for (const s of p.sources || []) if (!a.sources.some(x => x.title === s.title && (x.pages || '') === (s.pages || ''))) a.sources.push(s)
  }
  if (arts.length || (j.glossary || []).length) newMods.push({ module: 'x-' + name, articles: arts, glossary: j.glossary || [] })
  report.push(`${name}: +${arts.length} 篇，${(j.patches || []).length} 个补丁，${(j.glossary || []).length} 条术语`)
}
// glossary: drop terms that already exist
const terms = new Set(); for (const m of Object.values(mods)) for (const g of m.glossary || []) terms.add(g.term)
for (const m of newMods) m.glossary = m.glossary.filter(g => !terms.has(g.term) && terms.add(g.term))
// the old warm-up article leads the new section
if (byId.get('fitness-warmup')) byId.get('fitness-warmup').section = 'warmup'
if (fs.existsSync(ROOT + '/scripts/post-merge.js')) require(ROOT + '/scripts/post-merge.js')({ byId, levels, mods, newMods, report })
for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f))
const write = (f, m) => fs.writeFileSync(path.join(OUT, f), '(window.TN_MODULES = window.TN_MODULES || []).push(' + JSON.stringify(m) + ')\n')
for (const [f, m] of Object.entries(mods)) write(f, m)
for (const m of newMods) write(m.module + '.js', m)
// script tags
let html = fs.readFileSync(ROOT + '/site/index.html', 'utf8')
const tags = fs.readdirSync(OUT).sort((a, b) => (a.startsWith('x-') - b.startsWith('x-')) || a.localeCompare(b)).map(f => `  <script src="data/${f}"></script>`).join('\n')
html = html.replace(/<!-- data:start -->[\s\S]*?<!-- data:end -->/, `<!-- data:start -->\n${tags}\n  <!-- data:end -->`)
fs.writeFileSync(ROOT + '/site/index.html', html)
report.push('复核修改生效 ' + fixed + ' 处'); console.log(report.join('\n')); console.log('articles', byId.size, 'files', fs.readdirSync(OUT).length)
