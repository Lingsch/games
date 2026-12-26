// Crooked 21. Silk-screened portraits for the cowboy cards.
import { rng, shade } from './kit.js';
import { frontier } from './frontier.js';
import { SUIT } from './props.js';

const ink = '#251922', gold = '#ffbf3b', cream = '#fff0c4', red = '#dc3829', steel = '#94b6c4';
const dye = {
  black:'#302332', navy:'#293c59', brown:'#773728', rust:'#b34527', honey:'#da892e',
  sand:'#edbf73', pearl:'#f7e5bc', grey:'#837577', silver:steel, red, gold,
  wine:'#922345', rose:'#ec7960', jade:'#23766a', blue:'#3876a0', mint:'#59cab2',
  teal:'#136075', violet:'#744574', pine:'#425d43', snow:'#fff4df',
};
const skin = ['#944d34','#ad5a34','#cf7646','#e39857','#f6b877','#ffcc99'];
// Skin, hair, hat, jacket, neckerchief, millinery and individual features.
// Keep the casting explicit so the people stay recognizable between printings.
const cast = {
  spurs: [3,'brown','sand','teal','red','pinch grin freckles spur'],
  lasso: [1,'black','rust','honey','mint','roll walrus wink lariat'],
  saddle: [4,'rust','jade','brown','gold','flat braid buckle'],
  colt: [2,'brown','black','blue','pearl','roll stubble stern straw'],
  sleeves: [0,'black','pearl','wine','rose','derby curls plume ace'],
  bible: [5,'grey','navy','navy','gold','flat whiskers glasses bow book'],
  pocket: [3,'black','wine','jade','pearl','derby bob wink watch'],
  mud: [4,'honey','brown','pine','red','pinch shaggy beard tooth wide'],
  stetson: [0,'grey','black','wine','gold','top monocle whiskers ace bow'],
  mustang: [2,'black','pearl','teal','red','roll waves stern scar plume'],
  fence: [4,'grey','sand','rust','blue','flat wide stubble straw'],
  ticket: [1,'black','teal','pearl','rose','derby curls bow flower'],
  spurline: [2,'black','blue','navy','red','rail beard grin'],
  handbill: [5,'honey','rust','wine','gold','pinch bob glasses grin'],
  poncho: [2,'black','sand','red','jade','sombrero whiskers serape'],
  spade: [1,'silver','black','grey','pearl','flat patch stern spade'],
  heart: [3,'rust','red','wine','pearl','roll waves heart wink'],
  diamond: [4,'pearl','blue','rust','gold','pinch beard diamond stern'],
  club: [5,'brown','jade','pine','sand','derby braid club freckles'],
  ledger: [4,'black','navy','brown','jade','derby specs bow book'],
  abacus: [3,'grey','pearl','jade','rust','flat curls glasses beads'],
  tailor: [1,'black','wine','navy','gold','top handlebar bow pins'],
  ice: [0,'black','silver','teal','mint','roll braid specs snowflake'],
  tin: [4,'grey','brown','navy','red','pinch badge walrus stern wide'],
  stock: [3,'honey','black','jade','gold','top bow wide handlebar monocle coin'],
  safe: [5,'brown','wine','navy','mint','flat waves mask key'],
  rope: [2,'rust','sand','teal','red','derby goatee grin lariat'],
  clutch: [1,'black','red','brown','silver','flat bob stern scar ammo'],
  night: [0,'grey','navy','teal','gold','rail glasses whiskers moon'],
  beacon: [4,'brown','jade','rust','gold','flat beard lantern'],
  custom: [2,'black','brown','rust','mint','roll wide handlebar buckle'],
  stray: [5,'grey','grey','pine','rose','roll shaggy patch beard bone'],
  wagon: [4,'rust','gold','navy','jade','pinch braid grin wheel'],
  snake: [1,'black','pine','jade','gold','flat stubble narrow snake'],
  baron: [5,'pearl','black','wine','gold','top whiskers stern monocle bow chain'],
  outlaw: [0,'black','black','navy','red','roll waves mask stern ammo'],
  tinroof: [3,'brown','silver','blue','gold','metal wide tooth walrus'],
  twins: [3,'rust','pearl','navy','red','pinch freckles wink grin'],
  timetable: [2,'grey','navy','blue','red','rail watch specs walrus'],
  denim: [3,'black','blue','blue','rust','pinch stubble wide grin seam'],
  midnight: [1,'black','navy','wine','mint','roll waves moon plume mask'],
  reed: [4,'brown','rust','jade','gold','flat specs whiskers grin cards'],
  dandy: [0,'black','pearl','violet','red','top bow handlebar diamond monocle'],
  grace: [5,'rust','wine','navy','gold','roll waves freckles wink ammo'],
  goldrush: [2,'pearl','gold','teal','red','pinch wide beard tooth coin'],
  checkers: [2,'black','red','navy','pearl','derby grin checks bow'],
  bandana: [4,'brown','brown','jade','red','pinch braid mask'],
  brush: [5,'honey','rust','brown','jade','roll shaggy walrus straw'],
  cattlepass: [2,'black','pearl','teal','rust','sombrero goatee stern'],
  hoe: [1,'brown','jade','rust','pearl','flat curls wink emblem'],
  crown: [0,'black','wine','violet','gold','derby waves plume bow emblem'],
  duel: [3,'black','red','brown','navy','roll goatee stern ammo'],
  lookout: [4,'grey','pearl','jade','red','pinch bob specs emblem'],
  bull: [1,'black','brown','navy','gold','pinch wide horns grin scar'],
  twenty: [2,'brown','navy','wine','pearl','flat patch goatee stern'],
  acesup: [3,'grey','sand','pine','red','roll beard ammo'],
  sunrise: [0,'black','honey','wine','gold','sombrero braid emblem'],
  embers: [4,'rust','brown','teal','rose','derby wide beard emblem'],
  bullseye: [3,'black','wine','navy','gold','flat waves wink emblem'],
  dust: [2,'brown','sand','rust','mint','roll narrow mask'],
  cuff: [5,'black','jade','teal','red','top whiskers bow chain'],
  bridge: [1,'grey','brown','pearl','pine','derby wide walrus glasses'],
  openrange: [4,'honey','black','blue','rose','roll braid badge'],
  fort: [2,'black','navy','navy','gold','flat wide whiskers stern badge'],
  sawmill: [3,'rust','pine','rust','silver','pinch bob freckles emblem'],
  tripod: [0,'black','navy','teal','pearl','derby glasses bow emblem'],
  reflection: [4,'black','teal','jade','mint','flat waves flower'],
  weathervane: [5,'grey','red','blue','gold','rail stubble straw emblem'],
  rebound: [2,'rust','pearl','rust','jade','pinch curls tooth'],
  coinpurse: [1,'brown','wine','jade','gold','derby bob specs coin'],
  drawbridge: [3,'black','jade','brown','rose','flat wide beard stern key'],
  soup: [5,'pearl','pearl','blue','red','roll wide walrus emblem'],
  quickchange: [3,'grey','violet','navy','red','top waves wink emblem'],
  whistle: [0,'black','red','navy','pearl','rail grin handlebar'],
  prairie: [4,'honey','sand','pine','wine','pinch braid freckles emblem'],
  feather: [2,'black','teal','wine','rose','derby waves plume'],
  cliff: [4,'black','rust','blue','gold','roll patch stubble emblem'],
  signal: [2,'grey','pearl','teal','red','rail beard emblem'],
  lastdrop: [0,'grey','brown','teal','silver','pinch curls emblem'],
  wink: [5,'rust','blue','red','pearl','roll braid wink freckles'],
  hush: [1,'black','black','jade','rust','derby mask coin'],
  pan: [3,'brown','honey','navy','mint','roll beard grin coin'],
  forge: [1,'black','rust','grey','gold','flat braid goggles emblem'],
  brand: [2,'rust','black','wine','red','roll walrus stern emblem'],
  mountains: [5,'black','jade','pine','rust','pinch waves emblem'],
  blackboard: [4,'grey','grey','brown','pearl','derby bow specs whiskers emblem'],
  canteen: [3,'honey','silver','navy','mint','roll bob emblem'],
  shackles: [0,'black','grey','rust','pearl','flat wide scar stubble emblem'],
  boots: [4,'brown','sand','blue','gold','pinch shaggy grin emblem'],
  bluff: [2,'black','wine','black','gold','flat bob ace mask'],
  awning: [1,'grey','violet','rust','pearl','derby curls glasses flower'],
  wrench: [5,'rust','navy','jade','red','rail goggles wide walrus emblem'],
  talltimber: [3,'brown','pine','rust','gold','roll braid checks emblem'],
  satchel: [4,'black','blue','blue','sand','rail tooth emblem'],
  whiskey: [2,'grey','rust','brown','navy','pinch beard glasses emblem'],
  ribbons: [0,'black','pearl','blue','gold','flat curls bow emblem'],
  track: [3,'brown','red','blue','pearl','rail patch grin'],
  press: [4,'black','black','grey','red','derby bob glasses plume'],
  tonic: [1,'pearl','violet','teal','gold','top handlebar specs emblem'],
  shortcut: [5,'honey','jade','wine','pearl','roll mask emblem'],
  carpenter: [2,'black','brown','rust','mint','pinch wide beard emblem'],
  auction: [4,'grey','teal','violet','rose','top curls bow emblem'],
  windmill: [0,'black','sand','wine','blue','flat walrus emblem'],
  lightning: [2,'pearl','navy','teal','gold','pinch scar stern emblem'],
  revolver: [1,'brown','pearl','rust','black','sombrero whiskers stern emblem'],
  border: [2,'black','red','jade','gold','sombrero braid serape'],
  fuse: [5,'rust','black','navy','red','derby shaggy beard stern emblem'],
  sundown: [1,'black','rust','wine','gold','flat waves emblem'],
  posterboy: [4,'grey','black','brown','mint','roll patch stern ammo badge'],
  stage: [3,'honey','red','violet','gold','top curls plume flower'],
  forty: [0,'pearl','gold','jade','red','roll beard glasses coin'],
  echo: [4,'brown','sand','teal','red','pinch braid wink emblem'],
  dynamite: [5,'rust','red','teal','gold','roll braid freckles grin dynamite'],
  totem: [3,'black','brown','blue','pearl','pinch goatee stern emblem'],
  redemption: [2,'grey','black','black','pearl','flat beard glasses emblem'],
  marigold: [3,'honey','jade','rust','gold','sombrero waves flower'],
  raven: [5,'black','black','wine','violet','top waves plume rose'],
  mesa: [2,'black','rust','teal','mint','flat braid stern beads'],
  maverick: [4,'brown','pearl','navy','red','roll wink stubble cards'],
  grizzly: [3,'brown','brown','rust','gold','bear wide shaggy beard stern'],
};
const mirror = (a, fn) => { for (const flip of [false,true]) a.at(0,0,1,0,b=>fn(b,flip),flip); };
const shine = a => a.p('M0 -6Q1 -1 4 0Q1 1 0 6Q-1 1 -4 0Q-1 -1 0 -6Z',cream,0);
function star(a) {
  a.p('M0 -9L2.8 -3L9 -3L4 1L6 8L0 4L-6 8L-4 1L-9 -3L-3 -3Z',gold,.85)
    .p('M0 -6V0L-5 -2H-2Z',cream,0).o(0,0,2.1,'#a85326',.5);
}
function flower(a, color) {
  for(let i=0;i<7;i++) a.at(0,0,1,i*360/7,b=>b.e(0,-5,3.5,5.2,color,.64));
  a.o(0,0,4,gold,.7).o(-1,-1,1.3,cream,0);
}

