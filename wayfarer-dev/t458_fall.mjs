// Drive the no-completed-line fallback from a real opening save. Same-day
// checks use the shipped Wait control, dialog handlers, and real storage
// serialization. No clock or quest writes and no direct scene changes.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import './scene-fixture.mjs';
const elem=document.createElement;
document.createElement=tag=>{
 const el=elem(tag);
 if(tag==='template'){
   const node=el.content.firstChild;
   node.contains=()=>true;
   node.addEventListener=(key,handler)=>node[key]=handler;
   Object.defineProperty(el,'innerHTML',{set(v){node.markup=v}});
 }
 if(tag==='div'){
   el.children=[{style:{}},{style:{}},{style:{}}];el.firstChild=el.children[0];
   el.querySelector=q=>q===".xr"?el.children[0]:q===".xh"?el.children[2]:null;
 }
 return el;
};
const modal=document.getElementById('modal');
modal.appendChild=child=>modal.firstElementChild=child;
function press(a,id){
 const node=modal.firstElementChild;
 assert.ok(node?.markup.includes('data-a="'+a+'"'),a+' not offered in '+G.menu);
 node.click({target:{closest:()=>({dataset:{a,id}})}});
}
const root='../wayfarer/js/';
const {S,G,X,dayOf,on,mulberry32}=await import(root+'core.js');
const Gm=await import(root+'game.js');
const R=await import(root+'rules.js');
const {ITEMS}=await import(root+'data.js');
const {close}=await import(root+'ui.js');
for(const name of ['quests','screens','grades','magic','saltplaces','seadungeons','saltstory','saltwar','saltend','west','westwar','south','east','lines','vfall','arrive','marks','guide2','realms','need','delve','guide','tut','elements','bow2','arcana','perks','fight','foes','armory','perkwork','shops','supplies']) await import(root+name+'.js');

const {Q}=await import(root+'quests.js');

Math.random=mulberry32(110);

const {fallen, daysLeft, FALL}=await import(root+'lands.js');
const {want}=await import(root+'need.js');
X.hud=X.toast=()=>{};
delete X.sfx;
delete X.bark;
function getOpening(){
  const runner=fileURLToPath(new URL('t447_opening.mjs',import.meta.url));
  const r=spawnSync(process.execPath,[runner,'--from-creator','--export'],{encoding:'utf8',maxBuffer:8*1024*1024});
  assert.equal(r.status,0,r.stderr);
  const row=r.stdout.split('\n').find(line=>line.startsWith('OPENING_SAVE '));
  assert.ok(row);
  return row.slice('OPENING_SAVE '.length);
}
const slot=getOpening();
Gm.initWorld(document.createElement('canvas'));
localStorage.setItem(R.KEY,slot);
assert.ok(R.load());
G.titleCam=false;
const pos=o=>[+o.x.toFixed(1),+o.z.toFixed(1)];
let p;
function boot(){
  Gm.startGame();
  p=G.player;
  G.input={mx:0,my:0,camDX:0,camDY:0};
  step();
}
const step=(dt=.05)=>{Gm.update(dt);X.questTick(dt);assert.ok(!p.dead);};
boot();
const dist=o=>Math.hypot(p.x-o.x,p.z-o.z);
const object=k=>G.cell.objs.find(o=>o.id==='toll_d1_'+k||o.to===k||o.kind===k);
const actor=k=>G.ents.find(e=>e.key===k);
let frames=0;
const idle=()=>{G.input={mx:0,my:0,camDX:0,camDY:0};G.lockOn=null;};
function walkTo(o,range=.47){
 assert.ok(o,'missing target');
 let held=false;
 for(let i=0;i<680;i++){
   if(p.dead)throw Error('Died at '+pos(p));
   if(p.hp<32&&R.itemCount('p_heal'))R.useItem('p_heal');
   const foes=G.ents.filter(e=>e.mk&&!e.dead&&!e.gone&&!e.yielded&&dist(e)<7&&!G.cell.col.blocksBlow(p,e)&&(G.cell.dungeon||e.ai?.tgt===p)).sort((a,b)=>dist(a)-dist(b));
   const foe=foes[0];
   if(!foe&&dist(o)<=range&&!p.act) {idle();step();return;}
   const target=foe||o;
   const incoming=foes.map(e=>e.act).filter(a=>a&&a.tgt===p&&!a.done&&!a.shot).map(a=>a.hitU*a.dur-a.t);
   const near=foe&&dist(foe)<(ITEMS[S.eq.weapon]?.reach||1)+.22;
   const block=incoming.some(t=>t>=0&&t<.18);
   const atk=!!(near&&!block&&!incoming.some(t=>t>=0&&t<.3)&&(!p.act||p.act.swing&&p.act.done&&p.act.t/p.act.dur>.76));
   G.lockOn=foe||null;
   G.camYaw=Math.atan2(target.x-p.x,target.z-p.z)-Math.PI;
   G.input={mx:0,my:near||block?0:1,camDX:0,camDY:0,atk,atkDown:atk&&!held,alt:block,sprint:!foe&&p.st>27&&dist(o)>3};
   held=atk;
   step();frames++;
 }
 throw Error('Blocked at '+pos(p)+' heading to '+pos(o));
}
function use(o){
 assert.ok(o,'missing');
 walkTo(o, o.key ? 2.55 : Math.min(1.45, (o.r||1.8)-.25));
 if(G.focus?.ob!==o&&G.focus?.ent!==o){
   G.camYaw=Math.atan2(o.x-p.x,o.z-p.z)-Math.PI;
   G.input.my=.3;step();step();idle();step();
 }
 const f=[G.focus,...Gm.nearbyChoices()].find(f=>f?.ob===o||f?.ent===o);
 assert.ok(f,'Not reachable '+(o.id||o.name)+' from '+pos(p)+' got '+G.focus?.ob?.name);
 G.focus=f;
 Gm.interact();
}

