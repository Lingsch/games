// Wayfarer: what stands outside the houses (Build 7.1). Every land dresses its streets its own way, and most of it can
// be picked up: barrels and crates lift, carry, throw and break exactly like pots (and sometimes have something in them).
//   the Vale: barrels and crates by the shops, flower tubs, a bench
//   the Salt Coast: iron street lamps, barrels, crab-pot crates, bollards with coiled rope, net racks, benches
//   the Red Reach: hitching rails, water troughs, big clay jars, benches on the porch, wagon wheels, cactus in a pot
//   the Thornwild: offering bowls, lines of bright pennants, carved jaguar blocks, drums
//   the Cinderlands: crystal lamps, ore carts, anvils, chained posts, crates of ore
import { hash2, TAU } from './core.js';
import { GB } from './geo.js';
import { M } from './toon.js';
import { TILE } from './atlas.js';
import { put, propMesh, modelled } from './propart.js';
import { EXTRA, PH, BUILDINGS } from './places.js';
import { landOf } from './world.js';

const crate = () => { const hd = propMesh('g_crate', M.char); if (hd) return hd; const g = new GB(); g.box(.62, .62, .62, { p: [0, .31, 0], col: [0x7a5a36, 0xb08a52], tile: TILE.planks, uvS: 1.2 }); for (const s of [-1, 1]) { g.box(.66, .08, .08, { p: [0, .31 + s * .27, .3], col: 0x5a4028 }); g.box(.08, .66, .08, { p: [s * .29, .31, .3], col: 0x5a4028 }); } return g.mesh(M.char); };
const barrel = () => { const hd = propMesh('g_barrel', M.char); if (hd) return hd; const g = new GB(); g.lathe([[0, 0], [.26, 0], [.32, .25], [.32, .5], [.26, .78], [0, .78]], 10, { col: [0x6a4a2a, 0xa87a48] }); for (const y of [.14, .64]) g.cyl(.31, .31, .05, 10, { p: [0, y, 0], col: 0x3a3a44, open: true }); return g.mesh(M.char); };
const jar = () => { const hd = propMesh('g_jar', M.char); if (hd) return hd; const g = new GB(); g.lathe([[0, 0], [.2, 0], [.42, .3], [.44, .6], [.26, .9], [.3, 1.0], [0, .98]], 10, { col: [0xa85a34, 0xe09a5a] }); g.cyl(.445, .445, .06, 10, { p: [0, .5, 0], col: 0x3aa8a0, open: true }); return g.mesh(M.char); };
const bowl = () => { const hd = propMesh('g_bowl', M.char); if (hd) return hd; const g = new GB(); g.lathe([[0, 0], [.14, 0], [.3, .16], [.32, .22], [0, .2]], 9, { col: [0x8a9080, 0xc8d0b8] }); g.sph(.12, 6, 5, { p: [0, .26, 0], col: 0xe8b830 }); g.sph(.09, 6, 5, { p: [.12, .24, .05], col: 0xc8443a }); return g.mesh(M.char); };
const orebox = () => { const hd = propMesh('g_orebox', M.char); if (hd) return hd; const g = new GB(); g.box(.66, .5, .66, { p: [0, .25, 0], col: [0x24242a, 0x4a4a56] }); for (let i = 0; i < 5; i++) g.ico(.14, 0, { p: [(hash2(i, 1, 1) - .5) * .4, .56, (hash2(i, 2, 1) - .5) * .4], col: i % 2 ? 0xff7a1a : 0x8a6a4a, glow: i % 2 ? 2 : 0 }); return g.mesh(M.char); };
const bench = g => { if (put(g, 'g_bench')) return; g.box(1.6, .08, .42, { p: [0, .46, 0], col: [0x6a4a2a, 0xa87a48], tile: TILE.planks, uvS: 1 }); for (const s of [-1, 1]) g.box(.1, .46, .38, { p: [s * .68, .23, 0], col: 0x5a4028 }); g.box(1.6, .36, .06, { p: [0, .78, -.2], col: [0x6a4a2a, 0xa87a48] }); };
const KIT = {
  vale: [g => { g.cyl(.42, .34, .4, 8, { p: [0, .2, 0], col: [0x6a4a2a, 0xa87a48] }); for (let i = 0; i < 6; i++) g.sph(.13, 5, 4, { p: [Math.cos(i) * .22, .48, Math.sin(i) * .22], col: [0xe8504a, 0xffd040, 0xff8ab0][i % 3] }); }],
  north: [
    g => { g.cyl(.09, .12, 3.2, 6, { p: [0, 1.6, 0], col: 0x22262c }); g.box(.5, .06, .06, { p: [.25, 3.1, 0], col: 0x22262c }); g.cyl(.14, .14, .34, 6, { p: [.5, 2.86, 0], col: 0xfff0b0, glow: 2 }); g.cone(.2, .16, 6, { p: [.5, 3.1, 0], col: 0x4aa890 }); },
    g => { g.cyl(.2, .26, .7, 8, { p: [0, .35, 0], col: [0x2a2e36, 0x5a606a] }); g.cyl(.3, .3, .1, 8, { p: [0, .72, 0], col: 0x3a3e46 }); g.torus(.45, .08, 5, 12, { p: [.7, .08, .2], r: [Math.PI / 2, 0, 0], col: 0xc8b078 }); g.torus(.36, .08, 5, 12, { p: [.7, .2, .2], r: [Math.PI / 2, 0, 0], col: 0xb8a068 }); },
    g => { for (const s of [-1, 1]) g.cyl(.06, .06, 2.2, 5, { p: [s * 1.2, 1.1, 0], col: 0x6a4a2a }); g.box(2.5, .06, .06, { p: [0, 2.15, 0], col: 0x6a4a2a }); g.plane(2.3, 1.5, { p: [0, 1.35, 0], col: 0x7a8a78, tile: TILE.planks, uvS: 3, ds: 1, sway: .15 }); for (let i = 0; i < 4; i++) g.sph(.1, 5, 4, { p: [-.9 + i * .6, 2.05, .05], col: [0xc8443a, 0xf0f0e8][i % 2] }); },
  ],
  west: [
    g => { for (const s of [-1, 1]) g.cyl(.08, .09, 1.1, 6, { p: [s * 1.1, .55, 0], col: 0x6a4a2a }); g.cyl(.06, .06, 2.5, 6, { p: [0, 1.0, 0], r: [0, 0, Math.PI / 2], col: 0x8a6a3a }); },
    g => { g.box(1.8, .45, .6, { p: [0, .32, 0], col: [0x6a4a2a, 0x9a7a4a], tile: TILE.planks, uvS: 1 }); g.box(1.6, .04, .44, { p: [0, .52, 0], col: 0x4a8aa8 }); for (const s of [-1, 1]) g.box(.12, .2, .5, { p: [s * .7, .1, 0], col: 0x5a4028 }); },
    g => { g.torus(.55, .06, 5, 14, { p: [0, .62, 0], r: [0, 0, .25], col: 0x6a4a2a }); for (let i = 0; i < 6; i++) g.box(.05, 1.05, .05, { p: [0, .62, 0], r: [0, 0, .25 + i * Math.PI / 6], col: 0x7a5a36 }); g.cyl(.1, .1, .1, 6, { p: [0, .62, 0], r: [Math.PI / 2, 0, 0], col: 0x3a3a44 }); },
    g => { g.cyl(.3, .24, .4, 8, { p: [0, .2, 0], col: [0xa85a34, 0xe09a5a] }); g.cyl(.14, .16, .9, 7, { p: [0, .85, 0], col: [0x3a7a4a, 0x6ab86a] }); g.cyl(.09, .1, .4, 6, { p: [.2, .95, 0], r: [0, 0, -1], col: 0x4a8a5a }); },
  ],
  south: [
    g => { for (const s of [-1, 1]) g.cyl(.05, .06, 3, 5, { p: [s * 1.8, 1.5, 0], col: 0x5a4028 }); for (let i = 0; i < 7; i++) g.poly([[-1.5 + i * .5, 2.9 - Math.sin(i / 6 * Math.PI) * .3, 0], [-1.3 + i * .5, 2.9 - Math.sin(i / 6 * Math.PI) * .3, 0], [-1.4 + i * .5, 2.45 - Math.sin(i / 6 * Math.PI) * .3, 0]], { col: [0xe8b830, 0xc8443a, 0x2aa878, 0x5a6ac8][i % 4], ds: 1 }); },
    g => { g.box(.9, .8, 1.2, { p: [0, .4, 0], col: [0x7a8474, 0xb4bca4], tile: TILE.stone, uvS: .5 }); g.box(.7, .5, .5, { p: [0, .95, .45], col: [0x8a9484, 0xc4ccb4] }); for (const s of [-1, 1]) { g.cone(.12, .26, 4, { p: [s * .26, 1.3, .4], col: 0xb4bca4 }); g.ico(.07, 0, { p: [s * .18, 1.0, .72], col: 0xe8b830, glow: 1 }); } g.box(.4, .1, .06, { p: [0, .82, .72], col: 0x1a2018 }); },
    g => { g.cyl(.42, .34, .7, 9, { p: [0, .35, 0], col: [0x7a4a2a, 0xb87a48] }); g.cyl(.44, .44, .06, 9, { p: [0, .72, 0], col: 0xe8dcc0 }); for (let i = 0; i < 6; i++) g.box(.03, .7, .03, { p: [Math.cos(i) * .42, .35, Math.sin(i) * .42], col: 0xc8443a }); },
  ],
  east: [
    g => { g.cyl(.12, .2, 1.6, 6, { p: [0, .8, 0], col: [0x24242a, 0x4a4a56] }); g.ico(.3, 0, { p: [0, 1.9, 0], s: [.8, 1.5, .8], col: 0xff8a30, glow: 2 }); },
    g => { g.box(1.4, .6, .9, { p: [0, .6, 0], col: [0x3a3028, 0x6a5a4a] }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.cyl(.22, .22, .1, 8, { p: [sx * .5, .22, sz * .48], r: [Math.PI / 2, 0, 0], col: 0x24242a }); for (let i = 0; i < 6; i++) g.ico(.2, 0, { p: [(hash2(i, 3, 2) - .5) * 1, .98, (hash2(i, 4, 2) - .5) * .6], col: i % 3 ? 0x34343c : 0xff7a1a, glow: i % 3 ? 0 : 2 }); },
    g => { g.box(.5, .5, .4, { p: [0, .25, 0], col: [0x24242a, 0x44444e] }); g.box(.9, .22, .36, { p: [0, .62, 0], col: [0x3a3a44, 0x7a7a86] }); g.cone(.14, .34, 5, { p: [.6, .62, 0], r: [0, 0, -Math.PI / 2], col: 0x6a6a76 }); },
  ],
};
// Build 16.38: the modelled pieces, in the same order (props.js)
const MODEL = { vale: ['s_tub'], north: ['s_lampnorth', 's_bollard', 's_netrack'], west: ['s_hitch', 's_trough', 's_wheel', 's_cactus'], south: ['s_pennants', 's_jaguar', 's_drum'], east: ['s_lampeast', 's_orecart', 'anvil'] };
for (const k in MODEL) KIT[k] = KIT[k].map((f, i) => modelled(MODEL[k][i], f));
const CARRY = { vale: [crate, barrel], north: [barrel, crate], west: [jar, barrel], south: [bowl, jar], east: [orebox, crate] };
EXTRA.push(cell => {
  const { stat, pot, yOf, brk } = PH; let n = 0;
  for (const b of Object.values(BUILDINGS)) { const land = landOf(b.x, b.z), kit = KIT[land], sd = hash2(b.x * .31, b.z * .17, 9); if (!kit || !b.w) continue; const s = Math.sin(b.yaw), c = Math.cos(b.yaw), dxo = b.o?.doorX ?? 0;
    const at = (lx, lz) => ({ x: b.x + lx * c + (b.d / 2 + lz) * s, z: b.z - lx * s + (b.d / 2 + lz) * c }), okY = q => Math.abs(yOf(q.x, q.z) - b.y) < .7;
    const far = land === 'west' ? 2.9 : land === 'south' ? 1.9 : 1.0;
    // one or two pieces of street furniture
    { const q = at(-b.w / 2 - .7, far + .2); if (okY(q) && (land !== 'vale' || sd < .5)) { brk(kit[(sd * kit.length) | 0], q.x, q.z, b.yaw, .35, 'furn', { owner: b.owner, land }); n++; } }
    if (sd > .3 && kit.length > 1) { const q = at(b.w / 2 + 1.1, far + .6); if (okY(q)) { brk(kit[((sd * 7.3) % 1 * kit.length) | 0], q.x, q.z, b.yaw + (land === 'north' ? Math.PI / 2 : 0), .35, 'furn', { owner: b.owner, land }); n++; } }
    // a bench under the window, where there is room
    if (sd > .45 && b.w > 6.5 && Math.abs(-b.w * .5 + 1.6 - dxo) > 1.9) { const q = at(-b.w * .5 + 1.6, land === 'west' ? .9 : .55); if (okY(q)) { stat(bench, q.x, q.z, b.yaw, { hw: .8, hd: .24 }); const y = yOf(q.x, q.z); for (const k of [-.4, .4]) cell.objs.push({ kind: 'seat', x: q.x + c * k + s * .08, y, z: q.z - s * k + c * .08, yaw: b.yaw, r: 1.2, name: 'Bench' }); } }
    // things you can pick up: more of them by shops and inns
    const shop = ['store', 'inn', 'smithy', 'workshop'].includes(b.kind), m = shop ? 3 : sd > .5 ? 1 : 0, mk = CARRY[land];
    for (let i = 0; i < m; i++) { const lx = b.w / 2 - .6 - i * .75, q = at(lx, .5 + (i % 2) * .5); if (Math.abs(lx - dxo) < 1.4 || !okY(q)) continue; const f = mk[(i + ((sd * 5) | 0)) % mk.length]; pot(cell, q.x, q.z, { id: `dr_${b.key}_${i}`, owner: b.owner, make: f, big: f === jar || f === barrel }); n++; } }
  // a run of fence down one side of the house, each land's own kind
  const FENCE = {
    north: g => { for (let i = 0; i < 9; i++) g.box(.62 + (i % 3) * .1, .5 + (i % 2) * .16, .55, { p: [-2.6 + i * .65, .28 + (i % 2) * .06, (i % 3 - 1) * .05], r: [0, (i % 4) * .1, 0], col: [0x6a7078, 0xb4bac4] }); for (let i = 0; i < 5; i++) g.box(.5, .12, .6, { p: [-2.4 + i * 1.2, .68, 0], r: [0, 0, .5], col: 0x8a909a }); },
    west: g => { for (const x of [-2.6, 0, 2.6]) g.cyl(.09, .11, 1.25, 6, { p: [x, .62, 0], col: [0x6a4a2a, 0xa87a48] }); for (const y of [.5, .95]) g.cyl(.055, .055, 5.4, 5, { p: [0, y, 0], r: [0, 0, Math.PI / 2], col: 0x8a6a3a }); },
    south: g => { for (const x of [-2.6, 0, 2.6]) { g.box(.34, 1.1, .34, { p: [x, .55, 0], col: [0x7a8474, 0xb4bca4] }); g.box(.44, .14, .44, { p: [x, 1.15, 0], col: 0xb8402a }); } for (const x of [-1.3, 1.3]) { g.box(2.4, .05, .05, { p: [x, .85, 0], r: [0, 0, 0], col: 0xc8b078 }); for (let i = 0; i < 3; i++) g.box(.05, .26, .05, { p: [x - .7 + i * .7, .7, 0], col: [0xe8b830, 0xc8443a, 0x2aa878][i] }); } },
    east: g => { for (const x of [-2.6, 0, 2.6]) { g.cyl(.14, .18, 1.1, 6, { p: [x, .55, 0], col: [0x24242a, 0x4a4a56] }); g.ico(.12, 0, { p: [x, 1.2, 0], col: 0xff7a1a, glow: 2 }); } for (const x of [-1.3, 1.3]) for (let i = 0; i < 6; i++) g.torus(.09, .025, 4, 6, { p: [x - 1 + i * .4, .8 - Math.sin(i / 5 * Math.PI) * .18, 0], r: [i % 2 ? Math.PI / 2 : 0, 0, 0], col: 0x5a5a62 }); },
  };
  for (const k in FENCE) FENCE[k] = modelled('f_' + k, FENCE[k]);
  const others = Object.values(BUILDINGS);
  for (const b of others) { const land = landOf(b.x, b.z), fn = FENCE[land]; if (!fn || !b.w || hash2(b.x * .7, b.z * .3, 4) < .35) continue; const s = Math.sin(b.yaw), c = Math.cos(b.yaw), side = hash2(b.x, b.z, 6) < .5 ? 1 : -1, lx = side * (b.w / 2 + 2.4), x = b.x + lx * c, z = b.z - lx * s;
    if (Math.abs(yOf(x, z) - b.y) > .6 || others.some(o => o !== b && Math.hypot(o.x - x, o.z - z) < Math.max(o.w, o.d) / 2 + 1.5)) continue; brk(fn, x, z, b.yaw + Math.PI / 2, { hw: 2.8, hd: .25 }, 'fence', { owner: b.owner, land }); n++; }
  // the Cinderlands have few houses, so their places are dressed by hand
  { const E = [[-1400, -1000, 9, 20, 6, 3.9], [-1720, -980, 6, 7, 0, 0], [-1330, -560, 6, 9, 0, 0]];
    for (const [cx, cz, m, r0, dr, off] of E) for (let i = 0; i < m; i++) { const a = i / m * TAU, r = r0 + (i % 3) * dr, hx = cx + Math.cos(a) * r, hz = cz + Math.sin(a) * r, fx = Math.sin(a), fz = Math.cos(a), px = hx + fx * (off + .4) + fz * 1.9, pz = hz + fz * (off + .4) - fx * 1.9;
      if (Math.abs(yOf(px, pz) - yOf(cx, cz)) > 1.2) continue; if (i % 2) { pot(cell, px, pz, { id: `dr_east_${cx}_${i}`, make: i % 4 === 1 ? orebox : crate, big: false }); n++; } else { brk(KIT.east[i % KIT.east.length], hx + fx * (off + .6) - fz * 2.1, hz + fz * (off + .6) + fx * 2.1, a, .35, 'furn', { land: 'east' }); n++; } } }
  // one heavy crate by every smithy, workshop and store: too heavy to lift, but it slides if you lean on it
  cell.heavy = cell.heavy || [];
  for (const b of others) { if (!['smithy', 'workshop', 'store'].includes(b.kind)) continue; const s = Math.sin(b.yaw), c = Math.cos(b.yaw), lx = -b.w / 2 - 3.4, x = b.x + lx * c + (b.d / 2 + 3.6) * s, z = b.z - lx * s + (b.d / 2 + 3.6) * c; if (Math.abs(yOf(x, z) - b.y) > .6 || others.some(o => o !== b && Math.hypot(o.x - x, o.z - z) < Math.max(o.w, o.d) / 2 + 2)) continue; cell.heavy.push({ id: 'hv_' + b.key, x, z, x0: x, z0: z, yaw: b.yaw }); n++; }
  cell.dressed = n;
});
export const heavyMesh = () => { const hd = propMesh('g_heavy', M.char); if (hd) return hd; const g = new GB(); g.box(1.25, 1.25, 1.25, { p: [0, .625, 0], col: [0x6a4a2a, 0xa07a46], tile: TILE.planks, uvS: .8 }); for (const y of [.12, 1.13]) g.box(1.31, .12, 1.31, { p: [0, y, 0], col: [0x3a3a44, 0x6a6a76] }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(.14, 1.25, .14, { p: [sx * .6, .625, sz * .6], col: 0x4a4a54 }); g.box(.5, .3, .04, { p: [0, .7, .64], col: 0xe8dcc0 }); return g.mesh(M.char); };
export const stoolMesh = () => { const hd = propMesh('stool', M.char); if (hd) return hd; const g = new GB(); g.cyl(.24, .24, .06, 9, { p: [0, .44, 0], col: [0x7a5a36, 0xb08a52] }); for (let i = 0; i < 3; i++) g.cyl(.03, .04, .44, 5, { p: [Math.cos(i * 2.1) * .16, .22, Math.sin(i * 2.1) * .16], col: 0x5a4028 }); return g.mesh(M.char); };
export const jugMesh = () => { const hd = propMesh('g_jug', M.char); if (hd) return hd; const g = new GB(); g.lathe([[0, 0], [.1, 0], [.17, .12], [.16, .26], [.08, .36], [.1, .42], [0, .41]], 8, { col: [0x6a7a8a, 0xb4c4d4] }); g.torus(.08, .02, 4, 8, { p: [.17, .26, 0], col: 0x8a9aaa }); return g.mesh(M.char); };
export const crateMesh = crate;
