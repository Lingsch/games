import {westernBust} from './west-portraits.js';
import {westBack} from './west.js';
import { westernGood } from './western-goods.js';
import { farmBack } from './farm.js';
import { farmBust } from './farm-portraits.js';
import { farmGood } from './farm-goods.js';
import { drawGoods, drawMarkChoice } from './market.js';
import { drawMark } from './marks.js';
// Every card in the game: playing cards, jokers, gods, spells, curses, amulets, jars, backs.
import { C, Brush, mural, pave, canvas, rng, shade, shape } from './kit.js';
import { B } from './beasts.js';
import { P, SUIT } from './props.js';
import { bust, figure, head } from './people.js';
import { portrait as cowboy } from './cowboys.js';
import { portrait as critter } from './critters.js';
import { portrait as pharaoh } from './pharaohs.js';
import { cast } from '../core/cast.js';
import { paint } from './scenes.js';

export const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const W = 100, H = 140;
export const INKS = { two: { H: '#b3321f', D: '#b3321f', S: '#1c1815', C: '#1c1815' }, four: { H: '#b3321f', D: '#c97a12', S: '#1c1815', C: '#1f6f4a' } };

const plate = (x, r = 8, i = 0) => { x.beginPath(); x.roundRect(i, i, W - i * 2, H - i * 2, r - i * .6); };
function base(x, px, fill, seed = 'p') { // a cut piece of plaster
  x.save(); plate(x); x.fillStyle = fill; x.fill(); x.clip(); const r = rng(seed); pave(x, 'stain', W, H, .5, .8, r() * 200, r() * 200); pave(x, 'grain', W, H, .55, .5, r() * 200, r() * 200); x.restore();
}
function edge(x, c, w = 2.4, i = 1.2) { plate(x, 8, i); x.strokeStyle = c; x.lineWidth = w; x.stroke(); }

// Paper for each material a card can be turned into
const paper = {
  '': { fill: '#f5ecd6', edge: '#c8b48a' },
  lapis: { fill: '#c3d3ea', edge: C.lapis, over: (a, r) => { for (let i = 0; i < 46; i++) a.o(r() * 100, r() * 140, .5 + r() * 1.1, C.gold, 0); for (let i = 0; i < 5; i++) a.l(`${r() * 100},${r() * 140} ${r() * 100},${r() * 140} ${r() * 100},${r() * 140}`, .5, '#8fa9d3'); } },
  carnelian: { fill: '#f3c3a8', edge: C.carnelian, over: (a, r) => { for (let i = 0; i < 7; i++) a.l(`-5,${i * 22 + r() * 10} 40,${i * 22 + r() * 20} 105,${i * 22 + r() * 12}`, 2.4 + r() * 3, '#edb091'); } },
  alabaster: { fill: '#fbf8f0', edge: '#d9d2c0', over: (a, r) => { for (let i = 0; i < 6; i++) a.l(`-5,${i * 26} 30,${i * 26 + r() * 22} 70,${i * 26 - r() * 16} 105,${i * 26 + r() * 20}`, 3 + r() * 5, i % 2 ? '#f1eadb' : '#e8e4da'); } },
  basalt: { fill: '#5b5650', edge: '#2d2925', over: (a, r) => { for (let i = 0; i < 90; i++) a.o(r() * 100, r() * 140, .5 + r() * 1.4, r() > .5 ? '#46423d' : '#746e66', 0); } },
  gold: { fill: '#ecc25a', edge: '#a8741f', over: (a, r) => { for (let i = 0; i < 9; i++) a.l(`${-20 + i * 16},145 ${10 + i * 16},-5`, 3 + r() * 5, i % 2 ? '#f5d98a' : '#dfae3f'); } },
  iron: { fill: '#b9bfc6', edge: '#565d66', over: (a, r) => { for (let i = 0; i < 26; i++) a.l(`${-10},${i * 6 + r() * 6} 110,${i * 6 - 20 + r() * 6}`, .8, i % 2 ? '#a5acb5' : '#ced3d8'); } },
  malachite: { fill: '#a9d3b4', edge: C.green, over: (a, r) => { for (const [x, y] of [[20, 24], [84, 112], [76, 40], [18, 110]]) for (let i = 1; i < 6; i++) a.e(x, y, i * 7, i * 6, null, 1.5, i % 2 ? '#7fbd92' : '#8fc9a0'); } },
  natron: { fill: '#eef6f3', edge: C.turq, over: (a, r) => { for (let i = 0; i < 26; i++) { const x = r() * 100, y = r() * 140, s = 2 + r() * 5; a.s(`${x},${y - s}! ${x + s * .8},${y}! ${x},${y + s}! ${x - s * .8},${y}!`, '#d5ebe4', .3, '#a8d5cb'); } } },
};
export const SEALS = { red: C.red, gold: C.gold, blue: C.blue, violet: C.violet };

