// Wayfarer: what grows underfoot (Build 16.45). The land is laid out in squares of six metres; each square knows once and for all what
// stands on it, thick grass, taller tufts gone to seed, and flowers in drifts, and only the squares about you are drawn. Colours come from
// the land itself (world.js) and wander just as the painted ground under them does (glsl.js, MEADOW), so blade and ground are one.
import * as THREE from './three.js';
import { G, X, TAU, clamp, smooth, hash2, mulberry32, makeNoise, dayOf } from './core.js';
import { GB } from './geo.js';
import { M, U } from './toon.js';
import { hgt, regionAt, slopeAt, groundAt, noGrass } from './world.js';

const SQ = 6, N = makeNoise(9091), g8 = new Float32Array(8), squares = new Map();
const lots = () => G.touch ? 0 : (G.quality ?? 1) < 1 ? 1 : (G.quality ?? 1) < 2 ? 2 : 3;
// how far and how thick, for a phone, a slow computer, an ordinary one and a good one: [reach of the grass, tufts to the square metre, blades to the tuft, reach of the tall things]
const HOW = [[13, 1.7, 6, 34], [14, 1.9, 7, 38], [21, 2.9, 11, 46], [27, 3.3, 13, 52]];
let kinds = null, lv = -1, at = [1e9, 1e9], group = null; const cuts = []; let cutDay = 0;
// one blade: rises, leans and comes to a point; dark at the root and light at the tip
const blade = (gb, x, z, a, w, h, l, lo, hi, tone, fine) => { const c0 = (v, c, t) => c.setScalar((lo + (hi - lo) * t) * tone); if (fine) gb.poly([[-w, 0, 0], [w, 0, 0], [w * .78, h * .55, l * .30], [0, h, l], [-w * .78, h * .55, l * .30]], { p: [x, 0, z], r: [0, a, 0], col: c0 }); else gb.poly([[-w, 0, 0], [w, 0, 0], [0, h, l]], { p: [x, 0, z], r: [0, a, 0], col: c0 }); };
function shapes(q) { const fine = q > 1, nb = HOW[q][2], turf = new GB(), tall = new GB(), r = mulberry32(5);
  for (let i = 0; i < nb; i++) { const a = i * 2.39996, d = .05 + .24 * Math.sqrt((i + .5) / nb), h = .16 + .17 * r() * (1.25 - d); blade(turf, Math.sin(a) * d, Math.cos(a) * d, a + (r() - .5) * 1.4, (fine ? .019 : .030) + r() * .008, h, h * (.35 + r() * .55), .62, 1.16, .94 + r() * .12, fine); }
  for (let i = 0; i < (fine ? 9 : 5); i++) { const a = i * 2.39996 + .3, h = [.62, .44, .54, .36, .50, .30, .40, .56, .34][i]; blade(tall, Math.sin(a) * .05, Math.cos(a) * .05, a, fine ? .021 : .034, h, h * (.28 + r() * .4), .58, 1.14, .95 + r() * .1, true); }
  if (fine) for (let i = 0; i < 3; i++) { const a = i * 2.2 + .9, h = .70 + r() * .16, l = .16 + r() * .10, y = h * .82; blade(tall, Math.sin(a) * .03, Math.cos(a) * .03, a, .007, h, l, .75, 1.25, 1, true); for (let k = 0; k < 6; k++) { const t = k / 6, s = k % 2 ? 1 : -1; tall.poly([[0, 0, 0], [.016 * s, .030, .004], [.004 * s, .060, 0]], { p: [Math.sin(a) * (.03 + l * (.62 + t * .36)), y + h * .20 * t, Math.cos(a) * (.03 + l * (.62 + t * .36))], r: [0, a, 0], col: (v, c) => c.setRGB(1.30, 1.16, .62) }); } }      // gone to seed
  // flowers: a daisy, a poppy, a buttercup, a bluebell and a stalk of clover. White petals take the colour each plant is given; what stays its own colour is darkened against it
  const stem = (gb, h, x = 0, z = 0, lean = .04) => gb.poly([[-.007, 0, 0], [.007, 0, 0], [.005, h, lean], [-.005, h, lean]], { p: [x, 0, z], col: 0x5c9c3e }), leaf = (gb, y, a, s = 1) => gb.poly([[0, 0, 0], [.020 * s, .045 * s, .05 * s], [0, .07 * s, .12 * s], [-.020 * s, .045 * s, .05 * s]], { p: [0, y, 0], r: [0, a, 0], col: 0x6cb048 });
  const daisy = new GB(), poppy = new GB(), cup = new GB(), bell = new GB(), clover = new GB();
  for (const [x, z, h] of [[0, 0, .34], [.09, .05, .25], [-.07, .08, .28]].slice(0, fine ? 3 : 1)) { stem(daisy, h, x, z); daisy.push(x, h, z + .04, 0, 1, .22); for (let i = 0; i < 9; i++) daisy.poly([[-.008, 0, .014], [.008, 0, .014], [.013, .010, .052], [0, .006, .070], [-.013, .010, .052]], { r: [0, i * TAU / 9, 0], col: 0xffffff }); daisy.sph(.017, 6, 3, { p: [0, .004, 0], s: [1, .7, 1], col: 0xffcf3a }); daisy.pop(); }
  for (const [x, z, h] of [[0, 0, .40], [.11, .03, .30]].slice(0, fine ? 2 : 1)) { stem(poppy, h, x, z, .06); poppy.push(x, h, z + .06, 0, 1, .3); for (let i = 0; i < 4; i++) poppy.poly([[-.018, 0, .004], [.018, 0, .004], [.046, .040, .050], [.018, .062, .064], [-.018, .062, .064], [-.046, .040, .050]], { r: [0, i * TAU / 4, 0], col: (v, c, t) => c.setScalar(.72 + .32 * t) }); poppy.sph(.016, 6, 4, { p: [0, .020, 0], col: 0x2a2030 }); poppy.pop(); }
  for (const [x, z, h] of [[0, 0, .28], [.07, -.04, .22], [-.06, .05, .24], [.02, .09, .19]].slice(0, fine ? 4 : 2)) { stem(cup, h, x, z, .02); cup.push(x, h, z + .02, 0, 1, .16); for (let i = 0; i < 5; i++) cup.poly([[-.010, 0, .004], [.010, 0, .004], [.016, .018, .026], [0, .026, .034], [-.016, .018, .026]], { r: [0, i * TAU / 5, 0], col: 0xffffff }); cup.pop(); }
  for (const [x, z, a] of [[0, 0, .2], [.08, .06, 2.4]].slice(0, fine ? 2 : 1)) { bell.push(x, 0, z, a); blade(bell, 0, 0, 0, .007, .40, .14, .55, .8, 1, true); for (let k = 0; k < 6; k++) { const t = k / 5, s = k % 2 ? 1 : -1; bell.cone(.019, .044, 5, { p: [.020 * s, .22 + t * .16, .045 + t * .08], r: [.5, 0, .4 * s], col: 0xffffff }); } bell.pop(); }
  for (const [x, z, h] of [[0, 0, .20], [.07, .04, .15], [-.05, .07, .17]].slice(0, fine ? 3 : 2)) { stem(clover, h, x, z, .01); clover.sph(.026, 7, 5, { p: [x, h + .012, z + .01], s: [1, .9, 1], col: (v, c, t) => c.setScalar(.70 + .4 * t) }); for (let i = 0; i < 3; i++) clover.push(x * .6, 0, z * .6, i * 2.1), leaf(clover, .03, 0, .7), clover.pop(); }
  for (const f of [daisy, poppy, bell]) { leaf(f, .06, .6); leaf(f, .09, 3.6); }
  return { turf: turf.build(true), tall: tall.build(true), daisy: daisy.build(true), poppy: poppy.build(true), cup: cup.build(true), bell: bell.build(true), clover: clover.build(true) }; }
