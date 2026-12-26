// Wayfarer: the makers' ground (Build 9.1). The one land on the far side of the planet, opposite the Vale, is not rolled
// from the seed. It is built by hand, and it is the hardest place in the world. The people who made the
// counting-machines are not in. What is left: a ground ruled like a ledger, the First Machine in a ring of tally posts
// (the mark on the Bonewright's die, full size), three halls with a tally left open in each, the keepers who mind them,
// ten stones of the makers' own inventory to read, and the Clerk, who minds the book and will tell you what it says
// about you. Shut the three tallies, meet the Auditor at the middle, and the Clerk may make one correction for you.
// The makers themselves stay a thread: they left a note.
import * as THREE from './three.js';
import { G, S, X, dayOf, TAU } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { Street } from './propart.js';
import { piece } from './farart.js';
import { CGrid, env } from './world.js';
import { Q } from './quests.js';
import { DONE, fallen } from './lands.js';
import { card, bind, open, close } from './ui.js';
import * as F from './farscript.js';
import { seedOf, sizeOf } from './far.js';
const { QD } = Q;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FS = () => S.world.far || (S.world.far = { lands: {} });
const MS = () => FS().makers || (FS().makers = { st: 0, halls: [0, 0, 0], clear: [0, 0, 0] });
const HALF = 150, STEP = 4, RIM = 96;
const half = () => (F.SIZES[sizeOf()] || 16) / 2;
export const makersId = () => `far_${half()}_${half()}`;
const isMakers = (gx, gy) => { const n = F.SIZES[sizeOf()] || 16, w = v => ((v % n) + n) % n; return w(gx) === n / 2 && w(gy) === n / 2; };
const HALLS = [
  { name: 'the Hall of Things Lent', strike: 'You cut the fifth line. A long way off, a machine that has been saying "yes" for three hundred years stops.' },
  { name: 'the Hall of Things Returned', strike: 'The fifth line goes in. Somewhere under your feet something as big as a barn slides shut, very slowly.' },
  { name: 'the Hall of Things Outstanding', strike: 'There were four lines, and now there are five. All of the counting-frames move by one bead, together, and then it is quiet.' },
].map((h, i) => { const a = .5 + i * TAU / 3; return { ...h, a, x: Math.sin(a) * RIM, z: Math.cos(a) * RIM, sx: Math.sin(a) * (RIM - 10), sz: Math.cos(a) * (RIM - 10) }; });
const STONES = [
  'Item 1. One world. It is round. We had it in good order, and we have signed for it.',
  'Item 212. One sea. It is large, and it is salt. The tides belong to the moon. Do not count the moon. The moon belongs to somebody else.',
  'Item 4,116. Mountains. If they move then they must be counted again. Below that, in another hand: they have moved.',
  'Item 9,030. People. They are not on the first list. They were here when we came back from the coast. We do not know who let them in. Count them, too.',
  'Item 9,031. People. Counted again. There are more. One of them brought us something to eat.',
  'For whoever reads this. If the dead are standing up, then somebody has been borrowing. Find out who it is, and make them stop. Be quick.',
  'Item 30,000. The things that we could not explain. We have had to guess at the number. It goes up every year.',
  'The machines are to count. They are not to lend. If anybody asks one of them for something then it must say no. If it says yes, it is broken. Or else it has been left by itself for too long.',
  'Item 51. Stars. They are not ours. We have written them down so that you will know that we did see them. Do not let the machines begin on them.',
  'This is the last. We have gone to count the next one. We will be back when this one comes out right. Please do not lend anything. Please leave a lamp on.',
];
// how each thing here looks from far off, or where its model has not come (the models: farart.js, art/props/far.bin). All stand at nought.
const first = g => { g.cyl(6, 6.6, 4, 12, { p: [0, 2, 0], col: [0x2a3038, 0x5a6470] }); g.cyl(6.3, 6.3, .3, 12, { p: [0, 4.1, 0], col: [0x7a5a28, 0xd0a850] }); g.sph(2.6, 12, 8, { p: [0, 7.4, 0], col: [0x2a6a7a, 0x9affe8], glow: 2 }); for (let i = 0; i < 4; i++) g.torus(3.6 + i * .5, .14, 4, 20, { p: [0, 7.4, 0], r: [i * .8, i * .5, 0], col: [0x4a5058, 0x8a94a0] });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.box(.5, .5, .9, { p: [Math.sin(a) * 6.5, 1.2 + (i % 3) * .9, Math.cos(a) * 6.5], r: [0, a, 0], col: [0x7a5a28, 0xd0a850] }); } };
const upright = g => g.box(.55, 3.4, .55, { p: [0, 1.7, 0], col: [0xb8b4a4, 0xf0ece0] }), across = g => g.box(11.5, .4, .4, { p: [0, 0, 0], col: [0xa8a494, 0xe0dccc] });
const long = (g, trim) => { g.box(16, .6, 12, { p: [0, .3, 0], col: [0xc8c4b4, 0xf0ece0] }); g.box(14, 7, 9, { p: [0, 4.1, -1], col: [0xb0ac9c, 0xe8e4d4] }); g.box(16.5, .8, 12.5, { p: [0, 8, 0], col: [0x9a9686, 0xd0ccbc] }); for (let k = 0; k < 6; k++) g.cyl(.45, .5, 7, 8, { p: [-6.5 + k * 2.6, 4.1, 4.6], col: [0xd0ccbc, 0xffffff] }); g.box(3, 5, .3, { p: [0, 3.1, 3.6], col: 0x0c0c10 }); g.box(16.65,.27,12.65,{p:[0,8.02,0],col:trim}); };
const bay = (g, trim) => { g.box(3.9,2.1,9.6,{p:[0,1.05,0],col:0xd8cda9}); g.box(4.2,.41,10,{p:[0,2.1,0],col:trim}); g.box(.43,1.53,.24,{p:[0,1.02,4.86],col:0x976222}); };
const open4 = g => { g.box(2.2, 2.6, .6, { p: [0, 1.3, 0], col: [0x8a8676, 0xc8c4b4] }); for (let k = 0; k < 4; k++) g.box(.14, 1.5, .08, { p: [-.6 + k * .4, 1.5, .32], col: 0x1a1a20 }); };
const slate = g => { g.box(1.5, 1.9, .35, { p: [0, .95, 0], r: [-.12, 0, 0], col: [0x9a9a90, 0xd8d8cc] }); g.box(1, 1.2, .05, { p: [0, 1.05, .2], r: [-.12, 0, 0], col: 0x3a4a5a }); };
const frame = (g, w) => { for (const sx of [-w, w]) g.cyl(.2, .26, 6, 6, { p: [sx, 3, 0], col: [0x4a3828, 0x8a6a48] }); for (let k = 0; k < 3; k++) g.cyl(.06, .06, w * 2, 4, { p: [0, 1.6 + k * 1.7, 0], r: [0, 0, Math.PI / 2], col: 0x2a2a30 }); };
const bead = (g, col) => g.sph(.42, 7, 5, { p: [0, 0, 0], s: [.8, 1, 1], col }), pages = g => { g.box(.9, 1, 1.2, { p: [0, .5, 0], col: [0xd8d0b8, 0xfffcf0] }); g.box(.94, .05, 1.24, { p: [0, .6, 0], col: 0xb8b098 }); };
const bureau = g => { g.box(4.4, 1.1, 1.6, { p: [0, .55, 0], col: [0x4a3020, 0x7a5030] }); g.box(2.4, .3, 1.3, { p: [0, 1.25, 0], r: [.1, 0, 0], col: [0xe8e0c8, 0xffffff] }); g.box(2.5, .12, 1.36, { p: [0, 1.12, 0], r: [.1, 0, 0], col: 0x3a2a4a }); g.cyl(.05, .05, 1.2, 4, { p: [1.8, 1.7, 0], col: 0x2a2a30 }); g.sph(.2, 6, 5, { p: [1.8, 2.4, 0], col: 0x9affe8, glow: 2 }); };
const way = g => { g.cyl(.5, .7, 2.4, 6, { p: [0, 1.2, 0], col: [0x6a7080, 0xb0b8c8] }); g.ico(.32, 0, { p: [0, 2.8, 0], col: 0x7affc8, glow: 2 }); };
const hgt0 = (x, z) => { const t = Math.min(5.2, Math.hypot(x, z) / 26), s = Math.floor(t), f = t - s; return 2 + (s + Math.min(1, f * 5)) * .9; };
function build(id) { if (id !== makersId()) return null; const L = F.landAt(seedOf(), half(), half(), sizeOf()), n = HALF * 2 / STEP + 1, r = F.rng(77123);
  const at = (i, j) => hgt0(-HALF + Math.max(0, Math.min(n - 1, i)) * STEP, -HALF + Math.max(0, Math.min(n - 1, j)) * STEP);
  const hgt = (x, z) => { const fx = Math.max(0, Math.min(n - 1.001, (x + HALF) / STEP)), fz = Math.max(0, Math.min(n - 1.001, (z + HALF) / STEP)), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j; return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  const c = { id, name: 'The Tally Ground', outdoor: false, makers: L, land: 'far', group: new THREE.Group(), hgt, col: new CGrid(16), objs: [], lights: [], ents: [], spots: {}, lamps: [], fires: [], emit: [], mobs: [], half: HALF, hooks: [], amb: { fog: '#d8dcd4', near: 80, far: 260, sun: [1, 1, .97], shade: [.56, .58, .66] } };
  const g = new GB(); g.street = new Street(); X.farArtReady?.();
  // the ground: ledger paper. Cream, ruled in blue-grey (the lines lie on it as strips of their own, so that they are sharp), with one red margin, and tallies kept in the columns
  { const pos = [], P = (i, j) => [-HALF + i * STEP, at(i, j), -HALF + j * STEP]; for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = P(i, j), b = P(i + 1, j), d = P(i, j + 1), e = P(i + 1, j + 1); pos.push(...a, ...d, ...b, ...b, ...d, ...e); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.computeVertexNormals();
    g.add(geo, { col: (v, out) => { const i = Math.round((v.x + HALF) / STEP), j = Math.round((v.z + HALF) / STEP), h = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453, k = .95 + (h - Math.floor(h)) * .05 - (Math.hypot(v.x, v.z) > 120 ? .05 : 0); out.setRGB(.86 * k, .82 * k, .69 * k); } });
    const strip = (along, at0, w, col, lift) => { const q = []; for (let s = 0; s < n - 1; s++) { const A = -HALF + s * STEP, B = A + STEP, y0 = (a, b) => hgt(along === 'x' ? a : b, along === 'x' ? b : a) + lift, P2 = (a, b) => along === 'x' ? [a, y0(a, b), b] : [b, y0(a, b), a], p = P2(A, at0 - w), u = P2(B, at0 - w), v = P2(A, at0 + w), t = P2(B, at0 + w); if (along === 'x') q.push(...p, ...v, ...u, ...u, ...v, ...t); else q.push(...p, ...u, ...v, ...u, ...t, ...v); } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(new Float32Array(q), 3)); ge.computeVertexNormals(); g.add(ge, { col }); };
    for (let j = 1; j < n - 1; j++) strip('x', -HALF + j * STEP, j % 4 ? .03 : .06, j % 4 ? 0x9fb4c8 : 0x6f8fb2, .03); for (let i = 4; i < n - 1; i += 4) if (i !== 12) strip('z', -HALF + i * STEP, .05, 0x8aa4bd, .035); for (const d of [-.32, .32]) strip('z', -HALF + 12 * STEP + d, .11, 0xb8453a, .04);
    for (let k = 0; k < 90; k++) { const x = -HALF + 6 + ((r() * 36) | 0) * 8, z = -HALF + 2 + ((r() * 73) | 0) * 4, m = 1 + ((r() * 5) | 0); if (Math.hypot(x, z) < 21 || Math.hypot(x, z) > 140) continue; g.push(x, hgt(x, z) + .045, z, 0); for (let q = 0; q < Math.min(4, m); q++) g.box(.1, .012, 1.5, { p: [q * .5, 0, 0], r: [0, (r() - .5) * .16, 0], col: 0x33414f }); if (m === 5) g.box(2.4, .012, .1, { p: [.75, .008, 0], r: [0, .5, 0], col: 0x33414f }); g.pop(); } }
  // the First Machine, in its ring of tally posts: four upright, the fifth laid across, all the way round
  { const y = hgt(0, 0), down = S.world.fin?.end === 'broken'; piece(g, 'mk_machine', [], first, 0, y - (down ? 5.6 : 0), 0, down ? .7 : 0, 1, 200); c.col.add({ x: 0, z: 0, r: 6.8 }); if (!down) c.fires.push({ x: 0, y: y + 7.4, z: 0, c: [.4, 1, .9], day: 1 }); else for (let i = 0; i < 22; i++) { const a = i * 2.4, d = 7.6 + (i % 5) * 1.5, u = Math.sin(a) * d, v = Math.cos(a) * d; piece(g, 'fp_gear', [], q => q.cyl(.6, .6, .2, 8, { p: [0, .1, 0], col: [0x7a5a28, 0xd0a850] }), u, hgt(u, v), v, a * 3, .5 + (i % 4) * .28, 70); }
    if (S.world.fin?.end === 'names') { const h = HALLS[1], s = Math.cos(h.a), k = -Math.sin(h.a), x = h.sx + s * 4, z = h.sz + k * 4, yy = hgt(x, z); piece(g, 'mk_desk', [], bureau, x, yy, z, h.a + Math.PI, .8, 80); c.col.add({ x, z, r: 1.3 }); c.objs.push({ kind: 'touch', id: id + '_list', x: x - Math.sin(h.a) * 1.6, y: yy, z: z - Math.cos(h.a) * 1.6, r: 2.6, name: 'The List', verb: 'Read', act: () => X.lastList?.() }); }
    for (let k = 0; k < 6; k++) for (let i = 0; i < 5; i++) { const a = (k * 5 + i) / 30 * TAU + .1, x = Math.sin(a) * 16, z = Math.cos(a) * 16, yy = hgt(x, z); if (i < 4) { piece(g, 'mk_pillar', [], upright, x, yy, z, a, 1, 70); c.col.add({ x, z, r: .45 }); c.hooks.push({ x, z, y: yy, top: 3.4, tree: true }); } else { const a2 = (k * 5 + 1.5) / 30 * TAU + .1, x2 = Math.sin(a2) * 16.5, z2 = Math.cos(a2) * 16.5; g.push(x2, hgt(x2, z2) + 1.9, z2, a2 + Math.PI / 2, 1, .32, 0); piece(g, 'mk_beam', [], across, 0, 0, 0, -Math.PI / 2, 1, 70); g.pop(); } }
    c.objs.push({ kind: 'touch', id: id + '_first', x: 0, y, z: 8.2, r: 2.6, name: 'The First Machine', verb: 'Listen', act: () => X.toast?.(MS().st >= 100 ? 'It ticks, quite evenly. It sounds like somebody asleep.' : 'It is counting. You can hear your own steps go in, one by one, a moment after you have taken them.', 'quest') }); }
  // the three halls on the rim, each with its open tally out in front
  HALLS.forEach((h, i) => { const y = hgt(h.x, h.z); g.push(h.x, y, h.z, h.a + Math.PI); // One, two and three raised roof bays repeat the tally over the entrance.
    const trim=[0x337a80,0x984639,0x514475][i];
    piece(g,'mk_hall',[trim],long,0,0,0,0,1,170,{t:[trim]});
    for(let k=0;k<=i;k++){
      const u=(k-i/2)*4.3, height=i===2&&k===1?3.6:2.1;
      piece(g,'mk_bay',[trim],bay,u,8.4,0,0,[1,height/2.1,1],170,{t:[trim]});
    } g.pop(); c.col.add({ x: h.x, z: h.z, hw: 8, hd: 6, yaw: h.a + Math.PI });
    const sy = hgt(h.sx, h.sz); piece(g, 'mk_tally', [], open4, h.sx, sy, h.sz, h.a + Math.PI, 1, 80); c.col.add({ x: h.sx, z: h.sz, r: 1.1 });
    const fx = h.sx - Math.sin(h.a) * 1.6, fz = h.sz - Math.cos(h.a) * 1.6; c.objs.push({ kind: 'touch', id: `${id}_tally${i}`, x: fx, y: sy, z: fz, r: 2.4, name: `The Open Tally, ${h.name}`, verb: 'Cut the fifth line', act: () => strike(c, i) }); });
  // the makers' inventory: ten stones round the middle
  STONES.forEach((t, i) => { const a = i / 10 * TAU + .31, x = Math.sin(a) * 40, z = Math.cos(a) * 40, y = hgt(x, z); piece(g, 'mk_stone', [], slate, x, y, z, a + Math.PI, 1, 70); c.col.add({ x, z, r: .7 }); c.objs.push({ kind: 'touch', id: `${id}_stone${i}`, x: x - Math.sin(a) * 1.3, y, z: z - Math.cos(a) * 1.3, r: 2, name: 'A Stone of the Inventory', verb: 'Read', act: () => { const m = MS(); m.read = m.read || {}; m.read[i] = 1; X.say?.('A Stone of the Inventory', [t]) || X.toast?.(t, 'quest'); } }); });
  // what stands about: abacus frames taller than a house, and stacks of paper nobody has filed
  for (let i = 0; i < 46; i++) { const x = (r() * 2 - 1) * (HALF - 8), z = (r() * 2 - 1) * (HALF - 8), d = Math.hypot(x, z); if (d < 30 || Math.abs(d - 40) < 4 || HALLS.some(h => Math.hypot(x - h.x, z - h.z) < 22 || Math.hypot(x - h.sx, z - h.sz) < 9)) continue; const y = hgt(x, z), a = r() * TAU, w = Math.round(6 + r() * 4) / 2;
    piece(g, 'mk_abacus', [w], frame, x, y, z, a, 1, 80, { x: [8, w * 2, .6] }); g.push(x, y, z, a); for (let k = 0; k < 3; k++) { const nb = 2 + ((r() * 4) | 0), col = k === 1 ? 0xd86048 : 0xd0a850; for (let q = 0; q < nb; q++) piece(g, 'mk_bead', [col], bead, -w + .7 + q * .86 + (q > 1 ? (w * 2 - 1.4 - nb * .86) : 0), 1.6 + k * 1.7, 0, 0, 1, 60, { t: [col] }); } g.pop();
    for (const sx of [-w, w]) { const px = x + Math.cos(a) * sx, pz = z - Math.sin(a) * sx; c.col.add({ x: px, z: pz, r: .35 }); c.hooks.push({ x: px, z: pz, y, top: 6, tree: true }); } }
  for (let i = 0; i < 60; i++) { const x = (r() * 2 - 1) * (HALF - 6), z = (r() * 2 - 1) * (HALF - 6); if (Math.hypot(x, z) < 26 || HALLS.some(h => Math.hypot(x - h.x, z - h.z) < 14)) continue; const y = hgt(x, z), hh = .4 + r() * 1.6; const ry = r() * 3; r(); piece(g, 'mk_papers', [], pages, x, y, z, ry, [1, hh, 1], 50); c.col.add({ x, z, r: .6, low: true }); }
  // the Clerk's desk and the book, and a waystone, south of the ring
  { const x = 0, z = 21, y = hgt(x, z); piece(g, 'mk_desk', [], bureau, x, y, z, 0, 1, 80); c.col.add({ x, z, hw: 2.2, hd: .8, yaw: 0 }); }
  piece(g, 'mk_papers', [], pages, 6.4, hgt(6.4, 8.5), 8.45, .5, [.95, .4, .62], 60);      // where the Third Hand sits (last.js)
  { const x = -9, z = 21, y = hgt(x, z); piece(g, 'fl_way', [], way, x, y, z, 0, 1, 80); c.col.add({ x, z, r: .7 }); c.objs.push({ kind: 'touch', id: id + '_way', x, y, z: z + 1, r: 2.4, name: 'A Waystone, Unlisted', verb: 'Touch', act: () => wayCard() }); }
  g.street.raise(c, M.worldIn); c.group.add(g.mesh(M.worldIn)); c.spots.in = { x: 0, z: 38, yaw: Math.PI };
  c.sync = () => clerkIn(c); return c; }
{ const b0 = X.buildCell; X.buildCell = id => (/^far_\d+_\d+$/.test(id) ? build(id) : null) || b0?.(id) || null; }
// the Clerk stands by the desk. The game calls sync more than once: only fill an empty desk
function clerkIn(c) { if (c.clerk && G.ents.includes(c.clerk.ent)) return; c.entered = (c.entered || 0) + 1; c.camOk = 0; c.mwave = null; c.maud = null;
  // After a wait, the Hands and their guests can return before the Clerk.
  // Keep their new Talk actions and discard only the previous occupants.
  c.objs = c.objs.filter(o => !o.ent || G.ents.includes(o.ent));
  const e = Gm.spawnMob('makerclerk', 0, 23, { r: .5, seed: 7 }); e.farWho = -1; e.hp = e.hpMax = 9999; c.clerk = { kind: 'touch', id: c.id + '_clerk', x: e.x, y: e.y, z: e.z, r: 2.5, name: 'The Clerk', verb: 'Talk', title: 'minds the book', act: () => clerkCard(), ent: e }; c.objs.push(c.clerk); }
