// Wayfarer: the floor of the lake and of the sea (Build 18.2). Weed, kelp, coral and rock are laid out by seed in squares of eight metres, by what water it is
// and how deep, and only what stands near you is drawn (as meadow.js does with the grass). In every other square or so there is something to find: an oyster,
// a shell, somebody's ring. What has been taken is back, or something else is, after three days. The models are art/props/sea.bin (p_sea.py, art branch).
import * as THREE from './three.js';
import { G, S, X, on, clamp, hash2, mulberry32, makeNoise, dayOf, TAU } from './core.js';
import { ITEMS } from './data.js';
import * as R from './rules.js';
import { M } from './toon.js';
import { propGeo } from './propart.js';
import { loadProps, hasProp, forget } from './props.js';
import { itemMesh } from './places.js';
import { waterOf, deep, isDown, bubble } from './under.js';
const { min, max, sin, cos, hypot, floor, random, sqrt } = Math;
const SQ = 8, N = makeNoise(4417), squares = new Map(), low = () => !!G.touch || (G.quality ?? 1) < 1;

// ---------- what there is: [how many are drawn at the most, how far its head sways, how tall it is for that, how wide and how high it stands in your way] ----------
const KIN = { kelp0: [46, 1, 5.2], kelp1: [46, 1, 3.6], kelp2: [60, .7, 1.9], grass: [260, .5, 1.1], dulse: [70, .5, .9], fern: [50, .4, .9], redc: [40, 0], table: [36, 0, 1, .8, .95], brain: [36, 0, 1, .7, .45], tube: [36, 0, 1, .4, .9], anem: [60, .35, .5], sponge: [40, 0, 1, .4, .4], rock0: [26, .3, 1.6, 1.2, 1.05], rock1: [50, .3, 1.2, .7, .65], rock2: [14, .3, 2.6, 1.9, 2.5], arch: [4, .4, 4], vent: [8, 0, 1, .4, .5],
  oyst: [16, 0], oysto: [8, 0], conch: [12, 0], urchin: [14, 0], star: [14, 0], amph: [6, .3, 1, .6, .4], chest: [4, .3, 1, .6, .6], crates: [5, .3, 1, .9, .7], cannon: [5, .3, 1, .5, .3] };
// how it is spread: F a forest, M a meadow, C a garden, A anywhere; how many to the square where it is thickest, from how deep to how deep, how small, how big
const KELP = [['kelp0', 2.6, 'F', 6.6, 60, .8, 1.35], ['kelp1', 2.4, 'F', 4.4, 60, .75, 1.2], ['kelp2', 2.2, 'F', 2.1, 60, .7, 1.4]], ROCK = [['rock1', .55, 'A', 1.3, 60, .5, 1.5], ['rock0', .22, 'A', 1.8, 60, .6, 1.4], ['rock2', .07, 'A', 5, 60, .7, 1.5]];
const REEF = [['table', 1.5, 'C', 2.4, 40, .7, 1.7], ['brain', 1.3, 'C', 1.8, 40, .6, 1.8], ['tube', 1.1, 'C', 2.4, 60, .7, 1.5], ['anem', 1.8, 'C', 1.8, 60, .8, 1.6], ['fern', 1.6, 'C', 2.4, 60, .8, 1.7], ['redc', .9, 'C', 3, 60, .8, 1.6], ['sponge', .9, 'C', 2.2, 60, .7, 1.6]];
const less = (L, k) => L.map(q => [q[0], q[1] * k, ...q.slice(2)]);
const BED = { vale: [['kelp2', 3.2, 'F', 1.6, 60, .6, 1.5], ['kelp1', .9, 'F', 4.2, 60, .6, 1.0], ['grass', 9, 'M', .8, 12, .7, 1.5], ['grass', 2, 'F', .8, 12, .7, 1.2], ['grass', 1.4, 'A', .8, 12, .6, 1.2], ['kelp2', .22, 'A', 1.8, 60, .6, 1.2], ...ROCK.slice(0, 2)],
  north: [...KELP, ['dulse', 2.4, 'F', 1.3, 16, .7, 1.4], ['dulse', 1.2, 'C', 1.3, 24, .7, 1.4], ['grass', 7, 'M', .9, 16, .8, 1.6], ...less(REEF.slice(3), .9), ['grass', 1.3, 'A', .9, 16, .6, 1.2], ['sponge', .14, 'A', 3, 60, .7, 1.4], ['anem', .16, 'A', 2, 60, .8, 1.5], ['fern', .14, 'A', 3, 60, .8, 1.5], ...ROCK, ['arch', .012, 'A', 8, 60, .9, 1.5], ['vent', .030, 'A', 6, 60, .8, 1.4]],
  isles: [...REEF, ['grass', 7, 'M', .9, 14, .8, 1.5], ['kelp1', .8, 'F', 4.4, 60, .8, 1.2], ['grass', 1.2, 'A', .9, 14, .6, 1.2], ['table', .14, 'A', 2.4, 40, .7, 1.6], ['brain', .16, 'A', 1.8, 40, .6, 1.6], ['redc', .12, 'A', 3, 60, .8, 1.5], ...ROCK, ['arch', .016, 'A', 7, 60, .8, 1.3], ['vent', .024, 'A', 5, 60, .8, 1.3]],
  fen: [['kelp2', 3.6, 'F', 1.4, 60, .6, 1.3], ['grass', 9, 'M', .7, 12, .8, 1.7], ['rock1', .3, 'A', 1.2, 60, .5, 1.2]],
  frost: [...less(KELP, .6), ['anem', .9, 'C', 2, 60, .8, 1.4], ['sponge', .7, 'C', 2, 60, .7, 1.4], ['fern', .8, 'C', 3, 60, .8, 1.5], ...less(ROCK, 1.5)],
  dead: [['kelp2', 1.0, 'F', 1.6, 60, .6, 1.1], ...less(ROCK, 1.4)], fire: [['tube', .5, 'C', 2, 60, .7, 1.2], ...less(ROCK, 1.6), ['vent', .12, 'A', 2.2, 60, .8, 1.5]] };
