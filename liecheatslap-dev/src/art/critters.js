// Farm Stand portrait plates. The four fields are species, headwear, expression
// and signature prop. Keep the cast keyed by save ID, independent of card order.
import { C, rng, shade } from './kit.js';
import { P } from './props.js';
import { farmBust } from './farm-portraits.js';

const cast = {
  bean_counter: 'owl visor keen scroll',
  stray_dog: 'dog patch happy bone',
  limestone_block: 'horse straw mad barley',
  heart_scarab: 'finch bow wink H',
  bright_faience: 'duck rose happy D',
  digging_stick: 'mole helmet keen S',
  lotus_pond: 'cow rose wink C',
  plain_speaker: 'horse hair soft barley',
  twin_sisters: 'chick shell happy eggs',
  whole_loaf: 'pig top happy apple',
  watered_beer: 'mouse cap sad basket',
  white_linen: 'goose scarf soft snow',
  bold_painter: 'rooster beret mad palette',
  guard_goose: 'goose ranger angry shield',
  baited_hook: 'worm cap sad hook',
  fish_story: 'fish straw happy hook',
  the_weaver: 'spider bow wink web',
  sealed_ledger: 'hen visor keen scroll',
  final_breath: 'bay cap tired wheel',
  straight_face: 'pig shades flat card',
  kind_eyes: 'cow bow soft heart',
  nervous_laugh: 'bay hair sad sweat',
  loud_mouth: 'rooster hair shout bell',
  quiet_room: 'owl night tired moon',
  burnt_incense: 'sheep rose soft lavender',
  infamous: 'chick shell angry stink',
  old_reputation: 'hen bonnet shout feather',
  silver_tongue: 'weasel top smug card',
  clay_seal: 'pug helmet flat lock',
  scapegoat: 'goat cap sad sweat',
  sworn_witness: 'fox halo wink scroll',
  loose_floor_stone: 'rat night smug plank',
  bribe_purse: 'badger top smug coins',
  swift_sandals: 'duck cap wink mud',
  loud_relative: 'hen bow angry eggs',
  crack_in_the_wall: 'mouse patch keen lens',
  careful_count: 'sheep night keen tally',
  truth_feather: 'dog check keen lens',
  mirror_behind_them: 'owl pilot mad mirror',
  palm_reader: 'sheep halo soft feather',
  crocodile_tears: 'pig visor smug coins',
  fine_collector: 'hen top wink coins',
  night_porter: 'blackcat night keen moon',
  borrowed_rings: 'hare cap sad scroll',
  honest_merchant: 'cow straw happy apple',
  gold_tooth: 'gopher top happy gold',
  buried_savings: 'finch cap smug eggs',
  forked_tongue: 'snake top smug oil',
  temple_oath: 'collie ranger happy star',
  two_faced: 'holstein beret wink card',
  balanced_heart: 'hare check flat scales',
  first_impression: 'rooster rose happy sun',
  clean_record: 'pig bow soft sparkle',
  kindling: 'squirrel cap mad sticks',
  cold_hands: 'chick night sad snow',
  tall_stack: 'rat straw smug silo',
  hungry_goat: 'goat beret happy bite',
  light_pack: 'horse rose wink feather',
  deep_sleeves: 'raccoon cap mad sack',
  sleight_of_hand: 'bay top smug card',
  card_up_the_sleeve: 'rabbit rose wink flower',
  extra_finger: 'dog straw happy hoe',
  thin_excuse: 'duck night sad snow',
  last_cards: 'mule straw angry barley',
  overloaded_donkey: 'mule cap tired sack',
  heavy_bag: 'bull bonnet smug barley',
  doorstop: 'pug ranger angry lock',
  sore_loser: 'horse cap angry sweat',
  crowd_pleaser: 'peacock top happy ribbon',
  street_argument: 'ram patch angry bandage',
  false_friend: 'cat straw wink plank',
  small_talk: 'rabbit bow soft flower',
  name_dropper: 'goat top smug ribbon',
  odd_one_out: 'black bow flat moon',
  pair_of_oxen: 'bull hair happy wheel',
  one_voice: 'duck ranger shout feather',
  bald_faced: 'bull shades smug card',
  stammer: 'ram check sad card',
  choir_of_frogs: 'frog top shout note',
  old_witness: 'dog night tired lamp',
  repeated_oath: 'goose bonnet smug feather',
  salted_wound: 'bull cap sad salt',
  practiced_liar: 'raccoon check wink card',
  fishing_cat: 'cat cap smug fish',
  old_magistrate: 'collie wig keen scroll',
  temple_dues: 'squirrel straw happy barley',
  candle_end: 'firefly cap mad flame',
  fresh_bread: 'dog chef wink loaf',
  cheap_perfume: 'skunk rose smug stink',
  throwing_sticks: 'bay bow happy shoe',
  court_gossip: 'pig bonnet wink ribbon',
  loose_count: 'hen check mad tally',
  close_enough: 'bull straw wink flower',
  fine_print: 'finch visor keen scroll',
  scarlet_ink: 'cow hair sad tag',
  reed_case: 'dog helmet happy hoe',
  short_memory: 'cat beret mad card',
  ox_cart: 'mule ranger happy wheel',
  linen_bond: 'hare hair mad bolt',
  milk_jar: 'holstein bonnet soft jar',
  oil_wick: 'crow beret angry flame',
  brass_bell: 'cow rose shout bell',
  river_delta: 'duck bow mad feather',
  empty_net: 'fox night smug eggs',
  gamblers_teeth: 'horse pilot mad bolt',
  scroll_rack: 'horse top happy ribbon',
  calf_yoke: 'holstein cap happy card',
  pitchfork: 'pig straw angry fork',
  mimic_ibis: 'finch pilot wink card',
  old_echo: 'bat hair shout note',
  maat: 'hen halo soft pearls',
  set: 'fox mask smug eggs',
  anubis: 'dog ranger angry star',
  apep: 'goat crown mad bite',
  barnstormer: 'crow pilot happy',
  blue_ox: 'bull hair happy',
  wool_spinner: 'sheep bow wink',
  silo_king: 'mouse crown happy',
  molly_mule: 'mule cap happy',
  medjed: 'ghost halo soft moon',
};

