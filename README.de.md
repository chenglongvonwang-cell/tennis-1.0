<div align="center">

[中文](README.md) · [English](README.en.md) · **Deutsch**

# Grundlinie · Tennis lernen von null

**Vom ersten Mal mit dem Schläger in der Hand bis zum gewonnenen Hobby-Match.**

Zehn Kurs-Level · 56 drehbare 3D-Bewegungen · rund 200 Wissensartikel · Tools für den Platz<br>
Öffnen und loslegen: keine Installation, kein Konto, keine Werbung. Auf Chinesisch, Englisch und Deutsch.

### [▶ Live ausprobieren: chenglongwang.com/tennis](https://chenglongwang.com/tennis/?lang=de)

![MIT](https://img.shields.io/badge/Code-MIT-2B6CB0) ![CC BY-SA 4.0](https://img.shields.io/badge/Inhalte-CC_BY--SA_4.0-2B6CB0) ![kein Build](https://img.shields.io/badge/Build-keiner-DFF23A) ![Handy und Desktop](https://img.shields.io/badge/passt-Handy_+_Desktop-DFF23A)

[![Startseite am Desktop](docs/hero.jpg)](https://chenglongwang.com/tennis/?lang=de)

</div>

## Auf dem Handy

Auf dem Handy landest du direkt im Kurs, die Navigation sitzt unten in Daumennähe. Mit „Zum Home-Bildschirm“ öffnet sich die Seite im Vollbild wie eine App.

![Handy: Kurs, Lektion, 3D-Bewegung, Zähltafel](docs/phones.jpg)

## Am Desktop

Derselbe Code: Auf breiten Bildschirmen wandert die Navigation nach oben, das Layout wird mehrspaltig.

![Desktop: Kurs, 3D-Bewegung, Spieler und Turniere](docs/desktop.jpg)

Trailer (chinesisch): [docs/promo.mp4](docs/promo.mp4)

## Was drin ist

### 3D-Bewegungen zum Drehen und Verlangsamen

56 Bewegungen. Ansicht per Ziehen ändern, verlangsamen, Schritt für Schritt ansehen, zwischen Rechts- und Linkshänder wechseln und bei den meisten mit einem typischen Fehler vergleichen.

<p align="center"><img src="docs/shots/motion.gif" alt="3D-Demonstration einer Vorhand aus offener Stellung" width="560"></p>

### Kurs

- **Zehn Level, 83 Lektionen.** Vom Balltippen auf dem Schläger bis zum gewonnenen Match. Das Level wählst du auf einem Bild des Platzes.
- **Ein Level-Check für jedes Level**: was zu lernen ist, Übungen und eine Checkliste zum Abhaken.
- **Lektionen** beginnen mit den Kernpunkten, zeigen die 3D-Bewegung direkt im Text und nennen am Ende ihre Quellen.

### Tools für den Platz

- **Aufwärm-Timer**: 10 Minuten vor dem Spiel, eine 5-Minuten-Version, 8 Minuten Cool-down.
- **Zähltafel**: antippen, wer den Punkt gemacht hat; sie zählt Spiele, Sätze und Tiebreaks und sagt, wann die Seiten gewechselt werden.
- **„Warum macht mein Ball das ständig?“**: ins Netz, zu lang, mit dem Rahmen … Ursachen, Korrekturen und Übungen nach Symptom.
- **„Was trainiere ich heute?“**: Zeit und Partner angeben, eine Einheit vom Aufwärmen bis zum Cool-down bekommen.
- Außerdem: Schlägerfinder, Bespannungshärte, Flugbahn-Labor, Trainingstagebuch, Kostenrechner.

### Wissen, Spieler und Community-Fragen

- **Rund 200 Artikel** zu allem außer dem Schlagen: Schläger und Saiten, Regeln und Etikette, Taktik, Fitness, Verletzungsvorbeugung, Hobby-Wettkampf.
- **28 Spielerinnen und Spieler, 15 Turniere**, jeweils mit dem, was Hobbyspieler sich abschauen können, dazu eine Momentaufnahme der Weltrangliste.
- **108 Fragen, die Spieler wirklich stellen**, erst die gängige Meinung unter Spielern, dann die Sicht eines Trainers.

Der Lernstand liegt in deinem Browser. Helles und dunkles Design. Die Systemeinstellung für reduzierte Bewegung wird beachtet.

## Sprachen

Chinesisch ist das Original. Englisch und Deutsch wurden von einem KI-Modell aus den chinesischen Texten übersetzt und nicht Zeile für Zeile von einem muttersprachlichen Trainer geprüft; Korrekturen sind willkommen. Manche Artikel beschreiben die Lage in China (Preise in Yuan, Apps, Platzbuchung); sie wurden so übersetzt, nicht angepasst.

Die Übersetzungen stehen in `i18n/dict.json` (ein Eintrag je chinesischem Text). `node scripts/i18n-build.js site` schreibt die englischen und deutschen Skripte nach `site/i18n/`.

## Starten

Es gibt keinen Build-Schritt.

```bash
cd site && python3 -m http.server 8000   # dann http://localhost:8000 öffnen
```

Oder `site/` auf einen beliebigen statischen Host legen. Die Sprache folgt dem Browser; `?lang=de`, `?lang=en` oder `?lang=zh` legt sie fest, ebenso die Auswahl in der oberen Leiste.

three.js (0.149.0, MIT) für die 3D-Bewegungen liegt in `site/vendor/`.

## Bitte lesen

- **Das ist Lernmaterial. Es ersetzt weder einen Trainer auf dem Platz noch eine ärztliche Diagnose.** Die Artikel zu Verletzungen und Fitness wurden nicht ärztlich geprüft.
- Die Zahlen in den Level-Checks hat größtenteils der Herausgeber festgelegt, damit du dich über die Zeit vergleichen kannst. Sie sind keine offizielle Einstufung.
- Die 3D-Bewegungen sind von Hand gesetzte Keyframes zur Veranschaulichung, kein Motion Capture.
- Angaben zu Spielern und Turnieren wurden bis 2026 geprüft. Die Rangliste ist eine Momentaufnahme vom 21.12.2026 und aktualisiert sich nicht.

## Quellen und Rechte

- Lektionen und Artikel wurden nach der Lektüre mehrerer Tennis-Lehrbücher und öffentlicher Quellen **neu geschrieben**; jeder Text nennt seine Quellen.
- Fotos und Zeichnungen aus den Büchern gehören den Verlagen und sind **nicht in diesem Repository**.
- Spielerfotos stammen von Wikimedia Commons unter offenen Lizenzen; Urheber und Lizenz stehen in `site/star-photos.js` und auf jeder Spielerseite.

## Lizenz

- Code: [MIT](LICENSE)
- Texte (`site/data/`, die Artikel in `site/stars.js` und ihre Übersetzungen): [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de)
- Spielerfotos (`site/img/star-*.jpg`): jeweils unter eigener Lizenz, aufgelistet in `site/star-photos.js`.

## Mitmachen

Issues und Pull Requests sind willkommen: Korrekturen, bessere Übersetzungen, mehr Übungen, bessere 3D-Bewegungen. Bei Änderungen zu Verletzungsthemen bitte eine verlässliche Quelle angeben.
