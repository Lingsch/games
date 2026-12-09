// Wayfarer: Far Lands you can walk into (Build 8.1). A far land is its own place: its own ground, made from the world
// seed and its square on the planet, so it is the same every visit. Ways on stand at the far edge of each of the four
// lands (open once any one of them is settled). Walk off the edge of a far land and the next one loads. In each land:
// country made from the zone's biomes, a town from its settlement mix, a board, a waystone, named people, the wild
// places, the deep place, and the zone's quest line, playable from the first word to the last fight.
// Still to come: dungeons you go down into (the deep place is fought at its door for now), villages with people in,
// fronts that move, societies to found, ships and dragons.
import * as THREE from './three.js';
import { G, S, X, dayOf, TAU } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import { V } from './vfx.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { CGrid, env } from './world.js';
import { MOBS } from './data.js';
import { EXTRA } from './places.js';
import { Q } from './quests.js';
import { DONE, fallen } from './lands.js';
import { card, bind, open, close } from './ui.js';
import * as F from './farscript.js';
import { seedOf, sizeOf } from './far.js';
const { QD } = Q;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = s => s[0].toUpperCase() + s.slice(1);
const FS = () => S.world.far || (S.world.far = { lands: {} });
const LS = id => FS().lands[id] || (FS().lands[id] = { q: 0, ph: 0, found: dayOf() });
const HALF = { small: 92, middling: 124, big: 156, vast: 196 }, STEP = 4;
const AMP = { peaks: 15, canyon: 10, giant: 9, fire: 7, sky: 9, under: 6, frost: 6, elder: 5, jungle: 5, dead: 4, empire: 4, machine: 4, bright: 6, storm: 6, isles: 4, sands: 5, fen: 2, river: 2.5, plains: 2.5, shire: 3 };
const FOES = { frost: ['wolf', 'risen', 'bear'], storm: ['pirate', 'drowned', 'crab'], isles: ['pirate', 'crab', 'merrow'], plains: ['wolf', 'bandit', 'banditbow'], sands: ['bandit', 'skeleton', 'scorpion'], canyon: ['goldthug', 'coyote', 'scorpion'], jungle: ['jaguar', 'jungleape', 'walkingtree'], river: ['bandit', 'drowned', 'skeleton'], fen: ['risen', 'drowned', 'spider'], peaks: ['wolf', 'bear', 'golem'], fire: ['ashhound', 'magmaling', 'firewisp'], sky: ['wraith', 'banditbow', 'skeleton'], elder: ['sapling', 'wolf', 'cultist'], dead: ['risen', 'skeleton', 'wraith'], machine: ['listener', 'golem', 'goldthug'], under: ['spider', 'rat', 'risen'], shire: ['cultist', 'boar', 'bandit'], empire: ['skeleton', 'bandit', 'giltshield'], giant: ['bear', 'boar', 'golem'], bright: ['pirate', 'merrow', 'siren'] };
const TALK = { meet: 1, choose: 1, after: 1 }, COUNT = { scout: 0, spy: 0, parley: 0, fetch: 3, hunt: 5, rescue: 4, steal: 3, escort: 3, defend: 6, delve: 6, boss: 4, ask: 0 };
const hx = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
const h2 = (x, z, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(s | 0, 2246822519); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const vn = (x, z, s) => { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); return (h2(ix, iz, s) * (1 - u) + h2(ix + 1, iz, s) * u) * (1 - v) + (h2(ix, iz + 1, s) * (1 - u) + h2(ix + 1, iz + 1, s) * u) * v; };
export const landOfCell = c => c?.far || null;
function plant(g, kind, x, y, z, r) { const s = .8 + r() * .7, a = r() * TAU; g.push(x, y, z, a, s);
  if (kind === 'pine') { g.cyl(.14, .2, 1.6, 5, { p: [0, .8, 0], col: 0x5a4030 }); g.cone(1.1, 2.4, 6, { p: [0, 2.4, 0], col: [0x2a5a38, 0x5a9a60] }); g.cone(.8, 1.8, 6, { p: [0, 3.6, 0], col: [0x2a5a38, 0x6aa870] }); }
  else if (kind === 'oak') { g.cyl(.2, .28, 1.8, 6, { p: [0, .9, 0], col: 0x5a4028 }); g.ico(1.5, 1, { p: [0, 3, 0], s: [1.1, .9, 1.1], col: [0x3a7a30, 0x80c060] }); }
  else if (kind === 'palm') { g.cyl(.12, .18, 3.4, 5, { p: [0, 1.7, 0], r: [.12, 0, 0], col: 0x8a6a40 }); for (let i = 0; i < 5; i++) g.box(.3, .05, 1.8, { p: [Math.sin(i * 1.26) * .8, 3.4, Math.cos(i * 1.26) * .8 + .2], r: [-.5, i * 1.26, 0], col: [0x3a8a38, 0x80d060] }); }
  else if (kind === 'cactus') { g.cyl(.22, .26, 2.2, 6, { p: [0, 1.1, 0], col: [0x3a7a40, 0x70b068] }); g.cyl(.13, .13, .9, 5, { p: [.45, 1.5, 0], col: 0x4a8a50 }); g.cyl(.13, .13, .7, 5, { p: [-.42, 1.2, 0], col: 0x4a8a50 }); }
  else if (kind === 'shroom') { g.cyl(.2, .3, 2, 6, { p: [0, 1, 0], col: 0xe8dcc8 }); g.sph(1.3, 8, 5, { p: [0, 2.1, 0], s: [1, .45, 1], col: [0x8a5ab0, 0xd0a0f0], glow: 1 }); }
  else if (kind === 'crystal') { for (let i = 0; i < 3; i++) g.cone(.3, 1.6 + i * .5, 4, { p: [(i - 1) * .4, .8 + i * .25, (i % 2) * .3], r: [(i - 1) * .25, i, 0], col: [0x60b0d0, 0xd0f8ff], glow: 1 }); }
  else if (kind === 'dead') { g.cyl(.12, .22, 2.6, 5, { p: [0, 1.3, 0], col: 0x4a4038 }); g.cyl(.05, .08, 1.2, 4, { p: [.4, 2.2, 0], r: [0, 0, -.9], col: 0x4a4038 }); g.cyl(.05, .08, 1, 4, { p: [-.35, 1.9, .1], r: [0, 0, .8], col: 0x4a4038 }); }
  else if (kind === 'bamboo') { for (let i = 0; i < 4; i++) g.cyl(.06, .07, 3.6 + i * .4, 5, { p: [Math.sin(i * 1.7) * .4, 1.8 + i * .2, Math.cos(i * 1.7) * .4], col: [0x5a9a40, 0xa0d070] }); }
  else if (kind === 'reed') { for (let i = 0; i < 5; i++) g.cyl(.03, .04, 1.3, 4, { p: [Math.sin(i * 1.3) * .35, .65, Math.cos(i * 1.3) * .35], col: [0x6a8a40, 0xb0c070] }); }
  else if (kind === 'ice') { g.cone(.5, 2.4, 5, { p: [0, 1.2, 0], col: [0x90c8e0, 0xf0fcff] }); g.cone(.3, 1.4, 5, { p: [.5, .7, .2], r: [0, 0, -.3], col: [0x90c8e0, 0xf0fcff] }); }
  else if (kind === 'giant') { g.cyl(.6, .85, 6, 8, { p: [0, 3, 0], col: [0x4a3020, 0x7a5030] }); g.ico(3.2, 1, { p: [0, 8, 0], s: [1.2, .8, 1.2], col: [0x2a5a28, 0x60a050] }); }
  else if (kind === 'gear') { g.torus(1.1, .22, 5, 12, { p: [0, .9, 0], r: [.3, 0, .2], col: [0x7a5a28, 0xd0a850] }); g.cyl(.2, .2, 1.6, 6, { p: [0, .8, 0], col: 0x5a4a38 }); }
  else if (kind === 'thorn') { g.ico(.8, 0, { p: [0, .5, 0], s: [1.2, .7, 1.2], col: [0x4a5a30, 0x8a9a58] }); }
  else { g.ico(.7 + r() * .6, 0, { p: [0, .35, 0], s: [1.2, .7, 1], col: [0x6a665c, 0xa8a498] }); }
  g.pop(); return kind === 'giant' ? .9 : kind === 'thorn' || kind === 'reed' || kind === 'crystal' ? 0 : kind === 'none' ? .7 : .3; }
