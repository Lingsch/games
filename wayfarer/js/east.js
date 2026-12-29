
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
import { G, S, X, on, dayOf, hourOf, TAU, hash2, lapsed } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { EXTRA, PH } from './places.js';
import { flat, lavaMask, LAVA, TITAN } from './world.js';
import { SPAWNS } from './people.js';
import { Q } from './quests.js';
import { ITEMS } from './data.js';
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

// Follow only the thread the player is tracking. The Mere and the Stair can be
// visited in either order, including before the circle has been lit.
function followEast(from, ...next) {
  if (S.track !== from) return;
  const id = next.find(k => st(k) > 0 && st(k) < 99);
  if (id) S.track = id;
}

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
QD.east1 = { name: 'The Floor That Hums', mark: s => s === 10 ? spot('tower') : null, stages: { 10: 'There is something under the floor of Harron\'s tower, and it hums. I asked him about it, and he began to talk about the weather. He has raised his hands. I had better stand clear and fight.', 100: 'I fought Harron in his own tower, and then the floor opened underneath me. I am somewhere else now. There is ash everywhere, and the sky is the colour of a bruise.' } };
// The person holding the ward has already learned what is under the floor.
const holdsWard = () => st('jam') === 100 && st('notes') === 100 && st('door') === 100 && flag('doorEnd') === 'you';
const why = () => (S.world.thread && Object.keys(S.world.thread).length >= 2) || flag('harronDie') ? 'hum' : holdsWard() || (S.fac.circle | 0) >= 2 ? 'test' : 'secret';
topic('corwin', 'Your floor hums', () => !st('east1') && ((S.lvl || 1) >= 6 || holdsWard()), () => { const w = why(); EW().why = w;
  if (w === 'test' && holdsWard()) return ['Open your book at the place where I spilt the tea. See those marks? Look at the floor.', 'If you mean to go through, you will have to get past me first. I shan’t go easy on you. Take food, and something for burns. I can open the door from here. I can’t open it from the other side.'];
  return w === 'hum' ? ['You can hear it? Yes. Yes, you would. It has been talking to me ever since you brought me that die. It does not use words. It says that you are going to find the others, and that I ought to stop you before you do. I have told it no. I have told it no every night this week.', 'I am so sorry. I do not think that I am going to be able to say it tonight. You should get back. My hands are not doing what I tell them.'] : w === 'test' ? ['It hums because of what is underneath it. I made a door there, sixty years ago, to a place that I should not have gone to. I will not send anybody through it who cannot look after themselves. I have done that once. You will have to show me. Get ready.'] : ['There is nothing under my floor. I would like you to go home now. ...You are not going to go. No. I did not think so. Then I shall have to make you, and I want you to know that I am not angry.']; }, null,
  () => [{ t: (S.lvl || 1) < 6 ? 'Fight him (dangerous below level 6, no quick way back)' : 'Fight him', then: () => { close(); set('east1', 10); startHarron(); return null; } }, { t: 'Not today.', then: () => null }]);
let harron = null;
function startHarron() {
  // The mage at the table and the one fighting us are the same man.
  const mage = G.ents.find(e => e.key === 'corwin');
  if (mage) Gm.removeEnt(mage);
  const p = G.player; harron = Gm.spawnMob('harronboss', -1, -1.6, {}); harron.hostilePC = true; harron.ai.tgt = p; setFlag('harronFight'); Gm.bark(harron, EW().why === 'hum' ? 'I am sorry. I am sorry. Please keep still.' : EW().why === 'test' ? 'Guard up.' : 'Out!'); }
{ const w0 = X.whereOver; X.whereOver = (n, h) => n.id === 'corwin' && flag('harronFight') && !flag('circleLit') ? { gone: true } : w0?.(n, h) ?? null; }
function trap() { if (harron && !harron.dead) Gm.removeEnt(harron); harron = null; set('east1', 100); set('east2', 10); followEast('east1', 'east2'); const f = flat('ashcircle'); Gm.enterCell('vale', { x: f.x, z: f.z + 2, yaw: 0 }); X.toast?.('You put your foot down on one of the marks in the floor. It lights up. You are falling, and it goes on for a long time, and then it is hot.', 'warn'); X.sfx?.('cast');
  R.journal(EW().why === 'hum' ? 'The hum had got hold of Harron. He fought me, and then his floor swallowed me up. He was saying that he was sorry the whole time.' : EW().why === 'test' ? 'Harron wanted to see whether I could look after myself. At the end of it I was standing on his trap. I am not sure that he had meant that part.' : 'Harron fought me, so as to keep his secret. It is a door, and I have fallen through it.'); }
