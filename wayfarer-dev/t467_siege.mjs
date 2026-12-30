// node wayfarer-dev/t467_siege.mjs
// Stage the siege on a bare quay. The quest state, save slots, inventory,
// wave code and rewards are real. Actors, ship meshes and kills are simulated.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as C from '../wayfarer/js/core.js';
import * as R from '../wayfarer/js/rules.js';
import {ITEMS} from '../wayfarer/js/data.js';

const {S,G,X} = C, SALT = {x:0,z:-1000};
const storage = new Map(), ships = new Set(), timers = [], listeners = {};
globalThis.localStorage = {getItem:k=>storage.get(k), setItem:(k,v)=>storage.set(k,v)};
G.cells.vale = {id:'vale',outdoor:true,group:{
  add(m){ ships.add(m); m.parent=this; },
  remove(m){ assert.ok(ships.delete(m)); m.parent=null; }
}};
const Gm = {
  safeSpot:(x,z)=>({x,z}), bark(){},
  spawnMob(mk,x,z,o={}){ const e={mk,x,z,ai:{},...o}; G.ents.push(e); return e; },
  removeEnt(e){ assert.ok(G.ents.includes(e),'removed the same actor twice'); G.ents.splice(G.ents.indexOf(e),1); e.gone=true; }
};
const ctx = {...C,SALT,R,Gm,ITEMS,
  on:(type,fn)=>(listeners[type] ||= []).push(fn),
  setTimeout:fn=>timers.push(fn),
  shipOf:()=>({root:{position:{set(){}},rotation:{}}})
};
function emit(type,...args){ for(const fn of listeners[type] || []) fn(...args); }
function source(file){ return readFileSync(new URL('../wayfarer/js/'+file+'.js',import.meta.url),'utf8'); }
function section(text,start,end){
  const a=text.indexOf(start), b=text.indexOf(end,a+start.length);
  assert.ok(a>=0 && b>a,'missing '+start);
  return text.slice(a,b).replace(/^export /gm,'');
}
const war=source('saltwar');
const code=section(source('quests'),'const QD =','// when a story stops')
  +section(war,'const spot =','QD.salt6')
  +section(war,'// ---------- 11:','// ---------- the sea cave');
const {Q,tick,siege}=new Function(...Object.keys(ctx),code+'\nreturn {Q,tick:siegeTick,siege:()=>siege};')(...Object.values(ctx));
const {set,st,flag,setFlag,give}=Q;
const down=()=>S.world.saltSiege.down.filter(Boolean).length;
const active=()=>siege().ents.filter(e=>e && !e.dead && !e.gone && !e.yielded);
const keyCount=()=>R.itemCount('k_mourne');
const report=()=>Q.T.find(t=>t.npc==='admiral' && t.when());
const snapshot=()=>JSON.parse(storage.get(R.KEY));
const kill=e=>{ e.dead=true; emit('kill',e,true); };
function enter(id='vale'){
  for(const e of [...G.ents]) Gm.removeEnt(e);
  G.cell=G.cells[id] || {id};
  G.player={x:0,z:-1058,yaw:0,hp:S.hp,mp:S.mp,st:S.st,fx:[]};
  emit('enter',id);
  assert.equal(ships.size,0);
  assert.equal(siege(),null);
}
function stage(){
  R.useSlot(0);
  R.newGame({people:'human',calling:'sellsword'});
  S.world.siegeDay=2;
  S.clock=(24+21)*60;
  for(const k of ['allyCompany','allyPirates','allyMerfolk','warship']) setFlag(k);
  set('salt11',10);
  enter();
}
function reload(){
  assert.ok(R.load());
  enter(S.cell);
  tick(.1);
}
function wave(number,kinds){
  assert.equal(siege().w,number);
  assert.equal(ships.size,3);
  assert.equal(G.ents.filter(e=>e.team==='summon').length,3);
  assert.deepEqual(active().map(e=>e.mk),kinds);
  assert.ok(active().every(e=>e.hostilePC && e.ai.tgt===G.player));
  assert.ok(!report());
}
function finishWave(){ active().forEach(kill); tick(5); }
const drowned=n=>Array(n).fill('drowned'), ghost=n=>Array(n).fill('ghostcrew');
function held(outcome){
  assert.equal(st('salt11'),50);
  assert.equal(flag('terrothy'),outcome);
  assert.equal(keyCount(),1);
  assert.equal(ships.size,0);
  assert.equal(siege(),null);
  assert.ok(!G.ents.some(e=>!e.dead && (e.team==='summon' || e.hostilePC)));
  assert.equal(snapshot().quests.salt11.st,50);
  assert.equal(snapshot().world.saltSiege,undefined);
  reload();
  assert.equal(siege(),null);
  assert.equal(keyCount(),1);
  assert.equal(S.journal.filter(j=>j.t.startsWith('Saltmarrow held')).length,1);
  const gold=S.gold;
  report().then();
  assert.ok(R.save());
  reload();
  assert.equal(st('salt11'),100);
  assert.equal(S.gold,gold+300);
  assert.ok(!report());
  assert.equal(keyCount(),1);
}