const cream='#fff1d4', dark='#36303c', pink='#f68e8e', red='#d43a2b', gold='#ffbc32', mint='#affade';
const coats={
  owl:'#96533b',dog:'#d47d36',horse:'#cb733e',finch:'#8fb447',duck:'#488977',mole:'#706172',
  cow:'#cf8046',chick:'#ffdb54',pig:'#ffaca2',mouse:'#a8979f',goose:cream,rooster:'#ed932f',
  worm:'#ff9f92',fish:'#61abb5',spider:'#514062',hen:cream,bay:'#994a35',sheep:'#7e5954',
  weasel:'#bd8041',pug:'#d9a869',goat:'#dd9755',fox:'#e2602c',rat:'#96818d',badger:'#898597',
  blackcat:dark,hare:'#b98252',gopher:'#c28446',snake:'#7db445',collie:dark,holstein:cream,
  squirrel:'#bb5727',raccoon:'#898796',rabbit:'#efc99b',mule:'#978788',bull:'#9c4833',
  peacock:'#217e9e',ram:'#895c48',cat:'#ec942f',black:'#6a5552',frog:'#99bf39',
  firefly:'#ebae47',skunk:dark,crow:'#4b4663',bat:'#735984',ghost:mint,
};
const shirts=['#be3640','#296590','#538045','#b53773','#317677','#703b83','#b7492b','#354676'];
const skies=['#efaf5d','#a2d3be','#8fc9de','#f2a291','#c6d978','#ceb0db'];
const has=(k,s)=>s.split(' ').includes(k);
function both(a,fn){ for (const flip of [false,true]) a.at(0,0,1,0,fn,flip); }
function gleam(a){a.p('M0 -7L2 -2L6 0L2 2L0 7L-2 2L-6 0L-2 -2Z',cream,0);}
function flower(a,petal=cream){
  for(let i=0;i<6;i++)a.at(0,0,1,60*i,b=>b.e(0,-6,3.5,5,petal,.65));
  a.o(0,0,4,gold,.85);
}
function bow(a,c){
  both(a,b=>b.s('0,0 14,-9 16,0 14,9',c,.95).l('5,0 10,-2',1,cream));
  a.o(0,0,4.5,gold);
}