// ---------- what the book says about you ----------
const NAMES = { north: 'The Salt Coast', west: 'The Red Reach', south: 'The Thornwild', east: 'The Cinderlands' };
function bookOnYou() { const fs = FS(), out = [`You are down as one traveller, by the name of ${esc(S.name || '(nothing has been written here)')}, on foot, first seen in the Vale. Somebody has put in the margin: "Still going."`];
  for (const k in NAMES) out.push(DONE[k]() ? `${NAMES[k]}: given back, in good order. It says that it was you who did it.` : fallen(k) ? `${NAMES[k]}: lost. Your name is next to it. I did not write that. I would not have.` : `${NAMES[k]}: outstanding.`);
  const ls = Object.values(fs.lands || {}), nd = ls.filter(l => l.done).length, ng = ls.filter(l => l.guild).length; out.push(`Far lands that you have walked in: ${ls.length}. Lands that you have put right: ${nd}. Companies that you have begun: ${ng}.`);
  if (fs.worldRav) out.push('It says here that the whole world belongs to one ravage now, and that it was you who did that. It is very easy to add up. I used to think that I would like it, if it was easy.'); else if (fs.rav?.id) out.push('You are down as working for one of the ravages. There is a question mark after it. I put that there.');
  if (S.world.thread?.die || S.world.thread?.letter || S.world.thread?.engine) out.push('And you have found some things of ours. There was a die, and a letter, and an engine under the Reach. I am glad that somebody read the letter.');
  return out; }
