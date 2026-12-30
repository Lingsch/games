// Wayfarer: the south, the Thornwild (Build 6.5). Jungle and ruins down the river, ruled by rival temples of warrior
// women. No men past the water: a man gets in disguised (Aldous's sister's veil) or as a prisoner (the Thorn
// Stockade, and the pit, and a debt to the Moon Temple). The Temple of the Sun in Itzala, under High Priestess Ixmel,
// wants to wake the god in the ruins; the Moon Temple, under the Mother-of-Moons, has kept it asleep for a thousand
// years. The god is the Thornwild's counting-machine, wrapped in a jungle that grows when it hums.
//   south1 to south12: Down the River; No Men Past the Water; Two Temples; the Heart-Seed; the Moon's Warning; the
//   Drowned Steps; the Thorn Sisters; What the God Is; the Sunken Throne; the High Priestess; the Green Father; the
//   Thornwild's Queen. If the south falls (thirty days away), the god wakes and its people become godlings.
import { great } from './propart.js';
import { animate, buildHuman, disposeModel, makeLook } from './chars.js';
import { G, S, X, on, dayOf, hourOf, TAU, hash2 } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { EXTRA, PH, BUILDINGS } from './places.js';
import { flat, addPlant } from './world.js';
import { SPAWNS, NPCS, whereIs, npcAlive } from './people.js';
import { calamitySpawns } from './lands.js';
import { Q } from './quests.js';
import { COMP } from './companions.js';
import { ROM, addCourt, addLater } from './marriage.js';
import { card, bind, open, close } from './ui.js';
import { dungeon, enterDungeon } from './seadungeons.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const night = () => { const h = hourOf(); return h >= 20 || h < 4.5; };
const near = (q, r) => { const p = G.player; return !!q && !!p && G.cell?.id === 'vale' && Math.hypot(p.x - q.x, p.z - q.z) < r; };
const male = () => !S.look?.female;
const passes = () => !male() || flag('southSworn') || (flag('southVeil') && R.isEquipped('c_veil'));
const say = (title, lines, foot) => card({ title, cls: 'sm', body: lines.map(l => `<p class="say">${l}</p>`).join(''), foot: foot || '<button data-a="close">Go on</button>' });
const SW = () => S.world.south || (S.world.south = {});

// ---------- the places ----------
function build(cell) {
  const { building, stat, container, lamp, pot, P, TILE, DARKW, WOOD, yOf, GB, M } = PH;
  const S4 = (x, z) => yOf(x, z), sp = (k, x, z) => { cell.spots[k] = { x, z }; }, g = cell.gb, at = (x, z, yaw, fn, dy = 0) => { g.push(x, S4(x, z) + dy, z, yaw); fn(g); g.pop(); };
  const wsObj = (id, name, x, z) => { stat(P.waystone, x, z, 0, 1.3); cell.objs.push({ kind: 'waystone', x, y: S4(x, z), z, r: 2.6, name, id }); };
  const touch = (id, x, z, name, verb, act, o = {}) => { const ob = { kind: 'touch', id, x, y: S4(x, z), z, r: o.r || 2.4, name, verb, act }; cell.objs.push(ob); return ob; };
  const big = (n, x, z, yaw, R, was, o = null, s = 1, file = 'south', dy = 0) => { g.push(x, S4(x, z) + dy, z, yaw, s); great(g, n, was, file, R, o); g.pop(); };      // a structure: its model from art/props/south.bin near by, the plain shape from afar
  const STONE = [0x7a8a6a, 0xb8c0a0], VINE = 0x3a7a32;
  // A net stretched across two pegs, with a cork line and lead weights.
  const rack = (id, f, dx, dz, name, act) => {
    const x = f.x + dx, z = f.z + dz;
    stat(g => {
      for (const side of [-1, 1]) g.cyl(.075, .11, 2.05, 7, { p: [side * 1.24, 1, 0], col: DARKW });
      for (let i = 0; i <= 12; i++) {
        const u = (i - 6) * .2, fall = .17 * (1 - u * u / 1.44);
        g.box(.017, 1.14, .017, { p: [u, 1.22 - fall, 0], col: 0xa99a69 });
        if (i % 2 === 0) {
          g.ico(.086, 1, { p: [u, 1.79 - fall, 0], col: 0xe7a04e });
          g.ico(.06, 0, { p: [u, .65 - fall, 0], col: 0x535661 });
        }
      }
      for (let i = 0; i <= 6; i++) for (const side of [-1, 1]) {
        g.box(1.26, i === 6 ? .042 : .02, .022, { p: [side * .62, .52 + i * .19, 0], r: [0, 0, side * .14], col: 0xd6c58e });
      }
    }, x, z, 0, { hw: 1.32, hd: .14 });
    touch(id, x, z + .32, name, 'Inspect', act);
  };
  rack('riverpost', flat('dock'), 4, 1, 'Dunmere Ferry and Net Rack', ferryPost);
  rack('amanet', flat('landing'), 8, -3, 'The Net Rack', landingNet);
  touch('wardenpost', -749, -471.3, 'The Warden’s Orders', 'Read', wardenPost);
  // The six shaded plants are on the inner ring, clear of the ruined columns.
  for (let i = 0; i < 6; i++) {
    const a = i * .58, f = flat('apes');
    addPlant('moonmoss', f.x + Math.cos(a) * 7, f.z - Math.sin(a) * 7, 'ape_moss_' + i);
  }
  // the Landing: a jetty, the Warden's hut, the boat back up the river
  { const f = flat('landing'), x0 = f.x, z0 = f.z; big('j_jetty', x0 + 16, z0 - 14, -.5, 90, g2 => { g2.box(3, .25, 14, { p: [0, 1.6, 0], col: WOOD, tile: TILE.planks, uvS: .6 }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) g2.cyl(.14, .16, 4, 6, { p: [s * 1.3, -.2, -6 + i * 3], col: DARKW }); }, null, 1, 'south', -S4(x0 + 16, z0 - 14));
    building('sland', "The Warden's Hut", x0 - 8, z0 + 2, Math.PI / 2, { style: 'log', roof: 0x3a6a2a, wall: 0xc8b088, h: 2.5, w: 5.5, d: 4.5, owner: 'kaya', lock: 1 });
    touch('southboat', x0 + 18, z0 - 18, 'The River Boat', 'Go back up the river', () => X.riverUp?.()); wsObj('landing', 'Landing Waystone', x0 + 4, z0 + 6); sp('landing', x0, z0 + 6);
    cell.col.add({ x: x0 + 3, z: z0 - 4, r: .5 }); big('j_post', x0 + 3, z0 - 4, 0, 60, g2 => { g2.box(.6, 3, .6, { p: [0, 1.5, 0], col: STONE, tile: TILE.stone, uvS: .4 }); g2.sph(.5, 8, 6, { p: [0, 3.3, 0], col: 0xe8e0c0 }); }); }
  // the Thorn Stockade: where men who come past the water end up
  { const f = flat('stockade'), x0 = f.x, z0 = f.z, n = 20;
    for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.abs(a - Math.PI * .25) < .3) continue; const x = x0 + Math.cos(a) * 17, z = z0 + Math.sin(a) * 17; big('j_stake', x, z, Math.PI / 2 - a, 60, g2 => { g2.cyl(.2, .24, 3.6, 6, { p: [0, 1.6, 0], col: [0x5a4a2a, 0x8a7a4a], tile: TILE.bark, uvS: .6 }); g2.cone(.22, .6, 6, { p: [0, 3.6, 0], col: 0x5a4a2a }); for (let k = 0; k < 3; k++) g2.cone(.05, .5, 4, { p: [0, 1 + k, .2], r: [Math.PI / 2, 0, 0], col: 0x3a5a2a }); }); cell.col.add({ x, z, r: .5 }); }
    for (const [dx, dz] of [[-8, -6], [8, -6]]) for (const [ox, oz, hw, hd] of [[-1.25, 0, .1, 1.3], [1.25, 0, .1, 1.3], [0, -1.25, 1.3, .1], [0, 1.25, 1.3, .1]]) cell.col.add({ x: x0 + dx + ox, z: z0 + dz + oz, hw, hd, yaw: 0, low: true });
    for (const [dx, dz] of [[-8, -6], [8, -6]]) big('j_cage', x0 + dx, z0 + dz, 0, 60, g2 => { for (let i = 0; i < 5; i++) for (const s of [-1, 1]) g2.cyl(.05, .05, 2.4, 4, { p: [s * 1.2, 1.2, -1.2 + i * .6], col: DARKW }); g2.box(2.6,.14,2.6,{p:[0,2.4,0],col:DARKW});
    for(const d of [-1,1]) g2.box(1.8,.12,3.2,{p:[d*.78,2.86,0],r:[0,0,-d*.44],col:dx<0?0x476338:0x768037}); }, { t: [dx<0?0x5c8048:0x96a248] });
    big('j_pit', x0, z0 + 4, 0, 80, g2 => { g2.torus(5, .3, 6, 24, { p: [0, .5, 0], r: [Math.PI / 2, 0, 0], col: [0x6a5a3a, 0x9a8a5a] }); }, null, [1, .58, 1]); sp('stockade', x0, z0 + 4); sp('stockpit', x0, z0 + 4); }
  // Itzala: the Sun's city, round a stepped pyramid
  { const f = flat('itzala'), cx = f.x, cz = f.z;
    big('j_pyramid', cx, cz - 20, 0, 170, g2 => { for (let i = 0; i < 5; i++) g2.box(26 - i * 5, 3, 22 - i * 4, { p: [0, 1.5 + i * 3, 0], col: STONE, tile: TILE.stone, uvS: .35 }); g2.box(5, 15, 3, { p: [0, 7.5, 11.5], r: [.62, 0, 0], col: [0x6a7a5a, 0xa8b090], tile: TILE.stone, uvS: .4 }); g2.box(6, 3.6, 5, { p: [0, 16.8, -1], col: [0x8a6a3a, 0xd9a441] }); g2.ico(1.2, 1, { p: [0, 19.6, -1], col: 0xffcf40, glow: 1 }); for (let i = 0; i < 4; i++) g2.box(.3, 2.6, 26 - i * 5, { p: [13 - i * 2.5, 2 + i * 3, 0], col: VINE }); });
    cell.col.add({ x: cx, z: cz - 20, hw: 13, hd: 11, yaw: 0 }); cell.col.add({ x: cx, z: cz - 8.4, hw: 3.4, hd: 2.4, yaw: 0 }); cell.fires.push({ x: cx, y: f.y + 19, z: cz - 21, c: [1, .8, .3] });
    cell.objs.push({ kind: 'touch', id: 'suntemple', x: cx, y: f.y, z: cz - 6.6, r: 3, name: 'The Temple of the Sun', verb: 'Enter', act: () => X.sunTemple?.() });
    const W = { style: 'stone', wall: 0xc8c0a0, roof: 0x3a7a32 };
    for (const [k, n, x, z, yaw, o] of [['sstore', "Ama's Trade-House", cx - 22, cz + 8, Math.PI / 2, { ...W, w: 9, d: 7, kind: 'store', owner: 'ama', sign: 0xd9a441, hours: [8, 19] }], ['sinn', 'The Green Cup', cx + 22, cz + 8, -Math.PI / 2, { ...W, w: 11, d: 8, kind: 'inn', owner: 'zeli', sign: 0x3f8f52, hours: [6, 26] }],
      ['ssmith', "Oro's Forge", cx - 24, cz + 26, Math.PI / 2, { ...W, w: 8, d: 7, kind: 'smithy', owner: 'oro', sign: 0x5a5a68, hours: [7, 20] }], ['shouse1', 'A Warrior House', cx + 24, cz + 28, -Math.PI / 2, { ...W, w: 8, d: 6, owner: 'nobody', lock: 2 }], ['shouse2', 'A Weaver House', cx, cz + 38, Math.PI, { ...W, w: 7, d: 6, owner: 'nobody', lock: 1 }]]) building(k, n, x, z, yaw, o);
    for (const [x, z] of [[-12, 4], [12, 4], [-12, 22], [12, 22]]) big('j_torch', cx + x, cz + z, 0, 60, g2 => { g2.cyl(.12, .14, 2.6, 6, { p: [0, 1.3, 0], col: DARKW }); g2.cyl(.3, .2, .5, 8, { p: [0, 2.8, 0], col: [0x8a6a3a, 0xd9a441] }); });
    for (const [x, z] of [[-12, 4], [12, 4], [-12, 22], [12, 22]]) cell.fires.push({ x: cx + x, y: f.y + 3, z: cz + z });
    wsObj('itzala', 'Itzala Waystone', cx - 5, cz + 12); stat(P.board, cx + 6, cz + 12, 0, { hw: 1, hd: .2 }); cell.objs.push({ kind: 'board', x: cx + 6, y: f.y, z: cz + 12.8, r: 2.2, name: 'Temple Notices' });
    for (const [x, z, big] of [[-8, 14], [9, 16, 1], [-26, 0]]) pot(cell, cx + x, cz + z, { big, owner: 'town' }); sp('itzala', cx, cz + 14); }
  // the Moon Temple: round, pale, older
  { const f = flat('moontemple'), x0 = f.x, z0 = f.z;
    for (const [r, h] of [[10.3, .26], [9.75, .52], [9.25, .78], [8.75, 1.02]]) cell.plat.push({ x: x0, z: z0 - 4, r, y: S4(x0, z0 - 4) + h });      // four low steps up to its floor
    big('j_moon', x0, z0 - 4, 0, 140, g2 => { g2.cyl(9, 9.5, 1, 24, { p: [0, .5, 0], col: [0xb8b8c8, 0xe8e8f0], tile: TILE.stone, uvS: .35 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g2.cyl(.4, .45, 5, 8, { p: [Math.cos(a) * 7.5, 3.5, Math.sin(a) * 7.5], col: [0xb8b8c8, 0xe8e8f0], tile: TILE.stone, uvS: .4 }); } g2.torus(7.5, .5, 6, 24, { p: [0, 6.2, 0], r: [Math.PI / 2, 0, 0], col: [0xa8a8b8, 0xd8d8e8] }); g2.cyl(.9, .9, .2, 20, { p: [0, 1.1, 0], col: 0xe8f0ff, glow: .6 }); });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cell.col.add({ x: x0 + Math.cos(a) * 7.5, z: z0 - 4 + Math.sin(a) * 7.5, r: .5 }); } cell.fires.push({ x: x0, y: f.y + 2, z: z0 - 4, c: [.28, .33, .42], day: 1 });
    building('smoon', 'The Moon House', x0 + 16, z0 + 4, -Math.PI / 2, { style: 'stone', wall: 0xd8d8e0, roof: 0x5a6a9a, w: 8, d: 7, kind: 'temple', owner: 'tahla', hours: [0, 24] });
    sp('moontemple', x0, z0 + 8); }
  // ruins: the Ape Ruins, the Sun Shrine (the way down to the Drowned Steps), the Sunken Throne
  { const f = flat('apes'), x0 = f.x, z0 = f.z; for (let i = 0; i < 8; i++) { const a = i * .8; stat(gg => P.pillar(gg, 3 + (i * 5 % 3), i % 2 === 0), x0 + Math.cos(a) * 10, z0 + Math.sin(a) * 10, a, .7); }
    big('j_altar', x0, z0, .3, 70, g2 => { g2.box(3, 1.2, 2, { p: [0, .6, 0], col: STONE, tile: TILE.stone, uvS: .4 }); g2.ico(.5, 1, { p: [0, 1.6, 0], col: 0x7aff6a, glow: .8 }); }); cell.col.add({ x: x0, z: z0, hw: 1.6, hd: 1.1, yaw: .3 });
    touch('heartseed', x0, z0 + 2, 'An Altar with a Green Light', 'Take', () => X.heartSeed?.()); sp('apes', x0, z0 + 10); }
  { const f = flat('sunshrine'), x0 = f.x, z0 = f.z; big('j_shrine', x0, z0, 0, 110, g2 => { g2.box(6, 3, 6, { p: [0, 1.5, 0], col: STONE, tile: TILE.stone, uvS: .4 }); g2.box(2, 2.6, .2, { p: [0, 1.3, 3.05], col: 0x0a0c08 }); for (let i = 0; i < 4; i++) g2.box(.3, 3, 6.2, { p: [-3 + i * 2, 1.6, 0], col: VINE }); });
    cell.col.add({ x: x0, z: z0, hw: 3, hd: 3, yaw: 0 }); touch('stepsdoor', x0, z0 + 4.2, 'The Sun Shrine', 'Go down', () => X.stepsDoor?.()); sp('sunshrine', x0, z0 + 8); }
  { const f = flat('throne'), x0 = f.x, z0 = f.z; big('j_throne', x0, z0 - 8, .2, 170, g2 => { g2.sph(1, 14, 10, { p: [0, 5, 0], s: [8, 7, 7], col: STONE, tile: TILE.stone, uvS: .3 }); g2.box(5, 1.2, 1, { p: [0, 7, 6.4], col: 0x1a1a14 }); for (const s of [-1, 1]) g2.sph(1, 8, 6, { p: [s * 2.6, 8.6, 6], s: [1.2, .7, .4], col: 0x0a0a08 }); g2.box(3, 2.6, .3, { p: [0, 1.3, 6.8], col: 0x050604 }); for (let i = 0; i < 8; i++) g2.box(.4, 10, .4, { p: [-6 + i * 1.7, 5, 5 - (i % 3)], r: [0, 0, (i % 2 - .5) * .4], col: VINE }); });
    cell.col.add({ x: x0, z: z0 - 8, r: 7 }); touch('thronedoor', x0 + 1.4, z0 - 1, 'The Mouth of the Sleeper', 'Go in', () => X.throneDoor?.()); sp('throne', x0, z0 + 8); }
}
EXTRA.push(build);

