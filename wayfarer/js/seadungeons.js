// Wayfarer: the north's places to go down into, on one grid builder (4 m cells; walls wherever floor meets rock).
//   lighthouse  the Gullwatch Light: flooded stair, the drowned keeper, the Great Lamp at the top
//   kell        Fort Kell's undercroft: the war dead of the old pass garrison, and Kell's Oath on its captain's tomb
//   grim        Fort Grimhold's cellar: the Drowned Captain who has been taking the pirates' ships, and his strongbox
// game.js asks X.buildCell(id) before its own builders; the outdoor doors here call X.enterDungeon.
import * as THREE from './three.js';
import { G, S, X, hash2 } from './core.js';
import { GB } from './geo.js';
import { M } from './toon.js';
import { TILE } from './atlas.js';
import { CGrid } from './world.js';
import { PH, itemMesh } from './places.js';
import { dressGrid, stand, torch, put } from './dungeonart.js';
import { roughWalls, isRough, poolWater, WATER } from './caverock.js';
import * as Gm from './game.js';

const S4 = 4;
const THEMES = {
  stone: { wall: [0x6a6f7c, 0xb8bcc8], floor: 0xa8a49a, tile: TILE.flag, fog: '#0d1016', amb: [.85, .85, .95] },
  white: { wall: [0x9aa0ac, 0xe8e8e4], floor: 0xb8b0a0, tile: TILE.flag, fog: '#101418', amb: [.9, .92, 1] },
  sea: { wall: [0x3a5a62, 0x7aa0a8], floor: 0x6a8a88, tile: TILE.cave, fog: '#071418', amb: [.6, .85, .9] },
  dead: { wall: [0x2a2a36, 0x5a5a6a], floor: 0x4a4a56, tile: TILE.flag, fog: '#06060c', amb: [.6, .7, .9] },
  jungle: { wall: [0x3a5a3a, 0x7a9a6a], floor: 0x5a6a4a, tile: TILE.flag, fog: '#06100a', amb: [.6, .9, .6] },
  lava: { wall: [0x2a1a1a, 0x6a3a2a], floor: 0x3a2a26, tile: TILE.cave, fog: '#120604', amb: [1, .7, .5] },
  hum: { wall: [0x2a3040, 0x5a7a8a], floor: 0x3a4450, tile: TILE.cave, fog: '#040a10', amb: [.55, .9, 1] },
  // what the deep places of the open country are made of (deeps.js)
  mine: { wall: [0x4a3c30, 0x8a745c], floor: 0x7a6a58, tile: TILE.cave, fog: '#0e0a08', amb: [.98, .88, .74] },
  oak: { wall: [0x3a2a1c, 0x7a5c3c], floor: 0x5a4630, tile: TILE.cave, fog: '#0a0804', amb: [.92, .92, .72] },
  ossuary: { wall: [0x5a5248, 0xb8aa90], floor: 0x8a7e68, tile: TILE.flag, fog: '#0c0a08', amb: [.98, .92, .82] },
  cellar: { wall: [0x5a4e44, 0x9c8c7a], floor: 0x847666, tile: TILE.flag, fog: '#0e0b09', amb: [1, .9, .78] },
  race: { wall: [0x3e4a4a, 0x84948e], floor: 0x5a6a66, tile: TILE.flag, fog: '#060e0e', amb: [.72, .94, .88] },
  ice: { wall: [0x6a9ac0, 0xd8f0fc], floor: 0xc8e0f0, tile: TILE.cave, fog: '#0c1a26', amb: [.82, .93, 1] },
  nest: { wall: [0x4a3420, 0x9a7444], floor: 0x7a5c3a, tile: TILE.cave, fog: '#120c06', amb: [1, .86, .62] },
  crystal: { wall: [0x2a2040, 0x6a5a90], floor: 0x4a4268, tile: TILE.cave, fog: '#0a0614', amb: [.86, .74, 1] },
  sand: { wall: [0xa8844e, 0xe8cc94], floor: 0xd8b880, tile: TILE.flag, fog: '#1a140a', amb: [1, .94, .8] },
  library: { wall: [0x5a4a3c, 0xa08c74], floor: 0x8a7458, tile: TILE.flag, fog: '#100c08', amb: [1, .9, .76] },
  prison: { wall: [0x4e525a, 0x8c9098], floor: 0x7a7872, tile: TILE.flag, fog: '#0a0c10', amb: [.78, .85, .98] },
  forge: { wall: [0x3a2c2a, 0x7a5a50], floor: 0x4a3c38, tile: TILE.flag, fog: '#140804', amb: [1, .78, .58] },
  temple: { wall: [0x8a8070, 0xe0d4bc], floor: 0xc0b090, tile: TILE.flag, fog: '#12100c', amb: [1, .95, .86] },
  garden: { wall: [0x4a5a48, 0x9aae88], floor: 0x5a6a48, tile: TILE.flag, fog: '#081410', amb: [.74, 1, .9] },
  fort: { wall: [0x5a4a38, 0x9a8262], floor: 0x7a6a54, tile: TILE.cave, fog: '#0e0b08', amb: [1, .9, .76] },
};
function newCell(id, name, th) { return { id, name, outdoor: false, dungeon: true, group: new THREE.Group(), gb: new GB(), hgt: () => 0, col: new CGrid(8), objs: [], lights: [], ents: [], spots: {}, lamps: [], fires: [], emit: [], plat: [], graves: [], mobs: [], amb: { fog: th.fog, near: 16, far: 50, sun: th.amb, shade: [.32, .3, .34] } }; }
// map: rows of characters. '#' rock, anything else floor. 'E' the way out; 'w' water; others handled by fill(c, ch, x, z, put)
export function dungeon(id, name, map, theme, out, fill) {
  const th = THEMES[theme], c = newCell(id, name, th), gb = c.gb, rows = map.length, cols = map[0].length;
  const at = (i, j) => (map[j] || '')[i] || '#', floor = (i, j) => at(i, j) !== '#', px = i => (i - cols / 2) * S4 + 2, pz = j => (j - rows / 2) * S4 + 2;
  const rough = isRough(theme) && !id.startsWith('grim') ? [] : null, sconces = new Set(), pool = [], sconce = (x, z) => { if (!torch(gb, x, z)) { gb.box(.1, .4, .1, { p: [x, 2.1, z], col: 0x3a2a1a }); gb.ico(.13, 0, { p: [x, 2.4, z], col: 0xffb040, glow: 1 }); } c.fires.push({ x, y: 2.4, z }); };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = px(i), z = pz(j), ch = at(i, j);
    if (!floor(i, j)) { let near = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (floor(i + a, j + b)) near = true; if (near) c.col.add({ x, z, hw: 2, hd: 2, yaw: 0 }); continue; }
    gb.plane(S4, S4, { p: [x, 0, z], r: [-Math.PI / 2, 0, 0], col: th.floor, tile: th.tile, uvS: .5 });
    if (rough) { for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (!floor(i + a, j + b)) rough.push([x + a * 2, z + b * 2, a, b, i, j]); } else {
    if (!floor(i, j - 1)) gb.plane(S4, 4.4, { p: [x, 2.2, z - 2], col: th.wall, tile: TILE.stone, uvS: .4 }); if (!floor(i, j + 1)) gb.plane(S4, 4.4, { p: [x, 2.2, z + 2], r: [0, Math.PI, 0], col: th.wall, tile: TILE.stone, uvS: .4 });
    if (!floor(i - 1, j)) gb.plane(S4, 4.4, { p: [x - 2, 2.2, z], r: [0, Math.PI / 2, 0], col: th.wall, tile: TILE.stone, uvS: .4 }); if (!floor(i + 1, j)) gb.plane(S4, 4.4, { p: [x + 2, 2.2, z], r: [0, -Math.PI / 2, 0], col: th.wall, tile: TILE.stone, uvS: .4 }); }
    if (ch === 'w') pool.push([x, z]);
    if (ch === 'E') { c.spots.in = { x, z: z - 1 }; if (!stand(c, 'd_up', { p: [x, 0, z + 2], ry: Math.PI, t: [th.wall[1]], sd: 1 })) { gb.push(x, 0, z + 1.9); gb.box(2, 2.7, .2, { p: [0, 1.35, 0], col: 0x4a3020 }); gb.plane(1.5, 2.3, { p: [0, 1.15, -.12], r: [0, Math.PI, 0], col: 0xcfe4f4, glow: 1 }); gb.pop(); }
      c.objs.push({ kind: 'door', x, y: 0, z: z + 1.2, r: 1.8, to: 'vale', out, name: 'Out' }); c.fires.push({ x, y: 2.2, z: z + 1, c: [.7, .85, 1], day: 1 }); }
    if ((i * 7 + j * 3) % 11 === 0 && ch === '.' && !floor(i, j - 1)) { sconce(x + .8, z - 1.75); sconces.add(i + ',' + j); }
    fill?.(c, ch, x, z, { gb, sconce, px, pz }); }
  gb.plane(cols * S4 + 60, rows * S4 + 60, { p: [0, -.06, 0], r: [-Math.PI / 2, 0, 0], col: 0x1a1612, tile: TILE.cave, uvS: .25 });
  const hung = new Set(); dressGrid(c, gb, { rows, cols, at, px, pz, kind: theme, W: th.wall, H: 4.4, sconces, hung, rough: !!rough, mid: /_d\d$/.test(id) }); if (rough) { for (const k of sconces) hung.add(k + ',0,-1'); roughWalls(gb, theme, rough, at, hung, th.wall); }
  if (pool.length) { const w = WATER[theme] || WATER.sea, m = poolWater(pool, (a, b) => at(Math.round((a - 2) / S4 + cols / 2), Math.round((b - 2) / S4 + rows / 2)) === 'w', { deep: w[0], shallow: w[1], rock: (a, b) => !floor(Math.round((a - 2) / S4 + cols / 2), Math.round((b - 2) / S4 + rows / 2)) }); m.renderOrder = 2; c.group.add(m); }
  c.group.add(gb.mesh(M.worldIn)); c.gb = null; for (const o of c.loose || []) { o.mesh = itemMesh(o.item); o.mesh.position.set(o.x, o.y, o.z); c.group.add(o.mesh); }
  return c;
}
const box = (gb, c, x, z, w, h, d, col, solid = true) => { gb.box(w, h, d, { p: [x, h / 2, z], col }); if (solid) c.col.add({ x, z, hw: w / 2, hd: d / 2, yaw: 0, low: h < 1 }); };
const spot = k => G.cells.vale?.spots[k];
const BUILD = {
  lighthouse: () => { const s = spot('lighthouse');
    return dungeon('lighthouse', 'The Gullwatch Light', [
      '###########',
      '#G...K...c#',
      '#.###.###.#',
      '#.#w..w.#.#',
      '#.#ww.ww#.#',
      '#...m.m...#',
      '###.###.###',
      '#m.....m..#',
      '#.##.E.##.#',
      '###########'], 'white', { x: s.x, z: s.z - 4, yaw: Math.PI }, (c, ch, x, z, { gb, sconce }) => {
      if (ch === 'G') { gb.cyl(.9, 1.1, 1.2, 10, { p: [x, .6, z], col: [0x8a7a5a, 0xd9a441] }); gb.cyl(.7, .7, 1.4, 10, { p: [x, 1.9, z], col: 0xfff6c8, glow: 1, open: true }); c.col.add({ x, z, r: 1.1 }); c.fires.push({ x, y: 2, z, c: [1, .95, .6], day: 1 });
        c.objs.push({ kind: 'touch', id: 'greatlamp', x: x + 1.6, y: 0, z, r: 2.2, name: 'The Great Lamp', verb: 'Light', act: () => X.greatLamp?.() }); }
      if (ch === 'K') c.mobs.push({ mob: 'drownedkeeper', x, z });
      // Keep all six guards and their defeat keys. The first bend screens
      // the stair. The two flanks cover the lamp and the keeper's chest.
      if (ch === 'm') {
        const side = x < 0 ? -1 : 1;
        if (z > 4) c.mobs.push({ mob: 'drowned', x: -16, z: 2 }, { mob: 'drowned', x: 16, z: 2 });
        else c.mobs.push({ mob: 'drowned', x: 16 * side, z: -4 }, { mob: 'drowned', x: 16 * side, z: -10 });
      }
      if (ch === 'c') PH.container('chest', 'chestGood', x, z - 1.2, 0, { cell: c, y: 0, name: "The Keeper's Chest", id: 'keeperchest', items: [['b_keeperlog', 1], ['gold', 40]] });
      if (ch === 'w' && hash2(x, z, 3) < .3) c.mobs.push({ mob: 'crab', x, z }); }); },
  kell: () => { const s = spot('fortkell');
    return dungeon('kell', 'The Undercroft of Fort Kell', [
      '#############',
      '#..T....#..s#',
      '#.....s.#.#.#',
      '#####.###.#.#',
      '#s........#.#',
      '#.##.####.#.#',
      '#.#...c.#...#',
      '#.#.#.#.#####',
      '#...#E#.....#',
      '#############'], 'stone', { x: s.x, z: s.z + 4, yaw: 0 }, (c, ch, x, z, { gb }) => {
      if (ch === 's') c.mobs.push({ mob: 'skeleton', x, z }, { mob: 'skelarcher', x: x + 1.5, z: z + 1 });
      if (ch === 'T') { box(gb, c, x, z, 2.4, .9, 1.4, [0x6a6f7c, 0xa8adb8]); c.mobs.push({ mob: 'kellcaptain', x: x + 3, z }); PH.container('chest', 'chestGood', x, z + 2, 0, { cell: c, y: 0, name: "Captain Kell's Tomb", id: 'kelltomb', items: [['w_kelloath', 1], ['gold', 80]] }); }
      if (ch === 'c') PH.container('chest', 'chest', x, z, 0, { cell: c, y: 0, lock: 2 }); }); },
  grim: () => { const s = spot('fortgrim');
    return dungeon('grim', 'The Cellars of Fort Grimhold', [
      '###########',
      '#ww..C..ww#',
      '#w.......w#',
      '#...###...#',
      '#m..#c#..m#',
      '#...#.#...#',
      '##.##.##.##',
      '#.........#',
      '#####E#####',
      '###########'], 'sea', { x: s.x, z: s.z + 4, yaw: 0 }, (c, ch, x, z) => {
      if (ch === 'C') { c.mobs.push({ mob: 'drownedcap', x, z }); PH.container('chest', 'chestGood', x, z - 1.4, 0, { cell: c, y: 0, name: "The Captain's Strongbox", id: 'grimbox', items: [['x_redds', 1], ['gold', 120], ['gem_pearl', 2]] }); }
      if (ch === 'm') c.mobs.push({ mob: 'drowned', x, z }, { mob: 'drowned', x, z: z + 1.6 });
      if (ch === 'c') PH.container('chest', 'chest', x, z, 0, { cell: c, y: 0, lock: 3 }); }); },
};
X.buildCell = id => BUILD[id]?.() || null;
export function enterDungeon(id, back) { Gm.enterCell(id, { back }); return true; }
X.fortDoor = k => { const s = spot(k); return enterDungeon(k === 'fortkell' ? 'kell' : 'grim', { x: s.x, z: s.z + 4, yaw: 0 }); };
