const {chromium}=require('playwright');const path=require('path');
exports.file=f=>'file://'+path.resolve(__dirname,'..',f);
exports.open=async(o={})=>{const b=await chromium.launch(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{});
  const c=await b.newContext({viewport:o.vp||{width:390,height:844},hasTouch:true,deviceScaleFactor:o.dsf||1,reducedMotion:o.reduce?'reduce':'no-preference',ignoreHTTPSErrors:false});
  const errors=[];const p=await c.newPage();
  p.on('pageerror',e=>errors.push('PAGE '+e.stack));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load resource/.test(m.text()))errors.push('CON '+m.text())});
  if(o.save)await p.addInitScript(s=>{if(!sessionStorage.seeded){sessionStorage.seeded='1';localStorage.setItem('pd-season-v1',s)}},o.save);
  // plays games with no big moment through until one comes up
  await p.addInitScript(()=>{window.__mom=()=>{for(let i=0;i<60;i++){PD.bigGo('moment');if(!PD.G.over)return;PD.G.over=false;PD.hideCard();PD.showHub('play')}}});
  await p.goto(exports.file(o.file||'index.html'),{waitUntil:'load'});await p.waitForFunction(()=>window.PD);
  // the older tests only bat. {pitch:1} leaves pitching on, as it is for a new player. Set after loading: doing it in an init script can wipe the page's storage on a reload
  if(!o.pitch)await p.evaluate(()=>localStorage.setItem('pd-pitch','0'));await p.waitForTimeout(400);
  return{b,p,errors}};
let fails=0;exports.ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fails++};exports.done=()=>{console.log(fails?`${fails} FAILED`:'all passed');process.exit(fails?1:0)};
// in-page robot: swings (sometimes well, sometimes badly), runs, and taps through cards until the game ends
exports.robot=p=>p.evaluate(()=>{clearInterval(window.__bot);window.__bot=setInterval(()=>{const G=PD.G,go=document.querySelector('#card.on #cGo');
  if(PD.pcOn)PD.hidePCard();if(go){if(G.over){window.__final=[...G.score,G.inning];clearInterval(window.__bot);return}go.click();return}
  if(G.phase==='pitch'&&!PD.SW.active&&PD.P&&(PD.P.strike||Math.random()<.2))PD.swing(PD.idealTap()+(Math.random()-.5)*.16);
  if(G.phase==='live'&&PD.L&&Math.random()<.02)PD.cmdRun()},8)});
exports.playOut=async(p,scale=6)=>{await p.evaluate(s=>{window.__final=null;PD.setScale(s)},scale);await exports.robot(p);await p.waitForFunction(()=>window.__final,null,{timeout:240000});const r=await p.evaluate(()=>{PD.setScale(1);return window.__final});return r};
exports.simSeason=p=>p.evaluate(()=>{let n=0;while(PD.S.phase==='season'&&n++<50)PD.simMyGame();n=0;while(PD.S.phase==='playoffs'&&n++<9){const e=document.querySelector('[data-act=simgame],[data-act=simpo]');if(!e){PD.showHub('play');continue}e.click()}return PD.S.phase});
exports.newSeason=async p=>{await p.evaluate(()=>PD.newSeason('Doodlers',1,3));await p.click('[data-act=autodraft]');await p.waitForFunction(()=>PD.S.phase==='season')};