// ---------- getting there: down the river from Dunmere, and back ----------
const riverOpen = () => S.lvl >= 5 || !!flag('valeFell') || !!st('south1');
const fare = () => flag('freeRiver') ? 0 : 40;
const mooring = id => G.cells.vale?.objs?.find(o => o.id === id);
const beside = o => o && near(o, (o.r || 2.4) + 3);
function buyCrossing() {
  if (!riverOpen()) return false;
  const price = fare();
  if (price && !R.removeItem('gold', price)) {
    X.toast?.('The boatman needs forty coin for the crossing.', 'warn');
    return false;
  }
  close(); X.riverDown(); return true;
}
topic('aldous', 'Take me down the river, south', () => riverOpen() && !S.world.moved?.aldous,
  () => [flag('freeRiver') ? 'You carried Ama’s letter for me. You keep your money. I still have that net to mend.' :
    'It takes eighteen hours, down past the lake and into the jungle. Forty coin. My sister Ama went there twenty years ago. She went for a month.',
    ...(male() && !flag('southSworn') ? ['They shut men up in the stockade. Ama sent me a veil once, for a joke, in case I came to see her. You can have it. I never went.'] : [])], null,
  () => [{ t: fare() ? 'Forty coin. Go.' : 'Go. (free)', then: () => buyCrossing() ? null : { lines: ['It is forty. I am sorry. I have to buy rope.'] } },
    { t: 'Not yet.', then: () => null }]);
X.riverDown = () => {
  const f = flat('landing');
  if (!flag('godWoke')) {
    if (!st('south1')) set('south1', 10);
    if (male() && !flag('southSworn') && !has('c_veil')) give('c_veil');
    if (!S.track || st(S.track) >= 99) S.track = 'south1';
    X.followSouth?.();
  }
  // Saving while still at the old dock could charge a second fare on reload.
  Gm.passTime(18, false, true);
  Gm.enterCell('vale', { x: f.x + 12, z: f.z - 10, yaw: Math.PI * .75 });
  X.toast?.('Eighteen hours downriver. By the last bend the branches meet overhead.', 'quest');
  return true;
};
X.riverUp = () => {
  const s = spot('dock') || { x: -18, z: 234 };
  Gm.passTime(18, false, true);
  Gm.enterCell('vale', { x: s.x, z: s.z - 4, yaw: Math.PI });
  X.toast?.('Eighteen hours upriver to Dunmere. It rains the whole way.', 'quest');
  return true;
};
// Local substitutes never bring a dead or displaced actor back to life.
const ixmelAway = () => st('south9') >= 10 && !(flag('southDone') && flag('southDark'));
const absent = key => !npcAlive(key) || !!S.world.moved?.[key] || S.npc[key]?.jail > dayOf() ||
  (key === 'ixmel' && ixmelAway());
const templeBoard = () => G.cells.vale?.objs?.find(o => o.kind === 'board' && o.name === 'Temple Notices');
X.southFallback = key => {
  if (!absent(key)) return null;
  if (key === 'aldous') return southPoint(mooring('riverpost') || spot('dock'),
    'Read the ferry sign at Dunmere. The trip takes eighteen hours' + (fare() ? ' and costs forty coin.' : '. My fare is paid.'));
  if (flag('godWoke')) return null;
  if (key === 'kaya') return southPoint(mooring('wardenpost') || spot('landing'), 'Read the Warden’s orders on the stone post at the Landing.');
  if (key === 'ixmel' || key === 'tahla') return southPoint(templeBoard() || spot('itzala'),
    'Read the ' + (key === 'ixmel' ? 'Sun' : 'Moon') + ' Temple notice on the board beside the Itzala waystone.');
  return null;
};
function allowEntry(veil) {
  if (st('south1') !== 10 || st('south2') === 20 || flag('godWoke')) return false;
  if (veil) {
    if (!has('c_veil')) return false;
    if (!R.isEquipped('c_veil')) R.equip('c_veil');
    setFlag('southVeil');
  }
  if (!passes()) return false;
  set('south1', 100); set('south2', 100);
  if (!st('south3')) set('south3', 10);
  southSave(); return true;
}
function wardenPost(o) {
  const world = S.world;
  if (flag('godWoke')) { X.toast?.('The stone has split. A vine grows through the writing.'); return; }
  const admit = absent('kaya') && st('south1') === 10;
  const order = admit ? 'The relief guard is taking names at the post. Men must report to the stockade.' :
    st('south1') === 10 ? 'Report to Warden Kaya at the jetty before going on.' :
      'The road leads to Itzala. The Sun Temple stands above the market.';
  const k = say('The Warden’s Orders', [order], (admit ? (passes() ? '<button data-a="enter">Sign the book</button>' :
    (has('c_veil') ? '<button data-a="veil">Wear the veil and sign</button>' : '') +
    '<button data-a="pit">Go to the stockade</button>') : '') + '<button data-a="close">Leave</button>');
  const apply = which => {
    if (!admit || S.world !== world || !beside(o) || !absent('kaya') || flag('godWoke') || st('south1') !== 10) return;
    close();
    if (which === 'pit') { set('south2', 20); X.captured(); }
    else allowEntry(which === 'veil');
  };
  bind(k, { enter: () => apply('enter'), veil: () => apply('veil'), pit: () => apply('pit') });
  open(k, { name: 'wardenpost' });
}
const noticeTasks = {
  meet: ['Read Ixmel’s appeal about the sour river.', 'Read the old account of the Sleeper.'],
  seed: ['Give the Heart-Seed to the Sun for 250 coin.', 'Entrust the Heart-Seed to the moon-pool.'],
  turn: ['Withdraw your pledge to the Sun. Defend the Moon Temple.'],
  raid: ['Report the Moon Temple’s defeat.', 'Report that the Moon Temple held.'],
  name: [null, 'Compare the name on the tablet with the oldest prayer.'],
  title: [null, 'Give your account of the Sunken Throne and collect your title.']
};
const proxy = key => key === 'tahla' && reportSouth() ? 'title' : X.southTask(key);
{
  const base = X.boardItems;
  X.boardItems = () => {
    const rows = base?.() || [], world = S.world;
    if (!world || flag('godWoke') || !beside(templeBoard())) return rows;
    for (const key of ['tahla', 'ixmel']) {
      if (!absent(key)) continue;
      const task = proxy(key), sun = key === 'ixmel';
      if (!task) continue;
      rows.unshift({
        title: sun ? 'Sun Temple dispatch' : 'Moon Temple dispatch',
        text: noticeTasks[task][sun ? 0 : 1],
        state: 'Select to act on this notice.',
        take() {
          if (S.world !== world || !beside(templeBoard()) || !absent(key) || proxy(key) !== task) return;
          if (task === 'title') { X.finishSouth(); X.followSouth(); return; }
          const line = X.southReport(key, task);
          if (line) X.toast?.(line, 'quest');
        }
      });
    }
    return rows;
  };
}

