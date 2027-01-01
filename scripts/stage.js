// Copies site/ to .deploy/tennis/ so the site is served under chenglongwang.com/tennis/. Run by wrangler before a deploy.
const fs = require('fs'), path = require('path')
const root = path.join(__dirname, '..'), out = path.join(root, '.deploy')
fs.rmSync(out, { recursive: true, force: true })
fs.cpSync(path.join(root, 'site'), path.join(out, 'tennis'), { recursive: true })
console.log('staged site/ to .deploy/tennis/')
