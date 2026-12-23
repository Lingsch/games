
// Wayfarer: the east, the Cinderlands (Build 6.6). A volcanic wasteland reached only by magic: a trap under Harron's
// tower, sprung in the middle of a fight with Harron himself (why he fights you depends on what you have done: the
// hum has him, or it is his test, or you found what he hid). The Titan King, a giant of basalt, and the Lava Hydra
// in the Burning Mere have fought for a thousand years; every time one dies, the thing under the mountain (the east's
// counting-machine) puts it back. Rock-folk at Cragholm, human survivors at Last Ember, dwarf smiths at Deepforge,
// and fire spirits everywhere are caught between them.
//   east1 to east11: the Floor That Hums; the Ash Circle; Rock and Ruin; the Last Ember; Deepforge's Chain; the Ember
//   Lord; the Burning Mere; the Titan's Stair; Pick a Side; the Ending of the War; Home Through the Ash.
//   If the east falls (thirty days away): the Titan eats the Hydra, grows its heads, and starts walking.
import { great } from './propart.js';
import { G, S, X, on, dayOf, hourOf, TAU, hash2 } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { EXTRA, PH } from './places.js';
import { flat, lavaMask, LAVA, TITAN } from './world.js';
import { SPAWNS } from './people.js';
import { Q } from './quests.js';
import { COMP } from './companions.js';
import { ROM, addCourt, addLater } from './marriage.js';
import { card, bind, open, close } from './ui.js';
import { dungeon, enterDungeon } from './seadungeons.js';
import * as C from './combat.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, QD } = Q;
const spot = k => G.cells.vale?.spots[k];
const night = () => { const h = hourOf(); return h >= 20 || h < 4.5; };
const near = (q, r) => { const p = G.player; return !!q && !!p && G.cell?.id === 'vale' && Math.hypot(p.x - q.x, p.z - q.z) < r; };
const say = (title, lines, foot) => card({ title, cls: 'sm', body: lines.map(l => `<p class="say">${l}</p>`).join(''), foot: foot || '<button data-a="close">Go on</button>' });
const EW = () => S.world.east || (S.world.east = {});