// ---------- the story ----------
// Keep map pins in world coordinates. The compass has a separate destination
// in each room, including an exit once the player has used the altar or tablet.
const southPoint = (p, text) => ({ x: p?.x, z: p?.z, text });
const southSite = (id, fallback, text) => southPoint(
  G.cells.vale?.objs?.find(o => o.id === id && !o.gone) || spot(fallback), text);
function southContact(key, fallback, text) {
  const replacement = X.southFallback?.(key);
  if (replacement) text = replacement.text;
  if ((key === 'ixmel' || (key === 'tahla' && replacement)) && !passes()) {
    text = (has('c_veil') && flag('southVeil') ? 'Wear the Jungle Veil before entering Itzala. '
      : 'The guards in Itzala will take me to the stockade. ') + text;
  }
  if (replacement) return southPoint(replacement, text);
  const live = G.cell?.id === 'vale' && Q.speakTo(key);
  const w = !live && whereIs(NPCS[key], hourOf());
  const at = live || (w?.cell === 'vale' ? w : w?.cell?.startsWith('in_') && BUILDINGS[w.cell.slice(3)]?.door);
  return { ...southPoint(at || spot(fallback), text), who: key };
}
function southRoute(next) {
  if (flag('godWoke')) return southSite('southboat', 'landing',
    'The Thornwild has fallen. The River Boat at the Landing can take me to Dunmere in eighteen hours.');
  if ((G.cell?.id === 'vale' || G.cell?.id?.startsWith('in_') && G.cell.backTo) && X.playerLand?.() === 'vale') {
    const fare = flag('freeRiver') ? 'Aldous takes me free now.' : 'The fare is forty coin.';
    return southContact('aldous', 'dock', `Ask Aldous in Dunmere for passage back to the Thornwild. ${fare} The trip takes eighteen hours.`);
  }
  return next();
}
function southRoom(id, c) {
  if (!c) return null;
  const ob = k => c.objs?.find(o => o.id === k && !o.gone);
  if (c.id === 'steps' || c.id === 'thronedeep') {
    if (!flag('godWoke')) {
      if (id === 'south6' && c.id === 'steps') return southPoint(ob('godtablet'), 'Read the tablet of green stone');
      if ((id === 'south10' || id === 'south11') && c.id === 'thronedeep') {
        if (inThrone(ixBoss)) return southPoint(ixBoss, 'Stop Ixmel');
        if (inThrone(gfather)) return southPoint(gfather, 'Fight the Green Father');
        if (S.world.south?.throneBattle?.delay > 0) return { x: 0, z: -6, text: 'Get clear. The Green Father is rising.' };
        const altar = ob('greenaltar');
        if (altar) return southPoint(altar, st('south11') === 20 ? 'Decide the fate of the Green' : 'Speak to ' + altar.name);
        return null;
      }
    }
    const door = c.objs?.find(o => o.kind === 'door' && o.to === 'vale' && !o.gone);
    return door && southPoint(door, c.id === 'steps' ? 'Return to the Sun Shrine' : 'Leave the Sunken Throne');
  }
  return null;
}
function southChapter(id, name, jobs, done) {
  const stages = { 100: done };
  for (const s in jobs) stages[s] = () => southRoute(jobs[s]).text;
  QD[id] = { name, stages, mark(s) {
    if (!jobs[s]) return null;
    const {x, z} = southRoute(jobs[s]);
    return x == null ? null : { x, z };
  }, localGoal(c = G.cell) {
    const job = jobs[st(id)];
    if (!job) return null;
    if (c?.dungeon || c?.id === 'steps' || c?.id === 'thronedeep') return southRoom(id, c);
    const {who} = southRoute(job);
    return who && Q.speakTo(who);
  } };
}
const landingJob = () => southContact('kaya', 'landing', male()
  ? 'Tell Warden Kaya I came down the river. I can try the veil or let her take me to the stockade. The boat goes back to Dunmere in eighteen hours.'
  : 'Tell Warden Kaya I came down the river. If I need to go back to Dunmere, the boat at the Landing takes eighteen hours.');
const templesJob = () => flag('metIxmel')
  ? southContact('tahla', 'moontemple', 'Hear Tahla at the Moon Temple, northeast of Itzala. Ixmel says the river is making her people ill.')
  : southContact('ixmel', 'itzala', 'Ask Ixmel who rules Itzala. She stands at the foot of the Sun Temple steps.');
const lostSeed = () => southSite('heartseed', 'apes', 'Look for the missing Heart-Seed at the altar in the Ape Ruins.');
function raidJob() {
  const locked = S.quests.south7?.side;
  const sun = locked ? locked === 'sun' : S.world.south?.seed === 'sun' && !flag('turnedSun');
  const battle = sun ? 'Fight the Moon Guard at the Moon Temple' : 'Defend the Moon Temple from the Thorn Sisters';
  if (locked) return southPoint(X.southEnemy?.('south7') || spot('moontemple'), battle + '. The fighting has already begun.');
  const change = sun && (X.southFallback?.('ixmel') ? 'leave word on the board in Itzala' : 'tell Ixmel');
  return southPoint(spot('moontemple'), battle + ' after 8 pm. The raid can start any night before half past four in the morning.' +
    (change ? ` If I mean to change sides, I must ${change} before the fighting starts.` : ''));
}
const raidReport = () => S.world.south?.raid === 'fell'
  ? southContact('ixmel', 'itzala', 'Report the fall of the Moon Temple to Ixmel in Itzala.')
  : southContact('tahla', 'moontemple', 'Tell Tahla at the Moon Temple that the Thorn Sisters are gone.');
const throneJob = text => southSite('thronedoor', 'throne', text);

southChapter('south1', 'Down the River', { 10: landingJob }, 'I came down the river into the Thornwild.');
southChapter('south2', 'No Men Past the Water', { 10: landingJob,
  20: () => southPoint(X.southEnemy?.('south2') || spot('stockpit'),
    `Fight round ${Math.min(3, (S.world.south?.pit || 0) + 1)} of 3 in the stockade pit. If I survive, somebody may pay my way out.`)
}, () => flag('southSworn') ? 'The Mother-of-Moons bought my freedom. Her oath lets me walk the Thornwild.' : 'I passed the Landing.');
southChapter('south3', 'Two Temples', { 10: templesJob, 20: templesJob },
  'I heard both temples out. The two women could scarcely have been more polite about a war that has lasted a hundred years.');
southChapter('south4', 'The Heart-Seed', {
  10: () => {
    const foe = X.southEnemy?.('south4');
    if (foe) return southPoint(foe, 'Defeat the apes guarding the altar.');
    return southSite('heartseed', 'apes', S.world.south?.apesDone
      ? 'Take the Heart-Seed from the altar in the Ape Ruins.'
      : 'Find the green altar in the Ape Ruins southwest of Itzala. The apes guard the Heart-Seed.');
  },
  20: () => !has('x_heartseed') ? lostSeed() : southContact('ixmel', 'itzala', st('south5') === 100
    ? 'Take the Heart-Seed to Ixmel in Itzala.'
    : 'Take the seed to Ixmel or hear Tahla first. The road to Itzala leads to Ixmel. I can follow The Moon’s Warning to find Tahla.')
}, () => S.world.south?.seed === 'sun' ? 'I gave the Heart-Seed to Ixmel.' : 'I gave the Heart-Seed to Tahla.');
southChapter('south5', "The Moon's Warning", {
  10: () => !has('x_heartseed') ? lostSeed() : southContact('tahla', 'moontemple',
    'Show Tahla the Heart-Seed at the Moon Temple. I can still take it to Ixmel after hearing her out.')
}, 'I chose who should keep the Heart-Seed.');
southChapter('south6', 'The Drowned Steps', {
  10: () => southSite('stepsdoor', 'sunshrine', 'Read the tablet beneath the Sun Shrine. The shrine stands southwest of the Moon Temple. Both temples want the name carved into the stone.')
}, 'The tablet at the foot of the steps bore one name, the Green That Counts.');
southChapter('south7', 'The Thorn Sisters', { 10: raidJob, 20: raidReport },
  () => S.world.south?.raid === 'fell' ? 'I helped the Thorn Sisters take the Moon Temple.' : 'I helped Tahla hold the Moon Temple.');
southChapter('south8', 'What the God Is', {
  10: () => st('south7') === 10 ? raidJob() : st('south7') === 20 ? raidReport()
    : southContact('tahla', 'moontemple', 'Tell Tahla the god’s name at the Moon Temple. She may know what the tablet means.')
}, 'A machine under the jungle makes things grow when it hums. Ixmel means to wake it.');
southChapter('south9', 'The Sunken Throne', {
  10: () => throneJob('Enter the mouth of the great stone head at the Sunken Throne. Ixmel went there dressed in white, singing.')
}, 'I went in at the mouth of the stone head.');
southChapter('south10', 'The High Priestess', {
  10: () => throneJob('Find Ixmel at the heart of the Sunken Throne. The roots in the walls move in time with her song.')
}, () => flag('southDark') ? 'I took Ixmel’s hand.' : 'Ixmel sang until she fell.');
southChapter('south11', 'The Green That Counts', {
  10: () => throneJob('Face the Green Father inside the Sunken Throne. It has made itself a body of roots and stone.'),
  20: () => throneJob('Go back to the altar inside the Sunken Throne. Something is still beating under the roots.')
}, () => ({ sleep: 'I sang it back to sleep.', break: 'I broke its heart.', rule: 'I took the Green for myself.' })[S.world.south?.end] || 'I decided the fate of the Green.');
southChapter('south12', "The Thornwild's Queen", {
  10: () => southContact('tahla', 'moontemple', 'Tell Tahla at the Moon Temple what happened under the throne.')
}, () => S.world.southTitle ? `They call me ${S.world.southTitle} now.` : 'The Thornwild has somebody to speak for it again.');

// Once a pinned chapter closes, follow the next open chapter. A return to the
// pit can interrupt a later chapter. Leave side jobs and a muted compass alone.
const southOrder = Array.from({length: 12}, (_, i) => 'south' + (i + 1));
X.followSouth = () => {
  if (!southOrder.includes(S.track) || !S.quests) return;
  if (st('south2') === 20) S.track = 'south2';
  else if (st(S.track) >= 99) S.track = southOrder.find(k => st(k) > 0 && st(k) < 99) || null;
};
on('enter', X.followSouth);
{ const previous = X.questTick; X.questTick = dt => { previous?.(dt); X.followSouth(); }; }
// the Landing
topic('kaya', 'I came down the river', () => st('south1') === 10 && !flag('godWoke'), () => male() ? ['Stop there, please. Do not get out yet. You are a man, and no man may come past the water. I did not make that law. My mother stood here before me, and hers before that, and none of us made it.', 'I can take you to the stockade. They keep men there, and sometimes somebody buys one. Or you can turn round, and I will push the boat off for you. Or you might be somebody else, when I look again. I have to look at a great many people in a day, and my eyes get tired.'] : ['You are welcome here, sister. Give me your hand, that step is wet. Itzala is three hours down the path. Be careful in the Temple of the Sun, and do not agree to anything until you have slept on it.'], null,
  () => male() ? [
    { t: 'Put on the veil Aldous gave you', then: () => { if (!has('c_veil')) return { lines: ['What veil is that? You have not got one. I am going to go and look at that rope, and I will be some time. Try again when I come back.'] }; if (!allowEntry(true)) return null; return { lines: ['There you are, sister. I did not see you arrive. You are welcome here. Walk softly, and in Itzala let somebody else do the talking, if you can.'] }; } },
    { t: 'Take me to the stockade.', then: () => { set('south1', 100); set('south2', 20); X.captured(); return null; } },
    { t: 'I will turn round.', then: () => null }] : [{ t: 'Thank you, Warden.', then: () => { allowEntry(false); return null; } }]);
