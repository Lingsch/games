// Wayfarer: everything can be used (Build 16.47). Rod (22 December): "we need to work on every single item and object in the game being
// interactable like in Skyrim. When I loaded the game almost no objects could be interacted with."
// Until now a thing answered only if somebody had written it down by hand (c.objs): a few hundred in the Vale, and everything else was
// scenery. This file goes the other way about it. It looks at what is standing there, in every place, and gives all of it a use:
//   - the pieces of the game's own kit: along the streets (propart.js), underground (dungeonart.js), and in rooms (props.js writes down each
//     one it draws, and which corners of the big mesh it is)
//   - the joined models the art chat made, houses with their lamps and flower boxes, shop fronts, quays, rooms: art/things.json says which
//     triangles of each are a jug, a basket, a chair
//   - its small groups (art/p), what can be broken (wreck.js), pots (touch.js), and the trees, bushes and stones of the open country
// What each kind is called and is good for is in thingkinds.js, what you read on it in thingwords.js. What was written down by hand still
// comes first: a thing standing where such an object is keeps quiet.
// Use (E, or a tap on the name) does the first thing you would do with it. Holding E, or the second button, lifts what can be lifted: carry it,
// set it down, throw it. What you take is gone from the shelf, and is put back after some days; a thing you moved stays where you put it.
// Saved: S.world.things[id] = { g: the day it went, p: the day it was picked over, m: [x, y, z, turn] where you left it, c: what was in it }
import * as THREE from './three.js';
import { G, S, X, on, emit, hash2, strSeed, dayOf, hourOf, isNight, fmtTime, angDiff, clamp, TAU, esc } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { handReach } from './reach.js';
import { visibleStock, displayReach, fixtureReach } from './objects.js';
import * as C from './combat.js';
import { V } from './vfx.js';
import { ITEMS } from './data.js';
import { NPCS, whereIs, npcAlive } from './people.js';
import { BUILDINGS } from './places.js';
import { propsNear, PR, landOf } from './world.js';
import { card, bind, open, close, itemIcon, icon, MAPN, placeName, $ } from './ui.js';
import { HOMES } from './homes.js';
import { KIND, kindOfModel, kindOfFile, kindOfWild, isStructure } from './thingkinds.js';
import { LOOK, COMBINE, PAGES, SLATES, FIRST, LAST, EPITAPH, PAT } from './thingwords.js';

// ---------- the list of a place ----------
const CELL = 8, IX = new WeakMap(), sq = (x, z) => Math.floor(x / CELL) * 8191 + Math.floor(z / CELL), b36 = v => Math.round(v).toString(36);
let PARTS = null, asked = 0;
const fetchParts = () => { if (asked) return; asked = 1; fetch(new URL('../art/things.json?v=1', import.meta.url)).then(r => r.ok ? r.json() : null).then(j => { PARTS = j || { kinds: [], at: {} }; }).catch(() => { asked = 0; }); };
setTimeout(fetchParts, 1200);
const recs = () => S.world.things || (S.world.things = {}), rec = t => S.world.things?.[t.id], note = t => recs()[t.id] || (recs()[t.id] = {});
const BACK = 4, away = r => r && r.g != null && (r.keep || dayOf() - r.g < BACK), picked = r => r && r.p != null && dayOf() - r.p < BACK;
class Thing { constructor(c, k, x, y, z, yaw, hx, h, hz, src, id) { this.thing = 1; this.kind = 'thing'; this.c = c; this.k = k; this.d = KIND[k]; this.x = x; this.y = y; this.z = z; this.yaw = yaw; this.hx = hx; this.h = h; this.hz = hz; this.src = src; this.id = id; this.name = this.d[0]; }
  get r() { return 2; } get o() { return this.d[2] || {}; } get owner() { return ownerOf(this); } }
function add(ix, t) { ix.all.push(t); const s = Math.max(t.hx, t.hz); if (s < CELL * .9) put(ix, t, sq(t.x, t.z)); else for (let i = Math.floor((t.x - s) / CELL); i <= Math.floor((t.x + s) / CELL); i++) for (let j = Math.floor((t.z - s) / CELL); j <= Math.floor((t.z + s) / CELL); j++) put(ix, t, i * 8191 + j); return t; }
function put(ix, t, k) { let a = ix.g.get(k); if (!a) ix.g.set(k, a = []); a.push(t); (t.in = t.in || []).push(a); }
function lose(t) { for (const a of t.in || []) { const i = a.indexOf(t); if (i >= 0) a.splice(i, 1); } t.in = null; }
// a piece of the kit drawn as an instance: M is its matrix, b the box of its model
function fromMatrix(c, ix, k, n, b, M, src) { const sx = Math.hypot(M[0], M[1], M[2]) || 1, sy = Math.hypot(M[4], M[5], M[6]) || 1, sz = Math.hypot(M[8], M[9], M[10]) || 1, lx = (b.min.x + b.max.x) / 2, ly = b.min.y, lz = (b.min.z + b.max.z) / 2;
  const x = M[0] * lx + M[4] * ly + M[8] * lz + M[12], y = M[1] * lx + M[5] * ly + M[9] * lz + M[13], z = M[2] * lx + M[6] * ly + M[10] * lz + M[14];
  return add(ix, new Thing(c, k, x, y, z, Math.atan2(M[8], M[10]), (b.max.x - b.min.x) / 2 * sx, (b.max.y - b.min.y) * sy, (b.max.z - b.min.z) / 2 * sz, src, `${c.id}/${n}.${b36(M[12] * 4)}.${b36(M[14] * 4)}.${b36(M[13] * 2)}`)); }
X.thingsReset = c => IX.delete(c);        // pieces have been taken off a street again (cityhold.js): look at the place afresh
const boxOf = g => { if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox; };
function build(c) { const ix = { g: new Map(), all: [], unknown: new Set(), n: 0, street: 0, kit: null, room: false }; IX.set(c, ix); more(c, ix); return ix; }
// what has come since the last look: a street raised again, a room's own model, the Vale's houses
function more(c, ix) {
  const L = c.street?.list; if (L) for (; ix.street < L.length; ix.street++) { const q = L[ix.street], k = kindOfModel(q.n); if (!k) { if (!isStructure(q.n)) ix.unknown.add(q.n); continue; } const b = boxOf(q.far.geometry); for (const e of q.at) fromMatrix(c, ix, k, q.n, b, e[2], { inst: e, geo: () => (q.near || q.far).geometry, mat: () => (q.near || q.far).material }); }
  if (c.kitAt && ix.kit !== c.kitAt) { ix.kit = c.kitAt; for (const { k: n, m, at } of c.kitAt) { const k = kindOfModel(n); if (!k) { if (!isStructure(n)) ix.unknown.add(n); continue; } const b = boxOf(m.geometry); for (const e of at) fromMatrix(c, ix, k, n, b, e[2], { inst: e, geo: () => m.geometry, mat: () => m.material }); } }
  if (!ix.meshes) { ix.meshes = 1; for (const o of c.group.children) mesh(c, ix, o); }
  if (PARTS && !ix.slots && (c.outdoor ? c._artSet || c.far : 1)) { ix.slots = 1; for (const s of X.artTest?.SLOTS || []) if (s.cell === c && s.key !== 'wheel') slot(c, ix, s); }
  if (PARTS && !ix.room && c.roomAsset) { ix.room = true; const f = X.roomFile?.(c); for (const [i, p] of (PARTS.at[f] || []).entries()) part(c, ix, p, i, f, 0, 0, 0, 0, { asset: c.roomAsset }); }
}
// a mesh made of many pieces (props.js wrote down which corners each of them is), or one piece standing by itself
function mesh(c, ix, o) { if (!o.isMesh || o.isInstancedMesh || o === c.table?.mesh || c.chairs?.some(q => q.mesh === o)) return; const log = o.userData.log, at = o.position, turn = o.rotation.y || 0, far = turn || at.x || at.y || at.z;      // (the cottage's own table and chairs are moved in their own way: objects.js)
  if (log) { const P = o.geometry.getAttribute('position').array; for (const e of log) { const k = kindOfModel(e.k); if (!k) { if (!isStructure(e.k)) ix.unknown.add(e.k); continue; } const M = e.m, ry = Math.atan2(M[8], M[10]) + (e.ry || 0), cs = Math.cos(ry), sn = Math.sin(ry); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let i = e.a * 3; i < e.b * 3; i += 3) { const u = P[i] * cs - P[i + 2] * sn, w = P[i] * sn + P[i + 2] * cs, v = P[i + 1]; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; if (w < z0) z0 = w; if (w > z1) z1 = w; } if (x1 < x0) continue;
      const u = (x0 + x1) / 2, w = (z0 + z1) / 2, x1a = u * cs + w * sn, z1a = -u * sn + w * cs, ct = Math.cos(turn), st = Math.sin(turn), x = far ? at.x + x1a * ct + z1a * st : x1a, z = far ? at.z - x1a * st + z1a * ct : z1a; if (far) y0 += at.y, y1 += at.y; add(ix, new Thing(c, k, x, y0, z, ry + turn, (x1 - x0) / 2, y1 - y0, (z1 - z0) / 2, { log: o, a: e.a, b: e.b }, `${c.id}/${e.k}.${b36(x * 4)}.${b36(z * 4)}.${b36(y0 * 2)}`)); } }
  const n = o.userData.model, k = n && kindOfModel(n); if (k) { o.updateMatrix(); fromMatrix(c, ix, k, n, boxOf(o.geometry), o.matrix.elements, { mesh: o }); } }
function slot(c, ix, s) { const f = s.files[0], L = PARTS.at[f], h = s.holder; if (L) { const yaw = h.rotation.y; for (const [i, p] of L.entries()) part(c, ix, p, i, f, h.position.x, h.position.y, h.position.z, yaw, { slot: s }); return; }
  if (!f.startsWith('p/')) return; const k = kindOfFile(f), it = X.artItem?.(f); if (!k || !it) { if (!k) ix.unknown.add(f); return; } const [mn, mx] = it.b, yaw = h.rotation.y, cs = Math.cos(yaw), sn = Math.sin(yaw), lx = (mn[0] + mx[0]) / 2, lz = (mn[2] + mx[2]) / 2;
  const t = add(ix, new Thing(c, k, h.position.x + lx * cs + lz * sn, h.position.y + mn[1], h.position.z - lx * sn + lz * cs, yaw, (mx[0] - mn[0]) / 2, mx[1] - mn[1], (mx[2] - mn[2]) / 2, { whole: s }, `${c.id}/${f.split('/').pop().slice(0, -4)}.${b36(h.position.x * 2)}.${b36(h.position.z * 2)}`)); t.label = it.n; }
