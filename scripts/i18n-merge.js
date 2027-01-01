// Takes i18n/done/NNN.json ([{id, en, de}]) against i18n/todo/NNN.json, checks each one, adds the good ones to i18n/dict.json.
const fs = require('fs'), D = '/home/user/tennis/i18n/'
const dict = fs.existsSync(D + 'dict.json') ? JSON.parse(fs.readFileSync(D + 'dict.json')) : {}
const marks = s => (s.match(/⟦\d+⟧/g) || []).sort().join(), tags = s => (s.match(/<\/?[a-zA-Z][^>]*>/g) || []).map(t => t.replace(/\s.*/, '').replace('>', '')).sort().join(), HAN = /[\u3400-\u9fff]/
const lead = s => (s.match(/^\s*/)[0].length ? ' ' : '') + '|' + (s.match(/\s*$/)[0].length ? ' ' : '')
let ok = 0, bad = []
for (const f of fs.existsSync(D + 'done') ? fs.readdirSync(D + 'done') : []) {
  let todo, done; try { todo = JSON.parse(fs.readFileSync(D + 'todo/' + f)); done = JSON.parse(fs.readFileSync(D + 'done/' + f)) } catch (e) { bad.push(f + ' unreadable: ' + e.message.slice(0, 60)); continue }
  const by = new Map(done.map(d => [d.id, d]))
  for (const t of todo) {
    const d = by.get(t.id); if (!d) { bad.push(f + '#' + t.id + ' missing'); continue }
    let fine = true
    for (const l of ['en', 'de']) { const v = d[l]; if (typeof v !== 'string' || !v.trim()) { bad.push(f + '#' + t.id + ' ' + l + ' empty'); fine = false } else if (marks(v) !== marks(t.zh)) { bad.push(f + '#' + t.id + ' ' + l + ' placeholders differ'); fine = false } else if (tags(v) !== tags(t.zh)) { bad.push(f + '#' + t.id + ' ' + l + ' tags differ'); fine = false } else if (HAN.test(v.replace(/[（(][^)）]*[\u3400-\u9fff][^)）]*[)）]/g, '')) && !process.env.ALLOW_HAN) { bad.push(f + '#' + t.id + ' ' + l + ' still Chinese'); fine = false } }
    if (fine) { dict[t.zh] = { en: d.en, de: d.de }; ok++ }
  }
}
fs.writeFileSync(D + 'dict.json', JSON.stringify(dict)); console.log('added', ok, 'dict size', Object.keys(dict).length, 'problems', bad.length); console.log(bad.slice(0, 40).join('\n'))
