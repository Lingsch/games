import {verdict} from './board.js?v=130';

export function fruit(root) {
  const canvas=document.createElement('canvas'), W=992, H=400;
  canvas.width=W;canvas.height=H;
  canvas.className='playfield';
  canvas.style.cssText='position:absolute;inset:auto;left:50%;top:var(--cy);width:calc(var(--u) * 2.39);height:calc(var(--u) * .964);transform:translate(-50%,-50%);pointer-events:none;display:none;z-index:1;border-radius:3% / 7%;';
  canvas.setAttribute('role','img');
  root.append(canvas);
  const g=canvas.getContext('2d'), tau=Math.PI*2;
  const ink='#211020', cream='#fff0b4', mint='#76ffcf', yellow='#ffd248', garnet='#b20e2f';
  const fruits=['cherry','lemon','plum','orange','melon','grapes'];
  const mod=(n,k)=>(n%k+k)%k, unit=n=>Math.min(1,Math.max(0,n));
  let mode,id,pick,target,request,stops;
  let result,spin=0;
  const {fade,metal,color,shape,rect,oval,disc,text,star,drawFruit}=fruitShapes(g);
  function lock(x,y,scale) {
    g.save();g.translate(x,y);g.scale(scale,scale);
    shape('M-16 0 V-16 A16 16 0 0 1 16 -16 V0',null,ink,13);
    shape('M-16 0 V-16 A16 16 0 0 1 16 -16 V0',null,cream,6);
    rect(-27,-5,54,39,7,metal(-5,39),ink,4);
    disc(0,9,6,ink);rect(-3,10,6,13,1,ink);g.restore();
  }
  const xReel=i=>172+i*324;
  // A held drum stays still. Only the crooked draw stops a nudge short.
  function drum(i,position) {
    const x=xReel(i);
    g.save();g.translate(x,143);
    rect(-157,-137,314,275,17,metal(-137,275),ink,6);
    rect(-146,-127,292,254,13,fade(-127,254,'#976346','#ffe3ac','#fff7d2','#ffdfa1','#935936'),ink,5);
    g.beginPath();g.rect(-145,-125,290,250);g.clip();
    const start=Math.floor(position);
    for(let j=start-1;j<=start+2;j++) {
      const offset=(j-position)*247;
      if(Math.abs(offset)>240)continue;
      g.save();g.translate(0,offset);g.scale(2.15,2.15);
      drawFruit(mod(j,fruits.length));
      g.restore();
    }
    rect(-145,-126,290,252,0,fade(-126,252,'#4d120556','#fff6b900','#fff6b900','#4d120556'));
    for(const side of [-1,1]) {
      g.save();g.scale(side,1);
      shape('M-146 -25 L-117 0 L-146 25Z',garnet,ink,3);
      g.restore();
    }
    g.restore();
  }
  function fruitBoard(t,win) {
    rect(0,0,W,H,0,fade(0,H,'#1a0b1d','#8d1224','#3b0c1c'));
    const last=(pick+2)%3, wanted=stops[pick];
    for(let i=0;i<3;i++) {
      const held=i===pick, bonus=i===target, x=xReel(i);
      let pos=stops[i];
      if(!held&&t>=0) {
        if(result.jackpot) {
          const u=unit((t-.09)/.65);
          pos=wanted+(i===last?1-u*u*(3-2*u)-.12*Math.sin(Math.PI*u*2):0);
        } else {
          const u=unit(t/(i===last?.88:.64));
          const skip=result.miss?1+(spin+(i===last?2:0))%5:result.rig&&i===last?1:0;
          const steps=12+mod(wanted-pos+skip,6);
          pos+=steps*(1-(1-u)**2.1);
        }
      }
      drum(i,pos);
      if(held) {
        rect(x-152,11,304,265,13,null,yellow,12);
        lock(x-111,49,.97);
      }
      const bg=bonus?fade(298,88,'#188f73','#04534a','#062732'):fade(298,88,'#ea483d','#a21128','#500c22');
      rect(x-145,296,290,91,21,bg,held?yellow:bonus?mint:'#d18137',held?9:5);
      const nudge=t>=0&&i===last&&(result.rig||result.jackpot);
      const caption=nudge?'NUDGE':held?'HELD':'HOLD';
      text(caption,x,bonus?324:347,bonus?43:54,held?yellow:cream,237);
      if(bonus)text('+20%',x,366,43,mint);
      if(nudge) {
        for(const s of [-1,1]) {
          g.save();g.translate(x+s*122,340);
          shape('M-12 -4 H-5 V-20 H5 V-4 H12 L0 15Z',yellow,null);
          g.restore();
        }
      }
    }
  }
  function sovereign(number) {
    disc(0,4,56,'#743711',ink,4);
    disc(0,0,55,metal(-55,110),'#ffde75',2);
    disc(0,0,46,fade(-46,92,'#ac490b','#ffcc4b','#e98b1c'),'#743003',3);
    for(let i=0;i<22;i++) {
      const a=i*tau/22;
      disc(40*Math.cos(a),40*Math.sin(a),2,'#fff1a0');
    }
    text(number,1,5,67,'#7d2d0b');
    text(number,-1,2,67,'#fff2ad');
  }
  function socket(i,t,win,missing) {
    const x=115+(i%3)*213,y=70+Math.floor(i/3)*130;
    const held=i===pick, bonus=i===target;
    g.save();g.translate(x,y);
    rect(-102,-61,204,122,14,fade(-61,122,'#551124','#2c0a1a','#722136'),held?yellow:bonus?mint:'#af7640',held?8:4);
    for(const side of [-1,1]) {
      g.save();g.scale(side,1);
      for(let j=0;j<3;j++)rect(43,-24+j*17,50-7*j,10,4,metal(-24+j*17,10));
      g.restore();
    }
    disc(0,0,58,'#160e1d',bonus?mint:ink,4);
    let face=1, value=i+1;
    if(t>=0&&!held) {
      if(result.jackpot) {
        if(missing)face=unit((t-.11)/.58);
      } else {
        const k=unit(t/(missing?.94:.55+(i%4)*.085));
        const phase=(1-(1-k)**1.8)*7;
        face=Math.abs(Math.cos(Math.PI*phase));
        value=mod(i+Math.round(phase)*4,9)+1;
        if(k===1)value=i+1;
        if(missing&&!win)face*=1-unit((k-.65)/.33);
      }
    }
    if(face>.015) {
      g.save();g.scale(face,1);
      sovereign(value);
      g.restore();
    } else {
      shape('M-21 -28 L0 -8 L21 -28 L29 -20 L9 0 L29 20 L21 28 L0 8 L-21 28 L-29 20 L-9 0 L-29 -20Z','#fb5147');
    }
    if(held||(!missing&&t>.81)||(t>.78&&win))lock(70,21,held?.94:.67);
    if(held) {
      g.save();g.translate(-81,1);
      shape('M-11 -19 L10 0 L-11 19Z',yellow);
      g.restore();
    }
    g.restore();
  }
  function bank(t,win) {
    rect(0,0,W,H,0,fade(0,H,'#1b0a18','#451a20','#1e0813'));
    const missing=(pick+(t>=0&&result.miss?1+spin%3:4+id%4))%9;
    for(let i=0;i<9;i++)socket(i,t,win,i===missing);
    rect(658,8,322,384,23,metal(8,384),ink,5);
    rect(669,19,300,362,18,fade(19,362,'#06312f','#0e6c60','#051e28'),ink,5);
    rect(679,29,280,342,10,null,mint,3);
    text('LOCK',819,82,61,cream);
    for(const x of [709,929])star(x,194,22,mint);
    g.save();g.translate(819,194);g.scale(1.41,1.41);sovereign(target+1);g.restore();
    text('+20%',819,325,65,mint);
  }
  function setting() {
    if(mode==='hold')return 'Lock coin '+(pick+1);
    if(mode==='fruit')return 'Hold '+fruits[stops[pick]];
    return '';
  }
  function draw(t=-1,won=false) {
    if(mode==='fruit')fruitBoard(t,won);
    else bank(t,won);
    if(t>.8)rect(5,5,W-10,H-10,19,null,result.rim,10);
    if(t<0||t===1) {
      const hint=mode==='fruit'?fruits[stops[target]]:'coin '+(target+1);
      const stop=t<0?'':' • '+result.label+(result.rig?(mode==='fruit'?' • One nudge short':' • A coin is missing'):'');
      canvas.setAttribute('aria-label',setting()+' • +20% for '+hint+stop);
    }
  }
  function show(type,machineId) {
    if(type!=='fruit'&&type!=='hold')type='reels';
    if(mode===type&&id===machineId)return;
    cancelAnimationFrame(request);
    request=0;mode=type;id=machineId;spin=0;
    canvas.style.display=type==='reels'?'none':'block';
    if(type==='reels')return;
    const start=mod(id*5+Math.floor(id/6),6);
    stops=[start,(start+1)%6,(start+2+id%3)%6];
    pick=type==='fruit'?1:4;
    target=mod(id*7+Math.floor(id/4),type==='fruit'?3:9);
    draw();
  }
  function adjust(dir) {
    if(mode==='reels'||request||!dir)return;
    pick=mod(pick+Math.sign(dir),mode==='fruit'?3:9);
    draw();
  }
  function play(duration,won,outcome='',wager=spin+1) {
    if(mode==='reels')return false;
    cancelAnimationFrame(request);
    result=verdict(won,outcome);spin=wager;
    const start=performance.now();
    function tick(now) {
      const t=duration>0?unit((now-start)/duration):1;
      draw(t,won);
      request=t<1?requestAnimationFrame(tick):0;
    }
    tick(start);
    return pick===target;
  }
  return {show,adjust,setting,play,aimed:()=>mode!=='reels'&&pick===target};
}

