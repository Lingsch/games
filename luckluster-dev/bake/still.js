// Things that stand still: props, trees, stones and buildings, gathered from Wayfarer's packs, repainted, and thinned.
import * as THREE from '/games/wayfarer/js/three.js';
import * as PR from '/games/wayfarer/js/props.js';
import { GB, shade, mix } from '/games/wayfarer/js/geo.js';
import { Out, finish, weld, slim, packMesh } from './core.js';
import { gearReady, gearGeometry, hasGear, whenGear } from '/games/wayfarer/js/gearart.js';
import { until } from './recipes.js';
export * from './kit.js';
export const ST = {}; const asked = {};
const HOME = k => k[1] === '_' && k[0] === 'h' && !['h_pipes', 'h_gears', 'h_panel', 'h_tank', 'h_coil', 'h_grate'].includes(k) || k[0] === 'c' && k[1] === '_' ? 'land_' + k.slice(2) : k.startsWith('t_') ? 'town_' + k.slice(2) : null;
export const need = async k => { const h = HOME(k); if (h) return asked[h] ||= PR.loadProps(h); for (const f of ['props', 'deep', 'far', 'wild', 'coast', 'east', 'fall', 'forts', 'south', 'vale', 'west']) { if (PR.hasProp(k)) return; await (asked[f] ||= PR.loadProps(f)); } if (!PR.hasProp(k)) throw Error('no prop ' + k); };
// a heap that parts are put on: { P, N, C, L sway, G glow, I }
export class Heap { constructor() { Object.assign(this, { P: [], N: [], C: [], L: [], G: [], I: [] }); }
  // geo with aFx (texture, stir, shine); o: p, r, s, paint, glow, sway
  add(geo, o = {}) { const g = geo, m = new THREE.Matrix4().compose(new THREE.Vector3(...(o.p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]), 'YXZ')), Array.isArray(o.s) ? new THREE.Vector3(...o.s) : new THREE.Vector3().setScalar(o.s ?? 1)), nm = new THREE.Matrix3().getNormalMatrix(m), v = new THREE.Vector3(), p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, fx = g.attributes.aFx, base = this.P.length / 3, flip = m.determinant() < 0;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); const x = v.x, y = v.y, z = v.z; v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); let q = c ? [c.getX(i), c.getY(i), c.getZ(i)] : [1, 1, 1], gl = o.glow ?? (fx && fx.getZ(i) > .5 ? 1 : 0), sw = o.sway ?? (fx ? Math.min(1, fx.getY(i) * 4) : 0); if (o.paint) { const w = o.paint(q[0], q[1], q[2], x, y, z, v.y, gl, sw); if (w) { q = w; if (w.length > 3) gl = w[3]; } } this.P.push(x, y, z); this.N.push(v.x, v.y, v.z); this.C.push(q[0], q[1], q[2]); this.G.push(gl); this.L.push(sw); }
    const ix = g.index ? g.index.array : null, t = ix ? ix.length : p.count; for (let i = 0; i < t; i += 3) { const a = base + (ix ? ix[i] : i), b = base + (ix ? ix[i + 1] : i + 1), d = base + (ix ? ix[i + 2] : i + 2); if (flip) this.I.push(a, d, b); else this.I.push(a, b, d); } return this; }
  async prop(k, o = {}) { await need(k); const gb = new GB(); if (!PR.put(gb, k, o.opt || {})) throw Error('no ' + k); PR.forget(); return this.add(gb.build(), o); }
  make(f, o = {}) { const gb = new GB(); f(gb); return this.add(gb.build(), o); }
  async gear(id, o = {}) { await gearReady; whenGear(id, () => {}); await until(() => hasGear(id)); return this.add(gearGeometry(id, o.tints || [0xffffff, 0xffffff, 0xffffff, 0xffffff]), o); }
  cap() { const n = this.L.length; return { P: this.P, N: this.N, C: this.C, A: new Array(n).fill(0), B: new Array(n).fill(0), W: new Array(n).fill(0), L: this.L, G: this.G, I: this.I }; } }
window.bakeStills = async ids => { const out = new Out(), still = {}, info = []; for (const id of ids) { const r = ST[id]; if (!r) throw Error('no still ' + id); const h = new Heap(), o = (await r(h)) || {}, c = h.cap(), src = c.I.length / 3; if (o.paint) for (let i = 0; i < c.A.length; i++) { const q = o.paint(c.C[i * 3], c.C[i * 3 + 1], c.C[i * 3 + 2], c.P[i * 3], c.P[i * 3 + 1], c.P[i * 3 + 2], c.N[i * 3 + 1], c.G[i], c.L[i]); if (q) { c.C[i * 3] = q[0]; c.C[i * 3 + 1] = q[1]; c.C[i * 3 + 2] = q[2]; if (q.length > 3) c.G[i] = q[3]; } }
    const g = await weld(c), lod = []; for (const t of o.tris || [700]) lod.push(packMesh(out, await slim(g, t, o), 1)); let hi = 0, rad = 0; for (let i = 0; i < c.A.length; i++) { hi = Math.max(hi, c.P[i * 3 + 1]); rad = Math.max(rad, Math.hypot(c.P[i * 3], c.P[i * 3 + 2])); } still[id] = { lod, h: +hi.toFixed(2), r: +rad.toFixed(2), ...(o.head || {}) }; info.push([id, src | 0, lod.map(l => l.ni / 3 | 0).join('/'), lod.map(l => l.nv).join('/'), 1, +hi.toFixed(2), 'r' + rad.toFixed(1), 0]); }
  const f = await finish(out, { still }); return { info, raw: f.raw, z: f.z, b64: f.b64 }; };
window.STILLS = ST;