const horizons = [
  ['#cf4932','#ffba60','#b04732','#6c2834'], ['#288b95','#ffd08a','#9b5241','#4e3439'],
  ['#cf692b','#ffce6a','#a34033','#502538'], ['#435086','#ef9e79','#834061','#3c2745'],
  ['#5183a6','#fee3a7','#7e6281','#363453'], ['#419180','#fbe9a1','#b96742','#723438'],
  ['#33264d','#8680af','#493663','#21233e'],
];
function landscape(a, o, pick) {
  const epic = o.r==='L';
  const skyId = ({midnight:6,night:6,raven:6,sundown:0,grizzly:4,mesa:2,lightning:3})[o.id] ?? (pick()*6|0);
  const [sky, light, cliffs, ground] = horizons[skyId];
  const wash = a.c.createLinearGradient(0,-60,0,16);
  wash.addColorStop(0,sky); wash.addColorStop(1,light);
  a.r(-51,-71,102,142,wash,0);
  if(epic) {
    for(let i=0;i<20;i++)a.at(0,-9,1,18*i,b=>b.p('M0 0L-6 -91H6Z','#ffeab831',0));
    a.o(0,-14,39,null,1,gold).o(0,-14,37,null,.45,cream);
  } else {
    a.at(0,0,1,0,b=>{
      b.o(26,-41,13,skyId===6?cream:'#ffdc80',0);
      if(skyId<6)b.p('M8 -39H42M15 -35H42',null,1,sky);
    },pick()<.5);
  }
  a.p('M-48 -1L-40 -10L-39 -19H-30L-25 -5L-9 6H20L32 -3L35 -12H42V-17H50V33H-48Z',cliffs,0)
    .p('M-49 14Q-25 3 6 13T49 7V46H-49ZM-38 13V-6M-38 5Q-44 5 -44 0M-38 1Q-33 1 -33 -4',ground,1.7,ground);
  for(let i=0;i<6;i++) a.at((23+pick()*16)*(i%2?1:-1),-56+pick()*21,.28+pick()*.43,0,shine);
  if(o.id==='lightning')mirror(a,b=>b.p('M41 -31L32 -13H37L30 1L43 -17H38Z',gold,.7,cream));
  if(epic || o.r==='R') mirror(a,b=>{
    b.at(36,-13,.85,0,shine).at(31,-9,.34,0,shine).at(38,6,.6,0,shine);
  });
}
function frame(a, r) {
  const color = {C:'#e4a765',U:'#70e2d1',R:'#ff9062',L:gold}[r];
  a.r(-46,-66,92,132,null,4,ink,7).r(-44,-64,88,128,null,1.2,color,6);
  if(r!=='C') a.r(-42,-62,84,124,null,.55,cream,5);
  mirror(a,b=>{
    b.p('M25 -64H44V-45Q41 -53 34 -54Q33 -61 25 -64Z',ink,.55,color)
      .p('M39 -62L42 -59L39 -56L36 -59Z',color,0);
    if(r==='L'){
      b.p('M44 -19L40 -25L44 -31M44 25L40 19L44 13',ink,.82,gold);
      for(let i=0;i<5;i++)b.o(43,-16+i*6.5,.92,cream,0);
    }
  });
  const count={C:1,U:2,R:3,L:5}[r];
  a.p('M-25 -65Q-15 -61 0 -61Q15 -61 25 -65',ink,.6,color);
  for(let i=0;i<count;i++)a.at((i-(count-1)/2)*6.2,-61,.36,0,b=>b.p('M0 -9L6 0L0 9L-6 0Z',color,.72));
}