// ---------- stranded: the Ash Circle, and the people of the Cinderlands ----------
QD.east2 = { name: 'The Ash Circle', mark: s => s === 10 ? spot('cragholm') : null, stages: { 10: 'There is a ring of black stones, and I came out in the middle of it. It does not work now. There is smoke, to the north. Somebody lives there.', 20: 'The rock-folk say that the ring has gone out. It needs a living ember to light it again. There is only one, and the Ember Lord has it, down in the deep fire.', 100: 'The Ash Circle is alight. I can go home now, and I can come back.' } };
const mine = () => G.cells.vale?.objs.find(o => o.to === 'in_cmine') || spot('cragholm');
QD.east3 = { name: 'Rock and Ruin', mark: s => s === 10 ? mine() : null, stages: { 10: 'The rock-folk of Cragholm eat stone. They mine it from a cave, which they call the Rock-Mouth, and now there are magma crawlers in it. Chief Gorrum needs somebody to clear them out.', 20: 'There are no more crawlers in the Rock-Mouth. I should tell Chief Gorrum.', 100: 'Chief Gorrum told me about the Titan King and the Lava Hydra. They have been at war for a thousand years. When one of them dies, it comes back.' } };
QD.east4 = { name: 'The Last Ember', mark: s => s === 10 ? spot('lastember') : null, stages: { 10: 'There are people here, too. They live to the west of Cragholm, inside a ring of carts, and they call it Last Ember. They have hardly anything to eat.', 20: 'Captain Voss needs food for Last Ember. I should bring her ten of anything that people can eat. The rock-folk have offered to share, but all that they have is stone.', 100: 'They ate tonight, at Last Ember. Captain Voss did not sit down until everybody else had finished.' } };
QD.east5 = { name: 'Deepforge\'s Chain', mark: s => s === 10 ? spot('deepforge') : null, stages: { 10: 'The dwarves of Deepforge live under the mountain, to the north of Cragholm. For three hundred years they have been making a chain that will hold the Hydra. All that it needs now is a living ember, and the Ember Lord has it.', 100: 'I have what Forgemaster Thrain needs to finish his chain. I shall have to think about whether to give it to him.' } };
QD.east6 = { name: 'The Ember Lord', mark: s => s === 10 ? mine() : null, stages: { 10: 'The Ember Lord is the oldest of the fire spirits. It burns in a deep place, underneath the Rock-Mouth. It has the only living ember in the Cinderlands. Gorrum can show me the way down.', 100: 'I have the living ember. It is only as big as a walnut. It was here before the mountains. I should show it to Gorrum.' } };
QD.east7 = { name: 'The Burning Mere', mark: s => s === 10 ? spot('hydrashore') : null, stages: { 10: 'The Lava Hydra lives in the Burning Mere, to the south-west of Cragholm. Gorrum says that it can talk. I would like to hear what it has to say before anybody asks me to kill it.', 100: 'I have spoken to the Hydra. It says that the Titan is a tyrant, and that if it were not there to stop him, then he would get up and walk.' } };
// The Stair's arrival point stands back from both the throne and the crack.
function stairGoal(id) {
  const obj = G.cells.vale?.objs?.find(o => o.id === id);
  return obj ? { x: obj.x, z: obj.z } : spot('titanseat');
}
QD.east8 = { name: 'The Titan\'s Stair', mark: s => s === 10 ? stairGoal('titanseat') : null, stages: { 10: 'The Titan King sits on his mountain, to the north of Cragholm. The way up to him is by the Titan\'s Stair, from the Forge Road. I ought to hear his side of it as well.', 100: 'I have spoken to the Titan King. He says that the Hydra is a sickness, and that he is the only thing that keeps it in its lake. Each of them says the same about the other.' } };
QD.east9 = { name: 'Pick a Side', mark: s => s === 10 ? spot('cragholm') : null, stages: { 10: 'The Titan wants the Hydra dead. The Hydra wants the Titan broken. There is something under the mountain that hums, and whenever one of them dies it puts it back again. I think that I am the only one who can go to all three. When I have made up my mind, I can tell Gorrum at Cragholm.', 100: () => `I made up my mind. I am going to stand with ${{ titan: 'the Titan King', hydra: 'the Lava Hydra', neither: 'neither of them, and go down to the thing under the mountain' }[EW().side] || '?'}.` } };
QD.east10 = { name: 'The Ending of the War', mark: s => s === 10 ? (EW().side === 'titan' ? spot('hydrashore') : EW().side === 'hydra' ? spot('titanseat') : stairGoal('heartdoor')) : null, stages: { 10: () => EW().side === 'titan' ? 'I have the dwarves\' chain over my shoulder. I am going down to the Burning Mere, to bind the Hydra with it.' : EW().side === 'hydra' ? 'I am going up the Titan\'s Stair, to break the Titan King. The Hydra says that it will sing for me while I do it.' : 'There is a crack in the Titan\'s mountain. I am going down it, to find whatever it is that hums.', 100: 'The war in the Cinderlands is over.' } };
QD.east11 = { name: 'Home Through the Ash', mark: () => null, stages: { 10: 'They are waiting at Cragholm, the rock-folk and the dwarves and the people from Last Ember, all of them in the same place. I should go and tell them what has happened.', 100: 'It is quiet in the Cinderlands. Nobody can remember the ground being as still as this. People keep putting their hands on it.' } };
X.ashCircle = () => { X.lightCircle(); if (!flag('circleLit')) { X.toast?.('The black stones are cold. There is a place in the middle for something to burn, and there is nothing in it.', 'warn'); return true; } const t = G.cells.vale.spots.tower; Gm.enterCell('in_tower'); X.toast?.('There is a light, and you are falling. Then Harron\'s floor is under your boots, and there is a cup of tea on the table, and it is still warm.', 'quest'); return true; };
topic('corwin', 'You dropped me in the Cinderlands', () => flag('circleLit') && !flag('harronBack'), () => [EW().why === 'hum' ? 'I did. I know that I did. I saw your face when it opened. It let go of me as soon as you had gone. I have been sitting here ever since, looking at that bit of the floor. I think that I am myself again. I have been counting things, to make sure.' : EW().why === 'test' ? 'You came back. I had meant to be standing just there, and to catch you by the sleeve. I was half a second too late. I have been telling myself ever since that you had seemed very capable.' : 'You came back? By way of my circle? Nobody has ever done that. There were four of them, before you. They were friends of mine. I have not used it since. ...Then it does work, in both directions. If you want it, then it is yours.', 'The circle under the floor works in both directions now. If I step on it, then I shall be in the ash again.'],
  () => { setFlag('harronBack'); disp('corwin', 10); });