BED.bright = BED.jungle = BED.dream = BED.sky = BED.isles; BED.storm = BED.west = BED.north; BED.river = BED.south = BED.fen; BED.under = BED.east = BED.dead; BED.other = [...BED.north, ...less(REEF, .4)];
// what may lie in one of them
const COLD = [['oyster', 5], ['urchin', 3], ['star', 2.4], ['conch', 2], ['weed', 3], ['sponge', 1.4], ['lost', 2.4], ['jar', 1.4], ['chest', .5]], WARM = [['oyster', 5], ['urchin', 2], ['star', 3], ['conch', 4], ['sponge', 2.6], ['coral', 3], ['lost', 2], ['jar', 1], ['chest', .5]], FRESH = [['mussel', 6], ['lost', 4.5], ['weed', 1.6], ['jar', .9]];
const LIE = { vale: FRESH, river: FRESH, fen: FRESH, south: FRESH, north: COLD, storm: COLD, frost: COLD, west: COLD, isles: WARM, bright: WARM, jungle: WARM, dream: WARM, sky: WARM, other: COLD, dead: [['lost', 5], ['jar', 2], ['chest', .8]], under: [['lost', 5], ['mussel', 3]], east: [['lost', 5]], fire: [['lost', 5]] };
const LOST = [['gold', 34], ['x_ring', 7], ['x_cup', 9], ['x_goblet', 5], ['gem_amber', 7], ['gem_sapphire', 2.5], ['j_ring_silver', 4], ['x_boot', 5], ['y_key', 4], ['g_hooks', 5]];
const roll = (L, r) => { let t = L.reduce((a, b) => a + b[1], 0) * r; for (const q of L) if ((t -= q[1]) <= 0) return q[0]; return L[0][0]; };
const clears = [];      // [cell, x, z, r]: where something else stands (drowned.js)
export const clearSea = (cell, x, z, r) => { clears.push([cell, x, z, r]); squares.clear(); at[0] = 1e9; };

