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
import { BUILDINGS, EXTRA, PH } from './places.js';
import { NPCS, npcAlive, whereIs } from './people.js';
import { flat, CRATER } from './world.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';
import { dungeon, enterDungeon } from './seadungeons.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
// Keep the world pin at the right door. Indoor objectives use the actor
// in the room, so a change of shift doesn't leave a pin behind the counter.
export function westNpc(key) {
  const n = NPCS[key];
  if (!n || !npcAlive(key)) return null;
  const w = whereIs(n, hourOf());
  if (!w || w.gone) return null;
  if (w.cell === 'vale' && w.x != null) return { x: w.x, z: w.z };
  return w.cell?.startsWith('in_') ? BUILDINGS[w.cell.slice(3)]?.door || null : null;
}
export function westObject(id, fallback) {
  const o = G.cells.vale?.objs?.find(o => o.id === id && !o.gone);
  return o ? { x: o.x, z: o.z } : spot(fallback);
}
export const westPoint = (o, text) => o && { x: o.x, z: o.z, text };
export const westExit = (c, text = 'Go outside') => westPoint(c.objs?.find(o => o.kind === 'door' && o.to === 'vale' && !o.gone), text);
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
  { const f = flat('dustwell'), x0 = f.x, z0 = f.z; stat(P.well, x0, z0, 0, 1.3); cell.objs.push({ kind: 'well', id: 'dustpump', x: x0, y: f.y, z: z0, r: 2.4, name: 'The Dust Well' });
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
    cell.objs.push({ kind: 'touch', id: 'deepcutgate', x: x0, y: f.y, z: z0 + 3.6, r: 2.2, name: 'The Deepcut Gate', verb: 'Look', act: () => X.deepcutGate?.() || X.toast?.('It is chained, and there is a padlock on it, and somebody has painted COMBINE PROPERTY across the boards. There is a hum, a long way down. You feel it in your teeth.') });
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
    cell.objs.push({ kind: 'touch', id: 'starwreck', x: x0 + 2, y, z: z0 + 4, r: 3, name: 'Something That Fell', verb: 'Touch', act: () => X.starWreck?.() }); cell.fires.push({ x: x0, y: y + 2, z: z0, c: [.4, 1, .85], day: 1 }); sp('crater', x0, z0 + 16); }
}
EXTRA.push(build);

// ---------- underneath: the War Shaft and the Undercity ----------
const UC = ['#################', '#L..#.....#....g#', '#...#.###.#.##..#', '#.w.....#...#r..#', '#...###.#.#.#...#', '##.##.....#.###.#', '#r....###.#...#.#', '#.##..#Q#.###.#.#', '#.g#..#.#.....r.#', '#..#r.........###', '#....###W###....#', '#....#.....#..g.#', '#.E..#..B..#....#', '#################'];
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
      // This is the only way into the lower hall. Leave the passage visible
      // from the north, and light the two jambs from both sides.
      if (ch === 'W') {
        const stone = [0x3a3a44, 0x6a6a78];
        gb.box(4, .7, .5, { p: [x, 3.65, z], col: stone });
        for (const side of [-1, 1]) {
          gb.box(.32, 3.3, .5, { p: [x + side * 1.84, 1.65, z], col: stone });
          gb.box(.1, 1.1, .55, { p: [x + side * 1.84, 2, z], col: 0x7affc8, glow: 2 });
        }
      }
      if (ch === 'g') { gb.push(x, 0, z - 1.2); gb.torus(1, .2, 6, 14, { p: [0, 1.4, 0], col: [0x6a5a4a, 0xa88a5a] }); for (let i = 0; i < 8; i++) gb.box(.3, .3, .3, { p: [Math.cos(i * .785) * 1.2, 1.4 + Math.sin(i * .785) * 1.2, 0], col: 0x6a5a4a }); gb.pop();
        c.objs.push({ kind: 'touch', id: 'gear' + x + '_' + z, x, y: 0, z: z - .3, r: 2, name: 'A Great Gear-Wheel', verb: 'Turn', act: o => X.turnGear?.(o) }); }
      if (ch === 'L') { gb.push(x, 0, z); for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) gb.cyl(.14, .16, 4.4, 6, { p: [a, 2.2, b], col: [0x4a3a2a, 0x7a5a3a] }); gb.box(3.4, .2, 3.4, { p: [0, .1, 0], col: [0x5a4a3a, 0x8a6a48], tile: TILE_P(), uvS: .5 }); gb.cyl(.03, .03, 4.4, 4, { p: [0, 2.4, 0], col: 0x2a2a2a }); gb.pop();
        c.objs.push({ kind: 'touch', id: 'liftup', x, y: .2, z: z + 1.8, r: 2.4, name: 'The Lift', verb: 'Ride up', act: () => X.liftUp?.() }); c.fires.push({ x, y: 3, z, c: [1, .8, .5], day: 1 }); }
      if (ch === 'w') gb.box(1.8, .9, 1.2, { p: [x, .45, z], col: [0x4a4a52, 0x7a7a82] });
    }); },
};
const TILE_P = () => PH.TILE.planks;
X.buildCell = id => BUILD[id]?.() || B0?.(id) || null;

