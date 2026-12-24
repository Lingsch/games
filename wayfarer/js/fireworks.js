// Wayfarer: fireworks. On a fair night, from nine until half past, Halwick sets off Saltmarrow powder from Old Hobb's
// field north-east of the wall, and anyone near enough sees it (look up). The last few minutes are everything that is
// left. Ma Pruett and Old Hobb sell squibs to let off yourself: a rocket goes up and out ahead of you and opens over
// the grass. Each burst lights the ground for a moment, in its own colour.
import { G, S, X, TAU, dayOf, hourOf } from './core.js';
import { FX } from './atlas.js';
import { U } from './toon.js';
import * as R from './rules.js';

const COLS = [[1, .45, .35], [.45, .75, 1], [1, .88, .4], [.6, 1, .55], [.95, .55, 1], [1, 1, 1]];
const GOLD = [1, .78, .38];
export const SITE = { x: 62, z: -62 };      // Old Hobb's field, north-east of the wall
const rockets = []; let tShow = 0, flash = 0, fcol = COLS[5], fk = 1;
const add = o => G.fx && G.fx.add(o), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
export function launch(x, y, z, h = 26, col, o = {}) {
  const t = 1.3;      // seconds to the top, and it opens about h above where it started
  rockets.push({ x, y, z, vx: o.vx ?? rnd(-1.2, 1.2), vy: h / t + 3 * t, vz: o.vz ?? rnd(-1.2, 1.2), t, col: col || pick(COLS), big: h > 30, type: o.type || 'peony', cell: G.cell });
  X.sfx?.('whiz');
}
function burst(r) {
  const big = r.big, c2 = pick(COLS), cp = G.cam?.position; let n, mk;
  const zs = cp ? Math.min(2, Math.max(.7, Math.hypot(r.x - cp.x, r.y - cp.y, r.z - cp.z) / 55)) : 1;      // far bursts get fatter sparks, so they read
  if (r.type === 'willow') {      // gold, slow, and it hangs
    n = big ? 50 : 34;
    mk = () => { const u = Math.random() * 2 - 1, a = Math.random() * TAU, s = Math.sqrt(1 - u * u), k = (big ? 13 : 10) * rnd(.8, 1);
      return { vx: Math.cos(a) * s * k, vy: u * k + 2, vz: Math.sin(a) * s * k, life: rnd(2.6, 3.4), size: (big ? 1.15 : .9) * zs, frame: FX.glow, col: GOLD, grav: 2.4, drag: 1.9, fade: .25 }; };
  } else if (r.type === 'ring') {      // a hoop, tipped at some angle
    n = big ? 40 : 30; const tilt = rnd(.25, 1.25), ya = Math.random() * TAU, ca = Math.cos(ya), sa = Math.sin(ya); let i = 0;
    mk = () => { const a = i++ / n * TAU, cx = Math.cos(a), cy = Math.sin(a) * Math.cos(tilt), cz = Math.sin(a) * Math.sin(tilt), k = (big ? 15 : 11) * rnd(.95, 1);
      return { vx: (cx * ca - cz * sa) * k, vy: cy * k, vz: (cx * sa + cz * ca) * k, life: rnd(1.6, 2), size: (big ? 1.3 : 1) * zs, frame: FX.star, col: r.col, grav: 1.4, drag: 1.5, fade: .5, spin: rnd(-2, 2) }; };
  } else {      // the ordinary round sort, with a few of another colour mixed in
    n = big ? 56 : 38; let i = 0;
    mk = () => { const u = Math.random() * 2 - 1, a = Math.random() * TAU, s = Math.sqrt(1 - u * u), k = (big ? 16 : 12) * rnd(.8, 1); i++;
      return { vx: Math.cos(a) * s * k, vy: u * k, vz: Math.sin(a) * s * k, life: rnd(1.5, 2.1), size: (big ? 1.25 : 1) * zs, frame: i % 3 ? FX.glow : FX.star, col: i % 4 ? r.col : c2, grav: 2, drag: 1.4, fade: .45, spin: rnd(-3, 3) }; };
  }
  for (let j = 0; j < n; j++) add({ x: r.x, y: r.y, z: r.z, ...mk() });
  const fc = r.type === 'willow' ? GOLD : r.col;
  add({ x: r.x, y: r.y, z: r.z, life: .35, size: (big ? 8 : 5) * zs, grow: 10 * zs, frame: FX.glow, col: fc, fade: .05 });      // the flash
  add({ x: r.x, y: r.y, z: r.z, life: .3, size: 3 * zs, grow: 14 * zs, frame: FX.ring, col: r.col, fade: .1 });
  const p = G.player; flash = Math.min(1, flash + (big ? .7 : .5)); fcol = fc; fk = p ? Math.max(.25, 1 - Math.hypot(r.x - p.x, r.z - p.z) / 400) : 1;
  X.sfx?.('bang'); S.stats.fireworks = (S.stats.fireworks || 0) + 1;
}
X.squib = () => {
  const c = G.cell, p = G.player; if (!c?.outdoor) { X.toast?.('You cannot do that indoors.', 'warn'); return false; }
  if ((X.wetNow?.() || 0) > .4) { X.toast?.('The touch-paper is wet through.', 'warn'); return false; }
  R.removeItem('x_squibs', 1); const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  launch(p.x + fx * 1.5, p.y + 1, p.z + fz * 1.5, 16, null, { vx: fx * 14, vz: fz * 14, type: pick(['peony', 'peony', 'ring', 'willow']) });
  if (hourOf() > 7 && hourOf() < 19) X.toast?.('It goes up, and there is a bang. You can hardly see it in the daylight.'); return true;
};
function tick(dt) {
  for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; if (r.cell !== G.cell) { rockets.splice(i, 1); continue; }      // gone in doors: it goes off without you
    r.t -= dt; r.vy -= 6 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt;
    add({ x: r.x, y: r.y, z: r.z, vx: 0, vy: -.6, vz: 0, life: .4, size: .3, frame: FX.glow, col: [1, .85, .55], fade: .2 });      // the trail
    if (r.t <= 0) { rockets.splice(i, 1); burst(r); } }
  if (flash > 0) { flash = Math.max(0, flash - dt * 2.4); const h = hourOf();      // the ground lights up, briefly, in the burst's colour
    if (G.cell?.outdoor && (h > 19.5 || h < 5.5)) { const k = flash * flash * fk; U.uShade.value.r += fcol[0] * k * .3; U.uShade.value.g += fcol[1] * k * .3; U.uShade.value.b += fcol[2] * k * .3; U.uSunCol.value.r += fcol[0] * k * .2; U.uSunCol.value.g += fcol[1] * k * .2; U.uSunCol.value.b += fcol[2] * k * .2; } }
  const c = G.cell, p = G.player; if (!c || c.id !== 'vale' || !p || !S.world) return;
  const h = hourOf(); if (dayOf() % 7 !== 0 || h < 21 || h >= 21.5 || (X.wetNow?.() || 0) > .4 || Math.hypot(p.x, p.z) > 320) return;
  if (S.world.flags.showSeen !== dayOf()) { S.world.flags.showSeen = dayOf(); X.toast?.('There are fireworks over Halwick. Old Hobb is letting them off. He has sent all of the children back to the other side of the well.'); }
  const fin = h >= 21.43;      // the last few minutes: everything that is left
  tShow -= dt; if (tShow <= 0) { tShow = fin ? rnd(.25, .6) : rnd(.8, 1.9); const x = SITE.x + rnd(-7, 7), z = SITE.z + rnd(-7, 7);
    launch(x, c.hgt(x, z) + .5, z, fin ? rnd(40, 52) : rnd(32, 46), null, { type: fin ? 'peony' : pick(['peony', 'peony', 'willow', 'ring']) }); }
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.fwTest = { rockets: () => rockets.length, launch, site: SITE, flash: () => flash };
