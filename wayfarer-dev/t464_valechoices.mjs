// Logic fixtures. Stage the final quest states and calendar directly. The
// actual line endings, Vale fall, population, deadline and save code run.
// t458_fall covers a continuous escape without the staged quest states.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import './scene-fixture.mjs';
const root='../wayfarer/js/';
const {S,G,X,on,emit,dayOf}=await import(root+'core.js');
const R=await import(root+'rules.js');
const {Q}=await import(root+'quests.js');
const {SPAWNS}=await import(root+'people.js');
const {close}=await import(root+'ui.js');
const {Group}=await import(root+'three.js');
const {CGrid}=await import(root+'world.js');
const {BUILDINGS}=await import(root+'places.js');
for(const m of ['saltplaces','seadungeons','saltstory','saltwar','saltend','west','westwar','since'])await import(root+m+'.js');
// Exclude combat, environment and ordinary dialogue updates.
X.questTick=undefined;
const {FALL,daysLeft}=await import(root+'lands.js');
for(const m of ['south','east','choir','lines','vfall'])await import(root+m+'.js');
X.toast=()=>{};
delete X.sfx;
G.cells.vale={id:'vale',spots:{salt:{}},objs:[],group:new Group(),hgt:()=>0,col:new CGrid(),emit:[]};
const dirs=Object.keys(FALL);
const routes={choir:'north',folly:'west',harron:'east',river:'south'};
const lines=Object.keys(routes);
const finals={choir:['graves','lamps','ned','bones'],folly:['folly','cellars','ledger','shore'],harron:['jam','notes','door','east1'],river:['bell','race','proof','flood']};
const fixDay=d=>{ S.clock=(d-1)*1440+600; assert.equal(dayOf(),d); };
const waveDays=[];
on('regionalDeadline',day=>waveDays.push(day));
function fresh(){
  R.newGame({name:'Vale test',people:'human',calling:'sellsword'});
  S.seed=100042;
  G.cell={id:'room',land:'north',objs:[]};
  G.player={x:0,z:-1050,y:0,yaw:0,fx:[],hp:100,st:100,mp:100};
  G.menu=null;
  S.quests.first={st:100,day:1};
  waveDays.length=0;
  emit('enter',G.cell.id);
}
function tick(d,dt=3){
  fixDay(d);
  X.questTick(dt);
  if(G.menu==='vfall') close();
}
function reload(){
  assert.ok(R.save());
  assert.ok(R.load());
  emit('enter',G.cell.id);
}
function complete(line,d,dt){
  fixDay(d);
  if(line==='choir') Q.setFlag('bonesEnd','broken');
  for(const q of finals[line])Q.set(q,100);
  tick(d,dt);
}
const vf=()=>S.world.vfall;
const done=()=>X.vfall.lines().filter(r=>r.ended).map(r=>r.k).sort();
const activeSpawns=()=>SPAWNS.filter(s=>/^(wr|mt|gw)\d+$/.test(s.id)).map(s=>s.id).sort();
const waveCount={north:0,west:6,east:3,south:6};
const protectedBy={choir:'west',folly:'east',harron:'south',river:'north'};
function secure(dir){
  if(dir==='west')Q.set('west12',100);
  else Q.setFlag({north:'gravelordDead',east:'eastDone',south:'southDone'}[dir]);
}
for(const line of lines)for(const d of [5,34]){
  const exit=routes[line], safe=protectedBy[line], due=d+7, wave=d+37;
  test(line+' on day '+d+' escapes '+exit+' and preserves '+safe,()=>{
    fresh();tick(1);complete(line,d);
    assert.equal(vf().due,due);
    const threat=X.vfall.doomed();
    assert.notEqual(threat,line);
    tick(due-1);reload();tick(due-1);
    assert.equal(vf().fall,undefined);
    tick(due);
    const f=structuredClone(vf().fall);
    assert.deepEqual([f.day,f.exitLine,f.exit,f.line,vf().regionalDue],[due,line,exit,threat,wave]);
    assert.ok(Object.keys(f.moved).length);
    for(const key of f.dead)assert.ok(S.npc[key].dead && !f.moved[key]);
    for(const [key,land] of Object.entries(f.moved)){
      assert.equal(S.world.moved[key].to,land);
      assert.ok(S.world.since[key].some(m=>m.id==='fall_'+threat));
    }
    const history=S.journal.map(j=>j.t);
    reload();tick(due+1);
    assert.deepEqual(vf().fall,f);
    assert.deepEqual(done(),[line],'the fall does not count as finishing another storyline');
    assert.deepEqual(S.journal.map(j=>j.t),history);
    secure(safe);
    for(const k of dirs)assert.equal(daysLeft(k),k===safe||k===exit?null:29);
    tick(wave-1);reload();tick(wave-1);
    assert.ok(!dirs.some(k=>Q.flag(FALL[k])));
    // A visit to another region on the deadline cannot restart or cancel it.
    G.cell.land=dirs.find(k=>k!==exit&&k!==safe);
    tick(wave);reload();tick(wave+1);
    assert.equal(vf().regionalWaveDay,wave);
    assert.deepEqual(waveDays,[wave]);
    for(const k of dirs)assert.equal(Q.flag(FALL[k]),k===safe||k===exit?undefined:wave);
    const groups=activeSpawns();
    assert.equal(groups.length,15-waveCount[exit]-waveCount[safe]);
    assert.equal(new Set(groups).size,groups.length);
    assert.deepEqual(vf().fall,f);
  });
}
for(const first of lines)for(const second of lines)if(first!==second){
  test(first+' then '+second+' keeps the original deadline',()=>{
    fresh();tick(1);complete(first,5);
    const forecast=X.vfall.doomed();
    tick(10);reload();complete(second,11);
    assert.equal(vf().due,12);
    tick(12);
    assert.equal(vf().fall.exit,routes[second]);
    assert.ok(![first,second].includes(vf().fall.line));
    if(forecast!==second)assert.equal(vf().fall.line,forecast);
    assert.deepEqual(vf().ends.map(e=>[e.line,e.day]),[[first,5],[second,11]]);
    tick(42);tick(43);
    for(const k of dirs)assert.equal(Q.flag(FALL[k]),k===routes[second]?undefined:42);
    assert.deepEqual(waveDays,[42]);
  });
}
for(const line of lines)test('immediate '+line+' completion after a normal frame',()=>{
  fresh();tick(5);
  complete(line,5,.016); // clock and quest updates may be less than 1.5 s apart
  assert.equal(vf().due,12);
  reload();tick(6);
  assert.deepEqual(vf().ends.map(e=>[e.line,e.day]),[[line,5]]);
});
test('no trigger, reload, sleep across the regional deadline',()=>{
  fresh();tick(1);tick(36);reload();tick(37);
  assert.deepEqual([vf().fall.day,vf().fall.line,vf().fall.exit,vf().regionalDue],[37,'harron','north',67]);
  tick(66);reload();tick(72);reload();tick(73);
  assert.deepEqual(waveDays,[67]);
  assert.deepEqual(done(),[]);
  assert.equal(S.world.choir.start,0);
  for(const q of Object.values(S.world.lines))assert.equal(q.start,0);
});
test('indoor deferral measures 30 days from the actual fall',()=>{
  fresh();tick(1);complete('harron',5);
  G.cell.land='vale';tick(12);
  assert.ok(!vf().fall);
  G.cell.land='east';tick(14);assert.equal(vf().regionalDue,44);
  tick(42);assert.equal(daysLeft('west'),2);tick(44);
  assert.deepEqual(waveDays,[44]);
});
test('old travel clocks never acquire a Vale deadline',()=>{
  fresh();delete S.world.fallOn;
  tick(1);complete('river',5);tick(38);
  assert.equal(vf()?.due,undefined);assert.equal(vf()?.fall,undefined);
  assert.deepEqual(waveDays,[]);
});
test('regional enemy groups follow the active save, including a clean slot',()=>{
  fresh();tick(1);complete('choir',5);tick(12);tick(42);tick(43);
  const enemies=activeSpawns();
  assert.equal(enemies.length,15);
  assert.ok(R.save());const lost=localStorage.getItem(R.KEY);
  fresh();assert.deepEqual(activeSpawns(),[]);
  localStorage.setItem(R.KEY,lost);
  assert.ok(R.load());emit('enter',G.cell.id);
  assert.deepEqual(activeSpawns(),enemies);
  emit('enter',G.cell.id);
  assert.deepEqual(activeSpawns(),enemies);
});
test('Saltmarrow monuments and Gullsend smoke belong to one save',()=>{
  const c=G.cells.vale;
  const b=BUILDINGS.gull_test={key:'gull_test',mesh:{visible:true},x:0,z:0,y:0,w:6,d:5};
  fresh();
  Q.setFlag('necropolis');
  Q.setFlag('gullBurned');
  emit('enter',G.cell.id);
  const posts=c.col.all.filter(o=>o.r===.85&&!o.off);
  assert.equal(posts.length,6);
  assert.ok(!b.mesh.visible&&c.emit.some(e=>e.gull));
  const history=S.journal.length;
  reload();
  assert.equal(S.journal.length,history);
  const count=c.col.all.length;
  fresh();
  assert.ok(posts.every(o=>o.off));
  assert.ok(b.mesh.visible&&!c.emit.some(e=>e.gull));
  Q.setFlag('necropolis');emit('enter',G.cell.id);
  assert.equal(c.col.all.length,count);
  assert.ok(posts.every(o=>!o.off));
  delete BUILDINGS.gull_test;
});
// The landing cells are minimal stand-ins. No terrain generation, NPC
// population or rendering. The panel, escape, travel and autosave run.
const create=document.createElement;
document.createElement=tag=>{
  const el=create(tag);
  if(tag==='template'){
    const card=el.content.firstChild;
    card.contains=()=>true;
    card.addEventListener=(k,fn)=>{
      if(k==='click') card.press=a=>fn({target:{closest:()=>({dataset:{a}})}});
    };
  }
  return el;
};
const modal=document.getElementById('modal');
modal.appendChild=child=>modal.current=child;
const advance={choir:['salt2','salt3'],folly:['west1','west2'],harron:['east2','east3'],river:['south1','south2']};
for(const line of lines)for(const later of [false,true]){
  const [first,next]=advance[line];
  test(line+' escape after '+(later?'advancing to '+next:'no regional travel'),()=>{
    fresh();
    G.scene=new Group();
    G.player.model={root:new Group()};
    G.player.shadow=new Group();
    G.ents=[];
    X.whereOver=()=>({gone:true});
    G.cell=G.cells.vale;
    G.cell.land='vale';
    G.cell.spots.follyhatch={x:1,z:1};
    G.cells.warshaft={id:'warshaft',land:'west',spots:{},group:new Group(),objs:[],hgt:()=>0,col:new CGrid()};
    tick(1);complete(line,5);
    if(later){Q.set(first,100);Q.set(next,10);}
    fixDay(12);X.questTick(3);
    assert.equal(G.menu,'vfall');
    assert.ok(vf().fall.escapePending);
    modal.current.press('go');
    assert.ok(!vf().fall.escapePending);
    assert.equal(S.track,later?next:first);
    assert.equal(Q.st(S.track),10);
    assert.ok(R.load());
    assert.equal(S.track,later?next:first);
    assert.ok(!vf().fall.escapePending);
  });
}
