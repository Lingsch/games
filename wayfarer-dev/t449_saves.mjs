import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import './scene-fixture.mjs';

// Synthetic saves only. Repeat the legacy dungeon tests without carrying the
// current map, loaded doors or module globals into the Far Lands restore.
const { S, G, X } = await import('../wayfarer/js/core.js');
const R = await import('../wayfarer/js/rules.js');
const Gm = await import('../wayfarer/js/game.js');
for (const name of ['quests','grades','magic','seadungeons','delve','far','farland','fardeep','farbeasts','deeps']) {
  await import('../wayfarer/js/' + name + '.js');
}
X.toast = X.hud = () => {};
delete X.sfx;
Gm.initWorld(document.createElement('canvas'));
G.titleCam = false;
const raw = () => localStorage.getItem(R.KEY);
const replace = data => localStorage.setItem(R.KEY, JSON.stringify(data));
const save = () => { assert.ok(R.save()); return JSON.parse(raw()); };
const resume = () => { assert.ok(R.load()); Gm.startGame(); };
const useDelves = enabled => { S.opts.noDelve = !enabled; R.keepOpts(); };
const newJourney = (slot,name) => {
  R.useSlot(slot);
  assert.equal(R.hasSave(),false);
  assert.equal(R.load(),false);
  G.player = null;
  R.newGame({name,people:'human',calling:'sellsword',look:{seed:'face1'}});
  S.seed = 357142;
  Gm.startGame();
};
const verifyPack = saved => {
  for (const k of ['name','gold','inv','eq','spells','hot','quests','seed','lvl','hp','mp','st']) {
    assert.deepEqual(S[k],saved[k],k);
  }
};
const verifyExit = (land,back) => {
  const exit = G.cell.objs.find(o => o.kind === 'door' && o.to === land);
  assert.deepEqual([exit?.at?.x,exit?.at?.z],[back.x,back.z]);
  return exit;
};

if (process.argv[2] === '--far') {
  const saved = JSON.parse(readFileSync(0,'utf8'));
  const {world:{far:{cur}},pos:{out}} = saved;
  assert.ok(out && cur);
  delete saved.world.dvIn;
  replace(saved);
  assert.ok(R.load());
  useDelves(true);
  resume();
  assert.equal(G.cell.id,saved.cell);
  assert.equal(S.opts.noDelve,false);
  verifyPack(saved);
  G.focus = {ob:verifyExit(cur,out)};
  Gm.interact();
  assert.deepEqual([G.cell.id,G.player.x,G.player.z],[cur,out.x,out.z]);
  process.exit(0);
}

// Slot one is a clean, current-version journey. Guard its bytes throughout.
newJourney(0,'Avery');
assert.equal(S.gold,30);
assert.equal(G.cell.id,'vale');
const clean = save(), untouched = raw();
assert.equal(clean.v,R.SAVE_V);
assert.equal(R.slotInfo(0).old,false);
S.gold = 0;
S.inv.length = 0;
resume();
verifyPack(clean);

// Slot two tests continued play when the device's dungeon setting changes.
newJourney(1,'Muir');
S.world.flags.tutDone = 1;
S.quests.first = {st:100};
const back = {x:2,z:62,yaw:Math.PI};
useDelves(false);
Gm.enterCell('mines',{back});
assert.equal(G.cell.id,'mines');
const direct = save();
useDelves(true);
resume();
assert.equal(G.cell.id,'mines');
assert.deepEqual(G.cell.backTo,back);
assert.deepEqual([G.player.x,G.player.z,G.player.yaw],[direct.pos.x,direct.pos.z,direct.pos.yaw]);
assert.ok(!S.world.delved?.mines && !S.opts.noDelve);
verifyPack(direct);
Gm.enterCell('vale',back);
Gm.enterCell('mines',{back});
assert.equal(G.cell.id,'mines_d1');
for (const o of G.cell.objs.filter(o => o.name === 'A Cold Brazier')) o.act();
const gate = G.cell.dv.gates.find(g => g.open);
assert.ok(gate);
const floor = save();
const verifyGate = () => {
  assert.equal(G.cell.id,'mines_d1');
  assert.ok(G.cell.dv.gates.some(g => g.k === gate.k && g.open && g.col.off));
};
useDelves(false);
resume();
assert.equal(S.opts.noDelve,true);
verifyGate();
const keeper = raw();

// Slot three first holds an incompatible version, then an older v2 layout.
R.useSlot(2);
replace({...floor,name:'Unsupported',v:1});
const old = raw(), live = S;
assert.equal(R.slotInfo(2).old,true);
assert.equal(R.load(),false);
assert.equal(S,live);
assert.equal(raw(),old);
const legacy = structuredClone(floor);
legacy.name = 'Arden';
legacy.skills.hafted = {v:44,xp:2};
legacy.skills.elem = {v:28,xp:3};
for (const k of ['axe','mace','blast','touch','shaping']) delete legacy.skills[k];
legacy.maj = ['hafted','elem','sword'];
delete legacy.world.drops;
delete legacy.runed;
delete legacy.attr;
delete legacy.world.dv.mines_d1.b;
delete legacy.world.dv.mines_d1.s;
replace(legacy);
const verifyUpgrade = () => {
  verifyPack(legacy);
  assert.deepEqual(S.maj,['mace','blast','sword']);
  for (const k of ['axe','mace']) assert.deepEqual(S.skills[k],legacy.skills.hafted);
  for (const k of ['blast','touch','shaping']) assert.deepEqual(S.skills[k],legacy.skills.elem);
  assert.notEqual(S.skills.axe,S.skills.mace);
  assert.ok(S.attr && S.runed && Array.isArray(S.world.drops));
  assert.ok(S.world.dv.mines_d1.b && S.world.dv.mines_d1.s);
  verifyGate();
};
resume();
verifyUpgrade();
save();
resume();
verifyUpgrade();
useDelves(true);
const stair = G.cell.objs.find(o => o.deep && o.to === 'mines');
assert.ok(stair);
Gm.enterCell(stair.to,{back:stair.back});
assert.equal(G.cell.id,'mines');
assert.equal(S.world.delved.mines,1);
save();
resume();
Gm.enterCell('vale',stair.back);
Gm.enterCell(stair.to,{back:stair.back});
assert.equal(G.cell.id,'mines');

const land = X.farLand(1,0);
Gm.enterCell(land.id,{x:0,z:10,yaw:Math.PI});
X.farLandTest.FS().cur = land.id;
const door = G.cell.objs.find(o => o.hole && o.back);
assert.ok(door);
useDelves(false);
Gm.enterCell(door.to,{back:door.back});
assert.equal(G.cell.id,door.to);
verifyExit(land.id,door.back);
const far = save();
assert.equal(localStorage.getItem(R.SLOTS[0]),untouched);
assert.equal(localStorage.getItem(R.SLOTS[1]),keeper);
const child = spawnSync(process.execPath,[process.argv[1],'--far'],{input:JSON.stringify(far),encoding:'utf8'});
assert.equal(child.status,0,child.stderr || child.error?.message);
console.log(JSON.stringify({slots:3,clean:true,refusedV1:true,upgradedV2:true,gate:gate.k,shortcut:true,farExit:land.id}));
process.exit(0);
