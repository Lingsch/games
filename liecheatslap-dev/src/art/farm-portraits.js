// Portraits painted in the same mineral inks as the cards. In a live round
// the eyes, eyebrows, mouth and hooves must stay visible for tells.
import { C, mural, rng, shade } from './kit.js';

const milk = '#fff2d3', rose = '#f4a29a', pink = '#e97670', coal = '#383138';
const coats = {
  holstein: milk, cow: '#c57943', bull: '#8b4834', pig: '#ffa8a0', sheep: '#705044', goat: '#d69043',
  ram: '#8a6454', donkey: '#a39b90', horse: '#b85b37', rabbit: '#efd3ac', mouse: '#9a909b',
  rooster: '#e98c32', hen: milk, duck: '#417b65', goose: '#f5f2dc', crow: '#474361', owl: '#ae6440',
  dog: '#be6c36', cat: '#e58d38', fox: '#de5e2a', raccoon: '#929897', frog: '#87b743'
};
const accents = ['#b33734', '#226d76', '#346186', '#9c3459', '#42703f', '#a34c26', '#584782'];
const skies = ['#83c1bd', '#ecb460', '#a9c078', '#e59176', '#93bbd8', '#c4a3be', '#ffcf77'];
const has = (type, list) => list.split(' ').includes(type);
const pair = (a, fn) => { for (const f of [false, true]) a.at(0, 0, 1, 0, fn, f); };
function daisy(a) {
  for (let i = 0; i < 6; i++) a.at(0, 0, 1, i * 60, b => b.e(0, -5, 2.6, 4.2, milk, .6));
  a.o(0, 0, 3.7, C.gold, .7);
}
function hat(a, kind, color) {
  const dark = shade(color, -.36), straw = '#f3bc5d';
  if (kind === 'straw') {
    a.e(0, 2, 37, 6, '#bc732f', 1.3);
    a.s('-21,0! -16,-15 -6,-17 1,-15 11,-17 18,-13 22,0!', straw);
    for (let i = -12; i <= 12; i += 6) a.at(i, -11, 1, 0, b => b.l('-1,0 1,3', .7, '#af6b2a'));
    a.s('-20,-6! 0,-4 20,-6! 21,0! -21,0!', color, .7);
    a.s('-37,-2 0,0 37,-2 29,4 0,6 -29,4', straw, .95);
    a.l('-28,1 0,3 28,1', .6, milk);
  } else if (kind === 'cap') {
    a.s('-24,2! -19,-10 -4,-17 13,-16 22,-9 24,2!', color);
    a.s('-10,1! -7,-12 0,-16 13,-16 19,-9 19,1!', milk, .7);
    a.o(2,-17,2.5,color,.8); a.p('M1 -8l5 -4 5 4v6H1Z', C.red, .6);
    a.s('-19,1! 14,-2 34,3 28,6 -4,4', dark, 1);
  } else if (kind === 'bow') {
    pair(a,b => { b.s('0,0 14,-9 17,-4 16,9', color, 1); b.l('4,0 9,-2', .8, milk); });
    a.o(0,0,5,C.gold);
  } else if (kind === 'flower') daisy(a);
  else if (kind === 'cowboy') {
    a.s('-21,2! -18,-14 -12,-19 0,-15 13,-20 19,-15 21,2!', '#99502a');
    a.l('-19,-6 0,-4 20,-6', 3, dark);
    a.s('-35,-6 -16,-1 0,-3 20,-1 36,-7 29,4 0,6 -29,4', '#d58a44', 1.2);
    a.s('0,-10! 7,-4! 0,2! -7,-4!', C.gold); a.o(0,-4,2,milk,0);
  }
}

