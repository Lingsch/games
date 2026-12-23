// Wayfarer: which model stands for which piece of furniture (Build 16.38). places.js keeps its library P of plain shapes; dressP puts
// the modelled piece in front of each, in the same place, at the same size and with the same colours asked for. See props.js.
import * as THREE from './three.js';
import { G, S, X } from './core.js';
import { put, hasProp, forget, loadProps } from './props.js';
import { GB, shade } from './geo.js';
import { M } from './toon.js';
const lit = (c, k = 1.12) => shade(c, k);
export const WITH = {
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
export function propGeo(k, o) { if (!hasProp(k)) return null; const key = k + JSON.stringify(o || 0); let g = geos.get(key); if (!g) { const gb = new GB(); put(gb, k, o || undefined); g = gb.build(); geos.set(key, g); } return g; }
X.propMesh = (k, o) => propMesh(k, M.world, o);
export const propMesh = (k, mat, o) => { const g = propGeo(k, o); return g && new THREE.Mesh(g, mat); };
// Outdoors everything used to be one mesh for the whole land. The modelled pieces are drawn as instances instead: the model for those
// close by, the plain shape for those further off (it is the same size and colour, and nobody can tell), nothing behind the lens.
// Where there is a light version of a model (lo_NAME, the far towns), it takes the place of the plain shape once it is here.
// A model that has not arrived yet (the Far Lands' own file) is filled in when it does; until then the plain shape stands in. A great
// landmark has a file of its own (`file`), which is only sent for when you come within sight of it. `R` is how near the model starts, `see`
// how far off the plain shape is still drawn.
export class Street { constructor() { this.kinds = new Map(); }
  add(n, o, was, a, M, R, file, see) { const key = n + JSON.stringify([o || 0, a]); let q = this.kinds.get(key); if (!q) this.kinds.set(key, q = { n, o, was, a, R, file, see: see || (R > 150 ? 1400 : 240), at: [] }); const e = M.elements; q.at.push([e[12], e[14], M.toArray(), Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10]))]); }
  raise(c, mat) { this.cell = c; for (const k of [...geos.keys()]) if (/^(h_|(lo_)?(tall|row|hovel|shop|work|inn|villa|hall|temple|keep|barn|wall|tower|gate)_)/.test(k)) geos.delete(k); this.list = []; this.wait = 0; this.make = (q, g, own) => { const m = new THREE.InstancedMesh(g, own || q.mat || X.heldMat?.(c, mat) || mat, q.at.length); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; c.group.add(m); g.boundingSphere || g.computeBoundingSphere(); q.r = Math.max(q.r || 0, g.boundingSphere.radius + g.boundingSphere.center.length()); return m; };
    for (const q of this.kinds.values()) { const gb = new GB(); q.was(gb, ...q.a); q.far = this.make(q, gb.build()); this.list.push(q); } this.kinds.clear(); this.fill(); c.street = this; return this.list.length; }
  // more to stand in a place that is already up, and the taking away of it again (cityhold.js): `fn` sets it out with a builder of its own
  more(c, mat, fn) { const g = new GB(), n = this.list.length; g.street = this; fn(g); for (const q of this.kinds.values()) { const gb = new GB(); q.was(gb, ...q.a); q.mat = mat; q.far = this.make(q, gb.build(), mat); this.list.push(q); } this.kinds.clear(); this.fill(); const own = g.pos?.length || g.n ? g.mesh(mat) : null; if (own) c.group.add(own); seen = null; return { list: this.list.slice(n), own }; }
  less(c, h) { const off = m => { if (m) { c.group.remove(m); m.dispose?.(); } }; for (const q of h.list) { off(q.near); off(q.far); q.far.geometry.dispose(); } this.list = this.list.filter(q => !h.list.includes(q)); if (h.own) { c.group.remove(h.own); h.own.geometry.dispose(); } seen = null; }
  fill() { this.wait = 0; for (const q of this.list) { if (!q.near && !q.file) { const g = propGeo(q.n, q.o); if (g) q.near = this.make(q, g); else this.wait++; } if (!q.light && hasProp('lo_' + q.n)) { const g = propGeo('lo_' + q.n, q.o); if (g) { q.light = 1; q.far.geometry.dispose(); q.far.geometry = g; } } } forget(); } }