function headwear(a,k,c){
  const rim=shade(c,-.35);
  if(k==='scarf')a.s('-27,20 -22,16 3,23 26,16 25,24 2,32',c);
  if(k==='rose')a.at(-20,-26,1,-20,flower);
  if(k==='bow')a.at(-16,-26,.94,-18,b=>bow(b,c));
  if(k==='halo')a.e(0,-45,21,5,null,3).e(0,-45,21,5,null,1.65,gold);
  if(k==='hair')a.s('-16,-25 -5,-36 16,-34! 10,-30! 22,-23! 5,-25! 8,-18! -6,-23!',dark);
  if(k==='shell')a.p('M-24 -21Q-20 -40 0 -40T24 -21L14 -26L8 -19L1 -26L-9 -20L-15 -27Z',cream,1.25);
  if(k==='pilot'){
    a.p('M-28 -12Q-27 -37 0 -37T28 -12L17 -21H-17Z','#8a4627');
    a.r(-10,-26,20,5,gold);
    both(a,b=>b.o(13,-24,10,gold).o(13,-24,7,'#4386a1').l('9,-23 12,-27 15,-28',1.5,cream));
  }
  if(k==='crown')a.p('M-20 -22L-25 -44L-9 -35L0 -49L10 -35L25 -44L20 -22Z',gold).r(-21,-27,42,7,gold,1,null,2).o(0,-31,5,red);
  if(k==='night'){
    a.s('-27,-22 0,-43 30,-34 36,-18! 21,-24! 6,-22',c);
    a.s('-28,-26 -8,-30 25,-27 23,-20 -7,-23 -27,-20',cream).o(36,-17,5,cream);
    a.at(3,-35,.7,0,gleam);
  }
  if(k==='bonnet'||k==='chef'||k==='wig'){
    const color=k==='bonnet'?c:cream;
    if(k==='chef')a.r(-17,-40,34,19,color);
    for(let i=-2;i<=2;i++)a.o(i*(k==='chef'?7:11),-33+(k==='chef'?-7:5)*Math.abs(i)/2,9,color,.9);
    a.r(-18,-30,36,8,color,.8,null,3).l('-13,-26 12,-26',1,rim);
  }
  if(k==='beret')a.at(-4,-27,1,-12,b=>b.r(-17,-4,34,8,rim).r(-3,-18,5,7,c).e(0,-6,27,10,c).l('-18,-8 -13,-11 -7,-12',1.4,cream));
  if(k==='top'){
    a.at(-5,-24,.95,-10,b=>{
      b.p('M-15 1L-19 -23Q0 -26 19 -23L15 1Z',dark,1.3).r(-17,-9,34,9,c).r(-25,-2,50,6,dark,1.2,null,3);
      b.l('-12,-19 -11,-13',2,cream).o(9,-6,4,gold,.7);
    });
  }
  if(has(k,'straw ranger')){
    const straw=k==='straw', hat=straw?'#f2b849':'#aa592a';
    a.s('-22,-24! -17,-39 -11,-43 0,-40 14,-43 19,-39 22,-24!',hat);
    a.l('-19,-31 0,-29 19,-31',3,c);
    a.s('-37,-30 -13,-26 0,-26 15,-26 37,-30 28,-21 0,-20 -28,-21',shade(hat,.2),1.2);
    if(straw) a.l('-29,-25 -15,-23 12,-23 29,-25',1,cream);
    else a.at(0,-29,.18,0,P.star);
  }
  if(has(k,'helmet cap visor check')){
    const color=k==='helmet'?gold:k==='check'?C.sand:c;
    a.p('M-24 -21Q-24 -42 0 -42T24 -21Z',color,1.2);
    if(k==='cap'||k==='helmet')a.p('M-10 -24Q-9 -41 0 -42Q11 -39 12 -24Z',cream,.7).o(0,-42,3,color);
    if(k==='check')a.p('M-16 -35L-13 -25M-4 -41V-25M7 -41L5 -25M-20 -30H20M-14 -37H13',null,1.8,C.brick);
    a.s('-24,-25 15,-25 33,-21 17,-18 -19,-21',shade(color,-.17));
  }
}

