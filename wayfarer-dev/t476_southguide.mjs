// node wayfarer-dev/t476_southguide.mjs
// Stage individual journal choices on the live map. Use real compass, doors,
// actor positions, schedules, fall flag and save code. No browser storage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './scene-fixture.mjs';

const root = '../wayfarer/js/';
const { G, S, X } = await import(root + 'core.js');
const Gm = await import(root + 'game.js');
const R = await import(root + 'rules.js');
const { Q } = await import(root + 'quests.js');
const { BUILDINGS } = await import(root + 'places.js');
for (const mod of ['south', 'guide', 'marks', 'guide2']) await import(root + mod + '.js');
const { set, setFlag, give, QD } = Q;
delete X.sfx;
X.toast = X.hud = () => {};
Gm.initWorld(document.createElement('canvas'));
R.newGame({ name: 'Eve', people: 'human', calling: 'sellsword', look: { female: true, seed: 't476' } });
S.seed = 100042;
Gm.startGame();
const vale = G.cells.vale;
const xy = point => ({ x: point.x, z: point.z });
const obj = id => G.cell.objs.find(o => o.id === id);
const npc = key => G.ents.find(e => e.key === key);
const outside = () => G.cell.objs.find(o => o.kind === 'door' && o.to === 'vale');
const goal = () => X.guideTest.goal();
const stage = () => X.questList().on.find(q => q.id === S.track);
const move = k => Gm.enterCell('vale', vale.spots[k]);
function fresh(n, stage = 10) {
  S.world.flags = {}; S.world.south = {}; S.npc = {}; S.quests = {}; S.look.female = true;
  S.clock = 9 * 60; S.lvl = 5;
  S.track = 'south' + n;
  set(S.track, stage); move('landing');
}
function check(site, pattern) {
  const g = goal();
  assert.equal(g.id, S.track);
  assert.equal(g.here, true);
  assert.deepEqual(xy(g), xy(site));
  assert.match(g.text, pattern);
  assert.ok(g.text.length <= 74 && !g.text.endsWith('…'), g.text);
  if (G.cell === vale) assert.deepEqual(stage().mark, xy(site));
}

test('The pin follows Kaya and both priestesses, even after an early visit to the pyramid', () => {
  fresh(1);
  check(npc('kaya'), /Kaya/);
  assert.match(stage().text, /eighteen hours/);
  set('south1', 100); set('south2', 100); set('south3', 10);
  X.followSouth();
  assert.equal(S.track, 'south3');
  check(npc('ixmel'), /Ixmel/);
  set('south3', 20);
  check(npc('ixmel'), /Ixmel/);
  setFlag('metTahla');
  check(npc('ixmel'), /Ixmel/);
  setFlag('metTahla', 0); setFlag('metIxmel');
  check(npc('tahla'), /Tahla/);
  npc('tahla').x += 3;
  check(npc('tahla'), /Tahla/);
  set('south3', 100); set('south4', 10);
  assert.ok(R.save() && R.load());
  move('itzala');
  assert.equal(S.track, 'south4');
  check(obj('heartseed'), /southwest/);
  assert.ok(obj('heartseed').x < vale.spots.itzala.x && obj('heartseed').z > vale.spots.itzala.z);
});

test('A capture interrupts a southern pin only, then resumes that journey', () => {
  fresh(6);
  set('south2', 20); S.world.south.pit = 1;
  X.followSouth();
  assert.equal(S.track, 'south2');
  check(vale.spots.stockpit, /round 2/);
  set('south2', 100); X.followSouth();
  assert.equal(S.track, 'south6');
  for (const pin of ['none', 'east1', 'arr_south', 'ss_ama', null]) {
    S.track = pin;
    set('south2', 20); X.followSouth(); assert.equal(S.track, pin);
    set('south2', 100); X.followSouth(); assert.equal(S.track, pin);
  }
});

test('An unequipped veil warns the player ahead of Itzala and an oath takes the warning away', () => {
  fresh(3);
  S.look.female = false;
  setFlag('southVeil'); give('c_veil');
  check(npc('ixmel'), /Veil/);
  setFlag('southSworn');
  check(npc('ixmel'), /Ixmel/);
});

test('The pin follows a live enemy and changes when the nearest attacker falls', () => {
  fresh(4);
  Object.assign(G.player, xy(obj('heartseed')));
  X.heartSeed();
  const enemies = X.southTest.apes();
  assert.ok(enemies.length > 1);
  const nearest = () => enemies.filter(e => !e.dead).sort((a,b) =>
    Math.hypot(G.player.x-a.x,G.player.z-a.z) - Math.hypot(G.player.x-b.x,G.player.z-b.z))[0];
  const first = nearest();
  check(first, /apes guarding/);
  first.dead = true;
  assert.notEqual(nearest(), first);
  check(nearest(), /apes guarding/);
});