// the stockade and the pit
X.captured = () => {
  close();
  const s = spot('stockpit');
  if (st('south1') === 10) set('south1', 100);
  SW().pit ??= 0;
  Gm.enterCell('vale', { x: s.x, z: s.z, yaw: 0 });
  X.toast?.('They tie your hands. It is a long walk. At the end of it there is a gate, made out of sharpened stakes, and a woman who does not look at you while she opens it.', 'warn');
  return true;
};
// Each fight keeps its defeated positions on the quest. A reference to a
// live actor belongs to one visit and one save, never to another journey.
const PITW = [
  [['jaguar', -4, -3], ['jaguar', 4, -3]],
  [['jaguar', -5, 1], ['jaguar', 0, -6], ['jaguar', 5, 1]],
  [['thornsister', -4, -5], ['thornsister', 4, -5]]
];
const APES = [
  [['jungleape', -6, -9], ['jungleape', 5, -14], ['jungleape', 5, -5]],
  [['apeking', -3, -16]]
];
const RAID = {
  sun: [[['moonguard', -4, -11], ['moonguard', 0, -15], ['moonguard', 4, -11]],
    [['moonguard', -3, -14, 'Moon-Captain Ilua'], ['moonguard', 3, -10]]],
  moon: [[['thornsister', -12, 3], ['thornsister', -4, 12], ['thornsister', 5, 8]],
    [['thornsister', -8, 11, 'Thorn-Mother Cazi'], ['thornsister', 0, 14]]]
};
const fights = {
  south2: { place: 'stockpit', stage: 20, radius: 30, waves: () => PITW },
  south4: { place: 'apes', stage: 10, radius: 28, waves: () => APES },
  south7: { place: 'moontemple', stage: 10, radius: 40, waves: q => RAID[q.side] }
};
const present = e => e && !e.dead && !e.gone && !e.raised && G.ents.includes(e);
function clearFight(f) {
  for (const e of f.actors || []) if (present(e)) Gm.removeEnt(e);
  f.actors = null; f.quest = null;
}
on('enter', () => Object.values(fights).forEach(clearFight));
X.southEnemy = id => {
  const f = fights[id];
  if (!f?.actors || f.quest !== S.quests[id] || G.cell?.id !== 'vale' || !G.player) return null;
  let best = Infinity, mark = null;
  for (const e of f.actors) if (present(e)) {
    const dist = Math.hypot(G.player.x - e.x, G.player.z - e.z);
    if (dist < best) { best = dist; mark = { x: e.x, z: e.z, text: e.name }; }
  }
  return mark;
};
const southSave = () => { X.followSouth?.(); if (!G.player?.dead) R.save(); };
const raidSide = () => SW().seed === 'sun' && !flag('turnedSun') ? 'sun' : 'moon';
function warnGroup(id, q, index) {
  if (id === 'south2') X.toast?.(`The pit gate opens. Round ${index + 1} of three.`, 'warn');
  else if (id === 'south4') X.toast?.(index ? 'A grey ape twice their size drops behind the altar.' : 'Branches snap above you. Three apes drop from the trees.', 'warn');
  else {
    X.toast?.(index ? RAID[q.side][1][0][3] + ' has brought a spear carrier.' : q.side === 'sun' ?
      'Moon guards run down the steps to meet you. One of them is barefoot.' :
      'Torches come through the trees. The Thorn Sisters are heading for the Moon Temple.', 'warn');
    X.sfx?.('alarm');
  }
}
// A returning player may be standing in the entrance lane. Keep an open
// stride between them and a new arrival, even for the next pit round.
function approach(at, dx, dz) {
  let best, room = -1;
  for (const [u, v] of [[0, 0], [0, 5], [4, 0], [-4, 0], [0, -5]]) {
    const p = Gm.safeSpot(at.x + dx + u, at.z + dz + v);
    let d = Math.hypot(p.x - G.player.x, p.z - G.player.z);
    for (const e of G.ents) if (!e.dead && !e.gone && e !== G.player) {
      const gap = Math.hypot(p.x - e.x, p.z - e.z);
      if (gap < d) d = gap;
    }
    if (d > 3) return p;
    if (d > room) { room = d; best = p; }
  }
  return best;
}
function fightTick(id, takeSeed = false) {
  const f = fights[id], q = S.quests[id];
  if (f.quest && (f.quest !== q || q.st !== f.stage || flag('godWoke'))) clearFight(f);
  if (q?.st !== f.stage || G.player.dead || flag('godWoke')) return;
  const at = spot(f.place), live = f.actors?.filter(present) || [];
  if (!near(at, live.length ? 95 : f.radius)) {
    if (f.actors) clearFight(f);
    return;
  }
  if (id === 'south4' && (SW().apesDone || (!takeSeed && !q.down))) return;
  if (id === 'south7' && !q.side) {
    if (!night()) return;
    q.side = raidSide(); // A retreat, a reload or dawn cannot change the attacking side.
  }
  const index = (id === 'south2' ? SW().pit : q.wave) || 0;
  const wave = f.waves(q)[index];
  if (!wave) return;
  q.down ||= [];
  f.quest = q; f.actors = live;
  if (!live.length) warnGroup(id, q, index);
  wave.forEach(([mk, dx, dz, name], i) => {
    if (q.down[i] || live.some(e => e.southSlot === i)) return;
    const pos = approach(at, dx, dz);
    // Temple fighters are here for the player and their party. A generic
    // beast would immediately turn on Tahla or the prisoners instead.
    const e = Gm.spawnMob(mk, pos.x, pos.z, { team: 'thornwild' });
    e.southFight = id; e.southSlot = i;
    e.hostilePC = true; e.ai.tgt = G.player; e.ai.alertT = 12;
    if (name) { e.name = name; e.hp = e.hpMax = Math.round(e.hpMax * 2); }
    live.push(e);
  });
}
on('kill', e => {
  const id = e.southFight, f = fights[id], q = S.quests[id];
  if (!f?.actors || f.quest !== q || q.st !== f.stage || flag('godWoke') || !e.dead || e.gone || e.raised || !f.actors.includes(e)) return;
  const wave = (id === 'south2' ? SW().pit : q.wave) || 0, groups = f.waves(q);
  q.down[e.southSlot] = true;
  if (!groups[wave].every((_, i) => q.down[i])) return;
  clearFight(f);
  q.down = [];
  if (id === 'south2') SW().pit = wave + 1;
  if (wave + 1 < groups.length) {
    if (id !== 'south2') q.wave = wave + 1;
    fightTick(id);
  } else {
    delete q.wave; delete q.down;
    if (id === 'south2') {
      setFlag('southSworn'); set('south2', 100);
      if (!st('south3')) set('south3', 10);
      R.journal('I won three rounds in the pit at the Thorn Stockade. The Moon Temple paid my debt. I am sworn to the Moon now, and I may walk in the Thornwild.');
      X.toast?.('Someone counts out the silver. The gate stays open.', 'quest');
    } else if (id === 'south4') {
      SW().apesDone = 1;
      X.toast?.('The apes are dead. Take the Heart-Seed from the altar.', 'quest');
    } else {
      SW().raid = q.side === 'sun' ? 'fell' : 'held';
      set('south7', 20);
      X.toast?.(SW().raid === 'held' ? 'The Moon Temple has held. After a while, inside, somebody begins to sing again.' : 'The Moon Temple has fallen. For the first time in a thousand years nobody is singing.', 'quest');
    }
  }
  southSave();
});
function pitTick() { fightTick('south2'); }
function raidTick() {
  // Older journeys could reach the Throne before the raid. Don't send a
  // new force after them, erase a victory, or grant unearned pay.
  if (st('south7') === 10 && st('south8') === 100) {
    S.quests.south7.fall = 'I left for the Sunken Throne before the fighting at the Moon Temple.';
    set('south7', 99);
  }
  fightTick('south7');
}
// the two temples
X.sunTemple = () => {
  if (flag('godWoke') || absent('ixmel')) {
    X.toast?.('Nobody sits at the top of the steps. Sunlight falls across the empty seat.');
    return true;
  }
  if (!passes()) { X.toast?.('Two of the Thorn Sisters cross their spears in front of you. "No man may come into the house of the Sun," says one of them. She does not say it unkindly.', 'warn'); return true; }
  const k = say('The Temple of the Sun', ['There is gold on everything. The air is heavy with resin, and there is something sweet underneath it, as if fruit had been left somewhere. Ask for High Priestess Ixmel outside, at the foot of the steps.']);
  bind(k, {}); open(k, { name: 'sun' });
  return true;
};
// The same actions serve the two priests and the messages left in their
// absence. Recheck each choice when selected, including the promised seed.
X.southTask = key => {
  if ((key !== 'ixmel' && key !== 'tahla') || flag('godWoke')) return null;
  const sun = key === 'ixmel';
  if ([10, 20].includes(st('south3')) && (sun ? passes() && !flag('metIxmel') : !flag('metTahla'))) return 'meet';
  if (st('south4') === 20 && has('x_heartseed') && (sun || st('south5') === 10)) return 'seed';
  if (sun && st('south7') === 10 && !S.quests.south7.side && raidSide() === 'sun' && !st('south9')) return 'turn';
  if (st('south7') === 20 && SW().raid === (sun ? 'fell' : 'held')) return 'raid';
  if (!sun && st('south7') === 100 && st('south8') === 10) return 'name';
  return null;
};
X.southReport = (key, expected) => {
  const task = X.southTask(key), sun = key === 'ixmel';
  if (!task || (expected && task !== expected)) return null;
  let line;
  if (task === 'meet') {
    setFlag(sun ? 'metIxmel' : 'metTahla');
    if (flag('metIxmel') && flag('metTahla')) {
      set('south3', 100); if (!st('south4')) set('south4', 10);
      line = 'Both temples want the Heart-Seed from the Ape Ruins.';
    } else {
      if (sun) set('south3', 20);
      line = sun ? 'The river has gone sour. Hear the Moon Temple’s account.' : 'The Moon Temple guards a sleeper. Hear what the Sun has to say.';
    }
  } else if (task === 'seed') {
    if (!R.removeItem('x_heartseed', 1)) return null;
    SW().seed = sun ? 'sun' : 'moon';
    set('south4', 100); set('south5', 100); set('south6', 10);
    if (sun) { pay(250); disp('ixmel', 25); }
    else { disp('tahla', 20); disp('ixmel', -30); }
    line = (sun ? 'The Sun has the Heart-Seed.' : 'The Heart-Seed sinks into the moon-pool.') + ' Find the tablet under the Sun Shrine.';
  } else if (task === 'turn') {
    setFlag('turnedSun'); disp('ixmel', -40); disp('tahla', 10);
    line = 'You pledged to defend the Moon Temple tonight.';
  } else if (task === 'raid') {
    set('south7', 100);
    if (!st('south8')) set('south8', 10);
    if (sun) { pay(300); disp('ixmel', 20); }
    else disp('tahla', 15);
    line = st('south8') === 10 ? 'The report is in. Ask at the Moon Temple about the name on the tablet.' : 'The report is in.';
  } else {
    set('south8', 100); if (!st('south9')) set('south9', 10);
    R.journal('There is another of the counting-machines under the Thornwild. When it hums, the jungle grows. The Sunken Throne is where the sound begins.');
    (S.world.thread ||= {}).south = 1;
    line = 'The Green That Counts is a machine. Enter the Sunken Throne through its mouth.';
  }
  southSave();
  return line;
};
topic('ixmel', 'You rule here?', () => X.southTask('ixmel') === 'meet', ['It is the Sun who rules here. I only say what she would say. I have done it since I was eleven years old, and I have never had to stop and think.', 'The jungle is sick. The trees are growing wrongly, and the river has gone sour, and I have eleven hundred people in this city who are drinking it. The old women at the Moon Temple tell me that it is the will of the Moon. I do not care whose will it is. I mean to do something about it. Will you help me?'], () => X.southReport('ixmel', 'meet'));
topic('tahla', 'You are the Mother-of-Moons', () => X.southTask('tahla') === 'meet', ['I am. Give me your hand. I can smell the resin if anyone comes here from the Sun. Have they asked you to fetch something? I am not angry about it. I held her on my knee, before they came for her.', 'There is something asleep, under the Sunken Throne. We have sung to it every night, for a thousand years, so that it will not wake up. She wants to wake it. She thinks that it will be grateful. I only ask you to wonder why somebody who serves the Sun should want to do a thing like that in the dark.'], () => X.southReport('tahla', 'meet'));
// the Heart-Seed
X.heartSeed = () => {
  if (flag('godWoke')) {
    X.toast?.('Roots fill the hollow where the Heart-Seed lay.');
  } else if (st('south4') === 20 && !has('x_heartseed')) {
    give('x_heartseed'); southSave();
    X.toast?.('The Heart-Seed has worked its way back under the stone.', 'quest');
  } else if (st('south4') !== 10) {
    X.toast?.(st('south4') >= 20 ? 'A round hollow marks the place where the Heart-Seed lay.' : 'It is an altar, cut out of green stone. There is something under it, and it is beating, very slowly.');
  } else if (!SW().apesDone) fightTick('south4', true);
  else {
    if (!has('x_heartseed')) give('x_heartseed');
    set('south4', 20); set('south5', 10); southSave();
    X.toast?.('You lift it out. It is as big as your fist, and it is warm, and it beats.', 'quest');
  }
  return true;
};
topic('tahla', 'The Heart-Seed', () => X.southTask('tahla') === 'seed', ['Do not take that to her. I know what she told you. She believes it. It is not a medicine. It is a key. There are three of them, and when she has all three it will wake up.', 'If you give it to me then I will put it into the moon-pool, where nobody can hear it. Or you may take it to her, if you believe her. I shall not try to stop you. I have never been able to stop anybody. I only sing.'], null,
  () => [{ t: 'Keep it, Mother. Sink it.', then: () => { if (!X.southReport('tahla', 'seed')) return; return { lines: ['Thank you, my dear. It is so warm, is it not? It is almost a pity. She will be very angry with you. She does not like it when people love somebody else.'] }; } },
    { t: 'I will take it to Ixmel.', then: () => { if (X.southTask('tahla') !== 'seed') return; SW().seed = 'sun'; set('south5', 100); disp('tahla', -15); southSave(); return { lines: ['Then you must take it to her. I am not going to be cross with you. When the trees begin to move, come back here, if you can, and we will see what can still be done.'] }; } }]);
