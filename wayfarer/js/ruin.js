// Wayfarer: the ruined Vale (Build 11.7). After the fall (vfall.js) the Vale is a place to come back to, far above
// your level. Each of the four bad endings leaves its own ruin, and the choices that shaped the fall shape the ruin.
//   The singing dead (the Choir): grey-green air, graves opened in the streets, pale lamps; the Precentor of the
//     Pale Choir in the graveyard.
//   The counting town (the Folly): brown dust, the streets broken open into shafts you cannot cross; the Counting
//     Engine at the Folly.
//   The ash Vale (Harron): red air and falling embers, pools of fire in the fields that burn to stand in; the Cinder
//     Colossus at the tower.
//   The drowned Vale (the river): blue-green air, the low town flooded knee-deep, reeds and green growing up the
//     streets; the Thing in Dunmere at the dock.
// What shaped the fall shapes the ruin: how bad it was sets how many things walk it and how strong its master is;
// each choice that eased the fall makes the master weaker, each that worsened it makes it stronger; some leave a
// safe place behind (lamps that stayed lit, a Watch barricade, a bell that still rings). Three things written by
// people who were there are left in each ruin, and one of them names what went the way it did. Under the square is
// what was left behind when everybody ran. Kill the master and the ruin goes quieter.
import * as THREE from './three.js';
import { G, S, X } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { GB } from './geo.js';
import { M, U, SKY, waterMat } from './toon.js';
import { MOBS } from './data.js';
import { BUILDINGS, P } from './places.js';
import { Street } from './propart.js';
import { meets, onWall, scorch, SIDES, BURN, blob } from './burnt.js';
import { landOf, env } from './world.js';
import { V } from './vfx.js';
import { Q } from './quests.js';
import * as Cb from './combat.js';

const { flag, st } = Q;
const F = () => S.world?.vfall?.fall || null;
const spot = k => G.cells.vale?.spots?.[k] || (k === 'halwick' ? { x: 0, z: 0 } : null);
const rnd = (() => { let h = 1; return { seed: s => { h = s >>> 0 || 1; }, n: () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return (h % 100000) / 100000; } }; })();
const C = c => new THREE.Color(c);

export const RUINS = {
  choir: { name: 'The singing dead', fog: '#7c8c86', sun: [.62, .7, .64], shade: [.34, .4, .4], sky: ['#4a5652', '#6c7a74', '#8c9a92'], near: 28, far: 170,
    boss: { at: 'graveyard', mob: 'skeleton', name: 'The Precentor of the Pale Choir', hp: 2600, dmg: 34 },
    notes: [['A page from a hymn book', ['Somebody has written across the printed hymn in pencil, pressing hard.', 'They were singing our names. Not the hymn. Our names, the way you would call children in at night. I heard my mother\'s voice among them and she has been dead nine years.']],
      ['A slate from the school', ['Chalk, in a child\'s letters.', 'We are in the loft. Pa says be quiet. The people in the street are walking slow. Pa says they are not people.']]] },
  folly: { name: 'The counting town', fog: '#5e544a', sun: [.78, .7, .58], shade: [.4, .36, .34], sky: ['#4c443c', '#76685a', '#9a8a76'], near: 24, far: 150,
    boss: { at: 'folly', mob: 'tallykeeper', name: 'The Counting Engine', hp: 3000, dmg: 36 },
    notes: [['A builder\'s tally', ['Osric Plumb\'s hand, the lines getting worse as they go down.', 'Forty-one, forty-two. It counts in the walls now. I have counted with it all night so I will know when it stops. It has not stopped.']],
      ['A guild receipt, torn', ['The back of a dues receipt.', 'Gharro\'s men were taking the doors off houses while the people were still in them. I saw one of them go down with the street, still holding a door.']]] },
  harron: { name: 'The ash Vale', fog: '#6e3c2a', sun: [1.05, .62, .42], shade: [.42, .24, .2], sky: ['#3a1c14', '#8a3a22', '#c8683a'], near: 20, far: 125,
    boss: { at: 'tower', mob: 'emberlord', name: 'The Cinder Colossus', hp: 2800, dmg: 38 },
    notes: [['A burnt letter', ['Only the middle of it is left.', 'the light in the tower went white and the ground opened behind it like a door. The heat came out of it before anything else. The hens died first.']],
      ['A page of Harron\'s', ['Neat, small writing, the paper scorched at one corner.', 'If this is found: the working under the floor was never mine to close. I only kept it shut. Whoever reads this, do not try to finish what I started.']]] },
  river: { name: 'The drowned Vale', fog: '#4c6c70', sun: [.7, .84, .86], shade: [.32, .42, .46], sky: ['#34505a', '#5a7c84', '#86a4a8'], near: 26, far: 160, flood: true,
    boss: { at: 'dock', mob: 'drownedkeeper', name: 'The Thing in Dunmere', hp: 3200, dmg: 35 },
    notes: [['A wet notebook', ['Most of the ink has run. One page can be read.', 'No rain. None at all. The lake came up the street like it was walking, and something walked in it. I saw its back pass the mill. It was longer than the mill.']],
      ['A child\'s drawing', ['Charcoal on a scrap of sacking: a house, water up to the windows, and in the water a long dark shape with many eyes.', 'Underneath, in a grown-up\'s hand: she drew this two weeks before.']]] },
};
// safe places a choice left behind: [spot, radius, why]
const SAFE = {
  choir: () => flag('lampsTaught') ? [['shrine', 45, 'The Shrine Road lamps are still burning. The dead will not come into their light.']] : [],
  folly: () => flag('follyEnd') === 'watch' || flag('cellarEnd') === 'watch' ? [['halwick', 30, 'The Watch built a barricade across the square before they left. Nothing has broken it yet.']] : [],
  harron: () => st('jam') >= 100 && st('notes') >= 100 ? [['hollin', 40, 'Harron\'s warding stones still stand round Little Hollin, and the fire goes round them.']] : [],
  river: () => flag('bellHung') ? [['in_temple', 35, 'The Dunmere bell still hangs in the temple tower, and the water will not come past its sound.']] : [],
};
const at = k => { if (k.startsWith('in_')) { const b = BUILDINGS[k.slice(3)]; return b ? { x: b.x, z: b.z } : null; } return spot(k); };
export const safeZones = () => { const f = F(); return f ? (SAFE[f.line]?.() || []).map(([k, r, why]) => ({ p: at(k), r, why })).filter(z => z.p) : []; };
{ const r0 = X.ruinSafe; X.ruinSafe = (x, z) => !!r0?.(x, z) || safeZones().some(s => Math.hypot(s.p.x - x, s.p.z - z) < s.r); }

