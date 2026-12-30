// node wayfarer-dev/t474_temples.mjs
// Stage locations, inventory and kills. Use actual scene geometry, hostility,
// quest actions, save slots, time skips and the live actor lifecycle.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import './scene-fixture.mjs';

const root='../wayfarer/js/';
const {S,G,X,emit}=await import(root+'core.js');
const Gm=await import(root+'game.js');
const C=await import(root+'combat.js');
const R=await import(root+'rules.js');
const {Q}=await import(root+'quests.js');
const {close}=await import(root+'ui.js');
await import(root+'south.js');
const {set,st,flag,setFlag}=Q, {pitTick,raidTick,SW}=X.southTest;
X.hud=()=>{};
X.toast=()=>{};
delete X.sfx;
// No need to rebuild distant townspeople for every slot switch.
const original=X.whereOver;
X.whereOver=(n,h)=>['tahla','ixmel','teo','kaya'].includes(n.id)?original?.(n,h):{gone:true};
Gm.initWorld(document.createElement('canvas'));
const at=k=>G.cells.vale.spots[k];
const enter=k=>Gm.enterCell('vale',{...at(k),yaw:0});
const topic=(key,label)=>X.topics(key).find(t=>t.q===label);
const kill=e=>C.kill(e,G.player);
const active=id=>G.ents.filter(e=>e.southFight===id && !e.dead && !e.gone && !e.raised);
const wave=id=>active(id).forEach(kill);
const snapshot=()=>JSON.parse(localStorage.getItem(R.KEY));
function fresh(where,slot=0) {
  R.useSlot(slot);
  R.newGame({name:'Temple test',people:'human',calling:'sellsword',look:{female:true}});
  S.seed=100042;
  S.pos={...at(where),yaw:0};
  Gm.startGame();
}
function reload(slot=0){
  R.useSlot(slot);
  assert.ok(R.load());
  Gm.startGame();
  X.questTick(2);
}
function check(id,kind,n) {
  const actors=active(id);
  assert.equal(actors.length,n);
  for(const e of actors){
    assert.equal(e.mk,kind);
    assert.ok(C.hostile(e,G.player) && e.ai.tgt===G.player);
    assert.ok(Number.isFinite(e.y));
    const pos={x:e.x,z:e.z};
    G.cell.col.resolve(pos,e.r);
    assert.ok(Math.hypot(e.x-pos.x,e.z-pos.z)<.01,'fighter inside scenery');
    for(const a of actors) if(e!==a) assert.ok(Math.hypot(e.x-a.x,e.z-a.z)>2,'stacked actors');
    for(const a of G.ents) if(a.t==='npc') assert.ok(!C.hostile(e,a),'attacking bystander '+a.key);
  }
  const pin=X.southEnemy(id);
  assert.ok(actors.some(e=>e.x===pin.x && e.z===pin.z && e.name===pin.text));
  return actors;
}

test('three pit rounds, interrupted victories and a return after the temples',()=>{
  fresh('stockpit');
  set('south1',10); set('south2',20); S.track='south1';
  X.captured();
  assert.equal(st('south1'),100);
  assert.equal(snapshot().world.south.pit,0);
  pitTick(); const [victim]=check('south2','jaguar',2);
  kill(victim); emit('kill',victim,true);
  assert.ok(R.save()); reload();
  check('south2','jaguar',1); wave('south2');
  assert.equal(snapshot().world.south.pit,1);
  check('south2','jaguar',3); wave('south2');
  assert.equal(snapshot().world.south.pit,2);
  reload(); check('south2','thornsister',2); wave('south2');
  reload(); assert.ok(flag('southSworn'));
  assert.equal(st('south2'),100); assert.equal(st('south3'),10);
  assert.equal(active('south2').length,0);
  // A veiled traveller can be caught after choosing a temple.
  fresh('stockpit'); set('south1',100); set('south2',20);
  set('south3',100); set('south4',100); set('south6',10);
  SW().pit=2; S.track='south6';
  assert.ok(R.save()); reload();
  check('south2','thornsister',2); wave('south2');
  assert.deepEqual([st('south3'),st('south4'),st('south6'),S.track],[100,100,10,'south6']);
});

