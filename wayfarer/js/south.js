// Wayfarer: the south, the Thornwild (Build 6.5). Jungle and ruins down the river, ruled by rival temples of warrior
// women. No men past the water: a man gets in disguised (Aldous's sister's veil) or as a prisoner (the Thorn
// Stockade, and the pit, and a debt to the Moon Temple). The Temple of the Sun in Itzala, under High Priestess Ixmel,
// wants to wake the god in the ruins; the Moon Temple, under the Mother-of-Moons, has kept it asleep for a thousand
// years. The god is the Thornwild's counting-machine, wrapped in a jungle that grows when it hums.
//   south1 to south12: Down the River; No Men Past the Water; Two Temples; the Heart-Seed; the Moon's Warning; the
//   Drowned Steps; the Thorn Sisters; What the God Is; the Sunken Throne; the High Priestess; the Green Father; the
//   Thornwild's Queen. If the south falls (thirty days away), the god wakes and its people become godlings.
import { great } from './propart.js';
import { G, S, X, on, dayOf, hourOf, TAU, hash2 } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { EXTRA, PH } from './places.js';
import { flat } from './world.js';
import { SPAWNS } from './people.js';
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
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cell.col.add({ x: x0 + Math.cos(a) * 7.5, z: z0 - 4 + Math.sin(a) * 7.5, r: .5 }); } cell.fires.push({ x: x0, y: f.y + 2, z: z0 - 4, c: [.28, .33, .42] });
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
topic('aldous', 'Take me down the river, south', () => (S.lvl || 1) >= 5, ['South? Past the lake and down the old river, three days, to where the jungle starts. My sister Ama went that way twenty years ago and stayed.', 'Forty coin. And a word of warning: no men past the water, down there. Men get put in a stockade. My sister sent me something for that, once, as a joke. You can have it.'], null,
  () => [{ t: flag('freeRiver') ? 'Go. (free)' : 'Forty coin. Go.', then: () => { const fee = flag('freeRiver') ? 0 : 40; if (S.gold < fee) return { lines: ['Forty. The river does not take credit.'] }; S.gold -= fee; X.sfx?.('coin'); if (male() && !has('c_veil')) give('c_veil'); close(); X.riverDown(); return null; } }, { t: 'Not yet.', then: () => null }]);
X.riverDown = () => { const f = flat('landing'); if (!st('south1')) set('south1', 10); Gm.passTime?.(18, false); Gm.enterCell('vale', { x: f.x + 12, z: f.z - 10, yaw: Math.PI * .75 }); X.toast?.('Three days down the river, and the jungle closes over you like a hand.', 'quest'); return true; };
X.riverUp = () => { const s = G.cells.vale.spots.dock || { x: -18, z: 230 }; Gm.passTime?.(18, false); Gm.enterCell('vale', { x: s.x, z: s.z - 4, yaw: Math.PI }); X.toast?.('Back up the river to Dunmere. Three days, and none of them dry.', 'quest'); return true; };

// ---------- the story ----------
QD.south1 = { name: 'Down the River', mark: s => s === 10 ? spot('landing') : null, stages: { 10: 'Aldous took me down the river into the Thornwild, a jungle ruled by temples of warrior women. The Warden of the Water meets every boat at the Landing.', 100: 'I came down the river into the Thornwild.' } };
QD.south2 = { name: 'No Men Past the Water', mark: s => s === 10 ? spot('landing') : s === 20 ? spot('stockpit') : null, stages: {
  10: 'No men past the water: that is the law of the Thornwild. Warden Kaya stops every man at the Landing.', 20: 'I am a prisoner in the Thorn Stockade. Men here fight in the pit until somebody buys them.', 100: () => flag('southSworn') ? 'The Mother-of-Moons paid my debt. I am her sworn man, and may walk in the Thornwild under her oath.' : 'I passed the Landing.' } };
