import assert from 'node:assert/strict';
import './scene-fixture.mjs';

const { S, G, X } = await import('../wayfarer/js/core.js');
const game = await import('../wayfarer/js/game.js');
const rules = await import('../wayfarer/js/rules.js');
const combat = await import('../wayfarer/js/combat.js');
const { CGrid } = await import('../wayfarer/js/world.js');
const { SPELLS } = await import('../wayfarer/js/data.js');

X.toast = () => {};
X.hud = () => {};
game.initWorld(document.createElement('canvas'));
rules.newGame({ name: 'Elin', people: 'human', calling: 'sellsword', look: { seed: 'face1' } });
game.startGame();

// Exercise the combat handlers on a flat lane with staged combatants and cover.
const p = G.player;
function reset() {
  for (const e of [...G.ents]) if (e !== p) game.removeEnt(e);
  for (const s of combat.shots) if (s.mesh) s.mesh.removeFromParent();
  combat.shots.length = 0;
  G.lockOn = null;
  G.input = { mx: 0, my: 0, camDX: 0, camDY: 0 };
  G.camYaw = Math.PI;
  Object.assign(G.cell, { col: new CGrid(), hgt: () => 0, outdoor: false, pots: [] });
  Object.assign(p, { x: 0, z: 0, yaw: 0, y: 0, grounded: true, mp: rules.maxMp(), act: null,
    combo: 0, comboT: 0, readyT: 0, buf: 0, st: rules.maxSt() });
}
function castGust() {
  combat.castSpell('gust');
  assert.ok(p.act?.cast);
  for (let i = 0; i < 24; i++) combat.playerCombat(1/60);
}
function testVolley() {
  reset();
  const foe = game.spawnMob('banditbow', 0, 10, { seed: 7 });
  const ally = game.spawnMob('banditbow', 1, 11, { team: 'summon', seed: 8 });
  G.lockOn = foe;
  const shot = (owner, x, z, vx, vz, arrow = false) => {
    if (arrow) combat.shoot(owner, .8, 'arrow_iron', p);
    else combat.bolt(owner, SPELLS.spark, p);
    const current = combat.shots.at(-1);
    Object.assign(current, { x, z, y: 1, vx, vz });
    return current;
  };
  // One gust amidst crossing arrows and sparks. A narrow door covers only the right lane.
  G.cell.col.add({ x: 1.5, z: 2, hw: .35, hd: .05, yaw: 0 });
  const volley = {
    bolt: shot(foe, 0, 5, 0, -20),
    arrow: shot(foe, -2, 4, 5, -10, true),
    rear: shot(foe, 0, -3, 0, 20),
    flank: shot(foe, -4, 0, 20, 0),
    covered: shot(foe, 3, 4, -15, -20),
    friendly: shot(ally, 0, 4, 0, -20),
    departing: shot(foe, 0, 4, 0, 20),
    distant: shot(foe, 0, 8, 0, -20),
    spent: shot(foe, 0, 4, 0, -20),
  };
  volley.spent.life = 0;
  const before = Object.values(volley).map(s => [s.vx, s.vz, s.owner]);
  castGust();
  const returned = Object.keys(volley).filter(k => volley[k].owner === p);
  assert.deepEqual(returned, ['bolt','arrow']);
  Object.values(volley).forEach((s,i) => {
    const [vx,vz,owner] = before[i];
    if (s.owner === p) assert.deepEqual([s.vx,s.vz], [-vx,-vz]);
    else assert.deepEqual([s.vx,s.vz,s.owner === owner], [vx,vz,true]);
  });
}

function testSwing(bystanderOnly) {
  reset();
  const neighbor = game.spawnNPC('maren', { x:.25, z:1.5, yaw: Math.PI });
  const target = bystanderOnly ? null : game.spawnMob('bandit', 0, 1.9, { seed: 42 });
  G.lockOn = target;
  G.input.atkDown = G.input.atk = true;
  combat.playerCombat(1/60);
  G.input.atkDown = G.input.atk = false;
  if (target) {
    assert.equal(p.act.foe === target, true);
    target.z = 6;
  }
  for (let i = 0; i < 26; i++) combat.playerCombat(1/60);
  assert.equal(neighbor.hp < neighbor.hpMax, bystanderOnly);
  assert.equal(Boolean(S.npc.maren?.hostile), bystanderOnly);
}
// A summoned Listener gets the same short retreat as a placed one in a
// dungeon. A summoner without that restriction keeps the usual behaviour.
function testListener(limited) {
  reset();
  const boss = game.spawnMob('cranelistener', 0, 8, { seed: 41 });
  boss.delveStep = limited;
  boss.hostilePC = true;
  Object.assign(boss.ai, { tgt: p, alertT: 12, sumT: 0 });
  combat.updateAI(boss, .05);
  const listeners = G.ents.filter(e => e.owner === boss && e.mk === 'listener');
  assert.equal(listeners.length, 2);
  for (const m of listeners) {
    assert.equal(!!m.delveStep, limited);
    Object.assign(m, { x: 0, y: 0, z: 3, cd: 1, vx: 0, vz: 0 });
    Object.assign(m.ai, { tgt: p, alertT: 12, backTime: .55 });
    combat.updateAI(m, .05);
    assert.equal(m.z > 3, !limited);
  }
}
testListener(false);
testListener(true);
testVolley();
testSwing(false);
testSwing(true);
console.log(JSON.stringify({listenerRetreat: true, projectiles: 9, lockedMiss: true, directAttack: true}));
process.exit(0);
