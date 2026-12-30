import assert from 'node:assert/strict';
import test from 'node:test';
import './scene-fixture.mjs';

// Flat room, staged people. Exercise the game handlers and save format without
// loading a world. Each test starts a separate journey.
const root = '../wayfarer/js/';
const { S, G, X, mulberry32 } = await import(root + 'core.js');
const R = await import(root + 'rules.js');
const game = await import(root + 'game.js');
const C = await import(root + 'combat.js');
const { SPELLS, MOBS } = await import(root + 'data.js');
const { Group, PerspectiveCamera } = await import(root + 'three.js');
const { CGrid } = await import(root + 'world.js');
const { stock, pocketRows, takePocket } = await import(root + 'shopstock.js');
const { improve } = await import(root + 'grades.js');
await import(root + 'screens.js');
await import(root + 'arcana.js');
const { enchant } = await import(root + 'magic.js');
const { charm } = await import(root + 'charm.js');
await import(root + 'perks.js');
await import(root + 'fight.js');
await import(root + 'shops.js');
await import(root + 'frame.js');
X.regear = X.toast = () => {};
delete X.sfx;
const blade = 'w_dagger_iron', ammo = 'arrow_iron';
const steal = (id, owner = 'marta', n = 1) => R.addItem(id, n, { owner, id: 'shelf' });
const marks = id => S.inv.find(e => e.id === id)?.origins || [];
const reload = () => { assert.ok(R.save()); assert.ok(R.load()); };
const actor = () => ({ t: 'mob', def: {}, team: 'beast', hp: 40, hpMax: 40, lvl: 8,
  x: 0, y: 0, z: 3, r: .4, h: 1.7, fx: [], ai: {}, an: { speed: 0 }, model: {}, cd: 0 });
let p;
test.beforeEach(() => {
  G.player = G.lockOn = null;
  R.newGame({ name: 'Elin', people: 'human', calling: 'longwatch' });
  G.input = {};
  G.cam = new PerspectiveCamera();
  G.camYaw = Math.PI;
  G.cell = { id:'vale', col: new CGrid(), group: new Group(), hgt: () => 0, outdoor: true, fires: [], pots: [], objs: [] };
  p = G.player = { ...actor(), t:'pc', team:'pc', z:0, yaw:0, hp:100, mp:1000, st:100, grounded:true };
  G.ents = [p];
  C.shots.length = 0;
});

test('seizure leaves one usable blade and one exact blade in evidence', () => {
  steal(blade);
  const [mark] = marks(blade);
  R.equip(blade);
  assert.ok(X.equipLeft(blade) && X.dualOn());
  assert.equal(game.confiscate(), 1);
  assert.equal(S.eq.weapon, blade);
  assert.equal(X.dualOn(), false);
  assert.equal(S.eq.left, undefined);
  reload();
  assert.deepEqual(S.world.cont.evidence, [[blade, 1, [mark]]]);
  assert.ok(R.takeRow(S.world.cont.evidence[0], 1));
  assert.deepEqual(marks(blade), [mark]);
  assert.ok(X.equipLeft(blade) && X.dualOn());
});

test('old saves with a phantom off hand are repaired, valid pairs stay equipped', () => {
  S.eq.weapon = S.eq.left = blade;
  reload();
  assert.equal(S.eq.left, undefined);
  assert.equal(S.eq.weapon, blade);
  R.addItem(blade);
  assert.ok(X.equipLeft(blade));
  reload();
  assert.ok(X.dualOn());
});

test('Twin Arrows spends and recovers the correct two stolen arrows', () => {
  R.removeItem(ammo, R.itemCount(ammo));
  steal(ammo);
  steal(ammo, 'hobb');
  const initial = [...marks(ammo)];
  S.perks = ['archery_mv_twin'];
  const foe = G.lockOn = actor();
  G.ents.push(foe);
  p.aim = 1;
  C.playerCombat(1/60);
  assert.equal(R.itemCount(ammo), 0);
  assert.deepEqual(C.shots.map(s => s.origins), initial.map(m => [m]));
  // Force both of the normal 30% recovery rolls to succeed.
  const rng = Math.random;
  try {
    Math.random = () => .1;
    for (let i = 0; i < 15 && C.shots.length; i++) C.updateShots(1/60);
  } finally { Math.random = rng; }
  assert.equal(C.shots.length, 0);
  assert.ok(R.takeRow(foe.loot.find(a => a[0] === ammo), 2));
  assert.deepEqual(marks(ammo).map(m => m.uid).sort(), initial.map(m => m.uid).sort());
  assert.equal(S.stats.stolen, 2);
});