function coat(a, j, tie, has, epic) {
  const trim=epic?gold:shade(j,.48);
  a.p('M-49 59Q-43 40 -38 37L-10 25H10L38 37Q43 40 49 59Z',j,1.35)
    .p('M-18 28L0 57L18 28Z',cream,1);
  mirror(a,b=>{
    b.p('M13 22L29 32L21 37L27 40L8 58H2Z',shade(j,.24))
      .p('M16 26L24 32L18 37M37 40L33 48',null,.8,trim)
      .o(21,43,1.5,gold,.55);
    if(has('seam'))b.p('M31 35L27 50M30 41L40 43',null,.72,cream);
  });
  if(has('serape')){
    a.p('M-43 43L0 23L43 43L46 55H-46Z',j);
    for(let i=0;i<3;i++)a.at(0,3.8*i,1,0,b=>b.p('M-40 45L0 28L40 45',null,1.45,i===1?gold:cream));
  }
  if(has('ammo'))a.at(29,40,1,29,b=>{
    b.r(-8,-10,16,30,dye.brown);
    for(let y=-7;y<18;y+=6)b.r(-6,y,12,4,gold,.65,ink,1).r(2,y,1,4,dye.rust,0);
  });
  if(has('bow')){
    mirror(a,b=>b.p('M0 36L15 29Q19 37 15 45L0 40Z',tie).p('M3 38L12 36',null,.8,shade(tie,-.4)));
    a.o(0,38,4,gold,.9);
  }else{
    a.p('M-22 25Q0 31 22 25L17 38L3 51L-16 41Z',tie,1.2)
      .p('M-16 33Q1 41 15 32M-10 40L3 44L9 40',null,1,shade(tie,-.35));
    if(has('buckle')||epic)a.e(0,38,5,6,gold,.9).e(0,38,3,4,dye.mint,.6);
  }
  if(has('chain')||has('beads'))for(let i=0;i<13;i++){
    const x=i*3-18; a.o(x,44-x*x/32,1.8,has('beads')?dye.mint:gold,.45);
  }

}

