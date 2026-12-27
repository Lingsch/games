import { westHall } from './west.js';
// The card hall past the western horizon: the picture behind the menus.
import { C, mural, canvas, rng, shade } from './kit.js';
import { B } from './beasts.js';
import { P } from './props.js';
import { farmHall, farmSwitch } from './farm.js';

const PAL = {
  slap: { back: '#1d2f6b', back2: '#101a3f', wall: '#c4793f', wall2: '#8a4526', floor: '#5b2c1c', floor2: '#7a3d26', glow: '#ffb35a', trim: C.lapis, dark: '#140f18' },
};
export function drawHall(w, h, px, mode, o = {}) {
  if (mode === 'cheat') return westHall(w,h,px);
  if (mode === 'lie') return farmHall(w, h, px);
  const p = PAL[mode], c = canvas(w * px, h * px), x = c.getContext('2d'); x.scale(px, px); x.fillStyle = p.back2; x.fillRect(0, 0, w, h);
  const wide = w > h * 1.05, cx = w / 2, hz = h * (wide ? .56 : .5), dw = Math.min(w * .3, h * .24), u = Math.min(w, h * .62) / 100; // hz: where the floor meets the back wall
  mural(x, w, h, px, 'hall' + mode, a => {
    a.r(0, 0, w, hz, p.back, 0); for (let i = 0; i < 90; i++) { const r = rng('st' + i), X = r() * w, Y = r() * hz * .8; a.at(X, Y, .02 + r() * .05, 0, b => P.star(b, { lw: 0, c: '#e9c874' })); }
    a.s(`0,${hz}! ${w},${hz}! ${w},${h}! 0,${h}!`, p.floor, 0); for (let i = -14; i <= 14; i++) a.l(`${cx + i * dw * .22},${hz} ${cx + i * w * .28},${h}`, 1, p.floor2); for (let k = 1; k < 9; k++) { const y = hz + (h - hz) * (k / 9) ** 1.8; a.l(`0,${y} ${w},${y}`, 1, p.floor2); }
    // the door at the far end, and what waits in it
    a.r(cx - dw * .8, hz - dw * 1.75, dw * 1.6, dw * 1.75, p.wall2, 1.6); a.r(cx - dw * .92, hz - dw * 1.98, dw * 1.84, dw * .26, p.trim, 1.4); for (let i = 0; i < 11; i++) a.r(cx - dw * .88 + i * dw * .165, hz - dw * 1.95, dw * .08, dw * .2, i % 2 ? C.gold : C.red, 0); a.r(cx - dw * .5, hz - dw * 1.5, dw, dw * 1.5, p.glow, 1.4);
    for (let i = 0; i < 9; i++) a.at(cx, hz - dw * .5, 1, -80 + i * 20, b => b.s(`-2,0! ${-dw * .09},${-dw * .62}! ${dw * .09},${-dw * .62}! 2,0!`, 'rgba(255,246,210,.35)', 0)); a.at(cx, hz - dw * .46, dw * .0098, 0, b => P.scales(b, { tilt: -9, l: q => P.heartjar(q), r: q => P.feather(q) }));
    // columns marching in from both sides
    const n = wide ? 4 : 3; for (let k = 0; k < n; k++) for (const f of [-1, 1]) { const t = k / (n - 1), s = 1 - (1 - t) ** 1.0 * .66, X = cx + f * (dw * 1.05 + (w * .5 - dw * .72) * t ** 1.25), foot = hz + (h * (wide ? .32 : .2)) * t ** 1.6, H = foot + 40, W = dw * .36 * s * (wide ? 1.15 : 1);
      a.r(X - W / 2, -20, W, H, shade(p.wall, -.3 + t * .3), 1.6); a.r(X - W * .72, foot - W * .24, W * 1.44, W * .3, shade(p.wall2, -.1), 1.4); const cap = Math.max(-10, foot - h * (.62 + .3 * t)); a.s(`${X - W / 2},${cap + W * .9}! ${X - W * .95},${cap}! ${X + W * .95},${cap}! ${X + W / 2},${cap + W * .9}!`, C.green, 1.5); for (let i = -2; i <= 2; i++) a.l(`${X + i * W * .2},${cap + W * .86} ${X + i * W * .38},${cap + 2}`, .8, C.leaf);
      for (let r = 0; r < 4; r++) { const y = cap + W * 1.05 + r * (foot - cap - W * 1.3) / 4, q = (foot - cap - W * 1.3) / 4; if (q < 8) break; a.r(X - W / 2, y, W, Math.max(3, q * .1), [C.red, p.trim, C.gold, C.red][r], .8); if (t > .4 && r) a.at(X, y + q * .56, Math.min(W * .7, q * .72) / 100, 0, b => { [b2 => B.ibis(b2), b2 => P.ankh(b2, { c: C.lapis }), b2 => B.falcon(b2), b2 => P.wedjat(b2), b2 => B.jackal(b2), b2 => P.djed(b2)][(k * 2 + r + (f > 0 ? 1 : 0)) % 6](b); }, f > 0); } }
    // fires
    for (const f of [-1, 1]) a.at(cx + f * dw * 1.35, hz + dw * .1, dw * .0056, 0, b => P.brazier(b));
    // the table
    if (!o.noTable) { const ty = h * (wide ? .84 : .8), tw = Math.min(w * (wide ? .52 : .96), h * .9), th = tw * .2; a.e(cx, ty + th * .34, tw / 2, th * .62, shade(p.wall2, -.45), 1.6); a.e(cx, ty, tw / 2, th * .62, '#8f3a22', 1.8); a.e(cx, ty, tw * .44, th * .5, null, 1.4, C.gold); }
  }, { wear: .22, grain: .7 });
  const g = x.createRadialGradient(cx, hz - dw * .5, dw * .2, cx, hz, Math.max(w, h) * .7); g.addColorStop(0, 'rgba(255,190,100,.42)'); g.addColorStop(.35, 'rgba(0,0,0,.06)'); g.addColorStop(1, 'rgba(5,3,8,.86)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const s = x.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(8,6,12,.62)'); s.addColorStop(.4, 'rgba(8,6,12,0)'); s.addColorStop(1, 'rgba(8,6,12,.5)'); x.fillStyle = s; x.fillRect(0, 0, w, h); return c;
}
// Mode tiles appear on the title screen and in an empty journal.
// A pair of sevens is a Double, a legal slap with the starting rules.
function doubleSevens(a) {
  for (const side of [-1, 1]) {
    a.at(side * 17, -10, 1, side * 15, b => {
      const red = side > 0, face = red ? C.red : C.ink;
      b.r(-21,-29,42,59,C.ink,1.4,null,4);
      b.r(-21,-32,42,59,C.white,1.4,null,4);
      b.r(-18,-29,36,53,null,.45,C.sand,2);
      b.p('M-15 -25 H-1 V-22 L-9 -7 H-14 L-6 -21 H-15Z', face, 0);
      b.at(8,-16,.15,0,q => P.suit(q,{s:red?'H':'S'}));
    });
  }
  // Broad enamel rim and the same wedjat used by the Egyptian cards.
  a.o(0,17.5,30,C.ink,1.35);
  a.o(0,15,30,C.gold,1.4);
  a.arc(0,15,27.5,193,341,1.7,C.goldhi);
  a.arc(0,15,27.5,14,166,1.7,C.golddk);
  a.o(0,15,25,C.lapis,1);
  a.o(0,15,22.6,null,.6,C.turq);
  a.at(-1,13,.414,0,b => {
    const lw=b.lw;
    b.lw=.96;
    P.wedjat(b,{c:C.ink});
    b.lw=.68;
    P.wedjat(b,{c:'#ffcd57'});
    b.o(2,-3,12.4,C.gold,1.25);
    b.o(2,-3,7.8,C.ink,0);
    b.o(5,-7,2.5,C.white,0);
    b.lw=lw;
  });
}

