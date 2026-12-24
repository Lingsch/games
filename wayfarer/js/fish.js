// Wayfarer: what swims (Build 18.2). Shoals go about in the lake, in the rivers and in the sea, each kind where it belongs; they part in front of you and close
// again behind you, and they keep away from anybody who thrashes about. Whoever holds still for a while has them all round, and may put out a hand. They are
// drawn as the birds are (birds.js): one instanced mesh for the body and one for the tail of each kind. The models are art/props/sea.bin (p_sea.py, art branch).
import * as THREE from './three.js';
import { G, S, X, on, rnd, clamp, damp, angDiff, hourOf, TAU } from './core.js';
import { ITEMS } from './data.js';
import * as R from './rules.js';
import { M } from './toon.js';
import { propGeo } from './propart.js';
import { hasProp, loadProps } from './props.js';
import { waterOf, deep, isDown, bubble } from './under.js';
const { min, max, sin, cos, hypot, floor, random, atan2, sqrt, PI, abs } = Math;

// len: how long, n: how many together, v: how fast, deep: [from the surface, from the floor], room: how much water it wants, wag: how it swims, get: what it is in your hand
export const KIND = {
  fry: { len: .21, n: [16, 26], v: 1.0, d: [.5, .6], room: 1.4, wag: 13, tight: .55 }, perch: { len: .56, n: [4, 8], v: .8, d: [.6, .5], room: 1.7, wag: 7, tight: 1.0, get: 'f_fish' }, carp: { len: .84, n: [2, 4], v: .5, d: [1.0, .3], room: 1.8, wag: 4.5, tight: 1.2, get: 'f_carp', low: 1 }, pike: { len: 1.15, n: [1, 1], v: .5, d: [.8, .5], room: 2.0, wag: 4, tight: 1, get: 'f_pike', shy: 1.5 },
  eel: { len: .95, n: [1, 1], v: .5, d: [1, .12], room: 1.6, wag: 6, tight: 1, get: 'f_eel', low: 1, night: 1 }, mack: { m: 'tuna', len: .50, n: [12, 20], v: 1.7, d: [.8, 1.6], room: 3.4, wag: 10, tight: .8, get: 'f_mack' }, bream: { len: .64, n: [5, 9], v: .8, d: [1.2, .7], room: 2.6, wag: 6, tight: 1.0, get: 'f_bream' }, tuna: { len: 1.7, n: [3, 5], v: 3.0, d: [2.0, 3.0], room: 9, wag: 7, tight: 2.6, get: 'f_tuna', shy: 1.6 },
  tang: { len: .46, n: [7, 13], v: .9, d: [1.0, .6], room: 2.2, wag: 8, tight: .8, get: 'f_reef' }, angel: { len: .50, n: [3, 5], v: .5, d: [1.0, .7], room: 2.2, wag: 5, tight: .8, get: 'f_reef' }, clown: { len: .30, n: [3, 4], v: .5, d: [1.0, .35], room: 1.8, wag: 9, tight: .4, get: 'f_reef', low: 1 }, puffer: { len: .52, n: [1, 2], v: .35, d: [1.2, .7], room: 2.2, wag: 8, tight: 1.0, get: 'f_puffer' },
  shark: { len: 3.0, n: [1, 1], v: 1.7, d: [2.0, 2.0], room: 7, wag: 2.6, tight: 1, shy: .2, big: 1 }, ray: { len: 1.5, n: [1, 2], v: .8, d: [2, .5], room: 3.2, wag: 2.2, tight: 2.4, wing: 1, low: 1 }, turtle: { len: 1.15, n: [1, 2], v: .55, d: [1.0, .9], room: 2.8, wag: 1.8, tight: 2.2, flip: 1 }, jelly: { len: .9, n: [3, 7], v: .16, d: [1.2, 1.6], room: 3.2, wag: 1.5, tight: 2.6, bell: 1 }, horse: { len: .5, n: [2, 4], v: .10, d: [1.2, .55], room: 1.8, wag: 2, tight: .7, up: 1, low: 1 }, crab: { len: .55, n: [1, 3], v: .5, d: [.5, 0], room: .9, wag: 9, tight: 1.0, walk: 1, get: 'f_crab', low: 1 } };