// ---------- the way in (west1 to west4) ----------
const watched = () => flag('follyEnd') === 'watch' && !flag('shaftOk') &&
  npcAlive('g6') && !S.world.moved?.g6 && !(S.npc.g6?.jail > dayOf()) && npcAlive('ilse');
const hatch = () => westObject('follyhatch', 'follyhatch');
const tunnel = c => c.id === 'warshaft' && westPoint(c.objs.find(o => o.id === 'tunnelwest'), 'Take the tunnel west');
const rideUp = c => c.id === 'undercity' && westPoint(c.objs.find(o => o.id === 'liftup'), 'Ride the lift up to the Red Reach');
const toCity = () => flag('liftWorks') && G.cell?.id === 'vale' && G.player?.x < -420 && G.player.z > -400
  ? westObject('liftdown', 'lifthead') : hatch();
// A lost messenger shouldn't cost both introductions. A lost contact
// leaves the other town open without undoing the player's earlier choice.
function contacts(s) {
  const available = k => npcAlive(k) && !(flag('westRuin') && ['ketta', 'ash', 'ruby'].includes(k) && !S.followers?.includes(k));
  if (s === 10) {
    const keys = [];
    if (npcAlive('pask') && npcAlive('vantry')) keys.push('pask');
    if (available('ketta') && available('ash')) keys.push('ketta');
    const leads = ['vantry', 'ash'].filter(available);
    return keys.length ? keys : leads.length ? leads : ['ruby'].filter(available);
  }
  if (s === 20 || s === 30) {
    const leads = s === 20 ? ['vantry', 'ash'] : ['ash', 'vantry'];
    return [...leads, 'ruby'].filter(available).slice(0, 1);
  }
  return [];
}
function contactMark(s) {
  const p = G.player, points = contacts(s).map(westNpc).filter(Boolean);
  const distance = o => Math.hypot(o.x - p.x, o.z - p.z);
  if (p) points.sort((a, b) => distance(a) - distance(b));
  return points[0] || null;
}
const introduced = (s, key) => s === 20 && key === 'vantry' || s === 30 && key === 'ash';
function lostContact(s) {
  const [key] = contacts(s);
  if (!key || introduced(s, key)) return null;
  if (key === 'vantry') return 'I will have to make my own way to the Sheriff’s office in Ironwater.';
  if (key === 'ash') return 'I will have to find Mother Ash in the Hollow myself.';
  if (key === 'ruby') return 'Look for Ruby Carn on the Red Mesa. She is the only leader left.';
  return null;
}
const askIlse = () => watched() && S.lvl >= 4;
QD.west1 = { name: 'What Is Under the Hill', mark: () => askIlse() ? westNpc('ilse') : hatch(),
  localGoal: c => tunnel(c) || (askIlse() && Q.speakTo('ilse')), stages: {
  10: () => askIlse() ? 'I need Warden Ilse’s leave to go down. Watchwoman Ashe has orders to keep the hatch shut.' :
    watched() ? 'Warden Ilse will hear me out about the hatch when I reach level 4.' :
    'There is a square shaft under Gharro\'s Folly. It is older than the tower, and it goes down further than Osric\'s plumb line would reach. There is a hatch at the foot of the tower.',
  20: 'The War Shaft goes a long way down. There is a tunnel at the bottom, which runs west, underneath the wall of the Vale.', 100: 'The tunnel under the Folly comes out in a city. Somebody has buried it.' } };
