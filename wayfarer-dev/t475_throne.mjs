// node wayfarer-dev/t475_throne.mjs
// Real meshes, collision, UI actions, saves and kill hooks, staged quests and hits.
// The fixture omits browser draws. Campaign combat is tested separately.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import './scene-fixture.mjs';
import { planPath } from './delve-walk.mjs';
const modal = document.getElementById('modal');
modal.appendChild = c => modal.firstElementChild = c;
const create = document.createElement;
document.createElement = tag => {
  const el = create(tag);
  if (tag === 'template') {
    const node = el.content.firstChild;
    node.contains = () => true;
    node.addEventListener = (key, f) => node[key] = f;
    Object.defineProperty(el, 'innerHTML', { set(v) { node.markup = v; } });
  }
  return el;
};
const { G, S, X, emit, dayOf } = await import('../wayfarer/js/core.js');
const Gm = await import('../wayfarer/js/game.js');
const R = await import('../wayfarer/js/rules.js');
const { kill, updateAI } = await import('../wayfarer/js/combat.js');
const { Q } = await import('../wayfarer/js/quests.js');
const { NPCS, npcAlive, whereIs } = await import('../wayfarer/js/people.js');
const { ITEMS, MOBS } = await import('../wayfarer/js/data.js');
await import('../wayfarer/js/south.js');
await import('../wayfarer/js/delve.js');
const { set, st, flag, setFlag } = Q;
const { ix, gf, SW } = X.southTest;
X.toast = X.hud = () => {};
delete X.sfx;
delete X.bark;
const { loadProps } = await import('../wayfarer/js/props.js');
const noNetwork = globalThis.fetch;
globalThis.fetch = async url => String(url).startsWith(new URL('../wayfarer/art/props/', import.meta.url).href)
  ? new Response(await readFile(url)) : noNetwork(url);
assert.ok((await Promise.all(['deep', 'deep2', 'south'].map(k => loadProps(k)))).every(Boolean));
globalThis.fetch = noNetwork;
Gm.initWorld(document.createElement('canvas'));
const altar = () => G.cell.objs.find(o => o.id === 'greenaltar');
const report = () => Q.T.find(t => t.npc === 'tahla' && t.q === 'It is finished' && t.when());
const click = (node, a) => node.click({target: {closest: () => ({dataset: {a}})}});
const choose = a => {
  const node = modal.firstElementChild;
  assert.ok(node?.markup.includes('data-a="' + a + '"'), a);
  click(node, a);
  return node;
};
function start(slot = 0) {
  R.useSlot(slot); R.newGame({ name: 'Ilo', people: 'human', calling: 'sellsword', look: { female: true } });
  S.seed = 100042; S.opts.noDelve = true;
  S.pos = { ...G.cells.vale.spots.throne, yaw: 0 };
  Gm.startGame();
  set('south9', 10);
}
function reload(slot) {
  if (slot != null) R.useSlot(slot);
  assert.ok(R.load());
  const id = S.cell;
  Gm.startGame();
  assert.equal(G.cell.id, id);
}
function speak() {
  const o = altar();
  assert.ok(o && !o.gone);
  Object.assign(G.player, { x: o.x, z: o.z + 1 });
  o.act();
  return modal.firstElementChild;
}
function enter() {
  X.throneDoor();
  assert.equal(G.cell.id, 'thronedeep');
}
function route() {
  const c = G.cell, p = G.player;
  for (const m of c.mobs) assert.ok(!c.col.resolve({...m}, .65), 'guard in a wall');
  for (const o of c.objs.filter(o => o.kind === 'container' || o.kind === 'touch')) {
    assert.ok(planPath(c, p, o, 1.45), 'blocked route to ' + o.name);
    if (!o.items) continue;
    assert.ok(o.items.every(([id]) => ITEMS[id]));
    R.contOf(o).length = 0;
  }
  R.save(); reload();
  for (const o of G.cell.objs.filter(o => o.kind === 'container')) assert.equal(R.contOf(o).length, 0);
}
test('Reach the tablet, both stores and the altar, preserving the original death and chest keys', () => {
  start();
  for (const s of [0, 99]) { set('south9', s); X.throneDoor(); assert.equal(G.cell.id, 'vale'); }
  set('south9', 10); set('south6', 10); X.stepsDoor();
  assert.equal(G.cell.id, 'steps');
  assert.deepEqual(G.cell.mobs.map(m => m.mob), ['jaguar','stonejaguar','jaguar','stonejaguar','jaguar','stonejaguar']);
  assert.deepEqual(G.cell.objs.filter(o => o.cid).map(o => o.cid), ['steps_c1', 'steps_satchel']);
  route();
  enter();
  assert.deepEqual(G.cell.mobs.map(m => m.mob), [...Array(4).fill('thornsister'), 'walkingtree','walkingtree', ...Array(4).fill('thornsister')]);
  assert.equal(G.cell.objs.filter(o => o.kind === 'container').length, 2);
  for (const m of G.cell.mobs) {
    assert.ok(G.cell.col.blocksBlow(m, altar()), 'open sight line into the Heart');
    assert.ok(Math.hypot(m.x - G.player.x, m.z - G.player.z) > 17 || G.cell.col.blocksBlow(m, G.player));
  }
  route();
  const wheel = G.cell.greenWheel, y = wheel.rotation.y;
  X.questTick(.1);
  assert.ok(wheel.rotation.y > y);
  const before = G.cell.group.children.length;
  emit('enter', G.cell.id); assert.equal(G.cell.group.children.length, before);
  speak(); choose('fight');
  assert.ok(altar().gone && ix().delveStep);
  assert.equal(G.cell.group.children.length, before + 1, 'one conversation figure replaced by actor and shadow');
});