topic('gorrum', 'Where am I?', () => st('east2') === 10 && !st('east3'), ['This is the Cinderlands. You came out of the ring? The ring is dead. It has been dead since Gorrum\'s grandfather. To make it burn it must have a living ember, and there is only one of those, and the Ember Lord sits on it. That is very deep down, under where we eat.', 'Gorrum would show you the way. But there are crawlers now in the Rock-Mouth, hot ones, and nobody can go in to eat. The small ones have had nothing for four days. Gorrum gave them his door. If you will help with that, then Gorrum will help with the other.'], () => { set('east2', 20); set('east3', 10); followEast('east2', 'east3'); });
let crawl = null;
// The compass should lead farther in while the work is in this room.
const point = (o, text) => o && { x: o.x, z: o.z, text };
QD.east1.localGoal = c => c.id === 'in_tower' && point(harron, 'Face Harron');
QD.east3.localGoal = (c, p) => {
  if (c.id !== 'in_cmine' || st('east3') !== 10) return null;
  const live = crawl?.filter(e => !e.dead && !e.gone) || [];
  const dist = e => Math.hypot(e.x - p.x, e.z - p.z);
  const next = live.sort((a, b) => dist(a) - dist(b))[0];
  return point(next, live.length === 1 ? 'Kill the last magma crawler' : `Clear the Rock-Mouth · ${live.length} left`);
};
// Bends of the central passage, starting at the far end of the Ember Lord's Deep.
const emberTurns = [{ x: 4, z: -16 }, { x: 4, z: 0 }, { x: -4, z: 0 }, { x: -4, z: 16 }];
QD.east6.localGoal = (c, p) => {
  if (c.id === 'in_cmine') return point(c.objs.find(o => o.id === 'emberstair'), 'Take the stair down to the Ember Lord');
  if (c.id !== 'emberdeep') return null;
  const lord = G.ents.find(e => e.mk === 'emberlord' && !e.dead && !e.gone);
  if (!lord) return null;
  if (!c.col.blocksBlow(p, lord)) return point(lord, 'Defeat the Ember Lord');
  return point(emberTurns.find(o => !c.col.blocksBlow(p, o)) || lord, 'Find the Ember Lord');
};
// The wall inside the Heart splits the hall. Stay on the player's side until
// the central passage is visible, then follow the moving War-Engine itself.
const heartTurns = x => [{ x: 0, z: 4 }, { x, z: 4 }, { x, z: 12 }];
const heartLeft = heartTurns(-8), heartRight = heartTurns(8);
QD.east10.localGoal = (c, p) => {
  if (c.id !== 'titanheart' || st('east10') !== 10 || S.world.east?.side !== 'neither') return null;
  const engine = G.ents.find(e => e.mk === 'warengine' && !e.dead && !e.gone);
  if (!engine) return null;
  if (!c.col.blocksBlow(p, engine)) return point(engine, 'Defeat the War-Engine');
  const turns = p.x > 0 ? heartRight : heartLeft;
  return point(turns.find(o => !c.col.blocksBlow(p, o)) || engine, 'Find the War-Engine');
};
X.mineCrawlers = () => { if (G.cell?.id !== 'in_cmine' || st('east3') !== 10 || crawl) return; const p = G.player; crawl = [];
  for (const [x, z] of [[-2.5, .6], [-1.5, -.9], [-.1, -.6], [1.6, -1.5], [2.8, -.6]]) { const m = Gm.spawnMob('magmaling', x, z, {}); m.hostilePC = true; m.ai.tgt = p; crawl.push(m); } X.toast?.('You can hear clicking, and it gets hot. Five things come out of the walls. They are made of rock, and they are glowing.', 'warn'); };