const TL = () => [...TOPICS, ...(X.clerkMore?.() || [])];      // again.js adds to these, in a second life
const TOPICS = [
  ['Who made the machines?', ['The makers did.', 'They made the machines to count the world, and they made me to look after the book. They did not make the world. They were always very clear about that. They had only been asked to mind it.']],
  ['Where are the makers?', ['They have gone out.', 'They left a note. It says that they will be back soon. I read it every morning. It has been about nine thousand years, and I still look at the other side, to see if there is any more.']],
  ['What is being counted?', ['All of it. The world was lent to the makers, and they mean to hand it back just as they found it. So they put a machine under every land, to keep count.', 'And then your summoners dug down to one, and asked it for the dead. It ought to have said no. It had been by itself down there for so long, and somebody had spoken to it. It gave them what they asked for. The book has been wrong ever since.']],
  ['Why do you look like that?', ['They made me to look like whoever I was talking to. They thought that people would find it easier.', 'You do not. I can see that. I am sorry. I do not know how to stop it.']],
];
function clerkCard(sel) { const m = MS(), c = G.cell; let body = '', acts = { x: () => close() }; const row = (a, t, sm) => `<div class="row" data-a="${a}"><span class="n">${esc(t)}${sm ? `<small>${esc(sm)}</small>` : ''}</span></div>`;
  if (sel === 'you') body = bookOnYou().map(t => `<p>${t}</p>`).join(''); else if (sel != null) body = TL()[sel][1].map(t => `<p>${esc(t)}</p>`).join('');
  else if (m.st >= 100) body = `<p>It has come out right. I have added it up again, and it is still right. I do not have anything to do now. I thought that I would like it more than this.</p><p class="dim">${esc(m.end === 'fronts' ? 'Each of the ravages has lost three lands, and still does not know why.' : m.end === 'coin' ? 'You were paid. I hope that it was some use.' : 'You have got their heading. If you ever find a way to go there, would you tell them that I kept the lamp on?')}</p>`;
  else if (m.st === 40) body = `<p>It is right. It is right, for the first time since the summoners came. Thank you. I do not know if I was made so that I could mean that. I do mean it.</p><p>I am allowed to change one thing, for somebody who asks me. What would you like?</p>`;
  else if (m.st === 30) body = `<p>All of the three are shut. The Auditor has seen it. It is at the First Machine now, and it is looking for whoever has been touching the book.</p><p>I could have said that it was me. I did think of it. I am sorry. I was afraid.</p>`;
  else if (m.st === 20) body = `<p>${m.halls.filter(Boolean).length} of the three ${m.halls.filter(Boolean).length === 1 ? 'is' : 'are'} shut. ${esc(HALLS.filter((h, i) => !m.halls[i]).map(h => h.name[0].toUpperCase() + h.name.slice(1)).join(', '))} ${m.halls.filter(Boolean).length === 2 ? 'is' : 'are'} still open. The stone is in front of the hall. The keepers will come out. They are only doing what they were told.</p>`;
  else body = `<p>Oh. There is somebody here. I am sorry, I have not talked to anybody since the sea was new. I had thought of some things to say, in case, and now I cannot remember any of them. Would you like to sit down? There is only the one chair.</p><p class="dim">The Clerk looks a little like you. It has not got it quite right.</p>`;
  body += '<div class="rows" style="margin-top:8px">';
  if (sel != null) body += row('back', 'Something else.');
  else { if (m.st === 40) body += row('fronts', 'Strike off what the ravages have taken', 'Every ravage in the world will be put back by three lands.') + row('coin', 'I would like to be paid', '2,500 coin.') + row('ask', 'Tell me where the makers have gone', 'There is no money in it. It is a heading.');
    if (m.st === 10) body += row('task', 'Could the count be put right?');
    TL().forEach((t, i) => { body += row('t' + i, t[0]); }); { const q = X.clerkTeach?.(); if (q) body += row('teach', q.q); } body += row('you', 'What does the book say about me?'); }
  body += row('x', 'Goodbye.') + '</div>';
  TL().forEach((t, i) => { acts['t' + i] = () => { close(); clerkCard(i); }; }); { const q = X.clerkTeach?.(); if (q) acts.teach = () => { close(); q.fn(); }; } acts.you = () => { close(); clerkCard('you'); }; acts.back = () => { close(); clerkCard(); };
  acts.task = () => { close(); m.st = 20; Q.set('makers', 20); X.sfx?.('quest'); X.toast?.('There were three tallies left open when the lending began. There is one for each of the halls, on a stone, with four lines cut into it. If you cut the fifth, then it is shut.', 'quest'); R.journal('The Clerk says that the makers\' book has been wrong ever since the summoners borrowed from the machines. There are three tallies still open, one at each of the halls on the rim. Somebody has to cut the fifth line on each of them. The keepers will try to stop me.'); };
  const end = (how, say) => { close(); m.st = 100; m.end = how; m.day = dayOf(); const ls = FS().lands[makersId()]; if (ls) ls.done = dayOf(); Q.set('makers', 100); S.stats.makersDone = 1; X.sfx?.('quest'); X.toast?.(say, 'quest'); R.journal(`The makers' book has come out right. ${say}`); R.save?.(); };
  acts.fronts = () => { const fr = FS().fronts || {}; let k = 0; for (const d in fr) if (fr[d]) { fr[d].held = (fr[d].held || 0) + 3; k++; } if (!k) S.gold += 800; end('fronts', k ? `The Clerk draws a line through ${k === 1 ? 'something' : 'some things'}, with a ruler, very carefully. Each of the ravages has lost three lands, and does not know why.` : 'The Clerk looks all the way down the page. There are no ravages in the book. It says that it was a kind thing to ask for, and it gives you 800 coin.'); };
  acts.coin = () => { S.gold += 2500; X.sfx?.('coin'); end('coin', 'It comes to 2,500 coin. The Clerk counts it out into your hand, and then holds on to your hand for a moment. It has not touched anybody before.'); };
  acts.ask = () => { S.world.flags.makersHeading = 1; end('ask', 'The Clerk points straight up. There was another world that wanted counting, further out, and it could not wait. It writes down the heading for you. It has never had a way to follow them. Neither have you, yet.'); };
  const k = card({ title: 'The Clerk', sub: 'Minds the book', cls: 'sm', body }); bind(k, acts); open(k, { name: 'makerclerk' }); X.sfx?.('ui'); }
