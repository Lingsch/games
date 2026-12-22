// Wayfarer: the west, part one (Build 5.9). The Red Reach: canyon land beyond the Vale's west wall, reached only from
// underneath. Under Gharro's Folly is the War Shaft, an old squared shaft from the summoner wars; at its foot a tunnel
// runs west under the wall to the Undercity, a buried fortress-town where dead machines still walk; its lift comes up
// at the Lift-Head in the Reach. Up there: Dustwell, Ironwater (the Combine's town, with sheriffs), Deepcut (the
// Combine's mine, chained shut), the Red Mesa gang's camp, the Hollowfolk's caves, and the crater where something fell.
// The story here is west1 to west4 (the way in); the factions and the thing under the ground come next.
import { great } from './propart.js';
import { G, S, X, on, dayOf, hourOf, TAU, hash2 } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { EXTRA, PH } from './places.js';
import { flat, CRATER } from './world.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';
import { dungeon, enterDungeon } from './seadungeons.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const say = (title, lines, foot) => { const k = card({ title, cls: 'sm', body: lines.map(l => `<p class="say">${l}</p>`).join(''), foot: foot || '<button data-a="close">Go on</button>' }); bind(k, {}); open(k, { name: 'west' }); return k; };

// ---------- the places up top ----------
function build(cell) {
  const { building, stat, container, lamp, pot, P, TILE, DARKW, WOOD, yOf, GB, M } = PH;
  const S4 = (x, z) => yOf(x, z), sp = (k, x, z) => { cell.spots[k] = { x, z }; };
  const wsObj = (id, name, x, z) => { stat(P.waystone, x, z, 0, 1.3); cell.objs.push({ kind: 'waystone', x, y: S4(x, z), z, r: 2.6, name, id }); };
  const g = cell.gb, at = (x, z, yaw, fn, dy = 0) => { g.push(x, S4(x, z) + dy, z, yaw); fn(g); g.pop(); };
  // a structure: its model from art/props/west.bin near by, the plain shape after it from afar
  const big = (n, x, z, yaw, R, was, o = null, s = 1, file = 'west') => { g.push(x, S4(x, z), z, yaw, s); great(g, n, was, file, R, o); g.pop(); };
  const headframe = (x, z, yaw, H = 9) => big('x_headframe', x, z, yaw, 150, g2 => { for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) g2.cyl(.18, .22, H, 6, { p: [a * (1 - .15), H / 2, b * (1 - .15)], r: [b * .02, 0, -a * .02], col: [0x5a3c26, 0x8a6a48], tile: TILE.bark, uvS: .6 });
    g2.box(4.6, .3, .3, { p: [0, H, -1.7], col: WOOD }); g2.box(4.6, .3, .3, { p: [0, H, 1.7], col: WOOD }); g2.box(.3, .3, 4.2, { p: [0, H + .2, 0], col: WOOD });
    g2.torus(1.3, .12, 6, 16, { p: [0, H + 1.3, 0], col: 0x4a4a52 }); for (let i = 0; i < 4; i++) g2.box(2.5, .08, .08, { p: [0, H + 1.3, 0], r: [0, 0, i * Math.PI / 4], col: 0x4a4a52 });
    g2.box(4.4, .25, 4.4, { p: [0, .12, 0], col: [0x6a4a2a, 0x9a7a4a], tile: TILE.planks, uvS: .5 }); g2.cyl(.03, .03, H, 4, { p: [0, H / 2 + .3, 0], col: 0x2a2a2a }); }, H > 11 ? { y: [3.6, 6.4, 2] } : null);
  // the Folly: a hatch at the tower's foot
  { const f = flat('folly'), x = f.x - 4, z = f.z + 7; big('x_hatch', x, z, .2, 40, g2 => { g2.box(1.8, .14, 1.8, { p: [0, .07, 0], col: [0x4a3020, 0x7a5434], tile: TILE.planks, uvS: .6 }); g2.torus(.18, .04, 5, 10, { p: [0, .16, .4], r: [Math.PI / 2, 0, 0], col: 0x3a3a44 }); });
    cell.objs.push({ kind: 'touch', id: 'follyhatch', x, y: S4(x, z), z, r: 2, name: 'A Hatch at the Foot of the Folly', verb: 'Open', act: () => X.follyHatch?.() }); sp('follyhatch', x, z + 2.5); }
  // the Lift-Head
  { const f = flat('lifthead'), x0 = f.x, z0 = f.z; headframe(x0, z0, 0, 10); cell.col.add({ x: x0, z: z0, hw: 2.4, hd: 2.4, yaw: 0, low: true });
    cell.objs.push({ kind: 'touch', id: 'liftdown', x: x0, y: S4(x0, z0) + .25, z: z0 + 2.6, r: 2.4, name: 'The Lift', verb: 'Ride down', act: () => X.liftDown?.() });
    wsObj('lifthead', 'Lift-Head Waystone', x0 + 6, z0 + 5); stat(P.campfire, x0 - 6, z0 + 7, 0, .6); cell.fires.push({ x: x0 - 6, y: f.y + .5, z: z0 + 7 }); for (const [dx, dz] of [[-9, 2], [8, -6]]) stat(g2 => P.tent(g2, 0x8a5a3a, 1), x0 + dx, z0 + dz, hash2(dx, dz, 2) * 3, 2);
    sp('lifthead', x0, z0 + 6); }
  // Dustwell
  { const f = flat('dustwell'), x0 = f.x, z0 = f.z; stat(P.well, x0, z0, 0, 1.3); cell.objs.push({ kind: 'well', x: x0, y: f.y, z: z0, r: 2.4, name: 'The Dust Well' });
    building('dwA', 'A Shack', x0 - 10, z0 - 6, Math.PI / 2, { style: 'log', roof: 0x8a6a48, wall: 0xd8b888, h: 2.4, w: 5, d: 4.5, owner: 'nobody', lock: 1 }); building('dwB', 'Dustwell Stage Post', x0 + 10, z0 - 4, -Math.PI / 2, { style: 'log', roof: 0x6a4a3a, wall: 0xe0c098, h: 2.6, w: 6, d: 5, owner: 'nobody', lock: 0 });
    for (const [k, dx, dz] of [['barrel', 4, 6], ['crate', 6, 6], ['barrel', -5, 8]]) container(k, k, x0 + dx, z0 + dz, 0, { owner: 'nobody' }); sp('dustwell', x0, z0 + 6); }
  // Ironwater: the Combine's town
  { const f = flat('ironwater'), cx = f.x, cz = f.z, W = { style: 'log', roof: 0x6a4a3a, wall: 0xd8b888 };
    const T = [
      ['iwsheriff', "The Sheriff's Office", cx - 14, cz - 16, 0, { ...W, w: 8, d: 7, style: 'stone', roof: 0x4a3a2a, sign: 0x5a4a3a, kind: 'watch', owner: 'vantry' }],
      ['iwsaloon', 'The Dry Well', cx + 14, cz - 17, 0, { ...W, w: 11, d: 9, floors: 2, roof: 0xb8623e, sign: 0xd9a441, kind: 'inn', owner: 'dora', gable: true, hours: [6, 26] }],
      ['iwstore', "Morrow's General", cx - 14, cz + 16, Math.PI, { ...W, w: 9, d: 7, roof: 0x5a6a48, sign: 0x3f8f52, kind: 'store', owner: 'hix', hours: [8, 19] }],
      ['iwsmith', 'Coldiron Smithy', cx + 14, cz + 16, Math.PI, { ...W, w: 8, d: 7, style: 'stone', roof: 0x4a4a52, sign: 0x5a5a68, kind: 'smithy', owner: 'brann', hours: [7, 20] }],
      ['iwcombine', 'The Combine Office', cx, cz - 34, 0, { w: 12, d: 9, floors: 2, style: 'stone', wall: 0xe0d0b0, roof: 0x2a2a3a, sign: 0x2a2a3a, owner: 'crane', lock: 3, tower: true, gable: true }],
      ['iwhouseA', 'A Boarding House', cx - 34, cz + 6, Math.PI / 2, { ...W, w: 8, d: 6, owner: 'nobody', lock: 1 }], ['iwhouseB', 'A Miner\'s House', cx + 34, cz + 4, -Math.PI / 2, { ...W, w: 6, d: 5, owner: 'nobody', lock: 1 }],
    ];
    for (const [k, n, x, z, yaw, o] of T) building(k, n, x, z, yaw, o);
    for (const [k, , x, z, yaw, o] of T) { if (!/sheriff|saloon|store|smith/.test(k)) continue; const h = (o.h || 3) * (o.floors || 1), w = o.w, d = o.d, wc = o.wall || 0xd8b888;
      at(x, z, yaw, g2 => { const H = h + d * .5 + .9, fz = d / 2 + .14;
        g2.box(w + .3, H - h + .4, .22, { p: [0, h + (H - h) / 2 - .1, fz], col: [PH.shade(wc, .82), wc], tile: TILE.planks, uvS: .5 }); for (const s of [-1, 1]) g2.box(.55, .5, .26, { p: [s * (w / 2 - .12), H + .15, fz], col: PH.shade(wc, .7) }); g2.box(w * .46, .55, .26, { p: [0, H + .3, fz], col: PH.shade(wc, .7) });
        g2.box(w * .66, .75, .06, { p: [0, h + .95, fz + .14], col: o.sign || 0x6a4a2a });
        g2.box(w + 1, .16, 2.4, { p: [0, .1, d / 2 + 1.2], col: [0x6a4a2a, 0x9a7a4a], tile: TILE.planks, uvS: .5 });
        for (const s of [-1, 1]) g2.cyl(.08, .09, 2.7, 6, { p: [s * (w / 2 + .3), 1.45, d / 2 + 2.3], col: DARKW }); g2.box(w + 1.2, .1, 2.7, { p: [0, 2.9, d / 2 + 1.25], r: [-.12, 0, 0], col: [0x5a3a22, 0x8a6a48], tile: TILE.planks, uvS: .5 });
        if (/saloon/.test(k)) for (const s of [-1, 1]) g2.box(.6, .75, .05, { p: [s * .32, 1.25, d / 2 + .22], r: [0, s * .35, 0], col: [0x8a6a48, 0xb08a5a] }); }); }
    // the water tower: four legs, a barrel of a tank, and a pipe
    big('x_tank', cx + 30, cz - 26, .3, 150, g2 => { for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) g2.cyl(.14, .18, 7, 6, { p: [a, 3.5, b], col: [0x5a3c26, 0x8a6a48] }); g2.cyl(2.4, 2.4, 3.2, 14, { p: [0, 8.6, 0], col: [0x7a5a3a, 0xb08a5a], tile: TILE.planks, uvS: .5 }); g2.cone(2.6, 1.4, 14, { p: [0, 10.9, 0], col: [0x4a3a2a, 0x6a5a48] }); for (const y of [7.4, 9.8]) g2.torus(2.42, .06, 4, 16, { p: [0, y, 0], r: [Math.PI / 2, 0, 0], col: 0x3a3a44 }); });
    cell.col.add({ x: cx + 30, z: cz - 26, hw: 1.9, hd: 1.9, yaw: .3 });
    for (const [dx, dz, r] of [[-6, -8, 0], [6, 8, Math.PI]]) big('s_hitch', cx + dx, cz + dz, r, 40, g2 => { for (const s of [-1.3, 1.3]) g2.cyl(.07, .08, 1.1, 5, { p: [s, .55, 0], col: DARKW }); g2.cyl(.06, .06, 2.8, 5, { p: [0, 1.05, 0], r: [0, 0, Math.PI / 2], col: DARKW }); }, null, 1, null);
    for (const [x, z] of [[-24, 0], [24, 0], [0, 20], [0, -22], [-40, -10], [40, -10]]) lamp(cx + x, cz + z, Math.atan2(-x, -z));
    for (const [k, dx, dz] of [['barrel', 20, -8], ['barrel', 21, -7], ['crate', -21, -9], ['crate', -22, 9], ['sack', 19, 9]]) container(k, k, cx + dx, cz + dz, hash2(dx, dz, 3) * 3, { owner: 'crane' });
    for (const [x, z, big] of [[-8, 10], [9, -10, 1], [-26, -24]]) pot(cell, cx + x, cz + z, { big, owner: 'town' });
    wsObj('ironwater', 'Ironwater Waystone', cx - 4, cz + 4); stat(P.board, cx + 6, cz - 6, 0, { hw: 1, hd: .2 }); cell.objs.push({ kind: 'board', x: cx + 6, y: f.y, z: cz - 5.2, r: 2.2, name: 'Combine Notices' });
    sp('ironwater', cx, cz); }
  // Deepcut: the Combine's mine, chained
  { const f = flat('deepcut'), x0 = f.x, z0 = f.z; headframe(x0, z0 - 6, .2, 12); cell.col.add({ x: x0, z: z0 - 6, hw: 2.4, hd: 2.4, yaw: .2 });
    { const c = Math.cos(.2), s = Math.sin(.2); cell.col.add({ x: x0, z: z0 + 2, hw: 2.5, hd: .4, yaw: .2 }); for (const [u, v, r] of [[-3.3, -.2, 1.15], [3.4, -.2, 1.25]]) cell.col.add({ x: x0 + u * c + v * s, z: z0 + 2 - u * s + v * c, r }); }      // it is shut, and there is rock either side
    big('x_minegate', x0, z0 + 2, .2, 90, g2 => { g2.box(4, 3.2, .3, { p: [0, 1.6, 0], col: [0x3a3a44, 0x5a5a68] }); for (let i = 0; i < 5; i++) g2.box(.08, 3.2, .1, { p: [-1.6 + i * .8, 1.6, .2], col: 0x2a2a30 }); g2.torus(.3, .06, 5, 10, { p: [0, 1.6, .3], col: 0x7a7a82 }); });
    cell.objs.push({ kind: 'touch', id: 'deepcutgate', x: x0, y: f.y, z: z0 + 3.6, r: 2.2, name: 'The Deepcut Gate', verb: 'Look', act: () => X.deepcutGate?.() || X.toast?.('Chained, padlocked, and painted: COMBINE PROPERTY. Something below hums, low enough to feel in your teeth.') });
    for (const [dx, dz] of [[6, 4], [8, 6]]) big('s_orecart', x0 + dx, z0 + dz, .4 + Math.PI / 2, 50, g2 => { g2.push(0, 0, 0, -Math.PI / 2); g2.box(1.4, .8, 2, { p: [0, .7, 0], col: [0x4a4a52, 0x7a7a82] }); for (const s of [-1, 1]) for (const t of [-1, 1]) g2.cyl(.25, .25, .1, 8, { p: [s * .72, .25, t * .7], r: [0, 0, Math.PI / 2], col: 0x2a2a30 }); g2.ico(.5, 0, { p: [0, 1.2, 0], col: [0x5a7a8a, 0x9ae0e8], glow: .3 }); g2.pop(); }, null, 1, null);
    sp('deepcut', x0, z0 + 8); }
  // Red Mesa: the gang's camp in the lee of the red rock
  { const f = flat('redmesa'), x0 = f.x, z0 = f.z, n = 22;
    for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.abs(a - Math.PI * 1.5) < .35) continue; const x = x0 + Math.cos(a) * 20, z = z0 + Math.sin(a) * 20; if (Math.hypot(x - x0 - 4, z - z0 - 19) < 3.4) continue; /* the way on stands there */ big('x_stake', x, z, Math.PI / 2 - a, 60, g2 => { g2.cyl(.22, .26, 3.4, 6, { p: [0, 1.5, 0], col: [0x6a4a2a, 0x9a7a4a], tile: TILE.bark, uvS: .6 }); g2.cone(.24, .5, 6, { p: [0, 3.4, 0], col: 0x6a4a2a }); }); cell.col.add({ x, z, r: .5 }); }
    stat(P.campfire, x0, z0, 0, .6); cell.fires.push({ x: x0, y: f.y + .5, z: z0 }); for (const [dx, dz] of [[-13, -6], [12, -10], [-12, 9], [13, 6], [0, -12]]) stat(g2 => P.tent(g2, 0x7a2a1a, 1), x0 + dx, z0 + dz, hash2(dx, dz, 2) * 3, 2);
    big('x_flag', x0 + 3, z0 + 12, 0, 80, g2 => { g2.cyl(.07, .08, 6, 5, { p: [0, 3, 0], col: DARKW }); g2.box(1.6, 1, .05, { p: [.8, 5.4, 0], col: 0xb83a2a, sway: .3 }); });
    for (const [k, dx, dz] of [['crate', 4, -3], ['barrel', 5, -2], ['crate', -4, 3], ['chest', -12, 0]]) container(k, k === 'chest' ? 'chestGood' : k, x0 + dx, z0 + dz, 0, { owner: 'ruby', lock: k === 'chest' ? 3 : 0 });
    sp('redmesa', x0, z0 + 10); }
  // the Hollow: the outcasts' cave-homes
  { const f = flat('hollow'), x0 = f.x, z0 = f.z;
    for (const [dx, dz, s, r] of [[-10, -12, 1.2, .3], [6, -14, 1, -.2], [16, -4, .9, -.9]]) { const AWN = dx < 0 ? 0xbc6242 : dx === 6 ? 0xdba458 : 0x397875; big('x_cave', x0 + dx, z0 + dz, r, 110, g2 => { g2.ico(1, 2, { p: [0, 1.6, 0], s: [5, 3.6, 4], flat: 1, col: [0x9a4e34, 0xd08a56], tile: TILE.rock, uvS: .4 }); g2.sph(1, 10, 6, { p: [0, .9, 3.2], s: [1.3, 1.6, .5], col: 0x120a08 }); for(const side of [-1,1]) g2.box(.18,2.7,.22,{p:[side*1.45,1.35,3.5],col:DARKW});
      g2.box(3.35,.2,1.15,{p:[0,2.64,3.48],r:[.16,0,0],col:AWN}); }, { t: [AWN] }, s); cell.col.add({ x: x0 + dx, z: z0 + dz, r: 3.6 * s }); }
    stat(P.campfire, x0, z0 + 2, 0, .6); cell.fires.push({ x: x0, y: f.y + .5, z: z0 + 2 }); for (const [dx, dz] of [[-12, 5], [10, 11]]) stat(g2 => P.tent(g2, 0x8a6a48, 1), x0 + dx, z0 + dz, hash2(dx, dz, 2) * 3, 2);
    for (const [dx, dz] of [[-4, 10], [3, 11]]) big('x_hides', x0 + dx, z0 + dz, 0, 45, g2 => { for (const s of [-1, 1]) g2.cyl(.05, .05, 1.8, 4, { p: [s * .8, .9, 0], col: DARKW }); g2.cyl(.03, .03, 1.7, 4, { p: [0, 1.7, 0], r: [0, 0, Math.PI / 2], col: DARKW }); for (let i = 0; i < 4; i++) g2.box(.3, .5, .04, { p: [-.6 + i * .4, 1.4, 0], col: 0xb8623e, sway: .2 }); });
    wsObj('hollow', 'The Hollow Waystone', x0 + 5, z0 + 4); sp('hollow', x0, z0 + 6); }
  // the crater, and what is in it
  { const x0 = CRATER.x, z0 = CRATER.z, y = 2.2;
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3, r = 6 + (i % 3) * 4; g.push(x0 + Math.cos(a) * r, y - 2, z0 + Math.sin(a) * r, a, (7 + i % 2 * 2) / 7, 0, .2 + (i % 3) * .12); great(g, 'x_rib', gm => { gm.torus(7, .55, 6, 18, { p: [0, 0, 0], col: [0x2a2a34, 0x6a7080] }); gm.torus(7, .12, 4, 18, { p: [0, 0, .5], col: 0x7affc8, glow: 3 }); }, 'west', 140); g.pop(); }
    for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 3 + (i % 5) * 3.4; g.push(x0 + Math.cos(a) * r, y, z0 + Math.sin(a) * r, a, .85 + (i % 4) * .14); great(g, 'x_shard', gm => { for (let k = 0; k < 4; k++) gm.cone(.18, .9 + k * .3, 5, { p: [Math.sin(k * 1.7) * .3, .4 + k * .12, Math.cos(k * 1.7) * .3], r: [Math.sin(k) * .3, 0, Math.cos(k) * .3], col: [0x5ab0c0, 0xb8f4ff], glow: 3 }); }, 'west', 60); g.pop(); }
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3, r = 6 + (i % 3) * 4; cell.col.add({ x: x0 + Math.cos(a) * r, z: z0 + Math.sin(a) * r, r: 1.2 }); }
    cell.objs.push({ kind: 'touch', id: 'starwreck', x: x0 + 2, y, z: z0 + 4, r: 3, name: 'Something That Fell', verb: 'Touch', act: () => X.starWreck?.() }); cell.fires.push({ x: x0, y: y + 2, z: z0, c: [.4, 1, .85] }); sp('crater', x0, z0 + 16); }
}
EXTRA.push(build);

