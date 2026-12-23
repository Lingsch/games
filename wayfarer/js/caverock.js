// Wayfarer: walls that nobody built (Build 17.2). A cave used to have the same flat brick wall as a cellar. Here the wall of every rock
// square is pushed in and out by the grain of the rock, spreads at the foot and breaks off unevenly at the top. Neighbouring squares agree
// about the edge they share, and where a wall turns a corner both sides move that corner the same way, so there are no gaps. Behind a
// thing that hangs on the wall the rock lies flatter. Nothing changes about where you can walk.
import * as THREE from './three.js';
import { TILE } from './atlas.js';
import { hexRGB } from './geo.js';
import { waterMat } from './toon.js';

const R3 = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 - 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const sm = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
function grain(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = sm(x - X), v = sm(y - Y), w = sm(z - Z), g = (a, b, c) => R3(X + a, Y + b, Z + c);
  return lerp(lerp(lerp(g(0, 0, 0), g(1, 0, 0), u), lerp(g(0, 1, 0), g(1, 1, 0), u), v), lerp(lerp(g(0, 0, 1), g(1, 0, 1), u), lerp(g(0, 1, 1), g(1, 1, 1), u), v), w) - .5; }
// what each kind of ground is like: t the surface, a how far it goes in and out, l how long its folds are, f how far the foot spreads,
// k how sharp (0 round, 1 broken in planes), top how uneven the upper edge is
const ROCK = { bark: { t: 'bark', a: .9, l: .34, f: .5, k: 0, top: .6 }, mine: { t: 'rock', a: 1, l: .46, f: .34, k: .7, top: .7 }, oak: { t: 'dirt', a: .8, l: .34, f: .5, k: 0, top: .5 }, nest: { t: 'cave', a: .9, l: .55, f: .3, k: 0, top: .6 }, ice: { t: 'rock', a: 1.15, l: .4, f: .3, k: .9, top: .9 }, crystal: { t: 'rock', a: 1.2, l: .5, f: .3, k: 1, top: 1 }, sea: { t: 'rock', a: 1, l: .42, f: .4, k: .3, top: .7 }, lava: { t: 'rock', a: 1.1, l: .5, f: .3, k: 1, top: .8 } };
export const isRough = kind => !!ROCK[kind];
const NU = 5, YS = [0, .55, 1.35, 2.3, 3.3, 4.35];
// list: [x, z, di, dj, i, j] the middle of each wall and the step into the rock; at: the plan; flat: the walls that something hangs on
export function roughWalls(gb, kind, list, at, flat, W, H = 4.4) { const K = ROCK[kind], open = (i, j) => at(i, j) !== '#', c0 = hexRGB(W[0]), c1 = hexRGB(W[1]), tl = TILE[K.t] ?? TILE.rock, hk = H / 4.4;
  // how far the rock comes out toward you here (never far: a head's breadth), before anything hangs on it
  const out = (x, y, z) => { let d = grain(x * K.l, y * K.l * 1.25 + 7, z * K.l) * 1.05; if (K.k) { const q = grain(x * K.l * .8 + 31, y * K.l * .7, z * K.l * .8 + 17) * 6; d = lerp(d, (Math.round(d * 5 + q * .25) / 5), K.k * .55); } return (d * .62 + grain(x * 1.7, y * 1.9, z * 1.7) * .16) * K.a - .16; };
  const foot = y => y < 1.3 ? (1 - y / 1.3) ** 2 * K.f : 0, rim = (x, z) => grain(x * .6 + 3, 1, z * .6 + 9) * 1.5 * K.top;
  const P = [], N = [], UV = [], C = [];
  for (const [x, z, di, dj, i, j] of list) { const nx = -di, nz = -dj, tx = -dj, tz = di, hung = flat?.has(`${i},${j},${di},${dj}`);      // n: out of the wall; t: along it, to the right as you look at it
    // what the wall does at each end: 0 goes straight on, 1 turns away from you, -1 turns toward you
    const end = s => { const a = i + tx * s, b = j + tz * s; return !open(a, b) ? -1 : open(a + di, b + dj) ? 1 : 0; }, E = [end(-1), end(1)], G = [];
    for (let r = 0; r <= YS.length; r++) { const row = []; for (let q = 0; q < NU; q++) { const u = q / (NU - 1), s = (u - .5) * 4, bx = x + tx * s, bz = z + tz * s, cap = r === YS.length, y = cap ? 4.35 : YS[r], calm = hung ? 1 - .86 * Math.sin(u * Math.PI) ** .5 : 1;
          let d = out(bx, y, bz) * calm + foot(y) * (hung ? calm * .4 : 1), px = bx + nx * d, pz = bz + nz * d, ax = nx, az = nz; const e = q === 0 ? E[0] : q === NU - 1 ? E[1] : 0;
          if (e) { const sg = (q ? 1 : -1) * e; px += tx * sg * d; pz += tz * sg * d; ax += tx * sg * .9; az += tz * sg * .9; }
          // which way it leans here
          const h = .32, dt = (out(bx + tx * h, y, bz + tz * h) - out(bx - tx * h, y, bz - tz * h)) / (2 * h) * calm, dy = ((out(bx, y + h, bz) - out(bx, y - h, bz)) / (2 * h) + (foot(y + .1) - foot(Math.max(0, y - .1))) / .2) * calm; let mx = ax - tx * dt, my = -dy, mz = az - tz * dt; const ml = Math.hypot(mx, my, mz) || 1;
          let py = y * hk + (r >= YS.length - 1 ? rim(bx, bz) : 0); if (cap) { const back = 1.5; px += di * back; pz += dj * back; if (e) { const sg = (q ? 1 : -1) * e; px -= tx * sg * back; pz -= tz * sg * back; } py += .35; mx = 0; my = 1; mz = 0; } else { mx /= ml; my /= ml; mz /= ml; }
          const g = Math.min(1, y / 4.35), deep = Math.max(-.5, Math.min(.35, d + .1)), sh = cap ? .30 : (.86 + deep * .55) * (r === 0 ? .72 : r === 1 ? .9 : 1) * (1 + grain(bx * .9, y, bz * .9) * .16);
          row.push({ p: [px, py, pz], n: [mx, my, mz], uv: [(tx ? bx * tx : bz * tz) * .36, (cap ? 4.9 : y) * .36], c: [0, 1, 2].map(v => lerp(c0[v], c1[v], g * .85 + .1) * sh) }); } G.push(row); }
    const tri = (...v) => { for (const o of v) { P.push(...o.p); N.push(...o.n); UV.push(...o.uv); C.push(...o.c); } };
    for (let r = 0; r + 1 < G.length; r++) for (let q = 0; q + 1 < NU; q++) { const a = G[r][q], b = G[r][q + 1], c = G[r + 1][q + 1], d = G[r + 1][q]; if ((q + r) % 2) { tri(a, b, c); tri(a, c, d); } else { tri(a, b, d); tri(b, c, d); } } }
  if (!P.length) return 0; for (let i = 0; i < P.length; i++) gb.P.push(P[i]); for (let i = 0; i < N.length; i++) gb.N.push(N[i]); for (let i = 0; i < C.length; i++) gb.C.push(C[i]); for (let i = 0; i < UV.length; i++) gb.UV.push(UV[i]); for (let i = 0; i < P.length / 3; i++) gb.FX.push(tl, 0, 0); return P.length / 9; }