on('kill', e => { if (crawl?.includes(e) && crawl.every(m => m.dead)) { crawl = null; set('east3', 20); X.toast?.('The last of the crawlers is dead. It begins to get cooler.', 'quest'); } });
topic('gorrum', 'The Rock-Mouth is clear', () => st('east3') === 20, ['They are gone? All of the five? Then we will eat. There is granite, from the good end. Sit! Sit here, next to Gorrum. You need not eat any. Only hold it, so that the small ones will not be shy.', 'You felt the ground shake? That is because of the two of them. The Titan King sits on his mountain, and the Lava Hydra lies in the Mere, and they fight. One of them dies. Then the mountain hums, and it gets up again. It has been like that for a thousand years. Every time, Gorrum\'s house falls down. Gorrum has built it forty times. There is a mark on the wall for every one of the children, and he puts that stone back first.', 'There are some more soft-skins, to the west, at Last Ember. Go and see them. They will be glad to look at a face like theirs. And there are the beards, in the north, under the mountain. They are making something. They have been making it for so long that nobody likes to ask.'], () => { set('east3', 100); set('east4', 10); set('east5', 10); set('east7', 10); followEast('east3', 'east5'); disp('gorrum', 20); });
topic('voss', 'Who are you people?', () => st('east4') === 10, ['I am Maera Voss. I am the captain here. There was a caravan, with three hundred people in it, and my father took it by the short way. That was thirty years ago. These are the ones who are left, and the ones who have been born. Some of them have never seen a tree.', 'We have not got anything to give you. I am sorry, that is a dreadful way to welcome somebody. We have had nothing since the day before yesterday. If you could find anything that people can eat, bread, or fish, or meat, then ten would get us through. The rock-folk are very good to us. They keep on bringing us gravel.'], () => set('east4', 20));
const provision = e => e.id.startsWith('f_') && ITEMS[e.id]?.type === 'food' && !ITEMS[e.id].quest;
const food = () => S.inv.filter(provision).reduce((t, e) => t + e.n, 0);
topic('voss', 'Food for Last Ember', () => st('east4') === 20 && food() >= 10, ['Is that all for us? All ten? Children, come here. No, do not run. There is enough. There is enough. You can walk.', 'Sit down by me, and I will tell you something. They are both going to ask you to choose. The Titan will, and the Hydra will, and they will both sound as if they were right. I have buried two hundred and fifty-nine people in this ash, and I could not tell you which of the two of them did it. It was the war. Something wants it to go on. I would like you to remember that I said that.'], () => { let n = 10; for (const e of S.inv.slice()) { if (!provision(e) || n <= 0) continue; const k = Math.min(n, e.n); R.removeItem(e.id, k); n -= k; } set('east4', 100); disp('voss', 30); setFlag('vossTrust'); });
X.forgeDoor = () => { if (st('east5') < 10) { X.toast?.('It is a bronze door, twice as high as you are. You knock. It is some time before you understand that nobody is going to come.'); return true; } const k = say('Deepforge', ['The door opens by about the width of a hand. A dwarf looks up at you. His beard goes all the way down to the floor. "You are from outside," he says. "You had better come in. Thrain will want to see you. Mind the chain, it goes across the doorway."']); bind(k, {}); open(k, { name: 'forge' }); return true; };
topic('thrain', 'Your chain', () => st('east5') === 10, ['That is three hundred years, on the floor there. It is one chain. Every link of it was made to hold one thing. I made the first of them when I was still a boy, with my grandfather\'s hand over mine. It is long enough now to go round it three times.', 'I cannot close the last link. It has to be done with a living ember, and the Ember Lord has that. If you were to bring it to me, then it would be finished. We would bind the Hydra, and nobody would have to be afraid of it any more. And I would be able to go and sit down.', 'You have not said anything. No. They never do. My son did not, either. He said, "And what will you do then, father?" and I had not got an answer for him.', 'Here. The things on this shelf are for the men who work the furnace. I can sell you a little. Drink the fire-ward before the fire reaches you.'], () => { set('east6', 10); followEast('east5', 'east6'); });
// the Ember Lord's deep (under the Rock-Mouth)
X.emberDeep = () => enterDungeon('emberdeep', G.cell?.id === 'in_cmine' ? { x: 1.6, z: -1.2, yaw: 0 } : { x: spot('cragholm').x - 30, z: spot('cragholm').z - 8, yaw: 0 });
on('kill', e => { if (e.mk === 'emberlord' && st('east6') === 10) { set('east6', 100); if (st('east5') === 10) set('east5', 100); give('x_livingember'); followEast('east6', 'east2', 'east7', 'east8', 'east9'); X.toast?.('The Ember Lord goes down, and down, until it is only a glow in the ash. When you kick the ash aside there is one coal, and it is still alight.', 'quest'); } });
// The last link holds the coal. A chain made before lighting the stones can still kindle them.
X.lightCircle = () => {
  if (flag('circleLit') || (!has('x_livingember') && !has('x_hydrachain'))) return;
  setFlag('circleLit'); set('east2', 100); followEast('east2', 'east7', 'east8', 'east9', 'east10', 'east11');
  R.journal('I gave a piece of the living ember to the Ash Circle, and it has lit up again. It will take me home to Harron\'s tower, and it will bring me back.');
  X.toast?.('The Ash Circle is alight.', 'quest');
};
topic('gorrum', 'I have a living ember', () => (has('x_livingember') || has('x_hydrachain')) && !flag('circleLit'), ['That is it. Let Gorrum hold it. ...It is so old. It is older than stone. Give a very small piece of it to the ring, and the ring will remember. All the rest is yours. The beards will ask you for it. Gorrum will not tell you what to say to them. Gorrum only says, think first.'], X.lightCircle);
// the Mere and the Stair
let heads = null;
function mereTick() { if (st('east7') !== 10 || !near(spot('hydrashore'), 26)) return; if (!heads || !heads.some(e => G.ents.includes(e))) { const s = spot('hydrashore'); heads = []; for (let i = 0; i < 3; i++) { const m = Gm.spawnMob('hydrahead', s.x - 6 + i * 6, s.z - 20, {}); m.hostilePC = false; heads.push(m); } const k = say('The Lava Hydra', ['The lake is burning. Three heads come up out of it, and each of them is as long as a boat. They look at you with all six eyes. Each of them says a part of it, and they do not interrupt one another.', '"You have been to see him," says the first. "He will have told you that we are a sickness." "He eats mountains," says the second. "If he stood up, then he would not stop. We are what keeps him sitting down." The third one has not taken its eyes off you. "We are tired," it says. "Break him, and we could sleep."']); bind(k, {}); open(k, { name: 'hydra' }); set('east7', 100); if (st('east8') === 100) set('east9', 10); else set('east8', 10); followEast('east7', 'east8', 'east9'); } }
X.titanSeat = () => { if (st('east8') < 10) set('east8', 10); if (st('east8') !== 10) return true; const k = say('The Titan King', ['You had thought that he was sitting on the mountain. He is the mountain. His shoulders are black rock, and there is a crown on his head, where the lava has gone cold. When he turns his eyes toward you, stones begin to roll. He speaks very quietly. It is so as not to hurt you.', '"SMALL ONE. THE HYDRA LIES. IT IS A PLAGUE OF HEADS. CUT ONE AND THREE GROW. I KEEP IT IN ITS LAKE. BIND IT, AND THE LAND IS MINE, AND THE LAND IS SAFE."']); bind(k, {}); open(k, { name: 'titan' }); set('east8', 100); if (st('east7') === 100) set('east9', 10); followEast('east8', 'east7', 'east9'); return true; };
X.heartDoor = () => { if (st('east10') !== 10 || EW().side !== 'neither') { X.toast?.('There is a crack in the side of the mountain, and warm air comes out of it, in and out, like breath. Something is humming, a long way down. You can feel it in your knees.'); return true; } return enterDungeon('titanheart', { x: spot('titanseat').x, z: spot('titanseat').z + 4, yaw: 0 }); };
const sideTopic = (k, who) => topic(k, 'I have chosen', () => st('east9') === 10, ['Sit down first. Gorrum does not like to hear that sort of thing standing up. Now say it.'], null, () => [
  { t: 'The Titan. Bind the Hydra.', then: () => {
      if (st('east9') !== 10) return null;
      if (!has('x_hydrachain')) {
        if (!has('x_livingember') && st('east6') !== 100) return { lines: ['Thrain still needs the living ember for the last link. Ask him about the chain at Deepforge.'] };
        if (has('x_livingember')) R.removeItem('x_livingember', 1);
        give('x_hydrachain');
      }
      X.lightCircle(); EW().side = 'titan'; set('east9', 100); set('east10', 10); followEast('east9', 'east10'); return { lines: ['So. The chain, then, and the Mere, and then there will only be the one of them. Gorrum had a grandfather who used to go and talk to the Hydra. He said that it was good company. It was a long time ago.'] }; } },
  { t: 'The Hydra. Break the Titan.', then: () => { if (st('east9') !== 10) return null; EW().side = 'hydra'; set('east9', 100); set('east10', 10); followEast('east9', 'east10'); return { lines: ['So. Then it is up the Stair. When Gorrum was small he used to say good night to the Titan, out of the window. Do it quickly, if you can.'] }; } },
  { t: 'Neither. End what brings them back.', then: () => { if (st('east9') !== 10) return null; EW().side = 'neither'; set('east9', 100); set('east10', 10); followEast('east9', 'east10'); return { lines: ['Down there? Where it hums? Nobody has ever said that. They have all said the one, or the other. Gorrum does not think that anybody has come back up from there. Gorrum thinks that you may be right, all the same. Take the coal with you, so that you will have something to look at.'] }; } },
  { t: 'Not yet.', then: () => null }]);