function hut(g, x, y, z, yaw, wall, roof, big) { const w = big ? 7 : 4.4, h = big ? 3.6 : 2.6; g.push(x, y, z, yaw); g.box(w, h, w * .8, { p: [0, h / 2, 0], col: [wall, 0xffffff & (wall + 0x181818)] }); g.cone(w * .82, big ? 2.6 : 1.9, 4, { p: [0, h + (big ? 1.3 : .95), 0], r: [0, Math.PI / 4, 0], col: roof }); g.box(1, 1.8, .12, { p: [0, .9, w * .4 + .02], col: 0x4a3020 }); g.pop(); return { x, z, hw: w / 2, hd: w * .4, yaw }; }
function build(id) { const m = /^far_(\d+)_(\d+)$/.exec(id); if (!m) return null; const L = F.landAt(seedOf(), +m[1], +m[2], sizeOf()), half = HALF[L.size], n = half * 2 / STEP + 1, sd = (L.seed ^ (L.gx * 7349 + L.gy * 9151)) | 0, r = F.rng(sd), amp = AMP[L.zone] || 5;
  const H = new Float32Array(n * n), B = new Uint8Array(n * n), bio = L.biomes, at = (i, j) => H[Math.max(0, Math.min(n - 1, j)) * n + Math.max(0, Math.min(n - 1, i))];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = -half + i * STEP, z = -half + j * STEP, d = Math.hypot(x, z); let h = (vn(x / 46, z / 46, sd) * .6 + vn(x / 19, z / 19, sd + 1) * .3 + vn(x / 7, z / 7, sd + 2) * .1) * amp * 2 - amp * .4; const k = Math.min(1, Math.max(0, (d - 26) / 30)); h = 2 + (h - 2) * k * k; H[j * n + i] = Math.max(.6, h + 2); B[j * n + i] = Math.min(bio.length - 1, Math.floor(vn(x / 70 + 9, z / 70 + 5, sd + 5) * bio.length * .999)); }
  const hgt = (x, z) => { const fx = Math.max(0, Math.min(n - 1.001, (x + half) / STEP)), fz = Math.max(0, Math.min(n - 1.001, (z + half) / STEP)), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j; return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  const bAt = (x, z) => B[Math.max(0, Math.min(n - 1, Math.round((z + half) / STEP))) * n + Math.max(0, Math.min(n - 1, Math.round((x + half) / STEP)))];
  const c = { id, name: cap(L.name), outdoor: false, far: L, land: 'far', group: new THREE.Group(), hgt, col: new CGrid(16), objs: [], lights: [], ents: [], spots: {}, lamps: [], fires: [], emit: [], mobs: [], half, amb: { fog: '#b8c8d4', near: 70, far: 230, sun: [1, .96, .86], shade: [.5, .52, .62] } };
  const g = new GB();
  // the ground: one mesh, coloured by biome and height
  { const pos = [], P = (i, j) => [-half + i * STEP, at(i, j), -half + j * STEP]; for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = P(i, j), b = P(i + 1, j), d = P(i, j + 1), e = P(i + 1, j + 1); pos.push(...a, ...d, ...b, ...b, ...d, ...e); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.computeVertexNormals(); const lo = bio.map(b => hx(b.lo)), hi = bio.map(b => hx(b.hi));
    g.add(geo, { col: (v, out, t) => { const k = bAt(v.x, v.z), q = Math.min(1, Math.max(0, (v.y - 1.5) / (amp * 1.6))) * .8 + h2(v.x, v.z, 3) * .2, d = Math.hypot(v.x, v.z), town = d < 30 ? 1 - d / 30 : 0; out.setRGB(lo[k][0] + (hi[k][0] - lo[k][0]) * q, lo[k][1] + (hi[k][1] - lo[k][1]) * q, lo[k][2] + (hi[k][2] - lo[k][2]) * q); if (town > 0) { out.r += (.62 - out.r) * town * .6; out.g += (.54 - out.g) * town * .6; out.b += (.42 - out.b) * town * .6; } } }); }
  // what grows
  const nProp = Math.round(half * half / 55); for (let i = 0; i < nProp; i++) { const x = (r() * 2 - 1) * (half - 4), z = (r() * 2 - 1) * (half - 4); if (Math.hypot(x, z) < 36) continue; const b = bio[bAt(x, z)], kind = r() < .72 ? b.grows : 'none', cr = plant(g, kind, x, hgt(x, z), z, r); if (cr) c.col.add({ x, z, r: cr, low: true }); }
  // the chief town: houses in rings round a square, in the people's colours
  const pal = [[0xe8dcc0, 0x8a3a2a], [0xd0c8b0, 0x3a5a7a], [0xc8b090, 0x5a3a20], [0xe0e0d8, 0x2a2a30], [0xb89868, 0x7a2a1a], [0xd8d0c0, 0x3a6a3a]][(h2(L.gx, L.gy, 9) * 6) | 0], P = L.places, nH = Math.min(14, 4 + P.cities * 7 + P.towns * 3);
  for (let i = 0; i < nH; i++) { const ring = i < 7 ? 19 : 29, a = (i + .5) / Math.min(7, nH) * TAU + (i < 7 ? 0 : .2), x = Math.sin(a) * ring, z = Math.cos(a) * ring; c.col.add(hut(g, x, hgt(x, z), z, a + Math.PI, pal[0], pal[1], i === 0 && P.cities > 0)); }
  // villages and camps out in the country
  const spots = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r() * .5, d = half * (.5 + r() * .28), x = Math.sin(a) * d, z = Math.cos(a) * d; spots.push({ x, z, name: L.wilds[i] }); }
  let vi = 0; for (let k = 0; k < Math.min(3, P.villages); k++, vi++) { const s = spots[vi % 5]; for (let i = 0; i < 3; i++) { const a = i * 2.1, x = s.x + Math.sin(a) * 7, z = s.z + Math.cos(a) * 7; c.col.add(hut(g, x, hgt(x, z), z, a + Math.PI, pal[0], pal[1])); } }
  for (let k = 0; k < Math.min(3, P.camps); k++, vi++) { const s = spots[vi % 5]; for (let i = 0; i < 3; i++) { const a = i * 2.1 + 1, x = s.x + Math.sin(a) * 5, z = s.z + Math.cos(a) * 5; g.cone(1.6, 2.2, 5, { p: [x, hgt(x, z) + 1.1, z], col: [0xa89060, 0xd8c8a0] }); } c.fires.push({ x: s.x, y: hgt(s.x, s.z) + .5, z: s.z }); }
  // wild places: a cairn and a sign at each; the sixth is the deep place
  spots.forEach((s, i) => { const y = hgt(s.x, s.z); if (i < 5) { g.push(s.x + 2.5, y, s.z); g.ico(.6, 0, { p: [0, .3, 0], col: 0x7a766c }); g.ico(.42, 0, { p: [0, .85, 0], col: 0x8a867c }); g.ico(.28, 0, { p: [0, 1.25, 0], col: 0x9a968c }); g.cyl(.06, .06, 1.6, 4, { p: [1.2, .8, 0], col: 0x5a4028 }); g.box(1, .5, .06, { p: [1.2, 1.5, 0], col: 0xc8b088 }); g.pop(); c.objs.push({ kind: 'touch', id: `${id}_sign${i}`, x: s.x + 3.7, y, z: s.z, r: 2.2, name: cap(s.name), verb: 'Read the sign', act: () => X.toast?.(F.signOf(L, i), 'quest') }); }
    else { g.push(s.x, y, s.z); g.box(7, 5, 2, { p: [0, 2.5, -1], col: [0x2a2a30, 0x5a5a64] }); g.box(2.6, 3.4, .3, { p: [0, 1.7, .1], col: 0x08080c }); for (const sx of [-1.8, 1.8]) g.cyl(.3, .36, 4.4, 6, { p: [sx, 2.2, .4], col: 0x4a4a54 }); g.ico(.3, 0, { p: [0, 4.2, .3], col: 0xff9040, glow: 2 }); g.pop(); c.col.add({ x: s.x, z: s.z - 1, hw: 3.5, hd: 1, yaw: 0 }); c.fires.push({ x: s.x, y: y + 4.2, z: s.z + .3 }); c.objs.push({ kind: 'touch', id: `${id}_deep`, x: s.x, y, z: s.z + 1.4, r: 2.6, name: cap(L.dungeon.name), verb: 'Look in', act: () => X.toast?.(`${cap(L.dungeon.name)}: ${L.dungeon.odd}. ${LS(id).done ? 'It is quiet now.' : 'Whatever runs ' + L.threat.name + ' is in there.'}`, 'quest') }); } });
  c.far.spots = spots;
  // board and waystone in the square
  { const y = hgt(4, 6); g.push(4, y, 6); g.cyl(.08, .08, 2, 5, { p: [-.8, 1, 0], col: 0x5a4028 }); g.cyl(.08, .08, 2, 5, { p: [.8, 1, 0], col: 0x5a4028 }); g.box(2, 1.2, .1, { p: [0, 1.5, 0], col: [0x8a6a40, 0xc8a870] }); for (let i = 0; i < 4; i++) g.box(.4, .5, .02, { p: [-.6 + i * .4, 1.5 + (i % 2) * .15, .07], col: 0xf0e8d0 }); g.pop(); c.objs.push({ kind: 'touch', id: id + '_board', x: 4, y, z: 6.8, r: 2.2, name: `Notices of ${L.town}`, verb: 'Read', act: () => boardCard(L) }); }
  { const y = hgt(-5, 5); g.push(-5, y, 5); g.cyl(.5, .7, 2.4, 6, { p: [0, 1.2, 0], col: [0x6a7080, 0xb0b8c8] }); g.ico(.32, 0, { p: [0, 2.8, 0], col: 0x7affc8, glow: 2 }); g.pop(); c.col.add({ x: -5, z: 5, r: .7 }); c.objs.push({ kind: 'touch', id: id + '_way', x: -5, y, z: 6, r: 2.4, name: `${L.town} Waystone`, verb: 'Touch', act: () => wayCard() }); }
  c.group.add(g.mesh(M.worldIn)); c.spots.in = { x: 0, z: 10, yaw: Math.PI };
  c.sync = () => people(c); return c; }
{ const b0 = X.buildCell; X.buildCell = id => (/^far_\d+_\d+$/.test(id) ? build(id) : null) || b0?.(id) || null; }
// ---------- people: the ruler and five named townsfolk, each with something to say ----------
function people(c) { const L = c.far; if (c.folk?.length && c.folk.every(o => G.ents.includes(o.ent))) return;       // the game calls sync more than once; only people an empty square
  c.entered = (c.entered || 0) + 1; c.camOk = 0; c.wave = null; c.folk = []; const mk = MOBS.traveller ? 'traveller' : null; if (!mk) return;
  const add = (name, title, x, z, i) => { const e = Gm.spawnMob(mk, x, z, { r: 2, seed: L.gx * 31 + L.gy * 17 + i }); e.name = name; e.farWho = i; e.hp = e.hpMax = 400; const ob = { kind: 'touch', id: `${c.id}_p${i}`, x: e.x, y: e.y, z: e.z, r: 2.3, name, verb: 'Talk', title, act: () => talk(c, i), ent: e }; c.objs.push(ob); c.folk.push(ob); };
  c.objs = c.objs.filter(o => !o.ent); add(`${L.ruler.title} ${L.ruler.name}`, 'rules here', 0, -6, -1); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .6; add(L.folkNames[i].name, L.folkNames[i].trade, Math.sin(a) * 9, Math.cos(a) * 9, i); } }