test('three waves across save slots, missing actors, temple recovery and reloads',()=>{
  stage();
  S.clock-=1440;
  tick(5); assert.ok(!siege());
  S.clock+=12*60;
  tick(5); assert.ok(!siege());
  S.clock+=12*60;
  G.player.x=200; tick(5); assert.ok(!siege());
  G.player.x=0; tick(.1); wave(1,drowned(4));
  const [missing,victim]=active();
  Gm.removeEnt(missing);
  tick(5);
  wave(1,drowned(4));
  assert.notEqual(active()[0],missing);
  kill(missing); kill(victim); kill(victim);
  assert.equal(down(),1);
  assert.ok(R.save());
  const saved=storage.get(R.KEY), stale=active()[0];
  R.useSlot(1);
  R.newGame({people:'human',calling:'sellsword'});
  enter(); tick(5); kill(stale);
  assert.ok(!siege() && !S.world.saltSiege && !st('salt11'));
  assert.equal(storage.get(R.SLOTS[0]),saved);
  R.useSlot(0); reload(); wave(1,drowned(3));
  kill(active()[0]);
  G.player.dead=true; emit('died'); tick(6);
  assert.equal(down(),2);
  S.clock+=720; enter('in_schapel'); emit('revived'); tick(6);
  assert.ok(!siege() && R.save());
  reload(); assert.ok(!siege());
  S.clock+=720; enter(); tick(.1); wave(1,drowned(2));
  finishWave(); wave(2,ghost(3));
  assert.equal(snapshot().world.saltSiege.index,1);
  reload(); wave(2,ghost(3));
  kill(active()[1]); assert.ok(R.save());
  reload(); wave(2,ghost(2));
  finishWave();
  assert.equal(snapshot().world.saltSiege.index,2);
  reload(); wave(3,[...drowned(3),'terrothy']);
  const boss=siege().T;
  kill(boss); kill(boss);
  assert.ok(R.save());
  reload(); wave(3,drowned(3));
  assert.equal(S.journal.filter(j=>j.t.startsWith('Master Terrothy died')).length,1);
  finishWave();
  held('dead');
});

test('surrender, cleanup of summoned drowned, and delayed callback after victory',()=>{
  stage(); tick(.1); finishWave(); finishWave();
  const boss=siege().T;
  const minion=Gm.spawnMob('drowned',0,-1050,{owner:boss,hostilePC:true});
  const local=Gm.spawnMob('drowned',0,-1050,{owner:{}});
  boss.yielded=true; boss.hostilePC=false;
  tick(.1); tick(.1);
  assert.equal(flag('terrothy'),'spared');
  assert.equal(keyCount(),1);
  assert.equal(down(),1);
  assert.equal(timers.length,1);
  finishWave();
  assert.ok(minion.gone && !local.gone);
  held('spared');
  timers.shift()();
  assert.equal(keyCount(),1);
});

for(const outcome of ['spared','dead']) test('old save with Terrothy already '+outcome,()=>{
  stage();
  setFlag('terrothy',outcome);
  if(outcome==='spared') give('k_mourne');
  assert.ok(R.save());
  assert.equal(snapshot().world.saltSiege,undefined);
  reload(); wave(1,drowned(4));
  finishWave(); wave(2,ghost(3));
  finishWave(); wave(3,drowned(3));
  assert.ok(!siege().T);
  finishWave(); held(outcome);
});
