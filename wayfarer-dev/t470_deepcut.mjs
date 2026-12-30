// node wayfarer-dev/t470_deepcut.mjs
// The grid, collision, quest scripts, actors' schedules, inventory and save
// slots are real. Skip rendering and drive conversations and kills directly.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as C from '../wayfarer/js/core.js';
import * as R from '../wayfarer/js/rules.js';
import {ITEMS, MOBS, SPELLS} from '../wayfarer/js/data.js';
import {NPCS, npcAlive, whereIs} from '../wayfarer/js/people.js';

const {G, S, X} = C;
const source = name => readFileSync(new URL('../wayfarer/js/' + name + '.js', import.meta.url), 'utf8');
const CGrid = new Function('clamp', 'return ' + source('world').match(/class CGrid \{[^]*?\n\}/)[0])(C.clamp);
const summonSite = new Function('G', 'clearSight', 'return ' + source('combat').match(/function summonSite\([^]*?\n\}/)[0])(
  G, (a, b) => !G.cell.col.blocksBlow(a, b));
const storage = new Map(), listeners = {};
globalThis.localStorage = {getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v)};
const emit = (type, ...args) => { for (const f of listeners[type] || []) f(...args); };
const noop = () => {}, mesh = new Proxy({}, {get: () => noop});
const gate = {x: -1020, z: -296.4}, office = {x: -865, z: 17}, board = {kind: 'board', x: -843, z: 11};
let actions, dialog, builds = 0;
const figures = new Set();
class Group {
  add(o) { if (o) o.parent = this; }
}
function buildHuman(look) {
  const model = {look, root: {position: {set(x,y,z) {Object.assign(this, {x,y,z});}}, removeFromParent() {this.parent = null;}}};
  builds++; figures.add(model); return model;
}
function disposeModel(model) {
  assert.ok(!model.root.parent); assert.ok(figures.delete(model), 'disposed twice');
}
const ctx = {
  ...C, R, ITEMS, MOBS, SPELLS, NPCS, npcAlive, whereIs, EXTRA: [], BUILDINGS: {iwsheriff: {door: office}},
  on: (type, fn) => (listeners[type] ||= []).push(fn),
  card: opts => opts, open: noop, close: noop, bind(k, a) { actions = a; dialog = k; },
  PH: {}, P: mesh, M: {}, TILE: {}, THREE: {Group}, GB: class { constructor() { return mesh; } },
  makeLook: (_, look) => look, buildHuman, disposeModel, animate: m => assert.ok(figures.has(m)),
  CGrid, isRough: () => false, stand: () => true, torch: () => true, dressGrid: noop,
  Gm: {
    bark: noop, enterCell(id) { enter(id); },
    spawnMob(mk, x, z) {
      const def = MOBS[mk], e = {mk, def, name: def.n, x, z, ai: {}, hp: def.hp, hpMax: def.hp};
      assert.ok(!G.cell.col.resolve({...e}, .65), 'boss in a wall');
      G.ents.push(e); return e;
    }
  }
};
function load(code, names) {
  const body = code.replace(/^import .*/gm, '').replace(/^export /gm, '');
  Object.assign(ctx, new Function(...Object.keys(ctx), '{' + body + '\nreturn {' + names + '};}')(...Object.values(ctx)));
}
load(source('places').match(/function container\([^]*?return ob; \}/)[0], 'container');
ctx.PH.container = ctx.container;
load(source('seadungeons'), 'dungeon, enterDungeon');
load(source('quests'), 'Q');
load(source('west'), 'westNpc, westPoint, westObject, westExit');
load(source('westwar'), '');
const {QD, set, st, give, flag, setFlag, T} = ctx.Q;
const ob = id => G.cell.objs.find(o => o.id === id);
const live = mk => G.ents.filter(e => e.mk === mk && !e.dead && !e.gone);
const goal = id => QD[id].localGoal(G.cell);
function enter(id, at) {
  G.ents = []; G.cell = id === 'vale' ? G.cells.vale : X.buildCell(id) || {id};
  const p = at || G.cell.spots?.in || gate;
  G.player = {x: p.x, z: p.z, yaw: 0, fx: [], hp: S.hp, mp: S.mp, st: S.st};
  emit('enter', id);
}
function reset(side = 'combine', slot = 0) {
  R.useSlot(slot); R.newGame({people: 'human', calling: 'sellsword'});
  G.cells = {vale: {id: 'vale', outdoor: true, objs: [{id: 'deepcutgate', ...gate}, board],
    spots: {deepcut: {x: -1020, z: -292}, ironwater: {x: -840, z: 8}}}};
  S.world.westSide = side; S.world.westRep = {[side]: 40};
  enter('vale'); set('west9', 100); set('west10', 10);
}
function retry(slot) {
  if (slot != null) R.useSlot(slot);
  assert.ok(R.load()); enter(S.cell, S.pos);
}
function touch(id, dx = 0) {
  const o = ob(id);
  assert.ok(o && !o.gone, id);
  Object.assign(G.player, {x: o.x + dx, z: o.z});
  actions = dialog = null; o.act(); return actions;
}
function kill(e) { e.dead = true; emit('kill', e, true); }
const reports = () => T.filter(t => t.q === 'It is finished' && t.when());
const leaders = {
  combine: ['vantry', 'Marshal of the Reach', 'x_marshalstar'],
  redmesa: ['ruby', 'Captain of the Red Mesa', 'x_redbandana'],
  hollow: ['ash', 'Hollow-Friend', 'x_hollowfeather']
};