const quest = L => F.questLine(L, F.rumourOf(F.landAt(L.seed, L.gx + (L.dir === 'west' ? -1 : L.dir === 'east' ? 1 : 0), L.gy + (L.dir === 'north' ? -1 : L.dir === 'south' ? 1 : 0), sizeOf()), 1));
const giverOf = (L, st) => { if (st.who === `${L.ruler.title} ${L.ruler.name}`) return -1; const i = L.folkNames.slice(0, 5).findIndex(f => f.name === st.who); return i < 0 ? (st.stage / 10) % 5 : i; };
const placeOf = (L, q, st) => st.kind === 'delve' || st.kind === 'boss' ? 5 : st.kind === 'defend' ? -1 : (q * 2 + L.gx + L.gy) % 5;
function talk(c, i) { const L = c.far, s = LS(c.id), Qn = quest(L), st = Qn.steps[s.q], who = i < 0 ? { name: `${L.ruler.title} ${L.ruler.name}`, trade: 'ruler' } : L.folkNames[i], P = i < 0 ? null : F.personOf(L, i); let body = '', acts = {};
  const mine = st && !s.done && giverOf(L, st) === i;
  if (mine && s.ph === 0) { body = `<p class="dim">${esc(st.text)}</p>${st.say.map(t => `<p>${esc(t)}</p>`).join('')}<div class="rows" style="margin-top:8px"><div class="row" data-a="yes"><span class="n">${TALK[st.kind] ? 'Very well.' : 'I will see to it.'}</span></div><div class="row" data-a="no"><span class="n">Not now.</span></div></div>`;
    acts.yes = () => { close(); if (TALK[st.kind]) advance(c, Qn, st); else { s.ph = 1; s.n = 0; const pi = placeOf(L, s.q, st); X.toast?.(pi < 0 ? `Stand ready in ${L.town}.` : `To ${pi === 5 ? L.dungeon.name : L.far?.spots?.[pi]?.name || c.far.spots[pi].name}.`, 'quest'); } sync(c); }; }
  else if (mine && s.ph === 2) { body = `${st.done.map(t => `<p>${esc(t)}</p>`).join('')}<div class="rows" style="margin-top:8px"><div class="row" data-a="yes"><span class="n">Good.</span></div></div>`; acts.yes = () => { close(); advance(c, Qn, st); }; }
  else if (mine) { body = `<p>${esc(st.kind === 'defend' ? 'They are coming. Stay in the square.' : 'It is not done yet. ' + st.text)}</p>`; }
  else if (i < 0) body = `<p>${esc(s.done ? `${L.town} stands because of you. Sit. Eat.` : cap(F.fill(L.ruler.desc, L, F.rng(1))) + '.')}</p><p class="dim">${esc(s.done ? '' : 'What ' + L.ruler.name + ' wants: ' + F.fill(L.ruler.wants, L, F.rng(1)) + '.')}</p>`;
  else body = `<p>${esc(P.greet)}</p>${P.lines.map(t => `<p>${esc(t)}</p>`).join('')}<p class="dim">${esc(F.barkOf(L, s.done ? 'saved' : 'afraid', i + dayOf()))}</p>`;
  if (!mine || s.ph !== 0) { body += `<div class="rows" style="margin-top:8px"><div class="row" data-a="no"><span class="n">Goodbye.</span></div></div>`; } acts.no = () => close();
  const k = card({ title: esc(who.name), sub: esc(i < 0 ? `of ${L.town}` : cap(who.trade)), cls: 'sm', body }); bind(k, acts); open(k, { name: 'fartalk' }); X.sfx?.('ui'); }