QD.west2 = { name: 'The Undercity', mark: toCity, localGoal: cityGoal, stages: {
  10: () => !flag('ellMet') ? 'Three gear-wheels drive the lift in the buried city. I need to turn them and stop the Engine-Warden in the lower hall.' :
    'There is a whole town buried under the west wall of the Vale. It was a fortress, in the wars of the summoners, and the machines are still walking about in it. The ghost of a quartermaster, whose name is Ell, says that there is a lift to the surface. It has three gear-wheels, and somebody has to turn them, and the Engine-Warden has to be stopped.',
  20: 'I still have to turn the gear-wheels in the Undercity. The Engine-Warden has stopped.', 30: 'The Engine-Warden is still walking about in the lower hall. I have turned the gear-wheels.', 100: 'The lift in the Undercity is working again.' } };
QD.west3 = { name: 'Up the Lift', mark: toCity, localGoal: c => rideUp(c) || tunnel(c), stages: { 10: 'I can take the lift out of the Undercity now. Nobody has been in it for a hundred years.', 100: 'The lift came out in a country of red rock, on the far side of the Vale\'s west wall.' } };
QD.west4 = { name: 'Two Badges and a Feather', mark: contactMark,
  localGoal: c => rideUp(c) || tunnel(c) || Q.speakTo(...contacts(st('west4'))), stages: {
  10: () => lostContact(10) || 'I should speak to the people waiting at the Lift-Head. One is a deputy of the Combine, and the other is a scout of the Hollowfolk. Each would like me to go with them and not with the other.',
  20: () => lostContact(20) || (S.plus?.start === 'west' ?
    'Sheriff Vantry wants to see me in his office in Ironwater. I came in on the ore wagon.' :
    'I have to find Sheriff Vantry’s office in Ironwater. Deputy Pask says it is along the Lift Road to the west.'),
  30: () => lostContact(30) || 'Mother Ash wants to see me in the Hollow. Ketta says it is west, past the Gash.',
  100: 'I have met some of the people who run the Red Reach. None of them told me that there were any others.' } };