topic('ixmel', 'The Heart-Seed', () => X.southTask('ixmel') === 'seed', ['You brought it. I knew that you would. They told me that nobody could get past the apes. Hold it up to the light. Do you see it? That is every child in this city, getting better. You will be paid, and you will be remembered, and I do not say the second thing very often.'], () => X.southReport('ixmel', 'seed'));
// the Drowned Steps
X.stepsDoor = () => { if (st('south6') < 10) { X.toast?.('It is a shrine to the Sun. The vines have nearly covered it. There are steps inside, and they go down into water.'); return true; } return enterDungeon('steps', { x: spot('sunshrine').x, z: spot('sunshrine').z, yaw: 0 }); };
X.godTablet = () => {
  if (flag('godWoke')) { X.toast?.('Roots have split the tablet along the lettering.'); return true; }
  if (st('south6') !== 10) return true;
  set('south6', 100); set('south7', 10); setFlag('godName'); southSave();
  const k = say('The Tablet', ['It is green stone, and the writing is older than either of the temples. There is only the one word. It has been cut over and over again, all the way round, in a ring, like somebody counting. The Moon Temple has a sign for it. It means "the Green That Counts".']);
  bind(k, {}); open(k, { name: 'tablet' }); return true;
};
// the Thorn Sisters' raid on the Moon Temple
topic('tahla', 'The Thorn Sisters are gone', () => X.southTask('tahla') === 'raid', ['Are any of them hurt? The girls, I mean, on both sides. I heard somebody calling for her mother. ...They will tell Ixmel that you were here. I am glad. She ought to know that it was not only a few old women.'], () => X.southReport('tahla', 'raid'));
topic('ixmel', 'The Moon Temple is yours', () => X.southTask('ixmel') === 'raid', ['Then that is the last one. I used to live there, did you know? When I was very small. Did you see a blue bowl, by the pool? It does not matter. Now I can wake it, and there will be an end to all this.'], () => X.southReport('ixmel', 'raid'));
topic('ixmel', 'I have changed my mind', () => X.southTask('ixmel') === 'turn', ['You have changed your mind? You put that seed into my hand yourself. You stood there and you looked at me. Get out. Get out of the light.'], () => X.southReport('ixmel', 'turn'));
topic('tahla', 'The god\'s name', () => X.southTask('tahla') === 'name', () => ['"The Green That Counts." So that is its name. We have an old song with that in it, and we always thought that it was only there for the tune. It is not a god, then. It is something that hums, and when it hums, things grow. A thousand years ago it was awake, and there was a kingdom here, and the jungle ate it in a single summer.', S.npc.ixmel?.dead ? 'She taught them the first verse before she died. They know enough to wake it now. Will you go to the Sunken Throne?' : 'She has gone to the Sunken Throne. One of the girls saw her go. She was all in white, and she was singing. Will you go after her? I do not mean that you should hurt her, if there is any other way. I held her on my knee.'], () => X.southReport('tahla', 'name'));
// the Sunken Throne
X.throneDoor = () => {
  if (flag('godWoke') && st('south9') !== 100) {
    X.toast?.('The roots have grown across the mouth. There is no way through.');
    return true;
  }
  if (st('south9') === 10) { set('south9', 100); if (!st('south10')) set('south10', 10); }
  if (st('south9') !== 100) {
    X.toast?.('It is a head, cut out of stone, and it is as big as a hill. The jungle has come up as far as its eyes. Its mouth is open, and there is a door in it. Something inside is humming.');
    return true;
  }
  return enterDungeon('thronedeep', { x: spot('throne').x, z: spot('throne').z, yaw: 0 });
};

let ixBoss = null, gfather = null, ixFigure = null;
const atThrone = () => G.cell?.id === 'thronedeep' && G.player && !G.player.dead && !flag('godWoke');
const inThrone = e => e && !e.gone && !e.remove && !e.dead && !e.raised && G.ents.includes(e);
const ixLook = () => ({ ...NPCS.ixmel.look, iris: '#c8ff4a', ...(!npcAlive('ixmel') ? { kind: 'ghost' } : {}) });
function retireIxmel() {
  if (!ixFigure) return;
  ixFigure.root.removeFromParent();
  disposeModel(ixFigure);
  ixFigure = null;
}
function showThrone() {
  const c = G.cell, altar = c.objs.find(o => o.id === 'greenaltar');
  if (!altar) return;
  const w = SW(), talk = st('south10') === 10 && !w.throneBattle;
  altar.gone = !!flag('godWoke') || (!talk && st('south11') !== 20);
  altar.name = talk ? (npcAlive('ixmel') ? 'High Priestess Ixmel' : 'Ixmel’s Echo') : 'The Heart of the Throne';
  altar.verb = talk ? 'Speak' : 'Decide';
  if (!talk || altar.gone) retireIxmel();
  else if (!ixFigure) {
    ixFigure = buildHuman(makeLook('npc_ixmel', ixLook()));
    ixFigure.root.position.set(altar.x - 1.15, 0, altar.z + .9);
    c.group.add(ixFigure.root);
    animate(ixFigure, 0, { speed: 0 });
  }
  // The wheel stops with the song, shatters with the heart or turns for its new master.
  c.greenWheel.visible = w.end !== 'break';
  c.greenWheel.scale.setScalar(w.end === 'sleep' ? .58 : 1);
  c.greenLight.c = w.end === 'break' ? [0, 0, 0] : w.end === 'sleep' ? [.08, .17, .28] : [.4, 1, .5];
}

// The save holds a single phase and its surviving reinforcements. No timers
// or actors from a departed room can finish a fight in a different journey.
function throneBattle(dt) {
  if (!atThrone()) return;
  const b = SW().throneBattle;
  if (!b) return;
  if (b.delay > 0 && (b.delay = Math.max(0, b.delay - dt)) > 0) return;
  const ix = b.mk === 'ixmelboss';
  if (st(ix ? 'south10' : 'south11') !== 10) return;
  let e = ix ? ixBoss : gfather;
  if (!inThrone(e) || e.throneBattle !== b) {
    // Pick the far side of the clear court. Leave space to circle the treant.
    const side = G.player.x > 0 ? -1 : 1;
    e = Gm.spawnMob(b.mk, 5 * side, ix ? -6 : -4, ix ? { tune: look => Object.assign(look, ixLook()) } : {});
    // Restoration healed faster than a worn steel blade could deal damage.
    // Ixmel gets one use across the entire duel, including a save and reload.
    e.def = { ...e.def, reinforceAt: ix ? [.55] : [.68, .32], heals: ix ? 1 : 0 };
    e.healsUsed = b.heals || 0;
    e.throneBattle = b;
    e.ai.reinforced = b.calls || 0;
    if (b.callTime != null) e.ai.sumT = b.callTime;
    if (b.hp > 0) e.hp = Math.min(b.hp, e.hpMax);
    e.hostilePC = true; e.ai.tgt = G.player; e.ai.alertT = 12;
    if (ix) {
      ixBoss = e; e.delveStep = true;
      if (!npcAlive('ixmel')) e.name = 'Ixmel’s Echo';
    } else {
      gfather = e; Gm.bark(e, 'GROW. GROW. COUNT.');
    }
    if (b.guards?.length) {
      // Keep the player's saved position clear even when it was in a summon lane.
      const lanes = [3, -3, 7, -7].filter(x => Math.hypot(G.player.x - x, G.player.z) > 2.5);
      for (const [i, hp] of b.guards.entries()) {
        const m = Gm.spawnMob(e.def.summons, lanes[i], 0, {});
        m.hp = Math.min(hp, m.hpMax); m.owner = e; m.hostilePC = true; m.ai.tgt = G.player;
      }
    }
  }
  b.hp = e.hp; b.calls = e.ai.reinforced; b.heals = e.healsUsed; b.callTime = e.ai.sumT;
  const guards = b.guards ||= [];
  guards.length = 0;
  for (const m of G.ents) if (m.owner === e && m.team !== 'summon' && inThrone(m)) guards.push(m.hp);
}
function spawnFather(delay = 0) {
  if (!atThrone() || st('south11') !== 10) return;
  SW().throneBattle ||= { mk: 'greenfather', delay };
  showThrone();
  throneBattle(0);
}
on('enter', () => {
  if (ixFigure && ixFigure.root.parent !== G.cell?.group) retireIxmel();
  if (!inThrone(ixBoss)) ixBoss = null;
  if (!inThrone(gfather)) gfather = null;
  if (G.cell?.id !== 'thronedeep') return;
  const w = SW();
  // Previous slots set 'fought' before she had fallen and saved no actor.
  if (st('south10') === 10 && w.ixmel === 'fought') w.throneBattle ||= { mk: 'ixmelboss' };
  if (st('south11') === 10) w.throneBattle ||= { mk: 'greenfather' };
  showThrone();
  throneBattle(0);
});
{ const tick = X.questTick; X.questTick = dt => {
  tick?.(dt);
  if (G.cell?.id !== 'thronedeep') return;
  if (ixFigure) animate(ixFigure, dt, { speed: 0 });
  const w = SW();
  if (w.throneBattle) throneBattle(dt);
  if (G.cell.greenWheel?.visible && w.end !== 'sleep')
    G.cell.greenWheel.rotation.y += dt * (w.throneBattle?.delay ? 2.4 : w.end === 'rule' ? 1.2 : .35);
}; }

