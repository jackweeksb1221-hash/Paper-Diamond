// the Top 25 tab can list every school. SHOTS=dir saves pictures
const L=require('./lib.js'),{ok}=L,SH=process.env.SHOTS;(async()=>{const{b,p,errors}=await L.open({vp:{width:360,height:740}});
await p.evaluate(()=>{PD.newCollege(1);PD.startCollege(9,5);PD.simBig(12);PD.simBig(3);PD.showHub('rank')});
ok(await p.locator('.rkr').count()<=26,'opens on the top 25');await p.click('[data-act=rkall][data-i="1"]');
const t=await p.evaluate(()=>{const t0=performance.now();PD.renderHub();return performance.now()-t0});
ok(await p.evaluate(()=>{const o=PD.ranking(),r=[...document.querySelectorAll('.rkr')];return r.length===308&&r.every((e,i)=>+e.dataset.id===o[i]&&e.querySelector('b').textContent==i+1)}),'every school, in order, redrawn in '+Math.round(t)+' ms');
if(SH)await p.screenshot({path:SH+'/allrank.png'});await p.click('[data-act=rkme]');await p.waitForTimeout(1200);
ok(await p.evaluate(()=>{const r=document.querySelector('.rkr.me').getBoundingClientRect();return r.top>60&&r.bottom<innerHeight}),'finds your school');if(SH)await p.screenshot({path:SH+'/allrank2.png'});
// wait for the smooth scroll to come to rest first
const st=await p.evaluate(async()=>{const B=document.querySelector('#hubBody');let a=-1,n=0;while(n<5){await new Promise(r=>setTimeout(r,80));n=B.scrollTop===a?n+1:0;a=B.scrollTop}return a});await p.locator('.rkr.me').click();const s2=await p.evaluate(()=>document.querySelector('#hubBody').scrollTop);ok(await p.locator('.rkm').count()===1&&Math.abs(s2-st)<60,'opening a school keeps your place '+[st,s2]);
for(const[w,h]of[[360,740],[390,844],[844,390]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(150);const bad=await p.evaluate(()=>{const o=[],B=document.querySelector('#hubBody');if(B.scrollWidth>B.clientWidth+1)o.push('wide');document.querySelectorAll('.rkr').forEach(e=>{const c=[...e.children].map(x=>x.getBoundingClientRect());if(e.children[0].scrollWidth>38||e.children[1].scrollWidth>36||c[0].height>40)o.push(e.innerText)});document.querySelectorAll('[data-act=rkall],[data-act=rkme]').forEach(e=>{if(e.getBoundingClientRect().height<43)o.push(e.innerText+e.getBoundingClientRect().height)});return o.slice(0,4)});ok(!bad.length,w+'x'+h+' fits '+bad)}
await p.click('[data-act=rkall][data-i="0"]');ok(await p.locator('.rkr').count()<=26,'and back');ok(!errors.length,'no errors '+errors);await b.close();L.done()})();