test('Two distinct hand-ins and one lost seed recovery site', () => {
  fresh(4, 20); set('south5', 10);
  check(obj('heartseed'), /missing/);
  S.track = 'south5'; check(obj('heartseed'), /missing/);
  give('x_heartseed');
  check(npc('tahla'), /Tahla/);
  S.track = 'south4';
  check(npc('ixmel'), /Ixmel/);
  assert.match(stage().text, /Tahla/);
  S.track = 'south5'; set('south5', 100); X.followSouth();
  check(npc('ixmel'), /Take the Heart-Seed/);
  set('south4', 100); set('south6', 10); X.followSouth();
  check(obj('stepsdoor'), /Sun Shrine/);
});

test('The map retains the shrine while the compass finds the tablet and the exit', () => {
  fresh(6);
  const door = xy(obj('stepsdoor'));
  Gm.enterCell('steps', { back: vale.spots.sunshrine });
  assert.equal(G.cell.id, 'steps');
  check(obj('godtablet'), /tablet/);
  assert.deepEqual(stage().mark, door);
  set('south6', 100); set('south7', 10); X.followSouth();
  check(outside(), /Return/);
  assert.deepEqual(stage().mark, xy(vale.spots.moontemple));
});

test('The night, side lock and both reports stay clear on older simultaneous raid and tablet saves', () => {
  fresh(7); set('south8', 10);
  S.world.south.seed = 'sun';
  check(vale.spots.moontemple, /Moon Guard.*8 pm/);
  assert.match(stage().text, /change sides/);
  setFlag('turnedSun');
  check(vale.spots.moontemple, /Defend.*8 pm/);
  S.track = 'south8';
  S.quests.south7.side = 'moon';
  check(vale.spots.moontemple, /Defend/);
  assert.doesNotMatch(stage().text, /8 pm|change sides/);
  set('south7', 20);
  S.world.south.raid = 'held'; check(npc('tahla'), /Sisters/);
  S.world.south.raid = 'fell'; check(npc('ixmel'), /Ixmel/);
  S.track = 'south7'; check(npc('ixmel'), /Ixmel/);
  set('south7', 100); X.followSouth();
  assert.equal(S.track, 'south8');
  check(npc('tahla'), /god’s name/);
});

test('The throne pin stays inside the room until the decision, then leads to Tahla for both alliances', () => {
  fresh(9);
  check(obj('thronedoor'), /stone head/);
  const door = xy(obj('thronedoor'));
  set('south9', 100); set('south10', 10);
  Gm.enterCell('thronedeep', { back: vale.spots.throne });
  assert.equal(S.track, 'south10');
  check(obj('greenaltar'), /Speak to.*Ixmel/);
  assert.deepEqual(stage().mark, door);
  set('south10', 100); set('south11', 20);
  Gm.enterCell('thronedeep', { back: vale.spots.throne });
  check(obj('greenaltar'), /Decide/);
  set('south11', 100); set('south12', 10); X.followSouth();
  check(outside(), /Leave/);
  move('throne');
  for (const dark of [0, 1]) { setFlag('southDark', dark); check(npc('tahla'), /Tahla/); }
  S.world.southTitle = 'Voice of the Green'; set('south12', 100); X.followSouth();
  assert.equal(S.track, null);
  assert.match(QD.south12.stages[100](), /Voice of the Green/);
});

test('A trip back to Dunmere follows the boatman and the world pin returns to the quest after passage', () => {
  fresh(6); move('dock');
  check(npc('aldous'), /Dunmere/);
  assert.match(stage().text, /forty coin/);
  setFlag('freeRiver'); assert.match(stage().text, /free/);
  S.clock = 23 * 60; move('dock');
  check(BUILDINGS.fisher.door, /Dunmere/);
  Gm.enterCell('in_fisher', { back: BUILDINGS.fisher.door });
  check(npc('aldous'), /Aldous/);
  move('landing');
  check(obj('stepsdoor'), /Sun Shrine/);
  setFlag('godWoke');
  check(obj('southboat'), /fallen/);
});

test('Restored fights follow the living boss, and the world pin remains on the stone head', () => {
  for (const [n, mk, target, label] of [[10, 'ixmelboss', 'ix', /Stop Ixmel/], [11, 'greenfather', 'gf', /Green Father/]]) {
    fresh(n);
    S.world.south.throneBattle = {mk, hp: 16, calls: 0};
    const door = xy(obj('thronedoor'));
    Gm.enterCell('thronedeep', { back: vale.spots.throne });
    const foe = X.southTest[target]();
    assert.equal(foe.hp, 16);
    check(foe, label);
    assert.deepEqual(stage().mark, door);
  }
});

test('Missing and displaced contacts use the nearest available written orders, including the final title', () => {
  fresh(1);
  S.npc.kaya = {dead: 1};
  check(obj('wardenpost'), /Warden/);
  S.world.moved = {ixmel: {to: 'north', day: 1}};
  const board = vale.objs.find(o => o.kind === 'board' && o.name === 'Temple Notices');
  set('south1', 100); set('south3', 10); X.followSouth();
  check(board, /Sun Temple/);
  setFlag('metIxmel'); S.npc.tahla = {dead: 1};
  check(board, /Moon Temple/);
  set('south3', 100); set('south12', 10); X.followSouth();
  check(board, /Moon Temple/);
  S.npc.aldous = {dead: 1}; move('dock');
  check(obj('riverpost'), /Dunmere/);
});