test('a stolen lamp keeps its owner through binding, reload and enchanting', () => {
  steal('wicklamp');
  const [mark] = marks('wicklamp');
  C.kill({ ...actor(), fx:[{ id:'bindspirit' }] }, p);
  assert.deepEqual(marks('wicklamp_lit2'), [mark]);
  reload();
  S.know = { w:['runeFire'], a:[] };
  const id = enchant(blade, 'runeFire', 'wicklamp_lit2');
  assert.ok(id);
  assert.deepEqual(marks('wicklamp'), [mark]);
  assert.deepEqual(marks(id), []);
  assert.equal(S.stats.stolen, 1);
});

test('enchanting one of two equipped blades keeps both hands in use', () => {
  steal(blade);
  R.equip(blade);
  assert.ok(X.equipLeft(blade));
  S.know = { w:['runeFire'], a:[] };
  steal('wicklamp_lit', 'hobb');
  const [mark] = marks('wicklamp_lit');
  const id = enchant(blade, 'runeFire', 'wicklamp_lit');
  assert.equal(S.eq.weapon, id);
  assert.equal(S.eq.left, blade);
  assert.equal(marks(blade)[0].owner, 'marta');
  assert.deepEqual(marks('wicklamp'), [mark]);
});

test('a household charm keeps the lamp and cup distinct, including anonymous old goods', () => {
  steal('x_cup');
  const [cup] = marks('x_cup');
  S.inv.push({ id:'wicklamp_lit', n:1, s:1 });
  assert.equal(charm('x_cup'), 'x_cup~warm');
  assert.deepEqual(marks('x_cup~warm'), [cup]);
  assert.deepEqual(marks('wicklamp'), [null]);
  assert.equal(game.confiscate(), 2);
});

test('transmutation uses clean ore first and the owner still recognizes the silver', () => {
  steal('o_iron');
  const [ore] = marks('o_iron');
  R.addItem('o_iron');
  assert.ok(X.castKinds.transmute(p, SPELLS.transmute));
  assert.deepEqual(marks('o_silver'), []);
  assert.ok(X.castKinds.transmute(p, SPELLS.transmute));
  assert.deepEqual(marks('o_silver'), [ore]);
  assert.equal(game.confiscate(), 1);
  assert.equal(R.itemCount('o_silver'), 1);
  assert.deepEqual(S.world.cont.evidence, [['o_silver',1,[ore]]]);
  assert.ok(R.takeRow(S.world.cont.evidence[0], 1));
  S.clock += 1440;
  assert.equal(X.shopTest.lost('marta').uid, ore.uid);
});

test('a large theft does not cancel an older active loss or replacement', () => {
  steal('f_bread');
  const [mark] = marks('f_bread');
  steal(ammo, 'hobb', 80);
  S.clock += 1440;
  reload();
  assert.equal(X.replacements({ id:'marta' }, 'f_bread'), 1);
  assert.equal(X.shopTest.lost('marta').uid, mark.uid);
  assert.equal(new Set(S.world.missing.map(m => m.uid)).size, 81);
  assert.deepEqual(X.soldTo({ id:'marta' }, 'f_bread', 1, R.takeItem('f_bread', 1, mark.uid)), []);
  assert.equal(S.world.missing.length, 80);
  S.clock += 40 * 1440;
  X.shopTest.days();
  assert.equal(S.world.missing.length, 0);
});