const PIPS = { 2: [[0, -1], [0, 1]], 3: [[0, -1], [0, 0], [0, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]], 7: [[-1, -1], [1, -1], [0, -.5], [-1, 0], [1, 0], [-1, 1], [1, 1]], 8: [[-1, -1], [1, -1], [0, -.5], [-1, 0], [1, 0], [0, .5], [-1, 1], [1, 1]], 9: [[-1, -1], [1, -1], [-1, -.34], [1, -.34], [0, 0], [-1, .34], [1, .34], [-1, 1], [1, 1]], 10: [[-1, -1], [1, -1], [0, -.67], [-1, -.34], [1, -.34], [-1, .34], [1, .34], [0, .67], [-1, 1], [1, 1]] };
const COURT = {
  11: { S: { hair: 'curls', crown: 'helm', it: 'spear' }, H: { hair: 'sidelock', it: 'lotus' }, D: { hair: 'curls', band: C.gold, it: 'bow' }, C: { hair: 'wrap', it: 'papyrus' } },
  12: { S: { crown: 'feather', it: 'feather' }, H: { crown: 'lotus', it: 'lotus' }, D: { crown: 'horns', it: 'sistrum' }, C: { crown: 'plumes', it: 'papyrus' } },
  13: { S: { hair: 'none', crown: 'blue', it: 'was' }, H: { hair: 'nemes', crown: 'uraeus', it: 'crook' }, D: { hair: 'none', crown: 'double', it: 'flail' }, C: { hair: 'none', crown: 'atef', it: 'ankh', skin: C.green } },
};
function court(a, rank, suit, ink) {
  const o = COURT[rank][suit], bg = { S: '#cbd6e6', H: '#f0cdb6', D: '#f0dcab', C: '#cfdfbf' }[suit], q = rank === 12;
  a.r(29, 9, 63, 122, bg, 0);
  for (const f of [0, 1]) { a.c.save(); a.c.beginPath(); a.c.rect(29, f ? 70 : 9, 63, 61); a.c.clip(); if (f) { a.c.translate(121, 140); a.c.rotate(Math.PI); }
    a.at(60, 47, .56, 0, b => { b.k = .72; b.at(40, 6, .84, 8, c => P[o.it](c)); bust(b, { skin: q ? C.woman : C.man, hair: q ? 'long' : 'curls', beard: rank === 13 ? 'false' : 0, earring: q ? C.gold : 0, wear: q ? 'dress' : 0, wearc: C.lime, collar: { S: [C.lapis, C.gold, C.ink], H: [C.red, C.gold, C.turq], D: [C.gold, C.red, C.lapis], C: [C.green, C.gold, C.red] }[suit], ...o }); }); a.c.restore(); }
  a.r(29, 67.6, 63, 4.8, C.gold, .8); for (let i = 0; i < 8; i++) a.s(`${29 + i * 8},72! ${33 + i * 8},68! ${37 + i * 8},72!`, ink, 0); a.r(29, 9, 63, 122, null, 1, null, 2);
}
function drawFace(x, px, card, four) {
  const stacked = card.mark && card.markFit === 'stacked';
  const up = card.up || '', pp = paper[up] || paper[''], ink = INKS[four ? 'four' : 'two'][card.suit] || C.ink, blank = up === 'basalt';
  base(x, px, pp.fill, 'face' + up);
  if (pp.over) { x.save(); plate(x); x.clip(); const a = new Brush(x, 1.4); pp.over(a, rng(up)); x.restore(); pave(x, 'grain', W, H, .3, .5); }
  mural(x, W, H, px, card.rank + (card.suit || 'j'), a => {
    a.lw = 1.5;
    if (blank) { a.at(card.mark ? 65 : 50, 70, .5, 0, b => { b.ink = '#26231f'; if (card.game !== 'slap' && card.game) b.s('-37,30! -44,7! -24,-29! 19,-36! 44,-10! 36,29!', '#766f68', 2); else P.pyramid(b); }); return; }
    if (card.rank === 0 && card.game === 'lie') {
      a.r(9, 9, 82, 122, '#f7c444', 1.2, null, 5);
      a.at(50, 61, .8, 0, b => farmBust(b, 'rooster', { mouth: 'smile' }));
      a.c.fillStyle = C.ink; a.c.font = '900 15px Lintel'; a.c.textAlign = 'center'; a.c.fillText('WILD', 50, 123);
      return;
    }
    if (card.rank === 0) { // the wild Joker: the mouse who dines like a lord
      a.r(10, 9, 80, 122, '#e9cfa0', 0); a.r(10, 98, 80, 33, C.ochre, 0); a.at(50, 60, .86, 0, b => { b.at(-6, 28, .5, 0, c => P.chair(c)); b.at(0, -4, .8, 0, c => B.mouse(c)); b.at(34, -16, .4, 14, c => P.lotus(c)); }); a.r(10, 9, 80, 122, null, 1, null, 2);
      a.c.fillStyle = C.red; a.c.font = '900 15px Lintel'; a.c.textAlign = 'center'; a.c.fillText('JOKER', 50, 125); return;
    }
    const r = RANKS[card.rank];
    for (const f of card.rank > 10 ? [0] : [0, 1]) {
      if (!f && stacked) {
        // Above another row the only exposed area is the upper-left corner.
        a.c.save();
        a.c.fillStyle = ink; a.c.textAlign = 'center';
        a.c.font = `900 ${card.rank === 10 ? 18 : 24}px Lintel`;
        if (card.rank === 10) a.c.letterSpacing = '-1.5px';
        a.c.fillText(r, 12, 23);
        a.at(26, 15, .11, 0, b => b.p(SUIT[card.suit], ink, 0));
        a.c.restore();
        continue;
      }
      a.c.save(); if (f) { a.c.translate(W, H); a.c.rotate(Math.PI); } a.c.fillStyle = ink; a.c.font = `900 ${card.rank === 10 ? 27 : 32}px Lintel`; a.c.textAlign = 'center'; a.c.letterSpacing = card.rank === 10 ? '-3.2px' : '0px'; a.c.fillText(r, card.rank === 10 ? 14.8 : 16, 31.5); a.c.letterSpacing = '0px'; a.at(16, 44.5, .165, 0, b => b.p(SUIT[card.suit], ink, 0)); a.c.restore(); }
    if (card.game==='cheat' && card.rank===1){
      a.at(card.mark?63:50,70,card.mark?.78:1,0,b=>{
        for(let i=0;i<12;i++)b.at(0,0,1,30*i,d=>d.s('-4,-24! 0,-37! 4,-24!',C.gold,1));
        b.o(0,0,25,C.bone,1.4,ink);b.o(0,0,22,null,1.5,C.gold);
        b.at(0,0,.34,0,d=>d.p(SUIT[card.suit],ink,0));
      });
    }
    else if (card.game === 'lie' && card.rank === 1) {
      a.at(card.mark ? 64 : 50, 70, card.mark ? .8 : 1, 0, b => {
        for (let i = 0; i < 14; i++) b.at(0, 0, 1, i * 360 / 14, d => d.e(0, -26, 6.6, 12, i % 2 ? '#f5a82e' : '#ffd860', .8));
        b.o(0, 0, 21, C.bone, 1.4);
        b.at(0, 0, .36, 0, d => d.p(SUIT[card.suit], ink, 0));
      });
    }
    else if(card.game==='cheat' && card.rank>10){
      const i='SHDC'.indexOf(card.suit), id=[['eddie','smoky','bullet','blind'],['pearl','velvet','ginger','rain'],['judge','captain','ace','warden']][card.rank-11][i];
      const color=['#558886','#be5c38','#aa644c','#487964'][i];
      a.r(31,9,61,121,color,1.3,C.ink,4);
      a.r(34,12,55,115,null,1.1,C.gold,3);
      a.o(62,56,25,'#f1bb79',1);
      a.at(card.mark?65:61,62,card.mark?.51:.59,0,b=>westernBust(b,id));
      a.at(62,112,.14,0,b=>b.p(SUIT[card.suit],C.bone,0));
    }
    else if (card.game === 'lie' && card.rank > 10) {
      const index = 'SHCD'.indexOf(card.suit);
      const animal = [['dog','rabbit','goat','duck'],['cow','hen','sheep','cat'],['bull','rooster','ram','horse']][card.rank - 11][index];
      const field = ['#86b9c9','#eba898','#a6c479','#f2c25d'][index];
      a.r(31, 9, 61, 121, field, 1.2, C.ink, 4);
      a.r(32, 94, 59, 34, '#587944', 0);
      a.at(card.mark ? 65 : 61, 66, card.mark ? .55 : .65, 0, b => farmBust(b, animal, { mouth: 'smile' }));
      a.at(62, 113, .14, 0, b => b.p(SUIT[card.suit], C.bone, 0));
    }
    else if (card.rank === 1) { // the winged disc
      // Give the mark the left wing without covering the central suit.
      if (card.mark) { a.c.save(); a.c.translate(23, 14); a.c.scale(.8, .8); }
      for (const f of [0, 1]) a.at(50, 70, 1, 0, b => { for (let i = 0; i < 8; i++) b.s(`10,${-9 + i * 2.6}! ${44 - i * 1.6},${-15 + i * 4.4} ${45 - i * 1.8},${-10 + i * 4.8} 10,${-5 + i * 2.8}!`, [C.turq, C.lapis, C.red][i % 3], .6); for (let i = 0; i < 6; i++) b.s(`8,${-11 + i * 3.6}! ${26 - i},${-14 + i * 4.6} ${27 - i},${-10 + i * 4.8} 8,${-7 + i * 3.8}!`, [C.gold, C.sand][i % 2], .6); }, f);
      a.o(50, 70, 21, pp.fill, 1.4, C.ink); a.o(50, 70, 18.6, null, 1.2, C.gold); a.at(50, 70, .34, 0, b => b.p(SUIT[card.suit], ink, 0));
      if (card.mark) a.c.restore();
    }
    else if (card.rank > 10) {
      if (stacked) { a.c.save(); a.c.translate(9, 0); a.c.scale(.9, 1); }
      court(a, card.rank, card.suit, ink);
      if (stacked) a.c.restore();
    }
    else for (const [i, j] of PIPS[card.rank]) {
      // Tuck the inner rows beside the mark and leave the corner indices clear.
      let cx = 50 + i * 14, cy = 70 + j * 44, size = .18;
      if (card.mark) {
        if (Math.abs(j) < 1) { cx = 62 + i * 9; size = card.rank >= 9 ? .14 : .16; }
        else { cx = i ? 50 + i * 13 - j * 4 : 50; cy = 70 + j * 46; size = .16; }
      }
      a.at(cx, cy, size, j > 0 ? 180 : 0, b => b.p(SUIT[card.suit], ink, 0));
    }
  }, { wear: .35, grain: .4 });
  if (card.seal && card.game === 'lie') {
    const a = new Brush(x, 1.1), color = SEALS[card.seal];
    a.s('78,19! 90,19! 91,35! 84,31! 77,35!', color, 1);
    a.o(84, 19, 10, color, 1); a.o(84, 19, 6, C.bone, .75);
    a.at(84, 19, .1, 0, b => P.star(b, { c: color }));
  }
  else if (card.seal) { const a = new Brush(x, 1.2); a.at(84, 22, .2, 0, b => { b.r(-26, -44, 52, 80, SEALS[card.seal], 1, null, 24); b.r(-30, 38, 60, 8, SEALS[card.seal], 1); b.at(0, -4, .62, 0, c => (card.seal === 'red' ? P.flame : card.seal === 'gold' ? P.ankh : card.seal === 'blue' ? P.star : P.scroll)(c, { c: C.bone })); }); }
  if (stacked) drawMark(x, card.mark, 20, 43, 36);
  else if (card.mark && card.markFit === 'narrow') drawMark(x, card.mark, 19, 73, 34);
  else if (card.mark) drawMark(x, card.mark, 23.5, 76, 42);
  edge(x, pp.edge);
}

