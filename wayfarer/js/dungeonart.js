// Wayfarer: how the places underground are dressed (Build 16.38). Every one of them is laid out on squares of four metres; this goes
// round the finished plan and puts up what belongs there: a footing and a cornice on every wall, piers where walls join, cut stones on
// the outer corners, an arch where a passage opens into a room, and then what each kind of place would have in it. Nothing here
// changes the plan. Large things stand in corners, out of the way, and are solid; the choice is made from the square's own numbers,
// so a room looks the same every time you come back to it. The models are in props.js (art/props/deep.bin).
import * as THREE from './three.js';
import { G, hash2 as H2, strSeed, X } from './core.js';
import { put, hasProp, loadProps } from './props.js';
import { GB, mix, shade } from './geo.js';
import { M } from './toon.js';

const BARK = 0x7a5232, CLOTH = [0x7a2a30, 0x2f4a6a, 0x4a5a2a, 0x5a3a6a];
// [what, how likely against the others] for bare walls, corners and open floor; stone: footings, cornices, piers and arches
const KIND = {
  stone: { stone: 1, wall: [['w_banner', 4], ['w_chains', 3], ['w_crack', 4], ['w_relief', 2], ['w_niche', 2], ['f_web', 4]], nook: [['f_rubble', 5], ['f_urns', 4], ['barrel', 3], ['crate', 3], ['f_bones', 2], ['f_skel', 2], ['f_candles', 2]], floor: [['f_slab', 1]] },
  white: { stone: 1, wall: [['w_crack', 3], ['w_banner', 2], ['s_net', 3], ['f_web', 3]], nook: [['barrel', 4], ['crate', 4], ['f_urns', 3], ['f_rubble', 2], ['s_shells', 1]], floor: [['f_slab', 1]] },
  sea: { stone: 1, wall: [['s_net', 4], ['w_crack', 3], ['w_relief', 1]], nook: [['s_coral1', 4], ['s_coral2', 4], ['s_weed', 5], ['s_shells', 3], ['s_anchor', 2], ['f_rubble', 2]], floor: [['s_shells', 1], ['f_slab', 1]] },
  dead: { stone: 1, wall: [['w_loculi', 4], ['w_skulls', 3], ['w_niche', 4], ['w_chains', 2], ['f_web', 5], ['w_crack', 2]], nook: [['f_coffin', 3], ['f_bones', 4], ['f_skel', 3], ['f_candles', 4], ['f_urns', 4], ['f_rubble', 2]], floor: [['f_slab', 1]] },
  jungle: { stone: 1, wall: [['j_vines', 6], ['j_roots', 5], ['w_relief', 3], ['w_crack', 1]], nook: [['j_fern', 6], ['j_mush', 4], ['j_idol', 2], ['f_rubble', 3], ['f_urns', 2]], floor: [['f_slab', 2], ['j_fern', 1]] },
  lava: { stone: 1, wall: [['l_vein', 5], ['l_basalt', 3], ['w_crack', 2], ['w_chains', 2]], nook: [['l_spikes', 5], ['l_basalt', 4], ['f_rubble', 3], ['f_brazier', 2]], floor: [['l_crack', 3], ['f_slab', 1]] },
  hum: { stone: 1, metal: 1, wall: [['h_pipes', 6], ['h_gears', 4], ['h_panel', 4]], nook: [['h_tank', 4], ['h_coil', 3], ['crate', 1]], floor: [['h_grate', 2]] },
  mine: { wall: [['m_ore', 5], ['w_crack', 4], ['f_web', 2]], nook: [['m_tools', 4], ['m_cart', 2], ['f_rubble', 5], ['barrel', 2], ['crate', 2]], floor: [] , frame: 1 },
  oak: { wall: [['j_roots', 7], ['o_fungus', 5], ['j_vines', 3], ['f_web', 5]], nook: [['j_mush', 5], ['j_fern', 5], ['f_bones', 2]], floor: [] },
  ossuary: { wall: [['w_niche', 3], ['w_chains', 2], ['f_web', 5]], nook: [['f_coffin', 3], ['f_bones', 5], ['f_candles', 4], ['f_urns', 3]], floor: [['f_slab', 1]], stone: 1, nofoot: 1 },
  cellar: { wall: [['w_crack', 3], ['f_web', 4], ['w_chains', 1]], nook: [['barrel', 6], ['crate', 6], ['f_urns', 3], ['f_rubble', 1]], floor: [['f_slab', 1]], stone: 1 },
  race: { wall: [['w_crack', 4], ['j_vines', 2], ['w_chains', 1]], nook: [['s_weed', 3], ['f_rubble', 5], ['barrel', 2], ['f_bones', 2]], floor: [['f_slab', 1]], stone: 1 },
};
const SOLID = { f_rubble: .62, f_urns: .5, barrel: .4, crate: .48, f_bones: 0, f_skel: 0, f_candles: 0, f_coffin: .8, f_brazier: .4, s_coral1: .4, s_coral2: .35, s_weed: 0, s_shells: 0, s_anchor: .5, j_fern: 0, j_mush: 0, j_idol: .62, l_spikes: .45, l_basalt: 0, h_tank: .62, h_coil: .56, m_tools: 0, m_cart: .7 };
const FIRES = { w_niche: [.1, 1.2, .25, [1, .75, .4]], f_candles: [0, .5, 0, [1, .75, .4]], f_brazier: [0, 1.4, 0, [1, .65, .3]], j_mush: [0, .5, 0, [.35, .9, .8]], h_tank: [0, 1.4, .3, [.4, .85, 1]], h_coil: [0, 1.9, 0, [.4, .8, 1]], h_panel: [0, 1.7, .5, [.5, .9, 1]], l_vein: [0, 2, .4, [1, .45, .15]], l_crack: [0, .4, 0, [1, .45, .15]], j_idol: [0, 1.2, .6, [.5, 1, .4]] };
const pickW = (L, r) => { let n = 0; for (const q of L) n += q[1]; r *= n; for (const q of L) if ((r -= q[1]) < 0) return q[0]; return L[0][0]; };