// ---------- building it ----------
let built = null, pools = [];

// Build 16.44: everything an ending leaves behind is modelled (art/props/fall.bin) and drawn as instances of its own Street, with
// a plain shape from far off and until the models have come. PLAIN is that shape; wall pieces have the wall at z 0.
const PLAIN = { ...BURN,
  r_grave: g => { g.box(1.1, .12, 2, { p: [0, .06, 0], col: 0x3a2e24 }); g.box(.6, .8, .14, { p: [0, .45, -.95], r: [-.15, 0, .1], col: 0x9a9a92 }); },
  r_bowl: g => { g.cyl(.36, .16, .7, 8, { p: [0, .35, 0], col: 0x7a7e7a }); g.cone(.2, .5, 5, { p: [0, .95, 0], col: 0x9cf4cc, glow: 3 }); },
  r_boards: g => { for (const [a, y] of [[.35, 1], [-.3, 1.72], [.1, 2.28]]) g.box(1.9, .22, .06, { p: [0, y, .04], r: [0, 0, a], col: 0x7a5e40 }); },
  r_xboard: g => { for (const a of [.5, -.46]) g.box(1.4, .19, .05, { p: [0, 0, .04], r: [0, 0, a], col: 0x705637 }); },
  r_moss: g => g.poly(blob([[-.42, .05], [.1, 0], [.45, .12], [.3, .55], [.42, .9], [.08, 1.05], [-.05, 1.35], [-.2, .9], [-.48, .7]]), { p: [0, 0, .02], col: 0x7c8c70 }), r_candle: g => g.box(.14, .26, .14, { p: [0, .13, 0], col: 0xd8e8d0 }),
  r_shaft: g => { g.cyl(.96, .96, .04, 18, { p: [0, .03, 0], col: 0x0a0806 }); g.torus(1.02, .09, 4, 18, { p: [0, .04, 0], r: [Math.PI / 2, 0, 0], col: 0x7a6e5c }); },
  r_crack: g => { for (let i = 0; i < 4; i++) g.box(.12, .76, .02, { p: [i % 2 ? .02 : -.02, -.35 - i * .68, .01], r: [0, 0, i % 2 ? .4 : -.4], col: 0x14100c }); },
  r_rubble: g => { g.cone(1, .7, 8, { p: [0, .32, 0], col: 0x8a7e6a }); }, r_door: g => g.box(1.1, .1, 2.1, { p: [0, .12, 0], col: 0x9a6c40 }),
  r_barr: g => { g.box(3.3, 1.4, .5, { p: [0, .7, -.1], col: 0x7a5636 }); }, r_ward: g => { g.cyl(.24, .42, 1.9, 6, { p: [0, .9, 0], col: 0x5c6072 }); g.box(.1, 1, .02, { p: [0, .95, .36], col: 0xffb45a, glow: 3 }); },
  r_fire: g => { g.cyl(1, 1, .06, 18, { p: [0, .02, 0], col: 0xff7a24, glow: 3 }); g.cyl(.55, .55, .07, 12, { p: [0, .025, 0], col: 0xffd060, glow: 3 }); },
  r_reeds: g => { for (let k = 0; k < 5; k++) g.cone(.05, 1.4, 4, { p: [Math.sin(k * 2.4) * .3, .7, Math.cos(k * 2.4) * .3], col: 0x4a7a3a }); }, r_drift: g => g.cyl(.07, .11, 2.2, 6, { p: [0, .12, 0], r: [0, 0, Math.PI / 2], col: 0x9a8e78 }),
  r_stall: g => { g.box(2.6, .8, 1.1, { p: [0, .4, 0], col: 0x7a5a38 }); g.plane(2.9, 2.2, { p: [0, 1.5, .1], r: [-.75, 0, -.3], col: 0xb8a890, ds: 1 }); g.cyl(.05, .05, 2.9, 5, { p: [-1.3, 1.45, -.6], col: 0x6a4a2a }); },
  r_tide: g => g.plane(1, .88, { p: [0, .44, .015], col: 0x32463a }), r_note: g => g.box(.5, .02, .38, { p: [0, .03, 0], col: 0xe8dcb8 }),
};
let gb = null, T = null;
const SEE = { r_hole: 300, r_soot: 300, r_tide: 220, r_rubble: 220, r_crack: 170, r_moss: 150, r_boards: 130 };      // how far off the plain shape is still drawn
const put = (n, R) => T.add(n, null, PLAIN[n], [], gb.M, R, 'fall', SEE[n] || (R >= 80 ? 300 : R * 1.7));
const lay = (n, x, y, z, yaw = 0, s = 1, tilt = 0, R = 44) => { gb.push(x, y, z, yaw, s, tilt); put(n, R); gb.pop(); };
// on the ground, lying in its slope
function lie(c, n, x, z, yaw, s, R, w = 1) { const nx = c.hgt(x - w, z) - c.hgt(x + w, z), nz = c.hgt(x, z - w) - c.hgt(x, z + w), l = Math.hypot(nx, nz), az = l > .01 ? Math.atan2(nx, nz) : 0; gb.push(x, c.hgt(x, z), z, az, 1, Math.atan2(l, 2 * w)); lay(n, 0, 0, 0, yaw - az, s, 0, R); gb.pop(); }
const vale = () => Object.values(BUILDINGS).filter(b => b.w && b.mesh && landOf(b.x, b.z) === 'vale');
// is the ground free here, for something r wide: no house, no door, nothing to talk to or open, dry, and near enough flat
function open(c, x, z, r, homes, rough = .7) { if (landOf(x, z) !== 'vale') return false; const y = c.hgt(x, z); if (y < .8) return false;
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (Math.abs(c.hgt(x + dx, z + dz) - y) > rough) return false;
  for (const b of homes) { const s = Math.sin(b.yaw || 0), k = Math.cos(b.yaw || 0), dx = x - b.x, dz = z - b.z; if (Math.abs(dx * k - dz * s) < b.w / 2 + r + .5 && Math.abs(dx * s + dz * k) < b.d / 2 + r + 1) return false; }
  if (c.col.resolve({ x, z }, r + .25)) return false; for (const o of [...(c.brk || []), ...(X.wreckTest?.BR || []), ...(c.pots || [])]) if (Math.hypot(o.x - x, o.z - z) < r + (o.r || .7)) return false;      // nor a stall, a bench, a cart, a bale
  for (const o of c.objs) if (!o.ruin && Math.hypot(o.x - x, o.z - z) < r + 1.4) return false; return true; }

