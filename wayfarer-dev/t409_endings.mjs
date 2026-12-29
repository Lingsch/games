// Run with node wayfarer-dev/t409_endings.mjs.
// Isolate the quest from rendering, audio, the clock and browser storage. Simulate real realm turns.
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import * as F from '../wayfarer/js/farscript.js';
import * as C from '../wayfarer/js/core.js';
import * as Wd from '../wayfarer/js/realmwords.js';
import * as AW from '../wayfarer/js/againwords.js';
import * as LW from '../wayfarer/js/lastwords.js';
const { S,G,X,dayOf }=C, inDir=new URL('../wayfarer/js/', import.meta.url);
const script=(s,ctx,extra='')=>new Function(...Object.keys(ctx),'{'+s.replace(/^import .*/gm,'').replace(/export /g,'')+'\n'+extra+'}')(...Object.values(ctx));
const source=read(new URL('realms.js',inDir),'utf8');
const RL=script(source,{F,...C,seedOf:()=>S.seed,sizeOf:()=>S.worldSize,...Wd},'return {RW,begin,step,share,bloc,realmCounts,realm,ownerOf,ownerI,nOf,xy,landI,idxOf,at,RUIN,RUINK,EME:EMS,KEY:TEMPER,friends,truce,finish,countOf,sectors};');
const Q={QD:{},set:(k,v)=>{S.quests[k]={st:v}},topic:()=>{}}, LS={}, saved=[],localStorage={setItem:(k,v)=>LS[k]=v,getItem:k=>LS[k]}, plus=()=>JSON.parse(LS.wf_plus||'{}'), R={gain(){},journal(){},save(){saved.push(structuredClone(S));},sk(){return 99},addItem(id){S.inv.push({id})}};
const ctx={...C,...RL,F,RL,Q,R,localStorage,plus,leadOf:k=>'Leader-'+k,seatOf:k=>RL.landI(RL.realm(k).seat).town,nameR:k=>'Realm'+k,say1:(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]||''),RT:{distI:(a,b)=>Math.abs(a-b)},npcSpot(){},NPCS:{},COMP:{},TRAITS:{calling:{}},CALLINGS:{},ITEMS:{blade:{name:'Blade',type:'weapon',val:50}},SPELLS:{zap:{n:'Zap'}},card:()=>({}),bind(){},open(){},close(){},document:{getElementById:()=>null},setTimeout(){}};
script(read(new URL('again.js',inDir),'utf8'),{...ctx,W:AW});
script(read(new URL('last.js',inDir),'utf8'),{...ctx,W:LW});
const LT=X.lastTest;
function reset(seed=100042, size='small'){
 C.setState({seed, worldSize:size,clock:480, name:'Hapsburg',lvl:80,world:{far:{lands:{},fronts:{}},flags:{}},quests:{},stats:{},skills:{blade:{v:80}},spells:['zap'],inv:[{id:'blade'}],eq:{},followers:[],gold:300});
 S.world.realms=RL.begin(1);
}
X.ruinOf=d=>({north:'lich',south:'green',east:'titan',west:'gold'})[d];
X.warHold=L=>S.world.far.lands['far_'+L.gx+'_'+L.gy]?.bound?['lich',1]:null;
X.cityHeld=c=>X.warHold(c.far)|| (S.world.far.worldRav&&!S.world.far.lands[c.far.id]?.freed);
function sim(opts=[]){
 const W=S.world.realms;
 for(let d=1;d<=600;d++){
  S.clock=(d-1)*1440+480;
  if(d===42)for(const dir of opts)S.world.far.fronts[dir]={day:42,pace:6,held:0};
  RL.step(W,d);if(W.last)break;
 }
 if(!W.last)return false;
 LT.begin(); LT.go(30);return true;
}
const rows=(i)=>X.farTalkRows({far:RL.landI(i)},-1).filter(o=>o.a==='last');
const can=()=>{const w=RL.RW(),available=[];for(let i=1;i<w.own.length;i++)if(/[a-z]/.test(w.own[i])&&rows(i).length)available.push(i);return available};
reset();sim();
const W=S.world.realms, story=S.world.fin;
assert.equal(W.day,78);assert.equal(W.own[W.R.c.seat],'c');
// Simulate a journey saved before a captured seat moved to a surviving town.
W.R.c.seat=59;
const avail=can();
console.log('original no-front seed',W.day,W.last,'needed:',LT.want(),'found:',avail);
{
 assert.deepEqual(avail,[1,32,44]);
 S.world.far.lands.far_1_0={bound:'lich'};
 assert.deepEqual(can(),[2,32,44]);
 G.cell={id:'far_2_0',far:RL.landI(2),folk:[{ent:{farWho:-1},x:44,z:98}]};
 assert.deepEqual(Q.QD.last.mark(),{x:44,z:98});assert(Q.QD.last.stages[30]().includes(RL.landI(2).town));
 const snapshot=structuredClone(S);C.setState(snapshot); assert.deepEqual(can(),[2,32,44]); 
 for(const i of can()){const old=Math.random;Math.random=()=>0;rows(i)[0].fn();Math.random=old;}
 LT.need();assert.equal(S.world.fin.st,40);
 S.world.far.worldRav='lich';S.world.far.worldDay=2;assert.equal(LT.want(),0);
 console.log('old-save recovery, held seats, quest mark, journal, three talk actions, phase 40 and world occupation checks passed');
}
let earlier;
for (const [ending,calling] of [['names','lister'],['alone','undersigned'],['count','minder'],['broken','breaker'],['alone',null]]) {
 reset();sim();S.world.fin.way=ending;LT.go(60);if(!calling)S.world.fin.signed='them';
 const previous=plus().n||0;
 LT.finale(ending);
 assert.equal(saved.at(-1).world.fin.st,100); assert.equal(plus().n, previous+1); assert(X.plusTest.plusOpen());
 if(calling)assert(plus().calls.includes(calling));
 LT.finale(ending);assert.equal(plus().n,previous+1);
 const winner = structuredClone(S), profile = plus();
 assert.ok(winner.world.fin.legacy.at);
 if (earlier) {
   C.setState(structuredClone(earlier));
   X.plusKeep();assert.deepEqual(plus(),profile,'old save displaced the latest winner');
   C.setState(structuredClone(winner));
 }
 // Lost the separate profile during the fade. The ending slot is still intact.
 delete LS.wf_plus;
 C.emit('enter','far_4_4');
 assert.deepEqual(plus(),profile,'failed to recover winner');
 X.plusKeep(true);assert.deepEqual(plus(),profile,'duplicate victory');
 earlier = winner;
 X.plusKeep();assert.equal(plus().n,previous+1);assert.equal(plus().hero.gear[0].id,'blade');
 if(!calling)assert.equal(plus().hero.end,'other');
 assert(plus().ends.includes(ending));
 assert.equal(Q.QD.last.stages[100](),S.world.fin.endText.join(' '));
}
console.log('sig:',Object.keys(plus()),'completed',plus().n,'unlocks',plus().calls);
const warSrc=read(new URL('war.js',inDir),'utf8'), edgeSrc=warSrc.split('function edgeTo(c, to) {')[1].split('X.edgeTo = edgeTo;')[0];
X.edgeTo=script('function edgeTo(c, to) {'+edgeSrc,{F,abs:Math.abs,sizeOf:()=>S.worldSize,landOf:id=>{const [_,x,y]=id.split('_');return F.landAt(S.seed,+x,+y,S.worldSize);}},'return edgeTo;');
reset();sim();G.cell={id:'far_4_4',makers:RL.landI(36),half:144};
const marker30=Q.QD.last.mark();LT.go(50);S.world.fin.way='names';S.world.fin.under=LT.under();const marker50=Q.QD.last.mark();
S.custom={n:27,sp:{cs_27:{n:'My bolt',made:1,kind:'bolt',cost:9,dmg:25},cs_16:{n:'Frost',kind:'bolt',cost:8,dmg:20}}};
Object.assign(ctx.SPELLS,S.custom.sp);S.spells.push('cs_27','cs_16');LT.go(60);LT.finale('names');X.plusKeep();
reset();delete ctx.SPELLS.cs_27;delete ctx.SPELLS.cs_16;
X.plusTest.apply({start:'vale',spells:['cs_27','zap'],gear:[],skills:[]});
console.log('Tally Ground outbound compass 30/50', marker30,marker50,'restored custom',S.custom?.sp,'known spells',S.spells);
{
 assert(marker30&&marker50);assert.equal(Math.max(Math.abs(marker30.x),Math.abs(marker30.z)),141);assert.equal(Math.max(Math.abs(marker50.x),Math.abs(marker50.z)),141);
 assert(!S.custom.sp.cs_16);assert.equal(S.custom.n,27);assert(S.spells.includes('cs_27')); assert.equal(ctx.SPELLS.cs_27.n,'My bolt');
 const reload=JSON.parse(JSON.stringify(S));delete ctx.SPELLS.cs_27;Object.assign(ctx.SPELLS,reload.custom.sp); assert.equal(ctx.SPELLS.cs_27.dmg,25);
}