// p: [kind, middle x, foot, middle z, width, height, depth (in centimetres), colour, first triangle, how many, first, how many ...]
function part(c, ix, p, i, f, X0, Y0, Z0, yaw, src) {
  const k = PARTS.kinds[p[0]];
  // These original triangles now belong to individually tracked stock. Leaving
  // the old interaction creates a free spice bin and plums under Odda's apples.
  if (k === 'spices' && src.slot?.key === 'shore/spices') return;
  if (k === 'fruit' && c.id === 'in_store' && c.display?.size && p[1] < -165) return;
  if (!KIND[k]) { ix.unknown.add('part:' + k); return; } const cs = Math.cos(yaw), sn = Math.sin(yaw), lx = p[1] / 100, lz = p[3] / 100;
  const t = add(ix, new Thing(c, k, X0 + lx * cs + lz * sn, Y0 + p[2] / 100, Z0 - lx * sn + lz * cs, yaw, p[4] / 200, p[5] / 100, p[6] / 200, src, `${f.slice(0, -4)}#${i}`)); src.t = p.slice(8); t.col = p[7]; return t; }

// ---------- there, or not there ----------
// Take away what is drawn of a thing, or put it back. An instance is left out; in a mesh of many pieces its triangles are folded up to nothing.
function own(me) { if (me.userData.own) return; const g = me.geometry, n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(new THREE.BufferAttribute(g.index.array.slice(), 1)); n.boundingSphere = g.boundingSphere; n.boundingBox = g.boundingBox; me.userData.own = g; me.geometry = n; }
const firstMesh = o => { let m = null; o?.traverse(q => { if (q.isMesh && !m) m = q; }); return m; };
const partMesh = t => t.src.asset ? firstMesh(t.src.asset) : t.src.slot?.cur === t.src.slot?.files[0] ? firstMesh(t.src.slot.inst) : null;
function hide(t, off) { const s = t.src; t.off = off;
  if (s.inst) { s.inst.off = !!off; X.streetStir?.(); X.kitStir?.(); }
  else if (s.log) { const a = s.log.geometry.getAttribute('position'), P = a.array, i0 = s.a * 3, i1 = s.b * 3; if (off) { s.kept ||= P.slice(i0, i1); for (let i = i0; i < i1; i += 3) { P[i] = P[i0]; P[i + 1] = P[i0 + 1]; P[i + 2] = P[i0 + 2]; } } else if (s.kept) { P.set(s.kept, i0); s.kept = null; } a.needsUpdate = true; }
  else if (s.mesh) s.mesh.visible = !off;
  else if (s.whole) { s.whole.holder.visible = !off; if (s.whole.col) s.whole.col.off = off; }
  else if (s.t) { (s.slot || (t.c.roomFold ||= { })).fold ||= new Set(); const F = (s.slot || t.c.roomFold).fold; if (off) F.add(t); else F.delete(t); const me = partMesh(t); if (me) fold(me, t, off); }
  else if (s.br) { const o = s.br; o.gone = off; if (o.mesh) o.mesh.visible = !off; if (o.cc) o.cc.off = off; } }
function fold(me, t, off) { if (!me.geometry.index) return; own(me); const I = me.geometry.index.array, J = me.userData.own.index.array, T = t.src.t; for (let q = 0; q < T.length; q += 2) for (let i = T[q] * 3, e = i + T[q + 1] * 3; i < e; i++) I[i] = off ? J[T[q] * 3] : J[i]; me.geometry.index.needsUpdate = true; }
// a house has just been shown again (art.js): whatever was taken from it is still gone
X.slotShown = s => { if (s.cur === s.files[0] && s.fold?.size) { const me = firstMesh(s.inst); if (me) for (const t of s.fold) fold(me, t, true); } };
X.slotGone = s => s.inst?.traverse(m => { if (m.userData.own) { m.geometry.setIndex(null); m.userData.own = null; } });
// the thing by itself, standing in its own place: to be lifted, shaken or turned
const _a = new THREE.Matrix4(), _b = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _v = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
function solid(t) { const s = t.src, g = new THREE.Group(); let m = null; _a.compose(_v.set(t.x, t.y, t.z), _q.setFromAxisAngle(UP, t.yaw), _s.set(1, 1, 1)).invert();
  if (s.inst) { m = new THREE.Mesh(s.geo(), s.mat()); m.matrix.copy(_a).multiply(_b.fromArray(s.inst[2])); if (s.inst[3] === true) m.matrix.multiply(_b.makeScale(1, 1, 1)); }
  else if (s.log) { m = new THREE.Mesh(cut(s.log.geometry, null, s.a, s.b, s.kept), s.log.material); s.log.updateMatrix(); m.matrix.copy(_a).multiply(s.log.matrix); }
  else if (s.mesh) { m = new THREE.Mesh(s.mesh.geometry, s.mesh.material); s.mesh.updateMatrix(); m.matrix.copy(_a).multiply(s.mesh.matrix); }
  else if (s.whole) { const i = s.whole.inst; if (!i) return null; i.updateWorldMatrix(true, true); const f = firstMesh(i); m = new THREE.Mesh(f.geometry, f.material); m.matrix.copy(_a).multiply(f.matrixWorld); }
  else if (s.t) { const me = partMesh(t); if (!me) return null; me.updateWorldMatrix(true, false); const src = me.userData.own || me.geometry; m = new THREE.Mesh(cut(src, s.t), me.material); m.matrix.copy(_a).multiply(me.matrixWorld); }
  else if (s.br) { const o = s.br.mesh; if (!o?.isMesh) return null; m = new THREE.Mesh(o.geometry, o.material); o.updateMatrix(); m.matrix.copy(_a).multiply(o.matrix); }
  if (!m) return null; m.matrixAutoUpdate = false; m.frustumCulled = false; g.add(m); g.position.set(t.x, t.y, t.z); g.rotation.order = 'YXZ'; g.rotation.y = t.yaw; return g; }
// a piece cut out of a larger mesh: by its triangles (T) or by its corners a..b
function cut(g, T, a, b, kept) { const ix = [], at = new Map(), I = g.index?.array, n = new THREE.BufferGeometry(); let c = 0; const take = v => { let k = at.get(v); if (k === undefined) at.set(v, k = c++); ix.push(k); };
  if (T) { for (let q = 0; q < T.length; q += 2) for (let i = T[q] * 3, e = i + T[q + 1] * 3; i < e; i++) take(I ? I[i] : i); } else for (let i = a; i < b; i++) take(i);
  for (const k in g.attributes) { const s = g.attributes[k], sz = s.itemSize, A = s.array, st = s.isInterleavedBufferAttribute ? s.data.stride : sz, off = s.isInterleavedBufferAttribute ? s.offset : 0, src = s.isInterleavedBufferAttribute ? s.data.array : A, out = new src.constructor(c * sz); for (const [v, i] of at) for (let q = 0; q < sz; q++) out[i * sz + q] = k === 'position' && kept ? kept[(v - a) * 3 + q] : src[v * st + off + q]; n.setAttribute(k, new THREE.BufferAttribute(out, sz, s.normalized)); }
  n.setIndex(ix); n.computeBoundingSphere(); return n; }

// ---------- whose it is ----------
X.homeStorage = id => id === 'stead_in' || !!(id?.startsWith('in_') && HOMES[id.slice(3)]?.[2]());
const mine = c => !!c?.steadRoom || X.homeStorage(c?.id);
function taken(t, id) {
  const r = note(t);
  r.g = dayOf();
  if (mine(t.c) || ITEMS[id]?.unique || ITEMS[id]?.quest || ITEMS[id]?.key) r.keep = 1;
  return r;
}
let keepers = null; const keeperNear = (x, z) => { if (!keepers) { keepers = []; for (const k in NPCS) { const w = NPCS[k].work; if (w?.cell === 'vale' && w.x != null) keepers.push([k, w.x, w.z]); } } let b = null, bd = 4.5; for (const [k, a, e] of keepers) { const d = Math.hypot(a - x, e - z); if (d < bd) { bd = d; b = k; } } return b; };
function ownerOf(t) { if (mine(t.c)) return null; if (t.own !== undefined) return t.own; const c = t.c, s = t.src, use = t.d[1]; let o = null;
  if (!c.outdoor && !c.far) o = c.dungeon ? null : c.owner || null; else if (s.slot || s.whole) { const b = s.slot?.b || s.slot?.parent?.b; if (b && (use === 'take' || t.o.own)) o = b.owner || null; if (!o && t.o.own) o = keeperNear(t.x, t.z); }
  else if (t.o.own || s.br?.owner) { o = s.br?.owner || keeperNear(t.x, t.z); if (!o) { let bd = 9; for (const b of Object.values(BUILDINGS)) { if (!b.owner || !b.w) continue; const d = Math.hypot(b.x - t.x, b.z - t.z) - Math.max(b.w, b.d) / 2; if (d < bd) { bd = d; o = b.owner; } } } }
  if (c.far) o = null; if (use !== 'take' && use !== 'search' && use !== 'sleep' && use !== 'book') o = null; return t.own = o; }
const red = t => Gm.owned({ owner: ownerOf(t) });