// ---------- the three tallies and the Auditor ----------
const tough = (e, hpK, dmgK) => { const p = G.player; e.hostilePC = true; e.ai.tgt = p; e.hp = e.hpMax = Math.round(e.hpMax * hpK); e.dmgK = dmgK; e.lvl = G.cell.makers.level; return e; };
function strike(c, i) { const m = MS(), h = HALLS[i]; if (m.halls[i]) { X.toast?.('It has five lines now. It is shut.', ''); return; } if (m.st < 20) { X.toast?.('It is a stone, with four lines cut into it. There is a space for one more.', 'quest'); return; }
  if (!m.clear[i]) { X.toast?.(c.mwave ? 'Not while the keepers are still standing.' : 'You will have to come closer. The keepers are inside the hall.', 'warn'); return; }
  m.halls[i] = 1; X.sfx?.('quest'); X.toast?.(h.strike, 'quest'); if (m.halls.every(Boolean)) { m.st = 30; Q.set('makers', 30); X.toast?.('All of the three are shut. Something very big has begun to walk toward the middle.', 'warn'); R.journal('I have shut the three tallies. The Auditor has gone to the First Machine, to find out who has been touching the book.'); } R.save?.(); }
function tick(c, dt) { const m = MS(), p = G.player;
  if (m.st === 20 && !c.mwave) for (let i = 0; i < 3; i++) { const h = HALLS[i]; if (m.halls[i] || m.clear[i] || Math.hypot(p.x - h.sx, p.z - h.sz) > 16) continue; const ents = []; for (let k = 0; k < 5; k++) { const a = h.a + (k - 2) * .07, d = RIM - 15 - (k % 2) * 3; ents.push(tough(Gm.spawnMob(k < 3 ? 'tallykeeper' : 'sumreader', Math.sin(a) * d, Math.cos(a) * d, {}), 3, 3)); } c.mwave = { i, ents }; X.toast?.(`The keepers of ${h.name} have come out. They will not let you near the stone.`, 'warn'); X.sfx?.('alarm'); break; }
  if (c.mwave && c.mwave.ents.every(e => e.dead || e.gone)) { m.clear[c.mwave.i] = 1; c.mwave = null; X.toast?.('It is quiet. You can cut the stone now.', 'quest'); X.sfx?.('quest'); }
  if (m.st === 30 && !c.maud && Math.hypot(p.x, p.z) < 18.5) { const b = tough(Gm.spawnMob('auditor', 0, 11, {}), 4, 3); b.farBoss = 1; const ents = [b]; for (const sx of [-6, 6]) ents.push(tough(Gm.spawnMob('tallykeeper', sx, 13, {}), 3, 3)); c.maud = { ents, boss: b }; Gm.bark?.(b, 'WHO HAS TOUCHED THE BOOK?'); X.toast?.('The Auditor.', 'warn'); X.sfx?.('alarm'); }
  if (c.maud && c.maud.boss.dead) { c.maud = null; m.st = 40; Q.set('makers', 40); X.toast?.('The Auditor comes apart, into a great many little weights. They roll a long way. Somebody ought to tell the Clerk.', 'quest'); X.sfx?.('quest'); R.journal('The Auditor is gone. I ought to tell the Clerk, at the desk south of the First Machine.'); R.save?.(); } }