sideTopic('gorrum'); sideTopic('voss'); sideTopic('thrain');
// Keep the chain for retries. Once the Hydra is bound it stays in the Mere.
// Older victories can still have the chain, with its full weight, in the pack.
function settleChain() {
  if (S.world.east?.side !== 'titan' || st('east10') !== 100 || !has('x_hydrachain')) return;
  X.lightCircle();
  R.removeItem('x_hydrachain', 1);
}
// the three endings of the war
let boss = null;
function warTick() { if (st('east10') !== 10) return; const side = EW().side;
  if (side === 'titan' && near(spot('hydrashore'), 30) && (!boss || boss.dead || !G.ents.includes(boss)) && !EW().won) { const s = spot('hydrashore'); boss = Gm.spawnMob('lavahydra', s.x, s.z - 22, {}); boss.hostilePC = true; boss.ai.tgt = G.player; X.toast?.(has('x_hydrachain') ? 'You throw the chain. It goes round one of the necks, and it closes by itself. The whole lake begins to boil.' : 'All of the heads come up at once, and the lake begins to boil.', 'warn'); }
  if (side === 'hydra' && near(spot('titanseat'), 30) && (!boss || boss.dead || !G.ents.includes(boss)) && !EW().won) { const s = spot('titanseat'); boss = Gm.spawnMob('titanking', s.x, s.z - 6, {}); boss.hostilePC = true; boss.ai.tgt = G.player; X.toast?.('The Titan King is getting up. The whole mountain gets up with him.', 'warn'); } }
on('kill', e => { if (st('east10') !== 10) return; if ((e.mk === 'lavahydra' && EW().side === 'titan') || (e.mk === 'titanking' && EW().side === 'hydra') || (e.mk === 'warengine' && EW().side === 'neither')) { EW().won = 1; set('east10', 100); settleChain(); set('east11', 10); followEast('east10', 'east11'); give('w_cinderblade');
  X.toast?.(EW().side === 'titan' ? 'The Hydra goes down into the Mere, with Thrain\'s chain round it. The mountain begins to hum. It hums louder, and louder, and nothing gets up. The chain is holding.' : EW().side === 'hydra' ? 'The Titan King falls, and he is only a mountain now. The three heads are watching, from the Mere. Then they put themselves down, one after another, and go to sleep.' : 'The thing under the mountain breaks, and it stops humming. A long way above you, the Titan sits down again, and he does not get up. The Hydra sinks, and it does not come back. They are both asleep.', 'quest'); } });
topic('gorrum', 'It is over', () => st('east11') === 10, () => [EW().side === 'titan' ? 'The Hydra has a chain on, and it is quiet. The Titan is sitting down. He sent a stone rolling to Gorrum\'s door this morning. It was a very civil stone. He will want something. But not today.' : EW().side === 'hydra' ? 'The Titan is only a mountain now, and the Hydra is asleep. Gorrum went out this morning and said good night to him. It was habit. We are going to build the houses higher this time. We think that they will stay up.' : 'They are asleep. It has stopped humming. The house has not fallen down for a whole day. Gorrum has been going round, and putting his hand on it.', 'Look at them. There are the beards, and there are your people, and there are ours, all sitting on the same bench. It has not broken. One of the small ones has been asking what you are called. We have got a name for you. It is an old one. We had been saving it.'],
  () => { if (st('east11') !== 10) return; set('east11', 100); setFlag('eastDone'); const t = { titan: 'Titan-Friend', hydra: 'Hydra-Speaker', neither: 'Breaker of Chains' }[EW().side]; S.world.eastTitle = t; pay(800); give('a_basaltplate'); X.toast?.(`Title: ${t}`, 'skill'); R.journal(`The war is over, in the Cinderlands. They have a name for me here. It is ${t}.`); if (S.world.thread) S.world.thread.east = 1; });
