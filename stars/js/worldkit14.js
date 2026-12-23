// Stars Beneath, Build 14: how a world is made from here on. A world file says what the land does, what stands on it, who lives there and
// what wants you gone; this file lays it all out and tells the rest of the game (the star map, the work boards, the group finder, the
// cargo prices, the sky) that the place exists.
import * as THREE from './three.js';
import { S, WH, TAU, lerp, mulberry32, makeNoise, chat, X } from './core.js';
import { H, HN, hgt, world, addWall, linkDoors, mergeBuilt, mat4, meshWithOutline, registerZone, ZONE_SIZE } from './world.js';
import { groundMesh, mark } from './zones.js';
import { MOBS, QUESTS, GIVERS, xpNeed } from './data.js';
import { MOB_LORE, TALK } from './dialogue.js';
import { LORE } from './story.js';
import { LFG_D } from './social6.js';
import { minimapFrom } from './moon1.js';
import { CREW, PADS, SYSTEMS, LANES } from './ship1.js';
import { FACT } from './systems6.js';
import { ZONE_PATH } from './light4.js';
import { BAND, DISP, WARM, addDesk } from './jobs9.js';
import { dressing } from './dress13.js';
import * as SC from './sets.js';
import { embody, live, kind } from './herd13.js';
import { addKinds } from './render.js';
import { sfig } from './models3.js';
import { WORLDS } from '../look/worlds.js';
import { water } from '../look/water.js';
import { worldGroup } from './render.js';
import { COVER } from '../look/cover.js';
export { SC, S, X, world, hgt, lerp, TAU, chat, CREW, GIVERS, TALK, LORE, MOBS, MOB_LORE, QUESTS, THREE, embody, live, kind };
export const sm = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), P = SC.prop, C3 = h => new THREE.Color(h);
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
X.signals = X.signals || {}; const LAID = {};      // zone -> its description, for anything that wants to know later
export const worlds = LAID;
export function makeWorld(W) {
  const Z = W.zone; LAID[Z] = W; ZONE_SIZE[Z] = W.size || 300; const T = W.town, Pd = W.pad; Pd.R = Pd.R || 15; PADS[Z] = { x: Pd.x, z: Pd.z + 17 };
  WORLDS[Z] = { key: Z, ...W.look }; COVER[Z] = W.cover; SC.sets[Z] = W.style; dressing[Z] = W.dress || []; if (W.path) ZONE_PATH[Z] = W.path; W.areas ||= {}; const names = Object.keys(W.areas); names.forEach((k, i) => { W.areas[k].i = i + 1; });
  BAND[Z] = W.lvl; if (W.desk) { const d = W.desk = [...W.desk]; if (Array.isArray(d[3])) d[3] = fig(d[0], d[3]); DISP[Z] = d; WARM.add(Z); addDesk(Z); } if (W.signal) X.signals[Z] = { lvl: W.lvl[0], name: W.name, key: W.key, path: W.path, ...W.signal };
  registerZone(Z, seed => lay(W, seed));
  SYSTEMS[W.key] = { name: W.name, sub: W.sub, zone: Z, x: W.at[0], y: W.at[1], info: W.info, ...(W.path ? { path: W.path } : {}), need: () => (S.hero?.lvl || 1) >= W.lvl[0] - 1 && (!W.need || W.need()), why: W.why || `The lane to ${W.name} opens at level ${W.lvl[0] - 1}.` };
  for (const l of W.lanes) LANES.push([l, W.key]);
  X.fakeLvl = (prev => zone => zone === Z ? W.lvl[0] + Math.floor(Math.random() * (W.lvl[1] - W.lvl[0] + 1)) : prev(zone))(X.fakeLvl);
  FACT[W.key] = W.prices || { water: 1.2, ore: 1, salvage: 1, parts: 1.2, med: 1.3, lux: 1.3 }; if (W.vend) X.vend[W.vend[0]] = W.vend[1]; X.planets = X.planets || {}; if (W.planet) X.planets[W.key] = W.planet;
  for (const k of names) { const A = W.areas[k]; if (A.kind === 'dungeon') LFG_D[Z + '_' + k] = { name: A.name, lvl: A.lvl, zone: Z, at: () => ({ x: A.x, z: A.z + A.R + 12 }) }; }
  X.zone.push(zone => { if (zone !== Z) return; S.ext.sys = W.key; if (W.say) chat('sys', null, W.say); });
}
function lay(W, seed) {
  const Z = W.zone, rng = mulberry32(seed + (W.salt || 1400)), N = makeNoise(seed + (W.salt || 1400)), pk = a => a[(rng() * a.length) | 0], T = W.town, Pd = W.pad, A = W.areas, keys = Object.keys(A), path = X.path(), base = W.base ?? 6, E = WH - 24;
  const flat = [{ ...T, base: T.base ?? base }, ...keys.map(k => A[k]).filter(a => a.flat).map(a => ({ ...a, base: a.base ?? base }))];
  world.water = W.water ?? null; const nm = W.names || {}; world.names = { zone: W.name, town: T.name, boss: nm.boss || 'the enemy', ruin: nm.ruin || A[keys[keys.length - 1]]?.name || T.name, wood: nm.wood || A[keys[0]]?.name || T.name, fields: nm.fields || W.field, waste: nm.waste || A[keys[1]]?.name || T.name, road: nm.road || 'the road', captain: nm.captain || 'the captain', tusk: nm.tusk || 'the old beast' };
  const roads = (W.roads || []).map(r => r.map(p => typeof p === 'string' ? p === 'town' ? [T.x, T.z] : p === 'pad' ? [Pd.x, Pd.z] : [A[p].x, A[p].z] : p)), rw = W.roadW || 4;
  const onRoad = (x, z, w = rw) => { for (const r of roads) for (let i = 1; i < r.length; i++) if (segD(x + Math.sin(z * .06) * 3, z + Math.sin(x * .05) * 3, r[i - 1], r[i]) < w) return true; return false; };
  const K = { W, rng, N, pk, path, base, T, Pd, A, onRoad };
  for (let zi = 0; zi < HN; zi++) for (let xi = 0; xi < HN; xi++) { const x = xi - WH, z = zi - WH; let h = W.land(x, z, N, K); if (onRoad(x, z, rw + 1.5)) h = lerp(h, W.roadH ?? base, W.roadK ?? .7);
    for (const t of flat) h = lerp(t.base, h, sm((Math.hypot(x - t.x, z - t.z) - t.R - 2) / (W.skirt || 16))); h = lerp(Pd.base ?? base, h, sm((Math.hypot(x - Pd.x, z - Pd.z) - Pd.R - 2) / 12)); const edge = Math.max(Math.abs(x), Math.abs(z)) - E; if (edge > 0) h = W.open ? h - edge * edge * .035 : h + edge * edge * .1; H[zi * HN + xi] = h; }
  const col = Object.fromEntries(Object.entries(W.colors).map(([k, v]) => [k, C3(v)])), padc = C3('#44464c'), white = C3('#f0f0f8');
  const colorAt = (x, z) => { const h = hgt(x, z); let c = col.a.clone().lerp(col.b, N.fbm(x * .03, z * .03, 2)); if (col.c) c.lerp(col.c, sm((N.fbm(x * .012 + 9, z * .012, 2) - .48) * 5) * .7); const pf = W.patch || [.02, .55]; c.lerp(col.p || col.b, mark('p', sm((N.fbm(x * pf[0] + 3, z * pf[0] + 5, 2) - pf[1]) * 7)) * (W.patchK ?? .6)); if (W.paint) W.paint(x, z, h, c, mark, N, K, col);
    if (h > base + (W.rockH ?? 9)) c.lerp(col.rock || col.b, mark('r', sm((h - base - (W.rockH ?? 9)) / 4))); if (onRoad(x, z)) c.lerp(col.road || col.b, .55 * mark('t', 1));
    for (const t of flat) { const d = Math.hypot(x - t.x, z - t.z); if (d < t.R + 1) { mark('f', sm((t.R + 1 - d) / 3)); c.lerp(col.floor || col.b, .45); if (t.ring && Math.abs(d - t.R + 2) < .7) c.lerp(C3(t.ring), .85); } }
    const dp = Math.hypot(x - Pd.x, z - Pd.z); if (dp < Pd.R + 2) { mark('f', sm((Pd.R + 2 - dp) / 1.6)); c.lerp(padc, .7); if (Math.abs(dp - Pd.R + .5) < .6) c.lerp(white, .8); } const sh = .93 + N.n2(x * .3, z * .3) * .1; return new THREE.Color(c.r * sh, c.g * sh, c.b * sh); };
  groundMesh(colorAt); K.colorAt = colorAt; if (W.sea) water({ level: W.water, ...W.sea }, 2 * WH + 900, hgt, worldGroup);
  world.regionNames = [W.field, ...keys.map(k => A[k].name), T.name]; world.regionFn = (x, z) => { if (Math.hypot(x - T.x, z - T.z) < T.R + 10) return keys.length + 1; let b = 0, bd = 1; for (const k of keys) { const q = A[k], d = Math.hypot(x - q.x, z - q.z) / (q.R + (q.flat ? 18 : 8)); if (d < bd) { bd = d; b = q.i; } } return b; };
  const items = []; const put = K.put = (geo, x, z, ry = 0, s = 1, y = 0) => items.push({ geo, m: mat4(x, hgt(x, z) + y, z, ry, s) });
  const solid = K.solid = (x, z, w, d, ry = 0) => { const c = Math.cos(ry), s = Math.sin(ry), q = (a, b) => [x + a * c + b * s, z - a * s + b * c], k = [q(-w / 2, -d / 2), q(w / 2, -d / 2), q(w / 2, d / 2), q(-w / 2, d / 2)]; for (let i = 0; i < 4; i++) addWall(k[i][0], k[i][1], k[(i + 1) % 4][0], k[(i + 1) % 4][1], .3); };
  const round = K.round = (x, z, r) => { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, b = (k + 1) / 8 * TAU; addWall(x + Math.cos(a) * r, z + Math.sin(a) * r, x + Math.cos(b) * r, z + Math.sin(b) * r, .3); } };
  const busy = K.busy = (x, z, m = 8) => onRoad(x, z, rw + 2) || flat.some(t => Math.hypot(x - t.x, z - t.z) < t.R + m) || Math.hypot(x - Pd.x, z - Pd.z) < Pd.R + 11 || (W.keep || []).some(q => Math.hypot(x - q[0], z - q[1]) < q[2]);
  // houses: [x, z, turned, wide, deep, wall colour, trim]; from the middle of the place they stand in
  K.houses = (t, list, col, trim) => { for (const [dx, dz, ry, w, d, c, tr] of list) { put(SC.hab(w, d, c || col, tr || trim), t.x + dx, t.z + dz, ry); solid(t.x + dx, t.z + dz, w, d, ry); } }; K.lamps = (t, list) => { for (const [dx, dz] of list) put(SC.lamp(), t.x + dx, t.z + dz); };
  K.ring = (t, n, r, f, o = 0, gap = 0) => { for (let k = 0; k < n; k++) { const a = o + k / n * TAU, x = t.x + Math.cos(a) * r, z = t.z + Math.sin(a) * r; if (gap && Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < gap) continue; f(x, z, a, k); } };
  const look = X.shipLook?.() || ['#8a8e96', '#c8782a']; put(SC.ship(look[0], look[1]), Pd.x, Pd.z, Math.PI); solid(Pd.x, Pd.z - 1, 9, 13); W.build?.(K);
  // what is strewn about: [what, how often, [smallest, largest], how much of it is in your way, { in, out, lift, vary }]
  const bits = (W.bits || []).map(b => [...b]), sum = bits.reduce((a, b) => a + b[1], 0), ext = WH - 32; world.trees = [];
  for (let i = 0, tries = 0; i < (W.n || 520) && tries < 4000; tries++) { const x = (rng() * 2 - 1) * ext, z = (rng() * 2 - 1) * ext; if (busy(x, z)) continue; const wet = W.water != null && hgt(x, z) < W.water - .1; let r = rng() * sum, b = bits[0]; for (b of bits) { if ((r -= b[1]) < 0) break; } const [d, , sz = [.8, 1.6], stop = 0, o = {}] = b; if (wet !== !!o.wet && W.water != null && !o.lift && !o.any) continue; if (o.in && ![].concat(o.in).some(k => Math.hypot(x - A[k].x, z - A[k].z) < A[k].R + 14)) continue; if (o.out && [].concat(o.out).some(k => Math.hypot(x - A[k].x, z - A[k].z) < A[k].R + 6)) continue; if (o.high !== undefined && hgt(x, z) < base + o.high || o.low !== undefined && hgt(x, z) > base + o.low) continue;
    const s = sz[0] + (sz[1] - sz[0]) * rng() ** 1.4, D = typeof d === 'function' ? d(rng, x, z) : d; put(D, x, z, rng() * TAU, s, o.lift ? o.lift[0] + (o.lift[1] - o.lift[0]) * rng() : o.sink ? -o.sink * s : 0); if (stop > 0) { if (stop * s > 1.2) round(x, z, stop * s); else world.trees.push({ x, z, r: stop * s }); } i++; }
  meshWithOutline(mergeBuilt(items), .05); linkDoors();
  world.places = [{ name: T.name, x: T.x, z: T.z, R: T.R, kind: 'town' }, { name: Pd.name || 'The Landing Pad', x: Pd.x, z: Pd.z, R: Pd.R + 2, kind: 'town' }, ...keys.map(k => ({ name: A[k].name, x: A[k].x, z: A[k].z, R: A[k].R, kind: A[k].kind || 'camp' }))];
  world.town = T; const pg = W.byPath?.[path], desk = W.desk; world.towns = [{ key: W.vend?.[0] || Z, name: T.name, x: T.x, z: T.z, R: T.R, guardName: T.guard || 'Warden', npcs: [...T.npcs, ...(pg ? [['giver', ...pg]] : []), ...(desk ? [['giver', desk[0], desk[4][0], desk[4][1]]] : [])], guards: T.guards || [[-5, -T.R + 4], [5, -T.R + 4], [T.R - 5, 0], [-T.R + 5, 0]] }];
  const cr = W.crew?.[path] || W.crew?.all; if (cr) world.storyNpcs.push({ key: cr[0], x: T.x + cr[2], z: T.z + cr[3], yaw: cr[4] ?? 1.2, unless: [cr[1], '*'] }); for (const n of W.folk || []) if (!n.path || n.path === path) world.storyNpcs.push({ key: n.key, x: n.x, z: n.z, yaw: n.yaw ?? 0, ...(n.when ? { when: n.when } : {}), ...(n.unless ? { unless: n.unless } : {}) });
  world.mapLabels = [{ t: `${W.field} (${W.lvl[0]}-${W.lvl[0] + 1})`, x: W.fieldAt?.[0] ?? 60, z: W.fieldAt?.[1] ?? 120 }, ...keys.filter(k => A[k].lvl).map(k => ({ t: `${A[k].name} (${A[k].lvl[0]}-${A[k].lvl[1]})`, x: A[k].x, z: A[k].z + (A[k].flat ? A[k].R + 5 : 0) }))];
  world.zoneLines.push({ x: Pd.x, z: Pd.z + 11, r: 2.6, to: 'ship', label: `Board the ${X.shipName?.() || 'Second Chance'}` });
  Object.assign(world.spots, { town: { x: T.x, z: T.z }, pad: { x: Pd.x, z: Pd.z }, field: { x: W.fieldAt?.[0] ?? 60, z: W.fieldAt?.[1] ?? 120 } }); for (const k of keys) { const a = A[k]; world.spots[k] = a.flat ? { x: a.x + (a.door?.[0] ?? 0), z: a.z + (a.door?.[1] ?? a.R + 6) } : { x: a.x, z: a.z }; world.spots[k + 'deep'] = { x: a.x, z: a.z }; }
  world.clearSpots = [{ x: T.x, z: T.z, r: T.R + 22 }, { x: Pd.x, z: Pd.z, r: Pd.R + 19 }];
  const prop = K.prop = (kind, tag, name, x, z, o = {}) => world.props.push({ id: Z + world.props.length, kind, tag, name, x, z, yaw: o.yaw ?? rng() * TAU, scale: 1, ...o, lore: o.lore || null });
  // things to find: [kind, tag, name, place, how many, nearest, furthest]; with a lore key instead of a count there is one, for reading
  for (const [kind, tag, name, where, n, r0 = 8, r1 = 30, o = {}] of W.finds || []) { const c = where === 'field' ? { x: world.spots.field.x, z: world.spots.field.z } : where === 'town' ? T : A[where]; if (typeof n === 'string') { prop(kind, 'lore', name, c.x + r0, c.z + r1, { lore: n, ...o }); continue; } for (let i = 0; i < n; i++) { let x, z; for (let t = 0; t < 30; t++) { const a = (i + rng() * .7) / n * TAU, d = r0 + (r1 - r0) * rng(); x = c.x + Math.cos(a) * d; z = c.z + Math.sin(a) * d; if (W.water != null && hgt(x, z) < W.water + .1) continue; if (!world.walls.some(w => Math.hypot((w.x1 + w.x2) / 2 - x, (w.z1 + w.z2) / 2 - z) < 2.6)) break; } prop(kind, tag, name, x, z, o); } }
  const sp = world.spawns, put2 = K.spawn = o => sp.push({ ...o, y: hgt(o.x, o.z), alive: null, timer: 0 }), mids = world.walls.map(w => [(w.x1 + w.x2) / 2, (w.z1 + w.z2) / 2]);
  const dry = (x, z, m = .35) => W.water === undefined || W.water === null || hgt(x, z) > W.water + m, free = p => dry(p.x, p.z) && !world.clearSpots.some(c => Math.hypot(c.x - p.x, c.z - p.z) < c.r) && Math.max(Math.abs(p.x), Math.abs(p.z)) < WH - 30 && !flat.slice(1).some(t => Math.hypot(t.x - p.x, t.z - p.z) < t.R + 4) && !mids.some(w => Math.hypot(w[0] - p.x, w[1] - p.z) < 4.5), land = K.land = (c, rad, min = 10) => { for (let i = 0; i < 300; i++) { const a = rng() * TAU, d = Math.sqrt(rng()) * rad, p = { x: c.x + Math.cos(a) * d, z: c.z + Math.sin(a) * d }; if (free(p) && !sp.some(s => Math.hypot(s.x - p.x, s.z - p.z) < min)) return p; } return null; };
  const at = k => k === 'field' ? { ...world.spots.field, R: W.fieldR || 95, i: 0 } : Array.isArray(k) ? { x: k[0], z: k[1], R: k[2], i: k[3] || 0 } : A[k];
  // who is out there. ['roam', n, place, [who], [from, to]] · ['camp', n, place, [who], [from, to]] · ['hold', place, [[x, z, [who]]], [from, to]] · ['named', who, place, level] · ['boss', who, place, level, x, z]
  let tag = 0; for (const [how, a, b, c, d, e, f] of W.spawns) { tag++;
    if (how === 'roam') { const q = at(b); for (let i = 0; i < a; i++) { const p = land(q, q.R, 12); if (p) put2({ ...p, mob: pk(c), lvl: d, respawn: 60, area: q.i, solo: true }); } }
    else if (how === 'camp') { const q = at(b); for (let i = 0; i < a; i++) { const p = land(q, q.R, 22); if (!p) continue; world.camps.push({ x: p.x, z: p.z, kind: 'bandit' }); c.forEach((m, k) => { const g = k / c.length * TAU; put2({ x: p.x + Math.cos(g) * 3, z: p.z + Math.sin(g) * 3, mob: m, lvl: d, respawn: 85, camp: Z + tag + i, area: q.i, solo: true }); }); } }
    else if (how === 'hold') { const q = at(a); b.forEach(([dx, dz, who], i) => who.forEach((m, k) => put2({ x: q.x + dx + (k % 2) * 2.2, z: q.z + dz + (k > 1 ? 2.2 : 0), mob: m, lvl: c, respawn: 240, camp: Z + tag + i, area: q.i, dungeon: true, solo: true }))); }
    else if (how === 'named') { const q = at(b), p = land(q, Math.min(q.R, 40), 14) || { x: q.x + 10, z: q.z + 10 }; put2({ ...p, mob: a, lvl: [c, c], respawn: 800, named: a, area: q.i }); }
    else if (how === 'boss') { const q = at(b); put2({ x: q.x + (d || 0), z: q.z + (e || 0), mob: a, lvl: [c, c], respawn: 1200, named: a, area: q.i, dungeon: true, boss: !f, ...(f ? { boss2: true } : {}) }); } }
  world.huntAreas = [{ area: 0, lvl: [W.lvl[0], W.lvl[0] + 1] }, ...keys.filter(k => A[k].kind !== 'dungeon' && A[k].lvl).map(k => ({ area: A[k].i, lvl: A[k].lvl }))];
  for (let i = 0, n = 0; i < 200 && n < 12; i++) { const x = (rng() * 2 - 1) * (WH - 90), z = (rng() * 2 - 1) * (WH - 90); if (!free({ x, z })) continue; world.props.push({ id: 'jc' + n, kind: 'crate', tag: 'jobcrate', name: 'Mislaid consignment', x, z, yaw: rng() * TAU, scale: 1.1 }); n++; }
  W.late?.(K); world.minimap = minimapFrom(colorAt); return world;
}
// ---------- people and work ----------
const qx = (lvl, f) => Math.round(xpNeed(lvl) * f * .36);
export const kill = (list, n, what) => ({ kill: [].concat(list), n, what }), slay = (named, what) => ({ named, n: 1, what }), find = (tag, n, what) => ({ inspect: tag, n, what }), speak = (talk, what) => ({ talk, n: 1, what }), reach = (at, what, r = 28) => ({ at, r, what });
// [id, giver, level, name, where, objective, what they say, what they say afterwards, more]; a story runs in the order it is written
export function quests(zone, path, rows, story = true) { let last = null; for (const [id, giver, lvl, name, where, obj, say, done, o = {}] of rows) { const { f = obj.named ? 1.05 : obj.talk || obj.at ? .7 : .9, ...m } = o; QUESTS.push({ id, zone, giver, lvl, name, where, obj, say: [].concat(say), done: [].concat(done), xp: qx(lvl, f), gold: Math.round((8 + lvl * 3.4) * f), gear: !!obj.named || lvl % 2 === 0, ...(path ? { path } : {}), ...(story ? { story: true } : {}), ...(story && last && !('pre' in m) ? { pre: last } : {}), ...m }); if (story) last = id; } }
// a body in clothes: [{ body, head, r, l, people, v, ... }, [main, second, trim, glow]]; ../look/wear.js reads it
const fig = (k, [o, c]) => { const n = 'w14_' + k; addKinds({ [n]: [sfig(o, { a: c[0], b: c[1], t: c[2], g: c[3] || '#ffcf6a' }), o.body === 'armor' ? [.55, .4, 1.9, .15] : [.6, .4, 1.6, .15], .05, .03] }); return n; };
export const things = o => { for (const k in o) kind(k, o[k]); };
export function people(o) { for (const k in o) { const [name, title, look, bio, greet, topics = []] = o[k], model = Array.isArray(look) ? fig(k, look) : look; GIVERS[k] = { name, title, model }; TALK[k] = { bio, greet: [].concat(greet), topics: topics.map(([q, ...a]) => ({ q, a })) }; } }
X.turnin.push(q => { if (q.recruit) X.recruit?.(q.recruit); if (q.set) S.flags[q.set] = true; });
// crew: { key: [name, colours, flag, race, class rule, what they say] }
export function crew(o) { for (const k in o) { const [name, pal, flag, race, pick, hi] = o[k]; CREW[k] = { name, pal, flag, race, hi, pick }; } }
// who wants you gone: name, body, [what it looks like], numbers
const mob = (name, kind, o) => ({ name, kind, hpM: 1.1, dmgM: 1.08, spd: 5.4, range: 2.4, weak: 'storm', resist: null, scale: 1, aggro: 12, social: 12, ...o }), boss = (name, kind, o) => ({ name, kind, hpM: 1.7, dmgM: 1.12, spd: 5.2, range: 2.8, weak: 'storm', resist: null, scale: 1.25, aggro: 14, social: 18, ...o });
export const HU = { human: true }, BE = { beast: true }, GUN = { range: 20, ranged: true };
export function foes(rows) { for (const [key, name, body, o = {}, lore] of rows) { const big = o.boss || o.mechs; delete o.boss; const worn = Array.isArray(body) && typeof body[0] === 'object'; MOBS[key] = (big ? boss : mob)(name, typeof body === 'string' ? body : worn ? fig(key, body) : 'wolf', o); if (Array.isArray(body) && !worn) embody(key, live(...body)); if (lore) MOB_LORE[key] = lore; } }
export const lore = o => { for (const k in o) { const [title, where, text] = o[k]; LORE[k] = { title, where, text }; } };
