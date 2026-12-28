const fs = require('fs'), path = require('path')
const ROOT = '/home/user/tennis', file = process.argv[2]
global.window = {}
for (const f of fs.readdirSync(ROOT + '/orig-data')) require(path.join(ROOT, 'orig-data', f))
const have = new Set(); for (const m of window.TN_MODULES) for (const a of m.articles || []) have.add(a.id)
const SECS = 'course start learn practice rules tactics compete racket strings wear brands money courts safety injury firstaid fitness people culture library warmup'.split(' ')
let j; try { j = JSON.parse(fs.readFileSync(file, 'utf8')) } catch (e) { console.log('JSON 解析失败:', e.message); process.exit(1) }
const errs = [], mine = new Set((j.articles || []).map(a => a.id))
// ids written by other agents this round also count as existing link targets
const others = new Set(); for (const f of fs.readdirSync(ROOT + '/new')) if (f.endsWith('.json') && path.join(ROOT, 'new', f) !== path.resolve(file)) { try { for (const a of JSON.parse(fs.readFileSync(path.join(ROOT, 'new', f), 'utf8')).articles || []) others.add(a.id) } catch (e) {} }
const S = v => typeof v === 'string' && v.trim().length > 0, A = (v, f) => Array.isArray(v) && v.length > 0 && v.every(f)
const REQ = {
  p: b => S(b.text), h: b => S(b.text), ul: b => A(b.items, S), ol: b => A(b.items, S),
  steps: b => A(b.items, i => i && S(i.title) && S(i.text)),
  table: b => A(b.head, S) && b.head.length <= 4 && A(b.rows, r => Array.isArray(r) && r.length === b.head.length && r.every(c => typeof c === 'string')),
  tip: b => S(b.text), info: b => S(b.text), warn: b => S(b.text), danger: b => S(b.text),
  mantra: b => S(b.text), compare: b => A(b.cols, c => c && S(c.name) && A(c.points, S)),
  drill: b => S(b.name) && S(b.goal) && A(b.how, S) && (!b.errors || b.errors.every(S)) && (!b.with || b.with.every(w => ['home', 'solo', 'wall', 'partner', 'coach', 'machine'].includes(w))),
  fix: b => S(b.name) && S(b.symptom) && S(b.cause) && A(b.fix, S) && (!b.drills || b.drills.every(S)),
  check: b => S(b.id) && S(b.title) && A(b.items, S),
  quiz: b => S(b.q) && A(b.options, S) && Number.isInteger(b.answer) && b.answer >= 0 && b.answer < b.options.length && S(b.why),
  img: b => S(b.src) && /^img\/b\d\d-[a-z0-9-]+\.jpg$/.test(b.src) && fs.existsSync(path.join(ROOT, 'site', b.src)) && S(b.caption) && S(b.credit),
}
const checks = new Set()
function blocks(bs, where) {
  if (!A(bs, b => b && typeof b === 'object')) return errs.push(where + ': blocks 为空或格式错')
  bs.forEach((b, i) => {
    const at = `${where} block#${i}(${b.type})`
    if (!REQ[b.type]) return errs.push(at + ': 不支持的 type')
    if (!REQ[b.type](b)) errs.push(at + ': 字段缺失或格式错' + (b.type === 'img' ? '（图片文件不存在或命名不对）' : ''))
    if (b.type === 'check') { if (checks.has(b.id)) errs.push(at + ': check id 重复'); checks.add(b.id) }
    const txt = JSON.stringify(b)
    for (const m of txt.matchAll(/\]\(#a-([a-z0-9-]+)\)/g)) if (!have.has(m[1]) && !mine.has(m[1]) && !others.has(m[1])) errs.push(at + ': 链接指向不存在的文章 ' + m[1])
    for (const m of txt.matchAll(/\]\((#[^)]*)\)/g)) if (!/^#(a-[a-z0-9-]+|motions|tools|guide|sos|map|glossary|drills|community|sec-[a-z]+|tool-[a-z0-9-]+|motion-[a-z0-9-]+|l\d)$/.test(m[1])) errs.push(at + ': 可疑链接 ' + m[1])
    if (/^#{1,4} |\n- |`/.test(Object.values(b).filter(v => typeof v === 'string').join('\n'))) errs.push(at + ': 含有不支持的 markdown')
  })
}
const src = (ss, where) => { if (!A(ss, s => s && S(s.title) && S(s.kind))) errs.push(where + ': sources 缺失或格式错') }
for (const a of j.articles || []) {
  const w = 'article ' + a.id
  if (!/^[a-z0-9-]+$/.test(a.id || '')) errs.push(w + ': id 不合法')
  if (have.has(a.id) || others.has(a.id)) errs.push(w + ': id 已存在')
  if (!S(a.title) || !S(a.summary)) errs.push(w + ': 缺 title/summary')
  if (!SECS.includes(a.section)) errs.push(w + ': section 不合法 ' + a.section)
  if (a.section === 'course') { if (!(Number.isInteger(a.level) && a.level >= 0 && a.level <= 9)) errs.push(w + ': 课程文章缺 level'); if (!have.has(a.after) && !mine.has(a.after)) errs.push(w + ': 课程文章缺 after') }
  else if (a.level != null) errs.push(w + ': 知识库文章 level 应为 null')
  if (!A(a.tags, S) || !A(a.takeaways, S) || !Number.isInteger(a.minutes)) errs.push(w + ': 缺 tags/takeaways/minutes')
  blocks(a.blocks, w); src(a.sources, w)
  if (a.blocks && !a.blocks.some(b => b.type === 'quiz')) errs.push(w + ': 结尾缺 quiz')
  const n = JSON.stringify(a.blocks || '').replace(/[^\u4e00-\u9fff]/g, '').length
  if (n < 700) errs.push(w + `: 太短（${n} 字）`); if (n > 4200) errs.push(w + `: 太长（${n} 字），请拆分`)
}
for (const p of j.patches || []) { const w = 'patch ' + p.id; if (!have.has(p.id)) errs.push(w + ': 文章不存在'); blocks(p.blocks, w); src(p.sources, w); if ((p.blocks || []).some(b => b.type === 'quiz')) errs.push(w + ': 补丁里不要放 quiz') }
for (const g of j.glossary || []) if (!(S(g.term) && S(g.def) && S(g.cat))) errs.push('glossary 格式错: ' + JSON.stringify(g).slice(0, 60))
const imgs = new Set(JSON.stringify(j).match(/img\/b\d\d-[a-z0-9-]+\.jpg/g) || [])
if (imgs.size > 20) errs.push(`图片 ${imgs.size} 张，超过上限`)
if (errs.length) { console.log(errs.join('\n')); console.log(`\n${errs.length} 个问题`); process.exit(1) }
console.log(`OK  新文章 ${(j.articles || []).length}，补丁 ${(j.patches || []).length}，术语 ${(j.glossary || []).length}，图片 ${imgs.size}`)
