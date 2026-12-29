import assert from 'node:assert/strict';
import './scene-fixture.mjs';

// Exercise the shipped lock, cast, perk, rune and projectile handlers without
// building a world. Only the combatants and the flat corridor are staged.
const root = '../wayfarer/js/';
const { G, S, X } = await import(root + 'core.js');
const game = await import(root + 'game.js');
const C = await import(root + 'combat.js');
const R = await import(root + 'rules.js');
const { MOBS, SPELLS } = await import(root + 'data.js');
const { CGrid } = await import(root + 'world.js');
const { Group, PerspectiveCamera } = await import(root + 'three.js');
await import(root + 'arcana.js');
const magic = await import(root + 'magic.js');
await import(root + 'perks.js');
await import(root + 'reckon.js');
X.regear = X.toast = () => {};
delete X.sfx;
let p, marks;
function foe(z = 6, id = 'skeleton', x = 0) {
  const def = MOBS[id];
  const e = { x, y: 0, z, yaw: Math.PI, h: 1.7, r: .4, hp: 200, hpMax: 200, team: def.undead ? 'undead' : 'beast',
    t: 'mob', def, mk: id, lvl: def.lvl, ai: {}, an: { speed: 0 }, model: {}, fx: [] };
  G.ents.push(e);
  return e;
}
function reset() {
  G.player = G.lockOn = null;
  R.newGame({ name: 'Elin', people: 'human', calling: 'longwatch' });
  G.input = { mx: 0, my: 0 };
  G.cam = new PerspectiveCamera();
  G.camYaw = Math.PI;
  G.cell = { col: new CGrid(), group: new Group(), hgt: () => 0, outdoor: false, fires: [], pots: [], objs: [] };
  G.detected = true;
  C.shots.length = 0;
  p = G.player = { t: 'pc', team: 'pc', x: 0, y: 0, z: 0, yaw: 0, h: 1.7, r: .4,
    hp: 60, hpMax: 100, mp: 10000, st: 100, fx: [], model: {}, grounded: true, an: { speed: 0 } };
  G.ents = [p];
  marks = 0;
  X.hitMark = () => marks++;
}
function wall() {
  return G.cell.col.add({ x: 0, z: 3, hw: 2, hd: .4, yaw: 0 });
}
function cast(id, duringCast) {
  C.castSpell(id);
  assert.ok(p.act?.cast, id);
  duringCast?.();
  for (let i = 0; i < 35; i++) C.playerCombat(1 / 60);
}
function sight() {
  reset();
  const e = foe(), gate = wall();
  game.toggleLock();
  assert.equal(G.lockOn, null);
  cast('bindspirit');
  assert.equal(e.fx.length, 0);
  assert.equal(p.mp, 10000);
  assert.equal(S.skills.binding.xp, 0);
  gate.off = true;
  e.yielded = true;
  game.toggleLock();
  assert.equal(G.lockOn, null);
  e.yielded = false;
  game.toggleLock();
  assert.equal(G.lockOn === e, true);
  let other;
  cast('bindspirit', () => {
    gate.off = false;
    G.lockOn = null;
    other = foe(1.8);
  });
  assert.equal(e.fx.length + other.fx.length, 0, 'lost lock switched to the bystander');
  other.gone = true;
  gate.off = true;
  G.lockOn = e;
  e.z = 23;
  cast('bindspirit');
  assert.equal(e.fx.length, 0, 'retained lock extended cast range');
  e.z = 6;
  cast('bindspirit');
  assert.equal(e.fx[0]?.id, 'bindspirit');
  assert.ok(p.mp < 10000 && S.skills.binding.xp > 0);
  gate.off = false;
  e.fx = [{id: 'armor', mag: 3, t: 30}];
  cast('dispel');
  cast('commanddead');
  cast('halving');
  cast('masshold');
  assert.equal(e.team, 'undead');
  assert.equal(e.hp, e.hpMax);
  assert.deepEqual(e.fx.map(f => f.id), ['armor']);
  gate.off = true;
  cast('dispel');
  cast('halving');
  cast('masshold');
  assert.ok(e.hp < e.hpMax);
  assert.deepEqual(e.fx.map(f => f.id), ['hold']);
}
function summons() {
  reset();
  wall();
  p.z = 2.1;
  cast('firespirit');
  const ally = G.ents.find(e => e.team === 'summon');
  assert.ok(ally && ally.z < 2.6 && !G.cell.col.blocksBlow(p, ally), 'summoned behind the gate');
}
function arrow(ammo = 'arrow_iron', afterRelease) {
  const e = foe(8, 'wraith');
  G.lockOn = e;
  C.shoot(p, 1, ammo);
  afterRelease?.(C.shots[0]);
  for (let i = 0; i < 20 && C.shots.length; i++) C.updateShots(1 / 60);
  assert.equal(C.shots.length, 0);
  return e;
}
function bows() {
  reset();
  G.detected = false;
  const plain = arrow('arrow_iron', s => { s.y = 1.55; s.vy = 0; });
  assert.equal(plain.hp, plain.hpMax);
  assert.equal(marks, 0);
  assert.equal(S.stats.headshots ?? 0, 0);
  assert.equal(S.skills.sneak.xp, 0);
  reset();
  assert.ok(arrow('arrow_silver').hp < 200);
  reset();
  R.addItem('w_bow_silver', 1);
  R.equip('w_bow_silver', true);
  assert.ok(arrow('arrow_iron', () => R.equip('w_bow_iron', true)).hp < 200);
  assert.equal(marks, 1);
  reset();
  R.addItem('r_flame', 1);
  R.cutRune('r_flame', 'weapon');
  const burned = arrow('arrow_iron', () => { S.runed = {}; });
  assert.ok(burned.hp < 200 && burned.fx.some(f => f.id === 'burn'));
  reset();
  X.runeCut('blood');
  R.addItem('wicklamp_lit', 1);
  assert.ok(magic.enchant('w_bow_iron', 'runeLeech', 'wicklamp_lit'));
  assert.ok(arrow().hp < 200 && p.hp > 60, 'enchanted bow should drain health');
  reset();
  G.input.atk = true;
  C.playerCombat(.1);
  const baseDraw = p.aim;
  p.aim = 0;
  R.addItem('r_wind', 1);
  R.cutRune('r_wind', 'weapon');
  C.playerCombat(.1);
  assert.ok(p.aim > baseDraw, 'wind should shorten the draw');
}
function volley({trained = true, st = 30, age = .1, rear = false, bolt = false} = {}) {
  reset();
  S.eq.weapon = 'w_dagger_iron';
  S.skills.block.v = 75;
  S.perks = trained ? ['block_p1', 'block_p2', 'block_p3'] : [];
  G.input.alt = true;
  p.st = st;
  C.playerCombat(1 / 60);
  p.blockT = age;
  const e = foe(8, 'skelarcher');
  if (bolt) C.bolt(e, SPELLS.spark, p);
  else C.shoot(e, .8, 'arrow_iron', p);
  const s = C.shots[0];
  // The archer is still in front. Only the direction of arrival changes.
  Object.assign(s, {x: 0, y: 1, z: rear ? -1 : 1, vx: 0, vy: 0, vz: rear ? 30 : -30});
  C.updateShots(1 / 60);
  return {returned: s.owner === p, harm: 60 - p.hp, stun: e.stun || 0};
}
function parry() {
  assert.deepEqual(volley(), {returned: true, harm: 0, stun: 0});
  for (const opts of [{trained:false}, {st:0}, {rear:true}, {bolt:true}, {age:.31}]) {
    const result = volley(opts);
    assert.ok(!result.returned && result.harm > 0 && !result.stun, JSON.stringify(opts));
  }
  reset();
  const caster = foe(9, 'wraith');
  C.bolt(caster, SPELLS.spark, p);
  const s = C.shots[0];
  Object.assign(s, {x: 0, y: 1, z: 5, vx: 0, vy: 0, vz: -20});
  cast('gust');
  assert.ok(s.owner === p && s.vz === 20, 'Gust still returns incoming spells');
}
function frostPursuit() {
  reset();
  const singer=foe(1.25,'siren');
  Object.assign(singer, {delveStep:true, cd:2, stun:0, home:{x:0,z:1.25,r:3}});
  Object.assign(singer.ai,{scan:3,tgt:p,alertT:3});
  for(let i=0;i<25;i++) C.updateAI(singer,.05);
  assert.ok(singer.z>2 && singer.z<2.8, 'a caster must leave time for the sword to catch up');
  singer.cd=0;
  C.updateAI(singer,.05);
  assert.equal(singer.act.name,'cast');
  assert.equal(singer.ai.backTime,0);
}
frostPursuit();
function badTrajectory() {
  reset();
  const e = foe(70);
  C.bolt(p, SPELLS.spark);
  C.shots[0].vx = NaN;
  C.updateShots(.05);
  assert.equal(C.shots.length, 0);
  assert.equal(e.hp, 200, 'invalid camera input must never strike an unrelated enemy');
}
badTrajectory();
sight();
summons();
bows();
parry();
console.log(JSON.stringify({shortRetreat:true, badTrajectory:true, cover:true, silver:true, runes:true, arrowParry:true, gust:true}));
process.exit(0);
