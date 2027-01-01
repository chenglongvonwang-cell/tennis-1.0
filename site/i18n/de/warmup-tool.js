/* 底线 · 热身跟练：a guided timer through the warm-up and the cool-down. Loaded after tools.js. Doses follow data/guide-warmup.js and guide-fitness.js. */
;(function () {
  'use strict'
  const TOOLS = window.TN_TOOLS; if (!TOOLS) return
  // [name, seconds, cue, 3D motion id or '']
  const SETS = {
    full: { name: '10 Minuten vor dem Spielen', note: 'Vier Blöcke der Reihe nach: locker warmlaufen, große Gelenke mobilisieren, Schultern und Rumpfrotation, dann mit den Füßen beschleunigen und bremsen. Danach solltest du leicht schwitzen und noch in ganzen Sätzen sprechen können.', steps: [
      ['Lockeres Laufen', 60, 'Lauf locker um den Platz oder auf der Stelle. Nur so schnell, dass du noch in ganzen Sätzen sprechen kannst.', ''],
      ['Sidesteps', 45, 'Mit Blick zum Netz nach links und rechts sliden. Die Füße nicht schließen, Schwerpunkt tief.', 'bs-side-shuffle'],
      ['Kreuzschritte und Rückwärtslaufen', 45, 'Zwei Bahnen Kreuzschritte, dann rückwärts laufen. Schau vorher nach hinten, ob dort Bälle liegen.', 'bs-crossover'],
      ['Ausfallschritt mit Rotation', 60, 'Mach einen Schritt, geh tief und dreh die Brust zum vorderen Bein. 6–8 pro Seite, Bewegung langsam vergrößern.', 'bd-warmup-lunge'],
      ['Seitlicher Ausfallschritt', 45, 'Zehen nach vorn, Po nach hinten schieben und das Gewicht von Seite zu Seite verlagern. 6–8 pro Seite.', 'wu-side-lunge'],
      ['Beinpendel vor und zurück', 40, 'Halt dich am Zaun oder Netzpfosten fest und schwing das gestreckte Bein vor und zurück. 8 pro Seite, nicht reißen.', 'wu-leg-swing'],
      ['Gehen mit Knieumarmen', 40, 'Ein Schritt, ein Knie zur Brust ziehen. Standbein gestreckt, Oberkörper nicht nach hinten lehnen.', 'wu-knee-hug'],
      ['Schulterkreisen', 45, 'Arme seitlich ausgestreckt erst kleine, dann große Kreise. Rippen unten halten, kein Hohlkreuz.', 'bd-arm-circles'],
      ['Außenrotation', 40, 'Ellbogen an die Rippen, Unterarme nach außen drehen und langsam zurück. 15 Wiederholungen, bis die Schulterrückseite warm wird.', 'wu-shoulder-er'],
      ['Schulterdrehung', 45, 'Füße schulterbreit, Schläger in der Hand, Brust nach links und rechts drehen, die Fersen dürfen mitdrehen. Insgesamt 10-mal.', 'wu-torso-twist'],
      ['Schattenschwünge', 45, 'Ein paar langsame Vorhand-, Rückhand- und Aufschlagschwünge, von langsam zu schnell, nicht mit voller Kraft.', 'bd-shadow'],
      ['Hüpfer mit Split-Step', 45, 'Ein paar kleine Sprünge auf der Stelle, im Split-Step landen, sofort einen Schritt zur Seite abdrücken und abstoppen.', 'wu-split-hop'],
      ['Antritt und seitliches Abbremsen', 45, 'Nach dem Split-Step drei, vier Schritte nach vorn sprinten und stoppen, dann je einen Schritt nach links und rechts. Mit 70 % Tempo beginnen.', 'bs-first-step'],
    ], after: ['Mit dem Schläger auf den Platz, zuerst 3 Minuten Kleinfeld in den Aufschlagfeldern', 'Zurück an die Grundlinie, Ballwechsel und das Tempo langsam steigern', 'Am Netz ein paar Volleys und Schmetterbälle', 'Aufschläge mit halber Kraft beginnen, **den ersten Aufschlag nicht voll durchziehen**'] },
    short: { name: 'Nur 5 Minuten', note: 'Auch wenn du spät dran bist: nicht direkt loslegen. Mach von jedem Block ein bisschen, spiel dann ein paar Minuten länger Kleinfeld und schlag in den ersten zwei Spielen nicht mit voller Kraft auf.', steps: [
      ['Laufen und Sidesteps', 90, 'Eine halbe Minute locker laufen, dann Sidesteps, Kreuzschritte und rückwärts laufen.', 'bs-side-shuffle'],
      ['Ausfallschritt mit Rotation', 45, '4–5 pro Seite, Brust zum vorderen Bein drehen.', 'bd-warmup-lunge'],
      ['Seitlicher Ausfallschritt', 45, 'Gewicht von Seite zu Seite verlagern, Po nach hinten.', 'wu-side-lunge'],
      ['Schulterkreisen und Außenrotation', 60, 'Kreise von klein nach groß, dann 10-mal Außenrotation.', 'bd-arm-circles'],
      ['Split-Steps und Abstoppen', 60, 'Kleine Sprünge in den Split-Step, dann nach links und rechts abdrücken und stoppen, je 4-mal.', 'wu-split-hop'],
    ], after: ['Erst Kleinfeld spielen, zwei, drei Minuten länger als sonst', 'In den ersten zwei Spielen nur mit 70 % Kraft aufschlagen'] },
    cool: { name: '8 Minuten Cool-down nach dem Spielen', note: 'Setz dich nach dem Spielen nicht sofort hin. Geh erst langsam, damit der Puls sinkt, dann dehne statisch: jede Position ruhig halten, es zieht, tut aber nicht weh, nicht wippen. Wenn die Zeit reicht, geh volle 5 Minuten.', steps: [
      ['Gehen und trinken', 120, 'Geh langsam um den Platz, trink in kleinen Schlucken, bis sich die Atmung beruhigt.', ''],
      ['Wade · links', 30, 'Im Ausfallschritt gegen die Wand drücken, hinteres Bein gestreckt, Ferse am Boden.', 'cd-calf-stretch'],
      ['Wade · rechts', 30, 'Anderes Bein, Fußspitze genau nach vorn.', 'cd-calf-stretch'],
      ['Oberschenkelrückseite · links', 30, 'Einen Fuß nach vorn, Zehen hoch, aus der Hüfte nach vorn beugen, Rücken gerade.', 'cd-hamstring'],
      ['Oberschenkelrückseite · rechts', 30, 'Anderes Bein. Nicht mit rundem Rücken zu den Zehen greifen.', 'cd-hamstring'],
      ['Hüftbeuger · links', 30, 'Im Ausfallschritt aufs linke Knie, Becken nach vorn schieben, Oberkörper aufrecht. Handtuch unters Knie.', ''],
      ['Hüftbeuger · rechts', 30, 'Seite wechseln, nicht ins Hohlkreuz fallen.', ''],
      ['Gesäß · links', 30, 'Im Sitzen oder an der Wand abgestützt einen Knöchel aufs andere Knie legen, Oberkörper vorbeugen.', ''],
      ['Gesäß · rechts', 30, 'Seite wechseln.', ''],
      ['Brust', 30, 'Hände hinter dem Rücken verschränken, Brust raus, Schultern nach hinten unten.', ''],
      ['Hintere Schulter · Schlagarm', 30, 'Arm quer vor die Brust, mit der anderen Hand oberhalb des Ellbogens heranziehen.', 'cd-cross-arm'],
      ['Hintere Schulter · anderer Arm', 30, 'Seite wechseln, Schultern nicht hochziehen.', 'cd-cross-arm'],
      ['Unterarm · Schlagarm', 30, 'Arm gestreckt, Handfläche nach unten, mit der anderen Hand den Handrücken sanft nach unten drücken.', ''],
    ], after: ['Innerhalb einer halben Stunde etwas essen und Flüssigkeit auffüllen', 'Stechender Schmerz, Schwellung oder am nächsten Tag noch Schmerzen: siehe [Kann ich mit Schmerzen weiterspielen?](#a-injury-play-or-stop)', 'Notier kurz, was heute lief und wo es gehakt hat: [Tennistagebuch](#tool-log)'] },
  }
  let run = null // { id: interval, ac }
  const stop = () => { if (run) { clearInterval(run.id); try { run.ac && run.ac.close() } catch (e) { /* already closed */ } run = null } }
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
  const total = k => SETS[k].steps.reduce((n, s) => n + s[1], 0)

  const tool = {
    id: 'warmup', name: 'Warm-up zum Mitmachen', icon: 'flame', desc: '10 Minuten vor dem Spielen, 5 Minuten bei Eile, 8 Minuten Cool-down danach: Schritt für Schritt mit Countdown',
    render(c) {
      const k = (c.state.tools.warmup || {}).set || 'full', S = SETS[k]
      const has = id => id && (window.TN_MOTIONS || []).some(m => m.id === id)
      return `
        <div class="filters"><span class="label">Programm</span><div class="chips">${Object.entries(SETS).map(([id, s]) => `<button class="chip" type="button" data-wu-set="${id}" aria-pressed="${id === k}">${s.name}</button>`).join('')}</div></div>
        <p class="wu-note">${S.note}</p>
        <div class="wu" data-wu="${k}">
          <div class="wu-now"><span class="wu-count num" data-wu-count>${fmt(total(k))}</span><div><small data-wu-pos>${S.steps.length} Schritte · ${fmt(total(k))}</small><b data-wu-name>Starte, wenn du bereit bist</b><p data-wu-cue>Leg dein Handy gut sichtbar an den Platzrand und schalte den Ton ein. Bei jeder neuen Übung piept es.</p><a class="wu-3d" data-wu-3d hidden>3D-Demo ansehen</a></div></div>
          <div class="wu-bar"><i data-wu-bar></i></div>
          <div class="wu-btns"><button type="button" class="btn primary" data-wu-go>Start</button><button type="button" class="btn" data-wu-prev>Zurück</button><button type="button" class="btn" data-wu-next>Weiter</button><button type="button" class="btn ghost" data-wu-reset>Neu starten</button></div>
          <ol class="wu-list">${S.steps.map((s, i) => `<li data-wu-i="${i}"><button type="button" data-wu-jump="${i}"><span class="num">${s[1]} Sek.</span><b>${c.esc(s[0])}</b><span>${c.esc(s[2])}</span></button>${has(s[3]) ? `<a href="#motion-${s[3]}" aria-label="3D-Demo: ${c.esc(s[0])}">${c.icon('cube')}</a>` : ''}</li>`).join('')}</ol>
        </div>
        <div class="panel"><h3>${k === 'cool' ? 'Nach dem Dehnen' : 'Wenn du fertig bist'}</h3><ul>${S.after.map(t => `<li>${c.md(t)}</li>`).join('')}</ul></div>
        <p class="disclaimer" style="margin-top:12px">Dynamische Übungen von klein nach groß, nicht reißen; langes statisches Dehnen erst nach dem Spielen. Sticht es bei einer Übung, lass sie aus. Früh am Morgen, bei Kälte oder ab 50 machst du das Laufen und die Ausfallschritte doppelt. Alles Weitere unter <a href="#sec-warmup">Aufwärmen und Cool-down</a>.</p>`
    },
    bind(root, c) {
      stop()
      const box = root.querySelector('[data-wu]'); if (!box) return
      const k = box.dataset.wu, steps = SETS[k].steps, q = s => box.querySelector(s)
      let i = -1, left = 0
      const beep = (f, n) => { if (!run || !run.ac) return; for (let j = 0; j < (n || 1); j++) { const o = run.ac.createOscillator(), g = run.ac.createGain(), t = run.ac.currentTime + j * 0.22; o.frequency.value = f; g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g).connect(run.ac.destination); o.start(t); o.stop(t + 0.18) } }
      const paint = () => {
        const done = i >= steps.length, s = steps[i]
        q('[data-wu-count]').textContent = done ? 'Fertig' : s ? fmt(left) : fmt(total(k))
        q('[data-wu-name]').textContent = done ? (k === 'cool' ? 'Cool-down geschafft' : 'Aufgewärmt – Schläger schnappen und los') : s ? s[0] : 'Starte, wenn du bereit bist'
        q('[data-wu-cue]').textContent = done ? (k === 'cool' ? 'Pack zusammen und lass keine Bälle liegen.' : 'Erst Kleinfeld spielen, den ersten Aufschlag nicht voll durchziehen.') : s ? s[2] : 'Leg dein Handy gut sichtbar an den Platzrand und schalte den Ton ein. Bei jeder neuen Übung piept es.'
        q('[data-wu-pos]').textContent = s ? `Schritt ${i + 1} von ${steps.length}${steps[i + 1] ? ' · Als Nächstes: ' + steps[i + 1][0] : ' · Letzte Übung'}` : `${steps.length} Schritte · ${fmt(total(k))}`
        const spent = steps.slice(0, Math.max(0, i)).reduce((n, x) => n + x[1], 0) + (s ? s[1] - left : 0)
        q('[data-wu-bar]').style.width = (done ? 100 : Math.round(spent / total(k) * 100)) + '%'
        box.querySelectorAll('[data-wu-i]').forEach((li, n) => { li.classList.toggle('on', n === i); li.classList.toggle('done', n < i) })
        const a = q('[data-wu-3d]'), has = s && s[3] && (window.TN_MOTIONS || []).some(m => m.id === s[3])
        a.hidden = !has; if (has) a.href = '#motion-' + s[3]
        q('[data-wu-go]').textContent = run ? 'Pause' : i < 0 || done ? 'Start' : 'Fortsetzen'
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
