// Per-language repairs the dictionary cannot do: code that looks for Chinese words inside texts.
const swap = { en: "const side = t => mirror ? String(t || '').replace(/\\b(left|right)\\b/gi, c => { const o = c.toLowerCase() === 'left' ? 'right' : 'left'; return c[0] === c[0].toUpperCase() ? o[0].toUpperCase() + o.slice(1) : o }) : t",
  de: "const side = t => mirror ? String(t || '').replace(/\\b(link|recht)(s|e[rnms]?)\\b/gi, (c, a, b) => { const o = a.toLowerCase() === 'link' ? 'recht' : 'link'; return (a[0] === a[0].toUpperCase() ? o[0].toUpperCase() + o.slice(1) : o) + b }) : t" }
module.exports = (src, file, lang) => {
  const rep = (a, b) => { if (!src.includes(a)) console.log('fix not applied in', file, ':', a.slice(0, 50)); src = src.split(a).join(b) }
  if (file === 'motion-view.js') { const m = src.match(/const side = t => mirror \? [^\n]*?: t(?=\n|;| *$)/m); if (m) src = src.replace(m[0], swap[lang]); else console.log('fix not applied in motion-view.js: side()') }
  if (file === 'tools.js') { rep('/发球|接发|一发|二发|发一/', '/serve|serving|return|aufschlag/i'); rep('/发球|一发|二发|破发/', '/serve|serving|break|aufschlag/i'); rep('/高压/', '/overhead|smash|schmetter/i') }
  if (file === 'app.js') rep('/^中国/', '/^China/')
  if (!file.includes('/') && file !== 'shell.js') {
    src = src.replace(/'，'/g, "', '").replace(/'、'/g, "', '").replace(/'。'/g, "'. '")
      .replace(/《\$\{/g, '“${').replace(/\}》/g, '}”').replace(/\}，/g, '}, ').replace(/，\$\{/g, ', ${').replace(/\}。/g, '}. ').replace(/\}：/g, '}: ').replace(/：\$\{/g, ': ${').replace(/\}（/g, '} (').replace(/（\$\{/g, ' (${').replace(/\}）/g, '})').replace(/\}、/g, '}, ').replace(/、\$\{/g, ', ${')
  }
  if (file === 'tools.js') src = src.replace(/(\+ \(i \+ 1\)) \+ '(Set|Satz)'/, '$1')
  return src
}
