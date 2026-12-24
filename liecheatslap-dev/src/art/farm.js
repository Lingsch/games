// The county fair. Keep the same unlock IDs on both sides of the title screen.
import { Brush, canvas, C, mural, shade } from './kit.js';
import { P } from './props.js';

const boards = {
  limestone: ['Oak & Clover', '#30684f', '#a86935'], reed: ['Straw Mat', '#8a703a', '#ca9446'],
  ochre: ['Barn Red', '#914331', '#703925'], lapis: ['Denim', '#2b5480', '#b07743'],
  malachite: ['Pasture', '#557534', '#c39747'], papyrus: ['Burlap', '#a58051', '#704728'],
  river: ['Mill Pond', '#225a66', '#658884'], granite: ['Cast Iron', '#353039', '#66594f'],
  carnelian: ['Cider', '#a45125', '#6c2c17'], stars: ['Fireflies', '#242f55', '#816144'],
  temple: ['Plum Quilt', '#6b4260', '#af7646'], goldleaf: ['Harvest Gold', '#a57116', '#e5af54'],
};
const backs = {
  lotus: ['Checkered Cow', '#ad3834', 'cow'], eye: ['Blue Barn', '#28568a', 'barn'],
  scarab: ['Clover', '#15684f', 'clover'], reeds: ['Wheat', '#557036', 'wheat'],
  waves: ['Windmill', '#2c718f', 'mill'], feathers: ['Daisies', '#437444', 'flower'],
  pyramids: ['Hayloft', '#af792d', 'barn'], sun: ['Sunflower', '#ab4e26', 'flower'],
  moon: ['Moon Milk', '#453b78', 'cow'], cobra: ['Good Luck', '#204e3d', 'shoe'],
  night: ['Night Shift', '#172843', 'mill'], jackal: ['Black Angus', '#392f29', 'cow'],
  cat: ['Straw Bale', '#9d572c', 'wheat'], falcon: ['Bluebell', '#396c95', 'flower'],
  bees: ['Honey', '#a9660b', 'bee'], ankh: ['Ranch Hand', '#89365a', 'shoe'],
  djed: ['Dutch Blue', '#197977', 'mill'], crocodile: ['Lucky Charm', '#414978', 'clover'],
  ibis: ['Milkmaid', '#537d77', 'cow'], boat: ['Potting Shed', '#85483c', 'barn'],
  flames: ['Red Clover', '#92241e', 'clover'], lioness: ['Prize Mare', '#342e4f', 'shoe'],
  serpent: ['Orchard', '#1a574d', 'bee'], gold: ['Golden Calf', '#ab7621', 'cow'],
};
const original = id => String(id).replace(/^farm-/, '');
export const farmName = id => (boards[original(id)] || backs[original(id)])?.[0];

