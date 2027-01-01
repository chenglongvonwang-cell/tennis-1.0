// Splits i18n/units.json into i18n/todo/NNN.json (texts not yet in i18n/dict.json), about LIMIT Chinese characters each.
const fs = require('fs'), D = '/home/user/tennis/i18n/', LIMIT = +(process.env.LIMIT || 9000)
const units = JSON.parse(fs.readFileSync(D + 'units.json')), dict = fs.existsSync(D + 'dict.json') ? JSON.parse(fs.readFileSync(D + 'dict.json')) : {}
const han = s => (s.match(/[\u3400-\u9fff]/g) || []).length
fs.rmSync(D + 'todo', { recursive: true, force: true }); fs.mkdirSync(D + 'todo')
let cur = [], size = 0, n = 0
const flush = () => { if (cur.length) { fs.writeFileSync(D + 'todo/' + String(n++).padStart(3, '0') + '.json', JSON.stringify(cur, null, 1)); cur = []; size = 0 } }
for (const u of units) { if (dict[u.zh] && dict[u.zh].en && dict[u.zh].de) continue; const h = han(u.zh); if (size + h > LIMIT && cur.length) flush(); cur.push({ id: cur.length, zh: u.zh, where: u.files[0] }); size += h }
flush(); console.log('chunks', n)
