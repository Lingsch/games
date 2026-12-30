// Cabinet inserts use the same registration as the curved drums.
export function variant(id, boss) {
  if (boss || id === 666) return 'reels';
  return ['wheel', 'reels', 'pachinko', 'pusher'][id % 4];
}

// Only the engine awards cash. The inserts use the saved wager number to
// vary the animation without drawing again or changing the chosen target.
const verdicts={
  miss:{label:'MISS',rim:'#ff5360',miss:true},
  rig:{label:'RIGGED',rim:'#ffae44',rig:true},
  cash:{label:'HIT',rim:'#7fffd4'},
  jackpot:{label:'JACKPOT',rim:'#ffe470',jackpot:true}
};
export const verdict=(won,outcome)=>won
  ?outcome==='cash'?verdicts.cash:verdicts.jackpot
  :outcome==='miss'?verdicts.miss:verdicts.rig;

export function board(root, mechanism=null) {
  const W = 992, H = 400, TAU = 2 * Math.PI;
  const dark = '#210c18', red = '#a32132', ivory = '#fff1bf', mint = '#8effdb';
  function surface(w, h) {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    return el;
  }
  const canvas = surface(W, H), back = surface(W, H);
  canvas.className = 'playfield';
  canvas.style.cssText = 'position:absolute;inset:auto;left:50%;top:var(--cy);width:calc(var(--u) * 2.39);height:calc(var(--u) * .964);transform:translate(-50%,-50%);pointer-events:none;display:none;z-index:1;border-radius:3% / 7%;';
  canvas.setAttribute('role', 'img');
  root.append(canvas);
  let g = canvas.getContext('2d'), type = 'reels', id, aim, goal, frame, wheelAt = 0;
  let spin=0,result;
  const ctx = g;
  function gradient(x,y,a,b,...colors) {
    const paint = g.createLinearGradient(x,y,a,b);
    colors.forEach((c,i) => paint.addColorStop(i/(colors.length-1),c));
    return paint;
  }
  const gold = (y,h) => gradient(0,y,0,y+h,'#ffe3a0','#bc6424','#fff1a3','#e99636','#6b3021');
  const ruby = (y,h) => gradient(0,y,0,y+h,'#fb6861','#a81829','#570f22');
  const jade = (y,h) => gradient(0,y,0,y+h,'#48dcb0','#087167','#04333c');
  function ink(fill, stroke, width = 2) {
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.lineWidth = width; g.strokeStyle = stroke; g.stroke(); }
  }
  function path(points, fill, stroke, width) {
    g.beginPath();
    for (let i=0;i<points.length;i+=2) g.lineTo(points[i],points[i+1]);
    if (fill) g.closePath();
    ink(fill,stroke,width);
  }
  function rect(x,y,w,h,r,fill,stroke,width) {
    g.beginPath(); g.roundRect(x,y,w,h,r); ink(fill,stroke,width);
  }
  function dot(x,y,r,fill,stroke,width) {
    g.beginPath(); g.arc(x,y,r,0,TAU); ink(fill,stroke,width);
  }
  function star(x,y,r,color) {
    const pts=[];
    for(let i=0;i<10;i++) {
      const a=(i-2.5)*TAU/10, d=i%2?r*.45:r;
      pts.push(x+Math.cos(a)*d,y+Math.sin(a)*d);
    }
    path(pts,color);
  }
  function text(word,x,y,size,color=ivory,max=W) {
    g.textAlign='center';
    g.textBaseline='middle';
    g.font='bold '+size+'px Georgia,serif';
    g.fillStyle=dark; g.fillText(word,x,y+3,max);
    g.fillStyle=color; g.fillText(word,x,y,max);
  }
  function skull(x,y,r,fill,shadow) {
    g.save(); g.translate(x,y); g.scale(r/24,r/24);
    dot(0,-4,21,fill);
    rect(-13,3,26,19,4,fill);
    for (const s of [-1,1]) {
      dot(s*9,-2,6.6,shadow);
      path([s*4,14,s*4,23],null,shadow,3);
    }
    path([0,4,4,11,-4,11],shadow);
    g.restore();
  }
  function glow(x,y,r,color) {
    const p=g.createRadialGradient(x,y,0,x,y,r);
    p.addColorStop(0,color);p.addColorStop(1,color.slice(0,7)+'00');dot(x,y,r,p);
  }
  function pin(x,y,r=10) {
    dot(x,y+5,r+2,'#140b18bb');
    dot(x,y,r,gold(y-r,2*r),'#481c18');
    dot(x-r*.21,y-r*.44,r*.35,'#fff6ce');
  }
  function pointer(x,y) {
    path([x-28,y-28,x+28,y-28,x,y],gold(y-28,28),dark,4);
    path([x-13,y-22,x+13,y-22,x,y-8],red);
  }
  function velvet() {
    rect(0,0,W,H,0,gradient(0,0,0,H,'#120d1a','#50142b','#240b1b'));
    for(let i=-H;i<W+H;i+=53) {
      for(const s of [-1,1]) path([i,0,i+s*H,H],null,'#ffb1601f',2);
    }
    for (const s of [-1,1]) {
      g.save();
      if(s<0) {g.translate(W,0);g.scale(-1,1);}
      for(const y of [0,H]) {
        g.save();g.translate(0,y);if(y)g.scale(1,-1);
        path([0,0,102,0,56,21,32,21,20,33,20,66,0,100],gold(0,95));
        path([0,0,64,0,17,17,0,68],dark);
        g.restore();
      }
      g.restore();
    }
  }
  function seal(x,y,w,h,word,active,selected) {
    if(active)glow(x,y,h*1.8,'#36faca88');
    rect(x-w/2,y-h/2,w,h,10,active?jade(y-h/2,h):ruby(y-h/2,h),selected?'#ffdd6a':active?mint:'#c07e45',selected?7:3);
    text(word,x,y+2,h*.7,active?mint:ivory,w-13);
  }
  // Pachinko. The route joins the centers of staggered pins with short arcs.
  const pocket = i => 176+i*160;
  const force = i => (i*20+10)+'%';
  function pegboard() {
    rect(96,15,800,370,40,gold(12,372),dark,7);
    rect(106,25,780,346,33,gradient(0,25,0,370,'#071524','#164954','#081126'),dark,5);
    for(let i=0;i<5;i++) {
      const x=pocket(i);
      if(i===goal)rect(x-67,30,134,332,22,'#24ffd429');
      if(i===aim) {
        rect(x-66,30,132,327,22,'#ffcc4124','#ffdc84',3);
        if(i!==goal)pointer(x,59);
      }
      for(let j=0;j<6;j++) {
        const y=94+36*j;
        pin(x+(j%2?0:-40),y,9);
        if(j%2===0||i<4)pin(x+(j%2?80:40),y,9);
      }
      if(i!==4)rect(x+75,277,10,99,5,gold(277,97),dark);
      if(i===goal)text('+20%',x,56,42,mint,120);
      seal(x,345,137,64,force(i),i===goal,i===aim);
    }
    for(const x of [50,W-50]) {
      rect(x-28,63,56,277,26,gold(63,277),dark,4);
      rect(x-20,72,40,256,19,'#210f22',dark,3);
      for(let j=0;j<5;j++) {
        const y=92+j*43;
        path([x-14,y+14,x,y-2,x+14,y+14],null,j<=aim?'#ffc453':'#663535',7);
      }
      skull(x,298,17,'#f9d494',dark);
    }
  }
  function ball(t,win) {
    const x=pocket(aim);
    if(t<0)glow(x,74,51,'#ffda7080');
    if(t>.57&&result.rig){
      const drop=Math.min(1,(t-.57)/.27);
      const pinX=x+(aim===4||aim&&spin%2===0?1:-1)*42*drop;
      const pinY=274+28*drop*drop;
      dot(x,274,11,'#03121c','#d7ac5f',3);
      path([pinX+15*drop,pinY-29*drop,pinX,pinY],null,'#b99566',9);
      pin(pinX,pinY);
    }
    // Tuck the launch into the left rail before crossing to the selected lane.
    function point(u) {
      if(u<.13) return [50,303-241*u/.13];
      if(u<.32) {
        const v=(u-.13)/.19;
        return [50+(x-90)*v,62+9*v-84*v*(1-v)];
      }
      const v=(u-.32)/.68*6,j=Math.min(5,Math.floor(v)),k=v-j;
      const side=aim===4?-1:aim===0?1:spin%2?1:-1;
      // A loose ball veers into the next lane. On a rig the ball jams
      // against the brass divider instead, ready for inspection.
      const drift=t>=0&&result?.miss?side*40:0;
      const here=x+(j%2?0:-40)+Math.max(0,j-2)*drift;
      const next=j===5?x+(win?0:drift?4*drift:side*80):x+(j%2?-40:0)+Math.max(0,j-1)*drift;
      return [here+(next-here)*k,71+j*36+k*(j===5?47:36)-81*k*(1-k)];
    }
    if(t<0)t=0;
    const [a,b]=point(t);
    for(let i=5;i>0;i--) {
      const p=point(Math.max(0,t-.009*i));dot(...p,14-i*1.7,'#afffff5e');
    }
    glow(a,b,48,'#8cfff2b0');
    const metal=g.createRadialGradient(a-5,b-6,1,a,b,17);
    ['white','#dff9ff','#659594','#233548','#afffeb'].forEach((c,i)=>metal.addColorStop(i/4,c));
    dot(a,b,16,metal,'#fff8cd',2);
  }

  // The pusher table recedes from the payout lip toward the five coin slots.
  function coinStamp() {
    const token=surface(112,112);
    g=token.getContext('2d');
    dot(56,56,53,gold(2,108),'#451a15',3);
    dot(56,56,44,gradient(5,6,75,88,'#ba4c0f','#ffde66','#da6d0d'),'#833100',3);
    for(let i=0;i<20;i++)dot(56+Math.cos(i*TAU/20)*38,56+Math.sin(i*TAU/20)*38,2.3,'#ffec9c');
    skull(56,59,27,'#9f4909','#f9af2b');
    skull(56,55,26,'#fff296','#ce701b');
    g=ctx;
    return token;
  }
  const token=coinStamp();
  function coin(x,y,r,squash=.57) {
    g.save();g.translate(x,y);g.scale(1,squash);
    dot(2,11,r+1,'#2b0e10a0');
    dot(0,6,r,'#954013',dark);
    g.drawImage(token,-r,-r,2*r,2*r);
    g.restore();
  }
  const lane = (i,y) => W/2+(i-2)*(129+y*.165);
  function machine() {
    path([151,44,841,44,978,360,14,360],gradient(0,80,0,330,'#151124','#11736a','#071928'),gold(44,316),13);
    for(const x of [76,916]) {
      g.save();g.translate(x,153);g.rotate(x<150?.39:-.39);
      rect(-23,-99,46,201,22,gold(-99,201),dark,4);
      for(let j=-2;j<=2;j++)pin(0,j*38,12);
      g.restore();
    }
    for(let i=0;i<5;i++) {
      const x=lane(i,46);
      seal(x,45,127,63,i===goal?'+20%':String(i+1),i===goal,i===aim);
      rect(x-49,81,98,16,8,'#110b16','#d9864b',3);
    }
    rect(20,330,952,58,18,gold(330,58),dark,5);
    rect(38,339,916,38,14,'#160c16',dark);
    for(let j=0;j<5;j++) star(lane(j,346),357,15,j===goal?mint:'#975333');
  }
  function pusher(t,win) {
    const u=Math.max(0,t),push=Math.sin(Math.PI*Math.max(0,u-.20)/.8)**2;
    const top=116+67*push;
    path([lane(-.45,90),97,lane(4.45,90),97,lane(4.45,top),top,lane(-.45,top),top],gradient(0,90,0,top,'#49232b','#d17030','#451322'));
    for(let j=0;j<5;j++) {
      const a=lane(j,top);
      rect(a-72,top-15,144,39,6,j===aim?ruby(top-15,39):gold(top-15,39),dark,4);
      for(const s of [-1,1])pin(a+s*54,top+3,7);
      path([a-17,top-5,a,top+9,a+17,top-5],null,dark,6);
    }
    if(t>=0&&result.rig&&u>.5)rect(lane(aim,328)-83,322,166,22,5,ruby(322,22),dark,4);
    for(let row=0;row<4;row++)for(let j=0;j<5;j++) {
      const f=19*row+id*13+j*7;
      const shift=j===aim?Math.min(1,Math.max(0,(u-.26)*3)):push;
      const reach=t>=0&&result.miss?15+spin%3*6:52;
      const y=157+row*45+(j===aim?reach:39)*shift+Math.cos(f)*5;
      for(const side of [-1,1]) {
        const x=lane(j,y)+side*(31+row*1.6)+7*Math.sin(f+side);
        if(row===3&&j===aim&&win&&u>.52) {
          const fall=(u-.52)/.48;
          coin(x+side*13*fall,y+94*fall*fall,42-13*fall,.58+.4*Math.sin(fall*3));
        } else coin(x,y,33+row*3);
      }
      if((row===1||row===2)&&(f%3!==1))coin(lane(j,y),y-13,38,.64);
    }
    const drop=Math.min(1,u*3),y=98+119*drop*drop-15*Math.sin(drop*TAU);
    glow(lane(aim,y),y,70,'#fff22b9a');
    coin(lane(aim,y),y,39,1-.36*drop);
    if(drop>.66)pointer(lane(aim,65),y-33);
    if(t>.52&&result.rig){
      // Fingers reach up through the slot and hold the last stack back.
      const reach=Math.min(1,(t-.52)/.19);
      g.save();g.translate(lane(aim,328),436-65*reach);
      for(let i=0;i<4;i++){
        const x=(i-1.5)*29,tip=[-40,-65,-60,-42][i];
        for(const [a,b] of [[20,-10],[-10,tip]]){
          path([x*.8,a,x,b],null,dark,22);
          path([x*.8,a,x,b],null,ivory,11);
          dot(x,b,10,ivory,dark,3);
        }
      }
      g.restore();
    }
  }

  const wedge=TAU/12;
  const sector=i=>i+Math.floor(i/2);
  function wheelCase() {
    for(let i=0;i<2;i++) {
      const x=i?813:179;
      for(let j=0;j<5;j++) {
        const y=143+31*j, w=161-9*j;
        path([x-w,y-11,x+w,y-11,x+w-19,y+8,x-w+19,y+8],gold(y-11,19),dark,3);
      }
      dot(x,200,117,gold(83,234),dark,7);
      dot(x,200,102,i?jade(90,210):ruby(90,210),dark,5);
      dot(x,200,94,null,i?mint:'#ffce69',2);
      for(const a of [-1,1])star(x+a*69,211,14,i?mint:ivory);
      text(i?'+20%':'PICK',x,154,42,i?mint:ivory);
      text(1+(i?goal:aim),x,229,100,ivory);
      if(aim===goal)glow(x,196,143,'#75ffd734');
    }
    dot(496,200,198,gold(2,396),dark,4);
    dot(496,200,184,dark);
  }
  function wheel(angle) {
    g.save();g.translate(496,200);g.rotate(angle);
    for(let i=0;i<12;i++) {
      const n=i-Math.floor(i/3), lose=i%3===2;
      const picked=!lose&&aim===n, active=!lose&&goal===n;
      g.beginPath();g.moveTo(0,0);
      g.arc(0,0,174,-Math.PI/2-wedge/2,-Math.PI/2+wedge/2);g.closePath();
      ink(lose?'#171224':active?jade(-173,145):n%2?ruby(-173,145):'#59132b',picked?'#fff1a2':'#dd9749',picked?6:3);
      if(lose)skull(0,-125,24,ivory,dark);
      else text(n+1,0,-122,58,active?mint:ivory);
      if(picked)star(0,-76,16,'#ffdd5b');
      g.rotate(wedge/2);
      pin(0,-176,8);
      g.rotate(wedge/2);
    }
    dot(0,0,62,gold(-62,124),dark,5);
    dot(0,0,51,ruby(-51,102),dark,4);
    skull(0,0,35,ivory,dark);
    g.restore();
    pointer(496,38);
  }
  function label(stop='') {
    canvas.setAttribute('aria-label',type+' • '+setting()+' • +20% on '+(type==='pachinko'?force(goal):goal+1)+stop);
  }
  function redraw() {
    label();
    if(mechanism)return render(-1,false);
    g=back.getContext('2d');
    velvet();
    if(type==='pachinko')pegboard();
    if(type==='pusher')machine();
    if(type==='wheel')wheelCase();
    g=ctx;
    render(-1,false);
  }
  function render(t,win,angle=wheelAt) {
    if(mechanism){
      // The presentation consumes the same aim and wheel angle as a stock board.
      ctx.save();
      ctx.clearRect(0,0,canvas.width,canvas.height);
      mechanism(ctx,{id,aim,goal,t,won:win,result:t<0?null:result,angle,spin});
      ctx.restore();
      if(t===1)label(' • '+result.label);
      return
    }
    g.drawImage(back,0,0);
    if(type==='pachinko')ball(t,win);
    if(type==='pusher')pusher(t,win);
    if(type==='wheel')wheel(angle);
    if(t>.8) {
      g.save();g.globalAlpha=Math.min(1,(t-.8)*6);
      rect(5,5,W-10,H-10,22,null,result.rim,10);
      if(win)for(let j=0;j<16;j++){
        const a=(j+1)*TAU/16;
        star(496+Math.cos(a)*449,200+Math.sin(a)*171,9+9*Math.sin(j*7+t*36),ivory);
      }
      g.restore();
    }
    if(t===1)label(' • '+result.label);
  }
  function setting() {
    if(type==='pachinko')return 'Launch '+force(aim);
    if(type==='pusher')return 'Lane '+(aim+1);
    if(type==='wheel')return 'Sector '+(aim+1);
    return '';
  }
  function show(next,machineId) {
    if(!['pachinko','pusher','wheel'].includes(next))next='reels';
    if(type===next&&machineId===id)return;
    cancelAnimationFrame(frame);
    frame=0;
    type=next;
    id=machineId;
    canvas.style.display=type==='reels'?'none':'block';
    if(type==='reels')return;
    if(mechanism){
      const [w,h]=({2:[700,900],3:[1000,580],4:[800,800]})[id];
      canvas.width=w;canvas.height=h;
      canvas.removeAttribute('style')
    }
    aim=type==='wheel'?0:2;
    goal=({2:3,3:1,4:5})[id]??((id*17+Math.floor(id/4)*3)%(type==='wheel'?8:5));
    wheelAt=spin=0;
    redraw();
  }
  function adjust(dir) {
    if(type==='reels'||frame)return;
    const count=type==='wheel'?8:5;
    aim=(aim+count+Math.sign(dir))%count;
    redraw();
  }
  function play(duration,won,outcome='',wager=spin+1) {
    if(type==='reels') return false;
    cancelAnimationFrame(frame);
    result=verdict(won,outcome);spin=wager;
    const start=performance.now(),from=wheelAt;
    const skull=(Math.floor(aim/2)+(result.miss?1+spin%3:0))%4;
    const stop=-wedge*(won?sector(aim):2+3*skull);
    const turn=2*TAU+(stop-from+TAU)%TAU;
    function tick(now) {
      const t=duration>0?Math.min(1,Math.max(0,(now-start)/duration)):1;
      const slip=result.rig?wedge*Math.max(0,Math.min(1,(t-.45)*4,(.96-t)*10)):0;
      render(t,won,from+turn*(1-(1-t)**3)-slip);
      if(t<1) frame=requestAnimationFrame(tick);
      else {wheelAt=stop;frame=0;}
    }
    tick(start);
    return aim===goal;
  }
  return {show,play,adjust,setting,aimed:()=>type!=='reels'&&aim===goal};
}
