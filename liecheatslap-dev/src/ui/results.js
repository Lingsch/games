// Illustrated result vignettes. The scenery is painted once. Moving parts
// have their own hinges, fall paths and settling times, all on the UI clock.
import { Brush, canvas, pave, C } from '../art/kit.js';
import { farmVictory } from '../art/farm.js';
import { badgeArt } from '../art/west.js';
import { P, SUIT } from '../art/props.js';
import { set, zoom } from './core.js';

const W=328, H=128;
const ink='#271923', cream='#ffedb9', brass='#edac36', light='#ffdf74';
const limit=t=>Math.min(1,Math.max(0,t));
const ease=t=>1-(1-limit(t))**3;
const rad=degrees=>degrees*Math.PI/180;
function glint(a,x,y,size,rot=0) {
  if(size<.1)return;
  a.at(x,y,size/10,rot,b=>b.p('M0 -11Q1 -1 8 0Q1 1 0 11Q-1 1 -8 0Q-1 -1 0 -11Z','#fff6cb',0));
}
function paintSky(a,mode,win) {
  const p = win ? {
    lie:['#3c9287','#f7cf6b','#ffe6a0'],cheat:['#9d3733','#fd9848','#ffde82'],
    slap:['#0c586f','#51bcb2','#f6c05c']
  }[mode] : {
    lie:['#23324b','#627185','#bea178'],cheat:['#282042','#9e4758','#ef9963'],
    slap:['#121735','#394a81','#b7806e']
  }[mode];
  const g=a.c.createLinearGradient(0,0,0,H*.8);
  g.addColorStop(0,p[0]);g.addColorStop(.72,p[1]);g.addColorStop(1,p[2]);
  a.r(0,0,W,H,g,0);
  if(win) {
    for(let i=0;i<24;i++)a.at(164,66,1,i*15,b=>b.p('M0 0L-17 -210H17Z','#fffad628',0));
    a.o(164,60,52,'#fff6b530',0).o(164,60,45,'#ffdc7d',0).o(164,60,41,'#fff2b1',0);
  } else {
    for (let i=1;i<=32;i++) glint(a,(i*151)%324,6+(i*83)%59,1.1+i%4*.55);
    const x = mode==='lie'?86:mode==='cheat'?239:246;
    a.o(x,27,23,'#ffeaa61e',0).o(x,27,17,'#ffefbd',0);
    a.e(x-4,34,4,2,'#e5c596',0).o(x+9,27,3,'#e5c596',0);
  }
}
function farm(a,win) {
  a.p('M0 56Q45 34 116 64Q148 78 220 55T328 57V128H0Z',win?'#7f994c':'#405c53',.7)
    .p('M0 74Q42 56 131 81Q167 76 232 62T328 74V128H0Z',win?'#476e3b':'#243f41',.65)
    .p('M0 79Q87 64 207 87Q265 74 328 80V128H0Z',win?'#d6863e':'#82604c',.7);
  for (let i=-6;i<=6;i++)a.at(164,64,1,16*i,b=>b.p('M-1 22H1L12 180H-12Z',win?'#f9c353':'#9e7850',0));
  // Barn, loft door and windmill tower.
  a.at(51,74,1,0,b=>b.p('M-33 0V-30L-24 -45L-6 -57L13 -45L21 -30V0Z',win?'#c73927':'#832938')
    .p('M21 0V-30L39 -35V-6Z','#722633').p('M-6 -57L15 -59L30 -51L39 -35L21 -30L13 -45Z','#382537')
    .p('M-36 -30L-26 -46L-6 -59L14 -46L24 -30H18L10 -43L-6 -53L-22 -43L-30 -30Z',cream,.6)
    .r(-19,-27,26,27,'#692432',.85,cream).l('-18,-26 6,-1',1,cream).l('6,-26 -18,-1',1,cream)
    .r(-11,-43,10,10,win?'#421d23':light,.6,cream));
  a.p('M254 72L269 27L283 72M259 57L278 57M258 57L281 71M277 57L254 71',null,1.5)
    .r(254,69,32,5,'#915037',.9);
  for (let x=-4;x<345;x+=40) {
    for (const y of [77,90]) a.r(x,y,40,6,win?'#f6d593':'#9a7663',.85);
    a.at(x,69,1,0,b=>b.p('M-5 32V0L0 -4L5 0V32Z',win?cream:'#b19073',.85).o(0,11,1.3,ink,0));
  }
  a.p('M-3 94 Q43 80 94 97 Q144 103 201 92T332 96V131H-3Z',win?'#456231':'#2c3232',.8);
  for(const x of [9,23,39,289,306,315])a.at(x,106,.59,x<140?-12:14,b=>P.barley(b));
}
function barnBeat(a,win,t,rosette) {
  for(let i=0;i<8;i++) a.at(269,32,1,45*i+70*ease(t),b=>b.p('M0 0L-2 -21L6 -20L3 -9Z',i%2?'#f8e6ad':'#ce5539',.7));
  a.o(269,32,4,brass);
  a.e(164,112,56,6,'#160d174f',0);
  if(win) {
    const dy=55*(1-ease(t*2.6)), swing=17*Math.cos(13*t)*(1-t)**2;
    a.at(164,11-dy,1,swing,b=>b.c.drawImage(rosette,-69,-5,138,118));
    return;
  }
  // The shell falls as a whole, then breaks on impact. Both halves tumble
  // independently into the hay and the yolk bounces once between them.
  a.e(164,102,80,16,'#be8339').e(164,103,61,10,'#693e2b');
  for(let i=0;i<2;i++)a.at(164,98,1,0,b=>{
    for(let k=0;k<5;k++) b.at(44+7*k,5-2*(k%3),1,-20+11*k,d=>d.r(-12,-3,29,4,'#f2b64e',.7));
  },i);
  const fall=limit(t/.38), split=limit((t-.38)/.55), part=ease(split);
  if(split) {
    a.e(164,98,44*part+1,9*part+1,'#fff2ca',.85);
    a.o(164,84-18*Math.abs(Math.sin(split*6.28))*(1-split),18,'#ffab1d')
      .arc(164,84-18*Math.abs(Math.sin(split*6.28))*(1-split),12,195,267,2,'#fff386');
  }
  for(const f of [-1,1]) {
    const offset=f*42*part, y=22+47*fall**2+8*part-21*Math.abs(Math.sin(split*7.7))*(1-split);
    a.at(164+offset,y,1,f*94*part,b=>{
      b.p('M0 -36C32 -35 47 32 0 32L5 23L-5 12L3 3L-5 -7L4 -17L-2 -23Z','#fff0d1',1.3);
      b.p('M19 -16Q37 13 10 26Q27 10 19 -16','#d59668',0);
    },f<0);
  }
}

