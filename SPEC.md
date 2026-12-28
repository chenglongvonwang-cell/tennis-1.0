# 「底线 从零学网球」内容规范（给读书助手）

网站是一个中文网球学习应用：十级课程（L0–L9，section="course"）+ 知识库（按 section 分栏）+ 3D 动作 + 工具。
现有全部文章的 id | 标题 | 栏目 见 /home/user/tennis/INVENTORY.txt。现有文章原文在 /home/user/tennis/site/data/*.js
（每个文件是 `(window.TN_MODULES=...).push({...JSON...})`，可用 `node -e` 读，或直接 grep）。

## 你的产出：一个 JSON 文件 /home/user/tennis/new/<你的名字>.json

```json
{
  "articles": [ <新文章>, ... ],
  "patches":  [ {"id":"<现有文章 id>", "blocks":[<追加到文末测验之前的内容块>], "sources":[<书籍来源>]} ],
  "glossary": [ {"term":"半截击","en":"half volley","def":"一句话解释","cat":"技术"} ],
  "notes": "给总编的话：哪些书里的说法你没采用、为什么；哪些内容与现有文章冲突"
}
```

### 新文章
```json
{"id":"warmup-dynamic-library","title":"≤18 字、说人话的标题","summary":"一两句话说清这篇解决什么","section":"<栏目 id>",
 "level":null, "minutes":6, "tags":["热身","动态拉伸"],
 "takeaways":["3–5 条，每条一句，读者只看这里也能照做"],
 "blocks":[...], "sources":[...]}
```
- 课程文章：section="course"，level 为 0–9 的数字，另加 `"after":"<排在哪节课后面的现有课 id>"`。知识库文章 level 为 null。
- id：小写字母、数字、连字符，以栏目名或 l<级> 开头，不能与 INVENTORY 里的重复。
- 栏目 id：start learn practice rules tactics compete racket strings wear money courts safety injury firstaid fitness people culture library，以及**新栏目 warmup（热身与放松）**。
- 一篇文章 1200–2500 汉字为宜，10–20 个 block。宁可拆成两篇，也不要一篇塞满。

### 内容块 blocks（type 与字段必须完全照此）
- `{"type":"p","text":"…"}` 段落。文字里可用 `**加粗**` 和链接 `[文字](#a-文章id)`（站内文章）、`[3D 动作](#motions)`、`[工具](#tools)`。不能用其他 markdown。
- `{"type":"h","text":"小标题"}`
- `{"type":"ul","items":["…"]}` / `{"type":"ol","items":["…"]}`
- `{"type":"steps","items":[{"title":"…","text":"…"}]}` 有顺序的步骤
- `{"type":"table","head":["…"],"rows":[["…","…"]],"caption":"可省"}` 列不超过 4
- `{"type":"tip"|"info"|"warn"|"danger","title":"可省","text":"…"}` 提示框。danger 只用于可能危及生命或必须就医的情形。
- `{"type":"mantra","text":"一句口令","note":"可省"}`
- `{"type":"compare","title":"可省","cols":[{"name":"A","points":["…"]},{"name":"B","points":["…"]}]}`
- `{"type":"drill","name":"练习名","goal":"目的","how":["步骤…"],"feel":"做对的感觉","errors":["常见错"],"pass":"过关标准（可数）","with":["home"|"solo"|"wall"|"partner"|"coach"|"machine"],"minutes":10}`
- `{"type":"fix","name":"毛病名","symptom":"…","cause":"…","fix":["…"],"drills":["…"]}`
- `{"type":"check","id":"全站唯一 id，用 ck-文章id-序号","title":"清单标题","items":["…"]}` 可勾选清单
- `{"type":"quiz","q":"…","options":["…","…","…"],"answer":1,"why":"…"}` 每篇文章结尾放 1 个
- `{"type":"img","src":"img/b02-leg-swing.jpg","caption":"说明这张图看什么","credit":"《书名》，作者"}` **书里的图**（见下）
- 不要用 fig、board、xhs、brands 类型（那是别的流程生成的）。

### sources（书籍来源，每篇文章列出实际用到的书）
`{"title":"书名","author":"作者","publisher":"出版社","year":"年份","pages":"PDF 第 x–y 页","kind":"书籍"}`
出版信息从书的版权页（OCR 前几页）读，读不到写"未见"。

## 用书里的图片
用户同意用书里的图。流程：
1. OCR 文本里找到可能有好图的页（动作分解照片、练习示意图、场地战术图、拉伸动作图）。
2. `cd /home/user/tennis && python3 -I scripts/page.py b02 57` → 生成 pages/b02-0057.png，用 Read 工具看这一页。
3. `python3 -I scripts/crop.py b02 57 x0 y0 x1 y1 b02-leg-swing`（四个数是占页面宽高的比例：左 上 右 下）→ site/img/b02-leg-swing.jpg。
4. **用 Read 看裁出来的图**，确认没切到人、没带进无关文字，不对就重裁。
- 图名以书号开头（b02-…），全站唯一。只裁图本身，尽量带上图里自带的小标注，不要带正文段落。
- 只选扫描清楚、对学动作/练习真有帮助的图。糊的、纯装饰的、球星肖像不要。每位助手最多 18 张。
- caption 自己写，告诉读者看哪里；不要照抄书上图注。credit 写书名和作者。

## 写作要求
- 读者是成年业余爱好者，从零到能打业余比赛。用"你"，短句，口语化但不卖萌。先说做法，再说原因。给可数的标准（几次、几秒、几个里进几个）。
- **不要照抄书上的段落**，用自己的话重写、压缩、重组；书是素材和出处。
- 右手持拍为默认叙述（网站会自动给左手用户换左右），写"左肩/右脚"时按右手球员写。
- 新书与网站现有说法冲突时：打法、教法以较新的、更合理的为准，并在 notes 里说明。
- **伤病、急救、规则、营养补剂**：书的说法只作线索，不得与网站现有的已核对内容相反；旧书里的过时说法（例如赛前长时间静态拉伸、受伤后热敷揉搓、发球主动甩腕压腕、盐丸、"不出汗不算热身"等）不采用，在 notes 里列出。规则以 2026 年 ITF 规则为准：书是 2018 年版或更早，遇到与网站 rules-* 文章不一致处，以网站为准并记入 notes。
- 不编造数据、研究或引语。书里没有的数字不要写；自己建议的剂量写"我们建议"。
- 不重复现有文章已经讲清楚的内容：动笔前先读 INVENTORY，再读与你领域相关的现有文章原文；现有文章缺的点，用 patches 补（每个 patch 2–6 个 block，放新的练习、纠错、图片最有价值）。
- 所有站内链接 `#a-<id>` 必须指向真实存在的文章 id（现有的或你自己这次新写的）。

## 完成前自检
`cd /home/user/tennis && node scripts/validate.js new/<你的名字>.json` 必须输出 OK。
最后回复我：新文章数、补丁数、图片数、你没采用的书中说法、建议总编再处理的事（不超过 200 字）。
