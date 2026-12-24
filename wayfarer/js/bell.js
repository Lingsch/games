// Wayfarer: the drowned bell. Dunmere chapel went into the lake in the flood of '61, bell and all. Once Aldous has said
// where, sit the boat still over the spot and haul it up. Hung again in the Temple of the Four, it rings at dawn and at
// dusk, a little flat, for anyone in or near Halwick.
import { G, S, X, hourOf } from './core.js';
import * as R from './rules.js';
import { V } from './vfx.js';

let spotC = null, lastH = null; const rings = [];
export function bellSpot() {      // the deepest water off the north-west shore, where Aldous's nets catch
  if (spotC) return spotC; const c = G.cells.vale; if (!c) return null; let best = null, bd = 1e9;
  for (let dx = -24; dx <= 24; dx += 3) for (let dz = -24; dz <= 24; dz += 3) { const x = -66 + dx, z = 262 + dz, h = c.hgt(x, z); if (h < bd) { bd = h; best = { x, z }; } }
  return spotC = best;
}
X.bellSpot = bellSpot;
X.sunkNear = (x, z) => { const q = S.quests.bell; if (!q || q.st !== 20) return null; const b = bellSpot(); return b && Math.hypot(x - b.x, z - b.z) < 6 ? 'bell' : null; };
X.haulSunk = () => {
  const p = G.player; R.addItem('x_bell', 1); V.splash?.(p.x + 1, G.cell.water ?? 0, p.z, 16); X.sfx?.('splash'); X.sfx?.('bell'); R.gain('athletics', 25);
  X.toast?.('You pull it up, hand over hand. It is a bell, as green as the lake, and there is a fish living in it. The fish goes home.', 'quest'); X.bellUp?.();
};
function tick(dt) {
  for (let i = rings.length - 1; i >= 0; i--) { rings[i] -= dt; if (rings[i] <= 0) { rings.splice(i, 1); X.sfx?.('bell'); } }
  const h = hourOf(), p = G.player;
  if (lastH !== null && S.world?.flags?.bellHung && p) for (const at of [6, 18]) if (lastH < at && h >= at && h - lastH < 1) {
    const near = G.cell?.id === 'vale' ? Math.hypot(p.x, p.z) < 220 : G.cell?.id === 'in_temple';
    if (near) { rings.push(.05, 1.4, 2.8); if (!S.world.flags.bellHeard) { S.world.flags.bellHeard = 1; X.toast?.('There is a bell ringing, at the Temple of the Four. It is a little flat. It has been under a lake for sixty years. People have stopped in the street.'); } } }
  lastH = h;
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.bellTest = { rings: () => rings.length, spot: bellSpot };