function wait(h=24){
  assert.equal(G.menu,null,'unexpected panel before waiting');
  X.wait();
  assert.equal(G.menu,'rest');
  const input=document.getElementById('rSl');
  assert.ok(h>=1&&h<=24);
  input.value=String(h);input.oninput();
  // Only skip the fade animation. Its callback applies Wait, time events
  // and the ordinary autosave, including any harm from that passage of time.
  const before=S.clock,timeout=globalThis.setTimeout;
  try {
    globalThis.setTimeout=(fn,ms,...args)=>ms===650?fn(...args):timeout(fn,ms,...args);
    press('go');
  } finally {globalThis.setTimeout=timeout;}
  assert.ok(Math.abs(S.clock-before-60*h)<.001);
  step();
}
function waitUntil(day){
  while(dayOf()<day)wait();
  assert.equal(dayOf(),day);
}
function reload(save=true){
  if(save)assert.ok(R.save());
  if(G.menu)close();
  assert.ok(R.load());
  boot();
}
function log(note){
  const v=S.world.vfall;
  console.log(note,JSON.stringify({day:dayOf(),land:X.playerLand(),objective:S.track,pending:!!v?.fall?.escapePending,deadline:v?.regionalDue,wave:v?.regionalWaveDay}));
}
const record=()=>S.world.vfall.fall;
const slotRecord=()=>JSON.parse(localStorage.getItem(R.KEY)).world.vfall;
const wave=[];
on('regionalDeadline',d=>wave.push(d));
const lost=['west','east','south'];
const flags=()=>lost.map(id=>S.world.flags[FALL[id]]);
function checkEscape(){
  assert.equal(X.playerLand(),'north');
  assert.ok(!p.dead&&p.hp>0);
  assert.ok(!record().escapePending);
  assert.equal(Q.st('salt2'),10);
  assert.equal(S.track,'salt2');
  assert.equal(daysLeft('north'),null);
  assert.equal(daysLeft('east'),67-dayOf());
}
function assertSurvivors(f){
  assert.ok(f.dead.length>0);
  assert.ok(Object.keys(f.moved).length>0);
  for(const key of f.dead){
    assert.ok(S.npc[key].dead);
    assert.equal(S.npc[key].fellDay,37);
    assert.equal(actor(key),undefined);
  }
  for(const [key,to] of Object.entries(f.moved)){
    assert.equal(S.world.moved[key].to,to);
    assert.equal(S.world.moved[key].day,37);
    assert.ok(!S.npc[key]?.dead);
    assert.equal(S.world.since[key].filter(m=>m.id==='fall_harron').length,1);
  }
}
assert.deepEqual([S.name,S.seed,S.calling,Q.st('first'),Q.st('jam')],['Rowan',100042,'sellsword',100,100]);
assert.ok(S.world.fallOn);
assert.equal(dayOf(),1);
waitUntil(36);
log('last safe day');
assert.ok(!record());
reload();
assert.ok(!record());
use(object('vale'));step();
assert.equal(X.playerLand(),'vale');
assert.equal(G.cell.id,'vale');
wait();
log('fall');
assert.equal(dayOf(),37);
assert.equal(G.menu,'vfall');
assert.ok(fallen('vale'));
assert.equal(want(),1);
assert.deepEqual([S.world.vfall.due,S.world.vfall.regionalDue,record().day,record().line,record().exit],[37,67,37,'harron','north']);
assert.deepEqual([Q.st('first'),Q.st('jam'),Q.st('bell')],[100,100,99]);
assert.ok(slotRecord().fall.escapePending);
const snapshot=structuredClone(record()),entry=S.journal[0].t;
const first=modal.firstElementChild;
assertSurvivors(record());
// A dismiss and a quit between the disaster and the crossing must both
// resume Go. Rereading the scene must not execute the disaster a second time.
close();step();assert.equal(G.menu,'vfall');
assert.equal(modal.firstElementChild.markup,first.markup);
reload(false);log('pending after reload');
assert.equal(G.menu,'vfall');
assert.equal(modal.firstElementChild.markup,first.markup);
assert.deepEqual(record(),snapshot);
assert.equal(S.journal.filter(m=>m.t===entry).length,1);
assertSurvivors(record());
const resumed=modal.firstElementChild;
const start=S.clock;
press('go');
assert.equal(S.clock-start,30*60);
assert.ok(!slotRecord().fall.escapePending);
resumed.click({target:{closest:()=>({dataset:{a:'go'}})}});
assert.equal(S.clock-start,30*60);
checkEscape();
log('north');
reload(false);
for(let i=0;i<50;i++)step();
checkEscape();log('arrival reloaded');
assert.equal(Q.st('arr_north'),10);
assert.equal(Q.st('vtrouble'),100);
delete snapshot.escapePending;
assert.deepEqual(record(),snapshot);
assertSurvivors(record());
const north=Object.keys(record().moved).filter(key=>record().moved[key]==='north');
assert.ok(north.length>0);
for(const k of north)assert.ok(actor(k)&&dist(actor(k))<60,k+' not at the quay');
function talk(key,text){
  use(actor(key));
  const html=modal.firstElementChild.markup;
  const reply=[...html.matchAll(/data-a="(a\d+)">([\s\S]*?)<\/button>/g)].find(m=>m[2].includes(text));
  assert.ok(reply,'missing '+text+': '+html.slice(-520));
  press(reply[1]);
  if(G.menu)close();
}
assert.equal(X.tracked().id,'salt2');
talk('rose','I came over the pass');
assert.deepEqual([Q.st('salt2'),Q.st('salt3'),X.tracked().id],[100,10,'salt3']);
log('met Rose');
if(process.argv.includes('--export-rose')){
  assert.ok(R.save());
  process.stdout.write('ROSE_SAVE '+localStorage.getItem(R.KEY)+'\n',()=>process.exit(0));
  await new Promise(()=>{});
}
waitUntil(66);
assert.ok(lost.every(k=>!fallen(k)&&daysLeft(k)===1));
assert.deepEqual(wave,[]);
assert.equal(X.worldPace.open(),false);
reload();
wait();log('regional loss');
assert.deepEqual(flags(),[67,67,67]);
assert.ok(lost.every(k=>fallen(k)&&daysLeft(k)===null));
assert.ok(!fallen('north'));
assert.equal(S.world.vfall.regionalWaveDay,67);
assert.equal(X.worldPace.open(),true);
assert.equal(slotRecord().regionalWaveDay,67);
assert.deepEqual(wave,[67]);
reload(false);wait();
assert.deepEqual(flags(),[67,67,67]);
assert.deepEqual(wave,[67]);
assert.ok(!fallen('north'));
assert.deepEqual(record(),snapshot);
assert.equal(X.tracked().id,'salt3');
assert.ok(X.worldPace.open());
console.log('PASS fall + escape + regional deadline',JSON.stringify({day:dayOf(),frames,dead:record().dead.length,moved:Object.keys(record().moved).length,escaped:north.length}));