// Barnyard silhouettes
function silhouette(a,t,c,pose){
  const fur=shade(c,-.28);
  if(has(t,'sheep ram black')){
    const wool=t==='black'?dark:cream;
    for(let i=0;i<15;i++)a.at(0,-2,1,i*24,b=>b.o(0,-29,11,wool,.9));
    a.o(0,-2,35,wool,0);
  }
  both(a,b=>{
    if(t==='bat')b.p('M22 -6L45 -14Q38 -6 44 9Q32 5 32 17L19 9Z',dark);
    if(t==='firefly')b.e(30,4,10,19,'#d6f7ee',1,null,26);
    if(has(t,'bull holstein cow goat')){
      b.s('10,-24 24,-32 34,-43! 34,-31 26,-18',C.goldhi,1.25);
      b.s('17,-18 30,-24 44,-21! 38,-9 23,-9',t==='holstein'?dark:c,1.25);
      b.s('23,-16! 38,-19 33,-14 24,-12',pink,.6);
    }else if(has(t,'horse bay mule hare rabbit')){
      const angle=has(t,'hare rabbit')?13:-3;
      const ears=pose==='idle'?(t==='mule'?13:angle+9):pose==='react'?(t==='mule'?11:angle-4):angle;
      b.at(14,-19,has(t,'horse bay')?.74:1,ears,d=>{
        d.s('-4,1 2,-21 12,-35 19,-27 16,-10 10,4',c,1.3);
        d.s('2,-5! 9,-25 14,-28 13,-15 9,-6',pink,.65);
      });
    }else if(has(t,'rat gopher mouse squirrel mole pug badger weasel')){
      const size=t==='mouse'?16:t==='rat'?13:10;
      b.o(24,-22,size,c,1.3).o(24,-22,size*.64,pink,.7);
    }else if(has(t,'dog collie')){
      b.s('18,-26 33,-26 42,-8 38,16 28,12 20,-9',t==='dog'?'#773d2b':fur,1.35);
      b.l('31,-18 36,-5 35,6',1.2,'#ffdcaf77');
    }else if(has(t,'bat fox owl cat raccoon pig blackcat ghost skunk')){
      b.s('10,-23! 33,-40 31,-6!',t==='fox'?dark:c,1.4);
      b.s('16,-22! 29,-34 27,-13!',pink,.7);
    }else if(has(t,'sheep black ram')){
      b.s('15,-15 40,-17 36,-4 22,-2',c,1.1);
    }else if(t==='fish')b.p('M20 -4L41 -11L37 2L42 9L22 14Z',fur);
    else if(t==='firefly')b.l('6,-25 13,-38 23,-41',2).o(23,-41,5,gold);
    else if(t==='spider')for(let i=0;i<4;i++)b.at(14,4,.92,i*31-53,d=>d.l('0,0 22,-5! 31,4',4).l('0,0 22,-5! 31,4',2,c));
  });
  if(has(t,'hen rooster'))a.s('-17,-22 -18,-39 -10,-38 -3,-47 7,-38 17,-39 11,-24',red,1.3);
  if(t==='goat')a.p('M-11 13L-5 34L0 29L6 36L13 11Z',cream);
}
function head(a,t,c,pose){
  const long=has(t,'horse bay mule goat sheep ram black'), fluffy=has(t,'fox cat blackcat raccoon skunk ghost collie');
  const outline=long?'-25,-6 -20,-25 0,-32 20,-25 25,-6 18,20 8,27 -8,27 -18,20':
    fluffy?'-31,-8 -21,-25 0,-31 21,-25 31,-8 38,6! 29,7! 34,14! 0,27 -34,14! -29,7! -38,6!':
    '-31,-3 -23,-23 0,-32 23,-23 31,-3 31,11 20,23 0,27 -20,23 -31,11';
  silhouette(a,t,c,pose);
  a.s(outline,c,1.45);
  a.clip(outline,b=>{
    if(has(t,'dog cow holstein')){
      b.s('-37,-22 -13,-31 -2,-19 -6,2 -26,11 -39,1',t==='cow'?cream:dark,.5);
      b.s('9,-36 15,-20 37,-11 31,-39',t==='holstein'?dark:cream,0);
    }
    if(has(t,'bay horse mule skunk collie bull'))b.s('-11,-34 0,-2 -3,17 6,15 9,-33',cream,0);
    if(has(t,'fox cat blackcat ghost badger raccoon weasel skunk squirrel finch collie'))both(b,d=>{
      if(has(t,'raccoon badger'))d.s('0,-8 30,-23 41,-6 18,12 5,3',dark,0);
      if(t==='cat')d.p('M1 -34L6 -16L12 -30M36 -4L22 3L36 5',C.rust,0);
      d.s('0,5 20,5 36,0 32,20 0,32',cream,0);
    });
    if(t==='owl')both(b,d=>d.o(13,-6,17,cream,.85));
    if(t==='badger')b.p('M-14 -34L0 11L14 -34Z',cream,0);
    if(t==='snake')both(b,d=>d.s('34,-2 20,4 -1,8 0,34 30,31',C.goldhi,0));
    if(t==='frog')b.e(0,20,29,13,C.goldhi,0);
    b.p('M-34 1 Q-16 35 17 12 Q31 1 28 -23 L40 35 H-38Z','#5a16252e',0);
    b.l('-25,-12 -20,-20 -14,-23',2.3,'#fff4bc65');
    if(has(t,'pig hen mouse cow goat rabbit chick duck worm firefly hare sheep goose'))
      both(b,d=>d.e(22,6,5,2.7,t==='pig'?'#e47071':pink,0));
  });
  if(t==='ram')both(a,b=>{
    b.s('17,-19 29,-31 42,-25 45,-10 38,4 27,2 25,-9 31,-13 35,-8 30,-5 36,-5 34,-17 23,-15',gold,1.15);
    b.l('34,-16 40,-25',.85,C.brick).l('36,-10 44,-10',.85,C.brick);
  });
  if(has(t,'sheep ram black'))for(let i=-2;i<=2;i++)a.o(i*9,-29+Math.abs(i)*2,7,t==='black'?dark:cream,.65);
}

