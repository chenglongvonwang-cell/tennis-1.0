<div align="center">

**中文** · [English](README.en.md) · [Deutsch](README.de.md)

# 底线 · 从零学网球

**从第一次拿拍，到打赢一场业余比赛。**

十级课程 · 56 个可旋转的 3D 动作 · 约 200 篇知识库 · 球场上用的小工具<br>
打开就能用：不用安装，不用注册，没有广告。

### [▶ 在线体验 chenglongwang.com/tennis](https://chenglongwang.com/tennis/)

![MIT](https://img.shields.io/badge/代码-MIT-2B6CB0) ![CC BY-SA 4.0](https://img.shields.io/badge/内容-CC_BY--SA_4.0-2B6CB0) ![无构建](https://img.shields.io/badge/构建-不需要-DFF23A) ![手机和电脑](https://img.shields.io/badge/适配-手机_+_电脑-DFF23A)

[![电脑版首页](docs/hero.jpg)](https://chenglongwang.com/tennis/)

</div>

## 手机上

手机打开直接进课程，导航在拇指够得到的底部。可以“添加到主屏幕”，像应用一样全屏打开。

![手机版：课程、文章、3D 动作、记分牌](docs/phones.jpg)

## 电脑上

同一套代码，屏幕宽了自动换成顶部导航和多栏排版。

![电脑版：课程、3D 动作、球星与赛事](docs/desktop.jpg)

宣传片：[docs/promo.mp4](docs/promo.mp4)

## 里面有什么

### 3D 动作，转着看、慢放着看

56 个动作示范，可以拖动换视角、慢放、逐步看、切换左右手，多数还能对比常见错误。

<p align="center"><img src="docs/shots/motion.gif" alt="开放式正手的 3D 动作示范" width="560"></p>

### 课程

<table>
<tr>
<td width="50%"><img src="docs/shots/course.jpg" alt="十级课程"><br><b>十级课程</b><br>从颠球到能赢一场比赛，一张球场图上点哪一级学哪一级。</td>
<td width="50%"><img src="docs/shots/level.jpg" alt="每一级都有过关自测"><br><b>每一级都有过关自测</b><br>要学的动作、练习，和一张可以勾选的过关清单。</td>
</tr>
<tr>
<td width="50%"><img src="docs/shots/lesson.jpg" alt="83 节课"><br><b>83 节课</b><br>每节开头是要点速记，文中直接嵌 3D 动作，文末列出来源。</td>
<td width="50%"><img src="docs/shots/motions.jpg" alt="动作库"><br><b>动作库</b><br>热身、正反手、发球、截击、步法，一页翻完。</td>
</tr>
</table>

### 带去球场的小工具

<table>
<tr>
<td width="50%"><img src="docs/shots/warmup.jpg" alt="热身跟练"><br><b>热身跟练</b><br>上场前 10 分钟、只有 5 分钟、打完放松 8 分钟，带倒计时。</td>
<td width="50%"><img src="docs/shots/score.jpg" alt="记分牌"><br><b>记分牌</b><br>点谁得分，自动算局、盘、抢七，提醒换边和怎么喊分。</td>
</tr>
<tr>
<td width="50%"><img src="docs/shots/diagnose.jpg" alt="球为什么老这样"><br><b>球为什么老这样</b><br>下网、出界、打框……按症状查原因、改法和对应练习。</td>
<td width="50%"><img src="docs/shots/plan.jpg" alt="今天练什么"><br><b>今天练什么</b><br>说有多少时间、有没有人陪，排好从热身到收尾的一节课。</td>
</tr>
</table>

### 知识库、球星与球友问答

<table>
<tr>
<td width="50%"><img src="docs/shots/guide.jpg" alt="击球以外的一切"><br><b>击球以外的一切</b><br>约 200 篇：球拍与球线、规则礼仪、战术、体能、伤病预防、业余比赛。</td>
<td width="50%"><img src="docs/shots/stars.jpg" alt="球星与赛事"><br><b>球星与赛事</b><br>28 位球员、15 项赛事，外加一份世界排名快照。</td>
</tr>
<tr>
<td width="50%"><img src="docs/shots/star.jpg" alt="每位球员：你能学什么"><br><b>每位球员：你能学什么</b><br>不只是生平，重点写业余球友能从他们身上学到的东西。</td>
<td width="50%"><img src="docs/shots/cards.jpg" alt="一年赛季怎么看"><br><b>一年赛季怎么看</b><br>四大满贯和各级别赛事按月份排在一张年历上。</td>
</tr>
<tr>
<td width="50%"><img src="docs/shots/community.jpg" alt="球友问得最多的事"><br><b>球友问得最多的事</b><br>108 个真实问题，先说球友的主流看法，再补一句专业视角。</td>
<td width="50%"><img src="docs/shots/tools.jpg" alt="还有更多"><br><b>还有更多</b><br>选拍助手、磅数和换线、弧线实验室、打球日记、花费估算……</td>
</tr>
</table>

学习进度存在浏览器本地；浅色和深色两套主题；支持“减少动态效果”的系统设置。

## 怎么运行

没有构建步骤。任选一种：

```bash
# 方式一：本地起一个静态服务
cd site && python3 -m http.server 8000   # 然后打开 http://localhost:8000

# 方式二：部署到任何静态托管（GitHub Pages、Cloudflare Pages、Netlify…），发布目录选 site/
```

3D 动作用的 three.js（0.149.0，MIT 许可）已经放在 `site/vendor/` 里，不依赖外部地址；只有本站这份加载失败时才会退回 jsDelivr / unpkg。

## 目录

```
site/
  index.html        入口，按顺序加载下面的文件
  app.js            路由和页面渲染
  styles.css        基础样式      polish.css  视觉与动效层      fx.js  动效脚本
  data/*.js         课程、文章、术语、问答（每个文件往 window.TN_MODULES 里 push 一个模块）
  motions/*.js      3D 动作的关键帧      motion-rig.js / motion-view.js  骨架与播放器
  tools.js          小工具      warmup-tool.js  热身跟练
  stars.js          球星与赛事
```

想加内容，最简单的办法是照着 `data/` 里任意一个文件的格式加一篇文章。

## 请先读这几条

- **这是学习参考，不能代替教练的现场指导和医生的诊断。** 伤病和体能内容没有经过医生审核。
- 过关标准里的次数多数是编者设定的，用来自己前后对比，不是官方等级。
- 3D 动作是按关键帧手工摆的示意，不是动作捕捉。
- 规则类文章只写多年稳定的部分；比赛时以最新规则和赛事规程为准。
- 球员和赛事信息核对到 2026 年。球星页的世界排名是 2026-12-21 的快照（`site/rankings.js`），不会自动更新，以 ATP、WTA 官网为准。

## 内容来源与版权

- 课程和文章是参考多本网球教材和公开资料后**重新撰写**的，每篇文末列了来源。
- 原书的照片和插图版权属于各出版方，**没有包含在这个仓库里**；文章里原来放图的位置保留了文字图注。
- 球员照片来自维基共享资源，均为开放许可，作者和许可见 `site/star-photos.js` 和各球员页；没有使用赛事标志。

## 许可

- 代码（`site/*.js`、`site/*.css`、`site/index.html`、`site/motions/`）：[MIT](LICENSE)
- 文字内容（`site/data/`、`site/stars.js` 里的文章与说明）：[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans)
- 球员照片（`site/img/star-*.jpg`）：各自的许可（CC BY、CC BY-SA、CC0 或公有领域），逐张列在 `site/star-photos.js`，不适用上面两条。
- `scripts/` 是制作过程中用的工具脚本（截图、巡检、录宣传片等），路径按原制作环境写死，仅供参考。

## 参与

欢迎提 Issue 和 PR：纠正错误、补充练习、改进 3D 动作都很有帮助。涉及伤病的修改，请附上可靠来源。

## 语言

界面和全部内容有中文、英文、德文三种，右上角切换，也可以在网址后加 `?lang=en` 或 `?lang=de`。英文和德文由 AI 从中文翻译，没有经过母语教练逐行审校；发现译得不对的地方欢迎提 issue。译文词典在 `i18n/dict.json`，改完运行 `node scripts/i18n-build.js site` 重新生成 `site/i18n/`（需要 `npm i acorn acorn-walk`）。