// ---------- the places ----------
function build(cell) {
  const { building, stat, container, P, TILE, DARKW, WOOD, yOf, GB, M } = PH;
  const S4 = (x, z) => yOf(x, z), sp = (k, x, z) => { cell.spots[k] = { x, z }; }, g = cell.gb, at = (x, z, yaw, fn, dy = 0) => { g.push(x, S4(x, z) + dy, z, yaw); fn(g); g.pop(); };
  const wsObj = (id, name, x, z) => { stat(P.waystone, x, z, 0, 1.3); cell.objs.push({ kind: 'waystone', x, y: S4(x, z), z, r: 2.6, name, id }); };
  const touch = (id, x, z, name, verb, act, o = {}) => { const ob = { kind: 'touch', id, x, y: S4(x, z), z, r: o.r || 2.4, name, verb, act }; cell.objs.push(ob); return ob; };
  const big = (n, x, z, yaw, R, was, o = null, s = 1, file = 'east') => { g.push(x, S4(x, z), z, yaw, s); great(g, n, was, file, R, o); g.pop(); };      // a structure: its model from art/props/east.bin near by, the plain shape from afar
  const BAS = [0x2a2a30, 0x5a5a64], ROCK = [0x6a4a3a, 0xa07a5a];
  // the lava: a glowing skin over the low ground of every lava field (always lit: molten rock glows by day too)
  { const gm = new GB(); for (const L of LAVA) for (let z = L.z - L.r; z <= L.z + L.r; z += 4) for (let x = L.x - L.r; x <= L.x + L.r; x += 4) { if (lavaMask(x + 2, z + 2) < .6) continue; gm.plane(4.2, 4.2, { p: [x + 2, .85 + Math.sin(x * .3 + z * .2) * .05, z + 2], r: [-Math.PI / 2, 0, 0], col: (Math.sin(x * .07 + Math.cos(z * .05) * 2) + Math.sin(z * .09 + x * .02)) > .4 ? 0xffc040 : hash2(x, z, 2) < .5 ? 0xff7a1a : 0xff9428, glow: 2 }); }
    cell.group.add(gm.mesh(M.world)); for (const L of LAVA) for (let i = 0; i < 4; i++) cell.fires.push({ x: L.x + Math.cos(i * 1.6) * L.r * .5, y: 2, z: L.z + Math.sin(i * 1.6) * L.r * .5, c: [1, .5, .2] }); }
  // the Ash Circle: where Harron's trap drops you, and (once lit) the way home
  { const f = flat('ashcircle'), x0 = f.x, z0 = f.z; cell.plat.push({ x: x0, z: z0, r: 5, y: S4(x0, z0) + .21 }); big('e_circle', x0, z0, 0, 90, g2 => { g2.cyl(5, 5, .2, 24, { p: [0, .1, 0], col: BAS }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g2.box(.6, 2.6, .6, { p: [Math.cos(a) * 5, 1.3, Math.sin(a) * 5], col: BAS, tile: TILE.stone, uvS: .4 }); } g2.torus(3.4, .08, 4, 32, { p: [0, .25, 0], r: [Math.PI / 2, 0, 0], col: 0x7affc8, glow: .6 }); });
    touch('ashcircle', x0, z0, 'The Ash Circle', 'Step in', () => X.ashCircle?.(), { r: 3 }); wsObj('ashcircle', 'Ash Circle Waystone', x0 + 7, z0 + 6); sp('ashcircle', x0, z0 + 8); }
  // Cragholm: the rock-folk, in round stone houses half sunk in the ash
  { const f = flat('cragholm'), cx = f.x, cz = f.z;
    // Rock homes are registered alongside the new outer district.
    big('e_heart', cx, cz, 0, 100, g2 => { g2.cyl(3, 3.6, 1.2, 12, { p: [0, .6, 0], col: BAS }); g2.ico(1.3, 1, { p: [0, 2.2, 0], col: 0xff8a30, glow: 1 }); }); cell.col.add({ x: cx, z: cz, r: 3.4 }); cell.fires.push({ x: cx, y: 2.5, z: cz, c: [1, .6, .3] });
    building('cmine', 'The Rock-Mouth', cx - 30, cz - 14, Math.PI / 2, { style: 'stone', wall: 0x7a5a48, roof: 0x3a2a26, w: 8, d: 7, owner: 'gorrum', lock: 0 });
    wsObj('cragholm', 'Cragholm Waystone', cx + 5, cz + 6); sp('cragholm', cx, cz + 8); }
  // Last Ember: the human survivors, behind a wall of carts
  { const f = flat('lastember'), x0 = f.x, z0 = f.z; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; if (i === 2) continue; const CLO = i%3?0xc58a43:0x9a5341; big(i%3!==1 ? 'e_wagon' : 'e_wagon2', x0 + Math.cos(a) * 15, z0 + Math.sin(a) * 15, Math.PI / 2 - a, 60, g2 => { if(i%3!==1) {
      for(const side of [-1,1]) g2.box(.11,1.05,.12,{p:[side*1.3,2,0],col:DARKW});
      g2.box(3.2,.16,1.9,{p:[0,2.5,0],r:[.12,0,0],col:CLO});
    }
    g2.box(3, 1.2, 1.6, { p: [0, 1, 0], col: [0x4a3a2a, 0x7a5a3a], tile: TILE.planks, uvS: .5 }); for (const s of [-1, 1]) g2.cyl(.5, .5, .2, 10, { p: [s * 1.2, .5, .85], r: [Math.PI / 2, 0, 0], col: 0x2a2a2a }); }, i%3!==1 ? { t: [CLO] } : null); cell.col.add({ x: x0 + Math.cos(a) * 15, z: z0 + Math.sin(a) * 15, r: 1.6 }); }
    stat(P.campfire, x0, z0, 0, .6); cell.fires.push({ x: x0, y: f.y + .5, z: z0 }); for (const [dx, dz] of [[-6, -5], [6, -5], [-6, 6], [6, 6]]) stat(g2 => P.tent(g2, 0x5a4a3a, 1), x0 + dx, z0 + dz, hash2(dx, dz, 2) * 3, 2);
    for (const [k, dx, dz] of [['crate', 3, -2], ['barrel', 4, -1], ['sack', -3, 2]]) container(k, k, x0 + dx, z0 + dz, 0, { owner: 'voss' }); sp('lastember', x0, z0 + 6); }
  // Deepforge: a dwarf door in the mountain, and a chain as thick as a house
  { const f = flat('deepforge'), x0 = f.x, z0 = f.z; big('e_door', x0, z0 - 10, 0, 160, g2 => { for(const d of [-1,1]) {
      g2.box(.55,6,.65,{p:[d*2.87,3,2.1],col:0x97572b});
      for(let j=0;j<3;j++) g2.box(1.9,.36,1.94,{p:[d*5,6.8+j*.87,2],col:0xda8742});
    }
    for(let j=0;j<3;j++) g2.box(5-j*1.6,.67,.62,{p:[0,7.1+j*.67,2.1],col:j===2?0xffae38:0x925530});
    g2.box(14, 10, 4, { p: [0, 5, 0], col: BAS, tile: TILE.stone, uvS: .4 }); g2.box(5, 6, .3, { p: [0, 3, 2.1], col: [0x6a4a2a, 0xa07a3a] }); g2.box(6.4, .8, .6, { p: [0, 6.4, 2.1], col: 0xd9a441 }); for (const s of [-1, 1]) g2.cyl(.8, .9, 9, 8, { p: [s * 5, 4.5, 2], col: BAS }); });
    cell.col.add({ x: x0, z: z0 - 10, hw: 7, hd: 2, yaw: 0 }); for (const s of [-1, 1]) { cell.col.add({ x: x0 + s * 8.8, z: z0 - 10.2, r: 2.4 }); cell.col.add({ x: x0 + s * 3.55, z: z0 - 6.45, r: .8 }); }
    // the chain lies out from the door, every other link on its edge
    for (let i = 0; i < 6; i++) { const x = x0 + 10 + i * .92, z = z0 - 4 + i * 2.43; g.push(x, S4(x, z) + (i % 2 ? .95 : .42), z, .362, 1, Math.PI / 2); g.push(0, -1.7, 0, i % 2 ? Math.PI / 2 : 0); great(g, 'e_link', g2 => g2.torus(1.1, .35, 6, 12, { p: [0, 1.7, 0], s: [1, 1.35, 1], col: [0x4a4a52, 0x8a8a92] }), 'east', 70); g.pop(); g.pop(); }
    touch('forgedoor', x0, z0 - 7.6, 'The Door of Deepforge', 'Knock', () => X.forgeDoor?.()); sp('deepforge', x0, z0 + 4); }
  // the Burning Mere's shore, and the Titan's seat
  { const f = flat('hydrashore'), x0 = f.x, z0 = f.z; for (let i = 0; i < 5; i++) big('n_spire', x0 - 10 + i * 5, z0 - 8, i, 60, g2 => g2.cone(1, 6.9, 5, { p: [0, 3.45, 0], col: BAS }), null, (2 + i % 3) / 6.9, null); sp('hydrashore', x0, z0 + 4); }
  { const f = flat('titanseat'), x0 = f.x, z0 = f.z; big('e_seat', x0, z0 - 8, 0, 160, g2 => { g2.box(10, 6, 4, { p: [0, 3, 0], col: BAS, tile: TILE.stone, uvS: .4 }); for (const s of [-1, 1]) g2.box(2, 9, 5, { p: [s * 5.5, 4.5, 1], col: BAS, tile: TILE.stone, uvS: .4 }); g2.box(8, 1, 6, { p: [0, 6.4, 2], col: 0x3a3a44 }); });
    cell.col.add({ x: x0, z: z0 - 7, hw: 6.6, hd: 3.9, yaw: 0 }); touch('titanseat', x0, z0 - 3, 'The Titan\'s Seat', 'Look up', () => X.titanSeat?.(), { r: 4 });
    touch('heartdoor', x0 + 9, z0 + 2, 'A Crack in the Mountain', 'Go down', () => X.heartDoor?.()); sp('titanseat', x0, z0 + 6); }
}
EXTRA.push(build);