// ---------- a square, once and for all ----------
const three = () => floor(dayOf() / 3), keyOf = (c, i, j) => `${c.id === 'vale' ? '' : c.id + ':'}${i},${j}`, dove = () => S.dove || (S.dove = {});
const fresh = (c, i, j) => { const d = dove()[keyOf(c, i, j)]; return !(d !== undefined && dayOf() - d < 3); };
const field = (k, x, z) => k === 'A' ? 1 : clamp((N.fbm(x * (k === 'C' ? .030 : .022) + (k === 'F' ? 11 : k === 'M' ? 57 : 93), z * (k === 'C' ? .030 : .022) + (k === 'F' ? 3 : 41), 2) - (k === 'C' ? .43 : .42)) / .13, 0, 1);
function square(c, i, j) { const key = c.id + i * 8192 + j, had = squares.get(key); if (had && had.wl === c.water) return had; if (squares.size > 700) squares.clear(); const r = mulberry32((hash2(i, j, 913) * 4294967295) >>> 0), wl = c.water, cx = (i + .5) * SQ, cz = (j + .5) * SQ, out = { wl, x: cx, z: cz, L: [], find: null }; squares.set(key, out);
  const zone = waterOf(c, { x: cx, z: cz }), here = clears.filter(q => q[0] === c.id && hypot(q[1] - cx, q[2] - cz) < q[3] + 7), open = (x, z, w) => !here.some(q => hypot(q[1] - x, q[2] - z) < q[3] + w); if (wl - c.hgt(cx, cz) < .3 && wl - c.hgt(cx + 4, cz + 4) < .3 && wl - c.hgt(cx - 4, cz - 4) < .3) return out;
  for (const [k, n, f, d0, d1, s0, s1] of BED[zone] || BED.other) { const want = n * field(f, cx, cz), m = floor(want) + (r() < want % 1 ? 1 : 0); for (let q = 0; q < m; q++) { const x = (i + r()) * SQ, z = (j + r()) * SQ, y = c.hgt(x, z), D = wl - y, u = r(), a = r() * TAU, t = r(); if (D < d0 || D > d1) continue; const w = KIN[k][3] || .2; if (!open(x, z, w)) continue; let s = s0 + (s1 - s0) * u * u, sy = s; if (/^kelp/.test(k)) { const H = KIN[k][2]; sy = min(s * (1 + t * .8), (D - .5) / H); if (sy < .5) continue; } else sy = min(s, (D - .3) / (KIN[k][4] || .9)); out.L.push([k, x, y, z, s, sy, a, .84 + t * .32]); } }
  // one thing to a pair of squares: rolled again every third day
  if ((i & 1) === 0 && (j & 1) === 0) out.find = lieIn(c, i, j, zone, open); return out; }
function lieIn(c, i, j, zone, open) { const r = mulberry32((hash2(i * 3 + 1, j * 3 + 2, 77 + three()) * 4294967295) >>> 0), odds = .42 * (R.hasPerk?.('swim', 3) ? 1.6 : 1); if (r() > odds) return null; const x = (i + r() * 2) * SQ, z = (j + r() * 2) * SQ, y = c.hgt(x, z), D = c.water - y; if (D < 1.7 || !open(x, z, .5)) return null; let k = roll(LIE[zone] || COLD, r()); if ((k === 'jar' || k === 'chest') && D < 5) k = 'lost'; return { c, i, j, k, x, y, z, a: r() * TAU, u: r(), it: k === 'lost' ? roll(LOST.filter(q => q[0] === 'gold' || ITEMS[q[0]]), r()) : null }; }