// --- backs --------------------------------------------------------------------------------
const tile = (a, w, h, fn, odd = .5) => { for (let r = -1; r * h < H + h; r++) for (let i = -1; i * w < W + w; i++) fn(a, i * w + (r % 2 ? w * odd : 0), r * h, i, r); };
export const BACK_ART = {
  lotus: [C.lapis, a => tile(a, 25, 28, (b, x, y) => b.at(x + 12, y + 14, .2, 0, c => P.lotus(c, { stem: 0, c: C.sky }))), a => a.at(50, 72, .56, 0, b => P.lotus(b, { c: C.gold }))],
  eye: [C.brick, a => tile(a, 20, 20, (b, x, y) => b.s(`${x},${y - 7}! ${x + 7},${y}! ${x},${y + 7}! ${x - 7},${y}!`, C.rust, .4, C.ochre)), a => a.at(50, 70, .74, 0, b => P.wedjat(b, { c: C.gold }))],
  scarab: [C.turq, a => tile(a, 20, 24, (b, x, y) => b.at(x + 10, y + 12, .13, 0, c => B.scarab(c, { c: '#2b7d78' }))), a => a.at(50, 72, .68, 0, b => B.scarab(b, { wings: 1 }))],
  reeds: ['#5d7f3a', a => tile(a, 14, 60, (b, x, y) => { b.l(`${x},${y + 60} ${x + 2},${y}`, 1.4, C.leaf); b.at(x + 2, y + 6, .12, 0, c => c.s('0,40! -14,0 0,-40! 14,0', C.sand, .6)); }), a => a.at(50, 72, .8, 0, b => P.papyrus(b, { n: 5 }))],
  waves: [C.blue, a => { for (let r = 0; r < 16; r++) { let s = ''; for (let i = 0; i < 16; i++) s += `${-6 + i * 8},${r * 10 + (i % 2 ? -3 : 3)}! `; a.l(s, 1.8, r % 2 ? C.lapis : C.sky); } }, a => a.at(50, 72, .74, 0, b => P.boat(b, { cabin: 1 }))],
  feathers: ['#efe2c0', a => tile(a, 16, 22, (b, x, y, i, r) => b.at(x + 8, y + 12, .2, 180, c => P.feather(c, { c: [C.turq, C.red, C.lapis][(r + 30) % 3] }))), a => { a.o(50, 70, 24, C.gold); a.at(50, 70, .42, 0, b => P.feather(b)); }],
  pyramids: ['#e0a765', a => tile(a, 24, 18, (b, x, y) => { b.s(`${x},${y + 16}! ${x + 12},${y}! ${x + 24},${y + 16}!`, C.ochre, .7); b.s(`${x},${y + 16}! ${x + 12},${y}! ${x + 14},${y + 16}!`, C.golddk, 0); }), a => { a.o(50, 66, 26, C.red); a.at(50, 76, .56, 0, b => P.pyramid(b)); }],
  sun: ['#b3432b', a => { for (let i = 0; i < 24; i++) a.at(50, 70, 1, i * 15, b => b.s('-4,0! -11,-110! 11,-110! 4,0!', i % 2 ? '#c95f3b' : '#a23a24', 0)); }, a => a.at(50, 70, .72, 0, b => P.sun(b, { rays: 1, c: C.gold }))],
  moon: [C.dusk, a => tile(a, 22, 22, (b, x, y, i, r) => b.at(x + 11, y + 11, .2, i * 30, c => P.moon(c, { full: (i + r) % 3 === 0 }))), a => { a.o(50, 70, 25, C.night); a.at(50, 70, .66, 0, b => P.moon(b)); }],
  cobra: ['#2a5f46', a => tile(a, 12, 10, (b, x, y) => b.s(`${x},${y}! ${x + 6},${y - 7}! ${x + 12},${y}! ${x + 6},${y + 7}!`, '#347a59', .5, C.gold)), a => { a.at(50, 70, .72, 0, b => B.cobra(b)); }],
  night: [C.night, a => tile(a, 17, 17, (b, x, y, i, r) => b.at(x + 8, y + 8, .11, 0, c => P.star(c, { lw: 0 }))), a => { a.o(50, 70, 22, C.lapis, 1, C.gold); a.at(50, 70, .36, 0, b => P.star(b)); }],
  jackal: [C.black, a => tile(a, 25, 20, (b, x, y) => { b.r(x + 2, y + 2, 21, 7, C.gold, 0); b.r(x + 2, y + 12, 21, 4, C.red, 0); }, 0), a => { a.r(16, 46, 68, 48, '#efe2c0'); a.at(50, 70, .62, 0, b => B.jackal(b)); }],
  cat: ['#d6a04a', a => tile(a, 20, 20, (b, x, y) => { b.e(x + 10, y + 13, 4, 3, C.brick, 0); for (const [i, j] of [[-5, 8], [-1.6, 5], [1.8, 5], [5, 8]]) b.o(x + 10 + i, y + j, 1.6, C.brick, 0); }), a => { a.o(50, 70, 27, C.bone); a.at(50, 71, .44, 0, b => B.cat(b)); }],
  falcon: ['#e9dcb8', a => tile(a, 14, 12, (b, x, y, i, r) => b.s(`${x},${y} ${x + 7},${y + 14} ${x + 14},${y}`, [C.lapis, C.turq, C.lapis, C.red][(r + 40) % 4], .7)), a => { a.o(50, 70, 27, C.gold); a.at(50, 71, .48, 0, b => B.falcon(b)); }],
  bees: ['#e3a93a', a => tile(a, 18, 15.6, (b, x, y) => { let s = ''; for (let i = 0; i < 6; i++) s += `${(x + 9 + 9.4 * Math.sin(i * Math.PI / 3)).toFixed(1)},${(y + 9 + 9.4 * Math.cos(i * Math.PI / 3)).toFixed(1)}! `; b.s(s, '#edbd57', 1, C.golddk); }), a => { a.at(50, 72, .7, 0, b => B.bee(b)); }],
  ankh: ['#6d2442', a => tile(a, 18, 24, (b, x, y) => b.at(x + 9, y + 12, .16, 0, c => P.ankh(c, { c: '#8f3f5b' }))), a => a.at(50, 70, .74, 0, b => P.ankh(b))],
  djed: ['#2b7d78', a => tile(a, 14, 14, (b, x, y, i, r) => b.r(x, y, 14, 14, (i + r) % 2 ? '#358f88' : '#226660', 0), 0), a => a.at(50, 70, .8, 0, b => P.djed(b))],
  crocodile: ['#3c6b3b', a => tile(a, 13, 11, (b, x, y) => b.s(`${x},${y + 3} ${x + 6},${y} ${x + 12},${y + 3} ${x + 11},${y + 10} ${x + 1},${y + 10}`, '#4f8248', .7)), a => { a.r(8, 52, 84, 36, C.gold); a.at(50, 71, .76, 0, b => B.crocodile(b)); }],
  ibis: ['#cfd9d2', a => tile(a, 22, 26, (b, x, y) => b.at(x + 11, y + 13, .22, 0, c => B.ibis(c))), a => { a.o(50, 70, 27, C.lapis); a.at(50, 71, .5, 0, b => B.ibis(b)); }],
  boat: ['#2d2a5e', a => { for (let i = 0; i < 7; i++) a.arc(50, 150, 40 + i * 18, 180, 360, 5, [C.red, C.ochre, C.gold][i % 3]); }, a => { a.at(50, 56, .4, 0, b => P.sun(b)); a.at(50, 80, .76, 0, b => P.boat(b, { c: C.gold })); }],
  flames: ['#74301d', a => tile(a, 18, 22, (b, x, y) => b.at(x + 9, y + 12, .24, 0, c => P.flame(c))), a => { a.o(50, 70, 24, C.ink); a.at(50, 70, .5, 0, b => P.flame(b)); }],
  lioness: ['#a8472b', a => tile(a, 25, 25, (b, x, y) => { b.o(x + 12, y + 12, 9, null, 1.4, C.gold); b.o(x + 12, y + 12, 3.4, C.gold, 0); }), a => { a.o(50, 70, 27, C.bone); a.at(47, 72, .34, 0, b => { b.k *= 1.4; head(b, { beast: 'lioness', crown: 0, hairc: C.red }); }); }],
  serpent: ['#1d3a33', a => tile(a, 24, 24, (b, x, y) => b.arc(x + 12, y + 12, 9, 0, 300, 3, '#2f7d55')), a => a.at(50, 70, .72, 0, b => B.coil(b))],
  gold: ['#d9a534', a => { for (let i = -6; i < 16; i++) a.l(`${i * 10},-5 ${i * 10 + 40},145`, 4, i % 2 ? '#e9c05b' : '#c48c24'); }, a => { a.at(50, 70, .9, 0, b => B.vulture(b)); }],
};
function drawBack(x, px, id) {
  const [bg, pat, mid] = id?.startsWith('west-') ? westBack(id) : id?.startsWith('farm-') ? farmBack(id) : BACK_ART[id] || BACK_ART.lotus; base(x, px, C.bone, 'back');
  mural(x, W, H, px, id, a => { a.lw = 1.3; a.c.save(); a.c.beginPath(); a.c.roundRect(6, 6, 88, 128, 4); a.c.clip(); a.r(0, 0, W, H, bg, 0); pat(a); a.c.restore();
    a.r(6, 6, 88, 128, null, 1.4, null, 4); a.r(9.5, 9.5, 81, 121, null, 1, C.gold, 2.5); mid(a); }, { wear: .5, grain: .5 });
  edge(x, '#c8b48a');
}

