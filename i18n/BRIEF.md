# Translating "底线" (a tennis self-study web app) from Chinese into English and German

You translate one file of texts. Input: `/home/user/tennis/i18n/todo/NNN.json`, a list of `{id, zh, where}`.
Output: `/home/user/tennis/i18n/done/NNN.json`, a JSON list of `{"id": <same id>, "en": "...", "de": "..."}` with **every** id of the input, in the same order.

## Rules that are checked by a program (a violation throws the item away)

1. Keep every placeholder `⟦0⟧`, `⟦1⟧` … exactly once each. You may move them to fit the sentence. Never invent or drop one.
2. Keep every HTML tag with its attributes exactly as it is (`<b>`, `<span class="x">`, `<a href="#a-...">`, `<br>` …). Translate only the words between tags. Do not translate class names, ids, `href`, `data-*` values. Do translate the values of `aria-label`, `title`, `alt`, `placeholder`.
3. Keep Markdown-style marks as they are: `[text](#link)` (translate `text` only, keep the link), `**bold**`, a leading `- `.
4. Keep leading and trailing spaces and line breaks of the text. Keep escapes such as `\n` or `\u00a0` as they are written.
5. No Chinese characters in the result. A Chinese person's name is written in pinyin (李娜 → Li Na, 郑钦文 → Zheng Qinwen). A Chinese book or organisation gets its usual English/German name, or pinyin plus a short gloss.
6. Valid JSON. Escape `"` and backslashes properly.

## Style

- Plain, direct, friendly coaching language for adult beginners. English: international, American spelling. German: address the reader with **du**, natural German as a tennis coach in Germany would say it, no word-for-word calques.
- Short texts are often buttons, labels, tags or table headers: keep them short (1–3 words), no final period. `where` tells you which file the text comes from (`app.js`, `tools.js` = interface; `data/course-l3.js` = lesson of level 3; `stars.js` = players and tournaments; `motions/*.js` = captions of 3D motions; `maps/world.js` = venues).
- Units stay metric. Keep numbers, scores (15–40, 6:4) and NTRP values as they are. Chinese punctuation becomes Western punctuation. `「」` and `《》` become quotation marks or italics-free plain titles.
- Things specific to China (apps such as 小红书 → Xiaohongshu, 大众点评 → Dianping, prices in 元 → yuan / Yuan, phone number 120 → keep 120 and add "(in China)") stay factual; do not replace them with Western equivalents.
- The product name 底线 as a brand is **Baseline** (en) / **Grundlinie** (de). As a tennis term it is baseline / Grundlinie as well.
- The same Chinese term must always get the same translation. Use this glossary:

| 中文 | English | Deutsch |
|---|---|---|
| 正手 / 反手 | forehand / backhand | Vorhand / Rückhand |
| 双反 / 单反 | two-handed backhand / one-handed backhand | beidhändige Rückhand / einhändige Rückhand |
| 发球 / 接发球 | serve / return | Aufschlag / Return |
| 一发 / 二发 | first serve / second serve | erster Aufschlag / zweiter Aufschlag |
| 截击 / 高压 | volley / overhead | Volley / Schmetterball |
| 上旋 / 下旋（切削）/ 平击 | topspin / slice / flat | Topspin / Slice / flach |
| 放小球 / 挑高球 | drop shot / lob | Stopp / Lob |
| 底线 / 网前 / 中场 | baseline / net / midcourt | Grundlinie / Netz / Mittelfeld |
| 引拍 / 击球点 / 随挥（收拍） | backswing (take-back) / contact point / follow-through | Ausholbewegung / Treffpunkt / Ausschwung |
| 握拍 | grip | Griff |
| 大陆式 / 东方式 / 半西方式 / 西方式 | Continental / Eastern / Semi-Western / Western | Continental / Eastern / Semi-Western / Western |
| 分腿垫步 | split step | Split-Step |
| 步法 / 站位 | footwork / positioning | Beinarbeit / Position |
| 开放式 / 关闭式 / 半开放式站位 | open / closed / semi-open stance | offene / geschlossene / halboffene Stellung |
| 对拉（相持）| rally | Ballwechsel |
| 斜线 / 直线 | cross-court / down the line | cross / longline |
| 局 / 盘 / 抢七 / 平分 / 占先 | game / set / tiebreak / deuce / advantage | Spiel / Satz / Tiebreak / Einstand / Vorteil |
| 破发 / 保发 | break / hold | Break / Aufschlagspiel halten |
| 双误 / 非受迫性失误 / 制胜分 | double fault / unforced error / winner | Doppelfehler / unerzwungener Fehler / Winner |
| 单打 / 双打 | singles / doubles | Einzel / Doppel |
| 硬地 / 红土 / 草地 | hard court / clay / grass | Hartplatz / Sand / Rasen |
| 球拍 / 球线 / 磅数 / 拍面 / 甜区 | racket / strings / tension / racket face / sweet spot | Schläger / Saiten / Bespannungshärte / Schlägerfläche / Sweetspot |
| 拍头 / 拍柄 / 手胶 | racket head / handle / overgrip | Schlägerkopf / Griff / Griffband |
| 网球肘 | tennis elbow | Tennisarm |
| 热身 / 拉伸 / 放松 | warm-up / stretching / cool-down | Aufwärmen / Dehnen / Cool-down |
| 颠球 | ball bouncing (on the racket) | Ball tippen (auf dem Schläger) |
| 课程 / 第 N 级 / 过关自测 | course / Level N / level check | Kurs / Level N / Level-Check |
| 知识库 / 球友说 / 工具 / 我的 | Library / Players ask / Tools / Me | Wissen / Community / Tools / Ich |
| 3D 动作 | 3D motions | 3D-Bewegungen |
| 右手 / 左手 (持拍) | right-handed / left-handed | Rechtshänder / Linkshänder |
| 学完了 / 收藏 | Done / Save | Gelernt / Merken |
| 四大满贯 | Grand Slams | Grand Slams |
| 业余 | amateur / recreational | Hobby- / Freizeit- |

## How to work

- Read the whole input file first. Write the output in several pieces if it is long (for example write a Python or Node script that builds the list and dumps JSON, or append batches), then check: it parses as JSON, it has exactly the ids of the input, and for each item the set of `⟦n⟧` placeholders and the HTML tags match the Chinese text.
- Translate everything yourself, item by item. Do not summarise, shorten, skip or leave items in Chinese. Do not use machine-translation services or the network.
- Do not change any other file. When you are done, reply with one line: the file name, the number of items, and anything you were unsure about.
