// Print the publish_files list: every site file, but only book images that some article uses.
const fs = require('fs'), path = require('path'), ROOT = '/home/user/tennis/site'
const used = new Set(); for (const f of fs.readdirSync(ROOT + '/data')) for (const m of fs.readFileSync(path.join(ROOT, 'data', f), 'utf8').matchAll(/img\/b\d\d-[a-z0-9-]+\.jpg/g)) used.add(m[0])
const out = []; let bytes = 0
const walk = d => { for (const f of fs.readdirSync(path.join(ROOT, d))) { const rel = d ? d + '/' + f : f, full = path.join(ROOT, rel); if (fs.statSync(full).isDirectory()) walk(rel); else if (!rel.startsWith('img/') || used.has(rel)) { out.push({ as: rel, path: full }); bytes += fs.statSync(full).size } } }
walk(''); fs.writeFileSync('/home/user/tennis/filelist.json', JSON.stringify(out)); console.log(out.length, 'files', (bytes / 1048576).toFixed(1), 'MiB')