// where they live, and how often: [kind, weight, from what depth of water]
const LAKE = [['fry', 4], ['perch', 5], ['carp', 3], ['pike', 1.3], ['eel', 1.4]], COLD = [['fry', 3], ['mack', 4], ['bream', 4], ['tuna', 1.2], ['ray', 1.4], ['jelly', 1.6], ['crab', 2.4], ['puffer', .5], ['shark', .55]], REEF = [['fry', 3], ['tang', 5], ['angel', 3.4], ['clown', 3], ['bream', 1.4], ['puffer', 1.6], ['ray', 1.4], ['turtle', 1.8], ['jelly', 1], ['horse', 1.6], ['crab', 1.6], ['tuna', .8], ['shark', .7]];
const HOME = { vale: LAKE, river: LAKE, fen: [['fry', 3], ['eel', 3], ['carp', 3], ['pike', 1.4]], south: LAKE, north: COLD, storm: COLD, west: LAKE, frost: [['fry', 3], ['mack', 4], ['jelly', 2.4], ['crab', 1.6], ['ray', 1]], isles: REEF, bright: REEF, jungle: REEF, sky: REEF, dream: [['angel', 4], ['jelly', 4], ['horse', 3], ['fry', 3], ['ray', 2]], other: COLD, dead: [['eel', 3], ['jelly', 2]], under: [['jelly', 4], ['eel', 2], ['fry', 2]], east: [['eel', 1]], fire: [['eel', 1]] };
const few = () => !!G.touch || (G.quality ?? 1) < 1, SEE = () => few() ? 26 : 36;