// ---------- the way in: the floor that hums ----------
QD.east1 = { name: 'The Floor That Hums', mark: () => null, stages: { 10: 'There is something under the floor of Harron\'s tower that hums. Harron does not want to talk about it. That is a reason to talk about it.', 100: 'I fought Harron in his tower, and the floor opened under me. I am somewhere else: ash, fire, and a sky the colour of a bruise.' } };
const why = () => (S.world.thread && Object.keys(S.world.thread).length >= 2) || flag('harronDie') ? 'hum' : (S.fac.circle | 0) >= 2 ? 'test' : 'secret';
topic('corwin', 'Your floor hums', () => (S.lvl || 1) >= 6 && !st('east1'), () => { const w = why(); EW().why = w;
  return w === 'hum' ? ['Hums? Yes. Yes, it does. It has been talking to me since you brought me that die. It says you are a nuisance. It says I should stop you before you find the others.', 'I am sorry. I am not in charge of my hands at the moment.'] : w === 'test' ? ['It hums. Under it is a door I made sixty years ago, to a place I do not talk about. You want to go? Then show me you can survive me first. Ready yourself.'] : ['There is nothing under my floor. Get out of my tower. ...You are not leaving. Then I will make you.']; }, null,
  () => [{ t: 'Fight him', then: () => { close(); set('east1', 10); startHarron(); return null; } }, { t: 'Not today.', then: () => null }]);
let harron = null;
function startHarron() { const p = G.player; harron = Gm.spawnMob('harronboss', p.x + 1.5, p.z - 3, {}); harron.hostilePC = true; harron.ai.tgt = p; setFlag('harronFight'); Gm.bark(harron, EW().why === 'hum' ? 'Sorry. Sorry. Hold still.' : EW().why === 'test' ? 'Guard up.' : 'Out!'); }
{ const w0 = X.whereOver; X.whereOver = (n, h) => n.id === 'corwin' && flag('harronFight') && !flag('circleLit') ? { gone: true } : w0?.(n, h) ?? null; }
function trap() { if (harron && !harron.dead) Gm.removeEnt(harron); harron = null; set('east1', 100); set('east2', 10); const f = flat('ashcircle'); Gm.enterCell('vale', { x: f.x, z: f.z + 2, yaw: 0 }); X.toast?.('Your foot finds a glyph in the floor. It finds you back. Light, a falling feeling, and then heat.', 'warn'); X.sfx?.('cast');
  R.journal(EW().why === 'hum' ? 'The hum had Harron. He fought me, and his floor swallowed me.' : EW().why === 'test' ? 'Harron\'s test ended with me standing on his trap. I am not sure that was the test.' : 'Harron fought me to keep his secret. His secret is a door, and I fell through it.'); }