function advance(c, Qn, st) { const L = c.far, s = LS(c.id), pay = Math.round((30 + L.level * 5) * (st.kind === 'boss' ? 4 : st.kind === 'after' ? 3 : 1)); S.gold += pay; X.sfx?.('coin'); R.gain('speech', 2); s.q++; s.ph = 0; s.n = 0;
  if (s.q >= Qn.steps.length) { s.done = dayOf(); S.stats.farSaved = (S.stats.farSaved || 0) + 1; X.toast?.(`${cap(L.name)} is settled. ${pay} coin. The ways on are open.`, 'quest'); R.journal(`I settled ${L.name}: ${Qn.name}. ${Qn.twist}`); } else X.toast?.(`${pay} coin. ${Qn.steps[s.q].text}`, 'quest'); sync(c); }
// the quest as the journal and the line under the compass see it
function sync(c) { const L = c.far, s = LS(c.id), Qn = quest(L), qid = 'fq_' + L.gx + '_' + L.gy; QD[qid] = { name: `${Qn.name} (${L.town})`, stages: { 100: `I settled ${L.name}.` }, mark: () => { const cc = G.cell; if (!cc || cc.id !== c.id) return null; const st = Qn.steps[s.q]; if (!st) return null; if (s.ph === 1) { const pi = placeOf(L, s.q, st); return pi < 0 ? { x: 0, z: 0 } : cc.far.spots[pi]; } const gi = giverOf(L, st), ob = (cc.folk || []).find(o => o.ent.farWho === gi); return ob ? { x: ob.x, z: ob.z } : { x: 0, z: 0 }; } };
  Qn.steps.forEach((st, i) => { QD[qid].stages[(i + 1) * 10] = st.text; }); const v = s.done ? 100 : (s.q + 1) * 10; S.quests[qid] = S.quests[qid] || { st: 0, day: dayOf() }; S.quests[qid].st = v; if (!s.done) S.track = qid; }
