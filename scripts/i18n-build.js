// Writes <site>/i18n/<lang>/… : every script of the site again, with its Chinese texts replaced from i18n/dict.json.
// Usage: node scripts/i18n-build.js <site dir>. A text without a translation stays Chinese and is counted.
const fs = require('fs'), path = require('path'), acorn = require('acorn'), walk = require('acorn-walk'), { HAN, files, shell } = require('./i18n-extract.js')
const site = process.argv[2], dict = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'i18n', 'dict.json'))), fix = require('./i18n-fix.js')
const q = s => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '') + "'"
for (const lang of ['en', 'de']) {
  let miss = 0, done = 0
  for (const f of files(site)) {
    let src = fs.readFileSync(path.join(site, f), 'utf8'); const edits = []
    walk.simple(acorn.parse(src, { ecmaVersion: 'latest' }), {
      Literal(n) { if (!n.regex && typeof n.value === 'string' && HAN.test(n.value)) { const t = dict[n.value]; if (t && t[lang]) { edits.push([n.start, n.end, q(t[lang])]); done++ } else miss++ } },
      TemplateLiteral(n) { if (!n.quasis.some(x => HAN.test(x.value.raw))) return; const key = n.quasis.map((x, i) => x.value.raw + (i < n.expressions.length ? `⟦${i}⟧` : '')).join(''), t = dict[key]; if (!t || !t[lang]) { miss++; return }
        const parts = t[lang].split(/⟦\d+⟧/), order = (t[lang].match(/⟦(\d+)⟧/g) || []).map(m => +m.slice(1, -1)); if (parts.length !== n.quasis.length) { miss++; return }
        edits.push([n.start, n.end, '`' + parts.map((p, i) => p + (i < order.length ? '${' + src.slice(n.expressions[order[i]].start, n.expressions[order[i]].end) + '}' : '')).join('') + '`']); done++ }
    })
    // a template inside another one's expression: the outer edit copies the old inner text, so apply inner edits first and rebuild outer ones from what is there then
    edits.sort((a, b) => b[0] - a[0]); const kept = []; for (const e of edits) { if (kept.some(k => e[0] <= k[0] && e[1] >= k[1])) { const inner = kept.filter(k => e[0] <= k[0] && e[1] >= k[1]); let txt = e[2]; for (const k of inner) txt = txt.split(src.slice(k[0], k[1])).join(k[2]); e[2] = txt; for (const k of inner) kept.splice(kept.indexOf(k), 1) } kept.push(e) }
    kept.sort((a, b) => b[0] - a[0]); for (const [s, e, t] of kept) src = src.slice(0, s) + t + src.slice(e)
    src = fix(src, f, lang)
    try { acorn.parse(src, { ecmaVersion: 'latest' }) } catch (err) { console.log('DOES NOT PARSE', lang, f, err.message); continue }
    const out = path.join(site, 'i18n', lang, f); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, src)
  }
  // the page shell: a small table and the few lines that put it into the page that is already there
  const SHORT = { 右手: { en: 'Right', de: 'Rechts' }, 左手: { en: 'Left', de: 'Links' }, 我的: { en: 'Me', de: 'Ich' }, 课程: { en: 'Course', de: 'Kurs' }, 球友说: { en: 'Community', de: 'Community' }, '3D 动作': { en: '3D', de: '3D' }, 知识库: { en: 'Guide', de: 'Wissen' }, 球星与赛事: { en: 'Stars', de: 'Stars' } }, tab = {}
  for (const t of shell(fs.readFileSync(path.join(site, 'index.html'), 'utf8'))) { const v = SHORT[t] || dict[t]; if (v && v[lang]) tab[t] = v[lang]; else miss++ }
  fs.writeFileSync(path.join(site, 'i18n', lang, 'shell.js'), '(function () { var T = ' + JSON.stringify(tab) + `
  var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, k
  while ((n = w.nextNode())) { k = n.nodeValue.trim(); if (k && T[k]) n.nodeValue = n.nodeValue.replace(k, T[k]) }
  document.querySelectorAll('[aria-label],[placeholder],meta[content],[alt],[title]').forEach(function (e) { ['aria-label', 'placeholder', 'content', 'alt', 'title'].forEach(function (a) { var v = e.getAttribute(a); if (v && T[v]) e.setAttribute(a, T[v]) }) })
  if (T[document.title]) document.title = T[document.title]
})()
`)
  console.log(lang, 'translated', done, 'left Chinese', miss)
}