test('the altar requires an interaction, retains kills and restores a lost promised seed once',()=>{
  fresh('apes'); set('south3',10);
  topic('tahla','You are the Mother-of-Moons').then();
  assert.ok(flag('metTahla')); assert.equal(st('south3'),10);
  X.sunTemple(); close(); assert.ok(!flag('metIxmel')); assert.equal(st('south3'),10);
  topic('ixmel','You rule here?').then();
  assert.equal(st('south4'),10);
  X.questTick(2);
  assert.equal(active('south4').length,0);
  X.heartSeed(); X.heartSeed();
  const [gone,victim]=check('south4','jungleape',3);
  kill(victim); Gm.removeEnt(gone); X.questTick(2);
  check('south4','jungleape',2); emit('kill',gone,true);
  assert.ok(R.save()); reload(); check('south4','jungleape',2);
  wave('south4'); check('south4','apeking',1);
  enter('stockpit'); assert.equal(X.southTest.apes(),null);
  enter('apes'); X.questTick(2); check('south4','apeking',1);
  wave('south4'); reload(); assert.ok(SW().apesDone);
  assert.equal(R.itemCount('x_heartseed'),0);
  X.heartSeed(); X.heartSeed(); assert.equal(R.itemCount('x_heartseed'),1);
  const [keep,promise]=topic('tahla','The Heart-Seed').opts;
  promise.then(); keep.then();
  assert.equal(st('south4'),20); assert.equal(st('south5'),100);
  assert.ok(R.removeItem('x_heartseed',1));
  assert.ok(R.save()); reload(); assert.equal(X.southTask('ixmel'),null);
  X.heartSeed(); X.heartSeed();
  assert.equal(R.itemCount('x_heartseed'),1);
  assert.equal(X.southTask('tahla'),null);
  const gold=S.gold, turn=topic('ixmel','The Heart-Seed');
  turn.then(); turn.then(); X.heartSeed();
  assert.equal(R.itemCount('x_heartseed'),0);
  assert.equal(st('south6'),10); assert.equal(S.gold,gold+250);
});

for(const route of ['sun','moon','turn']) test(route+' raid holds its side past dawn and pays once',()=>{
  fresh('moontemple');
  const sun=route==='sun', leader=sun?'ixmel':'tahla', mk=sun?'moonguard':'thornsister';
  set('south4',20); set('south5',10); Q.give('x_heartseed');
  const start=S.gold;
  if(route==='moon') topic('tahla','The Heart-Seed').opts[0].then();
  else topic('ixmel','The Heart-Seed').then();
  assert.equal(R.itemCount('x_heartseed'),0);
  assert.equal(S.gold,start+(route==='moon'?0:250));
  S.track='south6'; X.godTablet(); close();
  assert.equal(st('south7'),10); assert.equal(st('south8'),0);
  assert.ok(!topic('tahla',"The god's name"));
  for(const hour of [4.5,19.999]) {
    S.clock=hour*60; raidTick();
    assert.equal(active('south7').length,0);
  }
  const change=topic('ixmel','I have changed my mind');
  if(route==='turn') change.then();
  S.clock=20*60; raidTick();
  assert.equal(S.quests.south7.side,sun?'sun':'moon');
  change?.then(); assert.equal(!!flag('turnedSun'),route==='turn');
  assert.equal(X.southTask('ixmel'),null);
  const [a,b]=check('south7',mk,3);
  kill(a); a.raised=true; a.dead=false; a.team='summon';
  raidTick(); assert.equal(active('south7').length,2);
  kill(b);
  // Fast-forward removes actors before the next tick, just as resting does.
  Gm.passTime(9,false); raidTick(); check('south7',mk,1);
  reload(); check('south7',mk,1); wave('south7');
  const captain=check('south7',mk,2).find(e=>e.name===(sun?'Moon-Captain Ilua':'Thorn-Mother Cazi'));
  assert.equal(captain.hpMax,2*captain.def.hp);
  kill(captain); enter('apes'); enter('moontemple'); raidTick();
  const survivor=check('south7',mk,1)[0];
  assert.equal(survivor.hpMax,survivor.def.hp);
  kill(survivor); reload();
  assert.equal(st('south7'),20); assert.equal(SW().raid,sun?'fell':'held');
  assert.equal(active('south7').length,0);
  assert.equal(X.southReport('tahla','name'),null);
  const gold=S.gold, report=topic(leader,sun?'The Moon Temple is yours':'The Thorn Sisters are gone');
  report.then(); report.then(); reload();
  assert.equal(st('south7'),100); assert.equal(st('south8'),10); assert.equal(S.track,'south8');
  assert.equal(S.gold,gold+(sun?300:0));
  const name=topic('tahla',"The god's name");
  name.then(); name.then(); reload();
  assert.equal(st('south9'),10); assert.equal(S.track,'south9');
  assert.equal(S.world.thread.south,1);
});