// what each ending does to a house. The marks are laid on its walls and roof as they really stand (burnt.js)
export const MARK = {
  // doors and windows boarded from outside, dead ivy and pale moss, grave-candles on the step
  choir(c, b, dx) { front(b, dx, 'r_boards', .42, 1, 1.3); for (const sx of [-1, 1]) { const x = sx * (b.w * .5 - 1.5); if (Math.abs(x - dx) >= 1.6) front(b, x, 'r_xboard', .5 + (b.o?.h || 3) * .58, 1, null, .6); }
    for (const [yaw, L] of SIDES(b)) for (let i = 0; i < 2; i++) { const u = yaw === 0 ? (i ? 1 : -1) * (L / 2 - .55) : (rnd.n() - .5) * (L - 1.2); onWall(b, yaw, u, .34, wall, 'r_moss', [1 + rnd.n() * .7, .8 + rnd.n() * 1.1, 1], 1.1); }
    const h = meets(b, dx + .62, 1.5, b.d / 2 + .62, 0, -1, 0, 1.7), y = h ? h.y : c.hgt(b.x, b.z) - b.y; lay('r_candle', dx + .62, y, b.d / 2 + .62, rnd.n() * 6, 1.15, 0, 30);
    const [gx, gz] = world(b, dx + .62, b.d / 2 + .62); (c.glows = c.glows || []).push({ x: gx, y: b.y + y + .3, z: gz, c: [.45, .85, .66], ruin: 1 }); },
  // walls split by cracks, a corner fallen into a heap, the door taken off its frame
  folly(c, b, dx) { const H = .5 + (b.o?.h || 3) * (b.o?.floors || 1), k = Math.min(1.35, (H - .5) / 2.8); let n = 0; for (const [yaw, L] of SIDES(b)) if (n < 3 && (yaw === 0 || rnd.n() < .6)) { const u = yaw === 0 ? (dx > 0 ? -1 : 1) * L * (.16 + rnd.n() * .1) + dx * .5 : (rnd.n() - .5) * L * .7; if (onWall(b, yaw, u, H - .1, wall, 'r_crack', [k * (.8 + rnd.n() * .6), k, 1], H * .62)) n++; }
    const sx = dx > 0 ? -1 : 1, x = sx * (b.w / 2 + .35), z = b.d / 2 - .1; lay('r_rubble', x, ground(c, b, x, z), z, rnd.n() * 6, [1 + rnd.n() * .5, .9 + rnd.n() * .5, 1 + rnd.n() * .4], 0, 50);
    const d = meets(b, dx, 1.5, b.d / 2 + 6, 0, 0, -1, 12); if (d) gb.plane(1.18, 2.02, { p: [dx, .42 + 1.01, d.z + .09], col: 0x0c0a08 }); const lx = dx + sx * -(1.5 + rnd.n() * .5), lz = b.d / 2 + 1.7 + rnd.n() * .5; lay('r_door', lx, ground(c, b, lx, lz), lz, .3 + rnd.n(), 1, 0, 44); },
  // walls blackened, the roof burned through, embers
  harron(c, b) { scorch(b, wall, rnd.n); if (rnd.n() < .4) { light(c, b, 0, .5 + (b.o?.h || 3) * (b.o?.floors || 1), 0, [1, .5, .2]); const y = b.y + 1.2 + (b.o?.h || 3) * (b.o?.floors || 1) + b.d * .3; c.emit.push({ x: b.x, y, z: b.z, t: 'smoke', ruin: 1 }); } },
  // a tide-line with weed hanging from it all round, reeds at the corners, driftwood on the step
  river(c, b, dx) { const y0 = Math.max(.3, (built.level ?? -9) - b.y - .1); for (const [yaw, L] of SIDES(b)) { const n = Math.max(2, Math.round(L / 1.7)); for (let i = 0; i < n; i++) onWall(b, yaw, ((i + .5) / n - .5) * (L + .04), y0, wall, 'r_tide', [L / n * 1.02, .95 + rnd.n() * .14, 1], y0 + .55); }
    for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const x = sx * (b.w / 2 + .6), z = sz * (b.d / 2 + .5); lay('r_reeds', x, ground(c, b, x, z), z, rnd.n() * 6, .85 + rnd.n() * .5, 0, 50); }
    const x = dx + (rnd.n() - .5) * 2.4, z = b.d / 2 + 1.7; lay('r_drift', x, Math.max(ground(c, b, x, z), (built.level ?? -9) - b.y - .12), z, (rnd.n() - .5) * 1.4, .8 + rnd.n() * .4, 0, 50); },
};
const wall = (n, x, y, z, yaw, s, tilt) => lay(n, x, y, z, yaw, s, tilt, 46);
const world = (b, x, z) => { const s = Math.sin(b.yaw || 0), k = Math.cos(b.yaw || 0); return [b.x + x * k + z * s, b.z - x * s + z * k]; };
const ground = (c, b, x, z) => { const [X0, Z0] = world(b, x, z); return c.hgt(X0, Z0) - b.y; };
const light = (c, b, x, y, z, col) => { const [X0, Z0] = world(b, x, z); c.fires.push({ x: X0, y: b.y + y, z: Z0, c: col, ruin: 1 }); };
// something nailed over the front at (x, y): it lies across whatever stands out furthest there, the frame or the sill
function front(b, x, n, y, s, probe, half = .5) { let z = -99; for (const d of [-half, 0, half]) { const h = meets(b, x + d, probe ?? y, b.d / 2 + 6, 0, 0, -1, 12); if (h && h.nz > .5) z = Math.max(z, h.z); } if (z > 0) lay(n, x, y, z + .012, 0, s, 0, 46); }

