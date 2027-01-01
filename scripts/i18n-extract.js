// Collects every Chinese text in the site's scripts into i18n/units.json (one entry per distinct text).
// A template literal is one unit: its expressions become ⟦0⟧, ⟦1⟧ … so the sentence stays whole.
const fs = require('fs'), path = require('path'), acorn = require('acorn'), walk = require('acorn-walk')
const HAN = /[\u3400-\u9fff]/, ROOTS = (process.env.ROOTS || '/home/user/tennis/site,/home/user/tennis-1.0/site').split(',')
const files = r => { const out = []; const go = d => fs.readdirSync(path.join(r, d)).forEach(f => { const p = path.join(d, f), st = fs.statSync(path.join(r, p)); if (st.isDirectory()) { if (!['vendor', 'img', 'media', 'icons', 'i18n'].includes(f)) go(p) } else if (f.endsWith('.js')) out.push(p) }); go(''); return out }
const units = new Map(), odd = []
const add = (text, file, kind) => { const u = units.get(text) || { n: 0, files: new Set(), kind }; u.n++; u.files.add(file); units.set(text, u) }
const scan = (src, file) => {
  const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script' })
  walk.simple(ast, {
    Literal(n) { if (n.regex) { if (HAN.test(n.regex.pattern)) odd.push(file + ' regex ' + n.raw.slice(0, 80)) } else if (typeof n.value === 'string' && HAN.test(n.value)) add(n.value, file, 's') },
    TemplateLiteral(n) { if (n.quasis.some(q => HAN.test(q.value.raw))) add(n.quasis.map((q, i) => q.value.raw + (i < n.expressions.length ? `⟦${i}⟧` : '')).join(''), file, 't') },
    Property(n) { if (n.key.type === 'Identifier' && !n.computed && HAN.test(n.key.name)) odd.push(file + ' bare key ' + n.key.name) }
  })
}
// The page shell (index.html): words between tags and in a few attributes.
const shell = html => { const out = new Set(); html = html.replace(/<script[\s\S]*?<\/script>/g, ''); for (const m of html.matchAll(/>([^<>]*[\u3400-\u9fff][^<>]*)</g)) out.add(m[1].trim()); for (const m of html.matchAll(/(?:aria-label|placeholder|content|alt|title)="([^"]*[\u3400-\u9fff][^"]*)"/g)) out.add(m[1]); return [...out] }
module.exports = { scan, HAN, files, shell }
if (require.main === module) {
  for (const r of ROOTS) for (const f of files(r)) scan(fs.readFileSync(path.join(r, f), 'utf8'), f)
  for (const r of ROOTS) for (const t of shell(fs.readFileSync(path.join(r, 'index.html'), 'utf8'))) add(t, 'index.html', 's')
  const list = [...units].map(([zh, u]) => ({ zh, kind: u.kind, files: [...u.files] }))
  fs.writeFileSync('/home/user/tennis/i18n/units.json', JSON.stringify(list))
  const han = s => (s.match(/[\u3400-\u9fff]/g) || []).length
  console.log('units', list.length, 'han', list.reduce((a, u) => a + han(u.zh), 0), 'templates', list.filter(u => u.kind === 't').length)
  console.log(odd.length, 'odd'); console.log(odd.slice(0, 60).join('\n'))
}
