/* 底线 · 热身跟练：a guided timer through the warm-up and the cool-down. Loaded after tools.js. Doses follow data/guide-warmup.js and guide-fitness.js. */
;(function () {
  'use strict'
  const TOOLS = window.TN_TOOLS; if (!TOOLS) return
  // [name, seconds, cue, 3D motion id or '']
  const SETS = {
    full: { name: '10 minutes before playing', note: 'Four blocks in order: jog to get warm, open up the big joints, shoulders and trunk rotation, then speed up and brake with your feet. By the end you should be sweating lightly and still able to speak in full sentences.', steps: [
      ['Jog', 60, 'Jog around the court or on the spot. Go at a pace where you can still speak in full sentences.', ''],
      ['Side shuffle', 45, 'Face the net and shuffle left and right. Don\'t bring your feet together, and stay low.', 'bs-side-shuffle'],
      ['Crossover steps and backpedaling', 45, 'Two lengths of crossover steps, then run backward. Look behind you for balls on the ground before you back up.', 'bs-crossover'],
      ['Lunge with rotation', 60, 'Step out and sink down, turning your chest toward the front leg. 6–8 per side, starting small and getting bigger.', 'bd-warmup-lunge'],
      ['Side lunge', 45, 'Toes forward, sit your hips back and shift your weight from side to side. 6–8 per side.', 'wu-side-lunge'],
      ['Front-to-back leg swings', 40, 'Hold the fence or net post and swing a straight leg forward and back. 8 per side, no wild swinging.', 'wu-leg-swing'],
      ['Knee hug walk', 40, 'Take a step and hug one knee. Keep the standing leg straight and don\'t lean back.', 'wu-knee-hug'],
      ['Shoulder circles', 45, 'Arms out to the sides: small circles first, then big ones. Keep your ribs down and don\'t push your belly out.', 'bd-arm-circles'],
      ['External rotation', 40, 'Elbows against your ribs, rotate your forearms outward and bring them slowly back. 15 reps, until the back of your shoulders feels warm.', 'wu-shoulder-er'],
      ['Unit turn', 45, 'Feet shoulder-width apart, hold your racket and turn your chest left and right; let your heels turn with it. 10 turns in total.', 'wu-torso-twist'],
      ['Shadow swings', 45, 'A few slow forehand, backhand and serve swings, going from slow to faster, never at full power.', 'bd-shadow'],
      ['Hops into split step', 45, 'A few small hops on the spot, land in a split step, then push off one step to the side right away and stop.', 'wu-split-hop'],
      ['Sprint and side braking', 45, 'Split step, sprint three or four steps forward and stop, then push off one step to each side. Start at 70% effort.', 'bs-first-step'],
    ], after: ['Take your racket on court and start with 3 minutes of mini tennis inside the service boxes', 'Move back to the baseline and rally, building up ball speed bit by bit', 'Hit a few volleys and overheads at the net', 'Start serving at 50% power, **don\'t hit your first serve at full power**'] },
    short: { name: 'Only 5 minutes', note: 'Even if you\'re late, don\'t start playing right away. Do a little of each block, then play a few extra minutes of mini tennis, and no full-power serves in the first two games.', steps: [
      ['Jog into side shuffles', 90, 'Jog for half a minute, then side shuffles, crossover steps and backpedaling.', 'bs-side-shuffle'],
      ['Lunge with rotation', 45, '4–5 per side, turning your chest toward the front leg.', 'bd-warmup-lunge'],
      ['Side lunge', 45, 'Shift your weight from side to side, sitting your hips back.', 'wu-side-lunge'],
      ['Arm circles and shoulder external rotation', 60, 'Circles from small to big, then 10 external rotations.', 'bd-arm-circles'],
      ['Split steps and braking', 60, 'Small hops into split steps, then push off and stop to each side, 4 times each.', 'wu-split-hop'],
    ], after: ['Start with mini tennis on court, two or three minutes longer than usual', 'Serve at only 70% power for the first two games'] },
    cool: { name: '8-minute cool-down after playing', note: 'Don\'t sit down right after playing. Walk slowly first to bring your heart rate down, then do static stretches: hold each position still, feeling a pull but no pain, without bouncing. If you have time, make the walk a full 5 minutes.', steps: [
      ['Walk and drink', 120, 'Walk slowly around the court, sip water and wait for your breathing to settle.', ''],
      ['Calf · left', 30, 'Lunge against a wall, back leg straight, heel firmly on the ground.', 'cd-calf-stretch'],
      ['Calf · right', 30, 'Switch legs, toes pointing straight ahead.', 'cd-calf-stretch'],
      ['Hamstring · left', 30, 'One foot in front with toes up, hinge forward at the hips, back straight.', 'cd-hamstring'],
      ['Hamstring · right', 30, 'Switch legs. Don\'t round your back to reach your toes.', 'cd-hamstring'],
      ['Front of hip · left', 30, 'Kneel on your left knee in a lunge, push your pelvis forward and keep your upper body upright. Put a towel under the knee.', ''],
      ['Front of hip · right', 30, 'Switch sides. Don\'t let your lower back sag.', ''],
      ['Glutes · left', 30, 'Sit, or hold a wall, rest one ankle on the opposite knee and lean your upper body forward.', ''],
      ['Glutes · right', 30, 'Switch sides.', ''],
      ['Chest', 30, 'Clasp your hands behind your back, lift your chest, shoulders back and down.', ''],
      ['Rear shoulder · racket arm', 30, 'Bring your arm across your chest and use the other hand just above the elbow to draw it in.', 'cd-cross-arm'],
      ['Rear shoulder · other arm', 30, 'Switch sides. Don\'t shrug your shoulders.', 'cd-cross-arm'],
      ['Forearm · racket arm', 30, 'Arm straight, palm down, gently press the back of the hand down with your other hand.', ''],
    ], after: ['Eat something and rehydrate within half an hour', 'Stabbing pain, swelling, or still sore the next day: see [Can you keep playing with pain?](#a-injury-play-or-stop)', 'Jot down what went well and where you got stuck today: [Tennis diary](#tool-log)'] },
  }
  let run = null // { id: interval, ac }
  const stop = () => { if (run) { clearInterval(run.id); try { run.ac && run.ac.close() } catch (e) { /* already closed */ } run = null } }
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
  const total = k => SETS[k].steps.reduce((n, s) => n + s[1], 0)

  const tool = {
    id: 'warmup', name: 'Guided warm-up', icon: 'flame', desc: '10 minutes before playing, 5 minutes when rushed, 8-minute cool-down after: guided step by step with a countdown',
    render(c) {
      const k = (c.state.tools.warmup || {}).set || 'full', S = SETS[k]
      const has = id => id && (window.TN_MOTIONS || []).some(m => m.id === id)
      return `
        <div class="filters"><span class="label">Routine</span><div class="chips">${Object.entries(SETS).map(([id, s]) => `<button class="chip" type="button" data-wu-set="${id}" aria-pressed="${id === k}">${s.name}</button>`).join('')}</div></div>
        <p class="wu-note">${S.note}</p>
        <div class="wu" data-wu="${k}">
          <div class="wu-now"><span class="wu-count num" data-wu-count>${fmt(total(k))}</span><div><small data-wu-pos>${S.steps.length} steps · ${fmt(total(k))}</small><b data-wu-name>Start when you're ready</b><p data-wu-cue>Put your phone where you can see it by the court and turn the sound on. It beeps at every new exercise.</p><a class="wu-3d" data-wu-3d hidden>See 3D demo</a></div></div>
          <div class="wu-bar"><i data-wu-bar></i></div>
          <div class="wu-btns"><button type="button" class="btn primary" data-wu-go>Start</button><button type="button" class="btn" data-wu-prev>Previous</button><button type="button" class="btn" data-wu-next>Next</button><button type="button" class="btn ghost" data-wu-reset>Restart</button></div>
          <ol class="wu-list">${S.steps.map((s, i) => `<li data-wu-i="${i}"><button type="button" data-wu-jump="${i}"><span class="num">${s[1]} sec</span><b>${c.esc(s[0])}</b><span>${c.esc(s[2])}</span></button>${has(s[3]) ? `<a href="#motion-${s[3]}" aria-label="3D demo of ${c.esc(s[0])}">${c.icon('cube')}</a>` : ''}</li>`).join('')}</ol>
        </div>
        <div class="panel"><h3>${k === 'cool' ? 'After stretching' : 'When you\'re done'}</h3><ul>${S.after.map(t => `<li>${c.md(t)}</li>`).join('')}</ul></div>
        <p class="disclaimer" style="margin-top:12px">Build dynamic moves from small to big, no wild swinging; save long static stretches for after you play. If a move gives you a stabbing pain, skip it. Early in the morning, in the cold or if you're over 50, do the jogging and lunge steps twice. Full details in <a href="#sec-warmup">Warm-up and cool-down</a>.</p>`
    },
    bind(root, c) {
      stop()
      const box = root.querySelector('[data-wu]'); if (!box) return
      const k = box.dataset.wu, steps = SETS[k].steps, q = s => box.querySelector(s)
      let i = -1, left = 0
      const beep = (f, n) => { if (!run || !run.ac) return; for (let j = 0; j < (n || 1); j++) { const o = run.ac.createOscillator(), g = run.ac.createGain(), t = run.ac.currentTime + j * 0.22; o.frequency.value = f; g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g).connect(run.ac.destination); o.start(t); o.stop(t + 0.18) } }
      const paint = () => {
        const done = i >= steps.length, s = steps[i]
        q('[data-wu-count]').textContent = done ? 'Done' : s ? fmt(left) : fmt(total(k))
        q('[data-wu-name]').textContent = done ? (k === 'cool' ? 'Cool-down complete' : 'Warmed up. Grab your racket and get on court') : s ? s[0] : 'Start when you\'re ready'
        q('[data-wu-cue]').textContent = done ? (k === 'cool' ? 'Pack up, and don\'t leave any balls behind.' : 'Start with mini tennis, and don\'t hit your first serve at full power.') : s ? s[2] : 'Put your phone where you can see it by the court and turn the sound on. It beeps at every new exercise.'
        q('[data-wu-pos]').textContent = s ? `Step ${i + 1} of ${steps.length}${steps[i + 1] ? ' · Next: ' + steps[i + 1][0] : ' · Last one'}` : `${steps.length} steps · ${fmt(total(k))}`
        const spent = steps.slice(0, Math.max(0, i)).reduce((n, x) => n + x[1], 0) + (s ? s[1] - left : 0)
        q('[data-wu-bar]').style.width = (done ? 100 : Math.round(spent / total(k) * 100)) + '%'
        box.querySelectorAll('[data-wu-i]').forEach((li, n) => { li.classList.toggle('on', n === i); li.classList.toggle('done', n < i) })
        const a = q('[data-wu-3d]'), has = s && s[3] && (window.TN_MOTIONS || []).some(m => m.id === s[3])
        a.hidden = !has; if (has) a.href = '#motion-' + s[3]
        q('[data-wu-go]').textContent = run ? 'Pause' : i < 0 || done ? 'Start' : 'Resume'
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