// ---------- which one you mean ----------
const HANDS = { take: 1.55, search: 1.5, sit: 1.5, sleep: 1.7, work: 1.7, put: 1.5, light: 2.0, look: 2.6, sign: 3.4, board: 2.4, post: 2.6, stone: 2.2, window: 1.7, chart: 2.2, time: 3, shake: 1.2, bush: 1.2, stones: 1.2, climb: 1.2, ring: 2.0, turn: 1.7, drink: 1.7, wash: 1.6, cairn: 1.8, web: 1.8 };
const LEAN = { take: -.42, search: -.08, sit: .12, work: 0, sleep: .1, put: .55, look: .5, sign: .3, stone: .1, window: .35, light: .25, shake: .7, bush: .7, stones: .7, climb: .8, under: .9, draw: .3 };
const HIGH = { sign: 4.6, look: 4.4, light: 2.9, window: 2.4, time: 3.4, board: 3, ring: 3, post: 3.2 };
// how far away it is, and how far off to the side of where you are facing
function reach(t, p, eye) { const cs = Math.cos(t.yaw), sn = Math.sin(t.yaw), dx = p.x - t.x, dz = p.z - t.z, lx = dx * cs - dz * sn, lz = dx * sn + dz * cs, qx = clamp(lx, -t.hx, t.hx), qz = clamp(lz, -t.hz, t.hz), d = Math.hypot(lx - qx, lz - qz); let tx = t.x, tz = t.z; if (d > .3 && Math.max(t.hx, t.hz) > .7) { tx = t.x + qx * .7 * cs + qz * .7 * sn; tz = t.z - qx * .7 * sn + qz * .7 * cs; }
  if (eye) { _v.set(tx - eye.x, clamp(eye.y, t.y + t.h * .2, t.y + t.h * .8) - eye.y, tz - eye.z).normalize(); return [d, Math.acos(clamp(_v.x * eye.fx + _v.y * eye.fy + _v.z * eye.fz, -1, 1))]; }
  return [d, Math.abs(angDiff(p.yaw, Math.atan2(tx - p.x, tz - p.z)))]; }
const wilds = new Map(), potsT = new WeakMap(), brT = new WeakMap();
function wild(c, q) { let t = wilds.get(q.id); if (t && t.c === c) return t; const k = kindOfWild(q.t); if (!k) return null; const r = (PR[q.t]?.r || .4) * q.s, tree = k === 'tree' || k === 'palm'; t = new Thing(c, k, q.x, q.y, q.z, q.ry || 0, tree ? .35 * q.s : r, tree ? 4 : k === 'bush' ? 1 : r * 1.4, tree ? .35 * q.s : r, { wild: q }, 'w' + q.id); t.sort = q.t; if (wilds.size > 400) wilds.clear(); wilds.set(q.id, t); return t; }
const POTS = { g_crate: 'crate', g_barrel: 'barrel', g_jar: 'jar', g_bowl: 'bowl', g_orebox: 'orebox', g_keg: 'powder', stool: 'stool' };
function potThing(c, o) { let t = potsT.get(o); if (!t) { const n = o.T?.k || POTS[o.make?.model] || (o.powder ? 'powder' : o.make ? 'crate' : 'urn'); t = o.T || new Thing(c, n, o.x, o.y, o.z, o.ry || 0, .28, .55, .28, { pot: o }, o.id); if (!o.T && !o.make) t.name = 'Clay Pot'; t.src.pot = o; t.own = o.owner || null; potsT.set(o, t); } t.x = o.x; t.y = o.y; t.z = o.z; t.yaw = o.mesh?.rotation.y ?? t.yaw; return t; }
const BRK = { bale: 'hay', hay: 'hay', line: 'washing', crow: 'crow', shed: 'shed', stall: 'stall', mound: 'spoil', fence: 'fence', crop: 'wheat' };
function brThing(c, o) { let t = brT.get(o); if (t) return t; if (o.ruin) return null; let k = o.key ? 'window' : BRK[o.name] || kindOfModel(o.build?.model); if (o.name === 'crop' && ITEMS.f_turnip && /turnip/.test(o.id + (o.drops?.[0]?.[0] || ''))) k = 'turnip'; if (!k || !KIND[k]) return null; const y = o.y ?? c.hgt(o.x, o.z), L = o.col || {}, long = k === 'fence' || k === 'washing';
  t = new Thing(c, k, o.x, o.key ? y + 1.1 : y, o.z, o.yaw || 0, L.hw || (long ? 1.9 : L.r || .7), k === 'washing' ? 1.9 : o.key ? 1 : 1.2, L.hd || (long ? .2 : L.r || .7), { br: o }, 'b' + o.id); if (o.key) { t.b = BUILDINGS[o.key]; t.hx = .5; t.hz = .15; } if (o.name === 'crop') t.give = o.drops?.[0]?.[0]; brT.set(o, t); return t; }
// A distant latch, light or loose good is fair game. Climbing, sitting,
// working a forge and other actions that need your body stay close.
const remoteUse = new Set(['take', 'search', 'light', 'ring', 'lift']);
function withinHand(t, p, d, magic, lifting = false, scale = 1) {
  const u = t.d[1], normal = HANDS[u] || 1.5;
  const lift = lifting || (t.src.pot && u !== 'search' && u !== 'sit');
  const remote = magic && (lift || remoteUse.has(u));
  if (d <= normal * (remote ? 1 : scale)) return true;
  if (!remote) return false;
  const weight = lift ? Math.max(1, 8 * t.hx * t.hz * t.h * 5) :
    u === 'take' ? (ITEMS[itemOf(t)]?.wt || 0) * (t.o.n || 1) : 0;
  return handReach(t, d, normal, true, weight, Math.hypot(t.x-p.x, t.z-p.z) - d);
}
const reachable = (t, p, lifting = false, scale = 1) => !t.off && !t.gone && t.c === G.cell &&
  withinHand(t, p, reach(t, p)[0], R.hasFxP('farhand'), lifting, scale);
const cand = [];
// things somebody wrote down by hand come first: which uses each kind of those stands for, and how close it has to be
const COVER = { container: ['search', .55], station: ['work', 1.9], seat: ['sit', .8], bed: ['sleep', 1.7], board: ['board', 1.8], well: ['drink', 1.8], shrine: ['pray', 2], lamp: ['light', 1.1], item: ['take', .3], sealed: ['look', 3], waystone: ['look', 2.4], boat: ['search', 3], dig: ['look', 1.2], casement: ['window', 1], display: ['take', .3] };
// What has a story of its own comes before the plain thing that it was made from: the brazier of a riddle, somebody's notes on a stand, a town's own board, your things on the pegs. So does whoever stands there
const TOLD = (o, t) => o.kind === 'touch' && o.r !== 0 && Math.abs(o.x - t.x) < 1.5 && Math.abs(o.z - t.z) < 1.5 && Math.hypot(o.x - t.x, o.z - t.z) - Math.min(.8, Math.max(t.hx, t.hz) * .6) < .55;
function covered(t, c) { if (t.cov) return true; const u = t.d[1]; for (const o of c.objs) { if (o.gone) continue; if (u !== 'take' && TOLD(o, t)) return true; const q = COVER[o.kind]; if (!q || q[0] !== u) continue; const d = Math.hypot(o.x - t.x, o.z - t.z) - (u === 'work' || u === 'search' || u === 'take' ? 0 : Math.min(1, Math.max(t.hx, t.hz) * .6)); if (d < q[1]) { if (o.kind !== 'item' && o.kind !== 'display') t.cov = 1; return true; } } return false; }
const EYE = { x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: 1 }, WEAK = { look: 1, heavy: 1, climb: 1, stone: 1 };      // (a tower to look at never comes before its own door)
X.thingFocus = (best, bs, choices) => { const p = G.player, c = G.cell, ix = c && IX.get(c); if (!ix || S.opts?.everything === false || p.carry || p.boat || p.swim || p.dead || p.seat || G.cut || G.combatT > 0 || G.lockOn || p.climb || p.glide) return best; if (p.ride) return best;
  let eye = null; if (S.opts?.fp && G.cam) { const e = G.cam.matrixWorld.elements; EYE.x = e[12]; EYE.y = e[13]; EYE.z = e[14]; EYE.fx = -e[8]; EYE.fy = -e[9]; EYE.fz = -e[10]; eye = EYE; }
  const slow = (p.an?.speed || 0) < 2.4, far = R.hasFxP('farhand'); cand.length = 0;
  const look = t => { if (!t || t.off || t.gone) return; const u = t.d[1], minor = t.o.small || t.src.wild; if (minor && !slow) return; const top = HIGH[u] || 2.25; if (t.y > p.y + top || t.y + t.h < p.y - .7) return; const [d, a] = reach(t, p, eye); if (!withinHand(t, p, d, far) || a > (d < .35 ? 2.2 : minor ? .8 : 1.35)) return;
    cand.push([d + a * (eye ? 2.2 : 1.1) + (LEAN[u] ?? .2) + (eye ? 0 : Math.max(0, Math.abs(t.y + Math.min(t.h, 1.4) * .5 - p.y - .9) - .5) * .3), t]); };
  const gx = Math.floor(p.x / CELL), gz = Math.floor(p.z / CELL); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const t of ix.g.get((gx + i) * 8191 + gz + j) || []) if (Math.abs(t.x - p.x) < 12 && Math.abs(t.z - p.z) < 12 && !(t.src.slot && (t.src.slot.skip?.() || !X.artTest.artOn())) && !(t.src.whole && !t.src.whole.cur)) look(t);
  for (const o of c.pots || []) if (!o.gone && !o.held && Math.abs(o.x - p.x) < (far ? 8 : 2.5) && Math.abs(o.z - p.z) < (far ? 8 : 2.5)) look(potThing(c, o));
  if (c.outdoor) { for (const o of ix.near || []) if (!o.gone && (o.mesh || o.key)) look(brThing(c, o)); if (slow) for (const q of propsNear(p.x, p.z, 3.2)) if (!q.felled || X.propType?.(q) === 'stump') look(q.felled ? stumpOf(c, q) : wild(c, q)); }
  if (!cand.length) return best;
  cand.sort((a, b) => a[0] - b[0]);
  let first = best;
  for (const [s,t] of cand) {
    // Keep the expensive coverage sweep off the per-frame path. The full list
    // needs to resolve lower ranked items only when Nearby actually opens.
    if (!choices && s >= bs) { if (best && !WEAK[t.d[1]]) best.more = true; break; }
    if (best && (WEAK[t.d[1]] || Math.max(t.hx, t.hz) > 1.7) || covered(t, c)) continue;
    if (choices) choices.push({ ob:t, thing:t, score:s });
    if (first === best && s < bs) first = { ob:t, thing:t };
    else if (first) { first.more = true; if (!choices) break; }
    if (!choices) {
      if (best || cand.length > 1) first.more = true;
      break;
    }
  }
  return first;
};
function stumpOf(c, q) { let t = wilds.get('s' + q.id); if (t && t.c === c) return t; if (!/^(tree|palm)$/.test(kindOfWild(q.t) || '')) return null; t = new Thing(c, 'stump', q.x, q.y, q.z, 0, .4 * q.s, .5 * q.s, .4 * q.s, { wild: q }, 's' + q.id); wilds.set('s' + q.id, t); return t; }

