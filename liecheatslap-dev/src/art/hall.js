// The card hall past the western horizon: the picture behind the menus.
import { C, Brush, mural, pave, canvas, rng, shade } from './kit.js';
import { B } from './beasts.js';
import { P } from './props.js';
import { figure, bust, head } from './people.js';

const PAL = {
  slap: { back: '#1d2f6b', back2: '#101a3f', wall: '#c4793f', wall2: '#8a4526', floor: '#5b2c1c', floor2: '#7a3d26', glow: '#ffb35a', trim: C.lapis, dark: '#140f18' },
  lie: { back: '#1c4a3d', back2: '#0d221d', wall: '#7c6a9c', wall2: '#473a68', floor: '#2b2342', floor2: '#3a3057', glow: '#bfe8a0', trim: C.green, dark: '#0f0d18' },
};
export function drawHall(w, h, px, mode, o = {}) {
  const p = PAL[mode], c = canvas(w * px, h * px), x = c.getContext('2d'); x.scale(px, px); x.fillStyle = p.back2; x.fillRect(0, 0, w, h);
  const wide = w > h * 1.05, cx = w / 2, hz = h * (wide ? .56 : .5), dw = Math.min(w * .3, h * .24), u = Math.min(w, h * .62) / 100; // hz: where the floor meets the back wall
  mural(x, w, h, px, 'hall' + mode, a => {
    a.r(0, 0, w, hz, p.back, 0); for (let i = 0; i < 90; i++) { const r = rng('st' + i), X = r() * w, Y = r() * hz * .8; a.at(X, Y, .02 + r() * .05, 0, b => P.star(b, { lw: 0, c: '#e9c874' })); }
    a.s(`0,${hz}! ${w},${hz}! ${w},${h}! 0,${h}!`, p.floor, 0); for (let i = -14; i <= 14; i++) a.l(`${cx + i * dw * .22},${hz} ${cx + i * w * .28},${h}`, 1, p.floor2); for (let k = 1; k < 9; k++) { const y = hz + (h - hz) * (k / 9) ** 1.8; a.l(`0,${y} ${w},${y}`, 1, p.floor2); }
    // the door at the far end, and what waits in it
    a.r(cx - dw * .8, hz - dw * 1.75, dw * 1.6, dw * 1.75, p.wall2, 1.6); a.r(cx - dw * .92, hz - dw * 1.98, dw * 1.84, dw * .26, p.trim, 1.4); for (let i = 0; i < 11; i++) a.r(cx - dw * .88 + i * dw * .165, hz - dw * 1.95, dw * .08, dw * .2, i % 2 ? C.gold : C.red, 0); a.r(cx - dw * .5, hz - dw * 1.5, dw, dw * 1.5, p.glow, 1.4);
    for (let i = 0; i < 9; i++) a.at(cx, hz - dw * .5, 1, -80 + i * 20, b => b.s(`-2,0! ${-dw * .09},${-dw * .62}! ${dw * .09},${-dw * .62}! 2,0!`, 'rgba(255,246,210,.35)', 0)); a.at(cx, hz - dw * .46, dw * .0098, 0, b => P.scales(b, { tilt: mode === 'slap' ? -9 : 9, l: q => P.heartjar(q), r: q => P.feather(q) }));
    // columns marching in from both sides
    const n = wide ? 4 : 3; for (let k = 0; k < n; k++) for (const f of [-1, 1]) { const t = k / (n - 1), s = 1 - (1 - t) ** 1.0 * .66, X = cx + f * (dw * 1.05 + (w * .5 - dw * .72) * t ** 1.25), foot = hz + (h * (wide ? .32 : .2)) * t ** 1.6, H = foot + 40, W = dw * .36 * s * (wide ? 1.15 : 1);
      a.r(X - W / 2, -20, W, H, shade(p.wall, -.3 + t * .3), 1.6); a.r(X - W * .72, foot - W * .24, W * 1.44, W * .3, shade(p.wall2, -.1), 1.4); const cap = Math.max(-10, foot - h * (.62 + .3 * t)); a.s(`${X - W / 2},${cap + W * .9}! ${X - W * .95},${cap}! ${X + W * .95},${cap}! ${X + W / 2},${cap + W * .9}!`, mode === 'slap' ? C.green : C.turq, 1.5); for (let i = -2; i <= 2; i++) a.l(`${X + i * W * .2},${cap + W * .86} ${X + i * W * .38},${cap + 2}`, .8, C.leaf);
      for (let r = 0; r < 4; r++) { const y = cap + W * 1.05 + r * (foot - cap - W * 1.3) / 4, q = (foot - cap - W * 1.3) / 4; if (q < 8) break; a.r(X - W / 2, y, W, Math.max(3, q * .1), [C.red, p.trim, C.gold, C.red][r], .8); if (t > .4 && r) a.at(X, y + q * .56, Math.min(W * .7, q * .72) / 100, 0, b => { [b2 => B.ibis(b2), b2 => P.ankh(b2, { c: C.lapis }), b2 => B.falcon(b2), b2 => P.wedjat(b2), b2 => B.jackal(b2), b2 => P.djed(b2)][(k * 2 + r + (f > 0 ? 1 : 0)) % 6](b); }, f > 0); } }
    // fires
    for (const f of [-1, 1]) a.at(cx + f * dw * 1.35, hz + dw * .1, dw * .0056, 0, b => P.brazier(b));
    // the table
    if (!o.noTable) { const ty = h * (wide ? .84 : .8), tw = Math.min(w * (wide ? .52 : .96), h * .9), th = tw * .2; a.e(cx, ty + th * .34, tw / 2, th * .62, shade(p.wall2, -.45), 1.6); a.e(cx, ty, tw / 2, th * .62, mode === 'slap' ? '#8f3a22' : '#23523f', 1.8); a.e(cx, ty, tw * .44, th * .5, null, 1.4, C.gold); }
  }, { wear: .22, grain: .7 });
  const g = x.createRadialGradient(cx, hz - dw * .5, dw * .2, cx, hz, Math.max(w, h) * .7); g.addColorStop(0, mode === 'slap' ? 'rgba(255,190,100,.42)' : 'rgba(190,240,170,.3)'); g.addColorStop(.35, 'rgba(0,0,0,.06)'); g.addColorStop(1, 'rgba(5,3,8,.86)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const s = x.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(8,6,12,.62)'); s.addColorStop(.4, 'rgba(8,6,12,0)'); s.addColorStop(1, 'rgba(8,6,12,.5)'); x.fillStyle = s; x.fillRect(0, 0, w, h); return c;
}
// Two pictures for the switch on the title
export function modeArt(w, h, px, mode) { const c = canvas(w * px, h * px), x = c.getContext('2d'); x.scale(px, px); const p = PAL[mode]; x.fillStyle = mode === 'slap' ? '#24449c' : '#1f6f55'; x.fillRect(0, 0, w, h); const k = Math.min(w / 120, h / 100);
  mural(x, w, h, px, 'm' + mode, a => { for (let i = 0; i < 16; i++) a.at(w / 2, h * .62, 1, i * 22.5, b => b.s(`-3,0! -${w * .12},-${h * 1.4}! ${w * .12},-${h * 1.4}! 3,0!`, mode === 'slap' ? '#2c52b4' : '#277f63', 0));
    if (mode === 'slap') { for (const [r, s, X] of [[7, 'S', -30], [7, 'H', -6]]) a.at(w / 2 + X * k * .8, h * .56, .7 * k, X / 3, b => P.card(b, { s })); a.at(w / 2 + 16 * k, h * .5, .92 * k, 24, b => P.hand(b)); }
    else { a.at(w / 2 - 4 * k, h * .62, .98 * k, 0, b => bust(b, { skin: C.woman, hair: 'long', crown: 'uraeus', earring: C.gold, wear: 'dress', wearc: C.violet }, { mouth: 'smile', look: 1 })); a.at(w / 2 + 40 * k, h * .74, .5 * k, 14, b => P.card(b, { back: C.violet })); a.at(w / 2 + 50 * k, h * .7, .5 * k, 30, b => P.card(b, { back: C.violet })); }
  }, { wear: .3 }); return c; }