function fieldTick(c, dt) { const L = c.far, s = LS(c.id); if (s.done || s.ph !== 1) return; const Qn = quest(L), st = Qn.steps[s.q], p = G.player; if (!st) return; const pi = placeOf(L, s.q, st), at = pi < 0 ? { x: 0, z: 14 } : c.far.spots[pi], d = Math.hypot(p.x - at.x, p.z - at.z);
  if (!c.wave) { if (d > 16) return; const n = COUNT[st.kind] ?? 3, pool = (FOES[L.zone] || ['bandit']).filter(k => MOBS[k]), ents = []; const k = 1 + L.level * .05;
    for (let i = 0; i < n; i++) { const a = i / Math.max(1, n) * TAU, e = Gm.spawnMob(pool[i % pool.length] || 'bandit', at.x + Math.sin(a) * 6, at.z + Math.cos(a) * 6 + (pi === 5 ? 6 : 0), {}); e.hostilePC = true; e.ai.tgt = p; e.name = cap(String(st.foes || L.threat.foes[i % 3]).replace(/s$/, '')); e.hp = e.hpMax = Math.round(e.hpMax * k); e.lvl = L.level; ents.push(e); }
    if (st.kind === 'boss') { const b = Gm.spawnMob(MOBS.sorrel ? 'sorrel' : pool[0], at.x, at.z + 9, {}); b.hostilePC = true; b.ai.tgt = p; b.name = cap(L.threat.boss); b.hp = b.hpMax = Math.round(260 * k * 1.6); b.lvl = L.level + 3; b.farBoss = 1; ents.push(b); }
    c.wave = { ents, q: s.q }; if (n) { X.toast?.(st.kind === 'boss' ? `${cap(L.threat.boss)}.` : `${cap(st.foes || L.threat.foes[0])}.`, 'warn'); X.sfx?.('alarm'); } return; }
  if (c.wave.q !== s.q) { c.wave = null; return; }
  if (c.wave.ents.every(e => e.dead)) { c.wave = null; const boss = st.kind === 'boss'; s.ph = 2; X.toast?.(boss ? `${cap(L.threat.boss)} is down. ${L.town} should hear it.` : `Done here. Back to ${st.who}.`, 'quest'); X.sfx?.('quest'); if (st.want) R.addItem?.('gold', 0); } }
