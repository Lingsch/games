// The dealers on the riverboat. Each one keeps the same clothes,
// face and hat in the hall, on their portrait and on a court card.
import { mural, shade } from './kit.js';

const dark = '#2b1a21', chestnut = '#663328', ginger = '#af4424', straw = '#eaac45',
  salt = '#ebdfbe', ash = '#89898a', coffee = '#683727', tan = '#af6637', clay = '#cb824c',
  honey = '#edaa69', ivory = '#f6bf8e', red = '#bd4132', garnet = '#862443',
  jade = '#1f7973', navy = '#293952', green = '#3d5b4d', white = '#fff0cc',
  gold = '#f4b941', plum = '#704076', rust = '#93402b', brass = '#b47b33';

// Sky, skin, hair, hat, coat, tie, hat shape, features, bearing.
const cast = {
  eddie:   ['#e89c58', tan, dark, navy, navy, red, 'rail', 'whiskers', -5],
  abby:    ['#97cebd', ivory, chestnut, salt, rust, green, 'brim', 'waves flower', 4],
  rock:    ['#efce85', honey, ginger, brass, green, navy, 'bowler', 'beard broad', -2],
  ginger:  ['#eaab69', ivory, ginger, garnet, garnet, plum, 'bonnet', 'waves plumes', 5],
  smoky:   ['#8db5cf', coffee, dark, rust, navy, white, 'brim', 'broad stubble', 6],
  annie:   ['#ebae6a', clay, dark, straw, jade, garnet, 'brim', 'waves band', -6],
  kit:     ['#db8d64', coffee, dark, rust, green, salt, 'brim', 'beard broad', 4],
  sarah:   ['#bdd1ab', honey, dark, white, jade, red, 'bowler', 'waves specs', 6],
  dutch:   ['#90b3be', tan, ash, navy, garnet, gold, 'rail', 'whiskers broad', -6],
  polly:   ['#edb76a', clay, chestnut, green, plum, white, 'bonnet', 'waves band specs', 2],
  otis:    ['#b0a4b3', ivory, salt, straw, rust, navy, 'brim', 'beard stubble', 7],
  lizzie:  ['#a5bfc9', coffee, dark, brass, garnet, jade, 'brim', 'waves band', -2],
  hank:    ['#eb9f58', clay, ginger, dark, navy, gold, 'bowler', 'moustache specs', 0],
  minnie:  ['#87bec6', tan, chestnut, rust, green, gold, 'brim', 'waves flower stern', 4],
  bo:      ['#f1bb80', honey, dark, green, jade, red, 'brim', 'stubble broad', -7],
  sylvie:  ['#92bbaf', coffee, ash, plum, navy, white, 'bonnet', 'waves specs', -3],
  cyrus:   ['#dda998', ivory, chestnut, dark, green, brass, 'top', 'specs moustache stern', 3],
  lorna:   ['#db8066', honey, dark, jade, garnet, salt, 'bowler', 'waves flower', -8],
  rico:    ['#9caabd', tan, dark, straw, rust, red, 'brim', 'whiskers band', 6],
  ettie:   ['#e9b152', clay, chestnut, white, green, jade, 'rail', 'waves stern', 0],
  roy:     ['#8dbecf', coffee, dark, garnet, navy, white, 'rail', 'specs beard', 2],
  martha:  ['#aca9c9', honey, salt, navy, jade, rust, 'captain', 'waves specs', -4],
  aubrey:  ['#9cc4cc', clay, dark, garnet, dark, white, 'top', 'moustache ace', 7],
  ned:     ['#e9b25c', tan, ash, green, dark, red, 'bowler', 'patch stubble', -7],
  lou:     ['#cb9996', honey, chestnut, navy, plum, gold, 'top', 'whiskers specs', 4],
  bess:    ['#838db6', ivory, dark, plum, garnet, white, 'bonnet', 'waves flower', -4],
  tom:     ['#dea563', clay, salt, chestnut, jade, white, 'bowler', 'beard broad specs', 1],
  eve:     ['#76bdb2', tan, dark, jade, dark, gold, 'bonnet', 'waves plumes specs', -7],
  amos:    ['#d88a5d', coffee, salt, ivory, green, gold, 'captain', 'whiskers', 6],
  june:    ['#a3afcb', ivory, ginger, plum, rust, jade, 'top', 'waves flower ace', -6],
  buck:    ['#8bc0d3', honey, ash, white, chestnut, red, 'brim', 'whiskers broad stern', -4],
  lucy:    ['#d8a57a', clay, dark, navy, green, white, 'top', 'waves specs stern', 4],
  ash:     ['#af94b7', ivory, salt, dark, dark, plum, 'top', 'patch whiskers stern', -5],
  ivy:     ['#b4997f', coffee, ash, rust, navy, gold, 'bonnet', 'waves badge stern', 0],
  pete:    ['#9ab5c8', tan, ginger, dark, garnet, white, 'brim', 'badge beard stern', 3],
  dolly:   ['#eb9746', honey, dark, white, plum, garnet, 'brim', 'waves ace plumes', -7],
  pearl:   ['#bb83a9', tan, salt, jade, jade, white, 'bonnet', 'waves flower specs', 3],
  warden:  ['#d48362', honey, ash, green, green, dark, 'brim', 'badge moustache stern', -1],
  velvet:  ['#e69c89', coffee, dark, garnet, plum, red, 'top', 'waves plumes', -8],
  blind:   ['#de915c', clay, chestnut, chestnut, rust, navy, 'brim', 'patch stubble badge', 7],
  jackpot: ['#91c4be', ivory, dark, dark, navy, red, 'top', 'specs whiskers', 0],
  rain:    ['#91c2d3', tan, dark, white, navy, jade, 'brim', 'waves band stern', -7],
  frost:   ['#8eafd2', ivory, ash, navy, jade, white, 'bonnet', 'waves specs plumes', 0],
  bullet:  ['#da7f58', coffee, dark, dark, dark, red, 'brim', 'beard broad stern', 6],
  ace:     ['#e5b859', honey, chestnut, white, rust, garnet, 'brim', 'whiskers ace', -8],
  judge:   ['#9d8daf', clay, salt, dark, dark, white, 'top', 'beard specs stern', 2],
  captain: ['#77c0bd', honey, salt, salt, navy, red, 'captain', 'beard broad', 0],
  shades:  ['#80715e', dark, dark, dark, dark, navy, 'brim', 'mask', 0],
};
const mirror = (a, fn) => { for (const f of [false, true]) a.at(0,0,1,0,fn,f); };
function star(a) {
  a.p('M0 -9L3 -3L9 -3L4 2L6 8L0 4L-6 8L-4 2L-9 -3L-3 -3Z',gold,.85);
  a.o(0,0,2.5,brass,.6);
}
function hat(a, style, color, tie, has) {
  const narrow = ['rail','captain','bowler'].includes(style);
  const line = shade(color,.35);
  if (style === 'top') {
    a.p('M-23 -1L-28 -27Q0 -34 28 -27L23 0Z',color,1.2);
    a.p('M-22 -23L-20 -11',null,1.75,line);
  } else if (style === 'rail' || style === 'captain') {
    a.s('-22,1! -28,-13 -12,-19 11,-19 29,-13 23,1!',color,1.15);
    if (style === 'rail') for (let i = -20; i <= 20; i += 7) a.l(i+',-14 '+(i+1)+',-6',.55,line);
  } else if (style === 'bonnet' || style === 'bowler') {
    a.p('M-23 0Q-26 -25 0 -25Q26 -25 23 0Z',color,1.2);
    a.p('M-17 -10Q-15 -18 -6 -19',null,1.45,line);
  } else {
    a.s('-26,2! -21,-18 -15,-23 -2,-20 14,-23 21,-18 26,2!',color,1.2);
    a.l('-18,-11 -15,-18 -8,-16',1.25,line);
  }
  a.p('M-23 -9Q0 -5 23 -9L25 -1Q0 6 -25 -1Z',style === 'captain' ? navy : tie,.9);
  if (has('ace')) {
    a.at(13,-12,.85,13,b=>{
      b.r(-6,-9,12,18,white,1,dark,1.5);
      b.p('M0 -6L4 0L0 6L-4 0Z',red,.4);
    });
  }
  if (has('plumes')) {
    a.s('17,-4! 16,-22 25,-32 30,-28 29,-19',gold,.8);
    a.s('17,-4! 24,-17 39,-23 38,-14',shade(tie,.22),.8);
    a.l('17,-4 25,-10 34,-17',.5);
  }
  if (has('flower')) a.at(17,-9,1,0,b=>{
    for(let i=0;i<6;i++) b.at(0,0,1,60*i,c=>c.e(0,-5,3.3,5,red,.7));
    b.o(0,0,3.5,gold,.7);
  });
  if (style === 'captain') a.at(0,-9,1,0,star);
  if (narrow) {
    a.s('-29,-3! 0,-1 29,-3! 24,3 0,7 -24,3',style === 'captain' ? navy : color,1.2);
    a.l('-22,1 0,4 22,1',.7,gold);
  } else {
    a.s('-42,-7! -19,-1 12,-1 42,-8! 35,3 13,6 -21,6 -34,3',color,1.25);
    a.l('-34,-1 -13,3 18,3 36,-2',.85,line);
  }
}