// the ground of each ending
export const LAND = {
  // graves opened in the streets, and pale fires between them
  choir(c, n, homes, far) { for (let i = 0; i < n * 2; i++) { const q = far(8, 140, 1.2); if (!q) continue; const yaw = rnd.n() * 6; lie(c, 'r_grave', q.x, q.z, yaw, .95 + rnd.n() * .2, 80, 1.1);
      if (i % 5 === 0) { const s = Math.sin(yaw), k = Math.cos(yaw), x = q.x + 1.25 * k - .75 * s, z = q.z - 1.25 * s - .75 * k, y = c.hgt(x, z); lay('r_bowl', x, y, z, rnd.n() * 6, 1.15, 0, 90); solid(c, { x, z, r: .4, low: true }); c.fires.push({ x, y: y + .85, z, c: [.55, 1, .8], ruin: 1 }); } } },
  // the street fallen in, where nobody can cross; and the Watch's barricade, if they built it
  folly(c, n, homes, far) { for (let i = 0; i < n; i++) { const q = far(10, 120, 2.5 + rnd.n() * 3, 1.7); if (!q) continue; const r = q.r; lie(c, 'r_shaft', q.x, q.z, rnd.n() * 6, [r, 1 + r * .22, r], 110, r); (c.shafts = c.shafts || []).push({ x: q.x, z: q.z, r }); solid(c, { x: q.x, z: q.z, r: r * .85 }); }
    const s = built.safe[0]; if (s) for (let i = 0; i < 16; i++) { if (i % 4 === 0) continue; const a = i / 16 * Math.PI * 2 + .2, x = s.p.x + Math.sin(a) * 16.5, z = s.p.z + Math.cos(a) * 16.5; if (!open(c, x, z, 1.5, homes)) continue; lay('r_barr', x, c.hgt(x, z), z, a + (rnd.n() - .5) * .3, .95 + rnd.n() * .15, 0, 80); solid(c, { x, z, hw: 1.6, hd: .55, yaw: a }); } },
  // pools of fire that burn to stand in; Harron's stones round Little Hollin, if they were closed
  harron(c, n, homes, far) { for (let i = 0; i < n; i++) { const q = far(10, 160, 2 + rnd.n() * 2.6, 1.5); if (!q) continue; const r = q.r; lie(c, 'r_fire', q.x, q.z, rnd.n() * 6, [r, 1 + r * .28, r], 110, r); pools.push({ x: q.x, z: q.z, r }); if (i % 2 === 0) c.fires.push({ x: q.x, y: q.y + .6, z: q.z, c: [1, .5, .2], ruin: 1 }); }
    const s = built.safe[0]; if (s) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, x = s.p.x + Math.sin(a) * (s.r - 3), z = s.p.z + Math.cos(a) * (s.r - 3); if (!open(c, x, z, .8, homes, 1.2)) continue; lay('r_ward', x, c.hgt(x, z), z, a, 1.1 + rnd.n() * .2, (rnd.n() - .5) * .12, 90); solid(c, { x, z, r: .5 }); } },
  // the water: level through the town, falling away outside it to the lake, and held off by the bell if it still hangs
  river(c, n, homes, far) { flood(c); for (let i = 0; i < n * 2; i++) { const q = far(5, 150, .5); if (q) lay('r_reeds', q.x, q.y, q.z, rnd.n() * 6, .8 + rnd.n() * .7, 0, 60); if (i % 3 === 0) { const k = far(8, 90, 1); if (k) lay('r_drift', k.x, Math.max(k.y, level(k.x, k.z) - .12), k.z, rnd.n() * 6, .9 + rnd.n() * .5, 0, 60); } } },
};
const solid = (c, o) => { const q = c.col.add(o); if (q) built.solid.push(q); };
const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function level(x, z) { const h = spot('halwick'), d = Math.hypot(x - h.x, z - h.z), b = built.safe[0]; let y = built.level - Math.max(0, d - 60) * .066; if (b) y -= (1 - sm(b.r - 5, b.r + 1, Math.hypot(x - b.p.x, z - b.p.z))) * 2.4; return y; }
function flood(c) { const h = spot('halwick'), N = 56, st = 5.4, R0 = N * st / 2, pos = [], dep = [], idx = [], at = new Int32Array((N + 1) * (N + 1)).fill(-1), wet = (i, j) => { const x = h.x - R0 + i * st, z = h.z - R0 + j * st; return level(x, z) - c.hgt(x, z); };
  const vid = (i, j) => { const k = j * (N + 1) + i; if (at[k] < 0) { const x = h.x - R0 + i * st, z = h.z - R0 + j * st, y = level(x, z); at[k] = pos.length / 3; pos.push(x, y, z); dep.push(Math.max(0, y - c.hgt(x, z)) * .8 + .12); } return at[k]; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + .5) * st - R0, z = (j + .5) * st - R0; if (Math.hypot(x, z) > R0 || Math.max(wet(i, j), wet(i + 1, j), wet(i, j + 1), wet(i + 1, j + 1)) < -.15 || level(h.x + x, h.z + z) < -.05) continue; const a = vid(i, j), b = vid(i + 1, j), q = vid(i, j + 1), d = vid(i + 1, j + 1); idx.push(a, q, b, b, q, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aDepth', new THREE.Float32BufferAttribute(dep, 1)); g.setIndex(idx); const m = waterMat(); m.uniforms.uDeep.value.set('#27474a'); m.uniforms.uShallow.value.set('#4f7f78'); m.uniforms.uFoam.value.set('#b8ccba');
  const w = new THREE.Mesh(g, m); w.renderOrder = 2; built.group.add(w); built.water = w; }

function build(c) { const f = F(), R0 = RUINS[f.line]; built = { cell: c, line: f.line, group: new THREE.Group(), solid: [], level: null, safe: safeZones() }; pools = []; gb = new GB(); T = gb.street = new Street(); const h = spot('halwick'), homes = vale(), safe = built.safe; rnd.seed(f.day * 7919 + f.sev * 31 + 7);
  let made = 0; const n = 10 + f.sev * 4, around = (r0, r1) => { const a = rnd.n() * Math.PI * 2, r = r0 + rnd.n() * (r1 - r0); return { x: h.x + Math.cos(a) * r, z: h.z + Math.sin(a) * r }; };
  const taken = [{ x: h.x + 4, z: h.z - 3, r: 1.4 }], kept = (x, z, r) => safe.some(s => Math.hypot(s.p.x - x, s.p.z - z) < Math.min(s.r, f.line === 'folly' ? 18.5 : 99) + r);
  const far = (r0, r1, r, least = r) => { if (made++ < 4) { r0 = 9; r1 = 26; } for (let i = 0; i < 40; i++, r = Math.max(least, r * .95)) { const q = around(r0, r1); if (kept(q.x, q.z, r) || taken.some(t => Math.hypot(t.x - q.x, t.z - q.z) < t.r + r + .8) || !open(c, q.x, q.z, r, homes)) continue; q.y = c.hgt(q.x, q.z); q.r = r; taken.push(q); return q; } return null; };
  if (!f.dark) { f.dark = 1; for (const q of c.lamps || []) if (landOf(q.x, q.z) === 'vale' && !safe.some(s => Math.hypot(s.p.x - q.x, s.p.z - q.z) < s.r)) S.world.lampsOut[q.id] = 1; }      // the street lamps have burned out; you can light one again
  if (R0.flood) built.level = c.hgt(h.x, h.z) + .42;
  LAND[f.line](c, n, homes, far);
  // the notes, and the last one tells what went the way it did
  const notes = [...R0.notes, ['A letter, never sent', R0.last || ['Somebody wrote this in the days after, meaning to send it to family over the hills.', ...(f.mods?.length ? f.mods.slice(0, 4) : ['None of it had to happen the way it did. I keep thinking that. None of it had to.'])]]];
  notes.forEach(([title, lines], i) => { let q = null; for (let k = 0; k < 14 && !q; k++) { const t = around(15 + i * 25, 30 + i * 30); if (open(c, t.x, t.z, .5, homes, .5) && !taken.some(o => Math.hypot(o.x - t.x, o.z - t.z) < o.r + 1)) q = t; } q = q || around(15 + i * 25, 30 + i * 30); let y = c.hgt(q.x, q.z);
    if (built.level != null && level(q.x, q.z) > y + .05) { gb.push(q.x, y - .02, q.z, rnd.n() * 6); P.crate(gb); gb.pop(); solid(c, { x: q.x, z: q.z, r: .5, low: true }); y += .8; }      // kept out of the water
    lay('r_note', q.x, y, q.z, rnd.n() * 6, 1.1, 0, 40); c.objs.push({ kind: 'touch', id: 'ruinnote' + i, verb: 'Read', x: q.x, y, z: q.z, r: 1.6, name: title, act: () => X.say?.(title, lines), ruin: 1 }); });
  // what was left behind, under the square
  { const q = { x: h.x + 4, z: h.z - 3 }, y = c.hgt(q.x, q.z); gb.push(q.x, y, q.z, .4); P.chest(gb); gb.pop();
    c.objs.push({ kind: 'container', x: q.x, y, z: q.z, r: 1.9, cid: 'ruin_cache', loot: 'chestGood', name: 'What Was Left Behind', lock: 3, items: [['gold', 600 + f.sev * 150], ['p_heal2', 4], ['gem_pearl', 3]], ruin: 1 }); }
  // the market: every stall is a wreck of itself, in its own colours
  built.stalls = []; for (const q of c.street?.list || []) { if (q.n !== 'stall') continue; const keep = [], was = q.at; for (const a of was) { if (landOf(a[0], a[1]) !== 'vale' || kept(a[0], a[1], 0)) { keep.push(a); continue; } gb.M.fromArray(a[2]); T.add('r_stall', { t: q.o?.t || [0xc86a5a] }, PLAIN.r_stall, [], gb.M, 60, 'fall', 160); gb.M.identity(); } if (keep.length < was.length) { built.stalls.push([q, was]); q.at = keep; } }
  for (const o of X.wreckTest?.BR || []) if (o.build?.model === 'stall' && landOf(o.x, o.z) === 'vale' && !kept(o.x, o.z, 0)) { o.ruin = 1; gb.push(o.x, c.hgt(o.x, o.z), o.z, o.yaw || 0); T.add('r_stall', { t: o.build.opts?.t || [0xb84a3a] }, PLAIN.r_stall, [], gb.M, 60, 'fall', 160); gb.pop(); }
  for (const b of homes) { if (safe.some(s => Math.hypot(s.p.x - b.x, s.p.z - b.z) < s.r)) continue; gb.push(b.x, b.y, b.z, b.yaw || 0); MARK[f.line](c, b, b.o?.doorX ?? 0); gb.pop(); }      // a safe place keeps its houses whole
  if (gb.P.length) built.group.add(gb.mesh(M.world)); built.street = T; T.raise({ group: built.group }, M.world); for (const q of T.list) q.own = T; if (c.street) c.street.list.push(...T.list); gb = T = null; c.group.add(built.group); }
function unbuild() { if (!built) return; const c = built.cell; c.group.remove(built.group); if (c.street && built.street) c.street.list = c.street.list.filter(q => q.own !== built.street); for (const q of built.street?.list || []) { q.near?.dispose(); q.far.dispose(); } built.water?.geometry.dispose(); for (const o of built.solid) o.off = true; for (const [q, was] of built.stalls || []) q.at = was; for (const o of X.wreckTest?.BR || []) if (o.ruin) { delete o.ruin; if (o.mesh) o.mesh.visible = !o.gone; }
  c.fires = c.fires.filter(f => !f.ruin); if (c.glows) c.glows = c.glows.filter(f => !f.ruin); c.emit = c.emit.filter(e => !e.ruin); c.objs = c.objs.filter(o => !o.ruin); built = null; pools = []; }
// nobody is left to light a hearth
X.coldHearth = e => !!built && !e.ruin && landOf(e.x, e.z) === 'vale';

// ---------- its master ----------
function bossTick() { const f = F(), R0 = RUINS[f.line], b = R0.boss, w = S.world.vfall; if (w.bossDown || X.sagaEase?.()) return; const p = G.player, s = spot(b.at); if (!s || Math.hypot(p.x - s.x, p.z - s.z) > 90) return;
  if (G.ents.some(e => e.ruinBoss && !e.dead)) return; const d = MOBS[b.mob]; if (!d) return; const e = Gm.spawnMob(b.mob, s.x + 3, s.z + 3, { r: 18 });
  const k = (f.mods || []).length ? f.tags.reduce((a, t) => a * (t.endsWith('-') ? .85 : 1.15), 1) : 1, L = 40 + f.sev * 5;
  e.ruin = 1; e.ruinBoss = 1; e.boss = true; e.lvl = Math.max(L, (S.lvl || 1) + 16); e.name = b.name; e.def = { ...d, n: b.name, dmg: Math.round(b.dmg * (.8 + f.sev * .1) * k), loot: [['gold', 1, 400], ['p_heal2', 1, 2]] }; e.hp = e.hpMax = Math.round(b.hp * (.8 + f.sev * .12) * k); e.scale = 1.6; if (e.model?.root) e.model.root.scale.setScalar(1.6);
  X.toast?.(`${b.name}.`, 'warn'); }
X.ruinBossDown = e => { if (!e?.ruinBoss) return; const w = S.world.vfall; w.bossDown = 1; R.journal(`${e.name} is dead. ${RUINS[w.fall.line].name} is quieter now. Not quiet.`); X.toast?.('The ruin goes quieter.', 'quest'); };

// ---------- every frame ----------
let tB = 0, embT = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const f = F(), c = G.cell; if (!f || !c || c.id !== 'vale') { if (built && (!f || c?.id !== 'vale')) unbuild(); return; }
  if (S.world.vfall.clean) { if (built) unbuild(); return; }      // it has been put back (quiet.js)
  if (!built || built.cell !== c || built.line !== f.line) { if (built) unbuild(); build(c); }
  const p = G.player; if (!p || X.playerLand?.() !== 'vale') return;
  tB -= dt; if (tB <= 0) { tB = 1; bossTick(); for (const e of G.ents) if (e.ruinBoss && e.dead && !S.world.vfall.bossDown) X.ruinBossDown(e); }
  for (const q of pools) if (Math.hypot(p.x - q.x, p.z - q.z) < q.r * .9 && p.grounded) { p.hurtT = (p.hurtT || 0) - dt; if (p.hurtT <= 0) { p.hurtT = .5; Cb.damage(null, p, 8, { el: 'fire' }); X.toast?.('The ground is fire.', 'warn', 'lava'); } }
  if (f.line === 'harron') { embT -= dt; if (embT <= 0) { embT = .25; V.burst(p.x + (Math.random() - .5) * 16, p.y + 4 + Math.random() * 4, p.z + (Math.random() - .5) * 16, [1, .5, .2], 2, .6); } }
  if (!f.seenSafe) for (const z of safeZones()) if (Math.hypot(z.p.x - p.x, z.p.z - p.z) < z.r) { f.seenSafe = 1; X.toast?.(z.why, 'quest'); } }; }