function ears(a,t,f) {
  pair(a,b => {
    if (has(t, 'holstein cow bull goat')) {
      b.s('12,-25 23,-32 31,-44! 32,-31 27,-22 18,-18', '#f8dc9e', 1.15);
      b.s('19,-20 36,-26 47,-22! 39,-11 29,-9', t === 'holstein' ? coal : f, 1.2);
      b.s('24,-17! 40,-21 35,-15 25,-12', rose, .55);
    } else if (has(t, 'horse donkey rabbit')) {
      const slim = t === 'horse';
      b.at(14,-18,slim ? .74 : 1,t === 'rabbit' ? 14 : 0,c => {
        c.s('-2,-3 2,-22 10,-35 17,-33 16,-15 9,3',f,1.2);
        c.s('3,-6 6,-21 12,-30 12,-17 8,-7',rose,.65);
      });
    } else if (t === 'mouse') {
      b.o(25,-23,17,f,1.15); b.o(25,-23,11,rose,.65);
    } else if (t === 'dog') {
      b.s('19,-21 33,-25 41,-11 43,7 35,14 25,2', '#61372a', 1.25);
      b.l('31,-15 36,-2 36,6', .9, '#a56c46');
    } else if (has(t, 'cat fox raccoon owl pig')) {
      b.s('8,-23! 34,-40 31,-8!', t === 'fox' ? coal : f, 1.3);
      b.s('16,-22! 29,-33 27,-14!', t === 'owl' ? milk : rose, .8);
    } else if (has(t, 'sheep ram')) b.s('19,-14 43,-18 38,-4 23,-4', f);
  });
  if (has(t, 'hen rooster')) a.s('-14,-23 -18,-42 -8,-40 -2,-52 9,-42 19,-42 16,-25', '#d43727',1.2);
}

function eyes(a,t,m,iris) {
  const up = t === 'frog' ? -8 : 0;
  for (const side of [-1,1]) {
    const dir = m.look ?? .24, brow = m.brow || 0;
    const h = 9 * Math.max(.07, m.eye ?? 1);
    a.at(12*side,-6+up,1,0,b=>{
      if (t === 'frog') b.o(0,-1,13,coats.frog,1);
      if (h < 2) b.l('-8,1 0,2 8,1',1.85);
      else {
        b.e(0,0,8.3,h,'#fff9e3',1.12);
        const pupil = dir*4;
        b.e(pupil,0,4.5,h*.7,iris,.65);
        b.e(pupil,0,3.1,h*.57,C.ink,0);
        b.o(pupil+1.4,-h*.32,1.3,'#fff',0);
      }
      b.at(0,-h-3,1,side*(-14*brow+2),c=> {
        c.l('-7,1 0,-1 6,0',2.75,'#fff6d765');
        c.l('-7,1 0,-1 6,0',1.7,C.ink);
      });
    });
  }
}

function muzzle(a,t,m) {
  const cattle = has(t,'cow holstein bull pig'), bird = has(t,'duck rooster hen crow goose owl');
  const long = has(t,'donkey horse'), whiskers = has(t, 'mouse cat fox rabbit raccoon');
  const smile = m.mouth === 'smile', talk = m.mouth === 'talk' || m.mouth === 'gape';
  if (bird) {
    if (has(t,'rooster hen')) a.e(4,19,8,10,C.red);
    a.s('-18,10 0,3 18,10 8,20 -5,21', '#e68726',1);
    a.s('-19,10 0,0 19,10 10,13 -9,13', '#ffca46',1);
  } else if (cattle || long) {
    const p = t === 'pig';
    a.e(0,14,p ? 15 : 22,p ? 10 : 13,long ? '#f4d29c' : t === 'bull' ? '#bd7c66' : p ? pink : rose,1.15);
    pair(a,b=>{b.e(8,11,2.5,3.7,'#4d2730',0,null,17); b.e(14,8,3,1.5,'#fff4d578',0);});
    if (t === 'bull') { a.arc(0,13,6,-18,198,3.7); a.arc(0,13,6,-18,198,2,C.gold); }
  } else if (t !== 'frog') {
    a.s('-17,11 -6,3 8,3 18,12 12,21 0,25 -12,22',milk,0);
    if (t==='rabbit') a.r(-5,16,10,8,milk,1,null,2).l('0,16 0,23',.7);
    a.s('-7,6 0,4 7,6 0,12', t === 'rabbit' || t === 'mouse' ? pink : coal,.7);
    a.e(-2,6,2,1,'#fff9',0);
    if (whiskers) pair(a,b=>b.l('12,11 29,9',.7).l('12,14 28,18',.7));
    if (t==='dog') pair(a,b=>b.o(10,10,.9,coal,0).o(7,13,.9,coal,0).o(12,14,.9,coal,0));
  }
  const y = bird ? 12 : cattle || long ? t==='bull' ? 22 : 19 : t==='frog' ? 10 : 16;
  a.at(0,y,1,0,b=>{
    if (smile) { b.s('-11,-3 0,0 11,-3 6,4 -6,4',milk,1.15); b.l('-14,0 -12,-3 -10,-4',.8); }
    else if (talk) { b.e(0,1,6,m.mouth==='gape' ? 7 : 4.5,C.ink,.8); b.e(0,3,3.5,1.6,pink,0); }
    else if (m.mouth === 'grim') b.l('-8,3 0,-1 8,3',1.55);
    else b.l('-6,0 2,1 7,0',1.25);
  });
}

