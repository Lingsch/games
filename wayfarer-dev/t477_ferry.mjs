// Staged saves and menu interactions. t473 drives the continuous earned route.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import './scene-fixture.mjs';
const modal=document.getElementById('modal'), create=document.createElement;
modal.appendChild=e=>modal.firstElementChild=e;
document.createElement=tag=>{
 const e=create(tag);
 if(tag==='template'){
  const node=e.content.firstChild;
  node.contains=()=>true;
  node.addEventListener=(k,handler)=>node[k]=handler;
  Object.defineProperty(e,'innerHTML',{set(v){node.markup=v;}});
 }
 return e;
};
const {S,G,X,dayOf}=await import('../wayfarer/js/core.js');
const R=await import('../wayfarer/js/rules.js');
const Gm=await import('../wayfarer/js/game.js');
const {Q}=await import('../wayfarer/js/quests.js');
const {close}=await import('../wayfarer/js/ui.js');
await import('../wayfarer/js/south.js');
await import('../wayfarer/js/since.js');
const {set,st,flag,setFlag,give}=Q;
delete X.sfx;X.toast=X.hud=()=>{};
Gm.initWorld(document.createElement('canvas'));
const obj=id=>G.cells.vale.objs.find(o=>o.id===id);
const topic=(id,q)=>X.topics(id).find(t=>t.q===q);
const press=(a,node=modal.firstElementChild)=>{
 assert.ok(node.markup.includes('data-a="'+a+'"'),a);
 node.click({target:{closest:()=>({dataset:{a}})}});
 return node;
};
function start(female=true){
 if(G.menu)close();
 R.newGame({name:'Test',people:'human',calling:'sellsword',look:{female}});
 S.seed=100042;Gm.startGame();S.gold=40;
}
function inspect(id){
 const o=obj(id);assert.ok(o);
 Gm.enterCell('vale',{x:o.x,z:o.z+1.25,yaw:Math.PI});o.act(o);
}
test('Fare, equipment, arrival autosave, duplicate clicks, return and legacy access',()=>{
 start(false);inspect('riverpost');
 assert.ok(!modal.firstElementChild.markup.includes('data-a="sail"'));close();
 S.lvl=5;S.gold=39;inspect('riverpost');
 const old=S.clock;press('sail');assert.equal(S.clock,old);assert.equal(S.gold,39);close();
 S.gold=40;inspect('riverpost');const stale=press('sail');press('sail',stale);
 assert.equal(S.clock-old,1080);assert.equal(S.gold,0);assert.equal(R.itemCount('c_veil'),1);
 assert.ok(R.load());Gm.startGame();assert.equal(X.playerLand(),'south');assert.equal(st('south1'),10);
 inspect('southboat');assert.equal(X.playerLand(),'vale');assert.equal(S.clock-old,2160);
 S.lvl=2;S.gold=40;inspect('riverpost');press('sail');
 assert.equal(R.itemCount('c_veil'),1);assert.equal(S.gold,0);
});
test('Kaya absent, entry by veil or stockade and no duplicate way through',()=>{
 for(const path of ['enter','veil','pit']){
   start(path==='enter');S.npc.kaya={dead:true};X.riverDown();inspect('wardenpost');
   const k=press(path);press(path,k);
   assert.equal(st('south1'),100);
   assert.equal(st('south2'),path==='pit'?20:100);
   assert.equal(st('south3'),path==='pit'?0:10);
   if(path==='veil')assert.ok(X.southTest.passes());
   assert.equal(R.itemCount('c_veil'),path==='enter'?0:1);
 }
});
test('Temple notices substitute for missing leaders through the raid and tablet',()=>{
 start();set('south3',10);S.npc.ixmel={dead:true};S.npc.tahla={dead:true};
 const board=G.cells.vale.objs.find(o=>o.name==='Temple Notices');
 const rows=()=>X.boardItems().filter(o=>o.title.endsWith('Temple dispatch'));
 assert.equal(rows().length,0);Gm.enterCell('vale',{x:board.x,z:board.z+1});
 assert.equal(rows().length,2);const [sun,moon]=rows();sun.take();sun.take();moon.take();
 assert.equal(st('south4'),10);give('x_heartseed');set('south4',20);set('south5',10);
 const gold=S.gold,offer=rows()[0];offer.take();offer.take();
 assert.equal(S.gold,gold+250);assert.equal(R.itemCount('x_heartseed'),0);
 set('south6',100);set('south7',10);rows()[0].take();assert.ok(flag('turnedSun'));
 set('south7',20);S.world.south.raid='held';rows()[0].take();
 assert.equal(st('south8'),10);rows()[0].take();assert.equal(st('south9'),10);
 set('south12',10);const title=rows()[0];title.take();title.take();
 assert.equal(S.gold,gold+1050);assert.equal(R.itemCount('a_jaguarhide'),1);
 assert.equal(rows().length,0);
});
test('Aldous receives a letter at his new camp. Family and crew cover a lost recipient',()=>{
 for(const mode of ['camp','sent','left']){
  start();setFlag('valeFell','choir');
  if(mode==='left')S.npc.aldous={dead:true};
  else S.world.moved={aldous:{to:'south',day:dayOf()}};
  topic('ama',mode==='left'?'The netmender at Dunmere':'Aldous sends his love').then();
  X.riverDown();
  if(mode==='camp'){
    const at=Q.QD.ss_ama.mark(10);
    assert.ok(Math.hypot(at.x+990,at.z+1462)<16);
    Gm.enterCell('vale',at);
    topic('aldous','A letter from Ama').then();
  }else{
    inspect('southboat');inspect('riverpost');press('letter');
  }
  assert.equal(S.world.south.letter,mode);assert.equal(st('ss_ama'),100);
  assert.ok(flag('freeRiver'));assert.equal(R.itemCount('x_amaletter'),0);
  inspect('riverpost');press('sail');assert.equal(S.gold,40);
 }
});
for(const [choice,id,n] of [['moss','i_moonmoss',1],['fish','f_fish',2]]){
 test('Net rack pays '+choice+' the following day, once even on reload',()=>{
   start();setFlag('freeRiver');set('ss_ama',100);set('south1',100);
   assert.ok(!topic('ama','The net he kept'));
   setFlag('southDone');topic('ama','The net he kept').then();
   assert.equal(st('ss_net'),10);inspect('riverpost');press('net');
   inspect('riverpost');press('sail');const before=R.itemCount(id);
   inspect('amanet');const k=press(choice);
   press(choice==='fish'?'moss':'fish',k);
   assert.equal(S.world.south.net,choice);
   inspect('amanet');assert.equal(R.itemCount(id),before);
   Gm.passTime(24,false);G.threat=1;obj('amanet').act(obj('amanet'));G.threat=0;
   assert.equal(R.itemCount(id),before);
   inspect('amanet');assert.equal(R.itemCount(id),before+n);
   assert.ok(R.load());Gm.startGame();inspect('amanet');
   assert.equal(R.itemCount(id),before+n);
 });
}
