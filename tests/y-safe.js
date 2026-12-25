// "Safe!" when your runner beats a throw: never on an out, and not for the other team
const L=require('./lib.js'),{ok}=L;
const run=async(pit,vp)=>{const{b,p,errors}=await L.open({pitch:pit,vp});await p.evaluate(()=>{PD.newCollege(1);PD.startCollege(9,5);PD.bigGo('full');window.requestAnimationFrame=()=>0});
  if(pit)await p.evaluate(()=>{const g=PD.G.season.g;PD.nextUpD(g);PD.hideCard()});else await p.evaluate(()=>{const c=document.getElementById('cGo');if(c)c.click();PD.hideCard()});await p.waitForTimeout(100);
  const r=await p.evaluate(()=>{const G=PD.G,ids=PD.S.teams[0].roster,o={dfn:!!PD.dfn,plays:0,safe:0,wrong:0,by:{},multi:0},t0=performance.now();
    for(let i=0;i<500&&performance.now()-t0<35000;i++){G.balls=G.strikes=G.outs=0;G.after=null;G.over=false;G.phase='ready';PD.hideCard();G.inning=1;G.score=[0,0];G.bases=[false,i%2?ids[2]:false,i%3?ids[3]:false,false];PD.floats.length=0;
      PD.launch(60+Math.random()*50,-8+Math.random()*34,(Math.random()-.5)*1.5);let n=0,seen=0,race=null;for(let k=0;k<1500&&G.phase==='live';k++){if(k%60===50)PD.cmdRun();const q=PD.L.race||race,before=PD.floats.filter(f=>f.text==='Safe!').length;PD.step(1/60);const now=PD.floats.filter(f=>f.text==='Safe!').length;if(now>before){n++;if(q){o.by[q.base]=(o.by[q.base]||0)+1;if(q.r.out||(q.back?q.r.s>q.base+1e-6:q.r.s<q.base-1e-6))o.wrong++}}race=PD.L&&PD.L.race}
      o.plays++;if(n)o.safe++;if(n>1)o.multi++}return o});
  await b.close();return{...r,errors}};
(async()=>{const[a,s,d]=await Promise.all([run(0),run(0,{width:844,height:390}),run(1)]);console.log(JSON.stringify([a,s,d]));
  for(const r of[a,s]){ok(!r.dfn&&r.plays>60&&r.safe>0,`it shows up when you beat a throw (${r.safe} of ${r.plays} plays)`);ok(!r.wrong,'and only when he really is there and not out')}
  ok(Object.keys({...a.by,...s.by}).length>=3,'at different bases');ok(d.dfn&&d.plays>60&&!d.safe,'not when the other team is running');ok(!a.errors.length&&!s.errors.length&&!d.errors.length,'no errors '+[...a.errors,...d.errors].slice(0,2));L.done()})()
