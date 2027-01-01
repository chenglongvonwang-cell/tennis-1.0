// Picks the language, then loads the site's scripts in that language. Chinese is the original; en and de are in i18n/<lang>/.
(function () {
  var LANGS = ['zh', 'en', 'de'], want = null
  try { var m = location.search.match(/[?&]lang=(zh|en|de)\b/); if (m) { want = m[1]; localStorage.setItem('tn-lang', want) } else want = localStorage.getItem('tn-lang') } catch (e) { /* private mode: decide by the browser each time */ }
  if (LANGS.indexOf(want) < 0) { var n = (navigator.language || 'en').toLowerCase(); want = n.indexOf('zh') === 0 ? 'zh' : n.indexOf('de') === 0 ? 'de' : 'en' }
  window.TN_LANG = want; window.TN_LANGS = LANGS
  window.TN_SET_LANG = function (l) { if (LANGS.indexOf(l) < 0 || l === want) return; try { localStorage.setItem('tn-lang', l) } catch (e) { /* no storage: carry it in the address */ } var u = location.pathname + '?lang=' + l + location.hash; location.replace(u) }
  document.documentElement.lang = want === 'zh' ? 'zh-CN' : want
  document.documentElement.setAttribute('data-lang', want)
  var pre = want === 'zh' ? '' : 'i18n/' + want + '/', out = want === 'zh' ? '' : '<script src="' + pre + 'shell.js"><\/script>'
  var FILES = ["data/brands-racket.js", "data/brands-string.js", "data/brands-wear.js", "data/community-a.js", "data/community-b.js", "data/community-c.js", "data/course-l0.js", "data/course-l1.js", "data/course-l2.js", "data/course-l3.js", "data/course-l4.js", "data/course-l5.js", "data/course-l6.js", "data/course-l7.js", "data/course-l8.js", "data/course-l9.js", "data/diagnoses.js", "data/glossary.js", "data/guide-compete.js", "data/guide-courts.js", "data/guide-culture.js", "data/guide-fitness.js", "data/guide-injury.js", "data/guide-learn.js", "data/guide-library.js", "data/guide-money.js", "data/guide-people.js", "data/guide-practice.js", "data/guide-racket.js", "data/guide-rules.js", "data/guide-safety.js", "data/guide-start.js", "data/guide-strings.js", "data/guide-tactics.js", "data/guide-wear.js", "data/x-drills-b04.js", "data/x-fitness-b10.js", "data/x-rules.js", "data/x-strength-b02.js", "data/x-tactics-b03.js", "data/x-tech-b01.js", "data/x-tech-b11.js", "data/x-theory-b09.js", "data/x-univ-b07.js", "data/x-warmup.js", "data/x-zz-editor.js", "figures.js", "figs/aid.js", "figs/body.js", "figs/court.js", "figs/gear.js", "figs/grip.js", "figs/hurt.js", "figs/play.js", "tools.js", "warmup-tool.js", "motion-rig.js", "motions/basics.js", "motions/body.js", "motions/core.js", "motions/ground.js", "motions/models.js", "motions/net.js", "motions/serve.js", "motions/warmup.js", "motion-posters.js", "motion-view.js", "maps/world.js", "map-view.js", "rankings.js", "star-photos.js", "stars.js", "media.js", "app.js", "fx.js"]
  for (var i = 0; i < FILES.length; i++) out += '<script src="' + pre + FILES[i] + '"><\/script>'
  document.write(out)
  var sel = document.getElementById('lang'); if (sel) { sel.value = want; sel.addEventListener('change', function () { window.TN_SET_LANG(sel.value) }) }
})()
