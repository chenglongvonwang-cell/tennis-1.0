// Editor's fixes applied after every merge: soften unsourced numbers, etc.
const REPL = [
  [/场比赛里大约七成的分，在双方各打两三拍之内就分出了胜负；发球和接发球直接相关的得分，合起来接近一半。/g, '场比赛里多数的分在头几拍之内就分出了胜负，发球和接发球这两拍分量很重。书里给了具体比例，但没有出处，这里不引。'],
]
module.exports = ({ byId, report }) => {
  let n = 0
  for (const a of byId.values()) { let s = JSON.stringify(a), t = s; for (const [re, to] of REPL) t = t.replace(re, to); if (t !== s) { Object.assign(a, JSON.parse(t)); n++ } }
  report.push('编辑修订命中文章数 ' + n)
}