// ---------- underneath: the War Shaft and the Undercity ----------
const UC = ['#################', '#L..#.....#....g#', '#...#.###.#.##..#', '#.w.....#...#r..#', '#...###.#.#.#...#', '##.##.....#.###.#', '#r....###.#...#.#', '#.##..#Q#.###.#.#', '#.g#..#.#.....r.#', '#..#..........###', '#r...###W###....#', '#....#.....#..g.#', '#.E..#..B..#....#', '#################'];
const ucAt = ch => { for (let j = 0; j < UC.length; j++) { const i = UC[j].indexOf(ch); if (i >= 0) return { x: (i - UC[0].length / 2) * 4 + 2, z: (j - UC.length / 2) * 4 + 2 }; } };
export const LIFT = ucAt('L');
const B0 = X.buildCell;
const BUILD = {
  warshaft: () => { const f = spot('follyhatch');
    return dungeon('warshaft', 'The War Shaft', ['#############', '#U....#....s#', '#.###.#.##..#', '#.#s....#...#', '#.#.###.#.#.#', '#...#c..#n#.#', '###.#####.#.#', '#s........#.#', '#.#######...#', '#n....E.....#', '#############'], 'stone', { x: f.x, z: f.z, yaw: 0 },
      (c, ch, x, z, { gb, sconce }) => {
        if (ch === 's') c.mobs.push({ mob: 'skeleton', x, z }, { mob: 'spider', x: x + 1.5, z: z + 1 });
        if (ch === 'c') PH.container('chest', 'chest', x, z, 0, { cell: c, y: 0, lock: 2, items: [['gold', 30], ['p_heal', 2]] });
        if (ch === 'n') { gb.box(.6, .9, .4, { p: [x, .45, z - 1.4], col: [0x5a4a3a, 0x8a6a48] }); c.objs.push({ kind: 'touch', id: 'shaftnote' + x, x, y: 0, z: z - 1, r: 1.8, name: 'Scratched in the Wall', verb: 'Read', act: () => X.shaftNote?.(x) }); }
        if (ch === 'U') { gb.box(3.6, 3.4, .3, { p: [x, 1.7, z - 1.9], col: [0x2a2a30, 0x4a4a52] }); gb.plane(2.4, 2.8, { p: [x, 1.4, z - 1.7], col: 0x050608 }); c.objs.push({ kind: 'touch', id: 'tunnelwest', x, y: 0, z: z - 1, r: 2.2, name: 'The Tunnel West', verb: 'Go', act: () => X.tunnelWest?.() }); }
      }); },
  undercity: () => { const f = spot('follyhatch');
    return dungeon('undercity', 'The Undercity', UC, 'dead', { x: f.x, z: f.z, yaw: 0 }, (c, ch, x, z, { gb }) => {
      if (ch === 'r') c.mobs.push({ mob: 'rustwalker', x, z }, { mob: 'skeleton', x: x + 1.5, z: z + 1 });
      if (ch === 'B') c.mobs.push({ mob: 'enginewarden', x, z });
      if (ch === 'W') { gb.box(4, 3.6, .3, { p: [x, 1.8, z], col: [0x3a3a44, 0x6a6a78] }); gb.plane(2, 2.8, { p: [x, 1.4, z + .17], col: 0x0a0a0c }); }
      if (ch === 'g') { gb.push(x, 0, z - 1.2); gb.torus(1, .2, 6, 14, { p: [0, 1.4, 0], col: [0x6a5a4a, 0xa88a5a] }); for (let i = 0; i < 8; i++) gb.box(.3, .3, .3, { p: [Math.cos(i * .785) * 1.2, 1.4 + Math.sin(i * .785) * 1.2, 0], col: 0x6a5a4a }); gb.pop();
        c.objs.push({ kind: 'touch', id: 'gear' + x + '_' + z, x, y: 0, z: z - .3, r: 2, name: 'A Great Gear-Wheel', verb: 'Turn', act: o => X.turnGear?.(o) }); }
      if (ch === 'L') { gb.push(x, 0, z); for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) gb.cyl(.14, .16, 4.4, 6, { p: [a, 2.2, b], col: [0x4a3a2a, 0x7a5a3a] }); gb.box(3.4, .2, 3.4, { p: [0, .1, 0], col: [0x5a4a3a, 0x8a6a48], tile: TILE_P(), uvS: .5 }); gb.cyl(.03, .03, 4.4, 4, { p: [0, 2.4, 0], col: 0x2a2a2a }); gb.pop();
        c.objs.push({ kind: 'touch', id: 'liftup', x, y: .2, z: z + 1.8, r: 2.4, name: 'The Lift', verb: 'Ride up', act: () => X.liftUp?.() }); c.fires.push({ x, y: 3, z, c: [1, .8, .5] }); }
      if (ch === 'w') gb.box(1.8, .9, 1.2, { p: [x, .45, z], col: [0x4a4a52, 0x7a7a82] });
    }); },
};
const TILE_P = () => PH.TILE.planks;
X.buildCell = id => BUILD[id]?.() || B0?.(id) || null;