test('A gated route keeps ten defeat keys, two resupply pockets and clear space through both fights', () => {
  reset();
  for (const stage of [0, 99]) { set('west10', stage); assert.equal(X.deepcutGate(), false); }
  set('west10', 10); assert.deepEqual(QD.west10.mark(10), gate);
  assert.ok(X.deepcutGate()); assert.equal(st('west10'), 100); assert.equal(st('west11'), 10);
  const c = G.cell, col = c.col;
  assert.deepEqual(c.mobs.map(m => m.mob), Array(4).fill('listener').concat(['hollowshell','hollowshell'], Array(4).fill('listener')));
  for (const m of c.mobs) {
    assert.ok(!col.resolve({...m}, .6));
    assert.ok(Math.hypot(m.x - G.player.x, m.z - G.player.z) > 17 || col.blocksBlow(G.player, m));
    assert.ok(col.blocksBlow(m, ob('cranespot')), 'the central path should screen the side guards');
  }
  const sacks = c.objs.filter(o => o.kind === 'container');
  assert.equal(new Set(sacks.map(o => o.cid)).size, 2);
  for (const o of sacks) {
    assert.ok(o.items.every(([id]) => ITEMS[id]));
    R.contOf(o).length = 0;
  }
  R.save(); retry();
  for (const o of G.cell.objs.filter(o => o.kind === 'container')) assert.equal(R.contOf(o).length, 0);
  assert.deepEqual(QD.west11.mark(10), gate);
  assert.match(goal('west11').text, /Speak/);
  assert.equal(touch('enginecore'), null); assert.equal(st('west12'), 0);
  touch('cranespot', -1).kill();
  for (const [mk, id, calls] of [['cranelistener', 'west11', 1], ['countingengine', 'west12', 2]]) {
    if (id === 'west12') touch('enginecore', 1);
    const e = live(mk)[0];
    assert.equal(e.def.reinforceAt.length, calls);
    assert.notEqual(e.def, MOBS[mk]);
    assert.equal(goal(id).x, e.x);
    assert.ok(!G.cell.col.blocksBlow(G.player, e));
    for (let i = 0; i < 24; i++) assert.notEqual(summonSite(e, i * Math.PI / 12, 3), e);
    const add = {owner: e}, raised = {owner: e, team: 'summon'}, guard = {mk: e.def.summons};
    G.ents.push(add, raised, guard); kill(e);
    assert.equal(add.timer, 0); assert.equal(raised.timer, undefined); assert.equal(guard.timer, undefined);
  }
});

test('Only the uncommitted conversation has a model, retired on travel or commitment', () => {
  reset(); X.deepcutGate();
  assert.equal(figures.size, 1);
  const [model] = figures;
  assert.equal(model.root.parent, G.cell.group);
  assert.equal(model.root.position.z, ob('cranespot').z);
  assert.equal(model.look.female, false);
  emit('enter', 'deepcut'); X.questTick(.02); assert.ok(figures.has(model));
  enter('vale'); assert.equal(figures.size, 0);
  X.deepcutGate(); touch('cranespot').kill(); assert.equal(figures.size, 0);
  const before = builds;
  R.save(); retry(); kill(live('cranelistener')[0]); retry();
  assert.equal(builds, before);
  reset(); X.deepcutGate(); touch('cranespot').join();
  assert.equal(figures.size, 0);
});

test('Crane checks Speech or the chosen side, honors a prior death, and never reissues his signet', () => {
  reset(); S.world.westRep = {combine: 39, hollow: 100}; S.skills.speech.v = 54;
  X.deepcutGate(); touch('cranespot').free(); assert.equal(st('west11'), 10);
  S.skills.speech.v = 55; touch('cranespot').free();
  assert.equal(S.world.craneEnd, 'saved'); assert.equal(whereIs(NPCS.crane, 12).cell, 'in_iwcombine');
  reset(); S.npc.crane = {dead: 1}; X.deepcutGate(); touch('cranespot').free();
  assert.match(dialog.title, /Echo/); assert.equal(npcAlive('crane'), false);
  reset(); give('x_cranering'); X.deepcutGate();
  S.world.craneEnd = 'fought'; R.save(); retry();
  assert.equal(live('cranelistener').length, 1);
  kill(live('cranelistener')[0]); retry();
  assert.equal(R.itemCount('x_cranering'), 1); assert.equal(st('west12'), 10);
});