// Lines of the small illustrations scale with the subject, even inside a large mural.
function stamp(a, x, y, scale, angle, draw, flip = false) {
  a.at(x, y, scale, angle, b => draw(new Brush(b.c, 2)), flip);
}
const navy = '#252732', pink = '#f7a093', cream = '#fff5d6', rust = '#ae342c';
function holstein(a) {
  a.ink = '#251c20';
  for (const f of [false, true]) a.at(0, 0, 1, 0, b => {
    b.p('M15 -27Q32 -29 32 -41Q41 -23 21 -17Z', '#ffda87', 1.4);
    b.p('M19 -14Q31 -28 49 -18Q39 4 20 -7Z', navy, 1.3);
    b.p('M24 -12Q32 -20 43 -17Q33 -7 24 -12Z', pink, 0);
  }, f);
  a.p('M33 -10h5l3 6v8H30v-8Z', C.gold, 1);
  a.o(35.5, -5, 1.6, navy, 0);
  a.p('M-24 13C-33 -26 -17 -31 0 -31S33 -23 24 13Q26 38 0 39Q-26 36 -24 13Z', cream, 1.6);
  a.p('M-26 -10Q-26 -28 -12 -28Q-5 -24 -6 -14C-9 -9 -2 -4 -4 3S-24 14 -24 8Z', navy, 0);
  a.p('M26 -13Q15 -9 18 0L25 7Z', navy, 0);
  a.p('M-16 -23Q-20 -37 -5 -34L-10 -39Q1 -41 6 -34Q17 -36 16 -22Q12 -30 3 -25Q-1 -19 -10 -21L-5 -26Z', navy, 1.2);
  a.l('-13,-30 -10,-32 -7,-31', 1, '#615460');
  a.e(-13, -5, 6.1, 8.5, '#fffdf3', .8);
  a.e(-11, -4.5, 3.6, 5.9, navy, 0);
  a.o(-10, -7.5, 1.7, '#ffffff', 0);
  a.l('-20,-14 -16,-17 -10,-17', 1.2, cream);
  a.l('5,-7 11,-4 17,-8', 1.7); a.l('6,-14 13,-17 18,-15', 1.6);
  a.e(17, 3, 5, 2.5, pink, 0, null, -12);
  a.p('M-29 20Q-28 4 -13 6Q-3 9 11 6Q30 3 29 22Q27 35 0 35Q-30 35 -29 20Z', pink, 1.5);
  a.p('M-27 22Q2 39 27 20Q24 33 0 33Q-22 33 -27 22Z', '#d16e63', 0);
  a.l('-21,12 -17,10 -14,10', 1.3, '#ffe0b4');
  for (const f of [-1, 1]) a.e(f * 13, 17, 3, 4.5, '#6d3530', .4, null, f * 24);
  a.l('-3,26 6,27 16,24 20,21', 1.25);
}
function barn(a) {
  a.ink = '#412231';
  a.p('M-30 32V-8L-21 -29L4 -42L29 -29L39 -8V32Z', '#df4937', 1.3);
  a.p('M-30 -8L-45 -13V26L-30 32Z', '#922b2b', 1.1);
  for (let i = -26; i < 37; i += 6) a.r(i, -9, 1.6, 40, '#b6312b', 0);
  a.p('M-48 -13L-40 -32L-15 -45L5 -42L-21 -28L-29 -7Z', '#40525c', 1.2);
  a.p('M-36 -7L-24 -32L4 -46L33 -32L44 -7L39 -6L29 -28L4 -40L-20 -28L-30 -6Z', cream, 1.15);
  a.r(-5, -27, 18, 14, '#5c2e32', 1.35, cream); a.l('4,-26 4,-14', .94, cream);
  a.r(-15, -3, 38, 35, rust, 2.3, cream);
  for (const x of [-14, 4]) {
    a.l(x + ',0 ' + (x + 18) + ',28', 1.65, cream);
    a.l((x + 18) + ',0 ' + x + ',28', 1.65, cream);
  }
  a.l('4,-2 4,29', 1.6, cream);
  for (const x of [-29, 37]) a.r(x, -8, 2.6, 39, cream, 0);
  a.r(-31, -9, 72, 3.6, cream, 0);
}
function mill(a) {
  a.ink = '#392c27';
  a.p('M-19 45L-11 -8L0 -17L11 -8L19 45Z', '#dba060', 1.7);
  a.p('M-16 44L-9 -6H-3L-4 44Z', cream, 0);
  a.p('M-16 -9L0 -24L16 -9Z', rust, 1.35);
  a.r(-4, 27, 9, 18, navy, .8, null, 3);
  a.r(-15, 18, 30, 4, '#664436', .8);
  for (let i = 0; i < 4; i++) a.at(0, -9, 1, 26 + i * 90, b => {
    b.l('0,0 0,-36', 1.9);
    b.p('M0 -13L-10 -13L-12 -36H0Z', cream, 1.05);
    b.r(-11, -35, 10, 4, rust, 0); b.l('-10,-22 0,-22', .7, C.golddk);
  });
  a.o(0, -9, 5.6, C.gold, 1.6); a.o(0, -9, 1.8, navy, 0);
}
function flower(a, color = '#ffce46') {
  for (let i = 0; i < 12; i++) a.at(0, 0, 1, 30 * i, b => b.e(0, -25, 9, 18, color, 1.1));
  a.o(0, 0, 21, '#66362d', 1.2);
  for (let i = 0; i < 8; i++) a.o(13 * Math.cos(i * Math.PI / 4), 13 * Math.sin(i * Math.PI / 4), 2, '#d99842', 0);
}
function clover(a) {
  for (let i = 0; i < 4; i++) a.at(0, 0, 1, i * 90 + 45, b => {
    b.p('M0 0Q-34 -40 -10 -42Q-2 -42 0 -35Q10 -52 18 -37Q21 -27 0 0Z', '#64a647', 1.1);
    b.l('0,-4 0,-24', 1.6, '#cddd6c');
  });
  a.o(0, 0, 6, C.gold, .8);
}
function shoe(a) {
  const d = 'M-25 -37C-46 -8 -40 35 0 35S46 -8 25 -37';
  a.p(d, null, 11); a.p(d, null, 8.5, '#e8ad46'); a.p(d, null, 1.6, '#ffe9a2');
  for (const f of [-1, 1]) {
    for (const [x, y] of [[32, -20], [34, -4], [32, 11], [22, 27]]) a.o(x * f, y, 2.6, navy, 0);
    a.at(25 * f, -36, 1, -f * 30, b => b.r(-11, -5, 22, 10, C.gold, 1.2, null, 2));
  }
}
function bee(a) {
  a.e(12, -19, 14, 22, '#b9e2e1', 1.6, null, 28);
  a.e(-10, -20, 13, 20, cream, 1.6, null, -22);
  a.p('M-46 6L-35 2V11Z', navy);
  a.e(-4, 8, 32, 21, C.gold, 1.7);
  a.l('-19,-9 -24,7 -20,24', 4); a.l('0,-10 -4,8 0,26', 5);
  a.o(23, 4, 16, navy, 1.5); a.o(28, 1, 5, cream, 0);
  a.l('26,-10 30,-22 37,-23', 1.6); a.o(37, -23, 3, navy);
}
export function farmBack(id) {
  const [, color, art] = backs[original(id)] || backs.lotus;
  const hi = shade(color, .26), lo = shade(color, -.28), pattern = Object.keys(backs).indexOf(original(id)) % 3;
  return [color, a => {
    if (!pattern) {
      for (let y = 0; y < 140; y += 11) for (let x = 0; x < 100; x += 11) {
        const k = x / 11 % 2 + y / 11 % 2;
        a.r(x, y, 11, 11, [lo, color, hi][k], 0);
      }
    } else if (pattern === 1) {
      for (let i = -140; i < 140; i += 12) {
        a.l(i + ',0 ' + (i + 140) + ',140', 2.6, lo);
        a.l(i + ',0 ' + (i + 140) + ',140', .9, hi);
      }
    } else {
      for (let y = 7; y < 148; y += 16) for (let x = 10; x < 106; x += 16) {
        a.at(x, y, 1, 45, b => b.r(-5, -5, 10, 10, lo, .75, hi));
      }
    }
  }, a => {
    for (const flip of [0, 180]) a.at(50, 70, 1, flip, b => {
      b.p('M-24 -43Q-10 -43 0 -53Q10 -43 24 -43Q10 -44 0 -38Q-10 -44 -24 -43Z', C.goldhi, .8);
      for (const x of [-32, 32]) b.o(x, -52, 2.5, C.goldhi, .6);
    });
    a.o(50, 70, 36, C.gold, 1.4); a.o(50, 70, 32, art === 'cow' ? '#75bdb6' : cream, 1.2);
    const emblem = { cow: holstein, barn, mill, clover, shoe, bee, wheat: b => P.barley(b), flower: b => flower(b, original(id) === 'feathers' ? C.white : C.gold) }[art];
    stamp(a, 50, 70, art === 'wheat' ? .56 : .678, art === 'cow' ? -8 : 0, emblem);
  }];
}