export function fruitShapes(g){
  const tau=Math.PI*2,ink='#211020',cream='#fff0b4';
  function fade(y,h,...stops) {
    const f=g.createLinearGradient(0,y,0,y+h);
    stops.forEach((c,i)=>f.addColorStop(i/(stops.length-1),c));
    return f;
  }
  const metal=(y,h)=>fade(y,h,'#fff1b9','#c78032','#fff5b1','#e79933','#844123');
  function color(p,fill,outline,w=3) {
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(outline){g.strokeStyle=outline;g.lineWidth=w;g.lineJoin='round';g.stroke(p);}
  }
  function shape(d,c,s=ink,w=3) {color(new Path2D(d),c,s,w);}
  function rect(x,y,w,h,r,fill,stroke,n) {
    const p=new Path2D();p.roundRect(x,y,w,h,r);color(p,fill,stroke,n);
  }
  function oval(x,y,a,b,fill,stroke,w) {
    const p=new Path2D();p.ellipse(x,y,a,b,0,0,tau);color(p,fill,stroke,w);
  }
  function disc(x,y,r,c,s,w) {oval(x,y,r,r,c,s,w);}
  function text(word,x,y,size,c,max=900) {
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;
    g.font='bold '+size+'px Georgia,serif';g.fillText(word,x,y,max);
  }
  function star(x,y,size,c) {
    g.save();g.translate(x,y);g.scale(size,size);
    shape('M0 -1 L.23 -.25 L.84 0 L.23 .25 L0 1 L-.23 .25 L-.84 0 L-.23 -.25Z',c,null);
    g.restore();
  }
  function leaf(x,y,angle) {
    g.save();g.translate(x,y);g.rotate(angle);
    shape('M0 0 Q13 -21 40 -8 Q30 14 0 0Z',fade(-14,24,'#93df26','#067a41'),ink,2.3);
    shape('M0 0 L29 -6',null,'#114931',1.5);g.restore();
  }
  function shine(x,y,w) {
    g.save();g.translate(x,y);g.rotate(.7);
    oval(0,0,w*.49,w,'#fffce0');disc(w*.8,-w*1.35,w*.33,'#fffce0');
    g.restore();
  }
  function drawFruit(n) {
    const purple=fade(-22,61,'#d980fe','#9032cb','#470765');
    switch(n) {
      case 0:
        shape('M-25 19 Q-3 -7 4 -43 L9 -43 Q13 -16 26 11 L21 16 Q10 0 5 -25 Q-1 -2 -19 20Z','#369326');
        leaf(5,-36,0);leaf(5,-37,3.58);
        for(const [x,y] of [[-19,24],[21,17]]) {
          disc(x,y,25,fade(y-25,50,'#ff7652','#eb072a','#750326'),ink,3.4);
          shape('M'+(x-10)+' '+(y-19)+'q10 6 18 0',null,'#880423',2.4);
          shine(x-11,y-7,7);
        }
        break;
      case 1:
        leaf(-17,-28,-.1);
        shape('M-35 -12 Q-21 -37 9 -31 Q33 -37 39 -25 Q41 -22 40 -16 Q54 5 35 23 Q20 41 -9 37 Q-30 48 -39 32 Q-51 29 -46 16 Q-46 2 -35 -12Z',fade(-32,70,'#fff894','#ffe31a','#f68406'),ink,4);
        shape('M-24 30 Q-2 32 19 20 M34 -22 L29 -15',null,'#de771a',3);
        shine(-16,-11,11);
        break;
      case 2:
        shape('M2 -18 Q1 -40 13 -49',null,ink,6);
        leaf(4,-34,3.56);
        shape('M1 -23 C-39 -38 -48 19 -17 42 C14 64 45 20 35 -11 Q25 -35 1 -23Z',purple,ink,4);
        shape('M6 -18 Q25 0 11 34',null,'#51096e',3);
        shine(-19,-5,11);break;
      case 3:
        disc(0,8,39,fade(-32,80,'#ffdb48','#ff8918','#dc3306'),ink,4);
        for(let j=0;j<6;j++)disc(9+Math.sin(2*j)*8,11+j*4,1.4,'#c84b07');
        shape('M0 -23 L-6 -45',null,ink,5);leaf(-2,-34,.25);
        shine(-21,-5,10);break;
      case 4:
        g.save();g.rotate(-.26);
        shape('M-54 -18 H54 C52 63 -52 63 -54 -18Z',fade(-18,64,'#9bd43a','#07863b'),ink,4);
        shape('M-48 -17 H48 C44 47 -44 47 -48 -17Z','#fff7ac',null);
        shape('M-44 -16 H44 C36 33 -37 33 -44 -16Z','#ef2942',null);
        for(let i=-2;i<=2;i++)oval(i*13,4-i*i*2.7,2.6,4,ink);
        shape('M-52 -18 H52',null,ink,3);g.restore();break;
      case 5:
        shape('M0 -15 L8 -44',null,ink,6);leaf(3,-33,0);leaf(3,-36,3.4);
        for(let j=3;j>=0;j--)for(let i=0;i<=j;i++) {
          const x=(i-j/2)*20,y=39-j*17;
          disc(x,y,13,fade(y-13,26,'#cb83ff','#8832bf','#46087a'),ink,2.6);
          disc(x-4,y-5,3,cream);
        }
    }
  }
  return {fade,metal,color,shape,rect,oval,disc,text,star,drawFruit};
}