test('a Watch search takes only marked goods and a stale report cannot pay again', () => {
  steal('x_cup');
  const [cup] = marks('x_cup');
  S.npc.hobb = { pocket: [['x_cup',2,R.takeItem('x_cup')], ['gold',4],['p_heal',1]], hot:1 };
  const before = S.gold;
  X.frameTest.report('hobb');
  assert.deepEqual(S.npc.hobb.pocket, [['x_cup',1],['gold',4],['p_heal',1]]);
  assert.deepEqual(S.world.cont.evidence, [['x_cup',1,[cup]]]);
  X.frameTest.report('hobb');
  assert.equal(S.gold, before + 10);
  assert.equal(S.stats.framed, 1);
});

test('a fallen trader leaves actual pocket contents and stock, with no stripped gear', () => {
  const npc = { id:'hobb', gear:{ chest:'a_jerkin' }, pocket:[['f_bread',1]], gold:200,
    sells:[['p_heal',2], ['arrow_iron',10]] };
  const trader = { ...actor(), t:'npc', key:npc.id, npc };
  const st = stock(trader);
  st.bare = ['chest'];
  st.gold = 0;
  st.stock[0][1] = 0;
  st.stock[1][1] = 1;
  steal('x_cup');
  steal('o_iron');
  const [cup] = marks('x_cup'), [ore] = marks('o_iron');
  st.pocket = [['gold',0], ['f_bread',0], ['x_cup',1,R.takeItem('x_cup')]];
  st.hot = 1;
  R.putRow(st.stock, 'o_iron', 1, R.takeItem('o_iron'));
  reload();
  C.kill(trader, null);
  assert.deepEqual(trader.loot, [['x_cup',1,[cup]], [ammo,1], ['o_iron',1,[ore]]]);
  assert.deepEqual(S.npc.hobb.pocket, []);
  assert.equal(S.npc.hobb.hot, 0);
  assert.ok(S.npc.hobb.stock.every(a => !a[1] && !a[2]));
  assert.deepEqual(npc.sells, [['p_heal',2], [ammo,10]]);
  assert.equal(G.ents.length, 1);
});

test('Old Tom has only one of Ned’s spades, including after looting him alive', () => {
  const original=Math.random;
  try {
    for(let seed=0;seed<20;seed++){
      for(const robbed of [false,true]){
        Math.random=mulberry32(seed);
        const tom={...actor(),mk:'oldtom',def:MOBS.oldtom,robbed};
        C.kill(tom,p);
        const count=id=>tom.loot.filter(row=>row[0]===id).reduce((n,row)=>n+row[1],0);
        assert.equal(count('w_spade_ned'),robbed?0:1,'seed '+seed);
        assert.equal(count('i_bonemeal'),robbed?0:1);
      }
    }
  } finally {Math.random=original;}
});

test('Raise Host retains unclaimed property and cannot reroll loot or death rewards', () => {
  const e = actor();
  G.ents.push(e);
  e.def.loot = [['p_heal',1]];
  steal('x_cup');
  const [cup] = marks('x_cup');
  e.loot = [['x_cup',1,R.takeItem('x_cup')]];
  C.kill(e, p);
  assert.ok(R.takeRow(e.loot.find(a => a[0] === 'p_heal'), 1));
  assert.ok(X.castKinds.host(p, SPELLS.raisehost, 1));
  assert.equal(e.dead, false);
  C.kill(e, p);
  assert.deepEqual(e.loot.filter(a => a[1]), [['x_cup',1,[cup]]]);
  assert.equal(S.stats.kills, 1);
});

test('Raise Dead expiry returns the body with the exact remaining goods', () => {
  const e = actor();
  G.ents.push(e);
  C.kill(e, p);
  e.loot = [['f_bread',2]];
  C.castSpell('raisedead');
  for (let i = 0; i < 55; i++) C.playerCombat(1/60);
  assert.ok(e.raised);
  C.updateAI(e, e.timer + 1);
  assert.ok(e.dead && !e.remove);
  assert.deepEqual(e.loot, [['f_bread',2]]);
  assert.equal(S.stats.kills, 1);
});

