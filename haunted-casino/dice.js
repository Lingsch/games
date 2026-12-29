import {verdict} from './board.js?v=130';

// These side games share a cabinet insert. The wager decides the outcome.
// Matching the mint mark is an independent skill bonus, even on a solved machine.
export function special(root) {
  const canvas=document.createElement('canvas');
  const W=canvas.width=1150, H=canvas.height=464, mid=W/2;
  canvas.style.cssText='position:absolute;left:50%;top:var(--cy);width:calc(var(--u) * 2.39);height:calc(var(--u) * .964);transform:translate(-50%,-50%);pointer-events:none;display:none';
  canvas.style.borderRadius='3% / 7%';
  canvas.style.zIndex='1';
  canvas.setAttribute('role','img');
  root.append(canvas);
  const g=canvas.getContext('2d'), TAU=Math.PI*2;
  const ink='#190e1d', cream='#fff2c9', gold='#ffd554', mint='#73ffce';
  const points=[4,5,6,8,9,10], routes=['Left run','Pass','Right run'];
  const toys=['Bat','Skull','Ghost','Devil','Cat'];
  let type, id, choices=[], pick, target, frame=0;
  let spin=0,result;
  const clamp=t=>Math.min(1,Math.max(0,t));
  const smooth=t=>clamp(t)**2*(3-2*clamp(t));
  const lane=i=>mid+(i-(choices.length-1)/2)*(1038/choices.length);
  function fade(y,h,...colors) {
    const paint=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>paint.addColorStop(i/(colors.length-1),c));
    return paint;
  }
  const brass=(y,h)=>fade(y,h,'#fffbbe','#e6a439','#8f3916','#ffdf89');
  function paint(color,border,width) {
    if(color){g.fillStyle=color;g.fill()}
    if(border){g.strokeStyle=border;g.lineWidth=width;g.stroke()}
  }
  function box(x,y,w,h,r,c,b,n=2) {
    g.beginPath();g.roundRect(x,y,w,h,r);paint(c,b,n);
  }
  function oval(x,y,w,h,c,b,n=2) {
    g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);paint(c,b,n);
  }
  function shape(p,c,b,n=2) {
    g.beginPath();
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();paint(c,b,n);
  }
  function text(str,x,y,size,c,w,face='Arial,sans-serif') {
    g.font='900 '+size+'px '+face;
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle=ink;g.fillText(str,x,y+4,w);
    g.fillStyle=c;g.fillText(str,x,y,w);
  }
  function skull(x,y,s,c,b) {
    g.save();g.translate(x,y);g.scale(s,s);
    oval(0,-4,24,21,c);box(-14,5,28,20,4,c);
    for(const k of [-1,1]){
      oval(10*k,-3,7,7,b);box(4*k-1,15,3,11,0,b);
    }
    shape([0,2,-4,10,4,10],b);g.restore();
  }
  function bar(i) {
    const hot=i===target, active=i===pick, x=lane(i), w=1038/choices.length-12;
    const color=hot?mint:active?gold:cream;
    box(x-w/2,365,w,83,13,hot?fade(365,80,'#13765e','#022628'):fade(365,80,'#712937','#2e101d'),active?gold:hot?mint:'#aa6442',active?10:4);
    text(String(choices[i]).toUpperCase(),x,412,choices===points?76:58,color,w-(choices===points?18:54));
    if(hot && type==='craps'){
      box(x-73,303,146,53,10,'#04332b',mint,3);
      text('+20%',x,332,48,mint,137);
    }
    if(active) for(const k of [-1,1]){
      const a=x+k*(w/2-9);
      shape([a,389,a-17*k,406,a,423],gold);
    }
  }
  function chip(x,y,hue) {
    g.save();g.translate(x,y);g.scale(1,.66);
    oval(0,11,60,60,ink,ink,8);
    oval(0,7,60,60,hue);
    oval(0,0,60,60,hue,cream,3);
    for(let i=0;i<8;i++){
      box(-9,-60,18,14,2,cream);g.rotate(TAU/8);
    }
    oval(0,0,41,41,null,cream,3);
    skull(0,0,1.22,cream,hue);g.restore();
  }
  // Opposite faces total seven. Rotate each basis so its numbered face
  // points at the camera when the die comes to rest.
  const rotations=[[0,0],[0,-1],[1,0],[-1,0],[0,1],[0,2]];
  function die(x,y,size,value,turn,tilt) {
    const [rx,ry]=rotations[value-1], a=rx*TAU/4+turn*TAU*2+.17,
      b=ry*TAU/4+turn*TAU*3-.21;
    const c=Math.cos(a), d=Math.sin(a), e=Math.cos(b), f=Math.sin(b);
    const axes=[[e,0,-f],[d*f,c,d*e],[c*f,-d,c*e]];
    g.save();g.translate(x,y);g.rotate(tilt+turn*TAU);
    for(const [axis,pair] of [[0,[2,5]],[1,[3,4]],[2,[1,6]]]){
      const normal=axes[axis], u=axes[(axis+1)%3], v=axes[(axis+2)%3];
      const side=Math.sign(normal[2]), n=pair[side===1?0:1];
      if(Math.abs(normal[2])<.001)continue;
      g.save();
      g.transform(u[0],u[1],v[0],v[1],normal[0]*side*size,normal[1]*side*size);
      g.scale(size/100,size/100);
      box(-100,-100,200,200,17,'#963020','#521814',6);
      box(-97,-97,194,194,18,fade(-96,190,'#fffce5','#ffe8b2','#df965d'),'#fff9ca',4);
      if(Math.abs(normal[2])<.65)box(-98,-98,196,196,18,'#59222876');
      const pip=(i,j)=>{
        const radius=n===1?29:18;
        oval(i*56,j*56,radius,radius,n===1?'#bc1231':ink,'#fff6dc',3);
        oval(i*56-5,j*56-6,5,4,'#ffffff47');
      };
      if(n%2)pip(0,0);
      if(n>=2){pip(-1,-1);pip(1,1)}
      if(n>=4){pip(-1,1);pip(1,-1)}
      if(n===6){pip(1,0);pip(-1,0)}
      g.restore();
    }
    g.restore();
  }
  function craps(t,win,done) {
    const point=points[pick], total=win?point:7;
    const low=Math.max(1,total-6), high=Math.min(6,total-1);
    const left=low+(id+pick*3+spin)%(high-low+1);
    box(0,0,W,H,22,fade(0,H,'#071d20','#076950','#005045','#03242c'));
    box(19,18,W-38,425,36,null,'#efd698',4);
    box(36,32,W-72,397,27,null,'#efd69880',3);
    for(const side of [-1,1]) {
      const x=mid+side*383;
      for(let i=-1;i<2;i++){
        const xx=x+i*67, yy=251+16*(i%2);
        const hue=['#b81a3e','#165380','#170b22'][i+1];
        for(let j=0;j<(i===0?7:4);j++)chip(xx,yy-j*12,hue);
      }
      box(x-115,46,230,78,12,'#023c36','#edcc85',3);
      text(side<0?'PASS':'LINE',x,87,59,cream,197,'Georgia,serif');
    }
    box(348,10,454,77,18,fade(10,77,'#2b0b1b','#691229'),brass(10,77),6);
    const label=done?(win?'HIT '+point:'7 OUT'):'POINT '+point;
    text(label,mid,54,66,done?(win?mint:'#ffad95'):gold,403,'Georgia,serif');
    for(const k of [-1,1]){
      const roll=t<0?1:clamp(t/(k<0?.73:.83));
      const speed=(1-roll)**1.5;
      const twitch=t>.8&&result.rig?Math.sin((t-.8)*10*TAU)*(1-t)*108:0;
      const x=mid+k*(117+speed*242+twitch), y=201+speed*42;
      const h=Math.abs(Math.sin(roll*Math.PI*3))*(1-roll)*77;
      oval(x+8,y+68,91,32,'#16091888');
      die(x,y-h,76-h*.15,t<0?(k<0?5:6):(k<0?left:total-left),k*speed,.10*k);
    }
    choices.forEach((_,i)=>bar(i));
  }
  // Low-resolution uniform silhouettes, helmet stripes and face cages.
  function player(x,y,home,phase,angle=0) {
    const color=home?'#06736d':'#c62041', trim=home?'#ffca38':'#f5ece5';
    oval(x,y+29,40,13,'#0314217a');
    g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);g.scale(3,3);
    const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    for(const k of [-1,1]){
      const step=k*phase;
      block(4*k-3,4+step,6,8,ink);
      block(4*k-2,4+step,4,6,cream);
      block(9*k-3,-4-step,6,10,ink);
      block(9*k-2,-3-step,4,7,color);
      block(9*k-2,1-step,4,2,trim);
      block(9*k-2,4-step,4,3,cream);
    }
    block(-8,-6,16,14,ink);block(-7,-5,14,11,color);
    block(-6,5,12,2,trim);
    block(-8,-10,16,10,ink);block(-6,-13,12,5,ink);
    block(-7,-9,14,9,color);block(-5,-12,10,4,color);
    block(-2,-12,4,8,trim);block(-5,-10,3,2,'#ffffff92');
    if(home){
      block(-5,-4,10,8,ink);block(-4,-3,8,6,cream);
      block(-3,-1,2,2,ink);block(1,-1,2,2,ink);block(-1,2,2,2,ink);
    }else{
      block(-6,-5,12,9,ink);block(-5,-4,10,6,'#ffe2ae');
      block(-4,-3,3,2,ink);block(1,-3,3,2,ink);
      block(-7,1,14,2,'#94bbd8');
    }
    g.restore();
  }
  function ball(x,y,angle) {
    g.save();g.translate(x,y);g.rotate(angle);
    g.beginPath();g.moveTo(-33,0);g.quadraticCurveTo(0,-39,33,0);
    g.quadraticCurveTo(0,39,-33,0);paint('#9b351a',ink,5);
    box(-16,-2,32,4,0,cream);
    for(let i=-1;i<=1;i++)box(i*9-2,-6,4,12,0,cream);
    g.restore();
  }
  function football(t,win,done) {
    box(0,0,W,H,0,'#101324');
    for(let i=0;i<5;i++)box(21,90+i*54,W-42,54,0,i%2?'#126150':'#115342');
    const line=t>=0&&result.rig?40*(1-smooth((t-.7)/.14)):0;
    box(21,90,W-42,49+line,0,'#84213b');
    for(let i=0;i<22;i++)box(39+i*50,96,23,37+line,0,'#bd4350');
    box(21,139+line,W-42,7,0,cream);
    for(const x of [21,W-31])box(x,89,10,271,0,cream);
    for(const y of [242,335]){
      box(31,y,W-62,4,0,'#98c7ab');
      for(const side of [-1,1]){
        text(y===242?'5':'10',mid+side*493,y-27,52,'#94ccad',62);
        for(let i=0;i<4;i++)box(mid+side*205,y-i*19,28,4,0,'#badcc2');
      }
    }
    const gx=lane(target), px=lane(pick);
    box(gx-134,141,268,215,0,'#61ffcc32');
    box(gx-118,90,236,56,9,'#013332',mint,4);
    text('+20%',gx,121,54,mint,211);
    const u=clamp(t/.84),run=smooth(u), phase=t<0||done?0:Math.round(Math.sin(t*41)*2);
    const x=mid+(px-mid)*smooth(u*1.5);
    const short=t>=0&&result.miss?92+spin%3*8:123;
    const y=302-(win?171:short)*run;
    // Draw the play call behind the players so the open lane stays visible.
    g.save();g.strokeStyle=gold;g.lineWidth=11;g.setLineDash([24,12]);
    g.beginPath();g.moveTo(mid,307);g.lineTo(px,198);g.lineTo(px,166);g.stroke();g.restore();
    shape([px-26,184,px,145,px+26,184],gold);
    for(let i=0;i<3;i++){
      const a=lane(i);
      if(i!==target)for(const k of [-1,1]){
        const b=a+k*69;
        const chase=smooth((u-.4)*1.75);
        const tackle=!win&&(i===pick || (pick===target&&Math.abs(i-pick)===1&&k===Math.sign(pick-i)));
        player(b+((tackle?px+Math.sign(b-px)*49:b+k*22)-b)*chase,
          183+(tackle?-19:47)*chase,false,-phase,tackle?chase*Math.sign(px-b)*.6:0);
      }
    }
    // The quarterback keeps on a run. On a pass the receiver crosses the line.
    if(pick===1) {
      player(mid,304,true,0);
      player(mid+97*(1-run),221-(win?90:short-81)*run,true,phase);
      const air=smooth(u*1.2), arc=68*Math.sin(air*Math.PI);
      ball(mid-34+(75+97*(1-run))*air,291+(y-300)*air-arc,air*9);
    } else {
      for(const k of [-1,1])player(mid+k*(120+99*run),295-50*run,true,-phase);
      player(x,y,true,phase,win?0:smooth((u-.8)*5)*1.2);
      ball(x+31,y-9,-.9);
    }
    box(5,4,1140,86,12,fade(4,86,'#29233b','#100a18'),brass(4,86),5);
    for(const k of [-1,1]){
      const a=mid+373*k;
      box(a-183,11,366,72,9,k<0?'#096355':'#89112e');
      text(k<0?'COFFIN BAY':'DALLAS',a,32,38,k<0?gold:cream,326);
      text(k<0?'PACKERS':'PALLBEARERS',a,65,38,cream,330);
    }
    text(done?(win?'TOUCHDOWN':result.rig?'1″ SHORT':'TACKLED'):'4TH & GOAL',mid,51,55,done?(win?mint:'#ffa387'):gold,342);
    choices.forEach((_,i)=>bar(i));
  }
  function plush(i,x,y,tilt) {
    const c=['#c297ff','#fff0c3','#adfaff','#ff5a4e','#69609e'][i];
    g.save();g.translate(x,y);g.rotate(tilt);
    if(i===0)for(const k of [-1,1]){
      shape([k*46,-19,k*87,-52,k*101,14,k*78,7,k*71,32,k*43,15],'#743d9a',ink,7);
    }
    oval(0,25,53,50,c,ink,6);
    oval(0,31,28,29,'#fff0e7ad');
    for(const k of [-1,1]){
      oval(k*42,58,23,19,c,ink,6);
      oval(k*53,20,21,24,c,ink,6);
      if(i===0 || i===4 || i===3)
        shape([k*64,-26,k*62,-90,k*16,-53],i===3?gold:c,ink,7);
      if(i===4)shape([k*55,-42,k*54,-73,k*29,-47],'#ff9988');
    }
    oval(0,-19,71,57,c,ink,7);
    if(i===1)skull(0,-13,2.2,c,ink);
    else {
      for(const k of [-1,1]){
        oval(k*28,-22,15,19,ink);
        oval(k*28-4,-29,5,6,'white');
        oval(k*46,0,10,5,'#ed7a98');
      }
      if(i===2)oval(0,4,10,14,ink);
      else {
        shape([-15,1,0,6,15,1,0,17],ink);
        if(i===0||i===3)for(const k of [-1,1])shape([k*6,2,k*15,1,k*9,13],cream);
      }
    }
    g.restore();
  }
  function claw(t,win) {
    box(0,0,W,H,0,fade(0,370,'#200c27','#562959','#211d45'));
    for(let i=0;i<16;i++){
      const x=42+71*i;
      for(let j=0;j<3;j++){
        const y=88+j*70+Math.sin(i*7)*12;
        shape([x,y-13,x+5,y-4,x+14,y,x+5,y+4,x,y+13,x-5,y+3,x-14,y,x-5,y-3],'#fda4ff6b');
      }
    }
    box(13,18,1124,28,10,brass(18,28),ink,4);
    for(let i=0;i<25;i++)oval(44+44*i,31,7,7,cream);
    for(let i=0;i<34;i++) {
      const x=(i%17)*68+26+Math.floor(i/17)*25,y=311+37*Math.floor(i/17)+9*Math.sin(i);
      oval(x,y,44,39,['#de5874','#6954bf','#f7a342','#4dccae'][i%4],ink,5);
      oval(x-12,y-16,11,7,'#fff5df99');
    }
    const slip=t>=0&&result.miss?.51+.045*(spin%3):.68;
    const down=smooth(t/.36), lift=smooth((t-.45)/.46), drop=win?0:smooth((t-slip)/.2);
    const closed=smooth((t-.32)/.13)-smooth((t-slip+.05)/.08)*(win?0:1);
    const a=lane(pick), b=57+118*(down-lift), gap=103-34*closed;
    const toyY=267-118*lift*(1-drop)-(win?0:Math.sin(clamp((t-.88)/.12)*Math.PI)*16);
    for(let i=0;i<toys.length;i++){
      if(i===target)box(lane(i)-94,116,188,223,52,'#4ffac427',mint,5);
      if(i!==pick)plush(i,lane(i),267,.13*Math.sin(7*i));
    }
    if(pick!==target){
      box(lane(target)-80,57,160,62,10,'#083d35',mint,4);
      text('+20%',lane(target),92,53,mint,153);
    }
    box(a-10,27,20,b-21,5,'#d1a97a',ink,4);
    for(const k of [-1,1]){
      g.save();g.translate(a,b);g.scale(k,1);
      shape([6,-6,gap+8,49,gap+14,110,gap-23,138,gap-5,100,gap-13,62,-6,7],brass(0,131),ink,5);
      oval(gap-2,55,12,12,cream,ink,4);
      g.restore();
    }
    plush(pick,a,toyY,closed*Math.sin(17*t)*.09);
    box(a-49,b-24,98,49,10,brass(b-25,51),ink,5);
    oval(a,b,17,17,closed>.5?mint:'#f43657',ink,4);
    if(pick===target){
      box(a-85,10,170,53,10,'#063733',mint,4);
      text('+20%',a,40,48,mint,155);
    }
    choices.forEach((_,i)=>bar(i));
  }
  function draw(t=-1,win=false) {
    const done=t>=.85;
    if(type==='craps')craps(t,win,done);
    else if(type==='claw')claw(t,win);
    else football(t,win,done);
    box(6,6,W-12,H-12,30,null,done?result.rim:brass(0,H),10);
    if(t<0||t===1){
      const detail=t<0?'':type==='craps'?(win?' • Point hit':' • Seven out'):type==='claw'?(win?' • Prize caught':' • Prize dropped'):(win?' • Touchdown':result.rig?' • One inch short':' • Tackled');
      const name=type==='craps'?'Craps':type==='claw'?'Claw':'Graveyard Gridiron, Coffin Bay Packers vs Dallas Pallbearers';
      canvas.setAttribute('aria-label',name+' • '+setting()+' • +20% on '+choices[target]+detail+(t<0?'':' • '+result.label));
    }
  }
  function setting() {
    return choices===points?'Point '+points[pick]:choices[pick]||'';
  }
  function show(next,machineId) {
    if(next===type && machineId===id)return;
    cancelAnimationFrame(frame);frame=0;type=next;id=machineId;spin=0;
    choices=type==='craps'?points:type==='football'?routes:type==='claw'?toys:[];
    canvas.style.display=choices.length?'block':'none';
    if(!choices.length)return;
    pick=choices===routes?1:2;
    target=Math.floor(((id*.61803398875)%1)*choices.length);
    draw();
  }
  function adjust(dir) {
    if(!choices.length||frame)return;
    pick=(pick+choices.length+Math.sign(dir))%choices.length;
    draw();
  }
  function play(duration,won,outcome='',wager=spin+1) {
    if(!choices.length)return false;
    cancelAnimationFrame(frame);
    result=verdict(won,outcome);spin=wager;
    const start=performance.now();
    function tick(now) {
      const t=duration>0?clamp((now-start)/duration):1;
      draw(t,won);
      frame=t<1?requestAnimationFrame(tick):0;
    }
    tick(start);
    return pick===target;
  }
  return {show,adjust,setting,play,aimed:()=>!!choices.length&&pick===target};
}