// the hatch
X.follyHatch = () => {
  if ((S.lvl || 1) < 4 && (!st('west1') || watched())) {
    X.toast?.(watched() ? 'Ask Warden Ilse for leave to go down when you reach level 4.' :
      'The shaft goes a long way down. Come back at level 4.', 'warn');
    return true;
  }
  if (!st('west1')) set('west1', 10);
  if (watched()) { X.toast?.('Watchwoman Ashe bars the hatch. “You will have to ask Warden Ilse. She gave me the order.”', 'warn'); return true; }
  return enterDungeon('warshaft', { x: spot('follyhatch').x, z: spot('follyhatch').z, yaw: 0 });
};
topic('ilse', 'Let me go under the Folly', askIlse, ['You want to go under it? Into that hole of Osric\'s? I have looked down it. I dropped a lantern, and I watched it for as long as I could, and it never stopped.', 'Somebody will have to go. I would sooner that it was somebody who told me what was there. If Master Gharro finds out first, then he will put a price on it. I will speak to Ashe. If you are not back in a week then I am going to come down there myself, and I am afraid of heights.'], () => { setFlag('shaftOk'); if (!st('west1')) set('west1', 10); });
topic('plumb', 'The hole under the hill', () => st('folly') === 100 && !st('west1'), ['It is squared stone, all the way down. Whoever cut it was good. I found it when I was sinking the footings. At night I used to be up there on the scaffold, by myself, and I could hear it. It was one note. I started to work in time to it, and when I saw that I was doing that, I came down.', 'There is a hatch, at the foot of the tower. I nailed it shut, and then I went home, and I went back and put in some more nails. You may pull them out. I would only ask you to put it down again after you, and not to leave it open while there is nobody there.'], () => set('west1', 10));
const NOTES = ['"Third shift. It is louder at the bottom. The sergeant says that it is only the wind. I have not told him that I wetted my finger, and held it up, and there is no wind."', '"They say that the Choir Below will answer a summoner, if he calls. The captain says that it is not a choir. He says that it is a machine, and that it is counting. I wish that he had not told me."'];
X.shaftNote = x => {
  if (st('west1') === 10) set('west1', 20);
  say('Scratched in the Wall', [NOTES[x < 0 ? 0 : 1], 'Below it, somebody has cut an arrow pointing west.']);
  return true;
};
X.tunnelWest = () => {
  if (st('west1') < 100) {
    X.toast?.('You walk to the west for a long time, in the dark, underneath the wall of the Vale. The hum gets louder. After a while you notice that you have been walking in step with it.', 'quest');
    set('west1', 100);
  }
  if (!st('west2')) set('west2', 10);
  // The generated floors lead back to this tunnel. The city itself has its own exit to the Folly.
  const o = G.cell.objs.find(o => o.id === 'tunnelwest') || G.player;
  return enterDungeon('undercity', { x: o.x, z: o.z + 1.6, yaw: 0 });
};
// The wheels keep their original coordinate keys. Count only controls that
// exist in the hall, and never count the guardian above it as the Warden.
function W() { const w = S.world.west ||= {}; w.gears ||= {}; return w; }
const wheels = c => c.objs.filter(o => o.kind === 'touch' && /^gear-?\d+_-?\d+$/.test(o.id));
const isWarden = e => e.mk === 'enginewarden' && !e.mini && !e.dead && !e.gone;
function cityGoal(c, p = G.player) {
  if (c.id !== 'undercity') return tunnel(c);
  const left = wheels(c).filter(o => !o.gone);
  const warden = st('west2') !== 20 && G.ents.find(isWarden);
  const distance = o => Math.hypot(o.x - p.x, o.z - p.z);
  if (warden && (!left.length || distance(warden) < 8)) return westPoint(warden, 'Stop the Engine-Warden in the lower hall');
  const wheel = left.sort((a, b) => distance(a) - distance(b))[0];
  return westPoint(wheel, 'Turn the gear-wheel (' + (4 - left.length) + ' of 3)');
}
function syncLift(killed = false) {
  const c = G.cell, s = st('west2'), gears = W().gears;
  const fixed = s === 100 || flag('liftWorks') || st('west3');
  // Older saves may have the death record and a partial wheel ledger,
  // or only the journal entry. Restore both orders without replaying a reward.
  const index = c.mobs.findIndex(m => m.mob === 'enginewarden');
  const down = fixed || killed || s === 20 || (index >= 0 && S.world.dead['undercity_m' + index] != null);
  const controls = wheels(c);
  for (const o of controls) {
    if (fixed || s === 30) gears[o.id] = 1;
    o.gone = !!gears[o.id];
  }
  const turned = controls.filter(o => o.gone).length;
  if (down && turned === 3) {
    if (!flag('liftWorks')) setFlag('liftWorks');
    if (s !== 100) set('west2', 100);
    if (!st('west3')) set('west3', 10);
    if (!fixed) X.toast?.('Something heavy moves, a long way above you. The rope of the lift goes tight.', 'quest');
  } else {
    const next = down ? 20 : turned === 3 ? 30 : 10;
    if (s !== next) set('west2', next);
  }
  return turned;
}
on('enter', id => {
  if (id !== 'undercity') return;
  syncLift();
  // The patrols pass their own quartermaster's ghost. Player attacks still count.
  const ell = G.ents.find(e => e.key === 'ell' && !e.dead && !e.follower);
  if (ell) ell.team = 'spectre';
  // Ordinary dungeon enemies return after five days. This machine stays stopped.
  const e = G.ents.find(isWarden);
  if (e && (st('west2') === 20 || flag('liftWorks'))) Gm.removeEnt(e);
});
X.turnGear = o => {
  if (G.cell?.id !== 'undercity' || !wheels(G.cell).includes(o)) return false;
  const gears = W().gears;
  if (gears[o.id]) { X.toast?.('This one has been turned already. It is ticking, very slowly.'); return true; }
  gears[o.id] = 1;
  X.sfx?.('lock');
  const n = syncLift();
  X.toast?.(`The gear-wheel groans, and goes round. That is ${n} of 3.`, 'quest');
  return true;
};
on('kill', e => {
  if (e.mk === 'enginewarden' && !e.mini && G.cell?.id === 'undercity') syncLift(true);
});
X.liftUp = () => {
  if (!flag('liftWorks')) {
    const left = wheels(G.cell).filter(o => !o.gone).length;
    X.toast?.(!left ? 'The gears are turning, but the rope is slack. You can hear the Engine-Warden walking about below.' :
      'The rope is slack. ' + (left === 1 ? 'One wheel still needs turning.' : left + ' wheels still need turning.'), 'warn');
    return true;
  }
  const f = flat('lifthead');
  if (st('west3') === 10) {
    set('west3', 100);
    if (!st('west4')) set('west4', 10);
    R.journal('I went up in the lift, out of the Undercity. There is a sky. There is a great deal of it, and everything under it is red.');
  }
  Gm.enterCell('vale', { x: f.x, z: f.z + 4, yaw: 0 });
  X.toast?.('The lift goes up for a long time. Then there is light all round you, and it is hot, and there is red rock as far as you can see.', 'quest');
  return true;
};
// Come straight back to the platform even if the extra floors were disabled.
X.liftDown = () => {
  if (!flag('liftWorks') && st('west2') !== 100 && !st('west3')) {
    X.toast?.('The cage is at the bottom. The winding gear has to be started in the Undercity.', 'warn');
    return true;
  }
  Gm.enterCell('undercity', { x: LIFT.x, z: LIFT.z + 2.4, yaw: 0 });
  return true;
};
// Ell, the quartermaster
topic('ell', 'What are you doing down here?', () => !flag('ellMet'), ['I am Quartermaster Ell, of the Third Summoner Company. I have the stores, and the rations, and the book. I signed for all of this. Then the roof came down, and I thought that somebody would come and tell me what to do about it. I have kept it all in order for them.', 'You would like to go out? By the west side? There is the lift. You would have to turn the three gear-wheels, and somebody must stop the Engine-Warden. It walks about in the lower hall. I have told it that the war is over. It asked me for that in writing, and I am not of a high enough rank.'], () => { setFlag('ellMet'); if (!st('west2')) set('west2', 10); });
topic('ell', 'What were they digging for?', () => flag('ellMet') && !flag('ellChoir'), ['It was the Choir Below. That was what the summoners called it. When they called up the dead, there was something, out to the west, which answered. It made the dead stronger. It made them stronger, too, and then they could not sleep, and then they all wanted to dig. I issued the shovels.', 'It is not a choir. They brought a piece of it up, and I had to find a shelf for it. It was metal, but it had grown, like coral. There were small lights in it. I sat with it all one night, and I saw that they were counting. It is still going on. I hear it better now than I did when I was alive.'], () => setFlag('ellChoir'));
topic('ell', 'Thank you, Quartermaster', () => st('west2') === 100 && !flag('ellRest'), ['You need not thank me. Would you sign the book? It is just there, on the last line. I left it. There, now there is somebody who has signed for the city.', 'I had not known how tired I was. Do you know, I do not think that I shall open the hatch this evening? I think that they will manage.'], () => { setFlag('ellRest'); R.journal('I signed Quartermaster Ell\'s book, on the last line. She read my name out loud, and she thanked me, and she put down her pencil.'); });
// the top of the lift
topic('pask', 'Were you waiting for me?', () => contacts(st('west4')).includes('pask'), ['I am Deputy Lyle Pask. I am the law here, for the Combine. That lift belongs to them, and so does anything that comes up in it. I suppose that means you. I am sorry. I have never had to say it to a person.', 'The Sheriff is going to want to see you. It is not far, it is only along the Lift Road, to the west. Would you walk with me? I would sooner that you walked with me than that I had to make you.'], null,
  () => [{ t: 'Lead on, Deputy.', then: () => { set('west4', 20); disp('pask', 10); disp('ketta', -10); return { lines: ['Thank you. I mean that. I had been lying awake, wondering what I would do if somebody said no.'] }; } }, { t: 'Later.', then: () => null }]);