// ---------- stranded: the Ash Circle, and the people of the Cinderlands ----------
QD.east2 = { name: 'The Ash Circle', mark: s => s === 10 ? spot('cragholm') : null, stages: { 10: 'Harron\'s trap dropped me at a ring of black stones in a land of ash and lava. The ring is dead. Smoke rises to the north: somebody lives here.', 20: 'The rock-folk say the Ash Circle needs a living ember to wake it, and only the Ember Lord in the deep fire has one.', 100: 'The Ash Circle is lit. I can go home, and come back.' } };
QD.east3 = { name: 'Rock and Ruin', mark: s => s === 10 ? spot('cragholm') : null, stages: { 10: 'Cragholm\'s rock-folk eat stone and sing in their sleep. Magma crawlers have come up into their Rock-Mouth, the mine they eat from. Chief Gorrum wants them gone.', 20: 'The Rock-Mouth is clear.', 100: 'Chief Gorrum told me about the Titan King and the Lava Hydra, and the war that never ends.' } };
QD.east4 = { name: 'The Last Ember', mark: s => s === 10 ? spot('lastember') : null, stages: { 10: 'Humans live in the Cinderlands too: survivors at Last Ember, west of Cragholm, behind a wall of carts. They are starving.', 20: 'Captain Voss of Last Ember wants food: ten of anything that can be eaten. The rock-folk have none; they eat stone.', 100: 'Last Ember eats tonight. Captain Voss says the Titan and the Hydra have killed more of her people than hunger has.' } };
QD.east5 = { name: 'Deepforge\'s Chain', mark: s => s === 10 ? spot('deepforge') : null, stages: { 10: 'Under the mountain north of Cragholm the dwarves of Deepforge have been forging one chain for three hundred years, to bind the Hydra. It needs one more thing: a living ember from the Ember Lord.', 100: 'Forgemaster Thrain has what he needs for the chain, if I choose to give it.' } };
QD.east6 = { name: 'The Ember Lord', mark: s => s === 10 ? spot('cragholm') : null, stages: { 10: 'The Ember Lord, eldest of the fire spirits, burns in a deep place under Cragholm\'s Rock-Mouth. It has the only living ember in the Cinderlands.', 100: 'I have the Ember Lord\'s living ember.' } };
QD.east7 = { name: 'The Burning Mere', mark: s => s === 10 ? spot('hydrashore') : null, stages: { 10: 'The Lava Hydra lives in the Burning Mere, south-west of Cragholm. Its heads talk, Gorrum says. Somebody should listen before they choose a side.', 100: 'The Hydra\'s heads spoke to me: the Titan is a tyrant, and only the Hydra keeps him from walking.' } };
QD.east8 = { name: 'The Titan\'s Stair', mark: s => s === 10 ? spot('titanseat') : null, stages: { 10: 'The Titan King sits on his mountain north of Cragholm. The Titan\'s Stair goes up from the Forge Road.', 100: 'The Titan King spoke to me: the Hydra is a plague, and only the Titan keeps it in its lake.' } };
QD.east9 = { name: 'Pick a Side', mark: () => null, stages: { 10: 'The Titan wants the Hydra dead forever. The Hydra wants the Titan broken. Under the mountain, the thing that hums puts both back every time one dies. Somebody has to end it.', 100: () => `I chose: ${{ titan: 'the Titan King', hydra: 'the Lava Hydra', neither: 'neither of them, and the thing under the mountain' }[EW().side] || '?'}.` } };
QD.east10 = { name: 'The Ending of the War', mark: s => s === 10 ? (EW().side === 'titan' ? spot('hydrashore') : EW().side === 'hydra' ? spot('titanseat') : spot('titanseat')) : null, stages: { 10: () => EW().side === 'titan' ? 'With the dwarves\' chain on my shoulder, down to the Burning Mere to bind the Hydra.' : EW().side === 'hydra' ? 'Up the Titan\'s Stair to break the Titan King, while the Hydra\'s heads sing.' : 'Down through the crack in the Titan\'s mountain, to whatever hums at its heart.', 100: 'The war of the Cinderlands is over.' } };
QD.east11 = { name: 'Home Through the Ash', mark: () => null, stages: { 10: 'The rock-folk, the survivors and the dwarves are waiting at Cragholm to hear what happens now.', 100: 'The Cinderlands are quiet. For the first time in a thousand years, the ground does not shake.' } };
X.ashCircle = () => { if (!flag('circleLit')) { X.toast?.('The black stones are cold. Something should burn in the middle, and nothing does.', 'warn'); return true; } const t = G.cells.vale.spots.tower; Gm.enterCell('in_tower'); X.toast?.('Light, a falling feeling, and Harron\'s floor under your boots.', 'quest'); return true; };
topic('corwin', 'You dropped me in the Cinderlands', () => flag('circleLit') && !flag('harronBack'), () => [EW().why === 'hum' ? 'I did. I am sorry. It let go of me when you fell; it wanted you gone, not dead. I am... mostly myself.' : EW().why === 'test' ? 'And you came back. Test passed. It was always a test. Mostly.' : 'You came back. Through my circle. Nobody has done that. ...Fine. It is a door. Use it; I will not stop you.', 'The circle under the floor works both ways now. Step on it and you are back in the ash.'],
  () => { setFlag('harronBack'); disp('corwin', 10); });