const cast = {
  barnstormer: 'crow', blue_ox: 'bull', wool_spinner: 'sheep', silo_king: 'mouse', molly_mule: 'donkey',
  skunk:'raccoon', blacksheep:'sheep', ipuy: 'frog cap', senu: 'sheep bow', baki: 'bull', kawit: 'hen flower', meru: 'donkey straw', merit: 'holstein',
  nebamun: 'mouse straw', paneb: 'fox cap', tiaa: 'goose bow', huya: 'owl flower', sabu: 'ram', nefer: 'rooster',
  djau: 'duck cap', amenia: 'cow flower', khety: 'dog straw', sennedjem: 'goat', kenna: 'crow cap', pashed: 'raccoon straw',
  roma: 'pig bow', userhat: 'goose cowboy', tuya: 'sheep flower', tamit: 'cat bow', hori: 'horse', ankhu: 'rabbit',
  iti: 'dog cap', henut: 'fox flower', neshi: 'duck straw', bunefer: 'cat cowboy', naunakht: 'holstein straw', djehuti: 'owl cap'
};
const bosses = {
  nosey: 'pig cowboy', bonebreaker: 'donkey', whiteteeth: 'horse cap', farstrider: 'rabbit bow', questioner: 'goose cap',
  shades: 'duck cowboy', blood: 'bull cowboy', behind: 'crow straw', fire: 'rooster', doorkeeper: 'dog cowboy',
  quiet: 'mouse bow', twins: 'sheep', swallower: 'goat cap', weigher: 'cow cowboy', maat_boss: 'owl cowboy', anubis_boss: 'fox',
  fortytwo: 'hen bow'
};

function coat(a, t, f, fleece = milk) {
  const wool = has(t,'sheep ram');
  if (wool) {
    for (let i=0; i<14; i++) a.at(0,-4,1, i*360/14, b=>b.o(0,-29,11,fleece,.9));
    a.o(0,-4,34,fleece,0);
  }
  ears(a,t,f);
  const shape = has(t,'donkey horse goat sheep ram') ?
    '-25,-7 -20,-26 0,-32 20,-26 25,-7 18,19 8,28 -8,28 -18,19' :
    has(t,'cat fox raccoon') ? '-31,-6 -21,-24 0,-30 21,-24 31,-6 37,8! 28,9! 33,15! 0,28 -33,15! -28,9! -37,8!' :
    '-29,-3 -23,-22 0,-32 23,-22 29,-3 30,11 19,23 0,27 -19,23 -30,11';
  if(t==='goat') a.s('-10,17! -6,33! 0,28! 5,36! 12,15!',milk);
  a.s(shape,f,1.3);
  a.clip(shape,b=>{
    b.p('M-35 2 Q-16 33 17 11 Q30 0 28 -23 L40 33 H-38Z','#47182930',0);
    if (has(t,'holstein dog cow')) {
      b.s('-32,-25 -13,-30 -3,-19 -6,1 -24,10 -35,1', t==='cow' ? milk : coal,.65);
      b.s('8,-33 16,-19 33,-13 29,-36', t==='holstein' ? coal : milk,0);
    } else if (has(t,'horse donkey')) b.s('-10,-35 0,-4 -2,15 6,11 9,-32', milk,0);
    else if (has(t,'cat fox raccoon')) pair(b,c=>{
      if (t==='raccoon') c.s('0,-8 28,-19 40,-7 17,10 5,3',coal,0);
      if (t==='cat') {
        c.s('1,-34! 6,-16! 12,-30!',C.brick,0);
        c.s('32,-2! 22,4! 32,5!',C.brick,0);
      }
      c.s('0,6 20,5 36,0 32,20 0,32',milk,0);
    });
    else if (t==='owl') {
      pair(b,c=>c.o(13,-6,16,milk,.8));
      for(const n of [-1,0,1]) b.at(15*n,13+Math.abs(n),1,0,c=>c.l('-4,0 0,4 4,0',1,milk));
    }
    if (has(t,'rabbit pig goose hen frog fox sheep')) pair(b,c=>c.e(22,6,5,3,t==='pig' ? pink : rose,0));
  });
  if (t==='ram') pair(a,b=>{
    b.s('17,-19 29,-31 42,-25 45,-10 38,4 27,2 25,-9 31,-13 35,-8 30,-5 36,-5 34,-17 23,-15',C.gold,1.05);
    b.l('34,-16 40,-25',.8,C.brick).l('36,-10 44,-10',.8,C.brick);
  });
  if(wool) for (let i=0;i<5;i++) a.o((i-2)*9,-29+Math.abs(i-2)*2,7,fleece,.65);
  if (has(t,'holstein cow bull')) a.o(-36,-10,4.5,C.gold,.95).o(-36,-10,1.4,C.ink,0);
  if (has(t,'donkey goat horse bull')) a.s('-13,-27 -4,-35 14,-32 19,-25 8,-26! 11,-19! 0,-24! -5,-21!',t==='goat' ? milk : coal);
}

