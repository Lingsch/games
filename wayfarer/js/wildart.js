// Wayfarer: the trees, rocks and plants of the home lands as models (Build 16.41; art branch, art/studies/armoury-18, p_wild.py).
// world.js decides what stands where and builds each square of country as one mesh of plain shapes, which is right for anything far
// off. For the squares around you that mesh is put away and what stands on them is drawn piece by piece as instances: the model when
// it is close, the same plain shape when it is not. Felled trees, stumps and cut bushes follow world.js through X.propType. The file
// is art/props/wild.bin; until it has come, or if it never does, everything looks as it did.
import * as THREE from './three.js';
import { G, X } from './core.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { PLANTS } from './data.js';
import { loadProps, hasProp, put, forget } from './props.js';
import { chunks, PR, plantShape } from './world.js';
const CH = 80, SWAY = { willow: .3, reeds: .3, fern: .2, heather: .1, scrub: .1, bush0: .1, bush1: .1, palm: .24, birch: .22 }, TALL = { reeds: 1.6, fern: .6, heather: .5, scrub: .6, bush0: 1, bush1: 1, palm: 6 };
const SMALL = /^(rock|bush|heather|drift|stump|log|bones|fern|scrub|reeds)/;      // these are let go sooner than a tree is
const kinds = new Map(), geo = new Map(), pick = new Map();
loadProps('wild').then(ok => { X.wildIn = ok; });
export const wildGeo = t => { if (!hasProp('n_' + t)) return null; let g = geo.get(t); if (!g) { const gb = new GB(); put(gb, 'n_' + t, { sway: SWAY[t] ?? .16, tall: TALL[t] ?? 3 }); g = gb.build(); geo.set(t, g); forget(); } return g; };
export const pickGeo = kind => { const p = PLANTS[kind], n = 'v_' + p?.shape; if (!p || !hasProp(n)) return null; let g = pick.get(kind); if (!g) { const gb = new GB(); put(gb, n, { t: [p.col], sway: .14, tall: 1 }); g = gb.build(); pick.set(kind, g); forget(); } return g; };
X.wildGeo = wildGeo; X.pickGeo = pickGeo;
class Kind {
  constructor(t) { this.t = t; const gb = new GB(); gb.stamp(PR[t].pr, 0, 0, 0, 0, 1); this.plain = gb.build(); this.model = wildGeo(t); this.near = this.far = null; this.a = this.b = 0;
    for (const g of [this.plain, this.model]) if (g) g.boundingSphere || g.computeBoundingSphere(); this.r = Math.max(...[this.plain, this.model].filter(Boolean).map(g => g.boundingSphere.radius + g.boundingSphere.center.length())); }
  mesh(which, cap, group) { const old = this[which], m = new THREE.InstancedMesh(which === 'near' ? this.model : this.plain, M.world, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; if (old) { m.instanceMatrix.array.set(old.instanceMatrix.array); old.removeFromParent(); old.dispose(); } group.add(m); return this[which] = m; }
  add(near, mt, group) { const w = near ? 'near' : 'far', i = near ? this.a++ : this.b++; let m = this[w]; if (!m || i >= m.instanceMatrix.count) m = this.mesh(w, Math.max(32, i * 2), group); m.instanceMatrix.array.set(mt, i * 16); }
  done(group) { for (const [m, n] of [[this.near, this.a], [this.far, this.b]]) if (m) { if (m.parent !== group) group.add(m); if (n || m.count) { m.count = n; m.instanceMatrix.needsUpdate = true; } m.visible = n > 0; } this.a = this.b = 0; }
}
// what stands on one square, worked out once after the square is built: [kind, x, z, where it stands and how large, its reach]
const list = ch => { if (ch.wl) return ch.wl; const out = []; for (const p of ch.props) { const t = X.propType ? X.propType(p) : p.t; if (!t || !PR[t]) continue; let k = kinds.get(t); if (!k) kinds.set(t, k = new Kind(t)); const s = t === p.t ? p.s : Math.min(1.1, p.s), c = Math.cos(p.ry) * s, n = Math.sin(p.ry) * s; out.push([k, p.x, p.z, [c, 0, -n, 0, 0, s, 0, 0, n, 0, c, 0, p.x, p.y, p.z, 1], k.r * s + 1, SMALL.test(t) ? .7 : 1]); } return ch.wl = out; };
let seen = null, group = null; const was = new Set(), back = ch => { ch.wild = false; if (ch.mesh) ch.mesh.visible = true; for (const p of ch.plants) if (p.mesh) p.mesh.geometry = plantShape(p.kind); };      // the one mesh again, in the same frame, and plain plants
X.wildReach = () => X.wildNear ?? (G.touch || (G.quality ?? 1) < 1 ? 26 : 62);      // metres; a phone sees the models half as far
X.wildTick = cell => {
  if (!X.wildIn || X.wildOff || cell.id !== 'vale') { if (was.size) { for (const ch of was) back(ch); was.clear(); for (const k of kinds.values()) k.done(group); seen = null; } return; }
  const cam = G.cam, e = cam.matrixWorld.elements, x = e[12], z = e[14]; let fx = -e[8], fz = -e[10]; const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l; const R = X.wildReach(), now = [];
  let fresh = group !== cell.group; group = cell.group;
  for (const ch of chunks) { const dx = Math.max(ch.x0 - x, 0, x - ch.x0 - CH), dz = Math.max(ch.z0 - z, 0, z - ch.z0 - CH), on = ch.built && dx * dx + dz * dz < R * R; if (on) { now.push(ch); if (!ch.wild || !ch.wl) { ch.wild = fresh = true; if (ch.mesh) ch.mesh.visible = false; was.add(ch); } } else if (ch.wild) { back(ch); was.delete(ch); fresh = true; } }
  if (!fresh && seen && seen.all === X.allRound && seen.R === R && Math.abs(seen.x - x) + Math.abs(seen.z - z) < .9 && seen.fx * fx + seen.fz * fz > .9975) return; seen = { x, z, fx, fz, R, all: X.allRound };
  const wide = Math.min(1.35, Math.atan(Math.tan((cam.fov || 50) * Math.PI / 360) * (cam.aspect || 1)) + .24 + (l < .8 ? .4 : 0)), cs = Math.cos(wide), sn = Math.sin(wide);
  for (const ch of now) { for (const [k, px, pz, mt, r, f] of list(ch)) { const dx = px - x, dz = pz - z, d = Math.hypot(dx, dz); if (d > r + 4 && !X.allRound) { const a = dx * fx + dz * fz, w = Math.abs(dx * fz - dz * fx); if (w * cs - a * sn > r) continue; } k.add(!!k.model && d < R * f, mt, group); }
    for (const p of ch.plants) if (p.mesh) { const g = Math.hypot(p.x - x, p.z - z) < R * .6 && pickGeo(p.kind) || plantShape(p.kind); if (p.mesh.geometry !== g) p.mesh.geometry = g; } }
  for (const k of kinds.values()) k.done(group);
};
X.wildTest = { kinds, was, list, wildGeo, pickGeo };