// ---------- the way in (west1 to west4) ----------
QD.west1 = { name: 'What Is Under the Hill', mark: s => s === 10 ? spot('follyhatch') : null, stages: {
  10: 'Under Gharro\'s Folly is a squared shaft, older than the tower and deeper than Osric\'s plumb line. There is a hatch at the tower\'s foot.',
  20: 'The War Shaft goes down a long way. At the bottom a tunnel runs west, under the Vale\'s wall.', 100: 'The tunnel under the Folly comes out in a buried city.' } };
QD.west2 = { name: 'The Undercity', mark: () => null, stages: {
  10: 'A fortress-town of the summoner wars lies buried under the Vale\'s west wall. Dead machines walk it. Its ghost quartermaster, Ell, says the lift to the surface needs its three gear-wheels turned, and the Engine-Warden stopped.',
  20: 'The Engine-Warden is stopped. The gear-wheels still need turning.', 30: 'The gear-wheels are turned. The Engine-Warden still walks the lower hall.', 100: 'The lift in the Undercity works again.' } };
QD.west3 = { name: 'Up the Lift', mark: () => null, stages: { 10: 'The lift goes up. Ell does not know where to. Nobody has ridden it in a hundred years.', 100: 'The lift came up in a land of red canyons, beyond the Vale\'s west wall.' } };
QD.west4 = { name: 'Two Badges and a Feather', mark: s => s === 10 ? spot('lifthead') : s === 20 ? spot('ironwater') : s === 30 ? spot('hollow') : null, stages: {
  10: 'Two people were waiting at the top of the lift: a Combine deputy with a badge, and a Hollowfolk scout with a feather in her hair. Each wants me to go with them.',
  20: 'I went with Deputy Pask to Ironwater, the Combine\'s town, to see the Sheriff.', 30: 'I went with Ketta to the Hollow, where the Hollowfolk live, to see Mother Ash.', 100: 'I have met the people who run the Red Reach, or think they do.' } };