// ---------- what it says ----------
const VERB = { search: 'Search', take: 'Take', sit: 'Sit', sleep: 'Sleep', work: 'Use', put: 'Put something down', light: 'Snuff', drink: 'Drink', wash: 'Wash', ring: 'Ring', play: 'Play', time: 'Read the time', turn: 'Turn', far: 'Look through', mirror: 'Look', draw: 'Draw', pat: 'Pat', game: 'Move a piece', window: 'Look in', under: 'Look under', sign: 'Read', board: 'Read', post: 'Read', stone: 'Read', chart: 'Study', text: 'Read', book: 'Read', shake: 'Shake', bush: 'Search', stones: 'Pick up stones', cairn: 'Add a stone', web: 'Clear away', mine: 'Mine', climb: 'Climb over', look: 'Look', pray: 'Pray', heavy: 'Lean on it' };
const lifts = t => !G.player.ride && ((t.o.lift || t.src.pot) && Math.max(t.hx, t.hz) < .8 && t.h < 1.5 || !!X.strong?.(t));
export const canLift = lifts;
X.thingInfo = t => { const o = t.o, r = rec(t), u = t.d[1], theirs = red(t); let verb = o.x || VERB[u] || 'Use', sub = '';
  if (t.src.pot && !['search', 'sit'].includes(u)) verb = 'Lift'; else if (u === 'light') verb = t.dark ? 'Light' : 'Snuff'; else if (u === 'search' && r?.c && !readyToRefill(t, r) && !(S.world.cont[r.c] || []).some(a => a[1] > 0) && S.world.cont[r.c]) sub = 'empty'; else if (o.stay && picked(r) || (u === 'bush' || u === 'shake' || u === 'stones') && picked(r)) sub = 'picked over';
  const shelf = u === 'take' && theirs && !o.stay && !o.x, shut = shelf && X.shelfShut?.(t, itemOf(t));
  const sale = shelf && X.forSale?.(t, itemOf(t), o.n || 1);      // wares.js: whoever stands behind the counter would take the money for it
  if (u === 'take' && theirs && !o.x) verb = shut ? 'Shop is shut' : sale ? 'Buy' : 'Steal'; if (u === 'work' && o.st === 'cook') verb = 'Cook'; if (u === 'spoil') verb = 'Dig'; if (t.k === 'spoil') verb = 'Dig';
  const it = u === 'take' && !o.stay && !Array.isArray(o.it) && ITEMS[itemOf(t)]; const main2 = lifts(t) && verb !== 'Lift' && reachable(t, G.player, true);
  return { name: t.k === 'fruit' && it ? it.name : t.name, verb, red: theirs && !sale && !shut && (u === 'take' || u === 'search'), sub, val: sale ? sale.n : it && !sub ? it.val * (o.n || 1) : 0, two: main2 ? 'Lift' : null }; };
const FRUIT = c => { const r = parseInt(c[0], 16), g = parseInt(c[1], 16), b = parseInt(c[2], 16); return b > g && r > 7 || b >= g && g > r ? 'f_plum' : r > 12 && g > 11 ? 'f_pear' : r > 11 && g > 6 ? 'f_orange' : g >= r ? 'f_pear' : 'f_apple'; };
function itemOf(t) { const it = t.give || t.o.it; if (it === 'fruit') return Math.max(t.hx, t.hz) > .16 && t.h > .22 && t.hx / t.hz < 1.5 && t.hz / t.hx < 1.5 ? 'f_melon' : FRUIT(t.col || 'f60'); if (Array.isArray(it)) return it[strSeed(t.id) % it.length]; return it; }

// ---------- doing it ----------
const say = (s, cls = '') => X.toast?.(s, cls), of = (L, t, k = 0) => L[(strSeed(t.id) + k) % L.length], face = t => { const p = G.player; p.yaw = Math.atan2(t.x - p.x, t.z - p.z); };
const reachAct = (dur = .34) => { G.player.act = { name: 'pickup', t: 0, dur, hitU: 2 }; };
// one line, or a page if there is more to it
const NEW = () => (S.stats.things = (S.stats.things || 0) + 1);
// Old containers cannot distinguish a player's bread from bread rolled as loot.
// Keep every nonempty container intact. Empty household storage stays empty.
const readyToRefill = (t, r) => !mine(t.c) && !r.home && dayOf() - (r.d || 0) >= BACK
  && !(S.world.cont[r.c] || []).some(a => a[1] > 0);