test('Only this duel can advance the story, including between the two phases, journeys and slots', () => {
  start(); enter(); speak(); const stale = choose('fight');
  click(stale, 'fight'); click(stale, 'join');
  assert.ok(!flag('southDark'));
  assert.equal(G.ents.filter(e => e.mk === 'ixmelboss').length, 1);
  const old = ix(); old.hp = 117; old.ai.sumT = 0;
  updateAI(old, .05);
  const guard = G.ents.find(e => e.owner === old);
  assert.equal(guard.mk, 'thornsister'); guard.hp = 35;
  Object.assign(G.player, {x: 3, z: 0});
  X.questTick(.05); R.save(); reload();
  assert.equal(ix().hp, 117); assert.equal(ix().ai.reinforced, 1);
  assert.equal(ix().ai.sumT, old.ai.sumT);
  const live = G.ents.find(e => e.owner === ix());
  assert.equal(live.hp, 35);
  assert.ok(Math.hypot(G.player.x - live.x, G.player.z - live.z) > 2.5);
  kill(live, G.player); X.questTick(.05);
  Gm.enterCell('vale', G.cells.vale.spots.throne); assert.equal(ix(), null);
  enter();
  assert.equal(ix().hp, 117); assert.equal(ix().ai.reinforced, 1);
  assert.ok(!G.ents.some(e => e.owner === ix()));
  old.dead = true;
  emit('kill', old, true); emit('kill', {mk: 'ixmelboss', warLord: 1, dead: true}, true);
  assert.equal(st('south10'), 10);
  kill(ix(), G.player); assert.equal(ix(), null);
  assert.equal(S.npc.ixmel.dead, dayOf());
  X.questTick(1); assert.equal(gf(), null); R.save();
  start(1); enter(); click(stale, 'join');
  assert.equal(st('south10'), 10);
  speak(); choose('join'); assert.ok(gf());
  const other = gf(); other.hp = 123;
  for (let i = 0; i < 2; i++) {
    other.act = null; other.ai.sumT = 0; updateAI(other, .05);
  }
  assert.equal(G.ents.filter(e => e.owner === other && e.mk === 'walkingtree').length, 2);
  X.questTick(.05); R.save();
  reload(0);
  assert.ok(!gf() && !flag('southDark')); X.questTick(1.6);
  assert.ok(gf()); assert.equal(gf().hp, MOBS.greenfather.hp);
  other.dead = true;
  emit('kill', other, true); emit('kill', {mk:'greenfather', dead: true}, true);
  assert.equal(st('south11'), 10);
  kill(gf(), G.player); assert.equal(st('south11'), 20);
  const decision = speak();
  reload(1);
  assert.equal(gf().hp, 123); assert.equal(gf().ai.reinforced, 2);
  const trees = G.ents.filter(e => e.owner === gf());
  assert.equal(trees.length, 2); assert.equal(trees[0].mk, 'walkingtree');
  for (const m of trees) kill(m, G.player);
  gf().ai.sumT = 0; updateAI(gf(), .05);
  assert.ok(!G.ents.some(e => e.owner === gf() && !e.dead));
  kill(gf(), G.player);
  click(decision, 'sleep');
  assert.equal(st('south11'), 20);
  assert.ok(npcAlive('ixmel'));
});

test('An old decision to fight cannot switch sides on reload or revive a dead priestess', () => {
  start(); S.npc.ixmel = {dead: 7}; enter();
  assert.match(speak().markup, /Echo/);
  SW().ixmel = 'fought'; R.save(); reload();
  assert.equal(ix().name, 'Ixmel’s Echo');
  assert.ok(altar().gone);
  kill(ix(), G.player); assert.equal(S.npc.ixmel.dead, 7);
  delete SW().throneBattle; R.save(); reload();
  assert.ok(gf()); X.southTest.spawnFather(); X.ixmelAltar();
  assert.equal(G.ents.filter(e => e.mk === 'greenfather').length, 1);
});

