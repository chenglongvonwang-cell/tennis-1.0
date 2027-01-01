/* 底线 · core: data registry, state, router, views. Plain script, no build step. */
(function () {
  'use strict'

  // ───────── Data registry ─────────
  const DB = { articles: new Map(), levels: [], glossary: [], diagnoses: [], community: [], brands: [] }
  for (const mod of window.TN_MODULES || []) {
    for (const a of mod.articles || []) DB.articles.set(a.id, a)
    for (const k of ['levels', 'glossary', 'diagnoses', 'community', 'brands']) DB[k].push(...(mod[k] || []))
  }
  DB.brands.sort((a, b) => a.name.localeCompare(b.name, 'en')) // alphabetical on purpose: this is a directory, not a ranking
  DB.levels.sort((a, b) => a.n - b.n)

  const SECTIONS = [
    { id: 'start', name: 'Für den Einstieg', desc: 'Was du beim ersten Mal brauchst, wie schnell du Ballwechsel spielst, typische Irrtümer', icon: 'flag' },
    { id: 'warmup', name: 'Aufwärmen und Cool-down', desc: 'Vorher aufwärmen, nachher dehnen: an kalten Tagen, am Matchtag, mit wenig Zeit', icon: 'flame' },
    { id: 'learn', name: 'Richtig lernen', desc: 'Trainer finden, Stunden nutzen, Plateaus überwinden', icon: 'brain' },
    { id: 'practice', name: 'Alleine üben', desc: 'Ballwand, Ballkorb, Ballmaschine, Üben zu Hause, dein Wochenplan', icon: 'target' },
    { id: 'rules', name: 'Regeln und Etikette', desc: 'Zählweise, In oder Aus, Aufschlagregeln, Benehmen auf dem Platz', icon: 'court' },
    { id: 'tactics', name: 'Taktik und Kopf', desc: 'Position im Einzel, Zusammenspiel im Doppel, wichtige Punkte', icon: 'board' },
    { id: 'compete', name: 'Hobbyturniere', desc: 'NTRP-Stufen, Anmeldung, vor, während und nach dem Match', icon: 'trophy' },
    { id: 'racket', name: 'Schläger', desc: 'Schlagfläche, Gewicht, Balance, Griffstärke: dein erster Schläger', icon: 'racket' },
    { id: 'strings', name: 'Saiten, Bälle und Pflege', desc: 'Saitenarten, Bespannungshärte, wann neu bespannen, welche Bälle', icon: 'string' },
    { id: 'wear', name: 'Schuhe, Kleidung und Zubehör', desc: 'Warum Tennisschuhe wichtig sind, Sohlen je Belag, Griffbänder und Dämpfer', icon: 'shoe' },
    { id: 'brands', name: 'Marken und Kauf', desc: 'Was jede Marke macht, für wen, wo kaufen, Fälschungen erkennen', icon: 'tag' },
    { id: 'money', name: 'Kosten', desc: 'Was Platz, Trainer und Ausrüstung kosten und wie du sparst', icon: 'wallet' },
    { id: 'courts', name: 'Plätze und Buchung', desc: 'Die vier Beläge, wo du buchst, wie du Spielpartner findest', icon: 'map' },
    { id: 'safety', name: 'Sicherheit und Wetter', desc: 'Hitze, Gewitter, herumliegende Bälle: wann du aufhören solltest', icon: 'shield' },
    { id: 'injury', name: 'Verletzungen vorbeugen und auskurieren', desc: 'Tennisarm, Schulter, Rücken, Knie, Sprunggelenk: vorbeugen und wieder aufbauen', icon: 'heart' },
    { id: 'fitness', name: 'Fitness und Regeneration', desc: 'Aufwärmen, Kraft, Beinarbeit, Essen, Trinken und Schlaf', icon: 'dumbbell' },
    { id: 'people', name: 'Kinder und besondere Gruppen', desc: 'Ab wann Kinder spielen, ältere Spieler, Schwangerschaft, Rollstuhltennis', icon: 'people' },
    { id: 'culture', name: 'Kultur und Zuschauen', desc: 'Fachjargon, Grand Slams, ein Match verstehen', icon: 'chat' },
    { id: 'library', name: 'Bücher und Quellen', desc: 'Lesenswerte Bücher, sehenswerte Kanäle', icon: 'book' },
  ]
  const SECTION_BY_ID = Object.fromEntries(SECTIONS.map(s => [s.id, s]))
  // Colours follow the ITF stage balls (red, orange, green, then the standard yellow ball).
  const BANDS = [
    { from: 0, to: 1, key: 'red', label: 'Roter Ball · Erstmals am Schläger', desc: 'Mach dich mit dem Ball vertraut und spiel deinen ersten Ballwechsel im Kleinfeld.', color: '#D3412F', ink: '#fff', seam: '#fff' },
    { from: 2, to: 3, key: 'orange', label: 'Orangener Ball · Ins Spiel kommen', desc: 'Vorhand, Rückhand und Aufschlag sitzen: Du kannst ein echtes Spiel spielen.', color: '#F0913A', ink: '#10201C', seam: '#fff' },
    { from: 4, to: 5, key: 'green', label: 'Grüner Ball · Sicher spielen', desc: 'Mach in Grundlinienduellen nicht als Erster den Fehler und trau dich ans Netz.', color: '#2E8A4B', ink: '#fff', seam: '#fff' },
    { from: 6, to: 9, key: 'yellow', label: 'Gelber Ball · Matches spielen', desc: 'Mit Taktik und eigenen Waffen spielst du im Match so gut wie im Training.', color: '#DDF13C', ink: '#10201C', seam: '#fff' },
  ]
  const bandOf = n => BANDS.find(b => n >= b.from && n <= b.to) || BANDS[0]
  const SURFACES = { hard: ['Hartplatz', 'In China am häufigsten. Mittleres Tempo und mittlerer Absprung, aber am härtesten für Knie und Sprunggelenke.'], clay: ['Sand', 'Langsamer Ball, hoher Absprung, lange Ballwechsel, und du kannst rutschen.'], grass: ['Rasen', 'Schneller Ball, flacher Absprung, kurze Ballwechsel. In China selten.'] }

  // ───────── State ─────────
  const KEY = 'dixian.v1'
  const state = { v: 1, hand: 'right', surface: 'hard', theme: 'auto', fs: 'm', done: {}, checks: {}, cando: {}, marks: [], quiz: {}, last: null, tools: {} }
  function loadLocal() {
    try { const raw = localStorage.getItem(KEY); if (raw) Object.assign(state, JSON.parse(raw)) } catch (e) { /* storage may be unavailable */ }
  }
  let syncing = false // true while redrawing another tab's write: that redraw must not write back
  function save() {
    if (syncing) return
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) { /* keep working in memory */ }
  }
  const ui = { query: '', glossCat: 'Alle', glossQ: '', qaTopic: 'Alle', drillLv: 'Alle', drillWith: '', brandCat: '', brandTier: '', brandCn: false, mapKind: '', confirmReset: false, qaOpen: null }

  // ───────── Helpers ─────────
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  function md(s) {
    // The first-aid pages were removed: drop the clauses that sent readers there, and unlink anything else that is gone.
    s = String(s == null ? '' : s).replace(/[，,；]?\s*(?:同时)?(?:急救做法|做法|处理步骤|怎么处理|出事)?(?:见|看|按|照|也可以填在|填在|记到)\[[^\]]+\]\((?:#sos|#sec-firstaid|#tool-card|#tool-cpr|#a-firstaid-[a-z-]+)\)(?:处理|做|里)?/g, '').replace(/\[([^\]]+)\]\((?:#sos|#sec-firstaid|#tool-card|#tool-cpr|#a-firstaid-[a-z-]+)\)/g, '$1').replace(/^[，；。\s]+/, '')
    let t = esc(s)
    t = t.replace(/\[([^\]]+)\]\(((?:https?:\/\/|#)[^\s)]+)\)/g, (m, a, u) => (u[0] === '#' ? `<a href="${u}">${a}</a>` : `<a href="${u}" target="_blank" rel="noopener">${a}</a>`))
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    return t.replace(/\n/g, '<br>')
  }
  const I = {
    star: '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z"/>',
    mountain: '<path d="M3 19 9.5 8l4 6.5 2.5-3.5L21 19Z"/><path d="m7.6 11.2 1.9 1.6 1.7-1.9"/>',
    book: '<path d="M4 5.5C6.5 4.5 9.5 4.6 12 6c2.5-1.4 5.5-1.5 8-.5v13c-2.5-1-5.5-.9-8 .5-2.5-1.4-5.5-1.5-8-.5Z"/><path d="M12 6v13"/>',
    tool: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    chat: '<path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4.5 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.7-3.6 3.4-5.5 7-5.5s6.3 1.9 7 5.5"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="m15.5 15.5 4.5 4.5"/>',
    cross: '<path d="M9.5 4h5v5.5H20v5h-5.500V20h-5v-5.500H4v-5h5.500Z"/>',
    right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    mark: '<path d="M7 4h10v16l-5-3.800L7 20Z"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>',
    info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.600v.2"/>',
    tip: '<path d="M9 17h6M10 20h4M8.200 14.200A6 6 0 1 1 15.800 14.200c-.6.5-.8 1.100-.8 1.800H9c0-.7-.2-1.300-.8-1.800Z"/>',
    warn: '<path d="M12 4 21 19.500H3Z"/><path d="M12 10v4.500M12 16.800v.2"/>',
    danger: '<path d="M8.300 3.500h7.400L20.500 8.300v7.400l-4.800 4.800H8.300L3.500 15.700V8.300Z"/><path d="M12 8v5M12 15.800v.2"/>',
    flag: '<path d="M6 21V4M6 5h11l-2.500 4 2.500 4H6"/>',
    brain: '<path d="M9 5a3 3 0 0 0-3 3 3 3 0 0 0-1.500 5.500A3 3 0 0 0 9 18.500a2.500 2.500 0 0 0 3-2.400V7.500A2.500 2.500 0 0 0 9 5Z"/><path d="M15 5a3 3 0 0 1 3 3 3 3 0 0 1 1.500 5.500A3 3 0 0 1 15 18.500a2.500 2.500 0 0 1-3-2.400"/>',
    racket: '<ellipse cx="9.500" cy="8.500" rx="5.500" ry="6"/><path d="m13.300 13 6.200 7M6 4.500v8M9.500 2.500v12M13 4.500v8M4 7h11M4 10.500h11"/>',
    board: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M5 12h14M8.500 17l2-2M10.500 17l-2-2M14 6.500l1.500 2h-3Z"/>',
    court: '<rect x="3" y="5" width="18" height="14"/><path d="M12 4v16M7.500 5v14M16.500 5v14M7.500 12h9"/>',
    string: '<path d="M6 4v16M10 4v16M14 4v16M18 4v16M4 7h16M4 12h16M4 17h16"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0ZM8 5.500H4.500c0 3 1.500 4.500 3.700 4.700M16 5.500h3.500c0 3-1.500 4.500-3.700 4.700M12 13v4M8.500 20h7M10 17h4"/>',
    shoe: '<path d="M3.500 8c1.500 1 3.500 1 4.500-.5 2 3 4.500 4.500 8 5 2.500.4 4.500 1.500 4.500 4.500h-17Z"/><path d="M3.500 14.500h16.500M11 11l-1.500 1.500M13.500 12.500 12 14"/>',
    ball: '<circle cx="12" cy="12" r="8.500"/><path d="M5.500 6.500c4 3 4 8 0 11M18.500 6.500c-4 3-4 8 0 11"/>',
    score: '<rect x="3.500" y="5" width="17" height="14" rx="1.500"/><path d="M12 5v14M7 9.500 8.200 9v6M15 9h2.500v3H15v3h2.500"/>',
    arc: '<path d="M3 18C7 6 13 6 16 18M16 18c1-3 3-3 5-1"/><path d="M10 20v-4"/>',
    shirt: '<path d="M8.500 4 4 6.500l1.500 4L8 9.500V20h8V9.500l2.500 1 1.500-4L15.500 4a3.500 3.500 0 0 1-7 0Z"/>',
    wrench: '<path d="M14.500 6.500a4 4 0 0 0-5.300 5.300L4 17l3 3 5.200-5.200a4 4 0 0 0 5.300-5.300L15 12l-3-3Z"/>',
    wallet: '<path d="M4 7.500A1.500 1.500 0 0 1 5.500 6H18v3"/><rect x="4" y="9" width="16" height="10" rx="1.500"/><path d="M16 14h.2"/>',
    shield: '<path d="M12 3.500 19 6v5.500c0 4.200-2.800 7.300-7 9-4.200-1.700-7-4.800-7-9V6Z"/><path d="m9 12 2.200 2.200L15 10.500"/>',
    heart: '<path d="M12 19.500S4.500 15 4.500 9.500A3.800 3.800 0 0 1 12 8a3.800 3.800 0 0 1 7.500 1.500c0 5.500-7.500 10-7.500 10Z"/>',
    flame: '<path d="M12 3c.6 3.400 4.500 5.200 4.500 9.800a4.500 4.500 0 0 1-9 0c0-1.800.8-3.100 1.900-4.200.3 1.500 1 2.400 2 2.900C10.900 8.700 11.300 5.600 12 3Z"/><path d="M12 20.500a2.300 2.300 0 0 1-2.300-2.300c0-1.400 1.300-2.100 2.300-3.400 1 1.300 2.300 2 2.300 3.400A2.300 2.300 0 0 1 12 20.500Z"/>',
    dumbbell: '<path d="M3 12h18M6.500 7.500v9M17.500 7.500v9M4 9.500v5M20 9.500v5"/>',
    map: '<path d="M12 21s6-5.600 6-10.500a6 6 0 0 0-12 0C6 15.400 12 21 12 21Z"/><circle cx="12" cy="10.500" r="2.200"/>',
    globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.500 3.500 5.300 3.500 8.500s-1 6-3.500 8.500C9.500 18 8.500 15.200 8.500 12S9.500 6 12 3.500Z"/>',
    people: '<circle cx="8.500" cy="8" r="3"/><circle cx="17" cy="10" r="2.200"/><path d="M3 19.500c.5-3.300 2.600-5 5.500-5s5 1.700 5.500 5M15.500 15c2.600-.2 4.600 1.200 5 4"/>',
    list: '<path d="M9.500 6.500H20M9.500 12H20M9.500 17.500H20M4 6.500l1 1 2-2M4 12l1 1 2-2M4 17.500l1 1 2-2"/>',
    gauge: '<path d="M4.500 17a8.500 8.500 0 1 1 15 0"/><path d="m12 14 4-5.500"/><circle cx="12" cy="14" r="1.400"/>',
    ruler: '<path d="M4 16.500 16.500 4l3.500 3.500L7.500 20Z"/><path d="m8 12.500 1.500 1.500M10.500 10l1.500 1.500M13 7.500 14.500 9"/>',
    sun: '<circle cx="12" cy="12" r="3.800"/><path d="M12 3v2.200M12 18.800V21M3 12h2.200M18.800 12H21M5.600 5.600l1.600 1.600M16.800 16.800l1.600 1.600M5.600 18.400l1.600-1.600M16.800 7.200l1.600-1.600"/>',
    moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10Z"/>',
    cube: '<path d="M12 3.500 19.500 7.700v8.600L12 20.500l-7.500-4.200V7.700Z"/><path d="M4.500 7.700 12 12l7.500-4.300M12 12v8.500"/>',
    tag: '<path d="M4 4.500h7.500L20 13l-7 7-8.500-8.500Z"/><circle cx="8.200" cy="8.700" r="1.400"/>',
    target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r=".8"/>',
    stethoscope: '<path d="M6 4v5a4 4 0 0 0 8 0V4M10 13v2.500a4.500 4.500 0 0 0 9 0V14"/><circle cx="19" cy="12" r="2"/>',
  }
  const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || I.info}</svg>`

  // Level marker: a tennis ball in the colour of its stage.
  function plate(n, size) {
    const b = bandOf(n)
    return `<span class="plate ${size || ''}"><svg viewBox="0 0 44 44" role="img" aria-label="Level ${n}"><title>Level ${n}</title><circle cx="22" cy="22" r="20.500" fill="${b.color}" stroke="#10201C" stroke-opacity=".28"/><path d="M6.500 9.500C15 15 15 29 6.500 34.500M37.500 9.500C29 15 29 29 37.500 34.500" fill="none" stroke="${b.seam}" stroke-width="2.200" stroke-linecap="round" stroke-opacity=".9"/><text x="22" y="29.500" text-anchor="middle" font-family="Saira Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="22" fill="${b.ink}">${n}</text></svg></span>`
  }

  const articlesIn = sec => [...DB.articles.values()].filter(a => a.section === sec)
  const isCourse = a => a.section === 'course'
  const levelOf = n => DB.levels.find(l => l.n === n)
  const lessonsOf = l => (l.lessons || []).map(id => DB.articles.get(id)).filter(Boolean)
  function levelProgress(l) {
    const ls = lessonsOf(l)
    const ticks = (state.cando['l-' + l.n] || []).filter(i => i >= 0 && i < l.canDo.length).length
    return { lessons: ls.length, done: ls.filter(a => state.done[a.id]).length, ticks, total: l.canDo.length, passed: l.canDo.length > 0 && ticks >= l.canDo.length }
  }
  const currentLevel = () => DB.levels.find(l => !levelProgress(l).passed) || DB.levels[DB.levels.length - 1]
  function nextLesson() {
    for (const l of DB.levels) {
      if (levelProgress(l).passed) continue
      const a = lessonsOf(l).find(x => !state.done[x.id])
      if (a) return { a, l }
    }
    return null
  }

  // Short plain-text preview of a field that md() would render elsewhere.
  const plainText = s => String(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\(((?:https?:\/\/|#)[^\s)]+)\)/g, '$1')
  const preview = (s, n) => { const t = plainText(s); return t.length > n ? t.slice(0, n) + '…' : t }

  // ───────── Block renderers ─────────
  const list = (tag, items) => `<${tag}>${items.map(i => `<li>${md(i)}</li>`).join('')}</${tag}>`
  const note = (kind, b) => `<div class="note ${kind}">${icon(kind)}<div>${b.title ? `<b>${md(b.title)}</b>` : ''}${md(b.text)}</div></div>`
  const WITH = { home: 'Zu Hause', solo: 'Alleine', wall: 'Ballwand', partner: 'Mit Partner', coach: 'Mit Zuspiel', machine: 'Ballmaschine' }
  const RENDER = {
    h: b => `<h2>${md(b.text)}</h2>`,
    p: b => `<p>${md(b.text)}</p>`,
    ul: b => list('ul', b.items),
    ol: b => list('ol', b.items),
    steps: b => `<ol class="steps">${b.items.map(s => `<li><b>${md(s.title)}</b><span>${md(s.text)}</span></li>`).join('')}</ol>`,
    table: b => `<div class="table-wrap"><table>${b.caption ? `<caption>${md(b.caption)}</caption>` : ''}<thead><tr>${b.head.map(h => `<th>${md(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map((c, i) => `<td${!i && /^[\d–]{1,7}$/.test(c) ? ' class="nb"' : ''}>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    tip: b => note('tip', b),
    info: b => note('info', b),
    warn: b => note('warn', b),
    danger: b => note('danger', b),
    mantra: b => `<div class="mantra"><q>${esc(b.text)}</q>${b.note ? `<span>${md(b.note)}</span>` : ''}</div>`,
    drill: b => `<div class="card drill"><div class="card-head"><span class="tag">Übung</span><b>${md(b.name)}</b><i>${(b.with || []).map(w => WITH[w]).join(', ') || esc(b.en || '')}</i></div><div class="card-body"><dl>
      <dt>Wozu</dt><dd>${md(b.goal)}</dd>
      <dt>So geht's</dt><dd>${list('ol', b.how)}</dd>
      ${b.feel ? `<dt>Gefühl</dt><dd>${md(b.feel)}</dd>` : ''}
      ${b.errors && b.errors.length ? `<dt>Fehlerquellen</dt><dd>${list('ul', b.errors)}</dd>` : ''}
      ${b.pass ? `<dt>Ziel</dt><dd>${md(b.pass)}</dd>` : ''}</dl></div></div>`,
    fix: b => `<div class="card fix"><div class="card-head"><span class="tag">Korrektur</span><b>${md(b.name)}</b></div><div class="card-body"><dl>
      <dt>Symptom</dt><dd>${md(b.symptom)}</dd>
      <dt>Ursache</dt><dd>${md(b.cause)}</dd>
      <dt>Lösung</dt><dd>${list('ul', b.fix)}</dd>
      ${b.drills && b.drills.length ? `<dt>Übung</dt><dd>${list('ul', b.drills)}</dd>` : ''}</dl></div></div>`,
    check: b => {
      const on = state.checks[b.id] || []
      return `<div class="panel"><h3>${md(b.title)}</h3><ul class="ticks">${b.items.map((t, i) => `<li><label><input type="checkbox" id="ck-${esc(b.id)}-${i}" data-check="${esc(b.id)}" data-i="${i}" ${on.includes(i) ? 'checked' : ''}><span>${md(t)}</span></label></li>`).join('')}</ul></div>`
    },
    quiz: (b, key) => {
      const picked = state.quiz[key]
      const answered = picked != null
      const mark = i => !answered ? '' : i === b.answer ? '<span class="verdict">✓ Richtige Antwort</span>' : i === picked ? '<span class="verdict">✗ Deine Wahl</span>' : ''
      return `<div class="quiz"><span class="tag">Quiz</span><b>${md(b.q)}</b><div class="opts">${b.options.map((o, i) => `<button type="button" data-quiz="${esc(key)}" data-i="${i}" ${answered ? `aria-pressed="${i === picked}"` : ''} class="${answered && i === b.answer ? 'right' : answered && i === picked ? 'wrong' : ''}">${md(o)}${mark(i)}</button>`).join('')}</div>${answered ? `<p class="why"><strong>${picked === b.answer ? 'Richtig.' : 'Überleg noch mal.'}</strong>${md(b.why)}</p>` : ''}</div>`
    },
    compare: b => `${b.title ? `<p><strong>${md(b.title)}</strong></p>` : ''}<div class="compare">${b.cols.map(c => `<div><h4>${md(c.name)}</h4>${list('ul', c.points)}</div>`).join('')}</div>`,
    xhs: b => `<div class="card xhs"><div class="card-head"><span class="tag">Community</span><b>${md(b.title || 'Erfahrungen aus der Community')}</b></div><div class="card-body">${list('ul', b.items)}${b.note ? `<p class="coach"><b>Aus Trainersicht: </b>${md(b.note)}</p>` : ''}</div></div>`,
    img: b => !b.src ? `<figure class="shot noimg"><figcaption>${md(b.caption)}${b.credit ? `<small>Die Abbildung aus dem Buch fehlt in der Open-Source-Version, siehe ${esc(b.credit)}</small>` : ''}</figcaption></figure>` : `<figure class="shot"><img src="${esc(b.src)}" alt="${esc(plainText(b.caption))}" loading="lazy"><figcaption>${md(b.caption)}${b.credit ? `<small>Abbildung aus ${esc(b.credit)}</small>` : ''}</figcaption></figure>`,
    fig: b => {
      const f = (window.TN_FIGS || {})[b.name]
      const s = f && f()
      return f ? `<figure class="fig${/viewBox="0 0 4\d\d /.test(s) ? ' pic' : ''}">${s}${b.caption ? `<figcaption>${md(b.caption)}</figcaption>` : ''}</figure>` : ''
    },
  }

  // Tactic board: a court from above with numbered steps. Metres; x right, y forward, the net at 0, your side negative.
  const TB = { x: m => 100 + m * 13.2, y: m => 186 - m * 13.2 }
  const tbCourt = () => `<rect width="200" height="372" fill="var(--court-out)"/><rect x="${TB.x(-5.485)}" y="${TB.y(11.885)}" width="${10.97 * 13.2}" height="${23.77 * 13.2}" fill="var(--court)"/><path d="M${TB.x(-5.485)} ${TB.y(11.885)}H${TB.x(5.485)}V${TB.y(-11.885)}H${TB.x(-5.485)}ZM${TB.x(-4.115)} ${TB.y(11.885)}V${TB.y(-11.885)}M${TB.x(4.115)} ${TB.y(11.885)}V${TB.y(-11.885)}M${TB.x(-4.115)} ${TB.y(6.4)}H${TB.x(4.115)}M${TB.x(-4.115)} ${TB.y(-6.4)}H${TB.x(4.115)}M100 ${TB.y(6.4)}V${TB.y(-6.4)}" fill="none" stroke="var(--court-line)" stroke-width="1.600"/><path d="M${TB.x(-6.4)} 186H${TB.x(6.4)}" stroke="#10201C" stroke-width="3"/><path d="M${TB.x(-6.4)} 186H${TB.x(6.4)}" stroke="#fff" stroke-width="1" stroke-dasharray="2 2"/>`
  function tbState(b, i) {
    const pos = Object.assign({}, b.start); let shots = []
    b.steps.forEach((s, k) => { if (k <= i) { Object.assign(pos, s.move || {}); if (k === i) shots = s.ball || [] } })
    return { pos, shots }
  }
  function tbDraw(host, b, i) {
    const { pos, shots } = tbState(b, i), st = b.steps[i]
    host.querySelectorAll('.tb-p').forEach(g => { const p = pos[g.dataset.p]; if (p) g.style.transform = `translate(${TB.x(p[0])}px,${TB.y(p[1])}px)` })
    host.querySelector('.tb-shots').innerHTML = shots.map((s, k) => { const [a, z] = s, x0 = TB.x(a[0]), y0 = TB.y(a[1]), x1 = TB.x(z[0]), y1 = TB.y(z[1]), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, bow = Math.min(16, l * 0.09) * (s[2] === 'lob' ? 2.4 : 1) * (dx > 0 ? 1 : -1), mx = (x0 + x1) / 2 - dy / l * bow, my = (y0 + y1) / 2 + dx / l * bow, a2 = Math.atan2(y1 - my, x1 - mx), d = `M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`; return `<path d="${d}" fill="none" stroke="#10201C" stroke-opacity=".45" stroke-width="4.500"/><path d="${d}" fill="none" stroke="var(--ball)" stroke-width="2.400" ${s[2] === 'alt' ? 'stroke-dasharray="5 4"' : ''}/><path d="M0 0-8-4.500V4.500Z" transform="translate(${x1} ${y1}) rotate(${a2 * 180 / Math.PI})" fill="var(--ball)" stroke="#10201C" stroke-width=".8"/>${s[2] === 'alt' ? '' : `<circle r="4" fill="var(--ball)" stroke="#10201C" stroke-width=".8"><animateMotion dur="${s[2] === 'lob' ? 1.5 : 0.9}s" begin="${k * 0.9}s" repeatCount="1" fill="freeze" path="${d}"/></circle>`}` }).join('')
    host.querySelectorAll('[data-tb]').forEach((x, k) => { if (k === i) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current') })
    host.dataset.at = i; const z = host.querySelector('.tb-zones'); z.innerHTML = (st.zone || []).map(q => `<rect x="${TB.x(Math.min(q[0], q[2]))}" y="${TB.y(Math.max(q[1], q[3]))}" width="${Math.abs(q[2] - q[0]) * 13.2}" height="${Math.abs(q[3] - q[1]) * 13.2}" fill="var(--ball)" fill-opacity=".38"/>`).join('')
  }
  RENDER.board = b => `<div class="tboard" data-board="${esc(JSON.stringify({ start: b.start, steps: b.steps.map(s => ({ move: s.move, ball: s.ball, zone: s.zone })) }))}"><div class="tboard-head"><span class="tag">Taktiktafel</span><b>${md(b.title)}</b></div><div class="tboard-body"><svg class="tb-court" viewBox="0 0 200 372" role="img" aria-label="${esc(b.title)}: Positionen und Ballwege, Draufsicht">${tbCourt()}<g class="tb-zones"></g><g class="tb-shots"></g>${Object.keys(b.start).map(k => `<g class="tb-p" data-p="${esc(k)}"><circle r="10" fill="${/^[AB]/.test(k) ? '#fff' : '#10201C'}" stroke="${/^[AB]/.test(k) ? '#10201C' : '#fff'}" stroke-width="1.500"/><text y="4.500" text-anchor="middle" font-size="12" font-weight="700" fill="${/^[AB]/.test(k) ? '#10201C' : '#fff'}">${esc(k)}</text></g>`).join('')}</svg><div class="tb-steps"><ol>${b.steps.map((s, i) => `<li><button type="button" data-tb="${i}">${md(s.text)}</button></li>`).join('')}</ol><p class="tb-key">${b.note ? md(b.note) + ' ' : ''}Weiße Kreise sind deine Seite, schwarze der Gegner. Tippe auf jeden Schritt, um Positionen und Ballwege zu sehen.</p></div></div></div>`
  // ───────── Brands ─────────
  const CATS = [['racket', 'Schläger'], ['string', 'Saiten'], ['ball', 'Tennisbälle'], ['shoe', 'Tennisschuhe'], ['apparel', 'Kleidung'], ['bag', 'Taschen'], ['grip', 'Griffbänder und Dämpfer'], ['machine', 'Ballmaschinen und Trainingsgeräte'], ['protector', 'Bandagen und Schützer']]
  const CAT = Object.fromEntries(CATS)
  const CAT_ART = { racket: 'model-racket', string: 'model-string-bed', shoe: 'model-shoe', ball: 'model-ball' }
  // Generic pictures of the product type, never a brand's own product or logo.
  function catArt(cat) {
    const p = (window.TN_POSTERS || {})[CAT_ART[cat]], f = (window.TN_FIGS || {})['art-' + cat]
    return p ? `<img src="${p}" alt="" loading="lazy">` : f ? f().replace('role="img"', 'aria-hidden="true"') : icon('tag')
  }
  const isCn = b => /^China/.test(b.country)
  const brandCard = (b, cat) => `<a class="bcard" href="#brand-${b.id}"><span class="brand-art">${catArt(cat && b.cats.includes(cat) ? cat : b.cats[0])}</span><span class="brand-txt"><b>${esc(b.name)}${b.cn ? `<small>${esc(b.cn)}</small>` : ''}</b><i>${esc(b.country)} · ${b.tiers.join(', ')}</i><span>${esc(b.summary)}</span></span></a>`
  RENDER.brands = b => {
    const ls = b.ids ? b.ids.map(id => DB.brands.find(x => x.id === id)).filter(Boolean) : DB.brands.filter(x => x.cats.includes(b.cat))
    return ls.length ? `<section class="brand-strip"><h3>${esc(b.title || CAT[b.cat] + 'Welche Marken gibt es')}</h3><div class="brand-grid">${ls.map(x => brandCard(x, b.cat)).join('')}</div><p class="fine">Alphabetisch sortiert, keine Rangliste. <a href="#sec-brands">Alle Marken ansehen</a></p></section>` : ''
  }
  const renderBlocks = a => a.blocks.map((b, i) => (RENDER[b.type] ? RENDER[b.type](b, a.id + '#' + i) : '')).join('')

  // ───────── Views ─────────
  const V = {}

  V.home = () => {
    const hero = (window.TN_MEDIA || {}).hero || []
    return `<div class="lp lp-only"><h1 class="sr-only">Grundlinie: Tennis von null an lernen</h1><section class="lp-hero${hero.length ? '' : ' plain'}"><div class="lp-slides">${hero.map((h, n) => `<img src="${h.src}" alt="" class="${n ? '' : 'on'}" style="object-position:${h.pos || '50% 50%'}">`).join('')}</div></section></div>`
  }
  V.course = () => {
    const all = DB.levels.flatMap(lessonsOf), doneN = all.filter(a => state.done[a.id]).length
    const passedN = DB.levels.filter(l => levelProgress(l).passed).length, nx = nextLesson()
    const know = [...DB.articles.values()].filter(a => !isCourse(a)).length
    const starts = articlesIn('start').slice(0, 4), qas = DB.community.filter(q => q.heat === 'Hoch').slice(0, 3)
    return `<div class="wrap">
      <h1 class="sr">Kurs in zehn Stufen</h1>
      <div class="court-hero" id="court-hero"><div class="surface" role="group" aria-label="Belag wechseln">${Object.entries(SURFACES).map(([k, s]) => `<button type="button" data-act="surface" data-v="${k}" aria-pressed="${state.surface === k}">${s[0]}</button>`).join('')}</div><p class="surface-note">${SURFACES[state.surface][1]}</p></div>
      <div class="board-row">
        ${nx ? `<a class="resume" href="#a-${nx.a.id}"><small>${doneN ? 'Weiterlernen' : 'Hier starten'} · L${nx.l.n} ${esc(nx.l.name)}</small><strong>${esc(nx.a.title)}</strong><span class="go">Lektion öffnen ${icon('right')}</span></a>` : '<div class="resume"><strong>Alle Lektionen gelernt</strong><small>Geh auf den Platz und hake die Level-Checks ab.</small></div>'}
        <div class="scoreboard"><div><b>${doneN}<small> /${all.length}</small></b><span>Gelernte Lektionen</span></div><div><b>${passedN}<small> /${DB.levels.length}</small></b><span>Bestandene Levels</span></div><div><b>${know}</b><span>Wissensartikel</span></div></div>
      </div>
      <section class="course">
        <div>${BANDS.map(b => { const ls = DB.levels.filter(l => l.n >= b.from && l.n <= b.to); return ls.length ? `<div class="band" style="--band:${b.color}"><h2><i></i>${b.label}</h2><p>${b.desc}</p>${ls.map(l => { const p = levelProgress(l); return `<a class="lv" href="#lv-${l.n}">${plate(l.n)}<div><div class="lv-head"><h3>${esc(l.name)}</h3><span class="num">${esc(l.ntrp || '')}</span>${p.passed ? '<span class="state">Bestanden</span>' : ''}</div><p>${esc(l.goal)}</p><div class="lv-foot"><span>${p.done}/${p.lessons} Lektionen</span><div class="bar"><i style="width:${p.lessons ? Math.round(p.done / p.lessons * 100) : 0}%"></i></div><span>Level-Check ${p.ticks}/${p.total}</span></div></div></a>` }).join('')}</div>` : '' }).join('') || '<div class="empty">Kursinhalte werden geladen.</div>'}
          <p class="fine">Die Farben folgen den vier Stufen der ITF-Lernbälle (Rot, Orange, Grün, Gelb) und zeigen den Schwierigkeitsgrad. Du musst nicht mit diesen Bällen spielen.</p></div>
        <aside class="side-stack">
          <div class="side-card"><h3>Heute auf den Platz?</h3><div class="quick">
            <a href="#tool-warmup">${icon('flame')}Vorher aufwärmen<span>10 Minuten mitmachen</span></a>
            <a href="#tool-plan">${icon('clock')}Was heute üben<span>Nach Zeit geplant</span></a>
            <a href="#tool-packing">${icon('list')}Was mitnehmen<span>Abhaken, dann los</span></a>
            <a href="#motions">${icon('cube')}3D-Bewegungen<span>Drehen und verlangsamen</span></a>
            <a href="#tool-diagnose">${icon('stethoscope')}Warum immer ins Netz?<span>Ursache finden</span></a>
            <a href="#tool-score">${icon('score')}Anzeigetafel<span>Sagt den Stand an</span></a>
          </div></div>
          ${starts.length ? `<div class="side-card"><h3>Pflichtlektüre für Anfänger</h3><div class="mini-list">${starts.map(a => `<a href="#a-${a.id}"><b>${esc(a.title)}</b><span>${esc(a.summary)}</span></a>`).join('')}</div><a class="btn small ghost" href="#sec-start">Alle Einsteigerartikel</a></div>` : ''}
          ${qas.length ? `<div class="side-card"><h3>Das fragen viele</h3><div class="mini-list">${qas.map(q => `<a href="#community" data-act="qa-open" data-id="${q.id}"><b>${esc(q.q)}</b><span>${esc(preview(q.answer, 44))}</span></a>`).join('')}</div></div>` : ''}
        </aside>
      </section>
    </div>`
  }

  // The home court: a real court projected through a camera, a ball that bounces along it under a strobe light, one flash per level.
  function drawCourt() {
    const box = document.getElementById('court-hero'); if (!box) return
    const W = box.clientWidth, H = box.clientHeight, tall = H > W; if (!W) return
    const eye = tall ? [-24, 24, 0] : [-9.5, 9.8, 20.5], aimAt = tall ? [-1.1, 0, 0] : [-1.3, 0.1, 0.9], f = 1.72 // focal length in half-widths
    const n = v => { const l = Math.hypot(...v); return v.map(x => x / l) }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    const F = n(aimAt.map((x, i) => x - eye[i])), Rr = n(cr(F, [0, 1, 0])), U = cr(Rr, F), k = tall ? W * 1.86 : W / 2 * f
    const P = q => { const d = q.map((x, i) => x - eye[i]), z = dt(d, F); return [W / 2 + dt(d, Rr) / z * k, H / 2 - dt(d, U) / z * k, z] }
    const poly = (pts, a) => `<path d="M${pts.map(q => P(q).slice(0, 2).map(v => v.toFixed(1)).join(' ')).join('L')}Z" ${a}/>`
    const line = (x0, z0, x1, z1, w = 0.06) => { const v = x0 === x1; return poly(v ? [[x0 - w, 0, z0], [x0 + w, 0, z0], [x1 + w, 0, z1], [x1 - w, 0, z1]] : [[x0, 0, z0 - w], [x1, 0, z0 - w], [x1, 0, z1 + w], [x0, 0, z1 + w]], 'fill="var(--court-line)"') }
    const X = 11.885, D = 5.485, S = 4.115, V0 = 6.4
    let s = poly([[-X, 0, -D], [X, 0, -D], [X, 0, D], [-X, 0, D]], 'fill="var(--court)"') + [-D, -S, S, D].map(z => line(-X, z, X, z)).join('') + line(-X, -D, -X, D, 0.09) + line(X, -D, X, D, 0.09) + line(-V0, -S, -V0, S) + line(V0, -S, V0, S) + line(-V0, 0, V0, 0)
    // The path: bounces get longer and higher as the levels go up, and the fifth flash clears the net.
    // On a tall screen the ball zigzags from side to side instead, so ten labels fit down a narrow court.
    const xs = tall ? [-11.9, -9.9, -7.5, -4.9, -2.2, 0.9, 3.7, 6.5, 9.4, 12.6] : [-11.9, -9.6, -6.9, -4.3, -1.6, 1.3, 4.1, 7.4, 9.9, 12.4]
    const hops = [[-13.6, -8.3, 1.2], [-8.3, -3, 1.9], [-3, 6, 2.6], [6, 13.8, 2.2]], side = i => (i % 2 ? 1 : -1) * 2.7
    const lane = x => { if (!tall) return 2.4 - 0.15 * (x + 12); const i = Math.max(0, Math.min(8, xs.findIndex((q, k) => k < 9 && x <= xs[k + 1]))), u = Math.max(0, Math.min(1, (x - xs[i]) / (xs[i + 1] - xs[i]))); return side(i) + (side(i + 1) - side(i)) * u }
    const yAt = x => { if (tall) { const i = Math.max(0, Math.min(8, xs.findIndex((q, k) => k < 9 && x <= xs[k + 1]))), u = Math.max(0, Math.min(1, (x - xs[i]) / (xs[i + 1] - xs[i]))); return 0.3 + 1.5 * Math.abs(Math.cos(Math.PI * u)) } const h = hops.find(q => x >= q[0] && x <= q[1]) || hops[3], u = (x - h[0]) / (h[1] - h[0]); return 0.12 + 4 * h[2] * u * (1 - u) }
    let ghosts = '', shadow = ''
    const x0 = tall ? xs[0] : -13.4, dx = tall ? 0.22 : 0.34, x1 = tall ? xs[9] : 13.4; for (let x = x0; x <= x1; x += dx) { const a = P([x, yAt(x), lane(x)]), b = P([x, 0, lane(x)]), r = 0.12 * k / a[2]; ghosts += `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${r.toFixed(1)}" fill="#EAF77A" fill-opacity=".62" class="ghost" style="--i:${Math.round((x - x0) / dx)}"/>`; shadow += `<ellipse cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 0.42).toFixed(1)}" fill="#06130F" fill-opacity=".26"/>` }
    const NT = z => 0.914 + 0.156 * Math.min(1, Math.abs(z) / 6.4) ** 1.4, zs = Array.from({ length: 13 }, (_, i) => -6.4 + i * 1.0667)
    const net = poly([...zs.map(z => [0, NT(z), z]), ...zs.slice().reverse().map(z => [0, 0, z])], 'fill="url(#net)"') + poly([...zs.map(z => [0, NT(z), z]), ...zs.slice().reverse().map(z => [0, NT(z) - 0.09, z])], 'fill="#fff"') + [-6.4, 6.4].map(z => { const a = P([0, 0, z]), b = P([0, 1.12, z]); return `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#10201C" stroke-width="${(0.1 * k / a[2]).toFixed(1)}" stroke-linecap="round"/>` }).join('')
    const before = [], after = []; ghosts.split('/>').filter(Boolean).forEach((g, i) => (x0 + i * dx < 0 ? before : after).push(g + '/>')) // the camera is on the near side of the net
    const old = box.querySelector('svg'); if (old) old.remove(); box.querySelectorAll('.shot').forEach(e => e.remove())
    box.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><pattern id="net" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#0A1814" fill-opacity=".2"/><path d="M0 0H6M0 0V6" stroke="#0A1814" stroke-opacity=".5" stroke-width="1"/></pattern></defs>${s}${shadow}${after.join('')}${net}${before.join('')}</svg>`)
    box._fly = { x0, x1, at: x => { const a = P([x, yAt(x), lane(x)]), b = P([x, 0, lane(x)]); return [a[0], a[1], 0.21 * k / a[2], b[0], b[1]] } }
    const cur = currentLevel()
    box.insertAdjacentHTML('beforeend', DB.levels.map(l => { const x = xs[l.n], q = P([x, yAt(x), lane(x)]), p = levelProgress(l); return `<a class="shot ${cur && cur.n === l.n ? 'current' : ''} ${p.passed ? 'passed' : ''} ${!tall && [2, 4, 6, 8].includes(l.n) ? 'up' : ''}" href="#lv-${l.n}" style="--i:${l.n};left:${q[0].toFixed(1)}px;top:${q[1].toFixed(1)}px">${plate(l.n)}<b>${esc(l.short || l.name)}</b></a>` }).join(''))
  }

  // Every level and every lesson points at the warm-up: readers said they could not find it.
  const warmStrip = t => `<div class="warm-strip">${icon('flame')}<b>${t}</b><span class="sp"><a href="#tool-warmup">10 Minuten mit aufwärmen</a><a href="#sec-warmup">So geht Aufwärmen und Cool-down</a></span></div>`
  V.level = r => {
    const l = levelOf(r.n)
    if (!l) return notFound()
    const p = levelProgress(l), b = bandOf(l.n), key = 'l-' + l.n, on = state.cando[key] || []
    const at = DB.levels.indexOf(l), prev = DB.levels[at - 1], next = DB.levels[at + 1], ms = motionsAt(l.n)
    return `<div class="wrap">
      <a class="back" href="#course">${icon('left')}Kurs</a>
      <header class="level-head">${plate(l.n, 'big')}<div><h1 class="h-display">Level ${l.n} ${esc(l.name)}</h1><p class="lede">${esc(l.goal)}</p></div></header>
      <dl class="facts">
        <div><dt>Entspricht etwa</dt><dd>${esc(l.ntrp)}</dd></div>
        <div><dt>Dauert meist</dt><dd>${esc(l.typicalTime)}</dd></div>
        <div><dt>Platz und Bälle</dt><dd>${esc(l.setup)}</dd></div>
        <div><dt>Häufigste Falle</dt><dd>${esc(l.watchOut)}</dd></div>
      </dl>
      <div class="two-col">
        <section><div class="section-title" style="margin-top:0"><h2>${p.lessons} Lektionen in diesem Level</h2><span class="meta">${p.done} gelernt</span></div>
          ${warmStrip('Immer erst aufwärmen, dann üben')}
          ${ms.length ? `<div class="mo-strip">${ms.map(m => motionCard(m)).join('')}</div>` : ''}
          <div class="lessons">${lessonsOf(l).map((a, i) => `<a class="lesson ${state.done[a.id] ? 'done' : ''}" style="--band:${b.color};--band-ink:${b.ink}" href="#a-${a.id}"><span class="disc">${state.done[a.id] ? '✓' : i + 1}</span><span><b>${esc(a.title)}</b><span>${esc(a.summary)}</span></span><span class="min num">${a.minutes} Min.</span></a>`).join('')}</div>
        </section>
        <section class="panel"><h3>Level-Check</h3><p class="hint">Hake nur ab, was du auf dem Platz wirklich schaffst. Ist alles abgehakt, hast du das Level bestanden.</p>
          <ul class="ticks">${l.canDo.map((t, i) => `<li><label><input type="checkbox" id="cd-${key}-${i}" data-cando="${key}" data-i="${i}" ${on.includes(i) ? 'checked' : ''}><span>${md(t)}</span></label></li>`).join('')}</ul>
          ${p.passed ? `<div class="passed">${icon('check')}Level ${l.n} bestanden${next ? `, weiter geht's mit Level ${next.n}` : ''}</div>` : ''}
        </section>
      </div>
      <nav class="pager">${prev ? `<a href="#lv-${prev.n}"><small>Voriges Level</small><b>L${prev.n} ${esc(prev.name)}</b></a>` : '<span></span>'}${next ? `<a class="next" href="#lv-${next.n}"><small>Nächstes Level</small><b>L${next.n} ${esc(next.name)}</b></a>` : ''}</nav>
    </div>`
  }

  const srcKey = s => s.url || 'Buch:' + s.title
  // printed books have no page to link to, so they show who wrote them instead
  const srcLink = s => s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : `“${esc(s.title)}”${[['Autor', s.author], ['Verlag', s.publisher], ['Jahr', s.year]].map(([k, v]) => v === ': unbekannt' ? k + ': unbekannt' : esc(v)).join(', ')}${s.pages ? ', ' + esc(s.pages) : ''}`
  V.article = r => {
    const a = DB.articles.get(r.id)
    if (!a) return notFound()
    const course = isCourse(a)
    let back, siblings
    if (course) {
      const l = levelOf(a.level)
      back = `<a class="back" href="#lv-${a.level}">${icon('left')}L${a.level}${l ? ' ' + esc(l.name) : ''}</a>`
      siblings = l ? lessonsOf(l) : [a]
    } else {
      const s = SECTION_BY_ID[a.section]
      back = `<a class="back" href="#sec-${a.section}">${icon('left')}${s ? s.name : 'Wissen'}</a>`
      siblings = articlesIn(a.section)
    }
    const i = siblings.findIndex(x => x.id === a.id)
    const prev = siblings[i - 1], next = siblings[i + 1]
    const marked = state.marks.includes(a.id)
    return `<article class="read">
      ${back}
      <header class="article-head">
        <div class="chips">${course ? `<span class="chip num">L${a.level}</span>` : ''}${(a.tags || []).slice(0, 4).map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>
        <h1 class="h-display">${esc(a.title)}</h1>
        <p class="summary">${esc(a.summary)}</p>
        <div class="meta"><span>${a.minutes} Min. Lesezeit</span><span>${a.sources.length} Quellen</span>${state.done[a.id] ? '<span style="color:var(--good);font-weight:700">Gelernt</span>' : ''}</div>
      </header>
      <section class="takeaways"><h2>Das Wichtigste</h2><ul>${a.takeaways.map(t => `<li>${md(t)}</li>`).join('')}</ul></section>
      ${course && state.hand === 'left' ? '<p class="hand-note">Der Text ist für Rechtshänder geschrieben: Vertausche links und rechts. Die 3D-Bewegungen sind schon auf Linkshänder umgestellt.</p>' : ''}
      ${course ? warmStrip('Bevor du das auf dem Platz übst') : ''}
      ${a.section === 'injury' ? '' : motionEmbed(a)}
      <div class="blocks">${renderBlocks(a)}</div>${a.section === 'injury' ? motionEmbed(a) : ''}
      <div class="article-actions">
        <button class="btn ${state.done[a.id] ? '' : 'primary'}" type="button" data-act="done" data-id="${a.id}">${icon('check')}${state.done[a.id] ? 'Gelernt, antippen zum Aufheben' : course ? 'Gelernt, Lektion abhaken' : 'Fertig gelesen'}</button>
        <button class="btn" type="button" data-act="mark" data-id="${a.id}" aria-pressed="${marked}">${icon('mark')}${marked ? 'Gemerkt' : 'Merken'}</button>
      </div>
      ${state.done[a.id] && course ? (next ? `<a class="next-up" href="#a-${next.id}"><small>Nächste Lektion · ${next.minutes} Min.</small><strong>${esc(next.title)}</strong><span class="go">Weiterlernen ${icon('right')}</span></a>` : `<a class="next-up" href="#lv-${a.level}"><small>Alle Lektionen dieses Levels gesehen</small><strong>Mach den Level-Check für Level ${a.level}</strong><span class="go">Level-Check öffnen ${icon('right')}</span></a>`) : ''}
      <details class="sources"><summary>${a.sources.length} Quellen zu diesem Artikel</summary><ol>${a.sources.map(s => `<li>${srcLink(s)} <span class="chip">${esc(s.kind)}</span></li>`).join('')}</ol></details>
      <nav class="pager">${prev ? `<a href="#a-${prev.id}"><small>Zurück</small><b>${esc(prev.title)}</b></a>` : '<span></span>'}${next ? `<a class="next" href="#a-${next.id}"><small>Weiter</small><b>${esc(next.title)}</b></a>` : ''}</nav>
    </article>`
  }

  V.guide = () => `<div class="wrap"><header class="page-head"><h1 class="h-display">Alles außer Schlagen</h1><p class="lede">${SECTIONS.reduce((n, s) => n + articlesIn(s.id).length, 0)} Artikel: Schlägerwahl, Hilfe bei Ellbogenschmerzen, Plätze buchen, Turnieranmeldung. Die Schlagtechnik findest du unter „Kurs“.</p></header>
    <div class="shelves">${window.TN_STARS ? `<a class="shelf" href="#stars">${icon('star')}<div><h3>Stars und Turniere</h3><p>Legenden, Aktive und chinesische Profis, die Grand Slams und die Saison</p><span class="num">${window.TN_STARS.players.length} Stars · ${window.TN_STARS.events.length} Turniere</span></div></a>` : ''}${VENUES.length ? `<a class="shelf" href="#map">${icon('globe')}<div><h3>Weltkarte der Tennisplätze</h3><p>Grand-Slam-Anlagen, öffentliche Plätze in China, der Weg durch die Saison</p><span class="num">${VENUES.length} Orte</span></div></a>` : ''}${SECTIONS.map(s => { const n = articlesIn(s.id).length; return n ? `<a class="shelf" href="#sec-${s.id}">${icon(s.icon)}<div><h3>${s.name}</h3><p>${s.desc}</p><span class="num">${n} Artikel</span></div></a>` : '' }).join('')}</div></div>`

  const articleRow = a => `<a class="row ${state.done[a.id] ? 'done' : ''}" href="#a-${a.id}"><b>${esc(a.title)}</b><p>${esc(a.summary)}</p><div class="meta"><span class="num">${a.minutes} Min.</span></div></a>`

  V.brands = () => {
    const rows = articlesIn('brands'), n = c => DB.brands.filter(b => b.cats.includes(c)).length
    const ls = DB.brands.filter(b => (!ui.brandCat || b.cats.includes(ui.brandCat)) && (!ui.brandTier || b.tiers.includes(ui.brandTier)) && (!ui.brandCn || isCn(b)))
    const chip = (act, v, label, on) => `<button class="chip" type="button" data-act="${act}" data-v="${v}" aria-pressed="${on}">${label}</button>`
    return `<div class="wrap"><a class="back" href="#guide">${icon('left')}Wissen</a><header class="page-head"><h1 class="h-display">Marken und Kauf</h1><p class="lede">Lies zuerst die Ratgeber und klär, was du brauchst, dann such dir eine Marke. Die Marken stehen alphabetisch, ohne Rangfolge, und keine hat dafür bezahlt.</p></header>
      <h2 class="sub-h">Kaufratgeber</h2><div class="rows" style="margin-top:0">${rows.map(articleRow).join('')}</div>
      <h2 class="sub-h" id="brand-dir">Markenverzeichnis · ${DB.brands.length}</h2>
      <div class="filters"><span class="label">Kategorie</span><div class="chips">${chip('brand-cat', '', 'Alle', !ui.brandCat)}${CATS.filter(c => n(c[0])).map(c => chip('brand-cat', c[0], c[1], ui.brandCat === c[0])).join('')}</div></div>
      <div class="filters"><span class="label">Preis</span><div class="chips">${[['', 'Alle'], ['Einstieg', 'Einstieg'], ['Mittelklasse', 'Mittelklasse'], ['Premium', 'Premium']].map(c => chip('brand-tier', c[0], c[1], ui.brandTier === c[0])).join('')}${chip('brand-cn', '1', 'Nur chinesische', ui.brandCn)}</div></div>
      <p class="fine" role="status">${ls.length} Marken</p>
      <div class="brand-grid">${ls.map(b => brandCard(b, ui.brandCat)).join('') || '<div class="empty">Keine Marke passt zu allem. Lockere einen Filter.</div>'}</div></div>`
  }
  V.brand = r => {
    const b = DB.brands.find(x => x.id === r.id)
    if (!b) return notFound()
    const like = DB.brands.filter(x => x !== b && x.cats[0] === b.cats[0] && x.tiers.some(t => b.tiers.includes(t))).slice(0, 4)
    const reads = [...DB.articles.values()].filter(a => a.section === 'brands' && (t => t.includes('#brand-' + b.id + ')') || t.includes('"' + b.id + '"') || (b.name.length > 5 && t.includes(b.name)))(JSON.stringify(a.blocks))).slice(0, 4)
    return `<article class="read"><a class="back" href="#sec-brands">${icon('left')}Marken und Kauf</a>
      <header class="article-head"><div class="chips">${b.tiers.map(t => `<span class="chip">${t}</span>`).join('')}</div><h1 class="h-display">${esc(b.name)}</h1><p class="summary">${b.cn ? esc(b.cn) + '. ' : ''}${esc(b.summary)}</p><div class="meta"><span>${esc(b.country)}</span>${b.founded ? `<span>${esc(b.founded)}</span>` : ''}<span>Stand der Angaben: ${esc(b.checked)}</span></div></header>
      <div class="brand-cats">${b.cats.map(c => `<div><span class="brand-art">${catArt(c)}</span>${CAT[c]}</div>`).join('')}</div><p class="fine">Die Bilder zeigen die Produktart, nicht die echten Artikel dieser Marke.</p>
      <div class="blocks"><h2>Bekannt für</h2>${list('ul', b.knownFor)}
      <h2>Wichtigste Produktlinien</h2><div class="table-wrap"><table><thead><tr><th>Serie</th><th>Was es ist</th><th>Passt zu</th></tr></thead><tbody>${b.lines.map(l => `<tr><td>${md(l.name)}</td><td>${md(l.what)}</td><td>${md(l.level)}</td></tr>`).join('')}</tbody></table></div>
      <div class="compare"><div><h4>Für wen</h4><p>${md(b.fit)}</p></div><div><h4>Vor dem Kauf</h4><p>${md(b.watch)}</p></div></div>
      ${b.price ? `<h2>Ungefähre Preise</h2><p>${md(b.price)}</p>` : ''}<h2>Kaufen in China</h2><p>${md(b.china)}</p>
      <p><a class="btn small" href="${esc(b.site)}" target="_blank" rel="noopener">Zur Marken-Website</a></p>
      ${like.length ? `<section class="brand-strip"><h3>Ähnliche Marken</h3><div class="brand-grid">${like.map(x => brandCard(x)).join('')}</div></section>` : ''}
      ${reads.length ? `<h2>Passende Ratgeber</h2><div class="rows" style="margin-top:0">${reads.map(articleRow).join('')}</div>` : ''}</div>
      <details class="sources"><summary>${b.sources.length} verwendete Quellen</summary><ol>${b.sources.map(s => `<li>${srcLink(s)} <span class="chip">${esc(s.kind)}</span></li>`).join('')}</ol></details></article>`
  }

  V.section = r => {
    if (r.id === 'brands') return V.brands()
    const s = SECTION_BY_ID[r.id]
    if (!s) return notFound()
    const list = articlesIn(r.id)
    return `<div class="wrap"><a class="back" href="#guide">${icon('left')}Wissen</a><header class="page-head"><h1 class="h-display">${s.name}</h1><p class="lede">${s.desc}</p></header>${r.id === 'courts' && VENUES.length ? `<a class="btn" href="#map">Plätze auf der Karte</a>` : ''}${r.id === 'rules' ? `<a class="btn" href="#tool-court">Platzlinien antippen und lernen</a>` : ''}<div class="rows">${list.map(articleRow).join('') || '<div class="empty">Hier gibt es noch nichts.</div>'}</div></div>`
  }

  V.tools = () => {
    const tools = window.TN_TOOLS || []
    return `<div class="wrap"><header class="page-head"><h1 class="h-display">Kleine Helfer für den Platz</h1><p class="lede">Punkte zählen, Training planen, Schläger wählen, Flugkurven testen, Fehlerursachen finden. Schläger- und Härte-Ergebnisse sind nur ein Startpunkt; entscheidend ist dein Gefühl beim Testen.</p></header>
      <div class="shelves">${tools.map(t => `<a class="shelf" href="#tool-${t.id}">${icon(t.icon)}<div><h3>${t.name}</h3><p>${t.desc}</p></div></a>`).join('')}
        <a class="shelf" href="#drills">${icon('target')}<div><h3>Übungssammlung</h3><p>Alle Übungen aus dem Kurs, filterbar nach Level und Spielpartner</p></div></a>
      </div></div>`
  }

  V.tool = r => {
    const t = (window.TN_TOOLS || []).find(x => x.id === r.id)
    if (!t) return notFound()
    return `<div class="wrap"><a class="back" href="#tools">${icon('left')}Tools</a><header class="page-head"><h1 class="h-display">${t.name}</h1><p class="lede">${t.desc}</p></header><div id="tool-root">${t.render(toolCtx())}</div></div>`
  }
  const toolCtx = () => ({ DB, state, save, esc, md, icon, plate, levelProgress, isCourse, WITH, RENDER, rerender: () => render(true) })

  V.drills = () => {
    const rows = []
    for (const a of DB.articles.values()) if (isCourse(a) || a.section === 'practice') a.blocks.forEach(b => { if (b.type === 'drill') rows.push({ a, b }) })
    const pick = BANDS.find(b => b.label === ui.drillLv)
    const shown = rows.filter(x => (!pick || (x.a.level >= pick.from && x.a.level <= pick.to && x.a.level != null)) && (!ui.drillWith || (x.b.with || []).includes(ui.drillWith))).sort((x, y) => (x.a.level == null ? 99 : x.a.level) - (y.a.level == null ? 99 : y.a.level))
    const chip = (act, v, n, on) => `<button class="chip" type="button" data-act="${act}" data-v="${v}" aria-pressed="${on}">${n}</button>`
    return `<div class="wrap"><a class="back" href="#tools">${icon('left')}Tools</a><header class="page-head"><h1 class="h-display">Übungssammlung</h1><p class="lede">${rows.length} Übungen aus dem Kurs und aus „Alleine üben“. Such dir vor dem Spielen zwei oder drei aus, so kommst du schneller voran als mit bloßem Einspielen.</p></header>
      <div class="filters"><span class="label">Stufe</span><div class="chips">${['Alle', ...BANDS.map(b => b.label)].map(x => chip('drill-lv', x, x, ui.drillLv === x)).join('')}</div></div>
      <div class="filters"><span class="label">Bedingungen</span><div class="chips">${chip('drill-with', '', 'Egal', !ui.drillWith)}${Object.entries(WITH).map(([k, n]) => chip('drill-with', k, n, ui.drillWith === k)).join('')}</div></div>
      <p class="fine" role="status">${shown.length} Übungen</p>
      <div class="rows" style="margin-top:8px">${shown.map(x => `<div>${RENDER.drill(x.b)}<p class="meta" style="margin-top:6px">${x.a.level != null ? `<span class="chip num">L${x.a.level}</span>` : ''}<a href="#a-${x.a.id}">Aus: ${esc(x.a.title)}</a></p></div>`).join('') || '<div class="empty">Keine Übung passt zu beidem. Lockere einen Filter.</div>'}</div></div>`
  }

  V.community = () => {
    const topics = ['Alle', ...new Set(DB.community.map(q => q.topic))]
    const shown = DB.community.filter(q => ui.qaTopic === 'Alle' || q.topic === ui.qaTopic)
    return `<div class="wrap"><header class="page-head"><h1 class="h-display">Was Spieler am häufigsten fragen</h1><p class="lede">${DB.community.length} Fragen aus ${[...new Set(DB.community.map(c => c.source))].map(x => x === 'Forum' ? 'Tennisforen und Community-Beiträgen' : x).join(', ')}. Erst die verbreitete Meinung unter Spielern, dann die Trainersicht; wo man sich uneinig ist, steht es offen da.</p>
      <div class="chips" style="margin-top:14px"><a class="btn small" href="#glossary">${icon('book')}Tennis-Jargon-Lexikon (${DB.glossary.length} Einträge)</a></div></header>
      <div class="filters"><span class="label">Thema</span><div class="chips">${topics.map(t => `<button class="chip" type="button" data-act="qa-topic" data-v="${esc(t)}" aria-pressed="${ui.qaTopic === t}">${esc(t)}</button>`).join('')}</div></div>
      <div class="qa-list">${shown.map(qaCard).join('') || '<div class="empty">Die Community-Fragen werden gerade zusammengestellt.</div>'}</div></div>`
  }
  const qaCard = q => `<div class="qa" id="qa-${q.id}"><div class="chips"><span class="chip xhs">${esc(q.source === 'Forum' ? 'Foren und Community' : q.source)}</span><span class="chip">${esc(q.topic)}</span>${q.heat === 'Hoch' ? '<span class="chip">Oft gefragt</span>' : ''}</div><h3>${esc(q.q)}</h3><p>${md(q.answer)}</p>${q.coach ? `<p class="coach"><b>Aus Trainersicht: </b>${md(q.coach)}</p>` : ''}</div>`

  V.glossary = () => {
    const cats = ['Alle', 'Technik', 'Taktik', 'Regeln', 'Ausrüstung', 'Plätze', 'Körper', 'Kultur', 'Nur Jargon']
    const q = ui.glossQ.trim().toLowerCase()
    const shown = DB.glossary.filter(t => (ui.glossCat === 'Alle' || (ui.glossCat === 'Nur Jargon' ? t.xhs : t.cat === ui.glossCat)) && (!q || [t.term, t.en, t.def, ...(t.aka || [])].join(' ').toLowerCase().includes(q)))
    return `<div class="wrap"><a class="back" href="#community">${icon('left')}Community</a><header class="page-head"><h1 class="h-display">Tennis-Jargon-Lexikon</h1><p class="lede">${DB.glossary.length} Einträge: Begriffe von Trainern und Spielern, chinesisch und englisch.</p></header>
      <div class="filters"><div class="search" style="max-width:280px"><label class="sr" for="gloss-q">Begriffe suchen</label>${icon('search')}<input id="gloss-q" type="search" placeholder="Begriff suchen, z. B. AO" value="${esc(ui.glossQ)}" data-input="gloss"></div><div class="chips">${cats.map(c => `<button class="chip" type="button" data-act="gloss-cat" data-v="${c}" aria-pressed="${ui.glossCat === c}">${c}</button>`).join('')}</div></div>
      <div class="terms" id="terms">${termCards(shown)}</div></div>`
  }
  const termCards = arr => arr.map(t => `<div class="term"><h3>${esc(t.term)}</h3>${t.en ? `<span class="en">${esc(t.en)}</span>` : ''}<p>${md(t.def)}</p><div class="chips"><span class="chip">${esc(t.cat)}</span>${t.xhs ? '<span class="chip xhs">Jargon</span>' : ''}${(t.aka || []).map(x => `<span class="chip">Auch: ${esc(x)}</span>`).join('')}</div></div>`).join('') || '<div class="empty">Begriff nicht gefunden.</div>'

  V.me = () => {
    const all = DB.levels.flatMap(lessonsOf), done = all.filter(a => state.done[a.id]).length, passed = DB.levels.filter(l => levelProgress(l).passed).length
    const marks = state.marks.map(id => DB.articles.get(id)).filter(Boolean)
    const srcN = new Set([...DB.articles.values()].flatMap(a => a.sources.map(srcKey))).size
    return `<div class="wrap"><header class="page-head"><h1 class="h-display">Dein Fortschritt</h1><p class="lede">Fortschritt und Gemerktes liegen im Browser dieses Geräts. Beim Gerätewechsel oder Löschen der Browserdaten sind sie weg.</p></header>
      <div class="panel" style="margin-top:22px"><div class="meta" style="margin-bottom:8px"><span>${done}/${all.length} Lektionen gelernt</span><span>${passed}/${DB.levels.length} Levels bestanden</span></div><div class="bar"><i style="width:${all.length ? Math.round(done / all.length * 100) : 0}%"></i></div></div>
      <div class="section-title"><h2>Gemerkt</h2></div>
      <div class="rows" style="margin-top:0">${marks.map(articleRow).join('') || '<div class="empty">Noch nichts gemerkt. Tippe beim Lesen auf „Merken“, dann erscheint der Artikel hier.</div>'}</div>
      <div class="section-title"><h2>Anzeige</h2></div>
      <div class="panel"><div class="filters" style="margin:0"><span class="label">Design</span><div class="chips">${[['light', 'Tag'], ['dark', 'Flutlicht']].map(([v, n]) => `<button class="chip" type="button" data-act="theme" data-v="${v}" aria-pressed="${(state.theme === 'dark' ? 'dark' : 'light') === v}">${n}</button>`).join('')}</div></div>
        <div class="filters"><span class="label">Schriftgröße</span><div class="chips">${[['m', 'Standard'], ['l', 'Groß'], ['xl', 'Sehr groß']].map(([v, n]) => `<button class="chip" type="button" data-act="fs" data-v="${v}" aria-pressed="${(state.fs || 'm') === v}">${n}</button>`).join('')}</div></div>
        <div class="filters"><span class="label">Platz</span><div class="chips">${Object.entries(SURFACES).map(([k, s]) => `<button class="chip" type="button" data-act="surface" data-v="${k}" aria-pressed="${state.surface === k}">${s[0]}</button>`).join('')}</div></div></div>
      <div class="section-title"><h2>Über die Inhalte</h2></div>
      <div class="panel" style="display:grid;gap:10px"><p>Alle Inhalte stammen aus vielen Recherchen: begutachtete Studien aus Sportmedizin und Biomechanik, Lehrmaterial und Regeln der ITF und nationaler Verbände, Tennismagazine und Materialtests, über ein Dutzend chinesische Tennislehrbücher, internationale Foren und Erfahrungen aus chinesischen Communitys wie Xiaohongshu. Bisher zitiert: <strong class="num">${srcN}</strong> Quellen, am Ende jedes Artikels aufklappbar.</p>
        <p class="disclaimer">Die Inhalte dienen zum Lernen und ersetzen weder Training vor Ort noch eine ärztliche Diagnose. Bist du nach einer Verletzung unsicher, geh ins Krankenhaus. Bei Herzerkrankung, Bluthochdruck oder langer Sportpause frag vor dem Start eine Ärztin oder einen Arzt.</p>
        <div class="chips"><a class="btn small" href="#sources">Alle Quellen ansehen</a></div></div>
      <div class="section-title"><h2>Zurücksetzen</h2></div>
      <div class="panel"><button class="btn" type="button" data-act="reset-ask">Fortschritt und Gemerktes löschen</button>${ui.confirmReset ? `<div class="confirm"><b>Wirklich alles löschen? Gelernte Lektionen, Level-Check-Haken, Quiz, Checklisten und Gemerktes werden unwiderruflich gelöscht. Notfallkarte und Tennistagebuch bleiben.</b><div class="chips"><button class="btn small" type="button" data-act="reset-do" style="background:var(--danger);border-color:var(--danger);color:var(--on-danger)">Ja, löschen</button><button class="btn small" type="button" data-act="reset-cancel">Lieber nicht</button></div></div>` : ''}</div>
    </div>`
  }

  V.sources = () => {
    const by = new Map()
    for (const a of DB.articles.values()) for (const s of a.sources) { if (!by.has(srcKey(s))) by.set(srcKey(s), s) }
    const kinds = ['Studie', 'Offiziell', 'Buch', 'Magazin', 'Forum', 'Video', 'Xiaohongshu', 'Medien']
    return `<div class="wrap"><a class="back" href="#me">${icon('left')}Ich</a><header class="page-head"><h1 class="h-display">Alle Quellen</h1><p class="lede">Insgesamt ${by.size}, nach Art gruppiert. Links öffnen in einem neuen Fenster.</p></header>
      ${kinds.map(k => { const arr = [...by.values()].filter(s => s.kind === k); return arr.length ? `<div class="hit-group"><h2>${k} · ${arr.length}</h2><div class="panel"><ol style="margin:0;padding-left:1.4em">${arr.map(s => `<li style="overflow-wrap:anywhere">${srcLink(s)}</li>`).join('')}</ol></div></div>` : '' }).join('')}</div>`
  }

  V.sos = () => {
    const S = window.TN_SOS
    if (!S) return `<div class="wrap"><div class="empty">Die Erste-Hilfe-Übersicht wird gerade zusammengestellt.</div></div>`
    const card = state.tools.card || {}
    const rows = [['desk', 'Telefon der Anlage'], ['aed', 'Nächster AED'], ['hospital', 'Nächstes Krankenhaus'], ['contact', 'Notfallkontakt'], ['medical', 'Allergien, Vorerkrankungen, Medikamente']].filter(r => (card[r[0]] || '').trim())
    const mine = rows.length
      ? `<section class="panel" style="margin-top:14px"><h3>Meine Notfallkarte${card.court ? ` · ${esc(card.court)}` : ''}</h3><dl class="facts" style="margin:10px 0 0">${rows.map(r => `<div><dt>${r[1]}</dt><dd>${esc(card[r[0]])}</dd></div>`).join('')}</dl><div class="chips" style="margin-top:12px"><a class="btn small" href="#tool-card">Ändern</a></div></section>`
      : `<section class="panel" style="margin-top:14px"><h3>Noch keine Notfallkarte</h3><p class="hint">Notiere vorab die genaue Adresse deiner Anlage, den AED-Standort und einen Notfallkontakt, damit du im Ernstfall nicht suchen musst.</p><a class="btn small" href="#tool-card">Jetzt ausfüllen</a></section>`
    return `<div class="wrap"><div class="sos-head"><h1 class="h-display">${S.title}</h1><p>${S.lead}</p><p style="margin-top:12px"><a class="btn" href="tel:120" style="background:#fff;color:#8E1420;border-color:#fff">120 anrufen (in China)</a></p></div>
      ${mine}
      <div class="sos-grid">${S.cards.map(c => `<section class="panel"><h3>${esc(c.title)}</h3>${c.steps ? `<ol class="steps" style="margin-top:10px">${c.steps.map(s => `<li><b>${md(s[0])}</b><span>${md(s[1])}</span></li>`).join('')}</ol>` : ''}${c.items ? `<ul style="margin:8px 0 0;padding-left:1.3em">${c.items.map(x => `<li>${md(x)}</li>`).join('')}</ul>` : ''}${c.note ? `<p class="disclaimer" style="margin-top:10px">${md(c.note)}</p>` : ''}</section>`).join('')}</div>
      <p class="disclaimer" style="margin-top:18px">${S.foot}</p></div>`
  }

  // Search
  let INDEX = null
  function buildIndex() {
    INDEX = [...DB.articles.values()].map(a => {
      const parts = []
      // Index what a reader sees: skip block type names, ids and figure names, and drop the inline markup.
      const plain = s => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\(((?:https?:\/\/|#)[^\s)]+)\)/g, '$1')
      const walk = v => {
        if (typeof v === 'string') parts.push(plain(v))
        else if (Array.isArray(v)) v.forEach(walk)
        else if (v && typeof v === 'object') for (const k of Object.keys(v)) { if (k === 'type' || k === 'id' || k === 'src' || (k === 'name' && v.type === 'fig')) continue; walk(v[k]) }
      }
      walk(a.blocks); walk(a.takeaways)
      return { a, title: a.title.toLowerCase(), tags: (a.tags || []).join(' ').toLowerCase(), summary: a.summary.toLowerCase(), body: parts.join(' ').toLowerCase(), raw: parts.join(' ') }
    })
  }
  // One pass over the raw text, so a term can never match inside the markup or entities added for an earlier term.
  const hi = (text, terms) => {
    // Longest first, so a term that is a prefix of another does not cut the longer one short.
    const ws = terms.filter(Boolean).sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    if (!ws.length) return esc(text)
    return String(text).split(new RegExp(`(${ws.join('|')})`, 'gi')).map((p, i) => (i % 2 ? `<mark>${esc(p)}</mark>` : esc(p))).join('')
  }
  V.search = () => {
    const q = ui.query.trim().toLowerCase()
    if (!q) return `<div class="wrap"><header class="page-head"><h1 class="h-display">Suche</h1><p class="lede">Gib oben ins Suchfeld ein Stichwort ein, z. B. „Ballwurf“, „Tennisarm“, „Bespannungshärte“, „Tiebreak“.</p></header></div>`
    if (!INDEX) buildIndex()
    const terms = q.split(/\s+/).filter(Boolean)
    const hits = []
    for (const e of INDEX) {
      let score = 0, ok = true
      for (const w of terms) {
        const s = (e.title.includes(w) ? 10 : 0) + (e.tags.includes(w) ? 6 : 0) + (e.summary.includes(w) ? 4 : 0) + Math.min(5, e.body.split(w).length - 1)
        if (!s) { ok = false; break }
        score += s
      }
      if (ok) hits.push({ e, score })
    }
    hits.sort((x, y) => y.score - x.score)
    const snippet = e => { const i = e.body.indexOf(terms[0]); if (i < 0) return esc(e.a.summary); const s = Math.max(0, i - 28); return (s ? '…' : '') + hi(e.raw.slice(s, i + 64), terms) + '…' }
    const match = (s) => terms.every(w => s.toLowerCase().includes(w))
    const rz = VENUES.filter(q => match([q.cn, q.name, q.city, q.event, q.summary, ...(q.highlights || [])].join(' '))).sort((x, y) => match(y.cn + y.name) - match(x.cn + x.name))
    const br = DB.brands.filter(b => match([b.name, b.cn, b.summary, b.country, ...b.knownFor, ...b.lines.map(l => l.name), ...b.cats.map(c => CAT[c])].join(' '))).sort((x, y) => match(y.name + (y.cn || '')) - match(x.name + (x.cn || '')))
    const gl = DB.glossary.filter(t => match([t.term, t.en || '', t.def, ...(t.aka || [])].join(' ')))
    const qa = DB.community.filter(x => match(x.q + ' ' + x.answer + ' ' + (x.coach || '')))
    const dg = DB.diagnoses.filter(x => match([x.name, x.en || '', x.cause, ...x.symptoms].join(' ')))
    const mo = [...MOTIONS, ...MODELS].filter(x => match([x.title, x.summary, x.wrong ? x.wrong.title : ''].join(' ')))
    const total = hits.length + gl.length + qa.length + dg.length + mo.length + br.length + rz.length
    const more = (n, cap) => (n > cap ? `<p class="disclaimer" style="margin-top:10px">${n} Treffer, die ersten ${cap} werden angezeigt. Ein weiteres Stichwort grenzt die Suche ein.</p>` : '')
    return `<div class="wrap"><header class="page-head"><h1 class="h-display">„${esc(ui.query.trim())}“</h1><p class="lede">${total} Treffer</p></header>
      ${total ? '' : '<div class="empty" style="margin-top:20px">Nichts gefunden. Probier einen kürzeren Begriff, z. B. „Ballwurf“ statt „Ballwurf beim Aufschlag richtig machen“.</div>'}
      ${mo.length ? `<div class="hit-group"><h2>3D-Bewegungen · ${mo.length}</h2><div class="mo-grid">${mo.slice(0, 8).map(m => motionCard(m, MODELS.includes(m))).join('')}</div>${more(mo.length, 8)}</div>` : ''}
      ${hits.length ? `<div class="hit-group"><h2>Lektionen und Artikel · ${hits.length}</h2><div class="rows" style="margin-top:0">${hits.slice(0, 40).map(({ e }) => `<a class="row" href="#a-${e.a.id}"><b>${hi(e.a.title, terms)}</b><p>${snippet(e)}</p><div class="meta">${isCourse(e.a) ? `<span class="chip num">L${e.a.level}</span>` : ''}</div></a>`).join('')}</div>${more(hits.length, 40)}</div>` : ''}
      ${gl.length ? `<div class="hit-group"><h2>Begriffe · ${gl.length}</h2><div class="terms" style="margin-top:0">${termCards(gl.slice(0, 12))}</div>${more(gl.length, 12)}</div>` : ''}
      ${rz.length ? `<div class="hit-group"><h2>Plätze · ${rz.length}</h2><div class="rows" style="margin-top:0">${rz.slice(0, 6).map(venueRow).join('')}</div></div>` : ''}
      ${br.length ? `<div class="hit-group"><h2>Marken · ${br.length}</h2><div class="brand-grid">${br.slice(0, 6).map(b => brandCard(b)).join('')}</div></div>` : ''}
      ${dg.length ? `<div class="hit-group"><h2>Schlagdiagnose · ${dg.length}</h2><div class="rows" style="margin-top:0">${dg.slice(0, 8).map(x => `<a class="row" href="#tool-diagnose" data-act="diag-open" data-id="${x.id}"><b>${esc(x.name)}</b><p>${esc(x.symptoms[0])}</p><div class="meta"><span class="chip">${esc(x.levels)}</span></div></a>`).join('')}</div>${more(dg.length, 8)}</div>` : ''}
      ${qa.length ? `<div class="hit-group"><h2>Community · ${qa.length}</h2><div class="qa-list" style="margin-top:0">${qa.slice(0, 10).map(qaCard).join('')}</div>${more(qa.length, 10)}</div>` : ''}
    </div>`
  }

  // ───────── 3D motions and gear models ─────────
  const MOTIONS = window.TN_MOTIONS || [], MODELS = window.TN_MODELS || [], POSTERS = window.TN_POSTERS || {}
  const GROUPS = [['warmup', 'Aufwärmen und Cool-down'], ['basics', 'Grundstellung und Beinarbeit'], ['forehand', 'Vorhand'], ['backhand', 'Rückhand'], ['serve', 'Aufschlag'], ['net', 'Netz und Schmetterball'], ['drill', 'Übungsdemos'], ['body', 'Aufwärmen und Schutz']]
  const byGroup = GROUPS.flatMap(g => MOTIONS.filter(m => m.group === g[0]).sort((a, b) => (a.level == null ? 99 : a.level) - (b.level == null ? 99 : b.level)))
  const motionsFor = id => MOTIONS.filter(m => (m.lessons || []).includes(id)).sort((a, b) => a.lessons.indexOf(id) - b.lessons.indexOf(id)) // the motion a lesson is mainly about comes first
  const modelsFor = id => MODELS.filter(m => (m.lessons || []).includes(id))
  const motionsAt = n => byGroup.filter(m => m.level === n && m.group !== 'body')
  const motionHost = (kind, ids) => `<div class="mo-host" data-mo-host="${kind}:${ids.join(',')}"></div>`
  const motionEmbed = a => {
    const ms = motionsFor(a.id), gs = modelsFor(a.id)
    if (!ms.length && !gs.length) return ''
    return `<section class="mo-embed"><h2>3D ${ms.length ? 'Bewegungsdemo' : 'Materialmodelle'}</h2>${ms.length ? motionHost('motion', ms.map(m => m.id)) : ''}${gs.map(g => `<h3>${esc(g.title)}</h3>${motionHost('model', [g.id])}`).join('')}</section>`
  }
  const motionCard = (m, model) => `<a class="mo-card" href="#${model ? 'model' : 'motion'}-${m.id}">${POSTERS[m.id] ? `<img src="${POSTERS[m.id]}" alt="" width="288" height="200" loading="lazy">` : `<span class="mo-ph">${icon('cube')}</span>`}<b>${esc(m.title)}</b><span>${esc(m.summary)}</span></a>`
  V.motions = () => `<div class="wrap"><header class="page-head"><h1 class="h-display">Drehen und verlangsamen</h1><p class="lede">${MOTIONS.length} Bewegungen. Zieh zum Drehen, verlangsame sie oder geh Schritt für Schritt; bei den meisten kannst du zum Vergleich einen typischen Fehler einblenden. Das gelbe Band ist der Weg des Schlägerkopfs. Winkel und Timing folgen Biomechanik-Quellen; es sind Darstellungen, kein Motion-Capture echter Spieler.</p></header>
      ${GROUPS.map(([g, n]) => { const ms = byGroup.filter(m => m.group === g); return ms.length ? `<section class="mo-level"><h2>${n}</h2><div class="mo-grid">${ms.map(m => motionCard(m)).join('')}</div></section>` : '' }).join('')}
      ${MODELS.length ? `<section class="mo-level"><h2>Materialmodelle</h2><div class="mo-grid">${MODELS.map(m => motionCard(m, true)).join('')}</div></section>` : ''}</div>`
  const relatedLessons = m => { const ls = (m.lessons || []).map(id => DB.articles.get(id)).filter(Boolean); return ls.length ? `<div class="section-title"><h2>Passende Lektionen und Artikel</h2></div><div class="rows" style="margin-top:0">${ls.map(articleRow).join('')}</div>` : '' }
  V.motion = r => {
    const m = MOTIONS.find(x => x.id === r.id)
    if (!m) return notFound()
    const i = byGroup.indexOf(m), prev = byGroup[i - 1], next = byGroup[i + 1]
    return `<div class="read mo-page"><a class="back" href="#motions">${icon('left')}3D-Bewegungen</a><header class="article-head"><div class="chips"><span class="chip">${(GROUPS.find(g => g[0] === m.group) || [])[1]}</span>${m.level != null ? `<a class="chip num" href="#lv-${m.level}">L${m.level}</a>` : ''}</div><h1 class="h-display">${esc(m.title)}</h1></header>
      ${motionHost('motion', [m.id])}${relatedLessons(m)}
      <nav class="pager">${prev ? `<a href="#motion-${prev.id}"><small>Vorige Bewegung</small><b>${esc(prev.title)}</b></a>` : '<span></span>'}${next ? `<a class="next" href="#motion-${next.id}"><small>Nächste Bewegung</small><b>${esc(next.title)}</b></a>` : ''}</nav></div>`
  }
  V.model = r => {
    const m = MODELS.find(x => x.id === r.id)
    if (!m) return notFound()
    return `<div class="read mo-page"><a class="back" href="#motions">${icon('left')}3D-Bewegungen</a><header class="article-head"><div class="chips"><span class="chip">Materialmodell</span></div><h1 class="h-display">${esc(m.title)}</h1></header>${motionHost('model', [m.id])}${relatedLessons(m)}</div>`
  }
  // Redrawing a page keeps players that are still on it, so ticking a box does not restart the animation.
  function mountMotions(kept) {
    view.querySelectorAll('[data-mo-host]').forEach(h => {
      const k = h.dataset.moHost, old = kept.get(k)
      if (old) { h.replaceWith(old); kept.delete(k); return }
      const [kind, ids] = k.split(':')
      if (kind === 'world') { h._mo = MAPV.mountWorld(h, ui.mapKind); return }
      if (window.TN_VIEW) h._mo = kind === 'model' ? window.TN_VIEW.mountModel(h, ids) : window.TN_VIEW.mount(h, ids.split(','), { left: state.hand === 'left' })
    })
    kept.forEach(h => { if (h._mo) h._mo.dispose() })
    view.querySelectorAll('[data-board]').forEach(h => tbDraw(h, JSON.parse(h.dataset.board), 0))
  }

  // ───────── Venue map ─────────
  const VENUES = (window.TN_MAPS || {}).venues || [], MAPV = window.TN_MAP_VIEW
  const SURF = { hard: 'Hartplatz', clay: 'Sand', grass: 'Rasen', carpet: 'Teppich', mixed: 'Verschiedene Beläge' }
  const venueRow = r => `<a class="row" href="#venue-${r.id}"><b>${esc(r.cn)}${r.name ? ` <span class="en">${esc(r.name)}</span>` : ''}</b><p>${esc(r.summary || '')}</p><div class="meta"><span class="chip">${esc(r.city)}</span>${r.when ? `<span class="chip">${esc(r.when)}</span>` : ''}${r.surface ? `<span class="chip">${SURF[r.surface]}</span>` : ''}</div></a>`
  V.map = () => {
    if (!VENUES.length || !MAPV) return notFound()
    const g = ui.mapKind, ls = VENUES.filter(r => MAPV.inKind(r, g))
    return `<div class="wrap"><header class="page-head"><h1 class="h-display">Tennisplätze der Welt</h1><p class="lede">${VENUES.length} Orte: Anlagen der Grand Slams und wichtiger Turniere, buchbare öffentliche Plätze in China und einige bekannte Akademien. Tippe einen an: Belag, Anfahrt und ob man dort spielen darf.</p></header>
      <div class="chips map-regions" role="group" aria-label="Nach Art filtern">${MAPV.KINDS.map(([v, n]) => `<button type="button" class="chip" data-act="map-kind" data-v="${v}" aria-pressed="${v === g}">${n} <span class="num">${VENUES.filter(r => MAPV.inKind(r, v)).length}</span></button>`).join('')}</div>
      <div data-mo-host="world:"></div>
      <p class="fine">Bei dicht liegenden Punkten wird zuerst gezoomt. Die Landumrisse stammen von Natural Earth; gezeigt wird nur Land, ohne Staatsgrenzen. Die Orte sind eine Auswahl, nicht vollständig und keine Rangliste.</p>
      <div class="rows map-rows">${ls.map(venueRow).join('')}</div></div>`
  }
  V.venue = r => {
    const s = VENUES.find(x => x.id === r.id)
    if (!s || !MAPV) return notFound()
    const km = (a, b) => { const k = Math.PI / 180, x = (a.lon - b.lon) * k * Math.cos((a.lat + b.lat) / 2 * k), y = (a.lat - b.lat) * k; return Math.hypot(x, y) * 6371 }
    const near = VENUES.filter(x => x !== s).map(x => [km(s, x), x]).sort((a, b) => a[0] - b[0]).slice(0, 3), art = s.article && DB.articles.get(s.article)
    const facts = [s.surface ? ['Plätze', SURF[s.surface] + (s.surfaceNote ? ', ' + s.surfaceNote : '')] : null, s.courts ? ['Anzahl Plätze', s.courts] : null, s.when ? ['Turniertermin', s.when] : null, s.event ? ['Wichtigste Turniere', s.event] : null, s.seats ? ['Plätze im Center Court', s.seats] : null].filter(Boolean)
    const ext = (u, t, cls) => `<a class="btn ${cls}" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`
    return `<article class="read venue"><a class="back" href="#map">${icon('left')}Platzkarte</a>
      <header class="article-head"><div class="chips"><span class="chip">${esc(s.city)}</span><span class="chip">${(MAPV.KINDS.find(k => k[0] === s.kind) || [])[1] || ''}</span></div><h1 class="h-display">${esc(s.cn)}</h1>${s.name ? `<p class="en">${esc(s.name)}</p>` : ''}${s.summary ? `<p class="lede">${esc(s.summary)}</p>` : ''}</header>
      <figure class="fig venue-court">${MAPV.courtPicture(s.surface)}<figcaption>${s.surface ? SURF[s.surface] + 'Schemabild eines Platzes, keine Ansicht dieser Anlage' : 'Platzschema'}</figcaption></figure>
      ${facts.length ? `<dl class="facts">${facts.map(f => `<div><dt>${f[0]}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>` : ''}
      <div class="prose">${s.highlights ? `<h2>Besonderheiten</h2><ul>${s.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}${[['play', 'Kann man hier spielen?'], ['get', 'Anfahrt'], ['watch', 'Vor dem Besuch']].filter(q => s[q[0]]).map(q => `<h2>${q[1]}</h2><p>${esc(s[q[0]])}</p>`).join('')}</div>
      <div class="venue-links">${s.site ? ext(s.site, 'Offizielle Website öffnen', '') : ''}</div>
      ${art ? `<div class="section-title"><h2>Passende Artikel</h2></div><div class="rows" style="margin-top:0">${articleRow(art)}</div>` : ''}
      <div class="section-title"><h2>Plätze in der Nähe</h2></div><div class="rows" style="margin-top:0">${near.map(q => venueRow(q[1])).join('')}</div>
      ${s.sources ? `<details class="sources"><summary>Quellen · geprüft ${esc(s.checked || '')}</summary><ul>${s.sources.map(q => `<li><a href="${esc(q.kind === 'Karte' ? `https://www.openstreetmap.org/?mlat=${s.lat}&mlon=${s.lon}#map=16/${s.lat}/${s.lon}` : q.url)}" target="_blank" rel="noopener">${esc(q.title)}</a> (${esc(q.kind || '')})</li>`).join('')}</ul></details>` : ''}</article>`
  }

  const starCtx = () => ({ esc, icon, md, articleExists: id => DB.articles.has(id), motionExists: id => (window.TN_MOTIONS || []).some(m => m.id === id) })
  V.stars = V.star = V.event = r => (window.TN_STARS && window.TN_STARS.render(r, starCtx())) || notFound()
  const notFound = () => `<div class="wrap"><div class="empty">Seite nicht gefunden. <a href="#course">Zurück zum Kurs</a></div></div>`

  // ───────── Router ─────────
  function parseRoute() {
    let h = ''
    try { h = decodeURIComponent(location.hash.replace(/^#/, '')) } catch (e) { h = '' }
    let m
    if ((m = h.match(/^lv-(\d)$/))) return { name: 'level', n: +m[1] }
    if (h.startsWith('a-')) return { name: 'article', id: h.slice(2) }
    if (h.startsWith('brand-')) return { name: 'brand', id: h.slice(6) }
    if (h.startsWith('venue-')) return { name: 'venue', id: h.slice(6) }
    if (h.startsWith('sec-')) return { name: 'section', id: h.slice(4) }
    if (h.startsWith('tool-')) return { name: 'tool', id: h.slice(5) }
    if (h.startsWith('motion-')) return { name: 'motion', id: h.slice(7) }
    if (h.startsWith('model-')) return { name: 'model', id: h.slice(6) }
    if (h.startsWith('star-')) return { name: 'star', id: h.slice(5) }
    if (h.startsWith('event-')) return { name: 'event', id: h.slice(6) }
    if (h === 'stars' || h.startsWith('stars?')) return { name: 'stars', q: h.slice(6) }
    if (['course', 'map', 'motions', 'guide', 'tools', 'community', 'glossary', 'me', 'search', 'drills', 'sources'].includes(h)) return { name: h }
    return { name: matchMedia('(max-width: 860px)').matches ? 'course' : 'home' }
  }
  function tabOf(r) {
    if (r.name === 'article') { const a = DB.articles.get(r.id); return a && !isCourse(a) ? 'guide' : 'course' }
    return { stars: 'stars', star: 'stars', event: 'stars', map: 'guide', venue: 'guide', motions: 'motions', motion: 'motions', model: 'motions', home: 'home', course: 'course', level: 'course', brand: 'guide', guide: 'guide', section: 'guide', tools: 'tools', tool: 'tools', drills: 'tools', sos: 'tools', community: 'community', glossary: 'community', me: 'me', sources: 'me', search: '' }[r.name]
  }
  const view = document.getElementById('view')
  let lastRouteKey = ''
  // Scroll position per route: following a link opens a page at the top, back / forward return to where you were.
  const scrollMemo = new Map()
  let navByLink = false
  try { history.scrollRestoration = 'manual' } catch (e) { /* not available */ }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]')
    if (a && !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey && a.getAttribute('href') !== location.hash) navByLink = true
  }, true)
  function render(keepScroll) {
    const r = parseRoute()
    if (r.name === 'article') { const a = DB.articles.get(r.id); if (a) { state.last = a.id; save() } }
    const y = window.scrollY
    const key = location.hash
    const routeChanged = key !== lastRouteKey
    if (routeChanged) scrollMemo.set(lastRouteKey, y)
    // Redrawing replaces the focused control, so note how to find its replacement.
    const act = document.activeElement
    const hadFocus = keepScroll && act && act !== view && view.contains(act)
    let fk = null
    if (hadFocus) {
      if (act.id) fk = '#' + CSS.escape(act.id)
      else { const sel = [...act.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join(''); if (sel) fk = act.tagName.toLowerCase() + sel }
    }
    const kept = new Map()
    view.querySelectorAll('[data-mo-host]').forEach(h => { kept.set(h.dataset.moHost, h); h.remove() })
    view.innerHTML = V[r.name](r)
    mountMotions(kept)
    const tab = tabOf(r)
    document.querySelectorAll('[data-tab]').forEach(el => { if (el.dataset.tab === tab || (tab === 'stars' && el.dataset.tab === 'guide' && el.closest('.tabbar'))) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current') })
    document.querySelectorAll('[data-hand]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.hand === state.hand)))
    if (keepScroll && !routeChanged) window.scrollTo(0, y)
    else if (routeChanged && !navByLink) window.scrollTo(0, scrollMemo.get(key) || 0)
    else window.scrollTo(0, 0)
    navByLink = false
    lastRouteKey = key
    document.documentElement.classList.toggle('on-home', r.name === 'home')
    if (r.name === 'course') drawCourt()
    if (r.name === 'tool') { const t = (window.TN_TOOLS || []).find(x => x.id === r.id); if (t && t.bind) t.bind(document.getElementById('tool-root'), toolCtx()) }
    const h1 = view.querySelector('h1')
    document.title = (r.name !== 'home' && h1 ? h1.textContent.trim() + ' · ' : '') + 'Grundlinie: Tennis von null an lernen'
    if (r.name === 'community' && ui.qaOpen) { const el = document.getElementById('qa-' + ui.qaOpen); ui.qaOpen = null; if (el) el.scrollIntoView({ block: 'center' }) }
    // Fall back to the view when the control is gone, so focus never drops to <body>.
    if (hadFocus) ((fk && view.querySelector(fk)) || view).focus({ preventScroll: true })
    document.dispatchEvent(new CustomEvent('tn:render', { detail: { routeChanged, name: r.name, tab } }))
  }

  function applyTheme() {
    const el = document.documentElement
    el.setAttribute('data-fs', state.fs || 'm')
    el.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light') // white is the default; the night court is a choice
    el.dataset.surface = state.surface
  }

  // ───────── Events ─────────
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act],[data-quiz],[data-hand],[data-tb]')
    if (!el) return
    if (el.dataset.hand) {
      if (el.dataset.hand === state.hand) return
      state.hand = el.dataset.hand; save()
      if (window.TN_VIEW) window.TN_VIEW.each(p => p.setHand && p.setHand(state.hand === 'left'))
      render(true); return
    }
    if (el.dataset.tb) { const h = el.closest('[data-board]'); tbDraw(h, JSON.parse(h.dataset.board), +el.dataset.tb); return }
    if (el.dataset.quiz) { state.quiz[el.dataset.quiz] = +el.dataset.i; save(); render(true); return }
    const act = el.dataset.act
    if (act === 'done') { const id = el.dataset.id; if (state.done[id]) delete state.done[id]; else state.done[id] = 1; save(); render(true) }
    else if (act === 'mark') { const id = el.dataset.id; const i = state.marks.indexOf(id); if (i >= 0) state.marks.splice(i, 1); else state.marks.push(id); save(); render(true) }
    else if (act === 'theme') { state.theme = el.dataset.v; save(); applyTheme(); render(true) }
    else if (act === 'fs') { state.fs = el.dataset.v; save(); applyTheme(); render(true) }
    else if (act === 'qa-topic') { ui.qaTopic = el.dataset.v; render(true) }
    else if (act === 'gloss-cat') { ui.glossCat = el.dataset.v; render(true) }
    else if (act === 'brand-cat') { ui.brandCat = el.dataset.v; render(true) }
    else if (act === 'surface') { state.surface = el.dataset.v; save(); applyTheme(); if (window.TN_VIEW) window.TN_VIEW.each(p => p.setSurface && p.setSurface()); render(true) }
    else if (act === 'drill-with') { ui.drillWith = el.dataset.v; render(true) }
    else if (act === 'map-kind') { ui.mapKind = el.dataset.v; render(true); const h = view.querySelector('[data-mo-host="world:"]'); if (h && h._mo) h._mo.go(ui.mapKind) }
    else if (act === 'brand-tier') { ui.brandTier = el.dataset.v; render(true) }
    else if (act === 'brand-cn') { ui.brandCn = !ui.brandCn; render(true) }
    else if (act === 'drill-lv') { ui.drillLv = el.dataset.v; render(true) }
    else if (act === 'reset-ask') { ui.confirmReset = true; render(true) }
    else if (act === 'reset-cancel') { ui.confirmReset = false; render(true) }
    else if (act === 'reset-do') {
      const keep = {} // the emergency card and the diary are not learning progress
      for (const k of ['card', 'log']) if (state.tools[k]) keep[k] = state.tools[k]
      Object.assign(state, { done: {}, checks: {}, cando: {}, marks: [], quiz: {}, last: null, tools: keep })
      ui.confirmReset = false; save(); render(true)
    }
    else if (act === 'diag-open') {
      state.tools.diagPick = el.dataset.id; save()
    }
    else if (act === 'qa-open') { ui.qaTopic = 'Alle'; ui.qaOpen = el.dataset.id }
  })
  document.addEventListener('change', e => {
    const t = e.target
    if (t.dataset && t.dataset.check) {
      const arr = new Set(state.checks[t.dataset.check] || []); const i = +t.dataset.i
      if (t.checked) arr.add(i); else arr.delete(i)
      state.checks[t.dataset.check] = [...arr]; save()
    } else if (t.dataset && t.dataset.cando) {
      const arr = new Set(state.cando[t.dataset.cando] || []); const i = +t.dataset.i
      if (t.checked) arr.add(i); else arr.delete(i)
      state.cando[t.dataset.cando] = [...arr]; save(); render(true)
    }
  })
  let searchTimer = 0
  document.addEventListener('input', e => {
    const t = e.target
    if (t.id === 'q') {
      ui.query = t.value
      clearTimeout(searchTimer)
      searchTimer = setTimeout(() => { if (location.hash !== '#search') { navByLink = true; location.hash = '#search' } else render(false) }, 180)
    } else if (t.dataset && t.dataset.input === 'gloss') {
      ui.glossQ = t.value
      const q = ui.glossQ.trim().toLowerCase()
      const shown = DB.glossary.filter(x => (ui.glossCat === 'Alle' || (ui.glossCat === 'Nur Jargon' ? x.xhs : x.cat === ui.glossCat)) && (!q || [x.term, x.en, x.def, ...(x.aka || [])].join(' ').toLowerCase().includes(q)))
      const box = document.getElementById('terms'); if (box) box.innerHTML = termCards(shown)
    }
  })
  document.addEventListener('submit', e => e.preventDefault())
  // Tap a book picture to see it large; tap again, or press Esc, to close.
  const zoom = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'zoom', hidden: true }))
  zoom.setAttribute('role', 'dialog'); zoom.setAttribute('aria-label', 'Vergrößertes Bild')
  const closeZoom = () => { if (!zoom.hidden) { zoom.hidden = true; zoom.innerHTML = ''; document.documentElement.classList.remove('zooming') } }
  zoom.addEventListener('click', closeZoom)
  document.addEventListener('click', e => {
    const im = e.target.closest && e.target.closest('figure.shot img')
    if (!im) return
    zoom.innerHTML = `<img src="${esc(im.getAttribute('src'))}" alt="${esc(im.alt)}"><button type="button" aria-label="Schließen">×</button>`
    zoom.hidden = false; document.documentElement.classList.add('zooming'); zoom.querySelector('button').focus()
  })
  // Back to top, once the page has scrolled well past the first screen.
  const toTop = document.body.appendChild(Object.assign(document.createElement('button'), { className: 'to-top', type: 'button', hidden: true, innerHTML: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>' }))
  toTop.setAttribute('aria-label', 'Nach oben')
  toTop.addEventListener('click', () => { window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); view.focus({ preventScroll: true }) })
  window.addEventListener('scroll', () => { toTop.hidden = window.scrollY < window.innerHeight * 1.5 }, { passive: true })
  // Keys: "/" jumps to search, left and right arrows turn the page, Esc closes.
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeZoom(); if (document.activeElement && document.activeElement.id === 'q') document.activeElement.blur(); return }
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
    if (typing) return
    if (e.key === '/') { const q = document.getElementById('q'); if (q) { e.preventDefault(); q.focus() } return }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (t && t.closest && t.closest('[data-mo-host], .mo-stage, [role="slider"], [role="tablist"], video')) return
      const a = view.querySelector(e.key === 'ArrowRight' ? '.read > .pager a.next' : '.read > .pager a:not(.next)')
      if (a) { navByLink = true; location.hash = a.getAttribute('href') }
    }
  })
  window.addEventListener('hashchange', () => {
    render(false)
    if (parseRoute().name !== 'search') view.focus({ preventScroll: true }) // leave the search box alone while typing
  })
  // The phone layout has no home page, so redraw when the width crosses that line (a phone turned on its side and back).
  matchMedia('(max-width: 860px)').addEventListener('change', () => render(false))
  // Another tab saved: take its state, otherwise the next save here would overwrite it.
  window.addEventListener('storage', e => {
    if (e.key !== KEY || !e.newValue) return
    loadLocal(); applyTheme()
    // The diary form is the only input that is not saved as you type; do not redraw over a half-written entry.
    if (['log-r', 'log-n'].some(id => { const f = document.getElementById(id); return f && f.value })) return
    syncing = true
    try { render(true) } finally { syncing = false }
  })
  let rz = 0
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(drawCourt, 120) })

  // ───────── Boot ─────────
  function start(data) {
    loadLocal()
    if (data && data.v === 1) Object.assign(state, data)
    applyTheme()
    render(false)
  }
  const hot = window.claude && window.claude.hot
  if (hot && hot.snapshot) hot.snapshot(() => state)
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data)
})()
