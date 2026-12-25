// same batted balls, before and after: hits, outs and runs when the player leaves the runners alone (push 0) and when he presses Run once (push 1)
const L=require('./lib'),X=require('./field-lib'),N=+process.env.N||600;(async()=>{const jobs=[];
 for(const diff of [0,1,2])for(const push of (process.env.PUSH||'0,1').split(',').map(Number))for(const f of ['snapshots/C-with-test-hook.html','index.html'])jobs.push([f,diff,push]);const rows=[];
 const work=async()=>{for(let j;j=jobs.shift();){const[f,diff,push]=j,{b,p,errors}=await L.open({file:f});await X.install(p);
  const r=await p.evaluate(([diff,push,n,EMPTY])=>{let s=12345;const R=()=>(s=(s*16807)%2147483647)/2147483647,o={hit:0,outs:0,dp:0,runs:0,err:0,sec:0};
    for(let i=0;i<n;i++){const e=+EMPTY,b=[false,!e&&R()<.4,!e&&R()<.3,!e&&R()<.2],ev=55+R()*50,la=-15+R()*55,ph=-42+R()*84;let done=0;const r=F_.play(ev,la,ph,{diff,bases:b,outs:(R()*3)|0},push?((L,t)=>{if(!done&&t>1.5){done=1;PD.cmdRun()}}):null);if(!r.batOut&&!r.err&&!r.outs)o.hit++;o.outs+=r.outs;if(r.outs>1)o.dp++;o.runs+=r.runs;if(r.err)o.err++;o.sec+=r.t}
    for(const k in o)o[k]=+(o[k]/n).toFixed(3);return o},[diff,push,N,process.env.EMPTY||0]);rows.push({diff,push,file:f.includes("test-hook")?'before':'after',...r});if(errors.length)console.log(errors.slice(0,2));await b.close()}};
 const t=Date.now();await Promise.all(Array.from({length:4},work));rows.sort((a,b)=>a.diff-b.diff||a.push-b.push||(a.file<b.file?1:-1));console.table(rows);console.log(N,'plays each,',Math.round((Date.now()-t)/1000),'s')})();