const FLOWERS = ['daisy', 'poppy', 'cup', 'bell', 'clover'], TINT = { daisy: [[1, 1, 1], [1, .90, .96], [.98, .97, .86]], poppy: [[1, .26, .16], [1, .34, .20], [.98, .56, .22]], cup: [[1, .86, .16], [1, .80, .10]], bell: [[.46, .48, 1], [.60, .46, .98], [.78, .66, 1]], clover: [[1, .52, .76], [.98, .90, .92], [.86, .48, .86]] };
// how thickly each kind of land is grown over, how tall it stands, and how many flowers there are: fields, wood, waste, marsh, hills, moor, coast, pinewood, canyon, mesa top, crater, jungle, ruins, river bank, ash, lava, basalt
const LAND = [[1, 1, 1], [.62, 1.1, .5], [.10, .8, 0], [.85, 1.55, .5], [.80, .95, .6], [.85, 1.15, .7], [.45, 1.0, .5], [.45, 1, .3], [.07, .8, 0], [.40, 1, .1], [.02, .7, 0], [.85, 1.5, .4], [.60, 1.2, .3], [.60, 1.6, .1], [.02, .6, 0], [0, 1, 0], [.01, .6, 0]];
// what one place has to say about it: how thickly it grows there (0: not at all), and in `on` how tall, how many flowers, how far it is trodden, how much of a wood it is, and the colour of it all
const on = { tall: 1, fl: 1, trod: 0, wood: 0, r: 0, g: 0, b: 0 };
const VALE = { id: 'vale', hgt, ok(x, z) { const h = hgt(x, z); if (h < .3 || slopeAt(x, z) > .85 || noGrass(x, z)) return 0; groundAt(x, z, g8); const L = LAND[regionAt(x, z)] || LAND[0]; on.tall = L[1]; on.fl = L[2]; on.trod = g8[1]; on.wood = g8[7]; on.r = g8[4]; on.g = g8[5]; on.b = g8[6]; return L[0] * (1 - smooth(g8[0] * 3)) * (1 - smooth((g8[1] - .22) / .5)) * (1 - g8[2]) * (1 - .92 * g8[3]) * (1 - .45 * g8[7]); }, tint: (f, t) => TINT[f][(t * TINT[f].length) | 0] };
let land = VALE;
function square(i, j) { const key = i * 8192 + j, had = squares.get(key); if (had) return had; const r = mulberry32((hash2(i, j, 71) * 4294967295) >>> 0), per = HOW[lv][1] * SQ * SQ, out = { x: (i + .5) * SQ, z: (j + .5) * SQ, k: {} }, put = (k, x, y, z, s, sy, a, cr, cg, cb) => { const q = out.k[k] || (out.k[k] = { m: [], c: [], n: 0 }), co = Math.cos(a), si = Math.sin(a); q.m.push(co * s, 0, -si * s, 0, 0, sy, 0, 0, si * s, 0, co * s, 0, x, y, z, 1); q.c.push(cr, cg, cb); q.n++; };
  if (squares.size > 900) squares.clear(); squares.set(key, out); const gone = (x, z) => cuts.some(c => (x - c[0]) ** 2 + (z - c[1]) ** 2 < c[2]);
  const ok = (x, z) => gone(x, z) ? 0 : land.ok(x, z), hgt = land.hgt;
  for (let n = 0; n < per; n++) { const x = (i + r()) * SQ, z = (j + r()) * SQ, roll = r(), s = .82 + r() * .5, a = r() * TAU, t = .93 + r() * .14, q = ok(x, z); if (roll > q) continue; const low = 1 - .5 * smooth(on.trod / .4); put('turf', x, hgt(x, z) - .02, z, s, s * low * on.tall * (.8 + .5 * N.n2(x * .13, z * .13)), a, on.r * t, on.g * t, on.b * t); }
  for (let n = 0; n < 7; n++) { const x = (i + r()) * SQ, z = (j + r()) * SQ, roll = r(), s = .8 + r() * .6, a = r() * TAU, q = ok(x, z), clump = smooth((N.n2(x * .07 + 40, z * .07) - .36) / .3); if (roll > q * (.16 + .84 * clump) || on.trod > .3) continue; put('tall', x, hgt(x, z) - .03, z, s, s * on.tall, a, on.r * 1.05, on.g * 1.05, on.b); }
  FLOWERS.forEach((f, fi) => { const d = N.fbm(out.x * .030 + fi * 17.3, out.z * .030 - fi * 9.1, 2); const want = smooth((d - .52) / .16) * [15, 8, 16, 12, 14][fi] * (lv < 2 ? .45 : 1); for (let n = 0; n < want; n++) { const x = (i + r()) * SQ, z = (j + r()) * SQ, roll = r(), s = 1.0 + r() * .55, a = r() * TAU, tone = r(), q = ok(x, z); if (roll > q * on.fl || (f === 'bell') !== (on.wood > .25) && roll > q * on.fl * .3) continue; const c = land.tint(f, tone); put(f, x, hgt(x, z) - .01, z, s, s, a, c[0], c[1], c[2]); } });
  for (const k in out.k) { const q = out.k[k]; q.m = new Float32Array(q.m); q.c = new Float32Array(q.c); } return out; }