function hat(a, style, c, band, has, epic) {
  const rounded = style==='derby', narrow = rounded || style==='rail' || style==='top';
  const trim=epic?gold:shade(c,.5), shadow=shade(c,-.3);
  if(style==='bear'){
    mirror(a,b=>b.o(21,-16,9,c,1.2).o(21,-16,4,dye.rust,.8));
    a.p('M-28 6Q-29 -27 -2 -30Q25 -31 28 6L17 2L13 6L5 2L0 7L-11 2L-17 6L-20 2Z',c,1.2);
    mirror(a,b=>b.o(12,-13,3,ink,0).o(11,-14,1,cream,0).p('M7 -18L17 -21',null,1,gold));
    a.e(0,-5,10,7,dye.sand).e(0,-8,6,3.5,ink,.7).p('M0 -8V0',null,.8);
    return;
  }
  if(style==='top'){
    a.p('M-22 0L-27 -27Q0 -32 26 -27L22 0Z',c,1.3)
      .p('M-19 -22L-18 -13',null,1.8,trim).p('M11 -25H21L18 -6H7Z',shadow,0);
  }else if(style==='rail'){
    a.p('M-23 -2L-29 -16Q-22 -24 0 -23Q24 -24 29 -16L23 -2Z',c,1.2);
    for(let i=-3;i<=3;i++)a.at(i*7,0,1,-i*3,b=>b.p('M0 -18V-9',null,.65,trim));
  }else if(rounded){
    a.p('M-24 1Q-25 -25 0 -25Q25 -25 24 0Z',c,1.25).p('M-17 -13Q-13 -20 -6 -20',null,1.45,trim);
  }else if(style==='sombrero'||style==='flat'||style==='metal'){
    a.p(style==='sombrero'?'M-25 2L-13 -22Q0 -35 13 -22L25 2Z':'M-25 2L-21 -20Q0 -27 21 -20L25 2Z',c,1.3);
    if(style==='metal')for(let i=-3;i<=3;i++)a.at(i*5.8,0,1,2*i,b=>b.p('M0 -18V-5',null,1,trim));
    else a.p('M-17 -11L-13 -18L-5 -20',null,1.2,trim);
  }else{
    a.p('M-26 1L-21 -20Q-19 -27 -12 -25L-1 -22L10 -25Q19 -27 21 -20L26 1Z',c,1.3)
      .p('M-16 -13L-14 -20L-6 -18',null,1.4,trim)
      .p('M1 -19Q12 -24 16 -19L19 -9Q12 -16 1 -19',shadow,0);
  }
  if(has('horns'))mirror(a,b=>b.p('M16 -14Q30 -12 34 -27Q37 -8 21 -4Z',cream,1));
  a.p('M-23 -9Q0 -6 23 -9L25 0Q0 6 -25 0Z',band,.88);
  if(has('checks'))for(let i=-4;i<5;i++)a.r(5*i-2.5,-6,5,6,i%2?red:ink,0);
  else mirror(a,b=>b.p('M3 -3L7 -6L11 -3L7 -1Z',gold,.45).o(15,-4,1.35,cream,0));
  if(has('plume')){
    a.p('M17 -6Q8 -24 30 -30L28 -21L33 -23Q29 -11 17 -6Z',epic?gold:band,.86)
      .p('M17 -5L26 -24',null,.8,cream);
  }
  if(epic&&!has('plume')&&!has('moon')&&!has('ace')&&!has('diamond')&&!has('flower')){
    a.at(13,-10,.95,5,star).at(17,-16,.72,0,shine);
  }
  if(has('pins'))for(let i=0;i<3;i++)a.at(16,-5,1,15+i*15,b=>b.p('M0 0V-16',null,.95,steel).o(0,-16,2,i===0?red:gold,.6));
  if(has('ace'))a.at(12,-11,1,14,b=>b.r(-6,-9,12,18,cream,.85,null,1.5).at(0,-1,.11,0,c=>c.p(SUIT.S,ink,0)));
  if(has('rose')||has('flower'))a.at(17,-9,1.05,0,b=>flower(b,has('rose')?red:epic?dye.honey:dye.rose));
  if(has('moon'))a.p('M19 -19C6 -15 10 -1 22 -4Q12 -6 19 -19Z',cream,.8);
  if(has('spur')||has('snowflake'))a.at(14,-10,.85,0,b=>{
    for(let i=0;i<8;i++)b.at(0,0,1,i*45,d=>d.p('M-3 -2L0 -11L3 -2Z',has('spur')?gold:cream,.6));
    b.o(0,0,4,dye.rust,.8).o(0,0,1.4,cream,0);
  });
  for(const [key,suit] of [['spade','S'],['heart','H'],['diamond','D'],['club','C']])if(has(key))
    a.at(12,-12,.2,0,b=>b.p(SUIT[suit],suit==='D'||suit==='H'?red:dye.jade,1,cream));
  if(has('goggles'))mirror(a,b=>b.o(9,-9,8,gold,1).o(9,-9,6,dye.teal,.7).p('M6 -8L10 -12',null,1,cream));
  if(narrow){
    a.p('M-31 -4Q0 2 31 -4Q30 7 0 6Q-30 7 -31 -4Z',c,1.35)
      .p('M-23 1Q-7 5 17 2',null,1,trim);
  }else if(style==='flat'||style==='metal'){
    a.p('M-40 -2Q0 0 40 -2L40 2Q0 7 -40 2Z',c,1.25).p('M-37 0H16',null,.9,trim);
  }else if(style==='roll'||style==='sombrero'){
    a.p('M-40 -14Q-27 1 0 0Q28 2 40 -14Q45 9 0 6Q-45 9 -40 -14Z',c,1.35)
      .p('M-36 -6Q-29 4 -9 3M24 2Q35 0 37 -6',null,1.1,trim);
    if(style==='sombrero')mirror(a,b=>b.p('M2 2L7 5L12 2L17 5L22 2',null,.95,gold));
  }else{
    a.p('M-41 -9Q-34 -1 0 0Q34 0 41 -9Q39 4 21 6L-19 6Q-35 6 -41 -9Z',c,1.35)
      .p('M-34 -1Q-24 5 6 3',null,1.1,trim);
  }
}