for (const direction of ['fight', 'join']) for (const result of direction === 'fight' ? ['sleep','break'] : ['sleep','break','rule']) {
  test(direction + ' / ' + result + ' has one outcome, spear, title, payment and coat', () => {
    const joined = direction === 'join';
    start();
    enter(); speak(); choose(direction);
    assert.equal(whereIs(NPCS.ixmel, 12).gone, true);
    if (!joined) {
      assert.ok(!G.cell.col.blocksBlow(G.player, ix()));
      assert.ok(!G.cell.col.resolve({...ix()}, ix().r));
      assert.deepEqual(ix().def.reinforceAt, [.55]);
      kill(ix(), G.player); X.questTick(2.6);
    }
    assert.equal(npcAlive('ixmel'), joined);
    assert.ok(!G.cell.col.resolve({...gf()}, gf().r));
    assert.ok(!G.cell.col.blocksBlow(G.player, gf()));
    assert.deepEqual(gf().def.reinforceAt, [.68, .32]);
    assert.equal(MOBS.greenfather.reinforceAt, undefined);
    const m = Gm.spawnMob('walkingtree', 3, 0, {});
    m.owner = gf();
    const ally = Gm.spawnMob('walkingtree', -3, 0, { team: 'summon' });
    ally.owner = gf();
    kill(gf(), G.player); assert.equal(m.timer, 0); assert.equal(ally.timer, undefined);
    reload(); assert.equal(st('south11'), 20);
    const panel = speak();
    assert.equal(panel.markup.includes('data-a="rule"'), joined);
    if (!joined) { click(panel, 'rule'); assert.equal(st('south11'), 20); }
    choose(result);
    for (const how of ['rule', 'break', 'sleep']) click(panel, how);
    reload(); assert.equal(SW().end, result);
    assert.equal(R.itemCount('w_moonspear'), 1); assert.equal(st('south12'), 10);
    assert.ok(altar().gone && !ix() && !gf());
    assert.equal(G.cell.greenWheel.visible, result !== 'break');
    const a = G.cell.greenWheel.rotation.y;
    X.questTick(.1); assert.equal(G.cell.greenWheel.rotation.y > a, result === 'rule');
    Gm.enterCell('vale', G.cells.vale.spots.moontemple);
    const before = S.gold, t = report();
    assert.match(t.a()[0], result === 'rule' ? /kept it/ : result === 'break' ? /broke/ : /sleep/);
    t.then(); t.then(); assert.equal(X.finishSouth(), false);
    reload();
    assert.equal(S.gold, before + (joined ? 400 : 800));
    assert.equal(S.world.southTitle, joined ? 'Voice of the Green' : 'Moon-Sworn');
    assert.equal(R.itemCount('a_jaguarhide'), 1);
    assert.equal(st('south12'), 100); assert.ok(flag('southDone')); assert.ok(!report());
    if (joined) assert.equal(whereIs(NPCS.ixmel, 12).cell, 'vale');
    else {
      assert.ok(!npcAlive('ixmel'));
      assert.equal(whereIs(NPCS.ixmel, 12).gone, true);
    }
    enter(); assert.ok(altar().gone && !ix() && !gf());
  });
}

test('Tahla’s death moves the title and a single payment to the notice board', () => {
  start(); enter(); speak(); choose('join'); kill(gf(), G.player);
  speak(); choose('rule');
  const old = report(), before = S.gold;
  S.npc.tahla = {dead: dayOf()};
  old.then(); assert.equal(S.gold, before); assert.ok(!report());
  const board = G.cells.vale.objs.find(o => o.name === 'Temple Notices');
  Gm.enterCell('vale', {x: board.x, z: board.z, yaw: 0});
  const notice = () => X.boardItems().find(o => o.title === 'Moon Temple dispatch');
  const action = notice();
  assert.match(action.text, /title/);
  action.take(); action.take(); reload();
  assert.equal(S.gold, before + 400); assert.equal(R.itemCount('a_jaguarhide'), 1);
  assert.equal(st('south12'), 100); assert.ok(!npcAlive('tahla')); assert.ok(!notice());
});

test('A fallen Thornwild cannot be saved by a stale decision or late report', () => {
  start(); setFlag('godWoke'); X.throneDoor();
  assert.equal(G.cell.id, 'vale'); assert.equal(st('south9'), 10);
  setFlag('godWoke', 0); enter(); speak(); choose('join'); kill(gf(), G.player);
  const panel = speak();
  setFlag('godWoke'); click(panel, 'break');
  assert.equal(st('south11'), 20); assert.equal(R.itemCount('w_moonspear'), 0);
  set('south12', 10);
  const before = S.gold;
  assert.equal(X.finishSouth(), false); assert.equal(S.gold, before);
  assert.ok(!report()); assert.ok(!flag('southDone'));
});

test('A worn blade can outlast Ixmel. Her one Restoration stays spent across reloads', async () => {
  await import('../wayfarer/js/foes.js');
  start(2); enter(); speak(); choose('fight');
  ix().hp = 112;
  X.foeSpell(ix(), G.player);
  assert.ok(ix().hp > 112);
  assert.equal(ix().healsUsed, 1);
  ix().hp = 85;
  X.questTick(.05); assert.ok(R.save()); reload();
  assert.equal(ix().hp, 85);
  assert.equal(ix().healsUsed, 1);
  for (let i = 0; i < 8; i++) {
    G.time += 10; X.foeSpell(ix(), G.player);
    assert.equal(ix().hp, 85);
  }
});
