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
    { id: 'start', name: '入门必读', desc: '第一次去球场要准备什么、多久能打起来、常见误区', icon: 'flag' },
    { id: 'warmup', name: '热身与放松', desc: '上场前怎么热、打完怎么拉，冷天、比赛日、只有几分钟各怎么做', icon: 'flame' },
    { id: 'learn', name: '学习方法', desc: '教练怎么选、课怎么上、平台期怎么过', icon: 'brain' },
    { id: 'practice', name: '自己怎么练', desc: '对墙、发球筐、发球机、在家练，一周怎么安排', icon: 'target' },
    { id: 'rules', name: '规则与礼仪', desc: '计分、界内界外、发球规则、球场上的规矩', icon: 'court' },
    { id: 'tactics', name: '战术与心理', desc: '单打站位、双打配合、关键分怎么打', icon: 'board' },
    { id: 'compete', name: '业余比赛', desc: 'NTRP 等级、怎么报名、赛前赛中赛后', icon: 'trophy' },
    { id: 'racket', name: '球拍', desc: '拍面、重量、平衡点、握把号，第一把怎么选', icon: 'racket' },
    { id: 'strings', name: '球线、球与保养', desc: '线的种类、磅数、多久换线，用哪种球', icon: 'string' },
    { id: 'wear', name: '鞋服与小件', desc: '网球鞋为什么不能省、不同场地的鞋底、手胶避震', icon: 'shoe' },
    { id: 'brands', name: '品牌与购买', desc: '各品牌做什么、适合谁，去哪买、怎么辨真假', icon: 'tag' },
    { id: 'money', name: '花费', desc: '场地、教练、装备各要多少钱，怎么省', icon: 'wallet' },
    { id: 'courts', name: '球场与订场', desc: '四种场地的区别、去哪订、怎么找球友', icon: 'map' },
    { id: 'safety', name: '场上安全与天气', desc: '高温、雷雨、地上的球，什么时候该停', icon: 'shield' },
    { id: 'injury', name: '伤病预防与恢复', desc: '网球肘、肩、腰、膝、踝：怎么防、怎么练回来', icon: 'heart' },
    { id: 'fitness', name: '体能与恢复', desc: '热身、力量、步法、吃喝与睡眠', icon: 'dumbbell' },
    { id: 'people', name: '儿童与特殊人群', desc: '孩子几岁开始、中老年、孕期、轮椅网球', icon: 'people' },
    { id: 'culture', name: '文化与看球', desc: '黑话、四大满贯、怎么看懂一场比赛', icon: 'chat' },
    { id: 'library', name: '书单与资源', desc: '值得读的书、值得看的频道', icon: 'book' },
  ]
  const SECTION_BY_ID = Object.fromEntries(SECTIONS.map(s => [s.id, s]))
  // Colours follow the ITF stage balls (red, orange, green, then the standard yellow ball).
  const BANDS = [
    { from: 0, to: 1, key: 'red', label: '红球 · 第一次拿拍', desc: '先和球熟起来，在小场里打出第一个来回。', color: '#D3412F', ink: '#fff', seam: '#fff' },
    { from: 2, to: 3, key: 'orange', label: '橙球 · 打得起来', desc: '正手、反手、发球都能用，可以真的打一局。', color: '#F0913A', ink: '#10201C', seam: '#fff' },
    { from: 4, to: 5, key: 'green', label: '绿球 · 打得稳', desc: '底线相持不先失误，网前敢上去。', color: '#2E8A4B', ink: '#fff', seam: '#fff' },
    { from: 6, to: 9, key: 'yellow', label: '黄球 · 打比赛', desc: '有战术、有武器，在比赛里打得出训练的水平。', color: '#DDF13C', ink: '#10201C', seam: '#fff' },
  ]
  const bandOf = n => BANDS.find(b => n >= b.from && n <= b.to) || BANDS[0]
  const SURFACES = { hard: ['硬地', '国内最常见。球速和弹跳居中，对膝盖和脚踝的冲击最大。'], clay: ['红土', '球慢、弹得高，来回多，可以滑步。'], grass: ['草地', '球快、弹得低，来回短。国内很少见。'] }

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
  const ui = { query: '', glossCat: '全部', glossQ: '', qaTopic: '全部', drillLv: '全部', drillWith: '', brandCat: '', brandTier: '', brandCn: false, mapKind: '', confirmReset: false, qaOpen: null }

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
    return `<span class="plate ${size || ''}"><svg viewBox="0 0 44 44" role="img" aria-label="第 ${n} 级"><title>第 ${n} 级</title><circle cx="22" cy="22" r="20.500" fill="${b.color}" stroke="#10201C" stroke-opacity=".28"/><path d="M6.500 9.500C15 15 15 29 6.500 34.500M37.500 9.500C29 15 29 29 37.500 34.500" fill="none" stroke="${b.seam}" stroke-width="2.200" stroke-linecap="round" stroke-opacity=".9"/><text x="22" y="29.500" text-anchor="middle" font-family="Saira Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="22" fill="${b.ink}">${n}</text></svg></span>`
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
  const WITH = { home: '在家', solo: '一个人', wall: '对墙', partner: '有球友', coach: '有人喂球', machine: '发球机' }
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
    drill: b => `<div class="card drill"><div class="card-head"><span class="tag">练习</span><b>${md(b.name)}</b><i>${(b.with || []).map(w => WITH[w]).join('、') || esc(b.en || '')}</i></div><div class="card-body"><dl>
      <dt>目的</dt><dd>${md(b.goal)}</dd>
      <dt>做法</dt><dd>${list('ol', b.how)}</dd>
      ${b.feel ? `<dt>感觉</dt><dd>${md(b.feel)}</dd>` : ''}
      ${b.errors && b.errors.length ? `<dt>易错</dt><dd>${list('ul', b.errors)}</dd>` : ''}
      ${b.pass ? `<dt>过关</dt><dd>${md(b.pass)}</dd>` : ''}</dl></div></div>`,
    fix: b => `<div class="card fix"><div class="card-head"><span class="tag">纠错</span><b>${md(b.name)}</b></div><div class="card-body"><dl>
      <dt>症状</dt><dd>${md(b.symptom)}</dd>
      <dt>原因</dt><dd>${md(b.cause)}</dd>
      <dt>改法</dt><dd>${list('ul', b.fix)}</dd>
      ${b.drills && b.drills.length ? `<dt>练习</dt><dd>${list('ul', b.drills)}</dd>` : ''}</dl></div></div>`,
    check: b => {
      const on = state.checks[b.id] || []
      return `<div class="panel"><h3>${md(b.title)}</h3><ul class="ticks">${b.items.map((t, i) => `<li><label><input type="checkbox" id="ck-${esc(b.id)}-${i}" data-check="${esc(b.id)}" data-i="${i}" ${on.includes(i) ? 'checked' : ''}><span>${md(t)}</span></label></li>`).join('')}</ul></div>`
    },
    quiz: (b, key) => {
      const picked = state.quiz[key]
      const answered = picked != null
      const mark = i => !answered ? '' : i === b.answer ? '<span class="verdict">✓ 正确答案</span>' : i === picked ? '<span class="verdict">✗ 你选的</span>' : ''
      return `<div class="quiz"><span class="tag">小测验</span><b>${md(b.q)}</b><div class="opts">${b.options.map((o, i) => `<button type="button" data-quiz="${esc(key)}" data-i="${i}" ${answered ? `aria-pressed="${i === picked}"` : ''} class="${answered && i === b.answer ? 'right' : answered && i === picked ? 'wrong' : ''}">${md(o)}${mark(i)}</button>`).join('')}</div>${answered ? `<p class="why"><strong>${picked === b.answer ? '答对了。' : '再想想。'}</strong>${md(b.why)}</p>` : ''}</div>`
    },
    compare: b => `${b.title ? `<p><strong>${md(b.title)}</strong></p>` : ''}<div class="compare">${b.cols.map(c => `<div><h4>${md(c.name)}</h4>${list('ul', c.points)}</div>`).join('')}</div>`,
    xhs: b => `<div class="card xhs"><div class="card-head"><span class="tag">球友说</span><b>${md(b.title || '来自社区的经验')}</b></div><div class="card-body">${list('ul', b.items)}${b.note ? `<p class="coach"><b>专业视角：</b>${md(b.note)}</p>` : ''}</div></div>`,
    img: b => !b.src ? `<figure class="shot noimg"><figcaption>${md(b.caption)}${b.credit ? `<small>原书配图未随开源版提供，见${esc(b.credit)}</small>` : ''}</figcaption></figure>` : `<figure class="shot"><img src="${esc(b.src)}" alt="${esc(plainText(b.caption))}" loading="lazy"><figcaption>${md(b.caption)}${b.credit ? `<small>图自${esc(b.credit)}</small>` : ''}</figcaption></figure>`,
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
  RENDER.board = b => `<div class="tboard" data-board="${esc(JSON.stringify({ start: b.start, steps: b.steps.map(s => ({ move: s.move, ball: s.ball, zone: s.zone })) }))}"><div class="tboard-head"><span class="tag">战术板</span><b>${md(b.title)}</b></div><div class="tboard-body"><svg class="tb-court" viewBox="0 0 200 372" role="img" aria-label="${esc(b.title)}的站位和球路，俯视图">${tbCourt()}<g class="tb-zones"></g><g class="tb-shots"></g>${Object.keys(b.start).map(k => `<g class="tb-p" data-p="${esc(k)}"><circle r="10" fill="${/^[AB]/.test(k) ? '#fff' : '#10201C'}" stroke="${/^[AB]/.test(k) ? '#10201C' : '#fff'}" stroke-width="1.500"/><text y="4.500" text-anchor="middle" font-size="12" font-weight="700" fill="${/^[AB]/.test(k) ? '#10201C' : '#fff'}">${esc(k)}</text></g>`).join('')}</svg><div class="tb-steps"><ol>${b.steps.map((s, i) => `<li><button type="button" data-tb="${i}">${md(s.text)}</button></li>`).join('')}</ol><p class="tb-key">${b.note ? md(b.note) + ' ' : ''}白圈是你这边，黑圈是对手。点每一步看站位和球路。</p></div></div></div>`
  // ───────── Brands ─────────
  const CATS = [['racket', '球拍'], ['string', '球线'], ['ball', '网球'], ['shoe', '网球鞋'], ['apparel', '服装'], ['bag', '球包'], ['grip', '手胶和避震'], ['machine', '发球机和训练器材'], ['protector', '护具']]
  const CAT = Object.fromEntries(CATS)
  const CAT_ART = { racket: 'model-racket', string: 'model-string-bed', shoe: 'model-shoe', ball: 'model-ball' }
  // Generic pictures of the product type, never a brand's own product or logo.
  function catArt(cat) {
    const p = (window.TN_POSTERS || {})[CAT_ART[cat]], f = (window.TN_FIGS || {})['art-' + cat]
    return p ? `<img src="${p}" alt="" loading="lazy">` : f ? f().replace('role="img"', 'aria-hidden="true"') : icon('tag')
  }
  const isCn = b => /^中国/.test(b.country)
  const brandCard = (b, cat) => `<a class="bcard" href="#brand-${b.id}"><span class="brand-art">${catArt(cat && b.cats.includes(cat) ? cat : b.cats[0])}</span><span class="brand-txt"><b>${esc(b.name)}${b.cn ? `<small>${esc(b.cn)}</small>` : ''}</b><i>${esc(b.country)} · ${b.tiers.join('、')}</i><span>${esc(b.summary)}</span></span></a>`
  RENDER.brands = b => {
    const ls = b.ids ? b.ids.map(id => DB.brands.find(x => x.id === id)).filter(Boolean) : DB.brands.filter(x => x.cats.includes(b.cat))
    return ls.length ? `<section class="brand-strip"><h3>${esc(b.title || CAT[b.cat] + '有哪些品牌')}</h3><div class="brand-grid">${ls.map(x => brandCard(x, b.cat)).join('')}</div><p class="fine">按字母顺序，不是排名。<a href="#sec-brands">看全部品牌</a></p></section>` : ''
  }
  const renderBlocks = a => a.blocks.map((b, i) => (RENDER[b.type] ? RENDER[b.type](b, a.id + '#' + i) : '')).join('')

  // ───────── Views ─────────
  const V = {}

  V.home = () => {
    const hero = (window.TN_MEDIA || {}).hero || []
    return `<div class="lp lp-only"><h1 class="sr-only">底线 从零学网球</h1><section class="lp-hero${hero.length ? '' : ' plain'}"><div class="lp-slides">${hero.map((h, n) => `<img src="${h.src}" alt="" class="${n ? '' : 'on'}" style="object-position:${h.pos || '50% 50%'}">`).join('')}</div></section></div>`
  }
  V.course = () => {
    const all = DB.levels.flatMap(lessonsOf), doneN = all.filter(a => state.done[a.id]).length
    const passedN = DB.levels.filter(l => levelProgress(l).passed).length, nx = nextLesson()
    const know = [...DB.articles.values()].filter(a => !isCourse(a)).length
    const starts = articlesIn('start').slice(0, 4), qas = DB.community.filter(q => q.heat === '高').slice(0, 3)
    return `<div class="wrap">
      <section class="hero-top"><div><h1 class="h-display">十级课程</h1><p class="lede">从颠球开始，打到能赢一场比赛。每一级都有要学的动作、练习和过关标准。点球场上的球，从你现在的水平开始。</p></div></section>
      <div class="court-hero" id="court-hero"><div class="surface" role="group" aria-label="换场地">${Object.entries(SURFACES).map(([k, s]) => `<button type="button" data-act="surface" data-v="${k}" aria-pressed="${state.surface === k}">${s[0]}</button>`).join('')}</div><p class="surface-note">${SURFACES[state.surface][1]}</p></div>
      <div class="board-row">
        ${nx ? `<a class="resume" href="#a-${nx.a.id}"><small>${doneN ? '继续学习' : '从这里开始'} · L${nx.l.n} ${esc(nx.l.name)}</small><strong>${esc(nx.a.title)}</strong><span class="go">打开这一节 ${icon('right')}</span></a>` : '<div class="resume"><strong>课程都学完了</strong><small>去球场上把过关标准勾完。</small></div>'}
        <div class="scoreboard"><div><b>${doneN}<small> /${all.length}</small></b><span>已学小节</span></div><div><b>${passedN}<small> /${DB.levels.length}</small></b><span>已过关等级</span></div><div><b>${know}</b><span>知识库文章</span></div></div>
      </div>
      <section class="course">
        <div>${BANDS.map(b => { const ls = DB.levels.filter(l => l.n >= b.from && l.n <= b.to); return ls.length ? `<div class="band" style="--band:${b.color}"><h2><i></i>${b.label}</h2><p>${b.desc}</p>${ls.map(l => { const p = levelProgress(l); return `<a class="lv" href="#lv-${l.n}">${plate(l.n)}<div><div class="lv-head"><h3>${esc(l.name)}</h3><span class="num">${esc(l.ntrp || '')}</span>${p.passed ? '<span class="state">已过关</span>' : ''}</div><p>${esc(l.goal)}</p><div class="lv-foot"><span>${p.done}/${p.lessons} 节</span><div class="bar"><i style="width:${p.lessons ? Math.round(p.done / p.lessons * 100) : 0}%"></i></div><span>过关标准 ${p.ticks}/${p.total}</span></div></div></a>` }).join('')}</div>` : '' }).join('') || '<div class="empty">课程内容正在载入。</div>'}
          <p class="fine">颜色借用国际网联（ITF）教学用球的红、橙、绿、黄四个阶段，表示难度，不是要求你一定用这种球。</p></div>
        <aside class="side-stack">
          <div class="side-card"><h3>今天要去打球</h3><div class="quick">
            <a href="#tool-warmup">${icon('flame')}上场前热身<span>跟着做 10 分钟</span></a>
            <a href="#tool-plan">${icon('clock')}今天练什么<span>按时间排好</span></a>
            <a href="#tool-packing">${icon('list')}带什么<span>勾完再出门</span></a>
            <a href="#motions">${icon('cube')}3D 动作示范<span>转着看，慢放看</span></a>
            <a href="#tool-diagnose">${icon('stethoscope')}球为什么老下网<span>症状查原因</span></a>
            <a href="#tool-score">${icon('score')}记分牌<span>帮你喊分</span></a>
          </div></div>
          ${starts.length ? `<div class="side-card"><h3>新手必读</h3><div class="mini-list">${starts.map(a => `<a href="#a-${a.id}"><b>${esc(a.title)}</b><span>${esc(a.summary)}</span></a>`).join('')}</div><a class="btn small ghost" href="#sec-start">全部入门文章</a></div>` : ''}
          ${qas.length ? `<div class="side-card"><h3>球友都在问</h3><div class="mini-list">${qas.map(q => `<a href="#community" data-act="qa-open" data-id="${q.id}"><b>${esc(q.q)}</b><span>${esc(preview(q.answer, 44))}</span></a>`).join('')}</div></div>` : ''}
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
  const warmStrip = t => `<div class="warm-strip">${icon('flame')}<b>${t}</b><span class="sp"><a href="#tool-warmup">热身跟练 10 分钟</a><a href="#sec-warmup">热身与放松怎么做</a></span></div>`
  V.level = r => {
    const l = levelOf(r.n)
    if (!l) return notFound()
    const p = levelProgress(l), b = bandOf(l.n), key = 'l-' + l.n, on = state.cando[key] || []
    const at = DB.levels.indexOf(l), prev = DB.levels[at - 1], next = DB.levels[at + 1], ms = motionsAt(l.n)
    return `<div class="wrap">
      <a class="back" href="#course">${icon('left')}课程</a>
      <header class="level-head">${plate(l.n, 'big')}<div><h1 class="h-display">第 ${l.n} 级 ${esc(l.name)}</h1><p class="lede">${esc(l.goal)}</p></div></header>
      <dl class="facts">
        <div><dt>大约相当于</dt><dd>${esc(l.ntrp)}</dd></div>
        <div><dt>通常需要</dt><dd>${esc(l.typicalTime)}</dd></div>
        <div><dt>用什么场地和球</dt><dd>${esc(l.setup)}</dd></div>
        <div><dt>本级最常见的坑</dt><dd>${esc(l.watchOut)}</dd></div>
      </dl>
      <div class="two-col">
        <section><div class="section-title" style="margin-top:0"><h2>本级 ${p.lessons} 节课</h2><span class="meta">已学 ${p.done} 节</span></div>
          ${warmStrip('每次上场，先热身再练')}
          ${ms.length ? `<div class="mo-strip">${ms.map(m => motionCard(m)).join('')}</div>` : ''}
          <div class="lessons">${lessonsOf(l).map((a, i) => `<a class="lesson ${state.done[a.id] ? 'done' : ''}" style="--band:${b.color};--band-ink:${b.ink}" href="#a-${a.id}"><span class="disc">${state.done[a.id] ? '✓' : i + 1}</span><span><b>${esc(a.title)}</b><span>${esc(a.summary)}</span></span><span class="min num">${a.minutes} 分钟</span></a>`).join('')}</div>
        </section>
        <section class="panel"><h3>过关自测</h3><p class="hint">在球场上实际做到了再勾。全部勾完，这一级就算过关。</p>
          <ul class="ticks">${l.canDo.map((t, i) => `<li><label><input type="checkbox" id="cd-${key}-${i}" data-cando="${key}" data-i="${i}" ${on.includes(i) ? 'checked' : ''}><span>${md(t)}</span></label></li>`).join('')}</ul>
          ${p.passed ? `<div class="passed">${icon('check')}第 ${l.n} 级已过关${next ? `，可以去第 ${next.n} 级了` : ''}</div>` : ''}
        </section>
      </div>
      <nav class="pager">${prev ? `<a href="#lv-${prev.n}"><small>上一级</small><b>L${prev.n} ${esc(prev.name)}</b></a>` : '<span></span>'}${next ? `<a class="next" href="#lv-${next.n}"><small>下一级</small><b>L${next.n} ${esc(next.name)}</b></a>` : ''}</nav>
    </div>`
  }

  const srcKey = s => s.url || '书:' + s.title
  // printed books have no page to link to, so they show who wrote them instead
  const srcLink = s => s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : `《${esc(s.title)}》${[['作者', s.author], ['出版社', s.publisher], ['年份', s.year]].map(([k, v]) => v === '未见' ? k + '未见' : esc(v)).join('，')}${s.pages ? '，' + esc(s.pages) : ''}`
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
      back = `<a class="back" href="#sec-${a.section}">${icon('left')}${s ? s.name : '知识库'}</a>`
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
        <div class="meta"><span>${a.minutes} 分钟读完</span><span>${a.sources.length} 个来源</span>${state.done[a.id] ? '<span style="color:var(--good);font-weight:700">已学</span>' : ''}</div>
      </header>
      <section class="takeaways"><h2>要点速记</h2><ul>${a.takeaways.map(t => `<li>${md(t)}</li>`).join('')}</ul></section>
      ${course && state.hand === 'left' ? '<p class="hand-note">文字按右手写，你把左右反过来看。3D 动作已经换成左手。</p>' : ''}
      ${course ? warmStrip('上场练这一节之前') : ''}
      ${a.section === 'injury' ? '' : motionEmbed(a)}
      <div class="blocks">${renderBlocks(a)}</div>${a.section === 'injury' ? motionEmbed(a) : '' /* warnings come before anything to copy */}
      <div class="article-actions">
        <button class="btn ${state.done[a.id] ? '' : 'primary'}" type="button" data-act="done" data-id="${a.id}">${icon('check')}${state.done[a.id] ? '已学，点此取消' : course ? '学完了，标记这一节' : '读完了'}</button>
        <button class="btn" type="button" data-act="mark" data-id="${a.id}" aria-pressed="${marked}">${icon('mark')}${marked ? '已收藏' : '收藏'}</button>
      </div>
      ${state.done[a.id] && course ? (next ? `<a class="next-up" href="#a-${next.id}"><small>下一节 · ${next.minutes} 分钟</small><strong>${esc(next.title)}</strong><span class="go">接着学 ${icon('right')}</span></a>` : `<a class="next-up" href="#lv-${a.level}"><small>这一级的课都看完了</small><strong>去做第 ${a.level} 级过关自测</strong><span class="go">打开自测 ${icon('right')}</span></a>`) : ''}
      <details class="sources"><summary>本文参考的 ${a.sources.length} 个来源</summary><ol>${a.sources.map(s => `<li>${srcLink(s)} <span class="chip">${esc(s.kind)}</span></li>`).join('')}</ol></details>
      <nav class="pager">${prev ? `<a href="#a-${prev.id}"><small>上一篇</small><b>${esc(prev.title)}</b></a>` : '<span></span>'}${next ? `<a class="next" href="#a-${next.id}"><small>下一篇</small><b>${esc(next.title)}</b></a>` : ''}</nav>
    </article>`
  }

  V.guide = () => `<div class="wrap"><header class="page-head"><h1 class="h-display">击球以外的一切</h1><p class="lede">${SECTIONS.reduce((n, s) => n + articlesIn(s.id).length, 0)} 篇文章：球拍怎么选、手肘疼怎么办、去哪订场、比赛怎么报名。技术动作在「课程」里。</p></header>
    <div class="shelves">${window.TN_STARS ? `<a class="shelf" href="#stars">${icon('star')}<div><h3>球星与赛事</h3><p>传奇、现役和中国球员，四大满贯和一年的赛季</p><span class="num">${window.TN_STARS.players.length} 位球星 · ${window.TN_STARS.events.length} 项赛事</span></div></a>` : ''}${VENUES.length ? `<a class="shelf" href="#map">${icon('globe')}<div><h3>世界球场地图</h3><p>大满贯球场、国内公共场馆、赛季路线</p><span class="num">${VENUES.length} 处</span></div></a>` : ''}${SECTIONS.map(s => { const n = articlesIn(s.id).length; return n ? `<a class="shelf" href="#sec-${s.id}">${icon(s.icon)}<div><h3>${s.name}</h3><p>${s.desc}</p><span class="num">${n} 篇</span></div></a>` : '' }).join('')}</div></div>`

  const articleRow = a => `<a class="row ${state.done[a.id] ? 'done' : ''}" href="#a-${a.id}"><b>${esc(a.title)}</b><p>${esc(a.summary)}</p><div class="meta"><span class="num">${a.minutes} 分钟</span></div></a>`

  V.brands = () => {
    const rows = articlesIn('brands'), n = c => DB.brands.filter(b => b.cats.includes(c)).length
    const ls = DB.brands.filter(b => (!ui.brandCat || b.cats.includes(ui.brandCat)) && (!ui.brandTier || b.tiers.includes(ui.brandTier)) && (!ui.brandCn || isCn(b)))
    const chip = (act, v, label, on) => `<button class="chip" type="button" data-act="${act}" data-v="${v}" aria-pressed="${on}">${label}</button>`
    return `<div class="wrap"><a class="back" href="#guide">${icon('left')}知识库</a><header class="page-head"><h1 class="h-display">品牌与购买</h1><p class="lede">先看指南弄清自己要什么，再来挑品牌。品牌按字母顺序排，不是排名，也没有收任何品牌的钱。</p></header>
      <h2 class="sub-h">购买指南</h2><div class="rows" style="margin-top:0">${rows.map(articleRow).join('')}</div>
      <h2 class="sub-h" id="brand-dir">品牌目录 · ${DB.brands.length} 个</h2>
      <div class="filters"><span class="label">品类</span><div class="chips">${chip('brand-cat', '', '全部', !ui.brandCat)}${CATS.filter(c => n(c[0])).map(c => chip('brand-cat', c[0], c[1], ui.brandCat === c[0])).join('')}</div></div>
      <div class="filters"><span class="label">价位</span><div class="chips">${[['', '全部'], ['入门', '入门'], ['主流', '主流'], ['高端', '高端']].map(c => chip('brand-tier', c[0], c[1], ui.brandTier === c[0])).join('')}${chip('brand-cn', '1', '只看国产', ui.brandCn)}</div></div>
      <p class="fine" role="status">${ls.length} 个品牌</p>
      <div class="brand-grid">${ls.map(b => brandCard(b, ui.brandCat)).join('') || '<div class="empty">没有同时符合这几项的品牌，放宽一项试试。</div>'}</div></div>`
  }
  V.brand = r => {
    const b = DB.brands.find(x => x.id === r.id)
    if (!b) return notFound()
    const like = DB.brands.filter(x => x !== b && x.cats[0] === b.cats[0] && x.tiers.some(t => b.tiers.includes(t))).slice(0, 4)
    const reads = [...DB.articles.values()].filter(a => a.section === 'brands' && (t => t.includes('#brand-' + b.id + ')') || t.includes('"' + b.id + '"') || (b.name.length > 5 && t.includes(b.name)))(JSON.stringify(a.blocks))).slice(0, 4)
    return `<article class="read"><a class="back" href="#sec-brands">${icon('left')}品牌与购买</a>
      <header class="article-head"><div class="chips">${b.tiers.map(t => `<span class="chip">${t}</span>`).join('')}</div><h1 class="h-display">${esc(b.name)}</h1><p class="summary">${b.cn ? esc(b.cn) + '。' : ''}${esc(b.summary)}</p><div class="meta"><span>${esc(b.country)}</span>${b.founded ? `<span>${esc(b.founded)}</span>` : ''}<span>资料核对于 ${esc(b.checked)}</span></div></header>
      <div class="brand-cats">${b.cats.map(c => `<div><span class="brand-art">${catArt(c)}</span>${CAT[c]}</div>`).join('')}</div><p class="fine">图是同类产品的示意，不是这个品牌的实物。</p>
      <div class="blocks"><h2>以什么出名</h2>${list('ul', b.knownFor)}
      <h2>主要产品线</h2><div class="table-wrap"><table><thead><tr><th>系列</th><th>是什么</th><th>适合</th></tr></thead><tbody>${b.lines.map(l => `<tr><td>${md(l.name)}</td><td>${md(l.what)}</td><td>${md(l.level)}</td></tr>`).join('')}</tbody></table></div>
      <div class="compare"><div><h4>适合谁</h4><p>${md(b.fit)}</p></div><div><h4>买前留意</h4><p>${md(b.watch)}</p></div></div>
      ${b.price ? `<h2>大致价位</h2><p>${md(b.price)}</p>` : ''}<h2>在国内怎么买</h2><p>${md(b.china)}</p>
      <p><a class="btn small" href="${esc(b.site)}" target="_blank" rel="noopener">打开品牌官网</a></p>
      ${like.length ? `<section class="brand-strip"><h3>同类还可以看</h3><div class="brand-grid">${like.map(x => brandCard(x)).join('')}</div></section>` : ''}
      ${reads.length ? `<h2>相关指南</h2><div class="rows" style="margin-top:0">${reads.map(articleRow).join('')}</div>` : ''}</div>
      <details class="sources"><summary>参考的 ${b.sources.length} 个来源</summary><ol>${b.sources.map(s => `<li>${srcLink(s)} <span class="chip">${esc(s.kind)}</span></li>`).join('')}</ol></details></article>`
  }

  V.section = r => {
    if (r.id === 'brands') return V.brands()
    const s = SECTION_BY_ID[r.id]
    if (!s) return notFound()
    const list = articlesIn(r.id)
    return `<div class="wrap"><a class="back" href="#guide">${icon('left')}知识库</a><header class="page-head"><h1 class="h-display">${s.name}</h1><p class="lede">${s.desc}</p></header>${r.id === 'courts' && VENUES.length ? `<a class="btn" href="#map">在地图上看球场</a>` : ''}${r.id === 'rules' ? `<a class="btn" href="#tool-court">点着认球场上的线</a>` : ''}<div class="rows">${list.map(articleRow).join('') || '<div class="empty">这个栏目还没有内容。</div>'}</div></div>`
  }

  V.tools = () => {
    const tools = window.TN_TOOLS || []
    return `<div class="wrap"><header class="page-head"><h1 class="h-display">带去球场用的小工具</h1><p class="lede">记分、排练习、选拍、试弧线、对照症状找原因。选拍和磅数的结果是起点，最后以你试打的手感为准。</p></header>
      <div class="shelves">${tools.map(t => `<a class="shelf" href="#tool-${t.id}">${icon(t.icon)}<div><h3>${t.name}</h3><p>${t.desc}</p></div></a>`).join('')}
        <a class="shelf" href="#drills">${icon('target')}<div><h3>练习库</h3><p>课程里所有练习，按等级和有没有球友筛选</p></div></a>
      </div></div>`
  }

  V.tool = r => {
    const t = (window.TN_TOOLS || []).find(x => x.id === r.id)
    if (!t) return notFound()
    return `<div class="wrap"><a class="back" href="#tools">${icon('left')}工具</a><header class="page-head"><h1 class="h-display">${t.name}</h1><p class="lede">${t.desc}</p></header><div id="tool-root">${t.render(toolCtx())}</div></div>`
  }
  const toolCtx = () => ({ DB, state, save, esc, md, icon, plate, levelProgress, isCourse, WITH, RENDER, rerender: () => render(true) })

  V.drills = () => {
    const rows = []
    for (const a of DB.articles.values()) if (isCourse(a) || a.section === 'practice') a.blocks.forEach(b => { if (b.type === 'drill') rows.push({ a, b }) })
    const pick = BANDS.find(b => b.label === ui.drillLv)
    const shown = rows.filter(x => (!pick || (x.a.level >= pick.from && x.a.level <= pick.to && x.a.level != null)) && (!ui.drillWith || (x.b.with || []).includes(ui.drillWith))).sort((x, y) => (x.a.level == null ? 99 : x.a.level) - (y.a.level == null ? 99 : y.a.level))
    const chip = (act, v, n, on) => `<button class="chip" type="button" data-act="${act}" data-v="${v}" aria-pressed="${on}">${n}</button>`
    return `<div class="wrap"><a class="back" href="#tools">${icon('left')}工具</a><header class="page-head"><h1 class="h-display">练习库</h1><p class="lede">${rows.length} 个练习，都出自课程和「自己怎么练」。上场前挑两三个，比一直对拉进步快。</p></header>
      <div class="filters"><span class="label">阶段</span><div class="chips">${['全部', ...BANDS.map(b => b.label)].map(x => chip('drill-lv', x, x, ui.drillLv === x)).join('')}</div></div>
      <div class="filters"><span class="label">条件</span><div class="chips">${chip('drill-with', '', '不限', !ui.drillWith)}${Object.entries(WITH).map(([k, n]) => chip('drill-with', k, n, ui.drillWith === k)).join('')}</div></div>
      <p class="fine" role="status">${shown.length} 个</p>
      <div class="rows" style="margin-top:8px">${shown.map(x => `<div>${RENDER.drill(x.b)}<p class="meta" style="margin-top:6px">${x.a.level != null ? `<span class="chip num">L${x.a.level}</span>` : ''}<a href="#a-${x.a.id}">出自：${esc(x.a.title)}</a></p></div>`).join('') || '<div class="empty">没有同时符合这两项的练习，放宽一项试试。</div>'}</div></div>`
  }

  V.community = () => {
    const topics = ['全部', ...new Set(DB.community.map(q => q.topic))]
    const shown = DB.community.filter(q => ui.qaTopic === '全部' || q.topic === ui.qaTopic)
    return `<div class="wrap"><header class="page-head"><h1 class="h-display">球友问得最多的事</h1><p class="lede">${DB.community.length} 个问题，来自${[...new Set(DB.community.map(c => c.source))].map(x => x === '论坛' ? '网球论坛和社区文章' : x).join('、')}。先说球友里的主流看法，再补一句专业视角，有分歧的地方直接写明。</p>
      <div class="chips" style="margin-top:14px"><a class="btn small" href="#glossary">${icon('book')}网球黑话词典（${DB.glossary.length} 条）</a></div></header>
      <div class="filters"><span class="label">话题</span><div class="chips">${topics.map(t => `<button class="chip" type="button" data-act="qa-topic" data-v="${esc(t)}" aria-pressed="${ui.qaTopic === t}">${esc(t)}</button>`).join('')}</div></div>
      <div class="qa-list">${shown.map(qaCard).join('') || '<div class="empty">社区问答正在整理中。</div>'}</div></div>`
  }
  const qaCard = q => `<div class="qa" id="qa-${q.id}"><div class="chips"><span class="chip xhs">${esc(q.source === '论坛' ? '论坛和社区文章' : q.source)}</span><span class="chip">${esc(q.topic)}</span>${q.heat === '高' ? '<span class="chip">高频</span>' : ''}</div><h3>${esc(q.q)}</h3><p>${md(q.answer)}</p>${q.coach ? `<p class="coach"><b>专业视角：</b>${md(q.coach)}</p>` : ''}</div>`

  V.glossary = () => {
    const cats = ['全部', '技术', '战术', '规则', '装备', '场地', '身体', '文化', '只看黑话']
    const q = ui.glossQ.trim().toLowerCase()
    const shown = DB.glossary.filter(t => (ui.glossCat === '全部' || (ui.glossCat === '只看黑话' ? t.xhs : t.cat === ui.glossCat)) && (!q || [t.term, t.en, t.def, ...(t.aka || [])].join(' ').toLowerCase().includes(q)))
    return `<div class="wrap"><a class="back" href="#community">${icon('left')}球友说</a><header class="page-head"><h1 class="h-display">网球黑话词典</h1><p class="lede">${DB.glossary.length} 条，教练和球友嘴里的词，中英对照。</p></header>
      <div class="filters"><div class="search" style="max-width:280px"><label class="sr" for="gloss-q">搜索术语</label>${icon('search')}<input id="gloss-q" type="search" placeholder="搜索术语，例如 AO" value="${esc(ui.glossQ)}" data-input="gloss"></div><div class="chips">${cats.map(c => `<button class="chip" type="button" data-act="gloss-cat" data-v="${c}" aria-pressed="${ui.glossCat === c}">${c}</button>`).join('')}</div></div>
      <div class="terms" id="terms">${termCards(shown)}</div></div>`
  }
  const termCards = arr => arr.map(t => `<div class="term"><h3>${esc(t.term)}</h3>${t.en ? `<span class="en">${esc(t.en)}</span>` : ''}<p>${md(t.def)}</p><div class="chips"><span class="chip">${esc(t.cat)}</span>${t.xhs ? '<span class="chip xhs">黑话</span>' : ''}${(t.aka || []).map(x => `<span class="chip">又叫 ${esc(x)}</span>`).join('')}</div></div>`).join('') || '<div class="empty">没有找到这个词。</div>'

  V.me = () => {
    const all = DB.levels.flatMap(lessonsOf), done = all.filter(a => state.done[a.id]).length, passed = DB.levels.filter(l => levelProgress(l).passed).length
    const marks = state.marks.map(id => DB.articles.get(id)).filter(Boolean)
    const srcN = new Set([...DB.articles.values()].flatMap(a => a.sources.map(srcKey))).size
    return `<div class="wrap"><header class="page-head"><h1 class="h-display">学习进度</h1><p class="lede">进度和收藏保存在这台设备的浏览器里，换设备或清除浏览器数据后不会跟过去。</p></header>
      <div class="panel" style="margin-top:22px"><div class="meta" style="margin-bottom:8px"><span>已学 ${done}/${all.length} 节</span><span>已过关 ${passed}/${DB.levels.length} 级</span></div><div class="bar"><i style="width:${all.length ? Math.round(done / all.length * 100) : 0}%"></i></div></div>
      <div class="section-title"><h2>收藏</h2></div>
      <div class="rows" style="margin-top:0">${marks.map(articleRow).join('') || '<div class="empty">还没有收藏。读文章时点「收藏」，它会出现在这里。</div>'}</div>
      <div class="section-title"><h2>显示</h2></div>
      <div class="panel"><div class="filters" style="margin:0"><span class="label">外观</span><div class="chips">${[['light', '白天'], ['dark', '夜场']].map(([v, n]) => `<button class="chip" type="button" data-act="theme" data-v="${v}" aria-pressed="${(state.theme === 'dark' ? 'dark' : 'light') === v}">${n}</button>`).join('')}</div></div>
        <div class="filters"><span class="label">文章字号</span><div class="chips">${[['m', '标准'], ['l', '大'], ['xl', '特大']].map(([v, n]) => `<button class="chip" type="button" data-act="fs" data-v="${v}" aria-pressed="${(state.fs || 'm') === v}">${n}</button>`).join('')}</div></div>
        <div class="filters"><span class="label">球场</span><div class="chips">${Object.entries(SURFACES).map(([k, s]) => `<button class="chip" type="button" data-act="surface" data-v="${k}" aria-pressed="${state.surface === k}">${s[0]}</button>`).join('')}</div></div></div>
      <div class="section-title"><h2>关于这些内容</h2></div>
      <div class="panel" style="display:grid;gap:10px"><p>全部内容由多路调研汇总而成：同行评议的运动医学与生物力学论文，国际网联和各国网协的教学资料与规则，网球杂志与装备评测，十几本中文网球教材，海外论坛，以及小红书等中文社区的球友经验。目前共引用 <strong class="num">${srcN}</strong> 个来源，每篇文章末尾都能展开查看。</p>
        <p class="disclaimer">这里的内容用于学习参考，不能代替教练的现场指导和医生的诊断。受伤后拿不准就去医院；有心脏病、高血压或长期不运动的人，开始打球前先问医生。</p>
        <div class="chips"><a class="btn small" href="#sources">查看全部来源</a></div></div>
      <div class="section-title"><h2>重置</h2></div>
      <div class="panel"><button class="btn" type="button" data-act="reset-ask">清空学习进度和收藏</button>${ui.confirmReset ? `<div class="confirm"><b>确定清空吗？已学小节、过关勾选、小测验、清单和收藏都会被删除，无法恢复。急救卡和打球日记会保留。</b><div class="chips"><button class="btn small" type="button" data-act="reset-do" style="background:var(--danger);border-color:var(--danger);color:var(--on-danger)">确定清空</button><button class="btn small" type="button" data-act="reset-cancel">先不清</button></div></div>` : ''}</div>
    </div>`
  }

  V.sources = () => {
    const by = new Map()
    for (const a of DB.articles.values()) for (const s of a.sources) { if (!by.has(srcKey(s))) by.set(srcKey(s), s) }
    const kinds = ['论文', '官方', '书籍', '杂志', '论坛', '视频', '小红书', '媒体']
    return `<div class="wrap"><a class="back" href="#me">${icon('left')}我的</a><header class="page-head"><h1 class="h-display">全部来源</h1><p class="lede">共 ${by.size} 个，按类型分组。链接会在新窗口打开。</p></header>
      ${kinds.map(k => { const arr = [...by.values()].filter(s => s.kind === k); return arr.length ? `<div class="hit-group"><h2>${k} · ${arr.length}</h2><div class="panel"><ol style="margin:0;padding-left:1.4em">${arr.map(s => `<li style="overflow-wrap:anywhere">${srcLink(s)}</li>`).join('')}</ol></div></div>` : '' }).join('')}</div>`
  }

  V.sos = () => {
    const S = window.TN_SOS
    if (!S) return `<div class="wrap"><div class="empty">急救速查正在整理中。</div></div>`
    const card = state.tools.card || {}
    const rows = [['desk', '球馆前台电话'], ['aed', '最近的 AED 在哪'], ['hospital', '最近的医院'], ['contact', '紧急联系人'], ['medical', '过敏、病史与用药']].filter(r => (card[r[0]] || '').trim())
    const mine = rows.length
      ? `<section class="panel" style="margin-top:14px"><h3>我的急救卡${card.court ? ` · ${esc(card.court)}` : ''}</h3><dl class="facts" style="margin:10px 0 0">${rows.map(r => `<div><dt>${r[1]}</dt><dd>${esc(card[r[0]])}</dd></div>`).join('')}</dl><div class="chips" style="margin-top:12px"><a class="btn small" href="#tool-card">修改</a></div></section>`
      : `<section class="panel" style="margin-top:14px"><h3>还没填急救卡</h3><p class="hint">把常去球馆的详细地址、AED 位置和紧急联系人提前记下来，出事时不用现找。</p><a class="btn small" href="#tool-card">现在填</a></section>`
    return `<div class="wrap"><div class="sos-head"><h1 class="h-display">${S.title}</h1><p>${S.lead}</p><p style="margin-top:12px"><a class="btn" href="tel:120" style="background:#fff;color:#8E1420;border-color:#fff">拨打 120</a></p></div>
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
    if (!q) return `<div class="wrap"><header class="page-head"><h1 class="h-display">搜索</h1><p class="lede">在上面的搜索框里输入关键词，例如「抛球」「网球肘」「磅数」「抢七」。</p></header></div>`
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
    const more = (n, cap) => (n > cap ? `<p class="disclaimer" style="margin-top:10px">共 ${n} 条，只显示前 ${cap} 条。再加一个关键词可以缩小范围。</p>` : '')
    return `<div class="wrap"><header class="page-head"><h1 class="h-display">「${esc(ui.query.trim())}」</h1><p class="lede">${total} 条结果</p></header>
      ${total ? '' : '<div class="empty" style="margin-top:20px">没有找到。换个更短的词试试，例如把「发球怎么抛球」改成「抛球」。</div>'}
      ${mo.length ? `<div class="hit-group"><h2>3D 动作 · ${mo.length}</h2><div class="mo-grid">${mo.slice(0, 8).map(m => motionCard(m, MODELS.includes(m))).join('')}</div>${more(mo.length, 8)}</div>` : ''}
      ${hits.length ? `<div class="hit-group"><h2>课程与文章 · ${hits.length}</h2><div class="rows" style="margin-top:0">${hits.slice(0, 40).map(({ e }) => `<a class="row" href="#a-${e.a.id}"><b>${hi(e.a.title, terms)}</b><p>${snippet(e)}</p><div class="meta">${isCourse(e.a) ? `<span class="chip num">L${e.a.level}</span>` : ''}</div></a>`).join('')}</div>${more(hits.length, 40)}</div>` : ''}
      ${gl.length ? `<div class="hit-group"><h2>术语 · ${gl.length}</h2><div class="terms" style="margin-top:0">${termCards(gl.slice(0, 12))}</div>${more(gl.length, 12)}</div>` : ''}
      ${rz.length ? `<div class="hit-group"><h2>球场 · ${rz.length}</h2><div class="rows" style="margin-top:0">${rz.slice(0, 6).map(venueRow).join('')}</div></div>` : ''}
      ${br.length ? `<div class="hit-group"><h2>品牌 · ${br.length}</h2><div class="brand-grid">${br.slice(0, 6).map(b => brandCard(b)).join('')}</div></div>` : ''}
      ${dg.length ? `<div class="hit-group"><h2>动作诊断 · ${dg.length}</h2><div class="rows" style="margin-top:0">${dg.slice(0, 8).map(x => `<a class="row" href="#tool-diagnose" data-act="diag-open" data-id="${x.id}"><b>${esc(x.name)}</b><p>${esc(x.symptoms[0])}</p><div class="meta"><span class="chip">${esc(x.levels)}</span></div></a>`).join('')}</div>${more(dg.length, 8)}</div>` : ''}
      ${qa.length ? `<div class="hit-group"><h2>球友说 · ${qa.length}</h2><div class="qa-list" style="margin-top:0">${qa.slice(0, 10).map(qaCard).join('')}</div>${more(qa.length, 10)}</div>` : ''}
    </div>`
  }

  // ───────── 3D motions and gear models ─────────
  const MOTIONS = window.TN_MOTIONS || [], MODELS = window.TN_MODELS || [], POSTERS = window.TN_POSTERS || {}
  const GROUPS = [['warmup', '热身与放松'], ['basics', '准备与步法'], ['forehand', '正手'], ['backhand', '反手'], ['serve', '发球'], ['net', '网前与高压'], ['drill', '练习示范'], ['body', '热身与护身']]
  const byGroup = GROUPS.flatMap(g => MOTIONS.filter(m => m.group === g[0]).sort((a, b) => (a.level == null ? 99 : a.level) - (b.level == null ? 99 : b.level)))
  const motionsFor = id => MOTIONS.filter(m => (m.lessons || []).includes(id)).sort((a, b) => a.lessons.indexOf(id) - b.lessons.indexOf(id)) // the motion a lesson is mainly about comes first
  const modelsFor = id => MODELS.filter(m => (m.lessons || []).includes(id))
  const motionsAt = n => byGroup.filter(m => m.level === n && m.group !== 'body')
  const motionHost = (kind, ids) => `<div class="mo-host" data-mo-host="${kind}:${ids.join(',')}"></div>`
  const motionEmbed = a => {
    const ms = motionsFor(a.id), gs = modelsFor(a.id)
    if (!ms.length && !gs.length) return ''
    return `<section class="mo-embed"><h2>3D ${ms.length ? '动作示范' : '器材模型'}</h2>${ms.length ? motionHost('motion', ms.map(m => m.id)) : ''}${gs.map(g => `<h3>${esc(g.title)}</h3>${motionHost('model', [g.id])}`).join('')}</section>`
  }
  const motionCard = (m, model) => `<a class="mo-card" href="#${model ? 'model' : 'motion'}-${m.id}">${POSTERS[m.id] ? `<img src="${POSTERS[m.id]}" alt="" width="288" height="200" loading="lazy">` : `<span class="mo-ph">${icon('cube')}</span>`}<b>${esc(m.title)}</b><span>${esc(m.summary)}</span></a>`
  V.motions = () => `<div class="wrap"><header class="page-head"><h1 class="h-display">转着看，慢放看</h1><p class="lede">${MOTIONS.length} 个动作，都能拖动换视角、放慢、逐步看，多数还能切到常见错误做对比。黄色的带子是拍头走过的路。动作按生物力学资料里的角度和时机摆出来，是示意，不是真人动作捕捉。</p></header>
      ${GROUPS.map(([g, n]) => { const ms = byGroup.filter(m => m.group === g); return ms.length ? `<section class="mo-level"><h2>${n}</h2><div class="mo-grid">${ms.map(m => motionCard(m)).join('')}</div></section>` : '' }).join('')}
      ${MODELS.length ? `<section class="mo-level"><h2>器材模型</h2><div class="mo-grid">${MODELS.map(m => motionCard(m, true)).join('')}</div></section>` : ''}</div>`
  const relatedLessons = m => { const ls = (m.lessons || []).map(id => DB.articles.get(id)).filter(Boolean); return ls.length ? `<div class="section-title"><h2>对应的课程和文章</h2></div><div class="rows" style="margin-top:0">${ls.map(articleRow).join('')}</div>` : '' }
  V.motion = r => {
    const m = MOTIONS.find(x => x.id === r.id)
    if (!m) return notFound()
    const i = byGroup.indexOf(m), prev = byGroup[i - 1], next = byGroup[i + 1]
    return `<div class="read mo-page"><a class="back" href="#motions">${icon('left')}3D 动作</a><header class="article-head"><div class="chips"><span class="chip">${(GROUPS.find(g => g[0] === m.group) || [])[1]}</span>${m.level != null ? `<a class="chip num" href="#lv-${m.level}">L${m.level}</a>` : ''}</div><h1 class="h-display">${esc(m.title)}</h1></header>
      ${motionHost('motion', [m.id])}${relatedLessons(m)}
      <nav class="pager">${prev ? `<a href="#motion-${prev.id}"><small>上一个动作</small><b>${esc(prev.title)}</b></a>` : '<span></span>'}${next ? `<a class="next" href="#motion-${next.id}"><small>下一个动作</small><b>${esc(next.title)}</b></a>` : ''}</nav></div>`
  }
  V.model = r => {
    const m = MODELS.find(x => x.id === r.id)
    if (!m) return notFound()
    return `<div class="read mo-page"><a class="back" href="#motions">${icon('left')}3D 动作</a><header class="article-head"><div class="chips"><span class="chip">器材模型</span></div><h1 class="h-display">${esc(m.title)}</h1></header>${motionHost('model', [m.id])}${relatedLessons(m)}</div>`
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
  const SURF = { hard: '硬地', clay: '红土', grass: '草地', carpet: '地毯', mixed: '多种场地' }
  const venueRow = r => `<a class="row" href="#venue-${r.id}"><b>${esc(r.cn)}${r.name ? ` <span class="en">${esc(r.name)}</span>` : ''}</b><p>${esc(r.summary || '')}</p><div class="meta"><span class="chip">${esc(r.city)}</span>${r.when ? `<span class="chip">${esc(r.when)}</span>` : ''}${r.surface ? `<span class="chip">${SURF[r.surface]}</span>` : ''}</div></a>`
  V.map = () => {
    if (!VENUES.length || !MAPV) return notFound()
    const g = ui.mapKind, ls = VENUES.filter(r => MAPV.inKind(r, g))
    return `<div class="wrap"><header class="page-head"><h1 class="h-display">世界上的网球场</h1><p class="lede">${VENUES.length} 个地方：四大满贯和重要赛事的球场，国内能订到的公共场馆，还有几所有名的网校。点一个，看它是什么场地、怎么去、普通人能不能打。</p></header>
      <div class="chips map-regions" role="group" aria-label="按类型看">${MAPV.KINDS.map(([v, n]) => `<button type="button" class="chip" data-act="map-kind" data-v="${v}" aria-pressed="${v === g}">${n} <span class="num">${VENUES.filter(r => MAPV.inKind(r, v)).length}</span></button>`).join('')}</div>
      <div data-mo-host="world:"></div>
      <p class="fine">挤在一起的点，点一下会先放大。陆地轮廓来自 Natural Earth；这里只画陆地，不画国界。地点是挑选过的，不是全部，也不代表排名。</p>
      <div class="rows map-rows">${ls.map(venueRow).join('')}</div></div>`
  }
  V.venue = r => {
    const s = VENUES.find(x => x.id === r.id)
    if (!s || !MAPV) return notFound()
    const km = (a, b) => { const k = Math.PI / 180, x = (a.lon - b.lon) * k * Math.cos((a.lat + b.lat) / 2 * k), y = (a.lat - b.lat) * k; return Math.hypot(x, y) * 6371 }
    const near = VENUES.filter(x => x !== s).map(x => [km(s, x), x]).sort((a, b) => a[0] - b[0]).slice(0, 3), art = s.article && DB.articles.get(s.article)
    const facts = [s.surface ? ['场地', SURF[s.surface] + (s.surfaceNote ? '，' + s.surfaceNote : '')] : null, s.courts ? ['球场数量', s.courts] : null, s.when ? ['赛事时间', s.when] : null, s.event ? ['主要赛事', s.event] : null, s.seats ? ['中心球场座位', s.seats] : null].filter(Boolean)
    const ext = (u, t, cls) => `<a class="btn ${cls}" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`
    return `<article class="read venue"><a class="back" href="#map">${icon('left')}球场地图</a>
      <header class="article-head"><div class="chips"><span class="chip">${esc(s.city)}</span><span class="chip">${(MAPV.KINDS.find(k => k[0] === s.kind) || [])[1] || ''}</span></div><h1 class="h-display">${esc(s.cn)}</h1>${s.name ? `<p class="en">${esc(s.name)}</p>` : ''}${s.summary ? `<p class="lede">${esc(s.summary)}</p>` : ''}</header>
      <figure class="fig venue-court">${MAPV.courtPicture(s.surface)}<figcaption>${s.surface ? SURF[s.surface] + '球场的示意图，不是这里的实景' : '球场示意图'}</figcaption></figure>
      ${facts.length ? `<dl class="facts">${facts.map(f => `<div><dt>${f[0]}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>` : ''}
      <div class="prose">${s.highlights ? `<h2>特点</h2><ul>${s.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}${[['play', '普通人能在这里打吗'], ['get', '怎么去'], ['watch', '去之前留意']].filter(q => s[q[0]]).map(q => `<h2>${q[1]}</h2><p>${esc(s[q[0]])}</p>`).join('')}</div>
      <div class="venue-links">${s.site ? ext(s.site, '打开官方网站', '') : ''}</div>
      ${art ? `<div class="section-title"><h2>相关文章</h2></div><div class="rows" style="margin-top:0">${articleRow(art)}</div>` : ''}
      <div class="section-title"><h2>离得近的球场</h2></div><div class="rows" style="margin-top:0">${near.map(q => venueRow(q[1])).join('')}</div>
      ${s.sources ? `<details class="sources"><summary>资料来源 · 核对于 ${esc(s.checked || '')}</summary><ul>${s.sources.map(q => `<li><a href="${esc(q.kind === '地图' ? `https://www.openstreetmap.org/?mlat=${s.lat}&mlon=${s.lon}#map=16/${s.lat}/${s.lon}` : q.url)}" target="_blank" rel="noopener">${esc(q.title)}</a>（${esc(q.kind || '')}）</li>`).join('')}</ul></details>` : ''}</article>`
  }

  const starCtx = () => ({ esc, icon, md, articleExists: id => DB.articles.has(id), motionExists: id => (window.TN_MOTIONS || []).some(m => m.id === id) })
  V.stars = V.star = V.event = r => (window.TN_STARS && window.TN_STARS.render(r, starCtx())) || notFound()
  const notFound = () => `<div class="wrap"><div class="empty">没有找到这个页面。<a href="#course">回到课程</a></div></div>`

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
    document.title = (r.name !== 'home' && h1 ? h1.textContent.trim() + ' · ' : '') + '底线 从零学网球'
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
    else if (act === 'qa-open') { ui.qaTopic = '全部'; ui.qaOpen = el.dataset.id }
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
      const shown = DB.glossary.filter(x => (ui.glossCat === '全部' || (ui.glossCat === '只看黑话' ? x.xhs : x.cat === ui.glossCat)) && (!q || [x.term, x.en, x.def, ...(x.aka || [])].join(' ').toLowerCase().includes(q)))
      const box = document.getElementById('terms'); if (box) box.innerHTML = termCards(shown)
    }
  })
  document.addEventListener('submit', e => e.preventDefault())
  // Tap a book picture to see it large; tap again, or press Esc, to close.
  const zoom = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'zoom', hidden: true }))
  zoom.setAttribute('role', 'dialog'); zoom.setAttribute('aria-label', '放大的配图')
  const closeZoom = () => { if (!zoom.hidden) { zoom.hidden = true; zoom.innerHTML = ''; document.documentElement.classList.remove('zooming') } }
  zoom.addEventListener('click', closeZoom)
  document.addEventListener('click', e => {
    const im = e.target.closest && e.target.closest('figure.shot img')
    if (!im) return
    zoom.innerHTML = `<img src="${esc(im.getAttribute('src'))}" alt="${esc(im.alt)}"><button type="button" aria-label="关闭">×</button>`
    zoom.hidden = false; document.documentElement.classList.add('zooming'); zoom.querySelector('button').focus()
  })
  // Back to top, once the page has scrolled well past the first screen.
  const toTop = document.body.appendChild(Object.assign(document.createElement('button'), { className: 'to-top', type: 'button', hidden: true, innerHTML: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>' }))
  toTop.setAttribute('aria-label', '回到顶部')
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
