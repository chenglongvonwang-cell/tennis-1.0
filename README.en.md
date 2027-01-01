<div align="center">

[中文](README.md) · **English** · [Deutsch](README.de.md)

# Baseline · Learn tennis from zero

**From your first time holding a racket to winning a club-level match.**

Ten course levels · 56 rotatable 3D motions · about 200 library articles · tools to take on court<br>
Open and use: nothing to install, no account, no ads. In Chinese, English and German.

### [▶ Try it live: chenglongwang.com/tennis](https://chenglongwang.com/tennis/?lang=en)

![MIT](https://img.shields.io/badge/code-MIT-2B6CB0) ![CC BY-SA 4.0](https://img.shields.io/badge/content-CC_BY--SA_4.0-2B6CB0) ![no build](https://img.shields.io/badge/build-none-DFF23A) ![phone and desktop](https://img.shields.io/badge/fits-phone_+_desktop-DFF23A)

[![Desktop home screen](docs/hero.jpg)](https://chenglongwang.com/tennis/?lang=en)

</div>

## On a phone

A phone opens straight into the course, with the navigation at the bottom where your thumb is. "Add to Home Screen" makes it open full-screen like an app.

![Phone: course, lesson, 3D motion, scoreboard](docs/phones.jpg)

## On a desktop

Same code: on a wide screen the navigation moves to the top and the layout gets several columns.

![Desktop: course, 3D motion, players and tournaments](docs/desktop.jpg)

Trailer (Chinese): [docs/promo.mp4](docs/promo.mp4)

## What is inside

### 3D motions you can turn and slow down

56 motions. Drag to change the view, slow them down, step through them, switch between right- and left-handed, and for most of them compare with a common mistake.

<p align="center"><img src="docs/shots/motion.gif" alt="3D demonstration of an open-stance forehand" width="560"></p>

### Course

- **Ten levels, 83 lessons.** From bouncing a ball on the strings to winning a match. Pick a level on a picture of a court.
- **A level check for every level**: what to learn, drills, and a checklist you can tick off.
- **Lessons** start with the key points, embed the 3D motion in the text, and list their sources at the end.

### Tools to take on court

- **Warm-up timer**: 10 minutes before play, a 5-minute version, 8 minutes of cool-down.
- **Scoreboard**: tap who won the point; it counts games, sets and tiebreaks and tells you when to change ends.
- **"Why does my ball keep doing this?"**: into the net, long, off the frame … look up causes, fixes and drills by symptom.
- **"What do I practice today?"**: say how much time you have and whether you have a partner, and get a session from warm-up to cool-down.
- Also: racket finder, string tension, trajectory lab, practice diary, cost estimate.

### Library, players and community questions

- **About 200 articles** on everything besides hitting: rackets and strings, rules and etiquette, tactics, fitness, injury prevention, recreational competition.
- **28 players and 15 tournaments**, each player with what a recreational player can learn from them, plus a snapshot of the world rankings.
- **108 questions players really ask**, first the common view among players, then a coach's perspective.

Progress is stored in your browser. Light and dark themes. Respects the system setting for reduced motion.

## Languages

Chinese is the original. English and German were translated by an AI model from the Chinese texts and have not been reviewed line by line by a native-speaking coach; corrections are welcome. Some articles describe things as they are in China (prices in yuan, apps, court booking); they were translated as they are, not adapted.

The translations live in `i18n/dict.json` (one entry per Chinese text). `node scripts/i18n-build.js site` writes the English and German scripts to `site/i18n/`.

## Running it

There is no build step.

```bash
cd site && python3 -m http.server 8000   # then open http://localhost:8000
```

Or put `site/` on any static host. The language follows the browser; `?lang=en`, `?lang=de` or `?lang=zh` sets it, and so does the picker in the top bar.

three.js (0.149.0, MIT) for the 3D motions is included in `site/vendor/`.

## Please read

- **This is study material. It does not replace a coach on court or a doctor's diagnosis.** The injury and fitness articles have not been reviewed by a physician.
- The numbers in the level checks were mostly set by the editor so you can compare yourself over time. They are not an official rating.
- The 3D motions are hand-posed keyframes for illustration, not motion capture.
- Player and tournament information was checked up to 2026. The rankings are a snapshot from 2026-12-21 and do not update.

## Sources and rights

- Lessons and articles were **rewritten** after reading several tennis textbooks and public sources; each lists its sources.
- Photos and drawings from the original books belong to their publishers and are **not in this repository**.
- Player photos come from Wikimedia Commons under open licenses; author and license are in `site/star-photos.js` and on each player page.

## License

- Code: [MIT](LICENSE)
- Texts (`site/data/`, the articles in `site/stars.js`, and their translations): [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- Player photos (`site/img/star-*.jpg`): each under its own license, listed in `site/star-photos.js`.

## Contributing

Issues and pull requests are welcome: corrections, better translations, more drills, better 3D motions. For changes to injury topics, please add a reliable source.