topic('ketta', 'You want to tell me something?', () => contacts(st('west4')).includes('ketta'), ['I am Ketta. I am one of the Hollowfolk. I watch this lift, for Mother Ash. Nothing has ever come up it. I had stopped thinking about what I would say.', 'Do not go with him. He is not a bad man, but he belongs to the Combine, and they want what is under the ground. Come to the Hollow. It is west, past the Gash. Mother Ash will want to look at your face.'], null,
  () => [{ t: 'Take me to Mother Ash.', then: () => { set('west4', 30); disp('ketta', 10); disp('pask', -10); return { lines: ['Then stay behind me, and put your feet where I put mine. I will go slowly. I will try to.'] }; } }, { t: 'Later.', then: () => null }]);
const meetVantry = () => { set('west4', 100); R.journal('Sheriff Vantry keeps order in Ironwater, for Baron Crane and the Combine. There are bandits on the Red Mesa, and there are people living in caves whom nobody will have, and there is something under the ground that everybody wants.'); };
topic('vantry', 'Pask sent me', () => st('west4') === 20 && S.plus?.start !== 'west', ['You came up in the lift. You came from underneath the Vale. You walked through the old war city, and nothing there killed you.', 'The Baron will want to hear about that. So will everybody else. If I were you then I would not tell anybody, and I would drink my water, and look at the wall. Come and see me again, when you know which way is north. I may have something for you to do.'], meetVantry);
topic('vantry', 'I came in on the ore wagon', () => st('west4') === 20 && S.plus?.start === 'west',
  ['I know. You were sitting on the scales when the man weighed it. The Combine owes that teamster for another hundredweight of ore.',
   'Go and wash the dust out of your mouth. Come back when you have had a look around. I may have work for you.'], meetVantry);
