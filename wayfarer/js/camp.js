// Wayfarer: a fire of your own. Gant Pellow sells flint and steel. Use it out of doors with firewood in your pack and
// you have a campfire at your feet for six hours: a cooking fire like any other, and a light. One at a time; rain puts
// a stop to it before it starts.
import { G, S, X, on } from './core.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { P } from './places.js';
import * as R from './rules.js';

let mesh = null, ob = null, fire = null;
function clear() { if (mesh) mesh.parent?.remove(mesh); const c = G.cells.vale; if (c && ob) { const i = c.objs.indexOf(ob); if (i >= 0) c.objs.splice(i, 1); } if (c && fire) { const i = c.fires.indexOf(fire); if (i >= 0) c.fires.splice(i, 1); } mesh = ob = fire = null; }
function place(cp) {
  const c = G.cells.vale; if (!c) return; clear(); const y = c.hgt(cp.x, cp.z), gb = new GB(); gb.push(cp.x, y, cp.z, 0, .9); P.campfire(gb); gb.pop();
  mesh = gb.mesh(M.world); c.group.add(mesh); fire = { x: cp.x, y: y + .45, z: cp.z }; c.fires.push(fire);
  ob = { kind: 'station', st: 'cook', x: cp.x, y, z: cp.z, r: 2, name: 'Your Campfire', camp: 1 }; c.objs.push(ob);
}
X.makeCamp = () => {
  const p = G.player, c = G.cell; if (!c?.outdoor || c.id !== 'vale') { X.toast?.('Not in here.'); return false; }
  if (p.swim || p.boat || p.ride || !p.grounded) { X.toast?.('Not from there.'); return false; }
  if ((X.wetNow?.() || 0) > .4) { X.toast?.('Everything is wet. The sparks die in it.', 'warn'); return false; }
  if (!R.itemCount('m_wood')) { X.toast?.('You need firewood.', 'warn'); return false; }
  const x = p.x + Math.sin(p.yaw) * 1.4, z = p.z + Math.cos(p.yaw) * 1.4; if (c.hgt(x, z) < (c.water ?? -99) + .1) { X.toast?.('Not on the water.'); return false; }
  R.removeItem('m_wood', 1); S.world.camp = { x, z, until: S.clock + 360 }; place(S.world.camp); X.sfx?.('fire'); X.toast?.('Sparks, smoke, and then a fire.'); S.stats.camps = (S.stats.camps || 0) + 1; return true;
};
on('enter', id => { const cp = S.world.camp; if (id === 'vale' && cp && S.clock < cp.until) { if (!mesh || mesh.parent !== G.cells.vale?.group) place(cp); } });
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const cp = S.world.camp; if (!cp) return; if (S.clock >= cp.until || (X.wetNow?.() || 0) > .6) { S.world.camp = null; clear(); if (G.cell?.id === 'vale') X.toast?.('Your fire has gone out.'); } else if (G.cell?.id === 'vale' && !mesh) place(cp); };
X.campTest = { state: () => ({ camp: S.world.camp, mesh: !!mesh, ob: !!ob }) };
