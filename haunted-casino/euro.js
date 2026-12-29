import {verdict} from './board.js?v=130';

// A single-zero automatic roulette table and a six-step Risiko cabinet.
export function euro(root) {
  const canvas=document.createElement('canvas');
  const W=canvas.width=1150,H=canvas.height=464;
  canvas.style.cssText='position:absolute;inset:auto;left:50%;top:var(--cy);width:calc(var(--u) * 2.39);height:calc(var(--u) * .964);transform:translate(-50%,-50%);pointer-events:none;display:none;z-index:1;border-radius:3% / 7%;';
  canvas.setAttribute('role','img');
  root.append(canvas);
  const display=canvas.getContext('2d'), tau=Math.PI*2;
  const order=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
  const pitch=tau/order.length;
  const black='#160b17', paper='#fff1be', gold='#ffda5a', mint='#7fffd7', red='#ff6370';
  const mod=(n,m)=>(n%m+m)%m, clamp=t=>Math.min(1,Math.max(0,t));
  let g=display, type, id, count=0, pick=0, target=0, frame=0, rotor;
  let angle=0, marble=0, resting=false;
  let spin=0,stopResult;
  function grad(y,h,...palette){
    const p=g.createLinearGradient(0,y,0,y+h);
    palette.forEach((c,i)=>p.addColorStop(i/(palette.length-1),c));return p;
  }
  const brass=(y,h)=>grad(y,h,'#fff9b0','#e7972d','#823821','#edb869','#ffef9f');
  const lacquer=(n,y,h)=>!n?grad(y,h,'#10a36e','#03533d'):
    order.indexOf(n)%2?grad(y,h,'#ec343e','#880b24'):grad(y,h,'#392d39','#130d17');
  function ink(color,stroke,width){
    if(color){g.fillStyle=color;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
  }
  function circle(x,y,r,color,b,w=2){
    g.beginPath();g.arc(x,y,r,0,tau);ink(color,b,w);
  }
  function panel(x,y,w,h,r,color,b,d=2){
    g.beginPath();g.roundRect(x,y,w,h,r);ink(color,b,d);
  }
  function poly(points,c,b,w=2){
    g.beginPath();
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    g.closePath();ink(c,b,w);
  }
  function word(value,x,y,size,color,max,serif=false){
    g.textAlign='center';g.textBaseline='middle';
    g.font='900 '+size+'px '+(serif?'Georgia,serif':'Arial,sans-serif');
    g.fillStyle=black;g.fillText(value,x,y+Math.min(size*.07,6),max);
    g.fillStyle=color;g.fillText(value,x,y,max);
  }
  function light(x,y,r,c){
    circle(x,y,r+2,black);
    circle(x,y,r,c);
    circle(x-r*.23,y-r*.29,r*.43,'#fff9ccaa');
  }
  // Cache the finely marked pocket ring. Only the ring and ball move.
  function buildRotor(){
    rotor=document.createElement('canvas');
    rotor.width=rotor.height=400;g=rotor.getContext('2d');g.translate(200,200);
    for(let i=0;i<order.length;i++){
      g.beginPath();g.moveTo(0,0);g.arc(0,0,195,-tau/4-pitch/2,-tau/4+pitch/2);
      g.closePath();ink(lacquer(order[i],-195,80),'#f3ce88',1.7);
      word(order[i],0,-171,25,paper,26);
      g.rotate(pitch);
    }
    circle(0,0,153,'#19071952','#ffd887',4);
    circle(0,0,113,brass(-113,226),black,3);
    circle(0,0,103,grad(-103,206,'#a7471f','#571422','#30111c','#983315'),'#5d1410',4);
    circle(0,0,94,null,'#f6b251',2);
    for(let j=0;j<8;j++){
      poly([-6,-36,0,-84,6,-36],gold);g.rotate(tau/8);
    }
    circle(0,0,45,brass(-45,90),'#4e1419',4);
    for(let j=0;j<4;j++){
      panel(-6,-80,12,65,5,'#ffd47c','#692111',2);
      light(0,-72,13,brass(-85,26));g.rotate(tau/4);
    }
    circle(0,0,29,brass(-29,58),'#723319',4);
    light(0,0,18,'#c71b3a');
    g=display;
  }
  function roulette(t,win,result,turn,ballAngle){
    if(!rotor)buildRotor();
    const done=t>=.84;
    panel(0,0,W,H,0,grad(0,H,'#051420','#0d5649','#072726'));
    for(let i=-100;i<1400;i+=56){
      for(const s of [-1,1])poly([i,0,i+s*H,H],null,'#f0df9511',2);
    }
    g.save();g.translate(248,232);
    circle(0,0,227,grad(-230,460,'#fff1a5','#7b301b','#a53619','#ffb061'),black,6);
    circle(0,0,217,grad(-211,422,'#230c1e','#7f2920','#41101c'),'#ffbb5d',4);
    for(let i=0;i<12;i++){
      poly([0,-215,6,-206,0,-198,-6,-206],brass(-215,17));
      g.rotate(tau/12);
    }
    g.save();g.rotate(turn);g.drawImage(rotor,-200,-200);g.restore();
    // The ball travels against the rotor, hops over the frets and drops in.
    const drop=t<0?0:clamp((t-.52)/.30);
    const r=t<0&&resting?132:206-74*drop+16*Math.sin(drop*tau*2)*(1-drop);
    const x=r*Math.sin(ballAngle),y=-r*Math.cos(ballAngle);
    circle(x+4,y+6,13,'#0d0518b0');
    light(x,y,13,grad(y-13,26,'white','#faf7e8','#ada591'));
    g.restore();
    const name=!result?'ZERO':order.indexOf(result)%2?'RED':'BLACK';
    const message=t<0?'STRAIGHT UP':done?result+'  '+name:'NO MORE BETS';
    panel(492,16,637,96,15,done?lacquer(result,16,96):'#071b20',brass(16,96),5);
    word(message,810,69,66,done?(win?mint:paper):paper,594,true);
    for(const side of [-1,1]){
      const a=810+side*162, bet=side<0, n=bet?pick:target, c=bet?gold:mint;
      panel(a-148,133,296,185,14,'#06161c',c,6);
      word(bet?'BET':'+20%',a,172,54,c,214);
      panel(a-132,207,264,98,9,lacquer(n,207,98),'#ecce96',3);
      word(n,a,265,99,'#fff7dc',214);
    }
    for(let i=-2;i<=2;i++){
      const a=810+i*126,n=mod(pick+i,37),c=i===0?gold:n===target?mint:'#e1bb82';
      panel(a-58,342,116,97,10,lacquer(n,345,91),c,i===0?8:3);
      word(n,a,396,70,n===target?mint:paper,94,true);
      if(!i)poly([a-22,326,a+22,326,a,352],gold,black,2);
    }
  }
  function plaque(x,heading,value,footer,c){
    const trim=brass(25,414);
    panel(x-151,31,302,402,42,trim,black,6);
    panel(x-141,41,282,382,34,'#23101e',black,4);
    for(const y of [71,393])for(const s of [-1,1])light(x+s*118,y,8,c);
    word(heading,x,92,61,c,210,true);
    for(let j=0;j<6;j++) {
      const w=131-Math.abs(3-j)*8;
      poly([x-w,156+24*j,x+w,156+24*j,x+w-12,172+24*j,x-w+12,172+24*j],trim);
    }
    circle(x,232,106,'#140819',black,6);
    circle(x,232,99,grad(129,206,c,'#4d1328','#0a101f'),c,5);
    circle(x,232,84,grad(148,168,'#38172d','#0c1020'),black,4);
    word(value,x,244,159,c,132);
    word(footer,x,381,51,c,233);
  }
  function ladder(t,win){
    const risk=pick+1, reached=t>=0&&stopResult.miss?1+spin%Math.max(1,risk-1):risk;
    const climb=Math.floor(clamp(t/.62)*reached);
    const level=t<0?0:win?climb:Math.round(climb*(1-clamp((t-.68)/.2)));
    const done=t>=.87;
    panel(0,0,W,H,0,grad(0,H,'#180c20','#751528','#260a1e'));
    for(let i=0;i<15;i++){
      const x=43+i*76;
      poly([x-39,2,x,215,x+39,2],'#ffa35431');
      poly([x-39,H,x,245,x+39,H],'#ffa35431');
    }
    plaque(183,'RISIKO',t<0?risk:level,t<0?'RUNG':done?(win?'BANKED':'BUST'):'CLIMB',done&&!win?red:gold);
    plaque(967,'BONUS',target+1,'+20%',mint);
    panel(365,5,420,454,21,brass(5,454),black,6);
    panel(376,17,398,430,17,'#140a1d','#562125',5);
    for(let i=0;i<6;i++){
      const y=406-i*70, chosen=pick===i, hot=target===i, lit=level>i, current=level===i+1;
      const fill=lit?grad(y-30,60,'#fffcb2','#edad21','#aa530f'):
        hot?grad(y-30,60,'#198a71','#022c31'):grad(y-30,60,'#9b2336','#4c1024');
      const border=chosen?gold:hot?mint:'#bd7859';
      panel(446,y-29,258,58,11,fill,border,chosen?7:3);
      word(i+1,575,y+5,55,lit?paper:hot?mint:chosen?gold:paper,108);
      if(hot){
        for(const x of [487,663])poly([x-13,y,x,y-16,x+13,y,x,y+16],mint,black,3);
      }
      for(const s of [-1,1]){
        const x=575+s*163;
        if(chosen)poly([x+s*23,y-26,x-s*30,y,x+s*23,y+26],gold,black,3);
        else light(x,y,15,lit?gold:'#7b272e');
        if(current)light(575+s*109,y,13,paper);
      }
    }
  }
  function setting(){
    if(!count)return '';
    return type==='roulette'?'Pocket '+pick:'Rung '+(pick+1);
  }
  function draw(t=-1,win=false,result=pick,turn=angle,ballAngle=marble){
    if(type==='roulette')roulette(t,win,result,turn,ballAngle);
    else ladder(t,win);
    panel(6,6,W-12,H-12,29,null,t>=.87?stopResult.rim:brass(0,H),10);
    if(t<0||t===1){
      const outcome=t<0?'':type==='roulette'?' • Landed on '+result:win?' • Banked':' • Dropped to zero';
      canvas.setAttribute('aria-label',type+' • '+setting()+' • +20% on '+(type==='roulette'?target:target+1)+outcome+(t<0?'':' • '+stopResult.label));
    }
  }
  function show(next,machineId){
    if(type===next&&id===machineId)return;
    cancelAnimationFrame(frame);frame=0;type=next;id=machineId;
    count=type==='roulette'?37:type==='ladder'?6:0;
    canvas.style.display=count?'block':'none';
    if(!count)return;
    target=Math.floor((id*.61803398875%1)*count);
    pick=type==='roulette'?mod(target+(id%2?1:-1)*(2+Math.floor(id/2)%4),37):2;
    angle=marble=spin=0;resting=false;
    draw();
  }
  function adjust(dir){
    if(!count||frame)return;
    pick=mod(pick+Math.sign(dir),count);
    draw();
  }
  function play(duration,won,outcome='',wager=spin+1){
    if(!count)return false;
    cancelAnimationFrame(frame);
    stopResult=verdict(won,outcome);spin=wager;
    const start=performance.now();
    // A crooked spin slips one fret. An ordinary loss can finish anywhere
    // else on the wheel except the chosen pocket and its neighbors.
    const offset=won?0:stopResult.rig?(id%2?-1:1):2+(spin*13+id)%34;
    const slot=mod(order.indexOf(pick)+offset,37);
    const stop=mod(-pitch*slot-angle,tau)+tau*2;
    function tick(now){
      const t=duration>0?clamp((now-start)/duration):1;
      const u=clamp(t/.84);
      const turn=angle+stop*(1-(1-u)**2);
      const hop=stopResult.rig?offset*pitch*clamp((t-.62)/.14)*clamp((.91-t)/.08):0;
      const ball=marble-(marble+tau*3)*(1-(1-u)**2)+.17*Math.sin(u*10*tau)*u*(1-u)-hop;
      draw(t,won,order[slot],turn,ball);
      if(t<1)frame=requestAnimationFrame(tick);
      else {angle=mod(turn,tau);marble=0;resting=true;frame=0}
    }
    tick(start);
    return pick===target;
  }
  return {show,adjust,setting,play,aimed:()=>!!count&&pick===target};
}
