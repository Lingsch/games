// Wayfarer: the Varr throwing-stick. Old Tusk sells his, being too old to throw it and too proud to give it away. Throw
// it (pack or hotbar) and it goes out about twenty paces where you face, or at whatever you are locked on to, and comes
// back to you. On the way it cuts grass, breaks pots, knocks the wind out of anything it hits, brings down a bird on the
// wing, and brings back anything small and unowned that it passes over. A wall sends it back early.
import { G, S, X, on } from './core.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { cutGrass } from './world.js';
import { ITEMS } from './data.js';
import * as R from './rules.js';
import * as C from './combat.js';
import { smashPot, dropItem } from './game.js';
import { V } from './vfx.js';
import { propMesh } from './propart.js';

let st = null, mesh = null;
export function stickGeo(gb) {
  gb.box(.5, .05, .1, { p: [.2, 0, 0], col: [0x7a5230, 0x9a7048] }); gb.box(.46, .05, .1, { p: [-.04, 0, .19], r: [0, -1.25, 0], col: [0x7a5230, 0x9a7048] });
  gb.box(.08, .056, .11, { p: [.42, 0, 0], col: 0xb8483a }); gb.box(.08, .056, .11, { p: [.03, 0, .4], r: [0, -1.25, 0], col: 0xb8483a }); return gb;
}
X.throwVarr = () => {
  const p = G.player, c = G.cell; if (st || !R.itemCount('x_throwstick') || !c) return false;
  if (p.swim || p.ride || p.barrel || p.boat) { X.toast?.('Not from there.'); return false; }
  const t = G.lockOn && !G.lockOn.dead ? G.lockOn : null; let dx = Math.sin(p.yaw), dz = Math.cos(p.yaw), max = 20;
  if (t) { const L = Math.hypot(t.x - p.x, t.z - p.z) || 1; dx = (t.x - p.x) / L; dz = (t.z - p.z) / L; max = Math.min(22, L + 1.5); }
  const origins = R.takeItem('x_throwstick'); if (!mesh) { mesh = propMesh('g_stick', M.char) || stickGeo(new GB()).mesh(M.char); mesh.scale.setScalar(1.5); } c.group.add(mesh);
  st = { x: p.x + dx * .6, y: p.y + 1.25, z: p.z + dz * .6, dx, dz, out: true, d: 0, max, hit: new Set(), origins, carry: [], spin: 0, t: 0 };
  X.sfx?.('swing'); S.stats.throws = (S.stats.throws || 0) + 1; return true;
};
function take(o) { o.gone = true; if (o.mesh) o.mesh.visible = false; if (o.drop) { const i = S.world.drops.indexOf(o.drop); if (i >= 0) S.world.drops.splice(i, 1); } else S.world.taken[o.id] = 1; st.carry.push([o.item, o.n || 1, o.drop?.origins]); }
function catchIt(caught) {
  mesh?.parent?.remove(mesh); R.addItem('x_throwstick', 1, st.origins); for (const [id, n, marks] of st.carry) R.addItem(id, n, marks);
  const names = st.carry.map(([id, n]) => id === 'gold' ? `${n} coin` : ITEMS[id]?.name || id); st = null;
  if (names.length) X.toast?.(`It brings back ${names.join(', ')}.`, 'loot'); else if (caught) X.sfx?.('pick');
}
function tick(dt) {
  if (!st) return; const p = G.player, c = G.cell, sp = 19; st.t += dt; st.spin += dt * 24; let vx, vy = 0, vz;
  if (st.out) { vx = st.dx * sp; vz = st.dz * sp; st.d += sp * dt; if (st.d >= st.max) st.out = false; }
  else { const tx = p.x - st.x, ty = p.y + 1.2 - st.y, tz = p.z - st.z, L = Math.hypot(tx, ty, tz) || 1; if (L < 1 || st.t > 8) return catchIt(L < 1); vx = tx / L * sp * 1.1; vy = ty / L * sp * 1.1; vz = tz / L * sp * 1.1; }
  const ox = st.x, oz = st.z; st.x += vx * dt; st.y += vy * dt; st.z += vz * dt;
  if (st.out) { const q = { x: st.x, z: st.z }; if (c.col.resolve(q, .15, st.y) && Math.hypot(q.x - st.x, q.z - st.z) > .02) { st.x = ox; st.z = oz; st.out = false; X.sfx?.('block'); V.hit?.(st.x, st.y, st.z); } }      // a wall sends it back
  const gy = c.hgt(st.x, st.z); if (st.y < gy + .5) st.y = gy + .5;
  mesh.position.set(st.x, st.y, st.z); mesh.rotation.set(0, st.spin, 0); if (((st.t * 24) | 0) % 2 === 0) V.magic?.(st.x, st.y, st.z, [.95, .9, .75], 1, .16);      // a faint trail, so the eye can follow it
  if (c.outdoor) { const cut = cutGrass(st.x, st.z, .8); for (const [gx, gy, gz] of cut) { for (let k = 0; k < 3; k++) V.leaf?.(gx, gy + .45, gz, [.42, .78, .28]); if (Math.random() < .08) dropItem('gold', 1 + ((Math.random() * 3) | 0), gx, gz, true); } if (cut.length) S.stats.grass = (S.stats.grass || 0) + cut.length; }
  for (const o of c.pots || []) if (!o.gone && Math.hypot(o.x - st.x, o.z - st.z) < .8 && st.y - o.y < 1.6) smashPot(o);
  for (const e of G.ents) { if (e === p || e.dead || e.team === 'summon' || e.far || st.hit.has(e)) continue;
    if (Math.hypot(e.x - st.x, e.z - st.z) < (e.r || .5) + .45 && st.y > e.y - .2 && st.y < e.y + (e.h || 1.7) + .3) { st.hit.add(e); C.damage(p, e, 4 + R.sk('archery') * .06, { kb: .3 }); e.stun = Math.max(e.stun || 0, 1.3); V.hit?.(st.x, st.y, st.z); X.sfx?.('hit'); R.gain('archery', 2); st.out = false; } }
  if (X.birdStrike?.(st.x, st.y, st.z, .7)) st.out = false;
  for (const o of c.objs) { if (o.kind !== 'item' || o.gone || o.owner) continue; if (Math.hypot(o.x - st.x, o.z - st.z) < .9 && Math.abs((o.y || 0) + .6 - st.y) < 1.4) take(o); }
}
on('enter', () => { if (st) catchIt(false); });
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.throwTest = { state: () => st && { out: st.out, d: +st.d.toFixed(1), at: [+st.x.toFixed(1), +st.z.toFixed(1)], carry: st.carry.slice(), hit: st.hit.size } };