topic('gorrum', 'Where am I?', () => st('east2') === 10 && !st('east3'), ['Cinderlands. Ash, fire, and the war. Soft-skin, from the ring? The ring is dead a long time. Needs a living ember to wake. Only the Ember Lord has one, deep under our Rock-Mouth.', 'But first: crawlers in the Rock-Mouth. Hot ones. We cannot eat while they are in it. Help, and we help.'], () => { set('east2', 20); set('east3', 10); });
let crawl = null;
X.mineCrawlers = () => { if (st('east3') !== 10 || crawl) return; const p = G.player; crawl = []; for (let i = 0; i < 5; i++) { const m = Gm.spawnMob('magmaling', p.x - 4 + i * 2, p.z - 5, {}); m.hostilePC = true; m.ai.tgt = p; crawl.push(m); } X.toast?.('Heat, and clicking, and five things made of glowing rock come out of the walls.', 'warn'); };
on('kill', e => { if (crawl?.includes(e) && crawl.every(m => m.dead)) { crawl = null; set('east3', 20); X.toast?.('The Rock-Mouth is clear.', 'quest'); } });
topic('gorrum', 'The Rock-Mouth is clear', () => st('east3') === 20, ['Clear! Good. We eat tonight. Granite. Good year.', 'You want to know about the shaking. Everyone does. The Titan King sits on his mountain; the Lava Hydra lives in the Mere. They fight. One dies. The mountain hums, and it comes back. A thousand years. Our houses fall down every week.', 'Go and see the soft-skins at Last Ember, west. They have been here longer than you. And the beards under the mountain, north: they have a plan. They always have a plan.'], () => { set('east3', 100); set('east4', 10); set('east5', 10); set('east7', 10); disp('gorrum', 20); });
topic('voss', 'Who are you people?', () => st('east4') === 10, ['Captain Maera Voss. We are what is left of a caravan that took a wrong turn thirty years ago, and our children. The ground eats a wagon a month.', 'We are starving. Ten of anything that can be eaten. Bread, fish, meat. The rock-folk mean well; they keep offering us gravel.'], () => set('east4', 20));
const food = () => S.inv.filter(e => e.id.startsWith('f_')).reduce((t, e) => t + e.n, 0);
topic('voss', 'Food for Last Ember', () => st('east4') === 20 && food() >= 10, ['Ten. Ten! Children, come here.', 'Thank you. I will tell you what I know: the Titan and the Hydra are not the enemy. The war is. Whatever makes them come back is the enemy. Remember that, when they start asking you to pick one.'], () => { let n = 10; for (const e of S.inv.slice()) { if (!e.id.startsWith('f_') || n <= 0) continue; const k = Math.min(n, e.n); R.removeItem(e.id, k); n -= k; } set('east4', 100); disp('voss', 30); setFlag('vossTrust'); });
X.forgeDoor = () => { if (st('east5') < 10) { X.toast?.('A door of bronze, twice your height. You knock. Nobody answers.'); return true; } const k = say('Deepforge', ['The bronze door opens a crack and a dwarf with a beard like a waterfall looks you up and down. "Soft-skin. From outside. Thrain will want to see you. Thrain wants to see everyone. Come in, mind the chain."']); bind(k, {}); open(k, { name: 'forge' }); return true; };
topic('thrain', 'Your chain', () => st('east5') === 10, ['Three hundred years, one chain. Every link forged in hate and Hydra-fire. Long enough now to bind it, three times round.', 'It needs a living ember to set the last link. The Ember Lord has the only one. Bring it, and the chain is done, and the Hydra is bound, and the Titan wins, and we have peace.', '...You do not look convinced. Nobody ever looks convinced.'], () => { set('east6', 10); });
// the Ember Lord's deep (under the Rock-Mouth)
X.emberDeep = () => enterDungeon('emberdeep', { x: spot('cragholm').x - 30, z: spot('cragholm').z - 8, yaw: 0 });
on('kill', e => { if (e.mk === 'emberlord' && st('east6') === 10) { set('east6', 100); if (st('east5') === 10) set('east5', 100); give('x_livingember'); X.toast?.('The Ember Lord gutters out. In the ash where it stood, a single coal still burns.', 'quest'); } });
X.lightCircle = () => { if (!has('x_livingember') || flag('circleLit')) return; };
topic('gorrum', 'I have a living ember', () => has('x_livingember') && !flag('circleLit'), ['A living ember! Show. ...Warm. Old. Put a little of it in the ring: it will remember. Most of it stays yours. Whatever the beards want it for, that is your business.'], () => { setFlag('circleLit'); set('east2', 100); R.journal('The Ash Circle is lit with a piece of the living ember. It goes home to Harron\'s tower, and back.'); X.toast?.('The Ash Circle is lit.', 'quest'); });
// the Mere and the Stair
let heads = null;
function mereTick() { if (st('east7') !== 10 || !near(spot('hydrashore'), 26)) return; if (!heads) { const s = spot('hydrashore'); heads = []; for (let i = 0; i < 3; i++) { const m = Gm.spawnMob('hydrahead', s.x - 6 + i * 6, s.z - 20, {}); m.hostilePC = false; heads.push(m); } const k = say('The Lava Hydra', ['Three heads rise out of the burning lake, each as long as a boat, eyes like furnace doors. They speak in turn.', '"Little thing. You come from the Titan\'s side of the world. Listen: he is a tyrant. He eats mountains. If he walks, nothing stands. We hold him. We have always held him. Break him, and the Cinderlands live."']); bind(k, {}); open(k, { name: 'hydra' }); set('east7', 100); if (st('east8') === 100) set('east9', 10); else set('east8', 10); } }
X.titanSeat = () => { if (st('east8') < 10) set('east8', 10); if (st('east8') !== 10) return true; const k = say('The Titan King', ['He sits on a throne cut from the mountain, and he is the mountain: basalt shoulders, a crown of cooled lava, eyes like two kilns. When he speaks, rocks fall.', '"SMALL ONE. THE HYDRA LIES. IT IS A PLAGUE OF HEADS. CUT ONE AND THREE GROW. I KEEP IT IN ITS LAKE. BIND IT, AND THE LAND IS MINE, AND THE LAND IS SAFE."']); bind(k, {}); open(k, { name: 'titan' }); set('east8', 100); if (st('east7') === 100) set('east9', 10); return true; };
X.heartDoor = () => { if (st('east10') !== 10 || EW().side !== 'neither') { X.toast?.('A crack in the mountain, breathing warm air. Something below hums, deep enough to feel in your knees.'); return true; } return enterDungeon('titanheart', { x: spot('titanseat').x, z: spot('titanseat').z + 4, yaw: 0 }); };
const sideTopic = (k, who) => topic(k, 'I have chosen', () => st('east9') === 10, ['Then say it.'], null, () => [
  { t: 'The Titan. Bind the Hydra.', then: () => { EW().side = 'titan'; set('east9', 100); set('east10', 10); if (has('x_livingember')) { R.removeItem('x_livingember', 1); give('x_hydrachain'); } return { lines: ['So be it. Thrain\'s chain, and the Mere, and an end.'] }; } },
  { t: 'The Hydra. Break the Titan.', then: () => { EW().side = 'hydra'; set('east9', 100); set('east10', 10); return { lines: ['So be it. Up the Stair, then, and may the mountain forgive you.'] }; } },
  { t: 'Neither. End what brings them back.', then: () => { EW().side = 'neither'; set('east9', 100); set('east10', 10); return { lines: ['Under the mountain, then. Where it hums. Nobody has gone down there and come up.'] }; } },
  { t: 'Not yet.', then: () => null }]);