// ---------- the dungeons ----------
const B0 = X.buildCell;
X.buildCell = id => id === 'emberdeep' ? dungeon('emberdeep', 'The Ember Lord\'s Deep', ['#############', '#...m.#.L...#', '#.###.#.#.#.#', '#.#m....#.#.#', '#.#.###.#...#', '#...#.....m.#', '###.#.###.###', '#m..#...#...#', '#.###.#.#.#.#', '#.....E.....#', '#############'], 'lava', { x: spot('cragholm').x - 30, z: spot('cragholm').z - 6, yaw: 0 }, (c, ch, x, z, { gb }) => {
    if (ch === 'm') c.mobs.push({ mob: 'magmaling', x, z }, { mob: 'firewisp', x: x + 1.4, z: z + 1 }); if (ch === 'L') c.mobs.push({ mob: 'emberlord', x, z }); if (ch === '.' && hash2(x, z, 7) < .08) gb.plane(3.6, 3.6, { p: [x, .06, z], r: [-Math.PI / 2, 0, 0], col: 0xff7a1a, glow: 1 }); })
  : id === 'titanheart' ? dungeon('titanheart', 'The Heart of the Mountain', ['###############', '#.....#W#.....#', '#.g.#.#.#.#.g.#', '#...#.....#...#', '###.###.###.###', '#g..#.....#..g#', '#.#.#.....#.#.#', '#.#...###...#.#', '#...#.....#...#', '###.#..E..#.###', '###############'], 'lava', { x: spot('titanseat').x, z: spot('titanseat').z + 6, yaw: 0 }, (c, ch, x, z, { gb }) => {
    if (ch === 'g') c.mobs.push({ mob: 'magmaling', x, z }, { mob: 'hollowshell', x: x + 1.5, z: z + 1 });
    if (ch === 'W') { c.mobs.push({ mob: 'warengine', x, z: z + 2 }); gb.push(x, 0, z); gb.sph(1.3, 12, 9, { p: [0, 1.8, 0], col: [0x7a3a1a, 0xffb060], glow: 1 }); for (let i = 0; i < 4; i++) gb.torus(2.2 + i * .4, .1, 4, 18, { p: [0, 1.8, 0], r: [i * .8, i * .5, 0], col: 0x4a4a52 }); gb.pop(); c.fires.push({ x, y: 2, z, c: [1, .6, .3] }); } })
  : B0?.(id) || null;