const meetAsh = () => { set('west4', 100); R.journal('Mother Ash speaks for the Hollowfolk. They want what is buried in the Reach to be left there. The Combine are digging for it at Deepcut, and the gang on the Red Mesa robs the Combine.'); };
topic('ash', 'Ketta brought me', () => st('west4') === 30, ['From the Vale. Through the buried city. It let you go by, then. It does not let everybody. I had a son who went down there, to see.', 'The Combine are digging at Deepcut. The ones on the Red Mesa want whatever the Combine has got. We want all of it to be left where it is. You must not believe me only because I am old. Go and look at them, child, and look at us, and then you will have to choose.'], meetAsh);
topic('vantry', 'I came to see the Sheriff', () => !!lostContact(st('west4')) && contacts(st('west4')).includes('vantry'),
  ['That would be me. Would you mind shutting the door? I have had half the street blow in here today.',
   'If you want work, there is trouble at the Dust Well. Ask me about it when you are ready.'], meetVantry);
topic('ash', 'I had to find my own way here', () => !!lostContact(st('west4')) && contacts(st('west4')).includes('ash'),
  ['Then you saw what the Combine has done to the hills. We used to walk across there in an evening.',
   'Sit a while. When you have your breath back I want to ask you about some people who have gone missing.'], meetAsh);
topic('ruby', 'Who keeps the peace now?', () => contacts(st('west4')).includes('ruby'),
  ['Half the county is on my doorstep asking for water. Take a bucket if you want one. If you’re here to help, stay a minute.'],
  () => { setFlag('rubyMet'); set('west4', 100); R.journal('I found Ruby Carn on the Red Mesa. People have been climbing up to her camp for water.'); });
topic('ruby', 'You are Ruby Carn', () => !flag('rubyMet'), ['I am. And you have come all the way up here to say so. You have got nerve, or else you have got nobody at home who would have told you not to. Sit down. Have you eaten?', 'The Combine have got the water, and the wagons, and the law. I have got this rock, and forty people, and whatever we can carry. I started with eleven. They were all children. If you should ever want to carry something, then come and find me.'], () => setFlag('rubyMet'));
// the crater, and the hum
// the ribs stand taller than the camera: near the crater the view opens a hole through them, like underground
X.seeThru = p => G.cell?.outdoor && Math.hypot(p.x - CRATER.x, p.z - CRATER.z) < 28 ? 1.5 : 0;
X.starWreck = () => {
  if (X.reachSalvage?.()) return true;
  const after = {
    shut: 'You put your ear to the metal. A beetle is working its way up the other side. You can hear its feet.',
    take: 'The light comes and goes in long, even strokes. Between one and the next there is the clank of a pump rod.',
    call: 'Every rib is pointing at the same patch of sky. You take your hand away. The note holds.'
  }[S.world.heartEnd];
  if (after) { say('Something That Fell', [after]); return true; }
  if (!flag('starTouched')) { setFlag('starTouched'); R.journal('There is a crater, at the west end of the Reach. There is metal in it, sticking up out of the ground, like ribs, and there are lights moving in it. It hums. When I put my hand on it, it stopped. Then it started again, and it was nearer.'); }
  say('Something That Fell', ['They look like ribs, and they are taller than a house. They come up out of the floor of the crater. There is a thin blue light running along them, like water in a pipe. It is counting.', 'You put your hand on one. The hum stops. All the hair on your arms stands up. Then it begins again, and it is behind you.']); return true; };
// the timer: going west starts Saltmarrow's thirty days; coming back to the coast stops them
let tW = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tW -= dt) > 0 || !S.world || !G.player || G.cell?.id !== 'vale') return; tW = 2; const p = G.player;
  if (p.x < -420 && p.z > -400) { X.leftForWest?.(); if (!flag('westSeen')) { setFlag('westSeen'); S.stats.westDay = dayOf(); } }
  else if (!S.world.fallOn && X.playerLand?.() === 'north' && S.world.westDay && !flag('necropolis')) { delete S.world.westDay; X.toast?.('You have got back to the Salt Coast in time. Whatever the Gravelord had meant to do while you were gone, he has not done it yet.', 'quest'); } }; }
X.westTest = { BUILD, ucAt, LIFT, W };