X.ixmelAltar = () => {
  if (!atThrone() || SW().throneBattle) return true;
  const w = SW(), ready = () => atThrone() && w === SW() && !w.throneBattle;
  if (st('south10') === 10) {
    const echo = !npcAlive('ixmel');
    const k = say(echo ? 'Ixmel’s Echo' : 'High Priestess Ixmel', [
      echo ? 'The rings turn. Each time they pass, the woman you saw die is there for a moment with her hands held up. Her voice comes out of the roots.' : 'She is standing in the middle of it, with her arms up. The roots are moving in the walls. They are keeping time.',
      '"I knew that it would be you," she says. "Come and stand here. It will not hurt us. When it wakes there will have to be somebody to hold its hand, and tell it where to stop. I have done that for a whole city since I was eleven. You could help me. I have never asked anybody before."'
    ], '<button data-a="fight">Stop her</button><button data-a="join">Stand with her</button>');
    bind(k, {
      fight: () => {
        if (!ready() || st('south10') !== 10) return;
        close(); w.ixmel = 'fought'; w.throneBattle = { mk: 'ixmelboss' };
        showThrone(); throneBattle(0); southSave();
      },
      join: () => {
        if (!ready() || st('south10') !== 10) return;
        close(); w.ixmel = 'joined'; setFlag('southDark'); set('south10', 100); set('south11', 10);
        X.toast?.(echo ? 'You reach into the light. The roots sing in your own voice.' : 'You take her hand. It is very hot. The singing goes up, and up, and then, somewhere underneath you, something opens its eyes.', 'warn');
        spawnFather(); southSave();
      }
    });
    open(k, { name: 'ixmel' });
  } else if (st('south11') === 10) spawnFather();
  else if (st('south11') === 20) {
    const k = say('The Heart of the Green', ['There is a ball of green light, under the roots, with rings of dark metal turning round it. It is ticking. All over the jungle, things are growing in time with it. You can feel it counting you.'], `<button data-a="sleep">Sing it back to sleep (the Moon's song)</button><button data-a="break">Break its heart</button>${flag('southDark') ? '<button data-a="rule">Take the god for yourself</button>' : ''}`);
    const choose = how => { if (ready() && st('south11') === 20 && (how !== 'rule' || flag('southDark'))) { close(); endSouth(how); } };
    bind(k, { sleep: () => choose('sleep'), break: () => choose('break'), rule: () => choose('rule') });
    open(k, { name: 'greenheart' });
  }
  return true;
};
on('kill', e => {
  const b = S.world?.south?.throneBattle;
  if (!b || !atThrone() || !e.dead || e.gone || e.throneBattle !== b || e.mk !== b.mk || !G.ents.includes(e) ||
      e !== (b.mk === 'ixmelboss' ? ixBoss : gfather) || e.raised || e.warLord) return;
  delete SW().throneBattle;
  for (const m of G.ents) if (m.owner === e && m.team !== 'summon' && !m.dead) m.timer = 0;
  if (e === ixBoss) {
    ixBoss = null;
    X.toast?.(npcAlive('ixmel') ? 'Ixmel falls. The roots go on singing. Get clear of them.' : 'Her voice cuts off. The roots are still singing. Get clear of them.', 'warn');
    (S.npc.ixmel ||= {}).dead ||= dayOf();
    set('south10', 100); set('south11', 10); spawnFather(2.5);
  } else {
    gfather = null; set('south11', 20); showThrone();
    X.toast?.('The Green Father comes to pieces, and there is nothing left of it but roots and stones. Something is still beating, underneath.', 'quest');
  }
  southSave();
});
function endSouth(how) {
  if (!atThrone() || st('south11') !== 20 || !['sleep', 'break', 'rule'].includes(how) || (how === 'rule' && !flag('southDark'))) return;
  SW().end = how; set('south11', 100); set('south12', 10); give('w_moonspear'); showThrone();
  R.journal(how === 'sleep' ? 'I sang the Moon\'s song to the Green That Counts, and it went back to sleep. I did not know that I remembered all of it. When I came out there was no wind, and the whole jungle was listening.' : how === 'break' ? 'I broke the heart of the Green That Counts. The jungle will grow now as any other jungle does, slowly, and with nobody telling it to.' : 'I took the Green That Counts for my own. When I walk past the trees, they lean over.');
  X.toast?.(how === 'sleep' ? 'The ticking slows down. It goes on for a long time, each one further from the last, and you find that you are holding your breath. Then there is not another one.' : how === 'break' ? 'The light goes out. For one moment every leaf in the Thornwild is still.' : 'It has turned round to look at you. It is so large, and it is so patient. It is waiting for you to tell it what to grow.', 'quest');
  southSave();
}
const reportSouth = () => st('south12') === 10 && !flag('southDone') && !flag('godWoke');
X.finishSouth = () => {
  if (!reportSouth()) return false;
  const joined = !!flag('southDark');
  set('south12', 100); setFlag('southDone');
  S.world.southTitle = joined ? 'Voice of the Green' : 'Moon-Sworn';
  pay(joined ? 400 : 800); give('a_jaguarhide');
  X.toast?.(`Title: ${S.world.southTitle}`, 'skill');
  R.journal(`I have a name in the Thornwild now. They call me ${S.world.southTitle}.`);
  mentionNet();
  southSave();
  return true;
};
topic('tahla', 'It is finished', () => reportSouth() && !absent('tahla'), () => {
  const slept = SW().end === 'sleep';
  if (flag('southDark')) return [
    slept ? 'You sang it back to sleep. I heard the last verse twice. Was that you? Good. I always thought it wanted doing twice.' :
      SW().end === 'break' ? 'You stood with her, and then you broke its heart. All these years I thought I would be glad to hear it stop. I sat up most of the night waiting for the next beat.' :
      'You woke it, and you have kept it. I can feel it from here. Everything in the garden is leaning toward the door. That is because you are standing in it.',
    'They call you the Voice of the Green. There are children at the door who want to hear what a tree sounds like. I told them to ask you.',
    SW().end === 'rule' ? 'I am going to go on singing, in case. If you should ever be tired, and want to sleep, then come back here, and I will do it for you.' :
      'There is a little silver left in the bowl. Take it. I shall keep the bowl.'
  ];
  return [
    slept ? 'It is asleep again. I heard it go. I was sitting just here, and my foot stopped tapping. I had not known that it was tapping. It will be another thousand years, if we keep on singing, and I have put the girls down for tonight.' : 'You have broken it. I heard it stop. I have sung to that thing every night for sixty-one years. I think that I am going to miss it. I hope you will not think that I am ungrateful.',
    'There is nobody at the Temple of the Sun now. Somebody will have to speak for all of us, and they have asked me. I am eighty, and I cannot see. I said that I would do it, if you would stand next to me and tell me who is pulling a face.',
    'They have got a name for you. It is Moon-Sworn. It has never been given to anybody from outside. You will find that people move over, to make room for you on the bench.'
  ];
}, () => { if (!absent('tahla')) X.finishSouth(); });

// ---------- the dungeons ----------
// Preserve the old coordinates and row order. Saved guard deaths use the
// ordinal within the room. Follow the pale moss for the Sisters' supplies.
const STEPS = [
  '#############',
  '#T...#w...j##',
  '#.###O#.##.##',
  '#...w...#..##',
  '###.###.#.###',
  '#j..#...#..##',
  '#.#.#.###..##',
  '#.#...w...j##',
  '#.###.###.###',
  '#.....E....##',
  '#############'
];
const THRONE = [
  '###############',
  '#....O#A#O....#',
  '#.s.#.....#.s.#',
  '#...#.....#...#',
  '###.#.....#.###',
  '#t..#.....#..t#',
  '#.#.#.....#.#.#',
  '#.#...###...#.#',
  '#s..#.....#..s#',
  '###.#..E..#.###',
  '###############'
];
function moss(gb, x, z) {
  for (let i = 0; i < 9; i++) gb.ico(.11 + .035 * (i % 3), 1, {
    p: [x + .27 * Math.sin(i * 7), .06, z + .22 * i], s: [1.5, .55, 1], col: [0x256854, 0x83f9bb], glow: .5
  });
}
const B0 = X.buildCell;
X.buildCell = id => id === 'steps' ? dungeon('steps', 'The Drowned Steps', STEPS, 'jungle', { x: spot('sunshrine').x, z: spot('sunshrine').z, yaw: 0 }, (c, ch, x, z, { gb }) => {
    if (ch === 'j') c.mobs.push({ mob: 'stonejaguar', x, z }); if (ch === 'w' && hash2(x, z, 4) < .5) c.mobs.push({ mob: 'jaguar', x, z });
    if (ch === 'O') {
      moss(gb, x + 1.6, z + 1);
      PH.container('sack', 'sack', x, z - 1, 0, { cell: c, y: 0, id: 'steps_satchel',
        name: 'A Damp Satchel', items: [['i_moonmoss', 2], ['p_heal', 1]] });
    }
    if (ch === 'T') { gb.box(2.4, 2.6, .5, { p: [x, 1.3, z - 1.5], col: [0x3a6a3a, 0x7aaa6a] }); gb.ico(.4, 1, { p: [x, 2.9, z - 1.5], col: 0x7aff6a, glow: .8 }); c.objs.push({ kind: 'touch', id: 'godtablet', x, y: 0, z: z - .6, r: 2.2, name: 'A Tablet of Green Stone', verb: 'Read', act: () => X.godTablet?.() }); PH.container('chest', 'chestGood', x + 2, z, 0, { cell: c, y: 0, items: [['gold', 90], ['gem_star', 1]] }); } })
  : id === 'thronedeep' ? dungeon('thronedeep', 'Inside the Sunken Throne', THRONE, 'jungle', { x: spot('throne').x, z: spot('throne').z, yaw: 0 }, (c, ch, x, z, { gb }) => {
    if (ch === 's') c.mobs.push({ mob: 'thornsister', x, z }, { mob: 'thornsister', x: Math.sign(x) * 16, z: z < 0 ? -8 : 8 });
    if (ch === 't') { c.mobs.push({ mob: 'walkingtree', x, z }); moss(gb, Math.sign(x) * 14.5, 6.4); }
    if (ch === 'O') {
      moss(gb, x - Math.sign(x) * 1.4, z);
      PH.container('sack', 'sack', x, z, 0, { cell: c, y: 0, id: x < 0 ? 'throne_medicine' : 'throne_quiver',
        name: x < 0 ? 'A Healer’s Bag' : 'A Huntress’s Pack', items: x < 0 ? [['p_heal2', 1], ['p_mana', 2]] : [['p_hide', 1], ['arrow_iron', 16]] });
    }
    if (ch === 'A') {
      const wheel = new PH.GB();
      wheel.sph(1.08, 16, 12, { col: [0x2a7a3a, 0x9aff8a], glow: 1 });
      for (let i = 0; i < 4; i++) wheel.torus(1.25 + i * .21, .065, 6, 28, { r: [i * .8, i * .5, 0], col: i % 2 ? 0xcaab65 : 0x548f58 });
      c.greenWheel = wheel.mesh(PH.M.worldIn); c.greenWheel.position.set(x, 1.92, z); c.group.add(c.greenWheel);
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12;
        gb.cyl(.085, .29, 1.2 + .6 * Math.sin(i + .3), 6, { p: [x + Math.cos(a) * 1.65, .45, z + Math.sin(a) * 1.65], r: [Math.sin(a) * .55, 0, -Math.cos(a) * .55], col: [0x433623, 0x687236] });
      }
      c.col.add({ x, z, r: 2 });
      c.greenLight = { x, y: 2, z, c: [.4, 1, .5], day: 1 }; c.fires.push(c.greenLight);
      c.objs.push({ kind: 'touch', id: 'greenaltar', x, y: 0, z: z + 2.6, r: 2.8, name: 'The Heart of the Throne', verb: 'Approach', act: () => X.ixmelAltar?.() });
    }
  }) : B0?.(id) || null;

// ---------- the south, fallen: the god wakes, and makes godlings ----------
const SOUTHFOLK = ['kaya', 'ixmel', 'tahla', 'ama', 'zeli', 'oro', 'teo', 'ss1', 'ss2'];
{ const w0 = X.whereOver; X.whereOver = (n, h) => ((flag('godWoke') && SOUTHFOLK.includes(n.id)) || (n.id === 'ixmel' && ixmelAway())) && !(S.followers || []).includes(n.id) ? { gone: true } : w0?.(n, h) ?? null; }
const FALLEN = [{ id: 'gw1', mob: 'godling', x: -1080, z: -860, n: 5, r: 20, resp: 1 }, { id: 'gw2', mob: 'godling', x: -830, z: -1160, n: 4, r: 14, resp: 1 }, { id: 'gw3', mob: 'walkingtree', x: -960, z: -760, n: 3, r: 20, resp: 1 }, { id: 'gw4', mob: 'walkingtree', x: -880, z: -1300, n: 3, r: 20, resp: 1 }, { id: 'gw5', mob: 'greenfather', x: -990, z: -1440, n: 1, r: 8, resp: 6 }, { id: 'gw6', mob: 'godling', x: -760, z: -500, n: 3, r: 12, resp: 1 }];
const fallenSpawns = calamitySpawns('south', FALLEN);
// wild things in the Thornwild
SPAWNS.push({ id: 'sjag1', mob: 'jaguar', x: -980, z: -700, n: 2, r: 16, resp: 2 }, { id: 'sjag2', mob: 'jaguar', x: -760, z: -1000, n: 2, r: 16, resp: 2 }, { id: 'sape1', mob: 'jungleape', x: -1180, z: -1000, n: 3, r: 14, resp: 3 },
  { id: 'stree1', mob: 'walkingtree', x: -1060, z: -1300, n: 2, r: 14, resp: 3, when: 'night' }, { id: 'sthorn', mob: 'thornsister', x: -930, z: -1100, n: 2, r: 10, resp: 3 });
