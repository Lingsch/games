// The three endings are staged. Exercise actual quest, trade goods, clock,
// board, well and slot logic in a small world. t468 uses the earned shut route.
import './scene-fixture.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const {S,G,X}=await import('../wayfarer/js/core.js');
const R=await import('../wayfarer/js/rules.js');
const {Q}=await import('../wayfarer/js/quests.js');
for (const key of ['west','westwar','westlife']) await import('../wayfarer/js/'+key+'.js');
delete X.sfx;
X.toast=()=>{};
const town={x:-880,z:-60}, board={kind:'board',x:-874,z:-65}, well={id:'dustpump',x:-680,z:120};
const wreck={id:'starwreck',x:-1598,z:84};
G.cell=G.cells.vale={id:'vale',outdoor:true,objs:[board,well,wreck],spots:{ironwater:town,dustwell:well,crater:wreck}};
const job=()=>X.boardItems().find(b=>b.title==='Water for the Dry Road');
const phase=()=>Q.st('wl_water');
const reach=o=>{G.player.x=o.x; G.player.z=o.z};
function setup(ending){
  R.newGame({people:'human',calling:'sellsword'});
  G.player={x:0,z:0,yaw:0,hp:S.hp,mp:S.mp,st:S.st,fx:[]};
  G.ents=[]; G.combatT=0; G.threat=null;
  reach(board);S.world.heartEnd=ending;S.track='none';
  assert.equal(job(),undefined);
  S.quests.west13={st:100};
  const old=job();reach(town);assert.equal(job(),undefined);
  old.take();assert.equal(phase(),0);
  reach(board);job().take();assert.equal(S.track,'none');
}
function reload(){assert.ok(R.save());assert.ok(R.load());}
for (const ending of ['take','shut','call']) test(ending+' changes the work at the well, not the payment',()=>{
  setup(ending);
  const before=S.gold;
  const stage={take:20,shut:10,call:30}[ending];
  assert.equal(phase(),stage);
  reload();
  const target=Q.QD.wl_water.mark(phase());
  assert.equal(target.x,(ending==='shut'?wreck:well).x);
  if(ending==='call'){
    const a=X.westWarTest.AMB.find(a=>a.q==='wl_water');
    assert.equal(a.night,true);assert.equal(a.roster.length,3);
    // Drive the real ambush completion code from three saved defeats.
    S.quests.wl_water.down=[true,true,true];
    reload();X.westWarTest.ambTick();
  } else {
    if(ending==='take'){
      R.addItem('g_iron',1);X.reachPump(well);
      assert.equal(phase(),20);assert.equal(R.itemCount('g_iron'),1);R.addItem('g_iron',1);
    } else {
      reach(wreck);assert.ok(X.starWreck());assert.equal(phase(),20);
      assert.equal(X.reachSalvage(),false);reload();
    }
    reach(well);assert.equal(X.pumpVerb(),'Repair the pump');
    assert.ok(X.reachPump(well));assert.equal(R.itemCount('g_iron'),0);
  }
  assert.equal(phase(),40);reach(board);
  const stale=job();reload();stale.take();assert.equal(S.gold,before);
  const row=job();row.take();row.take();assert.equal(S.gold,before+120);
  reload();assert.equal(phase(),100);assert.equal(job(),undefined);
  reach(well);G.player.hp=20;G.combatT=3;
  assert.equal(X.reachPump(well),false);G.combatT=0;
  assert.ok(X.reachPump(well));assert.equal(G.player.hp,R.maxHp());
  reload();G.player.hp=20;assert.equal(X.reachPump(well),false);
  S.clock+=1440;assert.ok(X.reachPump(well));
});
test('the Lost Wagon remembers the four scorpions separately from faction jobs',()=>{
  setup('shut');
  const a=X.westWarTest.AMB.find(a=>a.q==='wl_hix');
  assert.equal(a.roster.length,4);assert.equal(a.roster[3].name,'Old Stinger');
  S.quests.wl_hix={st:10,down:[true,true,true]};
  reload();X.westWarTest.ambTick();assert.equal(Q.st('wl_hix'),10);
  S.quests.wl_hix.down.push(true);
  reload();X.westWarTest.ambTick();assert.equal(Q.st('wl_hix'),20);
  assert.equal(phase(),10);
});