let seen = null; X.streetStir = () => { seen = null; };
X.streetTick = () => { const c = G.cell, T = c?.street; if (!T) { seen = null; return; } if (T.wait && T.list.some(q => !q.near && !q.file && hasProp(q.n))) { T.fill(); seen = null; } const cam = G.cam, e = cam.matrixWorld.elements, x = e[12], z = e[14]; let fx = -e[8], fz = -e[10]; const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l; const low = !!G.touch || (G.quality ?? 1) < 1, R0 = X.streetNear ?? (low ? 20 : 32);
  if (seen && seen.T === T && seen.all === X.allRound && seen.n === T.list.length && Math.abs(seen.x - x) + Math.abs(seen.z - z) < 1.2 && seen.fx * fx + seen.fz * fz > .9975) return; seen = { T, all: X.allRound, n: T.list.length, x, z, fx, fz };
  const wide = Math.min(1.35, Math.atan(Math.tan((cam.fov || 50) * Math.PI / 360) * (cam.aspect || 1)) + .24 + (l < .8 ? .4 : 0)), cs = Math.cos(wide), sn = Math.sin(wide);
  for (const q of T.list) if (q.file && !q.near) { const far = low ? q.R * .5 : q.R, d = Math.min(...q.at.map(m => Math.hypot(m[0] - x, m[1] - z))); if (d > far + 90) continue; if (!q.asked) { q.asked = 1; loadProps(q.file).then(() => { seen = null; }); } else if (hasProp(q.n)) { const g = propGeo(q.n, q.o); if (g) q.near = (q.own || T).make(q, g); forget(); } }
  if (LATE.length) late(x, z);
  for (const q of T.list) { const A = q.near?.instanceMatrix.array, B = q.far.instanceMatrix.array, R = !A ? -1 : q.R && X.streetNear === undefined ? low ? q.R * .5 : q.R : R0; let a = 0, b = 0; for (const e of q.at) { if (e.off) continue; const ax = e[0], az = e[1], mt = e[2], k = e[3], dx = ax - x, dz = az - z, d = Math.hypot(dx, dz), r = q.r * k + 1; if (d > q.see) continue; if (d > r + 4 && !X.allRound) { const f = dx * fx + dz * fz, w = Math.abs(dx * fz - dz * fx); if (w * cs - f * sn > r) continue; } if (d < R) A.set(mt, a++ * 16); else B.set(mt, b++ * 16); }
    for (const [m, n] of [[q.near, a], [q.far, b]]) if (m && (n || m.count)) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; } } };
export function dressP(P) { for (const k in WITH) { const was = P[k]; if (!was) continue; P[k] = (gb, ...a) => { const [n, o] = WITH[k](...a); if (gb.street && hasProp(n)) return gb.street.add(n, o, was, a, gb.M); if (!put(gb, n, o)) was(gb, ...a); }; const [n, o] = WITH[k](); Object.assign(P[k], { model: n, opts: o, plain: was }); } return P; }
// a builder that knows it stands for one model: whoever shows it can share the geometry, and use the plain shape from far off
export const modelled = (model, plain, opts) => Object.assign((gb, ...a) => { if (!put(gb, model, opts)) plain(gb, ...a); }, { model, opts, plain });
const plains = new WeakMap(); export const plainGeo = fn => { let g = plains.get(fn); if (!g) { const gb = new GB(); fn(gb); plains.set(fn, g = gb.build()); } return g; };
// a great structure standing where `g` is: its model from the land's own file, or the plain shape
export const great = (g, n, was, file, R = 160, o = null) => { if (g.street) g.street.add(n, o, was, [], g.M, R, file, R >= 90 ? 1400 : R >= 60 ? 420 : 260); else was(g); };
// One loose thing standing at a place: the plain shape at once, and its model as soon as that has come. A model with a file of
// its own is only sent for when you come within sight of it.
const LATE = []; let lateN = 0;
export const standing = (group, x, y, z, yaw, was, n, o, file, mat = M.world) => { const g = new GB(); was(g); const m = g.mesh(mat); m.position.set(x, y, z); m.rotation.y = yaw; group.add(m); const q = { m, n, o, file, x, z }; if (!swap(q)) LATE.push(q); return m; };
const swap = q => { const g = propGeo(q.n, q.o); if (!g) return false; q.m.geometry = g; q.m.userData.model = q.n; forget(); return true; };
function late(x, z) { if (lateN++ % 8) return; for (let i = LATE.length - 1; i >= 0; i--) { const q = LATE[i]; if (hasProp(q.n)) { if (swap(q)) LATE.splice(i, 1); } else if (q.file && !q.asked && Math.hypot(q.x - x, q.z - z) < 190) { q.asked = 1; loadProps(q.file); } } }
export { put, hasProp };
