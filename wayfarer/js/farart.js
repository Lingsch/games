// Wayfarer: how the Far Lands look (Build 16.39). Each of the twenty-four lands has a house of its own, and the trees, cactus, caps,
// ice and old gears that grow or lie there are modelled too (art branch, art/studies/armoury-18, p_far.py and p_far2.py). They come in
// art/props/far.bin, fetched a little after the game starts, and one small file for each land with its house and the landmark in its
// square (p_civic.py), fetched as you set out for it. All are drawn as instances: the model when you are near, the plain shape that
// farland.js always drew when you are far off or the file has not come. Where things stand is still farland.js's business.
import { G, X, S } from './core.js';
import { loadProps } from './props.js';
import { shade } from './geo.js';
import { WITH } from './propart.js';
export const GROW = { pine: 'fp_pine', oak: 'fp_oak', palm: 'fp_palm', cactus: 'fp_cactus', shroom: 'fp_shroom', crystal: 'fp_crystal', dead: 'fp_dead', bamboo: 'fp_bamboo', reed: 'fp_reed', ice: 'fp_ice', giant: 'fp_giant', gear: 'fp_gear', thorn: 'fp_thorn', none: 'fp_rock' };
const FAR = { giant: 130, oak: 62, pine: 62, palm: 62 };      // how far off (in metres) each is still drawn as the model; half as much on a phone
export const grow = (g, kind, was) => { const k = GROW[kind] ? kind : 'none'; g.street.add(GROW[k], null, was, [k], g.M, FAR[k] || 46); };
// A house. Five colours of roof to a town, so five sorts of house and each is drawn once however many of it there are; every other sort
// is turned about, left for right. `tall` and `wide` are sizes against the model as made.
export function house(g, zone, { wall, roof, wide, tall, sort, was, args }) { g.push(0, 0, 0, 0, [wide, tall, wide]); g.street.add('h_' + zone, { t: [shade(wall, 1.06), shade(roof, 1.12)], s: sort % 2 ? [-1, 1, 1] : 1 }, was, args, g.M, 110); g.pop(); }
// A piece of furniture from the streets of the Vale, stood in a far town: [model, options] as propart.js names them.
export const piece = (g, k, a, was, x, y, z, ry = 0, s = 1, R = 34, opt = null) => { const [n, o] = WITH[k] ? WITH[k](...a) : [k, opt]; g.push(x, y, z, ry, s); g.street.add(n, o, was, a, g.M, R); g.pop(); };
// fetched early by anybody who has been out there, and a minute in by everybody else
setTimeout(() => { if (S.world?.far || G.cell?.far) X.farArtReady(); else setTimeout(() => X.farArtReady(), 60000); }, 2600);
X.farArtIn = false;      // true once the pieces have come, or could not be had
X.farArtReady = zone => Promise.all([loadProps('far'), zone ? loadProps('land_' + zone) : true]).then(r => { X.farArtIn = true; return r.every(Boolean); });
// Something put together as one mesh (the founding stone, the travel post, a find): it goes up at once with whatever there is to draw it
// with, and if the models were still on their way its look, and only its look, is done again when they are in.
export const raise = (c, make, keep) => { const m = make(); c.group.add(m); keep?.(m); if (X.farArtIn === false) X.farArtReady().then(() => { const at = m.parent; if (!at) return; const n = make(); at.add(n); at.remove(m); m.geometry.dispose(); keep?.(n); }); return m; };
// ---------- what stands about in a far town ----------
// Lamps along the ways, goods and tools by the house walls, benches at the square, and between the houses the trees of the country round
// about. The street pieces are the ones the Vale and its four neighbours use, chosen for each land. Everything keeps off the roads and
// clear of doors, and is the same on every visit: it comes from the land's own number, not from the town's stream of chance.
const BY = {
  frost: ['barrel', 'g_barrel', 'sack', 's_tub', 'crate', 'k_bale'], storm: ['s_bollard', 'barrel', 's_netrack', 'crate', 's_tub', 'boat'], isles: ['g_jar', 's_netrack', 's_tub', 'g_jug', 'crate', 'barrel'], plains: ['s_hitch', 's_trough', 'k_bale', 'sack', 's_wheel', 'barrel'],
  sands: ['g_jar', 'g_jug', 'sack', 's_wheel', 'crate', 'g_jar'], canyon: ['s_cactus', 's_hitch', 's_trough', 'g_jar', 's_wheel', 'barrel'], jungle: ['s_jaguar', 's_drum', 'g_jar', 'sack', 'g_jug', 'crate'], river: ['g_jar', 's_tub', 'crate', 'sack', 'g_bench', 'barrel'],
  fen: ['s_netrack', 'barrel', 's_tub', 'boat', 'sack', 'crate'], peaks: ['k_bale', 'sack', 'g_jar', 'crate', 's_tub', 'barrel'], fire: ['s_orecart', 'g_orebox', 'barrel', 'crate', 'anvil', 'g_orebox'], sky: ['crate', 'sack', 'barrel', 'g_crate', 's_tub', 'g_jar'],
  elder: ['s_tub', 'k_bale', 'barrel', 'sack', 'g_bench', 'cart'], dead: ['headstone', 'crate', 'g_jar', 'headstone', 'barrel', 'headstone'], machine: ['s_orecart', 'g_orebox', 's_wheel', 'crate', 'anvil', 'barrel'], under: ['g_jar', 'barrel', 's_drum', 'crate', 'sack', 's_tub'],
  shire: ['barrel', 'k_bale', 's_tub', 'cart', 'sack', 'g_bench'], empire: ['statue', 'g_jar', 'g_bench', 'crate', 'g_jug', 'g_jar'], giant: ['s_drum', 'crate', 'k_bale', 'barrel', 's_tub', 'sack'], bright: ['g_jar', 'boat', 's_netrack', 'g_jug', 's_tub', 'crate'],
  market: ['crate', 'sack', 'cart', 'barrel', 'g_crate', 'g_jar'], dream: ['g_jar', 'g_bench', 'crate', 's_drum', 'g_jug', 'barrel'], godbones: ['s_drum', 'barrel', 'sack', 's_netrack', 'crate', 's_tub'], hive: ['g_jar', 'barrel', 'crate', 'g_jug', 's_tub', 'g_jar'] };