function head(a, s, h, band, has, look, pose) {
  const long=has('waves')||has('braid')||has('bob')||has('curls');
  const wide=has('wide'), sharp=has('stern')||has('narrow'), hairLight=shade(h,.35);
  const blink=pose==='idle', proud=pose==='react';
  // Fill the hairline revealed by the raised brim.
  if(proud)a.p('M-22 -9Q-18 -24 0 -23Q18 -24 22 -9V0H-22Z',h,.95);
  if(long||has('shaggy')){
    if(has('curls')||has('shaggy'))mirror(a,b=>{
      for(let i=0;i<5;i++){
        const x=[21,26,23,27,21][i], y=i*9-10;
        b.o(x,y,9,h,1.15).arc(x,y,5,184,274,.9,hairLight);
      }
    });
    else if(has('bob'))a.p('M-23 -16Q-33 0 -29 23L30 20Q27 -13 21 -17Z',h,1.15);
    else mirror(a,b=>{
      b.p('M4 -14H24Q33 -3 29 14Q28 23 35 29L29 28L31 36Q14 39 6 27Z',h,1.2)
        .p('M24 -8C31 8 20 17 27 29M21 17L23 26',null,1,hairLight);
    });
  }
  mirror(a,b=>{
    b.e(22,4,5.3,7.3,s,1.15).p('M22 5Q26 -1 24 6',null,.8,shade(s,-.5));
    if(long)b.e(24,13,3,4.4,null,1.9,ink).e(24,13,3,4.4,null,.98,gold);
    if(has('braid')){
      b.p('M25 37L21 48L28 44L31 48L32 38Z',h,.95);
      for(let i=0;i<5;i++)b.e(25+(i%2)*3,i*5+17,4.7,6.5,h,.9,ink,i%2?35:-35);
      b.r(22,37,10,5,band,.8,null,1);
    }
  });
  const face = wide ? 'M-25 -13L25 -13L24 12L19 23L8 29H-8L-19 23L-24 12Z'
    : long ? 'M-22 -15H22L21 9Q18 20 4 26Q0 28 -4 26Q-19 19 -21 9Z'
    : 'M-23 -15H23L21 11L16 21L6 28H-5L-18 21L-22 7Z';
  a.p(face,s,1.22);
  a.clip(new Path2D(face),b=>{
    b.p('M-26 -18H25L18 -1L11 -4L1 1L-16 -3L-24 4Z',shade(s,-.24),0)
     .p('M17 -9Q23 17 1 30L27 27V-10Z',shade(s,-.23),0)
     .p('M-19 6L-12 12L-15 15Z',shade(s,.32),0);
  });
  if(has('scar'))a.p('M-15 -10L-6 13',null,1.7,shade(s,-.5)).p('M-14 -10L-5 13',null,.6,shade(s,.48));
  mirror(a,(b,flip)=>{
    const wink=has('wink')&&flip;
    b.p(long?'M15 -15Q21 -6 19 4L23 -1L25 -17Z':'M17 -13L20 6L24 1L24 -16Z',h,.86);
    if(blink){
      b.p('M4 1Q10 3 16 0Q12 6 4 2Z',ink,.7);
      if(long)b.p('M14 2L18 0M14 2L17 3',null,.65);
    }else if(wink) b.p('M4 1Q10 -3 16 0L11 1L14 3Z',ink,.6);
    else {
      const eye=proud
        ? (sharp?'M4 0Q9 -4 16 -3Q16 5 10 4Q6 4 4 0Z':'M4 0Q8 -7 16 -2Q17 5 10 5Q6 5 4 0Z')
        : sharp?'M4 1L16 -3Q15 4 9 4Q6 4 4 1Z':'M4 1Q7 -6 16 -2Q16 4 10 4Q6 4 4 1Z';
      b.p(eye,cream,.78);
      const x=10+(flip?-look:look);
      b.clip(new Path2D(eye),d=>{
        if(proud)d.o(x,0,3.9,ink,0).o(x-1,-.8,1.45,cream,0).o(x+1.4,1.35,.74,gold,0);
        else d.o(x,.4,3.7,ink,0).o(x-1,-.6,1.07,cream,0);
      });
      if(long)b.p('M15 -1L18 -4L15 -3',ink,.75);
    }
    if(blink)b.p(sharp?'M4 -3L15 -7L17 -5L5 -1Z':'M4 -4Q11 -9 17 -4Q10 -5 4 -2Z',h,.82);
    else if(proud)b.p(flip?'M3 -6Q11 -14 18 -7Q10 -9 4 -4Z':'M4 -5L13 -9L17 -7L5 -3Z',h,.82);
    else b.p(sharp?'M4 -3L15 -8L18 -6L5 -1Z':flip?'M3 -5Q8 -12 17 -6Q10 -7 4 -3Z':'M4 -5L12 -8L17 -6L6 -3Z',h,.82);
    if(long)b.e(14,8,4.2,2,'#b52c305d',0);
    if((h===dye.grey||h===dye.pearl)&&!has('glasses'))b.p('M6 6Q12 8 15 5M16 2L18 3',null,.45,shade(s,-.48));
    if(has('freckles'))b.o(10,7,.82,dye.rust,0).o(13,9,.88,dye.rust,0).o(16,7,.8,dye.rust,0);
    if(has('specs')||has('glasses')||(!flip&&has('monocle'))){
      b.o(10,1,7.65,'#baf7ff38',1.7).o(10,1,7.65,null,.6,has('specs')?steel:gold)
       .p('M5 1Q6 -3 9 -4',null,.85,cream);
      if(has('monocle'))b.p('M17 4Q16 20 25 24',null,.85,gold);
      else b.p('M18 1L22 -2M0 0H2',null,.93);
    }
  });
  if(has('patch'))a.p('M-22 -8L-10 0L22 -10',null,1.8).p('M-18 -5L-2 -4Q-2 9 -11 8Q-18 7 -18 -5Z',ink,.86).p('M-14 -1L-10 -1',null,.78,steel);
  if(has('beard')){
    a.p('M-22 4L-14 12L1 9L14 12L22 4L24 18L20 16L17 27L12 25L5 34L2 31L-7 34L-15 26L-18 28L-24 13L-21 15Z',h,1.1);
    mirror(a,b=>b.p('M17 18L13 23M9 23L6 28',null,.92,hairLight));
  }
  if(has('goatee'))a.p('M-8 21L0 23L8 21L6 28L0 33L-7 27Z',h,.92);
  if(has('stubble'))mirror(a,b=>{
    for(let i=0;i<6;i++)b.at(i*3+1,23-i*i*.28,1,i*4,b=>b.p('M0 0V-2',null,.6,shade(s,-.65)));
  });
  if(has('mask')){
    a.p('M-23 6L-1 9L23 5L19 21L2 36L-19 21Z',band,1.25)
      .p('M-17 12L1 18L15 11M-11 20L1 25L8 20',null,1.15,shade(band,.44));
    return;
  }
  const moustache=has('whiskers')||has('walrus')||has('handlebar')||has('beard');
  if(proud&&moustache){
    a.p('M-10 14Q0 16 10 13Q1 28 -10 14Z',cream,.95);
    if(has('tooth'))a.p('M1 15L5 14L4 18L1 19Z',gold,.48);
  }else if(proud&&(has('tooth')||has('grin'))){
    a.p('M-12 12Q0 17 12 10Q9 22 0 22Q-7 22 -12 12Z',ink,.85)
      .p('M-11 13Q1 17 11 11Q4 21 -8 16Z',cream,0)
      .p('M-5 20Q-1 17 5 19Q1 23 -5 20Z',dye.rose,0);
    if(has('tooth'))a.p('M2 14L6 13L5 17L2 18Z',gold,.48);
  }else if(proud&&long){
    a.p('M-8 13Q-4 11 0 13Q5 11 10 11Q2 25 -8 13Z',dye.wine,.8)
      .p('M-5 14Q2 15 7 13Q1 18 -5 14Z',cream,0);
  }else if(proud){
    a.p(sharp?'M-7 17Q1 19 10 13Q6 21 -7 17Z':'M-9 15Q0 19 10 13Q1 26 -9 15Z',cream,1);
  }else if(has('tooth')||has('grin')){
    a.p('M-10 13Q0 17 11 11Q6 23 -3 20Q-7 19 -10 13Z',cream,.95);
    if(has('tooth'))a.p('M2 15L6 14L5 18L2 19Z',gold,.55);
  }else if(long){
    a.p(sharp?'M-6 16Q-2 11 4 14L7 16Q0 19 -6 16Z':'M-7 14Q-3 12 0 14Q3 12 8 12Q1 22 -7 14Z',dye.wine,.7)
      .p('M-3 15L3 15',null,.63,dye.rose);
  }else a.p(sharp?'M-6 19Q0 15 7 18':'M-7 16Q0 21 9 14',null,1.18,has('beard')?cream:ink);
  if(has('straw'))a.p('M7 15L34 12',null,.98).p('M22 13L29 10M26 13L31 15',null,.97,gold);
  if(moustache)mirror(a,b=>{
    const shape=has('handlebar')?'M0 13Q4 6 14 12Q20 17 22 8Q25 25 0 15Z'
      : has('walrus')?'M0 10Q19 7 18 23L11 19L10 21L0 15Z'
      :'M0 11Q6 9 11 12L18 10Q15 22 0 14Z';
    // The tips lift with the smile.
    if(proud)b.at(-2.3,.2,1,-11,c=>c.p(shape,h,.98).p('M4 13L11 15',null,.77,hairLight));
    else b.p(shape,h,.98).p('M4 13L11 15',null,.77,hairLight);
  });
  a.p(long?'M-1 3L-3 8L1 9L3 8':'M0 1L-4 9L2 11L5 8',shade(s,-.08),.83,shade(s,-.59));
}