export function westernBust(a, id, mood = {}) {
  const [,skin,hair,hatColor,coat,tie,style,features,tilt] = cast[id] || cast.eddie;
  const has = key => features.split(' ').includes(key);
  const waves = has('waves'), band = has('band'), broad = has('broad'), stern = has('stern') || mood.brow < 0;
  const ink = shade(hair,-.3), light = shade(hair,.31);
  if (waves) {
    a.s('-27,39 -32,26 -29,12 -30,-5 -21,-21 19,-22 30,-6 29,10 33,28 25,42',hair,1.15);
    mirror(a,b=>b.l('26,-4 23,7 27,20 24,32',.95,light));
  }
  // Collar, lapels, scarf or bow and identifying badges.
  a.s('-44,56! -39,42 -24,33 -11,29 12,29 23,33 39,42 44,56!',coat,1.25);
  a.p('M-15 30L0 56L15 30Z',white);
  mirror(a,b=>b.p('M16 30L29 36L22 40L27 45L11 56L6 56Z',shade(coat,.3),1));
  if (band || has('stubble') || has('broad')) {
    a.p('M-17 27Q0 31 17 27L13 37L1 48L-14 38Z',tie);
    a.l('-11,34 0,37 8,34',.75,shade(tie,-.38));
  } else {
    mirror(a,b=>b.s('0,36! 13,31 12,43 0,40!',tie,.9));
    a.o(0,37,4,gold,.9);
  }
  if(has('badge')) a.at(29,44,1,-7,star);
  if(style==='captain') mirror(a,b=>b.l('26,37 35,42',1.8,gold));
  a.at(0,0,broad?1.045:1,tilt*.36,b=>{
    mirror(b,c=>{
      c.e(22,5,5,7,skin,.95);
      c.l('22,4 24,3 23,7',.7,shade(skin,-.53));
      if (waves) c.e(24,13,2.5,4.4,gold,.85);
    });
    b.s('-23,-6 -15,-22 13,-23 23,-7 20,15 10,26 0,29 -11,26 -21,14',skin,1.2);
    b.p('M-22 -13Q0 -18 22 -11L21 -3Q0 -10 -21 -1Z',shade(skin,-.15),0);
    if (has('mask')) {
      b.p('M-21 7L0 13L21 7L16 23L1 33L-18 23Z',tie);
      b.l('-11,-1 -6,0',1.2,gold); b.l('6,0 11,-1',1.2,gold);
    } else {
      mirror(b,c=>{
        c.p('M16 -16L23 -14L22 5L18 -2Z',hair,.9);
        c.e(10,0,3.2,3.9*(mood.eye || 1),dark,0);
        c.o(9,-1.5,.9,white,0);
        c.l(stern ? '5,-4 10,-7 15,-8' : '5,-6 10,-7 15,-6',1.5,ink);
        if (has('specs')) {
          c.o(10,1,7.5,'#b5e3ef45',1);
          c.l('17,0 22,-3',.8);
          c.l('5,0 7,-4 10,-5',.7,white);
        }
        if (waves) c.e(14,9,3.5,1.8,shade(red,.24),0);
      });
      if(has('specs')) b.l('-3,0 0,-1 3,0',.9);
      if(has('patch')) {
        b.l('-22,-11 -7,0 23,8',1.2);
        b.s('-19,-5! -3,-4! -5,5 -12,8 -18,5',dark);
        b.l('-15,-1 -10,0',.7,ash);
      }
      b.l('0,2 -2,8! 2,8',.8,shade(skin,-.58));
      if(has('beard')) {
        b.s('-21,6! -9,13 0,11 10,13 21,6! 19,21 12,28 0,33 -12,29 -20,20',hair,1.05);
        mirror(b,c=>c.l('15,20 11,24 6,26',.85,light));
      }
      if(has('stubble')) for (let i=-2;i<=2;i++) b.l((i*3)+',22 '+(i*3+1)+',20',.65,ink);
      if (waves) b.s('-6,14! 0,15 6,14! 1,18 -3,17',garnet,.75);
      else b.l(stern ? '-6,18 0,16 6,18' : '-7,16 0,18 7,15',1.05,has('beard') ? light : dark);
      if (has('moustache') || has('whiskers') || has('beard')) {
        mirror(b,c=>{
          c.s(has('whiskers') ? '0,13! 5,10 13,13 18,10! 16,16 10,18 3,16' : '0,13! 6,10 12,12 16,19! 6,17',hair,.95);
          c.l('4,13 8,13 11,15',.55,light);
        });
      }
    }
    b.at(0,-17,1,tilt*.64,c=>hat(c,style,hatColor,tie,has));
  });
}

export function westPortrait(x,w,h,id,mood={},opts={}) {
  const [sky] = cast[id] || cast.eddie;
  const scale = w / 100, height = h / scale;
  x.save();
  x.scale(scale,scale);
  if (opts.bg !== 0) {
    const g = x.createLinearGradient(0,0,0,height);
    g.addColorStop(0,shade(sky,-.2)); g.addColorStop(.7,sky); g.addColorStop(1,shade(sky,.24));
    x.fillStyle=g; x.fillRect(0,0,100,height);
  }
  mural(x,100,height,scale,'west-' + id,a=>{
    a.lw=opts.lw || 2.15;
    if(opts.bg!==0) {
      a.o(72,34,21,shade(sky,.43),0);
      a.p('M0 73L13 62L15 42L24 42L26 61L42 68L71 73L83 52L86 52L91 41L100 41V140H0Z',shade(sky,-.22),0);
      a.p('M-1 87L15 84L45 90L75 79L101 74V160H-1Z',shade(sky,-.4),0);
    }
    const size = Math.min(1.12,height/112);
    a.at(50,height - 55*size,size,0,b=>westernBust(b,id,mood),opts.flip);
  },{wear:opts.wear??.2,grain:.46});
  x.restore();
}
