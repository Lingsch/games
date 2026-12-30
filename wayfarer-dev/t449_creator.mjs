// Node scene smoke. Requires ImageMagick's identify and convert, and the
// repository's art/people assets. No browser rendering or external saves.
import assert from 'node:assert/strict';
import {create,byId,click,current} from './creator-fixture.mjs';
// For the linked run, choose the same calling and seed as the opening test.
const linked=process.argv.includes('--export');
const calling=linked?'sellsword':'longwatch', seed=linked?100042:357142;
const { G, S, X } = await import('../wayfarer/js/core.js');
const Gm = await import('../wayfarer/js/game.js');
const R = await import('../wayfarer/js/rules.js');
const screens = await import('../wayfarer/js/screens.js');
const { loadFolk, folkReady } = await import('../wayfarer/js/folk.js');
for (const module of ['quests','delve','tut','guide','far','farmap','character','again']) {
  await import('../wayfarer/js/'+module+'.js');
}
X.toast = X.hud = () => {};
delete X.sfx;
Gm.initWorld(create('canvas'));
G.touch = true;
await loadFolk();
assert.ok(folkReady(),String(window.wfArtErrors));
screens.title();
click('neu');
assert.ok(G.creator && G.player.model.folk);
const kin=process.argv.includes('--human')?'human':'varr';
click('kin',kin);
click('people','human');
click('next');
click('sex',linked?'1':'0');
click('ready','3');
click('next');
click('set',calling);
click('next');
assert.match(current.markup(),/>Begin<\/button>/);
assert.match(current.markup(),/id="crSeed"/);
byId('crName').value = '  Rowan ';
byId('crSeed').value = String(seed);
assert.ok(!R.hasSave());
click('next');
assert.equal(G.creator,false);
assert.equal(G.menu,'tut');
const born = JSON.parse(localStorage.getItem(R.KEY));
assert.deepEqual([born.name,born.seed,born.people,born.look.folk.kin,born.calling],['Rowan',seed,'human',kin,calling]);
assert.equal(born.look.female,linked);
assert.equal(born.world.flags.tutPending,1);
click('go');
assert.equal(G.cell.dvOf,'toll');
assert.equal(S.world.flags.tutOn,1);
const inside = JSON.parse(localStorage.getItem(R.KEY));
assert.equal(inside.cell,G.cell.id);
assert.equal(inside.world.flags.tutPending,undefined);
assert.equal(R.slotInfo(1),null);
assert.equal(R.slotInfo(2),null);
if(linked){
  process.stdout.write('CREATOR_SAVE '+JSON.stringify(inside)+'\n',()=>process.exit(0));
}else{
  console.log(JSON.stringify({name:born.name,calling:born.calling,creator:true,tutorial:inside.cell}));
  process.exit(0);
}