// --- picture cards ------------------------------------------------------------------------
export const RARE = { C: ['#a08a63', '#d8c69c'], U: ['#1f7f77', '#7fd0c2'], R: ['#a5301e', '#f08a62'], L: ['#9a6a12', '#ffe08a'] };
function frame(x, px, [dk, lt], fn, seed, top) {
  base(x, px, C.plaster, seed);
  mural(x, W, H, px, seed, a => {
    a.c.save(); a.c.beginPath(); a.c.roundRect(5, 5, 90, 130, 5); a.c.clip(); a.c.translate(50, 72); fn(a); a.c.restore();
    a.r(5, 5, 90, 9, dk, 0); for (let i = 0; i < 9; i++) a.r(5 + i * 10, 5, 5, 9, i % 2 ? lt : shade(dk, .25), 0); a.l('5,14! 95,14!', 1.2); a.r(5, 5, 90, 130, null, 1.5, null, 5);
  }, { wear: .5, grain: .55 });
  plate(x, 8, 1.6); x.strokeStyle = dk; x.lineWidth = 3.2; x.stroke(); plate(x, 8, 3.4); x.strokeStyle = lt; x.lineWidth = .8; x.stroke();
}
const GOD_LOOK = {
  slap: {
    double: ['sky:0', a => { a.at(-20, 14, .58, 0, b => bust(b, { crown: 'feather', beard: 'false', hair: 'bob' })); a.at(22, 14, .58, 0, b => bust(b, { beast: 'lioness', hairc: C.turq }), true); }],
    sandwich: ['night:0', a => { a.limb([-38, 30, 7, -36, -20, 9, 0, -44, 11, 36, -20, 8, 38, 30, 5], C.blue); a.at(0, 44, .8, 0, b => b.s('-46,6 -40,-6 -20,-8 10,-4 34,-10 46,2 30,10 -20,12', C.green)); a.at(0, 0, .5, 0, b => P.sun(b)); }],
    ten: ['turq:0', a => a.at(0, 18, .86, 0, b => bust(b, { beast: 'ibis', crown: 'moon' }))],
    marriage: ['rose:0', a => a.at(0, 18, .84, 0, b => bust(b, { skin: C.woman, hair: 'long', crown: 'horns', earring: C.gold, wear: 'dress', wearc: C.red }))],
    run: ['red:0', a => { a.at(0, 24, .8, 0, b => bust(b, { beast: 'falcon', crown: 'disc' })); }],
    topbottom: ['green:0', a => { a.at(0, 0, .86, 0, b => B.coil(b, { c: C.gold, spots: C.brick })); }],
    sixnine: ['gold:0', a => { a.at(0, 18, .88, 0, b => bust(b, { skin: C.brick, hair: 'mane', beard: 'full', beardc: C.rust, crown: 'plumes', jowl: 6 }, { mouth: 'gape' })); }],
    triple: ['blue:0', a => a.at(0, 22, .82, 0, b => bust(b, { skin: C.blue, hair: 'none', crown: ['plumes'], beard: 'false' }))],
    four: ['sand:0', a => { [['human', -28], ['baboon', -9.5], ['jackal', 9.5], ['falcon', 28]].forEach(([k, x], i) => a.at(x, 12, .5, 0, b => { const l = b.lw; b.lw *= .8; b.s('-20,-14! 20,-14! 24,30 16,80! -16,80! -24,30', C.bone); for (let j = 0; j < 3; j++) b.r(-6, 14 + j * 14, 12, 9, [C.lapis, C.red, C.lapis][j], .7); b.at(0, -34, .56, 0, q => head(q, k === 'human' ? { hair: 'bob' } : { beast: k, hair: 'none' })); b.lw = l; })); }],
    flush: ['turq:0', a => { a.at(0, 16, .84, 0, b => bust(b, { skin: C.blue, hair: 'long', hairc: C.green, crown: 'reeds', beard: 'false', jowl: 7 })); a.at(0, 52, .9, 0, b => P.waves(b, { n: 2 })); }],
    mirror: ['violet:0', a => { a.at(-20, 16, .6, 0, b => bust(b, { skin: C.woman, hair: 'long', crown: 'house', wear: 'dress', wearc: C.red })); a.c.save(); a.c.globalAlpha = .6; a.at(20, 16, .6, 0, b => bust(b, { skin: C.lilac, hair: 'long', crown: 'house', wear: 'dress', wearc: C.wine }), true); a.c.restore(); }],
    fifteen: ['night:0', a => { a.at(0, -18, 1.2, 0, b => P.moon(b, { full: 1 })); a.at(0, 20, .78, 0, b => bust(b, { hair: 'sidelock', crown: 'moon', beard: 'false', wear: 'wraps' })); }],
    twentyone: ['lime:0', a => { a.at(-4, 18, .8, 0, b => bust(b, { skin: C.woman, hair: 'long', wear: 'leopard' })); a.at(30, 8, .5, 10, b => P.palette(b)); a.at(-6, -44, .3, 0, b => P.star(b)); }],
    pyramid: ['sky:24', a => {
      a.at(-24, -37, .45, 0, b => P.sun(b, { rays: 1 }));
      a.at(8, 6, .67, 0, b => bust(b, { skin: C.green, hair: 'none', crown: 'blue', wear: 'wraps', beard: 'false' }));
      a.at(-12, 26, .83, 0, b => P.pyramid(b));
      a.at(26, 40, .5, 0, b => P.pyramid(b));
    }],
    challenge: ['wine:0', a => { a.at(-20, 14, .6, 0, b => bust(b, { beast: 'falcon', crown: 'double' })); a.at(22, 14, .6, 0, b => bust(b, { beast: 'set', hairc: C.ink }), true); }],
  },
  lie: {
    truth: ['lime:0', a => { a.at(-6, 18, .84, 0, b => bust(b, { hair: 'bob', beard: 'false', crown: 'feather' }, { mouth: 'talk' })); }],
    twin: ['sand:0', a => { a.at(-18, 4, .56, 0, b => B.vulture(b)); a.at(22, 6, .66, 0, b => B.cobra(b, { disc: 1 })); }],
    whole: ['green:0', a => a.at(0, 14, .88, 0, b => bust(b, { skin: C.green, hair: 'none', crownc: C.lapis, crown: 'hood', beard: 'false', wear: 'wraps' }, { mouth: 'talk' }))],
    half: ['wine:0', a => { a.at(0, 10, .84, 0, b => bust(b, { beast: 'lioness', hairc: C.wine })); a.at(-30, 42, .34, 0, b => P.cup(b)); a.at(32, 42, .34, 0, b => P.blade(b)); }],
    white: ['turq:0', a => { a.at(0, 14, .84, 0, b => bust(b, { hair: 'wrap', wear: 'robe', beard: 'false' })); a.at(34, 34, .32, 0, b => P.bandage(b)); }],
    bold: ['red:0', a => a.at(0, 22, .8, 0, b => bust(b, { beast: 'falcon', crown: 'plumes', hairc: C.ink }, { mouth: 'talk' }))],
    whopper: ['gold:0', a => { a.at(0, 34, 1, 0, b => figure(b, { pose: 'praise', head: { hair: 'long', beard: 'false' }, cloth: C.lapis })); for (const x of [-34, 34]) a.at(x, 0, .9, 0, b => P.papyrus(b, { n: 1 })); }],
    catch: ['rose:0', a => { a.at(0, 14, .88, 0, b => bust(b, { beast: 'cat', c: C.ochre, hairc: C.ink }, { mouth: 'gape' })); }],
    bait: ['blue:0', a => { a.at(0, 20, .8, 0, b => bust(b, { skin: C.woman, hair: 'long', wear: 'dress', wearc: C.turq })); a.at(0, -36, .5, 0, b => B.fish(b)); }],
    web: ['violet:0', a => { a.at(0, -6, .9, 0, b => P.web(b)); a.at(0, 20, .76, 0, b => bust(b, { skin: C.woman, hair: 'long', crown: 'red', wear: 'dress' })); }],
    proof: ['sky:0', a => { a.at(0, 18, .84, 0, b => bust(b, { hair: 'curls', beard: 'false', old: 1 })); a.at(0, -40, .4, 0, b => P.wedjat(b)); }],
    lastword: ['dusk:0', a => { a.at(0, 18, .82, 0, b => bust(b, { hair: 'sidelock', crown: 'atef', beard: 'false' }, { mouth: 'gape' })); a.at(-32, 40, .5, -20, b => B.cobra(b, {})); a.at(34, 40, .5, 20, b => B.cobra(b, {}), true); }],
  },
};
const SPELL_ART = {
  s_lapis: a => P.wedjat(a), s_carnelian: a => P.knot(a), s_malachite: a => P.djed(a), s_alabaster: a => P.canopic(a), s_basalt: a => P.obelisk(a), s_gold: a => P.mask(a), s_iron: a => P.blade(a), s_natron: a => P.bandage(a),
  s_rising: a => { P.sun(a, { rays: 1, r: 20 }); }, s_sinking: a => { a.at(0, -8, .8, 0, b => P.sun(b, { c: C.ochre })); a.at(0, 26, .9, 0, b => P.waves(b, { n: 3 })); }, s_becoming: a => { a.at(-20, 0, .56, 0, b => B.frog(b)); a.at(22, 0, .56, 0, b => B.falcon(b)); }, s_forgetting: a => P.cloud(a),
  s_south: a => a.p(SUIT.H, C.red, 1.2), s_east: a => a.p(SUIT.D, C.carnelian, 1.2), s_north: a => a.p(SUIT.S, C.ink, 1.2), s_west: a => a.p(SUIT.C, C.green, 1.2),
  s_names: a => { ['ibis', 'jackal'].forEach((k, i) => a.at(-22 + i * 44, 8, .52, 0, b => head(b, { beast: k }), i === 1)); }, s_voices: a => { a.at(-20, 0, .56, 0, b => P.lips(b)); a.at(20, 14, .56, 0, b => P.lips(b)); }, s_purse: a => P.sack(a, { mark: b => P.coins(b, { n: 3 }) }), s_market: a => P.scales(a, { l: b => P.loaf(b), r: b => P.coins(b, { n: 3 }) }),
  s_company: a => a.at(0, 6, .9, 0, b => B.baboon(b)), s_again: a => { a.at(0, 0, .8, 0, b => B.coil(b, { c: C.turq })); }, s_shine: a => a.at(0, 0, .8, 0, b => { P.mirror(b); }),
  s_tide: a => {
    a.at(0, -19, .75, 0, b => P.boat(b, { cabin: 1 }));
    a.at(0, 26, .86, 0, b => P.waves(b, { n: 3 }));
  },
  s_silt: a => {
    for (let i = -1; i <= 1; i++) a.at(i * 20, 6 * Math.abs(i) - 8, .65, i * 20, b => P.card(b, { s: 'D' }));
    a.at(0, 40, .88, 0, b => P.waves(b, { n: 2 }));
  },
  s_lullaby: a => { P.harp(a); a.at(29, 14, .5, 0, b => P.moon(b)); },
  s_dusk: a => { a.at(0, -12, .83, 0, b => P.sun(b, { rays: 1 })); a.at(0, 18, .74, 0, b => P.pyramid(b)); },
  s_sun: a => P.sun(a, { hands: 1 }), s_hour: a => P.clock(a), s_twice: a => P.ankh(a), s_mouth: a => { P.lips(a); a.at(18, -26, .5, 40, b => P.hoe(b)); }, s_hearts: a => P.heartjar(a), s_away: a => P.boat(a, { mast: 1 }),
};
const CURSE_ART = {
  c_thin: a => { a.at(0, 0, .9, 0, b => P.heartjar(b)); a.l('4,18 6,34 0,46', 3, C.red); }, c_jewels: a => P.necklace(a), c_twin: a => { a.at(-18, 0, .7, 0, b => P.mask(b)); a.at(20, 0, .7, 0, b => P.mask(b, { c: C.stone })); }, c_oneface: a => P.mask(a, { c: C.dead }), c_onesuit: a => { a.p(SUIT.S, C.ink, 1.2); a.at(0, 4, .34, 0, b => b.p(SUIT.H, C.red, 0)); },
  c_grave: a => P.mummy(a), c_ennead: a => { for (let i = 0; i < 9; i++) a.at(-28 + (i % 3) * 28, -28 + Math.floor(i / 3) * 28, .26, 0, b => P.star(b)); }, c_soul: a => { a.at(0, 0, .94, 0, b => B.vulture(b)); }, c_guest: a => a.at(0, 6, .9, 0, b => head(b, { beast: 'serpent', hair: 'none' }, { mouth: 'gape' })), c_crypt: a => P.gate(a, { open: 1 }), c_ink: a => P.ink(a), c_royal: a => { a.at(0, 14, .8, 0, b => head(b, { hair: 'nemes', beard: 'false', skin: C.dead }, { eye: .1 })); },
};
const AMULET_ART = {
  lotus: a => P.lotus(a, { c: C.gold }),
  reed: a => P.papyrus(a),
  drum: a => P.drum(a),
  shell: a => {
    a.s('-9,36 -40,-12 -34,-28 -14,-40 10,-40 38,-22 40,-10 9,36', C.turq);
    for (let i = -2; i <= 2; i++) a.l((i * 3) + ',32 ' + (i * 14) + ',' + (-38 + 6 * Math.abs(i)), 2, C.lapis);
    a.e(0, 35, 15, 6, C.gold);
  },
  torch: a => { a.r(-5, 0, 10, 45, C.brick); P.flame(a, { y: -16, s: .75 }); a.r(-16, 8, 32, 8, C.gold); },
  loop: a => P.ankh(a), scales: a => P.scales(a), scarab: (a, g) => B.scarab(a, { wings: g }), case: a => P.scroll(a), djed: a => P.djed(a), knot: a => P.knot(a), plume: a => P.feather(a, { c: C.turq }), eye: a => P.wedjat(a), falcon: a => B.falcon(a), cobra: a => B.cobra(a), cat: a => B.cat(a), ear: a => P.ear(a, { c: C.turq }) };