function expression(a,t,m,k,c,dir,pose){
  const glasses=m==='keen'||k==='shades', f=t==='frog';
  const idle=pose==='idle', react=pose==='react';
  if(f)both(a,b=>b.o(23,1,2.7,'#67852d',0).o(18,4,1.8,'#67852d',0));
  if(k==='mask')a.s('-32,-15 0,-12 32,-15 27,2 12,6 0,0 -12,6 -27,2',dark,1.2);
  if(glasses)a.l('-30,-6 30,-6',2.6);
  for(const side of [-1,1])a.at(side*12,f?-14:-5,1,0,b=>{
    const mad=m==='mad', sad=m==='sad', sleepy=m==='tired'||m==='smug';
    const h=react?(sleepy?8:9.8):idle?5.6:sleepy?5.6:mad&&side===1?10.2:mad?6.3:8.6;
    if(f)b.o(0,-2,13,c,1.1);
    if(k==='patch'&&side===1)b.l('-20,-18 20,11',2).o(0,0,10,dark,1.2);
    else if(k==='shades'){
      b.r(-11,-7,22,15,dark,1.4,null,6);
      if(react)b.at(-2,0,.77,0,gleam).l('3,3 7,-2',1,cream);
      else b.l(idle?'-8,2 -3,-4':'-6,3 0,-4',1.8,cream).l(idle?'-3,3 2,-3':'1,3 6,-3',1,cream);
    }else if(!idle&&!react&&(m==='soft'||(m==='wink'&&side===1)))b.l('-7,1 0,-3 7,1',1.9);
    else{
      if(idle&&m!=='soft'){
        b.l('-7,0 0,2 7,0',3,'#fff1ca99').l('-7,0 0,2 7,0',1.85);
      }else{
        const look=react?dir*.4:idle?-dir:dir;
        b.e(0,0,8.4,h,'#fffbea',1.15);
        b.e(look,react?-.7:.2,4.9,h*.78,t==='ghost'?'#2e9086':C.ink,0).o(look+1.5,-h*.31,react?2.1:1.6,'white',0);
        if(react)b.o(look-1.6,1.8,1,'white',0);
      }
      if(glasses)b.o(0,0,10.8,'#e0fbff21',1.65).l('-5,-6 -2,-8',1.1,cream);
    }
    const slope=react?(mad||m==='angry'?-18:side*11):m==='angry'?-26:sad||m==='soft'?21:mad?22*side:m==='smug'?-12:0;
    const brow=idle&&glasses?-13:-h-3;
    b.at(0,brow,1,side*slope,d=>d.l('-6,0 0,-1 6,0',2.7,'#fff1ca6a').l('-6,0 0,-1 6,0',1.65));
  });
  if(has(t,'horse mule bay cow pig bull holstein')){
    const long=has(t,'horse mule bay'), pig=t==='pig';
    a.e(0,pig?12:15,pig?15:22,pig?9:13,long?'#f1c688':pig?'#ee7275':pink,1.2);
    both(a,b=>b.e(8,11,2.7,3.5,'#592837',0,null,16).e(14,8,2.4,1.3,'#fff6',0));
    if(t==='bull')a.arc(0,13,5.5,-16,196,3.5).arc(0,13,5.5,-16,196,1.9,gold);
  }else if(has(t,'duck crow hen chick rooster owl finch peacock goose')){
    const broad=has(t,'duck goose'), short=t==='owl'||t==='finch';
    if(has(t,'hen rooster'))a.e(3,19,8,10,red);
    a.at(0,2,broad?1.18:short?.73:1,0,b=>{
      b.s('-16,9 0,3 16,9 8,18 0,20 -8,18','#e8761c');
      if(react)b.e(0,13,11,5.8,C.ink,0).e(0,16,6.5,2.2,pink,0);
      else if(m==='shout')b.e(0,12,11,6,C.ink,0).e(0,15,6,2,pink,0);
      b.s('-18,8 0,-1 18,8 10,12 -10,12',gold,1.15);
      b.l('-9,6 -5,4',1.4,cream);
    });
    return;
  }else if(!has(t,'worm fish frog snake spider firefly')){
    const small=has(t,'mouse rabbit rat squirrel hare gopher');
    a.e(0,14,18,11,t==='pug'?C.stone:cream,0);
    if(has(t,'cat blackcat ghost mouse rat rabbit hare gopher mole weasel badger fox fish'))both(a,b=>b.l('13,11 34,8',.7).l('14,14 31,18',.8));
    a.s('-8,6 0,3 8,6 0,13',small||t==='mole'?pink:dark,.9).e(-3,6,2,1,'#fffa',0);
    if(has(t,'dog collie pug'))both(a,b=>b.o(10,10,1,dark,0).o(7,13,1,dark,0));
  }else if(t==='fish')both(a,b=>b.l('12,9 24,11 39,24',1.5));
  else if(t==='snake')both(a,b=>b.o(5,5,1.3,dark,0));
  else if(t==='spider')both(a,b=>b.o(25,-7,3,cream).o(25,-7,1.7,dark,0));
  const y=has(t,'horse mule bay cow pig bull holstein')?20:has(t,'worm fish frog snake spider firefly')?10:16;
  a.at(0,y,1,0,b=>{
    if(react&&has(m,'smug flat keen wink'))b.l('-10,-1 -1,2 7,1 13,-5',1.7).l('10,-6 15,-4',1);
    else if(react)b.p('M-11 -2Q0 1 11 -2Q9 6 0 6Q-9 6 -11 -2Z',dark,1.15).e(0,3.5,5.2,1.8,pink,0);
    else if(m==='shout'||m==='mad')b.e(0,1,9,6,dark).e(0,4,5,2,pink,0);
    else if(m==='happy')b.s('-11,-2 0,0 11,-2 6,4 -6,4',cream,1.2);
    else if(m==='smug'||m==='wink')b.l('-7,0 4,1 13,-4',1.4).l('11,-5 15,-3',.95);
    else if(m==='sad'||m==='angry')b.l('-7,2 0,-1 7,2',1.4);
    else b.l('-7,0 0,1 7,0',1.3);
    if(has(t,'rabbit hare gopher'))b.r(-5,0,10,7,cream,.9,null,2).l('0,0 0,7',.7);
    if(t==='gopher')b.r(-6,0,6,8,gold,.75,null,2).l('-4,2 -4,4',1,cream);
    if(t==='snake')b.p('M-3 1H3L1 10L8 19L0 15L-7 19L-2 10Z',red,.85);
    if(t==='bat'||t==='spider')both(b,d=>d.p('M4 -2H9L7 5Z',cream,.6));
  });
}

