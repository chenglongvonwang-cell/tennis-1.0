/* 底线 · 热身跟练：a guided timer through the warm-up and the cool-down. Loaded after tools.js. Doses follow data/guide-warmup.js and guide-fitness.js. */
;(function () {
  'use strict'
  const TOOLS = window.TN_TOOLS; if (!TOOLS) return
  // [name, seconds, cue, 3D motion id or '']
  const SETS = {
    full: { name: '上场前 10 分钟', note: '四块按顺序：慢慢跑热、大关节动开、肩和转体、脚下加速刹车。做完应该微微出汗，还能说整句话。', steps: [
      ['慢跑', 60, '绕场边或原地慢跑。速度以能说整句话为准。', ''],
      ['侧滑步', 45, '面朝球网左右滑，两脚不并拢，重心压低。', 'bs-side-shuffle'],
      ['交叉步和后退跑', 45, '交叉步两趟，再后退跑。后退前先回头看地上有没有球。', 'bs-crossover'],
      ['弓步转体', 60, '跨一步蹲下，胸口转向前腿那边。每侧 6–8 次，幅度由小到大。', 'bd-warmup-lunge'],
      ['侧弓步', 45, '脚尖朝前，臀往后坐，左右换重心。每侧 6–8 次。', 'wu-side-lunge'],
      ['前后摆腿', 40, '扶着挡网或网柱，直腿前后摆。每侧 8 次，不猛甩。', 'wu-leg-swing'],
      ['抱膝走', 40, '走一步抱一次膝，支撑腿站直，上身不后仰。', 'wu-knee-hug'],
      ['肩部绕环', 45, '先平举画小圈，再画大圈。肋骨收住，不挺肚子。', 'bd-arm-circles'],
      ['肩外旋', 40, '肘贴着肋骨，前臂向外打开再慢慢回来。15 次，肩膀后面发热。', 'wu-shoulder-er'],
      ['转体', 45, '双脚与肩同宽，拿着拍子左右转胸口，脚跟可以跟着转。左右共 10 次。', 'wu-torso-twist'],
      ['持拍空挥', 45, '正手、反手、发球动作各慢挥几次，由慢到快，不用全力。', 'bd-shadow'],
      ['小跳接分腿垫步', 45, '原地小跳几下，分腿落地，马上向一侧蹬出一步刹住。', 'wu-split-hop'],
      ['前冲和侧向刹车', 45, '垫步后向前冲三四步停住，再左右各蹬一步。从七成力开始。', 'bs-first-step'],
    ], after: ['拿拍进场，先在发球区里打小场 3 分钟', '退到底线对拉，球速一点点加', '网前截击、高压各打几个', '发球从五成力开始，**第一个发球不要全力**'] },
    short: { name: '只有 5 分钟', note: '迟到了也别直接开打。每一块都留一点，然后小场多打几分钟，前两局不发全力球。', steps: [
      ['慢跑接侧滑步', 90, '慢跑半分钟，接侧滑步、交叉步、后退跑。', 'bs-side-shuffle'],
      ['弓步转体', 45, '每侧 4–5 次，胸口转向前腿那边。', 'bd-warmup-lunge'],
      ['侧弓步', 45, '左右换重心，臀往后坐。', 'wu-side-lunge'],
      ['肩部绕环和肩外旋', 60, '绕环由小到大，再做肩外旋 10 次。', 'bd-arm-circles'],
      ['垫步和刹车', 60, '小跳接分腿垫步，左右各蹬一步刹住，各 4 次。', 'wu-split-hop'],
    ], after: ['进场先打小场，比平时多打两三分钟', '前两局发球只用七成力'] },
    cool: { name: '打完放松 8 分钟', note: '打完别马上坐下。先慢走把心率降下来，再做静态拉伸：每个姿势停住不动，有拉扯感、不疼、不弹。时间够就把慢走走满 5 分钟。', steps: [
      ['慢走，喝水', 120, '绕场慢走，小口喝水，等呼吸平下来。', ''],
      ['小腿 · 左', 30, '弓步推墙，后腿伸直，脚跟踩住地面。', 'cd-calf-stretch'],
      ['小腿 · 右', 30, '换另一条腿，脚尖朝正前方。', 'cd-calf-stretch'],
      ['大腿后侧 · 左', 30, '一脚在前脚尖翘起，屈髋向前，背挺直。', 'cd-hamstring'],
      ['大腿后侧 · 右', 30, '换另一条腿，不要弓背去够脚尖。', 'cd-hamstring'],
      ['髋前侧 · 左', 30, '左膝跪地成弓步，骨盆往前送，上身立直。膝下垫毛巾。', ''],
      ['髋前侧 · 右', 30, '换另一侧，腰不要塌。', ''],
      ['臀部 · 左', 30, '坐下或扶墙，一只脚踝搭在另一侧膝上，上身前倾。', ''],
      ['臀部 · 右', 30, '换另一侧。', ''],
      ['胸', 30, '双手在背后相扣，挺胸，肩膀往后往下。', ''],
      ['肩后侧 · 持拍手', 30, '手臂横过胸前，另一只手在肘上方抱住往里带。', 'cd-cross-arm'],
      ['肩后侧 · 另一只手', 30, '换另一侧，肩膀不要耸起来。', 'cd-cross-arm'],
      ['前臂 · 持拍手', 30, '手臂伸直、掌心朝下，另一只手把手背轻轻往下压。', ''],
    ], after: ['半小时内吃点东西、把水补上', '哪里刺痛、肿、第二天还疼：看[疼了还能不能打](#a-injury-play-or-stop)', '记一句今天哪里顺、哪里卡：[打球日记](#tool-log)'] },
  }
  let run = null // { id: interval, ac }
  const stop = () => { if (run) { clearInterval(run.id); try { run.ac && run.ac.close() } catch (e) { /* already closed */ } run = null } }
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
  const total = k => SETS[k].steps.reduce((n, s) => n + s[1], 0)

  const tool = {
    id: 'warmup', name: '热身跟练', icon: 'flame', desc: '上场前 10 分钟、赶时间 5 分钟、打完放松 8 分钟，一步一步倒计时带着做',
    render(c) {
      const k = (c.state.tools.warmup || {}).set || 'full', S = SETS[k]
      const has = id => id && (window.TN_MOTIONS || []).some(m => m.id === id)
      return `
        <div class="filters"><span class="label">做哪一套</span><div class="chips">${Object.entries(SETS).map(([id, s]) => `<button class="chip" type="button" data-wu-set="${id}" aria-pressed="${id === k}">${s.name}</button>`).join('')}</div></div>
        <p class="wu-note">${S.note}</p>
        <div class="wu" data-wu="${k}">
          <div class="wu-now"><span class="wu-count num" data-wu-count>${fmt(total(k))}</span><div><small data-wu-pos>共 ${S.steps.length} 步 · ${fmt(total(k))}</small><b data-wu-name>准备好了就开始</b><p data-wu-cue>手机放在场边能看到的地方，声音打开。每换一个动作会响一声。</p><a class="wu-3d" data-wu-3d hidden>看 3D 示范</a></div></div>
          <div class="wu-bar"><i data-wu-bar></i></div>
          <div class="wu-btns"><button type="button" class="btn primary" data-wu-go>开始</button><button type="button" class="btn" data-wu-prev>上一步</button><button type="button" class="btn" data-wu-next>下一步</button><button type="button" class="btn ghost" data-wu-reset>重来</button></div>
          <ol class="wu-list">${S.steps.map((s, i) => `<li data-wu-i="${i}"><button type="button" data-wu-jump="${i}"><span class="num">${s[1]} 秒</span><b>${c.esc(s[0])}</b><span>${c.esc(s[2])}</span></button>${has(s[3]) ? `<a href="#motion-${s[3]}" aria-label="${c.esc(s[0])}的 3D 示范">${c.icon('cube')}</a>` : ''}</li>`).join('')}</ol>
        </div>
        <div class="panel"><h3>${k === 'cool' ? '拉完以后' : '做完以后'}</h3><ul>${S.after.map(t => `<li>${c.md(t)}</li>`).join('')}</ul></div>
        <p class="disclaimer" style="margin-top:12px">动态动作由小到大，不猛甩；静态拉伸只在打完以后做长的。哪个动作一做就刺痛，跳过它。清晨、天冷或 50 岁以上，把慢跑和弓步那几步各做两遍。完整说明在<a href="#sec-warmup">热身与放松</a>。</p>`
    },
    bind(root, c) {
      stop()
      const box = root.querySelector('[data-wu]'); if (!box) return
      const k = box.dataset.wu, steps = SETS[k].steps, q = s => box.querySelector(s)
      let i = -1, left = 0
      const beep = (f, n) => { if (!run || !run.ac) return; for (let j = 0; j < (n || 1); j++) { const o = run.ac.createOscillator(), g = run.ac.createGain(), t = run.ac.currentTime + j * 0.22; o.frequency.value = f; g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g).connect(run.ac.destination); o.start(t); o.stop(t + 0.18) } }
      const paint = () => {
        const done = i >= steps.length, s = steps[i]
        q('[data-wu-count]').textContent = done ? '完成' : s ? fmt(left) : fmt(total(k))
        q('[data-wu-name]').textContent = done ? (k === 'cool' ? '放松做完了' : '热好了，拿拍进场') : s ? s[0] : '准备好了就开始'
        q('[data-wu-cue]').textContent = done ? (k === 'cool' ? '收拾东西，别落下散球。' : '先打小场，第一个发球不要全力。') : s ? s[2] : '手机放在场边能看到的地方，声音打开。每换一个动作会响一声。'
        q('[data-wu-pos]').textContent = s ? `第 ${i + 1} 步，共 ${steps.length} 步${steps[i + 1] ? ' · 下一个：' + steps[i + 1][0] : ' · 最后一个'}` : `共 ${steps.length} 步 · ${fmt(total(k))}`
        const spent = steps.slice(0, Math.max(0, i)).reduce((n, x) => n + x[1], 0) + (s ? s[1] - left : 0)
        q('[data-wu-bar]').style.width = (done ? 100 : Math.round(spent / total(k) * 100)) + '%'
        box.querySelectorAll('[data-wu-i]').forEach((li, n) => { li.classList.toggle('on', n === i); li.classList.toggle('done', n < i) })
        const a = q('[data-wu-3d]'), has = s && s[3] && (window.TN_MOTIONS || []).some(m => m.id === s[3])
        a.hidden = !has; if (has) a.href = '#motion-' + s[3]
        q('[data-wu-go]').textContent = run ? '暂停' : i < 0 || done ? '开始' : '继续'
      }
      const go = n => { i = n; left = steps[i] ? steps[i][1] : 0; if (i >= steps.length) { beep(1320, 3); const ac = run && run.ac; if (run) clearInterval(run.id); run = null; setTimeout(() => { try { ac && ac.close() } catch (e) { /* closed */ } }, 900) } else beep(880, 1); paint() }
      const tick = () => { if (!box.isConnected) return stop(); if (--left <= 0) return go(i + 1); if (left <= 3) beep(660, 1); paint() }
      box.addEventListener('click', e => {
        const t = e.target.closest('button'); if (!t) return
        if (t.dataset.wuGo != null) {
          if (run) { stop(); return paint() }
          let ac = null; try { ac = new (window.AudioContext || window.webkitAudioContext)() } catch (err) { /* silent mode still counts down */ }
          run = { ac, id: setInterval(tick, 1000) }
          if (i < 0 || i >= steps.length) go(0); else paint()
        } else if (t.dataset.wuNext != null) go(Math.min(steps.length, i + 1))
        else if (t.dataset.wuPrev != null) go(Math.max(0, i - 1))
        else if (t.dataset.wuReset != null) { stop(); i = -1; left = 0; paint() }
        else if (t.dataset.wuJump != null) go(+t.dataset.wuJump)
      })
      root.addEventListener('click', e => { const b = e.target.closest('[data-wu-set]'); if (!b) return; stop(); c.state.tools.warmup = { set: b.dataset.wuSet }; c.save(); c.rerender() })
    },
  }
  TOOLS.splice(1, 0, tool) // right after 今天练什么
  window.addEventListener('hashchange', () => { if (!/^#tool-warmup/.test(location.hash)) stop() })
})()