function chest(t, loot, name) {
  const r = note(t);
  if (mine(t.c)) r.home = 1;
  if (!r.c || readyToRefill(t, r)) {
    if (r.c) delete S.world.cont[r.c];
    r.d = dayOf();
    r.c = 't_' + t.id + '@' + r.d;
  }
  return { kind: 'container', cid: r.c, loot, name: name || t.name, owner: ownerOf(t), x: t.x, y: t.y, z: t.z };
}
const USE = {
  search(t) { const P1 = /desk/i.test(t.k) && X.page?.(t); if (P1) { X.sfx?.('open'); return X.say?.(...P1); } reachAct(.3); shake(t); X.sfx?.(t.o.stuff === 'stone' ? 'equip' : 'open'); if (t.o.sting) { G.player.hp = Math.max(1, G.player.hp - 4); say('The bees come out at you.', 'warn'); } X.container?.(chest(t, t.o.loot)); },
  take(t) { const o = t.o, r = rec(t), id = itemOf(t); if (!ITEMS[id]) return USE.look(t); if (o.stay && picked(r)) return say('Nothing left on it for now. Give it a few days.'); const theirs = red(t); if (theirs && !o.stay && X.shelfShut?.(t, id)) return say('The shop is shut.', 'warn'); const n = o.n || 1, sale = theirs && !o.stay && X.forSale?.(t, id, n), own = theirs && !sale; if (R.carried && R.carried() > R.carryMax() + 60) return say('You could not carry one more thing.', 'warn'); if (sale && !X.buyShelf(sale, id, n)) return;
    const source = own && { owner: ownerOf(t), id: t.id, item:id, x:t.x, z:t.z, r:(HANDS[t.d[1]] || 1.5) + Math.max(t.hx,t.hz) }; R.addItem(id, n, source); if (o.stay) { note(t).p = dayOf(); shake(t); } else { taken(t, id); hide(t, true); if (t.src.br) { (S.world.wrecked ||= {})[t.src.br.id] = dayOf(); } if (t.src.pot) { t.src.pot.gone = true; if (t.src.pot.mesh) t.src.pot.mesh.visible = false; } }
    if (o.hurt) { G.player.hp = Math.max(1, G.player.hp - o.hurt); X.sfx?.('hurt'); } reachAct(); X.sfx?.('pick'); X.toast?.(`${ITEMS[id].name}${n > 1 ? ' ×' + n : ''}`, 'loot'); if (t.k === 'flower' || t.k === 'flowers' || ITEMS[id].type === 'ingr') R.gain('forage', 1); if (own) Gm.commit('theft', ITEMS[id].val * n, undefined, undefined, source); emit('take', id); G.focus = null; },
  sit(t) { const p = G.player, cs = Math.cos(t.yaw), sn = Math.sin(t.yaw), long = Math.max(t.hx, t.hz) > .62, along = t.hx >= t.hz; let lx = 0, lz = 0, yaw = t.yaw; if (long) { const dx = p.x - t.x, dz = p.z - t.z, u = dx * cs - dz * sn, w = dx * sn + dz * cs; if (along) lx = clamp(u, -t.hx + .35, t.hx - .35); else lz = clamp(w, -t.hz + .35, t.hz - .35); }
    const back = backOf(t); if (back) yaw = Math.atan2(-back[0], -back[1]); else if (!t.src.inst && !t.src.log || t.k === 'stool' || t.k === 'log' || t.k === 'stump' || t.k === 'bollard') { yaw = Math.atan2(p.x - t.x, p.z - t.z); if (long) { const q = along ? t.yaw : t.yaw + Math.PI / 2; yaw = Math.abs(angDiff(q, yaw)) < Math.PI / 2 ? q : q + Math.PI; } }
    const seatH = back || ['chair', 'pew', 'throne', 'bench'].includes(t.k) ? Math.min(.52, t.h * .58) : clamp(t.h, .28, .72); X.sit?.({ kind: 'seat', x: t.x + lx * cs + lz * sn, z: t.z - lx * sn + lz * cs, y: t.y + (['chair', 'throne', 'pew'].includes(t.k) ? 0 : seatH - .49), yaw, name: t.name, r: 1.2, collider: 1, cell: t.c }); if (p.seat) { X.sfx?.('ui'); } },
  sleep(t) { X.sleep?.({ kind: 'bed', x: t.x, y: t.y, z: t.z, name: t.name, owner: ownerOf(t) }); },
  work(t) { X.craft?.(t.o.st, { kind: 'station', st: t.o.st, name: t.name, x: t.x, y: t.y, z: t.z }); },
  look(t) { if (t.k === 'spoil') return dig(t); if (t.src.pot && !LOOK[t.k]) return lift(t); shake(t, .5); say(of(LOOK[t.k] || LOOK.waste, t)); X.sfx?.('ui'); emit('look', t.id); },
  light(t) { t.dark = !t.dark; glow(t, !t.dark); X.sfx?.(t.dark ? 'poof' : 'fire'); if (!t.dark) V.burst(t.x, t.y + t.h * .7, t.z, [1, .85, .4], 8, 2); else V.smoke?.(t.x, t.y + t.h, t.z); X.toast?.(t.dark ? 'It goes out.' : 'Lit.', '', 'lamp'); },
  drink(t) { if (t.k === 'watertank' && X.heldWater?.(t)) return; use({ kind: 'well', name: t.name }, t); }, pray(t) { use({ kind: 'shrine', name: t.name }, t); }, board() { X.sfx?.('page'); X.board?.({ kind: 'board' }); },
  wash(t) { const p = G.player; V.splash?.(t.x, t.y + t.h * .7, t.z, 8); X.sfx?.('drink'); p.gore = 0; p.wet = 0; X.washed?.(); R.applyFx(p, ['fortSt', 5, 300]); say('Cold water on your face. You feel more awake for it.'); reachAct(.5); },
  ring(t) { X.sfx?.(t.k === 'chimes' ? 'heal' : 'bell'); swing(t); for (const e of G.ents) if (e.ai && !e.dead && e !== G.player && Math.hypot(e.x - t.x, e.z - t.z) < 26) { e.ai.alertT = Math.max(e.ai.alertT || 0, 2); if (!e.asleep && !e.talking && e.t === 'npc') e.yaw = Math.atan2(t.x - e.x, t.z - e.z); } emit('ring', t.id); },
  play(t) { for (let i = 0; i < 4; i++) setTimeout(() => { X.hitSound?.('wood', i === 0 || i === 2); }, i * 190); shake(t, .6); for (const e of G.ents) if (e.t === 'npc' && !e.dead && !e.asleep && Math.hypot(e.x - t.x, e.z - t.z) < 9 && !e.talking) { e.yaw = Math.atan2(t.x - e.x, t.z - e.z); } },
  turn(t) { spin(t); X.sfx?.('lock'); setTimeout(() => X.sfx?.('lock'), 420); if (t.k === 'churn') say('It takes a while to turn. The cream has started to thicken.'); else if (t.k === 'winch' || t.k === 'hoist') say('The rope tightens, and holds.'); else if (t.k === 'orrery') say('The rings turn, each at its own pace, and come slowly to rest.'); else if (t.k === 'globe') say('Coasts go by, and names. A good part of it is blank, and somebody has written a question in the blank.'); else if (t.k === 'bellows') say('They breathe in, and breathe out. The coals answer with a little light.'); },
  time(t) { shake(t, .2); say(`The clock says ${fmtTime()}.`); X.sfx?.('ui'); },
  far() { if (!X.spyglass?.()) return; }, chart(t) { X.sfx?.('page'); if (!chartOf(t)) say('Coastline, roads and hills. You know every place that is marked on it.'); },
  mirror() { X.sfx?.('ui'); const p = G.player, h = p.hp / R.maxHp(), w = R.isEquipped, L = []; L.push(h > .9 ? 'You look well.' : h > .5 ? 'There is a bruise along your jaw that you do not remember getting.' : 'You look half dead. There is blood in your hair.'); const a = S.eq.chest && ITEMS[S.eq.chest], b = S.eq.weapon && ITEMS[S.eq.weapon]; if (a) L.push(`The ${a.name.toLowerCase()} suits you${b ? `, and so does the ${b.name.toLowerCase()}` : ''}.`); if (S.bounty > 0) L.push('It is a face that people have been told to look for.'); if (X.mirrorBox && X.folkTest?.folkReady()) X.mirrorBox(S.name, L); else X.say?.(S.name || 'You', L); },
  draw(t) { t.drawn = !t.drawn; X.sfx?.('equip'); drape(t); X.toast?.(t.drawn ? 'Drawn back. Light comes in.' : 'Drawn.', '', 'curtain'); },
  pat(t) { shake(t, .35); X.sfx?.('ui'); X.bark?.({ x: t.x, y: t.y, z: t.z, h: t.h }, t.o.snd); say(of(PAT[t.k] || PAT.cat, t, (Math.random() * 3) | 0)); const p = G.player; p.st = Math.min(R.maxSt(), p.st + 20); emit('pat', t); },
  game(t) { shake(t, .2); X.sfx?.('ui'); const r = note(t); r.n = (r.n || 0) + 1; say(['You move one piece. Whoever comes back to this game will notice.', 'You take back the move, and make a better one.', 'Three moves from the end, if the other side does not see it.', 'You turn the board around and look at it from the other chair.'][(r.n - 1) % 4]); },
  window(t) { peek(t); },
  under(t) { const r = note(t); shake(t, .3); if (picked(r)) return say('Bare boards. You have looked already.'); r.p = dayOf(); const h = (strSeed(t.id) + dayOf()) % 9, find = h === 0 ? ['gold', 3 + (dayOf() * 7) % 9] : h === 1 ? ['y_key', 1] : h === 2 ? ['lockpick', 1] : null; if (!find) return say('Bare boards, and dust.'); const own = red({ ...t, own: t.c.outdoor || mine(t.c) ? null : t.c.owner, d: t.d }); R.addItem(find[0], find[1], own && { owner: t.c.owner, id: t.id }); X.sfx?.('pick'); X.toast?.(`${ITEMS[find[0]].name}${find[1] > 1 ? ' ×' + find[1] : ''}`, 'loot'); },
  sign(t) { X.sfx?.('page'); const L = signText(t); say(L); }, post(t) { signpost(t); }, stone(t) { grave(t); },
  text(t) { const P1 = X.page?.(t); if (P1) return X.say?.(...P1); X.say?.(t.name, t.k === 'combinesign' || t.k === 'pricetag' ? [of(COMBINE, t)] : t.k === 'slate' ? of(SLATES, t) : of(PAGES, t)); }, book(t) { const P1 = X.page?.(t); if (P1) return X.say?.(...P1); readBook(t); },
  put(t) { putDown(t); },
  shake(t) { const p = G.player, q = t.src.wild; reachAct(.5); X.sfx?.('pick'); if (q) { for (let i = 0; i < 9; i++) V.leaf(t.x + (Math.random() - .5) * 2.4, t.y + 2.4 + Math.random() * 1.6, t.z + (Math.random() - .5) * 2.4, [.4, .7, .28]); } const r = note(t); if (picked(r)) return say('Leaves, and nothing else.'); r.p = dayOf(); const s = t.sort || '', a = Math.random(), drop = (id, n) => Gm.dropItem(id, n, p.x + Math.sin(p.yaw + (Math.random() - .5) * 2) * 1.1, p.z + Math.cos(p.yaw + (Math.random() - .5) * 2) * 1.1, true);
    if (/^apple/.test(s)) { drop('f_apple', 2 + ((Math.random() * 3) | 0)); return say('Apples come down around you.'); } if (/^palm/.test(s) || t.k === 'palm') { drop('f_coconut', 1 + (a < .4 ? 1 : 0)); return say('A coconut comes down, closer than you would like.'); } if (a < .16) { drop('f_egg', 1); return say('An egg falls out of a nest, and lands in the grass whole.'); } if (a < .34) { drop('i_feather', 1); return say('A feather comes down, turning.'); } if (a < .62) { drop('m_wood', 1); return say('A dead branch comes away.'); } say('Leaves come down. Nothing else does.'); },
  bush(t) { const r = note(t); reachAct(.4); X.sfx?.('pick'); for (let i = 0; i < 5; i++) V.leaf(t.x + (Math.random() - .5), t.y + .5 + Math.random() * .5, t.z + (Math.random() - .5), [.35, .65, .25]); if (picked(r)) return say('You have been through this one.'); r.p = dayOf(); const a = Math.random(), id = a < .24 ? 'i_hollin' : a < .34 ? 'i_sunwort' : a < .42 ? 'i_feather' : a < .46 ? 'f_egg' : a < .49 ? 'gold' : null; if (!id) return say('Leaves, twigs and a beetle.'); const n = id === 'gold' ? 1 + ((Math.random() * 4) | 0) : 1 + (Math.random() < .4 ? 1 : 0); R.addItem(id, n); X.toast?.(`${ITEMS[id].name}${n > 1 ? ' ×' + n : ''}`, 'loot'); R.gain('forage', 1.5); emit('take', id); },
  stones(t) { const r = note(t); reachAct(.4); if (picked(r)) return say('You have already taken the loose ones.'); r.p = dayOf(); const n = 2 + ((strSeed(t.id) + dayOf()) % 3); R.addItem('x_stones', n); X.sfx?.('pick'); X.toast?.(`${ITEMS.x_stones.name} ×${n}`, 'loot'); if (Math.random() < .05) { R.addItem('gem_garnet', 1); X.toast?.('Garnet', 'loot'); } },
  mine(t) { const r = note(t); if (picked(r)) return say('Worked out. The rest is too deep to reach.'); if (!S.inv.some(e => ITEMS[e.id]?.tool === 'pick')) return X.toast?.('There is ore in the rock. You need a pickaxe.', 'warn'), X.sfx?.('deny'); r.p = dayOf(); G.player.act = { name: 'chop', t: 0, dur: .7, hitU: 2 }; X.sfx?.('anvil'); V.dust(t.x, t.y + .8, t.z, 8); const id = ['o_iron', 'o_iron', 'o_copper', 'o_copper', 'o_silver'][strSeed(t.id) % 5], n = 1 + (strSeed(t.id) >> 3) % 2; R.addItem(id, n); X.toast?.(`${ITEMS[id].name}${n > 1 ? ' ×' + n : ''}`, 'loot'); R.gain('forage', 4); emit('take', id); },
  climb(t) { const p = G.player, a = t.hx >= t.hz ? t.yaw : t.yaw + Math.PI / 2, nx = Math.sin(a), nz = Math.cos(a), side = Math.sign((p.x - t.x) * nx + (p.z - t.z) * nz) || 1, q = { x: p.x - nx * side * 1.75, z: p.z - nz * side * 1.75 }, y = p.y; if (G.cell.col.resolve(q, .34, y) || Math.abs(G.cell.hgt(q.x, q.z) - y) > 1.3) return say('No clear ground on the other side.'); p.x = q.x; p.z = q.z; p.y = G.cell.hgt(q.x, q.z); p.vx = p.vz = 0; X.sfx?.('land'); R.gain('acrobatics', .4); reachAct(.25); },
  cairn(t) { const r = note(t); if (picked(r)) return say('Your stone is still on top.'); r.p = dayOf(); r.n = (r.n || 0) + 1; reachAct(.5); X.sfx?.('land'); say(['You add a stone to the pile, as everyone does who passes.', 'You find a flat one, and it sits well.', 'You add a stone. Yours from last time is still there, two down.'][Math.min(2, r.n - 1)]); R.applyFx(G.player, ['fortSt', 10, 600]); },
  web(t) { note(t).g = dayOf(); reachAct(.5); V.dust(t.x, t.y + 1, t.z, 5); X.sfx?.('snap'); hide(t, true); G.focus = null; if (Math.random() < .45) { R.addItem('i_silk', 1); X.toast?.(ITEMS.i_silk.name, 'loot'); emit('take', 'i_silk'); } else say('It comes away in your hands.'); },
  heavy() { say('Too heavy to lift. Lean on it, and it slides.'); },
};
// what the game already knows how to do with one of its own objects
function use(ob, t) { const f = G.focus; G.focus = { ob: { ...ob, x: t.x, y: t.y, z: t.z, r: 3, id: t.id } }; Gm.interact(); G.focus = f; }
function dig(t) { const o = t.src.br; if (!S.inv.some(e => ITEMS[e.id]?.tool === 'shovel')) { X.toast?.('Soft, and turned not long ago. A shovel would open it.', 'warn'); X.sfx?.('deny'); return; } G.player.act = { name: 'chop', t: 0, dur: .8, hitU: 2 }; X.sfx?.('land'); if (o) X.wreckTest.smash(o, 'hit'); G.focus = null; }
X.useThing = t => { const p = G.player; if (!t || t.off || t.gone || away(rec(t)) || p.act || G.menu || p.dead || !reachable(t, p)) return; face(t); NEW(); if (t.src.pot && t.d[1] !== 'search' && t.d[1] !== 'sit') return lift(t); (USE[t.d[1]] || USE.look)(t); emit('use', t.k, t); };
// ---------- a tap on the thing itself ----------
// A quick tap on the view means "that one": whatever is under the finger is used, and if it is too far off you walk to it first.
const O3 = new THREE.Vector3(), D3 = new THREE.Vector3();
function along(x, y, z, r) { const a = x - O3.x, b = y - O3.y, c = z - O3.z, k = a * D3.x + b * D3.y + c * D3.z; if (k < .2) return null; const o = Math.sqrt(Math.max(0, a * a + b * b + c * c - k * k)); return o < r + k * .012 ? [k, o] : null; }
function through(t, pad) { const cs = Math.cos(t.yaw), sn = Math.sin(t.yaw), ox = O3.x - t.x, oz = O3.z - t.z, o = [ox * cs - oz * sn, O3.y - t.y - t.h / 2, ox * sn + oz * cs], d = [D3.x * cs - D3.z * sn, D3.y, D3.x * sn + D3.z * cs], h = [t.hx + pad, t.h / 2 + pad, t.hz + pad]; let a = 0, b = 1e9; for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-6) { if (Math.abs(o[i]) > h[i]) return null; continue; } let u = (-h[i] - o[i]) / d[i], v = (h[i] - o[i]) / d[i]; if (u > v) [u, v] = [v, u]; a = Math.max(a, u); b = Math.min(b, v); if (a > b) return null; } return a > .2 ? a : null; }      // (not what the lens itself is inside of)
export function under(sx, sy, max = 15) { const p = G.player, c = G.cell, ix = c && IX.get(c); if (!p || !ix) return null; const w = innerWidth, h = innerHeight; G.cam.updateMatrixWorld(); O3.setFromMatrixPosition(G.cam.matrixWorld); D3.set(sx / w * 2 - 1, 1 - sy / h * 2, .5).unproject(G.cam).sub(O3).normalize(); let best = null, bs = 1e9; const near = (x, z) => Math.abs(x - p.x) < max && Math.abs(z - p.z) < max, take = (s, f) => { if (s < bs) { bs = s; best = f; } };
  const n = Math.ceil(max / CELL), gx = Math.floor(p.x / CELL), gz = Math.floor(p.z / CELL), seen = new Set(); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const t of ix.g.get((gx + i) * 8191 + gz + j) || []) { if (seen.has(t) || t.off || !near(t.x, t.z) || covered(t, c)) continue; seen.add(t); const small = Math.max(t.hx, t.hz, t.h / 2) < .3, k = through(t, small ? .10 : .03); if (k != null) take(k - (small ? .7 : 0) + (t.o.small ? .6 : 0) + (t.d[1] === 'look' ? .3 : 0), { ob: t, thing: t }); }
  for (const o of c.pots || []) if (!o.gone && !o.held && near(o.x, o.z)) { const t = potThing(c, o), k = through(t, .10); if (k != null) take(k - .4, { ob: t, thing: t }); }
  if (c.outdoor) { for (const o of ix.near || []) if (!o.gone && (o.mesh || o.key)) { const t = brThing(c, o), k = t && !covered(t, c) && through(t, .05); if (k) take(k, { ob: t, thing: t }); } for (const q of propsNear(p.x, p.z, 9)) { const t = !q.felled && wild(c, q), k = t && through(t, .05); if (k) take(k + .8, { ob: t, thing: t }); } }
  for (const o of c.objs) {
    if (o.gone || !near(o.x, o.z) || o.kind === 'plant' && X.picked(o.id)) continue;
    const door = o.kind === 'door', crop = o.sill && o.plant;
    // Window coordinates already refer to the centre of the pane and the stem.
    const h = crop ? .1 : o.sill ? 0 : door ? 1.1 : o.kind === 'item' ? .12 : .6;
    const k = along(o.x, (o.y || 0) + h, o.z, crop ? .19 : door ? .95 : o.kind === 'item' ? .28 : .55);
    if (k) take(k[0] + k[1] - (crop ? .9 : .5), { ob:o });
  }
  const stock = visibleStock(c);
  if (stock) for (const o of stock.values()) {
    if (o.kind !== 'display' || !o.mesh.visible || S.world.taken[o.id] || !near(o.x,o.z)) continue;
    const k = along(o.x,o.y,o.z,.13);
    if (k) take(k[0] + k[1] * 2 - .85, { ob:o });
  }
  for (const e of G.ents) { if (e === p || e.gone || !near(e.x, e.z) || e === p.ride) continue; if (e.dead ? !e.loot?.length : e.t !== 'npc' && !e.def?.pet && !e.def?.mount && !e.yielded && !X.canHail?.(e) || e.hostilePC && !e.dead) continue; const k = along(e.x, (e.y || 0) + (e.dead ? .3 : (e.h || 1.7) * .55), e.z, e.dead ? .7 : .55); if (k) take(k[0] - .3, { ent: e }); }
  return best; }