// ---------- drawing them ----------
let kinds = null, group = null, cell = null, at = [1e9, 1e9], asked = 0, day = -1, solid = [], airs = [], lies = [], lostM = new Map(); const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
const NAME = { oyster: 'oyst', mussel: 'oyst', conch: 'conch', urchin: 'urchin', star: 'star', weed: 'dulse', sponge: 'sponge', coral: 'redc', jar: 'amph', chest: 'chest' };
function make() { if (kinds) return true; if (!hasProp('sf_rock0')) { if (!asked) { asked = 1; loadProps('sea').then(ok => { if (!ok) asked = 0; at[0] = 1e9; }); } return false; } kinds = {}; const k0 = low() ? .7 : 1;
  for (const k in KIN) { const [n, sway, tall] = KIN[k], g = propGeo('sf_' + k, sway ? { sway, tall } : undefined); if (!g) continue; const cap = Math.ceil(n * k0) + 6, m = new THREE.InstancedMesh(g, M.world, cap); m.setColorAt(0, _c.setRGB(1, 1, 1)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; m.userData.cap = cap; m.userData.noShade = true; kinds[k] = m; } forget(); return true; }
const lean = (c, x, z) => { const h = c.hgt(x, z); return [(c.hgt(x + .8, z) - h) / .8, (c.hgt(x, z + .8) - h) / .8]; };
function add(k, x, y, z, s, sy, a, t, flat = 0) { const m = kinds[k]; if (!m || m.count >= m.userData.cap) return; _e.set(0, a, 0); if (flat) { const [gx, gz] = lean(cell, x, z); _q.setFromUnitVectors(_p.set(0, 1, 0), _s.set(-gx * flat, 1, -gz * flat).normalize()); _q.multiply(_q2.setFromEuler(_e)); } else _q.setFromEuler(_e); _m.compose(_p.set(x, y, z), _q, _s.set(s, sy, s)); m.setMatrixAt(m.count, _m); m.setColorAt(m.count, _c.setRGB(t, t, t)); m.count++; }
const _q2 = new THREE.Quaternion();
export const reach = () => low() ? (G.under ? 27 : 20) : G.under ? 40 : 30;
function lay(c, px, pz) { for (const k in kinds) kinds[k].count = 0; solid = []; airs = []; const seen = new Set(); lies = []; const T = reach(), thin = low() ? .62 : 1, i0 = floor((px - T) / SQ), i1 = floor((px + T) / SQ), j0 = floor((pz - T) / SQ), j1 = floor((pz + T) / SQ), Q = [];
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = hypot((i + .5) * SQ - px, (j + .5) * SQ - pz); if (d < T + 5) Q.push([d, i, j]); } Q.sort((a, b) => a[0] - b[0]);      // the nearest first, in case there are too many
  for (const [d, i, j] of Q) { const q = square(c, i, j); let n = 0; for (const [k, x, y, z, s, sy, a, t] of q.L) { if (thin < 1 && (n++ * .618) % 1 > thin && k !== 'vent' && k !== 'arch') continue; if (d > T * .7 && (k === 'star' || k === 'anem')) continue; add(k, x, y - .03, z, s, sy, a, t, /rock|brain|table|sponge/.test(k) ? .7 : 0); const K = KIN[k]; if (K[3]) solid.push([x, z, K[3] * s, y, K[4] * sy]); if (k === 'arch') for (const f of [-1, 1]) solid.push([x + cos(a) * 2.55 * s * f, z - sin(a) * 2.55 * s * f, .95 * s, y, 2.2 * sy]); if (k === 'vent') airs.push([x, z, y]); }
    const f = q.find; if (f && fresh(c, f.i, f.j)) { lies.push(f); if (f.k === 'lost') { seen.add(f); continue; } if (!f.up || f.k !== 'weed') add(f.open ? 'oysto' : NAME[f.k], f.x, f.y - .01, f.z, f.k === 'oyster' ? 1.5 : f.k === 'mussel' ? 1.05 : f.k === 'star' ? 1.25 : f.k === 'conch' ? 1.15 : f.k === 'coral' ? 1.2 : 1, f.k === 'coral' ? 1.2 : f.k === 'mussel' ? 1.05 : 1.15, f.a, f.k === 'mussel' ? .72 : 1, .8); } }
  for (const [f, m] of lostM) if (!seen.has(f)) { m.parent?.remove(m); lostM.delete(f); } for (const f of seen) if (!lostM.has(f)) { const m = f.it === 'gold' ? purse() : itemMesh(f.it); m.position.set(f.x, f.y + .03, f.z); m.rotation.set(.25, f.a, .2); m.scale.setScalar(1.5); c.group.add(m); lostM.set(f, m); }
  for (const s of X.seaSolids?.(c, px, pz) || []) solid.push(s); for (const a of X.seaAirs?.(c, px, pz) || []) airs.push(a);
  for (const k in kinds) { const m = kinds[k]; m.visible = m.count > 0; if (!m.count) continue; for (const [b, w] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) { b.clearUpdateRanges?.(); b.addUpdateRange?.(0, m.count * w); b.needsUpdate = true; } } }
const purse = () => itemMesh('x_purse');

// ---------- how high the floor is where something stands on it, and where there is air ----------
X.seaTop = (x, z, y) => { let t = -99; for (const s of solid) { const dx = x - s[0], dz = z - s[1], r = s[2] + .35, d2 = dx * dx + dz * dz; if (d2 > r * r) continue; const h = s[3] + s[4] * sqrt(max(0, 1 - d2 / (r * r) * .8)); if (s[5] && y < s[3] + s[4] * .5) continue; if (h > t) t = h; } return t; };
X.airAt = p => { for (const a of airs) if (hypot(p.x - a[0], p.z - a[1]) < 1.7 && p.y < (G.cell.water ?? 0) - .5) { if (!S.hints?.seaair) X.hint?.('seaair', 'Air', 'Air comes up out of the ground here. As long as you stay in the bubbles, you can breathe.'); return .42; } return 0; };