function make() { const q = lots(); if (kinds && q === lv) return; if (kinds) for (const k in kinds) { const m = kinds[k]; group.remove(m); m.geometry.dispose(); m.dispose?.(); } lv = q; squares.clear(); at = [1e9, 1e9]; kinds = {}; const g = shapes(q), [R, per, , T] = HOW[q]; M.turf.uniforms.uReach.value.set(R, .72); M.tall.uniforms.uReach.value.set(T, .45);
  for (const k in g) { const n = k === 'turf' ? Math.ceil(Math.PI * (R + 6) ** 2 * per) : k === 'tall' ? 2600 : 1400, mat = k === 'turf' ? M.turf : k === 'tall' ? M.tall : M.bloom, m = new THREE.InstancedMesh(g[k], mat, n); m.setColorAt(0, new THREE.Color(1, 1, 1)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.userData.max = n; m.userData.noShade = true; kinds[k] = m; group.add(m); } M.bloom.uniforms.uReach.value.set(-T, .45); }
// Keep the same planted squares and the same per-species limits when turning.
// Repack a draw only when a square enters or leaves the view. Allow for grass
// bending in the wind and underfoot, including on a slope or at a cliff edge.
const plots = [], frustum = new THREE.Frustum(), view = new THREE.Matrix4();
let dirty = false;
function inView() {
  if (!plots.length && !dirty) return;
  const cam = G.cam;
  cam.updateMatrixWorld();
  frustum.setFromProjectionMatrix(view.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  for (const plot of plots) {
    const show = frustum.intersectsSphere(plot.bounds);
    if (plot.show !== show) { plot.show = show; dirty = true; }
  }
  if (!dirty) return;
  dirty = false;
  for (const k in kinds) kinds[k].count = 0;
  for (const plot of plots) if (plot.show) for (const { m, s, n } of plot.parts) {
    m.instanceMatrix.array.set(n < s.n ? s.m.subarray(0, n * 16) : s.m, m.count * 16);
    m.instanceColor.array.set(n < s.n ? s.c.subarray(0, n * 3) : s.c, m.count * 3);
    m.count += n;
  }
  for (const k in kinds) {
    const m = kinds[k];
    m.visible = m.count > 0;
    if (!m.visible) continue;
    for (const [a, w] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) {
      a.clearUpdateRanges?.(); a.addUpdateRange?.(0, m.count * w); a.needsUpdate = true;
    }
  }
}
function bounds(q) {
  if (q.bounds) return q.bounds;
  let lo = Infinity, hi = -Infinity;
  for (const k in q.k) {
    const a = q.k[k].m;
    for (let i = 13; i < a.length; i += 16) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); }
  }
  const center = new THREE.Vector3(q.x, (lo + hi) / 2, q.z);
  return q.bounds = new THREE.Sphere(center, Math.hypot(SQ / 2, SQ / 2, (hi - lo) / 2) + 5);
}
function lay(px, pz) {
  const [R, , , T] = HOW[lv], left = {};
  for (const k in kinds) left[k] = kinds[k].userData.max;
  plots.length = 0;
  const i0 = Math.floor((px - T) / SQ), i1 = Math.floor((px + T) / SQ);
  const j0 = Math.floor((pz - T) / SQ), j1 = Math.floor((pz + T) / SQ);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const d = Math.hypot((i + .5) * SQ - px, (j + .5) * SQ - pz);
    if (d > T + 4.3) continue;
    const q = square(i, j), parts = [];
    for (const k in q.k) {
      if (k === 'turf' && d > R + 4.3) continue;
      const s = q.k[k], n = Math.min(s.n, left[k]);
      if (n <= 0) continue;
      left[k] -= n;
      parts.push({m: kinds[k], s, n});
    }
    if (parts.length) plots.push({bounds: bounds(q), parts});
  }
  dirty = true;
  inView();
}
const home = g => { if (g && g !== group) { if (kinds) for (const k in kinds) g.add(kinds[k]); group = g; } };
function go(l, g) { if (l !== land) { land = l; squares.clear(); cuts.length = 0; at = [1e9, 1e9]; } home(g); }
X.meadow = { inView, init(g) { group = g; make(); },
  at(px, pz) { if (!group) return; U.uFoot.value.set(px, G.player?.y ?? hgt(px, pz), pz, .9); if (cutDay !== dayOf()) { cutDay = dayOf(); if (cuts.length) { cuts.length = 0; squares.clear(); at[0] = 1e9; } } make(); if (Math.hypot(px - at[0], pz - at[1]) < 3) return; at = [px, pz]; lay(px, pz); },
  vale(g) { go(VALE, g); },
  // the grass of another land: l is { id, hgt, ok(x, z), tint(kind, 0..1) } as VALE above; ok says what it finds in `on`
  land(l, g) { go(l, g); }, on,
  // a swing takes what stands in front of you, and it is back in the morning: gives back where the taller tufts stood
  cut(x, z, r) { if (!kinds) return []; const out = [], R = r * r; for (let j = Math.floor((z - r) / SQ); j <= Math.floor((z + r) / SQ); j++) for (let i = Math.floor((x - r) / SQ); i <= Math.floor((x + r) / SQ); i++) { const q = square(i, j); let hit = 0; for (const k in q.k) { const m = q.k[k].m; for (let n = 0; n < q.k[k].n; n++) if ((m[n * 16 + 12] - x) ** 2 + (m[n * 16 + 14] - z) ** 2 < R) { hit++; if (k !== 'turf') out.push([m[n * 16 + 12], m[n * 16 + 13], m[n * 16 + 14]]); } } if (hit) { squares.delete(i * 8192 + j); at[0] = 1e9; } }
    if (at[0] === 1e9) { cuts.push([x, z, R]); if (cuts.length > 260) cuts.shift(); } return out; },
  kinds: () => kinds, square, again() { squares.clear(); at[0] = 1e9; }, HOW, lv: () => lv, where: () => land.id };