export function modeArt(w, h, px, mode) {
  if (mode === 'cheat') return westHall(w,h,px,true);
  if (mode === 'lie') return farmSwitch(w, h, px);
  const c = canvas(w * px, h * px), x = c.getContext('2d');
  x.scale(px, px);
  x.fillStyle = C.lapis;
  x.fillRect(0, 0, w, h);
  const k = Math.min(w / 111, h / 104);
  mural(x, w, h, px, 'm' + mode, a => {
    const sky = a.c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#122256');
    sky.addColorStop(.57,'#2761ac');
    sky.addColorStop(.86,'#ffa951');
    a.r(0,0,w,h,sky,0);
    const ray = Math.max(w,h);
    for (let i=0;i<16;i++) a.at(w/2,h*.65,1,i*22.5,b =>
      b.s(`0,0! -${ray*.1},-${ray}! ${ray*.1},-${ray}!`,'#8cc9ff23',0));
    // The desert extends past both edges even in landscape.
    a.r(0,h*.785,w,h*.215,C.ochre,0);
    a.at(w/2,h*.504,k,0,b => {
      for(const side of [-1,1]) b.at(40*side,9,1,0,q => {
        q.s('-23,21! 0,-8! 25,21!',C.goldhi,.9);
        q.s('0,-8! 25,21! 7,21!',C.brick,.9);
        q.s('-7,0! 0,-8! 7,0!',C.gold,.75);
      },side<0);
      for(const [x,y,s] of [[-45,-41,4.1],[38,-42,2.6],[49,-22,4],[-50,-15,2.4]]) {
        b.at(x,y,s,0,q=>q.s('0,-1.3! .3,-.3 1,0! .3,.3 0,1.3! -.3,.3 -1,0! -.3,-.3',C.goldhi,0));
      }
      const d=w/k;
      b.s(`-${d},41! -38,35 16,42 52,32 ${d},39! ${d},86! -${d},86!`, '#c3732a',0);
      b.s(`-${d},48! -40,47 -10,44 48,51 ${d},45! ${d},86! -${d},86!`, '#a24f26',0);
      doubleSevens(b);
    });
  }, { wear:.14 });
  return c;
}