QD.south3 = { name: 'Two Temples', mark: s => s === 10 ? spot('itzala') : s === 20 ? spot('moontemple') : null, stages: { 10: 'Itzala is the Sun\'s city. High Priestess Ixmel rules it from the stepped temple.', 20: 'Ixmel says the jungle is sick. The Mother-of-Moons, at the old Moon Temple, says Ixmel is the sickness.', 100: 'I have met both temples. They have been at war, quietly, for a hundred years.' } };
QD.south4 = { name: 'The Heart-Seed', mark: s => s === 10 ? spot('apes') : null, stages: { 10: 'Ixmel wants the Heart-Seed from the altar at the Ape Ruins, north-west of Itzala. She says it will heal the jungle. Great apes guard it.', 20: 'I have the Heart-Seed. It is warm, and it beats.', 100: () => `I gave the Heart-Seed to ${SW().seed === 'sun' ? 'Ixmel' : 'the Mother-of-Moons'}.` } };
QD.south5 = { name: 'The Moon\'s Warning', mark: () => spot('moontemple'), stages: { 10: 'The Mother-of-Moons says the Heart-Seed is not medicine. It is a key: the first of three that wake the god under the ruins.', 100: 'I chose who keeps the Heart-Seed.' } };
QD.south6 = { name: 'The Drowned Steps', mark: s => s === 10 ? spot('sunshrine') : null, stages: { 10: 'Under the Sun Shrine, south of the Moon Temple, the Drowned Steps go down to a tablet that names the god. Both temples want it read; neither will go.', 100: 'I read the god\'s name on the tablet under the Sun Shrine.' } };
QD.south7 = { name: 'The Thorn Sisters', mark: s => s === 10 ? spot('moontemple') : null, stages: { 10: 'Ixmel\'s Thorn Sisters are coming for the Moon Temple at night. Whoever holds the temple holds the god\'s last key.', 20: 'The night raid on the Moon Temple is over.', 100: 'The Moon Temple stands, or does not, and everyone in the Thornwild knows whose side I took.' } };
QD.south8 = { name: 'What the God Is', mark: () => null, stages: { 10: 'The tablet\'s name means "the Green That Counts". The Mother-of-Moons should hear it.', 100: 'The god of the Thornwild is a machine under the jungle that makes things grow when it hums. Ixmel means to wake it and rule what grows.' } };
QD.south9 = { name: 'The Sunken Throne', mark: s => s === 10 ? spot('throne') : null, stages: { 10: 'Ixmel has gone to the Sunken Throne, the great stone head in the south, to wake the Green That Counts.', 100: 'I went into the Mouth of the Sleeper.' } };
QD.south10 = { name: 'The High Priestess', mark: () => null, stages: { 10: 'Ixmel is at the heart of the Sunken Throne with her Thorn Sisters, singing the god awake.', 100: 'Ixmel is settled.' } };
QD.south11 = { name: 'The Green That Counts', mark: () => null, stages: { 10: 'Half awake, the god has put on a body of root and stone: the Green Father.', 20: 'The Green Father is down. Its heart is still beating under the roots.', 100: 'The Green That Counts is settled.' } };
QD.south12 = { name: 'The Thornwild\'s Queen', mark: () => null, stages: { 10: 'The temples are waiting to hear what happened under the Sunken Throne.', 100: 'The Thornwild has a queen again, and the jungle grows at its own pace.' } };
// the Landing
topic('kaya', 'I came down the river', () => st('south1') === 10, () => male() ? ['Stop. You are a man. No men past the water. That is not my law; it is older than me and it does not care that you are polite.', 'I can put you in the stockade, where men are kept and sometimes bought. Or you can turn round. Or you can be something other than what you are; I am not paid to look closely.'] : ['Welcome past the water, sister. Itzala is downriver, three hours\' walk. Mind the Sun Temple. Mind the jungle more.'], null,
  () => male() ? [
    { t: 'Put on the veil Aldous gave you', then: () => { if (!has('c_veil')) return { lines: ['A veil? You have not got one. Try again with one.'] }; if (!R.isEquipped('c_veil')) R.equip('c_veil'); setFlag('southVeil'); set('south1', 100); set('south2', 100); set('south3', 10); return { lines: ['...Sister. Welcome past the water. Walk softly, and do not speak in a deep voice near the Sun Temple.'] }; } },
    { t: 'Take me to the stockade.', then: () => { set('south1', 100); set('south2', 20); X.captured(); return null; } },
    { t: 'I will turn round.', then: () => null }] : [{ t: 'Thank you, Warden.', then: () => { set('south1', 100); set('south2', 100); set('south3', 10); return null; } }]);