function outfit(a,cloth,boss,bib) {
  const denim = '#36546a';
  const shoulder = '-49,59! -42,36 -28,26 0,20 28,26 42,36 49,59!';
  a.s(shoulder,cloth,1.3);
  a.clip(shoulder,b=>{
    for(let i=-4; i<=4; i++) b.r(i*11-3,23,5,38,'#fff3d941',0);
    for(let i=0; i<4; i++) b.r(-51,26+i*10,105,5,'#fff3d941',0);
  });
  if (bib) {
    a.s('-31,58! -30,27! -21,23! -18,41! 18,41! 21,23! 30,27! 31,58!',denim,.95);
    pair(a,b=>b.o(24,43,3.5,C.gold,.75).o(23,42,1,milk,0));
    a.l('-12,55 -12,47! 12,47! 12,55',.65,C.sky);
  }
  const scarf = bib ? cloth : denim;
  a.s('-27,18 0,24 27,18 24,30 0,41! -24,30',scarf);
  a.l('-20,29 0,36! 20,29',1.3,milk);
  if (boss) a.at(0,39,.92,0,b=>{
    b.p('M0 -12 L4 -5 L12 -4 L7 2 L8 10 L0 7 L-8 10 L-7 2 L-12 -4 L-4 -5 Z',C.gold,1.1);
    b.o(0,0,4,C.red,.65);
  });
}