// The tilt also carries anything pinned to the face or hat.
function poseHead(a,dir,pose,draw){
  const side=Math.sign(dir);
  if(pose==='idle')return a.at(side,1.4,1,4*side,draw);
  if(pose==='react')return a.at(-side,-2,1,-5*side,draw);
  return draw(a);
}

function bust(a,t,k,m,cloth,dir,royal,pose){
  const coat=coats[t], trim=royal?gold:shade(cloth,-.36);
  const face=b=>b.at(0,-2,t==='worm'?.95:1,dir*3,d=>{
    head(d,t,coat,pose);
    headwear(d,k,cloth);
    expression(d,t,m,k,coat,dir,pose);
  });
  const body='-49,57! -42,34 -24,22 0,18 24,22 42,34 49,57!';
  if(t==='worm'){
    a.s('-17,55! -10,38 -18,17 16,18 22,33 15,54!',coat,1.35);
    for(let i=0;i<3;i++)a.at(0,31+i*8,1,0,b=>b.l('-10,0 6,2 17,-1',1.4,'#b85653'));
    poseHead(a,dir,pose,face);
    a.at(0,28,.82,0,b=>bow(b,cloth));
    return;
  }
  a.s(body,cloth,1.4);
  a.clip(body,b=>{
    for(let i=-4;i<=4;i++)b.r(i*11-2,20,5,38,'#fff3d93d',0);
    b.r(-51,32,102,5,'#fff3d93d',0);
    if(!has(k,'top bonnet visor wig')){
      b.p('M-33 52L-30 23H-22L-18 39H18L22 23H30L33 52Z',royal?'#762641':'#325474',1);
      both(b,d=>d.o(25,39,3,gold,.8));
    }
  });
  a.s('-25,17 0,23 25,17 22,30 0,40! -22,30',trim);
  a.l('-19,28 0,36! 19,28',1.2,cream);
  poseHead(a,dir,pose,face);
  if(has(k,'top visor shades wig'))a.at(0,32,.8,0,b=>bow(b,red));
}

