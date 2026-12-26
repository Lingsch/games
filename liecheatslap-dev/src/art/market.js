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

// Shared by both sizes of service and their inspection sheets. Use simple
// faces rather than a specific recruit, since the choices are still hidden.
function recruit(a, game) {
  if (game === 'cheat') {
    // Wide rolled brim, brass concho and a knotted neckerchief.
    a.p('M-10 -5H10V5Q9 11 0 14Q-9 11 -10 5Z', C.pale, 1.35);
    for (const f of [-1, 1]) a.e(f*4.3, 2.2, 1.45, 2, C.ink, 0);
    a.p('M7 8Q14 5 17 10L11 11L13 15Q8 15 7 8Z', C.carnelian, 1.15);
    a.p('M-10 5Q0 9 10 5L8 11L0 18L-9 11Z', '#d73825', 1.35);
    a.l('-5,10 0,12 4,10', 1, C.rust);
    a.p('M-12 -3L-9 -13Q-8 -17 -3 -15Q0 -13 4 -15Q9 -17 10 -11L12 -3Z', '#9b5028', 1.35);
    a.l('-7,-10 -5,-13 -1,-12', 1, C.goldhi);
    a.p('M-11 -8Q0 -5 11 -8L12 -3H-12Z', C.night, .85);
    a.p('M-19 -7Q0 0 19 -7Q16 2 0 0Q-17 2 -19 -7Z', '#d88735', 1.35);
    a.p('M0 -9L3 -6L0 -3L-3 -6Z', C.goldhi, .85);
  } else if (game === 'lie') {
    // A piebald calf. Its ears and muzzle stay readable on a small seal.
    for (const f of [-1, 1]) a.at(0, 0, 1, 0, b => {
      b.p('M5 -10L12 -15Q14 -9 9 -6Z', C.goldhi, 1.15);
      b.p('M8 -8Q13 -11 19 -6Q17 1 9 -1Z', C.black, 1.15);
      b.p('M10 -6Q14 -8 17 -5Q14 -2 10 -3Z', '#f58e82', 0);
    }, f < 0);
    a.p('M-11 6V-4Q-11 -14 0 -14Q11 -14 11 -4V6Z', C.white, 1.4);
    a.p('M2 -14Q11 -13 11 -4Q7 3 3 -1Q0 -3 2 -7Z', C.black, 0);
    a.o(5.5, -2.5, 2.95, C.white, 0);
    for (const f of [-1, 1]) a.o(5.5*f, -2.5, 1.85, C.ink, 0);
    a.e(0, 8.5, 12.5, 7.5, '#f69784', 1.35);
    for (const f of [-1, 1]) a.e(5.5*f, 8, 1.65, 2.4, C.ink, 0, null, -25*f);
    a.p('M-3 12Q0 14 3 12', null, 1);
  } else {
    // Striped nemes, sun jewel and ceremonial beard.
    a.p('M-11 3L-17 -5Q-15 -16 0 -17Q15 -16 17 -5L11 3L15 12L6 15L0 9L-6 15L-15 12Z', C.lapis, 1.35);
    for (const f of [-1, 1]) a.at(0, 0, 1, 0, b => {
      b.p('M9 -10L13 -11L9 -8L15 -7L14 -5L9 -6M8 -3L13 -2L12 0L8 -1M7 4L11 3L12 5L7 6M7 9L13 7L14 10L7 12', C.gold, 0);
    }, f < 0);
    a.p('M-8 -7H8V2Q7 8 0 11Q-7 8 -8 2Z', '#f4bc58', 1.15);
    a.p('M-8 -2L-1 -1Q-5 3 -8 -2M8 -2L1 -1Q5 3 8 -2', C.ink, .6);
    a.p('M-3 5H3L0 7Z', C.brick, .55);
    a.p('M-3 9H3L2 18H-2Z', C.turq, 1.2);
    a.l('-2,13 2,13', .8);
    a.r(-10, -11, 20, 4, C.gold, 1, null, 1.6);
    a.o(0, -10, 3.5, C.red, 1).o(-.7, -11, 1.15, C.goldhi, 0);
  }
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
    recruit(a, game);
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