// The same bust can also be used as a farm card illustration. A species id
// without a cast entry gives a working farmer wearing a seed cap.
export function farmBust(a,id,mood={},name='') {
  const [t,hatType] = (cast[id] || bosses[id] || (coats[id] ? id : 'holstein')).split(' ');
  const r = rng('coat'+id+(id==='fortytwo'||id==='twins' ? name : ''));
  const cloth = accents[Math.floor(r()*accents.length)], iris = [C.green,C.brick,C.blue][Math.floor(r()*3)];
  const boss = !!bosses[id], f = id==='blue_ox' ? '#4981b4' : coats[t], hatId = hatType || (!cast[id]&&!boss && !has(t,'holstein rooster hen ram rabbit') ? 'cap' : '');
  outfit(a,cloth,boss,r()>.27);
  a.at(0,-2,.99,(r()-.5)*7,b=>{
    coat(b,t,id==='skunk' ? coal : f,id==='blacksheep' ? coal : milk);
    if(id==='skunk') b.p('M-11 -29Q-1 -35 10 -30L1 0Z',milk,.5);
    eyes(b,t,mood,iris); muzzle(b,t,mood);
    // The legends carry their own props and silhouettes, even on the market shelf.
    if (id==='barnstormer') {
      b.p('M-28 -15 Q-23 -39 0 -37 Q25 -39 28 -15 L16 -21 H-16Z','#94562f');
      for(const x of [-12,12])b.o(x,-22,10,'#d78532',1.2).o(x,-22,7,'#4c777f',.9).at(x,-22,1,0,c=>c.l('-4,0 0,-4 3,-4',1.7,milk));
      b.r(-4,-23,8,4,C.gold,.7);
    } else if (id==='blue_ox') {
      b.at(-30,17,.8,10,c=>{
        c.p('M-9 -5H9L14 22L0 14L-14 22Z', C.red);
        for(let i=0;i<10;i++)c.at(0,0,1,i*36,d=>d.o(0,-9,4,C.gold,.8));
        c.o(0,0,8,'#2560a7',1).p('M-3 -1L1 -5V5M-3 5H5',null,2,milk);
      });
    } else if (id==='wool_spinner') {
      b.at(-24,19,.96,0,c=>{
        c.p('M-3 -5L-13 -29M5 -8L9 -29',null,2.6).o(-13,-29,3,C.gold).o(9,-29,3,C.gold);
        c.o(0,0,13,'#ce4574',1);
        for(let i=0;i<5;i++)c.at(0,0,1,i*43,d=>d.arc(0,-6,12,38,142,1.6,'#ffb4a8'));
        c.p('M4 10Q8 20 17 16Q25 12 29 17',null,2,'#ce4574');
      });
    } else if (id==='silo_king') {
      b.at(1,-28,.89,-6,c=>{
        c.p('M-17 5L-22 -14L-9 -8L0 -20L9 -8L22 -14L17 5Z',C.gold,1.4);
        c.r(-18,1,36,6,'#e89833',1,null,2).o(0,-5,5,C.red,1).o(-1,-6,1.7,milk,0);
        for(const x of [-20,0,20])c.o(x,x?-14:-20,3,milk,1);
      });
    } else if (id==='molly_mule') {
      b.at(-21,26,1,-23,c=>{
        c.r(-18,-11,36,22,milk,1.6,null,2);
        c.p('M-18 9L0 -2L18 9',null,1).p('M-18 -10L0 4L18 -10',null,1.4);
        c.o(0,3,5,C.red,.8).o(-1,2,1.7,C.gold,0);
      });
    }
    if (hatId === 'bow' || hatId === 'flower') b.at(-20,-26,.83,-21,c=>hat(c,hatId,cloth));
    else if (hatId) b.at(0,-28,.95,-5,c=>hat(c,hatId,cloth));
  });
  if(mood.hand) {
    const high = mood.hand === 'crown';
    const y=high ? -28 : 7, x=high ? 25 : 21;
    a.limb([39,61,19,41,29,17,39,y+15,15,x,y,14],cloth);
    a.e(x,y,8.8,11,milk,1.3,null,-36);
    a.o(x-7,y+3,4.5,milk,1);
    a.l(high ? '22,-34 26,-30' : '18,1 22,5',.75);
  }
}

export function farmPortrait(x,w,h,id,mood={},o={}) {
  const px=w/100, height=h/px, sky = skies[Math.floor(rng('sky'+id)()*skies.length)];
  x.save(); x.scale(px,px);
  mural(x,100,height,px,id,a=>{
    if(o.bg!==0) {
      const boss=!!bosses[id];
      a.r(0,0,100,height,o.plain ? '#504139' : boss ? '#553046' : sky,0);
      if(!o.plain) {
        if (boss) {
          for(let i=0; i<16; i++) a.at(50,height*.48,1,22.5*i,b=>b.p('M0 0L-10 -110H10Z','#8e3d3d',0));
          a.o(50,height*.5,45,C.gold,.9).o(50,height*.5,41,'#d0763b',.7);
        } else {
          a.o(78,21,13,'#fff3b1',0);
          a.s('-5,10 16,10 27,16 39,17 44,22 -6,22!','#fffae7ac',0);
          a.p('M0 74Q42 56 100 68V140H0Z','#658350',0);
          a.r(0,77,100,6,'#f4d49b',.7);
        }
      }
    }
    a.lw=o.lw || 1.95;
    const s=Math.min(1,height/111);
    a.at(50,height-55*s,s,0,b=>farmBust(b,id,mood,o.name),o.flip);
  },{wear:o.wear ?? .12,grain:.49});
  x.restore();
}