const spot = f => f.ent || f.ob, inReach = (f, p) => f.thing ? reachable(f.thing, p, false, .92) : f.ent ? Math.hypot(f.ent.x - p.x, f.ent.z - p.z) < 2.0 + (f.ent.r || .4) : f.ob.kind === 'display' ? displayReach(f.ob) : fixtureReach(f.ob, undefined, .85);
let goal = null; const busy = p => p.dead || G.menu || G.cut || p.act || p.boat || p.swim || p.climb || p.glide || p.ride || p.seat || G.combatT > 0 || G.lockOn;
const doIt = f => { const p = G.player, s = spot(f); p.yaw = Math.atan2(s.x - p.x, s.z - p.z); // Tapping a stall points at the goods. Confirm price or theft before transferring.
  if (f.ob?.kind === 'display') return X.nearby?.(f.ob);
  G.focus = f; Gm.interact(); };
X.tapWorld = (sx, sy) => { const p = G.player; goal = null; if (!p || busy(p) || p.carry || S.opts?.everything === false) return false; const f = under(sx, sy); if (!f) return false; X.sfx?.('ui'); if (inReach(f, p)) doIt(f); else goal = { f, t: 0, d: 1e9, stuck: 0 }; return true; };
// walking there: the stick is moved for you, and lets go the moment you touch it yourself
X.walkStep = (I, own) => { if (!goal) return; const p = G.player, f = goal.f, s = spot(f); if (own || !p || busy(p) || s.gone || s.off || I.jumpTap || I.atk) { goal = null; return; } if (inReach(f, p)) { goal = null; I.mx = I.my = 0; p.an.speed = 0; doIt(f); return; }
  const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz), a = G.camYaw; if (d < goal.d - .15) { goal.d = d; goal.stuck = 0; } else goal.stuck++; goal.t++; if (goal.stuck > 45 || goal.t > 900) { goal = null; return; } const k = d > 3 ? .92 : .6, ux = dx / d, uz = dz / d; I.mx = (Math.cos(a) * ux - Math.sin(a) * uz) * k; I.my = -(Math.sin(a) * ux + Math.cos(a) * uz) * k; I.sprint = false; };
X.useTwo = () => { const t = G.focus?.thing; if (!t || G.player.act || G.menu || !lifts(t) || !reachable(t, G.player, true)) return false; face(t); lift(t); return true; };

// ---------- lifting ----------
// The thing becomes one of the loose pots of touch.js, which can already be carried, set down and thrown.
function lift(t) { const p = G.player, c = G.cell; if (t.x0 === undefined) { t.x0 = t.x; t.y0 = t.y; t.z0 = t.z; } if (Math.max(t.hx, t.hz) > .5) X.liftedBig?.(t); let o = t.src.pot; if (!o) { const m = solid(t); if (!m) return say('It does not come loose.'); c.group.add(m); o = { kind: 'pot', id: 't:' + t.id, x: t.x, y: t.y, z: t.z, ry: t.yaw, owner: ownerOf(t), mesh: m, big: t.hx > .35, T: t, gone: false }; hide(t, true); lose(t); (c.pots ||= []).push(o); t.src = { pot: o, was: t.src }; if (t.src.was.br) (S.world.wrecked ||= {})[t.src.was.br.id] = dayOf(); X.solidGone?.(c, t); }
  if (red(t) && !o.told) { o.told = 1; X.movedGoods?.({ owner: ownerOf(t), x: t.x, z: t.z }); }
  o.held = true; p.carry = o; p.act = { name: 'pickup', t: 0, dur: .3, hitU: 2 }; G.focus = null; X.sfx?.('pick'); X.toast?.(G.touch ? 'Lifted. Attack throws it; Block or Use sets it down.' : 'Lifted. Attack throws it; E or block sets it down.', '', 'carrytip'); }