function sizedCanvas(w, h, draw) {
  const px = Math.min(3, globalThis.devicePixelRatio || 1), c = canvas(w * px, h * px), x = c.getContext('2d');
  x.scale(c.width / 100, c.width / 100); draw(new Brush(x, 2.8));
  c.style.width = w + 'px'; c.style.height = h + 'px'; return c;
}
function rosette(a, color, locked = false) {
  const dark = shade(color, -.33), hi = shade(color, .34);
  for (const flip of [false, true]) a.at(0, 0, 1, 0, b => {
    b.p('M-27 13L-2 26L-17 65L-26 52L-42 55Z', color, 1.25);
    b.p('M-27 17L-6 28L-15 46L-36 42Z', dark, 0);
    b.l('-36,51 -27,27', 1.2, hi);
  }, flip);
  for (let i = 0; i < 12; i++) a.at(0, 0, 1, i * 30, b => {
    b.p('M-6 -19L-12 -35Q0 -49 12 -35L6 -19Z', color, 1.1);
    b.p('M-5 -24L-8 -35L-3 -38L0 -22Z', hi, 0);
  });
  a.o(0, 0, 29, locked ? '#8f826b' : '#f0af41', 1.3);
  a.o(0, 0, 24, locked ? '#514e48' : '#fff2bb', .8, dark);
}
export function farmRibbon(w, n, state) {
  const locked = state === 'locked';
  const color = locked ? '#574f49' : ['#fff8dc', '#5eab46', '#da6642', '#6a97b0', '#a8562a', '#78589f', '#f5b11c', '#ba223e'][n - 1];
  return sizedCanvas(w, w * 1.12, a => {
    a.at(50, 44, 1, 0, b => rosette(b, color, locked));
    if (!locked) {
      const c = a.c; c.fillStyle = navy; c.font = '900 44px Lintel, sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 50, 46);
    }
  });
}
export function farmVictory(w) {
  return sizedCanvas(w, w * .86, a => {
    for (const f of [0, 1]) {
      stamp(a, f ? 80 : 20, 44, .43, f ? 22 : -22, b => P.barley(b));
      stamp(a, f ? 87 : 13, 19, .19, 8, b => P.star(b));
      stamp(a, f ? 73 : 27, 9, .11, -12, b => P.star(b));
    }
    stamp(a, 50, 34, .755, 0, b => rosette(b, '#2e68c2'));
    stamp(a, 50, 34, .394, -8, holstein);
  });
}