// ---------- standing them up ----------
// Each kind of piece is one model drawn as many times as it stands (an InstancedMesh), and only those near you and in front of the
// lens are drawn at all, so a floor with a thousand cut stones on it costs less than a street.
const models = new Map(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
export function stand(c, k, o = {}) { if (!hasProp(k)) return false; const kit = c.kit || (c.kit = new Map()), key = k + '|' + (o.t || []).join() + '|' + (o.lit || ''), s = o.s === undefined ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s; let q = kit.get(key); if (!q) kit.set(key, q = { k, t: o.t, lit: o.lit, at: [] });
  _m.compose(_p.set(...o.p), _q.setFromAxisAngle(UP, o.ry || 0), _s.set(Math.abs(s[0]), s[1], s[2])); q.at.push([o.p[0], o.p[2], _m.toArray(), s[0] < 0]); return true; }
export function raise(c) { if (!c.kit) return 0; const out = c.kitAt = []; let n = 0; for (const [key, q] of c.kit) for (const mir of [false, true]) { const at = q.at.filter(a => a[3] === mir); if (!at.length) continue; const id = key + (mir ? '|m' : ''); let g = models.get(id); if (!g) { const gb = new GB(); put(gb, q.k, { t: q.t, lit: q.lit, s: mir ? [-1, 1, 1] : 1 }); g = gb.build(); models.set(id, g); }
    const m = new THREE.InstancedMesh(g, M.worldIn, at.length); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.userData.r = g.boundingSphere.radius + g.boundingSphere.center.length(); c.group.add(m); out.push({ m, at, k: q.k }); n += at.length; } c.kit = null; seen = null; return n; }
let seen = null; const FAR = 46; X.kitStir = () => { seen = null; };
X.deepTick = () => { const c = G.cell, L = c?.kitAt; if (c?.floorKind) X.deepGround?.(c.floorKind); if (!L) { seen = null; return; } const cam = G.cam || G.camera, e = cam?.matrixWorld.elements; if (!e) return; const x = e[12], z = e[14]; let fx = -e[8], fz = -e[10]; const l = Math.hypot(fx, fz); if (l < .25) { fx = fz = 0; } else { fx /= l; fz /= l; }
  if (seen && seen.c === c && Math.abs(seen.x - x) + Math.abs(seen.z - z) < .6 && seen.fx * fx + seen.fz * fz > .9985) return; seen = { c, x, z, fx, fz };
  const wide = Math.min(1.2, Math.atan(Math.tan((cam.fov || 50) * Math.PI / 360) * (cam.aspect || 1)) + .22 + (l < .9 ? .5 : 0)), cs = Math.cos(wide), sn = Math.sin(wide);
  for (const { m, at } of L) { const A = m.instanceMatrix.array, r = m.userData.r + .5; let n = 0; for (const q of at) { if (q.off) continue; const ax = q[0], az = q[1], mt = q[2], dx = ax - x, dz = az - z, d = Math.hypot(dx, dz); if (d - r > FAR) continue; if (l >= .25 && d > r + 3) { const f = dx * fx + dz * fz, w = Math.abs(dx * fz - dz * fx); if (w * cs - f * sn > r) continue; } A.set(mt, n * 16); n++; } if (n || m.count) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; } } };

