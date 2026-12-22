// Wayfarer: which model stands for which piece of furniture (Build 16.38). places.js keeps its library P of plain shapes; dressP puts
// the modelled piece in front of each, in the same place, at the same size and with the same colours asked for. See props.js.
import * as THREE from './three.js';
import { G, S, X } from './core.js';
import { put, hasProp, forget } from './props.js';
import { GB, shade } from './geo.js';
const lit = (c, k = 1.12) => shade(c, k);
const WITH = {
  barrel: () => ['barrel'], crate: (s = .8) => ['crate', { s: s / .8 }], sack: () => ['sack'], chest: (c = 0x8a5a2a) => ['chest', { t: [lit(c, 1.25)] }],
  table: (w = 1.6, d = .9) => ['table', { x: [1.6, w, .22], z: [.9, d, .2] }], chair: () => ['chair'], stool: () => ['stool'], bed: (c = 0x3a62a8) => ['bed', { t: [lit(c)] }],
  shelf: (w = 1.4, books = true) => [books ? 'shelf' : 'shelf2', { x: [1.4, w, .07] }], cupboard: () => ['cupboard'], drawers: () => ['drawers'], counter: (w = 3) => ['counter', { x: [3, w, .12] }],
  hearth: () => ['hearth'], anvil: () => ['anvil'], forge: () => ['forge'], rack: () => ['rack'], cauldron: () => ['cauldron'], alch: () => ['alch'], runebench: () => ['runebench'], tanrack: () => ['tanrack'],
  well: () => ['well'], lamppost: () => ['lamppost'], signpost: () => ['signpost'], fence: (L = 3) => ['fence', { x: [3, L, .1] }], headstone: (v = 0) => ['headstone' + Math.abs(v) % 3],
  pillar: (h = 4, broken = false) => broken ? ['pillarb', { y: [.5, 1.5, Math.max(-.6, Math.min(1.6, h - 1.9))] }] : ['pillar', { y: [.5, 4.1, h - 4] }],
  tent: (c = 0xc8b088, s = 1) => [0x7a2a1a, 0x8a5a3a, 0x5a4a3a].includes(c) ? ['tent1', { t: [lit(c, 1.3)], s: [s, s * (c === 0x7a2a1a ? 1.08 : .92), s] }] : ['tent2', { t: [lit(c)], s }],
  campfire: () => ['campfire'], stall: (c = 0xd04a3a) => ['stall', { t: [lit(c)] }], cart: () => ['cart'], altar: () => ['altar'], pew: () => ['pew'], desk: () => ['desk'], bars: (w = 3) => ['bars', { x: [3, w, .05] }],
  statue: (c = 0xc2c7d2) => ['statue', { t: [c] }], scarecrow: () => ['scarecrow'], board: () => ['board'], waystone: () => ['waystone'], boat: () => ['boat'], sailboat: () => ['sailboat'], sail: () => ['sail'],
};
// One model, however many of it there are: a mesh of its own shares the geometry with every other of its kind.
const geos = new Map(), empty = new THREE.BufferGeometry();
export function propGeo(k, o) { if (!hasProp(k)) return null; const key = k + JSON.stringify(o || 0); let g = geos.get(key); if (!g) { const gb = new GB(); put(gb, k, o); g = gb.build(); geos.set(key, g); } return g; }
export const propMesh = (k, mat, o) => { const g = propGeo(k, o); return g && new THREE.Mesh(g, mat); };
// Outdoors everything used to be one mesh for the whole land. The modelled pieces are drawn as instances instead: the model for those
// close by, the plain shape for those further off (it is the same size and colour, and nobody can tell), nothing behind the lens.
export class Street { constructor() { this.kinds = new Map(); }
  add(n, o, was, a, M) { const key = n + JSON.stringify([o || 0, a]); let q = this.kinds.get(key); if (!q) this.kinds.set(key, q = { n, o, was, a, at: [] }); const e = M.elements; q.at.push([e[12], e[14], M.toArray(), Math.hypot(e[0], e[1], e[2])]); }
  raise(c, mat) { this.list = []; for (const q of this.kinds.values()) { const gb = new GB(); q.was(gb, ...q.a); for (const [near, g] of [[1, propGeo(q.n, q.o)], [0, gb.build()]]) { const m = new THREE.InstancedMesh(g, mat, q.at.length); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; c.group.add(m); q[near ? 'near' : 'far'] = m; } q.r = q.near.geometry.boundingSphere.radius + q.near.geometry.boundingSphere.center.length(); this.list.push(q); } this.kinds.clear(); c.street = this; forget(); return this.list.length; } }
let seen = null;
X.streetTick = () => { const c = G.cell, T = c?.street; if (!T) { seen = null; return; } const cam = G.cam, e = cam.matrixWorld.elements, x = e[12], z = e[14]; let fx = -e[8], fz = -e[10]; const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l; const R = X.streetNear ?? (!!G.touch || (S.opts?.quality ?? 1) < 1 ? 20 : 32);
  if (seen && seen.T === T && Math.abs(seen.x - x) + Math.abs(seen.z - z) < 1.2 && seen.fx * fx + seen.fz * fz > .9975) return; seen = { T, x, z, fx, fz };
  const wide = Math.min(1.35, Math.atan(Math.tan((cam.fov || 50) * Math.PI / 360) * (cam.aspect || 1)) + .24 + (l < .8 ? .4 : 0)), cs = Math.cos(wide), sn = Math.sin(wide);
  for (const q of T.list) { const A = q.near.instanceMatrix.array, B = q.far.instanceMatrix.array; let a = 0, b = 0; for (const [ax, az, mt, k] of q.at) { const dx = ax - x, dz = az - z, d = Math.hypot(dx, dz), r = q.r * k + 1; if (d > 240) continue; if (d > r + 4) { const f = dx * fx + dz * fz, w = Math.abs(dx * fz - dz * fx); if (w * cs - f * sn > r) continue; } if (d < R) A.set(mt, a++ * 16); else B.set(mt, b++ * 16); }
    for (const [m, n] of [[q.near, a], [q.far, b]]) if (n || m.count) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; } } };
export function dressP(P) { for (const k in WITH) { const was = P[k]; if (!was) continue; P[k] = (gb, ...a) => { const [n, o] = WITH[k](...a); if (gb.street && hasProp(n)) return gb.street.add(n, o, was, a, gb.M); if (!put(gb, n, o)) was(gb, ...a); }; const [n, o] = WITH[k](); Object.assign(P[k], { model: n, opts: o, plain: was }); } return P; }
// a builder that knows it stands for one model: whoever shows it can share the geometry, and use the plain shape from far off
export const modelled = (model, plain, opts) => Object.assign((gb, ...a) => { if (!put(gb, model, opts)) plain(gb, ...a); }, { model, opts, plain });
const plains = new WeakMap(); export const plainGeo = fn => { let g = plains.get(fn); if (!g) { const gb = new GB(); fn(gb); plains.set(fn, g = gb.build()); } return g; };
export { put, hasProp };