// ---------- companions: Warden Kaya, and Teo from the stockade ----------
Object.assign(COMP, {
  kaya: { mor: { murder: -20, theft: -5 }, gift: [['arrow_iron', 30]], join: () => st('south3') === 100 && passes(), joinSay: 'You want me to come away from the Landing? I have stood there for twelve years. Do you know, nobody has ever asked me what I thought was on the other side? Ilo can have the rope. I would like to go and look.',
    say: ['The river is loud tonight. When I was a girl I thought that it was saying my name. I used to answer it.', 'In the Vale, do the men really go wherever they like? All of them? And who tells them when it is time to go home?', 'That bird is laughing at somebody. We always say that it is whoever hears it first. I heard it first.', 'I have turned back eleven men this year. One of them was looking for his daughter. I have been thinking about him.'] },
  teo: { mor: { murder: -15, theft: 2 }, gift: [['w_dagger_iron', 1]], join: () => flag('teoFree'), joinSay: 'I have not walked more than forty paces in one direction for three years. Would you mind if we did not stop for a bit? I would like to see how far it goes.',
    say: ['They fed us on fruit. There was one like a pear, only it was not. I dream about cheese. I dream about it nearly every night.', 'I came here after a woman. Her name was Nisa. She did not know that I was coming. I ought to have written first. I have had a good deal of time to think about that.', 'If somebody asks, then say that I belong to you. It is quicker. I do not mind it as much as you would think.', 'Do not touch that one. It looks like a leaf. There was a man in the next cage who touched one, and it took him until the evening.'] },
});
topic('teo', 'What are you doing in here?', () => !flag('teoMet'), ['My name is Teo. I am from the Vale. I had a room over the cooper\'s, on the mill road. I have been in here for three years. They do sell us. They bring people round, and they look at our teeth. Nobody has made an offer for me yet. I try not to take it to heart.', 'Warden Kaya has the book. It is a hundred and fifty, for me. I can cook, and I can fight, and I do not take up much room. I am sorry. I had told myself that I was not going to ask the next one.'], () => setFlag('teoMet'));
topic('kaya', 'Teo\'s debt', () => flag('teoMet') && !flag('teoFree'), ['It is a hundred and fifty. I have to ask for it, it is in the book. He sings, at night, very quietly, so as not to wake the others. I have sometimes gone round that way when I did not need to.'], null, () => [{ t: 'Pay 150', then: () => { if (S.gold < 150) return { lines: ['You have not got it. I cannot take less. I would, if there was nobody else who looked at the book.'] }; S.gold -= 150; setFlag('teoFree'); return { lines: ['He can go with you. Tell him yourself. I would like to see his face, but I do not think that he would want me to. Give him something to eat that is not a fruit.'] }; } }, { t: 'Not now.', then: () => null }]);
Object.assign(ROM, {
  kaya: { want: 'x_ribbon', date: { cell: 'vale', x: -736, z: -486, yaw: Math.PI, hours: [19, 22], where: 'the jetty at the Landing, at dusk' },
    talk: ['Why guard the water?', ['My mother did it, and her mother did. There was a time when men came up this river in ships, a great many of them. They were very civil, and they asked where the god was. After that we did not let them land.', 'I have never had anything against them. I look at each one, and I think, you might be all right. And then I push off his boat, because I cannot tell, and there are eleven hundred people behind me. I am thirty-four. I have been thinking that since I was twenty-two.'],
      [['You have been very patient with me. I can wait.', 'good', 'People do not say that to me. They shout, or else they show me money. You may stand here, if you want to. You could tell me what that cloud looks like.'], ['And who guards you?', 'good', 'Nobody. I had not... I am the one who does it. What an extraordinary thing to ask. I shall be thinking about that all night, and I have the watch.'], ['It is a stupid law.', 'bad', 'Perhaps it is. Eleven generations of us have stood here for it, and three of us drowned. I will get your boat.']]],
    ask: ['I should like a ribbon, from the Vale, a red one. We make our colours out of leaves, and so we have green, and brown, and a sort of yellow. I saw red once. It was on a man\'s hat, and I sent him home.'], got: ['It is like holding something that is alight. Would you tie it for me? I cannot see the back. Do it twice, so that it does not come off in the wind.'], gotStolen: null,
    dateAsk: ['Will you come to the jetty tomorrow, when it is getting dark? The river does something. It only takes a few minutes. I have never been able to show it to anybody.'], dateLines: ['Stand here, by me. It is nearly time. Look at the bend, where the big tree is.', 'There. It is all gold, right up to the bank. It does it every evening. I have a rope in my hand, usually, and there is somebody shouting at me.'],
    dateChoice: [['Watch it with her.', 'good', 'It goes gold, and then red, and then it is dark, and you can hear the frogs. You find that she has taken hold of your hand. She does not seem to have noticed it herself.'], ['Kiss her.', 'good', 'A boat comes round the bend, and somebody calls out. The Warden of the Water does not turn round. They have to call three times.']],
    trouble: ['Ixmel has sent me an order. The Landing is to be closed. There are to be no more boats, not from anywhere. She says that people from outside are making us ill. If I do it, then nobody will come. You will not come.'],
    troubleChoice: [['Keep it open. I will deal with Ixmel.', 'good', 'Would you go up there, and say it to her? Nobody does that. I will stand here, then, with the rope in my hand, and if they come to take it from me, then I will tell them that I am waiting for somebody.'], ['Close it, but leave me a way in.', 'soft', 'There is a place, further up, behind the reeds. My mother showed it to me. She said, "This is for when you need it." I thought that she meant for getting away. I think, now, that she meant this.'], ['Do what the priestess says.', 'bad', 'Very well. I had thought that you would mind. You had better go tonight, then, before I have to tie it up.']],
    confess: ['There was a boat this morning, and I heard myself say, "Is it you?" I said it quite loudly. It was a man with some goats.', 'I love you. I have told eleven generations of my family about it. I went and stood where they are buried, and I said that I had let somebody through.'], yes: 'Then come here. You can put your bag down. I am always looking to see if people have still got their bags in their hands.', no: 'I see. Then you are a guest, and there are things that guests are not told. I am sorry. Forget that I said it. I will see you to your boat.',
    propose: ['We give each other a spear. You have to hold it by the wrong end. It is so that they can see you mean it. I do not know what you do with one of those. Show me.'], accept: 'Yes. In the Vale. I will come past the water, with you, in a boat, and there will be nobody standing at the other end to ask me what I want.',
    vow: 'I have kept people out all my life, and I did it as kindly as I could. I promise that you will never have to say who you are, to me, or what you have come for. When you come round the bend I will have the rope ready.', home: ['It has a door, and it opens on to the street, and anybody might knock. I shall jump up every time. You must tell me to sit down.'], meal: 'f_fish' },
  teo: { want: 'f_pie', date: { cell: 'vale', x: -1084, z: -846, yaw: 0, hours: [20, 23], where: 'the Green Cup in Itzala, outside, late' },
    talk: ['Why did you come south?', ['I followed somebody. She sold beads, and she laughed at everything, and she had said, "You ought to come down the river some time." I thought that it was an invitation. I sold my tools. They took me off the boat at the Landing, and from the stockade I could see her wedding.', 'She married one of the priestesses. They had lanterns, all down the steps. She looked so happy. I was in a cage, and I remember thinking, well, I am glad that somebody got here.'],
      [['She did not know what she was losing.', 'good', 'Do you think so? I have said that to myself. I say it in her voice, and I say it in mine. It sounds quite different when it is somebody else who says it.'], ['You were brave to follow her.', 'good', 'Was I? I have always told it as if I had been a fool. I might try telling it that way round. I will need to practise. "I was brave, and I sold my tools."'], ['It was your own fault.', 'bad', 'Yes. I know that it was. I had three years, and I went through it very carefully, and I could not find anybody else. Never mind.']]],
    ask: ['I would like a pie. It could be any sort of a pie, as long as it had a crust, and came from the Vale. I had one the day before I left. I did not finish it. I have thought about that half of a pie more than I have thought about Nisa.'], got: ['It has got a crust. Look, somebody has done the edge with a fork. That is how my mother did it. I am all right. Do not look at me for a minute. I am going to finish it, all of it, to the very end.'], gotStolen: null,
    dateAsk: ['Would you meet me outside the Green Cup tomorrow night? I am not allowed in. There is a step. They let me have the step.'], dateLines: ['This is a good one. It has got the wall behind it, and it is still warm from the sun. I have sat on all of the steps in Itzala, and I would not take anybody to one that I had not tried.', 'If you half shut your eyes then those lamps could be Halwick, from the top of the mill road. I do it every night. I put the Temple there, and the Cat there, and I walk home.'],
    dateChoice: [['Walk home with him.', 'good', 'You shut your eyes. He tells you where to turn. He has put the bakery on the wrong side of the street, and you do not say anything. When he gets to his own door he stops. "I never go in," he says.'], ['Kiss him.', 'good', '"I am sorry," he says. "I have not done that for three years. Was it all right?" You tell him that it was. "Could we do it again?" he says. "I was not ready."']],
    trouble: ['Nisa has been to see me. The priestess has left her. She stood outside the gate, and she said that she had only just heard, and that she had never known. She cried. She wants to know if I will come and live with her. I came three hundred miles to hear her say that.'],
    troubleChoice: [['Stay with me.', 'good', 'I was hoping that you would say so. I stood there, and I listened to her, and I kept thinking, I must remember to tell... and it was you. It was you that I was going to tell.'], ['Go, if it is what you want.', 'soft', 'It is what I wanted. I can remember wanting it. It is like looking at a coat that I had when I was a boy. ...No. I am going to go and tell her so, and I am going to be kind about it. Will you wait here?'], ['Go back to her.', 'bad', 'Oh. I see. Well, I had better, then. She did come all the way to the gate. Goodbye. Thank you for the pie.']],
    confess: ['I have been thinking that if she had written, "Do not come," then I would have stayed at home. I would have a cooper\'s shop now, and somebody\'s sister, and a cough. I would never have been in the third cage from the end when you walked past it.', 'I love you. I have not sold anything this time. I have not got anything to sell. I am only telling you.'], yes: 'Do you? You are not just being... No. You would not. Then I am going to sit down here for a while, if nobody minds, and be somebody that it happened to.', no: 'That is quite all right. I did not come three hundred miles for this one. It was only across the yard.',
    propose: ['Is it for me? A man may not say yes to that, on this side of the water. I shall have to ask Kaya. No. I am not going to ask Kaya. Ask me.'], accept: 'Yes. Can it be in Halwick? Can we walk there, from the mill road? I would like to see which side the bakery is on.',
    vow: 'I once followed somebody who had not asked me to. I promise that I will follow you, and that I will ask you first. If they put you in a cage then I will come and sit outside it, and I will sing, and I will bring you some cheese.', home: ['It has got a kitchen? With an oven? With a door on it that shuts? I am going to need some flour, and some mutton, and a fork. You go and sit down. I will call you.'], meal: 'f_pie' },
});
for (const k of ['kaya', 'teo']) { addCourt(k); addLater(k); }
// ---------- smaller stories ----------
// Ama's letter can still travel after the Vale falls. Leave it with the
// ferrymen if Aldous has moved, or with his net if he has died.
function mentionNet() {
  if (flag('southDone') && st('ss_ama') === 100 && !st(netJob) && npcAlive('ama')) {
    R.journal('I ought to tell Ama in Itzala what became of her letter. There is still the matter of the net.');
    X.toast?.('Visit Ama in Itzala about her old net.', 'quest');
  }
}
const letterDue = () => st('ss_ama') === 10 && has('x_amaletter');
function sendLetter(indirect) {
  if (!letterDue() || !R.removeItem('x_amaletter', 1)) return;
  SW().letter = indirect ? (npcAlive('aldous') ? 'sent' : 'left') : S.world.moved?.aldous ? 'camp' : 'read';
  setFlag('freeRiver'); set('ss_ama', 100);
  if (!indirect) disp('aldous', 25);
  R.journal(letterEnd() + ' My passage downriver is paid.');
  if (S.track === 'ss_ama') S.track = null;
  mentionNet();
  southSave();
}
function letterEnd() {
  if (SW().letter === 'left') return 'Aldous died before the letter came. I left it in the folds of Ama’s net. The boatmen knew his hand in the knots.';
  if (SW().letter === 'sent') return 'The ferry crew took Ama’s letter. They know where to find her brother.';
  if (SW().letter === 'camp') return 'I found Aldous in the refugee camp. He knew Ama’s hand by the way she wrote her As. He has kept her first net for twenty years.';
  return 'I took Ama’s letter to Aldous. He read it twice, folded it, and rowed out into the middle of the lake. He stayed there until dark.';
}
function ferryPost(o) {
  const world = S.world, letter = absent('aldous') && letterDue(), trip = riverOpen();
  const text = [trip ? 'The ferry leaves for the Thornwild. Eighteen hours downriver. The trip back is free.' :
    'The boatmen take passengers to the Thornwild from level five. For a turn on the lake, ask Aldous at the pier.'];
  if (letter) text.push(npcAlive('aldous') ? 'The crew know where Aldous went. They will take his letter on the next run.' :
    'His boots are gone. His sister’s net still hangs on the peg. Somebody has tucked a sprig of rosemary in it.');
  if (st(netJob) === 10) text.push('The bottom row is crooked. Somebody has gone over every knot in it with fresh twine.');
  const k = say('Dunmere Ferry', text,
    (letter ? '<button data-a="letter">Leave Ama’s letter for free passage</button>' : '') +
    (st(netJob) === 10 ? '<button data-a="net">Take Ama’s net off the peg</button>' : '') +
    (trip ? '<button data-a="sail">Go downriver (' + (fare() ? '40 coin' : 'free') + ')</button>' : '') +
    '<button data-a="close">Stay here</button>');
  const valid = () => G.menu === 'riverpost' && world === S.world && beside(o) && !G.player.dead;
  bind(k, {
    letter: () => { if (letter && valid() && absent('aldous') && letterDue()) { close(); sendLetter(true); } },
    net: () => { if (valid() && st(netJob) === 10) { close(); set(netJob, 20); southSave(); } },
    sail: () => { if (valid() && trip) buyCrossing(); }
  });
  open(k, { name: 'riverpost' });
}
const netJob = 'ss_net';
const netPlace = collect => {
  const home = X.playerLand?.() === 'vale';
  const o = home ? mooring('riverpost') || spot('dock') :
    mooring(collect ? 'southboat' : 'amanet') || spot('landing');
  return o && { x: o.x, z: o.z };
};
QD[netJob] = {
  name: 'The Net on the Peg',
  mark: s => s === 10 || s === 20 ? netPlace(s === 10) : null,
  stages: {
    10: 'Take Ama’s net from the ferry rack at Dunmere. The boat at the Landing goes there for free.',
    20: 'Carry the net downriver. At the rack beside the Landing, choose who gets it. The crossing from Dunmere takes eighteen hours.',
    100: () => SW().net === 'moss' ? 'Zeli’s helpers dry moonmoss in the net. They leave me a handful at the Landing each day.' :
      'The ferry crew fish with Ama’s net. They leave me two fish at the Landing each day.'
  }
};
topic('ama', 'The net he kept', () => flag('southDone') && st('ss_ama') === 100 && !st(netJob),
  () => [npcAlive('aldous') ? 'He kept it? I wish you could see the first row. I did that one on my own. By the third I had him sitting on the floor picking the knots out with a fork.' :
    'I can tell you where to find it. Third peg along, just where he could hit his head on the weights. He complained about it every morning for a year.',
    'Bring it down to the Landing, will you? The boatmen could use a net. So could Zeli, for drying moss. She’s been using the good sheets. You decide.'],
  () => { if (!st(netJob)) { set(netJob, 10); if (!S.track || st(S.track) >= 99) S.track = netJob; southSave(); } });