// Picnic table, stitched linen and a hot-branded horseshoe.
function farmhouse(base, wood) {
  const thread = shade(base, .46), shadow = shade(base, -.37), edge = shade(wood, -.54);
  return { base, mote: shade(wood, .65), draw(a, w, h, r) {
    const size = Math.min(w, h), pad = Math.max(11, Math.min(28, size * .043));
    for (let y = 0; y < h; y += 83) {
      a.r(0, y, w, 83, shade(wood, (r() - .5) * .18), 1.3, edge);
      a.r(0, y + 2, w, 2, shade(wood, .17), 0);
      for (const x of [0, w - pad]) {
        for (let i = 0; i < 9; i++) a.e(x + r() * pad, y + r() * 83, r() * 19, .8, shade(wood, r() * .4 - .3), 0, null, 1);
        a.o(x + pad / 2, y + 12, 2.6, '#ad9371', .76, edge);
      }
    }
    const trim = (d, fill, stroke, lw) => a.r(d, d, w - d * 2, h - d * 2, fill, lw, stroke, 11);
    trim(pad, base, edge, 3);
    a.c.save(); a.c.globalAlpha = .22; a.c.beginPath(); a.c.roundRect(pad, pad, w - pad * 2, h - pad * 2, 11); a.c.clip();
    for (let x = 0; x < w; x += 56) a.r(x, 0, 28, h, shadow, 0);
    for (let y = 0; y < h; y += 56) a.r(0, y, w, 28, shadow, 0);
    a.c.restore();
    trim(pad + 3, null, thread, 1);
    a.c.save(); a.c.setLineDash([5, 5]); trim(pad + 10, null, thread, .8); a.c.restore();
    for (const x of [pad + 24, w - pad - 24]) for (const y of [pad + 24, h - pad - 24]) {
      stamp(a, x, y, .32, 0, b => flower(b));
    }
    a.c.save(); a.c.globalAlpha = .34;
    const x = w / 2, y = h / 2, radius = size * .312;
    a.o(x, y, radius, null, 1.6, thread);
    a.o(x, y, radius * .94, null, 2, shadow);
    a.c.setLineDash([4, 7]); a.o(x, y, radius * .86, null, 1, thread); a.c.setLineDash([]);
    for (const flip of [false, true]) a.at(x, y, radius / 100, 0, b => {
      b.p('M-22 -39C-49 -5 -27 37 0 37', null, radius * .095, shadow);
      b.p('M-22 -39C-49 -5 -27 37 0 37', null, radius * .065, thread);
      for (const [i, j] of [[-29, -23], [-32, -8], [-29, 10], [-22, 24], [-9, 34]]) b.o(i, j, 3, shadow, 0);
      b.l('-6,65 -48,44 -64,-4', 1.2, thread);
      for (let k = 0; k < 7; k++) b.at(0, 0, 1, 11 * k - 7, c => {
        c.e(-58, 12, 3.6, 8.5, thread, 0, null, 19);
        c.e(-68, 12, 3.6, 8.5, thread, 0, null, -41);
      });
    }, flip);
    a.c.restore();
  }};
}
export const farmBoards = Object.fromEntries(Object.entries(boards).map(([id, [, base, wood]]) => ['farm-' + id, farmhouse(base, wood)]));

