# Paper Diamond

## The app

Play it in a browser, or put it on your home screen: on an iPhone open it in Safari and tap Share, then Add to Home Screen. On Android use the Chrome menu, then Add to Home screen.

- `index.html` is the whole game, lettering included. `manifest.webmanifest` and `icons/` give it a name and an icon, and `sw.js` keeps a copy on the phone so it opens with no internet. To update the game, replace `index.html`. Phones pick it up the next time they open it.
- Seasons are saved on the phone they are played on. **Back up season** on the first screen makes a file or a block of text (`packS()`), and **Restore season** brings it back (`unpackS()`). `node tests/z-app.js` checks both, and playing offline.

A top-down baseball game drawn in pencil on notebook paper. The whole game is `index.html`: no build step, open it in a browser.

## How the file is laid out

Top to bottom in the script: utilities, tuning, canvas and camera, field shapes, pencil textures, sketch boxes for the DOM, audio (`SFX`), game state (`G`), ball physics, pitching and contact, live play, game flow, UI, `update`/`updateFX`, drawing (crowd, paper dolls), the frame loop, input, then season mode (players, draft, sim, dynasty, trophy case, save/load, clubhouse tabs).

- `G` is the game on the field, `P` the current pitch, `L` the live play, `S` the saved season.
- Game logic reads `p.r`. Ratings are kept in `p.base`. To change them, change `p.base`, then call `rate(p)`.
- New UI uses the sketch boxes: `class="sk"` plus `sketch()`/`sketchAll()`.

## Saves

localStorage key `pd-season-v1`, plus the Claude database when it is available. `loadLocal()` and `initDB()` accept `S.v` 1 or 2 and both call `upgrade()`, which calls `migrate()`. Any new field has to be filled in there.

Main fields added in v2: `S.year`, `S.history` (one entry per season), `S.retired`, `S.recs` (franchise single-season records), `S.off` (offseason progress), and per player `age`, `c`/`cp` (career batting/pitching) and `hist` (last 8 seasons).

## Potential and classes (college)

There is no equipment: a player is his ratings. `upgrade()` turns what players wore in older saves into ratings, so nobody drops.

`p.cap` is a player's potential, the overall he can reach by his senior year (`rollCap()`). Each offseason `colGrow()` closes part of the gap, faster for players who played and for well-coached teams, and never past it. `p.yr` is his class, 1 to 4 (FR, SO, JR, SR). `colLeave()` removes every senior after the season, and good enough juniors may be drafted.

## Big hits

Hit-stop, shake and slow motion are timed in real seconds in `frame()`. Slow motion is a separate factor (`slowF()`) multiplied with `timeScale`, so whatever `PD.setScale` set is untouched. All three are off under `prefers-reduced-motion`. `setMood(mood, seconds)` drives the crowd, `announce(event)` the calls (`CALLS` holds the lines), and `showDistance()` the home run lettering. "GONE!" and friends replace the old "Home run!" stamp at the moment the ball leaves; the stamp still shows when the play ends.

## Dynasty

After the final, "Next season" runs `startOffseason()`, then `offNext()` steps through `awards → growth → retire → moves → draft → ready`, and `newYear()` starts the next season. Each step is computed once and saved, so a reload picks up where you were. The rookie draft shares the draft screen (`S.draft.rk`); `onClock()` says whose pick it is.

Choices the spec left open:
- Awards ask for 2 at-bats per team game, but 1 in 3-inning seasons, where nobody bats twice a game.
- To keep the save small, the free-agent pool is trimmed each year to the best 22 hitters and 8 pitchers aged 30 or younger. The latest 40 retirees from other teams are kept; yours are kept for good.
- League ratings rise from about 60 to about 80 over the first ten years, then level off.

## College (the season mode)

New seasons are college, started by `newCollege(diff)` then `startCollege(conference, school)`. It runs on the big-moments engine below. `S.col` is 2 for real schools and 1 for saves from the first version (32 made-up schools, `CF1`); both keep working, and so do pro saves (7 or 162 games).