const portraitOf = { lie: critter, cheat: cowboy, slap: pharaoh };
const mounts = {
  lie: ['#6f2735', '#ffdfa1'], cheat: ['#40271e', '#ffcd76'], slap: ['#103e50', '#ffe09a']
};

// The card art also appears as a thumbnail. Keep the familiar name large,
// give longer titles a second line and reserve a high-contrast strip for both.
function signature(x, name, mode, rarity) {
  const [ink, trim] = rarity === 'L' ? ['#31213c', '#ffdc75'] : mounts[mode];
  x.save();
  x.fillStyle = ink; x.strokeStyle = trim; x.lineWidth = .9;
  x.beginPath();
  if (mode === 'cheat') {
    x.moveTo(4,115); x.lineTo(12,110); x.lineTo(88,110); x.lineTo(96,115);
    x.lineTo(96,131); x.lineTo(89,136); x.lineTo(11,136); x.lineTo(4,131); x.closePath();
  } else x.roundRect(4,110,92,26,mode === 'lie' ? 9 : 2);
  x.fill(); x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '900 11px Lintel, serif';
  const width = s => x.measureText(s).width;
  const lines = [name], words = name.split(' ');
  if (width(name) > 91 && words.length > 1) {
    let best = Infinity;
    for (let i = 1; i < words.length; i++) {
      const top = words.slice(0,i).join(' '), sub = words.slice(i).join(' ');
      const cost = Math.max(width(top), width(sub)*.82) + (/ the$| of$| at$/.test(top) ? 48 : 0)
        - (top.endsWith(',') || sub.startsWith('the ') ? 18 : 0);
      if (cost < best) { best = cost; lines[0] = top; lines[1] = sub; }
    }
  }
  const two = lines.length > 1;
  x.fillStyle = '#fff4d8';
  if (!two && width(name) < 67) {
    for (const xx of [12,88]) {
      x.save(); x.translate(xx,123); x.rotate(Math.PI/4); x.fillStyle=trim; x.fillRect(-1.6,-1.6,3.2,3.2); x.restore();
    }
  }
  x.fillText(lines[0],50,two ? 118.5 : 123.5,83);
  if (two) {
    x.fillStyle = trim; x.font = '900 8.8px Lintel, serif';
    x.fillText(lines[1],50,129.2,83);
  }
  x.restore();
}