reset();sim();G.cell={id:'far_4_4',makers:RL.landI(36),half:144};S.world.fin.way='broken';LT.go(60);
X.farMakersTest={makersId:()=>G.cell.id};G.cells={};G.player={x:2,z:22,yaw:0,dead:false};
LT.host();G.player.dead=true;X.questTick(.02);const deathPane=X.farWake();G.player.dead=false;const onWake=X.farWake(),clear=X.farWake();
console.log("Defeat with retry:",S.world.fin.tries,deathPane?.say,deathPane?.care,onWake?.id,clear);
{
 assert.equal(S.world.fin.tries,1);assert.equal(deathPane.say,LW.HOST.lost);assert(deathPane.care);assert.equal(onWake.id,'far_4_4');assert.equal(clear,undefined);
 const count={sims:0,trigger:0,blocked:0};
 for(const [size,batch,fr] of [['small',55,[]],['small',50,['north']],['medium',50,['north','south','east']]]){
  for(let seed=100000;seed<100000+batch;seed++){
   reset(seed,size);count.sims++;
   if(!sim(fr))continue;count.trigger++;
   const avail=can(); if(avail.length<LT.want())count.blocked++;
   assert.equal(new Set(avail.map(i=>RL.ownerI(i))).size,LT.alive().length);
  }
 }
 assert.equal(count.blocked,0);console.log('realm simulation results',count);
}

// Exercise both possible refresh orders when waiting at the Tally Ground.
// The town refresh must retain the Hands and guests that respawned first.
{
 const source = read(new URL('farmakers.js',inDir),'utf8');
 const body = source.split('function clerkIn(c) {')[1].split('// ----------')[0];
 const cast = [], desk = {}, one = {}, guest = {}, old = {}, cell = {id:'ground',objs:[desk,{ent:old}]};
 const clerkIn = script('function clerkIn(c) {'+body, {
  G:{ents:cast}, Gm:{spawnMob(){const o={};cast.push(o);return o;}}
 },'return clerkIn;');
 for(let i=0;i<6;i++){
  cast.length=0;
  if(i%2)clerkIn(cell);
  const host={...one}, ruler={...guest};
  cast.push(host,ruler);
  cell.objs.push({ent:host},{ent:ruler});
  clerkIn(cell);
  assert.equal(cell.objs.length,4);
  assert(cell.objs.includes(desk));
  assert(cell.objs.some(o=>o.ent===host));
  assert(cell.objs.some(o=>o.ent===ruler));
  assert.equal(cell.objs.filter(o=>o===cell.clerk).length,1);
 }
 console.log('Tally Ground conversations survive both refresh orders');
}