// ---------- picking it up ----------
const pool = []; let near = null;
const TELL = { star: ['It has got hold of your finger with a hundred small feet. It lets go of one after another.', 'It is as stiff as a biscuit, and it is alive.'], conch: ['There is nobody at home. You have a look, to make sure.', 'You hold it to your ear, out of habit. There is the sea on both sides of it.'], sponge: ['It comes off the rock with a small sigh.'], coral: ['It breaks off cleanly. It took longer to grow than you did.'], weed: ['It tastes of salt and iron. People on the coast dry it on their roofs.'] };
const say = L => L[floor(random() * L.length)], got = (id, n = 1, t) => { R.addItem(id, n); X.toast?.(t ? `${t}` : `${ITEMS[id].name}${n > 1 ? ` (${n})` : ''}.`, 'loot'); };
function done(f) { const dv = dove(); dv[keyOf(f.c, f.i, f.j)] = dayOf(); const K = Object.keys(dv); if (K.length > 240) for (const k of K) if (dayOf() - dv[k] > 3) delete dv[k]; at[0] = 1e9; S.stats.seaFinds = (S.stats.seaFinds || 0) + 1; R.gain('swim', 4); X.sfx?.('pick'); bubble(f.x, f.y + .2, f.z, 5, .12); emitFind(f); }
const emitFind = f => X.seaFound?.(f.k, f);
const gloved = () => !!S.eq?.hands, luck = () => (R.sk('swim') + R.sk('forage')) * .0011 + (R.hasPerk?.('swim', 3) ? .08 : 0);
export function take(f) { const p = G.player, D = max(0, f.c.water - f.y);
  if (f.k === 'oyster' || f.k === 'mussel') { if (f.pearl) { got('gem_pearl', 1, 'A pearl.'); f.pearl = 0; return done(f); } if (f.open) return done(f); f.open = 1; X.sfx?.('lock'); bubble(f.x, f.y + .1, f.z, 6, .08); at[0] = 1e9; if (f.u < .16 + luck() + min(.10, D * .005)) { f.pearl = 1; X.toast?.('You get the point of your knife in, and turn it. There is something round in there.'); return; } R.addItem('f_oyster', 1); X.toast?.(f.k === 'mussel' ? 'You open it. There is only the mussel.' : 'You open it. There is only the oyster.', 'loot'); return done(f); }
  if (f.k === 'urchin') { if (!gloved()) { p.hp = max(1, p.hp - 3); X.toast?.('It is all spines. You had not got any gloves on.', 'warn'); X.sfx?.('hurt'); } got('f_urchin', 1 + (f.u < .4 ? 1 : 0)); return done(f); }
  if (f.k === 'star') { got('x_starfish', 1, say(TELL.star)); return done(f); } if (f.k === 'conch') { got('x_conch', 1, say(TELL.conch)); return done(f); } if (f.k === 'sponge') { got('x_sponge', 1 + (f.u < .5 ? 1 : 0), say(TELL.sponge)); return done(f); } if (f.k === 'coral') { got('x_coral', 1, say(TELL.coral)); return done(f); }
  if (f.k === 'weed') { got('i_dulse', 1 + floor(f.u * 3), say(TELL.weed)); R.gain('forage', 2); return done(f); }
  if (f.k === 'lost') { if (f.it === 'gold') { const n = 6 + floor(f.u * 26 + D * 1.2); S.gold += n; X.sfx?.('coin'); X.toast?.(`A purse. The leather is gone at a touch, and there are ${n} coin in it.`, 'loot'); } else got(f.it, 1, f.it === 'x_boot' ? 'It is a boot. There is only the one.' : `On the bottom: ${ITEMS[f.it].name}.`); return done(f); }
  if (f.k === 'jar') { const q = roll([['d_wine', 4], ['gold', 3], ['g_spice', 3], ['f_saltcod', 2], ['crab', 2]].filter(q => q[0] === 'gold' || q[0] === 'crab' || ITEMS[q[0]]), f.u); if (q === 'crab') { X.toast?.('There is a crab living in it. It shows you out.'); p.hp = max(1, p.hp - 2); X.sfx?.('hurt'); } else if (q === 'gold') { const n = 14 + floor(f.u * 40); S.gold += n; X.sfx?.('coin'); X.toast?.(`One of the jars is full of coin, all of it green: ${n}.`, 'loot'); } else got(q, q === 'g_spice' ? 2 : 1, `The wax has held. ${ITEMS[q].name}.`); return done(f); }
  if (f.k === 'chest') { const n = floor((40 + S.lvl * 9) * (.8 + f.u * .6)); S.gold += n; X.sfx?.('coin'); const g = ['gem_ruby', 'gem_sapphire', 'gem_amber', 'gem_pearl'].filter(q => ITEMS[q]), id = g[floor(f.u * 977) % g.length]; R.addItem(id, 1); if (f.u > .6) R.addItem('gem_pearl', 1); X.toast?.(`A sea chest, with the lid already up. ${n} coin, and ${/^[aeiou]/i.test(ITEMS[id].name) ? 'an' : 'a'} ${ITEMS[id].name}.`, 'loot'); return done(f); } }