test('Reentry, reload and a second journey preserve health, spent calls and the fight each player chose', () => {
  reset(); X.deepcutGate();
  const stale = touch('cranespot'); stale.kill(); stale.kill(); stale.join();
  assert.equal(live('cranelistener').length, 1); assert.ok(!flag('heardHum'));
  const crane = live('cranelistener')[0]; crane.hp = 108; crane.ai.reinforced = 1;
  X.questTick(.1); R.save(); retry();
  assert.equal(live('cranelistener')[0].hp, 108);
  kill(crane); kill({mk: 'cranelistener', warLord: 1}); kill({mk: 'cranelistener', mini: 1});
  assert.equal(st('west11'), 10);
  kill(live('cranelistener')[0]); retry();
  assert.equal(st('west12'), 10);
  touch('enginecore'); X.engineHeart();
  assert.equal(live('countingengine').length, 1);
  const engine = X.westWarTest.engine(); engine.hp = 193; engine.ai.reinforced = 2;
  X.questTick(.1); R.save();
  reset('hollow', 1); X.deepcutGate(); stale.join();
  assert.equal(st('west11'), 10); assert.equal(X.westWarTest.engine(), null);
  touch('cranespot').join(); touch('enginecore'); kill(engine); kill({mk: 'countingengine', warLord: 1});
  assert.equal(st('west12'), 10);
  kill(X.westWarTest.engine());
  const oldChoice = touch('enginecore');
  retry(0); assert.equal(st('west12'), 10);
  assert.equal(X.westWarTest.engine().hp, 193); assert.equal(X.westWarTest.engine().ai.reinforced, 2);
  enter('vale'); X.deepcutGate();
  assert.equal(live('countingengine').length, 1);
  kill(X.westWarTest.engine()); oldChoice.take(); assert.equal(st('west12'), 20);
  retry(1); assert.ok(flag('heardHum')); assert.equal(st('west12'), 20);
});

for (const [side, [leader, title, token]] of Object.entries(leaders)) {
  test(side + ' gets exactly one title and payment on all seven Crane and Heart paths', () => {
    for (const [choice, result] of [['free','saved'], ['kill','fought'], ['join','joined']]) {
      for (const how of choice === 'join' ? ['shut','take','call'] : ['shut','take']) {
        reset(side); X.deepcutGate();
        assert.ok(whereIs(NPCS.crane, 12).gone);
        const crane = touch('cranespot'); crane[choice]();
        if (choice === 'kill') kill(live('cranelistener')[0]);
        crane.join(); crane.kill(); retry();
        assert.equal(st('west11'), 100); assert.equal(S.world.craneEnd, result);
        assert.equal(!!flag('heardHum'), choice === 'join');
        assert.equal(R.itemCount('x_cranering'), +(choice === 'kill'));
        assert.equal(!!whereIs(NPCS.crane, 12).gone, choice !== 'free');
        assert.deepEqual(QD.west12.mark(10), gate);
        assert.match(goal('west12').text, /Examine/);
        touch('enginecore'); kill(X.westWarTest.engine()); retry();
        assert.equal(st('west12'), 20); assert.ok(!X.westWarTest.engine());
        assert.match(goal('west12').text, /Decide/);
        const heart = touch('enginecore');
        assert.equal(dialog.foot.includes('data-a="call"'), choice === 'join');
        if (choice !== 'join') { heart.call(); assert.equal(st('west12'), 20); assert.ok(!S.world.heartEnd); }
        heart[how](); heart.shut(); heart.take(); heart.call(); retry();
        assert.equal(S.world.heartEnd, how); assert.equal(R.itemCount('w_stariron'), 1);
        assert.equal(st('west12'), 100); assert.equal(st('west13'), 10);
        assert.match(goal('west13').text, /Leave/);
        assert.deepEqual(reports().map(t => t.npc), [leader]);
        const n = NPCS[leader];
        assert.deepEqual(QD.west13.mark(10), leader === 'vantry' ? office : {x: n.work.x, z: n.work.z});
        enter(n.work.cell);
        G.ents.push({key: leader, x: -1, z: 5, name: n.name});
        if (leader === 'vantry') assert.equal(goal('west13').x, -1);
        const before = S.gold, topic = reports()[0];
        assert.ok(topic.a().length >= 2);
        topic.then(); topic.then();
        assert.equal(S.gold, before + 900); retry();
        assert.equal(S.world.westTitle, title); assert.ok(flag('westDone'));
        assert.equal(st('west13'), 100); assert.equal(R.itemCount(token), 1);
        assert.equal(reports().length, 0);
        enter('vale'); X.deepcutGate();
        assert.ok(ob('cranespot').gone && ob('enginecore').gone); assert.ok(!X.westWarTest.engine());
      }
    }
  });
}

test('An absent leader can receive a single written report at Ironwater', () => {
  reset('redmesa'); S.npc.ruby = {dead: 1}; set('west10', 100); set('west13', 10); S.world.heartEnd = 'take';
  assert.equal(reports().length, 0); assert.equal(QD.west13.mark(10).x, board.x);
  Object.assign(G.player, board);
  const before = S.gold, notice = X.boardItems().find(n => n.title === 'It is finished');
  notice.take(); notice.take(); retry();
  assert.equal(S.gold, before + 900); assert.equal(R.itemCount('x_redbandana'), 1);
  assert.equal(S.world.westTitle, leaders.redmesa[1]); assert.equal(st('west13'), 100);
});