// ---------- board, waystone, travel ----------
function boardCard(L) { const k = card({ title: `Notices of ${esc(L.town)}`, cls: 'sm', body: F.noticesOf(L, 5, dayOf()).map(t => `<p>${esc(t)}</p>`).join('') + `<p class="dim" style="margin-top:8px">${esc(F.eventOf(L, dayOf()).what)}</p><div class="rows" style="margin-top:8px"><div class="row" data-a="x"><span class="n">Step back</span></div></div>` }); bind(k, { x: () => close() }); open(k, { name: 'farboard' }); }
const HOME = { north: 'saltquay', west: 'redmesa', south: 'throne', east: 'hydrashore' };
const GATE = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };
function fade(text, fn) { const f = document.getElementById('fade'); if (f) { f.textContent = text; f.classList.remove('out'); } setTimeout(() => { try { fn(); } finally { setTimeout(() => f?.classList.add('out'), 350); } }, 60); }
X.farGo = (gx, gy, from) => { const n = F.SIZES[sizeOf()]; gx = ((gx % n) + n) % n; gy = ((gy % n) + n) % n; if (!gx && !gy) return X.farHome(from || 'north'); const L = F.landAt(seedOf(), gx, gy, sizeOf()), id = L.id, half = HALF[L.size], e = half - 9, at = from === 'east' ? { x: -e, z: 0, yaw: Math.PI / 2 } : from === 'west' ? { x: e, z: 0, yaw: -Math.PI / 2 } : from === 'south' ? { x: 0, z: -e, yaw: 0 } : from === 'north' ? { x: 0, z: e, yaw: Math.PI } : { x: 0, z: 10, yaw: Math.PI };
  const first = !FS().lands[id]; fade(`${cap(L.name)}`, () => { const hs = G.cells.vale?.spots[HOME[L.dir === 'far' ? 'north' : L.dir]] || { x: 0, z: 20 }; Gm.enterCell(id, { ...at, back: { x: hs.x, z: hs.z + 6, yaw: 0 } }); const c = G.cell; G.camPitch = .32; LS(id); FS().cur = id; sync(c); R.save?.();
    X.toast?.(first ? `${cap(L.name)}, in ${L.zoneName}. ${cap(L.folk)}; chief town ${L.town}. About level ${L.level}${L.spike ? ', and deadly' : ''}.` : cap(L.name), 'quest'); if (first) { S.stats.farFound = (S.stats.farFound || 0) + 1; R.journal(`I came to ${L.name}: ${L.look}. ${F.rumourOf(L, 2)}`); X.hint?.('farland', 'A far land', 'The town is in the middle. Talk to the ruler first. The line under the compass follows this land\'s story. Walk off any edge to go on to the next land; the waystone takes you home.'); } }); return true; };
