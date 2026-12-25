// Crooked 21 woodcuts. Units are relative to the centre of the picture card.
import { frontier } from './frontier.js';
import { rng, shade } from './kit.js';

const ink='#251a21', paper='#ffe7af', ivory='#fff6d8', gold='#edaa38', rust='#ac4726',
  hide='#884329', wine='#882935', red='#d7392f', teal='#187477', metal='#8ca8ae', navy='#22364b';
const palettes=[
  ['#e59348','#ffe08e','#bb5031','#632d33'],
  ['#57a8a7','#ffda88','#307076','#243547'],
  ['#d45337','#ffbf68','#9d3540','#51253d'],
  ['#273350','#c9dabb','#375273','#181e39'],
  ['#b06855','#ffcf75','#913a30','#422134'],
];
const mirror=(a,f)=>{for(const flip of [false,true]) a.at(0,0,1,0,f,flip);};
const sparkle=(a,c=ivory)=>a.p('M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10Z',c,0);
const star=(a,c=gold)=>a.p('M0 -31L8 -10L30 -9L13 5L18 26L0 14L-18 26L-13 5L-30 -9L-8 -10Z',c,1.15);
const diamond=(a,c=red)=>a.p('M0 -28L22 0L0 28L-22 0Z',c);
function print(a,word,x,y,size,color,width=76){
  const c=a.c;
  c.save();c.textBaseline='middle';c.textAlign='center';c.fillStyle=color;
  c.font='900 '+size+'px Lintel, Georgia, serif';c.fillText(word,x,y,width);c.restore();
}
function label(a,word,ground){
  a.r(-47,40,94,25,ground,1.1).r(-47,42,94,1.2,gold,0);
  mirror(a,b=>b.o(39,52,1.65,gold,.4));
  print(a,word,0,52.5,11.5,ivory,71);
}
function rays(a,c){
  for(let i=0;i<14;i++)a.at(0,-5,1,i*360/14,b=>b.p('M0 0L-9 -100H9Z',c,0));
}
function desert(a,pal,flip){
  const [sky,sun,far,near]=pal;
  a.r(-51,-72,102,140,sky,0);
  a.at(0,0,1,0,b=>{
    b.o(19,-29,18,sun,0);
    for(let i=0;i<4;i++)b.r(-8,i*4-29,52,1.4,sky,0);
    b.p('M-51 14L-32 2L-29 -18L-14 -19L-12 -13L-8 -13L-6 4L9 13L25 4L33 -7L44 -8L52 7V54H-51Z',far,0);
    b.p('M-50 26Q-25 15 7 24T54 16V48H-50Z',near,0);
    b.p('M-43 17L-36 9H-30L-23 16M12 18L31 12H36L50 18',near,0);
    b.p('M-35 24V-4M-35 12Q-42 12 -42 7V3M-35 3Q-29 3 -29 -5V-8',null,2.8,near);
    for(const [x,y] of [[-34,-39],[-18,-48],[-11,-25],[39,-45],[4,-38]]) b.at(x,y,.42,0,sparkle);
    b.p('M-51 30L-8 26L18 31L-35 32ZM8 36L49 29V33Z',far,0);
  },flip);
}
function hat(a,c=hide,band=red){
  a.p('M-26 5L-19 -16Q-17 -24 -9 -21Q0 -16 9 -21Q17 -24 19 -16L26 5Z',c,1.25);
  a.p('M-22 -7Q0 -2 22 -7L25 2Q0 7 -25 2Z',band,.9);
  a.p('M-36 -3Q-14 6 0 3Q24 3 36 -4Q33 12 4 13Q-27 13 -36 -3Z',c,1.25);
  a.p('M-16 -10L-12 -18L-6 -16M-25 5Q-15 10 -5 9',null,1,shade(c,.54));
  a.at(8,0,.19,0,b=>diamond(b,gold));
}
function outlaw(a,id,legend=false){
  const pick=rng('wanted-'+id);
  const face=['#a4562c','#efb56e','#c27b47','#ffd69a'][pick()*4|0];
  const hatCol=({midnight:navy,reed:'#a14828',dandy:ivory,grace:wine,goldrush:gold,marigold:teal,raven:ink,mesa:'#d3652a',maverick:ivory,grizzly:hide})[id]||[hide,ink,gold,ivory,teal,wine][pick()*6|0];
  const coat=({midnight:wine,dandy:'#90452d',grace:navy,reed:teal,goldrush:teal,marigold:rust,raven:wine,mesa:teal,maverick:navy,grizzly:'#b66935'})[id]||[wine,navy,teal,hide,red][pick()*5|0];
  const scarf=({wanted_longshot:navy,wanted_streak:gold,wanted_natural:wine,wanted_payday:teal,wanted_flush:ink})[id] || (coat===red?navy:red);
  const hair=({midnight:ink,grace:'#b94420',goldrush:'#ede2c7',marigold:'#e79a23',raven:ink,mesa:'#4c2327',maverick:hide,grizzly:'#48302a'})[id]||[ink,'#aa4320','#eba93a','#857770'][pick()*4|0];
  const long=['grace','midnight','marigold','raven','mesa','velvet','wanted_perfect','wanted_drawdown'].includes(id)||(!legend&&pick()<.38);
  if(long) mirror(a,b=>b.s('7,-18 22,-9 24,12 31,32 13,28 6,13',hair));
  a.p('M-36 38Q-36 26 -23 22L0 13L23 22Q36 26 36 38Z',coat,1.2);
  mirror(a,b=>b.p('M14 19L25 26L17 27L22 33L7 38Z',shade(coat,.3),.8));
  a.e(0,0,20,24,face,1.1);
  mirror(a,b=>{
    b.e(20,0,3,5,face,.85).p('M3 -5L16 -9L15 -6L4 -2Z',hair,.7);
    b.o(9,0,2.3,ink,0);
    if(long)b.o(21,6,3,gold,.7);
  });
  a.p('M1 -2L-3 7L3 7',null,.9,hide);
  if(legend||['baron','tailor','wanted_longshot','wanted_honest','wanted_drawdown','wanted_perfect'].includes(id)){
    if(!long)a.p('M0 10Q7 8 13 14L18 11Q17 24 0 15Q-17 24 -18 11L-13 14Q-7 8 0 10Z',hair,.85);
    else a.p('M-6 12Q2 18 8 10Q1 21 -6 12Z',red,.65);
    a.p('M-17 20Q0 27 17 20L6 35L-8 32Z',scarf,.95);
  } else {
    a.p('M-20 5Q0 12 20 5L17 21L2 34L-16 23Z',scarf);
    a.p('M-15 12L1 18L10 14M-8 21L4 25',null,.85,shade(scarf,.55));
  }
  a.at(0,-18,1,pick()*16-8,b=>hat(b,hatCol,legend?gold:scarf));
  if(id==='wanted_crook'||id==='wanted_rescue')a.p('M-19 -2L18 -9L19 -7L-13 4Z',ink,0).o(-9,0,6,ink,.8);
  if(id==='wanted_honest')mirror(a,b=>b.o(9,0,6,'#fcf0af44',.9,ink));
  if(id==='dandy')a.o(9,0,6,'#ffffff66',.95,gold).p('M15 0Q24 7 20 21',null,.8,gold);
  if(id==='reed')a.p('M-16 -1L-12 6H-5L-1 -1H2L5 6H12L16 -1Z',navy,.7);
  if(id==='midnight')a.o(-5,-30,6,ivory,.62).o(-2,-32,5,navy,0);
  if(id==='grace')a.p('M-16 -18Q-43 -28 -31 -45Q-17 -40 -16 -18Z',red,.9).l('-16,-19 -29,-39',.78,paper);
  if(id==='grace'||id==='midnight')a.at(-18,-18,.25,0,b=>star(b,ivory));
  if(id==='goldrush'){
    a.p('M-19 5Q0 19 19 5L18 20L7 30L6 26L1 33L-13 27Z',hair,1.08);
    a.p('M-10 14Q0 18 10 14M-13 18L-9 23M9 19L5 24',null,.88,hide);
  }
  if(id==='marigold'){
    for(let i=0;i<8;i++)a.at(-19,-23,1,i*45,b=>b.e(0,-6,3.2,5,'#ffba23',.58));
    a.o(-19,-23,4.5,rust,.82);
  }
  if(id==='raven'){
    a.p('M15 -18Q13 -41 34 -44L31 -33L27 -32L29 -29L23 -23Z',navy,.9)
     .p('M17 -18L30 -39',null,1,metal);
    a.p('M-20 -4L-5 -1L0 -5L5 -1L20 -4L14 5L5 4L0 1L-5 4L-14 5Z',ink,.64);
    mirror(a,b=>b.p('M5 0L14 -1L10 2Z',ivory,0));
  }
  if(id==='mesa'){
    mirror(a,b=>b.p('M20 4L24 12L20 19L16 12Z','#43d0bc',.72).o(20,6,2.2,gold,.58));
    a.p('M-13 -23L-5 -29L0 -25L6 -31L15 -23Z',ivory,.75);
    a.o(0,25,5.5,gold,.8).o(0,25,3,teal,.55);
  }
  if(id==='maverick'){
    a.at(-19,-24,.32,-23,b=>card(b,'A',red)).at(-10,-24,.31,8,b=>card(b,'7',ink));
    a.p('M-14 6L-8 -3',null,1,rust);
  }
  if(id==='grizzly'){
    mirror(a,b=>b.o(17,-34,7,hide,1).o(17,-34,3,ink,0));
    a.p('M-20 4Q0 20 20 4L18 22L13 20L4 32L0 28L-6 34L-8 27L-16 25Z',hair,1.1)
     .p('M-12 14L-9 19M8 24L12 15M-2 18L-3 26',null,1,'#c77f47');
  }
  if(id==='dandy')a.at(0,-28,.23,0,b=>diamond(b,teal));
}
// Each poster carries a wax seal for its move, independent of the portrait.
function posterSeal(a,combo){
  const color=({payday:rust,natural:teal,perfect:wine,honest:navy,crook:wine,rescue:teal,longshot:hide,flush:navy,drawdown:teal,streak:wine})[combo]||rust;
  a.p('M-10 0L-14 15L-7 12L-4 15L0 7L7 16L8 12L14 14L10 0Z',color,.75);
  a.o(0,0,13,gold,.86).o(0,0,10.7,color,.5);
  if(combo==='payday')print(a,'$',0,0,17,ivory);
  if(combo==='perfect')print(a,'21',0,0,13,ivory);
  if(combo==='longshot')a.o(0,0,8,paper,0).o(0,0,6,rust,0).o(0,0,4,paper,0).o(0,0,2,rust,0);
  if(combo==='natural')a.at(0,0,.25,-12,b=>card(b,'A',ink));
  if(combo==='honest')a.p('M-6 6L6 -6M0 -6L6 -6L6 0M-7 2L-3 6',null,1.22,ivory);
  if(combo==='turnabout')a.arc(0,0,6,-65,199,1.4,ivory).p('M-8 -1L-5 -7L-2 -1Z',ivory,0);
  if(combo==='streak')a.at(0,0,.27,0,bonfire);
  if(combo==='rescue')a.at(0,0,.24,-12,b=>b.o(0,0,28,null,1.3,paper).p('M0 22Q17 36 27 16',null,1.25,paper));
  if(combo==='drawdown')a.p('M-5 -5L5 5M5 -5L-5 5',null,1.6,paper);
  if(combo==='flush')a.at(0,0,.26,0,b=>suit(b,'heart'));
  if(combo==='crook')a.p('M-6 -3L1 -6L-2 3L6 0',null,1.7,paper);
}
function poster(a,o,id){
  a.r(-51,-70,102,141,hide,0);
  for(let x=-45;x<46;x+=18)a.r(x,-64,18,132,x%4===1?hide:'#764627',.65);
  a.at(0,1,.99,rng(id)()*6-3,b=>{
    b.p('M-39 -53L-28 -51L-17 -55L2 -53L9 -49L12 -53L38 -52L37 -27L33 -24L38 -22L39 54L17 53L13 49L10 54L-39 55L-37 7L-31 2L-38 3Z',paper,1.25);
    b.r(-34,-30,68,63,'#d49b59',1.1,hide);
    b.c.save();b.c.beginPath();b.c.rect(-33,-29,66,61);b.c.clip();
    rays(b,'#ebbb73');
    b.at(-4,5,.76,0,c=>outlaw(c,id));
    b.c.restore();
    b.at(23,18,1,7,c=>posterSeal(c,o.combo||id.slice(7)));
    b.p('M-34 36H34M-32 49H32',null,.8,hide);
    print(b,'WANTED',0,-40,16,'#77301f',65);
    print(b,o.name||'Outlaw',0,43,11,ink,65);
    mirror(b,c=>c.o(34,-48,2.1,metal,.7).o(33.5,-48.6,.8,ivory,0));
  });
}
function wheel(a){
  a.o(0,0,16,ink,.8).o(0,0,12,null,1,gold);
  for(let i=0;i<8;i++)a.at(0,0,1,45*i,b=>b.l('0,0 0,-12',1,gold));
  a.o(0,0,4,rust,.9);
}
function coin(a,c=gold){
  a.o(0,0,25,shade(c,-.42),1.25).o(-1,-3,24,c,1.05).o(-1,-3,18,null,.82,shade(c,-.48)).arc(-1,-3,21,188,285,1.4,ivory);
  print(a,'$',-1,-2,28,ink);
}
function card(a,s='A',c=ink){
  a.r(-20,-29,40,57,ivory,1.12,null,4);
  print(a,s,0,0,30,c,30);a.r(-17,-26,34,51,null,.65,c,2);
}
function suit(a,id){
  if(id==='heart')a.p('M0 26C-54 -7 -16 -37 0 -16C16 -37 54 -7 0 26Z',red,1.25);
  if(id==='diamond')diamond(a,red);
  if(id==='club')a.p('M-8 25L-4 12C-33 25 -33 -9 -13 -5C-27 -33 27 -33 13 -5C33 -9 33 25 4 12L8 25Z',ink,1.1);
  if(id==='spade')a.p('M0 -27C-39 3 -20 25 -4 12L-9 25H9L4 12C20 25 39 3 0 -27Z',ink,1.1);
  a.at(7,-9,.55,0,sparkle);
}
function skull(a){
  mirror(a,b=>b.p('M9 -6Q30 -5 32 -27Q22 -14 8 -17Z',ivory,.98));
  a.p('M-24 -5Q-24 -16 0 -14Q24 -16 24 -5L12 3L6 29H-6L-12 3Z',paper,1.3);
  mirror(a,b=>b.p('M-18 -6L-7 -2L-10 4L-16 0Z',ink,.8).l('-10,4 -4,10',.7,hide));
  a.p('M0 15L-3 22L0 20L3 22Z',ink,.6);
}
function stray(a){
  a.p('M-18 8L-23 24Q-6 32 17 26L10 6Z','#c28d3d',1.1);
  a.p('M-22 14Q0 24 18 12L20 20Q-2 31 -24 22Z',red,1.1).o(-3,24,5,gold,.7);
  a.s('-20,-17 -2,-25 18,-20 22,-1 10,13 -10,13 -22,0','#e4ae68',1.2);
  mirror(a,b=>b.s('12,-22 23,-20 31,-8 26,4 18,-4',hide,1.1));
  a.e(7,-6,9,11,hide,.8).e(0,7,16,10,ivory,.7);
  mirror(a,b=>b.o(8,-6,3.7,ink,0).o(7,-7,1.3,ivory,0));
  a.e(0,3,6,4,ink,.75).p('M-3 10Q-1 21 4 17L6 10Z',red,.7);
  a.p('M-10 8Q-4 13 0 8Q4 13 10 8M0 6V9',null,.74);
}
function horse(a){
  a.p('M18 -25Q34 -17 30 -4L25 -9Q37 4 36 17L25 13Q32 26 28 29H-13Z',ink);
  a.p('M-17 -12L-16 -32L-5 -24L5 -33L11 -19Q27 -17 25 26L-6 29L1 5L-19 18Q-34 22 -32 7Z','#af5127',1.18);
  a.p('M-15 -12L-6 -14L-21 5L-29 5Z',paper,0);
  a.e(-25,11,8,6,paper,.9).o(-27,8,2,ink,0).o(-4,-6,3.6,ink,0).o(-5,-7,1.3,ivory,0);
  a.p('M-16 14L-24 0M-12 -15L7 4',null,2.2,red);
  a.o(5,4,3,gold,.78);
}
function lariat(a){
  const l='M-33 24C-18 4 34 44 33 16C32 6 15 5 9 15C-4 33 -35 24 -29 1C-17 -44 34 -29 21 2C18 8 16 13 9 15';
  a.p(l,null,5.5).p(l,null,3.2,gold).p(l,null,.9,ivory);
  a.r(4,9,12,9,hide,.9,null,2).p('M8 10V17M12 10V17',null,.7,paper);
}
function boot(a){
  a.p('M-21 -29Q-10 -23 4 -29L2 6L25 16Q34 20 27 25H-19Z',hide,1.1);
  a.p('M-22 -23Q-10 -16 4 -23V-16L-8 -9L-21 -15Z',gold);
  a.p('M-18 25V30H-6L-4 25H25Q32 24 32 19Q18 23 8 19L-18 20Z',ink,.85);
  a.r(-22,6,24,6,rust,.8).o(-10,9,2.3,gold,.6);
  a.l('-24,12 -16,8',3).at(-23,13,.34,10,b=>star(b,gold));
}
function lantern(a){
  a.arc(0,-18,16,172,369,2.5).r(-16,-16,32,39,gold,.9,null,9);
  a.p('M-19 -14L-9 -24H9L19 -14ZM-18 23H18L21 30H-21Z',red,1.2);
  mirror(a,b=>b.p('M17 -13Q24 3 18 22',null,3));
  a.p('M-2 20Q-14 14 0 -7Q16 14 -2 20Z',ivory,.8,rust);
}
function train(a){
  a.p('M-27 24L-16 13H16L27 24Z',red);
  a.p('M-24 -21H24V11H-24Z',teal).r(-29,-25,58,6,rust,.9,null,2);
  mirror(a,b=>b.r(10,-15,10,15,paper).o(19,16,8,ink,.7).o(19,16,4,gold,.8));
  a.p('M-7 -8L-14 -31H14L7 -8Z',ink).o(0,2,17,metal,1.3).o(0,2,13,navy,.8).o(0,2,7,gold,.8).o(-1,1,4,ivory,0);
  a.p('M-18 18H18L28 29H-28Z',rust);
  for(let i=-2;i<=2;i++)a.at(i*7,0,1,0,b=>b.l('0,21 0,27',1.5,paper));
}
function safe(a){
  a.r(-26,-26,52,52,metal,1.25,null,5).r(-21,-21,42,42,navy,1,null,3);
  a.o(0,0,14,gold).o(0,0,9,ink).l('-5,5 6,-6',2,ivory);
  for(const y of [-15,5])a.r(-25,y,8,10,metal,.85,null,1);
}
function book(a,c=teal){
  a.r(-22,-24,44,54,hide,1.18,null,3).r(-19,-19,41,46,ivory,.7,null,2);
  a.r(-22,-29,44,52,c,1.1,null,2).r(-14,-24,29,39,null,.7,paper,2).r(-17,-29,3,52,gold,.7);
  a.p('M4 17V33L9 29L14 33V17Z',red,.9);
  a.at(1,-5,.42,0,b=>star(b));
}
function coat(a,c=navy){
  a.p('M-17 -22L-7 -28L6 -28L17 -22L32 13L19 20L14 5L16 25H-16L-14 5L-19 20L-32 13Z',c,1.2);
  a.p('M-9 -27L0 0L9 -27Z',ivory).p('M-10 -27L-16 -17L0 2L16 -17L10 -27L0 -4Z',gold);
  a.p('M0 1V25M-12 10H-4M4 10H12',null,.9,paper);
}
function glass(a,whiskey=false){
  a.p('M-22 -26H22L15 29H-15Z',ivory,1.14);
  a.p('M-16 -7L16 -12L13 23H-13Z',whiskey?rust:teal,.8);
  a.p('M-11 -10L-7 0L4 -5L-2 -17ZM4 6L12 9L5 18L-2 13Z',ivory,.7);
  a.p('M-14 -20L-10 15',null,1.4,ivory);
}
function wagon(a){
  a.p('M-29 6V-9Q-26 -30 -5 -28H12Q33 -30 27 6Z',ivory,1.1);
  a.p('M-27 6Q-27 -29 -4 -25Q9 -22 6 6ZM-19 5Q-18 -20 -7 -15Q0 -13 -3 5Z',hide,.8);
  a.r(-33,5,63,12,rust);
  for(const x of [-18,18])a.at(x,17,.77,0,wheel);
}
function spurs(a){
  a.p('M-16 2Q-22 -5 -24 -23L-32 -19Q-32 9 -11 13L10 14V6Z',gold,1.2);
  a.p('M-15 5Q-13 -12 -18 -24L-12 -28Q-2 -8 -6 6Z',gold);
  for(let i=0;i<6;i++)a.at(14,10,1,60*i,b=>b.p('M-8 -4L0 -21L8 -4Z',gold,.95));
  a.o(14,10,9,gold,.7).o(14,10,5,teal,.85).o(-13,7,3,hide,.8);
}
function saddle(a){
  a.p('M-22 -13Q-9 3 11 -6L14 -20L21 -21L26 5L13 17L-23 16L-31 -11Z',rust,1.28);
  a.p('M-20 0Q-3 12 23 -5L29 19L-23 22Z',teal,1);
  a.p('M-19 6L-12 13L-4 8L3 14L13 7L19 12L24 6',null,1.6,paper);
  a.p('M-6 2L1 -1L8 25L1 25Z',hide,1);
  a.r(-4,19,17,13,null,2.5,ink,4).r(-4,19,17,13,null,1,gold,4);
  a.r(10,-26,16,8,gold,1,null,3);
}
function sleeve(a){
  a.at(12,-11,.8,18,b=>card(b,'A',red));
  a.p('M-27 8L7 -16L23 2L-11 26Z',ivory,1.1);
  a.p('M-33 4L-8 -16L14 14L-12 33Z',teal,1.2);
  a.p('M-8 -11L9 14M-22 1L-5 24',null,.82,paper);
  a.o(1,15,3.6,gold);
}
function pocket(a){
  a.o(0,-28,7,null,2.3).o(0,-28,7,null,1,gold).r(-5,-25,10,7,gold);
  a.o(0,4,26,gold,1.3).o(0,4,21,ivory,1);
  for(let i=0;i<12;i++)a.at(0,4,1,30*i,b=>b.l('0,-18 0,-15',.85));
  a.p('M-9 -3L0 4L9 -8',null,1.9,ink).o(0,4,3,rust,.7);
}
function fence(a){
  mirror(a,b=>b.p('M13 -23L19 -31L25 -23V27H13Z',hide,1.1).l('21,-20 21,20',.8,gold));
  for(const y of [-13,6])a.at(0,y,1,0,b=>{
    b.r(-33,-1,66,12,'#ca8143',1.18);
    mirror(b,c=>c.o(18,5,2,metal,.6).p('M4 4H13M24 6H28',null,.8,hide));
  });
}
function railway(a){
  for(let i=0;i<6;i++)a.at(0,10*i-26,.48+i*.13,0,b=>b.r(-30,0,60,6,hide));
  mirror(a,b=>b.p('M8 -27L12 -27L25 32L17 32Z',metal,1.05).l('10,-22 20,26',.7,ivory));
}
function ticket(a,color=red){
  a.at(0,0,1,-25,b=>{
    b.p('M-33 -23H33V-7Q20 0 33 7V23H-33V7Q-20 0 -33 -7Z',paper,1.25);
    b.r(-21,-18,42,36,null,.9,color,2);
    b.p('M-19 11H19M-19 -11H19',null,.8,color);
    b.at(0,0,.36,0,c=>star(c,color));
    mirror(b,c=>c.o(15,0,2,color,0).o(12,-14,1,color,0).o(12,14,1,color,0));
  });
}
function poncho(a){
  a.p('M-14 -23H14L33 13L0 32L-33 13Z',red,1.23);
  for(let i=0;i<3;i++)a.at(0,8*i-2,.76+.1*i,0,b=>b.p('M-31 -7L0 10L31 -7',null,2.2,i===1?teal:paper));
  a.p('M-10 -23H10L0 -10Z',ink);
  mirror(a,b=>{for(let i=0;i<6;i++)b.at(5*i+2,30-2.76*i,1,0,c=>c.l('0,0 1,5',1.2,gold));});
}
function abacus(a){
  a.r(-30,-26,60,52,hide,1.2,null,4).r(-25,-21,50,42,paper,.9);
  for(let i=0;i<4;i++)a.at(0,i*10-15,1,0,b=>{
    b.p('M-24 0H24',null,1.24);
    for(let j=0;j<5;j++)b.r(j*7-23+(j>=i+1?10:1),-4,6,8,i%2?red:teal,.68,null,2);
  });
}
function snake(a){
  a.p('M-29 2Q-30 13 1 12T23 24Q-22 34 -24 19C-24 3 10 14 8 -4Q11 -18 -8 -18',null,10);
  a.p('M-29 2Q-30 13 1 12T23 24Q-22 34 -24 19C-24 3 10 14 8 -4Q11 -18 -8 -18',null,7.7,gold);
  a.s('-8,-26 -24,-20 -18,-10 -3,-12 1,-21',gold,1.2).o(-14,-19,2.6,ink,0);
  a.p('M-22 -15L-29 -12L-33 -14M-29 -12L-33 -9',null,1,red);
  for(const [x,y] of [[7,-10],[6,2],[-6,10],[-12,25],[4,26],[20,19]])a.at(x,y,.16,0,b=>diamond(b,rust));
  a.e(-30,-1,5,7,ivory,1).p('M-34 -3H-25M-34 1H-25',null,.75);
}
function holster(a){
  a.p('M-7 -26L24 -29L28 -15L6 -13L4 9L-11 8Z',hide);
  a.r(-14,-24,17,36,metal,.9,null,3).r(-20,-21,18,6,navy,.9);
  a.p('M-22 -12H17L8 24Q-1 35 -11 24Z',rust,1.28);
  a.l('-16,-5 -8,18 0,24 5,18 11,-4',.8,paper);
  a.r(-22,-10,39,9,hide,.9,null,3).o(7,-6,2.6,gold,.6);
}
function cartridge(a){
  a.p('M-12 -8Q-12 -23 0 -31Q12 -23 12 -8Z',rust,1);
  a.r(-14,-8,28,32,gold,1.21,null,2).r(-16,23,32,6,hide,1);
  a.p('M-9 -5V17M-7 -16L-4 -22',null,1.8,ivory);
  a.p('M6 -7H12V22H6Z','#85432288',0);
}
function pokerFace(a){
  a.p('M-28 -25H28L24 4L0 28L-24 4Z',paper,1.1);
  mirror(a,b=>b.p('M4 -13L18 -18L14 -7L6 -5Z',ink,.84));
  a.p('M-8 7Q0 14 8 7',null,1.5);
}
function ingot(a,color){
  a.p('M-25 -8L0 -23L24 -12L31 11L3 27L-32 12Z',shade(color,-.28),1.12);
  a.p('M-25 -8L3 4V27L-32 12Z',color,.92);
  a.p('M-25 -8L0 -23L24 -12L3 4Z',shade(color,.42),.9);
  a.at(-8,-15,.9,0,sparkle);
}
function gem(a,color){
  a.p('M-31 -10L-16 -25L16 -25L31 -10L0 28Z',color,1.16);
  a.p('M-13 -9L0 -24L13 -9L1 26Z',shade(color,.33),.86);
  a.p('M-30 -10H31M-17 -24L-13 -10M17 -24L13 -10',null,.8);
  a.p('M-26 -12L-17 -22L-15 -12Z',ivory,0);
  a.at(20,-19,1.1,0,sparkle);
}
function bonfire(a){
  a.p('M-19 -14C-17 1 -6 -8 -4 -31C11 -17 8 -2 15 -11C40 33 -28 46 -19 -14Z',red,1.14);
  a.p('M0 -14C12 -1 16 16 1 22C-12 21 -15 7 0 -14Z',gold,.72);
  a.at(0,10,.8,0,sparkle);
}
function roof(a){
  a.r(-24,-9,48,37,hide,1.1);
  a.r(-9,6,18,22,navy,.9).o(3,17,1,gold,0);
  mirror(a,b=>b.r(13,3,8,12,paper,.75));
  a.p('M-34 -2L0 -30L34 -2L25 2L0 -18L-25 2Z',metal,1.24);
  mirror(a,b=>b.p('M6 -23L29 -3M5 -18L23 -4',null,.88,ivory));
}
function starBadge(a,c=metal){
  star(a,c);
  for(let i=0;i<5;i++)a.at(0,0,1,i*72,b=>b.o(0,-29,3,gold,.8));
  a.o(0,0,10,gold,.9).o(0,0,6,teal,.85);
  a.at(-2,-3,.42,0,sparkle);
}
function spoke(a){
  a.o(0,0,29,gold,1.1).o(0,0,24,navy,.95);
  for(let i=0;i<6;i++)a.at(0,0,1,i*60,b=>b.p('M0 -23L11 -20L6 -9H0Z',red,.6,paper));
  a.o(0,0,11,gold,.86).o(0,0,6,hide,.86).o(-10,-14,3,ivory,.4);
}
function twins(a,f){
  mirror(a,b=>b.at(14,1,.64,12,f));
}
function fan(a,what='A',n=3){
  for(let i=0;i<n;i++){
    const d=i-(n-1)*.5;
    a.at(d*14,Math.abs(d)*4,.79,18*d,b=>card(b,what[i]||what[0],i%2?ink:red));
  }
}
function handbill(a){
  a.r(-23,-30,46,60,paper,1.05);
  print(a,'WANTED',0,-21,9,hide,40);
  a.at(0,0,.38,0,b=>outlaw(b,'outlaw'));
  a.p('M-17 19H17M-10 24H10',null,.9,hide);
}
function lanternGlow(a){
  a.o(0,0,30,'#ffde7860',0);
  lantern(a);
}
const art={
  ...frontier,
  spurs,lasso:lariat,saddle,colt:horse,sleeves:sleeve,bible:coat,pocket,mud:boot,stetson:hat,
  mustang:horse,fence,ticket,spurline:railway,handbill,poncho,
  ledger:book,abacus,tailor:a=>outlaw(a,'tailor'),ice:glass,tin:starBadge,stock:a=>ticket(a,teal),
  safe,rope:a=>twins(a,lariat),clutch:cartridge,night:train,beacon:lanternGlow,
  custom:saddle,stray,wagon,snake,baron:a=>outlaw(a,'baron'),
  outlaw:a=>outlaw(a,'outlaw'),tinroof:roof,twins:a=>twins(a,b=>outlaw(b,'twins')),
  timetable:a=>{railway(a);a.at(7,-1,.73,16,pocket);},denim:a=>coat(a,'#3262a1'),
  s_iron:a=>railway(a),s_natron:a=>ingot(a,'#b8c5d1'),s_basalt:a=>ingot(a,'#545566'),
  s_gold:a=>{coin(a);a.at(-22,-19,.86,0,sparkle);a.at(20,10,1.18,0,sparkle);},
  s_carnelian:a=>ingot(a,'#cc6834'),
  s_rising:a=>{for(let i=0;i<5;i++)a.r(-27+11*i,13-10*i,11,13+10*i,i%2?ivory:gold);},
  s_sinking:a=>{a.r(-26,-19,52,39,ink,1.2);a.p('M-26 -19L-12 -33H34L26 -19Z',hide,1.1);a.p('M0 -17V11L-10 1M0 11L10 1',null,2,gold);},
  s_becoming:a=>fan(a,'Q',2),s_forgetting:bonfire,s_names:handbill,
  s_voices:a=>twins(a,b=>glass(b,true)),s_purse:coin,s_market:a=>{gem(a,teal);a.at(13,11,.6,18,coin);},
  s_company:lariat,s_again:a=>{a.arc(0,0,24,-62,210,5.8).arc(0,0,24,-62,210,4,gold).p('M-32 -19L-10 -6L-10 -28Z',gold);},
  s_shine:a=>{a.at(-10,-9,2.52,0,b=>sparkle(b,gold));a.at(14,15,1.5,0,b=>sparkle(b,red));},
  c_thin:a=>{horse(a);a.at(16,16,.49,0,skull);},c_jewels:a=>gem(a,'#5ebcc3'),c_twin:a=>twins(a,b=>outlaw(b,'twins')),
  c_oneface:pokerFace,c_onesuit:a=>suit(a,'spade'),c_grave:safe,c_ennead:train,
  c_soul:skull,c_guest:holster,c_crypt:a=>fan(a,'7'),c_ink:a=>{bonfire(a);a.at(0,9,.6,0,b=>starBadge(b,ink));},
  c_royal:a=>fan(a,'JQK'),
  loop1:a=>{a.p('M-31 -18H31L22 7H-22Z',hide);a.at(0,12,.9,0,wheel);},loop2:wagon,
  scales1:a=>coin(a,'#d07348'),scales2:a=>coin(a,'#c4d5d8'),
  scarab1:coin,scarab2:spoke,case1:holster,case2:a=>twins(a,holster),
  djed1:ticket,djed2:roof,knot1:book,knot2:safe,plume1:poncho,plume2:a=>gem(a,metal),
  s_ace:a=>fan(a,'A',1),s_split:a=>fan(a,'8',2),s_chill:a=>{glass(a,true);a.at(15,-20,1,0,b=>sparkle(b,ivory));},
  s_westpair:a=>a.at(-14,0,.77,-12,b=>card(b,'6',red)).at(14,0,.77,12,b=>card(b,'4',ink)),
  s_westbrand:a=>{card(a,'K',navy);a.at(12,11,.54,-10,b=>starBadge(b,'#407ecd'));},
  s_westbargain:a=>{bonfire(a);a.at(0,10,.76,0,coin);},
  s_westdraw:a=>{pocket(a);a.at(14,13,.48,18,b=>card(b,'+',teal));},
  hatband:a=>{hat(a,navy,gold);a.p('M-19 -5L-14 0L-9 -4L-4 1L1 -4L6 1',null,1,rust);},
  matchbook:a=>{
    a.r(-20,-25,40,50,red,1,null,3).r(-17,-22,34,41,ivory,.8);
    for(let i=-12;i<=12;i+=8)a.r(i-2,-14,4,27,paper,.65).e(i,-14,3,5,red,.68);
    a.r(-20,1,40,24,wine,1,null,2).r(-17,17,34,5,ink,0);
    a.at(0,9,.21,0,b=>star(b,gold));
  },
  telescope:a=>a.at(0,0,1,-30,b=>{
    b.r(-32,-5,17,10,metal,.87).r(-24,-8,28,16,hide,1).r(0,-11,23,22,gold,1);
    b.r(-33,-7,6,14,gold,.88).r(-7,-9,6,18,gold,.8).r(17,-13,9,26,hide,1)
     .e(25,0,7,13,teal,1).e(26,-5,2.4,5,ivory,0);
  }),
  pocketwatch:a=>a.at(0,2,.93,-14,pocket).at(-16,-11,.7,0,sparkle),
  chalk:a=>{
    a.r(-28,-22,56,42,hide,1,null,3).r(-24,-18,48,34,'#24443b',.72);
    a.p('M-15 -11V9M-6 -11V9M3 -11V9M12 -11V9M-20 7L17 -10',null,1.5,ivory);
    a.at(12,19,1,-21,b=>b.r(-14,-4,28,8,ivory,.95,null,2));
  },
  flask1:a=>glass(a,false),flask2:a=>twins(a,b=>glass(b,false)),
  bounty1:a=>{a.p('M-30 3H30L19 20H-19Z',metal);a.at(0,-4,.63,0,coin);},
  bounty2:a=>{a.p('M-30 3H30L19 20H-19Z',gold);a.at(0,-6,.56,0,b=>twins(b,coin));},
  eye1:handbill,eye2:a=>twins(a,handbill),
};
const stone={s_lapis:'#00b9b5',s_malachite:'#9a70e0',s_alabaster:'#b7eaf4'};
const pips={heart:'heart',club:'club',diamond:'diamond',spade:'spade',s_north:'spade',s_east:'diamond',s_west:'club',s_south:'heart'};
const bagInk={god:'#973122',spell:teal,joker:'#3e558e',card:'#2b6b48',mark:'#71457a',curse:'#681f35'};
function saddlebag(a,id){
  const large=id.endsWith('_big'), key=id.replace('_big',''), color=bagInk[key]||teal;
  a.r(-50,-70,100,140,color,0);rays(a,'#fff8d21a');
  a.o(0,-7,38,'#ffdf903b',.7,paper);
  a.at(0,-6,large?1.01:.92,-6,b=>{
    b.p('M-26 4Q-30 -57 0 -46Q29 -41 28 7',null,6.5).p('M-26 4Q-30 -57 0 -46Q29 -41 28 7',null,4.6,hide);
    b.r(-35,-21,70,56,hide,1.5,null,9).r(-32,-15,64,46,null,.65,paper,7);
    b.p('M-36 -22Q-36 -30 -29 -30H29Q36 -30 36 -22V-4L1 16L-36 -4Z','#c46b35',1.2);
    b.p('M-32 -26H32M-31 -6L0 11L31 -6',null,.86,paper);
    mirror(b,c=>{
      c.r(18,-31,10,53,hide,1,null,3).r(16,-4,14,11,large?gold:metal,.82,null,2).r(19,-1,8,5,hide,.48,null,1);
      c.o(23,13,1.9,paper,.55).o(23,-21,2,gold,.42);
    });
    b.o(0,1,17,large?gold:paper,1.18).o(0,1,14,color,.9);
    const motif={god:handbill,spell:c=>sparkle(c,paper),joker:hat,card:card,mark:c=>star(c,ivory),curse:skull}[key]||star;
    b.at(0,1,key==='spell'?1.18:key==='joker' ? .36 : .39,0,motif);
  });
  if(large){
    mirror(a,b=>b.at(35,-32,1.15,0,sparkle).at(33,27,.8,0,sparkle));
    a.p('M-48 -56H-7L-48 -18Z',gold,.95);
    a.at(-33,-43,.28,0,b=>star(b,shade(color,-.38)));
  }
  const word={god:'Wanted Posters',spell:'Spells',joker:'Jokers',card:'Playing Cards',mark:'Marks',curse:'Curses'}[key];
  label(a,(large?'Large · ':'')+(word||'Saddlebag'),shade(color,-.45));
}