// the air of the ruin, laid over the hour's own light
X.afterEnv = (dt, c) => { const f = F(); if (!f || S.world.vfall.clean || !c?.outdoor || c.id !== 'vale' || X.playerLand?.() !== 'vale') return; const R0 = RUINS[f.line], k = S.world.vfall.closed ? .24 : S.world.vfall.bossDown ? .55 : .85;
  U.uFogCol.value.lerp(C(R0.fog), k); U.uSunCol.value.multiply(new THREE.Color(...R0.sun).lerp(new THREE.Color(1, 1, 1), 1 - k)); U.uShade.value.lerp(new THREE.Color(...R0.shade), k);
  SKY.uTop.value.lerp(C(R0.sky[0]), k); SKY.uMid.value.lerp(C(R0.sky[1]), k); SKY.uBot.value.lerp(C(R0.sky[2]), k); SKY.uStars.value *= 1 - k; for (const m of env.cmat || []) m.color.lerp(C(R0.sky[2]).lerp(C(R0.fog), .35), k * .85);
  U.uFogNear.value = Math.min(U.uFogNear.value, R0.near / k * .85); U.uFogFar.value = Math.min(U.uFogFar.value, R0.far / k * .85); };

X.ruinTest = { RUINS, safeZones, built: () => built, pools: () => pools };