X.farHome = dir => { const s = G.cells.vale?.spots[HOME[dir] || 'saltquay'] || { x: 0, z: 20 }; fade('The four lands', () => { Gm.enterCell('vale', { x: s.x, z: s.z + 7, yaw: 0 }); FS().cur = null; R.save?.(); }); return true; };
function wayCard() { const c = G.cell, found = Object.keys(FS().lands).filter(id => id !== c.id); let b = `<div class="rows"><div class="row" data-a="home"><span class="n">Home: the four lands<small>Back to the way on you left by</small></span></div>`; for (const id of found.slice(0, 14)) { const m = /^far_(\d+)_(\d+)$/.exec(id), L = F.landAt(seedOf(), +m[1], +m[2], sizeOf()); b += `<div class="row" data-a="go" data-id="${m[1]},${m[2]}"><span class="n">${esc(cap(L.name))}<small>${esc(L.town)} · ${FS().lands[id].done ? 'settled' : 'unsettled'}</small></span></div>`; } b += `<div class="row" data-a="x"><span class="n">Stay</span></div></div>`;
  const k = card({ title: 'Waystone', sub: 'Places you have stood', cls: 'sm', body: b }); bind(k, { home: () => { close(); X.farHome(c.far.dir === 'far' ? 'north' : c.far.dir); }, go: d => { close(); const [x, y] = d.id.split(',').map(Number); X.farGo(x, y); }, x: () => close() }); open(k, { name: 'farway' }); }
