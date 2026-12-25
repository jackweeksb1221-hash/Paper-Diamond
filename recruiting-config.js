// Paper Diamond: every number that balances recruiting, in one place.
// Change a number, save the file next to index.html, and open the game again. A number that is missing or not a number is ignored.
window.RECRUITING = {
  // What a school can spend each week, on all its recruits together. Nothing carries over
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
  // Where every school starts with a recruit before it spends a point: up to "prestige" for the biggest name, plus "home" if he is from its area, or "region" if he is from its part of the country
  baseline: { prestige: 2500, home: 2000, region: 1000 },
  // Weekly bonus for an A+ in his first, second and third priority, when you spend the full weekly cap on him. Lower grades and less spending get a share
  priority: { first: 650, second: 420, third: 250 },
  // Stars listen less to a smaller program. "gap" is how many prestige points short of what he expects cuts your points to nothing, "floor" is as bad as it gets.
  // Every recruit cares a different amount, from "least" to "most"
  bigProgram: { gap: 310, floor: 0.4, least: 0, most: 1 },
  // Every recruit a school has signed this year, past the "free" ones, takes this share off its points with everybody else
  crowd: { free: 2, perCommit: 0.08 },
  offer: { points: 900 },                                // one-time boost. A school can only have as many offers out as it has open spots
  weekend: { perWin: 0.08 },                             // every weekend win adds this share to all your points that week, every loss takes it away
  // Some recruits are better or worse than their stars. "up" and "down" are rating points
  surprise: { better: 0.08, worse: 0.08, up: 11, down: 10 },
  // Your assistants, when Staff is on. Good, but you can do better: they stop short of the full cap
  staff: { effort: 0.9 },
  // How the other schools behave. They follow every rule above
  cpu: {
    effort: 1,         // share of their points they use
    board: 9,             // recruits each one follows
    perSpot: 1.7,         // recruits they go hard after for each open spot
    suitors2: 3, suitors3: 4, suitors4: 6, suitors5: 8,  // schools after one recruit, by stars
    judge: 9,             // how well they tell a race they can win from one they cannot. 0 is blind
    low: 0.8,             // the least they put on somebody they are after, as a share of the cap. When you lead, the closest ones go to the full cap
    react: 1.8,           // how much higher he moves on their list when you take the lead
    reactors: 2,          // how many of the closest schools answer when you take the lead
    quit: 0.6,            // chance a week they give up on a recruit they are about to lose
    quitAt: 0.85,         // "about to lose": on pace for less than this share of the leader's points
    starSpread: 70,       // higher means small schools try for stars more often
  },
};
