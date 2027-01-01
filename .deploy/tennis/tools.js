/* 底线 · tools. Each tool: { id, name, desc, icon, render(ctx) -> html, bind?(root, ctx) }.
   Numbers come from the research notes; every result says how firm it is. */
(function () {
  'use strict'
  const TOOLS = []
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
  const yuan = n => Math.round(n).toLocaleString('zh-CN')

  // A small form helper: fields are declared once, values persist in state.tools[id], the result re-renders on input.
  function formTool(def) {
    const values = c => Object.assign({}, def.defaults, c.state.tools[def.id] || {})
    const field = (f, v) => {
      const id = `${def.id}-${f.key}`
      if (f.type === 'select') return `<div class="field"><label for="${id}">${f.label}</label><select id="${id}" data-k="${f.key}">${f.options.map(o => `<option value="${o[0]}" ${String(v[f.key]) === String(o[0]) ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>`
      return `<div class="field"><label for="${id}">${f.label}${f.unit ? `（${f.unit}）` : ''}</label><input id="${id}" data-k="${f.key}" type="number" inputmode="decimal" min="${f.min}" max="${f.max}" step="${f.step || 1}" value="${v[f.key] == null ? '' : v[f.key]}" ${f.placeholder ? `placeholder="${f.placeholder}"` : ''}></div>`
    }
    TOOLS.push({
      id: def.id, name: def.name, desc: def.desc, icon: def.icon,
      render(c) { const v = values(c); return `<form class="tool-form" onsubmit="return false">${def.fields.map(f => field(f, v)).join('')}</form><div id="tool-out" aria-live="polite">${def.compute(v, c)}</div>${def.after ? def.after(c) : ''}` },
      bind(root, c) {
        const out = root.querySelector('#tool-out')
        root.querySelector('form').addEventListener('input', e => {
          const k = e.target.dataset.k
          if (!k) return
          const f = def.fields.find(x => x.key === k), cur = values(c)
          cur[k] = f.type === 'select' ? e.target.value : (e.target.value === '' ? null : Number(e.target.value))
          c.state.tools[def.id] = cur; c.save(); out.innerHTML = def.compute(cur, c)
        })
        if (def.bind) def.bind(root, c)
      },
    })
  }
  const need = msg => `<div class="empty">${msg}</div>`
  const kv = (k, v, note) => `<div><div class="k">${k}</div><div style="font-weight:700;font-size:18px">${v}</div>${note ? `<div class="disclaimer">${note}</div>` : ''}</div>`
  const bullets = arr => `<ul style="margin:0;padding-left:1.3em">${arr.map(x => `<li>${x}</li>`).join('')}</ul>`
  const small = s => `<div class="k" style="font-size:13px;font-weight:700;color:var(--ink-2)">${s}</div>`
  const currentLevel = c => c.DB.levels.find(l => !c.levelProgress(l).passed) || c.DB.levels[c.DB.levels.length - 1]

  // ───────── 今天练什么 ─────────
  const planOpts = c => { const l = currentLevel(c); return Object.assign({ min: 60, with: 'partner', lv: l ? l.n : 0, seed: 0 }, c.state.tools.plan || {}) }
  function makePlan(c, o) {
    const pool = []
    for (const a of c.DB.articles.values()) if (c.isCourse(a) || a.section === 'practice') a.blocks.forEach(b => { if (b.type === 'drill' && (b.with || []).includes(o.with)) pool.push({ a, b, lv: a.level == null ? Math.max(o.lv, /serve|serving/.test(a.id) || /发球|接发|一发|二发|发一/.test(b.name) ? 3 : 2) : a.level }) })
    const near = pool.filter(x => x.lv <= o.lv && x.lv >= o.lv - 2), use = near.length >= 3 ? near : pool.filter(x => x.lv <= o.lv + 1)
    // Nearest level first, then rotate by seed so "换一组" gives a different set each time. One drill per lesson comes first; second ones only fill a long session.
    const seen = new Set(), ranked = use.map((x, i) => ({ x, k: (o.lv - x.lv) * 10 + ((i * 7 + o.seed * 13) % Math.max(1, use.length)) })).sort((p, q) => p.k - q.k).map(p => p.x)
    const first = ranked.filter(x => !seen.has(x.a.id) && seen.add(x.a.id)), sorted = [...first, ...ranked.filter(x => !first.includes(x))]
    const warm = o.min >= 60 ? 10 : 6, cool = o.min >= 60 ? 6 : 4, play = o.with === 'partner' && o.min >= 60 ? Math.round(o.min * 0.3 / 5) * 5 : 0, left = o.min - warm - cool - play
    // Fill the time drill by drill, using a drill's own length when it has one. Serves and smashes load the shoulder, so one of each at most.
    const drills = [], load = x => /发球|一发|二发|破发/.test(x.b.name) || /serve|serving/.test(x.a.id) ? 'serve' : /高压/.test(x.b.name) || /overhead/.test(x.a.id) ? 'smash' : '', used = new Set()
    let rest = left
    for (const x of sorted) {
      if (rest < 4 || drills.length >= 7) break
      const l = load(x), min = Math.min(x.b.minutes || 12, rest)
      if ((l && used.has(l)) || (x.b.minutes && (min < x.b.minutes * 0.8 || x.b.minutes > left * 0.6))) continue
      used.add(l); drills.push({ ...x, min }); rest -= min
    }
    for (const x of drills) if (rest && !x.b.minutes && !load(x)) { const more = Math.min(6, rest); x.min += more; rest -= more }
    return { warm, cool, play: play ? play + rest : 0, free: play ? 0 : rest, drills, pool: pool.length }
  }
  TOOLS.push({
    id: 'plan', name: '今天练什么', icon: 'clock', desc: '说说有多少时间、有没有人陪，排好从热身到收尾的一节课',
    render(c) {
      const o = planOpts(c), p = makePlan(c, o)
      const seg = (key, opts) => `<div class="chips">${opts.map(([v, n]) => `<button class="chip" type="button" data-plan="${key}" data-v="${v}" aria-pressed="${String(o[key]) === String(v)}">${n}</button>`).join('')}</div>`
      const row = (m, name, text, link) => `<li><span class="num">${m} 分钟</span><div><b>${name}</b><p>${text}</p>${link || ''}</div></li>`
      return `<div class="filters"><span class="label">时间</span>${seg('min', [[30, '30 分钟'], [60, '1 小时'], [90, '1 个半小时'], [120, '2 小时']])}</div>
        <div class="filters"><span class="label">条件</span>${seg('with', Object.entries(c.WITH))}</div>
        <div class="filters"><span class="label">等级</span>${seg('lv', c.DB.levels.map(l => [l.n, 'L' + l.n]))}</div>
        ${p.drills.length ? `<ol class="plan">${row(p.warm, '热身', '慢跑或小碎步，动态拉伸肩、髋、踝，再从发球线内的小场对拉或空挥开始，球速一点点加上去。', '<a href="#tool-warmup">打开热身跟练</a>')}
          ${p.drills.map(x => row(x.min, c.esc(x.b.name), c.md(x.b.goal) + (x.b.pass ? ` <strong>过关：</strong>${c.md(x.b.pass)}` : ''), `<a href="#a-${x.a.id}">看做法 · ${c.esc(x.a.title)}</a>`)).join('')}
          ${p.play ? row(p.play, '计分对抗', '抢七或打几局，把刚练的东西用出来。只给自己定一个目标，例如“每分都先转肩”。', '<a href="#tool-score">打开记分牌</a>') : ''}
          ${p.free && p.drills.length ? row(p.free, p.free > 25 ? '喝水、补练，或者早点收' : '喝水和补练', '中间歇两次，每次几分钟。剩下的时间，挑今天最不顺的一个练习慢慢再做一遍，发球和高压除外。' + (p.free > 25 ? '这个条件下合适的练习就这些，不用硬凑满时间。' : '')) : ''}
          ${row(p.cool, '收尾', '慢走，拉伸小腿、大腿后侧、前臂。记一句今天哪里顺、哪里卡。', '<a href="#tool-warmup">打完放松跟练</a> · <a href="#tool-log">写打球日记</a>')}</ol>
          <button class="btn small ghost" type="button" data-plan-next>换一组练习</button>` : need(p.pool ? '这个等级还没有适合这个条件的练习。换个条件，或者把等级调高再看。' : '这个条件下暂时没有练习，换一个条件试试。')}
        <p class="disclaimer" style="margin-top:12px">练到动作变形就停，疲劳时重复错误动作不划算。一节课里发球最多 40 个、高压最多 30 个，散在各个练习里的都算。这两个数是我们从严定的。手肘、肩、手腕疼的那天，不练发球和用力的正反手。</p>`
    },
    bind(root, c) {
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-plan]'), o = planOpts(c)
        if (b) o[b.dataset.plan] = b.dataset.plan === 'with' ? b.dataset.v : +b.dataset.v; else if (e.target.closest('[data-plan-next]')) o.seed++; else return
        c.state.tools.plan = o; c.save(); c.rerender()
      })
    },
  })

  // ───────── 动作诊断 ─────────
  TOOLS.push({
    id: 'diagnose', name: '球为什么老这样', icon: 'stethoscope', desc: '按球的去向或身体的感觉，查原因、改法和对应练习',
    render(c) {
      const list = c.DB.diagnoses, pick = c.state.tools.diagPick
      return `<div class="filters"><div class="search" style="max-width:340px"><label class="sr" for="diag-q">按症状搜索</label>${c.icon('search')}<input id="diag-q" type="search" placeholder="例如：下网、出界、手肘疼"></div><span class="meta">${list.length} 种常见问题</span></div>
        <div class="rows" id="diag-list">${list.map(x => `<details class="card fix" data-text="${c.esc([x.name, x.en || '', x.cause, ...x.symptoms].join(' ').toLowerCase())}" ${pick === x.id ? 'open' : ''}>
          <summary class="card-head"><span class="tag">${c.esc(x.levels)}</span><b>${c.esc(x.name)}</b>${x.en ? `<i>${c.esc(x.en)}</i>` : ''}</summary>
          <div class="card-body"><dl><dt>症状</dt><dd><ul>${x.symptoms.map(s => `<li>${c.md(s)}</li>`).join('')}</ul></dd><dt>原因</dt><dd>${c.md(x.cause)}</dd><dt>改法</dt><dd><ul>${x.fix.map(s => `<li>${c.md(s)}</li>`).join('')}</ul></dd><dt>练习</dt><dd><ul>${x.drills.map(s => `<li>${c.md(s)}</li>`).join('')}</ul></dd>${x.gearCheck ? `<dt>查装备</dt><dd>${c.md(x.gearCheck)}</dd>` : ''}</dl></div></details>`).join('') || need('诊断内容正在整理中。')}</div>
        <p class="disclaimer" style="margin-top:16px">自己感觉到的和实际动作常常不一样。把手机架在侧面和背后各拍十个球，对照症状再看一遍会准得多。</p>`
    },
    bind(root, c) {
      const q = root.querySelector('#diag-q')
      if (!q) return
      q.addEventListener('input', () => { const w = q.value.trim().toLowerCase(); root.querySelectorAll('#diag-list details').forEach(el => { el.style.display = !w || el.dataset.text.includes(w) ? '' : 'none' }) })
      if (c.state.tools.diagPick) { const open = root.querySelector('details[open]'); if (open) open.scrollIntoView({ block: 'center' }); c.state.tools.diagPick = null; c.save() }
    },
  })

  // ───────── 等级自测 ─────────
  TOOLS.push({
    id: 'level-test', name: '我现在是第几级', icon: 'gauge', desc: '对照每一级的过关标准勾一遍，找到该从哪一级学起',
    render(c) {
      const levels = c.DB.levels
      if (!levels.length) return need('课程内容正在载入。')
      const cur = currentLevel(c), all = levels.every(l => c.levelProgress(l).passed)
      return `<div class="result">${small('按你勾选的结果')}
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">${c.plate(cur.n, 'big')}<div><div class="big">L${cur.n}<small>${c.esc(cur.name)}</small></div><p style="color:var(--ink-2);margin-top:6px">${all ? '十级全部过关。接下来靠比赛提高。' : `从这一级学起，大约相当于 ${c.esc(cur.ntrp)}。`}</p></div></div>
        <div class="chips"><a class="btn primary small" href="#lv-${cur.n}">去第 ${cur.n} 级</a></div></div>
        <p class="disclaimer" style="margin-top:14px">只勾在球场上稳定做得到的，偶尔成功一次不算。NTRP 是大致对应，正式定级以赛事方的评定为准。这里的勾选和各级页面里的「过关自测」是同一份记录。</p>
        ${levels.map(l => { const key = 'l-' + l.n, on = c.state.cando[key] || []; return `<section class="panel" style="margin-top:14px"><div style="display:flex;align-items:center;gap:12px;margin-bottom:6px">${c.plate(l.n, 'small')}<h3 style="margin:0">L${l.n} ${c.esc(l.name)}</h3></div><ul class="ticks">${l.canDo.map((t, i) => `<li><label><input type="checkbox" id="lt-${key}-${i}" data-cando="${key}" data-i="${i}" ${on.includes(i) ? 'checked' : ''}><span>${c.md(t)}</span></label></li>`).join('')}</ul></section>` }).join('')}`
    },
  })

  // ───────── 记分牌 ─────────
  // The whole match is a string of point winners, so undo is one character and the score is always recomputed.
  const CN = ['零', '十五', '三十', '四十'], EN = ['love', '15', '30', '40']
  function tally(h, o) {
    const need = o.fmt === 'pro8' ? 8 : 6, toWin = o.fmt === 'bo3' ? 2 : 1
    const s = { sets: [], g: [0, 0], p: [0, 0], won: [0, 0], tb: o.fmt === 'tb10' ? 10 : 0, server: o.first, tbFirst: o.first, done: null, swap: false, note: '' }
    for (const ch of h) {
      if (s.done != null) break
      const w = +ch, l = 1 - w; s.p[w]++; s.swap = false; s.note = ''
      const total = s.p[0] + s.p[1]
      if (s.tb) {
        if (s.p[w] >= s.tb && s.p[w] - s.p[l] >= 2) {
          if (s.tb === 10) { s.sets.push([s.p[0], s.p[1], 'm']); s.won[w]++; s.done = w; s.p = [0, 0]; continue }
          s.g[w]++; s.sets.push([s.g[0], s.g[1], Math.min(s.p[0], s.p[1])]); s.won[w]++; s.swap = true; s.server = 1 - s.tbFirst; s.g = [0, 0]; s.p = [0, 0]; s.tb = 0; s.note = '这一盘结束'
          if (s.won[w] >= toWin) s.done = w; else if (o.fmt === 'bo3' && s.won[0] === 1 && s.won[1] === 1 && o.third === 'tb10') { s.tb = 10; s.tbFirst = s.server }
          continue
        }
        s.server = Math.floor((total + 1) / 2) % 2 ? 1 - s.tbFirst : s.tbFirst; s.swap = total % 6 === 0
        continue
      }
      const win = o.ad === 'no' ? s.p[w] >= 4 : s.p[w] >= 4 && s.p[w] - s.p[l] >= 2
      if (!win) continue
      s.g[w]++; s.p = [0, 0]; s.server = 1 - s.server; s.swap = (s.g[0] + s.g[1]) % 2 === 1
      if (s.g[w] >= need && s.g[w] - s.g[l] >= 2) {
        s.sets.push([s.g[0], s.g[1]]); s.won[w]++; s.g = [0, 0]; s.note = '这一盘结束'
        if (s.won[w] >= toWin) s.done = w; else if (o.fmt === 'bo3' && s.won[0] === 1 && s.won[1] === 1 && o.third === 'tb10') { s.tb = 10; s.tbFirst = s.server }
      } else if (s.g[0] === need && s.g[1] === need) { s.tb = 7; s.tbFirst = s.server; s.note = '进入抢七' }
    }
    return s
  }
  function callOf(s, o) {
    const a = s.p[s.server], b = s.p[1 - s.server]
    if (s.tb) return a + b ? [`${a} 比 ${b}`, a === b ? `${a} all` : `${a}–${b}`, '抢分时直接报数字，先报发球方'] : ['抢' + (s.tb === 10 ? '十' : '七') + '开始', '', '先发球的人发一分，之后每人连发两分']
    if (!(a + b)) return ['新的一局', '', '发球前先报局分，再开始']
    if (a >= 3 && b >= 3) {
      if (a === b) return o.ad === 'no' ? ['四十平，决胜分', 'deciding point', '接发球方选从哪一边接，混双由同性别接发'] : ['平分', 'deuce', '']
      return a > b ? ['发球方占先', 'ad in', '再得一分就赢这一局'] : ['接发方占先', 'ad out', '接发方再得一分就破发']
    }
    return [a === b ? `${CN[a]}平` : `${CN[a]}比${CN[b]}`, a === b ? `${EN[a]}-all` : `${EN[a]}–${EN[b]}`, '永远先报发球方的分']
  }
  const scoreOf = c => Object.assign({ fmt: 'bo3', third: 'tb10', ad: 'yes', first: 0, a: '我', b: '对手', h: '', ask: false }, c.state.tools.score || {})
  TOOLS.push({
    id: 'score', name: '记分牌', icon: 'score', desc: '谁得分点谁，自动算局、盘、抢七，提醒换边和该怎么喊分',
    render(c) {
      const o = scoreOf(c), s = tally(o.h, o), n = [c.esc(o.a || '我'), c.esc(o.b || '对手')], [cn, en, tip] = callOf(s, o)
      const pt = i => (s.tb ? s.p[i] : s.p[i] >= 3 && s.p[1 - i] >= 3 ? (s.p[i] > s.p[1 - i] ? 'AD' : '40') : ['0', '15', '30', '40'][s.p[i]])
      const side = (s.p[0] + s.p[1]) % 2 ? '左边（占先区）' : '右边（平分区）'
      const seg = (k, opts) => `<div class="chips">${opts.map(([v, t]) => `<button type="button" class="chip" data-sc="${k}" data-v="${v}" aria-pressed="${String(o[k]) === String(v)}">${t}</button>`).join('')}</div>`
      return `<div class="score-panel"><table><thead><tr><th scope="col">球员</th>${s.sets.map((x, i) => `<th scope="col">${x[2] === 'm' ? '抢十' : '第' + (i + 1) + '盘'}</th>`).join('')}${s.done == null ? '<th scope="col">本盘</th><th scope="col">本局</th>' : ''}</tr></thead><tbody>${[0, 1].map(i => `<tr><th scope="row">${n[i]}${s.done == null && s.server === i ? ' <span class="pt" aria-label="发球">●</span>' : ''}</th>${s.sets.map(x => `<td class="num">${x[i]}${x[2] != null && x[2] !== 'm' && x[i] < x[1 - i] ? `<sup>${x[2]}</sup>` : ''}</td>`).join('')}${s.done == null ? `<td class="num">${s.tb === 10 ? '–' : s.g[i]}</td><td class="num pt">${pt(i)}</td>` : ''}</tr>`).join('')}</tbody></table>
          ${s.done != null ? `<p class="score-say" role="status">${n[s.done]} 赢了。去网前握手。</p>` : `<p class="score-say" role="status">${cn}${en ? ` <small>${en}</small>` : ''}</p><p>${n[s.server]}发球，站${side}。${s.swap ? '<strong class="pt">现在换边。</strong>' : ''}${s.note ? ` ${s.note}。` : ''}${tip ? ` ${tip}。` : ''}</p>`}
          <div class="score-btns"><button type="button" data-pt="0" ${s.done != null ? 'disabled' : ''}>${n[0]}得分</button><button type="button" data-pt="1" ${s.done != null ? 'disabled' : ''}>${n[1]}得分</button></div></div>
        <div class="chips" style="margin-top:12px"><button type="button" class="btn small" data-undo ${o.h ? '' : 'disabled'}>退回一分</button>${o.ask ? '<button type="button" class="btn small" data-reset style="background:var(--danger);border-color:var(--danger);color:var(--on-danger)">确定清零</button><button type="button" class="btn small ghost" data-keep>不清</button>' : `<button type="button" class="btn small ghost" data-ask ${o.h ? '' : 'disabled'}>重新开始</button>`}</div>
        <section class="panel" style="margin-top:18px"><h3>比赛怎么打</h3>
          <form class="tool-form" style="margin-top:8px" onsubmit="return false"><div class="field"><label for="sc-a">你这边</label><input id="sc-a" data-name="a" value="${c.esc(o.a)}" maxlength="10" autocomplete="off"></div><div class="field"><label for="sc-b">对手</label><input id="sc-b" data-name="b" value="${c.esc(o.b)}" maxlength="10" autocomplete="off"></div></form>
          <div class="filters"><span class="label">赛制</span>${seg('fmt', [['bo3', '三盘两胜'], ['set1', '一盘'], ['pro8', '八局制'], ['tb10', '只打抢十']])}</div>
          ${o.fmt === 'bo3' ? `<div class="filters"><span class="label">决胜盘</span>${seg('third', [['tb10', '抢十'], ['set', '打满一盘']])}</div>` : ''}
          <div class="filters"><span class="label">平分</span>${seg('ad', [['yes', '有占先'], ['no', '无占先（金球）']])}</div>
          <div class="filters"><span class="label">先发球</span>${seg('first', [[0, n[0]], [1, n[1]]])}</div>
          <p class="hint">改赛制会按新规则把已经记的分重算一遍。双打时两队轮流发，同队两人也要轮流，这里只记到队。</p></section>`
    },
    bind(root, c) {
      const put = p => { c.state.tools.score = Object.assign(scoreOf(c), { ask: false }, p); c.save() }
      root.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return
        const o = scoreOf(c), d = b.dataset; let focus = null
        if (d.pt) { put({ h: o.h + d.pt }); focus = `[data-pt="${d.pt}"]` } else if ('undo' in d) { put({ h: o.h.slice(0, -1) }); focus = '[data-undo]' } else if ('ask' in d) { put({ ask: true }); focus = '[data-keep]' } else if ('reset' in d) put({ h: '' }); else if ('keep' in d) put({}); else if (d.sc) put({ [d.sc]: d.sc === 'first' ? +d.v : d.v }); else return
        c.rerender(); const f = focus && document.querySelector(focus); if (f) f.focus({ preventScroll: true })
      })
      root.addEventListener('change', e => { if (e.target.dataset.name) { put({ [e.target.dataset.name]: e.target.value.trim() }); c.rerender() } })
    },
  })

  // ───────── 球场认线 ─────────
  const inBox = (x, y, b) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]
  const COURTS = {
    singles: { name: '单打对打', box: [-4.115, 0, 4.115, 11.885], say: '单打只算内侧两条边线之间，两边的长条（双打边道）是界外。' },
    doubles: { name: '双打对打', box: [-5.485, 0, 5.485, 11.885], say: '双打把两边的长条也算进来，球场宽 10.97 米。' },
    deuce: { name: '发球：平分区', box: [-4.115, 0, 0, 6.4], say: '你站在自己底线右侧，球要发进对面斜对角的发球区。每局第一分从这里开始。单双打的发球区一样大。' },
    ad: { name: '发球：占先区', box: [0, 0, 4.115, 6.4], say: '你站在自己底线左侧，球发进另一个斜对角的发球区。每局第二分换到这里。' },
  }
  TOOLS.push({
    id: 'court', name: '球场上的线', icon: 'court', desc: '点一个落点，看它是界内还是界外，单打、双打、发球各不同',
    render(c) {
      const o = Object.assign({ mode: 'singles', x: null, y: null }, c.state.tools.court || {}), m = COURTS[o.mode], S = 17, X = x => 130 + x * S, Y = y => 232 - y * S
      const R = 0.033, hit = o.x == null ? null : inBox(o.x, o.y, [m.box[0] - 0.05 - R, m.box[1], m.box[2] + 0.05 + R, m.box[3] + 0.05 + R])
      const near = hit != null && Math.min(...[Math.abs(o.x - m.box[0]), Math.abs(o.x - m.box[2]), Math.abs(o.y - m.box[3])]) < 0.16
      return `<div class="chips" style="margin-top:14px" role="group" aria-label="看哪种情况">${Object.entries(COURTS).map(([k, v]) => `<button type="button" class="chip" data-court="${k}" aria-pressed="${k === o.mode}">${v.name}</button>`).join('')}</div>
        <div class="two-col" style="margin-top:16px"><div class="lab"><svg id="court-pick" viewBox="0 0 260 464" style="max-height:72vh;cursor:crosshair" role="img" aria-label="球场俯视图，上半场是对手那边。点一个落点。">
          <rect width="260" height="464" fill="var(--court-out)"/><rect x="${X(-5.485)}" y="${Y(11.885)}" width="${10.97 * S}" height="${23.77 * S}" fill="var(--court)"/>
          <rect x="${X(m.box[0])}" y="${Y(m.box[3])}" width="${(m.box[2] - m.box[0]) * S}" height="${(m.box[3] - m.box[1]) * S}" fill="var(--ball)" fill-opacity=".42"/>
          <path d="M${X(-5.485)} ${Y(11.885)}H${X(5.485)}V${Y(-11.885)}H${X(-5.485)}ZM${X(-4.115)} ${Y(11.885)}V${Y(-11.885)}M${X(4.115)} ${Y(11.885)}V${Y(-11.885)}M${X(-4.115)} ${Y(6.4)}H${X(4.115)}M${X(-4.115)} ${Y(-6.4)}H${X(4.115)}M${X(0)} ${Y(6.4)}V${Y(-6.4)}" fill="none" stroke="var(--court-line)" stroke-width="2"/>
          <path d="M${X(-6.4)} 232H${X(6.4)}" stroke="#10201C" stroke-width="4"/><path d="M${X(-6.4)} 232H${X(6.4)}" stroke="#fff" stroke-width="1.500" stroke-dasharray="2 2"/>
          ${o.mode === 'deuce' || o.mode === 'ad' ? `<circle cx="${X(o.mode === 'deuce' ? 0.9 : -0.9)}" cy="${Y(-12.3)}" r="9" fill="#fff" stroke="#10201C" stroke-width="1.500"/><text x="${X(o.mode === 'deuce' ? 0.9 : -0.9)}" y="${Y(-12.3) + 4.5}" text-anchor="middle" font-size="12" font-weight="700" fill="#10201C">你</text>` : ''}
          ${o.x != null ? `<circle cx="${X(o.x)}" cy="${Y(o.y)}" r="6" fill="var(--ball)" stroke="#10201C" stroke-width="2"/>` : ''}</svg></div>
        <div><div class="result" style="margin-top:0">${hit == null ? `<p><b>在上半场点一个落点。</b>亮黄色是这种情况下的有效区域。</p>` : `<div class="big">${hit ? '界内' : '界外'}</div><p>${near && hit ? '压线算界内：球碰到线的任何一部分都是好球。' : hit ? '落在有效区域里。' : o.y < 0 ? '这是你自己的半场，球没过网。' : '没有碰到有效区域的线。'}</p>`}</div>
          <p style="margin-top:14px">${m.say}</p>
          <table style="margin-top:14px"><tbody><tr><th scope="row">全长</th><td>23.77 米</td></tr><tr><th scope="row">宽度</th><td>单打 8.23 米，双打 10.97 米</td></tr><tr><th scope="row">发球线到球网</th><td>6.40 米</td></tr><tr><th scope="row">球网高度</th><td>中间 0.914 米，网柱处 1.07 米</td></tr></tbody></table>
          <p class="disclaimer" style="margin-top:10px">没有裁判时，自己半场的球由自己判。看不清就算对方的好球。</p></div></div>`
    },
    bind(root, c) {
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-court]'), o = c.state.tools.court || {}
        if (b) c.state.tools.court = { mode: b.dataset.court }
        else { const s = e.target.closest('#court-pick'); if (!s) return; const r = s.getBoundingClientRect(), k = Math.min(r.width / 260, r.height / 464), x = (e.clientX - r.left - (r.width - 260 * k) / 2) / k, y = (e.clientY - r.top - (r.height - 464 * k) / 2) / k; c.state.tools.court = { mode: o.mode || 'singles', x: (x - 130) / 17, y: (232 - y) / 17 } }
        c.save(); c.rerender()
      })
    },
  })

  // ───────── 弧线实验室 ─────────
  // Point-mass flight with drag and Magnus lift (57.7 g, 6.7 cm, Cd 0.55, Cl = 1/(2 + v/ωr)), then one bounce with sliding friction.
  function fly(o, mu = 0.62) {
    const k = 1.2 * Math.PI * 0.0335 ** 2 / (2 * 0.0577), r = 0.0335, dt = 0.004, sp = o.v / 3.6, a = o.a * Math.PI / 180, w = o.rpm * 2 * Math.PI / 60
    let x = 0, y = o.h, vx = sp * Math.cos(a), vy = sp * Math.sin(a), net = null, land = null, peak = y, bounced = false, spin = w, top2 = 0, t = 0, atBase = null
    const pts = [[x, y]]
    for (let i = 0; i < 1500 && x < 30; i++) {
      const v = Math.hypot(vx, vy), wr = Math.abs(spin) * r, cl = wr > 0.1 ? 1 / (2 + v / wr) * Math.sign(spin) : 0
      const ax = -k * v * (0.55 * vx - cl * vy * 1), ay = -9.81 - k * v * (0.55 * vy + cl * vx), px = x
      vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt; t += dt
      if (net == null && x >= 11.885) { net = y; if (y < 0.914 + r) { pts.push([11.885, y]); return { pts, net, land, peak, hitNet: true } } }
      if (!bounced) peak = Math.max(peak, y); else top2 = Math.max(top2, y)
      if (bounced && atBase == null && x >= 23.77) atBase = y
      if (y <= r && vy < 0) {
        if (bounced) break
        bounced = true; land = x; const vy0 = -vy, slip = vx - spin * r, j = Math.min(mu * 1.75 * vy0, Math.abs(slip) * 0.4) * Math.sign(slip)
        vx -= j; spin += j * 1.5 / r; vy = 0.75 * vy0; y = r
      }
      if (i % 5 === 0) pts.push([x, y])
    }
    return { pts, net, land, peak, top2, atBase, time: t }
  }
  const FLY = { rally: { name: '底线对打', h: 0.95, v: 95, a: 11, rpm: 1500, max: 23.77, lim: { v: [40, 150], a: [-8, 40], rpm: [-2000, 3500], h: [0.3, 2] } }, serve: { name: '发球', h: 2.6, v: 125, a: -0.5, rpm: 1800, max: 18.285, lim: { v: [60, 200], a: [-12, 12], rpm: [-500, 4000], h: [2, 3.1] } } }
  const flyOpts = c => { const s = c.state.tools.flight || {}, mode = s.mode || 'rally'; return Object.assign({ mode }, FLY[mode], s) }
  function flyView(o, ghost) {
    const M = FLY[o.mode], f = fly(o), X = x => 20 + x * 24.5, Y = y => 210 - y * 36, path = q => 'M' + q.pts.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L')
    const ok = !f.hitNet && f.land != null && f.land <= M.max + 0.05 && f.land > 11.9
    const head = f.hitNet ? '下网' : f.land == null ? '飞出画面' : f.land > M.max + 0.05 ? `出界 ${(f.land - M.max).toFixed(1)} 米` : '界内'
    const hint = f.hitNet ? '抬高出球角度，或者从更高的点击球。' : !ok ? (o.rpm < 1200 ? '加一点上旋，球会提前往下掉。这就是“往上刷反而不出界”。' : '降一点速度或角度。') : f.net - 0.914 < 0.3 ? '过网太低，练习时容易下网。底线对打让球从网上方一个拍头到一米左右过去更稳。' : o.rpm > 2200 ? '重上旋：过网高、落得急、弹得高，对手要在肩膀附近击球。' : o.rpm < -300 ? '下旋（切削）：飞得慢，弹起来低。' : '这条线很稳：离网有余量，落点也没压线。'
    return `<div class="lab"><svg viewBox="0 0 640 240" role="img" aria-label="球从左边底线飞向右边半场的侧面图">
        <rect width="640" height="240" fill="var(--panel)"/><rect x="0" y="210" width="640" height="30" fill="var(--court-out)"/><rect x="${X(0)}" y="210" width="${23.77 * 24.5}" height="30" fill="var(--court)"/><rect x="${X(11.885)}" y="207" width="${(M.max - 11.885) * 24.5}" height="4" fill="var(--ball)"/>
        <path d="M${X(11.885)} 210V${Y(0.914)}" stroke="var(--ink)" stroke-width="3"/><path d="M${X(11.885) - 4} ${Y(0.914)}h8" stroke="var(--ink)" stroke-width="3"/>
        <text x="${X(11.885)}" y="230" text-anchor="middle" font-size="13" fill="#fff">球网</text><text x="${X(0) + 4}" y="230" font-size="13" fill="#fff">你的底线</text><text x="${X(23.77) - 4}" y="230" text-anchor="end" font-size="13" fill="#fff">${o.mode === 'serve' ? '对方底线' : '对方底线'}</text>${o.mode === 'serve' ? `<text x="${X(18.285)}" y="230" text-anchor="middle" font-size="13" fill="#fff">发球线</text>` : ''}
        ${ghost ? `<path d="${path(fly(ghost))}" fill="none" stroke="var(--ink-2)" stroke-width="2" stroke-dasharray="3 6"/>` : ''}<path d="${path(f)}" fill="none" stroke="var(--accent)" stroke-width="3"/>
        <circle r="6" fill="#DDF13C" stroke="#10201C" stroke-width="1.500" cx="${X(0)}" cy="${Y(o.h)}">${matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : `<animateMotion dur="1.6s" repeatCount="1" fill="freeze" path="${path({ pts: f.pts.map(p => [p[0] - 0, p[1]]) })}" /><set attributeName="cx" to="0" begin="0s"/><set attributeName="cy" to="0" begin="0s"/>`}</circle></svg></div>
      <div class="result"><div class="big">${head}</div><p>${hint}</p><div class="result-grid">${kv('过网时离网带', f.net == null ? '没到网' : `${Math.round((f.net - 0.914) * 100)} 厘米`)}${kv('落点', f.land == null ? '–' : `过网 ${(f.land - 11.885).toFixed(1)} 米`)}${kv('弹起后最高', f.top2 ? `${f.top2.toFixed(1)} 米` : '–')}</div></div>`
  }
  TOOLS.push({
    id: 'flight', name: '弧线实验室', icon: 'arc', desc: '拖动球速、角度和旋转，看球是下网、界内还是出界',
    render(c) {
      const o = flyOpts(c), L = FLY[o.mode].lim, spin = v => (v > 100 ? `上旋 ${v}` : v < -100 ? `下旋 ${-v}` : '几乎不转')
      const s = (k, name, step, show) => `<label><span>${name}<output data-o="${k}">${show(o[k])}</output></span><input type="range" data-fk="${k}" min="${L[k][0]}" max="${L[k][1]}" step="${step}" value="${o[k]}"></label>`
      return `<div class="chips" style="margin-top:14px">${Object.entries(FLY).map(([k, v]) => `<button type="button" class="chip" data-fm="${k}" aria-pressed="${k === o.mode}">${v.name}</button>`).join('')}</div>
        <div id="fly-out">${flyView(o, o.ghost)}</div>
        <div class="sliders">${s('v', '球速', 1, v => v + ' 公里/时')}${s('a', '出球角度', 0.5, v => (v > 0 ? '向上 ' : v < 0 ? '向下 ' : '') + Math.abs(v) + '°')}${s('rpm', '旋转', 100, v => spin(v) + (Math.abs(v) > 100 ? ' 转/分' : ''))}${s('h', '击球高度', 0.05, v => v.toFixed(2) + ' 米')}</div>
        <div class="chips" style="margin-top:14px"><button type="button" class="btn small" data-ghost>留下这条线做对比</button><button type="button" class="btn small ghost" data-fr>恢复初始值</button></div>
        <section class="panel" style="margin-top:18px"><h3>可以试试</h3>${bullets(['留下现在这条线，把旋转拉到 0，其他不动：同样的力，平击多半会出界。', '把旋转加到 2500，再加球速：上旋让你能用更大的力，还留在界内。', '切到发球，把击球高度从 2.6 降到 2.2：直线能进发球区的窗口一下变窄，这就是要在最高点击球的原因。'])}</section>
        <p class="disclaimer" style="margin-top:12px">按网球的重量、大小和常用的空气阻力、旋转系数计算，忽略风和侧旋。用来看趋势，不用来预测某一个球。</p>`
    },
    bind(root, c) {
      const out = root.querySelector('#fly-out'), spin = v => (v > 100 ? `上旋 ${v}` : v < -100 ? `下旋 ${-v}` : '几乎不转'), show = { v: v => v + ' 公里/时', a: v => (v > 0 ? '向上 ' : v < 0 ? '向下 ' : '') + Math.abs(v) + '°', rpm: v => spin(v) + (Math.abs(v) > 100 ? ' 转/分' : ''), h: v => v.toFixed(2) + ' 米' }
      root.addEventListener('input', e => { const k = e.target.dataset.fk; if (!k) return; const v = +e.target.value; c.state.tools.flight = Object.assign(flyOpts(c), { [k]: v }); root.querySelector(`[data-o="${k}"]`).textContent = show[k](v); out.innerHTML = flyView(flyOpts(c), flyOpts(c).ghost); c.save() })
      root.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return
        const o = flyOpts(c)
        if (b.dataset.fm) c.state.tools.flight = { mode: b.dataset.fm }; else if ('ghost' in b.dataset) c.state.tools.flight = Object.assign({}, o, { ghost: { v: o.v, a: o.a, rpm: o.rpm, h: o.h } }); else if ('fr' in b.dataset) c.state.tools.flight = { mode: o.mode }; else return
        c.save(); c.rerender()
      })
    },
  })

  // ───────── 选拍助手 ─────────
  const GRIPS = [[10.2, 'L0（4）'], [10.5, 'L1（4 1/8）'], [10.8, 'L2（4 1/4）'], [11.1, 'L3（4 3/8）'], [11.4, 'L4（4 1/2）'], [11.7, 'L5（4 5/8）']]
  formTool({
    id: 'racket', name: '选拍助手', icon: 'racket', desc: '按水平、力量和手肘情况，得到拍面、重量、平衡和握把号的起点',
    defaults: { lv: 'new', body: 'mid', pain: 'no', style: 'any', palm: null },
    fields: [
      { key: 'lv', label: '打了多久', type: 'select', options: [['new', '刚开始（L0–L2）'], ['low', '能对打几个来回（L3–L4）'], ['mid', '稳定对拉、开始比赛（L5–L7）'], ['adv', '常打比赛，挥拍快（L8 以上）']] },
      { key: 'body', label: '力量和身材', type: 'select', options: [['light', '偏轻、力量小'], ['mid', '一般'], ['strong', '力量大、有运动底子']] },
      { key: 'style', label: '想要什么', type: 'select', options: [['any', '还不清楚'], ['spin', '更多旋转'], ['control', '更好控制'], ['power', '更省力']] },
      { key: 'pain', label: '手肘、手腕或肩', type: 'select', options: [['no', '没有不舒服'], ['yes', '疼过或正在疼']] },
      { key: 'palm', label: '掌长：掌心里靠手腕那条横纹到无名指尖', unit: 'cm', type: 'number', min: 8, max: 13, step: 0.1, placeholder: '例如 10.6' },
    ],
    compute(v) {
      const base = { new: [265, 285], low: [270, 295], mid: [285, 305], adv: [300, 315] }[v.lv], add = v.body === 'light' ? -10 : v.body === 'strong' ? 5 : 0, w = [base[0] + add, base[1] + add].map(x => Math.round(x / 5) * 5)
      const head = v.lv === 'new' ? '100–110' : v.lv === 'low' ? '100–105' : v.style === 'control' && v.lv === 'adv' ? '97–100' : v.style === 'power' ? '100–105' : '98–100'
      const pat = v.style === 'control' ? '16×19 或 18×20' : '16×19', bal = w[1] <= 285 ? '32–34 cm（略头轻到接近均衡）' : '31–33 cm（头轻）'
      const g = v.palm ? GRIPS.reduce((a, b) => (b[0] <= v.palm + 0.02 ? b : a)) : null
      const why = []
      if (v.lv === 'new') why.push('刚开始时大一点的拍面更容易碰到球，太重的拍子一节课后半段就挥不动。')
      if (v.lv === 'low') why.push('动作还在成形，拍面不用急着变小。先看打一小时后挥拍有没有变慢，变慢就是重了。')
      if (v.lv === 'mid') why.push('来回变多以后，稍重的拍子更稳，被对方重球顶到时晃得少。')
      if (v.lv === 'adv') why.push('挥拍又快又完整才用得上重拍和小拍面。挥不快却用它，只会更费手臂。')
      if (v.pain === 'yes') why.push('疼过的手臂：避开又轻又硬的拍子和硬聚酯线，选拍框硬度低一点、重量不太轻的，穿软线并降低磅数。先看伤病文章，换拍不能代替治疗。')
      if (v.style === 'spin') why.push('旋转主要来自从低到高的挥拍，开放一点的线床能帮上忙，但帮不了平推的动作。')
      return `<div class="result">${small('可以从这个范围开始试')}<div class="big">${w[0]}–${w[1]}<small>克（空拍，不含线）</small></div>
        <div class="result-grid">${kv('拍面', head + ' 平方英寸')}${kv('平衡点', bal, '从拍柄底部量起，空拍')}${kv('线床', pat, '竖线×横线')}${kv('握把', g ? g[1] : '填掌长就能算', g ? '两档之间拿不准选小的：缠一条手胶大约加粗半号，太粗没法改细' : '')}</div>${bullets(why)}</div>
        <div class="panel" style="margin-top:14px"><h3>拿到结果之后</h3>${bullets(['先借、先试再买。一支拍子至少打满半小时，正手、反手、发球都试。', '第一支拍不用追职业选手同款：市售同名拍和他们手里的常常不是一回事。', '避开百元铝合金一体拍，震动大。预算有限时，二手的主流款比全新的杂牌更值。', '想知道每个牌子的哪条线适合自己，看 <a href="#brands">品牌目录</a>。'])}</div>
        <p class="disclaimer" style="margin-top:12px">这些是按通用选拍建议整理的起点，不是标准答案。最后以你试打时能不能放松挥完、第二天手臂疼不疼为准。</p>`
    },
  })

  // ───────── 磅数和换线 ─────────
  formTool({
    id: 'tension', name: '磅数和换线', icon: 'string', desc: '这次穿多少磅、什么时候该换线',
    defaults: { mat: 'multi', lo: 50, hi: 60, lv: 'new', pain: 'no', freq: 1, months: null },
    fields: [
      { key: 'mat', label: '哪种线', type: 'select', options: [['syn', '合成尼龙'], ['multi', '多股软线'], ['poly', '聚酯硬线'], ['hybrid', '竖硬横软混穿'], ['gut', '天然羊肠']] },
      { key: 'lo', label: '拍框上印的最低磅数', unit: '磅', type: 'number', min: 30, max: 70 },
      { key: 'hi', label: '拍框上印的最高磅数', unit: '磅', type: 'number', min: 30, max: 75 },
      { key: 'lv', label: '水平', type: 'select', options: [['new', '新手到能对打'], ['adv', '挥拍快、打比赛']] },
      { key: 'pain', label: '手臂', type: 'select', options: [['no', '没有不舒服'], ['yes', '疼过或正在疼']] },
      { key: 'freq', label: '一周打几次', type: 'number', min: 0.5, max: 14, step: 0.5 },
      { key: 'months', label: '现在的线穿了几个月', type: 'number', min: 0, max: 60, step: 0.5, placeholder: '可不填' },
    ],
    compute(v) {
      if (!v.lo || !v.hi || v.hi < v.lo) return need('看一眼拍框内侧，把推荐磅数的最低和最高填进来。')
      // Middle of the printed range, then down: beginners 3 lb, stiff strings 2, a sore arm 4. Never outside the printed range.
      const t = Math.round((v.lo + v.hi) / 2) - (v.mat === 'poly' || v.mat === 'hybrid' ? 2 : 0) - (v.pain === 'yes' ? 4 : 0) - (v.lv === 'new' ? 3 : 0), a = clamp(t - 1, v.lo, v.hi), b = clamp(Math.max(t + 1, v.lo + 1), v.lo, v.hi)
      const warn = v.mat === 'poly' && (v.lv === 'new' || v.pain === 'yes'), stiff = v.mat === 'poly' || v.mat === 'hybrid', per = stiff ? ((v.freq || 1) >= 2 ? 2 : 3) : clamp(12 / Math.max(0.5, v.freq || 1), 2, 6), due = v.months != null ? v.months >= per : null
      return `<div class="result">${small('建议从这里开始')}<div class="big">${a === b ? a : a + '–' + b}<small>磅</small></div>
        ${t - 1 < v.lo ? '<p>按你的情况还能再低，但不要低于拍框上印的下限。想更软，先换更软的线。</p>' : ''}
        ${v.mat === 'hybrid' ? '<p>这是硬线那一半的磅数。软线那一半高 2 磅左右，别超过拍框上限。</p>' : ''}
        ${warn ? '<p><strong>先别用聚酯硬线。</strong>它硬、掉磅快，挥拍不够快时吃不到好处，只多了震动。换成多股软线或合成尼龙。</p>' : ''}
        <div class="result-grid">${kv('大约多久换', `${stiff ? (per === 2 ? '2' : '最多 3') : per < 3 ? '2–3' : per >= 6 ? '6' : Math.round(per)} 个月`, stiff ? (v.mat === 'hybrid' ? '混穿里的硬线会先疲' : '硬线没断也会失去弹性') : '一个常见的说法：一周打几次，一年就换几次；不到两次也至少半年换一次')}${due != null ? kv('现在的线', due ? '该换了' : '还能用', due ? '起毛、移位回不来、打着发闷也是信号' : '起毛或移位回不来就提前换') : ''}</div>
        ${bullets(['磅数低：球弹得更远、更省力、更舒服，控制差一点。磅数高：相反。', '每次只改 2 磅左右，打两三次再决定要不要继续调。', '告诉穿线师傅：线的型号、磅数、拍子型号。没有特别要求就不用预拉。'])}</div>
        <p class="disclaimer" style="margin-top:12px">不要超出拍框上印的磅数范围。不同机器穿出来的手感会差一两磅，找到合适的师傅后尽量固定。</p>`
    },
  })

  // ───────── 今天能打吗 ─────────
  // Air temperature + humidity to an estimated WBGT: the Australian Bureau of Meteorology's approximation (moderate sun, light wind).
  const wbgt = (T, rh) => 0.567 * T + 0.393 * (rh / 100 * 6.105 * Math.exp(17.27 * T / (237.7 + T))) + 3.94
  formTool({
    id: 'weather', name: '今天能打吗', icon: 'sun', desc: '看温度、湿度、空气和身体状态，决定照常、缩短还是改期',
    defaults: { t: 28, rh: 60, sun: 'some', aqi: null, aq: 'cn', body: 'ok', who: 'adult', sky: 'ok', court: 'dry', in: 'out' },
    fields: [
      { key: 'in', label: '在哪打', type: 'select', options: [['out', '室外'], ['in', '室内']] },
      { key: 't', label: '气温', unit: '°C', type: 'number', min: -20, max: 48 },
      { key: 'rh', label: '湿度', unit: '%', type: 'number', min: 5, max: 100 },
      { key: 'sun', label: '日照和风', type: 'select', options: [['some', '一般'], ['full', '大太阳或闷热没风']] },
      { key: 'aqi', label: '空气质量指数（可不填）', type: 'number', min: 0, max: 500, placeholder: '天气 App 里有' },
      { key: 'aq', label: '这个指数是哪种标准', type: 'select', options: [['cn', '国内天气 App'], ['us', '美国标准（US AQI）']] },
      { key: 'court', label: '场地', type: 'select', options: [['dry', '干的'], ['wet', '湿滑、有积水或结冰']] },
      { key: 'who', label: '谁打', type: 'select', options: [['adult', '一般成年人'], ['care', '孩子、65 岁以上、有慢性病'], ['preg', '怀孕']] },
      { key: 'sky', label: '天空', type: 'select', options: [['ok', '没有雷雨'], ['maybe', '预报有雷雨'], ['now', '听到雷声或看到闪电']] },
      { key: 'body', label: '身体', type: 'select', options: [['ok', '正常'], ['tired', '没睡好、宿醉，或停了很久刚恢复'], ['sick', '正在发烧，或这几天发过烧、拉肚子'], ['past', '最近胸痛、气短、心慌或晕倒过，现在没事'], ['bad', '现在就胸痛、喘不上气或心慌']] },
    ],
    compute(v) {
      // Checked first: someone with chest pain must see this even when the temperature is blank.
      if (v.body === 'bad') return `<div class="result" style="border-color:var(--danger)"><div style="font-weight:700;font-size:26px;line-height:1.3;color:var(--danger)">不要打。胸痛、喘不上气或心慌不消失，马上打 120</div><p>停下坐好，不要自己开车，也不要让朋友开车送。胸口不舒服，又窜到手臂、脖子、下巴、后背、胃，或者出冷汗、恶心、头晕：有一样就打。自己缓解了也不打球，先看医生。</p><div class="chips"><a class="btn small" href="tel:120">拨打 120</a><a class="btn small ghost" href="#sos">看急救步骤</a></div></div>`
      if (v.t == null || v.rh == null) return need('填上气温和湿度。天气 App 里都有。')
      const w0 = wbgt(v.t, v.rh), out = [], put = (g, name, text) => out.push([g, name, text]), care = v.who !== 'adult', inside = v.in === 'in'
      if (v.t >= 15) { // the estimate means nothing on a cold day
        // Bands for people not used to heat. Strong sun or no wind, anyone who overheats easily, and a body already run down count as 2.2 °C hotter each: one band width.
        const sun = v.sun === 'full' && !inside, tired = v.body === 'tired', w = w0 + 2.2 * (sun + care + tired), band = x => x >= 30.1 ? 5 : x >= 27.9 ? 4 : x >= 25.7 ? 3 : x >= 22.3 ? 2 : x >= 18.4 ? 1 : 0
        // The formula reads low in dry heat, so very high air temperature sets a floor.
        const floor = v.t >= 37 ? 5 : v.t >= 35 ? 4 : 0, kw = band(w), k = Math.max(kw, floor)
        const why = floor > kw ? `，但气温已经 ${v.t}°C，从严` : kw > band(w0) ? '，按' + [sun ? '日晒无风' : '', care ? '更容易中暑的人' : '', tired ? '身体状态差' : ''].filter(Boolean).join('、') + '再从严' : '', stop = '出现头晕、恶心，马上停。人变糊涂、走不稳，打 120，同时降温。'
        const at = `估算的湿球黑球温度约 ${w0.toFixed(1)}°C${why}：`
        if (v.who === 'preg' && k >= 3) put(3, '热', at + '怀孕的人热天不打，换凉快的时段。')
        else if (k === 5) put(3, '热', at + '今天取消。')
        else if (k === 4) put(2, '热', at + '不打比分赛，只做随时能停的轻松练习，打多久歇多久。新手和没适应高温的人改期。' + stop)
        else if (k === 3) put(2, '热', at + '只做轻松的技术练习，缩短时间，多歇几次。' + stop)
        else if (k === 2) put(1, '热', at + '控制在 60–90 分钟，每次换边都到阴凉处，渴了就喝水。' + stop)
        else if (k === 1) put(1, '热', at + '多休息，渴了就喝水。' + stop)
        else put(0, '热', '温度不是问题。')
      } else if (v.t <= -15 && !inside) put(2, '冷', '换到室内。风寒温度低于 −27°C 时，30 分钟内就可能冻伤。')
      else put(v.t < 0 ? 1 : 0, '冷', v.t < 0 ? '热身多做一会儿，先小场再大场，出汗后马上换干衣服。有哮喘的人把速效药放在场边，喘不上来就停。' : '热身做足，别一上来就发力发球。')
      if (v.who === 'preg') put(1, '怀孕', '先问过产科医生再打。不打比赛，不冲刺，不追高球。以前没打过的，孕期不从网球开始；孕晚期我们建议停打。')
      if (v.court === 'wet') put(3, '场地', '湿滑就不打。等干透，或换一片场。')
      if (v.sky === 'now') { if (inside) put(1, '雷电', '在有水电的坚固建筑里可以接着打，离开门窗。只有顶棚、四面敞开的场地不算室内，马上停。气膜馆先问工作人员该去哪栋楼躲。'); else put(3, '雷电', '现在就停，进有水电的坚固建筑或关窗的硬顶车。凉亭和遮阳棚不安全。最后一声雷之后等满 30 分钟。') }
      else if (v.sky === 'maybe' && !inside) put(1, '雷电', '先想好往哪躲、走过去要几分钟，指定一个人看天。')
      if (v.aqi != null) { // the two scales cannot be converted, so a domestic reading is simply judged one band stricter
        const q = (v.aqi > 200 ? 3 : v.aqi > 150 ? 2 : v.aqi > 100 ? 1 : 0) + (v.aq === 'cn' && v.aqi > 50 ? 1 : 0), raw = Math.min(3, q + (care && q ? 1 : 0)), roomOk = q < (care ? 3 : 4) && v.aqi <= 300, filtered = inside && raw === 3 && roomOk, lv = filtered ? 2 : raw
        put(lv, '空气', filtered ? '问清球馆开着空气净化，才可以轻松打一小时以内。没有净化，或者答不上来，就改期。' : lv === 3 ? (roomOk ? '改期，或换到有空气净化的室内。' : '改期，室内也不打。') : lv === 2 ? (care ? (inside ? '问清球馆开着空气净化再打。' : '换到有空气净化的室内，或改期。有心肺疾病的人不在户外打。') : '') + '缩短到一小时以内，降低强度。流泪、嗓子疼、咳嗽或头痛就停。' + (care ? '' : inside ? '问一下球馆有没有空气净化。' : '孩子、65 岁以上、孕妇、有心肺疾病的人不在户外打。') : lv === 1 ? '可以打。孩子、65 岁以上、孕妇、有心肺疾病的人少在户外用力，别超过一小时。' : '空气没有问题。')
      }
      put({ ok: 0, tired: 1, sick: 3, past: 3 }[v.body], '身体', { ok: '状态正常。', tired: '强度减半，不打比赛。', sick: '发烧、拉肚子时和刚好以后更容易中暑，这次改期，好透了再打。', past: '现在没事也不要打。先看医生，再回球场。' }[v.body])
      const g = Math.max(...out.map(x => x[0])), H = [['照常打', 'var(--good)'], ['可以打，悠着点', 'var(--warn)'], ['只轻松练，能改期就改期', 'var(--warn)'], ['今天不打', 'var(--danger)']][g]
      return `<div class="result"><div style="font-weight:700;font-size:26px;line-height:1.3;color:${H[1]}">${H[0]}</div>${bullets(out.sort((a, b) => b[0] - a[0]).map(x => `<strong>${x[1]}：</strong>${x[2]}`))}</div>
        <p class="disclaimer" style="margin-top:12px">湿球黑球温度只按气温和湿度估算，真实数字要用仪器量。公式假定有一般的日照，室内多半会估高，我们没有往下调。分档参考美国运动医学学会 2023 年共识中未适应高温者的数值。日晒无风、更容易中暑的人、没睡好或宿醉，各按高 2.2°C 从严算；气温 35°C 起不打比分赛、37°C 起取消：这些是我们的建议。空气分档参考美国标准，国内标准和它不能直接换算，所以选国内读数时我们再往严一档。</p>`
    },
    after: () => `<section class="panel" style="margin-top:14px" id="bolt"><h3>雷电计时</h3><p class="hint">听到雷声就按一下，再听到就再按一下重新计时。走完 30 分钟才回场。</p><div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><button type="button" class="btn primary" data-bolt>刚听到雷</button><span class="num" style="font-size:34px" data-bolt-t>30:00</span></div><p class="hint" data-bolt-s aria-live="polite"></p></section>`,
    bind(root, c) {
      const T = root.querySelector('[data-bolt-t]'), S = root.querySelector('[data-bolt-s]')
      const tick = () => { if (!T.isConnected) return clearInterval(id); const at = c.state.tools.bolt; if (!at) return; const left = Math.max(0, 1800 - Math.floor((Date.now() - at) / 1000)); T.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); const s = left ? '请留在建筑或硬顶车里。' : '已经 30 分钟没有再按。看看天，确认没有雷声再回去。'; if (S.textContent !== s) S.textContent = s }
      const id = setInterval(tick, 1000); tick()
      root.querySelector('[data-bolt]').addEventListener('click', () => { c.state.tools.bolt = Date.now(); c.save(); tick() })
    },
  })

  // ───────── 一年要花多少 ─────────
  const COACH = { none: ['不请', 0, 0], group: ['团课', 70, 150], small: ['小班', 100, 200], private: ['一对一私教', 300, 600] }, COURT = { free: ['公共场冷门时段', 0, 50], pub: ['公共场忙时', 80, 170], in: ['室内黄金时段', 140, 450] }
  formTool({
    id: 'budget', name: '一年要花多少', icon: 'wallet', desc: '按上课、约球和装备，估一个人一年的花费区间',
    defaults: { coach: 'small', lessons: 20, play: 40, hours: 2, court: 'pub', people: 2, gear: 'mid', strings: 2 },
    fields: [
      { key: 'coach', label: '教练课', type: 'select', options: Object.entries(COACH).map(([k, v]) => [k, v[0]]) },
      { key: 'lessons', label: '一年上几节课', type: 'number', min: 0, max: 200 },
      { key: 'play', label: '一年约球几次', type: 'number', min: 0, max: 300 },
      { key: 'hours', label: '每次几小时', type: 'number', min: 0.5, max: 5, step: 0.5 },
      { key: 'people', label: '几个人分场地费', type: 'number', min: 1, max: 6 },
      { key: 'court', label: '场地', type: 'select', options: Object.entries(COURT).map(([k, v]) => [k, v[0]]) },
      { key: 'gear', label: '球拍和鞋', type: 'select', options: [['have', '已经有了'], ['low', '省着买'], ['mid', '主流款'], ['high', '新款']] },
      { key: 'strings', label: '一年换几次线', type: 'number', min: 0, max: 30 },
    ],
    compute(v) {
      const C = COACH[v.coach], K = COURT[v.court], rows = []; let lo = 0, hi = 0
      const add = (n, a, b, note) => { if (!b) return; lo += a; hi += b; rows.push(kv(n, `${yuan(a)}–${yuan(b)} 元`, note)) }
      add('教练课', C[1] * (v.lessons || 0), C[2] * (v.lessons || 0), `每节 ${C[1]}–${C[2]} 元${v.coach === 'private' ? '，多半不含场地费' : ''}`)
      if (v.coach === 'private') add('上课的场地费', K[1] * (v.lessons || 0), K[2] * (v.lessons || 0), '先问清课价含不含')
      const h = (v.play || 0) * (v.hours || 0) / Math.max(1, v.people || 1); add('约球的场地费', h * K[1], h * K[2], `每小时 ${K[1]}–${K[2]} 元，${v.people || 1} 个人分`)
      const G = { have: null, low: [600, 1200], mid: [1300, 2200], high: [2300, 4300] }[v.gear]; if (G) add('球拍和鞋', G[0], G[1], '二手主流拍能省不少')
      add('换线', (v.strings || 0) * 45, (v.strings || 0) * 155, '线加手工费'); add('球和手胶', 200, 600)
      return `<div class="result">${small('一个人一年大约')}<div class="big">${yuan(lo)}–${yuan(hi)}<small>元</small></div><div class="result-grid">${rows.join('')}</div></div>
        <div class="panel" style="margin-top:14px"><h3>最省钱的地方</h3>${bullets(['贵的是私教和黄金时段的场地，不是网球本身。把场次换到工作日白天，场地费常常省掉一大截。', '第一次买课包不超过 10 节。先上两三家体验课，问清含不含场地费、几个人分、一节多少分钟。', '引流课（几百元十几节）是获客价，续费会回到正常价，按正常价做预算。'])}</div>
        <p class="disclaimer" style="margin-top:12px">单价是 2024–2026 年公开报道和社区信息的整理，各城市差别很大，以场馆和教练当时的报价为准。</p>`
    },
  })

  // ───────── 出门清单 ─────────
  const PACK = [
    { id: 'pack-must', title: '一定要带', when: () => true, items: ['球拍，线没断', '球：自己练带一筐或旧球，约球带一罐新的', '网球鞋（不是跑鞋，跑鞋侧向容易崴脚）', '水：至少一升', '毛巾', '订场记录和身份证件'] },
    { id: 'pack-body', title: '身体和小件', when: () => true, items: ['备用手胶', '护腕或擦汗带', '创可贴、弹力绷带', '平时要用的药', '香蕉或能量棒', '换洗上衣和袜子'] },
    { id: 'pack-hot', title: '天热', when: o => o.sky === 'hot', items: ['帽子或空顶帽', '防晒霜，提前涂', '电解质饮料，打一小时以上时用', '冰毛巾或冰袋', '知道最近的阴凉处在哪'] },
    { id: 'pack-cold', title: '天冷', when: o => o.sky === 'cold', items: ['能一层层脱的衣服', '保暖外套，歇的时候披上', '保温杯', '多留 10 分钟热身'] },
    { id: 'pack-match', title: '比赛', when: o => o.kind === 'match', items: ['第二支球拍，磅数一样', '一罐比赛用球（看赛事要求）', '赛程、场地号和裁判长电话', '规则里写明的赛制：有没有占先、决胜盘怎么打', '赛前两小时能吃的正餐', '提前 45 分钟到场'] },
    { id: 'pack-solo', title: '一个人练', when: o => o.kind === 'solo', items: ['旧球 20 个以上', '手机支架，拍侧面和背后', '两个标志桶或水瓶当目标', '捡球筒或袋子', '今天只练一件事，写在手机里'] },
    { id: 'pack-first', title: '第一次去这个球场', when: () => true, items: ['问清 AED 在哪', '记下球场的详细地址和几号门进', '看看场地有没有积水、裂缝、散球', '问清几点清场、灯费怎么算'] },
  ]
  const packOpts = c => Object.assign({ kind: 'play', sky: 'mild' }, c.state.tools.packing || {})
  TOOLS.push({
    id: 'packing', name: '带什么', icon: 'list', desc: '按约球、单练还是比赛，生成一份能勾选的清单',
    render(c) {
      const o = packOpts(c), groups = PACK.filter(g => g.when(o)), total = groups.reduce((n, g) => n + g.items.length, 0), done = groups.reduce((n, g) => n + (c.state.checks[g.id] || []).filter(i => i < g.items.length).length, 0)
      const seg = (key, opts) => `<div class="chips">${opts.map(([v, n]) => `<button class="chip" type="button" data-pack="${key}" data-v="${v}" aria-pressed="${o[key] === v}">${n}</button>`).join('')}</div>`
      return `<div class="filters"><span class="label">今天</span>${seg('kind', [['play', '约球或上课'], ['solo', '一个人练'], ['match', '打比赛']])}</div>
        <div class="filters"><span class="label">天气</span>${seg('sky', [['mild', '正好'], ['hot', '热'], ['cold', '冷']])}</div>
        <div class="meta" style="margin:14px 0 6px"><span id="pack-count">已勾 ${done} / ${total}</span><button class="btn small ghost" type="button" data-pack-clear>全部取消勾选</button></div>
        <div class="sos-grid" style="margin-top:6px">${groups.map(g => { const on = c.state.checks[g.id] || []; return `<section class="panel"><h3>${g.title}</h3><ul class="ticks">${g.items.map((t, i) => `<li><label><input type="checkbox" id="${g.id}-${i}" data-check="${g.id}" data-i="${i}" ${on.includes(i) ? 'checked' : ''}><span>${t}</span></label></li>`).join('')}</ul></section>` }).join('')}</div>`
    },
    bind(root, c) {
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-pack]')
        if (b) { c.state.tools.packing = Object.assign(packOpts(c), { [b.dataset.pack]: b.dataset.v }); c.save(); c.rerender(); return }
        if (e.target.closest('[data-pack-clear]')) { PACK.forEach(g => { delete c.state.checks[g.id] }); c.save(); c.rerender() }
      })
      root.addEventListener('change', () => setTimeout(() => { const boxes = [...root.querySelectorAll('input[type=checkbox]')], el = root.querySelector('#pack-count'); if (el) el.textContent = `已勾 ${boxes.filter(b => b.checked).length} / ${boxes.length}` }, 0))
    },
  })


  // ───────── 打球日记 ─────────
  TOOLS.push({
    id: 'log', name: '打球日记', icon: 'book', desc: '记下每次去了哪、练了什么、哪里卡住了，下次接着练',
    render(c) {
      const log = c.state.tools.log || [], now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`, ask = c.state.tools.logAsk
      return `<div class="result"><div class="result-grid">${kv('打球天数', `${new Set(log.map(x => x.d)).size} 天`)}${kv('累计时间', `${log.reduce((n, x) => n + (Number(x.h) || 0), 0)} 小时`)}${kv('记录', `${log.length} 条`)}</div></div>
        <form class="tool-form" id="log-form" style="align-items:end"><div class="field"><label for="log-d">日期</label><input id="log-d" type="date" value="${today}" required></div><div class="field"><label for="log-r">在哪、和谁</label><input id="log-r" type="text" placeholder="例如 体育中心，对墙" required></div><div class="field"><label for="log-h">打了几小时</label><input id="log-h" type="number" min="0" max="10" step="0.5" value="1.5"></div><div class="field"><label for="log-b">身体</label><select id="log-b"><option value="">没有不舒服</option><option>手肘疼</option><option>肩疼</option><option>手腕疼</option><option>腰疼</option><option>膝盖疼</option><option>脚踝或脚疼</option></select></div><div class="field" style="grid-column:1/-1"><label for="log-n">练了什么，哪里卡住了</label><input id="log-n" type="text" placeholder="例如 二发抛球老是太低，压不出旋转"></div><div><button class="btn primary" type="submit">记一条</button></div></form>
        ${(() => { const last = log.slice(-3), p = last.length === 3 && last[0].b && last.every(x => x.b === last[0].b); return p ? `<div class="callout warn" style="margin-top:16px"><b>连续三次都记了「${c.esc(last[0].b)}」</b><p>别硬撑。先停几天，看 <a href="#sec-injury">伤病预防与恢复</a>，一直不好就去看医生。</p></div>` : '' })()}
        <div class="rows">${log.slice().reverse().map(x => `<div class="row"><b>${c.esc(x.d)} · ${c.esc(x.r)}</b>${x.n ? `<p>${c.esc(x.n)}</p>` : ''}<div class="meta"><span class="num">${Number(x.h) || 0} 小时</span>${x.b ? `<span class="chip">${c.esc(x.b)}</span>` : ''}${ask === x.id ? `<button class="btn small" type="button" data-log-del="${x.id}" style="background:var(--danger);border-color:var(--danger);color:var(--on-danger)">确定删除</button><button class="btn small ghost" type="button" data-log-keep>不删</button>` : `<button class="btn small ghost" type="button" data-log-ask="${x.id}">删除</button>`}</div></div>`).join('') || need('还没有记录。打完当天花一分钟写两句，下次就知道接着练什么。')}</div>
        <p class="disclaimer" style="margin-top:12px">日记只保存在这台设备的浏览器里。</p>`
    },
    bind(root, c) {
      const form = root.querySelector('#log-form'), g = id => form.querySelector(id).value
      form.addEventListener('submit', e => {
        e.preventDefault(); const d = g('#log-d'), r = g('#log-r').trim(); if (!d || !r) return
        const log = c.state.tools.log || [], id = 'g' + (log.reduce((m, x) => Math.max(m, Number(String(x.id).slice(1)) || 0), 0) + 1)
        log.push({ id, d, r, h: g('#log-h'), n: g('#log-n').trim(), b: g('#log-b') }); log.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)); c.state.tools.log = log; c.save(); c.rerender()
      })
      root.addEventListener('click', e => {
        const ask = e.target.closest('[data-log-ask]'), del = e.target.closest('[data-log-del]'), keep = e.target.closest('[data-log-keep]')
        const focus = sel => { const el = document.querySelector(sel); if (el) el.focus({ preventScroll: true }) }
        if (ask) { c.state.tools.logAsk = ask.dataset.logAsk; c.rerender(); focus('[data-log-keep]') } else if (keep) { const id = c.state.tools.logAsk; c.state.tools.logAsk = null; c.rerender(); focus(`[data-log-ask="${id}"]`) } else if (del) { c.state.tools.log = (c.state.tools.log || []).filter(x => x.id !== del.dataset.logDel); c.state.tools.logAsk = null; c.save(); c.rerender() }
      })
    },
  })

  window.TN_TOOLS = TOOLS
  window.TN_TALLY = tally

})()