function drawCharacter(x, px, o) {
  const r = o.r || 'C', game = o.game || 'slap', [dark, light] = RARE[r];
  base(x,px,dark,o.id);
  mural(x,W,H,px,'cast/'+game+'/'+o.id, a => {
    a.c.save(); a.c.beginPath(); a.c.roundRect(3,3,94,134,6); a.c.clip();
    a.c.translate(50,70);
    portraitOf[game](a,o);
    a.c.restore();
  }, { wear:.27, grain:.46 });
  signature(x, o.name || cast[game].names[o.id] || '', game, r);
  edge(x,dark,2.8,1.45); edge(x,light,1.05,3.1);
}

const drawers = {
  face: (x, px, o) => drawFace(x, px, o, o.four),
  back: (x, px, o) => drawBack(x, px, o.game==='cheat'?'west-'+o.id:o.id),
  joker: drawCharacter,
  god: (x, px, o) => { const g = GOD_LOOK[o.game][o.combo]; frame(x, px, ['#24449c', '#e3b04b'], a => { paint(a, [g[0]]); g[1](a); }, 'g' + o.combo); },
  spell: (x, px, o) => { frame(x, px, ['#8a5a24', '#f0dcab'], a => { a.r(-60, -80, 120, 160, '#ecdcb0', 0); for (let i = 0; i < 24; i++) a.l(`-50,${-70 + i * 6} 50,${-69 + i * 6}`, .4, '#d3bd86'); for (const y of [-46, 48]) for (let i = 0; i < 8; i++) a.r(-38 + i * 10, y, 5, 7, i % 3 ? C.ink : C.red, 0); a.at(0, 2, .74, 0, b => (SPELL_ART[o.id] || P.scroll)(b)); }, o.id); },
  curse: (x, px, o) => { frame(x, px, ['#1a1420', '#a03a5a'], a => { a.r(-60, -80, 120, 160, '#3a2440', 0); a.at(0, 0, 1, 0, b => { for (let i = 0; i < 12; i++) b.at(0, 0, 1, i * 30, c => c.s('-2,0! -10,-110! 10,-110! 2,0!', '#4b2d50', 0)); }); a.at(0, 2, .78, 0, b => (CURSE_ART[o.id] || P.ink)(b)); }, o.id); },
  amulet: (x, px, o) => { const g = o.id.endsWith('2'); frame(x, px, g ? ['#9a6a12', '#ffe08a'] : ['#6d2442', '#dd8d74'], a => { a.r(-60, -80, 120, 160, g ? '#6d2442' : '#a5566c', 0); a.l('-44,-62 -20,-40 0,-34 20,-40 44,-62', 2.4, C.gold); a.o(0, 6, 40, g ? C.gold : C.bone); a.at(0, 6, .56, 0, b => AMULET_ART[o.id.slice(0, -1)](b, g)); }, o.id); },
  jar: (x, px, o) => drawGoods(frame, x, px, o),
  mark: (x, px, o) => drawMarkChoice(frame, x, px, o),
  combo: (x, px, o) => { const E = { double: '7S 7H', ten: '6D 4C', sandwich: '7S 2H 7D', topbottom: '9C 9H', marriage: 'KH QS', sixnine: '6S 9D', run: '4S 5H 6D', triple: '8S 8H 8D', four: '5S 5H 5D 5C', flush: '3H 9H KH', mirror: '4S 7H 7C 4D', fifteen: '8S 7H', twentyone: '9S 7H 5D', pyramid: '2S 7H 5D' }[o.id] || 'AS AH';
    frame(x, px, ['#2b7d78', '#a5d6c8'], a => { a.r(-60, -80, 120, 160, '#55b8aa', 0); for (let i = 0; i < 12; i++) a.at(0, 0, 1, i * 30, c => c.s('-2,0! -12,-120! 12,-120! 2,0!', '#63c4b6', 0)); const L = E.split(' '), n = L.length, w = n > 3 ? 38 : 44; L.forEach((t, i) => { const r = { A: 1, J: 11, Q: 12, K: 13 }[t.slice(0, -1)] || +t.slice(0, -1), c = render('face', { rank: r, suit: t.slice(-1) }, Math.round(w * px * 1.4)); a.c.save(); a.c.translate((i - (n - 1) / 2) * (n > 3 ? 15 : 20), Math.abs(i - (n - 1) / 2) * 5 - 2); a.c.rotate((i - (n - 1) / 2) * .16); a.c.drawImage(c, -w / 2, -w * .7, w, w * 1.4); a.c.restore(); }); }, 'combo' + o.id); },
};
// Render any card to a canvas `w` pixels wide.
export function render(kind, o, w) { const px = w / W, c = canvas(W * px, H * px), x = c.getContext('2d'); x.scale(px, px);
  if (o.game === 'cheat' && ['god','spell','curse','amulet'].includes(kind)) {
    const colors = {god:['#603425','#eab957'],spell:['#295e59','#7fe2ce'],curse:['#511e31','#e78070'],amulet:['#8e4a25','#ffc766']};
    frame(x,px,colors[kind],a=>westernGood(a,kind,o),o.id);
  } else if (o.game === 'lie' && ['god', 'spell', 'curse', 'amulet'].includes(kind)) {
    const colors = { god: ['#26576c','#ffcf50'], spell: ['#307251','#ffdfa3'], curse: ['#552347','#e07874'], amulet: ['#8e4a25','#ffc766'] };
    frame(x, px, colors[kind], a => farmGood(a, kind, o), o.id);
  } else drawers[kind](x, px, o);
  return c; }
