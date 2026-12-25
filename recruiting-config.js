// Paper Diamond: every number that balances recruiting, in one place.
// Change a number, save the file next to index.html, and open the game again. A number that is missing or not a number is ignored.
window.RECRUITING = {
  // What a school can spend each week, on scouting and on recruits together. Nothing carries over
  pool: {
    start: 5000,          // every school gets at least this
    prestige: 4000,       // the biggest program gets this much on top, smaller ones a share of it
    perGoal: 100,         // extra each week next year, for each goal met this year (big postseason goals count twice)
  },
  spend: {
    weeklyCap: 1000,      // the most one recruit can get in a week
    tap: 100,             // what one tap on + or - moves
    slide: 50,            // the slider's smallest step
    board: 25,            // targets on your board
  },
  // Points a recruit needs from one school before he commits, by stars. "spread" makes some easier and some harder
  goal: { star2: 19000, star3: 25000, star4: 31000, star5: 34500, spread: 0.4 },
  // Interest before anybody spends a point: up to this much, depending on the fit
  firstLook: 900,
  // Weekly bonus for an A+ in his first, second and third priority, when you spend the full weekly cap on him. Lower grades and less spending get a share
  priority: { first: 650, second: 420, third: 250 },
  // Stars listen less to a smaller program. "gap" is how many prestige points short of what he expects cuts your points to nothing, "floor" is as bad as it gets.
  // Every recruit cares a different amount, from "least" to "most"
  bigProgram: { gap: 310, floor: 0.4, least: 0, most: 1 },
  // Every recruit a school has signed this year, past the "free" ones, takes this share off its points with everybody else
  crowd: { free: 2, perCommit: 0.08 },
  offer: { points: 900, perSpot: 4 },                    // one-time boost, and how many offers can be out for each open spot
  visit: { points: 900, win: 1.6, lose: 0.4, perWeek: 3 }, // one per recruit. Win the weekend and it is worth more, lose it and less
  weekend: { perWin: 0.05 },                             // every weekend win adds this share to all your points that week, every loss takes it away
  scout: { cost1: 100, cost2: 200, cost3: 300, share: 0.25 }, // narrows his overall, then shows his ratings, then his potential and whether his stars are right. "share" is the most of a week's points it can use
  // Some recruits are better or worse than their stars. "up" and "down" are rating points
  surprise: { better: 0.08, worse: 0.08, up: 11, down: 10 },
  // Your assistants, when Staff is on. Good, but you can do better: they stop short of the full cap, and are slow to set up visits
  staff: { effort: 0.9, visit: 0.2 },
  // How the other schools behave. They follow every rule above
  cpu: {
    effort: 1,         // share of their points they use
    board: 9,             // recruits each one follows
    perSpot: 1.7,         // recruits they go hard after for each open spot
    suitors2: 3, suitors3: 4, suitors4: 6, suitors5: 8,  // schools after one recruit, by stars
    judge: 9,             // how well they tell a race they can win from one they cannot. 0 is blind
    low: 0.85,            // the least they put on somebody they are after, as a share of the cap. When you lead, the closest ones go to the full cap
    react: 1.8,           // how much higher he moves on their list when you take the lead
    reactors: 2,          // how many of the closest schools answer when you take the lead
    visitFrom: 0.5,       // they save their visit until they are this far along to his goal, unless you take the lead
    visit: 0.25,          // chance a week that they use their visit, when chasing another school, and when you just took the lead:
    visitChase: 0.5,
    visitLead: 0.9,
    quit: 0.6,            // chance a week they give up on a recruit they are about to lose
    quitAt: 0.85,         // "about to lose": on pace for less than this share of the leader's points
    starSpread: 70,       // higher means small schools try for stars more often
  },
};