// The floor itself: every square of it laid with the pictures its kind of place has (ground.js), and told at every metre how near the walls are
function deepFloor(c, g) { const tint = X.deepTint?.(g.kind); if (!tint) return; const { rows, cols, at, px, pz } = g, rock = (i, j) => at(i, j) === '#', P = [], T = [], E = [], I = [], n = 4; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { if (rock(i, j)) continue; const x = px(i), z = pz(j), b = P.length / 3, R = []; for (let a = -1; a <= 1; a++) for (let d = -1; d <= 1; d++) if ((a || d) && rock(i + a, j + d)) R.push([a * 4, d * 4]);
    for (let v = 0; v <= n; v++) for (let u = 0; u <= n; u++) { const lx = u / n * 4 - 2, lz = v / n * 4 - 2; let m = 9; for (const [a, d] of R) m = Math.min(m, Math.hypot(Math.max(Math.abs(lx - a) - 2, 0), Math.max(Math.abs(lz - d) - 2, 0))); const e = Math.max(0, 1 - m / 1.7); P.push(x + lx, .006, z + lz); T.push(x + lx, z + lz); E.push(e * e * (3 - 2 * e), 0); }
    for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) { const k = b + v * (n + 1) + u; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } }
  const q = new THREE.BufferGeometry(), N = P.length / 3; q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(N * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); q.setAttribute('aEdge', new THREE.Float32BufferAttribute(E, 2)); q.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(N * 3).map((_, i) => tint[i % 3]), 3)); q.setIndex(I); const m = new THREE.Mesh(q, M.deep); c.group.add(m); c.floorMesh = m; c.floorKind = g.kind; X.deepGround?.(g.kind); }
