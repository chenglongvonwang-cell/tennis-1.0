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
    id: 'plan', name: 'Was übe ich heute?', icon: 'clock', desc: 'Gib an, wie viel Zeit du hast und ob jemand mitspielt – du bekommst eine Einheit vom Aufwärmen bis zum Abschluss',
    render(c) {
      const o = planOpts(c), p = makePlan(c, o)
      const seg = (key, opts) => `<div class="chips">${opts.map(([v, n]) => `<button class="chip" type="button" data-plan="${key}" data-v="${v}" aria-pressed="${String(o[key]) === String(v)}">${n}</button>`).join('')}</div>`
      const row = (m, name, text, link) => `<li><span class="num">${m} Min.</span><div><b>${name}</b><p>${text}</p>${link || ''}</div></li>`
      return `<div class="filters"><span class="label">Zeit</span>${seg('min', [[30, '30 Min.'], [60, '1 Stunde'], [90, '1,5 Stunden'], [120, '2 Stunden']])}</div>
        <div class="filters"><span class="label">Partner</span>${seg('with', Object.entries(c.WITH))}</div>
        <div class="filters"><span class="label">Level</span>${seg('lv', c.DB.levels.map(l => [l.n, 'L' + l.n]))}</div>
        ${p.drills.length ? `<ol class="plan">${row(p.warm, 'Aufwärmen', 'Lauf dich locker ein oder mach kleine schnelle Schritte, dehne Schultern, Hüfte und Sprunggelenke dynamisch und starte dann mit Kleinfeld innerhalb der Aufschlaglinien oder Schattenschlägen. Steigere das Tempo nach und nach.', '<a href="#tool-warmup">Aufwärmprogramm öffnen</a>')}
          ${p.drills.map(x => row(x.min, c.esc(x.b.name), c.md(x.b.goal) + (x.b.pass ? ` <strong>Geschafft, wenn:</strong> ${c.md(x.b.pass)}` : ''), `<a href="#a-${x.a.id}">So geht's · ${c.esc(x.a.title)}</a>`)).join('')}
          ${p.play ? row(p.play, 'Spielen mit Zählen', 'Spiel einen Tiebreak oder ein paar Spiele und setz das gerade Geübte ein. Nimm dir nur ein Ziel vor, zum Beispiel "bei jedem Punkt zuerst die Schultern drehen".', '<a href="#tool-score">Zähltafel öffnen</a>') : ''}
          ${p.free && p.drills.length ? row(p.free, p.free > 25 ? 'Trinken, nachüben oder früher Schluss' : 'Trinken und Nachüben', 'Mach zwei Pausen von ein paar Minuten. Nimm dir in der restlichen Zeit die Übung vor, die heute am schlechtesten lief, und mach sie noch einmal langsam – außer Aufschlag und Schmetterball.' + (p.free > 25 ? 'Mehr passende Übungen gibt es hier nicht; du musst die Zeit nicht vollmachen.' : '')) : ''}
          ${row(p.cool, 'Abschluss', 'Geh locker aus und dehne Waden, hintere Oberschenkel und Unterarme. Notiere, was heute gut lief und wo es gehakt hat.', '<a href="#tool-warmup">Cool-down mit Anleitung</a> · <a href="#tool-log">Tennistagebuch schreiben</a>')}</ol>
          <button class="btn small ghost" type="button" data-plan-next>Andere Übungen</button>` : need(p.pool ? 'Für dieses Level gibt es hier noch keine passende Übung. Ändere die Bedingungen oder wähle ein höheres Level.' : 'Dafür gibt es noch keine Übungen, probier eine andere Auswahl.')}
        <p class="disclaimer" style="margin-top:12px">Hör auf, wenn die Technik zerfällt – müde falsche Bewegungen zu wiederholen lohnt sich nicht. Pro Einheit höchstens 40 Aufschläge und 30 Schmetterbälle, alle Übungen zusammen. Beide Zahlen haben wir bewusst vorsichtig angesetzt. Tun Ellbogen, Schulter oder Handgelenk weh, lass Aufschläge und harte Vorhände und Rückhände weg.</p>`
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
    id: 'diagnose', name: 'Warum macht mein Ball das?', icon: 'stethoscope', desc: 'Ursachen, Korrekturen und Übungen – sortiert nach Ballflug oder Körpergefühl',
    render(c) {
      const list = c.DB.diagnoses, pick = c.state.tools.diagPick
      return `<div class="filters"><div class="search" style="max-width:340px"><label class="sr" for="diag-q">Nach Symptom suchen</label>${c.icon('search')}<input id="diag-q" type="search" placeholder="z. B. Netz, Aus, Ellbogen"></div><span class="meta">${list.length} häufige Probleme</span></div>
        <div class="rows" id="diag-list">${list.map(x => `<details class="card fix" data-text="${c.esc([x.name, x.en || '', x.cause, ...x.symptoms].join(' ').toLowerCase())}" ${pick === x.id ? 'open' : ''}>
          <summary class="card-head"><span class="tag">${c.esc(x.levels)}</span><b>${c.esc(x.name)}</b>${x.en ? `<i>${c.esc(x.en)}</i>` : ''}</summary>
          <div class="card-body"><dl><dt>Symptome</dt><dd><ul>${x.symptoms.map(s => `<li>${c.md(s)}</li>`).join('')}</ul></dd><dt>Ursachen</dt><dd>${c.md(x.cause)}</dd><dt>Korrektur</dt><dd><ul>${x.fix.map(s => `<li>${c.md(s)}</li>`).join('')}</ul></dd><dt>Übungen</dt><dd><ul>${x.drills.map(s => `<li>${c.md(s)}</li>`).join('')}</ul></dd>${x.gearCheck ? `<dt>Material prüfen</dt><dd>${c.md(x.gearCheck)}</dd>` : ''}</dl></div></details>`).join('') || need('Die Diagnose-Inhalte werden noch zusammengestellt.')}</div>
        <p class="disclaimer" style="margin-top:16px">Gefühl und tatsächliche Bewegung sind oft zweierlei. Stell dein Handy auf, film je zehn Bälle von der Seite und von hinten und vergleiche noch einmal mit den Symptomen – das ist viel genauer.</p>`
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
    id: 'level-test', name: 'Welches Level habe ich?', icon: 'gauge', desc: 'Hake die Ziele jedes Levels ab und finde deinen Einstieg',
    render(c) {
      const levels = c.DB.levels
      if (!levels.length) return need('Kursinhalte werden geladen.')
      const cur = currentLevel(c), all = levels.every(l => c.levelProgress(l).passed)
      return `<div class="result">${small('Nach deinen Häkchen')}
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">${c.plate(cur.n, 'big')}<div><div class="big">L${cur.n}<small>${c.esc(cur.name)}</small></div><p style="color:var(--ink-2);margin-top:6px">${all ? 'Alle zehn Level geschafft. Jetzt wirst du durch Matches besser.' : `Steig bei diesem Level ein, das entspricht etwa ${c.esc(cur.ntrp)}.`}</p></div></div>
        <div class="chips"><a class="btn primary small" href="#lv-${cur.n}">Zu Level ${cur.n}</a></div></div>
        <p class="disclaimer" style="margin-top:14px">Hake nur ab, was auf dem Platz zuverlässig klappt; ein Glückstreffer zählt nicht. NTRP ist nur eine ungefähre Zuordnung, die offizielle Einstufung legt der Veranstalter fest. Die Häkchen hier und im Level-Check der Level-Seiten sind dieselben.</p>
        ${levels.map(l => { const key = 'l-' + l.n, on = c.state.cando[key] || []; return `<section class="panel" style="margin-top:14px"><div style="display:flex;align-items:center;gap:12px;margin-bottom:6px">${c.plate(l.n, 'small')}<h3 style="margin:0">L${l.n} ${c.esc(l.name)}</h3></div><ul class="ticks">${l.canDo.map((t, i) => `<li><label><input type="checkbox" id="lt-${key}-${i}" data-cando="${key}" data-i="${i}" ${on.includes(i) ? 'checked' : ''}><span>${c.md(t)}</span></label></li>`).join('')}</ul></section>` }).join('')}`
    },
  })

  // ───────── 记分牌 ─────────
  // The whole match is a string of point winners, so undo is one character and the score is always recomputed.
  const CN = ['Null', 'Fünfzehn', 'Dreißig', 'Vierzig'], EN = ['love', '15', '30', '40']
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
          s.g[w]++; s.sets.push([s.g[0], s.g[1], Math.min(s.p[0], s.p[1])]); s.won[w]++; s.swap = true; s.server = 1 - s.tbFirst; s.g = [0, 0]; s.p = [0, 0]; s.tb = 0; s.note = 'Satz beendet'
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
        s.sets.push([s.g[0], s.g[1]]); s.won[w]++; s.g = [0, 0]; s.note = 'Satz beendet'
        if (s.won[w] >= toWin) s.done = w; else if (o.fmt === 'bo3' && s.won[0] === 1 && s.won[1] === 1 && o.third === 'tb10') { s.tb = 10; s.tbFirst = s.server }
      } else if (s.g[0] === need && s.g[1] === need) { s.tb = 7; s.tbFirst = s.server; s.note = 'Es geht in den Tiebreak' }
    }
    return s
  }
  function callOf(s, o) {
    const a = s.p[s.server], b = s.p[1 - s.server]
    if (s.tb) return a + b ? [`${a} zu ${b}`, a === b ? `${a} all` : `${a}–${b}`, 'Im Tiebreak nur die Zahlen ansagen, der Aufschläger zuerst'] : ['Tiebreak&nbsp;bis&nbsp;' + (s.tb === 10 ? '10:&nbsp;' : '7:&nbsp;') + 'Start', '', 'Wer beginnt, schlägt einen Punkt auf, danach jeder zwei in Folge']
    if (!(a + b)) return ['Neues Spiel', '', 'Vor dem Aufschlag den Spielstand ansagen']
    if (a >= 3 && b >= 3) {
      if (a === b) return o.ad === 'no' ? ['40 beide, Entscheidungspunkt', 'deciding point', 'Der Rückschläger wählt die Seite; im Mixed returniert das gleiche Geschlecht'] : ['Einstand', 'deuce', '']
      return a > b ? ['Vorteil Aufschläger', 'ad in', 'Noch ein Punkt zum Spielgewinn'] : ['Vorteil Rückschläger', 'ad out', 'Noch ein Punkt für den Rückschläger ist das Break']
    }
    return [a === b ? `${CN[a]} beide` : `${CN[a]} zu ${CN[b]}`, a === b ? `${EN[a]}-all` : `${EN[a]}–${EN[b]}`, 'Immer zuerst den Stand des Aufschlägers ansagen']
  }
  const scoreOf = c => Object.assign({ fmt: 'bo3', third: 'tb10', ad: 'yes', first: 0, a: 'Ich', b: 'Gegner', h: '', ask: false }, c.state.tools.score || {})
  TOOLS.push({
    id: 'score', name: 'Zähltafel', icon: 'score', desc: 'Tippe an, wer den Punkt macht – Spiele, Sätze und Tiebreak zählen automatisch, mit Hinweisen zu Seitenwechsel und Ansage',
    render(c) {
      const o = scoreOf(c), s = tally(o.h, o), n = [c.esc(o.a || 'Ich'), c.esc(o.b || 'Gegner')], [cn, en, tip] = callOf(s, o)
      const pt = i => (s.tb ? s.p[i] : s.p[i] >= 3 && s.p[1 - i] >= 3 ? (s.p[i] > s.p[1 - i] ? 'AD' : '40') : ['0', '15', '30', '40'][s.p[i]])
      const side = (s.p[0] + s.p[1]) % 2 ? 'links (Vorteilseite)' : 'rechts (Einstandseite)'
      const seg = (k, opts) => `<div class="chips">${opts.map(([v, t]) => `<button type="button" class="chip" data-sc="${k}" data-v="${v}" aria-pressed="${String(o[k]) === String(v)}">${t}</button>`).join('')}</div>`
      return `<div class="score-panel"><table><thead><tr><th scope="col">Spieler</th>${s.sets.map((x, i) => `<th scope="col">${x[2] === 'm' ? 'Match-Tiebreak' : 'Satz&nbsp;' + (i + 1)}</th>`).join('')}${s.done == null ? '<th scope="col">Satz</th><th scope="col">Spiel</th>' : ''}</tr></thead><tbody>${[0, 1].map(i => `<tr><th scope="row">${n[i]}${s.done == null && s.server === i ? ' <span class="pt" aria-label="Aufschlag">●</span>' : ''}</th>${s.sets.map(x => `<td class="num">${x[i]}${x[2] != null && x[2] !== 'm' && x[i] < x[1 - i] ? `<sup>${x[2]}</sup>` : ''}</td>`).join('')}${s.done == null ? `<td class="num">${s.tb === 10 ? '–' : s.g[i]}</td><td class="num pt">${pt(i)}</td>` : ''}</tr>`).join('')}</tbody></table>
          ${s.done != null ? `<p class="score-say" role="status">Sieg: ${n[s.done]}. Ab ans Netz zum Handschlag.</p>` : `<p class="score-say" role="status">${cn}${en ? ` <small>${en}</small>` : ''}</p><p>Aufschlag ${n[s.server]}, ${side}. ${s.swap ? '<strong class="pt">Jetzt Seitenwechsel.</strong>' : ''} ${s.note ? ` ${s.note}. ` : ''}${tip ? ` ${tip}. ` : ''}</p>`}
          <div class="score-btns"><button type="button" data-pt="0" ${s.done != null ? 'disabled' : ''}>Punkt ${n[0]}</button><button type="button" data-pt="1" ${s.done != null ? 'disabled' : ''}>Punkt ${n[1]}</button></div></div>
        <div class="chips" style="margin-top:12px"><button type="button" class="btn small" data-undo ${o.h ? '' : 'disabled'}>Punkt zurück</button>${o.ask ? '<button type="button" class="btn small" data-reset style="background:var(--danger);border-color:var(--danger);color:var(--on-danger)">Ja, löschen</button><button type="button" class="btn small ghost" data-keep>Behalten</button>' : `<button type="button" class="btn small ghost" data-ask ${o.h ? '' : 'disabled'}>Neu beginnen</button>`}</div>
        <section class="panel" style="margin-top:18px"><h3>Spielmodus</h3>
          <form class="tool-form" style="margin-top:8px" onsubmit="return false"><div class="field"><label for="sc-a">Deine Seite</label><input id="sc-a" data-name="a" value="${c.esc(o.a)}" maxlength="10" autocomplete="off"></div><div class="field"><label for="sc-b">Gegner</label><input id="sc-b" data-name="b" value="${c.esc(o.b)}" maxlength="10" autocomplete="off"></div></form>
          <div class="filters"><span class="label">Format</span>${seg('fmt', [['bo3', 'Zwei Gewinnsätze'], ['set1', 'Ein Satz'], ['pro8', 'Langsatz bis 8'], ['tb10', 'Nur Match-Tiebreak']])}</div>
          ${o.fmt === 'bo3' ? `<div class="filters"><span class="label">Entscheidungssatz</span>${seg('third', [['tb10', 'Match-Tiebreak'], ['set', 'Voller Satz']])}</div>` : ''}
          <div class="filters"><span class="label">Einstand</span>${seg('ad', [['yes', 'Mit Vorteil'], ['no', 'No-Ad (Golden Point)']])}</div>
          <div class="filters"><span class="label">Erster Aufschlag</span>${seg('first', [[0, n[0]], [1, n[1]]])}</div>
          <p class="hint">Änderst du das Format, werden die erfassten Punkte nach den neuen Regeln neu berechnet. Im Doppel schlagen die Teams abwechselnd auf, auch die Partner wechseln sich ab; hier wird nur das Team erfasst.</p></section>`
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
    singles: { name: 'Einzel-Ballwechsel', box: [-4.115, 0, 4.115, 11.885], say: 'Im Einzel zählt nur der Bereich zwischen den inneren Seitenlinien; die Streifen außen (Doppelkorridore) sind aus.' },
    doubles: { name: 'Doppel-Ballwechsel', box: [-5.485, 0, 5.485, 11.885], say: 'Im Doppel zählen die Korridore mit, das Feld ist 10.97 m breit.' },
    deuce: { name: 'Aufschlag: Einstandseite', box: [-4.115, 0, 0, 6.4], say: 'Du stehst rechts von der Mitte hinter deiner Grundlinie und schlägst diagonal ins gegenüberliegende Aufschlagfeld. Hier beginnt jedes Spiel. Die Aufschlagfelder sind im Einzel und Doppel gleich groß.' },
    ad: { name: 'Aufschlag: Vorteilseite', box: [0, 0, 4.115, 6.4], say: 'Du stehst links von der Mitte hinter deiner Grundlinie und schlägst ins andere diagonale Aufschlagfeld. Von hier wird der zweite Punkt jedes Spiels gespielt.' },
  }
  TOOLS.push({
    id: 'court', name: 'Linien auf dem Platz', icon: 'court', desc: 'Tippe einen Auftreffpunkt an: drin oder aus – im Einzel, Doppel und beim Aufschlag',
    render(c) {
      const o = Object.assign({ mode: 'singles', x: null, y: null }, c.state.tools.court || {}), m = COURTS[o.mode], S = 17, X = x => 130 + x * S, Y = y => 232 - y * S
      const R = 0.033, hit = o.x == null ? null : inBox(o.x, o.y, [m.box[0] - 0.05 - R, m.box[1], m.box[2] + 0.05 + R, m.box[3] + 0.05 + R])
      const near = hit != null && Math.min(...[Math.abs(o.x - m.box[0]), Math.abs(o.x - m.box[2]), Math.abs(o.y - m.box[3])]) < 0.16
      return `<div class="chips" style="margin-top:14px" role="group" aria-label="Situation wählen">${Object.entries(COURTS).map(([k, v]) => `<button type="button" class="chip" data-court="${k}" aria-pressed="${k === o.mode}">${v.name}</button>`).join('')}</div>
        <div class="two-col" style="margin-top:16px"><div class="lab"><svg id="court-pick" viewBox="0 0 260 464" style="max-height:72vh;cursor:crosshair" role="img" aria-label="Platz von oben, die obere Hälfte ist die Gegnerseite. Tippe einen Auftreffpunkt an.">
          <rect width="260" height="464" fill="var(--court-out)"/><rect x="${X(-5.485)}" y="${Y(11.885)}" width="${10.97 * S}" height="${23.77 * S}" fill="var(--court)"/>
          <rect x="${X(m.box[0])}" y="${Y(m.box[3])}" width="${(m.box[2] - m.box[0]) * S}" height="${(m.box[3] - m.box[1]) * S}" fill="var(--ball)" fill-opacity=".42"/>
          <path d="M${X(-5.485)} ${Y(11.885)}H${X(5.485)}V${Y(-11.885)}H${X(-5.485)}ZM${X(-4.115)} ${Y(11.885)}V${Y(-11.885)}M${X(4.115)} ${Y(11.885)}V${Y(-11.885)}M${X(-4.115)} ${Y(6.4)}H${X(4.115)}M${X(-4.115)} ${Y(-6.4)}H${X(4.115)}M${X(0)} ${Y(6.4)}V${Y(-6.4)}" fill="none" stroke="var(--court-line)" stroke-width="2"/>
          <path d="M${X(-6.4)} 232H${X(6.4)}" stroke="#10201C" stroke-width="4"/><path d="M${X(-6.4)} 232H${X(6.4)}" stroke="#fff" stroke-width="1.500" stroke-dasharray="2 2"/>
          ${o.mode === 'deuce' || o.mode === 'ad' ? `<circle cx="${X(o.mode === 'deuce' ? 0.9 : -0.9)}" cy="${Y(-12.3)}" r="9" fill="#fff" stroke="#10201C" stroke-width="1.500"/><text x="${X(o.mode === 'deuce' ? 0.9 : -0.9)}" y="${Y(-12.3) + 4.5}" text-anchor="middle" font-size="12" font-weight="700" fill="#10201C">Du</text>` : ''}
          ${o.x != null ? `<circle cx="${X(o.x)}" cy="${Y(o.y)}" r="6" fill="var(--ball)" stroke="#10201C" stroke-width="2"/>` : ''}</svg></div>
        <div><div class="result" style="margin-top:0">${hit == null ? `<p><b>Tippe in der oberen Hälfte einen Auftreffpunkt an.</b> Hellgelb ist die gültige Zone für diese Situation.</p>` : `<div class="big">${hit ? 'In' : 'Aus'}</div><p>${near && hit ? 'Linie zählt: Berührt der Ball die Linie auch nur ein bisschen, ist er gut.' : hit ? 'Er landet in der gültigen Zone.' : o.y < 0 ? 'Das ist deine eigene Hälfte, der Ball ist nicht übers Netz.' : 'Er hat keine Linie der gültigen Zone berührt.'}</p>`}</div>
          <p style="margin-top:14px">${m.say}</p>
          <table style="margin-top:14px"><tbody><tr><th scope="row">Länge</th><td>23.77 m</td></tr><tr><th scope="row">Breite</th><td>Einzel 8.23 m, Doppel 10.97 m</td></tr><tr><th scope="row">Aufschlaglinie bis Netz</th><td>6.40 m</td></tr><tr><th scope="row">Netzhöhe</th><td>0.914 m in der Mitte, 1.07 m an den Pfosten</td></tr></tbody></table>
          <p class="disclaimer" style="margin-top:10px">Ohne Schiedsrichter entscheidest du die Bälle auf deiner Seite selbst. Siehst du es nicht klar, ist der Ball für den Gegner gut.</p></div></div>`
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
  const FLY = { rally: { name: 'Grundlinienduell', h: 0.95, v: 95, a: 11, rpm: 1500, max: 23.77, lim: { v: [40, 150], a: [-8, 40], rpm: [-2000, 3500], h: [0.3, 2] } }, serve: { name: 'Aufschlag', h: 2.6, v: 125, a: -0.5, rpm: 1800, max: 18.285, lim: { v: [60, 200], a: [-12, 12], rpm: [-500, 4000], h: [2, 3.1] } } }
  const flyOpts = c => { const s = c.state.tools.flight || {}, mode = s.mode || 'rally'; return Object.assign({ mode }, FLY[mode], s) }
  function flyView(o, ghost) {
    const M = FLY[o.mode], f = fly(o), X = x => 20 + x * 24.5, Y = y => 210 - y * 36, path = q => 'M' + q.pts.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L')
    const ok = !f.hitNet && f.land != null && f.land <= M.max + 0.05 && f.land > 11.9
    const head = f.hitNet ? 'Ins Netz' : f.land == null ? 'Fliegt aus dem Bild' : f.land > M.max + 0.05 ? `${(f.land - M.max).toFixed(1)} m im Aus` : 'In'
    const hint = f.hitNet ? 'Schlag steiler ab oder triff den Ball höher.' : !ok ? (o.rpm < 1200 ? 'Gib etwas Topspin dazu, dann fällt der Ball früher. Darum gilt: "Nach oben wischen hält ihn drin."' : 'Nimm etwas Tempo oder Winkel raus.') : f.net - 0.914 < 0.3 ? 'Zu knapp übers Netz, im Training landet er leicht darin. Im Grundlinienduell ist es sicherer, den Ball eine Schlägerkopfbreite bis etwa einen Meter übers Netz zu spielen.' : o.rpm > 2200 ? 'Viel Topspin: hoch übers Netz, fällt steil und springt hoch ab – der Gegner muss auf Schulterhöhe schlagen.' : o.rpm < -300 ? 'Slice: fliegt langsam und springt flach ab.' : 'Ein sicherer Schlag: Luft über dem Netz und nicht auf der Linie.'
    return `<div class="lab"><svg viewBox="0 0 640 240" role="img" aria-label="Seitenansicht: Der Ball fliegt von der linken Grundlinie in die rechte Hälfte">
        <rect width="640" height="240" fill="var(--panel)"/><rect x="0" y="210" width="640" height="30" fill="var(--court-out)"/><rect x="${X(0)}" y="210" width="${23.77 * 24.5}" height="30" fill="var(--court)"/><rect x="${X(11.885)}" y="207" width="${(M.max - 11.885) * 24.5}" height="4" fill="var(--ball)"/>
        <path d="M${X(11.885)} 210V${Y(0.914)}" stroke="var(--ink)" stroke-width="3"/><path d="M${X(11.885) - 4} ${Y(0.914)}h8" stroke="var(--ink)" stroke-width="3"/>
        <text x="${X(11.885)}" y="230" text-anchor="middle" font-size="13" fill="#fff">Netz</text><text x="${X(0) + 4}" y="230" font-size="13" fill="#fff">Deine Grundlinie</text><text x="${X(23.77) - 4}" y="230" text-anchor="end" font-size="13" fill="#fff">${o.mode === 'serve' ? 'Gegner-Grundlinie' : 'Gegner-Grundlinie'}</text>${o.mode === 'serve' ? `<text x="${X(18.285)}" y="230" text-anchor="middle" font-size="13" fill="#fff">T-Linie</text>` : ''}
        ${ghost ? `<path d="${path(fly(ghost))}" fill="none" stroke="var(--ink-2)" stroke-width="2" stroke-dasharray="3 6"/>` : ''}<path d="${path(f)}" fill="none" stroke="var(--accent)" stroke-width="3"/>
        <circle r="6" fill="#DDF13C" stroke="#10201C" stroke-width="1.500" cx="${X(0)}" cy="${Y(o.h)}">${matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : `<animateMotion dur="1.6s" repeatCount="1" fill="freeze" path="${path({ pts: f.pts.map(p => [p[0] - 0, p[1]]) })}" /><set attributeName="cx" to="0" begin="0s"/><set attributeName="cy" to="0" begin="0s"/>`}</circle></svg></div>
      <div class="result"><div class="big">${head}</div><p>${hint}</p><div class="result-grid">${kv('Abstand zum Netz', f.net == null ? 'Vor dem Netz' : `${Math.round((f.net - 0.914) * 100)} cm`)}${kv('Platzierung', f.land == null ? '–' : `${(f.land - 11.885).toFixed(1)} m drüber`)}${kv('Höhe nach Absprung', f.top2 ? `${f.top2.toFixed(1)} m` : '–')}</div></div>`
  }
  TOOLS.push({
    id: 'flight', name: 'Flugbahn-Labor', icon: 'arc', desc: 'Verstell Tempo, Winkel und Spin und sieh, ob der Ball ins Netz, ins Feld oder ins Aus geht',
    render(c) {
      const o = flyOpts(c), L = FLY[o.mode].lim, spin = v => (v > 100 ? `Topspin ${v}` : v < -100 ? `Slice ${-v}` : 'Kaum Spin')
      const s = (k, name, step, show) => `<label><span>${name}<output data-o="${k}">${show(o[k])}</output></span><input type="range" data-fk="${k}" min="${L[k][0]}" max="${L[k][1]}" step="${step}" value="${o[k]}"></label>`
      return `<div class="chips" style="margin-top:14px">${Object.entries(FLY).map(([k, v]) => `<button type="button" class="chip" data-fm="${k}" aria-pressed="${k === o.mode}">${v.name}</button>`).join('')}</div>
        <div id="fly-out">${flyView(o, o.ghost)}</div>
        <div class="sliders">${s('v', 'Balltempo', 1, v => v + ' km/h')}${s('a', 'Abflugwinkel', 0.5, v => (v > 0 ? 'Hoch ' : v < 0 ? 'Runter ' : '') + Math.abs(v) + '°')}${s('rpm', 'Spin', 100, v => spin(v) + (Math.abs(v) > 100 ? ' U/min' : ''))}${s('h', 'Treffhöhe', 0.05, v => v.toFixed(2) + ' m')}</div>
        <div class="chips" style="margin-top:14px"><button type="button" class="btn small" data-ghost>Linie zum Vergleich behalten</button><button type="button" class="btn small ghost" data-fr>Zurücksetzen</button></div>
        <section class="panel" style="margin-top:18px"><h3>Probier mal</h3>${bullets(['Behalte diese Linie, stell den Spin auf 0 und ändere sonst nichts: Mit gleicher Kraft geht ein flacher Schlag meist ins Aus.', 'Dreh den Spin auf 2500 und dann das Tempo hoch: Mit Topspin kannst du härter schlagen und der Ball bleibt drin.', 'Wechsle zum Aufschlag und senk die Treffhöhe von 2.6 auf 2.2: Das Fenster, in dem ein gerader Ball ins Aufschlagfeld geht, wird schlagartig eng. Darum triffst du den Ball am höchsten Punkt.'])}</section>
        <p class="disclaimer" style="margin-top:12px">Berechnet mit Gewicht und Größe eines Tennisballs und üblichen Werten für Luftwiderstand und Spin, ohne Wind und Sidespin. Zeigt Tendenzen, sagt aber keinen einzelnen Ball voraus.</p>`
    },
    bind(root, c) {
      const out = root.querySelector('#fly-out'), spin = v => (v > 100 ? `Topspin ${v}` : v < -100 ? `Slice ${-v}` : 'Kaum Spin'), show = { v: v => v + ' km/h', a: v => (v > 0 ? 'Hoch ' : v < 0 ? 'Runter ' : '') + Math.abs(v) + '°', rpm: v => spin(v) + (Math.abs(v) > 100 ? ' U/min' : ''), h: v => v.toFixed(2) + ' m' }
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
    id: 'racket', name: 'Schlägerberater', icon: 'racket', desc: 'Startwerte für Schlägerfläche, Gewicht, Balance und Griffstärke nach Können, Kraft und Ellbogen',
    defaults: { lv: 'new', body: 'mid', pain: 'no', style: 'any', palm: null },
    fields: [
      { key: 'lv', label: 'Spielerfahrung', type: 'select', options: [['new', 'Ganz am Anfang (L0–L2)'], ['low', 'Ein paar Ballwechsel (L3–L4)'], ['mid', 'Stabile Ballwechsel, erste Matches (L5–L7)'], ['adv', 'Viele Matches, schneller Schwung (ab L8)']] },
      { key: 'body', label: 'Kraft und Statur', type: 'select', options: [['light', 'Eher leicht, wenig Kraft'], ['mid', 'Normal'], ['strong', 'Kräftig, sportlich']] },
      { key: 'style', label: 'Wunsch', type: 'select', options: [['any', 'Noch unklar'], ['spin', 'Mehr Spin'], ['control', 'Mehr Kontrolle'], ['power', 'Weniger Kraftaufwand']] },
      { key: 'pain', label: 'Ellbogen, Handgelenk, Schulter', type: 'select', options: [['no', 'Keine Beschwerden'], ['yes', 'Tat oder tut weh']] },
      { key: 'palm', label: 'Handlänge: von der Falte am Handgelenk bis zur Spitze des Ringfingers', unit: 'cm', type: 'number', min: 8, max: 13, step: 0.1, placeholder: 'z. B. 10.6' },
    ],
    compute(v) {
      const base = { new: [265, 285], low: [270, 295], mid: [285, 305], adv: [300, 315] }[v.lv], add = v.body === 'light' ? -10 : v.body === 'strong' ? 5 : 0, w = [base[0] + add, base[1] + add].map(x => Math.round(x / 5) * 5)
      const head = v.lv === 'new' ? '100–110' : v.lv === 'low' ? '100–105' : v.style === 'control' && v.lv === 'adv' ? '97–100' : v.style === 'power' ? '100–105' : '98–100'
      const pat = v.style === 'control' ? '16×19 oder 18×20' : '16×19', bal = w[1] <= 285 ? '32–34 cm (leicht grifflastig bis fast ausgewogen)' : '31–33 cm (grifflastig)'
      const g = v.palm ? GRIPS.reduce((a, b) => (b[0] <= v.palm + 0.02 ? b : a)) : null
      const why = []
      if (v.lv === 'new') why.push('Am Anfang triffst du mit größerer Schlägerfläche leichter, und einen zu schweren Schläger bekommst du in der zweiten Hälfte der Stunde kaum noch herum.')
      if (v.lv === 'low') why.push('Deine Technik entwickelt sich noch, die Fläche muss nicht gleich kleiner werden. Wird dein Schwung nach einer Stunde langsamer, ist der Schläger zu schwer.')
      if (v.lv === 'mid') why.push('Werden die Ballwechsel länger, liegt ein etwas schwererer Schläger stabiler und wackelt bei harten Bällen weniger.')
      if (v.lv === 'adv') why.push('Schwere Schläger mit kleiner Fläche bringen nur bei schnellem, vollem Schwung etwas. Sonst belasten sie bloß den Arm.')
      if (v.pain === 'yes') why.push('Bei einem Arm mit Beschwerden: Meide leichte, steife Schläger und harte Polyestersaiten; nimm einen weicheren Rahmen, nicht zu leicht, eine weiche Saite und weniger Härte. Lies zuerst die Artikel zu Verletzungen – ein neuer Schläger ersetzt keine Behandlung.')
      if (v.style === 'spin') why.push('Spin entsteht vor allem durch den Schwung von unten nach oben. Ein offenes Saitenbild hilft, rettet aber kein flaches Schieben.')
      return `<div class="result">${small('In diesem Bereich testen')}<div class="big">${w[0]}–${w[1]}<small>g (unbespannt)</small></div>
        <div class="result-grid">${kv('Schlägerfläche', head + ' sq in')}${kv('Balancepunkt', bal, 'Ab Griffende gemessen, unbespannt')}${kv('Saitenbett', pat, 'Längs- × Quersaiten')}${kv('Griffstärke', g ? g[1] : 'Handlänge eintragen', g ? 'Im Zweifel die kleinere Größe: Ein Griffband macht etwa eine halbe Größe dicker, ein zu dicker Griff lässt sich nicht dünner machen' : '')}</div>${bullets(why)}</div>
        <div class="panel" style="margin-top:14px"><h3>Und jetzt?</h3>${bullets(['Erst leihen und testen, dann kaufen. Spiel jeden Schläger mindestens eine halbe Stunde, mit Vorhand, Rückhand und Aufschlag.', 'Der erste Schläger muss nicht der eines Profis sein: Das Ladenmodell gleichen Namens ist oft nicht das, womit er spielt.', 'Lass die einteiligen Aluschläger für rund hundert Yuan liegen, sie vibrieren stark. Bei kleinem Budget ist ein gebrauchtes gängiges Modell besser als ein neues No-Name-Produkt.', 'Welche Serie welcher Marke zu dir passt, steht im <a href="#brands">Markenverzeichnis</a>.'])}</div>
        <p class="disclaimer" style="margin-top:12px">Das sind Startwerte nach allgemeinen Kaufempfehlungen, keine Musterlösung. Am Ende zählt, ob du beim Testen locker durchschwingen kannst und ob dir am nächsten Tag der Arm wehtut.</p>`
    },
  })

  // ───────── 磅数和换线 ─────────
  formTool({
    id: 'tension', name: 'Härte und Neubespannung', icon: 'string', desc: 'Welche Härte diesmal und wann neu bespannen',
    defaults: { mat: 'multi', lo: 50, hi: 60, lv: 'new', pain: 'no', freq: 1, months: null },
    fields: [
      { key: 'mat', label: 'Saitentyp', type: 'select', options: [['syn', 'Synthetikdarm'], ['multi', 'Multifilament'], ['poly', 'Harte Polyestersaiten'], ['hybrid', 'Hybrid (längs hart, quer weich)'], ['gut', 'Naturdarm']] },
      { key: 'lo', label: 'Niedrigste Härte laut Rahmen', unit: 'lbs', type: 'number', min: 30, max: 70 },
      { key: 'hi', label: 'Höchste Härte laut Rahmen', unit: 'lbs', type: 'number', min: 30, max: 75 },
      { key: 'lv', label: 'Niveau', type: 'select', options: [['new', 'Anfänger bis Ballwechsel'], ['adv', 'Schneller Schwung, Matches']] },
      { key: 'pain', label: 'Arm', type: 'select', options: [['no', 'Keine Beschwerden'], ['yes', 'Tat oder tut weh']] },
      { key: 'freq', label: 'Einheiten pro Woche', type: 'number', min: 0.5, max: 14, step: 0.5 },
      { key: 'months', label: 'Alter der Saiten (Monate)', type: 'number', min: 0, max: 60, step: 0.5, placeholder: 'Optional' },
    ],
    compute(v) {
      if (!v.lo || !v.hi || v.hi < v.lo) return need('Schau innen am Rahmen nach und trag die niedrigste und höchste empfohlene Härte ein.')
      // Middle of the printed range, then down: beginners 3 lb, stiff strings 2, a sore arm 4. Never outside the printed range.
      const t = Math.round((v.lo + v.hi) / 2) - (v.mat === 'poly' || v.mat === 'hybrid' ? 2 : 0) - (v.pain === 'yes' ? 4 : 0) - (v.lv === 'new' ? 3 : 0), a = clamp(t - 1, v.lo, v.hi), b = clamp(Math.max(t + 1, v.lo + 1), v.lo, v.hi)
      const warn = v.mat === 'poly' && (v.lv === 'new' || v.pain === 'yes'), stiff = v.mat === 'poly' || v.mat === 'hybrid', per = stiff ? ((v.freq || 1) >= 2 ? 2 : 3) : clamp(12 / Math.max(0.5, v.freq || 1), 2, 6), due = v.months != null ? v.months >= per : null
      return `<div class="result">${small('Damit anfangen')}<div class="big">${a === b ? a : a + '–' + b}<small>lbs</small></div>
        ${t - 1 < v.lo ? '<p>Bei dir ginge es noch weicher, aber nicht unter das Minimum auf dem Rahmen. Willst du mehr Komfort, nimm zuerst eine weichere Saite.</p>' : ''}
        ${v.mat === 'hybrid' ? '<p>Das ist die Härte für die harte Saite. Die weiche etwa 2 lbs höher, aber nicht über das Maximum des Rahmens.</p>' : ''}
        ${warn ? '<p><strong>Lass harte Polyestersaiten vorerst weg.</strong> Sie sind steif und verlieren schnell an Spannung; ohne schnellen Schwung bringen sie nichts außer mehr Vibration. Nimm eine weiche Multifilament- oder Synthetiksaite.</p>' : ''}
        <div class="result-grid">${kv('Neu bespannen nach', `${stiff ? (per === 2 ? '2' : 'höchstens 3') : per < 3 ? '2–3' : per >= 6 ? '6' : Math.round(per)} Monaten`, stiff ? (v.mat === 'hybrid' ? 'Beim Hybrid ermüdet die harte Saite zuerst' : 'Harte Saiten verlieren Elastizität, auch ohne zu reißen') : 'Faustregel: pro Jahr so oft neu bespannen, wie du pro Woche spielst; auch bei weniger als zweimal mindestens halbjährlich')}${due != null ? kv('Aktuelle Saiten', due ? 'Neu bespannen' : 'Noch gut', due ? 'Auch Ausfransen, verrutschte Saiten und ein dumpfes Gefühl sind Zeichen' : 'Früher wechseln, wenn sie fransen oder verrutscht bleiben') : ''}</div>
        ${bullets(['Niedrige Härte: Der Ball fliegt weiter, es kostet weniger Kraft und ist komfortabler, aber etwas weniger kontrolliert. Hohe Härte: umgekehrt.', 'Ändere immer nur etwa 2 lbs und spiel zwei, drei Mal, bevor du weiter anpasst.', 'Sag beim Besaiten: Saitenmodell, Härte, Schlägermodell. Ohne besonderen Wunsch ist kein Vordehnen nötig.'])}</div>
        <p class="disclaimer" style="margin-top:12px">Bleib im Härtebereich, der auf dem Rahmen steht. Je nach Maschine fühlt es sich ein, zwei Pfund anders an – hast du einen guten Bespanner gefunden, bleib dabei.</p>`
    },
  })

  // ───────── 今天能打吗 ─────────
  // Air temperature + humidity to an estimated WBGT: the Australian Bureau of Meteorology's approximation (moderate sun, light wind).
  const wbgt = (T, rh) => 0.567 * T + 0.393 * (rh / 100 * 6.105 * Math.exp(17.27 * T / (237.7 + T))) + 3.94
  formTool({
    id: 'weather', name: 'Kann ich heute spielen?', icon: 'sun', desc: 'Temperatur, Luftfeuchte, Luft und Befinden prüfen: normal spielen, kürzen oder verschieben',
    defaults: { t: 28, rh: 60, sun: 'some', aqi: null, aq: 'cn', body: 'ok', who: 'adult', sky: 'ok', court: 'dry', in: 'out' },
    fields: [
      { key: 'in', label: 'Spielfeld', type: 'select', options: [['out', 'Draußen'], ['in', 'Halle']] },
      { key: 't', label: 'Lufttemp.', unit: '°C', type: 'number', min: -20, max: 48 },
      { key: 'rh', label: 'Luftfeuchte', unit: '%', type: 'number', min: 5, max: 100 },
      { key: 'sun', label: 'Sonne und Wind', type: 'select', options: [['some', 'Normal'], ['full', 'Pralle Sonne oder schwül und windstill']] },
      { key: 'aqi', label: 'Luftqualitätsindex (optional)', type: 'number', min: 0, max: 500, placeholder: 'Steht in der Wetter-App' },
      { key: 'aq', label: 'Index-Standard', type: 'select', options: [['cn', 'Chinesische Wetter-App'], ['us', 'US-Standard (US AQI)']] },
      { key: 'court', label: 'Plätze', type: 'select', options: [['dry', 'Trocken'], ['wet', 'Rutschig, Pfützen oder Eis']] },
      { key: 'who', label: 'Wer spielt', type: 'select', options: [['adult', 'Normaler Erwachsener'], ['care', 'Kind, über 65, chronisch krank'], ['preg', 'Schwanger']] },
      { key: 'sky', label: 'Himmel', type: 'select', options: [['ok', 'Kein Gewitter'], ['maybe', 'Gewitter angesagt'], ['now', 'Donner oder Blitz']] },
      { key: 'body', label: 'Körper', type: 'select', options: [['ok', 'Normal'], ['tired', 'Schlecht geschlafen, verkatert oder nach langer Pause'], ['sick', 'Fieber, oder kürzlich Fieber oder Durchfall'], ['past', 'Kürzlich Brustschmerz, Atemnot, Herzrasen oder Ohnmacht, jetzt okay'], ['bad', 'Jetzt Brustschmerz, Atemnot oder Herzrasen']] },
    ],
    compute(v) {
      // Checked first: someone with chest pain must see this even when the temperature is blank.
      if (v.body === 'bad') return `<div class="result" style="border-color:var(--danger)"><div style="font-weight:700;font-size:26px;line-height:1.3;color:var(--danger)">Nicht spielen. Gehen Brustschmerz, Atemnot oder Herzrasen nicht weg, sofort 120 anrufen (in China)</div><p>Hör auf und setz dich. Fahr nicht selbst und lass dich auch nicht von Freunden fahren. Ruf an, wenn zu Beschwerden in der Brust eines davon kommt: Ausstrahlen in Arm, Hals, Kiefer, Rücken oder Magen, kalter Schweiß, Übelkeit oder Schwindel. Auch wenn es von selbst nachlässt: nicht spielen, erst zum Arzt.</p><div class="chips"><a class="btn small" href="tel:120">120 anrufen</a><a class="btn small ghost" href="#sos">Erste Hilfe ansehen</a></div></div>`
      if (v.t == null || v.rh == null) return need('Trag Temperatur und Luftfeuchte ein. Beides zeigt deine Wetter-App.')
      const w0 = wbgt(v.t, v.rh), out = [], put = (g, name, text) => out.push([g, name, text]), care = v.who !== 'adult', inside = v.in === 'in'
      if (v.t >= 15) { // the estimate means nothing on a cold day
        // Bands for people not used to heat. Strong sun or no wind, anyone who overheats easily, and a body already run down count as 2.2 °C hotter each: one band width.
        const sun = v.sun === 'full' && !inside, tired = v.body === 'tired', w = w0 + 2.2 * (sun + care + tired), band = x => x >= 30.1 ? 5 : x >= 27.9 ? 4 : x >= 25.7 ? 3 : x >= 22.3 ? 2 : x >= 18.4 ? 1 : 0
        // The formula reads low in dry heat, so very high air temperature sets a floor.
        const floor = v.t >= 37 ? 5 : v.t >= 35 ? 4 : 0, kw = band(w), k = Math.max(kw, floor)
        const why = floor > kw ? `, aber es sind schon ${v.t}°C, daher strenger` : kw > band(w0) ? ', strenger (' + [sun ? 'Sonne ohne Wind' : '', care ? 'höheres Hitzschlagrisiko' : '', tired ? 'angeschlagen' : ''].filter(Boolean).join(', ') + ')' : '', stop = '&nbsp;Bei Schwindel oder Übelkeit sofort aufhören. Wird jemand verwirrt oder unsicher auf den Beinen: 120 anrufen (in China) und gleichzeitig kühlen.'
        const at = `Geschätzte Feuchtkugel-Globe-Temperatur etwa ${w0.toFixed(1)}°C${why}:&nbsp;`
        if (v.who === 'preg' && k >= 3) put(3, 'Hitze', at + 'Schwanger nicht bei Hitze spielen, wähle eine kühlere Tageszeit.')
        else if (k === 5) put(3, 'Hitze', at + 'Heute absagen.')
        else if (k === 4) put(2, 'Hitze', at + 'Keine Matches, nur lockeres Üben, das du jederzeit abbrechen kannst, mit so viel Pause wie Spielzeit. Anfänger und nicht an Hitze Gewöhnte verschieben.' + stop)
        else if (k === 3) put(2, 'Hitze', at + 'Nur leichtes Techniktraining, kürzer und mit mehr Pausen.' + stop)
        else if (k === 2) put(1, 'Hitze', at + 'Höchstens 60–90 Minuten, bei jedem Seitenwechsel in den Schatten, trinken bei Durst.' + stop)
        else if (k === 1) put(1, 'Hitze', at + 'Mach viele Pausen und trink bei Durst.' + stop)
        else put(0, 'Hitze', 'Die Temperatur ist kein Problem.')
      } else if (v.t <= -15 && !inside) put(2, 'Kälte', 'Geh in die Halle. Bei gefühlten Temperaturen unter −27°C drohen Erfrierungen schon in 30 Minuten.')
      else put(v.t < 0 ? 1 : 0, 'Kälte', v.t < 0 ? 'Länger aufwärmen, erst Kleinfeld, dann ganzer Platz, und nach dem Schwitzen sofort trockene Sachen anziehen. Bei Asthma das Notfallspray an den Platz legen und bei Atemnot aufhören.' : 'Gründlich aufwärmen und nicht gleich voll aufschlagen.')
      if (v.who === 'preg') put(1, 'Schwanger', 'Frag vorher deine Frauenärztin oder deinen Frauenarzt. Keine Matches, keine Sprints, keine Lobs erlaufen. Wer noch nie gespielt hat, fängt in der Schwangerschaft nicht an; im letzten Drittel raten wir zum Aufhören.')
      if (v.court === 'wet') put(3, 'Plätze', 'Auf rutschigem Platz nicht spielen. Warte, bis er ganz trocken ist, oder wechsle den Platz.')
      if (v.sky === 'now') { if (inside) put(1, 'Blitzschlag', 'In einem festen Gebäude mit Wasser- und Stromleitungen kannst du weiterspielen, abseits von Türen und Fenstern. Ein nur überdachter, seitlich offener Platz zählt nicht als Halle: sofort aufhören. In der Traglufthalle frag das Personal, in welches Gebäude du gehen sollst.'); else put(3, 'Blitzschlag', 'Sofort aufhören und in ein festes Gebäude oder ein geschlossenes Auto mit festem Dach. Pavillons und Sonnendächer sind nicht sicher. Nach dem letzten Donner volle 30 Minuten warten.') }
      else if (v.sky === 'maybe' && !inside) put(1, 'Blitzschlag', 'Klärt, wohin ihr geht und wie viele Minuten das dauert, und eine Person behält den Himmel im Blick.')
      if (v.aqi != null) { // the two scales cannot be converted, so a domestic reading is simply judged one band stricter
        const q = (v.aqi > 200 ? 3 : v.aqi > 150 ? 2 : v.aqi > 100 ? 1 : 0) + (v.aq === 'cn' && v.aqi > 50 ? 1 : 0), raw = Math.min(3, q + (care && q ? 1 : 0)), roomOk = q < (care ? 3 : 4) && v.aqi <= 300, filtered = inside && raw === 3 && roomOk, lv = filtered ? 2 : raw
        put(lv, 'Luft', filtered ? 'Nur wenn die Halle bestätigt, dass Luftreiniger laufen, höchstens eine Stunde locker spielen. Ohne Reinigung oder klare Antwort: verschieben.' : lv === 3 ? (roomOk ? 'Verschieben oder in eine Halle mit Luftreinigung wechseln.' : 'Verschieben, auch nicht in der Halle spielen.') : lv === 2 ? (care ? (inside ? 'Erst spielen, wenn die Halle bestätigt, dass Luftreiniger laufen.' : 'In eine Halle mit Luftreinigung wechseln oder verschieben. Bei Herz- oder Lungenerkrankung nicht draußen spielen.') : '') + 'Auf unter eine Stunde kürzen und lockerer spielen. Bei tränenden Augen, Halsschmerzen, Husten oder Kopfweh aufhören.' + (care ? '' : inside ? 'Frag, ob die Halle eine Luftreinigung hat.' : 'Kinder, über 65-Jährige, Schwangere und Menschen mit Herz- oder Lungenerkrankung spielen nicht draußen.') : lv === 1 ? 'Du kannst spielen. Kinder, über 65-Jährige, Schwangere und Menschen mit Herz- oder Lungenerkrankung belasten sich draußen weniger, höchstens eine Stunde.' : 'Die Luft ist in Ordnung.')
      }
      put({ ok: 0, tired: 1, sick: 3, past: 3 }[v.body], 'Körper', { ok: 'Dein Befinden ist normal.', tired: 'Halbe Intensität, keine Matches.', sick: 'Bei und kurz nach Fieber oder Durchfall droht eher ein Hitzschlag. Verschieb und spiel erst wieder, wenn du ganz fit bist.', past: 'Auch wenn es dir jetzt gut geht: nicht spielen. Erst zum Arzt, dann auf den Platz.' }[v.body])
      const g = Math.max(...out.map(x => x[0])), H = [['Normal spielen', 'var(--good)'], ['Spielen, aber dosiert', 'var(--warn)'], ['Nur locker üben, besser verschieben', 'var(--warn)'], ['Heute nicht spielen', 'var(--danger)']][g]
      return `<div class="result"><div style="font-weight:700;font-size:26px;line-height:1.3;color:${H[1]}">${H[0]}</div>${bullets(out.sort((a, b) => b[0] - a[0]).map(x => `<strong>${x[1]}: </strong>${x[2]}`))}</div>
        <p class="disclaimer" style="margin-top:12px">Die Feuchtkugel-Globe-Temperatur wird nur aus Lufttemperatur und Luftfeuchte geschätzt; den echten Wert misst ein Gerät. Die Formel setzt normale Sonneneinstrahlung voraus und liegt in der Halle wohl zu hoch, nach unten korrigiert haben wir nicht. Die Stufen folgen den Werten für nicht an Hitze Gewöhnte aus dem Konsenspapier 2023 des American College of Sports Medicine. Sonne ohne Wind, höheres Hitzschlagrisiko sowie Schlafmangel oder Kater zählen jeweils wie 2.2°C mehr; ab 35°C keine Matches und ab 37°C absagen: Das sind unsere Empfehlungen. Die Luftstufen folgen dem US-Standard; der chinesische lässt sich nicht direkt umrechnen, deshalb sind wir bei chinesischen Werten eine Stufe strenger.</p>`
    },
    after: () => `<section class="panel" style="margin-top:14px" id="bolt"><h3>Gewitter-Timer</h3><p class="hint">Tippe bei Donner einmal, bei jedem weiteren erneut, dann startet die Zeit neu. Zurück auf den Platz erst, wenn die 30 Minuten abgelaufen sind.</p><div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><button type="button" class="btn primary" data-bolt>Gerade Donner gehört</button><span class="num" style="font-size:34px" data-bolt-t>30:00</span></div><p class="hint" data-bolt-s aria-live="polite"></p></section>`,
    bind(root, c) {
      const T = root.querySelector('[data-bolt-t]'), S = root.querySelector('[data-bolt-s]')
      const tick = () => { if (!T.isConnected) return clearInterval(id); const at = c.state.tools.bolt; if (!at) return; const left = Math.max(0, 1800 - Math.floor((Date.now() - at) / 1000)); T.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); const s = left ? 'Bleib im Gebäude oder im Auto mit festem Dach.' : '30 Minuten ohne neuen Tipp. Schau zum Himmel und geh erst zurück, wenn wirklich kein Donner mehr zu hören ist.'; if (S.textContent !== s) S.textContent = s }
      const id = setInterval(tick, 1000); tick()
      root.querySelector('[data-bolt]').addEventListener('click', () => { c.state.tools.bolt = Date.now(); c.save(); tick() })
    },
  })

  // ───────── 一年要花多少 ─────────
  const COACH = { none: ['Ohne Trainer', 0, 0], group: ['Gruppenkurs', 70, 150], small: ['Kleingruppe', 100, 200], private: ['Einzelstunde', 300, 600] }, COURT = { free: ['Öffentlicher Platz, Nebenzeit', 0, 50], pub: ['Öffentlicher Platz, Stoßzeit', 80, 170], in: ['Halle zur Hauptzeit', 140, 450] }
  formTool({
    id: 'budget', name: 'Kosten pro Jahr', icon: 'wallet', desc: 'Schätzt, was Stunden, Spielen und Ausrüstung eine Person im Jahr kosten',
    defaults: { coach: 'small', lessons: 20, play: 40, hours: 2, court: 'pub', people: 2, gear: 'mid', strings: 2 },
    fields: [
      { key: 'coach', label: 'Trainerstunden', type: 'select', options: Object.entries(COACH).map(([k, v]) => [k, v[0]]) },
      { key: 'lessons', label: 'Stunden pro Jahr', type: 'number', min: 0, max: 200 },
      { key: 'play', label: 'Spieltermine pro Jahr', type: 'number', min: 0, max: 300 },
      { key: 'hours', label: 'Stunden pro Termin', type: 'number', min: 0.5, max: 5, step: 0.5 },
      { key: 'people', label: 'Platzmiete geteilt durch', type: 'number', min: 1, max: 6 },
      { key: 'court', label: 'Plätze', type: 'select', options: Object.entries(COURT).map(([k, v]) => [k, v[0]]) },
      { key: 'gear', label: 'Schläger und Schuhe', type: 'select', options: [['have', 'Schon vorhanden'], ['low', 'Sparsam'], ['mid', 'Mittelklasse'], ['high', 'Neueste Modelle']] },
      { key: 'strings', label: 'Neubespannungen pro Jahr', type: 'number', min: 0, max: 30 },
    ],
    compute(v) {
      const C = COACH[v.coach], K = COURT[v.court], rows = []; let lo = 0, hi = 0
      const add = (n, a, b, note) => { if (!b) return; lo += a; hi += b; rows.push(kv(n, `${yuan(a)}–${yuan(b)} Yuan`, note)) }
      add('Trainerstunden', C[1] * (v.lessons || 0), C[2] * (v.lessons || 0), `${C[1]}–${C[2]} Yuan pro Stunde${v.coach === 'private' ? ', meist ohne Platzmiete' : ''}`)
      if (v.coach === 'private') add('Platzmiete für Stunden', K[1] * (v.lessons || 0), K[2] * (v.lessons || 0), 'Frag, ob im Preis enthalten')
      const h = (v.play || 0) * (v.hours || 0) / Math.max(1, v.people || 1); add('Platzmiete zum Spielen', h * K[1], h * K[2], `${K[1]}–${K[2]} Yuan pro Stunde, geteilt durch ${v.people || 1}`)
      const G = { have: null, low: [600, 1200], mid: [1300, 2200], high: [2300, 4300] }[v.gear]; if (G) add('Schläger und Schuhe', G[0], G[1], 'Ein gebrauchtes Markenmodell spart viel')
      add('Neubespannen', (v.strings || 0) * 45, (v.strings || 0) * 155, 'Saite plus Arbeitslohn'); add('Bälle und Griffbänder', 200, 600)
      return `<div class="result">${small('Pro Person und Jahr etwa')}<div class="big">${yuan(lo)}–${yuan(hi)}<small>Yuan</small></div><div class="result-grid">${rows.join('')}</div></div>
        <div class="panel" style="margin-top:14px"><h3>Wo du am meisten sparst</h3>${bullets(['Teuer sind Einzelstunden und Plätze zur Hauptzeit, nicht das Tennis selbst. Verlegst du die Termine auf werktags tagsüber, sparst du oft einen großen Teil der Platzmiete.', 'Kauf beim ersten Mal ein Paket mit höchstens 10 Stunden. Mach vorher bei zwei oder drei Anbietern eine Probestunde und frag, ob die Platzmiete enthalten ist, wie viele sich die Stunde teilen und wie viele Minuten sie dauert.', 'Lockangebote (gut ein Dutzend Stunden für ein paar hundert Yuan) sind Neukundenpreise. Bei der Verlängerung gilt wieder der Normalpreis – plane dein Budget mit dem Normalpreis.'])}</div>
        <p class="disclaimer" style="margin-top:12px">Die Einzelpreise sind aus öffentlichen Berichten und Community-Infos von 2024–2026 zusammengestellt. Sie unterscheiden sich von Stadt zu Stadt stark – maßgeblich ist, was Anlage und Trainer aktuell verlangen.</p>`
    },
  })

  // ───────── 出门清单 ─────────
  const PACK = [
    { id: 'pack-must', title: 'Unbedingt mitnehmen', when: () => true, items: ['Schläger, Saiten heil', 'Bälle: fürs Solotraining einen Korb oder alte Bälle, zum Spielen mit Partner eine neue Dose', 'Tennisschuhe (keine Laufschuhe, damit knickst du seitlich leicht um)', 'Wasser: mindestens ein Liter', 'Handtuch', 'Buchungsnachweis und Ausweis'] },
    { id: 'pack-body', title: 'Körper und Kleinkram', when: () => true, items: ['Ersatz-Griffband', 'Schweißband', 'Pflaster, elastische Binde', 'Medikamente, die du brauchst', 'Banane oder Energieriegel', 'Wechselshirt und Socken'] },
    { id: 'pack-hot', title: 'Bei Hitze', when: o => o.sky === 'hot', items: ['Kappe oder Visor', 'Sonnencreme, vorher auftragen', 'Elektrolytgetränk, wenn du länger als eine Stunde spielst', 'Kaltes Handtuch oder Kühlpack', 'Wissen, wo der nächste Schatten ist'] },
    { id: 'pack-cold', title: 'Bei Kälte', when: o => o.sky === 'cold', items: ['Kleidung im Zwiebellook', 'Warme Jacke für die Pausen', 'Thermosflasche', '10 Minuten mehr fürs Aufwärmen einplanen'] },
    { id: 'pack-match', title: 'Match', when: o => o.kind === 'match', items: ['Zweiter Schläger mit gleicher Bespannungshärte', 'Eine Dose Matchbälle (Vorgaben des Turniers prüfen)', 'Spielplan, Platznummer und Telefon des Oberschiedsrichters', 'Den Spielmodus laut Ausschreibung: mit oder ohne Vorteil, wie der Entscheidungssatz gespielt wird', 'Eine richtige Mahlzeit, zwei Stunden vor dem Match', '45 Minuten vorher da sein'] },
    { id: 'pack-solo', title: 'Allein üben', when: o => o.kind === 'solo', items: ['Mindestens 20 alte Bälle', 'Handyhalterung, von der Seite und von hinten filmen', 'Zwei Hütchen oder Wasserflaschen als Ziele', 'Ballsammelrohr oder Tasche', 'Heute nur eine Sache üben – ins Handy schreiben'] },
    { id: 'pack-first', title: 'Erstes Mal auf diesem Platz', when: () => true, items: ['Fragen, wo der AED ist', 'Genaue Adresse und Eingang notieren', 'Platz auf Pfützen, Risse und herumliegende Bälle prüfen', 'Fragen, wann der Platz geräumt sein muss und was das Flutlicht kostet'] },
  ]
  const packOpts = c => Object.assign({ kind: 'play', sky: 'mild' }, c.state.tools.packing || {})
  TOOLS.push({
    id: 'packing', name: 'Was du brauchst', icon: 'list', desc: 'Erstell dir eine Checkliste zum Abhaken – für Spielen mit Partner, Solotraining oder Match',
    render(c) {
      const o = packOpts(c), groups = PACK.filter(g => g.when(o)), total = groups.reduce((n, g) => n + g.items.length, 0), done = groups.reduce((n, g) => n + (c.state.checks[g.id] || []).filter(i => i < g.items.length).length, 0)
      const seg = (key, opts) => `<div class="chips">${opts.map(([v, n]) => `<button class="chip" type="button" data-pack="${key}" data-v="${v}" aria-pressed="${o[key] === v}">${n}</button>`).join('')}</div>`
      return `<div class="filters"><span class="label">Heute</span>${seg('kind', [['play', 'Spielen oder Training'], ['solo', 'Allein üben'], ['match', 'Match']])}</div>
        <div class="filters"><span class="label">Wetter</span>${seg('sky', [['mild', 'Genau richtig'], ['hot', 'Hitze'], ['cold', 'Kälte']])}</div>
        <div class="meta" style="margin:14px 0 6px"><span id="pack-count">Abgehakt ${done} / ${total}</span><button class="btn small ghost" type="button" data-pack-clear>Alle Haken entfernen</button></div>
        <div class="sos-grid" style="margin-top:6px">${groups.map(g => { const on = c.state.checks[g.id] || []; return `<section class="panel"><h3>${g.title}</h3><ul class="ticks">${g.items.map((t, i) => `<li><label><input type="checkbox" id="${g.id}-${i}" data-check="${g.id}" data-i="${i}" ${on.includes(i) ? 'checked' : ''}><span>${t}</span></label></li>`).join('')}</ul></section>` }).join('')}</div>`
    },
    bind(root, c) {
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-pack]')
        if (b) { c.state.tools.packing = Object.assign(packOpts(c), { [b.dataset.pack]: b.dataset.v }); c.save(); c.rerender(); return }
        if (e.target.closest('[data-pack-clear]')) { PACK.forEach(g => { delete c.state.checks[g.id] }); c.save(); c.rerender() }
      })
      root.addEventListener('change', () => setTimeout(() => { const boxes = [...root.querySelectorAll('input[type=checkbox]')], el = root.querySelector('#pack-count'); if (el) el.textContent = `Abgehakt ${boxes.filter(b => b.checked).length} / ${boxes.length}` }, 0))
    },
  })


  // ───────── 打球日记 ─────────
  TOOLS.push({
    id: 'log', name: 'Tennistagebuch', icon: 'book', desc: 'Notier, wo du warst, was du geübt hast und wo es gehakt hat – dann machst du nächstes Mal dort weiter',
    render(c) {
      const log = c.state.tools.log || [], now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`, ask = c.state.tools.logAsk
      return `<div class="result"><div class="result-grid">${kv('Spieltage', `${new Set(log.map(x => x.d)).size} Tage`)}${kv('Gesamtzeit', `${log.reduce((n, x) => n + (Number(x.h) || 0), 0)} Stunden`)}${kv('Protokoll', `${log.length} Einträge`)}</div></div>
        <form class="tool-form" id="log-form" style="align-items:end"><div class="field"><label for="log-d">Datum</label><input id="log-d" type="date" value="${today}" required></div><div class="field"><label for="log-r">Wo und mit wem</label><input id="log-r" type="text" placeholder="z. B. Sportzentrum, Ballwand" required></div><div class="field"><label for="log-h">Stunden gespielt</label><input id="log-h" type="number" min="0" max="10" step="0.5" value="1.5"></div><div class="field"><label for="log-b">Körper</label><select id="log-b"><option value="">Keine Beschwerden</option><option>Ellbogenschmerzen</option><option>Schulterschmerzen</option><option>Handgelenkschmerzen</option><option>Rückenschmerzen</option><option>Knieschmerzen</option><option>Knöchel- oder Fußschmerzen</option></select></div><div class="field" style="grid-column:1/-1"><label for="log-n">Was du geübt hast, wo es gehakt hat</label><input id="log-n" type="text" placeholder="z. B. Ballwurf beim zweiten Aufschlag oft zu niedrig, kein Spin"></div><div><button class="btn primary" type="submit">Eintragen</button></div></form>
        ${(() => { const last = log.slice(-3), p = last.length === 3 && last[0].b && last.every(x => x.b === last[0].b); return p ? `<div class="callout warn" style="margin-top:16px"><b>Dreimal in Folge „${c.esc(last[0].b)}“ notiert</b><p>Beiß dich nicht durch. Mach ein paar Tage Pause und lies <a href="#sec-injury">Verletzungen vorbeugen und auskurieren</a>. Wird es nicht besser, geh zum Arzt.</p></div>` : '' })()}
        <div class="rows">${log.slice().reverse().map(x => `<div class="row"><b>${c.esc(x.d)} · ${c.esc(x.r)}</b>${x.n ? `<p>${c.esc(x.n)}</p>` : ''}<div class="meta"><span class="num">${Number(x.h) || 0} Std.</span>${x.b ? `<span class="chip">${c.esc(x.b)}</span>` : ''}${ask === x.id ? `<button class="btn small" type="button" data-log-del="${x.id}" style="background:var(--danger);border-color:var(--danger);color:var(--on-danger)">Wirklich löschen</button><button class="btn small ghost" type="button" data-log-keep>Behalten</button>` : `<button class="btn small ghost" type="button" data-log-ask="${x.id}">Löschen</button>`}</div></div>`).join('') || need('Noch keine Einträge. Nimm dir nach dem Spielen noch am selben Tag eine Minute für zwei Sätze – dann weißt du, woran du nächstes Mal weiterarbeitest.')}</div>
        <p class="disclaimer" style="margin-top:12px">Das Tagebuch wird nur im Browser dieses Geräts gespeichert.</p>`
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