// the stockade and the pit
X.captured = () => { close(); const s = spot('stockpit'); Gm.enterCell('vale', { x: s.x, z: s.z, yaw: 0 }); SW().pit = 0; X.toast?.('Rope, a long walk, and a gate of sharpened stakes. The Thorn Stockade.', 'warn'); return true; };
let pit = null;
const PITW = [['jaguar', 2], ['jaguar', 3], ['thornsister', 2]];
function pitTick() { if (st('south2') !== 20 || !near(spot('stockpit'), 30)) return; const w = SW();
  if (!pit) { if ((w.pit || 0) >= PITW.length) return; const [mk, n] = PITW[w.pit], s = spot('stockpit'); pit = []; for (let i = 0; i < n; i++) { const q = Gm.safeSpot(s.x - 3 + i * 3, s.z - 4), m = Gm.spawnMob(mk, q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = G.player; pit.push(m); } X.toast?.(`The pit. Round ${w.pit + 1} of ${PITW.length}.`, 'warn'); return; }
  if (pit.every(m => m.dead)) { pit = null; w.pit = (w.pit || 0) + 1; if (w.pit >= PITW.length) { X.toast?.('The crowd on the stakes goes quiet. Then a pale woman in grey walks down into the pit and pays your debt in silver.', 'quest'); setFlag('southSworn'); set('south2', 100); set('south3', 10); R.journal('I won three rounds in the Thorn Stockade pit. The Mother-of-Moons bought my debt. I am her sworn man now; I may walk the Thornwild under her oath.'); } } }
// the two temples
X.sunTemple = () => { if (!passes()) { X.toast?.('Two Thorn Sisters cross their spears in front of you. "No men in the Sun\'s house."', 'warn'); return true; } const k = say('The Temple of the Sun', ['Gold leaf, green stone, the smell of resin and something sweet underneath. At the top of the stair, High Priestess Ixmel sits in the light and does not get up.']); bind(k, {}); open(k, { name: 'sun' }); if (st('south3') === 10) set('south3', 20); return true; };
topic('ixmel', 'You rule here?', () => st('south3') >= 10 && st('south3') < 100 && passes(), ['I serve the Sun, who rules here. I speak for her, which is the same thing on most days.', 'The jungle is sick. The trees grow wrong, the river is sour, the old women at the Moon Temple say it is the will of the moon and do nothing. I will do something. Will you?'], () => { if (st('south3') === 10) set('south3', 20); setFlag('metIxmel'); if (flag('metTahla')) { set('south3', 100); set('south4', 10); } });
topic('tahla', 'You are the Mother-of-Moons', () => st('south3') >= 10 && st('south3') < 100, ['I am. And you are new, and Ixmel has already asked you for something, I expect. She asks everyone for something.', 'Under the Sunken Throne there is a god asleep. The Moon has kept it asleep for a thousand years. Ixmel wants it awake. Ask yourself why a priestess of the Sun wants a god woken in the dark.'], () => { setFlag('metTahla'); if (flag('metIxmel')) { set('south3', 100); set('south4', 10); } });
// the Heart-Seed
let apes = null;
X.heartSeed = () => { if (st('south4') !== 10) { X.toast?.('An altar of green stone. Something under it beats, slowly.'); return true; } if (!SW().apesDone) { if (!apes) { const s = spot('apes'); apes = []; for (let i = 0; i < 4; i++) { const q = Gm.safeSpot(s.x - 6 + i * 4, s.z - 14), m = Gm.spawnMob(i === 3 ? 'apeking' : 'jungleape', q.x, q.z, {}); m.hostilePC = true; m.ai.tgt = G.player; apes.push(m); } X.toast?.('The trees shake. Great apes drop out of them, and one of them is grey with age and very big.', 'warn'); } return true; }
  give('x_heartseed'); set('south4', 20); set('south5', 10); X.toast?.('The Heart-Seed: warm, the size of a fist, beating like something alive.', 'quest'); return true; };
on('kill', e => { if (apes && apes.includes(e) && apes.every(m => m.dead)) { apes = null; SW().apesDone = 1; X.toast?.('The apes are dead. The altar is yours.', 'quest'); } });
topic('tahla', 'The Heart-Seed', () => st('south5') === 10 && has('x_heartseed'), ['Do not give that to her. It is not medicine; it is a key. The first of three that wake the god.', 'Give it to me and I will sink it in the moon-pool where it can do no harm. Or give it to her, if you believe her. I will not stop you. I have never been able to stop anyone.'], null,
  () => [{ t: 'Keep it, Mother. Sink it.', then: () => { R.removeItem('x_heartseed', 1); SW().seed = 'moon'; set('south4', 100); set('south5', 100); set('south6', 10); disp('tahla', 20); disp('ixmel', -30); return { lines: ['Thank you. She will be very angry. That is her nature; it is not your fault.'] }; } },
    { t: 'I will take it to Ixmel.', then: () => { SW().seed = 'sun'; set('south5', 100); disp('tahla', -15); return { lines: ['Then take it. And when the jungle starts to move, remember I asked.'] }; } }]);
topic('ixmel', 'The Heart-Seed', () => has('x_heartseed') && SW().seed !== 'moon', ['You brought it. Good. You will be remembered in the Sun\'s house, and you will be paid in gold, which is how the Sun remembers people.'], () => { R.removeItem('x_heartseed', 1); SW().seed = 'sun'; set('south4', 100); if (st('south5') < 100) set('south5', 100); set('south6', 10); pay(250); disp('ixmel', 25); });
// the Drowned Steps
X.stepsDoor = () => { if (st('south6') < 10) { X.toast?.('A shrine to the Sun, half drowned in vines. Steps go down into water.'); return true; } return enterDungeon('steps', { x: spot('sunshrine').x, z: spot('sunshrine').z, yaw: 0 }); };
X.godTablet = () => { if (st('south6') !== 10) return true; set('south6', 100); set('south7', 10); set('south8', 10); setFlag('godName'); const k = say('The Tablet', ['Green stone, cut deep, in a writing older than the temples. One word over and over in a ring, like tally marks round a circle. The Moon Temple\'s glyph for it means "the Green That Counts".']); bind(k, {}); open(k, { name: 'tablet' }); return true; };
// the Thorn Sisters' raid on the Moon Temple (or, for the Sun's friends, the raid led)
let raid = null;
function raidTick() { if (st('south7') !== 10 || !night() || !near(spot('moontemple'), 40)) return;
  if (!raid) { const s = spot('moontemple'), sun = SW().seed === 'sun' && !flag('turnedSun'); raid = []; const foes = sun ? [['moonguard', 4], ['moonguard', 1, 'Moon-Captain Ilua']] : [['thornsister', 4], ['thornsister', 1, 'Thorn-Mother Cazi']];
    for (const [mk, n, nm] of foes) for (let i = 0; i < n; i++) { const q = Gm.safeSpot(s.x - 6 + i * 3, s.z - (sun ? 4 : 18)), m = Gm.spawnMob(mk, q.x, q.z, {}); if (nm) { m.name = nm; m.hp = m.hpMax = Math.round(m.hpMax * 2); } m.hostilePC = true; m.ai.tgt = G.player; raid.push(m); }
    X.toast?.(sun ? 'The Thorn Sisters go in over the walls. The Moon Temple\'s guard comes out to meet you.' : 'Torches in the trees. The Thorn Sisters are coming for the Moon Temple.', 'warn'); X.sfx?.('alarm'); return; }
  if (raid.every(m => m.dead)) { raid = null; set('south7', 20); SW().raid = SW().seed === 'sun' && !flag('turnedSun') ? 'fell' : 'held'; X.toast?.(SW().raid === 'held' ? 'The Moon Temple holds.' : 'The Moon Temple falls to the Sun.', 'quest'); } }
topic('tahla', 'The Thorn Sisters are gone', () => st('south7') === 20 && SW().raid === 'held', ['They will tell Ixmel you were here. Good. Let her know.'], () => { set('south7', 100); disp('tahla', 15); });
topic('ixmel', 'The Moon Temple is yours', () => st('south7') === 20 && SW().raid === 'fell', ['Then the last key is ours. The old women can keep their moon. We will have a god.'], () => { set('south7', 100); pay(300); disp('ixmel', 20); });
topic('ixmel', 'I have changed my mind', () => SW().seed === 'sun' && st('south7') === 10 && !flag('turnedSun'), ['Changed your mind? About the Sun? People do not change their minds about the Sun. They burn.'], () => { setFlag('turnedSun'); disp('ixmel', -40); disp('tahla', 10); });
topic('tahla', 'The god\'s name', () => st('south8') === 10, ['"The Green That Counts." So. The old songs had it right. It is not a god. It is a thing that hums, and when it hums, things grow. A thousand years ago it grew so much the jungle ate a kingdom.', 'Ixmel does not want to heal the jungle. She wants to rule what grows. She has gone to the Sunken Throne. Go after her.'], () => { set('south8', 100); set('south9', 10); R.journal('Under the Thornwild is another counting-machine. When it hums, the jungle grows. Ixmel wants to wake it.'); if (S.world.thread) S.world.thread.south = 1; });
// the Sunken Throne
X.throneDoor = () => { if (st('south9') < 10) { X.toast?.('A stone head as big as a hill, half swallowed by the jungle. Its mouth is a door. Something inside hums.'); return true; } if (st('south9') === 10) { set('south9', 100); set('south10', 10); } return enterDungeon('thronedeep', { x: spot('throne').x, z: spot('throne').z, yaw: 0 }); };
let ixBoss = null, gfather = null;
X.ixmelAltar = () => { if (st('south10') === 10) { const k = say('High Priestess Ixmel', ['Ixmel stands at the heart of the Throne, arms raised, her Sisters singing round her. The roots in the walls move in time.', '"You came. Of course you came. Stand with me. When it wakes, the Thornwild will need a hand to hold it. Mine. And yours, if you want it."'], '<button data-a="fight">Stop her</button><button data-a="join">Stand with her</button>');
    bind(k, { fight: () => { close(); ixBoss = Gm.spawnMob('ixmelboss', G.player.x, G.player.z - 6, {}); ixBoss.hostilePC = true; ixBoss.ai.tgt = G.player; SW().ixmel = 'fought'; },
      join: () => { close(); SW().ixmel = 'joined'; setFlag('southDark'); set('south10', 100); set('south11', 10); X.toast?.('You take her hand. The singing rises. Somewhere under you, something enormous opens its eyes.', 'warn'); spawnFather(); } }); open(k, { name: 'ixmel' }); return true; }
  if (st('south11') === 10 && (!gfather || gfather.dead)) { spawnFather(); return true; }
  if (st('south11') === 20) { const dark = flag('southDark'), k = say('The Heart of the Green', ['Under the roots, a sphere of green light in rings of dark metal, ticking. The jungle grows to its rhythm. You can feel it counting.'], `<button data-a="sleep">Sing it back to sleep (the Moon\'s song)</button><button data-a="break">Break its heart</button>${dark ? '<button data-a="rule">Take the god for yourself</button>' : ''}`);
    bind(k, { sleep: () => { close(); endSouth('sleep'); }, break: () => { close(); endSouth('break'); }, rule: () => { close(); endSouth('rule'); } }); open(k, { name: 'greenheart' }); return true; }
  return true; };
function spawnFather() { gfather = Gm.spawnMob('greenfather', G.player.x, G.player.z - 8, {}); gfather.hostilePC = true; gfather.ai.tgt = G.player; Gm.bark(gfather, 'GROW. GROW. COUNT.'); }
on('kill', e => {
  if (e.mk === 'ixmelboss' && st('south10') === 10) { set('south10', 100); set('south11', 10); X.toast?.('Ixmel falls, still singing. The song does not stop when she does.', 'warn'); setTimeout(() => spawnFather(), 10); }
  if (e.mk === 'greenfather' && st('south11') === 10) { set('south11', 20); X.toast?.('The Green Father comes apart into roots and stone. Underneath, something still beats.', 'quest'); }
});
function endSouth(how) { SW().end = how; set('south11', 100); set('south12', 10); give('w_moonspear'); R.journal(how === 'sleep' ? 'I sang the Green That Counts back to sleep with the Moon\'s song. The jungle went still.' : how === 'break' ? 'I broke the heart of the Green That Counts. The jungle will grow like any jungle now: slowly, and without a voice.' : 'I took the Green That Counts for my own. The jungle leans toward me when I walk.');
  X.toast?.(how === 'sleep' ? 'The ticking slows, and slows, and stops. The jungle exhales.' : how === 'break' ? 'The light goes out. All over the Thornwild, for one moment, every leaf is still.' : 'The god turns its attention on you, vast and patient. It will grow what you tell it to.', 'quest'); }
const QUEEN = () => flag('southDark') ? 'ixmel' : 'tahla';
topic('tahla', 'It is finished', () => st('south12') === 10 && !flag('southDark'), () => [SW().end === 'sleep' ? 'Asleep again. Another thousand years, if we keep singing. We will keep singing.' : 'Broken. No more god. The old women will weep and the young ones will dance. I will do both.', 'The Sun Temple has no priestess. The Thornwild needs one voice. They have asked me. I said yes, if you would stand at my side when they crown me.', 'Moon-Sworn. That is your name here now. Men and women both may say it.'],
  () => { set('south12', 100); setFlag('southDone'); S.world.southTitle = 'Moon-Sworn'; pay(800); give('a_jaguarhide'); X.toast?.('Title: Moon-Sworn', 'skill'); });
topic('tahla', 'It is finished', () => st('south12') === 10 && flag('southDark'), ['You woke it. You hold it. I can feel it from here, leaning toward you like a plant to the light.', 'I cannot stop you. I never could stop anyone. Go and be its voice, then. The jungle will make you a queen, or a king, whatever you are. I will pray for the jungle.'],
  () => { set('south12', 100); setFlag('southDone'); S.world.southTitle = 'Voice of the Green'; pay(400); give('a_jaguarhide'); X.toast?.('Title: Voice of the Green', 'skill'); });

// ---------- the dungeons ----------
const B0 = X.buildCell;
X.buildCell = id => id === 'steps' ? dungeon('steps', 'The Drowned Steps', ['#############', '#T...#w...j#', '#.###.#.##.#', '#...w...#..#', '###.###.#.##', '#j..#...#..#', '#.#.#.###..#', '#.#...w...j#', '#.###.###.##', '#.....E....#', '#############'], 'jungle', { x: spot('sunshrine').x, z: spot('sunshrine').z, yaw: 0 }, (c, ch, x, z, { gb }) => {
    if (ch === 'j') c.mobs.push({ mob: 'stonejaguar', x, z }); if (ch === 'w' && hash2(x, z, 4) < .5) c.mobs.push({ mob: 'jaguar', x, z });
    if (ch === 'T') { gb.box(2.4, 2.6, .5, { p: [x, 1.3, z - 1.5], col: [0x3a6a3a, 0x7aaa6a] }); gb.ico(.4, 1, { p: [x, 2.9, z - 1.5], col: 0x7aff6a, glow: .8 }); c.objs.push({ kind: 'touch', id: 'godtablet', x, y: 0, z: z - .6, r: 2.2, name: 'A Tablet of Green Stone', verb: 'Read', act: () => X.godTablet?.() }); PH.container('chest', 'chestGood', x + 2, z, 0, { cell: c, y: 0, items: [['gold', 90], ['gem_star', 1]] }); } })
  : id === 'thronedeep' ? dungeon('thronedeep', 'Inside the Sunken Throne', ['###############', '#.....#A#.....#', '#.s.#.#.#.#.s.#', '#...#.....#...#', '###.###.###.###', '#t..#.....#..t#', '#.#.#.....#.#.#', '#.#...###...#.#', '#s..#.....#..s#', '###.#..E..#.###', '###############'], 'jungle', { x: spot('throne').x, z: spot('throne').z, yaw: 0 }, (c, ch, x, z, { gb }) => {
    if (ch === 's') c.mobs.push({ mob: 'thornsister', x, z }, { mob: 'thornsister', x: x + 1.4, z: z + 1 }); if (ch === 't') c.mobs.push({ mob: 'walkingtree', x, z });
    if (ch === 'A') { gb.push(x, 0, z); gb.sph(1.3, 12, 9, { p: [0, 1.8, 0], col: [0x2a7a3a, 0x9aff8a], glow: 1 }); for (let i = 0; i < 4; i++) gb.torus(2.1 + i * .4, .1, 4, 18, { p: [0, 1.8, 0], r: [i * .8, i * .5, 0], col: 0x3a4a3a }); for (let i = 0; i < 8; i++) gb.cyl(.2, .3, 4, 5, { p: [Math.cos(i) * 3, 2, Math.sin(i) * 3], r: [Math.sin(i) * .4, 0, Math.cos(i) * .4], col: 0x5a4a2a }); gb.pop();
      c.col.add({ x, z, r: 2 }); c.fires.push({ x, y: 2, z, c: [.4, 1, .5] }); c.objs.push({ kind: 'touch', id: 'greenaltar', x, y: 0, z: z + 2.6, r: 2.8, name: 'The Heart of the Throne', verb: 'Approach', act: () => X.ixmelAltar?.() }); } })
  : B0?.(id) || null;

// ---------- the south, fallen: the god wakes, and makes godlings ----------
const SOUTHFOLK = ['kaya', 'ixmel', 'tahla', 'ama', 'zeli', 'oro', 'teo', 'ss1', 'ss2'];
{ const w0 = X.whereOver; X.whereOver = (n, h) => flag('godWoke') && SOUTHFOLK.includes(n.id) && !(S.followers || []).includes(n.id) ? { gone: true } : w0?.(n, h) ?? null; }
const FALLEN = [{ id: 'gw1', mob: 'godling', x: -1080, z: -860, n: 5, r: 20, resp: 1 }, { id: 'gw2', mob: 'godling', x: -830, z: -1160, n: 4, r: 14, resp: 1 }, { id: 'gw3', mob: 'walkingtree', x: -960, z: -760, n: 3, r: 20, resp: 1 }, { id: 'gw4', mob: 'walkingtree', x: -880, z: -1300, n: 3, r: 20, resp: 1 }, { id: 'gw5', mob: 'greenfather', x: -990, z: -1440, n: 1, r: 8, resp: 6 }, { id: 'gw6', mob: 'godling', x: -760, z: -500, n: 3, r: 12, resp: 1 }];
function fallenSpawns() { if (flag('godWoke') && !SPAWNS.some(s => s.id === 'gw1')) SPAWNS.push(...FALLEN); }
// wild things in the Thornwild
SPAWNS.push({ id: 'sjag1', mob: 'jaguar', x: -980, z: -700, n: 2, r: 16, resp: 2 }, { id: 'sjag2', mob: 'jaguar', x: -760, z: -1000, n: 2, r: 16, resp: 2 }, { id: 'sape1', mob: 'jungleape', x: -1180, z: -1000, n: 3, r: 14, resp: 3 },
  { id: 'stree1', mob: 'walkingtree', x: -1060, z: -1300, n: 2, r: 14, resp: 3, when: 'night' }, { id: 'sthorn', mob: 'thornsister', x: -930, z: -1100, n: 2, r: 10, resp: 3 });
// ---------- companions: Warden Kaya, and Teo from the stockade ----------
Object.assign(COMP, {
  kaya: { mor: { murder: -20, theft: -5 }, gift: [['arrow_iron', 30]], join: () => st('south3') === 100 && passes(), joinSay: 'Leave the Landing? Somebody else can stop the men for a while. I am going to see what the rest of the world looks like.',
    say: ['The river talks louder at night. It is only the river.', 'In the Vale, do the men really just walk about? Everywhere? Strange.', 'That bird is laughing at us. They do that.', 'I have stopped eleven men at the Landing this year. You are the first I liked.'] },
  teo: { mor: { murder: -15, theft: 2 }, gift: [['w_dagger_iron', 1]], join: () => flag('teoFree'), joinSay: 'Out of the stockade and into the jungle with you. Is that better? I will let you know.',
    say: ['Three years in that stockade. The food was terrible. The company was worse.', 'I came south for a woman. She married a priestess. Long story.', 'If anybody asks, I am your servant. It saves explaining.', 'The jungle has ten thousand ways to kill you. I have seen nine.'] },
});
topic('teo', 'Who are you?', () => !flag('teoMet'), ['Teo. From the Vale, once. Three years in the Thorn Stockade. They will sell me eventually. Nobody has bid yet.', 'Buy my debt from Kaya, if you have a hundred and fifty. I fight. I cook. I do not complain. Much.'], () => setFlag('teoMet'));
topic('kaya', 'Teo\'s debt', () => flag('teoMet') && !flag('teoFree'), ['A hundred and fifty, and he is your problem.'], null, () => [{ t: 'Pay 150', then: () => { if (S.gold < 150) return { lines: ['A hundred and fifty. The stockade is not a charity.'] }; S.gold -= 150; setFlag('teoFree'); return { lines: ['He is yours. Feed him; he sulks when he is hungry.'] }; } }, { t: 'Not now.', then: () => null }]);
Object.assign(ROM, {
  kaya: { want: 'x_ribbon', date: { cell: 'vale', x: -736, z: -486, yaw: Math.PI, hours: [19, 22], where: 'the jetty at the Landing, at dusk' },
    talk: ['Why guard the water?', ['Because my mother did, and hers. The law is old: no men past the water, because the last time men came in numbers, they came for the god.', 'I do not hate men. I have just never met one worth letting through.'],
      [['Then I will try to be worth it.', 'good', 'Try. I will be watching. I watch everyone; it is my job.'], ['The law protects the god. Not you.', 'good', 'Maybe. You think about these things. Most visitors just argue.'], ['It is a stupid law.', 'bad', 'Then go back up the river.']]],
    ask: ['A ribbon. Red, from the Vale. We dye with leaves here; nothing is that red.'], got: ['It is like holding a fire. Thank you.'], gotStolen: null,
    dateAsk: ['Come to the jetty tomorrow at dusk. The river turns gold. I want somebody to see it with me.'], dateLines: ['There. Watch the water.', 'Every evening it does that, and every evening I am the only one who sees it.'],
    dateChoice: [['Watch it with her.', 'good', 'The river goes gold, then red, then dark. She does not let go of your hand.'], ['Kiss her.', 'good', 'The Warden of the Water, it turns out, can be surprised.']],
    trouble: ['Ixmel wants the Landing closed. No boats at all. She says the Vale is poison. If I close it, nobody comes. Not even you.'],
    troubleChoice: [['Keep it open. I will deal with Ixmel.', 'good', 'You would. I believe you would. All right.'], ['Close it, but leave me a way in.', 'soft', 'A secret door, for one. That is not the law. I like it.'], ['Do what the priestess says.', 'bad', 'Then I will. Goodbye.']],
    confess: ['I have stopped men at the water for twelve years. I would not stop you.', 'I love you. There. The river heard it.'], yes: 'Then the water has one law fewer.', no: 'All right. I will keep the Landing.',
    propose: ['An amulet. In the Thornwild we give a spear. Ask anyway.'], accept: 'Yes. In your Vale, in your Temple, at noon. I will see your men walk about everywhere.',
    vow: 'I promise to keep the water for you, and to let you past it, always.', home: ['A house with a door. I will guard it.'], meal: 'f_fish' },
  teo: { want: 'f_pie', date: { cell: 'vale', x: -1084, z: -846, yaw: 0, hours: [20, 23], where: 'the Green Cup in Itzala, outside, late' },
    talk: ['Why did you come south?', ['For a woman. Nisa. A trader. I followed her down the river, past the water, and they put me in the stockade, and she married a priestess.', 'I am not bitter. I am very, very bitter.'],
      [['Her loss.', 'good', 'That is what I keep telling myself. It is nice to hear it in somebody else\'s voice.'], ['You were brave to follow her.', 'good', 'Brave, or stupid. The same thing, usually.'], ['Serves you right.', 'bad', 'Probably. Go away.']]],
    ask: ['A pie. A Vale pie. Turnip, mutton, anything. Three years of jungle fruit.'], got: ['Pie. Real pie. I am not crying. It is the pastry.'], gotStolen: null,
    dateAsk: ['Meet me outside the Green Cup tomorrow night. They let me sit on the step.'], dateLines: ['This is the best step in Itzala. I have sat on all of them.', 'Look at the temple lights. Like a town in the Vale, almost.'],
    dateChoice: [['Sit on the step with him.', 'good', 'He tells you about the Vale as he remembers it. Half of it is wrong. You do not correct him.'], ['Kiss him.', 'good', '"Nobody has done that in three years," he says. "Do it again so I am sure."']],
    trouble: ['Nisa wants me to come back to her. The priestess left her. I said I loved her once. I came three hundred miles for her.'],
    troubleChoice: [['Stay with me.', 'good', 'Stay. Yes. Three hundred miles was for the wrong person.'], ['Go, if your heart says go.', 'soft', 'My heart is an idiot. ...I am staying.'], ['Go back to her.', 'bad', 'Then I will. Goodbye.']],
    confess: ['I came south for love and got a stockade. I would do it again to get to you.', 'I love you. Do not laugh. Laugh a little.'], yes: 'Then the stockade was worth it.', no: 'All right. I am used to that.',
    propose: ['An amulet. For me? I will ask Kaya if men are allowed to say yes.'], accept: 'Yes. Yes. In the Vale, where they let men walk about.',
    vow: 'I promise to follow you anywhere, even past the water, even into a stockade, even to the Vale.', home: ['A house! With a kitchen! I am making pie.'], meal: 'f_pie' },
});
for (const k of ['kaya', 'teo']) { addCourt(k); addLater(k); }
// ---------- smaller stories ----------
QD.ss_ama = { name: "Ama's Letter Home", mark: () => null, stages: { 10: 'Ama, Aldous\'s sister, has not written home in twenty years. She has written a letter now. Aldous is at Dunmere dock.', 100: 'I took Ama\'s letter to Aldous. He read it twice and went out on the lake.' } };
topic('ama', 'Aldous sends his love', () => !st('ss_ama'), ['My brother! Still mending nets? Of course he is. Twenty years and I never wrote. I have written now. Take it to him?'], () => { set('ss_ama', 10); give('x_amaletter'); });
topic('aldous', 'A letter from Ama', () => st('ss_ama') === 10 && has('x_amaletter'), ['From Ama? ...Twenty years. She says she is happy. She says the jungle smells of honey. She says sorry.', 'Here. Free river rides, from now on. Tell her I said she is an idiot and I love her.'], () => { R.removeItem('x_amaletter', 1); set('ss_ama', 100); setFlag('freeRiver'); disp('aldous', 25); });
QD.ss_oro = { name: 'Jaguar Steel', mark: () => null, stages: { 10: 'Oro the smith wants three jaguar pelts for a special armour.', 100: 'Oro made me a jaguar-hide coat.' } };
topic('oro', 'Need anything?', () => !st('ss_oro'), ['Jaguar pelts. Three. I make a coat no claw goes through.'], () => set('ss_oro', 10));
topic('oro', 'Three jaguar pelts', () => st('ss_oro') === 10 && has('m_jagpelt', 3), ['Good pelts. Clean kills. Give me the night.', '...There. No claw goes through. I checked. Do not ask how.'], () => { R.removeItem('m_jagpelt', 3); set('ss_oro', 100); give('a_jaguarcoat'); });
QD.ss_zeli = { name: 'Moonmoss for the Sick', mark: () => null, stages: { 10: 'Zeli at the Green Cup nurses the sick. Fever from the sour river. She needs five moonmoss from the jungle.', 100: 'Zeli\'s fever-patients are recovering.' } };
topic('zeli', 'You look tired', () => !st('ss_zeli'), ['Fever. The river is sour; the children drink it anyway. Moonmoss helps. Five of it. It grows on the shady side of the ruins.'], () => set('ss_zeli', 10));
topic('zeli', 'Five moonmoss', () => st('ss_zeli') === 10 && has('i_moonmoss', 5), ['Five. Bless you. The Sun will not, so I will.'], () => { R.removeItem('i_moonmoss', 5); set('ss_zeli', 100); pay(120); give('p_heal2', 3); disp('zeli', 25); });
// ---------- the tick ----------
let tS = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if (!S.world || !G.player) return; if ((tS -= dt) > 0) return; tS = 1; pitTick(); raidTick(); fallenSpawns();
  // a man without the veil or the Moon's oath who walks into Itzala is taken to the stockade
  if (male() && !passes() && st('south1') >= 10 && near(spot('itzala'), 45) && st('south2') !== 20) { X.toast?.('"A man! In the Sun\'s city!" Spears, rope, and a long walk.', 'warn'); set('south2', 20); X.captured(); } }; }
X.southTest = { pitTick, raidTick, passes, male, SW, spawnFather, endSouth, ix: () => ixBoss, gf: () => gfather, apes: () => apes, raid: () => raid };