export function westernGood(a,kind,o){
  const id=o.id || 'wanted_'+o.combo;
  if(kind==='god')return poster(a,o,id);
  if(kind==='jar')return saddlebag(a,id);
  const random=rng('saloon:'+id), pick=random();
  const pal=palettes[['night','beacon','midnight','tin'].includes(id)?3:Math.floor(pick*palettes.length)];
  const legend=kind==='joker'&&o.r==='L', rare=o.r==='R', curse=kind==='curse',
    charm=kind==='amulet', gilt=charm&&id.endsWith('2'), spell=kind==='spell';
  const color=curse?'#401930':legend?'#6b2733':gilt?'#92501c':charm?'#1e5056':spell?teal:pal[3];
  const printMark=art[id] || (stone[id]?b=>gem(b,stone[id]):pips[id]?b=>suit(b,pips[id]):b=>outlaw(b,id,legend));
  // At thumbnail size the surrounding frame and ground still identify the item class.
  if(curse){
    a.r(-50,-70,100,140,color,0);rays(a,'#712744');
    a.o(0,-6,37,'#c43b35',1.4).o(0,-6,32,'#e77a49',.8);
    mirror(a,b=>b.at(32,-42,.81,0,sparkle).at(24,-48,.48,0,sparkle));
    a.p('M-6 -53L0 -47L6 -53M-6 36L0 30L6 36',null,1,paper);
  }else if(charm){
    a.r(-50,-70,100,140,color,0);rays(a,'#fff5cd18');
    a.p('M-42 -59L0 -32L42 -59',null,3.7).p('M-42 -59L0 -32L42 -59',null,2.1,gold);
    a.o(0,-38,8,ink).o(0,-38,5,color,1.4,gold);
    a.o(0,0,36,gilt?gold:metal,1.35).o(0,0,31,paper,.8);
    if(gilt)mirror(a,b=>b.at(32,-21,.95,0,sparkle));
  }else if(spell){
    a.r(-50,-70,100,140,color,0).r(-41,-53,82,90,paper,.9,null,4);
    for(let k=-6;k<=6;k++)a.r(-39,k*6-7,78,.8,'#d4ab75',0);
    a.o(0,-7,34,'#f7d89a',.86,hide);
    mirror(a,b=>b.at(34,-46,.55,0,c=>sparkle(c,teal)).at(34,30,.55,0,c=>sparkle(c,teal)));
  }else{
    desert(a,pal,random()>.5);
    if(rare||legend){
      rays(a,'#fff5cc1f');
      a.o(0,-7,34,legend?gold:'#ffecaf84',1.05,ink).o(0,-7,31,legend?paper:null,.84,gold);
      for(let k=-1;k<=1;k++)a.at(13*k,-49+Math.abs(k)*3,.16,0,b=>star(b,gold));
    }
    a.e(0,30,28,4,'#270d2172',0);
  }
  const tilt=['mud','custom','sleeves','pocket','spurs','clutch','stetson','ticket','tin','ledger','lasso','rope','spade','heart','diamond','club'].includes(id);
  const rot=tilt?random()*24-12:0;
  const scale=legend ? .98 : charm ? .78 : spell ? .8 : curse ? .84 : ['twins','baron','outlaw','tailor'].includes(id) ? 1 : 1.06;
  a.at(0,charm||legend?0:-5,scale,rot,printMark,id==='mustang');
  if(id==='spade'||id==='club')a.at(26,-22,.78,0,sparkle);
  if(id==='mustang')a.at(20,18,.48,-15,b=>star(b,gold));
  if(id==='custom')a.at(13,-9,.46,13,b=>starBadge(b,teal));
  if(legend)mirror(a,b=>b.at(33,-27,.92,0,sparkle).at(29,19,.6,0,sparkle));
  label(a,o.name||'Saloon',color);
}