// the hatch
X.follyHatch = () => {
  const watched = flag('follyEnd') === 'watch';
  if (watched && !flag('shaftOk')) { X.toast?.('Watchwoman Ashe steps in front of you. "Nobody goes under. Warden\'s orders." Ask the Warden.', 'warn'); return true; }
  if ((S.lvl || 1) < 4 && !st('west1')) { X.toast?.('The hatch lifts. Cold air, and a long way down, and a sound under it like a held note. Not yet, says something sensible in you.', 'warn'); return true; }
  if (!st('west1')) set('west1', 10);
  return enterDungeon('warshaft', { x: spot('follyhatch').x, z: spot('follyhatch').z, yaw: 0 });
};
topic('ilse', 'Let me go under the Folly', () => flag('follyEnd') === 'watch' && !flag('shaftOk') && (S.lvl || 1) >= 4, ['Under it. Into the shaft Osric found. You.', 'Somebody should know what is down there before Gharro does. Fine. I will tell Ashe. If you are not back in a week I will send somebody braver.'], () => setFlag('shaftOk'));
topic('plumb', 'The hole under the hill', () => st('folly') === 100 && !st('west1'), ['Squared stone, all the way down. Summoner-war work. They dug toward something. I could hear it, at night, up on the scaffold. A hum.', 'There is a hatch at the tower\'s foot. I nailed it shut. You will want a crowbar. Or just pull; my nails are not what they were.'], () => set('west1', 10));
const NOTES = ['"Third shift. The hum is louder at the bottom. Sergeant says it is the wind. There is no wind."', '"They say the Choir Below answers summoners. Captain says it is not a choir. Captain says it is a machine, and it is counting."'];
X.shaftNote = x => { say('Scratched in the Wall', [NOTES[(Math.abs(Math.round(x)) % NOTES.length)]]); return true; };
X.tunnelWest = () => { if (st('west1') < 20) set('west1', 20); X.toast?.('You walk west for a long time, under the Vale\'s wall, in the dark. The hum gets louder.', 'quest'); set('west1', 100); if (!st('west2')) set('west2', 10); enterDungeon('undercity', { x: spot('follyhatch').x, z: spot('follyhatch').z, yaw: 0 }); const q = ucAt('E'); Gm.enterCell('undercity', { x: q.x, z: q.z - 1, yaw: Math.PI, back: { x: spot('follyhatch').x, z: spot('follyhatch').z, yaw: 0 } }); return true; };
// the gears and the warden
const W = () => S.world.west = S.world.west || { gears: {} };
X.turnGear = o => { const w = W(); if (w.gears[o.id]) { X.toast?.('Already turned. It ticks, very slowly.'); return true; } w.gears[o.id] = 1; X.sfx?.('lock'); const n = Object.keys(w.gears).length; X.toast?.(`A gear-wheel groans round. ${n} of 3.`, 'quest');
  if (n >= 3) { if (st('west2') === 20) liftFixed(); else if (st('west2') === 10) set('west2', 30); } return true; };
