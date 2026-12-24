// The upgrade seal takes the shape of a tractor on the farm. The binding,
// paper and timber change with the market, and gold trim denotes larger lots.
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
function seal(a, kind, farm, large, ink) {
  a.e(1, 2, 25, 25, '#482411', 0);
  a.o(0, 0, 25, large ? C.goldhi : C.gold, 1.1);
  a.o(0, 0, 21.5, kind === 'god' || kind === 'curse' ? ink : '#fff2cd', .8);
  if (kind === 'card') {
    for (const f of [-1, 1]) a.at(f * 6, 0, .32, f * 15, b => P.card(b, { s: f > 0 ? 'S' : 'H' }));
  } else if (kind === 'mark') {
    drawMark(a.c, farm ? 'cow' : 'eye', 0, 0, 50);
  } else if (kind === 'joker') {
    a.p('M-10 7 Q-10 -5 -16 -4 C-12 -14 -3 -7 0 1 C3 -7 12 -14 16 -4 Q10 -5 10 7Z', C.red);
    a.p('M-5 7 Q-7 -6 0 -15 Q7 -6 5 7Z', C.lapis);
    a.p('M-11 6 Q0 3 11 6 V11 Q0 8 -11 11Z', C.gold);
    for (const [x, y] of [[0, -14], [-15, -3], [15, -3]]) a.o(x, y, 3, C.gold, .8);
  } else if (kind === 'god' && farm) {
    a.r(-11,-12,11,13,'#9edbe1',.85).r(-13,-14,15,3,C.red,.8,null,1);
    a.r(8,-10,2,10,C.ink,.7).r(-14,-3,30,11,'#e34a2a',1,null,2);
    a.l('2,0 13,0',1,C.goldhi);
    for (const [x,y,r] of [[-8,6,8],[10,9,5]]) a.o(x,y,r,C.black,.9,C.white).o(x,y,r*.56,C.goldhi,0);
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

function papyrus(a, ink, large) {
  a.e(0, 54, 32, 4.5, shade(ink, -.5), 0);
  a.at(0, 0, .98, -6, b => {
    b.p('M-30 -43H30L28 -13L24 -10L28 -9L29 20L31 44H-31L-29 16L-26 12L-30 13L-28 -19Z', '#ffebb3', 1.3);
    b.p('M-29 -39H29L28 -29Q0 -35 -28 -26Z M-30 39L-29 28Q5 33 30 29V39Z', '#d7b075', 0);
    for (let y = -26; y < 32; y += 4) b.l(`-26,${y} 27,${y + 1}`, .35, '#e4c787');
    for (const f of [1, -1]) b.at(0, 0, 1, f < 0 ? 180 : 0, c => {
      // Horizontal rows of short painted signs edge the papyrus.
      c.l('-25,-32 24,-32', .6, C.brick);
      for (let i = 0; i < 7; i++) c.at(-22 + i * 7, -29, 1, 0, d => {
        if (i % 3 === 0) d.s('-2,2! 0,-2! 2,2!', ink, 0);
        else if (i % 3 === 1) d.l('-1,-1 0,2 2,0', .85, C.brick);
        else d.o(0, 0, 1.9, ink, 0);
      });
      // A curl opens to the right at one end and to the left at the other.
      c.r(-36, -52, 71, 17, '#d69849', 1.25, null, 6);
      c.r(-34, -51, 68, 11, C.goldhi, 0, null, 4);
      c.l('-31,-48 31,-48', 1.3, C.white);
      for (const x of [-26, 22]) {
        c.r(x, -52, large ? 7 : 4, 17, large ? C.gold : ink, .8);
        if (large) c.r(x + 2, -50, 3, 13, ink, 0);
      }
      c.e(34, -43.5, 5.5, 8.5, C.goldhi, 1.1);
      c.p('M30 -38 C36 -32 39 -47 34 -48 C30 -48 31 -40 34 -42', null, 1, C.mandk);
    });
    b.r(-29, -6, 58, 12, ink);
    if (large) b.r(-29, -3, 58, 6, C.gold, .7);
  });
}

function farmBox(a, ink, large) {
  a.e(0, 49, 39, 6, shade(ink, -.6), 0);
  a.p('M-40 -15L-25 -28H39V38L24 48H-40Z', '#562b19');
  a.p('M-41 -16L-26 -27H39V-21H-25L-41 -10Z', C.man);
  // Fresh produce and grain rise from behind the front slats.
  for (const [x, angle] of [[-21,-48], [-13,-24], [-5,10], [14,5], [20,48]]) {
    a.at(x, -13, 1, angle, b => {
      b.s('0,0! -8,-23 0,-37! 7,-22', angle < 0 ? C.reed : C.leaf);
      b.l('0,-3 -1,-15 0,-28', .7, '#265232');
    });
  }
  a.at(5, -26, .52, 12, b => { const lw = b.lw; b.lw = 1; P.barley(b); b.lw = lw; });
  a.at(-21, -24, 1, -15, b => {
    b.l('0,-5 3,-19', 2, C.mandk);
    b.s('1,-10 -8,-11 -13,-1 -7,9 3,9 10,5 12,-6 8,-10', C.carnelian, 1.1);
    b.arc(-2, -1, 7, 184, 246, 1.35, '#ffb586');
  });
  a.e(24, -23, 11, 9, '#e7951c');
  for (const f of [-1,1]) a.e(24 + f * 3, -23, 4, 9, C.gold, .62, C.rust);
  a.l('24,-30 26,-34', 1.6, C.green);
  // Receding side and staggered, sunlit edges of the planks.
  for (let i = 0; i < 3; i++) a.at(0, i * 20, 1, 0, b => {
    b.p('M24 -13L39 -24V-5L24 6Z', i === 1 ? C.mandk : '#99522b');
    b.r(-39, -13, 63, 19, i === 1 ? C.woman : '#c48040');
    b.l('-37,-11 23,-11', 1.3, C.pale);
    b.l('-36,2 -25,0 -18,2 13,1', .7, '#9c4f26');
  });
  for (const x of [-40, 18]) {
    a.r(x, -15, 8, 63, large ? C.gold : C.pale, 1);
    for (const y of [-8, 41]) a.o(x + 4, y, 1.7, large ? ink : C.mandk, .55);
  }
  a.p('M-41 -16H25L40 -27V-19L25 -8H-41Z', large ? C.gold : C.woman, 1.1);
  a.l('-39,-14 25,-14 38,-24', 1.2, C.goldhi);
  a.p('M-11 -16H1V49L-5 45L-11 49Z', ink, .8);
}

export function drawGoods(frame, x, px, o) {
  const farm = o.game === 'lie', large = o.id.endsWith('_big');
  const kind = o.id.replace('_big', ''), ink = inks[kind] || inks.card;
  frame(x, px, large ? ['#a57216', C.goldhi] : [ink, shade(ink, .6)], a => {
    rays(a, ink);
    if (farm) farmBox(a, ink, large);
    else papyrus(a, ink, large);
    a.at(farm ? -6 : 0, farm ? 17 : 0, 1, 0, b => seal(b, kind, farm, large, ink));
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