test('improving a paired weapon spends one material and preserves the other blade', () => {
  steal(blade);
  const [mark] = marks(blade);
  R.equip(blade);
  assert.ok(X.equipLeft(blade));
  S.skills.smith.v = 80;
  R.addItem('g_iron');
  const improved = improve(blade, 'smith');
  assert.ok(improved);
  assert.equal(S.eq.weapon, blade);
  assert.equal(S.eq.left, improved);
  assert.deepEqual(marks(blade), [mark]);
  assert.equal(R.itemCount('g_iron'), 0);
  assert.equal(game.confiscate(), 1);
  assert.equal(S.eq.weapon, undefined);
  assert.equal(S.eq.left, improved);
  assert.equal(X.equipLeft(blade), false);
});

test('pickpocket clicks debit real merchandise and cash exactly once, including after reload', () => {
  const trader = { ...actor(), t:'npc', key:'hobb', npc:{ name:'Hobb', id:'hobb', sells:[['p_heal',2], [ammo,10]], gold:100 } };
  const st = stock(trader);
  st.stock[0][1] = 0;
  st.stock[1][1] = 3;
  st.gold = 4;
  const initial = S.gold, arrows = R.itemCount(ammo);
  const original = document.createElement, rng = Math.random;
  let click;
  try {
    // Capture the wired click listener. Force the normal success branch.
    document.createElement = tag => {
      const el = original(tag);
      if (tag === 'template') {
        const root = el.content.firstChild;
        root.contains = () => true;
        root.addEventListener = (name, handler) => {
          if (name === 'click') click = id => handler({ target:{ closest:() => ({dataset:{a:'take',id}}) } });
        };
      }
      return el;
    };
    Math.random = () => .01;
    X.pickpocket(trader);
    assert.deepEqual(pocketRows(trader), [['gold',4], [ammo,1]]);
    assert.equal(st.stock[1][1], 3);
    assert.equal(st.gold, 4);
    const stale = click;
    click(ammo);
    stale(ammo);
    click('gold');
    stale('gold');
    assert.equal(R.itemCount(ammo), arrows + 1);
    assert.equal(marks(ammo)[0].owner, 'hobb');
    assert.equal(st.stock[1][1], 2);
    assert.equal(st.gold, 0);
    assert.equal(S.gold, initial + 4);
    reload();
    assert.deepEqual(pocketRows(trader), []);
    assert.equal(takePocket(trader, 'gold'), 0);
    assert.equal(takePocket(trader, 'p_heal'), 0);
    C.kill(trader, null);
    assert.deepEqual(trader.loot, [[ammo,2]]);
  } finally {
    document.createElement = original;
    Math.random = rng;
    X.closeMenu();
  }
});

test('old pockets and planted items retain their marks and never generate new samples', () => {
  const trader = { key:'hobb', npc:{ id:'hobb', sells:[['p_heal',2]], gold:80 } };
  steal('x_cup');
  const [cup] = marks('x_cup');
  S.npc.hobb = { pocket:[['x_cup',1,R.takeItem('x_cup')],['gold',2]], hot:1 };
  reload();
  assert.equal(takePocket(trader, 'x_cup'), 1);
  assert.equal(S.npc.hobb.hot, 0);
  assert.equal(S.stats.stolen, 1);
  assert.deepEqual(marks('x_cup'), [cup]);
  assert.deepEqual(pocketRows(trader), [['gold',2]]);
  assert.equal(takePocket(trader, 'gold'), 2);
  assert.equal(takePocket(trader, 'gold'), 0);
});

test('fenced stock carries the same mark through delivery and subsequent theft', () => {
  const trader = { key:'hobb', npc:{ id:'hobb', sells:[['p_heal',1]], gold:60, fence:true } };
  const st = stock(trader);
  steal('p_heal');
  const [mark] = marks('p_heal');
  R.putRow(st.stock, 'p_heal', 1, X.soldTo(trader.npc, 'p_heal', 1, R.takeItem('p_heal',1,true)));
  S.clock += 5 * 1440;
  reload();
  const row = stock(trader).stock[0];
  assert.deepEqual(row[2], [mark]);
  assert.ok(R.takeRow(row, row[1]-1)); // buy every clean dose
  assert.equal(takePocket(trader, 'p_heal'), 1);
  assert.deepEqual(marks('p_heal'), [mark]);
  assert.equal(row[1], 0);
  assert.equal(S.stats.stolen, 1);
  assert.equal(takePocket(trader, 'p_heal'), 0);
});
