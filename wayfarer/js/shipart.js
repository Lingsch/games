// Wayfarer: the ships that sail (Build 16.42). Your warship, the ones that come with you and the dead ones that come out of the fog are
// modelled in Blender (art branch, art/studies/armoury-18: p_ship.py) and arrive in art/props/coast.bin, which is only sent for when a ship
// is near. Until then, and from far off, the plain ship of saltplaces.js stands in. The canvas is apart from the hull so that it can be
// furled at the quay, set at sea and trimmed to the wind.
import * as THREE from './three.js';
import { G, X, clamp } from './core.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { propMesh } from './propart.js';
import { loadProps, hasProp } from './props.js';
import { ship } from './saltplaces.js';
const MASTS = [[3.0, 1], [-2.6, 1.08]], ALL = new Set();      // where the two masts stand, and how much bigger the canvas is on the second
// o: { len, hull, trim, sail, flag, dead, plain: gb => what to draw until the model is there }
export function shipOf(o = {}) {
  const root = new THREE.Group(), gb = new GB(); (o.plain || (g => ship(g, { ...o, dead: o.dead })))(gb); const far = gb.mesh(M.world); root.add(far);
  const q = { root, far, o, near: null, set: [], furl: [], sailing: !o.furled, turn: 0 }; ALL.add(q); return q; }
// canvas counts as leaves do: it stirs, and opens where it would stand between you and the view
const canvas = g => { if (g.userData.canvas) return; g.userData.canvas = 1; const a = g.attributes.aFx; for (let i = 0; i < a.count; i++) a.setY(i, .035); a.needsUpdate = true; };
function build(q) {
  const o = q.o, k = (o.len || 17) / 17, near = q.near = new THREE.Group(); near.scale.setScalar(k); q.root.add(near);
  const part = (n, t, x = 0, y = 0, z = 0, s = 1) => { const m = propMesh(n, M.world, t ? { t } : undefined); m.position.set(x, y, z); m.scale.setScalar(s); near.add(m); if (/^b_(set|furl|rags)/.test(n)) canvas(m.geometry); return m; };
  if (o.dead) { part('b_dead'); q.set.push(part('b_rags', null, 0, 0, MASTS[0][0])); return; }
  part('b_war', [o.hull ?? 0x5a3a22, o.trim ?? 0xd9a441]); const c = [o.sail ?? 0xf4ecd8];
  for (const [z, s] of MASTS) { q.set.push(part('b_set', c, 0, 0, z, s)); q.furl.push(part('b_furl', c, 0, 0, z, s)); }
  if (o.flag) part('b_flag', [o.flag], 0, 11.3, -2.6, 1.15); }
let tick = 0;
X.shipTick = () => { const c = G.cells?.vale, cam = G.cam?.position; if (!c || !cam || G.cell !== c) return; const low = !!G.touch || (G.quality ?? 1) < 1; tick++;
  for (const q of ALL) { const r = q.root; if (!r.parent) { if (q.was) { ALL.delete(q); q.far.geometry.dispose(); } continue; } q.was = 1; if (!r.visible) continue;
    const d = Math.hypot(r.position.x - cam.x, r.position.z - cam.z); if (d < 320 && !q.asked) { q.asked = 1; loadProps('coast'); }
    const on = d < (low ? 60 : 150) && hasProp('b_war'); if (on && !q.near) build(q); if (q.near) { q.near.visible = on; q.far.visible = !on; } if (!on) continue;
    for (const m of q.set) { m.visible = q.sailing; m.rotation.y = clamp(q.turn, -.6, .6); } for (const m of q.furl) { m.visible = !q.sailing; m.rotation.y = 0; } } };
// the light on the Gullwatch burns in glass once the file is there
const t0 = X.shipTick; X.shipTick = () => { t0(); const L = G.cells?.vale?.lighthouse; if (L && !L.userData.glass && hasProp('k_lens')) { L.userData.glass = 1; const g = propMesh('k_lens', M.world); g.position.copy(L.userData.at); L.geometry.dispose(); L.geometry = new THREE.BufferGeometry(); L.add(g); } };
X.shipTest = { ALL, build };
