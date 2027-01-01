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
      return `<div class="field"><label for="${id}">${f.label}${f.unit ? ` (${f.unit})` : ''}</label><input id="${id}" data-k="${f.key}" type="number" inputmode="decimal" min="${f.min}" max="${f.max}" step="${f.step || 1}" value="${v[f.key] == null ? '' : v[f.key]}" ${f.placeholder ? `placeholder="${f.placeholder}"` : ''}></div>`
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
    for (const a of c.DB.articles.values()) if (c.isCourse(a) || a.section === 'practice') a.blocks.forEach(b => { if (b.type === 'drill' && (b.with || []).includes(o.with)) pool.push({ a, b, lv: a.level == null ? Math.max(o.lv, /serve|serving/.test(a.id) || /serve|serving|return|aufschlag/i.test(b.name) ? 3 : 2) : a.level }) })
    const near = pool.filter(x => x.lv <= o.lv && x.lv >= o.lv - 2), use = near.length >= 3 ? near : pool.filter(x => x.lv <= o.lv + 1)
    // Nearest level first, then rotate by seed so "换一组" gives a different set each time. One drill per lesson comes first; second ones only fill a long session.
    const seen = new Set(), ranked = use.map((x, i) => ({ x, k: (o.lv - x.lv) * 10 + ((i * 7 + o.seed * 13) % Math.max(1, use.length)) })).sort((p, q) => p.k - q.k).map(p => p.x)
    const first = ranked.filter(x => !seen.has(x.a.id) && seen.add(x.a.id)), sorted = [...first, ...ranked.filter(x => !first.includes(x))]
    const warm = o.min >= 60 ? 10 : 6, cool = o.min >= 60 ? 6 : 4, play = o.with === 'partner' && o.min >= 60 ? Math.round(o.min * 0.3 / 5) * 5 : 0, left = o.min - warm - cool - play
    // Fill the time drill by drill, using a drill's own length when it has one. Serves and smashes load the shoulder, so one of each at most.
    const drills = [], load = x => /serve|serving|break|aufschlag/i.test(x.b.name) || /serve|serving/.test(x.a.id) ? 'serve' : /overhead|smash|schmetter/i.test(x.b.name) || /overhead/.test(x.a.id) ? 'smash' : '', used = new Set()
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
    id: 'plan', name: 'What to practice today', icon: 'clock', desc: 'Say how much time you have and whether someone can join you, and get a session planned from warm-up to finish',
    render(c) {
      const o = planOpts(c), p = makePlan(c, o)
      const seg = (key, opts) => `<div class="chips">${opts.map(([v, n]) => `<button class="chip" type="button" data-plan="${key}" data-v="${v}" aria-pressed="${String(o[key]) === String(v)}">${n}</button>`).join('')}</div>`
      const row = (m, name, text, link) => `<li><span class="num">${m} min</span><div><b>${name}</b><p>${text}</p>${link || ''}</div></li>`
      return `<div class="filters"><span class="label">Time</span>${seg('min', [[30, '30 min'], [60, '1 hour'], [90, '1.5 hours'], [120, '2 hours']])}</div>
        <div class="filters"><span class="label">Setup</span>${seg('with', Object.entries(c.WITH))}</div>
        <div class="filters"><span class="label">Level</span>${seg('lv', c.DB.levels.map(l => [l.n, 'L' + l.n]))}</div>
        ${p.drills.length ? `<ol class="plan">${row(p.warm, 'Warm-up', 'Jog or do quick little steps, stretch shoulders, hips and ankles dynamically, then start with mini tennis inside the service lines or shadow swings and build up ball speed bit by bit.', '<a href="#tool-warmup">Open guided warm-up</a>')}
          ${p.drills.map(x => row(x.min, c.esc(x.b.name), c.md(x.b.goal) + (x.b.pass ? ` <strong>Pass:</strong> ${c.md(x.b.pass)}` : ''), `<a href="#a-${x.a.id}">How to do it · ${c.esc(x.a.title)}</a>`)).join('')}
          ${p.play ? row(p.play, 'Match play', 'Play a tiebreak or a few games to use what you just practiced. Set yourself just one goal, such as "turn the shoulders first on every point".', '<a href="#tool-score">Open scoreboard</a>') : ''}
          ${p.free && p.drills.length ? row(p.free, p.free > 25 ? 'Drink, practice more or finish early' : 'Drinks and extra practice', 'Take two breaks of a few minutes each. In the time left, pick the drill that went worst today and do it again slowly, except serves and overheads.' + (p.free > 25 ? 'These are all the suitable drills for this setup; no need to fill the time.' : '')) : ''}
          ${row(p.cool, 'Wrap up', 'Walk slowly and stretch calves, hamstrings and forearms. Note one thing that went well and one that got stuck today.', '<a href="#tool-warmup">Guided cool-down</a> · <a href="#tool-log">Write tennis diary</a>')}</ol>
          <button class="btn small ghost" type="button" data-plan-next>Other drills</button>` : need(p.pool ? 'There is no drill for this setup at this level yet. Change the setup or pick a higher level.' : 'No drills for this setup yet; try another one.')}
        <p class="disclaimer" style="margin-top:12px">Stop when your technique starts to fall apart; repeating bad movements while tired isn't worth it. In one session hit at most 40 serves and 30 overheads, counting all drills. We set both numbers on the cautious side. On days when your elbow, shoulder or wrist hurts, skip serves and hard forehands and backhands.</p>`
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
    id: 'diagnose', name: 'Why does my ball do that?', icon: 'stethoscope', desc: 'Look up causes, fixes and drills by where the ball goes or how your body feels',
    render(c) {
      const list = c.DB.diagnoses, pick = c.state.tools.diagPick
      return `<div class="filters"><div class="search" style="max-width:340px"><label class="sr" for="diag-q">Search by symptom</label>${c.icon('search')}<input id="diag-q" type="search" placeholder="e.g. net, long, elbow pain"></div><span class="meta">${list.length} common problems</span></div>
        <div class="rows" id="diag-list">${list.map(x => `<details class="card fix" data-text="${c.esc([x.name, x.en || '', x.cause, ...x.symptoms].join(' ').toLowerCase())}" ${pick === x.id ? 'open' : ''}>
          <summary class="card-head"><span class="tag">${c.esc(x.levels)}</span><b>${c.esc(x.name)}</b>${x.en ? `<i>${c.esc(x.en)}</i>` : ''}</summary>
          <div class="card-body"><dl><dt>Symptoms</dt><dd><ul>${x.symptoms.map(s => `<li>${c.md(s)}</li>`).join('')}</ul></dd><dt>Causes</dt><dd>${c.md(x.cause)}</dd><dt>Fixes</dt><dd><ul>${x.fix.map(s => `<li>${c.md(s)}</li>`).join('')}</ul></dd><dt>Drills</dt><dd><ul>${x.drills.map(s => `<li>${c.md(s)}</li>`).join('')}</ul></dd>${x.gearCheck ? `<dt>Check gear</dt><dd>${c.md(x.gearCheck)}</dd>` : ''}</dl></div></details>`).join('') || need('The diagnosis content is still being put together.')}</div>
        <p class="disclaimer" style="margin-top:16px">What you feel and what you actually do are often different. Set up your phone and film ten balls from the side and ten from behind, then check the symptoms again; it is far more accurate.</p>`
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
    id: 'level-test', name: 'What level am I?', icon: 'gauge', desc: 'Tick off the goals of each level and find where to start',
    render(c) {
      const levels = c.DB.levels
      if (!levels.length) return need('Course content is loading.')
      const cur = currentLevel(c), all = levels.every(l => c.levelProgress(l).passed)
      return `<div class="result">${small('Based on your ticks')}
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">${c.plate(cur.n, 'big')}<div><div class="big">L${cur.n}<small>${c.esc(cur.name)}</small></div><p style="color:var(--ink-2);margin-top:6px">${all ? 'All ten levels passed. From here, matches make you better.' : `Start at this level, roughly ${c.esc(cur.ntrp)}.`}</p></div></div>
        <div class="chips"><a class="btn primary small" href="#lv-${cur.n}">Go to Level ${cur.n}</a></div></div>
        <p class="disclaimer" style="margin-top:14px">Only tick what you can do reliably on court; an occasional success doesn't count. NTRP is an approximate match, and the official rating is decided by the event organizer. These ticks are the same record as the level check on each level page.</p>
        ${levels.map(l => { const key = 'l-' + l.n, on = c.state.cando[key] || []; return `<section class="panel" style="margin-top:14px"><div style="display:flex;align-items:center;gap:12px;margin-bottom:6px">${c.plate(l.n, 'small')}<h3 style="margin:0">L${l.n} ${c.esc(l.name)}</h3></div><ul class="ticks">${l.canDo.map((t, i) => `<li><label><input type="checkbox" id="lt-${key}-${i}" data-cando="${key}" data-i="${i}" ${on.includes(i) ? 'checked' : ''}><span>${c.md(t)}</span></label></li>`).join('')}</ul></section>` }).join('')}`
    },
  })

  // ───────── 记分牌 ─────────
  // The whole match is a string of point winners, so undo is one character and the score is always recomputed.
  const CN = ['Zero', 'Fifteen', 'Thirty', 'Forty'], EN = ['love', '15', '30', '40']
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
          s.g[w]++; s.sets.push([s.g[0], s.g[1], Math.min(s.p[0], s.p[1])]); s.won[w]++; s.swap = true; s.server = 1 - s.tbFirst; s.g = [0, 0]; s.p = [0, 0]; s.tb = 0; s.note = 'Set over'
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
        s.sets.push([s.g[0], s.g[1]]); s.won[w]++; s.g = [0, 0]; s.note = 'Set over'
        if (s.won[w] >= toWin) s.done = w; else if (o.fmt === 'bo3' && s.won[0] === 1 && s.won[1] === 1 && o.third === 'tb10') { s.tb = 10; s.tbFirst = s.server }
      } else if (s.g[0] === need && s.g[1] === need) { s.tb = 7; s.tbFirst = s.server; s.note = 'Tiebreak begins' }
    }
    return s
  }
  function callOf(s, o) {
    const a = s.p[s.server], b = s.p[1 - s.server]
    if (s.tb) return a + b ? [`${a}–${b}`, a === b ? `${a} all` : `${a}–${b}`, 'In a tiebreak just call the numbers, server\'s score first'] : ['Tiebreak&nbsp;to&nbsp;' + (s.tb === 10 ? '10:&nbsp;' : '7:&nbsp;') + 'Start', '', 'The first server serves one point, then each side serves two in a row']
    if (!(a + b)) return ['New game', '', 'Call the game score before you serve']
    if (a >= 3 && b >= 3) {
      if (a === b) return o.ad === 'no' ? ['40-all, deciding point', 'deciding point', 'The receiver picks the side; in mixed, the same gender receives'] : ['Deuce', 'deuce', '']
      return a > b ? ['Advantage server', 'ad in', 'One more point wins the game'] : ['Advantage receiver', 'ad out', 'One more point for the receiver is a break']
    }
    return [a === b ? `${CN[a]}-all` : `${CN[a]}–${CN[b]}`, a === b ? `${EN[a]}-all` : `${EN[a]}–${EN[b]}`, 'Always call the server\'s score first']
  }
  const scoreOf = c => Object.assign({ fmt: 'bo3', third: 'tb10', ad: 'yes', first: 0, a: 'Me', b: 'Opponent', h: '', ask: false }, c.state.tools.score || {})
  TOOLS.push({
    id: 'score', name: 'Scoreboard', icon: 'score', desc: 'Tap whoever wins the point; games, sets and tiebreaks count themselves, with change-of-ends and score-calling reminders',
    render(c) {
      const o = scoreOf(c), s = tally(o.h, o), n = [c.esc(o.a || 'Me'), c.esc(o.b || 'Opponent')], [cn, en, tip] = callOf(s, o)
      const pt = i => (s.tb ? s.p[i] : s.p[i] >= 3 && s.p[1 - i] >= 3 ? (s.p[i] > s.p[1 - i] ? 'AD' : '40') : ['0', '15', '30', '40'][s.p[i]])
      const side = (s.p[0] + s.p[1]) % 2 ? 'left side (ad court)' : 'right side (deuce court)'
      const seg = (k, opts) => `<div class="chips">${opts.map(([v, t]) => `<button type="button" class="chip" data-sc="${k}" data-v="${v}" aria-pressed="${String(o[k]) === String(v)}">${t}</button>`).join('')}</div>`
      return `<div class="score-panel"><table><thead><tr><th scope="col">Player</th>${s.sets.map((x, i) => `<th scope="col">${x[2] === 'm' ? 'Match tiebreak' : 'Set&nbsp;' + (i + 1)}</th>`).join('')}${s.done == null ? '<th scope="col">Set</th><th scope="col">Game</th>' : ''}</tr></thead><tbody>${[0, 1].map(i => `<tr><th scope="row">${n[i]}${s.done == null && s.server === i ? ' <span class="pt" aria-label="Serving">●</span>' : ''}</th>${s.sets.map(x => `<td class="num">${x[i]}${x[2] != null && x[2] !== 'm' && x[i] < x[1 - i] ? `<sup>${x[2]}</sup>` : ''}</td>`).join('')}${s.done == null ? `<td class="num">${s.tb === 10 ? '–' : s.g[i]}</td><td class="num pt">${pt(i)}</td>` : ''}</tr>`).join('')}</tbody></table>
          ${s.done != null ? `<p class="score-say" role="status">Winner: ${n[s.done]}. Shake hands at the net.</p>` : `<p class="score-say" role="status">${cn}${en ? ` <small>${en}</small>` : ''}</p><p>${n[s.server]} to serve, ${side}. ${s.swap ? '<strong class="pt">Change ends now.</strong>' : ''} ${s.note ? ` ${s.note}. ` : ''}${tip ? ` ${tip}. ` : ''}</p>`}
          <div class="score-btns"><button type="button" data-pt="0" ${s.done != null ? 'disabled' : ''}>Point ${n[0]}</button><button type="button" data-pt="1" ${s.done != null ? 'disabled' : ''}>Point ${n[1]}</button></div></div>
        <div class="chips" style="margin-top:12px"><button type="button" class="btn small" data-undo ${o.h ? '' : 'disabled'}>Undo point</button>${o.ask ? '<button type="button" class="btn small" data-reset style="background:var(--danger);border-color:var(--danger);color:var(--on-danger)">Yes, reset</button><button type="button" class="btn small ghost" data-keep>Keep</button>' : `<button type="button" class="btn small ghost" data-ask ${o.h ? '' : 'disabled'}>Start over</button>`}</div>
        <section class="panel" style="margin-top:18px"><h3>Match settings</h3>
          <form class="tool-form" style="margin-top:8px" onsubmit="return false"><div class="field"><label for="sc-a">Your side</label><input id="sc-a" data-name="a" value="${c.esc(o.a)}" maxlength="10" autocomplete="off"></div><div class="field"><label for="sc-b">Opponent</label><input id="sc-b" data-name="b" value="${c.esc(o.b)}" maxlength="10" autocomplete="off"></div></form>
          <div class="filters"><span class="label">Format</span>${seg('fmt', [['bo3', 'Best of three'], ['set1', 'One set'], ['pro8', 'Pro set to 8'], ['tb10', '10-point tiebreak only']])}</div>
          ${o.fmt === 'bo3' ? `<div class="filters"><span class="label">Final set</span>${seg('third', [['tb10', 'Match tiebreak'], ['set', 'Full set']])}</div>` : ''}
          <div class="filters"><span class="label">Deuce</span>${seg('ad', [['yes', 'With advantage'], ['no', 'No-ad (golden point)']])}</div>
          <div class="filters"><span class="label">First serve by</span>${seg('first', [[0, n[0]], [1, n[1]]])}</div>
          <p class="hint">Changing the format recalculates the points already recorded under the new rules. In doubles the teams alternate serving and so do the two partners; only the team is tracked here.</p></section>`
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
    singles: { name: 'Singles rally', box: [-4.115, 0, 4.115, 11.885], say: 'In singles only the area between the inner sidelines counts; the strips on both sides (doubles alleys) are out.' },
    doubles: { name: 'Doubles rally', box: [-5.485, 0, 5.485, 11.885], say: 'In doubles the alleys count too, and the court is 10.97 m wide.' },
    deuce: { name: 'Serve: deuce court', box: [-4.115, 0, 0, 6.4], say: 'You stand to the right of center behind your baseline and serve into the diagonally opposite service box. Every game starts here. Service boxes are the same size in singles and doubles.' },
    ad: { name: 'Serve: ad court', box: [0, 0, 4.115, 6.4], say: 'You stand to the left of center behind your baseline and serve into the other diagonal service box. The second point of each game is served from here.' },
  }
  TOOLS.push({
    id: 'court', name: 'Court lines', icon: 'court', desc: 'Tap a landing spot to see whether it is in or out, for singles, doubles and serves',
    render(c) {
      const o = Object.assign({ mode: 'singles', x: null, y: null }, c.state.tools.court || {}), m = COURTS[o.mode], S = 17, X = x => 130 + x * S, Y = y => 232 - y * S
      const R = 0.033, hit = o.x == null ? null : inBox(o.x, o.y, [m.box[0] - 0.05 - R, m.box[1], m.box[2] + 0.05 + R, m.box[3] + 0.05 + R])
      const near = hit != null && Math.min(...[Math.abs(o.x - m.box[0]), Math.abs(o.x - m.box[2]), Math.abs(o.y - m.box[3])]) < 0.16
      return `<div class="chips" style="margin-top:14px" role="group" aria-label="Choose a situation">${Object.entries(COURTS).map(([k, v]) => `<button type="button" class="chip" data-court="${k}" aria-pressed="${k === o.mode}">${v.name}</button>`).join('')}</div>
        <div class="two-col" style="margin-top:16px"><div class="lab"><svg id="court-pick" viewBox="0 0 260 464" style="max-height:72vh;cursor:crosshair" role="img" aria-label="Court seen from above; the top half is the opponent's side. Tap a landing spot.">
          <rect width="260" height="464" fill="var(--court-out)"/><rect x="${X(-5.485)}" y="${Y(11.885)}" width="${10.97 * S}" height="${23.77 * S}" fill="var(--court)"/>
          <rect x="${X(m.box[0])}" y="${Y(m.box[3])}" width="${(m.box[2] - m.box[0]) * S}" height="${(m.box[3] - m.box[1]) * S}" fill="var(--ball)" fill-opacity=".42"/>
          <path d="M${X(-5.485)} ${Y(11.885)}H${X(5.485)}V${Y(-11.885)}H${X(-5.485)}ZM${X(-4.115)} ${Y(11.885)}V${Y(-11.885)}M${X(4.115)} ${Y(11.885)}V${Y(-11.885)}M${X(-4.115)} ${Y(6.4)}H${X(4.115)}M${X(-4.115)} ${Y(-6.4)}H${X(4.115)}M${X(0)} ${Y(6.4)}V${Y(-6.4)}" fill="none" stroke="var(--court-line)" stroke-width="2"/>
          <path d="M${X(-6.4)} 232H${X(6.4)}" stroke="#10201C" stroke-width="4"/><path d="M${X(-6.4)} 232H${X(6.4)}" stroke="#fff" stroke-width="1.500" stroke-dasharray="2 2"/>
          ${o.mode === 'deuce' || o.mode === 'ad' ? `<circle cx="${X(o.mode === 'deuce' ? 0.9 : -0.9)}" cy="${Y(-12.3)}" r="9" fill="#fff" stroke="#10201C" stroke-width="1.500"/><text x="${X(o.mode === 'deuce' ? 0.9 : -0.9)}" y="${Y(-12.3) + 4.5}" text-anchor="middle" font-size="12" font-weight="700" fill="#10201C">You</text>` : ''}
          ${o.x != null ? `<circle cx="${X(o.x)}" cy="${Y(o.y)}" r="6" fill="var(--ball)" stroke="#10201C" stroke-width="2"/>` : ''}</svg></div>
        <div><div class="result" style="margin-top:0">${hit == null ? `<p><b>Tap a landing spot in the top half.</b> Bright yellow is the valid area for this situation.</p>` : `<div class="big">${hit ? 'In' : 'Out'}</div><p>${near && hit ? 'On the line is in: if any part of the ball touches the line, it is good.' : hit ? 'It lands in the valid area.' : o.y < 0 ? 'That is your own half; the ball did not cross the net.' : 'It did not touch a line of the valid area.'}</p>`}</div>
          <p style="margin-top:14px">${m.say}</p>
          <table style="margin-top:14px"><tbody><tr><th scope="row">Length</th><td>23.77 m</td></tr><tr><th scope="row">Width</th><td>Singles 8.23 m, doubles 10.97 m</td></tr><tr><th scope="row">Service line to net</th><td>6.40 m</td></tr><tr><th scope="row">Net height</th><td>0.914 m in the middle, 1.07 m at the posts</td></tr></tbody></table>
          <p class="disclaimer" style="margin-top:10px">Without an umpire you call the balls on your own side. If you can't see it clearly, the ball is good for your opponent.</p></div></div>`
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
  const FLY = { rally: { name: 'Baseline rally', h: 0.95, v: 95, a: 11, rpm: 1500, max: 23.77, lim: { v: [40, 150], a: [-8, 40], rpm: [-2000, 3500], h: [0.3, 2] } }, serve: { name: 'Serve', h: 2.6, v: 125, a: -0.5, rpm: 1800, max: 18.285, lim: { v: [60, 200], a: [-12, 12], rpm: [-500, 4000], h: [2, 3.1] } } }
  const flyOpts = c => { const s = c.state.tools.flight || {}, mode = s.mode || 'rally'; return Object.assign({ mode }, FLY[mode], s) }
  function flyView(o, ghost) {
    const M = FLY[o.mode], f = fly(o), X = x => 20 + x * 24.5, Y = y => 210 - y * 36, path = q => 'M' + q.pts.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L')
    const ok = !f.hitNet && f.land != null && f.land <= M.max + 0.05 && f.land > 11.9
    const head = f.hitNet ? 'Into the net' : f.land == null ? 'Flies off screen' : f.land > M.max + 0.05 ? `Out by ${(f.land - M.max).toFixed(1)} m` : 'In'
    const hint = f.hitNet ? 'Raise the launch angle, or hit from a higher point.' : !ok ? (o.rpm < 1200 ? 'Add some topspin and the ball drops sooner. That is why "brushing up keeps it in".' : 'Take off a little speed or angle.') : f.net - 0.914 < 0.3 ? 'It clears the net too low and will often hit it in practice. In baseline rallies it is safer to send the ball from one racket head to about a meter above the net.' : o.rpm > 2200 ? 'Heavy topspin: high over the net, dips sharply and bounces high, so the opponent has to hit around shoulder height.' : o.rpm < -300 ? 'Slice: flies slowly and stays low after the bounce.' : 'This is a safe shot: margin over the net and not on a line.'
    return `<div class="lab"><svg viewBox="0 0 640 240" role="img" aria-label="Side view of the ball flying from the left baseline to the right half">
        <rect width="640" height="240" fill="var(--panel)"/><rect x="0" y="210" width="640" height="30" fill="var(--court-out)"/><rect x="${X(0)}" y="210" width="${23.77 * 24.5}" height="30" fill="var(--court)"/><rect x="${X(11.885)}" y="207" width="${(M.max - 11.885) * 24.5}" height="4" fill="var(--ball)"/>
        <path d="M${X(11.885)} 210V${Y(0.914)}" stroke="var(--ink)" stroke-width="3"/><path d="M${X(11.885) - 4} ${Y(0.914)}h8" stroke="var(--ink)" stroke-width="3"/>
        <text x="${X(11.885)}" y="230" text-anchor="middle" font-size="13" fill="#fff">Net</text><text x="${X(0) + 4}" y="230" font-size="13" fill="#fff">Your baseline</text><text x="${X(23.77) - 4}" y="230" text-anchor="end" font-size="13" fill="#fff">${o.mode === 'serve' ? 'Far baseline' : 'Far baseline'}</text>${o.mode === 'serve' ? `<text x="${X(18.285)}" y="230" text-anchor="middle" font-size="13" fill="#fff">Service line</text>` : ''}
        ${ghost ? `<path d="${path(fly(ghost))}" fill="none" stroke="var(--ink-2)" stroke-width="2" stroke-dasharray="3 6"/>` : ''}<path d="${path(f)}" fill="none" stroke="var(--accent)" stroke-width="3"/>
        <circle r="6" fill="#DDF13C" stroke="#10201C" stroke-width="1.500" cx="${X(0)}" cy="${Y(o.h)}">${matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : `<animateMotion dur="1.6s" repeatCount="1" fill="freeze" path="${path({ pts: f.pts.map(p => [p[0] - 0, p[1]]) })}" /><set attributeName="cx" to="0" begin="0s"/><set attributeName="cy" to="0" begin="0s"/>`}</circle></svg></div>
      <div class="result"><div class="big">${head}</div><p>${hint}</p><div class="result-grid">${kv('Net clearance', f.net == null ? 'Short of net' : `${Math.round((f.net - 0.914) * 100)} cm`)}${kv('Placement', f.land == null ? '–' : `${(f.land - 11.885).toFixed(1)} m over`)}${kv('Peak after bounce', f.top2 ? `${f.top2.toFixed(1)} m` : '–')}</div></div>`
  }
  TOOLS.push({
    id: 'flight', name: 'Trajectory lab', icon: 'arc', desc: 'Drag speed, angle and spin and see whether the ball hits the net, lands in or goes out',
    render(c) {
      const o = flyOpts(c), L = FLY[o.mode].lim, spin = v => (v > 100 ? `Topspin ${v}` : v < -100 ? `Backspin ${-v}` : 'Hardly any spin')
      const s = (k, name, step, show) => `<label><span>${name}<output data-o="${k}">${show(o[k])}</output></span><input type="range" data-fk="${k}" min="${L[k][0]}" max="${L[k][1]}" step="${step}" value="${o[k]}"></label>`
      return `<div class="chips" style="margin-top:14px">${Object.entries(FLY).map(([k, v]) => `<button type="button" class="chip" data-fm="${k}" aria-pressed="${k === o.mode}">${v.name}</button>`).join('')}</div>
        <div id="fly-out">${flyView(o, o.ghost)}</div>
        <div class="sliders">${s('v', 'Ball speed', 1, v => v + ' km/h')}${s('a', 'Launch angle', 0.5, v => (v > 0 ? 'Up ' : v < 0 ? 'Down ' : '') + Math.abs(v) + '°')}${s('rpm', 'Spin', 100, v => spin(v) + (Math.abs(v) > 100 ? ' rpm' : ''))}${s('h', 'Contact height', 0.05, v => v.toFixed(2) + ' m')}</div>
        <div class="chips" style="margin-top:14px"><button type="button" class="btn small" data-ghost>Keep line to compare</button><button type="button" class="btn small ghost" data-fr>Reset values</button></div>
        <section class="panel" style="margin-top:18px"><h3>Things to try</h3>${bullets(['Keep this line, set spin to 0 and change nothing else: with the same power a flat shot will mostly go long.', 'Turn spin up to 2500, then add speed: topspin lets you swing harder and still keep the ball in.', 'Switch to the serve and lower the contact height from 2.6 to 2.2: the window for a straight ball into the service box suddenly narrows. That is why you hit the serve at the highest point.'])}</section>
        <p class="disclaimer" style="margin-top:12px">Calculated with the weight and size of a tennis ball and common drag and spin coefficients, ignoring wind and sidespin. Use it to see trends, not to predict a particular shot.</p>`
    },
    bind(root, c) {
      const out = root.querySelector('#fly-out'), spin = v => (v > 100 ? `Topspin ${v}` : v < -100 ? `Backspin ${-v}` : 'Hardly any spin'), show = { v: v => v + ' km/h', a: v => (v > 0 ? 'Up ' : v < 0 ? 'Down ' : '') + Math.abs(v) + '°', rpm: v => spin(v) + (Math.abs(v) > 100 ? ' rpm' : ''), h: v => v.toFixed(2) + ' m' }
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
    id: 'racket', name: 'Racket finder', icon: 'racket', desc: 'Get a starting point for head size, weight, balance and grip size from your level, strength and elbow',
    defaults: { lv: 'new', body: 'mid', pain: 'no', style: 'any', palm: null },
    fields: [
      { key: 'lv', label: 'Playing time', type: 'select', options: [['new', 'Just starting (L0–L2)'], ['low', 'Can rally a few shots (L3–L4)'], ['mid', 'Steady rallies, starting matches (L5–L7)'], ['adv', 'Regular matches, fast swing (L8+)']] },
      { key: 'body', label: 'Strength and build', type: 'select', options: [['light', 'Light, not much power'], ['mid', 'Average'], ['strong', 'Strong, athletic background']] },
      { key: 'style', label: 'Your priority', type: 'select', options: [['any', 'Not sure yet'], ['spin', 'More spin'], ['control', 'More control'], ['power', 'Less effort']] },
      { key: 'pain', label: 'Elbow, wrist or shoulder', type: 'select', options: [['no', 'No problems'], ['yes', 'Has hurt or hurts now']] },
      { key: 'palm', label: 'Hand length: from the palm crease at the wrist to the tip of the ring finger', unit: 'cm', type: 'number', min: 8, max: 13, step: 0.1, placeholder: 'e.g. 10.6' },
    ],
    compute(v) {
      const base = { new: [265, 285], low: [270, 295], mid: [285, 305], adv: [300, 315] }[v.lv], add = v.body === 'light' ? -10 : v.body === 'strong' ? 5 : 0, w = [base[0] + add, base[1] + add].map(x => Math.round(x / 5) * 5)
      const head = v.lv === 'new' ? '100–110' : v.lv === 'low' ? '100–105' : v.style === 'control' && v.lv === 'adv' ? '97–100' : v.style === 'power' ? '100–105' : '98–100'
      const pat = v.style === 'control' ? '16×19 or 18×20' : '16×19', bal = w[1] <= 285 ? '32–34 cm (slightly head-light to nearly even)' : '31–33 cm (head-light)'
      const g = v.palm ? GRIPS.reduce((a, b) => (b[0] <= v.palm + 0.02 ? b : a)) : null
      const why = []
      if (v.lv === 'new') why.push('When you start, a bigger head makes it easier to meet the ball, and a racket that is too heavy gets hard to swing in the second half of a session.')
      if (v.lv === 'low') why.push('Your strokes are still forming, so there is no rush to a smaller head. Check whether your swing slows after an hour; if it does, the racket is too heavy.')
      if (v.lv === 'mid') why.push('As rallies get longer, a slightly heavier racket is more stable and wobbles less against heavy balls.')
      if (v.lv === 'adv') why.push('Heavy rackets with small heads only pay off with a fast, full swing. Without that they just tire your arm.')
      if (v.pain === 'yes') why.push('For an arm that has hurt: avoid light, stiff rackets and hard polyester strings; choose a lower frame stiffness and not too little weight, string soft and lower the tension. Read the injury articles first; a new racket is no substitute for treatment.')
      if (v.style === 'spin') why.push('Spin comes mainly from swinging low to high. An open string pattern helps, but it can\'t rescue a flat push.')
      return `<div class="result">${small('A range to start trying')}<div class="big">${w[0]}–${w[1]}<small>g (unstrung)</small></div>
        <div class="result-grid">${kv('Racket face', head + ' sq in')}${kv('Balance point', bal, 'Measured from the butt, unstrung')}${kv('String bed', pat, 'mains × crosses')}${kv('Grip size', g ? g[1] : 'Enter hand length', g ? 'Between two sizes, take the smaller one: an overgrip adds about half a size, and a grip that is too thick can\'t be made thinner' : '')}</div>${bullets(why)}</div>
        <div class="panel" style="margin-top:14px"><h3>What to do with the result</h3>${bullets(['Borrow or demo before you buy. Play at least half an hour with each racket and try forehand, backhand and serve.', 'Your first racket need not match a pro\'s: the retail model with the same name is often not what they play with.', 'Avoid one-piece aluminum rackets for around a hundred yuan; they vibrate a lot. On a budget, a used mainstream model beats a new no-name one.', 'To find which line from each brand suits you, see the <a href="#brands">brand directory</a>.'])}</div>
        <p class="disclaimer" style="margin-top:12px">These are starting points based on general racket advice, not the one right answer. What counts is whether you can swing through relaxed in a demo and whether your arm hurts the next day.</p>`
    },
  })

  // ───────── 磅数和换线 ─────────
  formTool({
    id: 'tension', name: 'Tension and restringing', icon: 'string', desc: 'What tension to string this time and when to restring',
    defaults: { mat: 'multi', lo: 50, hi: 60, lv: 'new', pain: 'no', freq: 1, months: null },
    fields: [
      { key: 'mat', label: 'String type', type: 'select', options: [['syn', 'Synthetic gut'], ['multi', 'Multifilament'], ['poly', 'Stiff polyester strings'], ['hybrid', 'Hybrid (hard mains, soft crosses)'], ['gut', 'Natural gut']] },
      { key: 'lo', label: 'Lowest tension printed on frame', unit: 'lbs', type: 'number', min: 30, max: 70 },
      { key: 'hi', label: 'Highest tension printed on frame', unit: 'lbs', type: 'number', min: 30, max: 75 },
      { key: 'lv', label: 'Level', type: 'select', options: [['new', 'Beginner to rallying'], ['adv', 'Fast swing, playing matches']] },
      { key: 'pain', label: 'Arm', type: 'select', options: [['no', 'No problems'], ['yes', 'Has hurt or hurts now']] },
      { key: 'freq', label: 'Sessions a week', type: 'number', min: 0.5, max: 14, step: 0.5 },
      { key: 'months', label: 'Months on current strings', type: 'number', min: 0, max: 60, step: 0.5, placeholder: 'Optional' },
    ],
    compute(v) {
      if (!v.lo || !v.hi || v.hi < v.lo) return need('Look inside the frame and enter the lowest and highest recommended tension.')
      // Middle of the printed range, then down: beginners 3 lb, stiff strings 2, a sore arm 4. Never outside the printed range.
      const t = Math.round((v.lo + v.hi) / 2) - (v.mat === 'poly' || v.mat === 'hybrid' ? 2 : 0) - (v.pain === 'yes' ? 4 : 0) - (v.lv === 'new' ? 3 : 0), a = clamp(t - 1, v.lo, v.hi), b = clamp(Math.max(t + 1, v.lo + 1), v.lo, v.hi)
      const warn = v.mat === 'poly' && (v.lv === 'new' || v.pain === 'yes'), stiff = v.mat === 'poly' || v.mat === 'hybrid', per = stiff ? ((v.freq || 1) >= 2 ? 2 : 3) : clamp(12 / Math.max(0.5, v.freq || 1), 2, 6), due = v.months != null ? v.months >= per : null
      return `<div class="result">${small('Suggested starting point')}<div class="big">${a === b ? a : a + '–' + b}<small>lbs</small></div>
        ${t - 1 < v.lo ? '<p>For you it could go lower still, but not below the minimum printed on the frame. For a softer feel, switch to a softer string first.</p>' : ''}
        ${v.mat === 'hybrid' ? '<p>This is the tension for the hard half. String the soft half about 2 lbs higher, without exceeding the frame\'s maximum.</p>' : ''}
        ${warn ? '<p><strong>Skip hard polyester for now.</strong> It is stiff and loses tension fast; without a fast swing you get no benefit, only more vibration. Switch to a soft multifilament or synthetic gut.</p>' : ''}
        <div class="result-grid">${kv('Restring about every', `${stiff ? (per === 2 ? '2' : 'at most 3') : per < 3 ? '2–3' : per >= 6 ? '6' : Math.round(per)} months`, stiff ? (v.mat === 'hybrid' ? 'The hard string in a hybrid tires first' : 'Hard strings lose elasticity even without breaking') : 'A common rule: restring as many times a year as you play per week; at least every six months even if you play less than twice')}${due != null ? kv('Current strings', due ? 'Time to restring' : 'Still fine', due ? 'Fraying, strings that stay out of place and a dull feel are also signs' : 'Replace sooner if they fray or stay out of place') : ''}</div>
        ${bullets(['Low tension: the ball goes farther, with less effort and more comfort, but a bit less control. High tension: the opposite.', 'Change only about 2 lbs at a time and play two or three sessions before adjusting again.', 'Tell the stringer the string model, tension and racket model. Without a special reason there is no need to pre-stretch.'])}</div>
        <p class="disclaimer" style="margin-top:12px">Stay within the tension range printed on the frame. Different machines can feel a pound or two apart, so once you find a good stringer, stick with them.</p>`
    },
  })

  // ───────── 今天能打吗 ─────────
  // Air temperature + humidity to an estimated WBGT: the Australian Bureau of Meteorology's approximation (moderate sun, light wind).
  const wbgt = (T, rh) => 0.567 * T + 0.393 * (rh / 100 * 6.105 * Math.exp(17.27 * T / (237.7 + T))) + 3.94
  formTool({
    id: 'weather', name: 'Can I play today?', icon: 'sun', desc: 'Check temperature, humidity, air and how you feel, and decide to play, cut short or reschedule',
    defaults: { t: 28, rh: 60, sun: 'some', aqi: null, aq: 'cn', body: 'ok', who: 'adult', sky: 'ok', court: 'dry', in: 'out' },
    fields: [
      { key: 'in', label: 'Where to play', type: 'select', options: [['out', 'Outdoors'], ['in', 'Indoors']] },
      { key: 't', label: 'Air temp', unit: '°C', type: 'number', min: -20, max: 48 },
      { key: 'rh', label: 'Humidity', unit: '%', type: 'number', min: 5, max: 100 },
      { key: 'sun', label: 'Sun and wind', type: 'select', options: [['some', 'Average'], ['full', 'Strong sun or muggy and still']] },
      { key: 'aqi', label: 'Air quality index (optional)', type: 'number', min: 0, max: 500, placeholder: 'See your weather app' },
      { key: 'aq', label: 'Which index standard', type: 'select', options: [['cn', 'Chinese weather app'], ['us', 'US standard (US AQI)']] },
      { key: 'court', label: 'Courts', type: 'select', options: [['dry', 'Dry'], ['wet', 'Slippery, puddles or ice']] },
      { key: 'who', label: 'Who plays', type: 'select', options: [['adult', 'Healthy adult'], ['care', 'Child, over 65, chronic illness'], ['preg', 'Pregnant']] },
      { key: 'sky', label: 'Sky', type: 'select', options: [['ok', 'No thunderstorm'], ['maybe', 'Storm forecast'], ['now', 'Thunder heard or lightning seen']] },
      { key: 'body', label: 'Body', type: 'select', options: [['ok', 'Normal'], ['tired', 'Slept badly, hungover, or just back after a long break'], ['sick', 'Fever now, or fever or diarrhea in the last few days'], ['past', 'Recent chest pain, shortness of breath, palpitations or fainting, fine now'], ['bad', 'Chest pain, breathlessness or palpitations right now']] },
    ],
    compute(v) {
      // Checked first: someone with chest pain must see this even when the temperature is blank.
      if (v.body === 'bad') return `<div class="result" style="border-color:var(--danger)"><div style="font-weight:700;font-size:26px;line-height:1.3;color:var(--danger)">Don't play. If chest pain, breathlessness or palpitations don't go away, call 120 (in China) at once</div><p>Stop and sit down. Don't drive yourself and don't let a friend drive you. Call if you have chest discomfort plus any one of these: it spreads to the arm, neck, jaw, back or stomach, or you have a cold sweat, nausea or dizziness. Even if it goes away by itself, don't play; see a doctor first.</p><div class="chips"><a class="btn small" href="tel:120">Call 120</a><a class="btn small ghost" href="#sos">First-aid steps</a></div></div>`
      if (v.t == null || v.rh == null) return need('Enter temperature and humidity. Your weather app has both.')
      const w0 = wbgt(v.t, v.rh), out = [], put = (g, name, text) => out.push([g, name, text]), care = v.who !== 'adult', inside = v.in === 'in'
      if (v.t >= 15) { // the estimate means nothing on a cold day
        // Bands for people not used to heat. Strong sun or no wind, anyone who overheats easily, and a body already run down count as 2.2 °C hotter each: one band width.
        const sun = v.sun === 'full' && !inside, tired = v.body === 'tired', w = w0 + 2.2 * (sun + care + tired), band = x => x >= 30.1 ? 5 : x >= 27.9 ? 4 : x >= 25.7 ? 3 : x >= 22.3 ? 2 : x >= 18.4 ? 1 : 0
        // The formula reads low in dry heat, so very high air temperature sets a floor.
        const floor = v.t >= 37 ? 5 : v.t >= 35 ? 4 : 0, kw = band(w), k = Math.max(kw, floor)
        const why = floor > kw ? `, but it is already ${v.t}°C, so we are stricter` : kw > band(w0) ? ', stricter (' + [sun ? 'sun and no wind' : '', care ? 'higher heat-stroke risk' : '', tired ? 'run down' : ''].filter(Boolean).join(', ') + ')' : '', stop = '&nbsp;If you feel dizzy or sick, stop at once. If someone gets confused or unsteady, call 120 (in China) and cool them down at the same time.'
        const at = `Estimated wet-bulb globe temperature about ${w0.toFixed(1)}°C${why}:&nbsp;`
        if (v.who === 'preg' && k >= 3) put(3, 'Heat', at + 'Don\'t play in the heat while pregnant; pick a cooler time.')
        else if (k === 5) put(3, 'Heat', at + 'Cancel today.')
        else if (k === 4) put(2, 'Heat', at + 'No match play, only easy practice you can stop at any time, resting as long as you play. Beginners and anyone not used to the heat should reschedule.' + stop)
        else if (k === 3) put(2, 'Heat', at + 'Only light technique practice, shorter, with more breaks.' + stop)
        else if (k === 2) put(1, 'Heat', at + 'Keep it to 60–90 minutes, go into the shade at every changeover and drink when thirsty.' + stop)
        else if (k === 1) put(1, 'Heat', at + 'Rest often and drink when thirsty.' + stop)
        else put(0, 'Heat', 'Temperature is not a problem.')
      } else if (v.t <= -15 && !inside) put(2, 'Cold', 'Move indoors. Below a wind chill of −27°C frostbite can set in within 30 minutes.')
      else put(v.t < 0 ? 1 : 0, 'Cold', v.t < 0 ? 'Warm up longer, mini court before full court, and change into dry clothes as soon as you have sweated. With asthma, keep your reliever inhaler courtside and stop if you can\'t get your breath.' : 'Warm up properly; don\'t start by blasting serves.')
      if (v.who === 'preg') put(1, 'Pregnant', 'Ask your obstetrician before playing. No matches, no sprints, no chasing lobs. If you haven\'t played before, don\'t start tennis during pregnancy; in the last trimester we advise stopping.')
      if (v.court === 'wet') put(3, 'Courts', 'Don\'t play on a slippery court. Wait until it is fully dry, or change courts.')
      if (v.sky === 'now') { if (inside) put(1, 'Lightning', 'In a solid building with water and electricity you can keep playing, away from doors and windows. A court with only a roof and open sides doesn\'t count as indoors: stop at once. In an air dome, ask staff which building to shelter in.'); else put(3, 'Lightning', 'Stop now and get into a solid building with water and electricity or a hard-topped car with windows closed. Pavilions and sun shelters are not safe. Wait a full 30 minutes after the last thunder.') }
      else if (v.sky === 'maybe' && !inside) put(1, 'Lightning', 'Decide where to shelter and how many minutes it takes to get there, and have one person watch the sky.')
      if (v.aqi != null) { // the two scales cannot be converted, so a domestic reading is simply judged one band stricter
        const q = (v.aqi > 200 ? 3 : v.aqi > 150 ? 2 : v.aqi > 100 ? 1 : 0) + (v.aq === 'cn' && v.aqi > 50 ? 1 : 0), raw = Math.min(3, q + (care && q ? 1 : 0)), roomOk = q < (care ? 3 : 4) && v.aqi <= 300, filtered = inside && raw === 3 && roomOk, lv = filtered ? 2 : raw
        put(lv, 'Air', filtered ? 'Play easy for under an hour only once the venue confirms air purifiers are running. No purification, or no clear answer: reschedule.' : lv === 3 ? (roomOk ? 'Reschedule, or move to an indoor court with air purification.' : 'Reschedule; don\'t play indoors either.') : lv === 2 ? (care ? (inside ? 'Play only once the venue confirms air purifiers are running.' : 'Move to an indoor court with air purification, or reschedule. People with heart or lung disease shouldn\'t play outdoors.') : '') + 'Cut it to under an hour and lower the intensity. Stop if your eyes water, your throat hurts, you cough or get a headache.' + (care ? '' : inside ? 'Ask whether the venue has air purification.' : 'Children, people over 65, pregnant women and people with heart or lung disease shouldn\'t play outdoors.') : lv === 1 ? 'You can play. Children, people over 65, pregnant women and people with heart or lung disease should limit hard exercise outdoors, no more than an hour.' : 'Air is fine.')
      }
      put({ ok: 0, tired: 1, sick: 3, past: 3 }[v.body], 'Body', { ok: 'You are in normal shape.', tired: 'Half intensity, no matches.', sick: 'Heat stroke is more likely during and just after fever or diarrhea. Reschedule and play once fully recovered.', past: 'Don\'t play even if you feel fine now. See a doctor before you go back on court.' }[v.body])
      const g = Math.max(...out.map(x => x[0])), H = [['Play as usual', 'var(--good)'], ['Play, but take it easy', 'var(--warn)'], ['Light practice only, reschedule if you can', 'var(--warn)'], ['Don\'t play today', 'var(--danger)']][g]
      return `<div class="result"><div style="font-weight:700;font-size:26px;line-height:1.3;color:${H[1]}">${H[0]}</div>${bullets(out.sort((a, b) => b[0] - a[0]).map(x => `<strong>${x[1]}: </strong>${x[2]}`))}</div>
        <p class="disclaimer" style="margin-top:12px">The wet-bulb globe temperature is only estimated from air temperature and humidity; the real value needs an instrument. The formula assumes ordinary sunshine and probably reads high indoors; we have not adjusted it down. The bands follow the values for people not acclimatized to heat in the 2023 American College of Sports Medicine consensus. Sun without wind, higher heat-stroke risk, and poor sleep or a hangover each count as 2.2°C hotter; no match play from 35°C and cancel from 37°C: these are our recommendations. The air bands follow the US standard; the Chinese standard can't be converted directly, so for Chinese readings we go one step stricter.</p>`
    },
    after: () => `<section class="panel" style="margin-top:14px" id="bolt"><h3>Lightning timer</h3><p class="hint">Tap when you hear thunder, and tap again at each new clap to restart. Go back on court only after the 30 minutes have run out.</p><div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><button type="button" class="btn primary" data-bolt>Just heard thunder</button><span class="num" style="font-size:34px" data-bolt-t>30:00</span></div><p class="hint" data-bolt-s aria-live="polite"></p></section>`,
    bind(root, c) {
      const T = root.querySelector('[data-bolt-t]'), S = root.querySelector('[data-bolt-s]')
      const tick = () => { if (!T.isConnected) return clearInterval(id); const at = c.state.tools.bolt; if (!at) return; const left = Math.max(0, 1800 - Math.floor((Date.now() - at) / 1000)); T.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); const s = left ? 'Stay in the building or hard-topped car.' : '30 minutes without another tap. Look at the sky and make sure there is no more thunder before going back.'; if (S.textContent !== s) S.textContent = s }
      const id = setInterval(tick, 1000); tick()
      root.querySelector('[data-bolt]').addEventListener('click', () => { c.state.tools.bolt = Date.now(); c.save(); tick() })
    },
  })

  // ───────── 一年要花多少 ─────────
  const COACH = { none: ['No coach', 0, 0], group: ['Group class', 70, 150], small: ['Small group', 100, 200], private: ['One-on-one private lesson', 300, 600] }, COURT = { free: ['Public court, off-peak', 0, 50], pub: ['Public court, busy hours', 80, 170], in: ['Indoor prime time', 140, 450] }
  formTool({
    id: 'budget', name: 'Yearly cost', icon: 'wallet', desc: 'Estimate one person\'s yearly spend on lessons, playing and gear',
    defaults: { coach: 'small', lessons: 20, play: 40, hours: 2, court: 'pub', people: 2, gear: 'mid', strings: 2 },
    fields: [
      { key: 'coach', label: 'Coaching', type: 'select', options: Object.entries(COACH).map(([k, v]) => [k, v[0]]) },
      { key: 'lessons', label: 'Lessons per year', type: 'number', min: 0, max: 200 },
      { key: 'play', label: 'Sessions per year', type: 'number', min: 0, max: 300 },
      { key: 'hours', label: 'Hours per session', type: 'number', min: 0.5, max: 5, step: 0.5 },
      { key: 'people', label: 'People sharing court fee', type: 'number', min: 1, max: 6 },
      { key: 'court', label: 'Courts', type: 'select', options: Object.entries(COURT).map(([k, v]) => [k, v[0]]) },
      { key: 'gear', label: 'Racket and shoes', type: 'select', options: [['have', 'Already have'], ['low', 'Budget'], ['mid', 'Mainstream'], ['high', 'Latest models']] },
      { key: 'strings', label: 'Restrings per year', type: 'number', min: 0, max: 30 },
    ],
    compute(v) {
      const C = COACH[v.coach], K = COURT[v.court], rows = []; let lo = 0, hi = 0
      const add = (n, a, b, note) => { if (!b) return; lo += a; hi += b; rows.push(kv(n, `${yuan(a)}–${yuan(b)} yuan`, note)) }
      add('Coaching', C[1] * (v.lessons || 0), C[2] * (v.lessons || 0), `${C[1]}–${C[2]} yuan per lesson${v.coach === 'private' ? ', usually without court fee' : ''}`)
      if (v.coach === 'private') add('Court fees for lessons', K[1] * (v.lessons || 0), K[2] * (v.lessons || 0), 'Ask if the price includes it')
      const h = (v.play || 0) * (v.hours || 0) / Math.max(1, v.people || 1); add('Court fees for playing', h * K[1], h * K[2], `${K[1]}–${K[2]} yuan per hour, split ${v.people || 1} ways`)
      const G = { have: null, low: [600, 1200], mid: [1300, 2200], high: [2300, 4300] }[v.gear]; if (G) add('Racket and shoes', G[0], G[1], 'A used mainstream racket saves a lot')
      add('Restringing', (v.strings || 0) * 45, (v.strings || 0) * 155, 'String plus labor'); add('Balls and overgrips', 200, 600)
      return `<div class="result">${small('Per person per year, about')}<div class="big">${yuan(lo)}–${yuan(hi)}<small>yuan</small></div><div class="result-grid">${rows.join('')}</div></div>
        <div class="panel" style="margin-top:14px"><h3>Where you save the most</h3>${bullets(['The expensive parts are private lessons and prime-time courts, not tennis itself. Move your sessions to weekday daytime and you often save a big chunk of the court fee.', 'Buy no more than 10 lessons in your first package. Try trial lessons at two or three places first, and ask whether the court fee is included, how many people share the lesson and how many minutes it lasts.', 'Promo courses (a dozen or so lessons for a few hundred yuan) are a price to attract new customers. Renewals go back to the regular price, so budget with the regular price.'])}</div>
        <p class="disclaimer" style="margin-top:12px">The unit prices are compiled from public reports and community information from 2024–2026. They vary a lot between cities, so go by what the venue and coach quote you at the time.</p>`
    },
  })

  // ───────── 出门清单 ─────────
  const PACK = [
    { id: 'pack-must', title: 'Must bring', when: () => true, items: ['Racket, strings intact', 'Balls: a basket or old balls for solo practice, a new can for a hitting session', 'Tennis shoes (not running shoes; those make it easy to roll your ankle sideways)', 'Water: at least one liter', 'Towel', 'Court booking and ID'] },
    { id: 'pack-body', title: 'Body and small items', when: () => true, items: ['Spare overgrip', 'Wristband or sweatband', 'Band-aids, elastic bandage', 'Any medication you need', 'Banana or energy bar', 'Spare shirt and socks'] },
    { id: 'pack-hot', title: 'Hot weather', when: o => o.sky === 'hot', items: ['Cap or visor', 'Sunscreen, applied in advance', 'Electrolyte drink, for sessions over an hour', 'Cold towel or ice pack', 'Know where the nearest shade is'] },
    { id: 'pack-cold', title: 'Cold weather', when: o => o.sky === 'cold', items: ['Layers you can take off one by one', 'A warm jacket to throw on during breaks', 'Insulated bottle', 'Allow 10 extra minutes to warm up'] },
    { id: 'pack-match', title: 'Match', when: o => o.kind === 'match', items: ['A second racket with the same string tension', 'A can of match balls (check the event\'s requirements)', 'Schedule, court number and the referee\'s phone number', 'The format stated in the rules: advantage or not, how the deciding set is played', 'A proper meal you can eat two hours before the match', 'Arrive 45 minutes early'] },
    { id: 'pack-solo', title: 'Solo practice', when: o => o.kind === 'solo', items: ['20 or more old balls', 'Phone mount, to film from the side and from behind', 'Two cones or water bottles as targets', 'Ball tube or bag', 'Practice just one thing today, and note it in your phone'] },
    { id: 'pack-first', title: 'First time at this court', when: () => true, items: ['Ask where the AED is', 'Note the court\'s exact address and which gate to use', 'Check the court for puddles, cracks and loose balls', 'Ask when you have to be off the court and how lighting is charged'] },
  ]
  const packOpts = c => Object.assign({ kind: 'play', sky: 'mild' }, c.state.tools.packing || {})
  TOOLS.push({
    id: 'packing', name: 'What to bring', icon: 'list', desc: 'Make a checklist you can tick off, for a hitting session, solo practice or a match',
    render(c) {
      const o = packOpts(c), groups = PACK.filter(g => g.when(o)), total = groups.reduce((n, g) => n + g.items.length, 0), done = groups.reduce((n, g) => n + (c.state.checks[g.id] || []).filter(i => i < g.items.length).length, 0)
      const seg = (key, opts) => `<div class="chips">${opts.map(([v, n]) => `<button class="chip" type="button" data-pack="${key}" data-v="${v}" aria-pressed="${o[key] === v}">${n}</button>`).join('')}</div>`
      return `<div class="filters"><span class="label">Today</span>${seg('kind', [['play', 'Hitting or lesson'], ['solo', 'Solo practice'], ['match', 'Match']])}</div>
        <div class="filters"><span class="label">Weather</span>${seg('sky', [['mild', 'Just right'], ['hot', 'Heat'], ['cold', 'Cold']])}</div>
        <div class="meta" style="margin:14px 0 6px"><span id="pack-count">Checked ${done} / ${total}</span><button class="btn small ghost" type="button" data-pack-clear>Uncheck all</button></div>
        <div class="sos-grid" style="margin-top:6px">${groups.map(g => { const on = c.state.checks[g.id] || []; return `<section class="panel"><h3>${g.title}</h3><ul class="ticks">${g.items.map((t, i) => `<li><label><input type="checkbox" id="${g.id}-${i}" data-check="${g.id}" data-i="${i}" ${on.includes(i) ? 'checked' : ''}><span>${t}</span></label></li>`).join('')}</ul></section>` }).join('')}</div>`
    },
    bind(root, c) {
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-pack]')
        if (b) { c.state.tools.packing = Object.assign(packOpts(c), { [b.dataset.pack]: b.dataset.v }); c.save(); c.rerender(); return }
        if (e.target.closest('[data-pack-clear]')) { PACK.forEach(g => { delete c.state.checks[g.id] }); c.save(); c.rerender() }
      })
      root.addEventListener('change', () => setTimeout(() => { const boxes = [...root.querySelectorAll('input[type=checkbox]')], el = root.querySelector('#pack-count'); if (el) el.textContent = `Checked ${boxes.filter(b => b.checked).length} / ${boxes.length}` }, 0))
    },
  })


  // ───────── 打球日记 ─────────
  TOOLS.push({
    id: 'log', name: 'Tennis diary', icon: 'book', desc: 'Note where you went, what you practiced and where you got stuck, so you can pick up there next time',
    render(c) {
      const log = c.state.tools.log || [], now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`, ask = c.state.tools.logAsk
      return `<div class="result"><div class="result-grid">${kv('Days played', `${new Set(log.map(x => x.d)).size} days`)}${kv('Total time', `${log.reduce((n, x) => n + (Number(x.h) || 0), 0)} hours`)}${kv('Tracking', `${log.length} entries`)}</div></div>
        <form class="tool-form" id="log-form" style="align-items:end"><div class="field"><label for="log-d">Date</label><input id="log-d" type="date" value="${today}" required></div><div class="field"><label for="log-r">Where and with whom</label><input id="log-r" type="text" placeholder="e.g. sports center, against the wall" required></div><div class="field"><label for="log-h">Hours played</label><input id="log-h" type="number" min="0" max="10" step="0.5" value="1.5"></div><div class="field"><label for="log-b">Body</label><select id="log-b"><option value="">No complaints</option><option>Elbow pain</option><option>Shoulder pain</option><option>Wrist pain</option><option>Lower back pain</option><option>Knee pain</option><option>Ankle or foot pain</option></select></div><div class="field" style="grid-column:1/-1"><label for="log-n">What you practiced, where you got stuck</label><input id="log-n" type="text" placeholder="e.g. second-serve toss keeps being too low, can't get any spin"></div><div><button class="btn primary" type="submit">Add entry</button></div></form>
        ${(() => { const last = log.slice(-3), p = last.length === 3 && last[0].b && last.every(x => x.b === last[0].b); return p ? `<div class="callout warn" style="margin-top:16px"><b>You've logged “${c.esc(last[0].b)}” three times in a row</b><p>Don't push through it. Take a few days off and read <a href="#sec-injury">Injury prevention and recovery</a>. If it doesn't get better, see a doctor.</p></div>` : '' })()}
        <div class="rows">${log.slice().reverse().map(x => `<div class="row"><b>${c.esc(x.d)} · ${c.esc(x.r)}</b>${x.n ? `<p>${c.esc(x.n)}</p>` : ''}<div class="meta"><span class="num">${Number(x.h) || 0} h</span>${x.b ? `<span class="chip">${c.esc(x.b)}</span>` : ''}${ask === x.id ? `<button class="btn small" type="button" data-log-del="${x.id}" style="background:var(--danger);border-color:var(--danger);color:var(--on-danger)">Confirm delete</button><button class="btn small ghost" type="button" data-log-keep>Keep</button>` : `<button class="btn small ghost" type="button" data-log-ask="${x.id}">Delete</button>`}</div></div>`).join('') || need('No entries yet. Take a minute on the day you play to jot down a couple of lines, and you\'ll know what to work on next time.')}</div>
        <p class="disclaimer" style="margin-top:12px">The diary is saved only in this device's browser.</p>`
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
