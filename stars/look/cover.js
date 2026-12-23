// Stars Beneath: what grows and lies about near your feet. Little models (art/prop, cov_*), a few hundred at once, standing only within
// some thirty metres of you: where each one goes is worked out from its square of ground, so it is always there when you come back.
import * as THREE from '../js/three.js';
import { G, S as LS } from './core.js';
import { M } from './toon.js';
import * as Props from './props.js';
const P = Props.prop, CELL = 3.4;
// for each world: [model, colours, tries a square, how crowded (0..1), how big, where it likes to be: open, patch, wild (away from roads), rock]
export const COVER = {
  moon: [[P('cov_moon_c', ['#a87a52', '#8a6448']), 2, .55, [.7, 1.7], 'open'], [P('cov_moon_a', ['#8a9a5a', '#7a5a42', '#d87a8a', '#ffe07a']), 2, .30, [.8, 1.7], 'clump'], [P('cov_moon_b', ['#c8885a', '#8a7a5a', '#e8c06a', '#ffe07a']), 2, .42, [.8, 1.7], 'open']],
  sunder: [[P('cov_sunder_c', ['#d8b088', '#b8885a', '#f0dcc0']), 1, .5, [.8, 1.8], 'open'], [P('cov_sunder_a', ['#fff2dc', '#c8a07a', null, '#ffd86a']), 2, .40, [.9, 1.8], 'patch'], [P('cov_sunder_b', ['#8ad8c8', null, null, '#c8fff0']), 2, .26, [.8, 1.9], 'clump']],
  fort: [[P('cov_fort_c', ['#b8dcf0']), 1, .45, [.8, 1.8], 'open'], [P('cov_fort_a', ['#e4f2fc', '#8ab0d0']), 2, .34, [.9, 1.8], 'open'], [P('cov_fort_b', ['#8ab0d0', '#5a7a9a', null, '#7ae0ff']), 2, .30, [.9, 1.6], 'clump']],
  city: [[P('cov_city_a', ['#6ac88a', '#3a8a5a']), 5, .70, [.8, 1.5], 'patch'], [P('cov_city_b', ['#f0b8d8', '#5a9a6a', null, '#ffe9a0']), 2, .34, [.9, 1.6], 'patch'], [P('cov_city_c', ['#8ad89a', '#4a9a6a', '#fff0c0']), 1, .4, [.8, 1.6], 'patch']],
  cinder: [[P('cov_cinder_b', ['#2c2a34', '#3a363e', null, '#ff7a2a']), 2, .42, [.8, 1.9], 'open'], [P('cov_cinder_a', ['#4a2c34', null, null, '#ff7a2a']), 2, .32, [.9, 1.9], 'clump'], [P('cov_cinder_c', ['#4a4048', null, null, '#ffb04a']), 1, .30, [.9, 2.0], 'clump']],
  hollow: [[P('cov_hollow_c', ['#8a7a5a', '#6a5a48', '#a8643a']), 1, .45, [.8, 1.6], 'open'], [P('cov_hollow_a', ['#c87a4a', '#7a7a5a', '#e8d89a']), 2, .36, [.9, 2.1], 'clump'], [P('cov_hollow_b', ['#a8b84a', null, null, '#b8ff5a']), 1, .38, [.9, 2.0], 'patch']],
  front: [[P('cov_front_b', ['#5a5e64', '#4a4640', '#d8b24a']), 1, .40, [.9, 1.6], 'open'], [P('cov_front_a', ['#5a4a40', '#3a322a']), 2, .46, [.9, 2.0], 'open'], [P('cov_front_c', ['#3a9a7a', '#5a4a5a', '#8ae0c0', '#8dffef']), 2, .30, [.9, 1.7], 'clump']],
  grave: [[P('cov_grave_c', ['#6a6480', '#7a7494']), 1, .36, [.9, 2.0], 'open'], [P('cov_grave_a', ['#8a7ab8', '#5a5470', null, '#5affd8']), 3, .48, [.9, 2.0], 'patch'], [P('cov_grave_b', ['#b87ae8', '#4a5a68', null, '#ffe0ff']), 1, .40, [.9, 2.0], 'clump']],
};
const h2 = (x, y, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h2(i, j, s) * (1 - u) + h2(i + 1, j, s) * u) * (1 - v) + (h2(i, j + 1, s) * (1 - u) + h2(i + 1, j + 1, s) * u) * v; };
let L = [], at = null, env = null, last = '';
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), nn = new THREE.Vector3();
export function clear() { for (const k of L) k.g.parent?.remove(k.g); L = []; at = null; env = null; last = ''; }
// world: { hgt(x,z), mask: { n, size, a } (js/zones.js), blocks(x,z) }
export function enter(zone, group, e, spec) { clear(); const S = spec || COVER[zone]; if (!S || !e.mask) return; env = e; L = S.map(([d, n, thick, size, where], i) => { const g = Props.many(d, 520, M.world); g.userData.noShade = true; group.add(g); return { g, n, thick, size, where, seed: 11 + i * 7 }; }); }
function ground(x, z, o) { const m = env.mask, k = (m.n - 1) / m.size, i = Math.round((x + m.size / 2) * k), j = Math.round((z + m.size / 2) * k); if (i < 0 || j < 0 || i >= m.n || j >= m.n) return false; const p = (j * m.n + i) * 4; o.p = m.a[p]; o.t = m.a[p + 1]; o.f = m.a[p + 2]; o.r = m.a[p + 3]; return true; }
const w = { p: 0, t: 0, f: 0, r: 0 };
export function tick(x, z) { if (!L.length) return; const low = LS.low || (G.quality ?? 1) < 1, R = low ? 15 : G.touch ? 24 : 31, cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), up2 = L.map(k => k.g.userData.im ? 1 : 0).join(''), key = cx + ',' + cz + ',' + up2 + R; if (key === last) return; last = key;
  const N = Math.ceil(R / CELL), px = (cx + .5) * CELL, pz = (cz + .5) * CELL; for (const k of L) { const im = k.g.userData.im; if (!im) continue; let n = 0; const max = im.instanceMatrix.count, tries = low ? Math.max(1, k.n >> 1) : k.n;
    for (let j = cz - N; j <= cz + N && n < max; j++) for (let i = cx - N; i <= cx + N && n < max; i++) for (let t = 0; t < tries && n < max; t++) { const s = k.seed + t * 31, X = (i + h2(i, j, s)) * CELL, Z = (j + h2(i, j, s + 1)) * CELL, d = Math.hypot(X - px, Z - pz); if (d > R) continue; let want = k.thick; const c = noise(X * .11, Z * .11, k.seed); if (k.where === 'clump') want = c > .56 ? .92 : c > .48 ? .25 : 0; else want *= .5 + c; if (h2(i, j, s + 2) > want || !ground(X, Z, w)) continue;
        const bare = Math.max(w.t * 1.6, w.f * 1.5); if (bare > .45 || w.r > .55) continue; if (k.where === 'patch' && w.p < .22 + .4 * h2(i, j, s + 3)) continue; const y = env.hgt(X, Z), gx = env.hgt(X - .8, Z) - env.hgt(X + .8, Z), gz = env.hgt(X, Z - .8) - env.hgt(X, Z + .8); if (Math.abs(gx) + Math.abs(gz) > 1.5 || env.water !== null && env.water !== undefined && y < env.water + .2) continue; if (env.blocks?.(X, Z)) continue;
        const edge = Math.min(1, (R - d) / (R * .3)), a = h2(i, j, s + 4), z1 = (k.size[0] + (k.size[1] - k.size[0]) * a * a) * (1 - .4 * bare) * edge; if (z1 < .12) continue; q.setFromAxisAngle(up, h2(i, j, s + 5) * 6.283); nn.set(gx, 1.6, gz).normalize(); q2.setFromUnitVectors(up, nn); q2.multiply(q); im.setMatrixAt(n++, m4.compose(v.set(X, y - .02, Z), q2, sc.set(z1, z1 * (.8 + .4 * h2(i, j, s + 6)), z1))); }
    im.count = n; im.instanceMatrix.needsUpdate = true; } }
export const count = () => L.map(k => k.g.userData.im?.count ?? -1).join(' ');
