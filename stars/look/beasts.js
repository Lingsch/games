// Stars Beneath: creatures and machines. Each is modelled once (art/beast, made in Blender with live.py) and coloured here for each kind;
// all of one kind are one drawing, and the shader (toon.js, LIVE) moves their legs, wings, jaws and tails. A rougher copy is drawn further off.
import * as THREE from '../js/three.js';
import { X, G } from './core.js';
import { toonMat } from './toon.js';
import { unzip, openPacked } from './packed.js';
import { kindShape } from './props.js';
export const isBeast = () => false, wear = () => null, moveBeast = () => { }, letBeast = () => { };

const V = '?v=1', files = new Map(), MAXN = 48, MAXF = 112;
export function file(n) { let q = files.get(n); if (!q) { q = { s: null, bad: false }; files.set(n, q); q.p = fetch(new URL('./art/beast/' + n + '.bin', import.meta.url).href + V).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).then(unzip).then(b => { q.s = openPacked(b, true); }).catch(() => { q.bad = true; X.missing?.('beast/' + n); }); } return q; }
const rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
// one creature's shape in one set of colours. c: { col, col2, trim, orb }, size: how much bigger
export function shape(s, c, size = 1) { const T = [c.col, c.col2, c.trim, c.orb].map(h => h == null ? [1, 1, 1] : rgb(h)), nv = s.nv, P = new Float32Array(nv * 3), N = new Int8Array(nv * 3), C = new Uint8ClampedArray(nv * 3), GL = new Float32Array(nv), L = new Uint8Array(nv * 4), V3 = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) { const a = i * 3, z = s.z[i], t = z < 4 ? T[z] : z >= 240 && z < 244 ? T[z - 240] : null, k = i * 5, pv = s.piv[s.g[k]]; for (let q = 0; q < 3; q++) { P[a + q] = (s.lo[q] + s.q[a + q] / 65535 * s.sz[q]) * size; N[a + q] = s.n[a + q]; C[a + q] = t ? t[q] * s.c[a + q] * 2 : s.c[a + q]; V3[a + q] = pv[q] * size; } GL[i] = z >= 240 && z < 255 ? .8 : 0; L[i * 4] = s.g[k + 1]; L[i * 4 + 1] = s.g[k + 2]; L[i * 4 + 2] = s.g[k + 3]; L[i * 4 + 3] = s.g[k + 4]; }
  return geo(P, N, new Uint8Array(C.buffer), GL, L, V3, s.ix); }
function geo(P, N, C, GL, L, V3, IX) { const g = new THREE.BufferGeometry(), F = new Float32Array(L.length); for (let i = 0; i < L.length; i++) F[i] = i % 4 ? L[i] / 255 : L[i]; const A = (n, a, k, z) => g.setAttribute(n, new THREE.BufferAttribute(a, k, z)); A('position', P, 3); A('normal', N, 3, true); A('color', C, 3, true); A('glow', GL, 1); A('lg', F, 4); A('pivot', V3, 3); g.setIndex(new THREE.BufferAttribute(IX, 1)); return g; }
// further off: corners of one limb that fall in the same small cell are brought together
export function rough(g, cell) { const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, GL = g.attributes.glow.array, L = g.attributes.lg.array, V3 = g.attributes.pivot.array, IX = g.index.array, nv = P.length / 3, to = new Int32Array(nv).fill(-1), cells = new Map(), verts = new Map(), cp = [], vc = [], src = [], out = [];
  const put = i => { let v = to[i]; if (v >= 0) return v; const o = i * 3, ck = `${Math.round(P[o] / cell)},${Math.round(P[o + 1] / cell)},${Math.round(P[o + 2] / cell)},${L[i * 4]},${V3[o].toFixed(2)},${V3[o + 1].toFixed(2)},${V3[o + 2].toFixed(2)}`; let ci = cells.get(ck); if (ci === undefined) { ci = cp.length / 4; cells.set(ck, ci); cp.push(0, 0, 0, 0); } const q = ci * 4; cp[q] += P[o]; cp[q + 1] += P[o + 1]; cp[q + 2] += P[o + 2]; cp[q + 3]++; const vk = ci * 65536 + (C[o] >> 5) * 4096 + (C[o + 1] >> 5) * 512 + (C[o + 2] >> 5) * 64 + (N[o] > 0 ? 1 : 0) + (N[o + 1] > 0 ? 2 : 0) + (N[o + 2] > 0 ? 4 : 0) + (GL[i] > .1 ? 8 : 0); v = verts.get(vk); if (v === undefined) { v = src.length; verts.set(vk, v); src.push(i); vc.push(ci); } return to[i] = v; };
  for (let t = 0; t + 2 < IX.length; t += 3) { const a = put(IX[t]), b = put(IX[t + 1]), c = put(IX[t + 2]); if (vc[a] !== vc[b] && vc[b] !== vc[c] && vc[a] !== vc[c]) out.push(a, b, c); }
  const n = src.length, p = new Float32Array(n * 3), no = new Int8Array(n * 3), co = new Uint8Array(n * 3), gl = new Float32Array(n), l = new Uint8Array(n * 4), v3 = new Float32Array(n * 3);
  for (let v = 0; v < n; v++) { const i = src[v], q = vc[v] * 4, m = cp[q + 3]; for (let k = 0; k < 3; k++) { p[v * 3 + k] = cp[q + k] / m; no[v * 3 + k] = N[i * 3 + k]; co[v * 3 + k] = C[i * 3 + k]; v3[v * 3 + k] = V3[i * 3 + k]; } gl[v] = GL[i]; for (let k = 0; k < 4; k++) l[v * 4 + k] = k ? Math.round(L[i * 4 + k] * 255) : L[i * 4]; }
  return geo(p, no, co, gl, l, v3, new (n > 65535 ? Uint32Array : Uint16Array)(out)); }

