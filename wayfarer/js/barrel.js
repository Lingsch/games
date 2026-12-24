// Wayfarer: the barrel. Old Hobb sells an empty one. Use it and you are in it: you can shuffle about, slowly, and nobody
// looks twice at a barrel that is standing still (wolves included). A barrel that walks is another matter, and one that
// walks fast is heard. Jump, swing, cast, block or take a blow and you are out.
import { G, S, X } from './core.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { V } from './vfx.js';
import { propMesh } from './propart.js';

let mesh = null, hp0 = 0, wob = 0;
const SHAPE = [[.02, 0], [.36, 0], [.45, .32], [.48, .6], [.45, .88], [.36, 1.18], [.02, 1.18]];
export function barrelGeo(gb, s = 1) {
  gb.lathe(SHAPE.map(([r, y]) => [r * s, y * s]), 14, { col: [0x8a5e34, 0xa8784a] });
  for (const [y, r] of [[.18, .43], [.6, .475], [1.0, .43]]) gb.torus(r * s, .025 * s, 4, 16, { p: [0, y * s, 0], r: [Math.PI / 2, 0, 0], col: 0x3a3a40 });
  return gb;
}
function build() {
  const hd = propMesh('g_hide', M.char); if (hd) return hd;
  const gb = barrelGeo(new GB());
  gb.cyl(.37, .37, .04, 14, { p: [0, 1.25, -.04], r: [-.28, 0, 0], col: 0x7a5230 });      // the lid, lifted at the front
  for (const s of [-1, 1]) { gb.sph(.05, 8, 6, { p: [s * .1, 1.2, .27], col: 0xffffff }); gb.sph(.024, 6, 5, { p: [s * .1, 1.205, .315], col: 0x141418 }); }      // somebody looking out
  return gb.mesh(M.char);
}
function inBarrel() {
  const p = G.player; if (p.barrel) { out(); return true; }
  if (!G.cell || p.ride || p.boat || p.swim || p.glide || !p.grounded || p.dead) { X.toast?.('Not here, and not now.'); return false; }
  p.barrel = true; p.sneak = false; hp0 = p.hp; X.sfx?.('open'); X.toast?.('You get into the barrel. It smells of apples.', '', 'barrel');
  if (!mesh) mesh = build(); G.cell.group.add(mesh); S.stats.barrels = (S.stats.barrels || 0) + 1; return true;
}
function out(why) {
  const p = G.player; if (!p?.barrel) return; p.barrel = false; mesh?.parent?.remove(mesh); p.model.root.visible = true;
  X.sfx?.('open'); V.puff?.(p.x, p.y + .6, p.z, 6, [.75, .6, .42], .5); if (why) X.toast?.(why, 'warn', 'barrel');
}
function tick(dt) {
  const p = G.player; if (!p?.barrel || !G.cell) return;
  if (p.dead || p.ride || p.boat) return out();
  if (p.swim) return out('The barrel floats, and you fall out of it.');
  if (p.hp < hp0 - .5) return out('Something cracks the barrel. You come out of it fast.');
  hp0 = p.hp; if (mesh.parent !== G.cell.group) G.cell.group.add(mesh); p.model.root.visible = false;
  const sp = Math.min(1, p.an.speed / 1.5); wob += dt * 10 * sp;
  mesh.position.set(p.x, p.y + Math.abs(Math.sin(wob)) * .06 * sp, p.z); mesh.rotation.set(0, p.yaw, Math.sin(wob) * .13 * sp);
  S.stats.barrel = (S.stats.barrel || 0) + p.an.speed * dt;
}
X.barrel = inBarrel; X.barrelOut = () => out();
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