on('kill', e => { if (e.mk !== 'enginewarden') return; if (st('west2') === 30) liftFixed(); else if (st('west2') === 10) set('west2', 20); });
function liftFixed() { set('west2', 100); set('west3', 10); setFlag('liftWorks'); X.toast?.('Far above, something heavy shifts. The lift\'s rope goes taut.', 'quest'); X.sfx?.('quest'); }
X.liftUp = () => { if (!flag('liftWorks')) { X.toast?.('The rope is slack and the platform will not move. Somewhere, gears are not turning.', 'warn'); return true; }
  const f = flat('lifthead'); if (st('west3') === 10) { set('west3', 100); set('west4', 10); R.journal('I rode the lift up out of the Undercity, into a land of red rock and sky.'); }
  Gm.enterCell('vale', { x: f.x, z: f.z + 4, yaw: 0 }); X.toast?.('The lift climbs for a long time. Then: sky, heat, and red rock as far as you can see.', 'quest'); return true; };
X.liftDown = () => { const q = LIFT; Gm.enterCell('undercity', { x: q.x, z: q.z + 2.4, yaw: 0, back: { x: spot('follyhatch').x, z: spot('follyhatch').z, yaw: 0 } }); return true; };
// Ell, the quartermaster
topic('ell', 'Who are you?', () => !flag('ellMet'), ['Quartermaster Ell, Third Summoner Company. Stores, rations, and the book. I signed for this whole city. Then it was buried and nobody came to collect it.', 'You want out? West? The lift. Three gear-wheels to turn, and the Engine-Warden to stop; it guards the lower hall, and it does not know the war is over.'], () => { setFlag('ellMet'); if (!st('west2')) set('west2', 10); });
topic('ell', 'What were they digging for?', () => flag('ellMet') && !flag('ellChoir'), ['The Choir Below. That is what the summoners called it: something under the west that answered when they called the dead. It made the dead stronger. It made the summoners stronger. They dug toward it all through the war.', 'It is not a choir. I saw a piece they brought up. Metal that grows, like coral. Lights inside, counting. It hums. It is still humming.'], () => setFlag('ellChoir'));
topic('ell', 'Thank you, Quartermaster', () => st('west2') === 100 && !flag('ellRest'), ['Thank me? Sign the book. There. Last line. Someone has signed for the city now.', 'I think I can stop counting.'], () => { setFlag('ellRest'); R.journal('I signed Quartermaster Ell\'s book. She stopped counting.'); });
// the top of the lift
topic('pask', 'Who are you?', () => st('west4') === 10, ['Deputy Lyle Pask, the Combine\'s law in the Red Reach. That lift is Combine property. Anything that comes up it is Combine business. That is you.', 'The Sheriff will want to see you. Ironwater, east along the Lift Road. Walk with me.'], null,
  () => [{ t: 'Lead on, Deputy.', then: () => { set('west4', 20); disp('pask', 10); disp('ketta', -10); return { lines: ['Good. Smart. The Reach rewards smart.'] }; } }, { t: 'Later.', then: () => null }]);