function grade(x, h, stops) {
  const grad = x.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  return grad;
}
export function farmSwitch(w, h, px) {
  const c = canvas(w * px, h * px), x = c.getContext('2d'); x.scale(px, px);
  const s = Math.min(w / 142, h / 100), cx = w * .609, cy = h * .5;
  x.fillStyle = '#1f766b'; x.fillRect(0, 0, w, h);
  mural(x, w, h, px, 'bluff', a => {
    for (let i = 0; i < 16; i++) a.at(cx, cy, w + h, i * 22.5, b => b.p('M0 0L-.096 -1H.096Z', '#38917a', 0));
    a.o(cx, cy, 42 * s, '#ecb64f', 1.4); a.o(cx, cy, 39 * s, '#ffd379', 0);
    stamp(a, cx, cy, s, -8, b => {
      b.p('M-36 70V48Q-34 28 -13 24H10Q33 32 33 48V70Z', navy, 1.4);
      b.p('M-26 28L-6 53L32 28L23 17Z', rust, 1.5);
      b.l('-23,25 -5,46 25,27', 1.5, '#ffbf4f');
      holstein(b);
    });
    for (const [i, suit] of ['S', 'D', 'H'].entries()) {
      stamp(a, cx + (-52 + i * 11) * s, cy + (-16 - i * 2.5) * s, .41 * s, -33 + i * 21, b => {
        b.lw = 3.4; P.card(b, { s: suit });
        b.at(-18, -28, .14, 0, q => P.suit(q, { s: suit }));
      });
    }
    stamp(a, cx - 38 * s, cy + 4 * s, s, -12, b => b.p('M-8 19Q-21 -4 -9 -9L-1 -10L2 -5L4 -10Q19 -12 12 14Z', '#43322d', 1.4));
    for (const [l, t, q] of [[.09,.16,.18],[.91,.73,.14],[.83,.12,.12]]) stamp(a, w * l, h * t, s * q, 14, b => P.star(b, { c: cream }));
  }, { wear: .16, grain: .5 });
  x.fillStyle = grade(x, h, [[.56, 'rgba(9,25,20,0)'], [1, 'rgba(9,25,20,.58)']]); x.fillRect(0, 0, w, h);
  return c;
}