// The marks on Harron's floor and the stair at the back of the Rock-Mouth.
function passage(id, x, z, name, verb, act) {
  const c = G.cell;
  if (c.objs.some(o => o.id === id)) return;
  const g = new PH.GB();
  if (id === 'ashreturn') {
    g.torus(.9, .04, 4, 32, { p: [x, .045, z], r: [Math.PI / 2, 0, 0], col: 0x7affc8, glow: .8 });
    for (let i = 0; i < 8; i++) {
      const a = TAU * i / 8;
      g.box(.09, .04, .31, { p: [x + Math.sin(a) * .7, .04, z + Math.cos(a) * .7], ry: a, col: 0x7affc8, glow: .7 });
    }
  } else {
    g.box(1.55, .06, 1.9, { p: [x, .035, z], col: 0x251611 });
    for (let i = 0; i < 5; i++) {
      g.box(1.35, .055, .25, { p: [x, .1, z - .7 + i * .35], col: 0x57352a });
      g.box(1.29, .045, .05, { p: [x, .09, z - .85 + i * .35], col: 0xff7035, glow: 1 });
    }
  }
  c.group.add(g.mesh(PH.M.worldIn));
  c.objs.push({ kind: 'touch', id, x, y: 0, z, r: 1.8, name, verb, act });
}
on('enter', id => {
  settleChain();
  // When the stair starts indoors its back coordinates describe the small room, not the region.
  if (['emberdeep', 'titanheart'].includes(G.cell.dvOf || id)) G.cell.land = 'east';
  if (id === 'in_tower') {
    // A save or a retreat during the duel leaves the quest alive but removes the fighter.
    if (st('east1') === 10) startHarron();
    if (flag('circleLit')) passage('ashreturn', -1, -1.6, 'The Ash Circle', 'Step in', () => {
      const f = flat('ashcircle');
      Gm.enterCell('vale', { x: f.x, z: f.z + 2, yaw: 0 }); X.sfx?.('cast'); return true;
    });
  }
  if (lapsed(crawl)) crawl = null;
  if (id !== 'in_cmine') return;
  if (st('east3') === 10) X.mineCrawlers();
  if (st('east6') === 10) {
    // Going back up from the first deep must leave the mine's outside door pointing to Cragholm.
    G.cell.backTo = G.cell.b.door;
    passage('emberstair', 1.7, -2.35, 'The Ember Lord\'s Deep', 'Go down', X.emberDeep);
    X.toast?.('There is a stair at the back of the Rock-Mouth. It goes down, and there is a red light at the bottom.', 'quest');
  }
});
topic('gorrum', 'Show me the way to the Ember Lord', () => st('east6') === 10, ['It is down the stair at the back of the Rock-Mouth. It is a long way, and it is very hot, even for Gorrum. Take some water. Take all of the water that you have got. And when you see it, do not run. It likes it when people run.'], null, () => [{ t: 'Go down', then: () => { close(); X.emberDeep(); return null; } }, { t: 'Later.', then: () => null }]);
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
  voss: { mor: { murder: -25, theft: -6 }, gift: [['p_heal2', 3]], join: () => flag('vossTrust'), joinSay: 'You would like me to come with you? I have not been out of sight of that fire for thirty years. Danil can count them, tonight. He knows the names. I would like to find out whether there is still a world.',
    say: ['Would you tell me about grass again? I know what I said. I would like to hear it once more.', 'The ground has not moved all day. I keep waiting for it. I have got one foot in front of the other.', 'My father was the caravan master. He was a good one. He used to say, "Never take the short way." I have been trying for thirty years to work out why he did.', 'You walk as if there was somewhere that you had to be afterwards. We have all got out of the way of that.'] },
  rokk: { mor: { murder: -20 }, gift: [['g_iron', 6]], join: () => st('east3') === 100, joinSay: 'Rokk will come. Rokk is strong, he can carry things. He carried the roof of the hall for a whole night, once, until everybody had got out. He did not mind it. It was only heavy.',
    say: ['This stone has been a long time under water. You can taste it. Would you like some? No. Rokk always forgets.', 'You have such thin skin, all of you. Rokk can see the blood going round. Does it not worry you?', 'They say that Rokk sings in his sleep. Rokk has asked them what he sings, and they will not tell him. They only say that it is sad.', 'The mountain is quiet. When Rokk was small his mother would say, "It is only listening."'] },
});
topic('rokk', 'What is your name?', () => !flag('rokkMet'), ['This is Rokk. He is Gorrum\'s son. He is ninety-one years old, and he has never been further than the ash goes. Rokk would like to see what there is outside. His father says no. He has said it for sixty years. He does not say why, but he holds on to Rokk\'s arm.'], () => setFlag('rokkMet'));
Object.assign(ROM, {
  voss: { want: 'f_honeycake', date: { cell: 'vale', x: -1716, z: -970, yaw: 0, hours: [20, 23], where: 'the cart-wall at Last Ember, after dark' },
    talk: ['How did you end up here?', ['There were forty wagons. My father had looked at the map, and there was a way through the mountains that would save us nine days. The mountains closed up behind us. I was sitting on the front of the first one, with a honey cake. I was nine.', 'He died when I was nineteen. They all looked round, and they looked at me. I had his coat on, because it was cold. I have been the captain for twenty years, and I sometimes think that it was only the coat.'],
      [['You kept them alive. That counts.', 'good', 'I kept forty-one of them alive. There were three hundred. I say the others to myself, at night, so that somebody will have said them. It takes until the fire is low.'], ['You could still be somebody else.', 'good', 'Could I? Who? I am thirty-nine. I have never been to a dance. I have never bought anything. I would not know where to begin. ...You might tell me, some time. You could tell me one thing that people do.'], ['It sounds like bad luck.', 'bad', 'It was not luck. It was a man looking at a map, and thinking about his children. Go and sit by the fire, please, I have to go round.']]],
    ask: ['I should like something sweet. It is a foolish thing to want. We had honey cakes, on feast days. I had one in my hand when the mountains closed. I held on to it until it had gone to dust. I never ate it.'], got: ['That is honey. Do not say anything. ...He is there. He is sitting there on the front of the wagon, and he has turned round, and he is laughing at me, because it is all over my face. I had lost that. I had only been able to see him looking at the map.'], gotStolen: null,
    dateAsk: ['Will you come and stand on the wall of carts tomorrow, when it gets dark? There is something that I look at. I have never told the others. They think that I am keeping watch.'], dateLines: ['It is over there, where the Mere is. Wait. There. The whole of the sky goes red, and it moves.', 'When I was nine I thought that it was the rest of the world, and that it was burning. I used to say goodbye to it. Now I think that it is rather lovely, and I am ashamed of that. It has killed so many of us.'],
    dateChoice: [['Watch it with her.', 'good', 'She leans against you. Somebody calls out, behind you, that all is well. After a while she says, "I have not counted them. I came straight up here, and I did not count." She does not go down.'], ['Kiss her.', 'good', 'Her lips are dry, and they taste of ash. "I have been thirty-nine years getting to that," she says. She puts her hand up to her own face, as if it might have changed.']],
    trouble: ['The dwarves have offered to take us in, under the mountain. There would be food, and a roof, and we would never have to listen for the ground again. There would not be any sky. Half of them want to go. They have come to ask me what we ought to do, and I have told them that I will say in the morning.'],
    troubleChoice: [['Do not go. I will find you a way home.', 'good', 'You say it as if it was a place. I have said it to the children so often that I had stopped thinking that it was. ...Very well. I will tell them that we are going to wait a little longer. I have said that before. This time I believe it.'], ['Let each of them choose.', 'soft', 'Each of them. Yes. I had not thought of that. I have always said "we". I shall stand there by the carts, and I will say goodbye to whoever goes, and I will try not to do it as if they were dead.'], ['Go. It is safe there.', 'bad', 'My father thought that he was taking us somewhere safe. I do not think that I can listen to that word. Good night.']],
    confess: ['I have a list of the people I have lost. I have told you about it. Last night I got to the end of it, and I went on. I had started on another one, and I did not know it. It was what I had to do tomorrow, and you were in it. You were in it three times.', 'I love you. I have never had anybody that I did not have to feed. I am not sure how it is done.'], yes: 'Then you will have to show me. I think that it begins with somebody sitting down. Look. I am sitting down.', no: 'No. I see. Then I will go round, and count them. It is a thing that I know how to do.',
    propose: ['In the caravans we gave each other a wheel-pin. It meant that you could not go anywhere without me. Is that what yours means? Ask me.'], accept: 'Yes. Could we go past some grass, on the way? I do not want to be married until I have stood on it. I would like to take off my boots.',
    vow: 'My father promised us the short way. I promise you the long way. I will stop when you are tired, and I will not look at a map without you. When we get there I will say your name first.', home: ['And it does not shake? You could put a cup down on that table, and it would be there in the morning? Would you put one there tonight? I would like to come down, and look.'], meal: 'f_stew' },
  rokk: { want: 'gem_garnet', date: { cell: 'vale', x: -1396, z: -990, yaw: 0, hours: [21, 24], where: 'the fire-stone at Cragholm, at night' },
    talk: ['What do rock-folk dream about?', ['We dream that we are bigger. We dream that we are lying down, and there are trees on us, and somebody has built a house. It is a good dream. You hear them walking about. But Rokk dreams of the sky. He has never seen it, and so it is a different one each time.', 'Rokk\'s father says that the sky is only another rock, a very long way off. Rokk has thought about this for a long time. He does not think that his father has seen it, either.'],
      [['It is not a rock. It goes on for ever.', 'good', 'For ever. And nobody has to hold it up? ...Rokk is going to need to sit down. All his life he has been worried about who was holding it.'], ['I will show you ours. It is blue.', 'good', 'Like copper, when it has been left out? All of it? Rokk had thought that people only said that to be kind. When you go home, would you walk slowly? Rokk would like to come with you.'], ['I expect that your father is right.', 'bad', 'Yes. He generally is. Rokk will go and carry something.']]],
    ask: ['Rokk would like a red stone. A garnet. His mother had one, and she kept it in her cheek. When Rokk could not sleep she used to let him hold it. She said that it had been in the ground for one whole summer, and had never forgotten.'], got: ['It is still warm. Look, it is warm right in the middle. Rokk was going to eat it. He finds that he does not want to. He will keep it here, inside his cheek, and if you should ever be unable to sleep then you have only to ask him.'], gotStolen: null,
    dateAsk: ['Will you come to the fire-stone, at night, when they have all gone in? They tell Rokk that he sings when he is asleep. He would like to do it once while he is awake. He would like it to be for somebody.'], dateLines: ['It is about a rock. She is lying at the bottom of a river. The river goes over her, and it goes over her, and she thinks that she is going somewhere.', 'There used to be a different ending. In the old one she wears away. Rokk has made up a new one. Somebody picks her up.'],
    dateChoice: [['Listen to the whole song.', 'good', 'It takes an hour. There are long parts of it that you can only feel, through the ground. When it stops, there is a light in every doorway. They have all come out to listen, and none of them says anything.'], ['Hold his hand.', 'good', 'It is as warm as a hearthstone, and it is so big that you can only hold two of the fingers. He keeps it very still. "Rokk is not breathing," he says after a while. "He does not want to do it wrong."']],
    trouble: ['Rokk\'s father is getting slow. You can hear it, when he turns round. When he stops, then Rokk will be the chief, and a chief does not go anywhere. He has to know where all the stones were. Rokk wants to see the sky. He cannot do both of them. He has gone round and round it.'],
    troubleChoice: [['See the sky first, and be the chief afterwards.', 'good', 'Afterwards. That is a small word, to have so much room in it. Yes. Rokk could see it, and then he could come home, and tell them. It would be a better chief, one who had seen it.'], ['Ask your father to wait for you.', 'soft', 'Rokk has never asked him for anything. He has only asked him if he may. That is not the same, is it? Rokk will say, "Father, will you wait?" He will hold on to his arm, while he says it.'], ['You ought to stay, and be the chief.', 'bad', 'Yes. That is what Rokk thought that you would say. He had hoped that he had got you wrong. Good night.']],
    confess: ['With us it takes a hundred years. You sit next to somebody. You do not say anything about it. One day you find that you have worn the same bench. Rokk has not got a hundred years, because you do not have them. So he has had to do it faster, and he may have left something out.', 'Rokk loves you. He has thought about it from underneath, and from each of the sides, and it does not move.'], yes: 'Then Rokk is going to stand here for a while. Would you stand here as well? It would be the beginning of a bench.', no: 'That is all right. Rokk will be here. If you should change your mind in a hundred years, then he will not have gone far.',
    propose: ['We give each other a stone from the bottom of our own house. Rokk brought one. He has been carrying it for nine days. Here. Now you must do yours.'], accept: 'Yes. In your Vale, under it. Would you tell Rokk when to look up? He would like to do it all at once.', vow: 'Rokk is slow, and he is heavy, and he will be here after you have gone. He knows that. He has thought about it from every side. He promises that he will be warm. He will stand between you and the wind. When it is over he will lie down on that hill, and there will be trees on him, and he will still be telling them about you.', home: ['It is made of stone. Somebody has cut every one of these. Rokk will not eat any of it. He will go round tonight, when you are asleep, and say good evening to them all.'], meal: 'f_bread' },
});
for (const k of ['voss', 'rokk']) { addCourt(k); addLater(k); }
// ---------- smaller stories ----------
QD.es_thrain = { name: 'Starsteel', mark: () => null, stages: { 10: 'Forgemaster Thrain wants two star shards. He would like to make something that is not a chain.', 100: 'Thrain made me a blade out of starsteel. It is the first thing that he has made for three hundred years that was not a link.' } };
topic('thrain', 'Anything a stranger can do?', () => !st('es_thrain'), ['There is something, yes. I have been making the same thing for three hundred years. I should like to find out whether I can still do anything else. I would need star-iron. It falls out of your sky, I believe, and it does not come here because of the smoke. If you brought me two pieces, then I would make you a blade.'], () => set('es_thrain', 10));
topic('thrain', 'Two star shards', () => st('es_thrain') === 10 && has('gem_star', 2), ['That is star-iron. Look at that. Nobody has ever hit it. Go and sit over there, and do not talk to me. ...There. I had thought that my hand would only go the one way. My son is going to laugh. Take it, and tell me one day what it was like to use.'], () => { R.removeItem('gem_star', 2); set('es_thrain', 100); give('w_sword_silver'); give('k_whet', 3); });
QD.es_hounds = { name: 'The Ash Hounds', mark: () => null, stages: { 10: 'The ash hounds have been taking the goats from Last Ember. There are only four of them left. Captain Voss needs somebody to kill six of the hounds.', 20: 'I have killed six of the ash hounds. I should tell Captain Voss.', 100: 'The goats at Last Ember are safe, for now.' } };
topic('voss', 'Anything I can do?', () => st('east4') === 100 && !st('es_hounds'), ['It is the ash hounds. They have been taking the goats. We had nine, and now there are four, and that is all the milk that there is for the little ones. I have been sitting up with a spear. If somebody could kill six of the hounds, then I think that the others would keep away.'], () => { set('es_hounds', 10); EW().hounds = 0; });
on('kill', (e, byMe) => { if (byMe && e.mk === 'ashhound' && st('es_hounds') === 10) { EW().hounds = (EW().hounds || 0) + 1; if (EW().hounds >= 6) { set('es_hounds', 20); X.toast?.('That is six of the ash hounds. I should tell Captain Voss.', 'quest'); } } });
topic('voss', 'Six ash hounds', () => st('es_hounds') === 20, ['All six? Then I am going to go to bed. I am going to lie down, and I am going to shut both of my eyes. Take this, please. One of the children made it. It is meant to be you.'], () => { set('es_hounds', 100); pay(150); disp('voss', 15); });
// ---------- the tick ----------
let tT = 0;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if (!S.world || !G.player) return; lavaTick(dt);
  if (harron && st('east1') === 10 && G.cell?.id === 'in_tower' && harron.hp < harron.hpMax * .55) trap();
  if ((tT -= dt) > 0) return; tT = 1; mereTick(); warTick(); fallenSpawns(); }; }
X.eastTest = { trap, startHarron, mereTick, warTick, EW, harron: () => harron, boss: () => boss, why };