export const farOpen = () => Object.keys(DONE).some(k => DONE[k]() || fallen(k)) || !!S.cheats?.used || !!FS().open;
EXTRA.push(cell => { if (!cell.outdoor) return; for (const dir in HOME) { const s = cell.spots[HOME[dir]]; if (!s) continue; const x = s.x + 4, z = s.z + 9, y = cell.hgt(x, z); if (y < .4) continue; const g = new GB(); for (const sx of [-1.6, 1.6]) g.cyl(.3, .4, 4.6, 6, { p: [sx, 2.3, 0], col: [0x6a7080, 0xb0b8c8] }); g.box(4.2, .5, .7, { p: [0, 4.8, 0], col: [0x6a7080, 0xc0c8d8] }); g.ico(.3, 0, { p: [0, 5.5, 0], col: 0x7affc8, glow: 2 }); const m = g.mesh(M.world); m.position.set(x, y, z); cell.group.add(m);
    cell.objs.push({ kind: 'touch', id: 'wayon_' + dir, x, y, z, r: 3, name: `The Way On, ${dir}`, verb: 'Go on', act: () => { if (!farOpen()) { X.toast?.('Nobody goes on from here yet. Settle one of the four lands first, one way or the other.', 'quest'); return; } const [dx, dy] = GATE[dir]; X.farGo(dx, dy, dir); } }); } });
// ---------- every frame in a far land: sky, folk, the field part of the quest, the edges ----------
{ const t0 = X.questTick; let tE = 0; X.questTick = dt => { t0?.(dt); const c = G.cell, p = G.player; if (!c?.far || !p) return; if (env.sky) { env.sky.visible = true; if (env.clouds) env.clouds.visible = true; }
  for (const o of c.folk || []) { o.x = o.ent.x; o.z = o.ent.z; o.y = o.ent.y; if (o.ent.dead && !o.gone) { o.gone = 1; o.r = 0; } }
  if (!c.camOk) { c.camOk = 1; G.camPitch = .34; } fieldTick(c, dt); if ((tE -= dt) > 0 || G.menu || p.dead) return; tE = .4; const h = c.half - 3, L = c.far; let dx = 0, dy = 0, from = null; if (p.x > h) { dx = 1; from = 'east'; } else if (p.x < -h) { dx = -1; from = 'west'; } else if (p.z > h) { dy = 1; from = 'south'; } else if (p.z < -h) { dy = -1; from = 'north'; } if (!from) return;
  if (G.threat || G.combatT > 0) { p.x = Math.max(-h, Math.min(h, p.x)); p.z = Math.max(-h, Math.min(h, p.z)); X.toast?.('Not with something after you.', 'warn', 'faredge'); return; } X.farGo(L.gx + dx, L.gy + dy, from); }; }
X.farLandTest = { build, FS, LS, talk, advance, quest, fieldTick, sync, HOME, farOpen };