// touch.js has set it down, or it has broken on what it hit
{ const d0 = X.potDown; X.potDown = o => { d0?.(o); const t = o.T; if (!t) return; note(t).m = [+o.x.toFixed(2), +o.y.toFixed(2), +o.z.toFixed(2), +(o.mesh?.rotation.y || 0).toFixed(2)]; t.x = o.x; t.y = o.y; t.z = o.z; if (S.world.moved) delete S.world.moved[o.id]; }; }
X.potBroke = o => { const t = o.T; if (!t) return false; if (S.world.pots) delete S.world.pots[o.id]; spill(t); return true; };
// broken: what was in it is on the ground, and the pieces are firewood
function spill(t) {
  const { o, x, z } = t;
  if (away(rec(t))) return;
  if (o.loot || rec(t)?.c) {
    const rows = R.contOf(chest(t, o.loot));
    for (const [id, n, origins] of rows) if (n > 0)
      Gm.dropItem(id, n, x + (Math.random() - .5) * 1.1, z + (Math.random() - .5) * 1.1, true, origins);
    delete S.world.cont[note(t).c];
  }
  if (o.stuff === 'wood') Gm.dropItem('m_wood', 1, x + (Math.random() - .5), z + (Math.random() - .5), true);
  const r = taken(t);
  delete r.m; delete r.c; delete r.d;
}
function burst(t) { V.burst(t.x, t.y + t.h * .5, t.z, t.o.dust || [.7, .55, .35], 14, 4.5); V.dust(t.x, t.y + .15, t.z, 8); X.hitSound?.(t.o.stuff || 'wood', true); X.sfx?.('land'); S.stats.wrecked = (S.stats.wrecked || 0) + 1; if (t.src.pot) { t.src.pot.gone = true; if (t.src.pot.mesh) t.src.pot.mesh.visible = false; } else hide(t, true); spill(t); if (red(t) && !(G.combatT > 0)) Gm.commit('theft', 4); }
// any weapon breaks what is made to break: barrels, crates, jars, chairs
{ const s0 = X.swingWorld; X.swingWorld = (p, far, arc, w, mv) => { s0?.(p, far, arc, w, mv); const c = G.cell, ix = c && IX.get(c); if (!ix || p !== G.player) return; const gx = Math.floor(p.x / CELL), gz = Math.floor(p.z / CELL), hit = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const t of ix.g.get((gx + i) * 8191 + gz + j) || []) { if (!t.o.hits || t.off || t.cov || t.y > p.y + 1.6 || t.y + t.h < p.y - .3) continue; const [d, a] = reach(t, p); if (d < Math.min(far, 2.2) && (mv?.aoe || a < arc * .8 + .1)) hit.push([d, t]); }
    hit.sort((a, b) => a[0] - b[0]); for (const [, t] of hit.slice(0, mv?.aoe ? 4 : 1)) { if (covered(t, c)) continue; const k = w ? w.wtype : 'fist'; t.dmg = (t.dmg || 0) + (k === 'axe' || k === 'hammer' || k === 'mace' ? 1.6 : k === 'fist' ? .4 : 1) * (w?.twoH ? 1.4 : 1); X.wearUse?.('weapon', 1); G.hitStop = .03; if (t.dmg >= t.o.hits) burst(t); else { shake(t, 1.4); X.hitSound?.(t.o.stuff || 'wood', false); V.dust(t.x, t.y + t.h * .6, t.z, 3); } } }; }

// ---------- it moves when you touch it ----------
const live = [];
function stage(t) { if (t.wob) return t.wob; const m = solid(t); if (!m) return null; t.c.group.add(m); hide(t, true); t.off = false; return t.wob = { m, t, k: 0 }; }
const settle = w => { w.t.wob = null; w.m.removeFromParent(); const s = w.t.src; if (s.log || s.t) w.m.children[0].geometry.dispose(); if (!w.t.src.pot && !away(rec(w.t))) hide(w.t, false); };
function moving(t, dur, step, keep) { if (Math.max(t.hx, t.hz) > 2.2 || t.h > 3.4 || t.src.wild || t.src.pot || t.src.br) return null; const w = stage(t); if (!w) return null; w.k = 0; w.dur = dur; w.step = step; w.keep = keep; if (!live.includes(w)) live.push(w); return w; }
const shake = (t, k = 1) => moving(t, .32, (m, u) => { m.rotation.z = Math.sin(u * 22) * .045 * k * (1 - u); m.rotation.x = Math.cos(u * 17) * .025 * k * (1 - u); });
const swing = t => moving(t, 1.8, (m, u) => { m.rotation.z = Math.sin(u * 20) * .22 * (1 - u) * (1 - u); });
function spin(t) { const flat = t.h < Math.min(t.hx, t.hz) * 1.2, thin = t.hx < t.hz ? 'x' : 'z', up = t.k === 'orrery' || t.k === 'churn' || flat; return moving(t, 1.6, (m, u) => { const a = (1 - (1 - u) * (1 - u)) * TAU, q = m.children[0]; q.userData.m0 ||= q.matrix.clone(); _a.makeTranslation(0, up ? 0 : t.h / 2, 0); _b.identity(); if (up) _b.makeRotationY(a); else if (thin === 'x') _b.makeRotationX(a); else _b.makeRotationZ(a); q.matrix.copy(_a).multiply(_b).multiply(_a.invert()).multiply(q.userData.m0); }); }
const drape = t => moving(t, .5, (m, u) => { const k = t.drawn ? 1 - .7 * u : .3 + .7 * u, q = t.hx >= t.hz; m.scale.set(q ? k : 1, 1, q ? 1 : k); }, true);
function animate(dt) { for (let i = live.length - 1; i >= 0; i--) { const w = live[i]; w.k += dt; const u = Math.min(1, w.k / w.dur); w.step(w.m, u); if (u >= 1) { live.splice(i, 1); if (!(w.keep && w.t.drawn)) settle(w); } } }
// a flame goes out: the flame itself is folded away, and glass stops shining
function glow(t, on) { const s = t.src; let g = null, a = 0, b = 0; if (s.t) { const me = partMesh(t); if (!me) return; const F = me.geometry.getAttribute('aFx'), P = me.geometry.getAttribute('position'), J = (me.userData.own || me.geometry).index.array; if (!F) return; t.lit ||= new Map(); own(me); const I = me.geometry.index.array; let top = -1e9, low = 1e9; for (let q = 0; q < s.t.length; q += 2) for (let i = s.t[q] * 3, e = i + s.t[q + 1] * 3; i < e; i++) { const y = P.getY(J[i]); top = Math.max(top, y); low = Math.min(low, y); }
      for (let q = 0; q < s.t.length; q += 2) for (let i = s.t[q] * 3, e = i + s.t[q + 1] * 3; i < e; i += 3) { const v = J[i], f = F.array[v * 3 + 2]; if (on ? !t.lit.has(i) : !(f > 0 || t.k === 'candle' && Math.min(P.getY(J[i]), P.getY(J[i + 1]), P.getY(J[i + 2])) > low + (top - low) * .72)) continue; if (!on) { t.lit.set(i, f); if (t.k === 'candle' || t.k === 'candles') I[i + 1] = I[i + 2] = I[i]; else for (const c of [J[i], J[i + 1], J[i + 2]]) F.array[c * 3 + 2] = 0; } else { I[i] = J[i]; I[i + 1] = J[i + 1]; I[i + 2] = J[i + 2]; const f0 = t.lit.get(i); if (f0) for (const c of [J[i], J[i + 1], J[i + 2]]) F.array[c * 3 + 2] = f0; } } if (on) t.lit.clear(); F.needsUpdate = true; me.geometry.index.needsUpdate = true; return; }
  if (s.log) { g = s.log.geometry; a = s.a; b = s.b; } if (g) { const F = g.getAttribute('aFx'); if (!F) return; s.fx ||= F.array.slice(a * 3, b * 3); for (let i = a; i < b; i++) F.array[i * 3 + 2] = on ? s.fx[(i - a) * 3 + 2] : 0; F.needsUpdate = true; }
  const c = t.c; for (const f of c.glows || []) if (Math.hypot(f.x - t.x, f.z - t.z) < 1.1) { if (!on) { f.c0 ||= f.c; f.c = [0, 0, 0]; } else if (f.c0) f.c = f.c0; } for (const e of c.emit || []) if (e.x != null && Math.hypot(e.x - t.x, e.z - t.z) < 1.1) e.off = !on; }
// which side the back of a chair is on: where the wood stands above the seat
function backOf(t) { if (t.back !== undefined) return t.back; t.back = null; const g = solid(t); if (!g) return null; const m = g.children[0], P = m.geometry.getAttribute('position'), v = new THREE.Vector3(); let x = 0, z = 0, n = 0; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrix); if (v.y > t.h * .72) { x += v.x; z += v.z; n++; } } if (t.src.log || t.src.t) m.geometry.dispose(); if (!n || t.h < .6) return null; x /= n; z /= n; const l = Math.hypot(x, z); if (l < .1) return null; const cs = Math.cos(t.yaw), sn = Math.sin(t.yaw); x /= l; z /= l; if (Math.abs(x) > Math.abs(z)) { x = Math.sign(x); z = 0; } else { z = Math.sign(z); x = 0; } return t.back = [x * cs + z * sn, -x * sn + z * cs]; }

// ---------- reading ----------
const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'], toward = (dx, dz) => DIRS[((Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) % 8) + 8) % 8];
const spotsNear = (x, z, n) => { const c = G.cells.vale, L = []; if (!c) return L; for (const k in MAPN) { const s = k === 'halwick' ? { x: 0, z: 0 } : c.spots[k]; if (!s) continue; const d = Math.hypot(s.x - x, s.z - z); if (d > 25) L.push([d, k, s]); } return L.sort((a, b) => a[0] - b[0]).slice(0, n); };
const paces = d => d < 120 ? 'close by' : d < 900 ? `${Math.round(d / 50) * 50} paces` : `${Math.round(d / 500) / 2} miles`.replace('1 miles', '1 mile').replace('0.5 miles', 'half a mile');
function signpost(t) { if (!t.c.outdoor || t.c.far || t.c.id !== 'vale') return say('An arrow, and a word in the local hand. The arrow points the way the road goes.'); const L = spotsNear(t.x, t.z, 6).filter(q => landOf(q[2].x, q[2].z) === landOf(t.x, t.z) || q[0] < 400), told = S.world.told || (S.world.told = {}); if (!L.length) return say('The boards have lost their paint.'); let n = 0; for (const [, k] of L) if (!S.world.found[k] && !told[k]) { told[k] = 1; n++; }
  const cut = t.c.objs.find(o => o.kind === 'touch' && o.id === 'sign' && Math.hypot(o.x - t.x, o.z - t.z) < 2.6)?.say;      // what somebody has written on this one (places.js)
  X.say?.('Signpost', [...(cut ? [cut] : []), ...L.map(([d, k, s]) => `${placeName(k)}: ${toward(s.x - t.x, s.z - t.z)}, ${paces(d)}`)], { foot: n ? `${n} new ${n > 1 ? 'places' : 'place'} marked on your map.` : '' }); }
