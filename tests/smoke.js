// quick game to the end, full season through the playoffs, old saves load, a season game played out
const fs=require('fs'),L=require('./lib'),{ok}=L;(async()=>{
let {b,p,errors}=await L.open();await p.evaluate(()=>PD.quickGame());const f=await L.playOut(p);ok(f[0]!==f[1],'quick game finished '+f);await p.click('#cMenu');
await L.newSeason(p);await p.evaluate(()=>PD.startSeasonGame());const g=await L.playOut(p);ok(g[0]!==g[1],'season game finished '+g);
await p.click('#cGo');ok(await L.simSeason(p)==='done','season simmed through the playoffs');
for(const t of ['play','lineup','roster','standings','leaders','fa','trophy'])await p.evaluate(t=>PD.showHub(t),t);
ok(!errors.length,'no console errors '+errors.join('\n'));await b.close();
for(const s of fs.readdirSync(__dirname).filter(x=>/^v1-.*json$/.test(x))){({b,p,errors}=await L.open({save:fs.readFileSync(__dirname+'/'+s,'utf8')}));
  await p.click('#mCont');await p.waitForTimeout(200);if(s==='v1-draft.json'){await p.click('[data-act=autodraft]');await p.waitForFunction(()=>PD.S.phase==='season')}
  for(const t of ['roster','fa','play'])await p.evaluate(t=>PD.showHub(t),t);ok(await L.simSeason(p)==='done',s+' loads and finishes');ok(!errors.length,s+' no errors '+errors.join('\n'));await b.close()}
L.done()})();
