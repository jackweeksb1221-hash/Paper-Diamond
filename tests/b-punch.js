const L=require('./lib'),{ok}=L;const SH=process.env.SHOTS||'/tmp';(async()=>{
const ready=async p=>{await p.waitForFunction(()=>PD.G.phase==='ready'||PD.G.phase==='windup')};
for(const [nm,vp] of [['up',{width:390,height:844}],['side',{width:844,height:390}]]){const{b,p,errors}=await L.open({vp});console.log(nm);
  await p.evaluate(()=>PD.quickGame());await p.click('#cGo');await ready(p);await p.waitForTimeout(700);await p.screenshot({path:`${SH}/b-idle-${nm}.png`});const cam0=await p.evaluate(()=>PD.cam.camT.s);
  // home run; sample the speed all the way through
  await p.evaluate(()=>{window.sp=[];window.shots={};const t0=performance.now();window.iv=setInterval(()=>sp.push([Math.round(performance.now()-t0),+PD.speed.toFixed(2),PD.G.phase,PD.call,PD.mood,PD.bigs.map(x=>x.text).join()]),16);PD.launch(109,29,-8,true)});
  await p.waitForFunction(()=>PD.speed<.5);await p.waitForTimeout(700);await p.screenshot({path:`${SH}/b-hr-${nm}.png`});
  await p.waitForFunction(()=>PD.bigs.length);await p.waitForTimeout(450);await p.screenshot({path:`${SH}/b-dist-${nm}.png`});
  await p.waitForFunction(()=>PD.G.phase==='ready',null,{timeout:30000});await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{clearInterval(iv);const slow=sp.filter(x=>x[1]<.5);return{slowMs:slow.at(-1)[0]-slow[0][0],min:Math.min(...sp.map(x=>x[1])),end:PD.speed,calls:[...new Set(sp.map(x=>x[3]).filter(Boolean))],moods:[...new Set(sp.map(x=>x[4]))],text:[...new Set(sp.map(x=>x[5]).filter(Boolean))],cam:[PD.cam.cam.s,PD.cam.camT.s],score:PD.G.score[1]}});console.log('  ',JSON.stringify(r));
  ok(r.min===.45&&r.slowMs>900&&r.slowMs<1500,'slow motion about 1.2 s at 0.45');ok(r.end===1,'speed back to 1');ok(Math.abs(r.cam[0]-cam0)<.05*cam0,'camera returned');ok(/^\d{3} ft!$/.test(r.text[0]),'distance shown '+r.text);ok(r.moods.includes('wild'),'wild crowd');
  if(+r.text[0].slice(0,3)>430)ok(r.calls.includes('Moonshot!'),'Moonshot!');
  // setScale survives a home run
  await p.evaluate(()=>{PD.setScale(3);PD.launch(105,29,5,true)});await p.waitForFunction(()=>PD.speed<1.5);await p.waitForFunction(()=>PD.G.phase==='ready');ok(await p.evaluate(()=>PD.speed)===3,'setScale(3) restored after a home run');await p.evaluate(()=>PD.setScale(1));
  // barrel through a real swing: hit-stop holds the clock while frames still draw, then a shake
  await ready(p);const hs=await p.evaluate(async()=>{const G=PD.G;while(G.phase!=='pitch')await new Promise(r=>setTimeout(r,5));PD.setP({xt:0,zt:2.5});PD.swing(PD.idealTap());while(!PD.SW.contact)await new Promise(requestAnimationFrame);const out=[];for(let i=0;i<30;i++){out.push([performance.now(),PD.clock,PD.fx.shakeT]);await new Promise(requestAnimationFrame)}return{barrel:PD.lastHit.barrel,snd:PD.lastHit.snd,held:out.filter(x=>x[1]===out[0][1]).at(-1)[0]-out[0][0],shook:out.some(x=>x[2]>0&&x[2]<.25),still:out.at(-1)[2]}});
  ok(hs.barrel&&hs.held>50&&hs.held<130&&hs.shook&&hs.still===0,'hit-stop '+Math.round(hs.held)+' ms, then shake that ends; sound '+hs.snd);
  // grand slam
  await p.evaluate(()=>PD.setScale(3));await p.waitForFunction(()=>PD.G.phase==='ready'||PD.G.phase==='card',null,{timeout:60000});await p.evaluate(()=>{PD.setScale(1);PD.hideCard();PD.G.outs=0;PD.G.bases=[false,true,true,true];PD.G.half=1;PD.G.phase='ready';PD.G.timer=.1;PD.G.duck=false});
  await p.waitForFunction(()=>PD.call==='Ducks on the pond…');ok(1,'ducks on the pond');await p.waitForTimeout(350);await p.screenshot({path:`${SH}/b-ducks-${nm}.png`});
  await p.evaluate(()=>{PD.launch(104,30,3)});await p.waitForFunction(()=>PD.call==='SALAMI!');ok(1,'SALAMI!');await p.waitForTimeout(300);await p.screenshot({path:`${SH}/b-slam-${nm}.png`});
  await p.evaluate(()=>PD.setScale(4));await p.waitForFunction(()=>PD.G.phase==='ready');await p.evaluate(()=>{PD.setScale(1);Object.assign(PD.G,{inning:3,score:[2,2],bases:[false,false,true,false],outs:1})});
  // walk-off
  await p.evaluate(()=>PD.launch(107,29,-14,true));await p.evaluate(()=>PD.setScale(4));await p.waitForFunction(()=>PD.G.after==='walkoff');await p.evaluate(()=>PD.setScale(1));await p.waitForFunction(()=>PD.call==='Ballgame!');const n1=await p.evaluate(()=>PD.confetti.length);await p.waitForTimeout(900);const n2=await p.evaluate(()=>PD.confetti.length);await p.screenshot({path:`${SH}/b-walkoff-${nm}.png`});ok(n1>40&&n2>n1+20,`two confetti bursts (${n1} then ${n2})`);
  await p.waitForFunction(()=>PD.G.over);ok(true,'game over card after the walk-off');ok(!errors.length,'no errors '+errors.join('\n'));await b.close()}
// batch: sounds, slump, calls, and frame cost
{const{b,p,errors}=await L.open();const r=await p.evaluate(()=>{PD.quickGame();PD.hideCard();const G=PD.G,n={},hit={};for(const k of ['barrel','jam','broken','topped','tip','crack'])PD.SFX[k]();
  for(let i=0;i<4000;i++){PD.newPitch();G.phase='pitch';G.strikes=0;PD.SW.active=false;PD.SW.hit=null;PD.SW.contact=false;PD.setP({tRel:PD.clock-.4,tArr:PD.clock});PD.swing(PD.idealTap()+(Math.random()-.5)*.24);if(!PD.SW.hit||PD.SW.hit.foul)continue;PD.doContact();n[PD.lastHit.snd]=(n[PD.lastHit.snd]||0)+1}return n});
  console.log('  contact sounds',JSON.stringify(r));ok(['barrel','jam','broken','topped','tip','crack'].every(k=>r[k]>0),'every contact sound comes up');
  const f=await (await p.evaluate(()=>PD.quickGame()),L.playOut(p));ok(f,'game after that finishes');ok(!errors.length,'no errors '+errors.join('\n'));await b.close()}
// reduced motion
{const{b,p,errors}=await L.open({reduce:true});await p.evaluate(()=>PD.quickGame());await p.click('#cGo');await p.waitForFunction(()=>PD.G.phase==='ready');const r=await p.evaluate(async()=>{let min=9,sh=0,tx='',c='';PD.launch(108,29,0,true);const t=performance.now();while(performance.now()-t<5000){min=Math.min(min,PD.speed);sh=Math.max(sh,PD.fx.shakeT);tx=tx||(PD.bigs[0]||{}).text||'';c=c||PD.call;await new Promise(requestAnimationFrame)}return{min,sh,tx,c}});ok(r.min===1&&r.sh===0&&r.tx&&r.c,'reduced motion: no slow-mo or shake, text stays '+JSON.stringify(r));ok(!errors.length,'no errors');await b.close()}
L.done()})();