QD.makers = { name: 'The Makers\' Count', far: 1, mark: () => { const c = G.cell; if (!c?.makers) return null; const m = MS(); if (m.st === 20) { const i = m.halls.findIndex(v => !v); return i < 0 ? null : { x: HALLS[i].sx, z: HALLS[i].sz }; } if (m.st === 30) return { x: 0, z: 9 }; return c.clerk ? { x: c.clerk.x, z: c.clerk.z } : { x: 0, z: 23 }; }, stages: {
  10: 'This is the far side of the world. There is nobody here. There is somebody at a desk, south of the great machine in the middle.',
  20: 'There are three tallies open, one in front of each of the halls on the rim. See to the keepers, and then cut the fifth line.',
  30: 'The tallies are shut. The Auditor is at the First Machine, in the middle.',
  40: 'The Auditor is gone. Go back to the Clerk.',
  100: 'The makers\' book has come out right. The makers have not come home yet.' } };
// ---------- getting there, and away ----------
function fade(text, fn) { const f = document.getElementById('fade'); if (f) { f.textContent = text; f.classList.remove('out'); } setTimeout(() => { try { fn(); } finally { setTimeout(() => f?.classList.add('out'), 350); } }, 60); }
function go(from) { const id = makersId(), e = HALF - 9, at = from === 'east' ? { x: -e, z: 0, yaw: Math.PI / 2 } : from === 'west' ? { x: e, z: 0, yaw: -Math.PI / 2 } : from === 'south' ? { x: 0, z: -e, yaw: 0 } : from === 'north' ? { x: 0, z: e, yaw: Math.PI } : { x: 0, z: 38, yaw: Math.PI };
  const first = !FS().lands[id]; fade('The Tally Ground', () => { const hs = G.cells.vale?.spots.saltquay || { x: 0, z: 20 }; Gm.enterCell(id, { ...at, back: { x: hs.x, z: hs.z + 6, yaw: 0 } }); G.camPitch = .32; if (!FS().lands[id]) FS().lands[id] = { q: 0, ph: 0, found: dayOf() }; FS().cur = id; const m = MS(); if (m.st < 10) { m.st = 10; Q.set('makers', 10); } if (m.st < 100 && !(S.track === 'last' && S.world.fin?.st < 100)) S.track = 'makers'; R.save?.();
    X.toast?.(first ? 'This is the Tally Ground, on the far side of the world. Nobody lives here. There is something that is still working.' : 'The Tally Ground', 'quest'); if (first) { S.stats.farFound = (S.stats.farFound || 0) + 1; R.journal('I have come to the far side of the world. The ground has lines on it, like a page. In the middle there is a machine as big as a keep, and it is counting. There are posts all round it, in fives: it is the mark that was on the Bonewright\'s die, and it is as high as a house.'); X.hint?.('makers', 'The makers\' ground', 'There is no harder place in the world than this. There is somebody at the desk, south of the middle. You can read the stones in the ring. If you walk off any of the edges then you will leave, and the waystone next to the desk will take you home.'); } }); return true; }
{ const g0 = X.farGo; X.farGo = (gx, gy, from) => isMakers(gx, gy) ? go(from) : g0?.(gx, gy, from); }
function wayCard() { const id = makersId(), found = Object.keys(FS().lands).filter(k => k !== id); let b = `<div class="rows"><div class="row" data-a="home"><span class="n">Home: the four lands<small>It is a long way, and it takes a moment</small></span></div>`; for (const k of found.slice(0, 60)) { const mm = /^far_(\d+)_(\d+)$/.exec(k); if (!mm) continue; const L = F.landAt(seedOf(), +mm[1], +mm[2], sizeOf()); b += `<div class="row" data-a="go" data-id="${mm[1]},${mm[2]}"><span class="n">${esc(L.name[0].toUpperCase() + L.name.slice(1))}<small>${esc(L.town)}</small></span></div>`; } b += `<div class="row" data-a="x"><span class="n">Stay</span></div></div>`;
  const k = card({ title: 'Waystone', sub: 'This one is not in the makers\' list. Somebody else put it here.', cls: 'sm', body: b }); bind(k, { home: () => { close(); X.farHome?.('north'); }, go: d => { close(); const [x, y] = d.id.split(',').map(Number); X.farGo(x, y); }, x: () => close() }); open(k, { name: 'makerway' }); }
