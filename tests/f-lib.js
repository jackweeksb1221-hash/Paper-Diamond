// start a 162-game season and let the draft run itself
exports.big=async p=>{await p.evaluate(()=>PD.newSeason('Doodlers',1,3,1));await p.click('[data-act=autodraft]');await p.waitForFunction(()=>PD.S.phase==='season',null,{timeout:60000})};