test('stale actors, slot switches and the regional fall cannot credit victories',()=>{
  fresh('moontemple'); set('south7',10); S.clock=21*60; raidTick();
  const [lost,stale]=check('south7','thornsister',3);
  kill(lost); assert.ok(R.save());
  fresh('moontemple',1); set('south7',10); SW().seed='sun'; S.clock=21*60; raidTick();
  stale.dead=true; emit('kill',stale,true);
  check('south7','moonguard',3);
  assert.ok(R.save()); reload(); check('south7','thornsister',2);
  G.player.x+=160; raidTick(); assert.equal(active('south7').length,0);
  G.player.x-=160; raidTick(); check('south7','thornsister',2);
  setFlag('godWoke'); wave('south7'); raidTick();
  assert.equal(active('south7').length,0);
  assert.equal(st('south7'),10); assert.equal(X.southTask('tahla'),null);
  set('south4',20); set('south6',10);
  X.heartSeed(); X.godTablet();
  assert.equal(R.itemCount('x_heartseed'),0); assert.equal(st('south6'),10);
});

test('a player standing in an entry lane gets room for the first swing',()=>{
  fresh('moontemple'); set('south7',10); S.clock=20*60;
  G.player.x-=12; G.player.z+=3;
  raidTick();
  for(const e of check('south7','thornsister',3)) {
    assert.ok(Math.hypot(e.x-G.player.x,e.z-G.player.z)>3);
  }
});

test('old simultaneous chapters require the raid, older Throne progress stays open',()=>{
  fresh('moontemple'); set('south7',10); set('south8',10);
  assert.ok(!topic('tahla',"The god's name"));
  set('south8',100); set('south9',10); S.clock=21*60;
  raidTick(); assert.equal(st('south7'),99);
  assert.equal(active('south7').length,0); assert.equal(st('south9'),10);
  fresh('moontemple'); set('south7',20); set('south8',100); set('south9',100);
  SW().raid='fell'; const gold=S.gold;
  X.southReport('ixmel','raid'); X.southReport('ixmel','raid');
  assert.equal(S.gold,gold+300); assert.equal(st('south8'),100); assert.equal(st('south9'),100);
});

test('messages in place of both missing leaders can carry the story to the Throne',()=>{
  fresh('moontemple'); S.npc.ixmel={dead:1}; S.npc.tahla={dead:1};
  set('south3',10); X.sunTemple(); assert.notEqual(G.menu,'sun');
  assert.ok(X.southReport('ixmel','meet')); assert.ok(X.southReport('tahla','meet'));
  assert.equal(st('south4'),10);
  SW().apesDone=1; X.heartSeed();
  assert.ok(X.southReport('ixmel','seed'));
  X.godTablet(); close();
  assert.ok(X.southReport('ixmel','turn'));
  S.clock=21*60; raidTick(); wave('south7'); wave('south7');
  assert.ok(X.southReport('tahla','raid'));
  assert.equal(X.southReport('tahla','raid'),null);
  assert.ok(X.southReport('tahla','name'));
  assert.equal(st('south9'),10);
});
