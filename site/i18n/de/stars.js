/* 球星与赛事 —— 数据 + 渲染，自成一体。
   接口：window.TN_STARS = { players, events, season, render(route, ctx) }
   路由：#stars  #star-<id>  #event-<id>
   事实核对到 2026 年；不写排名、现任冠军、奖金。 */
(function () {
  'use strict';

  var GROUPS = { legend: 'Legenden', active: 'Aktiv', china: 'China' };
  var KINDS = { slam: 'Grand Slam', tour: 'Finals und Masters', team: 'Team und Olympia' };
  var SURF = {
    hard: { name: 'Hartplatz', cls: 'hard' },
    clay: { name: 'Sand', cls: 'clay' },
    grass: { name: 'Rasen', cls: 'grass' },
    indoor: { name: 'Hallen-Hartplatz', cls: 'hard' },
    mixed: { name: 'Belag wechselt', cls: 'mixed' }
  };
  var SRC = {
    atp: ['Offizielle Website der ATP Tour', 'https://www.atptour.com/'],
    wta: ['Offizielle WTA-Website', 'https://www.wtatennis.com/'],
    itf: ['Internationaler Tennisverband ITF', 'https://www.itftennis.com/'],
    hof: ['International Tennis Hall of Fame', 'https://www.tennisfame.com/'],
    ao: ['Website der Australian Open', 'https://ausopen.com/'],
    rg: ['Website der French Open', 'https://www.rolandgarros.com/'],
    wim: ['Website von Wimbledon', 'https://www.wimbledon.com/'],
    uso: ['Website der US Open', 'https://www.usopen.org/'],
    oly: ['Website des IOC', 'https://www.olympics.com/'],
    davis: ['Website des Davis Cup', 'https://www.daviscup.com/'],
    bjk: ['Website des Billie Jean King Cup', 'https://www.billiejeankingcup.com/'],
    united: ['Website des United Cup', 'https://www.unitedcup.com/'],
    laver: ['Website des Laver Cup', 'https://lavercup.com/'],
    atpfinals: ['Website der ATP Finals', 'https://www.nittoatpfinals.com/'],
    chinaopen: ['Website der China Open', 'https://www.chinaopen.com/']
  };

  /* ───────────────────────── 球星 ───────────────────────── */
  var players = [
    /* —— 传奇 —— */
    {
      id: 'laver', name: 'Rod Laver', en: 'Rod Laver', country: 'Australien', born: 1938, plays: 'Linkshänder · einhändige RH', group: 'legend',
      tagline: 'Gewann zweimal alle vier Grand Slams in einem Jahr – das hat bis heute kein anderer Mann geschafft.',
      style: 'Er war nicht groß und spielte mit einem kräftigen linken Arm und einem beweglichen Handgelenk. Damals wurden drei der vier Grand Slams auf Rasen gespielt: Nach dem Aufschlag rückte er direkt ans Netz, wo er ein großartiges Gefühl hatte, und von der Grundlinie konnte er mit Vorhand und Rückhand Topspin schlagen, was zu dieser Zeit selten war.',
      signature: 'Linkshändige Topspin-Rückhand und Serve-and-Volley.',
      learn: [
        'Mach nach dem Aufschlag einen Schritt nach vorn. Im Hobby-Doppel ist Stehenbleiben nach dem Aufschlag die häufigste verschenkte Chance; fang an mit [Wann du ans Netz gehst und wie du hinkommst](#a-l5-approach).',
        'Beim Volley holst du nicht aus; abblocken und weiterschieben reicht. Siehe [Volley: blocken und weiterschieben](#a-l5-volley).',
        'Er spielte mit links. Wenn du gegen Linkshänder spielst, denk daran: Ihr Slice-Aufschlag dreht weit auf deine Rückhandseite, also stell dich vorher einen halben Schritt dorthin.'
      ],
      career: [
        'Gewann 1962 als Amateur den Kalender-Grand-Slam (alle vier Majors im selben Jahr).',
        'Gewann 1969 in der Open Era zum zweiten Mal den Kalender-Grand-Slam.',
        'Insgesamt 11 Grand-Slam-Titel im Einzel.',
        'Der Center Court im Melbourne Park ist nach ihm benannt: die Rod Laver Arena.'
      ],
      watch: [
        { y: 1969, e: 'US-Open-Finale', vs: 'Tony Roche', why: 'Mit diesem Sieg machte er seinen zweiten Kalender-Grand-Slam perfekt. Der Rasen war vom Regen aufgeweicht, und er wechselte mitten im Match zu Schuhen mit Spikes.' }
      ],
      src: ['hof', 'atp']
    },
    {
      id: 'borg', name: 'Björn Borg', en: 'Björn Borg', country: 'Schweden', born: 1956, plays: 'Rechtshänder · beidhändige RH', group: 'legend',
      tagline: 'In der Zeit der Holzschläger beherrschte er mit viel Topspin zwei völlig gegensätzliche Beläge: Sand und Rasen.',
      style: 'Er stand hinter der Grundlinie und gab jedem Ball viel Topspin mit: Der Ball flog hoch übers Netz und sprang nach dem Aufkommen nach vorn. Eigene Fehler machte er kaum, seine Laufstärke war enorm, und seine Miene blieb immer gleich – daher der Name „Ice Man“. In Wimbledon konnte er auf Serve-and-Volley umstellen.',
      signature: 'Vorhand mit viel Topspin, beidhändige Rückhand (linke Hand löst sich nach dem Treffpunkt).',
      learn: [
        'Spiel den Ball etwas höher und mit mehr Drall, dann geht er übers Netz und landet trotzdem im Feld. Diese Absicherung solltest du als Hobbyspieler zuerst lernen, siehe [So erzeugst du Topspin](#a-l2-topspin).',
        'Er ließ sich nichts anmerken. Dreh dich nach einem verlorenen Punkt um, schau auf deine Saiten und atme tief durch; den Ablauf findest du in [Zittern bei wichtigen Punkten: eine feste Routine](#a-l9-pressure-routine).',
        'Seine Konstanz kam daher, dass die Füße zuerst da waren. Wie du das übst, steht in [Der Beinarbeitszyklus: Split-Step, abdrücken, hinlaufen, zurück](#a-l4-footwork).'
      ],
      career: [
        '11 Grand-Slam-Titel im Einzel: 6-mal French Open, 5-mal Wimbledon.',
        'Fünf Wimbledon-Titel in Folge von 1976 bis 1980.',
        'Gewann dreimal im selben Jahr erst die French Open und dann Wimbledon (1978, 1979, 1980).',
        'Erklärte schon mit 26 Jahren seinen Rücktritt vom Profitennis.'
      ],
      watch: [
        { y: 1980, e: 'Wimbledon-Finale', vs: 'John McEnroe', why: 'Der Tiebreak im vierten Satz ging 18:16 aus; McEnroe gewann ihn, Borg holte den fünften Satz. Hitzkopf gegen kühlen Kopf, Grundlinie gegen Netzspiel – der Kontrast ist kaum deutlicher zu sehen.' }
      ],
      src: ['hof', 'atp']
    },
    {
      id: 'mcenroe', name: 'John McEnroe', en: 'John McEnroe', country: 'USA', born: 1959, plays: 'Linkshänder · einhändige RH', group: 'legend',
      tagline: 'Der Inbegriff für Gefühl am Netz; war im Einzel und im Doppel die Nummer 1 der Welt.',
      style: 'Beim Aufschlag stand er fast mit dem Rücken zum Netz, zog die Gegner mit seinem linkshändigen Slice-Aufschlag aus dem Feld und rückte nach. Seine Volleys kamen ohne überflüssige Bewegung: Schlägerfläche hinhalten, kurz schieben, und der Ball lag außer Reichweite. Von der Grundlinie holte er nur wenig aus und nutzte das Tempo des Gegners.',
      signature: 'Linkshändiger Slice-Aufschlag mit Volley; Stoppbälle am Netz.',
      learn: [
        'Beim Volley zählt der Winkel der Schlägerfläche, nicht die Kraft. Stell die Fläche für hohe, mittlere und tiefe Bälle passend ein, siehe [Volleyhöhen: wie weit du die Schlägerfläche öffnest](#a-l5-volley-heights).',
        'Mit einer kürzeren Ausholbewegung kommt der Ball sogar sicherer. Das hilft besonders bei schnellen Bällen, siehe [Kurz ausholen beim Return: tief in die Mitte blocken](#a-l3-return-swing).',
        'Er war für seine Wutausbrüche auf dem Platz berüchtigt – das musst du dir nicht abschauen. Was im Hobby-Match als Verstoß gilt, steht in [Welches Verhalten im Match bestraft wird](#a-rules-conduct-spirit).'
      ],
      career: [
        '7 Grand-Slam-Titel im Einzel: 4-mal US Open, 3-mal Wimbledon.',
        'Einzelbilanz in der Saison 1984: 82 Siege, 3 Niederlagen.',
        'War im Einzel und im Doppel die Nummer 1 der Welt.',
        'Seit dem Karriereende langjähriger TV-Experte.'
      ],
      watch: [
        { y: 1984, e: 'Wimbledon-Finale', vs: 'Jimmy Connors', why: 'In drei Sätzen gab er nur vier Spiele ab und machte fast keine unerzwungenen Fehler. Wenn du sehen willst, was „Gefühl am Netz“ bedeutet, schau dir dieses Match an.' },
        { y: 1980, e: 'Wimbledon-Finale', vs: 'Björn Borg', why: 'Ein verlorenes Match, doch der Tiebreak im vierten Satz ist der berühmteste der Tennisgeschichte.' }
      ],
      src: ['hof', 'atp']
    },
    {
      id: 'navratilova', name: 'Martina Navratilova', en: 'Martina Navratilova', country: 'USA (in der Tschechoslowakei geboren)', born: 1956, plays: 'Linkshänder · einhändige RH', group: 'legend',
      tagline: 'Neun Wimbledon-Titel im Einzel; sie brachte Serve-and-Volley und Athletiktraining ins Damentennis.',
      style: 'Nach dem Aufschlag mit links ging sie sofort ans Netz und machte den Punkt mit Volley und Schmetterball. Sie war eine der ersten Spielerinnen mit systematischem Kraft- und Athletiktraining; in Beweglichkeit und Explosivität war sie ihrer Zeit klar voraus. Neben dem Einzel war sie auch im Doppel und Mixed herausragend.',
      signature: 'Serve-and-Volley mit links, Angriff mit Rückhand-Slice.',
      learn: [
        'Spiel erst einen tiefen oder flachen Ball, bevor du ans Netz gehst – stürm nicht ohne Vorbereitung nach vorn. Siehe [Ans Netz: wohin der Angriffsball geht und wo du stehst](#a-tactics-net-choices).',
        'Der Slice hilft dir beim Aufrücken: Der Ball bleibt flach und langsam, so hast du Zeit, ans Netz zu kommen. Siehe [Rückhand-Slice: hoch ansetzen, nach vorn schieben, seitlich bleiben](#a-l5-slice).',
        'Sie spielte bis fast 50 – dank jahrelanger Fitnessgewohnheiten. Als Hobbyspieler kannst du mit [So trainierst du zweimal pro Woche Kraft](#a-fitness-strength) anfangen.'
      ],
      career: [
        '18 Grand-Slam-Titel im Einzel, davon 9 in Wimbledon.',
        'Insgesamt 59 Grand-Slam-Titel in Einzel, Damendoppel und Mixed.',
        'Als sie 2006 bei den US Open den Mixed-Titel gewann, fehlte nur etwa ein Monat bis zu ihrem 50. Geburtstag.',
        '80 Duelle mit Chris Evert – eine der berühmtesten Rivalitäten der Tennisgeschichte.'
      ],
      watch: [
        { y: 1990, e: 'Wimbledon-Finale', vs: 'Zina Garrison', why: 'Ihr neunter Wimbledon-Titel im Einzel. Sie spielte durchweg Serve-and-Volley – zähl mal, wie viele Punkte sie an der Grundlinie beendet hat.' },
        { y: 1985, e: 'French-Open-Finale', vs: 'Chris Evert', why: 'Ein großer Dreisatzkampf, den sie verlor. Netzspielerin gegen Grundlinienspielerin im direkten Duell auf Sand.' }
      ],
      src: ['hof', 'wta']
    },
    {
      id: 'evert', name: 'Chris Evert', en: 'Chris Evert', country: 'USA', born: 1954, plays: 'Rechtshänder · beidhändige RH', group: 'legend',
      tagline: 'Das Lehrbuch der Konstanz von der Grundlinie; 125 Siege in Folge auf Sand.',
      style: 'Sie stand an der Grundlinie, spielte Ball um Ball tief und in die Ecken und wartete auf den Fehler der Gegnerin. Besonders viel Kraft hatte sie nicht, aber präzise Platzierung, ruhigen Rhythmus und kaum Geschenke. Nach ihr wurde die beidhändige Rückhand im Damentennis zum Standard.',
      signature: 'Beidhändige Rückhand, Platzierung in beide Ecken der Grundlinie.',
      learn: [
        'Im Hobby-Match gehen die meisten Punkte durch eigene Fehler verloren, nicht durch Winner des Gegners. Lern zuerst, weniger zu verschenken, siehe [Prozenttennis: weniger Punkte verschenken](#a-tactics-percentage).',
        'Tief spielen bringt mehr als hart spielen. Landet der Ball zwischen Aufschlaglinie und Grundlinie, kann der Gegner kaum angreifen, siehe [Bälle zu kurz? Erst die Flugkurve anheben](#a-l4-depth).',
        'Bei der beidhändigen Rückhand kommt die Kraft aus der linken Hand. Die Technik findest du in [Beidhändige Rückhand: die linke Hand schlägt](#a-l2-backhand-two-handed), dazu auch die [3D-Bewegung: beidhändige Rückhand](#motion-bh-two).'
      ],
      career: [
        '18 Grand-Slam-Titel im Einzel, davon 7 bei den French Open.',
        '125 Siege in Folge auf Sand von 1973 bis 1979.',
        '13 Jahre in Folge mindestens ein Grand-Slam-Titel im Einzel pro Jahr (1974–1986).'
      ],
      watch: [
        { y: 1985, e: 'French-Open-Finale', vs: 'Martina Navratilova', why: 'Ein knapper Sieg in drei Sätzen. Achte darauf, wie sie mit Passierschlägen und Lobs gegen eine Gegnerin spielt, die ständig ans Netz kommt.' }
      ],
      src: ['hof', 'wta']
    },
    {
      id: 'graf', name: 'Steffi Graf', en: 'Steffi Graf', country: 'Deutschland', born: 1969, plays: 'Rechtshänder · einhändige RH', group: 'legend',
      tagline: 'Gewann 1988 alle vier Grand Slams plus Olympiagold; für sie wurde der Begriff „Golden Slam“ geprägt.',
      style: 'Mit extrem schnellen Beinen umlief sie ständig die Rückhand, um mit ihrer flachen, schnellen Vorhand anzugreifen. Mit der Rückhand spielte sie fast nur Slice, flach und rutschig, was hohe Bälle erzwang, die sie dann mit der Vorhand erledigte. Auch ihr Aufschlag gehörte damals zu den besten im Damentennis.',
      signature: 'Angriff mit umlaufener Vorhand, Rückhand-Slice.',
      learn: [
        'Auch mit nur einem richtig guten Schlag kannst du gewinnen – wenn deine Beine laufen wollen. Wie du die Rückhand umläufst, zeigen [Vorhand als Waffe: umlaufen und die Kraftkette nutzen](#a-l8-forehand-weapon) und [3D-Bewegung: umlaufene Vorhand](#motion-fh-inside-out).',
        'Ist deine Rückhand unsicher, mach zuerst den Slice zu deiner Absicherung in der Defensive, siehe [Rückhand-Slice: hoch ansetzen, nach vorn schieben, seitlich bleiben](#a-l5-slice) und [3D-Bewegung: Rückhand-Slice](#motion-bh-slice).',
        'Kombiniere den Slice mit deinem Vorhandangriff, siehe [Slice und Stopp als Paket](#a-l7-slice-drop).'
      ],
      career: [
        '22 Grand-Slam-Titel im Einzel.',
        'Golden Slam 1988: alle vier Grand Slams und Olympiagold im Dameneinzel in Seoul im selben Jahr.',
        'Insgesamt 377 Wochen die Nummer 1 der Welt.',
        'Gewann jedes der vier Grand-Slam-Turniere mindestens viermal.'
      ],
      watch: [
        { y: 1999, e: 'French-Open-Finale', vs: 'Martina Hingis', why: 'Ihr letzter Grand-Slam-Titel. Sie verlor den ersten Satz und drehte im zweiten einen Rückstand.' }
      ],
      src: ['hof', 'wta']
    },
    {
      id: 'sampras', name: 'Pete Sampras', en: 'Pete Sampras', country: 'USA', born: 1971, plays: 'Rechtshänder · einhändige RH', group: 'legend',
      tagline: 'Sieben Wimbledon-Titel; eine Aufschlagmaschine, die sich beim ersten und zweiten Aufschlag voll zu schlagen traute.',
      style: 'Seine Aufschlagbewegung war flüssig, und aus demselben Ballwurf kamen verschiedene Richtungen und Drallarten, sodass Gegner ihn kaum lesen konnten. Der zweite Aufschlag war fast so gefährlich wie der erste. Danach ging er ans Netz oder machte von der Grundlinie mit einer Vorhand aus dem Lauf den Punkt.',
      signature: 'Aufschlag (vor allem der zweite), Vorhand aus dem Lauf, Sprungschmetterball.',
      learn: [
        'Schlag aus demselben Ballwurf in verschiedene Ecken, dann kann der Gegner nicht raten. Mach zuerst den Ballwurf konstant, siehe [Ballwurf: daran hängt ein sicherer Aufschlag](#a-l3-serve-toss).',
        'Nur mit Drall traust du dich beim zweiten Aufschlag durchzuschwingen. Übungen findest du in [Ein verlässlicher zweiter Aufschlag: Slice und Kick](#a-l6-second-serve), die Bewegung in [3D-Bewegung: Kick-Aufschlag](#motion-sv-kick).',
        'Leg vor dem Aufschlag erst die Platzierung fest, dann das Tempo, siehe [Aufschlagtaktik: erst Platzierung, dann Tempo](#a-l8-serve-tactics).'
      ],
      career: [
        '14 Grand-Slam-Titel im Einzel: 7-mal Wimbledon, 5-mal US Open, 2-mal Australian Open.',
        'Beendete von 1993 bis 1998 sechs Jahre in Folge die Saison als Nummer 1 der Welt.',
        'Sein letztes offizielles Profimatch war das US-Open-Finale 2002, in dem er Agassi schlug und den Titel holte.',
        'Gewann nie die French Open; bestes Ergebnis war das Halbfinale.'
      ],
      watch: [
        { y: 1999, e: 'Wimbledon-Finale', vs: 'Andre Agassi', why: 'Glatter Dreisatzsieg. Aufschlag und Netzspiel waren in Topform; viele sehen darin ein Musterbeispiel für Rasentennis.' },
        { y: 2002, e: 'US-Open-Finale', vs: 'Andre Agassi', why: 'Das Abschiedsmatch. Das letzte Duell zweier alter Rivalen.' }
      ],
      src: ['hof', 'atp']
    },
    {
      id: 'agassi', name: 'Andre Agassi', en: 'Andre Agassi', country: 'USA', born: 1970, plays: 'Rechtshänder · beidhändige RH', group: 'legend',
      tagline: 'Einer der besten Returnspieler; nahm den Ball von der Grundlinie im Steigen.',
      style: 'Er stand dicht an der Grundlinie, spielte den Ball sofort nach dem Aufspringen zurück und ließ dem Gegner keine Zeit zur Vorbereitung. Beim Return holte er extrem kurz aus und spielte den Aufschlag oft direkt vor die Füße zurück. Vorhand und Rückhand waren flach und früh, und er jagte den Gegner hin und her, bis der nicht mehr konnte.',
      signature: 'Return, früher Treffpunkt, beidhändige Rückhand longline.',
      learn: [
        'Beim Return nicht groß ausholen: Schultern drehen, blocken, tief spielen. Siehe [Return: wo du stehst und wann du dich bewegst](#a-l3-return-position) und [3D-Bewegung: Rückhandreturn](#motion-sv-return-bh).',
        'Du kannst den Ball im Steigen, am höchsten Punkt oder im Fallen treffen, und alles hat seine Tücken. Mach dir zuerst den Unterschied klar, siehe [Steigend, Scheitelpunkt, fallend: wann du triffst](#a-l7-rise-top-fall).',
        'Er fiel einmal aus den Top 100 und wurde später wieder die Nummer 1. Wenn du lange nicht weiterkommst, lies [Plateau: lange gespielt, kein Fortschritt](#a-learn-plateau).'
      ],
      career: [
        '8 Grand-Slam-Titel im Einzel, davon 4 bei den Australian Open.',
        'Gewann 1999 die French Open und komplettierte damit den Karriere-Grand-Slam.',
        'Olympiagold im Herreneinzel 1996 in Atlanta.',
        'Karriereende nach den US Open 2006.'
      ],
      watch: [
        { y: 1999, e: 'French-Open-Finale', vs: 'Andrij Medwedew', why: 'Drehte einen 0:2-Satzrückstand mit drei gewonnenen Sätzen und holte den einzigen Grand Slam, der ihm fehlte.' },
        { y: 2001, e: 'US-Open-Viertelfinale', vs: 'Pete Sampras', why: 'Alle vier Sätze gingen in den Tiebreak, kein einziges Break im ganzen Match. Der beste Return gegen den besten Aufschlag.' }
      ],
      src: ['hof', 'atp']
    },
    {
      id: 'federer', name: 'Roger Federer', en: 'Roger Federer', country: 'Schweiz', born: 1981, plays: 'Rechtshänder · einhändige RH', group: 'legend',
      tagline: 'Acht Wimbledon-Titel, und seine Schläge wirkten völlig mühelos.',
      style: 'Technisch komplett: präzise platzierter Aufschlag, eine Vorhand, die aus jeder Position angreifen konnte, Rückhand mit Topspin oder Slice und starkes Netzspiel. Er war leichtfüßig und immer früh da, deshalb wirkten seine Schläge so gelassen. Er griff zuerst an und entschied Punkte in wenigen Schlägen.',
      signature: 'Vorhand, Aufschlagplatzierung, einhändige Rückhand, Volleys am Netz.',
      learn: [
        'Beim Treffen blieb sein Kopf ruhig und der Blick am Treffpunkt; erst danach schaute er hoch. Diese Gewohnheit ist am leichtesten nachzumachen und bringt am meisten, siehe [Treffpunkt: triff den Ball vor dem Körper](#a-l1-contact-point).',
        'Überleg dir vorher, wohin der erste Schlag nach dem Aufschlag geht, siehe [Aufschlag plus eins: zwei Muster auswendig lernen](#a-l8-serve-plus-one) und [3D-Bewegung: Aufschlag plus eins](#motion-sv-plus-one).',
        'Wenn du einhändig spielen willst, lies zuerst [Ein- oder beidhändig: wie du wählst](#a-l2-backhand-choice) und schau dir dann die [3D-Bewegung: einhändige Rückhand](#motion-bh-one) an.'
      ],
      career: [
        '20 Grand-Slam-Titel im Einzel, davon 8 in Wimbledon.',
        'Erster Grand-Slam-Titel: Wimbledon 2003.',
        '237 Wochen in Folge die Nummer 1 der Welt.',
        'Gewann 2009 die French Open und komplettierte den Karriere-Grand-Slam.',
        'Bestritt sein letztes Match 2022 beim Laver Cup in London an der Seite von Nadal.'
      ],
      watch: [
        { y: 2017, e: 'Australian-Open-Finale', vs: 'Rafael Nadal', why: 'Ein Fünfsatzsieg mit 35 nach einer Verletzungspause. Im Entscheidungssatz griff er mit der Rückhand immer wieder im Steigen an.' },
        { y: 2008, e: 'Wimbledon-Finale', vs: 'Rafael Nadal', why: 'Er verlor, aber das Match gilt oft als eines der besten aller Zeiten; es endete erst kurz vor der Dunkelheit.' }
      ],
      src: ['atp', 'hof', 'wim']
    },
    {
      id: 'nadal', name: 'Rafael Nadal', en: 'Rafael Nadal', country: 'Spanien', born: 1986, plays: 'Linkshänder · beidhändige RH', group: 'legend',
      tagline: 'Vierzehn French-Open-Titel; er spielte jeden Punkt, als wäre es der letzte.',
      style: 'Seine linkshändige Vorhand hatte extrem viel Topspin; der Ball sprang hoch und weit ab und setzte die Rückhand des Gegners unter Druck. Er deckte in der Defensive riesige Räume ab, holte Bälle weit außerhalb des Platzes zurück und ging vom Verteidigen zum Angriff über. Egal wie es stand, jeder Punkt bekam dieselbe Konzentration.',
      signature: 'Linkshändige Topspin-Vorhand („Lasso“-Ausschwung über den Kopf), Passierschläge aus dem Lauf.',
      learn: [
        'Hohe Topspinbälle auf die Rückhand des Gegners wirken auch im Hobbytennis, siehe [Mit Höhe und Drall den Rhythmus ändern](#a-l7-height-spin) und [3D-Bewegung: Topspin-Vorhand](#motion-fh-topspin).',
        'Vor jedem Punkt machte er genau dasselbe. Eine feste Routine gibt dir bei wichtigen Punkten Halt, siehe [Big Points und zwischen den Spielen: nach Ablauf handeln](#a-l6-big-points).',
        'Wenn du weit aus dem Feld gezogen wirst, erzwing keinen Winner, sondern spiel erst hoch und tief. Siehe [Drei Lagen an der Grundlinie: angreifen, aufbauen, verteidigen](#a-tactics-three-modes).'
      ],
      career: [
        '22 Grand-Slam-Titel im Einzel, davon 14 bei den French Open.',
        'Erster Grand-Slam-Titel: French Open 2005, bei seiner ersten Teilnahme.',
        '81 Siege in Folge auf Sand von 2005 bis 2007.',
        'Olympiagold im Herreneinzel 2008 in Peking und im Herrendoppel 2016 in Rio.',
        'Beendete seine Karriere 2024 beim Davis-Cup-Finalturnier in Málaga.'
      ],
      watch: [
        { y: 2008, e: 'Wimbledon-Finale', vs: 'Roger Federer', why: 'Fünf Sätze, 9:7 im letzten. Der Sandplatzkönig gewann erstmals Wimbledon auf Rasen.' },
        { y: 2022, e: 'Australian-Open-Finale', vs: 'Daniil Medwedew', why: 'Sieg nach 0:2-Satzrückstand. Achte darauf, wie er sich Punkt für Punkt zurückkämpft.' }
      ],
      src: ['atp', 'rg']
    },
    {
      id: 'serena', name: 'Serena Williams', en: 'Serena Williams', country: 'USA', born: 1981, plays: 'Rechtshänder · beidhändige RH', group: 'legend',
      tagline: 'Die Spielerin mit den meisten Grand-Slam-Einzeltiteln der Open Era und dem besten Aufschlag in der Geschichte des Damentennis.',
      style: 'Einfache Aufschlagbewegung, konstanter Ballwurf, Tempo und Platzierung; wichtige Punkte holte sie oft direkt mit dem Aufschlag. Von der Grundlinie griff sie mit beiden Seiten druckvoll an, stand beim Return weit vorn und attackierte den zweiten Aufschlag sofort. Je länger das Match, desto härter wurde sie.',
      signature: 'Aufschlag, Vorhand und Rückhand in offener Stellung, aggressiver Return.',
      learn: [
        'Ihr Aufschlag lebte vom konstanten Ballwurf und wenigen Bewegungen. Als Hobbyspieler suchst du zuerst eine einfache, wiederholbare Bewegung, siehe [Von der Trophy-Position zum Treffpunkt: nach oben schwingen](#a-l3-serve-swing) und [3D-Bewegung: flacher Aufschlag](#motion-sv-flat).',
        'Ist der zweite Aufschlag des Gegners schwach, geh einen Schritt vor und schlag zu, siehe [Returnangriff: nur auf weiche zweite Aufschläge](#a-l8-return-attack).',
        'Die offene Stellung ist praktisch, wenn keine Zeit zum Hineinsteigen bleibt, siehe [Wie du stehst: Schritt nach vorn oder offen](#a-l2-stance) und [3D-Bewegung: offene Vorhand](#motion-fh-open).'
      ],
      career: [
        '23 Grand-Slam-Titel im Einzel, Rekord der Open Era.',
        'Erster Grand-Slam-Titel: US Open 1999.',
        'Hielt zweimal alle vier Grand-Slam-Titel gleichzeitig (2002–2003, 2014–2015), den sogenannten „Serena Slam“.',
        '4-mal Olympiagold: im Einzel 2012 in London und dreimal im Doppel mit ihrer Schwester Venus.',
        'Verabschiedete sich nach den US Open 2022.'
      ],
      watch: [
        { y: 2012, e: 'Olympiafinale London, Dameneinzel', vs: 'Maria Scharapowa', why: '6:0, 6:1. Aufschlag und Return waren auf dem Höhepunkt; du kannst das Match als Aufschlag-Lehrfilm ansehen.' },
        { y: 2017, e: 'Australian-Open-Finale', vs: 'Venus Williams', why: 'Schwesternduell und ihr 23. Grand-Slam-Titel im Einzel.' }
      ],
      src: ['wta', 'hof', 'uso']
    },

    /* —— 现役 / 近年 —— */
    {
      id: 'djokovic', name: 'Novak Djokovic', en: 'Novak Djokovic', country: 'Serbien', born: 1987, plays: 'Rechtshänder · beidhändige RH', group: 'active',
      tagline: 'Return, Defensive und Beweglichkeit auf historischem Niveau; er hat alle wichtigen Titel gewonnen.',
      style: 'Keine erkennbare Schwäche. Er brachte die schnellsten Aufschläge tief bis zur Grundlinie zurück; in der Defensive erreichte er Bälle fast im Spagat und spielte sie trotzdem tief. Mit der beidhändigen Rückhand konnte er von überall die Richtung wechseln. Je länger das Match und je knapper der Stand, desto sicherer wurde er.',
      signature: 'Return, beidhändige Rückhand longline, Defensive mit Rutschen.',
      learn: [
        'Tief spielen ist der erste Schritt der Defensive. Bist du unter Druck, denk nicht an die Seitenlinien, sondern spiel erst zurück bis vor die Grundlinie, siehe [Länge steuern: erst die Höhe, dann die Kraft](#a-l7-depth).',
        'Seine Beweglichkeit hat er über viele Jahre aufgebaut. Wärm dich als Hobbyspieler wenigstens vor dem Spielen auf, siehe [8–10 Minuten Aufwärmen vor dem Spielen](#a-fitness-warmup).',
        'Entscheide beim Return zuerst, wohin du spielst, siehe [Return: erst das Ziel festlegen](#a-l6-return-targets) und [3D-Bewegung: Rückhandreturn](#motion-sv-return-bh).'
      ],
      career: [
        'Erster Grand-Slam-Titel: Australian Open 2008.',
        'Gewann bei den US Open 2023 seinen 24. Grand-Slam-Titel im Einzel.',
        'Gewann 2016 die French Open und komplettierte den Karriere-Grand-Slam.',
        'Olympiagold im Herreneinzel 2024 in Paris – damit hat er alle vier Grand Slams, Olympiagold, die ATP Finals und alle neun Masters gewonnen.',
        'Gewann jedes der neun ATP-Masters-Turniere mindestens zweimal.'
      ],
      watch: [
        { y: 2012, e: 'Australian-Open-Finale', vs: 'Rafael Nadal', why: '5 Stunden 53 Minuten, das längste Grand-Slam-Finale der Geschichte. Sieh dir an, wie lang zwei starke Verteidiger einen Punkt ziehen können.' },
        { y: 2019, e: 'Wimbledon-Finale', vs: 'Roger Federer', why: 'Wehrte zwei Matchbälle ab und gewann im Tiebreak, nachdem es im Entscheidungssatz 12:12 stand.' }
      ],
      src: ['atp', 'itf']
    },
    {
      id: 'alcaraz', name: 'Carlos Alcaraz', en: 'Carlos Alcaraz', country: 'Spanien', born: 2003, plays: 'Rechtshänder · beidhändige RH', group: 'active',
      tagline: 'Kraft, Tempo, Stopps und Netzspiel – der junge Spieler mit den meisten Variationen.',
      style: 'Seine Vorhand ist enorm schwer und macht Winner sogar von hinter der Grundlinie; aus derselben Ausholbewegung kommt plötzlich ein Stopp. Dank seines Tempos erreicht er fast jeden Ball, und er geht gern ans Netz. Er spielt fantasievoll und wechselt in einem Ballwechsel drei- bis viermal die Art des Schlags.',
      signature: 'Wuchtige Vorhand, Stopp, Passierschläge aus dem Lauf.',
      learn: [
        'Druckbälle und Stopps wirken nur zusammen: Dräng den Gegner erst hinter die Grundlinie, dann spiel kurz. Siehe [Einstieg in den Stopp](#a-l5-drop-shot) und [3D-Bewegung: Stopp](#motion-nt-drop).',
        'Wenn du variieren willst, lern zuerst die fünf Dinge kennen, die du bei jedem Ball steuern kannst, siehe [Fünf Dinge, die du bei jedem Ball steuern kannst](#a-l4-five-controls).',
        'Er kann auf allen drei Belägen gewinnen. Wie der Ball dort abspringt und wie du dich anpasst, steht in [Vier Beläge: wie der Ball springt und wie du spielst](#a-courts-surfaces).'
      ],
      career: [
        'Erster Grand-Slam-Titel: US Open 2022. Danach wurde er die jüngste Nummer 1 in der Geschichte der ATP-Rangliste.',
        'Gewann 2023 das Wimbledon-Finale gegen Djokovic.',
        'Gewann 2024 nacheinander die French Open und Wimbledon.',
        'Gewann 2026 die Australian Open und komplettierte den Karriere-Grand-Slam.'
      ],
      watch: [
        { y: 2025, e: 'French-Open-Finale', vs: 'Jannik Sinner', why: 'Nach 0:2 Sätzen wehrte er drei Matchbälle ab und gewann den Tiebreak bis 10 im Entscheidungssatz – nach rund fünfeinhalb Stunden.' },
        { y: 2023, e: 'Wimbledon-Finale', vs: 'Novak Djokovic', why: 'Fünf Sätze. Achte darauf, wie er auf Rasen mit Stopps und Netzangriffen den besten Verteidiger aus dem Konzept bringt.' }
      ],
      src: ['atp', 'itf']
    },
    {
      id: 'sinner', name: 'Jannik Sinner', en: 'Jannik Sinner', country: 'Italien', born: 2001, plays: 'Rechtshänder · beidhändige RH', group: 'active',
      tagline: 'Flach und schnell von beiden Seiten, Druck so gleichmäßig wie ein Metronom.',
      style: 'Sehr sauberes Treffen mit Vorhand und Rückhand, viel Tempo und Länge, beide Seiten gleich gut – der Gegner findet keine sichere Seite. Er steht nah an der Grundlinie und nimmt den Ball im Steigen. In der Bewegung rutscht er viel, sogar auf Hartplatz.',
      signature: 'Beidhändige Rückhand, flacher Angriff von der Grundlinie, Rutschen auf Hartplatz.',
      learn: [
        'Er trifft so sauber, weil er den Ball jedes Mal an derselben Stelle vor dem Körper erwischt. Siehe [Treffpunkt: nicht spät, nicht eng, nicht gestreckt](#a-l2-contact-point).',
        'Cross ist die sicherste Angriffslinie, und die meisten seiner Ballwechsel beginnen dort. Siehe [Cross-Ballwechsel: diese Linie zuerst halten](#a-l4-crosscourt).',
        'Wann du von cross auf longline wechseln kannst, steht in [Wann du die Richtung wechseln darfst](#a-l7-change-direction).'
      ],
      career: [
        'Erster Grand-Slam-Titel: Australian Open 2024, im Finale nach 0:2 Sätzen gegen Medwedew gedreht.',
        'Wurde im Juni 2024 als erster Italiener die Nummer 1 der ATP-Einzelrangliste.',
        'US-Open-Sieger 2024; Wimbledon-Sieger 2025, als erster Italiener mit dem Einzeltitel in Wimbledon.',
        'Gewann 2023 und 2024 mit Italien den Davis Cup.'
      ],
      watch: [
        { y: 2024, e: 'Australian-Open-Finale', vs: 'Daniil Medwedew', why: 'Nach 0:2 Sätzen rückte er weiter vor, verkürzte die Ballwechsel und gewann drei Sätze in Folge.' },
        { y: 2025, e: 'Wimbledon-Finale', vs: 'Carlos Alcaraz', why: 'Sieg in vier Sätzen. Vergleich es mit dem French-Open-Finale, dann siehst du, wie sich beide auf verschiedene Beläge einstellen.' }
      ],
      src: ['atp', 'itf']
    },
    {
      id: 'medvedev', name: 'Daniil Medwedew', en: 'Daniil Medvedev', country: 'Russland', born: 1996, plays: 'Rechtshänder · beidhändige RH', group: 'active',
      tagline: 'Schön sehen die Schläge nicht aus, aber der Ball kommt immer zurück. Ein Meister des Konterspiels weit hinter der Linie.',
      style: 'Beim Return steht er mehrere Meter hinter der Grundlinie, um mehr Reaktionszeit zu haben. Er schlägt sehr flach: Der Ball streicht übers Netz und springt kaum ab, der Gegner kann schwer Druck machen. Groß und mit langen Armen deckt er viel Platz ab und schlägt gut auf. Seine Technik ist unorthodox, aber extrem wirkungsvoll.',
      signature: 'Tiefe Returnposition, flache Rückhand, erster Aufschlag.',
      learn: [
        'Deine Technik muss nicht wie im Lehrbuch aussehen; bringt sie den Ball zuverlässig dorthin, wo du willst, ist sie gut. Wie du Lehrinhalte einschätzt, steht in [Wie du Tennistipps im Netz beurteilst](#a-library-judge-teaching).',
        'Kommst du mit schnellen Aufschlägen nicht klar, ist ein Schritt zurück die einfachste Lösung, siehe [Drei Aufschlagarten returnieren: die Position passt sich an](#a-l6-return-read-serve).',
        'Er ist ein typischer Konterspieler. Wie du fünf Spielertypen erkennst und knackst, steht in [Fünf Spielstile: beim Einschlagen erkennen und knacken](#a-tactics-five-styles).'
      ],
      career: [
        'Erster Grand-Slam-Titel: US Open 2021, im Finale glatt in drei Sätzen gegen Djokovic.',
        'Sieger der ATP Finals 2020.',
        '2022 erstmals die Nummer 1 der Welt.',
        'Die meisten Titel hat er auf Hartplatz gewonnen.'
      ],
      watch: [
        { y: 2021, e: 'US-Open-Finale', vs: 'Novak Djokovic', why: 'Djokovic fehlte nur noch dieses Match zum Kalender-Grand-Slam. Achte darauf, wie Medwedew mit Aufschlag und langen Bällen jeden Satz hält.' }
      ],
      src: ['atp', 'itf']
    },
    {
      id: 'swiatek', name: 'Iga Świątek', en: 'Iga Świątek', country: 'Polen', born: 2001, plays: 'Rechtshänder · beidhändige RH', group: 'active',
      tagline: 'Vorhand mit viel Topspin und herausragende Beinarbeit; die Herrscherin auf Sand.',
      style: 'Mit einem extremen Vorhandgriff erzeugt sie den stärksten Topspin im Damentennis; der Ball springt bis auf Schulterhöhe der Gegnerin. Sie bewegt sich und rutscht sehr gut und schaltet schnell von Abwehr auf Angriff. Ihr Spieltempo ist hoch, und oft gewinnt sie viele Spiele am Stück.',
      signature: 'Vorhand mit viel Topspin, Rutschen auf Sand, aggressiver Return.',
      learn: [
        'Springt ein Topspinball hoch ab, kann der Gegner schwer Druck machen. Das Prinzip steht in [Drall: warum der Ball in der Luft kurvt und wie er abspringt](#a-learn-spin-flight-bounce).',
        'Der Griff bestimmt, welche Bälle dir liegen. Sie spielt einen sehr extremen Western-Griff, siehe [Griff-Übersicht: welcher Griff für welchen Ball](#a-l2-grip-map).',
        'Zwischen den Punkten schaut sie nur auf ihren Schläger und ihre Füße. Wie du Konzentration trainierst, steht in [Fokus trainieren: die Aufmerksamkeit richtig lenken](#a-tactics-focus-attention).'
      ],
      career: [
        'Erster Grand-Slam-Titel: French Open 2020, damals Nummer 54 der Welt, ohne Satzverlust.',
        '4 French-Open-Titel: 2020, 2022, 2023, 2024.',
        'US-Open-Siegerin 2022; Wimbledon-Siegerin 2025 mit 6:0, 6:0 im Finale.',
        '37 Siege in Folge im Jahr 2022.',
        'Erste polnische Grand-Slam-Siegerin im Einzel.'
      ],
      watch: [
        { y: 2023, e: 'French-Open-Finale', vs: 'Karolína Muchová', why: 'Drei Sätze. Die Gegnerin zwang sie mit Slice, Netzspiel und Variation in den Entscheidungssatz – beide Stile lohnen sich.' },
        { y: 2025, e: 'Wimbledon-Finale', vs: 'Amanda Anisimova', why: 'Nach weniger als einer Stunde vorbei. Achte darauf, wie sie auf Rasen, ursprünglich ihrem schwächsten Belag, Aufschlag und Position anpasst.' }
      ],
      src: ['wta', 'itf']
    },
    {
      id: 'sabalenka', name: 'Aryna Sabalenka', en: 'Aryna Sabalenka', country: 'Belarus', born: 1998, plays: 'Rechtshänder · beidhändige RH', group: 'active',
      tagline: 'Eine der kraftvollsten Spielerinnen im Damentennis und Stammgast bei den Hartplatz-Grand-Slams.',
      style: 'Sie macht vom ersten Schlag an Druck, schlägt mit Vorhand und Rückhand direkte Winner und serviert schnell. Früher machte sie viele Doppelfehler; dann stellte sie ihre Aufschlagbewegung um und wurde deutlich konstanter. Zuletzt baut sie mehr Stopps und Netzangriffe ein, statt nur draufzuhauen.',
      signature: 'Wuchtige Vorhand, erster Aufschlag, aggressiver Return.',
      learn: [
        'Ein Aufschlagproblem lässt sich beheben; auch Profis gehen zurück zu den Grundlagen und reparieren Stück für Stück. Prüf deinen ab [Aufschlag Schritt eins: Griff und Stellung](#a-l3-serve-grip-stance) neu.',
        'Bei vielen Doppelfehlern geht es erst darum, ins Feld zu treffen, siehe [Erst rein, dann schnell](#a-l3-serve-in-first).',
        'Die Kraft kommt aus Beinen und Rumpfdrehung, nicht aus dem Arm, siehe [Welche Muskeln jeder Schlag braucht](#a-fitness-stroke-muscles).'
      ],
      career: [
        'Erster Grand-Slam-Titel: Australian Open 2023.',
        'Verteidigte 2024 den Titel bei den Australian Open; gewann 2024 und 2025 zweimal in Folge die US Open.',
        'Im September 2023 erstmals die Nummer 1 der Welt.',
        'Auch Grand-Slam-Titel im Doppel (US Open 2019 und Australian Open 2021 mit Mertens).'
      ],
      watch: [
        { y: 2023, e: 'Australian-Open-Finale', vs: 'Jelena Rybakina', why: 'Dreisatzduell zweier starker Aufschlägerinnen; ihr erster Grand Slam.' },
        { y: 2024, e: 'US-Open-Finale', vs: 'Jessica Pegula', why: 'In beiden Sätzen lag sie zurück oder wurde eingeholt. Achte darauf, wie sie unter Anspannung mit Stopps und Netzspiel den Rhythmus wechselt.' }
      ],
      src: ['wta', 'itf']
    },
    {
      id: 'gauff', name: 'Coco Gauff', en: 'Coco Gauff', country: 'USA', born: 2004, plays: 'Rechtshänder · beidhändige RH', group: 'active',
      tagline: 'Weltklasse in Tempo und Defensive, stabile Rückhand, und ihr Spiel wird immer kompletter.',
      style: 'Sie ist extrem schnell und holt viele scheinbar sichere Winner. Die beidhändige Rückhand ist ihr verlässlichster Schlag, zum Verteidigen wie zum Angriff mit Richtungswechsel. Der erste Aufschlag ist schnell. Vorhand und zweiter Aufschlag waren früher die Angriffsziele; sie arbeitet stetig daran und gewinnt viele harte Matches mit Defensive und Kampfgeist.',
      signature: 'Beidhändige Rückhand, Defensive aus dem Lauf, erster Aufschlag.',
      learn: [
        'Auch mit einem unsicheren Schlag kannst du gewinnen: Spiel dank deiner Beine öfter den sicheren und verbessere nebenbei den schwachen. Finde erst deine Stärken, siehe [Erkenne deinen Spielstil, dann wähl die Waffen](#a-l8-know-your-game).',
        'Spiel in der Defensive hoch und tief, damit du Zeit hast zurückzukommen, siehe [Weit rausgezogen? Spiel einen Lob](#a-l5-lob-defense).',
        'Der Schlüssel zum schnellen Start ist der Split-Step, siehe [Split-Step: Gegner schlägt, du schwebst](#a-l1-split-step) und [3D-Bewegung: Split-Step](#motion-wu-split-hop).'
      ],
      career: [
        '2019 kam sie mit 15 durch die Qualifikation ins Wimbledon-Hauptfeld, schlug in Runde eins Venus Williams und erreichte die vierte Runde.',
        'Erster Grand-Slam-Titel: US Open 2023.',
        'Siegerin der WTA Finals 2024.',
        'French-Open-Siegerin 2025.',
        'French-Open-Titel im Damendoppel 2024 (mit Siniakova).'
      ],
      watch: [
        { y: 2023, e: 'US-Open-Finale', vs: 'Aryna Sabalenka', why: 'Sieg nach verlorenem ersten Satz. Achte darauf, wie gute Defensive die Angreiferin nach und nach zu mehr Fehlern bringt.' },
        { y: 2025, e: 'French-Open-Finale', vs: 'Aryna Sabalenka', why: 'Dreisatzmatch bei starkem Wind: Wer besser mit den Bedingungen klarkam, gewann.' }
      ],
      src: ['wta', 'itf']
    },
    {
      id: 'rybakina', name: 'Jelena Rybakina', en: 'Elena Rybakina', country: 'Kasachstan', born: 1999, plays: 'Rechtshänder · beidhändige RH', group: 'active',
      tagline: 'Einer der besten Aufschläge im Damentennis, ruhige Miene, flache und schwere Schläge.',
      style: 'Groß, lange Arme, lockere Aufschlagbewegung – bei den Assen steht sie auf der Damentour seit Jahren weit vorn. Ihre Grundschläge sind flach und schnell, viele Schläge braucht sie für einen Punkt nicht. Gefühle zeigt sie kaum; selbst nach einem Grand-Slam-Sieg ballt sie nur leicht die Faust.',
      signature: 'Erster Aufschlag, flache Vorhand und Rückhand.',
      learn: [
        'Ihr Aufschlag ist schnell, weil die Bewegung locker und rund ist, nicht weil sie Kraft reinlegt. Ein verkrampfter Arm macht langsamer, siehe [Von der Trophy-Position zum Treffpunkt: nach oben schwingen](#a-l3-serve-swing).',
        'Wann du flach, mit Slice oder mit Kick aufschlägst, steht in [Flach, Slice, Kick: welcher Aufschlag wann](#a-l6-serve-three-types).',
        'Wie du im Match ruhig bleibst, steht in [Zu angespannt oder zu schlaff: finde die Mitte](#a-tactics-arousal-anxiety).'
      ],
      career: [
        'Erster Grand-Slam-Titel: Wimbledon 2022 – der erste Grand-Slam-Einzeltitel für Kasachstan.',
        'Finalistin der Australian Open 2023.',
        'Siegerin der WTA Finals 2025.',
        'Australian-Open-Siegerin 2026.',
        'In Moskau geboren; spielt seit 2018 für Kasachstan.'
      ],
      watch: [
        { y: 2022, e: 'Wimbledon-Finale', vs: 'Ons Jabeur', why: 'Sieg nach verlorenem ersten Satz. Die Gegnerin variierte mit Slice und Stopps, sie antwortete mit Aufschlag und flachen Schlägen.' }
      ],
      src: ['wta', 'itf']
    },
    {
      id: 'paolini', name: 'Jasmine Paolini', en: 'Jasmine Paolini', country: 'Italien', born: 1996, plays: 'Rechtshänder · beidhändige RH', group: 'active',
      tagline: 'Knapp über 1,60 m groß, erreichte sie Grand-Slam-Finals mit Beinarbeit, Topspin und Kampfgeist.',
      style: 'Für eine Profispielerin ist sie sehr klein und hat beim Aufschlag keinen Vorteil, aber extrem schnelle Beine, eine schwere Topspin-Vorhand und fiese Winkel. Sie spielt aktiv, geht gern ans Netz und ist auch im Doppel Spitze. Auf dem Platz lächelt sie stets und steckt voller Energie.',
      signature: 'Topspin-Vorhand, schnelle Beinarbeit, Netzspiel.',
      learn: [
        'Auch ohne Größe und Kraft kannst du gut spielen: Mach deine Beine schnell und gib dem Ball Drall. Siehe [Der Beinarbeits-Werkzeugkasten: wofür sieben Schrittarten da sind](#a-l4-footwork-kit).',
        'Ist dein Aufschlag nicht schnell, setz auf Platzierung und Drall, siehe [Aufschlagtaktik: erst Platzierung, dann Tempo](#a-l8-serve-tactics) und [3D-Bewegung: Slice-Aufschlag](#motion-sv-slice).',
        'Viel Doppel schult dein Netzspiel und hilft auch im Einzel, siehe [Doppel: Positionen und Rotation](#a-l6-doubles-positions).'
      ],
      career: [
        'Erreichte 2024 nacheinander die Einzelfinals der French Open und von Wimbledon.',
        'Olympiagold im Damendoppel 2024 in Paris (mit Errani).',
        'Gewann 2025 in Rom sowohl das Einzel als auch das Doppel.',
        'Gewann 2024 und 2025 mit Italien den Billie Jean King Cup.'
      ],
      watch: [
        { y: 2024, e: 'Wimbledon-Halbfinale', vs: 'Donna Vekić', why: 'Dreisatzschlacht, erst im Tiebreak bis 10 entschieden. Achte darauf, wie eine kleine Spielerin die Gegnerin mit Laufarbeit und Topspin zermürbt.' }
      ],
      src: ['wta', 'itf']
    },
    {
      id: 'osaka', name: 'Naomi Osaka', en: 'Naomi Osaka', country: 'Japan', born: 1997, plays: 'Rechtshänder · beidhändige RH', group: 'active',
      tagline: 'Vier Grand-Slam-Titel auf Hartplatz; als erster Tennisprofi aus Asien die Nummer 1 im Einzel.',
      style: 'Ihr Aufschlag ist schnell und präzise, und von der Grundlinie schlägt sie mit beiden Seiten direkt durch. Ihr Spiel ist sehr geradlinig: Punkt mit dem ersten Aufschlag oder Angriff mit dem ersten Schlag danach. In guter Form ist sie auf Hartplatz kaum zu breaken.',
      signature: 'Erster Aufschlag, Vorhandangriff, erster Schlag danach.',
      learn: [
        'Aufschlag plus eins ist der kraftsparendste Weg zum Punkt, und zwei feste Muster kannst du dir auch als Hobbyspieler merken, siehe [Aufschlag plus eins: zwei Muster auswendig lernen](#a-l8-serve-plus-one).',
        'Die Reihenfolge der Kraft bei der Vorhand: Beine abdrücken, Hüfte drehen, Schultern drehen und erst zuletzt der Arm, siehe [Die komplette Vorhand: von der Drehung bis zum Ausschwung](#a-l2-forehand-basic).',
        'Sie hat offen über den Wettkampfdruck gesprochen. Nervosität ist normal; was dagegen hilft, steht in [Big Points und Kopfsache: was tun bei Nervosität](#a-tactics-pressure).'
      ],
      career: [
        '4 Grand-Slam-Titel im Einzel: US Open 2018 und 2020, Australian Open 2019 und 2021.',
        'Wurde nach dem Sieg bei den Australian Open 2019 die Nummer 1 – als erster Tennisprofi aus Asien.',
        'Entzündete bei der Eröffnungsfeier der Olympischen Spiele 2021 in Tokio das olympische Feuer.',
        'Kehrte 2024 nach der Geburt ihres Kindes 2023 auf die Tour zurück.'
      ],
      watch: [
        { y: 2019, e: 'Australian-Open-Finale', vs: 'Petra Kvitová', why: 'Im zweiten Satz vergab sie drei Matchbälle und verlor ihn; nach einer Pause abseits des Platzes kam sie zurück und holte den dritten.' },
        { y: 2020, e: 'US-Open-Finale', vs: 'Victoria Azarenka', why: 'Drehte das Match nach verlorenem ersten Satz und Rückstand im zweiten.' }
      ],
      src: ['wta', 'itf']
    },

    /* —— 中国 —— */
    {
      id: 'li-na', name: 'Li Na', en: 'Li Na', country: 'China', born: 1982, plays: 'Rechtshänder · beidhändige RH', group: 'china',
      tagline: 'Asiens erste Grand-Slam-Siegerin im Einzel; durch sie sahen viele Menschen in China zum ersten Mal Tennis.',
      style: 'Offensive Grundlinienspielerin. Ihre beidhändige Rückhand war flach und schnell, vor allem longline – ihre sicherste Punktewaffe. Sie war beweglich und sehr fit. Die Vorhand war kraftvoll, aber schwankend; spät in der Karriere wurde sie mit Hilfe ihres Trainers stabiler.',
      signature: 'Beidhändige Rückhand longline, Gegnerin an der Grundlinie hin und her treiben.',
      learn: [
        'Die Rückhand longline konnte sie wagen, weil ihr Crossball sicher genug war. Üb zuerst cross, siehe [Cross-Ballwechsel: diese Linie zuerst halten](#a-l4-crosscourt).',
        'Ihren ersten Grand Slam gewann sie erst mit 29. Als Erwachsene spät anzufangen ist kein Problem, siehe [Einstieg als Erwachsene: Kopf und Körper vorbereiten](#a-start-adult-body-mind).',
        'Über das chinesische Tennis vor und nach ihr liest du in [Tennis in China: von Li Na bis Zheng Qinwen](#a-culture-china-tennis).'
      ],
      career: [
        'French-Open-Siegerin 2011, Asiens erster Grand-Slam-Titel im Einzel.',
        'Australian-Open-Siegerin 2014, nach Finalniederlagen 2011 und 2013.',
        'Höchste Platzierung in der Weltrangliste: 2.',
        'Karriereende im September 2014, 2019 Aufnahme in die International Tennis Hall of Fame.',
        'Ihre Heimatstadt Wuhan richtet seit 2014 die Wuhan Open aus.'
      ],
      watch: [
        { y: 2011, e: 'French-Open-Finale', vs: 'Francesca Schiavone', why: 'Den Tiebreak im zweiten Satz gewann sie ohne Punktverlust. Gegen Topspin und Variation der Gegnerin riss sie mit flachen Schlägen das Tempo an sich.' },
        { y: 2014, e: 'Australian-Open-Finale', vs: 'Dominika Cibulková', why: 'Der erste Satz knapp im Tiebreak, der zweite 6:0. Auch ihre Siegerrede ist hörenswert.' }
      ],
      src: ['wta', 'hof', 'ao']
    },
    {
      id: 'zheng-qinwen', name: 'Zheng Qinwen', en: 'Zheng Qinwen', country: 'China', born: 2002, plays: 'Rechtshänder · beidhändige RH', group: 'china',
      tagline: 'Olympiagold im Dameneinzel in Paris, Chinas erster Olympiasieg im Tennis-Einzel.',
      style: 'Der Aufschlag ist ihre Waffe: schneller erster, hoch abspringender zweiter. Mit ihrer schweren Topspin-Vorhand greift sie auch von hinter der Grundlinie an. Athletisch, mit starker Beinarbeit und Ausdauer, liegt ihr ein langsamerer Belag; auf Sand glänzt sie besonders.',
      signature: 'Erster Aufschlag und Kick, Angriff mit Topspin-Vorhand.',
      learn: [
        'Ein hoch abspringender zweiter Aufschlag ist schwer anzugreifen. Die Bewegung zeigt [3D-Bewegung: Kick-Aufschlag](#motion-sv-kick), Übungen findest du in [Ein verlässlicher zweiter Aufschlag: Slice und Kick](#a-l6-second-serve).',
        'Für eine schwere Vorhand erzeugst du erst Topspin und legst dann Kraft drauf, siehe [So erzeugst du Topspin](#a-l2-topspin).',
        'Bei Olympia hatte sie mehrere Dreisatzschlachten in Folge. Wie du im Hobby-Match Kraft einteilst, isst und trinkst, steht in [Vor und während des Matches: was essen, wie viel trinken](#a-fitness-food-drink).'
      ],
      career: [
        'Finalistin im Dameneinzel der Australian Open 2024.',
        'Olympiagold im Dameneinzel 2024 in Paris, im Halbfinale gegen Świątek.',
        'Finalistin der WTA Finals 2024.',
        'Gold im Dameneinzel bei den Asienspielen 2023 in Hangzhou.',
        'Geboren in Shiyan, Hubei.'
      ],
      watch: [
        { y: 2024, e: 'Olympia-Halbfinale Paris, Dameneinzel', vs: 'Iga Świątek', why: 'Auf dem Sand von Roland Garros schlug sie eine Gegnerin, die dort fast nie verliert. Achte darauf, wie sie mit Aufschlag und Vorhand zuerst angreift.' },
        { y: 2024, e: 'Endspiel der WTA Finals', vs: 'Coco Gauff', why: 'Ein verlorenes Dreisatzmatch, entschieden erst im Tiebreak des letzten Satzes.' }
      ],
      src: ['wta', 'itf', 'oly']
    },
    {
      id: 'zheng-jie', name: 'Zheng Jie', en: 'Zheng Jie', country: 'China', born: 1983, plays: 'Rechtshänder · beidhändige RH', group: 'china',
      tagline: 'Holte mit Yan Zi Chinas ersten Grand-Slam-Titel und stand zweimal im Grand-Slam-Halbfinale im Einzel.',
      style: 'Unter 1,65 m groß, setzte sie auf schnelle Beine, frühen Treffpunkt und genaue Platzierung. Sie stand weit vorn, nutzte das Tempo der Gegnerin und returnierte sehr gut. Im Doppel harmonierte sie bestens mit Yan Zi und hatte ein gutes Gespür am Netz.',
      signature: 'Return, früh mit dem Tempo des Gegners, Netzspiel im Doppel.',
      learn: [
        'Wenn du wenig Kraft hast, mach es wie sie und leih sie dir: kurz ausholen, früh treffen und das Tempo des Gegners nutzen. Siehe [Kurz schwingen im Kleinfeld: Vorhand und beidhändige Rückhand](#a-l1-short-swing).',
        'Im Doppel zählen Position und Zusammenspiel mehr als die Kraft des Einzelnen, siehe [Doppel-Einstieg: wo die vier stehen](#a-tactics-doubles-position).',
        'Wie Partner miteinander reden, steht in [Im Doppel richtig miteinander reden](#a-l9-doubles-talk).'
      ],
      career: [
        'Gewann 2006 mit Yan Zi die Doppeltitel bei den Australian Open und in Wimbledon. Der Titel in Melbourne war der erste Grand Slam für Chinas Tennis.',
        'Kam 2008 mit einer Wildcard ins Wimbledon-Halbfinale und schlug dabei die Nummer 1, Ivanovic.',
        'Halbfinale im Dameneinzel der Australian Open 2010.',
        'Olympiabronze im Damendoppel 2008 in Peking (mit Yan Zi).'
      ],
      watch: [
        { y: 2008, e: 'Wimbledon, 3. Runde', vs: 'Ana Ivanovic', why: 'Glatter Zweisatzsieg gegen die damalige Nummer 1. Achte darauf, wie eine kleine Spielerin auf Rasen mit frühem Treffpunkt Zeit wegnimmt.' }
      ],
      src: ['wta', 'itf']
    },
    {
      id: 'zhang-zhizhen', name: 'Zhang Zhizhen', en: 'Zhang Zhizhen', country: 'China', born: 1996, plays: 'Rechtshänder · beidhändige RH', group: 'china',
      tagline: 'Erster Mann aus Festlandchina in den Top 100 der ATP-Einzelrangliste.',
      style: 'Über 1,90 m groß; der schnelle erste Aufschlag ist seine wichtigste Punktewaffe. Mit der starken Vorhand macht er von der Grundlinie gern als Erster Druck. Er spielt offensiv und fühlt sich auf Hartplatz und schnellen Belägen wohler.',
      signature: 'Erster Aufschlag, Vorhandangriff.',
      learn: [
        'Große Spieler haben beim Aufschlag Vorteile – aber nur, wenn sie nach oben schwingen statt nach unten zu schlagen, siehe [Von der Trophy-Position zum Treffpunkt: nach oben schwingen](#a-l3-serve-swing).',
        'In Madrid gewann er dreimal in Folge im Tiebreak des Entscheidungssatzes. Reihenfolge und Seitenwechsel im Tiebreak stehen in [Tiebreak und Match-Tiebreak: Reihenfolge, Seitenwechsel, Zählen](#a-rules-tiebreak-formats).',
        'Wie du im Tiebreak ruhig bleibst, steht in [Zittern bei wichtigen Punkten: eine feste Routine](#a-l9-pressure-routine).'
      ],
      career: [
        'Kam 2022 als erster Mann aus Festlandchina in die Top 100 der ATP-Einzelrangliste.',
        'Viertelfinale beim Masters in Madrid 2023.',
        'Gold im Herreneinzel bei den Asienspielen 2023 in Hangzhou.',
        'Olympiasilber im Mixed 2024 in Paris (mit Wang Xinyu).',
        'Geboren in Shanghai.'
      ],
      watch: [
        { y: 2023, e: 'Masters Madrid, 4. Runde', vs: 'Taylor Fritz', why: 'Dritter Sieg in Folge im Tiebreak des Entscheidungssatzes – als erster Mann aus Festlandchina in einem Masters-Viertelfinale.' }
      ],
      src: ['atp', 'itf']
    },
    {
      id: 'wang-xinyu', name: 'Wang Xinyu', en: 'Wang Xinyu', country: 'China', born: 2001, plays: 'Rechtshänder · beidhändige RH', group: 'china',
      tagline: 'French-Open-Siegerin im Damendoppel, Olympiasilber im Mixed und im Einzel im Wimbledon-Achtelfinale.',
      style: 'Über 1,80 m groß, macht sie mit Aufschlag, Vorhand und Rückhand Druck, flach und schnell. Dank viel Doppelerfahrung ist sie am Netz und beim Return stark und rückt auch im Einzel gern auf.',
      signature: 'Aufschlag, flache Grundschläge, Netzspiel im Doppel.',
      learn: [
        'Ihr Fortschritt im Einzel hängt eng mit der Doppelerfahrung zusammen. Wenn du viel Doppel spielst, trainierst du Aufschlag, Return und Netzspiel, siehe [Doppel-Spielzüge: vom Poachen bis zur I-Formation](#a-tactics-doubles-plays).',
        'Wann du im Doppel poachst, steht in [Poachen im Doppel: wann du losgehst](#a-l6-doubles-poach) und [3D-Bewegung: Poach](#motion-nt-poach).',
        'Wie man im Mixed steht und wer welche Seite nimmt, steht in [Doppelregeln: wer aufschlägt, wer returniert, wer spielt](#a-rules-doubles).'
      ],
      career: [
        'French-Open-Titel im Damendoppel 2023 (mit Hsieh Su-wei).',
        'Olympiasilber im Mixed 2024 in Paris (mit Zhang Zhizhen).',
        'Wimbledon 2024 in der vierten Runde des Dameneinzels, mit einem Sieg über Pegula.',
        'Geboren in Shenzhen; als Juniorin Siegerin im Doppel der Australian Open und von Wimbledon.'
      ],
      watch: [
        { y: 2023, e: 'French-Open-Finale, Damendoppel', vs: 'Townsend / Fernandez', why: 'Sieg nach verlorenem ersten Satz. Sieh dir an, wie sich ihr Stil und der ganz andere von Hsieh Su-wei ergänzen.' }
      ],
      src: ['wta', 'itf', 'rg']
    },
    {
      id: 'wu-yibing', name: 'Wu Yibing', en: 'Wu Yibing', country: 'China', born: 1999, plays: 'Rechtshänder · beidhändige RH', group: 'china',
      tagline: 'Erster Mann aus Festlandchina mit einem Einzeltitel auf der ATP Tour.',
      style: 'Offensiver Grundlinienspieler mit frühem Treffpunkt, viel Tempo auf beiden Seiten und gut platziertem Aufschlag. Am stärksten auf schnellem Hartplatz; er greift gern zuerst an und verkürzt die Ballwechsel.',
      signature: 'Vorhandangriff, Platzierung des ersten Aufschlags.',
      learn: [
        'Im Finale von Dallas rettete ihn der Aufschlag durch einen Tiebreak nach dem anderen. Dein Aufschlagspiel zu halten ist im Hobby-Match das handfesteste Ziel, siehe [So spielst du dein erstes Match](#a-l3-first-game).',
        'Er kam mehrmals nach langen Verletzungspausen zurück. Wie du nach einer Pause wieder ins Training findest, steht in [Nach der Pause zurück auf den Platz](#a-injury-return-to-court).',
        'Für den ersten Angriff brauchst du den richtigen Ball: Greif nur kurze oder hohe an. Siehe [Tiefer Ball: runter; kurzer Ball: vor](#a-l4-low-short-ball).'
      ],
      career: [
        'Junioren-Titel im Einzel und Doppel bei den US Open 2017.',
        'Kam bei den US Open 2022 aus der Qualifikation bis in die dritte Runde.',
        'Gewann 2023 in Dallas im Finale gegen Isner – der erste ATP-Einzeltitel für einen Mann aus Festlandchina.',
        'Geboren in Hangzhou.'
      ],
      watch: [
        { y: 2023, e: 'Finale der Dallas Open', vs: 'John Isner', why: 'Drei Tiebreaks in drei Sätzen; er wehrte mehrere Matchbälle ab und gewann. Sein Gegner ist einer der besten Aufschläger der Tour.' }
      ],
      src: ['atp', 'itf']
    },
    {
      id: 'shang-juncheng', name: 'Shang Juncheng', en: 'Shang Juncheng', country: 'China', born: 2005, plays: 'Linkshänder · beidhändige RH', group: 'china',
      tagline: 'Linkshänder, mit 19 in Chengdu der erste Titel auf der ATP Tour.',
      style: 'Linkshänder mit drallreicher Topspin-Vorhand, die große Winkel erzeugt. Er hat gutes Gefühl, ist schnell und wechselt mit Stopps und Netzspiel den Rhythmus. Sein Slice-Aufschlag nach außen ist auf der Vorteilseite sehr gefährlich.',
      signature: 'Linkshändige Vorhand, Aufschlag nach außen auf der Vorteilseite.',
      learn: [
        'Winkel entstehen durch Drall und frühes Treffen, nicht durch Kraft, siehe [Kurz cross: den Gegner aus dem Feld ziehen](#a-l7-angles).',
        'Als Linkshänder übst du gezielt den Aufschlag nach außen auf der Vorteilseite; als Rechtshänder rückst du gegen Linkshänder beim Return weiter zur Rückhandseite. Siehe [Return: den Aufschlag aus Griff, Stellung und Ballwurf lesen](#a-tactics-return-read-server).',
        'Will dein Kind Tennis lernen? Wie es anfängt und wie viel es üben sollte, steht in [So starten Kinder mit Tennis](#a-people-kids-start).'
      ],
      career: [
        'War die Nummer 1 der Junioren-Weltrangliste.',
        'Dritte Runde im Herreneinzel der Australian Open 2024.',
        'Sieger der Chengdu Open 2024, im Finale gegen Musetti – sein erster Titel auf der ATP Tour.',
        'Geboren in Peking.'
      ],
      watch: [
        { y: 2024, e: 'Finale der Chengdu Open', vs: 'Lorenzo Musetti', why: 'Titel im eigenen Land. Der Gegner hat als Einhänder eines der besten Ballgefühle, und beide variieren viel.' }
      ],
      src: ['atp', 'itf']
    }
  ];

  /* ───────────────────────── 赛事 ───────────────────────── */
  var events = [
    {
      id: 'ao', name: 'Australian Open', short: 'Australian Open', en: 'Australian Open', kind: 'slam', surface: 'hard', m: '1', month: 'Mitte/Ende Januar, zwei Wochen',
      city: 'Melbourne, Australien', venue: 'Melbourne Park, Center-Court ist die Rod Laver Arena', since: '1905',
      intro: 'Der erste Grand Slam des Jahres, mitten im Hochsommer der Südhalbkugel. Blaue Hartplätze, drei Stadien mit Dach und eine lockere Stimmung – die Profis nennen ihn den "Happy Slam".',
      traditions: [
        'Gespielt wird im Hochsommer, und es kann sehr heiß werden. Das Turnier hat eine Hitzeregel: Ist der Grenzwert erreicht, werden die Spiele auf den Außenplätzen unterbrochen und die Dächer der großen Stadien geschlossen.',
        'Die Night Sessions gehen oft bis tief in die Nacht.',
        'Alle drei großen Stadien haben ein verschließbares Dach, sodass auch bei Regen gespielt werden kann.'
      ],
      watchTips: [
        'Melbourne ist der Pekinger Zeit zwei bis drei Stunden voraus, die Tagesmatches laufen in China also vormittags bis nachmittags. Von den vier Grand Slams ist es der, den man von China aus am bequemsten verfolgen kann.',
        'Hier beginnt die Saison: Was die Profis in der Saisonpause trainiert oder an der Ausrüstung geändert haben, sieht man hier zum ersten Mal.',
        'Der Hartplatz sorgt für einen regelmäßigen Absprung bei mittlerem Tempo, jeder Spielstil hat hier seine Chance. Vergleiche mit [Vier Beläge: wie der Ball springt und wie du spielst](#a-courts-surfaces).'
      ],
      history: [
        'Erstmals 1905 ausgetragen; in den Anfangsjahren wechselte das Turnier zwischen mehreren Städten in Australien und Neuseeland.',
        '1988 zog es in den heutigen Melbourne Park um und wechselte von Rasen auf Hartplatz.',
        'Der Center-Court wurde 2000 nach Rod Laver benannt.',
        'Li Na holte hier 2014 den Titel; Zheng Qinwen stand 2024 im Damenfinale.'
      ],
      src: ['ao', 'itf']
    },
    {
      id: 'rg', name: 'French Open', short: 'French Open', en: 'Roland-Garros', kind: 'slam', surface: 'clay', m: '5', month: 'Ende Mai bis Anfang Juni, zwei Wochen',
      city: 'Paris, Frankreich', venue: 'Stade Roland-Garros, Center-Court ist der Court Philippe-Chatrier', since: '1891',
      intro: 'Der einzige Grand Slam auf Sand. Der Ball ist langsam und springt hoch, die Ballwechsel sind lang, und nirgendwo sind Fitness und Geduld so gefragt.',
      traditions: [
        'Auf Sand bleiben Ballabdrücke zurück. Bei Streit steigt der Stuhlschiedsrichter herunter und prüft den Abdruck. Stand 2025 arbeiteten die French Open noch mit Linienrichtern, während die anderen drei Grand Slams auf elektronische Linienüberwachung umgestellt hatten.',
        'Die Anlage ist nach dem französischen Flieger Roland Garros benannt. Die Franzosen nennen das Turnier meist einfach "Roland-Garros".',
        'Auf Sand rutschen die Profis in ihre Schläge, und nach dem Match sind Socken und Schuhe orangerot.'
      ],
      watchTips: [
        'Achte darauf, wie die Profis den Gegner mit hohen Topspinbällen hinter die Grundlinie drängen und ihn dann mit einem Stopp nach vorn holen. Siehe [Mit Höhe und Spin den Rhythmus ändern](#a-l7-height-spin).',
        'Auf Sand bringt der erste Aufschlag weniger Vorteil, der Returnspieler bekommt mehr Chancen, und Breaks sind häufiger als bei den anderen Grand Slams.',
        'Paris liegt sechs Stunden hinter der Pekinger Zeit (Sommerzeit): Die Tagesmatches beginnen in China am frühen Abend, die Night Sessions mitten in der Nacht.'
      ],
      history: [
        'Ab 1891 als französische Landesmeisterschaft ausgetragen, seit 1925 auch für ausländische Spieler offen.',
        'Die heutige Anlage wurde 1928 gebaut, ursprünglich für Frankreichs Titelverteidigung im Davis Cup.',
        'Der Center-Court bekam 2020 ein verschließbares Dach, seit 2021 gibt es Night Sessions.',
        'Nadal hat hier 14-mal gewonnen. Li Na holte hier 2011 den ersten Grand-Slam-Einzeltitel für Asien.',
        'Auch das olympische Tennisturnier 2024 in Paris fand hier statt; Zheng Qinwen gewann Gold im Dameneinzel.'
      ],
      src: ['rg', 'itf']
    },
    {
      id: 'wimbledon', name: 'Wimbledon Championships', short: 'Wimbledon', en: 'The Championships, Wimbledon', kind: 'slam', surface: 'grass', m: '7', month: 'Ende Juni bis Mitte Juli, zwei Wochen',
      city: 'London, England', venue: 'All England Lawn Tennis and Croquet Club, Centre Court', since: '1877',
      intro: 'Das älteste Tennisturnier und der einzige Grand Slam, der noch auf Rasen gespielt wird. Der Ball bleibt flach, schnell und rutscht durch, oft ist ein Punkt nach wenigen Schlägen vorbei.',
      traditions: [
        'Gespielt wird fast komplett in Weiß; sogar für die Farbe von Schuhsohlen und Unterwäsche gibt es Regeln.',
        'Das Publikum isst Erdbeeren mit Sahne; wer kein Ticket hat, stellt sich vor der Anlage für Tageskarten an – die Warteschlange ist selbst eine Tradition.',
        'Auf dem Centre Court gibt es die Royal Box.',
        'Am Spielfeldrand sieht man so gut wie keine Sponsorenwerbung.',
        'Früher war der mittlere Sonntag spielfrei, seit 2022 wird normal gespielt.'
      ],
      watchTips: [
        'Auf Rasen springt der Ball flach ab; achte darauf, wie tief die Profis beim Schlag in die Knie gehen. Siehe [Bei flachen Bällen runter, bei kurzen Bällen vor](#a-l4-low-short-ball).',
        'Slice und Aufschlag sind auf Rasen am gefährlichsten: Ein Slice springt kaum ab, und der Aufschlag rutscht nach dem Aufprall noch schneller weg.',
        'In zwei Wochen wird das Gras an der Grundlinie kahl getreten. Vergleiche den Platz am ersten Tag und am Finaltag – dann siehst du, wo die Profis meistens stehen.',
        'London liegt sieben Stunden hinter der Pekinger Zeit (Sommerzeit), die Matches beginnen in China am Abend.'
      ],
      history: [
        'Die erste Auflage fand 1877 nur mit dem Herreneinzel statt; 1884 kam das Dameneinzel dazu.',
        'Der Centre Court bekam 2009 ein verschließbares Dach, der No. 1 Court 2019.',
        '2019 wurde der Tiebreak im Entscheidungssatz eingeführt; seit 2022 spielen alle vier Grand Slams beim 6:6 im Entscheidungssatz einen Tiebreak bis 10.',
        'Seit 2025 ersetzt die elektronische Linienüberwachung die Linienrichter.',
        'Zheng Jie und Yan Zi gewannen hier 2006 den Titel im Damendoppel.'
      ],
      src: ['wim', 'itf']
    },
    {
      id: 'uso', name: 'US Open', short: 'US Open', en: 'US Open', kind: 'slam', surface: 'hard', m: '8', month: 'Ende August bis Anfang September, zwei Wochen',
      city: 'New York, USA', venue: 'USTA Billie Jean King National Tennis Center, Center-Court ist das Arthur Ashe Stadium', since: '1881',
      intro: 'Der letzte Grand Slam der Saison, der lauteste und lebhafteste. Der Hartplatz ist eher schnell, und die Night Sessions sind das Markenzeichen.',
      traditions: [
        'Das Arthur Ashe Stadium fasst rund 23.000 Menschen und ist das größte Tennisstadion der Welt.',
        'Das Publikum läuft während der Matches herum, redet und isst. Es fühlt sich eher wie eine Show an – das genaue Gegenteil der Stille in Wimbledon.',
        'Die Night Sessions gehen oft über Mitternacht hinaus.'
      ],
      watchTips: [
        'Es liegt spät in der Saison: Die Profis spielen seit acht Monaten, und oft entscheiden Kraftreserven und Verletzungen mehr als die Technik.',
        'Auf dem eher schnellen Hartplatz zählen Aufschlag und erster Schlag danach besonders. Siehe [Aufschlag plus eins: zwei Spielzüge auswendig können](#a-l8-serve-plus-one).',
        'New York liegt zwölf Stunden hinter der Pekinger Zeit (Sommerzeit): Die Tagesmatches laufen in China spätnachts bis in die frühen Morgenstunden, die Night Sessions am Morgen. Früh aufstehen für die Night Session ist leichter, als für die Tagesmatches aufzubleiben.'
      ],
      history: [
        'Erstmals 1881 ausgetragen, anfangs auf Rasen in Newport, Rhode Island.',
        '1970 führte es als erster Grand Slam den Tiebreak ein.',
        '1973 zahlte es als erster Grand Slam Siegerinnen und Siegern das gleiche Preisgeld.',
        'Gespielt wurde erst auf Rasen, dann auf grünem Sand (1975–1977) und dann auf Hartplatz; seit dem Umzug 1978 ins heutige Flushing Meadows immer auf Hartplatz.',
        'Das Arthur Ashe Stadium wurde 1997 eröffnet und bekam 2016 ein Dach.'
      ],
      src: ['uso', 'itf']
    },
    {
      id: 'atp-finals', name: 'ATP Finals', short: 'ATP Finals', en: 'ATP Finals', kind: 'tour', surface: 'indoor', m: '11', month: 'Mitte November, eine Woche',
      city: 'Turin, Italien (seit 2021)', venue: 'Tennishalle', since: '1970',
      intro: 'Das Saisonfinale der Herren. Nur die acht besten Einzelspieler und die acht besten Doppel des Jahres sind dabei; es gilt als das wichtigste Turnier nach den vier Grand Slams.',
      traditions: [
        'Zuerst wird in zwei Gruppen jeder gegen jeden gespielt, die ersten beiden jeder Gruppe kommen ins Halbfinale. Eine Niederlage bedeutet nicht unbedingt das Aus – im Tennis eine Seltenheit.',
        'Im Einzel wird auf zwei Gewinnsätze gespielt.',
        'Der Austragungsort wechselt alle paar Jahre: Shanghai war 2002 und von 2005 bis 2008 Gastgeber (damals Masters Cup), danach London (2009–2020), seit 2021 Turin.'
      ],
      watchTips: [
        'Jedes Match ist ein Duell unter den besten Acht, ohne "Aufwärmrunden" – ideal, wenn du Spitzentennis geballt sehen willst.',
        'Wer aus der Gruppe weiterkommt, hängt oft von Satz- und Spielquoten ab – wundere dich nicht, wenn die Kommentatoren rechnen.',
        'Auf dem Hartplatz in der Halle gibt es weder Wind noch Sonne, der Ball ist schnell – gute Aufschläger sind im Vorteil.'
      ],
      history: [
        'Die erste Auflage fand 1970 in Tokio statt.',
        'Das Turnier hat mehrmals den Namen gewechselt; chinesische Fans nennen es noch oft "Masters Cup" oder "Jahresendfinale".',
        'Für die Qualifikation zählen die Punkte von Januar bis November des Jahres, das weicht etwas von der rollierenden 52-Wochen-Weltrangliste ab.'
      ],
      src: ['atpfinals', 'atp']
    },
    {
      id: 'wta-finals', name: 'WTA Finals', short: 'WTA Finals', en: 'WTA Finals', kind: 'tour', surface: 'indoor', m: '11', month: 'Ende Oktober bis Anfang November, eine Woche',
      city: 'Riad, Saudi-Arabien (2024–2026)', venue: 'Tennishalle', since: '1972',
      intro: 'Das Saisonfinale der Damen mit den acht besten Einzelspielerinnen und den acht besten Doppeln des Jahres.',
      traditions: [
        'Wie bei den ATP Finals: erst Gruppenspiele jede gegen jede, dann Halbfinale und Finale.',
        'Der Austragungsort wechselt häufig: 2019 fand eine Auflage in Shenzhen statt, 2024 bis 2026 ist Riad Gastgeber. Wo es danach hingeht, schaust du vorher am besten auf der offiziellen WTA-Website nach.'
      ],
      watchTips: [
        'Zheng Qinwen kam 2024 gleich bei ihrer ersten Teilnahme ins Finale; das Dreisatzmatch gegen Gauff lohnt sich zum Nachschauen.',
        'Unter den Acht sind oft zwei oder drei Grand-Slam-Siegerinnen des Jahres – die Woche ist so etwas wie die Bilanz der ganzen Damensaison.'
      ],
      history: [
        'Die erste Auflage fand 1972 statt.',
        'Lange Zeit fand es im Madison Square Garden in New York statt, und das Finale wurde zeitweise auf drei Gewinnsätze gespielt.',
        'Li Na stand 2013 im Finale und wurde Zweite.'
      ],
      src: ['wta']
    },
    {
      id: 'masters-1000', name: 'Masters- und 1000er-Turniere', short: '1000er-Turnier', en: 'ATP Masters 1000 / WTA 1000', kind: 'tour', surface: 'mixed', m: '3–11', month: 'März bis November, übers Jahr verteilt',
      city: 'Nordamerika, Europa, Naher Osten, China', venue: 'Je nach Turnier', since: 'Die ATP-Masters-Serie gibt es seit 1990',
      intro: 'Die höchste Kategorie regulärer Tourturniere unterhalb der Grand Slams, mit 1000 Ranglistenpunkten für den Sieg. Fast alle Topspieler sind dabei – zwischen den Grand Slams die sehenswertesten Turniere.',
      traditions: [
        'Es gibt neun ATP-Masters-Turniere: Indian Wells, Miami, Monte Carlo, Madrid, Rom, Kanada (abwechselnd Toronto und Montreal), Cincinnati, Shanghai und Paris.',
        'Es gibt zehn WTA-1000-Turniere. Viele finden am selben Ort wie die Herrenturniere statt, dazu kommen Doha, Dubai, Peking und Wuhan.',
        'Indian Wells und Miami folgen im März direkt aufeinander und heißen "Sunshine Double"; Monte Carlo, Madrid und Rom im April und Mai sind die drei Sandplatzstationen vor den French Open.'
      ],
      watchTips: [
        'Die Zahl der Kategorie sind die Punkte für den Sieg: Grand Slam 2000, 1000er-Turnier 1000, darunter gibt es noch 500er und 250er.',
        'Die 1000er vor einem Grand Slam werden auf dem gleichen Belag gespielt und zeigen, wer in Form ist: die drei Sandplatzturniere für die French Open, Kanada und Cincinnati für die US Open.',
        'Bei den Herren wird hier immer auf zwei Gewinnsätze gespielt; ein Match dauert eineinhalb bis zweieinhalb Stunden und lässt sich viel leichter komplett anschauen als drei Gewinnsätze beim Grand Slam.'
      ],
      history: [
        'Die Masters-Serie der Herren entstand 1990 mit der Gründung der ATP Tour und wurde mehrfach umbenannt.',
        'In den letzten Jahren wurden viele 1000er von einer auf fast zwei Wochen verlängert.',
        'Djokovic ist der Einzige, der alle neun Masters-Turniere der Herren gewonnen hat.'
      ],
      src: ['atp', 'wta']
    },
    {
      id: 'china-swing', name: 'China-Saison', short: 'China-Saison', en: 'China Swing', kind: 'tour', surface: 'hard', m: '9–10', month: 'Mitte September bis Mitte/Ende Oktober',
      city: 'Peking, Shanghai, Wuhan, Chengdu, Hangzhou u. a.', venue: 'Je nach Turnier', since: 'Seit 2004 nach und nach entstanden',
      intro: 'Nach den US Open kommt die Tour nach Asien. Mehrere Wochen lang spielen die besten Damen und Herren in China – für die Fans dort die beste Gelegenheit, live dabei zu sein.',
      traditions: [
        'Herren: Den Auftakt machen die 250er in Chengdu und Hangzhou, dann folgen die China Open in Peking (500er) und das Shanghai Masters (1000er).',
        'Damen: Die China Open in Peking und die Wuhan Open sind beide 1000er, dazu kommen mehrere kleinere Turniere.',
        'Von 2020 bis 2022 fielen die Turniere aus; die Herren kehrten 2023 zurück, die Damen im Herbst 2023 ebenfalls nach China.'
      ],
      watchTips: [
        'Wenn du live zuschauen willst, lies zuerst [Live dabei: Tickets, Einlass, Etikette](#a-culture-live-watch).',
        'Tickets für die Qualifikation und die ersten Runden sind günstig, und auf den Außenplätzen kommst du ganz nah heran. Für Hobbyspieler bringt das mehr, als das Finale vom obersten Rang zu sehen.',
        'Schau den Profis auf den Außenplätzen aus der Nähe beim Einschlagen zu und achte auf Beinarbeit und Schlagrhythmus – da lernst du viel mehr als vor dem Fernseher.'
      ],
      history: [
        'Die China Open finden seit 2004 in Peking statt.',
        'Shanghai war 2002 und von 2005 bis 2008 Gastgeber des Saisonfinales der Herren und richtet seit 2009 ein Masters aus.',
        'Die Wuhan Open wurden 2014 gegründet; Wuhan ist Li Nas Heimatstadt.',
        'Seit 2025 ist das Finalturnier des Billie Jean King Cup in Shenzhen zu Hause.'
      ],
      src: ['atp', 'wta', 'chinaopen']
    },
    {
      id: 'china-open', name: 'China Open', short: 'China Open', en: 'China Open', kind: 'tour', surface: 'hard', m: '9', month: 'Ende September bis Anfang Oktober',
      city: 'Peking, China', venue: 'National Tennis Center, Center-Court ist der Diamond Court', since: '2004',
      intro: 'Ein gemeinsames Damen- und Herrenturnier in Peking: bei den Damen ein WTA 1000, bei den Herren ein ATP 500. Es läuft meist über die Feiertage zum chinesischen Nationalfeiertag.',
      traditions: [
        'Gespielt wird im National Tennis Center im Pekinger Olympiapark, wo auch das Tennisturnier der Olympischen Spiele 2008 stattfand.',
        'Der Center-Court, der "Diamond Court", wurde 2011 mit verschließbarem Dach eröffnet.',
        'Damen und Herren spielen gleichzeitig, mit einem Ticket kannst du beides sehen.'
      ],
      watchTips: [
        'An den Nationalfeiertagen ist es voll – Tickets für beliebte Sessions früh kaufen.',
        'Im Pekinger Herbst schwanken die Temperaturen stark, nimm für die Night Session eine Jacke mit. Mehr dazu in [Live dabei: Tickets, Einlass, Etikette](#a-culture-live-watch).',
        'Das 1000er der Damen hat ein großes Feld und dauert lange, schon in den ersten Runden spielen viele Topgesetzte.'
      ],
      history: [
        'Erstmals 2004 ausgetragen.',
        '2009 wurde das Damenturnier in die damals höchste Kategorie ("Premier Mandatory") hochgestuft, das heutige WTA 1000.',
        'Djokovic hat hier bis 2026 sieben Mal das Herreneinzel gewonnen – ohne eine einzige Niederlage.'
      ],
      src: ['chinaopen', 'wta', 'atp']
    },
    {
      id: 'shanghai-masters', name: 'Shanghai Masters', short: 'Shanghai Masters', en: 'Shanghai Masters', kind: 'tour', surface: 'hard', m: '10', month: 'Anfang bis Mitte Okt.',
      city: 'Shanghai, China', venue: 'Qizhong Forest Sports City Tennis Center', since: '2009',
      intro: 'Das einzige ATP-Masters in Asien und das höchstrangige Herrenturnier des Kontinents.',
      traditions: [
        'Das Dach des Center-Courts besteht aus acht "Blütenblättern"; beim Öffnen und Schließen sieht es aus wie eine weiße Magnolie, die Stadtblume Shanghais.',
        'Die Anlage liegt im Bezirk Minhang, ziemlich weit vom Zentrum – plane die Anfahrt vorher.'
      ],
      watchTips: [
        'Es ist die Schlussphase der Saison, viele kämpfen um die letzten Plätze bei den Finals – die Matches sind hart umkämpft.',
        'Im Oktober regnet es in Shanghai oft. Der Center-Court hat ein Dach, die Matches auf den Außenplätzen können sich verschieben.',
        'Sieger 2025 war der Monegasse Vacherot, der sich als Nummer jenseits der 200 aus der Qualifikation durchspielte und im Finale seinen Cousin Rinderknech schlug. Solche Geschichten sind bei 1000ern sehr selten.'
      ],
      history: [
        'Das Qizhong-Tenniszentrum wurde 2005 eröffnet und war von 2005 bis 2008 Schauplatz des Saisonfinales der Herren (Masters Cup).',
        'Seit 2009 findet hier ein ATP-Masters statt.',
        'Von 2020 bis 2022 fiel es aus, kehrte 2023 zurück und dauert seitdem fast zwei Wochen.'
      ],
      src: ['atp']
    },
    {
      id: 'davis-cup', name: 'Davis Cup', short: 'Davis Cup', en: 'Davis Cup', kind: 'team', surface: 'mixed', m: '11', month: 'In Etappen übers Jahr, Finalwoche Ende November',
      city: 'Finalwoche 2025–2027 in Bologna, Italien', venue: 'Je nach Runde', since: '1900',
      intro: 'Der Nationenwettbewerb der Herren, veranstaltet vom Weltverband ITF und oft "Weltmeisterschaft im Tennis" genannt. Hier spielt man nicht für sich, sondern für sein Land.',
      traditions: [
        'Die erste Begegnung war 1900 in Boston: USA gegen die Britischen Inseln. Den Pokal stiftete der US-Spieler Dwight Davis, nach dem der Wettbewerb benannt ist.',
        'Die Fans dürfen trommeln, singen und das ganze Match anfeuern – fast wie beim Fußball.',
        'Der Teamkapitän sitzt am Platz und kann beim Seitenwechsel direkt coachen.'
      ],
      watchTips: [
        'In der Finalwoche besteht jede Begegnung aus zwei Einzeln und einem Doppel; wer zwei Matches gewinnt, ist weiter. Oft entscheidet das Doppel.',
        'Schwächer platzierte Spieler wachsen für ihr Land oft über sich hinaus, deshalb gibt es mehr Überraschungen als auf der Tour.',
        'Reihenfolge und Wertung bei Mannschaftsspielen gibt es auch im Hobbybereich, siehe [Mannschaftsspiel: Aufstellung und Wertung](#a-compete-team-match).'
      ],
      history: [
        'Die USA haben die meisten Titel.',
        'Früher wurde mit Heim- und Auswärtsspielen, auf drei Gewinnsätze und über drei Tage gespielt; seit 2019 gibt es eine Finalrunde an einem Ort.',
        'Die Finalwoche fand 2022 bis 2024 in Málaga in Spanien statt; dort beendete Nadal 2024 seine Karriere.',
        'Italien gewann 2023 und 2024 zweimal in Folge.'
      ],
      src: ['davis', 'itf']
    },
    {
      id: 'bjk-cup', name: 'Billie Jean King Cup', short: 'Billie Jean King Cup', en: 'Billie Jean King Cup', kind: 'team', surface: 'mixed', m: '9', month: 'In Etappen übers Jahr, Finale im Herbst',
      city: 'Finale seit 2025 in Shenzhen, China', venue: 'Je nach Runde', since: '1963',
      intro: 'Der Nationenwettbewerb der Damen, das Gegenstück zum Davis Cup. Früher Fed Cup, seit 2020 nach der US-Legende Billie Jean King benannt.',
      traditions: [
        'Billie Jean King gehörte zum ersten Siegerteam und setzte sich später lange für das Profitennis der Damen und gleiche Bezahlung ein.',
        'Wie beim Davis Cup wird durchgehend angefeuert, und die Kapitänin oder der Kapitän coacht am Platz.'
      ],
      watchTips: [
        'Das Finale findet seit 2025 in Shenzhen statt – für Fans in China die Chance, Damen-Nationalteams live zu erleben.',
        'Jede Begegnung hat zwei Einzel und ein Doppel – an einem Nachmittag siehst du eine ganze Runde.',
        'Wer Billie Jean King ist und warum auch die Anlage der US Open ihren Namen trägt, liest du in [Kleine Tennisgeschichte: von der Handfläche zur elektronischen Linienüberwachung](#a-culture-history).'
      ],
      history: [
        '1963 zum 50-jährigen Bestehen des Weltverbands ITF gegründet, damals als Federation Cup.',
        'Die USA haben die meisten Titel.',
        'Italien gewann 2024 und 2025 zweimal in Folge.'
      ],
      src: ['bjk', 'itf']
    },
    {
      id: 'olympics', name: 'Olympisches Tennis', short: 'Olympia', en: 'Olympic Tennis', kind: 'team', surface: 'mixed', m: '7–8', month: 'Alle vier Jahre im Sommer',
      city: 'In der jeweiligen Olympiastadt', venue: '2024 in Roland-Garros in Paris, 2028 in Los Angeles', since: '1896 (seit 1988 wieder dabei)',
      intro: 'Alle vier Jahre treten die Profis für ihr Land an. Es gibt kein Preisgeld und derzeit auch keine Ranglistenpunkte, doch die Goldmedaille wird ihnen immer wichtiger.',
      traditions: [
        'Es gibt fünf Wettbewerbe: Herren- und Dameneinzel, Herren- und Damendoppel sowie Mixed.',
        'Die beiden Verlierer der Halbfinals spielen noch um Bronze – im Tennis gibt es das fast nur bei Olympia.',
        'Alle vier Grand Slams plus Olympiagold in einem Jahr heißt "Golden Slam"; das hat nur Graf 1988 geschafft.',
        'Alle vier Grand Slams und Olympiagold im Einzel in ihrer Karriere gewannen Graf, Agassi, Nadal, Serena Williams und Djokovic.'
      ],
      watchTips: [
        'Gespielt wird auf zwei Gewinnsätze in einem dichten Programm von gut einer Woche – die Erholung ist entscheidend.',
        'Der Belag hängt von der Gastgeberstadt ab: 2024 in Paris Sand, 2028 in Los Angeles voraussichtlich Hartplatz.',
        'Topspieler treten im Mixed nur bei wenigen Turnieren wie Olympia und den Grand Slams an – das lohnt sich.'
      ],
      history: [
        'Tennis war schon 1896 bei den ersten Spielen der Neuzeit dabei, fiel nach 1924 weg und wurde 1988 in Seoul wieder offizielle Disziplin.',
        '2004 in Athen holten Li Ting und Sun Tiantian Gold im Damendoppel, Chinas erstes Olympiagold im Tennis.',
        '2008 in Peking gewannen Zheng Jie und Yan Zi Bronze im Damendoppel, und Li Na kam im Einzel ins Halbfinale.',
        '2024 in Paris holte Zheng Qinwen Gold im Dameneinzel, Zhang Zhizhen und Wang Xinyu gewannen Silber im Mixed.'
      ],
      src: ['oly', 'itf']
    },
    {
      id: 'united-cup', name: 'United Cup', short: 'United Cup', en: 'United Cup', kind: 'team', surface: 'hard', m: '1', month: 'Ende Dezember bis Anfang Januar',
      city: 'Perth und Sydney, Australien', venue: 'Hallen in den Gastgeberstädten', since: '2023',
      intro: 'Ein gemischter Nationenwettbewerb und das erste Turnier der neuen Saison. Damen und Herren spielen in einem Team und sammeln zugleich Punkte für ihre jeweilige Tour.',
      traditions: [
        'Jede Begegnung besteht aus einem Herreneinzel, einem Dameneinzel und einem Mixed.',
        'Das Team fiebert gemeinsam auf der Bank mit, und man sieht Profis, die auf der Tour sonst für sich sind, einander coachen.'
      ],
      watchTips: [
        'Es ist das Warm-up vor den Australian Open, und du siehst früh, in welcher Form die Profis aus der Pause kommen.',
        'Oft entscheidet das Mixed, und auch die Topspieler aus dem Einzel treten selbst an.',
        'Wie bei den Australian Open sind die Zeiten für Zuschauer in China günstig, man kann tagsüber schauen.'
      ],
      history: [
        'Erstmals 2023 ausgetragen, gemeinsam von ATP, WTA und Tennis Australia.',
        'Er löste den ATP Cup ab, den früheren Mannschaftswettbewerb der Herren.'
      ],
      src: ['united', 'atp', 'wta']
    },
    {
      id: 'laver-cup', name: 'Laver Cup', short: 'Laver Cup', en: 'Laver Cup', kind: 'team', surface: 'indoor', m: '9', month: 'Ende September, drei Tage',
      city: 'Abwechselnd in Städten in Europa und dem Rest der Welt', venue: 'Halle, schwarzer Platz', since: '2017',
      intro: 'Ein Herren-Teamwettbewerb mit Showcharakter, Team Europa gegen Team Welt, benannt nach Rod Laver. Drei Tage auf schwarzem Platz, an denen Rivalen zu Teamkollegen werden.',
      traditions: [
        'Sechs Spieler pro Team. Ein Sieg zählt am ersten Tag 1 Punkt, am zweiten 2 und am dritten 3; wer zuerst 13 Punkte hat, gewinnt – so bleibt es meist bis zum letzten Tag spannend.',
        'Jedes Match geht über zwei Gewinnsätze, statt eines dritten Satzes gibt es einen Match-Tiebreak bis 10.',
        'Team und Kapitän sitzen auf Sofas am Spielfeldrand und geben beim Seitenwechsel Tipps – die Übertragung fängt die Gespräche ein.'
      ],
      watchTips: [
        'Besser kannst du nirgends hören, wie Topspieler Gegner analysieren und Teamkollegen beraten.',
        '2022 in London bestritt Federer hier an der Seite von Nadal im Doppel das letzte Match seiner Karriere.',
        'Es gibt keine Ranglistenpunkte; es ist eher ein All-Star-Event auf hohem Niveau, gut zum entspannten Zuschauen.'
      ],
      history: [
        'Die erste Auflage fand 2017 in Prag statt.',
        'Federers Team hat ihn mitgegründet.',
        'Die ersten Kapitäne waren Borg (Europa) und McEnroe (Welt); seit 2025 sind es Noah und Agassi.'
      ],
      src: ['laver']
    }
  ];

  /* 一年赛季时间线 */
  var season = [
    { m: '1', t: 'Hartplätze in Australien', d: 'Zum Jahresstart der United Cup, dann die Australian Open.', ev: ['united-cup', 'ao'], s: 'hard' },
    { m: '2', t: 'Naher Osten und Halle', d: 'Turniere in Doha, Dubai und anderswo.', ev: [], s: 'hard' },
    { m: '3', t: 'Sunshine Double', d: 'Indian Wells und Miami, zwei 1000er direkt nacheinander.', ev: ['masters-1000'], s: 'hard' },
    { m: '4–5', t: 'Sandplatzsaison', d: 'Monte Carlo, Madrid, Rom und weiter nach Paris.', ev: ['masters-1000'], s: 'clay' },
    { m: '5–6', t: 'French Open', d: 'Der Abschluss der Sandplatzsaison.', ev: ['rg'], s: 'clay' },
    { m: '6–7', t: 'Rasensaison und Wimbledon', d: 'Nur vier bis fünf Wochen, die kürzeste Phase des Jahres.', ev: ['wimbledon'], s: 'grass' },
    { m: '8', t: 'Hartplätze in Nordamerika', d: 'Kanada und Cincinnati, zum Einspielen für die US Open.', ev: ['masters-1000'], s: 'hard' },
    { m: '8–9', t: 'US Open', d: 'Der letzte Grand Slam.', ev: ['uso'], s: 'hard' },
    { m: '9–10', t: 'China-Saison', d: 'Nach dem Laver Cup geht es nach Peking, Shanghai und Wuhan.', ev: ['laver-cup', 'china-swing', 'china-open', 'shanghai-masters'], s: 'hard' },
    { m: '11', t: 'Saisonfinale', d: 'Die Finals der Damen und Herren, dann die Finalwoche des Davis Cup.', ev: ['wta-finals', 'atp-finals', 'davis-cup'], s: 'hard' },
    { m: '12', t: 'Saisonpause', d: 'Die Profis erholen sich, trainieren Kondition und wechseln Ausrüstung.', ev: [], s: 'mixed' }
  ];

  /* ───────────────────────── 工具 ───────────────────────── */
  // World rankings (site/rankings.js). A row links to the player's page when we have one.
  function rankBlock(esc) {
    var R = window.TN_RANK; if (!R || !R.atp) return '';
    var plain = function (x) { return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
    var byEn = {}; (window.TN_STARS.players || []).forEach(function (p) { byEn[plain(p.en)] = p; });
    var col = function (title, list) {
      return '<div class="st-rank"><h3>' + title + '</h3><ol>' + list.map(function (x) {
        var p = byEn[plain(x.en)], name = '<b>' + esc(p ? p.name : x.zh) + '</b><span>' + esc(x.en) + ' · ' + esc(x.c) + '</span>';
        return '<li' + (x.r <= 3 ? ' class="top"' : '') + '><i>' + x.r + '</i>' + (p ? '<a href="#star-' + p.id + '">' + name + '</a>' : '<div>' + name + '</div>') + (x.pts ? '<em>' + Number(x.pts).toLocaleString('en-US') + '</em>' : '') + '</li>';
      }).join('') + '</ol></div>';
    };
    return '<div class="section-title"><h2>Weltrangliste</h2><span class="st-rank-date">Stand der Rangliste ' + esc(R.asOf) + ' · ' + esc(R.checked) + ' (geprüft)</span></div>' +
      '<div class="st-ranks">' + col('ATP Herreneinzel', R.atp) + col('WTA Dameneinzel', R.wta) + '</div>' +
      '<p class="fine st-rank-note">' + esc(R.note || '') + ' Die Rangliste wird jeden Montag aktualisiert; dies ist eine Momentaufnahme vom Tag der Abfrage. Die Zahlen sind Punkte. Maßgeblich sind die offiziellen Listen auf atptour.com und wtatennis.com.</p>';
  }
  function escFallback(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function byId(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function parseQ(q) {
    var out = {};
    String(q || '').replace(/^\?/, '').split('&').forEach(function (kv) {
      var p = kv.split('=');
      if (p[0]) out[p[0]] = decodeURIComponent(p[1] || '');
    });
    return out;
  }

  function makeCtx(ctx) {
    ctx = ctx || {};
    var esc = typeof ctx.esc === 'function' ? ctx.esc : escFallback;
    var hasA = typeof ctx.articleExists === 'function' ? ctx.articleExists : function () { return true; };
    var hasM = typeof ctx.motionExists === 'function' ? ctx.motionExists : function () { return true; };
    /* 行内 markdown：只处理 [文字](#hash) 和 **粗体**；失效的站内链接降级成纯文字 */
    function inline(s) {
      var out = '', re = /\[([^\]]+)\]\((#[^)\s]+)\)/g, last = 0, m;
      while ((m = re.exec(s))) {
        out += esc(s.slice(last, m.index));
        var href = m[2], ok = true;
        if (href.indexOf('#a-') === 0) ok = !!hasA(href.slice(3));
        else if (href.indexOf('#motion-') === 0) ok = !!hasM(href.slice(8));
        else if (href.indexOf('#star-') === 0) ok = !!byId(players, href.slice(6));
        else if (href.indexOf('#event-') === 0) ok = !!byId(events, href.slice(7));
        out += ok ? '<a href="' + esc(href) + '">' + esc(m[1]) + '</a>' : esc(m[1]);
        last = m.index + m[0].length;
      }
      out += esc(s.slice(last));
      return out.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    }
    function backIcon() {
      var s = '';
      if (typeof ctx.icon === 'function') { try { s = ctx.icon('back') || ctx.icon('arrow-left') || ''; } catch (e) { s = ''; } }
      if (typeof s !== 'string' || s.indexOf('<svg') < 0) {
        s = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
      }
      return s;
    }
    return { esc: esc, inline: inline, backIcon: backIcon, articleOk: hasA };
  }

  /* 头像：网球形圆牌 + 姓名首字（自绘，不用照片） */
  function avatar(p, c, big) {
    var ch = p.name.charAt(0);
    var ph = (window.TN_STAR_PHOTOS || {})[p.id];
    if (ph) return '<img class="st-ph' + (big ? ' st-ph-lg' : '') + '" src="' + c.esc(ph.src) + '" alt="' + c.esc(p.name) + '" loading="lazy" style="object-position:' + (ph.pos || '50% 20%') + '">';
    return '<svg class="st-ava' + (big ? ' st-ava-lg' : '') + ' st-ava-' + p.group + '" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
      '<circle class="st-ava-ball" cx="32" cy="32" r="30"/>' +
      '<path class="st-ava-seam" d="M8 14c10 6 14 14 14 18s-4 12-14 18M56 14c-10 6-14 14-14 18s4 12 14 18"/>' +
      '<text class="st-ava-ch" x="32" y="33" text-anchor="middle" dominant-baseline="central">' + c.esc(ch) + '</text>' +
      '</svg>';
  }

  function surfOf(e) { return SURF[e.surface] || SURF.mixed; }

  function note() {
    return '<p class="st-note">Angaben zu Spielern und Turnieren geprüft bis 2026. Ranglistenplätze und aktuelle Bilanzen ändern sich schnell und stehen deshalb nicht hier.</p>';
  }
  function sources(keys, c) {
    var li = (keys || []).map(function (k) {
      var s = SRC[k]; if (!s) return '';
      return '<li><a href="' + c.esc(s[1]) + '" target="_blank" rel="noopener noreferrer">' + c.esc(s[0]) + '</a></li>';
    }).join('');
    return li ? '<section class="st-sec st-src"><h2>Quellen</h2><ul>' + li + '</ul></section>' : '';
  }
  function list(items, c, cls) {
    return '<ul class="st-list' + (cls ? ' ' + cls : '') + '">' + items.map(function (t) { return '<li>' + c.inline(t) + '</li>'; }).join('') + '</ul>';
  }

  /* ───────────────────────── 总览 ───────────────────────── */
  function playerCard(p, c) {
    return '<a class="st-card st-g-' + p.group + '" href="#star-' + c.esc(p.id) + '">' +
      avatar(p, c) +
      '<span class="st-card-body">' +
      '<b>' + c.esc(p.name) + '</b>' +
      '<span class="st-en">' + c.esc(p.en) + '</span>' +
      '<span class="st-tag">' + c.esc(p.tagline) + '</span>' +
      '<span class="st-mini">' + c.esc(p.country) + ' · ' + c.esc(p.plays) + '</span>' +
      '</span></a>';
  }
  function eventCard(e, c) {
    var s = surfOf(e);
    return '<a class="st-ev st-k-' + e.kind + ' st-s-' + s.cls + '" href="#event-' + c.esc(e.id) + '">' +
      '<span class="st-ev-m" aria-hidden="true"><span class="num">' + c.esc(e.m) + '</span><i>Mon.</i></span>' +
      '<span class="st-ev-body">' +
      '<b>' + c.esc(e.name) + '</b>' +
      '<span class="st-en">' + c.esc(e.en) + '</span>' +
      '<span class="st-tag">' + c.esc(e.intro) + '</span>' +
      '<span class="st-mini">' + c.esc(s.name) + ' · ' + c.esc(e.city) + '</span>' +
      '</span></a>';
  }
  /* 纯 CSS 筛选：单选框 + 相邻选择器，不绑定任何事件 */
  function filterBlock(name, label, opts, cur, gridHtml, c) {
    var inputs = '', tabs = '';
    opts.forEach(function (o) {
      var id = 'st-' + name + '-' + o[0];
      inputs += '<input class="st-r st-r-' + o[0] + '" type="radio" name="st-' + name + '" id="' + id + '"' + (o[0] === cur ? ' checked' : '') + '>';
      tabs += '<label class="st-t st-t-' + o[0] + '" for="' + id + '">' + c.esc(o[1]) + '<span class="num">' + o[2] + '</span></label>';
    });
    return '<div class="st-filter">' + inputs +
      '<div class="st-tabs" role="group" aria-label="' + c.esc(label) + '">' + tabs + '</div>' +
      gridHtml + '</div>';
  }
  function count(list, key, val) { return list.filter(function (x) { return x[key] === val; }).length; }

  function renderOverview(route, c) {
    var q = parseQ(route && route.q);
    var pf = GROUPS[q.f] ? q.f : 'all';
    var ef = KINDS[q.e] ? q.e : 'all';

    var seasonHtml = '<ol class="st-season">' + season.map(function (x) {
      var links = x.ev.map(function (id) {
        var e = byId(events, id);
        return e ? '<a href="#event-' + c.esc(id) + '">' + c.esc(e.short || e.name) + '</a>' : '';
      }).join('');
      return '<li class="st-s-' + (SURF[x.s] || SURF.mixed).cls + '">' +
        '<span class="st-season-m"><span class="num">' + c.esc(x.m) + '</span><i>Mon.</i></span>' +
        '<b>' + c.esc(x.t) + '</b>' +
        '<p>' + c.esc(x.d) + '</p>' +
        (links ? '<span class="st-season-ev">' + links + '</span>' : '') +
        '</li>';
    }).join('') + '</ol>';

    var pGrid = '<div class="st-grid">' + players.map(function (p) { return playerCard(p, c); }).join('') + '</div>';
    var eGrid = '<div class="st-evs">' + events.map(function (e) { return eventCard(e, c); }).join('') + '</div>';

    var seasonLink = c.articleOk('culture-slams-season') ? '<a href="#a-culture-slams-season">Die vier Grand Slams und die Saison</a>' : '';

    return '<div class="wrap st-page">' +
      '<header class="st-hero">' +
      '<p class="st-kicker">Tennis schauen</p>' +
      '<h1 class="h-display">Stars und Turniere</h1>' +
      '<p class="lede">' + players.length + ' Profis,&nbsp;' + events.length + ' Turniere. Zu jedem Profi steht, was du als Hobbyspieler abschauen kannst, mit Links zu den passenden Lektionen.</p>' +
      '</header>' +

      rankBlock(escFallback) +
      '<div class="section-title"><h2>So läuft die Saison</h2>' + seasonLink + '</div>' +
      '<p class="st-sub">Das Profitennis läuft von Januar bis November und folgt den Belägen: Hartplatz, Sand, Rasen, dann wieder Hartplatz. Die vier Grand Slams sind die vier Höhepunkte. Der Farbbalken zeigt den Belag: <span class="st-key st-s-hard">Hartplatz</span><span class="st-key st-s-clay">Sand</span><span class="st-key st-s-grass">Rasen</span></p>' +
      seasonHtml +

      '<div class="section-title" id="st-players"><h2>Stars</h2></div>' +
      '<p class="st-sub">Tippe auf einen Namen: Spielweise, Paradeschläge, sehenswerte Matches und was du dir abschauen kannst.</p>' +
      filterBlock('pf', 'Stars nach Gruppe filtern', [
        ['all', 'Alle', players.length],
        ['legend', 'Legenden', count(players, 'group', 'legend')],
        ['active', 'Aktiv', count(players, 'group', 'active')],
        ['china', 'China', count(players, 'group', 'china')]
      ], pf, pGrid, c) +

      '<div class="section-title" id="st-events"><h2>Turniere</h2></div>' +
      '<p class="st-sub">Die Zahl links ist der Monat der Austragung, die Farbe zeigt den Belag.</p>' +
      filterBlock('ef', 'Turniere nach Art filtern', [
        ['all', 'Alle', events.length],
        ['slam', 'Grand Slam', count(events, 'kind', 'slam')],
        ['tour', 'Finals und Masters', count(events, 'kind', 'tour')],
        ['team', 'Team und Olympia', count(events, 'kind', 'team')]
      ], ef, eGrid, c) +

      note() +
      '</div>';
  }

  /* ───────────────────────── 球星详情 ───────────────────────── */
  function siblings(listAll, item, key) {
    var same = listAll.filter(function (x) { return x[key] === item[key]; });
    var i = same.indexOf(item);
    return { prev: same[i - 1] || null, next: same[i + 1] || null };
  }
  function pager(prev, next, prefix, c) {
    if (!prev && !next) return '';
    return '<nav class="st-pager" aria-label="Zurück und weiter">' +
      (prev ? '<a class="st-prev" href="#' + prefix + c.esc(prev.id) + '"><span>Zurück</span><b>' + c.esc(prev.short || prev.name) + '</b></a>' : '<span></span>') +
      (next ? '<a class="st-next" href="#' + prefix + c.esc(next.id) + '"><span>Weiter</span><b>' + c.esc(next.short || next.name) + '</b></a>' : '<span></span>') +
      '</nav>';
  }
  function back(c) {
    return '<a class="back" href="#stars">' + c.backIcon() + 'Stars und Turniere</a>';
  }

  function renderStar(p, c) {
    var sib = siblings(players, p, 'group');
    var watch = p.watch.map(function (w) {
      return '<li><span class="st-w-y num">' + c.esc(w.y) + '</span>' +
        '<span class="st-w-b"><b>' + c.esc(w.e) + '</b><span class="st-w-vs">gegen ' + c.esc(w.vs) + '</span>' +
        '<p>' + c.esc(w.why) + '</p></span></li>';
    }).join('');
    return '<div class="wrap st-page"><article class="read st-detail">' +
      back(c) +
      '<header class="st-head">' + avatar(p, c, true) +
      '<div class="st-head-t">' +
      '<p class="st-kicker">' + c.esc(GROUPS[p.group]) + '</p>' +
      '<h1 class="h-display">' + c.esc(p.name) + '</h1>' +
      '<p class="st-en">' + c.esc(p.en) + '</p>' +
      '</div></header>' +
      (function () { var ph = (window.TN_STAR_PHOTOS || {})[p.id]; return ph ? '<p class="st-credit">Foto:&nbsp;' + c.esc(ph.by) + ', ' + c.esc(ph.lic) + '，<a href="' + c.esc(ph.page) + '" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a></p>' : '' })() +
      '<p class="lede">' + c.esc(p.tagline) + '</p>' +
      '<dl class="facts st-facts">' +
      '<div><dt>Nation</dt><dd>' + c.esc(p.country) + '</dd></div>' +
      '<div><dt>Geboren</dt><dd><span class="num">' + c.esc(p.born) + '</span></dd></div>' +
      '<div><dt>Schlaghand</dt><dd>' + c.esc(p.plays) + '</dd></div>' +
      '<div><dt>Paradeschläge</dt><dd>' + c.esc(p.signature) + '</dd></div>' +
      '</dl>' +
      '<section class="st-sec"><h2>Spielweise</h2><p>' + c.esc(p.style) + '</p></section>' +
      '<section class="st-sec st-learn"><h2>Das kannst du lernen</h2>' + list(p.learn, c) + '</section>' +
      '<section class="st-sec"><h2>Karriere</h2>' + list(p.career, c, 'st-ticks') + '</section>' +
      '<section class="st-sec"><h2>Sehenswert</h2><ul class="st-watch">' + watch + '</ul>' +
      (c.articleOk('learn-watch-video') ? '<p class="st-hint">Vom Zuschauen lernen hat Methode, siehe <a href="#a-learn-watch-video">Mit Videos lernen: so bringt das Schauen etwas</a>.</p>' : '') +
      '</section>' +
      sources(p.src, c) +
      pager(sib.prev, sib.next, 'star-', c) +
      note() +
      '</article></div>';
  }

  /* ───────────────────────── 赛事详情 ───────────────────────── */
  function renderEvent(e, c) {
    var s = surfOf(e);
    var i = events.indexOf(e);
    return '<div class="wrap st-page"><article class="read st-detail">' +
      back(c) +
      '<header class="st-head st-s-' + s.cls + '">' +
      '<span class="st-ev-m st-ev-m-lg" aria-hidden="true"><span class="num">' + c.esc(e.m) + '</span><i>Mon.</i></span>' +
      '<div class="st-head-t">' +
      '<p class="st-kicker">' + c.esc(KINDS[e.kind]) + '</p>' +
      '<h1 class="h-display">' + c.esc(e.name) + '</h1>' +
      '<p class="st-en">' + c.esc(e.en) + '</p>' +
      '</div></header>' +
      '<p class="lede">' + c.esc(e.intro) + '</p>' +
      '<dl class="facts st-facts">' +
      '<div><dt>Belag</dt><dd><span class="st-dot st-s-' + s.cls + '"></span>' + c.esc(s.name) + '</dd></div>' +
      '<div><dt>Termin</dt><dd>' + c.esc(e.month) + '</dd></div>' +
      '<div><dt>Seit</dt><dd>' + c.esc(e.since) + '</dd></div>' +
      '<div><dt>Stadt</dt><dd>' + c.esc(e.city) + '</dd></div>' +
      '<div><dt>Anlage</dt><dd>' + c.esc(e.venue) + '</dd></div>' +
      '</dl>' +
      '<section class="st-sec"><h2>Traditionen und Besonderheiten</h2>' + list(e.traditions, c) + '</section>' +
      '<section class="st-sec st-learn"><h2>Tipps für Zuschauer</h2>' + list(e.watchTips, c) + '</section>' +
      '<section class="st-sec"><h2>Geschichte</h2>' + list(e.history, c, 'st-ticks') + '</section>' +
      sources(e.src, c) +
      pager(events[i - 1] || null, events[i + 1] || null, 'event-', c) +
      note() +
      '</article></div>';
  }

  function notFound(c, what) {
    return '<div class="wrap st-page"><article class="read st-detail">' + back(c) +
      '<h1 class="h-display">Nicht gefunden:&nbsp;' + what + '</h1>' +
      '<p class="lede">Vielleicht stimmt der Link nicht. Zurück zu <a href="#stars">Stars und Turniere</a> und neu suchen.</p></article></div>';
  }

  function render(route, ctx) {
    var c = makeCtx(ctx);
    route = route || { name: 'stars' };
    if (route.name === 'star') {
      var p = byId(players, route.id);
      return p ? renderStar(p, c) : notFound(c, 'Profi');
    }
    if (route.name === 'event') {
      var e = byId(events, route.id);
      return e ? renderEvent(e, c) : notFound(c, 'Turnier');
    }
    return renderOverview(route, c);
  }

  window.TN_STARS = { players: players, events: events, season: season, groups: GROUPS, kinds: KINDS, render: render };
})();