// ---------- the meshes ----------
const MESH = {}, CAP = { fry: 78, mack: 40, tang: 26, perch: 20 }; let asked = 0, home = null;
const part = (n, cap, o) => { const g = propGeo(n, o); if (!g) return null; const m = new THREE.InstancedMesh(g, M.world, cap); m.setColorAt(0, _c.setRGB(1, 1, 1)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; m.userData.noShade = true; return m; };
const _c = new THREE.Color();
function mesh(k) { const K = KIND[k]; if (MESH[k]) return MESH[k]; if (!hasProp('fi_fry')) { if (!asked) { asked = 1; loadProps('sea').then(ok => { if (!ok) asked = 0; }); } return null; } const n = 'fi_' + (K.m || k), cap = CAP[k] || (K.big ? 2 : 12), q = MESH[k] = { L: [] }, put = (key, m) => { if (m) { q[key] = m; q.L.push(m); } };
  put('body', part(n, cap, K.bell ? { sway: .8, tall: 1 } : undefined)); if (hasProp(n + '_t')) put('tail', part(n + '_t', cap)); if (K.wing) { put('wl', part(n + '_w', cap)); put('wr', part(n + '_w', cap, { s: [-1, 1, 1] })); } if (K.flip) { put('wl', part('fi_flip', cap)); put('wr', part('fi_flip', cap, { s: [-1, 1, 1] })); } if (home) for (const m of q.L) home.add(m); return q; }

// ---------- a shoal ----------
const shoals = []; let cell = null, tS = 0;
const depth = (c, x, z) => c.water - c.hgt(x, z);
// somewhere it may go: [x, z] with water enough, no further than r from (cx, cz)
function wet(c, K, cx, cz, r0, r1, a0, spread = PI) { for (let i = 0; i < 14; i++) { const a = a0 === undefined ? random() * TAU : a0 + rnd(-spread, spread), r = rnd(r0, r1), x = cx + sin(a) * r, z = cz + cos(a) * r; if (depth(c, x, z) > K.room + .2) return [x, z]; } return null; }
const level = (c, K, x, z, u) => { const g = c.hgt(x, z), lo = g + K.d[1], hi = c.water - K.d[0]; return K.low ? min(lo + u * .5, hi) : lo + max(0, hi - lo) * u; };
const beside = (c, K, x, z, p) => { const lo = c.hgt(x, z) + K.d[1], hi = c.water - K.d[0]; return clamp((p.y + rnd(-.6, 4) - lo) / max(.5, hi - lo), 0, 1); };      // about as deep as whoever is down there
const night = () => { const h = hourOf(); return h > 20 || h < 5.5; };
export function shoal(c, k, at, near) { const K = KIND[k], p = G.player; if (!mesh(k)) return null; const used = shoals.reduce((a, s) => a + (s.k === k ? s.f.length : 0), 0), cap = MESH[k].body.userData.cap || MESH[k].body.instanceMatrix.count; let n = K.n[0] + floor(random() * (K.n[1] - K.n[0] + 1)); if (few()) n = max(1, Math.ceil(n * .7)); if (used + n > cap) return null;
  const q = at || (near ? near < 3 && !K.big && wet(c, K, p.x, p.z, 5, 10, G.camYaw + PI, .75) || wet(c, K, p.x, p.z, K.big ? 16 : 6, K.big ? 22 : 17) : wet(c, K, p.x, p.z, G.under ? SEE() * .62 : 9, SEE() * .95)); if (!q) return null; const s = { k, c, x: q[0], z: q[1], u: random(), yaw: random() * TAU, f: [], to: null, t: 0, scare: 0, tint: 1.08 + random() * .26, age: 0 }; if (G.under && !K.low && !K.big) s.u = beside(c, K, s.x, s.z, p); s.y = level(c, K, s.x, s.z, s.u);
  for (let i = 0; i < n; i++) { const w = K.tight * (.5 + .22 * sqrt(n)), a = random() * TAU, r = sqrt(random()) * w; s.f.push({ ox: sin(a) * r, oz: cos(a) * r * 1.3, oy: rnd(-.35, .35) * K.tight * (K.low ? .25 : 1), x: s.x + sin(a) * r, y: s.y, z: s.z + cos(a) * r, vx: 0, vy: 0, vz: 0, yaw: s.yaw, pitch: 0, roll: 0, ph: random() * 9, sz: rnd(.82, 1.18), ts: 0, t: random() * 3, dart: 0 }); }
  if (!K.big && random() < .6) s.to = wet(c, K, p.x, p.z, 3, 9); shoals.push(s); return s; }      // most of them come by, to begin with
function choose(c, p) { const L = (HOME[waterOf(c, p)] || COLD).filter(q => !(KIND[q[0]].night && !night() && random() < .7)); let t = L.reduce((a, q) => a + q[1], 0) * random(); for (const q of L) if ((t -= q[1]) <= 0) return q[0]; return L[0][0]; }

// ---------- how they swim ----------
let fear = 2; const threat = p => p.dead ? 0 : p.boat ? 1.6 : !p.swim ? (depth(G.cell, p.x, p.z) > .2 ? 2.2 : 0) : p.an.speed > .55 ? 2.7 : .75;
function swimOn(s, dt) { const K = KIND[s.k], c = s.c, p = G.player; s.age += dt; if ((s.t -= dt) < 0 || !s.to || hypot(s.to[0] - s.x, s.to[1] - s.z) < 1.5) { s.t = rnd(7, 16); s.to = G.under && !K.big && random() < .62 && wet(c, K, p.x, p.z, 3, 11) || wet(c, K, s.x, s.z, 5, K.big || K.v > 1.5 ? 24 : 12, s.yaw, 1.5) || wet(c, K, s.x, s.z, 2, 9); if (random() < .5) s.u = G.under && !K.low && !K.big ? beside(c, K, s.x, s.z, p) : clamp(s.u + rnd(-.4, .4), 0, 1); }
  // a shark goes round whoever is in the water, a long way off, and has not made up its mind
  if (K.big && isDown(p)) { const a = atan2(s.x - p.x, s.z - p.z) + .5, r = 9 + 3 * sin(s.age * .13), x = p.x + sin(a) * r, z = p.z + cos(a) * r; if (depth(c, x, z) > 4) s.to = [x, z]; s.u = clamp((p.y + .8 - c.hgt(s.x, s.z)) / max(1, depth(c, s.x, s.z)), .1, .9); }
  if (s.to) { const want = atan2(s.to[0] - s.x, s.to[1] - s.z); s.yaw += clamp(angDiff(s.yaw, want), -1.1 * dt, 1.1 * dt); } const v = K.v * (s.scare > 0 ? 2.6 : 1), nx = s.x + sin(s.yaw) * v * dt, nz = s.z + cos(s.yaw) * v * dt; s.scare = max(0, s.scare - dt);
  if (depth(c, nx, nz) > K.room * .8) { s.x = nx; s.z = nz; } else { s.yaw += 2.2 * dt; s.to = null; } s.y = damp(s.y, level(c, K, s.x, s.z, s.u), .8, dt);
  const cy = cos(s.yaw), sy = sin(s.yaw), sp = min(1, dt * 60), T = K.shy ?? 1, H = c.water; let fled = 0;
  for (const f of s.f) { f.ph += dt * K.wag * (f.dart > 0 ? 2.2 : .55 + .5 * min(1.6, hypot(f.vx, f.vz) / max(.1, K.v))); f.t += dt; const w = K.tight * .30, tx = s.x + f.ox * cy + f.oz * sy + sin(f.t * .7 + f.ph * .02) * w, tz = s.z - f.ox * sy + f.oz * cy + cos(f.t * .53) * w, ty = s.y + f.oy + sin(f.t * .4) * w * .4; let ax = (tx - f.x) * 1.5, ay = (ty - f.y) * 1.4, az = (tz - f.z) * 1.5; const m = hypot(ax, az), top = v * (f.dart > 0 ? 3.2 : 1.9); if (m > top) { ax *= top / m; az *= top / m; }
    ax += sy * v * .75; az += cy * v * .75;      // on with the rest of them, and not only after them
    const dx = f.x - p.x, dy = f.y - (p.y + .9), dz = f.z - p.z, d = sqrt(dx * dx + dy * dy * .7 + dz * dz), r = fear * T * (K.big ? 1 : 1 + K.len * .3); if (d < r && !K.bell && !K.walk) { const k = (1 - d / r) * (p.an.speed > 2 ? 6.5 : 4.2) / max(d, .2); ax += dx * k; ay += dy * k * .7; az += dz * k; if (f.dart <= 0 && d < r * .7) { f.dart = rnd(.35, .7); fled++; } } f.dart = max(0, f.dart - dt);
    const e = K.bell ? .7 : f.dart > 0 ? 7 : 2.6; f.vx = damp(f.vx, ax, e, dt); f.vy = damp(f.vy, ay, e, dt); f.vz = damp(f.vz, az, e, dt); const px = f.x + f.vx * dt, pz = f.z + f.vz * dt; if (depth(c, px, pz) > .35) { f.x = px; f.z = pz; } else { f.vx *= -.4; f.vz *= -.4; } const g = max(c.hgt(f.x, f.z), X.seaTop?.(f.x, f.z, f.y) ?? -99) + (K.walk ? 0 : .10 + K.len * .12); f.y = K.walk ? g : clamp(f.y + f.vy * dt, g, max(g, H - .12 - K.len * .1));
    const hs = hypot(f.vx, f.vz); if (hs > .06 && !K.bell && !K.up) { const ny = atan2(f.vx, f.vz) + (K.walk ? PI / 2 : 0), dy2 = angDiff(f.yaw, ny), tr = clamp(dy2, -(f.dart > 0 ? 9 : 3.4) * dt, (f.dart > 0 ? 9 : 3.4) * dt); f.yaw += tr; f.roll = damp(f.roll, K.wing || K.flip || K.big ? clamp(-tr / max(dt, 1e-3) * .22, -.6, .6) : 0, 3, dt); } f.pitch = damp(f.pitch, clamp(atan2(f.vy, max(hs, .5)) * .7, -.6, .6), 4, dt); }
  if (fled > 1 && s.scare <= 0) { s.scare = 1.2; s.to = wet(c, K, s.x, s.z, 6, 13, atan2(s.x - p.x, s.z - p.z), .7) || s.to; void sp; } }

// ---------- drawing them ----------
const _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _o = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _e2 = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _p2 = new THREE.Vector3(), _s = new THREE.Vector3(), _1 = new THREE.Vector3(1, 1, 1);
function draw() { const n = {}; for (const s of shoals) { const K = KIND[s.k], q = MESH[s.k]; if (!q?.body) continue; for (const f of s.f) { if (f.gone) continue; const i = n[s.k] || 0; if (i >= q.body.instanceMatrix.count) break; n[s.k] = i + 1; const w = sin(f.ph), L = K.len * f.sz; if (K.bell) { const b = sin(f.ph); _e.set(.18 * sin(f.t * .3), f.yaw, .18 * cos(f.t * .37)); _s.set(L * (1 + .10 * b), L * (1 - .12 * b), L * (1 + .10 * b)); } else { _e.set(-f.pitch, f.yaw - (K.wing || K.flip || K.up || K.walk ? 0 : w * .10), f.roll + (K.up ? w * .08 : 0)); _s.setScalar(L); }
      _q.setFromEuler(_e); _p.set(f.x, f.y + (K.walk ? abs(w) * .02 : 0), f.z); _m.compose(_p, _q, _s); q.body.setMatrixAt(i, _m); _c.setScalar(s.tint * (.93 + f.sz * .07)); q.body.setColorAt(i, _c);
      const side = (m, x, y, z, ax, ay, az) => { _e2.set(ax, ay, az); _q2.setFromEuler(_e2); _o.compose(_p2.set(x, y, z), _q2, _1); _w.multiplyMatrices(_m, _o); m.setMatrixAt(i, _w); m.setColorAt(i, _c); };
      if (q.tail) side(q.tail, 0, 0, -.18, 0, w * .46, 0); if (K.wing) { side(q.wl, .09, .012, 0, 0, 0, w * .42); side(q.wr, -.09, .012, 0, 0, 0, -w * .42); } if (K.flip) { side(q.wl, .29, 0, .20, 0, -.25 - cos(f.ph) * .22, w * .60); side(q.wr, -.29, 0, .20, 0, .25 + cos(f.ph) * .22, -w * .60); } } }
  for (const k in MESH) for (const m of MESH[k].L) { m.count = n[k] || 0; m.visible = m.count > 0; if (m.count) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } } }

// ---------- by hand ----------
const hand = { kind: 'touch', id: 'fishhand', r: 1.8, gone: true, act: () => grab() }; let held = null, tG = 0;
const NAMES = { perch: 'Perch', carp: 'Carp', pike: 'Pike', eel: 'Eel', mack: 'Mackerel', bream: 'Red Bream', tuna: 'Tunny', tang: 'Reef Fish', angel: 'Angel Fish', clown: 'Clown Fish', puffer: 'Puffer', crab: 'Crab' };
function reachable(c, p) { let b = null, bd = 1.55; if (p.swim) for (const s of shoals) { if (!KIND[s.k].get || !NAMES[s.k]) continue; for (const f of s.f) { if (f.gone) continue; const dx = f.x - p.x, dy = f.y - p.y - .8, dz = f.z - p.z, d = sqrt(dx * dx + dy * dy + dz * dz); if (d < bd) { bd = d; b = { s, f }; } } } held = b; if (!c.objs.includes(hand)) c.objs.push(hand); hand.gone = !b; if (b) { hand.x = b.f.x; hand.y = b.f.y; hand.z = b.f.z; hand.name = NAMES[b.s.k]; hand.verb = 'Grab'; } }
export function grab() { const p = G.player, h = held; if (!h || h.f.gone || G.time < tG) return; tG = G.time + 1.1; const K = KIND[h.s.k], odds = clamp(.34 + (R.sk('swim') + R.sk('forage')) * .0035 - K.len * .12 - (h.f.dart > 0 ? .22 : 0) + (K.walk ? .25 : 0), .06, .9); bubble(h.f.x, h.f.y, h.f.z, 6, .14); X.sfx?.('swish'); R.gain('forage', 1.5);
  for (const f of h.s.f) if (f !== h.f) { f.dart = rnd(.5, 1); f.vx += (f.x - p.x) * 2; f.vz += (f.z - p.z) * 2; } h.s.scare = 2;
  if (random() < odds) { h.f.gone = 1; hand.gone = true; S.stats.handFish = (S.stats.handFish || 0) + 1; R.addItem(K.get, 1); R.gain('forage', 4); X.sfx?.('pick'); X.toast?.(h.s.k === 'puffer' ? 'You have got it. It is twice the size that it was, and it is looking at you.' : `You have got it: ${ITEMS[K.get].name}.`, 'loot'); if (h.s.k === 'puffer' && !S.eq?.hands) p.hp = max(1, p.hp - 3); } else { h.f.dart = 1; h.f.vx += (h.f.x - p.x) * 5; h.f.vz += (h.f.z - p.z) * 5; X.toast?.(['It was not there any more.', 'It went through your fingers like soap.', 'You have got a handful of water.'][floor(random() * 3)], '', 'grab'); if (K.big) return; } }