// g: { rows, cols, at(i, j) -> '#' for rock, px, pz, kind, W: [foot, head] colours of its walls, H: wall height, sconces: Set of 'i,j' that have a torch on the north wall }
export function dressGrid(c, gb, g) {
  const K = KIND[g.kind]; if (!K || !hasProp('w_pier')) return 0; const sd = strSeed(c.id || g.kind) % 997, hash2 = (a, b, k) => H2(a + sd, b + sd * .37, k), put = (_, k, o) => stand(c, k, o); const { rows, cols, at, px, pz } = g, H = g.H || 4.4, hy = H / 4.4, rock = (i, j) => at(i, j) === '#', free = (i, j) => at(i, j) === '.', st = K.metal ? mix(g.W[1], 0x9ab0bc, .35) : mix(g.W[0], g.W[1], .74), T = [shade(st, 1.16)]; let n = 0, fires = 0;
  deepFloor(c, g);
  const near = (i, j, set, r) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (set.includes(at(i + a, j + b))) return true; return false; };
  const solid = (x, z, r) => c.col.add({ x, z, r, low: true });
  const put1 = (k, x, z, ry, t = T, s = 1) => { if (put(gb, k, { p: [x, 0, z], ry, t, s: typeof s === 'number' ? s : s })) n++; const f = FIRES[k]; if (f && fires < 14) { fires++; const cs = Math.cos(ry), sn = Math.sin(ry); (c.glows = c.glows || []).push({ x: x + f[0] * cs + f[2] * sn, y: f[1], z: z - f[0] * sn + f[2] * cs, c: f[3] }); } };
  // the four walls of a square: [step to the rock, turn, step along to the wall's right-hand end]
  const D = [[0, -1, 0, 1, 0], [0, 1, Math.PI, -1, 0], [-1, 0, Math.PI / 2, 0, -1], [1, 0, -Math.PI / 2, 0, 1]];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { if (rock(i, j)) continue; const x = px(i), z = pz(j), ch = at(i, j), h0 = hash2(i * 3.1, j * 7.7, 11), walls = D.filter(d => rock(i + d[0], j + d[1]));
    for (const [di, dj, ry, ai, aj] of walls) { const wx = x + di * 2, wz = z + dj * 2, h = hash2(i * 5.3 + di * 2.1, j * 3.7 + dj * 4.9, 23), side = rock(i + ai, j + aj), turn = !side && !rock(i + ai + di, j + aj + dj);
      if (K.stone) { if (!K.nofoot) put1('w_base', wx, wz, ry); put(gb, 'w_cap', { p: [wx, 0, wz], ry, t: T, s: [1, hy, 1] });
        const ex = wx + ai * 2, ez = wz + aj * 2;      // the right-hand end of this piece of wall
        if (side) put(gb, 'w_pier', { p: [ex - di * .10 - ai * .10, 0, ez - dj * .10 - aj * .10], ry: ry - Math.PI / 4, t: T, s: [.86, hy, .8] });      // into the corner
        else if (turn) put(gb, 'w_quoin', { p: [ex, 0, ez], ry, t: T, s: [1, hy, 1] });      // round the corner
        else if ((i + j) % 2 === 0) put(gb, 'w_pier', { p: [ex, 0, ez], ry, t: T, s: [1, hy, 1] }); }
      if (ch !== '.' || g.sconces?.has(i + ',' + j) && dj === -1 || near(i, j, 'E>uGOTL', 0) || h > .54) continue;
      const k = pickW(K.wall, hash2(i * 9.1 + di, j * 2.3 + dj * 3, 37)), s = k === 'f_web' ? (h * 50 | 0) % 2 : 0;
      if (k === 'l_basalt') { put1(k, wx, wz, ry); continue; }
      put(gb, k, { p: [wx + (s ? -ai : ai) * (k === 'f_web' ? 1.9 : 0), 0, wz + (s ? -aj : aj) * (k === 'f_web' ? 1.9 : 0)], ry, t: k === 'j_roots' ? [BARK] : k === 'w_banner' ? [CLOTH[(h * 97 | 0) % 4]] : T, s: k === 'f_web' ? [s ? 1 : -1, hy, 1] : [1, k[0] === 'j' ? hy : 1, 1] }); n++;
      const f = FIRES[k]; if (f && fires < 14) { fires++; (c.glows = c.glows || []).push({ x: wx - di * f[2], y: f[1], z: wz - dj * f[2], c: f[3] }); } }
    // an arch where a passage opens into something wider
    if (K.stone && ch !== 'E' && ch !== 'O') { const we = rock(i - 1, j) && rock(i + 1, j), ns = rock(i, j - 1) && rock(i, j + 1), wide = (a, b, v) => !rock(a, b) && (v ? !rock(a - 1, b) || !rock(a + 1, b) : !rock(a, b - 1) || !rock(a, b + 1)), G = ch === 'G';
      if (we && !ns) { const a = wide(i, j - 1, 1), b = wide(i, j + 1, 1); if (G || a !== b) put(gb, 'w_arch', { p: [x, 0, G ? z : z + (a ? -1.55 : 1.55)], t: T, s: [1, hy, 1] }); else if (a && b) put(gb, 'w_arch', { p: [x, 0, z], t: T, s: [1, hy, 1] }); }
      else if (ns && !we) { const a = wide(i - 1, j, 0), b = wide(i + 1, j, 0); if (G || a !== b) put(gb, 'w_arch', { p: [G ? x : x + (a ? -1.55 : 1.55), 0, z], ry: Math.PI / 2, t: T, s: [1, hy, 1] }); else if (a && b) put(gb, 'w_arch', { p: [x, 0, z], ry: Math.PI / 2, t: T, s: [1, hy, 1] }); } }
    if (ch !== '.') continue;
    // what has been left in the corners
    if (walls.length >= 2 && h0 < .62 && !near(i, j, 'BP', 4) && !near(i, j, 'E>uGOTLckNRFK', 1)) { const v = walls.find(d => d[0] === 0), w = walls.find(d => d[1] === 0); if (v && w && !(g.taken?.(i, j, w[0], v[1]))) { const k = pickW(K.nook, hash2(i * 2.9, j * 8.3, 53)), r = SOLID[k] ?? 0, off = k === 'f_skel' ? 1.9 : k === 'f_coffin' ? .95 : k === 'm_cart' ? .95 : 1.28, wall = k === 'f_skel' || k === 's_anchor' || k === 'm_tools' || k === 'l_basalt';
        const ry = wall ? v[2] : hash2(i, j, 5) * 6.28, X1 = x + w[0] * (wall ? .9 : off), Z1 = z + v[1] * (wall ? 2 : off);
        if (k === 'f_coffin' || k === 'm_cart') { put1(k, x + w[0] * .95, z + v[1] * .55, 0, T); solid(x + w[0] * .95, z + v[1] * .9, .6); solid(x + w[0] * .95, z + v[1] * .1, .6); }
        else { put1(k, X1, Z1, ry, T); if (k === 'crate' && h0 < .3) { put(gb, 'crate', { p: [X1 - w[0] * .06, .8, Z1], ry: ry + .5, s: .8 }); } if (r) solid(X1 - (wall ? 0 : 0), Z1 - (wall ? v[1] * .3 : 0), r); } } }
    else if (K.floor.length && !walls.length && h0 > .80 && !near(i, j, 'BPTo^~', 1)) put1(pickW(K.floor, hash2(i, j, 61)), x + (h0 - .9) * 6, z + (hash2(i, j, 67) - .5) * 1.2, (h0 * 40 | 0) * Math.PI / 2 + .1, T); }
  return raise(c); }
// a torch in an iron ring: x, z is where the flame is (a quarter of a metre from the wall behind it, which is to the north unless turned)
export const torch = (gb, x, z, lit, ry = 0) => put(gb, 'w_sconce', { p: [x - Math.sin(ry) * .25, 0, z - Math.cos(ry) * .25], ry, lit });
export { put, hasProp };
// fetched as soon as the game is up, long before anyone gets down there
setTimeout(() => loadProps('deep'), 1500);
// a journey saved underground waits for them (four seconds at the most), or it would open on bare walls
X.deepReady = id => id && id !== 'vale' && !/^(in_|far)/.test(id) && !hasProp('w_arch') ? Promise.race([Promise.all([loadProps('deep'), id === 'mournkeep' && loadProps('forts')]), new Promise(r => setTimeout(r, 4000))]) : null;
X.dungeonTest = { KIND, dressGrid };