// ---------- standing water ----------
// The pools underground were a flat blue square. cells: [x, z] the middle of each four-metre square of water; wet(x, z): is there water at this
// point too? It is drawn like the lake: shallow and foaming at the edge, deeper toward the middle, and you can see the floor through it.
// (o.rock(x, z): is it rock there? The water runs up to a wall, and only makes a shore where there is floor.) The shore is where half of what lies
// round a point is water, pushed about a little, so that no pool has a straight side or a square corner.
export function poolWater(cells, wet, o = {}) { if (!cells.length) return null; const S = 4, n = 6, P = [], D = [], I = [], all = [], got = new Set(), val = new Map(), rock = o.rock || (() => false), R = [.7, 1.5, 2.4, 3.3];
  for (const [x, z] of cells) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const u = x + a * S, v = z + b * S, k = Math.round(u) + ',' + Math.round(v); if (got.has(k) || rock(u, v)) continue; got.add(k); all.push([u, v]); }
  const near = (x, z) => { const k = x.toFixed(2) + ',' + z.toFixed(2); let q = val.get(k); if (q !== undefined) return q; let w = 0, t = 0; for (let a = 0; a < 14; a++) { const s = Math.sin(a * Math.PI / 7), c = Math.cos(a * Math.PI / 7); for (const r of R) { const X = x + s * r, Z = z + c * r; if (rock(X, Z)) continue; t += r; if (wet(X, Z)) w += r; } } q = (t ? w / t : 1) + grain(x * .42, 3, z * .42) * .3 + grain(x * 1.1, 9, z * 1.1) * .12; val.set(k, q); return q; };
  for (const [x, z] of all) { const b = P.length / 3; for (let v = 0; v <= n; v++) for (let u = 0; u <= n; u++) { const px = x + (u / n - .5) * S, pz = z + (v / n - .5) * S; P.push(px, 0, pz); D.push((near(px, pz) - .48) * 4.4); } for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) { const k = b + v * (n + 1) + u; if (D[k] < 0 && D[k + 1] < 0 && D[k + n + 1] < 0 && D[k + n + 2] < 0) continue; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aDepth', new THREE.Float32BufferAttribute(D, 1)); g.setIndex(I); g.computeBoundingSphere();
  const m = clearWater(o); m.fragmentShader = m.fragmentShader.replace('void main(){', 'void main(){ if (vDepth < 0.) discard;'); return new THREE.Mesh(g, m).translateY(o.y ?? .08); }
// water over a whole floor, w metres each way
export function sheetWater(w, o = {}) { const g = new THREE.PlaneGeometry(w, w, 1, 1); g.rotateX(-Math.PI / 2); g.setAttribute('aDepth', new THREE.Float32BufferAttribute(new Float32Array(4).fill(1.3), 1)); const m = new THREE.Mesh(g, clearWater(o)); m.renderOrder = 2; m.userData.u = m.material.uniforms; return m; }
export function clearWater(o = {}) { const m = waterMat(), u = m.uniforms; u.uDeep.value.set(o.deep || '#0f4a5c'); u.uShallow.value.set(o.shallow || '#2f97a0'); u.uA = { value: o.a ?? .72 }; m.fragmentShader = m.fragmentShader.replace('uniform float uTime,', 'uniform float uA, uTime,').replace('vec4(c, .93)', 'vec4(c, uA)'); return m; }
// what colour the water is, down here
export const WATER = { sea: ['#0d4450', '#2f9a98'], race: ['#1c4a44', '#4a9a86'], ice: ['#2a6a94', '#8fd0ec'], crystal: ['#2a2468', '#7a6ad0'], jungle: ['#1c4a34', '#4f9a6a'], garden: ['#1c4a3c', '#5aa884'], nest: ['#5a3a10', '#c08a30'], oak: ['#24402e', '#5a8060'], mine: ['#20383c', '#4a7a78'], dead: ['#20303c', '#4a6a7a'], ossuary: ['#20303c', '#4a6a7a'], sand: ['#1c5a64', '#5ab4ac'], hum: ['#10404c', '#3aa0a8'], forge: ['#3a2418', '#8a5a38'] };
