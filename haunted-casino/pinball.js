import {verdict} from './board.js?v=130';

// The mint lane scores the aim bonus. The crooked gate is a separate puzzle.
export function pinball(root) {
  const canvas=document.createElement('canvas');
  const W=canvas.width=1150,H=canvas.height=464,pi=Math.PI;
  canvas.className='playfield';
  canvas.style.cssText='position:absolute;inset:auto;left:50%;top:var(--cy);width:calc(var(--u) * 2.39);height:calc(var(--u) * .964);transform:translate(-50%,-50%);pointer-events:none;display:none;z-index:1;border-radius:3% / 7%';
  canvas.setAttribute('role','img');
  root.append(canvas);
  const g=canvas.getContext('2d');
  g.translate(W/2,0);
  g.lineCap='round';
  g.lineJoin='round';
  const gold='#ffda54',mint='#70ffcd',dark='#150b22',cream='#fff3ce';
  const lanes=['Left rail','Center rail','Right rail'];
  let active=false,id,pick=1,target=0,frame=0;
  let result,spin=0;
  const clamp=x=>Math.min(1,Math.max(0,x));
  function ease(x) {
    x=clamp(x);
    return x*x*(3-2*x);
  }
  function gradient(a,b,...colors) {
    const f=g.createLinearGradient(0,a,0,b);
    colors.forEach((color,i)=>f.addColorStop(i/(colors.length-1),color));
    return f;
  }
  const brass=(a,b)=>gradient(a,b,'#ffffbb','#e6a33d','#8b391d','#f6b966','#fff9bd');
  function paint(c,b,w) {
    if(c){g.fillStyle=c;g.fill()}
    if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke()}
  }
  function box(x,y,w,h,r,c,b,n=3) {
    g.beginPath();g.roundRect(x,y,w,h,r);paint(c,b,n);
  }
  function dot(x,y,r,c,b,n=3) {
    g.beginPath();g.arc(x,y,r,0,pi*2);paint(c,b,n);
  }
  function poly(points,c,b,n=3) {
    g.beginPath();
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    g.closePath();paint(c,b,n);
  }
  function label(s,x,y,size,color,limit) {
    g.font='900 '+size+'px Arial,sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle=dark;g.fillText(s,x,y+4,limit);
    g.fillStyle=color;g.fillText(s,x,y,limit);
  }
  function shine(x,y,r,color) {
    const light=g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);light.addColorStop(1,color+'00');
    dot(x,y,r,light);
  }
  function star(x,y,r,c) {
    const d=.24*r;
    poly([x,y-r,x+d,y-d,x+r*.8,y,x+d,y+d,x,y+r,x-d,y+d,x-r*.8,y,x-d,y-d],c);
  }
  function bulb(x,y,r,lit) {
    dot(x,y,r+3,dark);
    dot(x,y,r,lit?'#ffdf6a':'#993447','#e58844',2);
    if(lit)shine(x,y,r*3.5,'#ffb62b');
    dot(x-1,y-2,r*.6,lit?'#fffec0':'#ed6551');
  }
  // Mirrored banks of bulbs, return lanes and slingshots.
  function side(t,win) {
    const rail=brass(27,367);
    g.beginPath();
    g.moveTo(326,44);g.bezierCurveTo(531,-11,592,182,473,252);
    g.lineTo(251,353);
    for(const [c,w] of [[dark,48],[rail,38],['#561431',24],['#f15448',8]])paint(null,c,w);
    poly([267,388,519,278,551,296,551,437,281,437],'#520e2a',rail,6);
    for(let i=0;i<7;i++){
      const x=284+i*40;
      bulb(x,408-i*14,10,win&&t>.75||i%3!==Math.floor(Math.max(0,t)*18)%3);
    }
    poly([281,292,408,242,468,246,277,333],gradient(243,336,'#fe4837','#660d26'),rail,8);
    for(const x of [288,343,398])dot(x,307-(x-288)*.42,6,cream);
    for(let j=0;j<6;j++){
      const a=-1.25+j*.43;
      bulb(408+103*Math.cos(a),142+91*Math.sin(a),8,j%2===Math.floor(Math.max(0,t)*14)%2);
    }
  }
  function bumper(x,pulse) {
    g.save();g.translate(x,160);
    g.scale(1+.11*pulse,1+.11*pulse);
    if(pulse)shine(0,0,137,'#ffc530');
    dot(0,8,82,dark);
    dot(0,0,80,brass(-80,80),dark,5);
    dot(0,0,68,gradient(-70,70,'#ff683e','#a3082c','#490425'),cream,4);
    dot(0,0,53,pulse>.3?'#ec5321':'#440820','#ffab4e',3);
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      dot(60*Math.cos(a),60*Math.sin(a),4,cream);
    }
    // Ivory skull on a sprung cap.
    dot(0,-9,36,cream);
    box(-21,2,42,37,6,cream);
    for(const k of [-1,1]){
      dot(15*k,-9,11,dark);
      if(pulse)dot(k*15,-8,6,'#ff3814');
      box(k*8-2,25,4,15,2,dark);
    }
    poly([0,0,7,15,-7,15],dark);
    g.restore();
  }
  function gate(i,t,win) {
    const x=(i-1)*194,selected=i===pick,bonus=i===target;
    const scored=selected&&win&&t>.91,closed=selected&&t>=0&&result.rig?ease((t-.64)/.105):0;
    const trim=selected?gold:bonus?mint:'#cb8450';
    if(selected||bonus)shine(x,72,129,bonus?'#04b683':'#c96513');
    box(x-89,21,178,86,20,bonus?gradient(25,110,'#127860','#002328'):gradient(25,110,'#92173a','#320823'),trim,selected?10:5);
    label(scored?'PAID':bonus?'+20%':['L','C','R'][i],x,68,bonus||scored?53:63,bonus||scored?mint:cream,153);
    for(const k of [-1,1]){
      box(x+k*82-7,97,14,48,7,brass(97,145),dark,2);
      dot(x+k*82,138,9,cream,dark);
    }
    if(selected){
      for(let j=0;j<2;j++){
        const y=128+30*j;
        poly([x-34,y+21,x,y,x+34,y+21,x+34,y+36,x,y+15,x-34,y+36],gold,dark,4);
      }
    }
    if(closed){
      g.save();g.translate(x,115);g.scale(1,closed);
      for(let j=-2;j<=2;j++)poly([j*29-14,-10,j*29+14,-10,j*29,9],cream,dark,3);
      box(-79,-26,158,19,6,'#d51e36',dark,5);
      for(let j=-2;j<=2;j++)dot(j*30,-17,5,'#fff0bb');
      g.restore();
    }
  }
  // Positive angles lower both tips toward the drain.
  function flipper(k,angle) {
    g.save();g.translate(k*226,322);g.scale(-k,1);g.rotate(angle);
    const outline=()=>{
      g.beginPath();g.moveTo(0,-31);g.lineTo(147,-19);
      g.arc(147,0,19,-pi/2,pi/2);g.lineTo(0,31);g.arc(0,0,31,pi/2,pi*1.5);g.closePath();
    };
    g.save();g.translate(0,10);outline();paint(dark,dark,8);g.restore();
    outline();paint(gradient(-30,29,'#ffefa7','#ffc45d','#ff7937','#9b1d24'),dark,6);
    outline();paint(null,'#fa4032',7);
    poly([28,-15,146,-9,139,-3,28,-3],cream);
    dot(0,0,20,brass(-21,21),dark,4);dot(0,0,9,dark);
    g.restore();
  }
  function sphere(x,y) {
    dot(x+4,y+11,24,'#05041787');
    const steel=g.createRadialGradient(x-9,y-13,0,x-5,y-6,29);
    ['#ffffff','#e2fcff','#97c6de','#2f4f7b','#100d29','#d2f4ff'].forEach((v,i)=>steel.addColorStop(i/5,v));
    dot(x,y,23,steel,'#ecfaff',2);
    dot(x-8,y-10,6,'#fff');dot(x+10,y+12,3,gold);
  }
  // Ballistic arcs between impulse events. The selected gate can only close
  // on the exposed trick, never after a successful challenge.
  function flight(t,win) {
    const miss=result?.miss;
    const x=(pick-1)*194+(miss?(spin%2?1:-1)*96:0),y=miss?173:144;
    const arc=(a,b,x1,y1,x2,y2)=>{
      const q=(t-a)/(b-a);
      return [x1+(x2-x1)*q,y1+(y2-y1)*q-930*(t-a)*(b-t)];
    };
    if(t<.09){
      const a=.32-.39*ease(t/.09);
      return [-226+130*Math.cos(a)+44*Math.sin(a),322+130*Math.sin(a)-44*Math.cos(a)];
    }
    if(t<.355)return arc(.09,.355,-99,269,274,161);
    if(t<.57)return arc(.355,.57,274,161,99,269);
    if(t<.78)return arc(.57,.78,99,269,x,y);
    if(!win)return arc(.78,1,x,y,0,434);
    return [x,144-78*Math.sin(clamp((t-.78)/.12)*pi/2)];
  }
  function draw(t=-1,win=false) {
    const flash=t>.78;
    const pulse=1-clamp(Math.abs(t-.355)/.065);
    box(-575,0,W,H,0,gradient(0,H,'#160c27','#184455','#11253a','#190c26'));
    for(let i=0;i<18;i++){
      const a=i*pi/9;
      poly([0,340,760*Math.cos(a),340+760*Math.sin(a),760*Math.cos(a+.14),340+760*Math.sin(a+.14)],'#fce8dc0b');
    }
    box(-563,12,1126,440,27,null,flash?result.rim:brass(0,H),13);
    for(const k of [-1,1]){
      g.save();g.scale(k,1);side(t,win);g.restore();
      star(k*172,247,22,cream);star(k*220,215,12,'#fabb5e');
      bumper(k*378,k===1?pulse:0);
    }
    for(let i=0;i<3;i++)gate(i,t,win);
    box(-118,382,236,67,21,dark,brass(380,450),5);
    label(flash?result.label:'PINBALL',0,418,47,flash?result.rim:cream,214);
    const flip=start=>.32-.62*(ease((t-start)/.105)-ease((t-start-.125)/.14));
    flipper(-1,flip(.028));flipper(1,flip(.508));
    if(t>0&&t<.92){
      for(let n=6;n>0;n--){
        const [x,y]=flight(Math.max(0,t-n*.008),win);
        dot(x,y,21-n*2,win?'#85ffeb65':'#ffc64c66');
      }
    }
    const [x,y]=flight(Math.max(0,t),win);
    if(win&&t>.865){
      const scale=1-ease((t-.865)/.05);
      if(scale>0){g.save();g.translate(x,y);g.scale(scale,scale);sphere(0,0);g.restore()}
    }else if(t<.928)sphere(x,y);
    if(win&&flash){
      for(let i=0;i<12;i++){
        const a=i*pi/6,r=40+clamp((t-.78)*5)*75;
        star(x+r*Math.cos(a),y+r*Math.sin(a),10+5*Math.cos(t*33+i),i%2?mint:cream);
      }
    }
    if(t===1||t<0)canvas.setAttribute('aria-label','Pinball • '+setting()+' • +20% on '+lanes[target]+(t<0?'':' • '+result.label));
  }
  function setting(){return active?lanes[pick]:''}
  function show(next,machineId) {
    const visible=next==='pinball';
    if(active===visible&&machineId===id)return;
    cancelAnimationFrame(frame);frame=0;
    active=visible;id=machineId;spin=0;
    canvas.style.display=active?'block':'none';
    if(!active)return;
    pick=1;target=Math.floor((id*.61803398875%1)*3);
    draw();
  }
  function adjust(dir) {
    if(!active||frame)return;
    pick=(pick+3+Math.sign(dir))%3;draw();
  }
  function play(duration,won,outcome='',wager=spin+1) {
    if(!active)return false;
    cancelAnimationFrame(frame);
    result=verdict(won,outcome);spin=wager;
    const start=performance.now();
    function tick(now){
      const t=duration>0?clamp((now-start)/duration):1;
      draw(t,won);
      frame=t<1?requestAnimationFrame(tick):0;
    }
    tick(start);
    return pick===target;
  }
  return {show,adjust,setting,play,aimed:()=>active&&pick===target};
}