const props={
  barley(a){
    for(const angle of [-25,0,25])a.at(0,12,1,angle,b=>{
      b.l('0,2 0,-25',1.6,C.golddk);
      both(b,d=>d.e(2,-14,2.2,4,gold,.55,null,28).e(2,-20,2.1,4,gold,.55,null,28));
      b.e(0,-25,2.2,4,cream,.55);
    });
    a.l('-6,8 6,8',2,red);
  },
  feather(a){
    a.s('-7,9 1,-12 11,-17! 9,-1 4,1! 8,1! 2,7',cream);
    a.l('-10,13 5,-9',1,C.brick);
  },
  tally(a){
    a.r(-13,-8,26,16,dark,1,null,2);
    for(const x of [-8,-3,2,7])a.at(x,0,1,0,b=>b.l('0,-4 0,4',1,cream));
    a.l('-10,4 10,-4',1.5,gold);
  },
  moon(a){a.p('M6 -12A13 13 0 1 0 11 8Q-7 6 6 -12Z',gold,1.1).at(7,-2,.6,0,gleam);},
  jar(a){
    a.r(-7,-12,14,6,C.grey,1,null,2).p('M-7 -8H7L10 -3V12H-10V-3Z',cream,1.1);
    a.r(-9,-1,18,8,C.blue,0).l('-6,-4 -6,6',1.5,cream);
  },
  web(a){
    a.o(0,0,12,dark);
    for(let i=0;i<6;i++)a.at(0,0,1,60*i,b=>b.p('M0 0V-12M0 -9L8 -4.5M0 -5L4 -2.5',null,.66,cream));
  },
  coins(a){
    for(const x of [-6,6,0])a.at(x,x?4:-5,1,0,b=>{
      b.o(0,0,7,gold,.95).o(0,0,4,null,.73,C.golddk).l('-3,-4 0,-5 3,-4',1.2,cream);
    });
  },
  hook(a){a.p('M0 -17V6Q0 12 -6 12Q-13 12 -13 3',null,3.1).p('M0 -17V6Q0 12 -6 12Q-13 12 -13 3',null,1.5,cream).e(0,-8,5,7,red).l('-4,-8 4,-8',1.8,cream);},
  scales(a){a.p('M0 10V-12M-11 -8H11M-9 -8L-14 3H-4ZM9 -8L4 3H14Z',null,1.5,gold); both(a,b=>b.s('3,1! 15,1! 11,6 7,6',gold,.75));a.r(-7,9,14,4,gold,.8);},
  scroll(a){
    a.r(-9,-13,18,25,cream,.95,null,2).r(-11,-14,22,5,C.pale,.8,null,2);
    a.p('M-5 -4H5M-5 0H5M-5 4H0',null,.85,dark).o(6,7,4,red,.6);
  },
  palette(a){a.r(-2,-1,4,17,C.sand,1,null,2).r(-6,-13,12,12,red,1,null,1).r(-6,-5,12,5,C.grey,.7).l('-2,-10 -2,-7',1,cream);},
  shield(a){a.p('M-11 -7L0 -12L11 -7Q11 7 0 13Q-11 7 -11 -7Z',C.blue).at(0,-1,.18,0,P.star);},
  oil(a){a.p('M-4 -12H4V-5L9 -2V11H-9V-2L-4 -5Z',C.green).r(-8,1,16,7,cream,0).r(-5,-14,10,5,C.pale,.9);},
  apple(a){a.s('0,-7 8,-9 10,1 6,10 0,9 -6,10 -10,1 -8,-9',red).l('0,-5 2,-15',2).e(-3,-12,5,2,C.leaf,.7,null,28).o(-5,-4,2,cream,0);},
  eggs(a){both(a,b=>b.e(5,0,6,9,cream,1,null,16).o(4,3,3.4,gold,0));},
  lens(a){a.l('4,5 12,15',4).l('4,5 12,15',2,C.brick).o(0,0,9,'#abedffcf',1.8).l('-5,0 -3,-4 1,-5',1.7,cream);},
  snow(a){for(let i=0;i<6;i++)a.at(0,0,1,60*i,b=>b.p('M0 0V-12M-3 -9L0 -6L3 -9',null,1.6,'#eeffff'));},
  lavender(a){for(const i of [-1,0,1])a.at(0,8,1,i*25,b=>b.l('0,0 0,-20',1.6,C.green).e(0,-15,3,8,C.lilac,.75));},
  flower, stink(a){for(const i of [-1,0,1])a.at(7*i,0,1,i*12,b=>b.l('0,-12 3,-4 0,2 3,9',3,dark).l('0,-12 3,-4 0,2 3,9',1.7,C.leaf));},
  lock(a){a.o(0,-5,7,null,3).r(-10,-4,20,15,gold,1.1,null,3).o(0,2,2,dark,0).l('0,3 0,6',1.6);},
  plank(a){a.r(-14,-5,28,10,C.man,1,null,1).o(9,0,2,C.grey,.6).l('-11,-1 3,-1',1,C.pale);},
  mud(a){a.s('-8,-12 3,-10 3,1 12,8 4,11 -10,10',gold).s('-8,-4 3,-2 0,4 -8,2',C.brick,0);},
  heart(a){a.at(0,0,.26,0,b=>P.suit(b,{s:'H',lw:1}));},
  ribbon(a){a.p('M-6 1L-9 16L0 11L9 16L6 1Z',red); for(let i=0;i<9;i++)a.at(0,-2,1,i*40,b=>b.o(0,-8,4,C.blue,.75));a.o(0,-2,7,gold,1).at(0,-2,.77,0,gleam);},
  note(a){a.p('M-5 5V-9L8 -12V3M-5 -6L8 -9',null,2.3,cream).e(-9,6,5,4,cream,.7).e(5,4,5,4,cream,.7);},
  salt(a){a.r(-8,-10,16,20,cream,1,null,3).r(-8,-11,16,6,C.grey,1,null,2).o(0,1,3,C.sky,0);},
  fish(a){a.e(-2,0,10,7,C.sky).p('M6 0L14 -6V6Z',C.sky).o(-7,-1,1.7,dark,0);},
  shoe(a){a.p('M-9 -9Q-14 11 0 11Q14 11 9 -9',null,5).p('M-9 -9Q-14 11 0 11Q14 11 9 -9',null,3,gold);},
  tag(a){a.p('M0 -10L9 -3V10H-9V-3Z',gold).o(0,-4,2,dark,0).l('-4,3 4,3',1,C.rust);},
  bolt(a){a.p('M2 -15L-11 3L-1 1L-3 14L11 -5L2 -3Z',gold,1.1);},
  fork(a){a.l('0,-20 0,16',3).l('0,-20 0,16',1.6,C.stone).p('M-7 -20V-9Q0 0 7 -9V-20',null,2.3,dark);},
  bell(a){a.o(0,8,4,C.ochre).s('-10,6 -7,-6 0,-11 7,-6 10,6',gold).l('-9,4 9,4',1,C.rust).l('-4,-2 -2,-6',1.6,cream);},
  bone(a){a.p('M-10 -3C-15 -11 -22 0 -15 0C-21 6 -12 11 -10 3H10C14 11 21 6 15 0C21 -5 14 -11 10 -3Z',cream,.95);},
};
function prop(a,key){
  if(key.length===1)return a.at(0,0,.29,0,b=>P.suit(b,{s:key,lw:1, c:has(key,'H D')?red:dark}));
  if(props[key])return props[key](a);
  a.at(0,0,.29,0,b=>P[key](b));
}