const CALL = { oyster: ['Oyster', 'Open'], mussel: ['Lake Mussel', 'Open'], urchin: ['Sea Urchin', 'Take'], star: ['Starfish', 'Take'], conch: ['Conch', 'Take'], sponge: ['Sponge', 'Take'], coral: ['Coral', 'Break off a branch'], weed: ['Dulse', 'Cut'], jar: ['Jars', 'Look inside'], chest: ['Sea Chest', 'Look inside'] };
// a handful of places to reach for, moved to whatever lies nearest
function hands(c, p) { if (!p.swim) { for (const o of pool) o.gone = true; return; } let L = lies.filter(f => f.c === c && hypot(f.x - p.x, f.z - p.z) < 6 && fresh(c, f.i, f.j)); L.sort((a, b) => hypot(a.x - p.x, a.z - p.z) - hypot(b.x - p.x, b.z - p.z)); L = L.slice(0, 4);
  for (let i = 0; i < 4; i++) { let o = pool[i]; if (!o) pool[i] = o = { kind: 'touch', id: 'sea' + i, r: 2.1, sea: 1, act: ob => take(ob.f) }; if (!c.objs.includes(o)) c.objs.push(o); const f = L[i]; o.gone = !f; if (!f) { o.x = o.z = 1e9; continue; } o.f = f; o.x = f.x; o.y = f.y; o.z = f.z; [o.name, o.verb] = f.k === 'lost' ? [f.it === 'gold' ? 'Purse' : ITEMS[f.it].name, 'Take'] : f.pearl ? ['Pearl', 'Take'] : CALL[f.k]; } near = L[0] || null; }

// ---------- every frame ----------
let tV = 0, tH = 0; const wetNear = (c, p) => { if (p.swim || p.boat) return true; const wl = c.water, r = 14; if (wl - c.hgt(p.x, p.z) > .4) return true; for (let a = 0; a < 8; a++) if (wl - c.hgt(p.x + sin(a * TAU / 8) * r, p.z + cos(a * TAU / 8) * r) > .8) return true; return false; };
let wn = false, tW = 0;
export function hide() { if (kinds) for (const k in kinds) kinds[k].visible = false; for (const [f, m] of lostM) m.parent?.remove(m), lostM.delete(f); at[0] = 1e9; lies = []; solid = []; airs = []; for (const o of pool) o.gone = true; }
function tick(dt) { const c = G.cell, p = G.player; if (!c || !p) return; if (c !== cell) { cell = c; hide(); squares.clear(); group = null; tW = 0; } if (!deep(c)) return;
  if ((tW -= dt) < 0) { tW = .6; const w = wetNear(c, p); if (w !== wn) { wn = w; if (!w) hide(); } } if (!wn || !make()) return;
  if (group !== c.group) { group = c.group; for (const k in kinds) group.add(kinds[k]); } if (day !== three()) { day = three(); squares.clear(); at[0] = 1e9; }
  const cx = p.x, cz = p.z, step = G.under ? 2.6 : 4; if (hypot(cx - at[0], cz - at[1]) > step || at[2] !== G.under) { at = [cx, cz, G.under]; lay(c, cx, cz); }
  if ((tH -= dt) < 0) { tH = .15; hands(c, p); }
  if (isDown(p) && (tV -= dt) < 0) { tV = .11; for (const a of airs) if (hypot(a[0] - G.cam.position.x, a[1] - G.cam.position.z) < 20) bubble(a[0], a[2] + .5, a[1], 1, .16); } }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); try { tick(dt); } catch (e) { console.error('seafloor', e); } }; }
on('enter', () => { hide(); cell = null; });
X.seaAgain = () => { squares.clear(); at[0] = 1e9; };
X.floorTest = { KIN, BED, LIE, LOST, square, lay, take, squares, lies: () => lies, solid: () => solid, airs: () => airs, kinds: () => kinds, pool, near: () => near, done, reach, field };