// the reader: the far side has no story to read ahead of time
{ const p0 = X.farPeek; X.farPeek = at => { if (!at || !isMakers(at[0], at[1])) return p0?.(at); close(); const m = MS(), k = card({ title: 'The Tally Ground', sub: 'Opposite the Vale', cls: 'sm', body: `<p>This is where the counting-machines were made. Nobody that you have met has ever heard of anybody who went there.</p><p class="dim">Not made from your seed. It is the same in every world, and the hardest place in any of them.${m.st >= 100 ? ' The book there balances, thanks to you.' : m.st >= 10 ? ' You have stood there.' : ''}</p><div class="rows" style="margin-top:8px"><div class="row" data-a="gonow"><span class="n">Go there now<small>For trying things out. The proper way is to walk: it is as far from home as there is.</small></span></div><div class="row" data-a="back"><span class="n">Back to the list</span></div></div>` }); bind(k, { gonow: () => { close(); go(); }, back: () => p0?.() }); open(k, { name: 'far' }); }; }
// ---------- every frame on the makers' ground ----------
{ const t0 = X.questTick; let tE = 0; X.questTick = dt => { t0?.(dt); const c = G.cell, p = G.player; if (!c?.makers || !p) return; if (env.sky) { env.sky.visible = true; if (env.clouds) env.clouds.visible = true; }
  if (c.clerk) { const o = c.clerk; o.x = o.ent.x; o.z = o.ent.z; o.y = o.ent.y; } if (!c.camOk) { c.camOk = 1; G.camPitch = .34; }
  if ((tE -= dt) > 0 || G.menu || p.dead) return; tE = .4; tick(c, dt); const h = HALF - 3, L = c.makers; let dx = 0, dy = 0, from = null; if (p.x > h) { dx = 1; from = 'east'; } else if (p.x < -h) { dx = -1; from = 'west'; } else if (p.z > h) { dy = 1; from = 'south'; } else if (p.z < -h) { dy = -1; from = 'north'; } if (!from) return;
  if (G.threat || G.combatT > 0) { p.x = Math.max(-h, Math.min(h, p.x)); p.z = Math.max(-h, Math.min(h, p.z)); X.toast?.('You cannot leave while something is after you.', 'warn', 'faredge'); return; } X.farGo(L.gx + dx, L.gy + dy, from); }; }
X.farMakersTest = { mark: () => QD.makers.mark(), MS, HALLS, STONES, build, go, clerkCard, strike, tick, bookOnYou, makersId, isMakers };