function fence(a, w, h) {
  const wide = w > h * 1.05, k = Math.min(w * .0055, h * .0034), y = h * (wide ? .77 : .56);
  for (const flip of [true, false]) a.at(flip ? w : 0, y, k, 0, b => {
    const fenceWidth = w * .39 / k, n = Math.max(3, Math.round(fenceWidth / 49)), d = fenceWidth / n;
    for (const j of [-10, 8]) {
      b.at(0, j, 1, 0, q => {
        const end = fenceWidth + 3;
        q.s('-4,0! ' + end + ',-11! ' + end + ',-7! -4,6!', '#ae6631', 1.2, '#442923');
        q.l('-4,1 ' + end + ',-10', 1.2, '#ffca6f');
      });
    }
    for (let i = 0; i <= n; i++) {
      stamp(b, i * d, -11 * i / n, 1 - .2 * i / n, (i % 3 - 1) * 4, q => {
        q.p('M-5 30V-20L0 -24L5 -20V30Z', '#89502b', 1.15);
        q.p('M-3 29V-19L1 -22V29Z', '#bf773e', 0);
        q.l('-4,-20 0,-23 4,-20', 1.15, '#f4cb83');
        for (const offset of [-7, 11]) q.o(0, offset, 1.25, '#452920', 0);
      });
    }
  }, flip);
}
function cloud(a) {
  a.p('M-55 0Q-51 -7 -36 -6Q-33 -15 -22 -13Q-15 -32 0 -26Q14 -25 17 -14Q32 -19 37 -7Q50 -8 55 -2L0 1Z', '#ffe5ae', 0);
  a.p('M-30 -4Q-20 -8 -12 -6Q-4 -14 8 -9Q19 -13 22 -8Q35 -9 37 -4Z', '#efb370', 0);
  a.r(-46, 5, 34, 2, '#ffe4a4', 0); a.r(-7, 4, 12, 2, '#ffe4a4', 0);
}
function tree(a) {
  a.p('M-4 0L-1 -17L-13 -26L0 -21V-42L2 -19L11 -27L3 -12L5 0Z', '#694027', 1.6);
  a.p('M-9 -20C-35 -11 -30 -44 -18 -43Q-16 -71 6 -60Q22 -65 18 -45Q30 -46 26 -27Q22 -12 9 -21Q-1 -13 -9 -20Z', '#315e3a', 1.8);
  a.p('M-25 -35Q-25 -46 -14 -43Q-13 -62 6 -59Q20 -58 15 -46Q9 -50 5 -42Q2 -46 -6 -40Q-10 -29 -25 -35Z', '#839a48', 0);
}
export function farmHall(w, h, px) {
  const c = canvas(w * px, h * px), x = c.getContext('2d'); x.scale(px, px);
  const wide = w > h * 1.05, horizon = wide ? .48 : .162, y = h * horizon;
  const k = Math.min(w * (wide ? .0025 : .00278), h * (wide ? .00335 : .0014));
  x.fillStyle = grade(x, h, [[0, '#32899a'], [horizon * .56, '#f7b468'], [horizon, '#ffe69b'], [1, '#295338']]);
  x.fillRect(0, 0, w, h);
  mural(x, w, h, px, 'west-pasture', a => {
    const sunX = w * (wide ? .71 : .76), sunY = y - 40 * k;
    for (let i = 0; i < 18; i++) a.at(sunX, sunY, w + h, i * 20, b => b.p('M0 0L-.07 -1H.07Z', '#fff8b927', 0));
    a.o(sunX, sunY, 39 * k, '#fff5af', 0);
    for (const [i, j, s] of [[.09,.33,.85], [.38,.73,.7], [.85,.16,1.1], [.99,.6,.82]]) stamp(a, i * w, j * y, k * s, 0, cloud);
    for (const [i, j, s] of [[.68,.42,1], [.72,.38,.7], [.75,.4,.58]]) stamp(a, i * w, j * y, k * s, -6, b => b.p('M-6 -2Q-1 -2 0 1Q2 -3 6 -3', null, 1, '#65423c'));
    // Distant foothills, rolling alfalfa, furrows and a lane to the fence.
    const patch = (d, color, ridge = false) => {
      a.c.save(); a.c.translate(0, y); a.c.scale(w / 100, h / (wide ? 100 : ridge ? 180 : 85));
      a.p(d, color, 0); a.c.restore();
    };
    patch('M0 -10L9 -8L16 -11L28 -5L37 -13L41 -10L54 -17L67 -9L71 -10L80 -7L92 -11L100 -15V7H0Z', '#887385', true);
    patch('M0 -9L24 0L37 -10L44 -5L67 -8L78 -4L100 -11V6H0Z', '#516a67', true);
    patch('M0 -3Q20 -9 54 -2T100 -5V78H0Z', '#899f47');
    patch('M0 -2Q20 4 42 1T100 -1V14H0Z', '#dba140');
    patch('M0 9Q24 -6 52 6Q78 14 100 4V76H0Z', '#6f8c3f');
    for (const [i, j, s] of [[.027,-3,1.1],[.248,-2,.6],[.284,-2,.45],[.345,0,.32],[.706,-3,.56],[.745,-3,.42],[.975,-1,.78],[1,-1,1.05]]) stamp(a, i * w, y + j * k, k * s, -4, tree);
    const bx = w * (wide ? .168 : .145), mx = w * (wide ? .844 : .852);
    a.e(bx, y, 58 * k, 4 * k, '#634c26', 0); a.e(mx, y, 35 * k, 3 * k, '#796529', 0);
    stamp(a, bx, y - 31 * k, k, 0, barn);
    stamp(a, mx, y - 38 * k, k * .86, 0, mill);
    const field = 'M0 8Q38 15 55 8T100 3V66H0Z';
    patch(field, '#c28a36');
    a.c.save(); a.c.translate(0, y); a.c.scale(w / 100, h / (wide ? 100 : 85));
    a.clip(new Path2D(field), b => {
      for (let i = -5; i < 9; i++) {
        const near = i * 20, far = 50 + i * 3;
        b.s(`${far},0! ${far + 1},0! ${near + 10},32! ${near},32!`, '#efbb54', 0);
      }
    });
    a.c.restore();
    patch('M0 19Q19 12 49 22T100 13V75H0Z', '#47703f');
    patch('M0 27Q30 34 52 28T100 23V78H0Z', '#2e5738');
    patch('M16 0Q55 9 37 14C24 19 29 21 43 25C59 30 67 41 28 76H88C87 45 65 29 49 24C35 19 32 18 43 14Q55 8 18 0Z', '#eabc68');
    fence(a, w, h);
    for (const flip of [false, true]) a.at(flip ? w : 0, h, 1, 0, b => {
      for (let i = 0; i < 14; i++) {
        const j = (i * 5.76 + (flip ? 2.6 : 0)) % 14, fx = i * w * .025, fy = -h * ((14 - i) / 55 + j * .004 + .06);
        b.e(fx, fy + h * .26, w * .064, h * .267, i % 3 ? '#1d4231' : '#305035', 0);
        if (i % 2) stamp(b, fx, fy, k * (.17 + j * .023), 0, q => flower(q, i % 4 === 1 ? '#ffbc33' : cream));
      }
    }, flip);
  }, { grain: .64, wear: .14 });
  x.fillStyle = grade(x, h, [[0, 'rgba(20,26,35,.22)'], [.25, 'rgba(20,26,35,.03)'], [.55, 'rgba(19,38,26,.18)'], [.81, 'rgba(10,24,24,.28)'], [1, 'rgba(9,18,20,.79)']]);
  x.fillRect(0, 0, w, h); return c;
}