sideTopic('gorrum'); sideTopic('voss'); sideTopic('thrain');
// the three endings of the war
let boss = null;
function warTick() { if (st('east10') !== 10) return; const side = EW().side;
  if (side === 'titan' && near(spot('hydrashore'), 30) && (!boss || boss.dead || !G.ents.includes(boss)) && !EW().won) { const s = spot('hydrashore'); boss = Gm.spawnMob('lavahydra', s.x, s.z - 22, {}); boss.hostilePC = true; boss.ai.tgt = G.player; X.toast?.(has('x_hydrachain') ? 'You throw the chain. It catches round one neck, and the Mere boils.' : 'The Hydra rises, all its heads, and the Mere boils.', 'warn'); }
  if (side === 'hydra' && near(spot('titanseat'), 30) && (!boss || boss.dead || !G.ents.includes(boss)) && !EW().won) { const s = spot('titanseat'); boss = Gm.spawnMob('titanking', s.x, s.z - 6, {}); boss.hostilePC = true; boss.ai.tgt = G.player; X.toast?.('The Titan King stands up. The mountain stands up with him.', 'warn'); } }
on('kill', e => { if (st('east10') !== 10) return; if ((e.mk === 'lavahydra' && EW().side === 'titan') || (e.mk === 'titanking' && EW().side === 'hydra') || (e.mk === 'warengine' && EW().side === 'neither')) { EW().won = 1; set('east10', 100); set('east11', 10); give('w_cinderblade');
  X.toast?.(EW().side === 'titan' ? 'The Hydra sinks into the Mere, bound in Thrain\'s chain. Under the mountain, the hum tries to bring it back, and cannot: the chain holds.' : EW().side === 'hydra' ? 'The Titan King falls and is a mountain again. The Hydra\'s heads sink back into the Mere, satisfied, and sleep.' : 'The war-engine under the mountain breaks. The hum stops. Up above, the Titan sits down and does not get up; the Hydra sinks and does not rise. Both sleep.', 'quest'); } });
topic('gorrum', 'It is over', () => st('east11') === 10, () => [EW().side === 'titan' ? 'The Hydra is bound. The Titan sits and is quiet, for now. He will want things. Kings always want things.' : EW().side === 'hydra' ? 'The Titan is stone again. The Hydra sleeps in its lake. We will build houses that stay up.' : 'Both asleep. The hum is gone. My houses have not fallen down in a whole day. I keep checking.', 'Rock-folk, soft-skins, beards. All in one place, listening to one soft-skin. That has never happened. You have a name here now.'],
  () => { set('east11', 100); setFlag('eastDone'); const t = { titan: 'Titan-Friend', hydra: 'Hydra-Speaker', neither: 'Breaker of Chains' }[EW().side]; S.world.eastTitle = t; pay(800); give('a_basaltplate'); X.toast?.(`Title: ${t}`, 'skill'); R.journal(`The war in the Cinderlands is over. They call me ${t}.`); if (S.world.thread) S.world.thread.east = 1; });
// ---------- the dungeons ----------
const B0 = X.buildCell;
X.buildCell = id => id === 'emberdeep' ? dungeon('emberdeep', 'The Ember Lord\'s Deep', ['#############', '#...m.#.L...#', '#.###.#.#.#.#', '#.#m....#.#.#', '#.#.###.#...#', '#...#.....m.#', '###.#.###.###', '#m..#...#...#', '#.###.#.#.#.#', '#.....E.....#', '#############'], 'lava', { x: spot('cragholm').x - 30, z: spot('cragholm').z - 6, yaw: 0 }, (c, ch, x, z, { gb }) => {
    if (ch === 'm') c.mobs.push({ mob: 'magmaling', x, z }, { mob: 'firewisp', x: x + 1.4, z: z + 1 }); if (ch === 'L') c.mobs.push({ mob: 'emberlord', x, z }); if (ch === '.' && hash2(x, z, 7) < .08) gb.plane(3.6, 3.6, { p: [x, .06, z], r: [-Math.PI / 2, 0, 0], col: 0xff7a1a, glow: 1 }); })
  : id === 'titanheart' ? dungeon('titanheart', 'The Heart of the Mountain', ['###############', '#.....#W#.....#', '#.g.#.#.#.#.g.#', '#...#.....#...#', '###.###.###.###', '#g..#.....#..g#', '#.#.#.....#.#.#', '#.#...###...#.#', '#...#.....#...#', '###.#..E..#.###', '###############'], 'lava', { x: spot('titanseat').x, z: spot('titanseat').z + 6, yaw: 0 }, (c, ch, x, z, { gb }) => {
    if (ch === 'g') c.mobs.push({ mob: 'magmaling', x, z }, { mob: 'hollowshell', x: x + 1.5, z: z + 1 });
    if (ch === 'W') { c.mobs.push({ mob: 'warengine', x, z: z + 2 }); gb.push(x, 0, z); gb.sph(1.3, 12, 9, { p: [0, 1.8, 0], col: [0x7a3a1a, 0xffb060], glow: 1 }); for (let i = 0; i < 4; i++) gb.torus(2.2 + i * .4, .1, 4, 18, { p: [0, 1.8, 0], r: [i * .8, i * .5, 0], col: 0x4a4a52 }); gb.pop(); c.fires.push({ x, y: 2, z, c: [1, .6, .3] }); } })
  : B0?.(id) || null;
