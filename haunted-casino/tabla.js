import {verdict} from './board.js?v=130';

// The caller's pictures are drawn at 100 units square, then printed onto the tabla.
const cards = [
  ['La luna', '#215884', ['I borrow', 'my light', 'from the sun.']],
  ['La llave', '#429b79', ['I turn once', 'and a locked', 'door opens.']],
  ['El corazón', '#edb952', ['I keep time', 'inside', 'your ribs.']],
  ['La corona', '#b74751', ['I sit upon', 'a king’s', 'head.']],
  ['La calavera', '#856298', ['No lips,', 'yet I grin', 'in the grave.']],
  ['El sol', '#51aeb9', ['I chase', 'the night', 'out of the sky.']],
  ['La campana', '#44609c', ['Pull my rope', 'to hear me', 'sing.']],
  ['La rosa', '#69ab83', ['Red petals', 'above a stem', 'of thorns.']]
];

export function tabla(root) {
  const el=document.createElement('canvas'), print=document.createElement('canvas');
  el.width=print.width=992;
  el.height=print.height=400;
  el.className='playfield';
  el.style.cssText='position:absolute;inset:auto;left:50%;top:var(--cy);width:calc(var(--u) * 2.39);height:calc(var(--u) * .964);transform:translate(-50%,-50%);pointer-events:none;display:none;z-index:1;border-radius:3% / 7%;';
  el.setAttribute('role','img');
  root.append(el);
  const front=el.getContext('2d'), back=print.getContext('2d');
  const tau=Math.PI*2, ink='#260f1b', cream='#ffe8a9', mint='#7affd7', red='#cd2c35', amber='#ffc638';
  let g=front, type='reels', aim=0, goal=0, id, frame=0;
  let result,spin=0,turned;
  const mod=(n,k)=>((n%k)+k)%k;
  function gradient(y,h,...colors) {
    const p=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));
    return p;
  }
  const brass=(y,h)=>gradient(y,h,'#ffe9ac','#bb5d1e','#fff9c0','#e69332','#814021');
  function draw(path,fill,stroke,w=2.5) {
    if(fill){g.fillStyle=fill;g.fill(path);}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.lineJoin='round';g.stroke(path);}
  }
  function shape(d,fill,stroke=ink,w) {draw(new Path2D(d),fill,stroke,w);}
  function disc(x,y,r,fill,stroke,w) {
    const p=new Path2D();p.arc(x,y,r,0,tau);draw(p,fill,stroke,w);
  }
  function box(x,y,w,h,r,fill,stroke,n) {
    const p=new Path2D();p.roundRect(x,y,w,h,r);draw(p,fill,stroke,n);
  }
  function text(word,x,y,px,color,max=992,slant=false) {
    g.font=(slant?'italic ':'')+'bold '+px+'px Georgia,serif';
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(word,x,y,max);
  }
  function sparkle(x,y,size,fill) {
    g.save();g.translate(x,y);g.scale(size,size);
    shape('M0 -1 L.25 -.28 L.8 0 L.25 .28 L0 1 L-.25 .28 L-.8 0 L-.25 -.28Z',fill,null);
    g.restore();
  }
  function printIcon(index) {
    const gold='#ffd143', orange='#e58d21',leaf='#17563e';
    switch(index) {
      case 0:
        for(const [x,y] of [[70,19],[85,41],[58,46],[12,15],[22,83]])sparkle(x,y,7,cream);
        shape('M54 7 C10 1 -7 65 33 86 Q70 106 92 63 C53 86 23 33 54 7Z',cream);
        shape('M31 29 Q35 25 39 30 M33 36 Q36 39 40 36 M41 40 L48 49 L42 50 M43 55 L50 55 Q47 60 43 59 M29 70 Q39 80 53 82',null,ink,2);
        disc(32,50,5,'#ee7855');break;
      case 1:
        g.save();g.translate(50,50);g.rotate(.72);
        shape('M-6 -19 H6 V22 H22 V31 H16 V38 H22 V47 H-6Z',gold);
        disc(0,-25,22,gold,ink,3);
        disc(0,-25,12,cards[1][1],ink,3);
        box(-11,-8,22,9,3,orange,ink);
        shape('M-2 5 V41',null,cream,3);
        g.restore();break;
      case 2:
        shape('M50 91 C33 74 -5 43 13 19 Q30 0 50 27 Q69 0 87 19 C105 43 67 74 50 91Z','#e52a37',ink,4);
        shape('M18 38 Q16 22 31 22',null,'#fff2c8',5);
        shape('M80 39 Q69 57 53 72 M76 51 L59 70',null,'#822036',3);
        break;
      case 3:
        shape('M18 73 L8 29 L35 49 L50 15 L65 49 L92 29 L82 73Z',gold,ink,3.5);
        for(const x of [9,50,91])disc(x,x===50?15:29,6,cream,ink);
        box(17,67,66,16,4,orange,ink,3);
        for(const x of [29,50,71])disc(x,75,5,'#49e4bb',ink);
        shape('M50 34 L58 48 L50 61 L42 48Z',red);break;
      case 4:
        shape('M31 69 Q18 67 20 58 C-18 -7 118 -7 80 58 Q82 67 69 69 L67 86 Q50 94 33 86Z','#fff1c9',ink,3.5);
        for(const x of [34,66]) {
          for(let i=0;i<8;i++)disc(x+Math.cos(i*tau/8)*12,45+Math.sin(i*tau/8)*12,4.5,red);
          disc(x,45,10,ink);disc(x,45,4,gold);
        }
        shape('M50 55 L56 65 L44 65Z',ink);
        shape('M33 74 Q50 80 67 74 M41 72 V86 M50 74 V88 M59 72 V86',null,ink,2.4);
        sparkle(50,23,10,red);break;
      case 5:
        g.save();g.translate(50,50);
        for(let j=0;j<14;j++) {
          shape('M-7 -25 L0 -48 L7 -25Z',j%2?orange:gold,ink,1.8);g.rotate(tau/14);
        }
        disc(0,0,30,gold,ink,3);
        for(const s of [-1,1]) {disc(s*12,-5,3,ink);disc(s*17,6,5,'#eb7934');}
        shape('M-9 12 Q0 20 9 12 M0 -2 L-3 5 H2',null,ink,2.3);
        g.restore();break;
      case 6:
        disc(50,15,10,orange,ink,3);disc(50,79,12,orange,ink,3);
        shape('M13 77 Q29 62 25 44 C26 9 74 9 75 44 Q71 62 87 77Z',gold,ink,3);
        shape('M35 50 Q32 33 46 30',null,'#fffcda',5);
        shape('M23 67 H77 M62 36 Q66 51 65 60 M69 45 L69 58',null,'#8c3b20',3);
        box(11,72,78,9,3,orange,ink);
        shape('M10 30 L18 38 M9 46 L17 47 M90 30 L82 38 M91 46 L83 47',null,cream,4);
        break;
      case 7:
        shape('M50 93 Q48 65 61 45 M50 82 L42 87 M52 69 L61 74',null,ink,4);
        shape('M50 77 Q22 85 10 56 Q39 53 50 77Z M50 83 Q88 84 92 55 Q68 56 50 83Z',leaf);
        shape('M50 77 L22 63 M50 83 L81 64',null,'#c7e276',2);
        shape('M27 31 Q16 7 45 10 Q64 2 73 23 Q92 41 65 56 Q41 69 26 46 Q12 40 27 31Z','#dd2433',ink,3);
        shape('M27 31 Q51 26 60 53 M73 23 Q45 27 44 42 M35 29 Q33 15 55 19 Q65 22 51 28 L45 24',null,ink,3);
        break;
    }
  }
  function picture(index) {
    const x=14+index%4*141,y=10+Math.floor(index/4)*193;
    g.save();g.translate(x,y);
    box(0,0,133,184,6,'#fff3cc',ink,3);
    box(7,7,119,145,2,cards[index][1],ink,2);
    g.save();g.translate(9,23);g.scale(1.15,1.15);printIcon(index);g.restore();
    text(index+1,20,22,24,'#fff8cd');
    text(cards[index][0].toUpperCase(),66,168,25,ink,121);
    g.restore();
  }
  function bean(index,progress) {
    const x=81+index%4*141,y=91+Math.floor(index/4)*193;
    g.save();g.translate(x+(780-x)*(1-progress),y+(200-y)*(1-progress)-100*Math.sin(progress*Math.PI));
    g.rotate(index*.85+tau*progress);
    shape('M-32 4 C-40 -35 42 -36 34 6 C29 36 4 10 -8 21 Q-28 33 -32 4Z',gradient(-25,49,'#ecd3a2','#9a5544','#45192a','#200e18'),ink,4);
    shape('M-20 -4 Q0 -21 17 -10',null,'#edc599',5);
    g.restore();
  }
  function caller() {
    const x=780;
    box(581,10,398,379,19,brass(10,379),ink,4);
    box(591,20,378,359,12,'#073538',ink,4);
    box(601,30,358,339,9,null,'#cc974f',3);
    text('EL CANTOR',x,74,43,cream,287);
    for(const side of [-1,1])sparkle(x+side*151,70,16,amber);
    box(629,108,302,3,0,'#c9a163');
    cards[goal][2].forEach((line,j)=>text(line,x,158+j*52,49,'#fff8d9',334,true));
    text('+20%',x,329,49,mint);
  }
  function loteria(t,win) {
    const x=14+aim%4*141,y=10+Math.floor(aim/4)*193;
    for(let i=0;i<8;i++)if(i!==aim) {
      box(14+i%4*141,10+Math.floor(i/4)*193,133,184,5,'#3114244a');
    }
    box(x+2,y+2,129,180,6,null,ink,15);
    box(x+2,y+2,129,180,6,null,'#ffcb26',10);
    box(x-2,y-2,137,188,8,null,'#fffbd8',2);
    g.save();g.translate(x,y);
    shape('M2 2 H54 L2 54 Z','#ffcb26');
    sparkle(18,18,13,ink);
    g.restore();
    if(t<0)return;
    if(t<.7 || (!win && t<.91)) {
      const reveal=t<.7?mod(Math.floor(t*15)+id,8):turned;
      const scale=t<.7?.08+.92*Math.abs(Math.cos(t*15*Math.PI)):1;
      g.save();g.translate(780,200);g.scale(scale,1);
      box(-167,-172,334,344,18,cream,ink,6);
      box(-149,-154,298,308,5,cards[reveal][1],ink,3);
      g.translate(-140,-140);g.scale(2.8,2.8);printIcon(reveal);
      g.restore();
    } else if(win) {
      bean(goal,Math.min(1,(t-.7)/.26));
      box(613,117,334,171,4,'#073538');
      text('¡LOTERÍA!',780,167,59,cream,320);
      text(cards[goal][0],780,244,53,'white',315,true);
      if(aim!==goal)box(660,295,240,64,1,'#073538');
    } else if(result.rig) {
      g.save();g.translate(782,208);g.rotate(-.15);
      box(-161,-72,322,144,12,'#7a1b1d',amber,7);
      box(-149,-61,298,122,6,null,cream,3);
      text('VOID',0,5,80,cream,256);
      g.restore();
    } else {
      box(619,45,322,59,5,'#073538');
      text('MISS · '+cards[turned][0],780,74,43,cream,309);
    }
  }

  // Each of the three clocks has an engraved fixed face and a moving hand.
  function clockAt(i) {
    g.translate(496+i*329,229);
    if(i)g.scale(.955,.955);
  }
  function face(i) {
    g.save();clockAt(i);
    const metal=brass(-166,332);
    disc(0,0,167,metal,ink,5);
    disc(0,0,154,'#52301f',ink,4);
    disc(0,0,147,metal);
    disc(0,0,138,gradient(-138,276,'#c88e4d','#ffefbd','#fff0c9','#dbae71'),ink,4);
    disc(0,0,79,null,'#bd824c',2);
    for(let j=0;j<60;j++) {
      const a=tau*j/60;
      const x=Math.sin(a),y=-Math.cos(a);
      if(j%5===0) {
        disc(151*x,151*y,5,cream);
        const target=j/5===goal;
        if(target) {
          disc(106*x,106*y,30,'#075f58',ink,3);
          disc(106*x,106*y,26,null,mint,2);
        }
        text(j/5||12,106*x,106*y+3,39,target?mint:ink,46);
      } else {
        g.save();g.rotate(a);box(-1.5,-132,3,8,0,ink);g.restore();
      }
    }
    for(let j=0;j<8;j++) {
      shape('M-9 -27 L0 -73 L9 -27Z','#c99655',null);
      g.rotate(tau/8);
    }
    disc(0,0,50,null,'#a76c38',2);
    disc(0,0,27,metal,ink);
    g.restore();
  }
  function hand(i,h) {
    g.save();clockAt(i);
    g.rotate(h*tau/12);
    shape('M0 -91 L21 -48 L9 -52 L7 39 L0 55 L-7 39 L-9 -52 L-21 -48Z',i?'#176461':red,ink,4);
    shape('M0 -80 L7 -57 L1 -60 L1 -22 L-3 -58 L-11 -55Z',cream,null);
    disc(0,0,20,brass(-20,40),ink,4);
    disc(0,0,9,i?'#166d66':red,ink);
    g.restore();
  }
  function spinner(t,win) {
    for(const i of [-1,0,1]) {
      const from=i?goal:aim;
      const u=Math.max(0,Math.min(1,(t-.045*(1+i))/(.8+.055*(1+i))));
      const slip=result?.miss?2+((spin*5+id)%9):1;
      const to=!i&&!win?(goal+slip)%12:goal;
      const trick=!i&&result?.rig&&t>=0;
      const turns=(i===0?36:24)+mod((trick?goal:to)-from,12);
      // Ease into a detent at every hour, then settle on the final click.
      const skip=trick?Math.min(1,Math.max(0,(t-.9)*14)):0;
      const h=from+turns*(1-(1-u)**2.4)+skip;
      hand(i,h-Math.sin(h*tau)*.1);
    }
  }
  function layout() {
    g=back;
    box(0,0,992,400,0,gradient(0,400,'#220e17','#9e2235','#270e1c'));
    if(type==='loteria') {
      for(let i=0;i<8;i++)picture(i);
      for(const i of marked)bean(i,1);
      caller();
    } else {
      for(let i=-1;i<=1;i++)face(i);
      for(const s of [-1,1]) {
        for(let i=0;i<3;i++) {
          const w=202-i*30;
          box(496+s*365-w/2,13+i*15,w,10,5,brass(13+i*15,10));
        }
        sparkle(496+s*366,33,29,cream);
      }
      text('MATCH THE HOUR',427,36,46,cream,365);
      text('+20%',691,36,48,mint,138);
    }
    g=front;
    render(-1,false);
  }
  function render(t,win) {
    g.drawImage(print,0,0);
    if(type==='spinner')spinner(t,win);
    else loteria(t,win);
    if(t>.8)box(6,6,980,388,19,null,result.rim,10);
    if(t===1)label(' • '+(type==='loteria'?cards[turned][0]+' • ':'')+result.label);
  }
  function setting() {
    if(type==='spinner')return 'Hour '+(aim||12);
    if(type==='loteria')return cards[aim][0];
    return '';
  }
  let marked=[];
  function label(stop='') {
    const hint=type==='spinner'?'Match hour '+(goal||12):cards[goal][2].join(' ');
    el.setAttribute('aria-label',type+' • '+hint+' • '+setting()+stop);
  }
  function show(next,machineId) {
    if(next!=='loteria'&&next!=='spinner')next='reels';
    if(type===next&&id===machineId)return;
    cancelAnimationFrame(frame);
    frame=0;
    type=next;id=machineId;spin=0;
    el.style.display=type==='reels'?'none':'block';
    if(type==='reels')return;
    if(type==='loteria') {
      goal=mod(id*5+Math.floor(id/8)-1,8);
      marked=[(goal+2)%8,(goal+5)%8];
      // Six available pictures. Start on an uncovered card other than the
      // answer. Preserve the old starting position for saved selections.
      aim=(goal+[1,4,7][id%3])%8;
    } else {
      goal=mod(id*5+Math.floor(id/6),12);
      aim=(goal+5)%12;
    }
    label();
    layout();
  }
  function adjust(dir) {
    if(frame||type==='reels'||!dir)return;
    if(type==='spinner')aim=mod(aim+Math.sign(dir),12);
    else do {aim=mod(aim+Math.sign(dir),8);} while(marked.includes(aim));
    label();
    render(-1,false);
  }
  function play(duration,won,outcome='',wager=spin+1) {
    if(type==='reels')return false;
    cancelAnimationFrame(frame);
    result=verdict(won,outcome);spin=wager;
    if(type==='loteria')turned=(goal+(result.miss?[1,3,4,6,7][spin%5]:0))%8;
    const start=performance.now();
    function tick(now) {
      const t=duration>0?Math.max(0,Math.min(1,(now-start)/duration)):1;
      render(t,won);
      if(t<1)frame=requestAnimationFrame(tick);
      else frame=0;
    }
    tick(start);
    return aim===goal;
  }
  return {show,adjust,setting,play,aimed:()=>type!=='reels'&&aim===goal};
}