const herds = [], EMPTY = new THREE.BufferGeometry(); EMPTY.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
X.herd = () => herds.filter(m => m.count > 0 && m.visible);
function flock(g, max, mat, shade) { g.setAttribute('aAnim', new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage)); const m = new THREE.InstancedMesh(g, mat, max); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.matrixAutoUpdate = false; m.count = 0; if (shade) { m.onBeforeRender = (r, s, c, gg, mt) => { if (mt === X.shading) { mt.uniforms.uLive.value = mat.uniforms.uLive.value; mt.uniformsNeedUpdate = true; } }; herds.push(m); } return m; }
// d: { live: file, col, col2, trim, orb, size, move: [worm, lunge, hover, stride] }. Comes back at once; the shape follows when its file is here
export function kindFor(d, scene) { const mat = toonMat({ char: 1, rim: .55, band: .08, soft: .02, live: d.move || [0, 1, 0, 1] }), K = { live: d, mesh: null, far: null, n: 0, nf: 0, anim: null, animF: null, ol: { count: 0, visible: false }, fig: null, ready: false, reach: 2 };
  // a thing out of the scenery that somebody can use: it does not move, and is drawn the same near and far
  if (d.prop) { K.live = d; mat.uniforms.uLive.value.set(0, 0, 0, 0); kindShape(d).then(g => { if (!g) return; const n = g.attributes.position.count; g.setAttribute('lg', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('pivot', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); K.reach = Math.max(1, g.boundingSphere.radius); K.mesh = flock(g, MAXN, mat, true); const f = g.clone(); f.setAttribute('aAnim', null); f.deleteAttribute('aAnim'); K.far = flock(f, MAXF, mat, false); K.anim = g.attributes.aAnim; K.animF = K.far.geometry.attributes.aAnim; scene.add(K.mesh, K.far); K.ready = true; }); return K; }
  const q = file(d.live);
  q.p.then(() => { if (!q.s) return; const g = shape(q.s, d, d.size || 1), h = Math.max(q.s.sz[0], q.s.sz[1], q.s.sz[2]) * (d.size || 1); K.reach = h; K.mesh = flock(g, MAXN, mat, true); K.far = flock(rough(g, h * .052), MAXF, mat, false); K.anim = g.attributes.aAnim; K.animF = K.far.geometry.attributes.aAnim; scene.add(K.mesh, K.far); K.ready = true; });
  return K; }
export function letKind(K) { for (const m of [K.mesh, K.far]) if (m) { m.parent?.remove(m); m.geometry.dispose(); const i = herds.indexOf(m); if (i >= 0) herds.splice(i, 1); } K.mesh?.material.dispose(); K.ready = false; }