- **League.** `CF3`: all 308 Division I schools in their 30 conferences for 2027, best program first, each with short name, two colors and a mascot picture; `pr` is the prestige of the top and bottom school. `colSched2()` builds 54 games in 18 weekends: 8 out of conference, 10 in it. `setSites()` then picks who hosts: conference weekends split evenly, and outside the conference the bigger program (`pr`) hosts 9 times in 10 (`SMALL` is the other tenth). In a conference with an odd number of teams, the one sitting out plays another conference's odd team out. `CF2` only names the ten conferences of older saves, which play on as they were until `joinD1()` brings in everyone before their next season.
- **Sizes.** `TIER` holds the eight program sizes.
- **Schools change.** `eras()` runs every offseason. About 18 schools a year start a rise or a slide (`t.era`: years left, points a year, reason) that lasts 5 to 10 years. `ERA` holds the settings. `t.pr0` is the school's usual level, which slowly moves with it, and `t.p1` is where it started. `prQ()` keeps the number of big and small schools steady. `upS()` gives a school that outgrew its conference tougher games outside it. History, Country shows titles, climbs and falls. Your own program never gets an era: it moves only on results.
- **Logos.** `mkBadge()` draws a pencil badge in the school's colors around its mascot. They are doodles, not the schools' real marks. `logo()` puts one in a list and `fillLogos()` draws them a few at a time.
- **Team pages.** `vTeam()` shows any school's overall and roster, `vTeams()` lists them. Any element with `data-act="team"` and a team id opens one.
- **Saves.** `zip()` and `unzip()` store players and results as short lists, about half the size, so the whole country fits in browser storage.
- **Jerseys.** `UNI` holds the two schools' colors during a game, `mkUni()` picks readable letters and `uniSync()` puts the visitors in white when the colors look alike. `jersey()`, `sleeve()` and `jLetter()` draw them. In college the thin body types get a torso (builds 5 and 6) so the jersey shows.
- **Top 25.** `takePoll()` runs after each weekend, the conference tournaments and the final game. A rating is the team's overall (`teamOvr()`: lineup 55%, starters 30%, bullpen 15%) plus results. The overall is everything in the preseason and fades with each game (`POLLT`). A win is worth 0 to 2.7 by how good the opponent is, on a curve, so good wins stand out. A loss costs 0.3 to 1.4, and a losing record costs extra. `POLLK` sets how much results count. `S.poll` keeps the order, the ratings and last poll's order; `vRank()` is the tab. The poll picks and seeds the national field.
- **Recruiting.** `S.rc` holds 536 recruits. Each school has one pool of points a week (`poolOf()`: 5,000 plus more for prestige, plus or minus what last season earned) for its recruits. Everyone starts at 0. Each week a school earns points on a recruit by itself, for its grade in each of his three priorities (`r.pw`, `gradeOf()`), and what it spends goes on top (`wkPts()`). Each recruit has his own number (`r.goal`). At that number a school with roster room can offer him, and he signs with the first that does (`isReady()`, `doOffer()`). The others offer the weekend after they get there (`recWeek()`), so you always have a week to go first. Anyone left picks the leader on signing day (`colSign()`), and you only count if he is on your board. What you give a recruit (`r.a`) carries over every week. Spent points always count in full. Only the background points (`bgOf()`) change: fewer with stars at a small program (`reachOf()`), fewer as a class fills up (`crowdOf()`), more after a winning weekend.
- **Recruiting numbers.** Every balance number is in `recruiting-config.js`, with a comment on each. Change one, save, and reload. The game has its own copy inside, so `index.html` still works alone: if the file is missing or broken, the copy is used. If you change the file for good, change the copy between `/*CONFIG*/` and `/*END*/` too (`r-recruit.js` checks they match).
- **Rivals.** `cpuPlan()` runs all 307 other schools by the same rules: same pool, cap and roster room. They go after what they need, and give up on lost ones. When you lead, the two closest schools go to the full cap.
- **What he cares about.** Seven priorities: playing time, prestige, close to home (`near()`, regions in `REG`), coaching (player development), winning (last season, saved as `t.ly`), conference, and ballpark. `node tests/l-pull.js` checks them.
- **Lineup taps.** Names and ratings lines in `vLineup()` open the player page (`data-act="pl"`), and `nextCard()` shows conference records in parentheses. `node tests/m-lineup.js` checks both.
- **Choose your moments.** `MOM` lists every kind of big moment, each with its own switch and test. `S.mo` holds which are on, and `pd-moms` keeps the last choice for new careers. `momentOf(g, side)` returns the card title for the first one that fits, `moCtx(g)` is the situation it looks at, and `vMoms()` is the screen. Only the biggest, Normal and Lots are quick picks that flip the switches (the list of presets in each row). To add a kind, add a row. `node tests/x-moments.js` checks it.
- **Every school ranked.** The Top 25 tab has a second button, All 308 (`rkAll`), and Find my school scrolls to yours. `node tests/w-all-ranks.js` checks it.
- **Record in the poll.** `POLLR` is what a team's plain won-lost record adds to its Top 25 rating, on top of who it beat (`POLLK`). It is set so a 43-8 team from a smaller conference lands right around #25. Polls saved under an older setting are redone on load.
- **Conference tournaments.** Every round is best of 3 (`NEEDW.ct`).
- **Safe!** `raceCheck()` writes "Safe!" over the base when one of your runners beats a throw there. It is words only, and stays quiet for the other team's runners.
- **Late throws.** `lateThrow()` makes a fielder throw to the base even when the runner should beat it (`LATE`: how often for infielders and outfielders, `LATE_BY`: how late).
- **Line drives.** `LINERS` turns some lazy flies and weak grounders into liners, `GAPS` steers liners between fielders.
- **Ballparks.** `PARKS` has five sizes, from a little field with trees to a double-deck stadium. `parkFor(pr)` picks the starting size from the program rating. You play in your own park, and in the stadium at the College World Series. Only the look changes: `fenceR` is the same everywhere. `node tests/p-parks.js` checks it.
- **Every park is its own.** `lookOf(team, size)` picks a look from the school's name, so it never changes: seating layout (`LAYOUT`), seat colors, wall, scoreboard, grass cut (`MOW`), clay and flags. `SCENE` lists the schools with palms, cactus, hills, a skyline or farmland behind the fence; the rest go by region. The College World Series has its own neutral park.
- **Ballparks grow and shrink.** Each school has `fac` (how good its park is) and `pl` (its size). `growParks` moves them every offseason toward the program rating, plus a push for that season's results. Recruits who care about the ballpark look at `parkPull`: bigger is better, a park that just moved up helps for two years, one that just dropped hurts. The two smallest sizes have chain-link fences. `node tests/q-growth.js` checks it.
- **Real ballparks.** `REALP` has the real park name and seat count for all 308 schools, taken from Wikipedia's list of Division I ballparks (text there is CC BY-SA). `seatsAt` starts at the real number and moves with the program. `SIG` lists 75 schools whose park has something from the real one, like a tall wall, a grass bank, water, a train or a skyline. Looks only: the fences and the way the ball plays are the same everywhere, and the feature stays as the park grows or shrinks. To add a school, add a line with its letters, `say` (the caption) and any of the parts explained above the list. `SIGP` draws the pieces. Georgetown (`GTWN`) and UC Riverside (`UCR`) were drawn from photos and have parts no other school has: the Metro on its bridge (`via`, `drawVia`), the Box Springs Mountains (`mt`), painted fence padding with banners or the player mural (`rib`), their own seat colors, seating shape and scoreboards. `parkPic(team)` makes the picture on the team pages, and `startLook()` opens each game on the ballpark. The details come from school sites, ballpark guides and Wikipedia and are drawn loosely, not to scale. `node tests/s-realparks.js` checks it.
- **Recruiting screen.** *Board* holds up to 25 targets, *Find* lists everyone. Filters open with *Filter*, and staff, class rank and help sit under *More* at the bottom. `recRow()` is one row and `recMore()` the panel that opens under it. `autoFill()` spends what is left on recruits you are on pace for at positions you need, and *Undo* puts it back. `autoRec()` is the staff (`S.ra`), who do it all for you but not as well. `S.rr` is the weekly recap. There is no scouting: `seenR()` gives a range of letter grades for his overall, each rating and his potential. It always holds the truth, never changes and never shows the number. On the 20 to 80 scale, A+ is 70 and up, A 60, B 50, C 40 and D 30. `node tests/r-recruit.js` checks all of it.
- **Where hits go.** `SPRAY` is how far a well timed ball wanders, `lane()` picks an open lane and wobbles it, and `spice()` has eight shapes: ropes, gap shots, deep drives, hard grounders, grounders on the line, slow rollers, bloops and flares. Live play only.
- **Triples and gap shots.** In live at-bats only, `ALLEY` (by level) sends some good contact between the outfielders or down the line. Simmed games never use it. `node tests/o-triples.js` checks it.
- **Pitching.** In a full game a card before each of the other team's halves asks whether to pitch it (`halfCard()`). In big moments `jam(g)` calls you out for tight spots, about once every two games. `sc.dfn` is 1 while you pitch: the other team then takes the batter's side of everything and `cpuRun()` runs their bases. `repOf(p)` gives every pitcher the same two to four pitches each time, worked out from his name, and the star is his best. `throwPitch(i, x, z)` throws it, and CTL sets how far it misses. `cpuPlan()` is the hitter: `sitOn(i)` is how sure he is that a pitch is coming, `hotSpot(p)` is where he hits best. `tiredOf(s)` takes speed, movement and aim from a pitcher who stays in too long, theirs too. `HIT` and `RUNNER` are the dials. The on/off switch is on the Choose your moments screen and is kept in `pd-pitch`. Quick games and old pro saves are bat only.
- **Streaks, injuries and breakouts.** `heat(p)` is worked out from the player, year and week, so nothing is saved. Hot or cold moves his ratings by `HEAT`. `weekTick()` hands out injuries (`HURT`) and freshman breakouts (`BREAK`) after each round. A hurt player leaves the lineup and comes back to his spot when he is healthy.
- **Transfer portal.** Two parts: `colPortal()` gives you 20 hours (`PHRS`) for your own players who might leave and for players to chase, `portalGo()` settles it and shows who went where. `KEEP` sets how many of yours think about leaving and how easily they stay. After that you can still sign anyone left over.
- **Draft follow-up.** `proNew()` gives a drafted player a round, pick and club, and `proYear()` moves him along each year. `proFix()` fills in players drafted in older saves.
- **Weather.** `wxFor()` picks day, evening or night and the wind for each game. `airStep()` pushes the ball in live play only, and `GUST.k` is how much. `drawSky()` does the light. The two smallest parks have no lights, so no night games there. `node tests/u-five.js` checks all five of these.
- **Names.** `FIRST` and `LAST` hold about 390 first and 770 last names. Last names stay at 9 letters or less so they fit. `node tests/n-tweaks.js` checks all of these.
- **Recruiting filters.** Position (or just your needs), stars, interest and side, and a sort order. They stack.
- **Overalls.** `ovrB()` draws the circle by a player's name and `rLine()` puts all of his ratings on one line (`.ats`). Every player rating uses one color scale, `RCOL`: dark green 70 or better, green 60, yellow 50, orange 40, red below. `node tests/k-colors.js` checks it.
- **Lefties.** `isL(p)` decides from the player's name, so old saves have them too. `batSide()` and `pitSide()` return -1 for a lefty and flip the pitch, the swing and the direction of the hit. `mirror()` draws him on the other side of the plate. Simmed games take no account of it.
- **Cutoff man.** `setCut()` sends a free infielder out between an outfielder with the ball and the base that matters (`cutBase()`), and `throwCut()` gets it to him. He then throws on or holds it. Outfield arm speed is `ROLE.OF.arm`, and `HOME_TR` is how much quicker an outfielder lets go when a runner is trying to score. `node tests/i-cutoff.js` checks it.
- **Liners up the middle.** When one of your line drives is headed into the shortstop's or second baseman's glove, `CLEAR` is how often (by level) it goes just over or past him instead. Lower it for more catches. The other team's hitters and simulated games are not affected.
- **Hit variety.** `HOT` is how late infielders get going on hard grounders, by level, and `SKIP` how much speed a ball keeps when it bounces in the infield. Raise either for more balls through the infield. `spice()` turns some good swings into ropes, gappers, bloops and hard grounders (`SPICE` is how often). `hitKind()` names the hit. `node tests/j-variety.js` prints the mix.
- **Player rows.** `who()` keeps the name, the details and the stats on a line each. `clS()` is the colored class tag: green freshman, blue sophomore, orange junior, purple senior.
- **Talent gap.** `talT(prestige)` is how good a school's ordinary players are, `TALK` sets how far apart strong and weak programs sit, and `STT` is how good two to five star recruits are on arrival. In college, `simPA()` also lets ratings count 1.4 times as much. Together they give about 47 wins for the best team and 8 for the worst. `spread()` pulls apart older saves once (`S.sp`).
- **Next year's points.** `goals()` lists what earns or costs points next year (`t.rb`): wins, conference finish, how the conference did, and the postseason. Every school follows the same rules. `colLeave()` hands them out.
- **Postseason.** `S.po.rounds`, one step at a time (`addRound`, `colAdvance2`): conference tournaments, 16 double-elimination regionals, best-of-three super regionals, the College World Series (two double-elimination brackets) and best-of-three finals. `vBracket()` draws them. `brAll()` is the one-page bracket with all 64 teams. After the conference finals `S.po.show` (0 to 5) runs the selection show in `vSel()`; `selEnd()` closes it. The field is always the 30 conference champions plus the best 34 others.
- **Offseason.** `COFF`: awards, leaving (graduates, pro draft, next year's points), growth, signing, portal, ready.
- **Walk-ons.** A team never has fewer than 12 hitters (`CH`) and 8 pitchers (`CP`). `fillAll()` fills your empty spots with walk-ons (`p.wo`), who start `WALK[0]` below your usual freshman and can only grow by up to `WALK[1]`.
- **Careers.** `p.hist` has one entry a season: year, school, class and the stat line packed by `encS()`. `careerTable()` shows it, `vPlayer()` is any player's own page (`data-act="pl"`), and `alum()` keeps your players in `S.retired` after they leave. `zip()` leaves out career totals that the seasons add up to.
- **History book.** `vHist()`: seasons, records and alumni. `BKC` lists the records, `S.book` holds the country's best 20 of each, and `t.hy` keeps every school's last 15 seasons.
- **Schedule and road games.** Play, then Schedule (`vSched()`): every game on its own row with the day, opponent, score and your record after it, grouped by weekend, plus the postseason. A link jumps to the next game. On the road (`onRoad()`) you bat first in the host's ballpark (`siteNow()`). Your team is always the second entry of a game `g`; `g.road` flips which half comes first.
- **Clubhouse.** `COLG` groups the screens into five tabs; `colHome()` is the front page. `offerBox()` puts a button there for each recruit on your board who is ready for an offer. `simSoft()` runs a long sim a weekend at a time.

## Big-moments season (162 games)

`S.big` marks a 162-game, nine-inning season; without it a season is the 7-game one, unchanged. "Next season, 162 games" on the last screen of a 7-game year moves an old team over (`startOffseason(1)`).

- **Engine.** `mkGame()` makes a game and `stepPA(g)` plays one trip to the plate, so any game can stop between batters. `paOnce()` holds the at-bat itself and is shared with the 7-game sim (`simHalf`). `settle(g)` ends halves and games, `staffMove()` runs the bullpen, `runIn()` charges runs to whoever put the runner on, `decide()` gives the win, loss and save.
- **Moments.** `bigMoment(g)` for at-bats and `jam(g)` for pitching name the spot you are called up for. See *Choose your moments* above.
- **Handing over.** `loadPA()` puts the sim's state on the field, `bigEndPA()` takes the result back, `bigCont()` sends up the next man or sims ahead. `G.season.full` means play every at-bat.
- **League.** Series of three, 10 hitters and 11 pitchers a team, playoffs best of 5 then best of 7. Your team always bats last.
- **Stats.** The Stats tab reads the season lines in `p.s` and `p.ps`; columns are in `SCOL`. Runs count as earned, so ERA includes runs after errors.
- **Saves** happen after each finished game. Closing the page in the middle of one replays that game.
- `adj:-0.12` in `mkGame()` sets league scoring, about 4.6 runs a game.

## The swing
`swing()` works out timing exactly as before, then passes the same numbers to `swingLook()`, which only picks the picture. Five shapes live in `SWK` (square, pull, jam, roll, oppo), each with a contact and a finish pose, blended by timing and pitch location. `swingPose()` moves feet and hips first, then trunk, then hands and bat, so the bat arrives at `SW.contactAt`. Nothing here feeds back into the hit.

## Speed and view
- `LIVE_SPEED` is the clock for everything after contact: ball, runners and fielders together. Raise it for a faster game; safe/out results do not change. Pitch speed is separate.
- `pitchCam()` sets the view for the at-bat. Upright, the infield fills the width. When a ball is hit, `playView()` works out how much field the play needs, the camera opens to that once and holds until the play ends. It can open further (a wild throw, say) but never closes in mid-play. Fouls keep the at-bat view.

## Body types
`BUILD` holds five shapes (regular, thin, husky, round, strong) and `bodyOf(id)` adds a height. A season player's build is picked from his position, power and speed the first time he is drawn, then saved on him as `p.bd` for good. Husky, round and strong players have a drawn body from neck to hips (`BUILD[..].body` = half widths at shoulders, waist, hips); arms sit behind it. `withBat()` keeps the bat behind a batter's head. Builds are only looks: they never touch ratings. Quick-game hitters use their batting spot, fielders their position.

## Baserunning and defense
- **Momentum** (`moveRunner`): a start from a base is instant. A change of direction brakes, then speeds up again. `r.rev` counts recent turns; each one makes the next slower.
- **What fielders know** (`watchRunners`): a runner's heading `r.sd`, noticed after `DIFF[..].read` seconds. They never see the buttons.
- **Choosing a play** (`bestPlay`): rates every runner by chance of an out and by base, with some misjudgment (`noise`).
- **Rundowns** (`caughtRunner`, `rundownRoles`, `rundown`): the ball chases, a partner closes from the other side, others back up the bases. Tosses can be wild or dropped and tags can miss (`tryTag`).
- **Difficulty** knobs are in `DIFF`: `read`, `think`, `noise`, `tag`, `wild`, `late` (how long they wait before tossing in a rundown; shorter is better).

## Tests

Playwright, through `window.PD`:

```
node tests/a-ratings.js   # potential, classes, one game per tap, saves from the gear days
node tests/b-punch.js     # big hits, both orientations, reduced motion
node tests/c-dynasty.js   # 5 seasons in a row, v1 saves, save size
node tests/smoke.js       # quick game, season game, full season, old saves
```

`tests/v1-*.json` are real saves from the game before these features. Set `SHOTS=<folder>` to choose where screenshots go. `PD.launch(ev, la, phi)` puts a ball in play, handy for forcing a home run: `PD.launch(108, 29)`. `snapshots/` has the game as it was before the work and after each part.
- `d-swing.js` swing shapes, upright and sideways. `d-same-hits.js` proves hit results match the previous version swing for swing.
- `d-runners.js` momentum and manual controls. `d-pickle.js` four kinds of player caught off base, by difficulty and ratings. `d-balance.js` before/after table (no pass/fail).
- `snapshots/C-with-test-hook.html` is the previous version plus one test hook; the `d-` tests compare against it.
- `e-bodies-camera.js` body types are saved and never touch ratings; the upright view follows the ball, then shows every base.
- `f-big.js` the 162-game season: stats that add up, moments and a whole game played live, series, moving an old team over, screens. `PART=a|b|c|d` runs one part.
- `t-schedule.js` who hosts, the schedule tab, and road games.
- `recruit-sim.js` plays whole seasons and prints class ratings by size of school, five stars at small schools and when recruits commit: `node tests/recruit-sim.js 10 4 2 staff` (seasons, conference, school, `staff` or `you`). Use it after changing `recruiting-config.js`.
- `g-college.js` college: schedule, recruiting over several years, live postseason, several years, every screen, older saves. `PART=a|b|c|d` runs one part. `make-col1-saves.js` made the first-version saves it opens.

**Throws.** `ROLE` holds each position's throwing speed (`arm`, ft/s) and glove-to-throw time (`tr`); `TURN1` is the batter's running start past first. **Center field logo.** `MASC` maps a school to a mascot emoji, which `mkLogo()` turns into a one-color stamp with the school's letters (letters alone if the device lacks the picture).

**After a big moment.** `bigCont()` moves on to the next big moment only inside the same game. Once the game ends, `bigOver()` shows the box score and its one button goes to the dashboard. One tap on "Next big moment" is one game: if nothing big comes up, `bigGo()` goes straight to that box score.

**Ratings on screen.** Ratings are stored on a 0-99 scale and shown on the 20 to 80 scouting scale (50 is an average college player) through `r20()` (`r20to()` for changes, `rate20()` for the Top 25). Never print a raw rating.

**Awards.** `awVals()` scores every player's season (runs added, position, league strength), `awRace()` ranks each award, and `colAwards()` hands them out in `startOffseason()`: national awards (`AWD`), All-Americans, conference honors and coach of the year. `S.off.aw` has the full list for the awards step, `history[].aws`/`hon` keeps the winners and your own players' honors, and `p.hon` follows the player. World Series stats collect in `S.po.mx` only until `cwsMop()` picks its best player.