function chartOf(t) { const p = G.player, c = G.cells.vale; if (!c || t.c.far) return false; const x = t.c.id === 'vale' ? p.x : t.c.b?.x ?? 0, z = t.c.id === 'vale' ? p.z : t.c.b?.z ?? 0, told = S.world.told || (S.world.told = {}); for (const [d, k, s] of spotsNear(x, z, 40)) { if (S.world.found[k] || told[k]) continue; if (d > 1600) break; told[k] = 1; X.toast?.(`The chart shows ${placeName(k)}, to the ${toward(s.x - x, s.z - z)}. You mark it on your map.`, 'quest'); return true; } return false; }
function signText(t) { const b = t.src.slot?.b || t.src.slot?.parent?.b || t.c.b; if (b) { const c = G.cells.vale, d = c?.objs.find(o => o.kind === 'door' && o.to === 'in_' + b.key), h = d?.hours, hh = v => { const q = v % 24; return `${((q + 11) % 12) + 1} ${q < 12 ? 'in the morning' : q < 18 ? 'in the afternoon' : 'at night'}`; }; return `${b.name}.${h ? ` Open from ${hh(h[0])} until ${hh(h[1])}.` : ''}`; } const L = spotsNear(t.x, t.z, 0), c = G.cells.vale; let best = null, bd = 60; if (t.c === c) for (const k in MAPN) { const s = k === 'halwick' ? { x: 0, z: 0 } : c.spots[k]; if (s) { const q = Math.hypot(s.x - t.x, s.z - t.z); if (q < bd) { bd = q; best = k; } } } return best ? `${placeName(best)}.` : t.label ? `${t.label}.` : 'The paint has gone. You can feel the letters with a thumb, but not read them.'; }
function grave(t) { const h = strSeed(t.id), f = h % 2 ? 'f' : 'm', nm = `${FIRST[f][(h >>> 1) % 20]} ${LAST[(h >>> 6) % 20]}`, age = 3 + (h >>> 11) % 80; X.say?.(nm, [`${age} years.`, EPITAPH[(h >>> 4) % EPITAPH.length]]); emit('look', t.id); }
const SHELF = ['b_law', 'b_wars', 'b_peoples', 'b_luck', 'b_lamp', 'b_bestiary', 'b_cat', 'b_tusk', 'b_plumb', 'b_dice', 'b_socks', 'b_watch', 'b_alch', 'b_pearler'];
function readBook(t) { const L = SHELF.filter(k => ITEMS[k]), id = L[strSeed(t.id) % L.length], d = ITEMS[id], own = red(t); S.books && (S.books[id] = 1); X.sfx?.('page'); const c = card({ title: esc(d.name), cls: 'sm', body: `<p class="say" style="white-space:pre-wrap">${esc(d.text)}</p>`, foot: `<button class="${own ? 'warn' : 'pri'}" data-a="take">${own ? 'Steal it' : 'Take it'}</button><button data-a="close">Put it back</button>` }); bind(c, { take: () => { close(); const source = own && { owner: ownerOf(t), id: t.id, item:id, x:t.x, z:t.z, r:(HANDS[t.d[1]] || 1.5) + Math.max(t.hx,t.hz) }; R.addItem(id, 1, source); taken(t, id); hide(t, true); X.sfx?.('pick'); X.toast?.(d.name, 'loot'); if (own) Gm.commit('theft', d.val, undefined, undefined, source); emit('take', id); G.focus = null; } }); open(c, { name: 'book' }); }
// through a window: who is in, and what they are doing
X.lookIn = b => peek({ b });
function peek(t) { const b = t.b || t.src.slot?.b || t.src.slot?.parent?.b; if (!b) return say(isNight() ? 'Dark inside, and a shape that may be a chair.' : 'Your own face, and a room behind it.'); const cell = 'in_' + b.key, h = hourOf(), L = []; for (const k in NPCS) { if (!npcAlive(k)) continue; const w = whereIs(NPCS[k], h); if (!w || w.gone || w.cell !== cell) continue; L.push([NPCS[k].name.split(',')[0], w.spot === 'bed' || w.sleep || w.pose?.sleep]); } const names = q => q.length === 1 ? q[0] : `${q.slice(0, -1).join(', ')} and ${q[q.length - 1]}`, up = L.filter(q => !q[1]).map(q => q[0]), abed = L.filter(q => q[1]).map(q => q[0]);
  const s = []; if (up.length) s.push(`${names(up.slice(0, 4))}${up.length > 4 ? ' and others' : ''} ${up.length > 1 ? 'are' : 'is'} inside.`); if (abed.length) s.push(`${names(abed.slice(0, 3))} ${abed.length > 1 ? 'are' : 'is'} asleep.`); if (!s.length) s.push(isNight() ? 'It is dark, and nothing moves.' : 'Nobody is in, as far as you can see.'); X.sfx?.('ui'); say(s.join(' ')); emit('peek', b.key); }
// something out of your pack, put down on a table and left there
function putDown(t) { const L = S.inv.filter(i => !R.isEquipped(i.id) && !ITEMS[i.id].quest && ITEMS[i.id].type !== 'weapon' || !R.isEquipped(i.id) && ITEMS[i.id].type === 'weapon'); const c = card({ title: esc(t.name), sub: 'Put something down', cls: 'sm', body: `<div class="rows">${L.map(i => `<button class="row" data-a="put" data-id="${i.id}">${icon(itemIcon(i.id))}<span>${esc(ITEMS[i.id].name)}</span>${i.n > 1 ? `<small>×${i.n}</small>` : ''}</button>`).join('') || '<p class="dim">Your pack is empty.</p>'}</div>`, foot: '<button data-a="close">Done</button>' });
  bind(c, { put: d => { close(); const p = G.player, e = S.inv.find(i => i.id === d.id); if (!e) return; const origins = R.takeItem(d.id, 1); const cs = Math.cos(t.yaw), sn = Math.sin(t.yaw), dx = p.x - t.x, dz = p.z - t.z, lx = clamp(dx * cs - dz * sn, -t.hx + .16, t.hx - .16) * .8, lz = clamp(dx * sn + dz * cs, -t.hz + .14, t.hz - .14) * .7; Gm.dropItem(d.id, 1, t.x + lx * cs + lz * sn, t.z - lx * sn + lz * cs, true, origins); const q = S.world.drops[S.world.drops.length - 1], ob = G.cell.objs.find(o => o.drop === q); q.y = t.y + t.h + .01; if (ob) { ob.y = q.y; if (ob.mesh) ob.mesh.position.y = q.y; } X.sfx?.('equip'); } }); open(c, { name: 'putdown' }); }

// ---------- keeping it up ----------
// taken things are gone when you come back, moved ones are where you left them
function apply(c, ix) { const T = S.world.things || {}; for (; ix.n < ix.all.length; ix.n++) { const t = ix.all[ix.n], r = T[t.id]; if (!r) continue; if (away(r)) hide(t, true); else if (r.m) { const m = solid(t); if (!m) { (ix.wait ||= []).push(t); continue; } bring(c, t, m, r.m); } } }
function bring(c, t, m, at) { if (t.x0 === undefined) { t.x0 = t.x; t.y0 = t.y; t.z0 = t.z; } X.solidGone?.(c, t); c.group.add(m); hide(t, true); lose(t); const o = { kind: 'pot', id: 't:' + t.id, x: at[0], y: at[1], z: at[2], ry: at[3], owner: ownerOf(t), mesh: m, big: t.hx > .35, T: t, gone: false }; m.position.set(at[0], at[1], at[2]); m.rotation.y = at[3]; t.src = { pot: o, was: t.src }; t.x = at[0]; t.y = at[1]; t.z = at[2]; t.off = false; (c.pots ||= []).push(o); X.heapUp?.(c, o); }
let tN = 0, dayN = -1;
function prune() { const T = S.world.things; if (!T) return; for (const id in T) { const r = T[id]; if (r.g != null && !away(r)) { delete r.g; delete r.m; } if (r.p != null && !picked(r)) delete r.p; if (r.c && !r.home && dayOf() - (r.d || 0) >= BACK * 3 && !(S.world.cont[r.c] || []).some(a => a[1] > 0)) { delete S.world.cont[r.c]; delete r.c; delete r.d; } if (!Object.keys(r).length) delete T[id]; } }
function tick(dt) { const c = G.cell, p = G.player; if (!c || !p || !S?.world) return; if (live.length) animate(dt); if ((tN -= dt) > 0) return; tN = .3; let ix = IX.get(c); if (!ix) { if (c.id === 'vale' && !c._artSet) return; ix = build(c); } else more(c, ix); if (ix.n < ix.all.length) apply(c, ix); if (ix.wait?.length) { const W = ix.wait; ix.wait = null; for (const t of W) { const r = rec(t), m = r?.m && !t.src.pot && solid(t); if (m) bring(c, t, m, r.m); else if (r?.m && !t.src.pot) (ix.wait ||= []).push(t); } }
  if (dayN !== dayOf()) { dayN = dayOf(); prune(); Gm.refreshPlants(); }
  // Each cached room needs its own pass even if the new day began elsewhere.
  if (ix.restoreDay !== dayOf()) { ix.restoreDay = dayOf(); for (const t of ix.all) if (t.off && !t.wob && !away(rec(t)) && !t.src.pot) hide(t, false); }
  if (c.outdoor) { const L = ix.near = []; for (const o of X.wreckTest?.BR || []) if (Math.abs(o.x - p.x) < 9 && Math.abs(o.z - p.z) < 9) L.push(o); } }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); try { tick(dt); } catch (e) { (window.wfArtErrors ||= []).push('things: ' + String(e?.stack || e)); } }; }
on('enter', () => { goal = null; live.length = 0; tN = 0; });
X.things = { chest, prune, under, inReach, goal: () => goal, IX, build, KIND, USE, hide, solid, reach, covered, lift, burst, ownerOf, itemOf, rec, note, find: (k, c = G.cell) => IX.get(c)?.all.filter(t => t.k === k) || [], count: (c = G.cell) => { const n = {}; for (const t of IX.get(c)?.all || []) n[t.k] = (n[t.k] || 0) + 1; return n; }, unknown: (c = G.cell) => [...(IX.get(c)?.unknown || [])] };
