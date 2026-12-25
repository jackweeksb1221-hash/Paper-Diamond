// Runs plays synchronously in the page (no drawing), so thousands of plays take seconds.
exports.install=p=>p.evaluate(()=>{const G=PD.G,F=PD.F;PD.quickGame();PD.hideCard();PD.G.paused=false;
  // the scoreboard is not under test here: hide it so sketching and layout cost nothing
  document.body.style.display='none';window.requestAnimationFrame=()=>0;
  window.F_={reset(o={}){G.mode='game';G.half=1;G.inning=1;G.innings=9;G.score=[0,0];G.line=[[0],[0]];G.outs=o.outs||0;G.balls=G.strikes=0;G.bases=o.bases?o.bases.slice():[false,false,false,false];G.after=null;G.diff=o.diff??1;G.over=false;
      for(const f of F){f.x=f.home.x;f.y=f.home.y;f.goal=null;f.react=f.hold=f.cool=0;f.pl=o.fielder?{p:0,id:900,g:{},r:{fld:50,arm:50,spd:50,...o.fielder}}:null}},
    // ctl(L,t) is called 30 times a second, like a player looking at the screen
    play(ev,la,phi,o={},ctl){this.reset(o);PD.launch(ev,la,phi);const L=PD.L;if(o.speed)L.runners.forEach(r=>r.speed=26.5*o.speed);const s0=G.score[1];let t=0,nx=0,outs=0;while(PD.L===L&&t<45){if(ctl&&t>=nx){ctl(L,t);nx+=1/30}outs=L.outsOnPlay;PD.step(1/60);t+=1/60}
      return{outs,runs:G.score[1]-s0,t,hr:L.hr,batOut:L.batterOut||'',err:L.error,bases:G.bases.slice(1).map(x=>x?1:0).join('')}}}});
