// film strips of the swing: early, on time and late, inside, middle and outside. SHOTS=dir saves pictures
const L=require('./lib'),fs=require('fs'),{ok}=L,dir=process.env.SHOTS;const LOC={inside:-.62,middle:0,outside:.62},TIM={early:-.62,perfect:0,late:.6};
const strip=async(vp,tag)=>{const{b,p,errors}=await L.open({vp,dsf:dir?3:1});
  const out=await p.evaluate(async([LOC,TIM,tag])=>{window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,60));PD.quickGame();PD.hideCard();PD.G.diff=1;const c=document.querySelector('canvas'),res={};
    for(const loc in LOC)for(const tim in TIM){PD.quickGame();PD.hideCard();PD.G.diff=1;PD.G.phase='ready';PD.G.timer=0;let n=0;while(PD.G.phase!=='pitch'&&n++<900)PD.step(1/120);
      PD.setP({xt:LOC[loc],zt:2.5,strike:true});const P=PD.P,W=PD.DIFF?PD.DIFF[1].W:.12,shift=Math.max(-.05,Math.min(.05,.034*(P.xt/1.3)));
      const tap=P.tArr-.035+shift+TIM[tim]*Math.min(W,tim==='late'?.14:W);while(PD.clock<tap-1/240)PD.step(1/240);PD.draw();const pre=c.toDataURL();PD.swing(PD.clock);
      const z0=PD.swingPose(),rec={look:PD.SW.look&&PD.SW.look.name,tc:0,first:null,frames:[],miss:!!PD.SW.miss},feet=p=>p.P.lR[2][0]+p.P.lL[2][0]+p.P.p[0];
      const T=[0,.018,.036,.07,.11,.16,.24,.34];let t0=PD.clock,k=0,last=null;
      for(let i=0;i<140&&k<T.length;i++){const z=PD.swingPose();if(z){rec.tc=z.tc;if(rec.moved==null&&i===2)rec.moved={feet:Math.abs(z.P.p[0]-z0.P.p[0])+Math.abs(z.P.lR[2][0]-z0.P.lR[2][0]),hands:Math.abs(z.w[0]-z0.w[0])};if(!rec.at&&z.t>=z.tc)rec.at={ang:z.ang,hand:z.w[0],hip:z.P.p[0],neck:z.P.n[0],back:z.back};if(z.t<.3)rec.turned=rec.turned||z.back}
        if(PD.clock-t0>=T[k]-1e-6){PD.draw();rec.frames.push(c.toDataURL());k++}PD.step(1/240)}
      rec.kind=PD.lastHit&&PD.lastHit.kind;res[loc+'-'+tim]=rec;}
    const v=PD.cam;return{res,cam:{W:v.W,H:v.H},pl:PD.plateAt&&PD.plateAt()}},[LOC,TIM,tag]);
  if(dir)for(const k in out.res)out.res[k].frames.forEach((d,i)=>fs.writeFileSync(`${dir}/sw-${tag}-${k}-${i}.png`,Buffer.from(d.split(',')[1],'base64')));await b.close();return{...out,errors}};
(async()=>{const[u,s]=await Promise.all([strip({width:390,height:844},'up'),strip({width:844,height:390},'side')]);const r=u.res;for(const k in r)console.log(k.padEnd(16),r[k].look,'| hit kind',r[k].kind||'-','| contact',r[k].tc.toFixed(3),'| first 8 ms: feet+hips',r[k].moved.feet.toFixed(1),'hands',r[k].moved.hands.toFixed(1));
  ok(r['inside-early'].look==='pull','early inside gets around it');ok(r['inside-late'].look==='jam','late inside is jammed');ok(r['outside-early'].look==='roll','early outside reaches and rolls over');ok(r['outside-late'].look==='oppo','late outside stays back');
  for(const l in LOC)ok(r[l+'-perfect'].look==='square','on time '+l+' is balanced');ok(Object.values(r).every(x=>x.moved.feet>x.moved.hands),'feet and hips always move before the hands');
  ok(r['inside-late'].at.hand-r['inside-late'].at.hip<5&&r['outside-early'].at.hand-r['outside-early'].at.hip>30,'jammed hands stay at the body, reaching hands leave it');ok(!r['inside-late'].turned&&r['inside-perfect'].turned,'a jammed hitter never gets turned around');
  ok(Object.keys(r).every(k=>s.res[k].look===r[k].look),'same sideways');ok(!u.errors.length&&!s.errors.length,'no errors '+[...u.errors,...s.errors].slice(0,2));L.done()})();