// ---------- every frame ----------
export function clear() { shoals.length = 0; hand.gone = true; for (const k in MESH) for (const m of MESH[k].L) { m.count = 0; m.visible = false; } }
let told = 0, tR = 0, dn = 0; function tick(dt) { const c = G.cell, p = G.player; if (!c || !p) return; if (c !== cell) { cell = c; clear(); tS = .2; } if (!deep(c)) return; if (home !== c.group) { home = c.group; for (const k in MESH) for (const m of MESH[k].L) home.add(m); }
  fear = damp(fear, threat(p), 2, dt); const far = SEE() * 1.5; for (let i = shoals.length - 1; i >= 0; i--) { const s = shoals[i]; if (hypot(s.x - p.x, s.z - p.z) > far || s.age > 150 && hypot(s.x - p.x, s.z - p.z) > SEE() * .9 || s.f.every(f => f.gone)) shoals.splice(i, 1); }
  if ((tS -= dt) < 0) { tS = G.under ? .9 : 1.6; if (p.swim || p.boat || depth(c, p.x, p.z) > -.4 || wet(c, KIND.perch, p.x, p.z, 4, 18)) { const most = (few() ? 5 : 8) + (G.under ? (few() ? 3 : 4) : 0); if (shoals.length < most) shoal(c, choose(c, p)); } }
  if (G.under && !dn) for (let i = shoals.filter(s => hypot(s.x - p.x, s.z - p.z) < 18).length; i < (few() ? 4 : 6); i++) shoal(c, choose(c, p), null, i + 1); dn = G.under;      // whoever goes under is not alone there
  if (!shoals.length) { if (!hand.gone) hand.gone = true; draw(); return; } for (const s of shoals) swimOn(s, min(dt, .05)); draw(); if ((tR -= dt) < 0) { tR = .12; reachable(c, p); }
  if (!told && isDown(p)) { const k = shoals.find(s => s.k === 'shark' && hypot(s.x - p.x, s.z - p.z) < 15); if (k) { told = 1; X.toast?.('There is a shark. It is going round you, and it is taking its time.', 'warn'); } } }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); try { tick(dt); } catch (e) { console.error('fish', e); } }; }
on('enter', () => { clear(); cell = null; told = 0; });
// who is about here, for whoever drops a line in (angling.js)
export const about = (x, z, r = 14) => shoals.filter(s => hypot(s.x - x, s.z - z) < r);
X.fishTest = { KIND, HOME, shoals, shoal, clear, tick, draw, about, grab, hand, MESH, choose, held: () => held, fear: () => fear };