function props(a,has,id){
  if(has('badge'))a.at(-29,37,1.15,-12,star);
  if(has('emblem')){
    const weight=a.lw;
    a.lw=1.02;
    a.at(-28,34,.41,-10,frontier[id]);
    a.lw=weight;
  }
  if(has('lariat'))a.at(26,29,1,18,b=>{
    for(let i=0;i<3;i++)b.e(i,0,8+i*2,15+i*2,null,2.5,ink).e(i,0,8+i*2,15+i*2,null,1.25,dye.sand);
    b.p('M-4 24L-2 2',null,3).p('M-4 24L-2 2',null,1.7,gold).r(-7,1,11,7,dye.brown,.82,null,2);
  });
  if(has('dynamite'))a.at(25,31,1,-18,b=>{
    b.p('M0 -12Q1 -23 10 -21',null,1.85);
    for(let i=-1;i<=1;i++)b.r(i*7.5-4,-13,8,31,red,.94,null,1.5).r(i*7.5-2,-11,1.5,26,dye.rose,0);
    b.r(-12,-2,24,7,ink,.77).p('M4 -19L-1 -25L6 -24L8 -31L12 -25L18 -27L15 -21L20 -18L14 -18L15 -12L9 -16L4 -14Z',gold,.84).at(9,-21,.75,0,shine);
  });
  if(has('snake'))a.at(24,23,1,0,b=>{
    b.p('M-6 20C35 14 -10 -5 12 -19',null,5.8).p('M-6 20C35 14 -10 -5 12 -19',null,4.1,dye.jade);
    b.p('M3 17L1 12M9 11L4 9M11 3H6M8 -5L3 -4M9 -11L3 -12',null,.95,gold)
      .p('M10 -13Q21 -25 4 -25L-6 -21L-3 -16Z',dye.jade,.95).o(5,-21,2,gold,.55).o(5,-21,.8,ink,0)
      .p('M-4 -18L-9 -15L-13 -16M-9 -15L-10 -12',null,.92,red);
  });
  if(has('lantern'))a.at(28,32,1,9,b=>{
    b.o(0,-12,7,null,1).r(-8,-11,16,21,gold,1.15,null,4).r(-10,-13,20,5,steel,.93,null,1.5)
      .r(-10,7,20,5,steel,.93,null,1.5).at(0,0,1.2,0,shine);
  });
  if(has('watch')||has('coin')||has('wheel'))a.at(-28,36,1,12,b=>{
    b.o(0,-11,3,null,1.25).o(0,0,10,gold)
      .o(0,0,7.5,has('watch')?cream:dye.rust,.66);
    if(has('watch'))b.p('M0 -5V0L5 2',null,1.2);
    else if(has('coin'))b.at(0,0,.73,0,star);
    else for(let i=0;i<8;i++)b.at(0,0,1,i*45,c=>c.p('M0 -7V0',null,1,gold));
    b.at(-7,-6,.7,0,shine);
  });
  if(has('key'))a.at(-27,36,1,28,b=>b.p('M-2 0H2V6H6V10H-2Z',gold,.8).o(0,-5,6,gold,.85).o(0,-5,2.5,ink,0));
  if(has('cards'))a.at(25,34,1,-16,b=>['S','D','C'].forEach((s,i)=>b.at(0,0,1,24*i,d=>
    d.r(-8,-18,16,24,cream,1,null,2).at(0,-7,.14,0,e=>e.p(SUIT[s],i===1?red:ink,0)))));
  if(has('book'))a.at(-27,36,1,-20,b=>b.r(-10,-11,20,27,dye.brown,1,null,2).p('M-6 -10V14',null,1,gold).r(-2,-6,8,5,cream,.6));
  if(has('bone'))a.at(-27,37,1,-30,b=>b.p('M-7 -2C-14 -10 -17 -1 -12 0C-17 3 -12 8 -7 2H7C13 10 17 1 12 0C17 -3 12 -8 7 -2Z',cream,.89));
}
function bust(a, o, pick) {
  const [tone,hair,felt,jacket,scarf,features]=cast[o.id];
  const tags=features.split(' '), has=tag=>tags.includes(tag), epic=o.r==='L';
  const tilt=pick()*10-5, tip=pick()*10-5, look=(pick()*3|0)-1;
  const tie=dye[scarf], blink=o.pose==='idle', proud=o.pose==='react';
  // Dip into the blink. For the reaction lift the chin and square the shoulders.
  const nod=blink?1:proud?-2:0, turn=blink?2:proud?-3:0;
  // Keep the nearer twin’s brim clear of the other twin’s eye.
  const brim=proud&&o.id==='twins'?4:turn;
  if(proud){
    a.p('M-10 17H10V32H-10Z',shade(skin[tone],-.24),1);
    a.at(0,-2.5,1.045,0,b=>coat(b,dye[jacket],tie,has,epic));
  }else coat(a,dye[jacket],tie,has,epic);
  a.at(0,nod,1,tilt+turn,b=>{
    head(b,skin[tone],dye[hair],tie,has,look,o.pose);
    b.at(0,-17+nod*.65,1,tip+brim,c=>hat(c,tags[0],dye[felt],epic?gold:tie,has,epic));
  });
  props(a,has,o.id);
}
export function portrait(a,o) {
  const pick=rng('crooked21-'+o.id);
  const previous=a.ink, lw=a.lw;
  a.ink=ink; a.lw=1.86;
  landscape(a,o,pick);
  if(o.id==='twins'){
    a.lw=1.58;
    a.at(-17,-20,.81,-10,b=>bust(b,o,pick));
    a.at(15,5,.86,10,b=>bust(b,o,pick),true);
  }else a.at(0,-9,1.04,0,b=>bust(b,o,pick),pick()>.5);
  frame(a,o.r);
  a.ink=previous; a.lw=lw;
}