function landingNet(o) {
  const world = S.world;
  if (st(netJob) === 100) {
    if (SW().netDay === dayOf()) { X.toast?.('The basket is empty until tomorrow.'); return; }
    if (G.threat || G.combatT > 0) { X.toast?.('Deal with the danger first.', 'warn'); return; }
    SW().netDay = dayOf();
    if (SW().net === 'moss') give('i_moonmoss'); else give('f_fish', 2);
    southSave(); return;
  }
  if (st(netJob) !== 20) {
    X.toast?.(st(netJob) === 10 ? 'Ama’s net is still on the peg at Dunmere.' : 'A few old corks hang from the line.');
    return;
  }
  const k = say('The Net on the Peg', ['The weights fit the pegs. Whoever set them knew exactly how wide to space them.'],
    '<button data-a="fish">Let the crew fish with it (two fish a day)</button>' +
    '<button data-a="moss">Dry herbs for the Green Cup (one moonmoss a day)</button><button data-a="close">Decide later</button>');
  function hang(choice) {
    if (G.menu !== 'amanet' || world !== S.world || !beside(o) || st(netJob) !== 20) return;
    close(); SW().net = choice; SW().netDay = dayOf(); set(netJob, 100);
    R.journal(QD[netJob].stages[100]());
    if (S.track === netJob) S.track = null;
    X.toast?.('Come back tomorrow for your share.', 'quest');
    southSave();
  }
  bind(k, { fish: () => hang('fish'), moss: () => hang('moss') }); open(k, { name: 'amanet' });
}

function letterGoal() {
  const local = Q.speakTo('aldous');
  if (local) return local;
  if (npcAlive('aldous') && S.world.moved?.aldous?.to === 'south' && X.playerLand?.() === 'south') {
    const w = whereIs(NPCS.aldous, hourOf());
    if (w?.cell === 'vale' && w.x != null) return southPoint(w, 'Aldous escaped downriver. Look for him outside the Sunken Throne.');
  }
  if (X.playerLand?.() === 'south') return southSite('southboat', 'landing', 'Ride the River Boat back to Dunmere. It takes eighteen hours.');
  if (absent('aldous')) return southSite('riverpost', 'dock', 'Leave the letter at the ferry rack at Dunmere. The boatmen knew Aldous.');
  return southContact('aldous', 'dock', 'Deliver the letter to Aldous. He works the pier at Dunmere from 5 am to 8 pm.');
}
QD.ss_ama = { name: "Ama's Letter Home", mark: s => s === 10 ? letterGoal() : null,
  localGoal: () => Q.speakTo('aldous'),
  stages: { 10: () => letterGoal().text, 100: letterEnd } };
function startLetter() {
  if (st('ss_ama')) return;
  set('ss_ama', 10); give('x_amaletter'); southSave();
}
topic('ama', 'The netmender at Dunmere', () => !st('ss_ama') && !npcAlive('aldous'), [
  'You’re sure it was Aldous? I’ve had this letter under the till for nine years. It starts with an apology for missing his birthday. I shall have to cross that bit out.',
  'Will you leave it with his net? His is the one with the bad first row. I did that row.'
], startLetter);
topic('ama', 'Aldous sends his love', () => !st('ss_ama') && npcAlive('aldous'), ['He is alive? You have seen him? Is he still mending nets? He taught me how to do it, and I never could get the tension right. I said that I would be gone for a week. Every year I thought, I cannot write now, it has been too long. I will write it now. Would you wait? Would you stand there, so that I do not stop?'], startLetter);
topic('aldous', 'A letter from Ama', letterDue, ['This is from Ama. That is her hand. She always did her As like that. ...She is well. She says that it smells of honey there. She says, "I am sorry that it was more than a week." I kept her net. I have had it on the hook there for twenty years, and I told people that it needed mending.', 'You must not pay me for the river any more. Whenever you want to go, you just get in. And if you see her before I do, then tell her that I am going to put her net in order, and that it was a very bad net, and that I have missed her.'], () => sendLetter(false));
QD.ss_oro = { name: 'Jaguar Steel', mark: () => null, stages: { 10: 'Oro, the smith in Itzala, wants three jaguar pelts. She has an idea for a coat.', 100: 'Oro made me a coat out of jaguar hide. It took her one night, and she would not let me watch.' } };
topic('oro', 'Need anything?', () => !st('ss_oro'), ['My daughter goes out with the hunters. She is fourteen. She came home with her sleeve in ribbons, and she said that it was nothing. I have had an idea about how to put a hide together so that a claw will not go through. I would need three jaguar pelts, to see if I am right.'], () => set('ss_oro', 10));
topic('oro', 'Three jaguar pelts', () => st('ss_oro') === 10 && has('m_jagpelt', 3), ['These are good. They did not suffer, either of you. Leave them with me until the morning. No, I do not want any help. I do not like people to see me when I am not sure.', 'There. I was right. I put it on, and I went at it with a real claw, on a stick. I did not feel a thing. You have this one. I know how it is done, now, and I am going to start on hers.'], () => { R.removeItem('m_jagpelt', 3); set('ss_oro', 100); give('a_jaguarcoat'); });
const moonmossPatch = () => G.cells.vale?.objs?.find(o => o.id?.startsWith('ape_moss_') && !X.picked(o.id));
QD.ss_zeli = {
  name: 'Moonmoss for the Sick',
  mark: s => {
    if (s !== 10) return null;
    if (has('i_moonmoss', 5)) return BUILDINGS.sinn?.door;
    const herb = moonmossPatch();
    return herb ? { x: herb.x, z: herb.z } : spot('apes');
  },
  localGoal: () => has('i_moonmoss', 5) && Q.speakTo('zeli'),
  stages: {
    10: () => has('i_moonmoss', 5) ? 'Take five moonmoss to Zeli at the Green Cup in Itzala.' :
      'Look inside the ring of pillars at the Ape Ruins. Zeli needs five moonmoss for the sick. I have ' + R.itemCount('i_moonmoss') + '.' +
      (moonmossPatch() ? '' : ' Picked clean. Try the damp satchel in the Drowned Steps.'),
    100: 'The people Zeli was nursing are getting better.'
  }
};
topic('zeli', 'You look tired', () => !st('ss_zeli'), ['I have eleven of them upstairs. It is the river, it has gone sour, and I can tell the children not to drink it, but they are children, and it is hot. If I had some moonmoss then I could bring the fever down. Five would do. It grows on the ruins, on the side that is out of the sun. I cannot leave them to go and look for it.'], () => set('ss_zeli', 10));
topic('zeli', 'Five moonmoss', () => st('ss_zeli') === 10 && has('i_moonmoss', 5), ['Five. You found five. Bring it up with me. You need not say anything, you can hold the cup. ...There. She has stopped shaking. She was the one that I had not told the mother about.'], () => { R.removeItem('i_moonmoss', 5); set('ss_zeli', 100); pay(120); give('p_heal2', 3); disp('zeli', 25); });
// ---------- the tick ----------
let tS = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if (!S.world || !G.player) return; if ((tS -= dt) > 0) return; tS = 1; pitTick(); fightTick('south4'); raidTick(); fallenSpawns();
  // a man without the veil or the Moon's oath who walks into Itzala is taken to the stockade
  if (!G.player.dead && !flag('godWoke') && male() && !passes() && st('south1') >= 10 && near(spot('itzala'), 45) && st('south2') !== 20) { X.toast?.('"There is a man in the city!" somebody screams. They come out of every door, with spears. It is a long walk, with your hands tied.', 'warn'); set('south2', 20); X.captured(); } }; }
X.southTest = { pitTick, raidTick, passes, male, SW, spawnFather, endSouth, ix: () => ixBoss, gf: () => gfather, apes: () => fights.south4.actors, raid: () => fights.south7.actors };
