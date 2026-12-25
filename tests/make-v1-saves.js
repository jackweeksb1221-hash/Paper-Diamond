// Captures saves from the untouched original game, for the migration tests.
const fs=require('fs'),L=require('./lib');(async()=>{const{b,p,errors}=await L.open({file:'snapshots/0-original.html'});
await p.click('#mNew');await p.waitForTimeout(500);const get=()=>p.evaluate(()=>localStorage.getItem('pd-season-v1'));
await p.waitForFunction(()=>!document.querySelector('[data-act=autopick]').disabled);fs.writeFileSync(__dirname+'/v1-draft.json',await get());
await p.click('[data-act=autodraft]');await p.waitForFunction(()=>PD.S.phase==='season');
for(let i=0;i<3;i++)await p.evaluate(()=>PD.simMyGame());fs.writeFileSync(__dirname+'/v1-mid.json',await get());
await p.evaluate(()=>{while(PD.S.phase==='season')PD.simMyGame()});
for(let i=0;i<4&&await p.evaluate(()=>PD.S.phase!=='done');i++){await p.evaluate(()=>{const el=document.querySelector('[data-act=simpo],[data-act=simgame]');el.click()})}
fs.writeFileSync(__dirname+'/v1-done.json',await get());console.log(await p.evaluate(()=>[PD.S.phase,localStorage.getItem('pd-season-v1').length,document.fonts.check("20px 'Gochi Hand'"),[...document.fonts].filter(f=>f.status==='loaded').length]),errors);await b.close()})();