topic('ketta', 'Who are you?', () => st('west4') === 10, ['Ketta. Hollowfolk. I watch this lift for Mother Ash, and nothing has ever come up it but the hum. Then you.', 'Do not go with him. The Combine wants what is under the ground. Come to the Hollow, west past the Gash. Ash will want to look at you.'], null,
  () => [{ t: 'Take me to Mother Ash.', then: () => { set('west4', 30); disp('ketta', 10); disp('pask', -10); return { lines: ['Good. Keep up. The Reach does not wait for people.'] }; } }, { t: 'Later.', then: () => null }]);
topic('vantry', 'Pask sent me', () => st('west4') === 20, ['You came up the lift. From under the Vale. Through the old war city.', 'The Baron will want to hear that. Everyone in the Reach will. Keep it quiet. In Ironwater, quiet is cheaper than loud. Come back when you have found your feet.'], () => { set('west4', 100); R.journal('Sheriff Vantry runs Ironwater for Baron Crane and the Combine. Bandits on the Red Mesa, outcasts in the Hollow, and something under the ground everyone wants.'); });
topic('ash', 'Ketta brought me', () => st('west4') === 30, ['From the Vale. Through the buried city. The hum let you through. It does not let everyone.', 'The Combine is digging at Deepcut. The bandits on the Red Mesa want what the Combine has. We want it all left in the ground. Find your feet, child. Then choose.'], () => { set('west4', 100); R.journal('Mother Ash leads the Hollowfolk, who want what is buried in the Reach left in the ground. The Combine digs at Deepcut. The Red Mesa gang robs the Combine.'); });
topic('ruby', 'You are Ruby Carn', () => !flag('rubyMet'), ['I am. And you are new, which means you are either very brave or the Combine has started hiring children.', 'The Combine owns the water, the wagons and the law. I own this rock and everything I can carry off it. Come back when you want to carry something.'], () => setFlag('rubyMet'));
// the crater, and the hum
// the ribs stand taller than the camera: near the crater the view opens a hole through them, like underground
X.seeThru = p => G.cell?.outdoor && Math.hypot(p.x - CRATER.x, p.z - CRATER.z) < 28 ? 1.5 : 0;
X.starWreck = () => { if (!flag('starTouched')) { setFlag('starTouched'); R.journal('In the crater at the west end of the Reach, curved metal sticks out of the ground like ribs, and lights move inside it. It hums. When I touched it, it stopped. Then it started again, closer.'); }
  say('Something That Fell', ['Curved metal ribs, taller than a house, stick out of the crater floor. Thin blue light moves along them, like water in a pipe, like something counting.', 'You put your hand on one. The hum stops. Every hair on your arms stands up. Then it starts again, and it is coming from behind you.']); return true; };
// the timer: going west starts Saltmarrow's thirty days; coming back to the coast stops them
let tW = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tW -= dt) > 0 || !S.world || !G.player || G.cell?.id !== 'vale') return; tW = 2; const p = G.player;
  if (p.x < -420 && p.z > -400) { X.leftForWest?.(); if (!flag('westSeen')) { setFlag('westSeen'); S.stats.westDay = dayOf(); } }
  else if (!S.world.fallOn && X.playerLand?.() === 'north' && S.world.westDay && !flag('necropolis')) { delete S.world.westDay; X.toast?.('You are back on the Salt Coast in time. Whatever the Gravelord planned for an empty coast, it will have to wait.', 'quest'); } }; }
X.westTest = { BUILD, ucAt, LIFT, W };