// the Rock-Mouth's interior leads down to the Ember Lord: crawlers on entry (east3), a stair down (east6)
{ const e0 = X.onEnter; on('enter', id => { if (id === 'in_cmine') { if (st('east3') === 10) setTimeout(() => X.mineCrawlers(), 300); if (st('east6') === 10) X.toast?.('At the back of the Rock-Mouth a stair goes down into red light. (Speak to Chief Gorrum to be shown the way, or use the stair.)', 'quest'); } }); }
topic('gorrum', 'Show me the way to the Ember Lord', () => st('east6') === 10, ['Down the Rock-Mouth stair. Deep. Hot. Bring water. Bring a lot of water.'], null, () => [{ t: 'Go down', then: () => { close(); X.emberDeep(); return null; } }, { t: 'Later.', then: () => null }]);
// ---------- lava hurts ----------
let tE = 0;
function lavaTick(dt) { const p = G.player; if (G.cell?.id !== 'vale' || p.x > -1250 || p.z > -420) return; if (lavaMask(p.x, p.z) > .65 && p.y < 1.6 && !p.boat) { if ((tE -= dt) <= 0) { tE = .5; C.damage(null, p, 12, { el: 'fire' }); X.toast?.('Lava!', 'warn', 'lava'); } } }
// ---------- the east, fallen: the many-headed titan ----------
const EASTFOLK = ['gorrum', 'voss', 'thrain', 'rokk'];
{ const w0 = X.whereOver; X.whereOver = (n, h) => flag('manyTitan') && EASTFOLK.includes(n.id) && !(S.followers || []).includes(n.id) ? { gone: true } : w0?.(n, h) ?? null; }
const FALLEN = [{ id: 'mt1', mob: 'manytitan', x: -1450, z: -900, n: 1, r: 40, resp: 7 }, { id: 'mt2', mob: 'hydrahead', x: -1400, z: -1000, n: 3, r: 20, resp: 1 }, { id: 'mt3', mob: 'magmaling', x: -1720, z: -980, n: 4, r: 16, resp: 1 }];
function fallenSpawns() { if (flag('manyTitan') && !SPAWNS.some(s => s.id === 'mt1')) SPAWNS.push(...FALLEN); }
SPAWNS.push({ id: 'ehound1', mob: 'ashhound', x: -1380, z: -1300, n: 3, r: 16, resp: 2 }, { id: 'ehound2', mob: 'ashhound', x: -1650, z: -860, n: 3, r: 16, resp: 2 }, { id: 'emag1', mob: 'magmaling', x: -1500, z: -1220, n: 3, r: 14, resp: 2 }, { id: 'ewisp', mob: 'firewisp', x: -1700, z: -620, n: 3, r: 14, resp: 2, when: 'night' });
// ---------- companions: Captain Voss, and Rokk of Cragholm ----------
Object.assign(COMP, {
  voss: { mor: { murder: -25, theft: -6 }, gift: [['p_heal2', 3]], join: () => flag('vossTrust'), joinSay: 'Leave Last Ember? For a little while. Somebody has to see if the rest of the world is still there.',
    say: ['Thirty years since I saw grass. Describe it again.', 'The ground is quiet today. I do not trust it.', 'My father was a caravan master. He said: never take the short way. He took the short way.', 'You walk like somebody who expects to get home. I like that.'] },
  rokk: { mor: { murder: -20 }, gift: [['g_iron', 6]], join: () => st('east3') === 100, joinSay: 'Rokk come! Rokk carry heavy things. Rokk eat the heavy things too, sometimes. Sorry.',
    say: ['This rock tastes of granite. Good rock.', 'Soft-skins break so easy. Rokk will be careful. Very careful.', 'Rokk sing in sleep. Everyone says so. Rokk does not believe them.', 'Mountain is quiet. Rokk does not like quiet. Quiet means something listens.'] },
});
topic('rokk', 'Who are you?', () => !flag('rokkMet'), ['Rokk! Son of Gorrum. Biggest rock-folk under a hundred years. Rokk want to see the outside. Gorrum says no. Gorrum is not the boss of Rokk. Gorrum is a bit the boss of Rokk.'], () => setFlag('rokkMet'));
Object.assign(ROM, {
  voss: { want: 'f_honeycake', date: { cell: 'vale', x: -1716, z: -970, yaw: 0, hours: [20, 23], where: 'the cart-wall at Last Ember, after dark' },
    talk: ['How did you end up here?', ['A caravan, thirty years ago, with my father. A short way through the mountains. The mountains moved. We were here.', 'I was nine. I have been the captain since I was nineteen. I do not remember being anything else.'],
      [['You kept them alive. That counts.', 'good', 'Most of them. Not all. I count the ones I did not, every night.'], ['You can still be something else.', 'good', 'Can I? ...You make it sound easy. It is not. Say it again.'], ['Sounds like bad luck.', 'bad', 'It was a choice. Go away.']]],
    ask: ['Something sweet. Honey. My father used to have honey cakes on feast days. I have not tasted honey since I was nine.'], got: ['Honey. Oh. ...I remember this. I remember him.'], gotStolen: null,
    dateAsk: ['Come to the cart-wall tomorrow after dark. The lava lights the sky. It is the only beautiful thing here.'], dateLines: ['Look. The whole sky goes red over the Mere.', 'When I was small I thought it was the world on fire. It was only this part of it.'],
    dateChoice: [['Watch it with her.', 'good', 'She leans against you. For once she is not counting anyone.'], ['Kiss her.', 'good', '"Thirty years," she says, "and the first thing worth waiting for walks out of the ash."']],
    trouble: ['The dwarves have offered us a place under the mountain. Safe. Dark. Forever. Half my people want to go.'],
    troubleChoice: [['Do not go under. I will find you a way home.', 'good', 'Home. You keep saying it like it is real. ...All right. We wait.'], ['Let them choose, each one.', 'soft', 'Each one. Yes. That is fair. I will miss the ones who go.'], ['Take the dark. It is safe.', 'bad', 'Safe is not living. Go.']],
    confess: ['I have kept a list of everyone I have lost for thirty years. I have started a list of reasons to stay alive. It has your name on it, twice.', 'I love you. Do not make it strange.'], yes: 'Good. Then there is one more thing worth staying alive for.', no: 'All right. The list is still a list.',
    propose: ['An amulet. In the caravans we gave a wheel-pin. Ask me.'], accept: 'Yes. Your Temple, in your Vale, where there is grass. I want to see the grass first.',
    vow: 'I promise to lead you home, every time, the long way.', home: ['A house that does not shake. I will sleep for a year.'], meal: 'f_stew' },
  rokk: { want: 'gem_garnet', date: { cell: 'vale', x: -1396, z: -990, yaw: 0, hours: [21, 24], where: 'the fire-stone at Cragholm, at night' },
    talk: ['What do rock-folk dream about?', ['Rocks. Bigger rocks. A rock so big it has its own sky. Rokk dreams of the sky most.', 'Gorrum says the sky is just a very far rock. Rokk thinks Gorrum is wrong.'],
      [['Rokk is right. The sky goes on forever.', 'good', 'Forever! Rokk knew it! Rokk is going to tell everyone.'], ['I will show you the Vale sky. It is blue.', 'good', 'Blue?! Like copper ore! Rokk must see it.'], ['Gorrum is right.', 'bad', 'Rokk does not want to talk now.']]],
    ask: ['A red stone. A garnet. Rokk heard they taste like summer.'], got: ['Mmm. Summer. Rokk will keep half. Rokk will eat half. Rokk already ate half.'], gotStolen: null,
    dateAsk: ['Come to the fire-stone at night. Rokk sings there when everyone sleeps. Rokk will sing for you.'], dateLines: ['This is Rokk\'s song. It is about a rock.', 'It is also about you. Rokk changed the words.'],
    dateChoice: [['Listen to the whole song.', 'good', 'It takes an hour. It is the best hour you have spent in the Cinderlands.'], ['Hold his big stone hand.', 'good', 'It is warm, like a hearthstone. Rokk goes very quiet and very pleased.']],
    trouble: ['Gorrum says Rokk must stay and be chief one day. Rokk wants to see the blue sky. Rokk cannot do both.'],
    troubleChoice: [['See the sky. Be chief after.', 'good', 'After! Rokk can do after! Rokk loves after.'], ['Ask Gorrum to wait.', 'soft', 'Gorrum is very bad at waiting. Rokk will ask anyway.'], ['Stay and be chief.', 'bad', 'Then Rokk stays. Goodbye, sky.']],
    confess: ['Rock-folk only love once. It takes a hundred years to decide. Rokk decided in a week.', 'Rokk loves you. That is very fast for a rock.'], yes: 'Rokk is so happy Rokk might crack.', no: 'Rokk will wait a hundred years. Rokk is good at waiting.',
    propose: ['An amulet! Rock-folk give a pebble. Rokk will take the amulet.'], accept: 'Yes! In the Vale! Under the blue!', vow: 'Rokk promises to be steady, like a mountain, and warm, like a hearthstone, forever.', home: ['A house! Rokk will eat only one wall.'], meal: 'f_bread' },
});
for (const k of ['voss', 'rokk']) { addCourt(k); addLater(k); }
// ---------- smaller stories ----------
QD.es_thrain = { name: 'Starsteel', mark: () => null, stages: { 10: 'Thrain wants star shards to temper a blade. Two of them.', 100: 'Thrain made me a blade of starsteel. He says it will outlast the mountain.' } };
topic('thrain', 'Anything a stranger can do?', () => !st('es_thrain'), ['Star shards. Two. Falling stars, from your sky; ours is all smoke. Bring them, and I will make you a blade that outlasts the mountain.'], () => set('es_thrain', 10));
topic('thrain', 'Two star shards', () => st('es_thrain') === 10 && has('gem_star', 2), ['Ah. Real star-iron. Give me a day. ...There. Starsteel. Do not drop it on your foot; it will go through.'], () => { R.removeItem('gem_star', 2); set('es_thrain', 100); give('w_sword_silver'); give('k_whet', 3); });
QD.es_hounds = { name: 'The Ash Hounds', mark: () => null, stages: { 10: 'Ash hounds have been taking Last Ember\'s goats. Voss wants six of them dead.', 20: 'Six ash hounds are dead.', 100: 'Last Ember\'s goats are safe, for a while.' } };
topic('voss', 'Anything I can do?', () => st('east4') === 100 && !st('es_hounds'), ['Ash hounds. Six of them, and our goats are half gone. Kill six and I will owe you.'], () => { set('es_hounds', 10); EW().hounds = 0; });
on('kill', (e, byMe) => { if (byMe && e.mk === 'ashhound' && st('es_hounds') === 10) { EW().hounds = (EW().hounds || 0) + 1; if (EW().hounds >= 6) { set('es_hounds', 20); X.toast?.('Six ash hounds. Back to Voss.', 'quest'); } } });
topic('voss', 'Six ash hounds', () => st('es_hounds') === 20, ['Six! The goats will write you a song. Here.'], () => { set('es_hounds', 100); pay(150); disp('voss', 15); });
// ---------- the tick ----------
let tT = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if (!S.world || !G.player) return; lavaTick(dt);
  if (harron && !harron.dead && G.cell?.id === 'in_tower' && harron.hp < harron.hpMax * .55) trap();
  if ((tT -= dt) > 0) return; tT = 1; mereTick(); warTick(); fallenSpawns(); }; }
X.eastTest = { trap, startHarron, mereTick, warTick, EW, harron: () => harron, boss: () => boss, why };