function desert(a,win) {
  a.p('M0 37H26L29 53H41L49 68H78L86 84H244L256 61H266L270 36H292L297 47H319L328 25V128H0Z',win?'#af4935':'#633345',.8);
  a.p('M0 69L42 83L71 74L98 84L230 80L310 58L328 61V128H0Z',win?'#662b28':'#321f34',.8);
  for(const [x,y,k] of [[36,88,1],[302,86,.75],[243,89,.4]]) {
    a.at(x,y,k,0,b=>b.p('M-5 0V-19Q-21 -19 -21 -35V-45Q-17 -50 -13 -45V-34Q-13 -28 -5 -28V-54Q0 -61 5 -54V-37Q11 -37 11 -42V-46Q15 -50 19 -46V-39Q19 -29 5 -28V0Z',win?'#205048':'#19233a')
      .p('M-2 -5V-49M-11 -24Q-17 -25 -17 -33',null,.8,win?'#78a06b':'#5e637c'));
  }
  a.p('M0 88Q115 76 224 87L328 80V130H0Z',win?'#77412e':'#42242a')
    .p('M0 97L328 94M0 112H328M60 84L35 97M241 96L258 112M113 112L99 128',null,1,'#301a1c');
}
function chip(a,x,y,k,tilt) {
  a.at(x,y,k,tilt,b=>{
    b.o(0,0,17,'#d83b2d');for(let i=0;i<8;i++)b.at(0,0,1,i*45,d=>d.r(-2,-16,4,6,cream,0));
    b.o(0,0,11,'#621b25',.7,cream).at(0,0,.17,0,d=>d.p(SUIT.D,light,0));
  });
}
function saloonBeat(a,win,t,star) {
  a.e(162,109,101,8,'#180e166b',0);
  for (const f of [-1,1]) {
    const n=ease((t-(f>0?.07:0))*2.3), x=164+f*(8+24*n);
    a.at(x,win?63:68,1,win?f*26*n:f*(12+7*n),b=>{
      if(win) {
        P.card(b,{s:f<0?'S':'H'});
        const suit=f<0?'S':'H', color=f<0?ink:'#ac3325';
        b.at(-19,-30,.16,0,c=>c.p(SUIT[suit],color,0));
        b.at(19,30,.16,180,c=>c.p(SUIT[suit],color,0));
      } else P.card(b,{back:f<0?'#5d1f2c':'#193449'});
    });
  }
  if(win) {
    for(const side of [-1,1])for(let i=0;i<4;i++)a.e(164+side*76,105-i*4,16,5,i%2?'#b83331':'#faf0c1',.8);
    const q=limit((t-.1)/.6), p=ease(q);
    a.at(164,80-85*(1-p)+7*Math.sin(q*11)*(1-q),1,-116*(1-p),b=>b.c.drawImage(star,-38,-42,76,85));
  } else {
    const p=ease(t*1.2);
    chip(a,109,102,.8,-15);
    chip(a,306-126*p,93-13*Math.abs(Math.sin(p*8))*(1-p),1.12,-390*p);
    chip(a,142,99,1,15);
  }
}