const LAMPS = { frost: 's_lampnorth', storm: 's_lampnorth', fen: 's_lampnorth', godbones: 's_lampnorth', bright: 's_lampnorth', jungle: 's_lampeast', river: 's_lampeast', isles: 's_lampeast', dream: 's_lampeast', under: 's_lampeast' };
const WIDE = { s_bollard: .7, s_netrack: 1.35, k_bale: 1.2, boat: 2.1, s_hitch: 1.3, s_trough: .9, cart: 1.9, s_orecart: .8, g_bench: .8, statue: .6, headstone: 1 }, SOLID = { k_bale: .9, boat: .8, cart: .9, s_orecart: .6, statue: .5, s_jaguar: .55, s_trough: .5, headstone: .45, s_netrack: .4 };
const post = (g, k) => { g.cyl(.07, .1, 3.1, 6, { p: [0, 1.55, 0], col: 0x3a3a46 }); g.box(.26, .34, .26, { p: [.42, 2.78, 0], col: 0xfff0b0, glow: 1 }); }, lump = (g, k) => g.box(.6, .7, .6, { p: [0, .35, 0], col: 0x7a5a3a });
const roll = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2246822519); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function trim(c, g, L, plan, hgt, address, folk = []) {
  const zone = L.zone, sd = (L.seed ^ (L.gx * 911 + L.gy * 3571)) | 0, long = zone === 'frost' || zone === 'godbones' || zone === 'storm', lots = [], roads = [], done = { lamps: 0, goods: 0, trees: 0, seats: 0 };
  for (let i = 0; i < 30; i++) { const b = address(L, i), w = b.big ? 6.1 : 4.4; lots.push({ ...b, w, hw: w * (long ? .66 : .5), hd: w * .42, cs: Math.cos(b.yaw), sn: Math.sin(b.yaw) }); }
  for (const line of plan.roads) for (let j = 1; j < line.length; j++) roads.push([...line[j - 1], ...line[j], (line === plan.roads[0] ? plan.width : Math.min(3.25, plan.width)) / 2]);
  const offRoad = (x, z) => { let m = 99; for (const [a, b, u, v, h] of roads) { const dx = u - a, dz = v - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - a - dx * t, z - b - dz * t) - h); } return m; };
  const offLot = (x, z, not) => { let m = 99; for (const b of lots) { if (b === not) continue; const dx = x - b.x, dz = z - b.z, u = Math.max(0, Math.abs(dx * b.cs - dz * b.sn) - b.hw), v = Math.max(0, Math.abs(dx * b.sn + dz * b.cs) - b.hd); m = Math.min(m, Math.hypot(u, v), Math.hypot(x - b.at.x, z - b.at.z) - 1); } return m; };
  const kept = [[4, 6.4], [-5, 5], [-5, 6], [10, -10], [10, -9], [0, 10], [0, -7.5], ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * Math.PI * 2 + .6; return [Math.sin(a) * 9, Math.cos(a) * 9]; }), ...[0, 1, 2].map(i => [-27 - i * 2.2, -23.5]), [9, 9, 1], [-10, -9, 1.4], [-7.4, -9, 1.6], [-7.4, -7.4, 1], [31, 12, 6], [26, 12, 2]], used = [];
  const free = (x, z, m) => kept.every(q => Math.hypot(q[0] - x, q[1] - z) > m + 1.1 + (q[2] || 0)) && used.every(q => Math.hypot(q[0] - x, q[1] - z) > m + q[2]), flat = (x, z) => Math.max(Math.abs(hgt(x + .8, z) - hgt(x - .8, z)), Math.abs(hgt(x, z + .8) - hgt(x, z - .8))) / 1.6;
  const set = (k, x, z, ry, s, r) => { used.push([x, z, r]); piece(g, k, k === 'headstone' ? [(x * 7 | 0) % 3] : k === 'statue' ? [0xd8d4c8] : [], lump, x, hgt(x, z), z, ry, s, 40); if (SOLID[k]) c.col.add({ x, z, r: SOLID[k], dressed: 1 }); };
  // lamps: every dozen paces, first one side of the way and then the other
  const kind = LAMPS[zone] || 'lamppost'; let side = 1;
  for (const [a, b, u, v, h] of roads) { const len = Math.hypot(u - a, v - b), dx = (u - a) / (len || 1), dz = (v - b) / (len || 1); for (let t = Math.min(len / 2, 5); t < len - 1 && done.lamps < 22; t += 6) { side = -side; for (const q of [side, -side]) { const nx = -dz * q, nz = dx * q, x = a + dx * t + nx * (h + .5), z = b + dz * t + nz * (h + .5); if (offRoad(x, z) < .3 || offLot(x, z) < .7 || !free(x, z, .4) || c.lampAt?.some(l => Math.hypot(l[0] - x, l[1] - z) < 12.5)) continue;
    const ry = Math.atan2(nz, -nx); (c.lampAt = c.lampAt || []).push([x, z]); used.push([x, z, .4]); piece(g, kind, [], post, x, hgt(x, z), z, ry, 1, 60); c.col.add({ x, z, r: .15, dressed: 1 }); (c.glows = c.glows || []).push({ x: x - nx * .42, y: hgt(x, z) + 2.6, z: z - nz * .42, c: [1, .78, .46], dusk: 1 }); done.lamps++; break; } } }
  // by the walls: two or three things to a house, on the side where there is room
  lots.forEach((b, i) => { const list = BY[zone] || BY.market; let n = 0; for (let j = 0; j < 7 && n < 3; j++) { const k = list[Math.floor(roll(sd, i, j) * list.length)], s = j % 2 ? 1 : -1, m = SOLID[k] || .42, lx = s * (b.hw + m + .16 + (WIDE[k] > 1.5 ? .1 : 0)), lz = b.hd * (.78 - 1.5 * roll(sd, i, j + 20)), x = b.x + lx * b.cs + lz * b.sn, z = b.z - lx * b.sn + lz * b.cs, r = Math.max(.42, (WIDE[k] || .4) * .8);
    if (offRoad(x, z) < r * .7 || offLot(x, z, b) < r + .5 || !free(x, z, r) || flat(x, z) > .4 || Math.hypot(x - b.at.x, z - b.at.z) < 1.4 + r * .5) continue; set(k, x, z, b.yaw + (WIDE[k] ? s * Math.PI / 2 : roll(sd, i, j + 40) * 6.28), .94 + .14 * roll(sd, i, j + 60), r); n++; done.goods++; } });
  // seats round the square, looking in
  for (let i = 0; i < 40 && done.seats < 4; i++) { const a = i * 2.39996 + roll(sd, 3, 3) * 6, d = 8.6 + (i % 5) * .9, x = Math.sin(a) * d, z = Math.cos(a) * d; if (offRoad(x, z) < .7 || offLot(x, z) < .8 || !free(x, z, .9) || flat(x, z) > .3) continue; set('g_bench', x, z, a + Math.PI, 1, .9); c.col.add({ x, z, r: .4, dressed: 1 }); done.seats++; }
  // and the trees of the country, wherever the plan left a gap
  const R = plan.radius, tmp = { setRGB() { return this; }, r: 0, g: 0, b: 0 };
  for (let i = 0; i < 260 && done.trees < 34; i++) { const a = roll(sd, i, 101) * 6.283, d = 14 + roll(sd, i, 102) * (R - 12), x = Math.sin(a) * d, z = Math.cos(a) * d, big = L.biomes[c.gcol(x, z, tmp)]?.grows, k = i % 6 === 5 ? 'none' : big, s = (k === 'giant' ? .34 : k === 'none' ? .5 : .78) * (.8 + .5 * roll(sd, i, 103)); if (!GROW[k] || offRoad(x, z) < 1.1 || offLot(x, z) < 1.7 || !free(x, z, 1.5) || flat(x, z) > .7 || zone === 'river' && Math.abs(Math.abs(x) - 5) < 3) continue;
    used.push([x, z, 1.4]); g.push(x, hgt(x, z) - .04, z, a * 7, s); grow(g, k, c.sprout); g.pop(); if (k !== 'reed' && k !== 'thorn' && k !== 'crystal') c.col.add({ x, z, r: k === 'none' ? .45 : .3, low: true, dressed: 1 }); done.trees++; }
  return c.trimmed = done; }
