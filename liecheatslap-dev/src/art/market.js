// Brass seals identify the services each merchant can offer.
import { C, shade } from './kit.js';
import { P } from './props.js';
import { drawMark } from './marks.js';

const inks = {
  joker: '#ad352a', god: '#24499e', spell: '#347957',
  card: '#277982', curse: '#552c59', mark: '#9d4e1c',
};
const glint = (a, x, y, s) => a.at(x, y, s, 0, b =>
  b.p('M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9', C.white, 0));

function rays(a, ink) {
  a.r(-50, -72, 100, 144, shade(ink, -.24), 0);
  for (let n = 0; n < 15; n++) a.at(0, 0, 1, 24 * n, b => b.s('0,0! -8,-90! 8,-90!', ink, 0));
}

// A large, recognisable silhouette is more useful than writing at shop size.
function seal(a, kind, game, large, ink) {
  a.e(1, 2, 25, 25, '#482411', 0);
  a.o(0, 0, 25, large ? C.goldhi : C.gold, 1.1);
  a.o(0, 0, 21.5, kind === 'god' || kind === 'curse' ? ink : '#fff2cd', .8);
  if (kind === 'card') {
    for (const f of [-1, 1]) a.at(f * 6, 0, .32, f * 15, b => P.card(b, { s: f > 0 ? 'S' : 'H' }));
  } else if (kind === 'mark') {
    drawMark(a.c, game === 'lie' ? 'cow' : game === 'cheat' ? 'badge' : 'eye', 0, 0, 50);
  } else if (kind === 'joker') {
    a.p('M-10 7 Q-10 -5 -16 -4 C-12 -14 -3 -7 0 1 C3 -7 12 -14 16 -4 Q10 -5 10 7Z', C.red);
    a.p('M-5 7 Q-7 -6 0 -15 Q7 -6 5 7Z', C.lapis);
    a.p('M-11 6 Q0 3 11 6 V11 Q0 8 -11 11Z', C.gold);
    for (const [x, y] of [[0, -14], [-15, -3], [15, -3]]) a.o(x, y, 3, C.gold, .8);
  } else if (kind === 'god' && game === 'lie') {
    a.r(-11,-12,11,13,'#9edbe1',.85).r(-13,-14,15,3,C.red,.8,null,1);
    a.r(8,-10,2,10,C.ink,.7).r(-14,-3,30,11,'#e34a2a',1,null,2);
    a.l('2,0 13,0',1,C.goldhi);
    for (const [x,y,r] of [[-8,6,8],[10,9,5]]) a.o(x,y,r,C.black,.9,C.white).o(x,y,r*.56,C.goldhi,0);
  } else if (kind === 'god' && game === 'cheat') {
    a.r(-13,-15,26,30,C.bone,.95,null,2);
    a.l('-9,-11 9,-11',1.8,C.red).l('-8,11 8,11',1.4,C.ink);
    a.s('0,-9! 3,-3! 10,-2! 5,2! 6,9! 0,5! -6,9! -5,2! -10,-2! -3,-3!',C.gold,1);
  } else if (kind === 'god') {
    a.at(0, 0, .39, 0, b => P.ankh(b, { c: C.goldhi }));
    glint(a, 12, -10, .55); glint(a, -12, 10, .42);
  } else if (kind === 'spell') {
    a.p('M-5 -11 H5 V-5 C5 -2 13 -2 13 7 C13 19 -13 19 -13 7 C-13 -2 -5 -2 -5 -5Z', C.aqua);
    a.p('M-11 4 Q-5 1 1 4 Q7 6 11 4 C16 17 -16 17 -11 4Z', C.green, 0);
    a.r(-4, -16, 8, 6, C.ochre, 1, null, 1);
    a.r(-7, -12, 14, 4, C.sky, 1, null, 2);
    a.arc(0, 8, 8, 174, 225, 1.5, C.white); a.o(5, 8, 2, C.aqua, 0);
  } else {
    a.p('M-8 13 L-8 8 Q-16 5 -15 -4 C-14 -20 14 -20 15 -4 Q16 5 8 8 V13Z', C.bone);
    for (const f of [-1, 1]) {
      a.e(f * 6.5, -1, 4.2, 3.7, C.ink, 0, null, -24 * f);
      a.l(`${f * 3},10 ${f * 3},13`, .9);
    }
    a.s('0,2! 2,6! -2,6!', C.ink, 0);
  }
}

export function drawGoods(frame, x, px, o) {
  const large = o.id.endsWith('_big');
  const kind = o.id.replace('_big', ''), ink = inks[kind] || inks.card;
  frame(x, px, large ? ['#a57216', C.goldhi] : [ink, shade(ink, .6)], a => {
    rays(a, ink);
    a.at(0, 0, 1.65, 0, b => seal(b, kind, o.game, large, ink));
    if (large) {
      for (const [x, y, s] of [[-35, -44, 1], [33, -34, .75], [35, 41, 1], [-29, 49, .58]]) glint(a, x, y, s);
    }
  }, o.game + o.id);
}

export function drawMarkChoice(frame, x, px, o) {
  const ink = o.game === 'lie' ? '#7b365a' : '#205591';
  frame(x, px, [ink, C.goldhi], a => {
    rays(a, ink);
    for (const f of [-1, 1]) a.at(0, 0, 1, f * 90, b => {
      b.s('40,0! 48,-5! 56,0! 48,5!', C.goldhi);
      for (const y of [-17, 17]) b.o(45, y, 1.8, C.goldhi, 0);
    });
    drawMark(a.c, o.id, 0, 0, 82);
  }, o.game + o.id);
}