function nile(a,win) {
  for (const [x,y,k] of [[22,89,.82],[66,84,1],[290,92,.95]]) {
    a.at(x,y,k,0,b=>b.p('M-46 0L0 -52L45 0Z',win?'#fbcc6f':'#616794',.7)
      .p('M0 -52L45 0H11Z',win?'#a85d2d':'#353252',.7)
      .p('M-8 -43L0 -52L7 -43Z',light,.6));
  }
  a.p('M0 76Q37 91 82 80T185 85T328 82V130H0Z',win?'#e6993b':'#796583')
    .p('M0 98Q144 87 328 95V130H0Z',win?'#19737a':'#203858');
  for(const x of [15,313])a.at(x,65,.92,x>160?7:-7,b=>P.palm(b));
  for(const x of [44,286])a.at(x,115,.72,x>160?9:-9,b=>P.lotus(b,{c:win?C.aqua:C.lilac}));
  a.r(94,111,140,6,'#4a3342').r(82,117,164,12,win?'#c38232':'#6e4c54');
}
// The arm rotates around its pin. Both pans hang plumb at the same length.
function scalesBeat(a,win,t) {
  a.at(164,32,1,0,b=>{
    b.r(-5,0,10,77,brass).r(-2,0,2,74,cream,0)
      .p('M-16 73H16L24 79H-24Z',brass).p('M-8 -2L0 -21L8 -2Z',light);
    const angle = win ? 18*Math.cos(11*t)*(1-t)**2 : -16*ease(t*1.7)+9*Math.sin(13*t)*(1-t)**2;
    const theta=rad(angle);
    b.at(0,0,1,angle,d=>d.r(-70,-4,140,8,brass,1,ink,3).r(-68,-3,136,2,cream,0))
      .o(0,0,9,light).o(0,0,5,C.turq);
    b.at(0,36,.39,0,d=>P.ankh(d));
    for (const f of [-1,1]) b.at(f*62*Math.cos(theta),f*62*Math.sin(theta),1,0,d=>{
      d.p('M-24 50L0 0L24 50',null,1,ink).o(0,0,4,light);
      if(f<0)d.at(0,31,.45,0,e=>P.heartjar(e));
      else d.at(0,29,.47,18,e=>P.feather(e));
      d.p('M-28 49H28Q23 63 0 62Q-23 63 -28 49Z',brass)
        .r(-28,48,56,4,light,.7,ink,1).l('-14,55 -3,58',1,cream);
    });
  });
}
const landscapes={lie:farm,cheat:desert,slap:nile};
const beats={lie:barnBeat,cheat:saloonBeat,slap:scalesBeat};
function painter(scale) {
  const c=canvas(W*scale,H*scale),x=c.getContext('2d');
  x.scale(c.width/W,c.height/H);
  const a=new Brush(x,1.8);
  a.ink=ink;
  return a;
}
export function resultArt(screen,mode,win,animate) {
  const scale=Math.min(3.5, Math.max(1.5, devicePixelRatio*zoom*1.2));
  const back=painter(scale), a=painter(scale), c=a.c.canvas;
  c.className='result-art';
  c.setAttribute('aria-hidden','true');
  paintSky(back,mode,win);
  landscapes[mode](back,win);
  pave(back.c,'grain',W,H,.63,.6);
  const prop=win && (mode==='lie'?farmVictory(180):mode==='cheat'?badgeArt(90,7):null);
  function draw(t) {
    a.c.drawImage(back.c.canvas,0,0,W,H);
    beats[mode](a,win,t,prop);
    if(win) for(const [i,x,y] of [[0,90,28],[1,233,45],[2,113,104],[3,215,13],[4,252,75]]) {
      const pulse=Math.sin(Math.PI*limit((t-.27-i*.065)*2.6));
      glint(a,x,y,2.7+pulse*10,pulse*42);
    }
    a.r(3,3,W-6,H-6,null,.8,win?cream:'#d2ae7a',7);
    for (const x of [9,319])for(const y of [9,119])a.o(x,y,2.4,light,.65);
  }
  if(!animate || set.calm || set.speed>=4) {draw(1); return c;}
  const root=screen.el, ms=1260/set.speed;
  let start,request;
  const finish=()=>{
    cancelAnimationFrame(request);
    root.removeEventListener('pointerdown',finish);
    root.removeEventListener('keydown',finish);
    c.classList.remove('playing');
    if (c.isConnected) draw(1);
  };
  const frame=now=>{
    start ??= now;
    const t=(now-start)/ms;
    if(!c.isConnected || t>=1 || set.calm || set.speed>=4) return finish();
    draw(t);
    request=requestAnimationFrame(frame);
  };
  c.classList.add('playing');
  draw(0);
  root.addEventListener('pointerdown',finish,{passive:true});
  root.addEventListener('keydown',finish);
  request=requestAnimationFrame(frame);
  return c;
}
