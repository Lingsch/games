// Wayfarer: morning mist. Most mornings a mist lies on Dunmere and the marsh and thins out over the fields, and burns
// off by mid-morning. The nearer the water, the thicker it is.
import * as THREE from './three.js';
import { G, X, hash2, dayOf, hourOf } from './core.js';
import { U, SKY } from './toon.js';
import { LAKE, regionAt } from './world.js';

const GREY = new THREE.Color(.8, .84, .88), _c = new THREE.Color();
export function mistNow(x, z) {
  if (hash2(dayOf(), 51, 3) > .62) return 0; const h = hourOf();
  const t = h < 4 ? 0 : h < 5.5 ? (h - 4) / 1.5 : h < 7.5 ? 1 : h < 9.5 ? 1 - (h - 7.5) / 2 : 0; if (t <= 0) return 0;
  const dl = Math.max(0, Math.hypot(x - LAKE.x, z - LAKE.z) - LAKE.r), near = Math.max(regionAt(x, z) === 3 ? 1 : 0, 1 - Math.min(1, dl / 160));
  return t * (.35 + .65 * near);
}
let last = 0;
function tick() {
  const c = G.cell, p = G.player; last = 0; if (!c?.outdoor || !p) return;
  const m = mistNow(p.x, p.z) * (1 - Math.min(1, (X.wetNow?.() || 0) * 2)); if (m <= .01) return; last = m;
  _c.copy(U.uSunCol.value).multiplyScalar(.5).lerp(GREY, .6);      // the mist takes the colour of the morning
  U.uFogNear.value *= 1 - .8 * m; U.uFogFar.value *= 1 - .62 * m; U.uFogCol.value.lerp(_c, m * .75);
  SKY.uBot.value.lerp(_c, m * .55); SKY.uMid.value.lerp(_c, m * .3);
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.mistTest = { now: mistNow, last: () => +last.toFixed(3), fog: () => [+U.uFogNear.value.toFixed(1), +U.uFogFar.value.toFixed(1)] };
