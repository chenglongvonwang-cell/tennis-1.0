/* 球星与赛事 —— 数据 + 渲染，自成一体。
   接口：window.TN_STARS = { players, events, season, render(route, ctx) }
   路由：#stars  #star-<id>  #event-<id>
   事实核对到 2026 年；不写排名、现任冠军、奖金。 */
(function () {
  'use strict';

  var GROUPS = { legend: 'Legends', active: 'Active', china: 'China' };
  var KINDS = { slam: 'Grand Slam', tour: 'Finals and Masters', team: 'Team and Olympics' };
  var SURF = {
    hard: { name: 'Hard court', cls: 'hard' },
    clay: { name: 'Clay', cls: 'clay' },
    grass: { name: 'Grass', cls: 'grass' },
    indoor: { name: 'Indoor hard court', cls: 'hard' },
    mixed: { name: 'Surface varies', cls: 'mixed' }
  };
  var SRC = {
    atp: ['Official ATP Tour site', 'https://www.atptour.com/'],
    wta: ['Official WTA site', 'https://www.wtatennis.com/'],
    itf: ['International Tennis Federation (ITF)', 'https://www.itftennis.com/'],
    hof: ['International Tennis Hall of Fame', 'https://www.tennisfame.com/'],
    ao: ['Australian Open official site', 'https://ausopen.com/'],
    rg: ['French Open official site', 'https://www.rolandgarros.com/'],
    wim: ['Wimbledon official site', 'https://www.wimbledon.com/'],
    uso: ['US Open official site', 'https://www.usopen.org/'],
    oly: ['IOC official site', 'https://www.olympics.com/'],
    davis: ['Davis Cup official site', 'https://www.daviscup.com/'],
    bjk: ['Billie Jean King Cup official site', 'https://www.billiejeankingcup.com/'],
    united: ['United Cup official site', 'https://www.unitedcup.com/'],
    laver: ['Laver Cup official site', 'https://lavercup.com/'],
    atpfinals: ['ATP Finals official site', 'https://www.nittoatpfinals.com/'],
    chinaopen: ['China Open official site', 'https://www.chinaopen.com/']
  };

  /* ───────────────────────── 球星 ───────────────────────── */
  var players = [
    /* —— 传奇 —— */
    {
      id: 'laver', name: 'Rod Laver', en: 'Rod Laver', country: 'Australia', born: 1938, plays: 'Left-handed · one-handed BH', group: 'legend',
      tagline: 'Won all four Grand Slams in a single year twice; no other man has done it to this day.',
      style: 'He was not tall and played with a powerful left arm and a supple wrist. Back then three of the four Grand Slams were played on grass: he followed his serve straight to the net, where his touch was superb, and from the baseline he could hit topspin off both wings, which was rare at the time.',
      signature: 'Left-handed topspin backhand and serve-and-volley.',
      learn: [
        'Take a step forward after your serve. In recreational doubles, standing still after serving is the most common waste; start with [When to come to the net and how to get there](#a-l5-approach).',
        'You don\'t swing at a volley; blocking the ball and sending it on is enough. See [Volley: block it and send it on](#a-l5-volley).',
        'He played left-handed. When you face a left-hander, remember that their slice serve swings out wide to your backhand, so shift half a step that way in advance.'
      ],
      career: [
        'Won the calendar-year Grand Slam as an amateur in 1962 (all four majors in the same year).',
        'Won a second calendar-year Grand Slam in 1969, in the Open Era.',
        '11 Grand Slam singles titles in total.',
        'The main stadium at Melbourne Park is named after him: Rod Laver Arena.'
      ],
      watch: [
        { y: 1969, e: 'US Open final', vs: 'Tony Roche', why: 'Winning this match completed his second calendar-year Grand Slam. The grass was soaked by rain, and he switched to spiked shoes partway through.' }
      ],
      src: ['hof', 'atp']
    },
    {
      id: 'borg', name: 'Björn Borg', en: 'Björn Borg', country: 'Sweden', born: 1956, plays: 'Right-handed · two-handed BH', group: 'legend',
      tagline: 'In the era of wooden rackets, he used heavy topspin to dominate two completely opposite surfaces: clay and grass.',
      style: 'He stood behind the baseline and brushed heavy topspin on every shot, so the ball cleared the net high and shot forward after the bounce. He hardly ever missed on his own, his movement was astonishing, and his expression never changed on court, which earned him the name “Ice Man”. At Wimbledon he could switch to serve-and-volley.',
      signature: 'Heavy topspin forehand, two-handed backhand (left hand comes off after contact).',
      learn: [
        'Hit the ball a bit higher with a bit more spin, and it will clear the net and still land in. This is the first safety margin a recreational player should learn; see [How to create topspin](#a-l2-topspin).',
        'He never showed his emotions. After losing a point, turn away, look at your strings and take a deep breath; the routine is in [Shaky on big points: one fixed routine](#a-l9-pressure-routine).',
        'His consistency came from getting his feet there first. The drill is in [The footwork cycle: split, push, chase, recover](#a-l4-footwork).'
      ],
      career: [
        '11 Grand Slam singles titles: 6 French Open, 5 Wimbledon.',
        'Five straight Wimbledon titles from 1976 to 1980.',
        'Won the French Open and then Wimbledon in the same year three times (1978, 1979, 1980).',
        'Announced his retirement from professional tennis at just 26.'
      ],
      watch: [
        { y: 1980, e: 'Wimbledon final', vs: 'John McEnroe', why: 'The fourth-set tiebreak went to 18–16; McEnroe won it, and Borg won the fifth set. Fire and ice, baseline and net play: the contrast could hardly be clearer.' }
      ],
      src: ['hof', 'atp']
    },
    {
      id: 'mcenroe', name: 'John McEnroe', en: 'John McEnroe', country: 'USA', born: 1959, plays: 'Left-handed · one-handed BH', group: 'legend',
      tagline: 'The byword for touch at the net; reached world No. 1 in both singles and doubles.',
      style: 'He served with his back almost turned to the net, pulled opponents off the court with his left-handed slice serve, and followed it in. His volleys had no wasted motion: one block and push with the racket face, and the ball landed out of reach. His backswing from the baseline was tiny, using the opponent\'s pace.',
      signature: 'Left-handed slice serve and volley; drop volleys at the net.',
      learn: [
        'A volley relies on the angle of the racket face, not on strength. Adjust the face for high, medium and low balls; see [High and low volleys: how open the racket face should be](#a-l5-volley-heights).',
        'A shorter backswing actually makes the ball more reliable. It helps especially against fast balls; see [Short backswing on the return: block it deep to the middle](#a-l3-return-swing).',
        'He was famous for his temper on court; that is one thing not to copy. For what counts as a violation in recreational matches, see [Which behavior gets penalized in a match](#a-rules-conduct-spirit).'
      ],
      career: [
        '7 Grand Slam singles titles: 4 US Open, 3 Wimbledon.',
        'Went 82–3 in singles in the 1984 season.',
        'Ranked world No. 1 in both singles and doubles.',
        'Has worked as a TV commentator for many years since retiring.'
      ],
      watch: [
        { y: 1984, e: 'Wimbledon final', vs: 'Jimmy Connors', why: 'He dropped just four games in three sets and made almost no unforced errors. If you want to see what “touch at the net” means, watch this match.' },
        { y: 1980, e: 'Wimbledon final', vs: 'Björn Borg', why: 'A match he lost, but its fourth-set tiebreak is the most famous tiebreak in tennis history.' }
      ],
      src: ['hof', 'atp']
    },
    {
      id: 'navratilova', name: 'Martina Navratilova', en: 'Martina Navratilova', country: 'United States (born in Czechoslovakia)', born: 1956, plays: 'Left-handed · one-handed BH', group: 'legend',
      tagline: 'Nine Wimbledon singles titles; she brought serve-and-volley and fitness training into women\'s tennis.',
      style: 'She rushed the net right after her left-handed serve and finished the point with volleys and overheads. She was one of the first women to do systematic strength and fitness training, and her movement and explosiveness were clearly superior to her contemporaries\'. Besides singles, she was just as outstanding in doubles and mixed.',
      signature: 'Left-handed serve-and-volley, slice backhand approach.',
      learn: [
        'Before coming to the net, hit a deep or low ball first, then move forward; don\'t rush in empty-handed. See [Coming to the net: where to hit the approach and where to stand](#a-tactics-net-choices).',
        'The slice is a great help for coming in: the ball stays low and slow, giving you time to get to the net. See [Backhand slice: start high, drive forward, stay sideways](#a-l5-slice).',
        'She played until almost 50, thanks to long-term fitness habits. As a recreational player you can start with [Strength training twice a week](#a-fitness-strength).'
      ],
      career: [
        '18 Grand Slam singles titles, 9 of them at Wimbledon.',
        '59 Grand Slam titles in singles, women\'s doubles and mixed combined.',
        'When she won the 2006 US Open mixed title, she was only about a month short of her 50th birthday.',
        'Played Chris Evert 80 times, one of the most famous rivalries in tennis history.'
      ],
      watch: [
        { y: 1990, e: 'Wimbledon final', vs: 'Zina Garrison', why: 'Her ninth Wimbledon singles title. She served and volleyed throughout; try counting how many points she finished from the baseline.' },
        { y: 1985, e: 'French Open final', vs: 'Chris Evert', why: 'An epic three-setter that she lost. A head-on clash between a net player and a baseliner on clay.' }
      ],
      src: ['hof', 'wta']
    },
    {
      id: 'evert', name: 'Chris Evert', en: 'Chris Evert', country: 'USA', born: 1954, plays: 'Right-handed · two-handed BH', group: 'legend',
      tagline: 'The textbook of baseline consistency; won 125 straight matches on clay.',
      style: 'She stood on the baseline and hit ball after ball deep and into the corners, waiting for the opponent to miss first. She didn\'t have great power, but her placement was accurate, her rhythm steady, and she rarely gave away points. After her, the two-handed backhand became the mainstream shot in women\'s tennis.',
      signature: 'Two-handed backhand, placement into both baseline corners.',
      learn: [
        'In recreational matches, most points are lost through errors, not won by winners. First learn to give away fewer points; see [Percentage tennis: playing to give away less](#a-tactics-percentage).',
        'Hitting deep is more useful than hitting hard. If the ball lands between the service line and the baseline, your opponent will struggle to attack; see [Ball landing short? Raise your arc first](#a-l4-depth).',
        'On the two-handed backhand, let the left hand supply the power. For the technique see [Two-handed backhand: let your left hand hit](#a-l2-backhand-two-handed), or watch [3D motion: two-handed backhand](#motion-bh-two).'
      ],
      career: [
        '18 Grand Slam singles titles, 7 of them at the French Open.',
        'Won 125 straight matches on clay from 1973 to 1979.',
        'Won at least one Grand Slam singles title every year for 13 straight years (1974–1986).'
      ],
      watch: [
        { y: 1985, e: 'French Open final', vs: 'Martina Navratilova', why: 'A narrow three-set win. Watch how she uses passing shots and lobs against an opponent who keeps coming to the net.' }
      ],
      src: ['hof', 'wta']
    },
    {
      id: 'graf', name: 'Steffi Graf', en: 'Steffi Graf', country: 'Germany', born: 1969, plays: 'Right-handed · one-handed BH', group: 'legend',
      tagline: 'Won all four Grand Slams plus Olympic gold in 1988; the term “Golden Slam” was coined for her.',
      style: 'With extremely fast feet, she kept running around her backhand to attack with a forehand that was both flat and fast. Her backhand was almost always a slice, low and skidding, forcing a high reply that she finished off with the forehand. Her serve was also one of the best among women of her time.',
      signature: 'Inside-out forehand attack, backhand slice.',
      learn: [
        'One really good shot can win matches, as long as your feet are willing to run. For the run-around forehand see [Make your forehand a weapon: run around it and use the kinetic chain](#a-l8-forehand-weapon) and [3D motion: run-around forehand](#motion-fh-inside-out).',
        'If your backhand is shaky, you can first build the slice into your defensive fallback; see [Backhand slice: start high, drive forward, stay sideways](#a-l5-slice) and [3D motion: backhand slice](#motion-bh-slice).',
        'Pair the slice with your forehand attack; see [Slice and drop shot as a package](#a-l7-slice-drop).'
      ],
      career: [
        '22 Grand Slam singles titles.',
        'The 1988 calendar-year Golden Slam: all four Grand Slams and women\'s singles gold at the Seoul Olympics in the same year.',
        '377 weeks in total as world No. 1.',
        'Won each of the four Grand Slams at least four times.'
      ],
      watch: [
        { y: 1999, e: 'French Open final', vs: 'Martina Hingis', why: 'Her last Grand Slam title. She lost the first set and came back from behind in the second.' }
      ],
      src: ['hof', 'wta']
    },
    {
      id: 'sampras', name: 'Pete Sampras', en: 'Pete Sampras', country: 'USA', born: 1971, plays: 'Right-handed · one-handed BH', group: 'legend',
      tagline: 'Seven Wimbledon titles; a serving machine who dared to go big on both first and second serves.',
      style: 'His service motion was fluid, and from the same toss he could produce different directions and spins, so opponents could hardly read it. His second serve was almost as dangerous as his first. After serving he came to the net, or ended the point from the baseline with one running forehand.',
      signature: 'Serve (especially the second), running forehand, jumping smash.',
      learn: [
        'Serve to different spots from the same toss and your opponent can\'t guess. Get your toss steady first; see [The toss: it decides how steady your serve is](#a-l3-serve-toss).',
        'Only with spin on your second serve will you dare to swing. Drills are in [A reliable second serve: slice and kick](#a-l6-second-serve); for the motion see [3D motion: kick serve](#motion-sv-kick).',
        'Before serving, decide placement first and speed second; see [Serve tactics: placement first, then speed](#a-l8-serve-tactics).'
      ],
      career: [
        '14 Grand Slam singles titles: 7 Wimbledon, 5 US Open, 2 Australian Open.',
        'Finished the season as year-end world No. 1 six years in a row, from 1993 to 1998.',
        'His last official match as a professional was the 2002 US Open final, where he beat Agassi to win the title.',
        'Never won the French Open; his best result was the semifinals.'
      ],
      watch: [
        { y: 1999, e: 'Wimbledon final', vs: 'Andre Agassi', why: 'A straight-sets win. His serve and net play were at their very best; many see it as a model of grass-court tennis.' },
        { y: 2002, e: 'US Open final', vs: 'Andre Agassi', why: 'His farewell match. The last meeting between two old rivals.' }
      ],
      src: ['hof', 'atp']
    },
    {
      id: 'agassi', name: 'Andre Agassi', en: 'Andre Agassi', country: 'USA', born: 1970, plays: 'Right-handed · two-handed BH', group: 'legend',
      tagline: 'One of the best returners ever, taking the ball on the rise from the baseline.',
      style: 'He stood right on the baseline and hit the ball back as soon as it came up, giving opponents no time to prepare. His backswing on the return was extremely short, and he often put the serve straight back at the server\'s feet. Both wings were flat and early, and he moved opponents from side to side until they couldn\'t run anymore.',
      signature: 'Return, early ball striking, two-handed backhand down the line.',
      learn: [
        'No big backswing on the return: turn your shoulders, block it back and hit deep. See [Return: where to stand and when to move](#a-l3-return-position) and [3D motion: backhand return](#motion-sv-return-bh).',
        'You can hit the ball on the rise, at the top or on the way down, and each has its own difficulties. First learn the difference; see [Rise, peak, fall: when to hit](#a-l7-rise-top-fall).',
        'He once dropped out of the world\'s top 100 and then returned to No. 1. If you have played for ages without improving, read [The plateau: no progress for a long time](#a-learn-plateau).'
      ],
      career: [
        '8 Grand Slam singles titles, 4 of them at the Australian Open.',
        'Won the French Open in 1999 to complete the Career Grand Slam.',
        'Men\'s singles gold at the 1996 Atlanta Olympics.',
        'Retired after the 2006 US Open.'
      ],
      watch: [
        { y: 1999, e: 'French Open final', vs: 'Andrei Medvedev', why: 'Came back from two sets down to win three in a row and take the only Grand Slam he was missing.' },
        { y: 2001, e: 'US Open quarterfinal', vs: 'Pete Sampras', why: 'All four sets went to tiebreaks, with not a single break of serve. The best returner against the best server.' }
      ],
      src: ['hof', 'atp']
    },
    {
      id: 'federer', name: 'Roger Federer', en: 'Roger Federer', country: 'Switzerland', born: 1981, plays: 'Right-handed · one-handed BH', group: 'legend',
      tagline: 'Eight Wimbledon titles, with strokes that looked completely effortless.',
      style: 'A complete game: accurate serve placement, a forehand that could attack from anywhere, a backhand he could drive or slice, and good net play. His footwork was light and he was always there early, so his strokes looked unhurried. He looked to attack first and settle points within a few shots.',
      signature: 'Forehand, serve placement, one-handed backhand, net volleys.',
      learn: [
        'At contact his head stayed still and his eyes stayed on the contact point; only after the shot did he look up. It is his easiest and most useful habit to copy; see [Contact point: meet the ball in front of you](#a-l1-contact-point).',
        'Decide in advance where the first shot after your serve will go; see [Serve plus one: learn two patterns by heart](#a-l8-serve-plus-one) and [3D motion: serve plus one](#motion-sv-plus-one).',
        'If you want a one-handed backhand, first read [One-handed or two-handed: how to choose](#a-l2-backhand-choice), then watch [3D motion: one-handed backhand](#motion-bh-one).'
      ],
      career: [
        '20 Grand Slam singles titles, 8 of them at Wimbledon.',
        'First Grand Slam title: Wimbledon 2003.',
        'Ranked world No. 1 for 237 consecutive weeks.',
        'Won the French Open in 2009 to complete the Career Grand Slam.',
        'Played his last match at the 2022 Laver Cup in London, partnering Nadal.'
      ],
      watch: [
        { y: 2017, e: 'Australian Open final', vs: 'Rafael Nadal', why: 'A five-set victory at 35, after coming back from injury. In the deciding set he kept attacking with his backhand on the rise.' },
        { y: 2008, e: 'Wimbledon final', vs: 'Rafael Nadal', why: 'He lost, but this is often called one of the greatest matches ever played; it ended in near darkness.' }
      ],
      src: ['atp', 'hof', 'wim']
    },
    {
      id: 'nadal', name: 'Rafael Nadal', en: 'Rafael Nadal', country: 'Spain', born: 1986, plays: 'Left-handed · two-handed BH', group: 'legend',
      tagline: 'Fourteen French Open titles; he played every point as if it were the last.',
      style: 'His left-handed forehand had enormous topspin; the ball kicked up high and far after the bounce, pressing opponents\' backhands. He covered a huge area in defense and could return balls from far off the court and turn defense into attack. Whatever the score, he gave every point the same focus.',
      signature: 'Left-handed topspin forehand (“lasso” follow-through over the head), running passing shots.',
      learn: [
        'High, looping topspin to the opponent\'s backhand works for recreational players too; see [Change the rhythm with height and spin](#a-l7-height-spin) and [3D motion: topspin forehand](#motion-fh-topspin).',
        'He did exactly the same things before every point. A fixed routine helps you hold steady on big points; see [Big points and changeovers: stick to your routine](#a-l6-big-points).',
        'When you\'re pulled off the court, don\'t force a winner; hit high and deep first. See [Three baseline situations: attack, grind, defend](#a-tactics-three-modes).'
      ],
      career: [
        '22 Grand Slam singles titles, 14 of them at the French Open.',
        'First Grand Slam title: the 2005 French Open, on his first appearance there.',
        'Won 81 straight matches on clay from 2005 to 2007.',
        'Men\'s singles gold at the 2008 Beijing Olympics, men\'s doubles gold at the 2016 Rio Olympics.',
        'Retired at the 2024 Davis Cup Finals in Málaga.'
      ],
      watch: [
        { y: 2008, e: 'Wimbledon final', vs: 'Roger Federer', why: 'Five sets, 9–7 in the fifth. The King of Clay won Wimbledon on grass for the first time.' },
        { y: 2022, e: 'Australian Open final', vs: 'Daniil Medvedev', why: 'Came back from two sets down. Watch how he claws his way back point by point.' }
      ],
      src: ['atp', 'rg']
    },
    {
      id: 'serena', name: 'Serena Williams', en: 'Serena Williams', country: 'USA', born: 1981, plays: 'Right-handed · two-handed BH', group: 'legend',
      tagline: 'The player with the most Grand Slam singles titles of the Open Era, and owner of the best serve in the history of women\'s tennis.',
      style: 'A simple service motion and steady toss, with both speed and placement; she often won big points directly with her serve. From the baseline she could attack with power off both wings, stood in close on the return and went straight after second serves. The later the match, the tougher she got.',
      signature: 'Serve, open-stance forehand and backhand, attacking the return.',
      learn: [
        'The strength of her serve was a steady toss and no wasted movement. Recreational players should first aim for a simple, repeatable motion; see [From trophy position to contact: swing upward](#a-l3-serve-swing) and [3D motion: flat serve](#motion-sv-flat).',
        'If your opponent\'s second serve is weak, step in and hit it; see [Attacking the return: only weak second serves](#a-l8-return-attack).',
        'The open stance is very practical when there\'s no time to step in; see [Footwork at contact: step in or stay open](#a-l2-stance) and [3D motion: open-stance forehand](#motion-fh-open).'
      ],
      career: [
        '23 Grand Slam singles titles, the most in the Open Era.',
        'First Grand Slam title: the 1999 US Open.',
        'Twice held all four Grand Slam titles at once (2002–2003, 2014–2015), known as the “Serena Slam”.',
        '4 Olympic gold medals: women\'s singles in London 2012 and three women\'s doubles golds with her sister Venus.',
        'Said goodbye to the sport after the 2022 US Open.'
      ],
      watch: [
        { y: 2012, e: 'London Olympics women\'s singles final', vs: 'Maria Sharapova', why: '6–0, 6–1. Her serve and return were at their peak; you can watch it as a serving lesson.' },
        { y: 2017, e: 'Australian Open final', vs: 'Venus Williams', why: 'A battle between sisters and her 23rd Grand Slam singles title.' }
      ],
      src: ['wta', 'hof', 'uso']
    },

    /* —— 现役 / 近年 —— */
    {
      id: 'djokovic', name: 'Novak Djokovic', en: 'Novak Djokovic', country: 'Serbia', born: 1987, plays: 'Right-handed · two-handed BH', group: 'active',
      tagline: 'Return, defense and flexibility at an all-time level; he has won every major title there is.',
      style: 'No obvious weakness. He could return the fastest serves deep to the baseline; in defense he got balls back while almost doing the splits, and still hit them deep. He could change direction with his two-handed backhand from anywhere. The longer the match and the tighter the score, the steadier he became.',
      signature: 'Return, two-handed backhand down the line, sliding defense.',
      learn: [
        'Hitting deep is the first step of defense. When under pressure, forget the lines and get the ball back near your opponent\'s baseline; see [Controlling depth: adjust height first, then power](#a-l7-depth).',
        'His flexibility was built over many years. As a recreational player, at least warm up before you play; see [An 8–10 minute warm-up before playing](#a-fitness-warmup).',
        'On the return, first decide where to send it; see [Return: pick your target first](#a-l6-return-targets) and [3D motion: backhand return](#motion-sv-return-bh).'
      ],
      career: [
        'First Grand Slam title: the 2008 Australian Open.',
        'Won his 24th Grand Slam singles title at the 2023 US Open.',
        'Won the French Open in 2016 to complete the Career Grand Slam.',
        'Men\'s singles gold at the 2024 Paris Olympics, meaning he has now won all four Grand Slams, Olympic gold, the ATP Finals and all nine Masters events.',
        'Won each of the nine ATP Masters events at least twice.'
      ],
      watch: [
        { y: 2012, e: 'Australian Open final', vs: 'Rafael Nadal', why: '5 hours 53 minutes, the longest Grand Slam final in history. See how long two great defenders can stretch a single point.' },
        { y: 2019, e: 'Wimbledon final', vs: 'Roger Federer', why: 'Saved two championship points and won in a tiebreak after the deciding set reached 12–12.' }
      ],
      src: ['atp', 'itf']
    },
    {
      id: 'alcaraz', name: 'Carlos Alcaraz', en: 'Carlos Alcaraz', country: 'Spain', born: 2003, plays: 'Right-handed · two-handed BH', group: 'active',
      tagline: 'Power, speed, drop shots and net play; the young player with the most variety.',
      style: 'His forehand is very heavy and can hit winners straight from behind the baseline, yet with the same backswing he can suddenly play a drop shot. His speed means there is hardly a ball he can\'t reach, and he likes coming to the net. He plays with imagination and can use three or four different shot patterns within one point.',
      signature: 'Big forehand, drop shot, running passing shots.',
      learn: [
        'Heavy balls and drop shots only work together: push your opponent behind the baseline first, then go short. See [Intro to the drop shot](#a-l5-drop-shot) and [3D motion: drop shot](#motion-nt-drop).',
        'To add variety, first know the five things you can adjust on every ball; see [Five things you can adjust on every ball](#a-l4-five-controls).',
        'He can win on all three surfaces. For how the ball bounces on each and how to adjust, see [Four surfaces: how they bounce and how to play them](#a-courts-surfaces).'
      ],
      career: [
        'First Grand Slam title: the 2022 US Open. With that win he became the youngest world No. 1 in ATP ranking history.',
        'Beat Djokovic to win the 2023 Wimbledon final.',
        'Won the French Open and Wimbledon back to back in 2024.',
        'Won the 2026 Australian Open to complete the Career Grand Slam.'
      ],
      watch: [
        { y: 2025, e: 'French Open final', vs: 'Jannik Sinner', why: 'Down two sets, he saved three championship points and won the deciding-set 10-point tiebreak after about five and a half hours.' },
        { y: 2023, e: 'Wimbledon final', vs: 'Novak Djokovic', why: 'Five sets. Watch how he uses drop shots and net rushes on grass to disrupt the best defender.' }
      ],
      src: ['atp', 'itf']
    },
    {
      id: 'sinner', name: 'Jannik Sinner', en: 'Jannik Sinner', country: 'Italy', born: 2001, plays: 'Right-handed · two-handed BH', group: 'active',
      tagline: 'Flat and fast off both sides, applying pressure as steadily as a metronome.',
      style: 'Very clean hitting off both wings, with high speed and great depth, and both sides equally good, so opponents have nowhere to hide. He stands close to the baseline and takes the ball on the rise. He slides a lot when moving, even on hard courts.',
      signature: 'Two-handed backhand, flat baseline attack, hard-court sliding.',
      learn: [
        'He strikes the ball so cleanly because he meets it at the same spot in front of him every time. See [Contact point: not late, not cramped, not reaching](#a-l2-contact-point).',
        'Cross-court is the safest line of attack, and most of his rallies start there. See [Cross-court rallies: hold this line first](#a-l4-crosscourt).',
        'For when you can switch from cross-court to down the line, see [When you can change direction](#a-l7-change-direction).'
      ],
      career: [
        'First Grand Slam title: the 2024 Australian Open, coming back from two sets down against Medvedev in the final.',
        'In June 2024 he became the first Italian to reach ATP singles world No. 1.',
        '2024 US Open champion; 2025 Wimbledon champion, the first Italian to win the Wimbledon singles title.',
        'Won the Davis Cup with Italy in 2023 and 2024.'
      ],
      watch: [
        { y: 2024, e: 'Australian Open final', vs: 'Daniil Medvedev', why: 'Two sets down, he then moved further forward, shortened the rallies and won three straight sets.' },
        { y: 2025, e: 'Wimbledon final', vs: 'Carlos Alcaraz', why: 'A four-set win. Compare it with the French Open final to see how both players adjusted to different surfaces.' }
      ],
      src: ['atp', 'itf']
    },
    {
      id: 'medvedev', name: 'Daniil Medvedev', en: 'Daniil Medvedev', country: 'Russia', born: 1996, plays: 'Right-handed · two-handed BH', group: 'active',
      tagline: 'His strokes aren\'t pretty, but the ball always comes back. A master counterpuncher who stands very deep.',
      style: 'On the return he stands several meters behind the baseline to buy more reaction time. He hits very flat: the ball skims the net and barely bounces, so opponents struggle to generate power. Tall with long arms, he covers a lot of court and serves well. His technique is unorthodox, yet extremely effective.',
      signature: 'Deep return position, flat backhand, first serve.',
      learn: [
        'Your technique doesn\'t have to look like the textbook; if it reliably puts the ball where you want, it\'s good technique. To judge whether instruction is trustworthy, see [How to judge online tennis lessons](#a-library-judge-teaching).',
        'When you can\'t handle a fast serve, stepping back is the simplest fix; see [Returning three kinds of serve: adjust your position](#a-l6-return-read-serve).',
        'He is a classic counterpuncher. For how to spot and handle five playing styles, see [Five playing styles: spot them in the warm-up and beat them](#a-tactics-five-styles).'
      ],
      career: [
        'First Grand Slam title: the 2021 US Open, beating Djokovic in straight sets in the final.',
        '2020 ATP Finals champion.',
        'First reached world No. 1 in 2022.',
        'Most of his titles have come on hard courts.'
      ],
      watch: [
        { y: 2021, e: 'US Open final', vs: 'Novak Djokovic', why: 'Djokovic needed only this match to complete the calendar-year Grand Slam. Watch how Medvedev holds every set with his serve and deep balls.' }
      ],
      src: ['atp', 'itf']
    },
    {
      id: 'swiatek', name: 'Iga Świątek', en: 'Iga Świątek', country: 'Poland', born: 2001, plays: 'Right-handed · two-handed BH', group: 'active',
      tagline: 'Heavy topspin forehand plus outstanding footwork; the ruler of clay.',
      style: 'With a very strong forehand grip, she produces the heaviest topspin in the women\'s game, and the ball kicks up to opponents\' shoulder height. She moves and slides well and turns defense into attack quickly. Her matches have a brisk tempo, and she often wins many games in a row.',
      signature: 'Heavy topspin forehand, clay-court sliding, attacking the return.',
      learn: [
        'A high-bouncing topspin ball makes it hard for your opponent to hit with power. For the principle see [Spin: why it curves in the air and how it bounces](#a-learn-spin-flight-bounce).',
        'Your grip determines which balls suit you. She uses a very strong Western grip; see [The grip map: which grip hits which ball](#a-l2-grip-map).',
        'Between points in a match she looks only at her racket and her feet. For ways to train focus, see [Training focus: put your attention in the right place](#a-tactics-focus-attention).'
      ],
      career: [
        'First Grand Slam title: the 2020 French Open, ranked No. 54 at the time, without dropping a set.',
        '4 French Open titles: 2020, 2022, 2023, 2024.',
        '2022 US Open champion; 2025 Wimbledon champion, winning the final 6–0, 6–0.',
        'Put together a 37-match winning streak in 2022.',
        'The first Polish player to win a Grand Slam singles title.'
      ],
      watch: [
        { y: 2023, e: 'French Open final', vs: 'Karolína Muchová', why: 'Three sets. Her opponent pushed her to a decider with slice, net play and variety; both styles are worth watching.' },
        { y: 2025, e: 'Wimbledon final', vs: 'Amanda Anisimova', why: 'Over in less than an hour. Watch how she adjusted her serve and positioning on grass, originally her weakest surface.' }
      ],
      src: ['wta', 'itf']
    },
    {
      id: 'sabalenka', name: 'Aryna Sabalenka', en: 'Aryna Sabalenka', country: 'Belarus', born: 1998, plays: 'Right-handed · two-handed BH', group: 'active',
      tagline: 'One of the most powerful hitters in women\'s tennis and a fixture late in hard-court Grand Slams.',
      style: 'She goes for it from the first shot, can hit outright winners off both wings and serves fast. Early in her career she double-faulted a lot; she later changed her service motion and became clearly more reliable. In recent years she has added more drop shots and net play instead of relying only on power.',
      signature: 'Big forehand, first serve, attacking the return.',
      learn: [
        'A broken serve can be fixed; professionals, too, go back to basics and repair it bit by bit. Recheck yours starting with [Serve step one: grip and stance](#a-l3-serve-grip-stance).',
        'If you double-fault a lot, first just get it in; see [Get it in first, then serve fast](#a-l3-serve-in-first).',
        'Power comes from the legs and trunk rotation, not the arm; see [Which muscles each stroke uses](#a-fitness-stroke-muscles).'
      ],
      career: [
        'First Grand Slam title: the 2023 Australian Open.',
        'Defended her Australian Open title in 2024; won the US Open two years running, in 2024 and 2025.',
        'First reached world No. 1 in September 2023.',
        'Has also won Grand Slam doubles titles (2019 US Open and 2021 Australian Open, with Mertens).'
      ],
      watch: [
        { y: 2023, e: 'Australian Open final', vs: 'Elena Rybakina', why: 'A three-set duel between two power servers; her first Grand Slam.' },
        { y: 2024, e: 'US Open final', vs: 'Jessica Pegula', why: 'She was behind or pegged back in both sets. Watch how she uses drop shots and net play to change the rhythm when tense.' }
      ],
      src: ['wta', 'itf']
    },
    {
      id: 'gauff', name: 'Coco Gauff', en: 'Coco Gauff', country: 'USA', born: 2004, plays: 'Right-handed · two-handed BH', group: 'active',
      tagline: 'Elite speed and defense, a solid backhand, and an ever more complete game.',
      style: 'She runs extremely fast and rescues many apparent winners. The two-handed backhand is her most reliable shot, for both defense and attacking changes of direction. Her first serve is fast. Opponents used to target her forehand and second serve; she has kept working on them and wins many tough matches through defense and fighting spirit.',
      signature: 'Two-handed backhand, defense on the run, first serve.',
      learn: [
        'You can win even with one shaky stroke: use your feet to play more of your reliable one while slowly fixing the weak one. First know your strengths; see [Know your game, then pick your weapons](#a-l8-know-your-game).',
        'When defending, hit high and deep to give yourself time to recover; see [Pulled wide? Throw up a lob](#a-l5-lob-defense).',
        'The key to a quick start is the split step; see [Split step: you float as they hit](#a-l1-split-step) and [3D motion: split step](#motion-wu-split-hop).'
      ],
      career: [
        'In 2019, aged 15, she came through qualifying at Wimbledon, beat Venus Williams in the first round and reached the fourth round.',
        'First Grand Slam title: the 2023 US Open.',
        '2024 WTA Finals champion.',
        '2025 French Open champion.',
        '2024 French Open women\'s doubles champion (with Siniakova).'
      ],
      watch: [
        { y: 2023, e: 'US Open final', vs: 'Aryna Sabalenka', why: 'Came back after losing the first set. Watch how defense gradually draws more errors from the attacker.' },
        { y: 2025, e: 'French Open final', vs: 'Aryna Sabalenka', why: 'A three-setter on a very windy day: whoever adapted better to the conditions won.' }
      ],
      src: ['wta', 'itf']
    },
    {
      id: 'rybakina', name: 'Elena Rybakina', en: 'Elena Rybakina', country: 'Kazakhstan', born: 1999, plays: 'Right-handed · two-handed BH', group: 'active',
      tagline: 'One of the best serves in women\'s tennis, a calm face, and flat, heavy hitting.',
      style: 'Tall with long arms and a relaxed service motion, she is regularly near the top of the women\'s tour for aces. Her baseline shots are flat and fast, so she doesn\'t need many strokes to finish a point. She shows almost no emotion on court; even after winning a Grand Slam she just gave a gentle fist pump.',
      signature: 'First serve, flat forehand and backhand.',
      learn: [
        'Her serve is fast because her motion is relaxed and rhythmic, not because she forces it. A tense arm actually slows it down; see [From trophy position to contact: swing upward](#a-l3-serve-swing).',
        'For when to use the flat, slice and kick serve, see [Flat, slice, kick: how to choose your serve](#a-l6-serve-three-types).',
        'For how to stay calm during a match, see [Too tense or too flat: find the middle](#a-tactics-arousal-anxiety).'
      ],
      career: [
        'First Grand Slam title: Wimbledon 2022, the first player from Kazakhstan to win a Grand Slam singles title.',
        'Runner-up at the 2023 Australian Open.',
        '2025 WTA Finals champion.',
        '2026 Australian Open champion.',
        'Born in Moscow; has represented Kazakhstan since 2018.'
      ],
      watch: [
        { y: 2022, e: 'Wimbledon final', vs: 'Ons Jabeur', why: 'Came back after losing the first set. Her opponent mixed things up with slice and drop shots; she answered with her serve and flat hitting.' }
      ],
      src: ['wta', 'itf']
    },
    {
      id: 'paolini', name: 'Jasmine Paolini', en: 'Jasmine Paolini', country: 'Italy', born: 1996, plays: 'Right-handed · two-handed BH', group: 'active',
      tagline: 'Just over 1.60 m tall, she reached Grand Slam finals with footwork, topspin and fighting spirit.',
      style: 'Very short for a professional, she has no advantage on serve, but her feet are extremely fast, her topspin forehand is heavy and she can find wicked angles. She plays aggressively, happily comes to the net and is also top class in doubles. She is always smiling on court and full of energy.',
      signature: 'Topspin forehand, quick footwork, net play.',
      learn: [
        'You can play well without height or power: get your feet quick and put spin on the ball. See [The footwork toolbox: what seven steps are for](#a-l4-footwork-kit).',
        'If your serve isn\'t fast, rely on placement and spin; see [Serve tactics: placement first, then speed](#a-l8-serve-tactics) and [3D motion: slice serve](#motion-sv-slice).',
        'Playing more doubles trains your net game and helps your singles too; see [Doubles positioning and rotation](#a-l6-doubles-positions).'
      ],
      career: [
        'Reached the women\'s singles final at both the French Open and Wimbledon in 2024.',
        'Women\'s doubles gold at the 2024 Paris Olympics (with Errani).',
        'Won both the singles and doubles titles in Rome in 2025.',
        'Won the 2024 and 2025 Billie Jean King Cup with Italy.'
      ],
      watch: [
        { y: 2024, e: 'Wimbledon semifinal', vs: 'Donna Vekić', why: 'A three-set marathon decided only by a 10-point tiebreak. Watch how a small player wears down her opponent with running and topspin.' }
      ],
      src: ['wta', 'itf']
    },
    {
      id: 'osaka', name: 'Naomi Osaka', en: 'Naomi Osaka', country: 'Japan', born: 1997, plays: 'Right-handed · two-handed BH', group: 'active',
      tagline: 'Four hard-court Grand Slam titles; the first Asian player to reach singles world No. 1.',
      style: 'Her serve is fast and accurate, and she can hit through opponents with a single baseline shot off either wing. Her game is very direct: win the point with the first serve, or attack with the first shot after it. When she is in form, she is very hard to break on hard courts.',
      signature: 'First serve, forehand attack, first shot after the serve.',
      learn: [
        'Serve plus one is the most economical way to score, and recreational players can memorize two set patterns too; see [Serve plus one: learn two patterns by heart](#a-l8-serve-plus-one).',
        'The forehand power sequence is: push off the ground, rotate hips, rotate shoulders, and only then the arm; see [The full forehand: from turn to follow-through](#a-l2-forehand-basic).',
        'She has spoken openly about the pressure of competing. Being nervous is normal; for ways to cope see [Big points and the mind: what to do when nervous](#a-tactics-pressure).'
      ],
      career: [
        '4 Grand Slam singles titles: US Open 2018 and 2020, Australian Open 2019 and 2021.',
        'Became world No. 1 after winning the 2019 Australian Open, the first Asian player to do so.',
        'Lit the Olympic cauldron at the opening ceremony of the 2021 Tokyo Olympics.',
        'Returned to competition in 2024 after having a child in 2023.'
      ],
      watch: [
        { y: 2019, e: 'Australian Open final', vs: 'Petra Kvitová', why: 'She missed three championship points in the second set and lost it, took a break off court to regroup, then came back to win the third.' },
        { y: 2020, e: 'US Open final', vs: 'Victoria Azarenka', why: 'Came back after losing the first set and also trailing in the second.' }
      ],
      src: ['wta', 'itf']
    },

    /* —— 中国 —— */
    {
      id: 'li-na', name: 'Li Na', en: 'Li Na', country: 'China', born: 1982, plays: 'Right-handed · two-handed BH', group: 'china',
      tagline: 'Asia\'s first Grand Slam singles champion; she got many people in China to sit down and watch tennis for the first time.',
      style: 'An attacking baseliner. Her two-handed backhand was flat and fast, especially down the line, her most dependable way of winning points. She moved well and was very fit. Her forehand was powerful but erratic; late in her career her coach helped make it steadier.',
      signature: 'Two-handed backhand down the line, moving opponents along the baseline.',
      learn: [
        'She dared to hit her backhand down the line because her cross-court was already solid enough. Practice cross-court first; see [Cross-court rallies: hold this line first](#a-l4-crosscourt).',
        'She was 29 when she won her first Grand Slam. Starting late as an adult isn\'t a problem; see [Starting as an adult: getting mind and body ready](#a-start-adult-body-mind).',
        'To learn about Chinese tennis before and after her, read [Chinese tennis: from Li Na to Zheng Qinwen](#a-culture-china-tennis).'
      ],
      career: [
        '2011 French Open champion, Asia\'s first Grand Slam singles title.',
        '2014 Australian Open champion, after finishing runner-up there in 2011 and 2013.',
        'Career-high world ranking: No. 2.',
        'Retired in September 2014 and entered the International Tennis Hall of Fame in 2019.',
        'Her hometown Wuhan has hosted the Wuhan Open since 2014.'
      ],
      watch: [
        { y: 2011, e: 'French Open final', vs: 'Francesca Schiavone', why: 'She won the second-set tiebreak without losing a point. Her opponent was good at topspin and variety; she took control of the rhythm with flat hitting.' },
        { y: 2014, e: 'Australian Open final', vs: 'Dominika Cibulková', why: 'A narrow first-set tiebreak, then 6–0 in the second. Her victory speech is also worth hearing.' }
      ],
      src: ['wta', 'hof', 'ao']
    },
    {
      id: 'zheng-qinwen', name: 'Zheng Qinwen', en: 'Zheng Qinwen', country: 'China', born: 2002, plays: 'Right-handed · two-handed BH', group: 'china',
      tagline: 'Women\'s singles gold at the Paris Olympics, China\'s first Olympic singles champion in tennis.',
      style: 'Her serve is a weapon, with a fast first serve and a high-kicking second. Her heavy topspin forehand lets her attack with power from behind the baseline. Physically gifted, with strong movement and stamina, her game suits slower courts, and her clay results stand out.',
      signature: 'First serve and kick serve, topspin forehand attack.',
      learn: [
        'A high-kicking second serve is hard for the opponent to attack. For the motion see [3D motion: kick serve](#motion-sv-kick); for drills see [A reliable second serve: slice and kick](#a-l6-second-serve).',
        'For a heavy forehand, create topspin first and then add power; see [How to create topspin](#a-l2-topspin).',
        'At the Olympics she played several three-set battles in a row. For how to manage energy, food and drink in recreational matches, see [What to eat and how much to drink before and during a match](#a-fitness-food-drink).'
      ],
      career: [
        'Runner-up in the 2024 Australian Open women\'s singles.',
        'Women\'s singles gold at the 2024 Paris Olympics, beating Świątek in the semifinal.',
        'Runner-up at the 2024 WTA Finals.',
        'Women\'s singles gold at the 2023 Hangzhou Asian Games.',
        'Born in Shiyan, Hubei.'
      ],
      watch: [
        { y: 2024, e: 'Paris Olympics women\'s singles semifinal', vs: 'Iga Świątek', why: 'On the clay of Roland Garros she beat an opponent who almost never loses there. Watch how she takes the initiative with serve and forehand.' },
        { y: 2024, e: 'WTA Finals title match', vs: 'Coco Gauff', why: 'A three-setter she lost, with the decider going to a tiebreak.' }
      ],
      src: ['wta', 'itf', 'oly']
    },
    {
      id: 'zheng-jie', name: 'Zheng Jie', en: 'Zheng Jie', country: 'China', born: 1983, plays: 'Right-handed · two-handed BH', group: 'china',
      tagline: 'Won China\'s first Grand Slam title with Yan Zi, and twice reached a Grand Slam singles semifinal.',
      style: 'Under 1.65 m tall, she relied on quick feet, early ball striking and accurate placement. She stood well in, used the opponent\'s pace to send the ball back and returned very well. In doubles she combined smoothly with Yan Zi and had strong net instincts.',
      signature: 'Return, early redirection of pace, doubles net play.',
      learn: [
        'If you don\'t have much power, learn from her to borrow it: short backswing, early contact, and let the opponent\'s pace work for you. See [Short swings on the small court: forehand and two-hander](#a-l1-short-swing).',
        'In doubles, positioning and teamwork matter more than individual power; see [Doubles positioning basics: where the four players stand](#a-tactics-doubles-position).',
        'For how partners should communicate, see [How to talk with your doubles partner](#a-l9-doubles-talk).'
      ],
      career: [
        'Won the Australian Open and Wimbledon women\'s doubles with Yan Zi in 2006. The Australian Open title was Chinese tennis\'s first Grand Slam.',
        'Reached the 2008 Wimbledon women\'s singles semifinals as a wild card, beating world No. 1 Ivanovic along the way.',
        '2010 Australian Open women\'s singles semifinalist.',
        'Women\'s doubles bronze at the 2008 Beijing Olympics (with Yan Zi).'
      ],
      watch: [
        { y: 2008, e: 'Wimbledon third round', vs: 'Ana Ivanovic', why: 'Beat the world No. 1 of the time in straight sets. Watch how a small player takes time away on grass by hitting early.' }
      ],
      src: ['wta', 'itf']
    },
    {
      id: 'zhang-zhizhen', name: 'Zhang Zhizhen', en: 'Zhang Zhizhen', country: 'China', born: 1996, plays: 'Right-handed · two-handed BH', group: 'china',
      tagline: 'The first man from mainland China to enter the ATP singles top 100.',
      style: 'Over 1.90 m tall, with a fast first serve that is his main scoring weapon. His forehand is a strong attacking shot and he likes to hit hard first from the baseline. His game is attacking and he is more comfortable on hard and fast courts.',
      signature: 'First serve, forehand attack.',
      learn: [
        'Tall players have an advantage on serve, but only if they swing upward rather than hit down; see [From trophy position to contact: swing upward](#a-l3-serve-swing).',
        'In Madrid he won three matches in a row on a deciding-set tiebreak. For serving order and changing ends in tiebreaks, see [Playing tiebreaks: order, ends, calling the score](#a-rules-tiebreak-formats).',
        'For how to stay steady in a tiebreak, see [Shaky on big points: one fixed routine](#a-l9-pressure-routine).'
      ],
      career: [
        'In 2022 he became the first man from mainland China to enter the ATP singles top 100.',
        'Reached the quarterfinals of the 2023 Madrid Masters.',
        'Men\'s singles gold at the 2023 Hangzhou Asian Games.',
        'Mixed doubles silver at the 2024 Paris Olympics (with Wang Xinyu).',
        'Born in Shanghai.'
      ],
      watch: [
        { y: 2023, e: 'Madrid Masters fourth round', vs: 'Taylor Fritz', why: 'Won a third straight match on a deciding-set tiebreak to become the first man from mainland China to reach a Masters quarterfinal.' }
      ],
      src: ['atp', 'itf']
    },
    {
      id: 'wang-xinyu', name: 'Wang Xinyu', en: 'Wang Xinyu', country: 'China', born: 2001, plays: 'Right-handed · two-handed BH', group: 'china',
      tagline: 'French Open women\'s doubles champion and Olympic mixed silver medalist; also reached the Wimbledon last 16 in singles.',
      style: 'Over 1.80 m tall, she can generate power on serve and both wings, hitting flat and fast. With plenty of doubles experience, she is good at the net and on the return, and is willing to come in during singles too.',
      signature: 'Serve, flat baseline hitting, doubles net play.',
      learn: [
        'Her progress in singles goes hand in hand with her doubles experience. Recreational players who play more doubles can train serve, return and net play; see [Common doubles plays: from poaching to the I-formation](#a-tactics-doubles-plays).',
        'For when to poach in doubles, see [Doubles poaching: when to go](#a-l6-doubles-poach) and [3D motion: poach](#motion-nt-poach).',
        'For where to stand and who takes which side in mixed doubles, see [Doubles rules: who serves, who receives, who hits](#a-rules-doubles).'
      ],
      career: [
        '2023 French Open women\'s doubles champion (with Hsieh Su-wei).',
        'Mixed doubles silver at the 2024 Paris Olympics (with Zhang Zhizhen).',
        'Reached the fourth round of the 2024 Wimbledon women\'s singles, beating Pegula along the way.',
        'Born in Shenzhen; as a junior she won the girls\' doubles at the Australian Open and Wimbledon.'
      ],
      watch: [
        { y: 2023, e: 'French Open women\'s doubles final', vs: 'Townsend / Fernandez', why: 'Came back after losing the first set. See how her style and Hsieh Su-wei\'s completely different one complement each other.' }
      ],
      src: ['wta', 'itf', 'rg']
    },
    {
      id: 'wu-yibing', name: 'Wu Yibing', en: 'Wu Yibing', country: 'China', born: 1999, plays: 'Right-handed · two-handed BH', group: 'china',
      tagline: 'The first man from mainland China to win an ATP Tour singles title.',
      style: 'An attacking baseliner who takes the ball early with high speed on both wings and places his serve well. He plays best on fast hard courts and likes to strike first and shorten rallies.',
      signature: 'Attacking forehand, first-serve placement.',
      learn: [
        'In the Dallas final he used his serve to hold on through tiebreak after tiebreak. Holding your own serve is the most realistic goal in recreational matches; see [How to play your first match](#a-l3-first-game).',
        'He has come back several times after long injury layoffs. For how to resume training after time off, see [After a break: how to get back on court](#a-injury-return-to-court).',
        'To attack first you must pick the right ball: go for short or high ones. See [Bend for low balls, move up for short ones](#a-l4-low-short-ball).'
      ],
      career: [
        '2017 US Open boys\' singles and doubles champion.',
        'Came through qualifying to reach the third round of the 2022 US Open.',
        'Won in Dallas in 2023, beating Isner in the final, for the first ATP Tour singles title by a man from mainland China.',
        'Born in Hangzhou.'
      ],
      watch: [
        { y: 2023, e: 'Dallas Open final', vs: 'John Isner', why: 'Three tiebreaks in three sets; he saved several match points before winning. His opponent is one of the best servers on tour.' }
      ],
      src: ['atp', 'itf']
    },
    {
      id: 'shang-juncheng', name: 'Shang Juncheng', en: 'Shang Juncheng', country: 'China', born: 2005, plays: 'Left-handed · two-handed BH', group: 'china',
      tagline: 'A left-hander who won his first ATP Tour title in Chengdu at 19.',
      style: 'A left-hander with a fast-spinning topspin forehand that creates big angles. He has good touch and moves quickly, and changes the rhythm with drop shots and net play. As a lefty, his slice serve out wide is a real threat in the ad court.',
      signature: 'Left-handed forehand, wide serve in the ad court.',
      learn: [
        'Angles come from spin and early contact, not strength; see [Short cross-court: pull your opponent off the court](#a-l7-angles).',
        'Left-handers can focus on the wide serve in the ad court; right-handers facing a lefty should shift their return position toward the backhand side. See [Return: reading the serve from grip, stance and toss](#a-tactics-return-read-server).',
        'If your child wants to learn, for how to start and how much to practice see [How kids can start tennis](#a-people-kids-start).'
      ],
      career: [
        'Reached junior world No. 1.',
        'Reached the third round of the men\'s singles at the 2024 Australian Open.',
        '2024 Chengdu Open champion, beating Musetti in the final for his first ATP Tour title.',
        'Born in Beijing.'
      ],
      watch: [
        { y: 2024, e: 'Chengdu Open final', vs: 'Lorenzo Musetti', why: 'A home title. His opponent has one of the finest one-handed backhands for touch, and both play with lots of variety.' }
      ],
      src: ['atp', 'itf']
    }
  ];

  /* ───────────────────────── 赛事 ───────────────────────── */
  var events = [
    {
      id: 'ao', name: 'Australian Open', short: 'Australian Open', en: 'Australian Open', kind: 'slam', surface: 'hard', m: '1', month: 'Mid to late January, two weeks',
      city: 'Melbourne, Australia', venue: 'Melbourne Park; center court is Rod Laver Arena', since: '1905',
      intro: 'The first Grand Slam of the year, in the height of the southern summer. Blue hard courts, three stadiums with roofs and a relaxed mood; players call it the "Happy Slam".',
      traditions: [
        'It is played in midsummer and it can get very hot. The tournament has a heat rule: when conditions reach the limit, play on outside courts is suspended and the roofs on the main stadiums are closed.',
        'Night matches often run into the early hours.',
        'All three main stadiums have retractable roofs, so play goes on in the rain.'
      ],
      watchTips: [
        'Melbourne is two to three hours ahead of Beijing time, so day matches fall in the morning and afternoon in China. Of the four Grand Slams, it is the easiest one to watch from China.',
        'It opens the season: whatever players worked on or changed in their equipment during the off-season shows up here for the first time.',
        'The hard courts give a predictable bounce at medium speed, so every playing style has a chance. Compare with [Four surfaces: how the ball bounces and how to play](#a-courts-surfaces).'
      ],
      history: [
        'First held in 1905; in the early years it rotated among several cities in Australia and New Zealand.',
        'In 1988 it moved to its current home at Melbourne Park and switched from grass to hard courts.',
        'Center court was named after Rod Laver in 2000.',
        'Li Na won the title here in 2014; Zheng Qinwen reached the women\'s singles final in 2024.'
      ],
      src: ['ao', 'itf']
    },
    {
      id: 'rg', name: 'French Open', short: 'French Open', en: 'Roland-Garros', kind: 'slam', surface: 'clay', m: '5', month: 'Late May to early June, two weeks',
      city: 'Paris, France', venue: 'Stade Roland-Garros; center court is Court Philippe-Chatrier', since: '1891',
      intro: 'The only Grand Slam on clay. The ball is slow and bounces high, rallies are long, and it asks more of your fitness and patience than any other.',
      traditions: [
        'Clay keeps ball marks. In a dispute the chair umpire climbs down and checks the mark. As of 2025 the French Open still used line judges, while the other three Grand Slams had all switched to electronic line calling.',
        'The venue is named after the French aviator Roland Garros. The French usually just call the tournament "Roland-Garros".',
        'Players slide into their shots on clay, and after a match their socks and shoes are orange-red.'
      ],
      watchTips: [
        'Watch how players push opponents behind the baseline with high, looping topspin and then draw them in with a drop shot. See [Change the rhythm with height and spin](#a-l7-height-spin).',
        'The first serve is less of an advantage on clay, returners get more chances, and breaks are more common than at the other Grand Slams.',
        'Paris is six hours behind Beijing time (summer time), so day matches start in the early evening in China and night matches in the small hours.'
      ],
      history: [
        'Held from 1891 as a French national championship and opened to foreign players in 1925.',
        'The current venue was built in 1928, originally so France could defend the Davis Cup.',
        'Center court got a retractable roof in 2020, and night sessions began in 2021.',
        'Nadal won here 14 times. Li Na won Asia\'s first Grand Slam singles title here in 2011.',
        'The tennis events of the 2024 Paris Olympics were also played here, and Zheng Qinwen won gold in women\'s singles.'
      ],
      src: ['rg', 'itf']
    },
    {
      id: 'wimbledon', name: 'Wimbledon Championships', short: 'Wimbledon', en: 'The Championships, Wimbledon', kind: 'slam', surface: 'grass', m: '7', month: 'Late June to mid-July, two weeks',
      city: 'London, England', venue: 'All England Lawn Tennis and Croquet Club, Centre Court', since: '1877',
      intro: 'The oldest tennis tournament and the only Grand Slam still played on grass. The ball stays low, fast and skidding, and points are often over in a few shots.',
      traditions: [
        'Players must wear almost all white; there are rules even for the color of shoe soles and underwear.',
        'Spectators eat strawberries and cream; those without tickets line up outside for same-day tickets, and the Queue is a tradition in itself.',
        'Centre Court has a Royal Box.',
        'You see hardly any sponsor advertising around the courts.',
        'The middle Sunday used to be a rest day; since 2022 there is play as usual.'
      ],
      watchTips: [
        'The ball bounces low on grass; notice how deeply players bend their knees to hit it. See [Get down for low balls, move up for short ones](#a-l4-low-short-ball).',
        'Slice and serve are at their most dangerous on grass: a slice hardly bounces, and a serve even seems to speed up and skid away after landing.',
        'Over two weeks the grass near the baseline gets worn bare. Compare the court on day one and on finals day and you can see where players mostly stand.',
        'London is seven hours behind Beijing time (summer time), so matches start in the evening in China.'
      ],
      history: [
        'The first edition was held in 1877 with men\'s singles only; women\'s singles was added in 1884.',
        'Centre Court got a retractable roof in 2009, No. 1 Court in 2019.',
        'A final-set tiebreak was introduced in 2019; since 2022 all four Grand Slams play a 10-point tiebreak at 6:6 in the final set.',
        'Since 2025 electronic line calling has replaced line judges.',
        'Zheng Jie and Yan Zi won the women\'s doubles title here in 2006.'
      ],
      src: ['wim', 'itf']
    },
    {
      id: 'uso', name: 'US Open', short: 'US Open', en: 'US Open', kind: 'slam', surface: 'hard', m: '8', month: 'Late August to early September, two weeks',
      city: 'New York, USA', venue: 'USTA Billie Jean King National Tennis Center; center court is Arthur Ashe Stadium', since: '1881',
      intro: 'The last Grand Slam of the season, and the loudest and liveliest. The hard courts play on the fast side, and the night sessions are its trademark.',
      traditions: [
        'Arthur Ashe Stadium holds about 23,000 people and is the largest tennis stadium in the world.',
        'Spectators move around, talk and eat during matches. It feels more like going to a show, the complete opposite of the hush at Wimbledon.',
        'Night matches often run past midnight.'
      ],
      watchTips: [
        'It comes late in the season: players have been competing for eight months, and fitness and injuries often decide more than technique does.',
        'The fairly fast hard court makes the serve and the first shot after it count for a lot. See [Serve plus one: learn two patterns by heart](#a-l8-serve-plus-one).',
        'New York is twelve hours behind Beijing time (summer time): day matches run from late night into the early hours in China, night matches in the morning. Getting up early for the night session is easier than staying up for the day session.'
      ],
      history: [
        'First held in 1881, originally on grass in Newport, Rhode Island.',
        'In 1970 it became the first Grand Slam to use the tiebreak.',
        'In 1973 it became the first Grand Slam to pay men\'s and women\'s champions equal prize money.',
        'It has been played on grass, then green clay (1975–1977), then hard courts; since the 1978 move to today\'s Flushing Meadows it has always been on hard courts.',
        'Arthur Ashe Stadium opened in 1997 and got its roof in 2016.'
      ],
      src: ['uso', 'itf']
    },
    {
      id: 'atp-finals', name: 'ATP Finals', short: 'ATP Finals', en: 'ATP Finals', kind: 'tour', surface: 'indoor', m: '11', month: 'Mid-November, one week',
      city: 'Turin, Italy (since 2021)', venue: 'Indoor hall', since: '1970',
      intro: 'The finale of the men\'s season. Only the year\'s eight best singles players and eight best doubles teams qualify, and it is considered the most important event after the four Grand Slams.',
      traditions: [
        'Two round-robin groups come first, and the top two of each group go to the semifinals. Losing one match doesn\'t have to knock you out, which is rare in tennis.',
        'Singles matches are best of three sets.',
        'The host city changes every few years: Shanghai held it in 2002 and from 2005 to 2008 (then called the Masters Cup), followed by London (2009–2020), and Turin since 2021.'
      ],
      watchTips: [
        'Every match is between two of the top eight, with no "warm-up" rounds: ideal if you want a concentrated dose of top-level tennis.',
        'Who gets out of the group often depends on the share of sets and games won, so don\'t be surprised to hear commentators doing sums.',
        'Indoor hard courts have no wind or sun and play fast, which favors big servers.'
      ],
      history: [
        'The first edition was held in Tokyo in 1970.',
        'The event has changed names several times; Chinese fans still often call it the "Masters Cup" or the "Year-End Finals".',
        'Qualification is based on points earned from January to November of that year, which differs slightly from the rolling 52-week world ranking.'
      ],
      src: ['atpfinals', 'atp']
    },
    {
      id: 'wta-finals', name: 'WTA Finals', short: 'WTA Finals', en: 'WTA Finals', kind: 'tour', surface: 'indoor', m: '11', month: 'Late October to early November, one week',
      city: 'Riyadh, Saudi Arabia (2024–2026)', venue: 'Indoor hall', since: '1972',
      intro: 'The finale of the women\'s season, for the year\'s eight best singles players and eight best doubles teams.',
      traditions: [
        'Like the ATP Finals: round-robin groups first, then semifinals and final.',
        'The host changes often: Shenzhen held one edition in 2019, and Riyadh has it from 2024 to 2026. For where it goes next, check the official WTA website before you watch.'
      ],
      watchTips: [
        'Zheng Qinwen reached the final on debut in 2024; the three-set final against Gauff is worth looking up.',
        'Two or three of the eight are usually that year\'s Grand Slam champions, so you can treat the week as a summary of the whole women\'s season.'
      ],
      history: [
        'The first edition was held in 1972.',
        'For a long stretch of its history it was held at Madison Square Garden in New York, and for a while the final was best of five sets.',
        'Li Na reached the final in 2013 and finished runner-up.'
      ],
      src: ['wta']
    },
    {
      id: 'masters-1000', name: 'Masters and 1000 events', short: '1000 event', en: 'ATP Masters 1000 / WTA 1000', kind: 'tour', surface: 'mixed', m: '3–11', month: 'March to November, spread through the year',
      city: 'North America, Europe, Middle East, China', venue: 'Varies by event', since: 'The ATP Masters series began in 1990',
      intro: 'The highest level of regular tour events below the Grand Slams, with 1,000 ranking points for the champion. Almost all top players enter, so these are the best matches to watch between Slams.',
      traditions: [
        'There are nine ATP Masters events: Indian Wells, Miami, Monte Carlo, Madrid, Rome, Canada (alternating between Toronto and Montreal), Cincinnati, Shanghai and Paris.',
        'There are ten WTA 1000 events. Many are held at the same site as the men\'s; the others include Doha, Dubai, Beijing and Wuhan.',
        'Indian Wells and Miami run back to back in March and are called the "Sunshine Double"; Monte Carlo, Madrid and Rome in April and May are the three clay stops before the French Open.'
      ],
      watchTips: [
        'The number of the category is the champion\'s points: Grand Slam 2000, 1000 events 1000, and below them the 500 and 250 events.',
        'The 1000 events before each Grand Slam use a similar surface, so they show who is in form: the three clay events for the French Open, Canada and Cincinnati for the US Open.',
        'All men\'s matches here are best of three, lasting an hour and a half to two and a half hours, much easier to sit through than a best-of-five Grand Slam match.'
      ],
      history: [
        'The men\'s Masters series was set up in 1990 together with the ATP Tour and has been renamed several times.',
        'In recent years many 1000 events have grown from one week to nearly two.',
        'Djokovic is the only player to have won all nine men\'s Masters events.'
      ],
      src: ['atp', 'wta']
    },
    {
      id: 'china-swing', name: 'China swing', short: 'China swing', en: 'China Swing', kind: 'tour', surface: 'hard', m: '9–10', month: 'Mid-September to mid/late October',
      city: 'Beijing, Shanghai, Wuhan, Chengdu, Hangzhou and others', venue: 'Varies by event', since: 'Took shape from 2004',
      intro: 'After the US Open the tour comes to Asia. For several weeks the top men and women play in China, the best chance for fans there to watch live.',
      traditions: [
        'Men: the 250 events in Chengdu and Hangzhou open, followed by the China Open in Beijing (500) and the Shanghai Masters (1000).',
        'Women: the China Open in Beijing and the Wuhan Open are both 1000 events, plus several lower-level tournaments.',
        'The events were not held from 2020 to 2022; the men returned in 2023, and the women also came back to China in autumn 2023.'
      ],
      watchTips: [
        'To watch live, read [Watching live: tickets, entry, etiquette](#a-culture-live-watch) first.',
        'Tickets for qualifying and early rounds are cheap, and on outside courts you can get very close to the players. For a club player that teaches more than watching the final from high up in the stadium.',
        'Watch the pros warm up up close on an outside court and notice their footwork and hitting rhythm; you learn far more than from TV.'
      ],
      history: [
        'The China Open has been held in Beijing since 2004.',
        'Shanghai hosted the men\'s year-end finals in 2002 and from 2005 to 2008, and has held a Masters event since 2009.',
        'The Wuhan Open was founded in 2014; Wuhan is Li Na\'s hometown.',
        'From 2025 the Billie Jean King Cup Finals have been based in Shenzhen.'
      ],
      src: ['atp', 'wta', 'chinaopen']
    },
    {
      id: 'china-open', name: 'China Open', short: 'China Open', en: 'China Open', kind: 'tour', surface: 'hard', m: '9', month: 'Late September to early October',
      city: 'Beijing, China', venue: 'National Tennis Center; center court is the Diamond Court', since: '2004',
      intro: 'A combined men\'s and women\'s event in Beijing. It is a WTA 1000 for the women and an ATP 500 for the men, and usually runs over China\'s National Day holiday.',
      traditions: [
        'It is played at the National Tennis Center in Beijing\'s Olympic Park, which was also the tennis venue of the 2008 Beijing Olympics.',
        'The center court, the "Diamond Court", opened in 2011 with a retractable roof.',
        'Men\'s and women\'s events run at the same time, so one ticket lets you see both.'
      ],
      watchTips: [
        'The National Day holiday is crowded, so buy tickets for popular sessions early.',
        'Autumn days in Beijing swing a lot between warm and cool, so bring a jacket for night sessions. More in [Watching live: tickets, entry, etiquette](#a-culture-live-watch).',
        'The women\'s 1000 has a big draw and runs long, so many highly ranked players appear in the early rounds.'
      ],
      history: [
        'First held in 2004.',
        'In 2009 the women\'s event was upgraded to one of the top-level "Premier Mandatory" tier events of the time, today\'s WTA 1000.',
        'As of 2026 Djokovic had won the men\'s singles here seven times without losing a single match.'
      ],
      src: ['chinaopen', 'wta', 'atp']
    },
    {
      id: 'shanghai-masters', name: 'Shanghai Masters', short: 'Shanghai Masters', en: 'Shanghai Masters', kind: 'tour', surface: 'hard', m: '10', month: 'Early to mid-October',
      city: 'Shanghai, China', venue: 'Qizhong Forest Sports City Tennis Center', since: '2009',
      intro: 'The only ATP Masters event in Asia and the highest-level men\'s tournament on the continent.',
      traditions: [
        'The center court roof is made of eight "petals"; as it opens and closes it looks like a white magnolia, Shanghai\'s city flower.',
        'The venue is in Minhang District, quite far from the city center, so check how to get there before you go.'
      ],
      watchTips: [
        'This is the final stretch of the season, and many players are fighting for the last places at the year-end finals, so the matches are fierce.',
        'It often rains in Shanghai in October. The center court has a roof, but matches on outside courts may be delayed.',
        'The 2025 champion was Vacherot of Monaco, who came through qualifying while ranked outside the top 200 and beat his cousin Rinderknech in the final. Stories like this are very rare at 1000 events.'
      ],
      history: [
        'The Qizhong Tennis Center opened in 2005 and hosted the men\'s year-end finals (Masters Cup) from 2005 to 2008.',
        'Since 2009 it has held an ATP Masters event.',
        'Not held from 2020 to 2022, it returned in 2023, extended to nearly two weeks.'
      ],
      src: ['atp']
    },
    {
      id: 'davis-cup', name: 'Davis Cup', short: 'Davis Cup', en: 'Davis Cup', kind: 'team', surface: 'mixed', m: '11', month: 'In stages through the year; Finals week in late November',
      city: 'Finals week in Bologna, Italy, 2025–2027', venue: 'Varies by stage', since: '1900',
      intro: 'The men\'s national team competition, run by the ITF and often called the "World Cup of Tennis". Players compete not for themselves but for their country.',
      traditions: [
        'The first tie was USA against the British Isles in Boston in 1900. The trophy was donated by American player Dwight Davis, whose name the competition carries.',
        'Fans may drum, sing and cheer all match long; it feels almost like a football match.',
        'The captain (coach) sits courtside and can coach players at changeovers.'
      ],
      watchTips: [
        'In Finals week each tie is two singles and one doubles, and the first team to win two matches advances. The doubles is often the decider.',
        'Lower-ranked players often play above themselves for their country, so there are more upsets than on the tour.',
        'The playing order and scoring of team ties are used in amateur matches too; see [Team matches: lineups and scoring](#a-compete-team-match).'
      ],
      history: [
        'The USA has won the most titles.',
        'Ties used to be played home and away, best of five sets, over three days; since 2019 there is a Finals stage held in one place.',
        'Finals week was held in Málaga, Spain, from 2022 to 2024, and Nadal retired there in 2024.',
        'Italy won back-to-back titles in 2023 and 2024.'
      ],
      src: ['davis', 'itf']
    },
    {
      id: 'bjk-cup', name: 'Billie Jean King Cup', short: 'Billie Jean King Cup', en: 'Billie Jean King Cup', kind: 'team', surface: 'mixed', m: '9', month: 'In stages through the year, Finals in autumn',
      city: 'Finals in Shenzhen, China, from 2025', venue: 'Varies by stage', since: '1963',
      intro: 'The women\'s national team competition, the counterpart of the Davis Cup. Formerly the Fed Cup, it was renamed in 2020 after American great Billie Jean King.',
      traditions: [
        'Billie Jean King was on the first winning team and later spent years pushing for professional women\'s tennis and equal pay.',
        'As in the Davis Cup, fans cheer throughout and the captain coaches from courtside.'
      ],
      watchTips: [
        'The Finals have been held in Shenzhen since 2025, a chance for fans in China to watch women\'s national teams live.',
        'Each tie is two singles and one doubles, so you can watch a whole round in one afternoon.',
        'To find out who Billie Jean King is and why the US Open venue is also named after her, read [A short history of tennis: from the palm to electronic line calling](#a-culture-history).'
      ],
      history: [
        'Founded in 1963 to mark the 50th anniversary of the ITF, it was then called the Federation Cup.',
        'The USA has won the most titles.',
        'Italy won back-to-back titles in 2024 and 2025.'
      ],
      src: ['bjk', 'itf']
    },
    {
      id: 'olympics', name: 'Olympic tennis', short: 'Olympics', en: 'Olympic Tennis', kind: 'team', surface: 'mixed', m: '7–8', month: 'Every four years, in summer',
      city: 'In the Olympic host city', venue: '2024 at Roland-Garros in Paris; 2028 in Los Angeles', since: '1896 (returned in 1988)',
      intro: 'Held every four years, with players representing their countries. There is no prize money and currently no ranking points, but the gold medal means more and more to players.',
      traditions: [
        'There are five events: men\'s and women\'s singles, men\'s and women\'s doubles, and mixed doubles.',
        'The two losing semifinalists play another match for bronze, something you find almost only at the Olympics in tennis.',
        'Winning all four Grand Slams plus Olympic gold in one year is called the "Golden Slam"; only Graf has done it, in 1988.',
        'Players who have won all four Grand Slams and Olympic singles gold in their career: Graf, Agassi, Nadal, Serena Williams and Djokovic.'
      ],
      watchTips: [
        'Matches are best of three sets on a packed schedule lasting just over a week, so recovery is key.',
        'The surface depends on the host city: clay in Paris 2024, and expected to be hard court in Los Angeles 2028.',
        'Top players play mixed doubles only at a few events such as the Olympics and Grand Slams, so it is well worth watching.'
      ],
      history: [
        'Tennis was part of the first modern Olympics in 1896, dropped out after 1924 and became a full medal sport again at the 1988 Seoul Games.',
        'At the 2004 Athens Olympics, Li Ting and Sun Tiantian won women\'s doubles gold, China\'s first Olympic gold in tennis.',
        'At the 2008 Beijing Olympics, Zheng Jie and Yan Zi won women\'s doubles bronze, and Li Na reached the singles semifinals.',
        'At the 2024 Paris Olympics, Zheng Qinwen won women\'s singles gold, and Zhang Zhizhen and Wang Xinyu took mixed doubles silver.'
      ],
      src: ['oly', 'itf']
    },
    {
      id: 'united-cup', name: 'United Cup', short: 'United Cup', en: 'United Cup', kind: 'team', surface: 'hard', m: '1', month: 'Late December to early January',
      city: 'Perth and Sydney, Australia', venue: 'Arenas in the host cities', since: '2023',
      intro: 'A mixed national team competition and the first event of the new season. Men and women play on the same team and also earn ranking points for their own tours.',
      traditions: [
        'Each tie is one men\'s singles, one women\'s singles and one mixed doubles.',
        'Teammates cheer together from the team bench, and you see players who normally go their own way on tour coaching each other.'
      ],
      watchTips: [
        'It is the warm-up for the Australian Open and an early look at players\' form after the off-season.',
        'The mixed doubles often decides the tie, and top singles players play it themselves.',
        'As with the Australian Open, the times suit viewers in China, who can watch during the day.'
      ],
      history: [
        'First held in 2023, organized jointly by the ATP, the WTA and Tennis Australia.',
        'It replaced the ATP Cup, the earlier men\'s team event.'
      ],
      src: ['united', 'atp', 'wta']
    },
    {
      id: 'laver-cup', name: 'Laver Cup', short: 'Laver Cup', en: 'Laver Cup', kind: 'team', surface: 'indoor', m: '9', month: 'Late September, three days',
      city: 'Alternates between cities in Europe and the rest of the world', venue: 'Indoor arena, black court', since: '2017',
      intro: 'An exhibition-style men\'s team event, Team Europe against Team World, named after Rod Laver. Three days on a black court where usual rivals become teammates.',
      traditions: [
        'Six players per team. A win is worth 1 point on day one, 2 on day two and 3 on day three, and the first team to 13 points wins, so the suspense usually lasts to the final day.',
        'Matches are best of three sets, with a 10-point tiebreak in place of the third set.',
        'Teammates and captains sit on courtside sofas and gather round with advice at changeovers, and the broadcast picks up what they say.'
      ],
      watchTips: [
        'It is the best chance to hear how top players analyze opponents and advise teammates.',
        'In London in 2022, Federer partnered Nadal in doubles here in the last match of his career.',
        'It carries no ranking points and is more like a high-level all-star event, good for relaxed viewing.'
      ],
      history: [
        'The first edition was held in Prague in 2017.',
        'Federer\'s team helped found it.',
        'The first captains were Borg (Europe) and McEnroe (World); Noah and Agassi took over from 2025.'
      ],
      src: ['laver']
    }
  ];

  /* 一年赛季时间线 */
  var season = [
    { m: '1', t: 'Australian hard courts', d: 'The United Cup opens the year, then the Australian Open.', ev: ['united-cup', 'ao'], s: 'hard' },
    { m: '2', t: 'Middle East and indoors', d: 'Events in Doha, Dubai and elsewhere.', ev: [], s: 'hard' },
    { m: '3', t: 'Sunshine Double', d: 'Indian Wells and Miami, two 1000 events back to back.', ev: ['masters-1000'], s: 'hard' },
    { m: '4–5', t: 'Clay season', d: 'Monte Carlo, Madrid, Rome and on to Paris.', ev: ['masters-1000'], s: 'clay' },
    { m: '5–6', t: 'French Open', d: 'The end of the clay season.', ev: ['rg'], s: 'clay' },
    { m: '6–7', t: 'Grass season and Wimbledon', d: 'Only four or five weeks, the shortest phase of the year.', ev: ['wimbledon'], s: 'grass' },
    { m: '8', t: 'North American hard courts', d: 'Canada and Cincinnati, the warm-up for the US Open.', ev: ['masters-1000'], s: 'hard' },
    { m: '8–9', t: 'US Open', d: 'The last Grand Slam.', ev: ['uso'], s: 'hard' },
    { m: '9–10', t: 'China swing', d: 'After the Laver Cup the tour comes to Beijing, Shanghai and Wuhan.', ev: ['laver-cup', 'china-swing', 'china-open', 'shanghai-masters'], s: 'hard' },
    { m: '11', t: 'Season finale', d: 'The men\'s and women\'s year-end finals, then Davis Cup Finals week.', ev: ['wta-finals', 'atp-finals', 'davis-cup'], s: 'hard' },
    { m: '12', t: 'Off-season', d: 'Players rest, work on fitness and change equipment.', ev: [], s: 'mixed' }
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
    return '<div class="section-title"><h2>World rankings</h2><span class="st-rank-date">Ranking date ' + esc(R.asOf) + ' · ' + esc(R.checked) + ' (checked)</span></div>' +
      '<div class="st-ranks">' + col('ATP men\'s singles', R.atp) + col('WTA women\'s singles', R.wta) + '</div>' +
      '<p class="fine st-rank-note">' + esc(R.note || '') + ' Rankings are updated every Monday; this is a snapshot from the day we checked. The numbers are points. The official lists on atptour.com and wtatennis.com are authoritative.</p>';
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
    return '<p class="st-note">Player and tournament information checked up to 2026. Rankings and current records change quickly, so they are not listed here.</p>';
  }
  function sources(keys, c) {
    var li = (keys || []).map(function (k) {
      var s = SRC[k]; if (!s) return '';
      return '<li><a href="' + c.esc(s[1]) + '" target="_blank" rel="noopener noreferrer">' + c.esc(s[0]) + '</a></li>';
    }).join('');
    return li ? '<section class="st-sec st-src"><h2>Sources</h2><ul>' + li + '</ul></section>' : '';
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
      '<span class="st-ev-m" aria-hidden="true"><span class="num">' + c.esc(e.m) + '</span><i>mo.</i></span>' +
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
        '<span class="st-season-m"><span class="num">' + c.esc(x.m) + '</span><i>mo.</i></span>' +
        '<b>' + c.esc(x.t) + '</b>' +
        '<p>' + c.esc(x.d) + '</p>' +
        (links ? '<span class="st-season-ev">' + links + '</span>' : '') +
        '</li>';
    }).join('') + '</ol>';

    var pGrid = '<div class="st-grid">' + players.map(function (p) { return playerCard(p, c); }).join('') + '</div>';
    var eGrid = '<div class="st-evs">' + events.map(function (e) { return eventCard(e, c); }).join('') + '</div>';

    var seasonLink = c.articleOk('culture-slams-season') ? '<a href="#a-culture-slams-season">The four Grand Slams and the season</a>' : '';

    return '<div class="wrap st-page">' +
      '<header class="st-hero">' +
      '<p class="st-kicker">Watching tennis</p>' +
      '<h1 class="h-display">Stars and tournaments</h1>' +
      '<p class="lede">' + players.length + ' players,&nbsp;' + events.length + ' tournaments. For every player we explain what club players can learn from them, with links to the matching lessons on this site.</p>' +
      '</header>' +

      rankBlock(escFallback) +
      '<div class="section-title"><h2>How the season runs</h2>' + seasonLink + '</div>' +
      '<p class="st-sub">Pro tennis runs from January to November and follows the surfaces: hard, clay, grass, then hard again. The four Grand Slams are the four high points. The color bar shows the surface: <span class="st-key st-s-hard">Hard</span><span class="st-key st-s-clay">Clay</span><span class="st-key st-s-grass">Grass</span></p>' +
      seasonHtml +

      '<div class="section-title" id="st-players"><h2>Stars</h2></div>' +
      '<p class="st-sub">Open a player to see their playing style, signature shots, matches worth looking up and what you can learn.</p>' +
      filterBlock('pf', 'Filter players by group', [
        ['all', 'All', players.length],
        ['legend', 'Legends', count(players, 'group', 'legend')],
        ['active', 'Active', count(players, 'group', 'active')],
        ['china', 'China', count(players, 'group', 'china')]
      ], pf, pGrid, c) +

      '<div class="section-title" id="st-events"><h2>Tournaments</h2></div>' +
      '<p class="st-sub">The number on the left is the month it is held; the color shows the surface.</p>' +
      filterBlock('ef', 'Filter tournaments by type', [
        ['all', 'All', events.length],
        ['slam', 'Grand Slam', count(events, 'kind', 'slam')],
        ['tour', 'Finals and Masters', count(events, 'kind', 'tour')],
        ['team', 'Team and Olympics', count(events, 'kind', 'team')]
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
    return '<nav class="st-pager" aria-label="Previous and next">' +
      (prev ? '<a class="st-prev" href="#' + prefix + c.esc(prev.id) + '"><span>Previous</span><b>' + c.esc(prev.short || prev.name) + '</b></a>' : '<span></span>') +
      (next ? '<a class="st-next" href="#' + prefix + c.esc(next.id) + '"><span>Next</span><b>' + c.esc(next.short || next.name) + '</b></a>' : '<span></span>') +
      '</nav>';
  }
  function back(c) {
    return '<a class="back" href="#stars">' + c.backIcon() + 'Stars and tournaments</a>';
  }

  function renderStar(p, c) {
    var sib = siblings(players, p, 'group');
    var watch = p.watch.map(function (w) {
      return '<li><span class="st-w-y num">' + c.esc(w.y) + '</span>' +
        '<span class="st-w-b"><b>' + c.esc(w.e) + '</b><span class="st-w-vs">vs. ' + c.esc(w.vs) + '</span>' +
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
      (function () { var ph = (window.TN_STAR_PHOTOS || {})[p.id]; return ph ? '<p class="st-credit">Photo:&nbsp;' + c.esc(ph.by) + ', ' + c.esc(ph.lic) + '，<a href="' + c.esc(ph.page) + '" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a></p>' : '' })() +
      '<p class="lede">' + c.esc(p.tagline) + '</p>' +
      '<dl class="facts st-facts">' +
      '<div><dt>Represents</dt><dd>' + c.esc(p.country) + '</dd></div>' +
      '<div><dt>Born</dt><dd><span class="num">' + c.esc(p.born) + '</span></dd></div>' +
      '<div><dt>Plays</dt><dd>' + c.esc(p.plays) + '</dd></div>' +
      '<div><dt>Signature shots</dt><dd>' + c.esc(p.signature) + '</dd></div>' +
      '</dl>' +
      '<section class="st-sec"><h2>Playing style</h2><p>' + c.esc(p.style) + '</p></section>' +
      '<section class="st-sec st-learn"><h2>What you can learn</h2>' + list(p.learn, c) + '</section>' +
      '<section class="st-sec"><h2>Career</h2>' + list(p.career, c, 'st-ticks') + '</section>' +
      '<section class="st-sec"><h2>Worth watching</h2><ul class="st-watch">' + watch + '</ul>' +
      (c.articleOk('learn-watch-video') ? '<p class="st-hint">There is a method to learning from matches: see <a href="#a-learn-watch-video">Learning from video: how to watch so it helps</a>.</p>' : '') +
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
      '<span class="st-ev-m st-ev-m-lg" aria-hidden="true"><span class="num">' + c.esc(e.m) + '</span><i>mo.</i></span>' +
      '<div class="st-head-t">' +
      '<p class="st-kicker">' + c.esc(KINDS[e.kind]) + '</p>' +
      '<h1 class="h-display">' + c.esc(e.name) + '</h1>' +
      '<p class="st-en">' + c.esc(e.en) + '</p>' +
      '</div></header>' +
      '<p class="lede">' + c.esc(e.intro) + '</p>' +
      '<dl class="facts st-facts">' +
      '<div><dt>Surface</dt><dd><span class="st-dot st-s-' + s.cls + '"></span>' + c.esc(s.name) + '</dd></div>' +
      '<div><dt>When</dt><dd>' + c.esc(e.month) + '</dd></div>' +
      '<div><dt>Since</dt><dd>' + c.esc(e.since) + '</dd></div>' +
      '<div><dt>City</dt><dd>' + c.esc(e.city) + '</dd></div>' +
      '<div><dt>Venue</dt><dd>' + c.esc(e.venue) + '</dd></div>' +
      '</dl>' +
      '<section class="st-sec"><h2>Traditions and features</h2>' + list(e.traditions, c) + '</section>' +
      '<section class="st-sec st-learn"><h2>How to watch as a fan</h2>' + list(e.watchTips, c) + '</section>' +
      '<section class="st-sec"><h2>History</h2>' + list(e.history, c, 'st-ticks') + '</section>' +
      sources(e.src, c) +
      pager(events[i - 1] || null, events[i + 1] || null, 'event-', c) +
      note() +
      '</article></div>';
  }

  function notFound(c, what) {
    return '<div class="wrap st-page"><article class="read st-detail">' + back(c) +
      '<h1 class="h-display">Not found:&nbsp;' + what + '</h1>' +
      '<p class="lede">The link may be wrong. Go back to <a href="#stars">Stars and tournaments</a> and try again.</p></article></div>';
  }

  function render(route, ctx) {
    var c = makeCtx(ctx);
    route = route || { name: 'stars' };
    if (route.name === 'star') {
      var p = byId(players, route.id);
      return p ? renderStar(p, c) : notFound(c, 'player');
    }
    if (route.name === 'event') {
      var e = byId(events, route.id);
      return e ? renderEvent(e, c) : notFound(c, 'tournament');
    }
    return renderOverview(route, c);
  }

  window.TN_STARS = { players: players, events: events, season: season, groups: GROUPS, kinds: KINDS, render: render };
})();