function setting(a,r,rank,night){
  const legend=rank==='L', rare=rank==='R';
  const base=legend?'#283052':night?'#38436f':skies[Math.floor(r()*skies.length)];
  const edge={C:'#8b4c2a',U:'#166959',R:'#a42c32',L:'#f8b634'}[rank];
  a.r(-50,-70,100,140,base,0);
  for(let i=0;i<16;i++)a.at(0,-8,1,22.5*i,b=>b.p('M0 0L-11 -80H11Z',legend?'#884462':'#fff6c940',0));
  a.o(0,-9,42,legend?gold:rare?'#f8c152':'#fff4cc80',1,edge)
    .o(0,-9,39,legend?'#fd9239':'#fff9e23a',.85,cream);
  if(!legend){
    a.p('M-50 11Q-19 -3 0 8Q23 -5 50 -3V52H-50Z',night?'#3c3361':'#779548',.8);
    a.p('M-50 6Q15 10 50 20V50H-50Z',night?'#282142':'#ebae4e',.8);
  }
  both(a,b=>{
    b.p('M0 -55H31L43 -43V49',null,1.25,edge);
    b.at(36,-48,legend?1:.75,0,gleam).at(39,-36,.42,0,gleam);
    b.l('39,38 42,12',1.8,edge);
    for(let i=0;i<4;i++)b.at(40,32-i*6,1,0,d=>d.e(-2,0,2,5,legend?gold:C.goldhi,.6,edge,-34));
    if(legend||rare)for(const y of [-20,-6,8])b.at(41,y,.47,0,gleam);
  });
  // Count the diamonds to read rarity without relying on color.
  const n={C:1,U:2,R:3,L:4}[rank];
  a.r(-48,-68,96,11,edge,0);
  for(let i=0;i<n;i++)a.at((i-(n-1)/2)*10,-61.8,1,0,b=>b.p('M0 -3L4 0L0 3L-4 0Z',legend?dark:cream,0));
  both(a,b=>b.l('23,-62 41,-62',.8,cream).p('M23 -62L29 -65L32 -62L29 -59Z',cream,0));
  if(legend)for(const x of [-14,0,14])a.at(x,-50+Math.abs(x)/6,.7,0,gleam);
}

export function portrait(a,o){
  const id=o.id, r=rng('portrait:'+id), rank=o.r||'C', pose=o.pose;
  const [t,k,m,p]=(cast[id]||cast.stray_dog).split(' ');
  const cloth=shirts[Math.floor(r()*shirts.length)], dir=r()<.5?-1.9:1.9, mirror=r()<.5;
  const flip=id==='old_echo'||(id!=='mimic_ibis'&&mirror);
  const royal=rank==='L', pair=id==='pair_of_oxen'||id==='twin_sisters';
  setting(a,r,rank,has(id,'night_porter candle_end old_echo oil_wick'));
  if(t==='peacock')for(let i=-3;i<=3;i++)a.at(0,-2,1,21*i,b=>b.e(0,-37,10,18,'#218475').o(0,-45,6,C.gold).o(0,-45,4,C.blue));
  // Keep the painted legend costumes shared with the farm cast.
  if(!p){
    const mood=pose==='idle'?{eye:.12,mouth:'flat'}:
      pose==='react'?{eye:1.12,brow:.6,look:-.22,mouth:id==='barnstormer'?'talk':'smile'}:
      {mouth:m==='happy'?'smile':'flat',look:.42};
    // Molly's ears reach the rarity band when she stands up straight.
    const y=id==='molly_mule'&&pose==='react'?-2:-5;
    return a.at(0,y,.94,0,b=>poseHead(b,dir,pose,d=>farmBust(d,id,mood)));
  }
  if(pair){
    both(a,b=>b.at(18,-8,.56,9,d=>bust(d,t,k,m,cloth,1,false,pose)));
    a.p('M-47 18Q0 29 47 18V44H-47Z',cloth);
    a.at(0,27,.93,0,b=>prop(b,p));
    return;
  }
  a.at(0,-6,.95,0,b=>{
    bust(b,t,k,m,cloth,dir,royal,pose);
    if(id==='fine_collector')b.e(-28,28,9.4,12,cream,1.15,null,-15).l('-34,28 -32,22',1.8,'white');
    if(id==='infamous')poseHead(b,dir,pose,d=>d.p('M-23 -25L-12 -29L-5 -24L-2 -31L8 -26L16 -32L22 -26Q24 -16 18 -24L13 -23Q11 -10 7 -21L1 -25L-9 -20L-15 -25Z','#99b443',.7));
    if(id==='heart_scarab')poseHead(b,dir,pose,d=>both(d,e=>e.e(21,3,5,3.5,'#ed8844',0)));
    if(id==='mimic_ibis'||id==='old_echo')b.p('M-42 24L-24 23L-25 15L-10 26L-24 37L-24 30L-43 31Z',gold,.9);
    if(p==='tag')poseHead(b,dir,pose,d=>d.at(35,-6,.82,-14,props.tag));
    else if(p==='bite')poseHead(b,dir,pose,d=>d.at(12,21,.24,-36,P.card));
    else if(p==='sweat')poseHead(b,dir,pose,d=>d.s('25,-12! 20,-1 25,3 30,-1',C.sky,1));
    else if(p==='pearls')for(let i=-4;i<=4;i++)b.o(i*6,33-i*i*.55,3.5,cream,.85);
    else if(p==='sparkle'||p==='gold')b.at(25,13,1.25,0,gleam).at(-22,27,1,0,gleam).at(9,21,.7,0,gleam);
    else b.at(28,30,1.04,12,d=>prop(d,p));
    if(royal)b.at(-31,18,1,0,gleam).at(36,-24,.9,0,gleam);
  },flip);
}
