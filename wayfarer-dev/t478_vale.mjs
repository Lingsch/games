// Fresh character and isolated storage per route. Each stage receives only
// the game's own serialized slot. Run all with node wayfarer-dev/t478_vale.mjs.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {pilot} from './campaign-pilot.mjs';

const paths={
 choir:['north','salt2','graves','lamps','ned','bones'],
 folly:['west','west1','folly','cellars','ledger','shore'],
 harron:['east','east2','jam','notes','door','east1'],
 river:['south','south1','bell','race','proof','flood']
};
const [, ,route,limit,stage]=process.argv;
const phases=['earn','before','fall','explore','verify'];
if(route)assert.ok(Object.hasOwn(paths,route),'unknown route');
if(stage)assert.ok(phases.includes(stage),'unknown stage');
function run(file,args,input){
 const child=spawnSync(process.execPath,[fileURLToPath(new URL(file,import.meta.url)),...args],
   {input,encoding:'utf8',maxBuffer:16*1024*1024});
 if(child.stderr&&(child.status!==0||process.env.TRACE))process.stderr.write(child.stderr);
 let slot;
 for(const line of child.stdout.trim().split('\n')){
   if(/^(OPENING|SOUTH|VALE)_SAVE /.test(line))slot=line.slice(line.indexOf(' ')+1);
   else if(line)console.log(line);
 }
 assert.equal(child.status,0,file+' '+args.join(' '));
 assert.ok(slot,'no save after '+file);
 return slot;
}
if(!stage){
 for(const line of route?[route]:Object.keys(paths)){
   console.log('Creating Rowan on Fair for',line);
   let slot=run('t447_opening.mjs',['--from-creator','--export','--human']);
   const born=JSON.parse(slot);
   assert.deepEqual([born.people,born.look.folk.kin,born.calling,born.seed],['human','human','sellsword',100042]);
   if(line==='river')for(const phase of ['mill','lake'])slot=run('t473_thornwild.mjs',[phase,'--vale'],slot);
   for(const phase of phases){
     slot=run('t478_vale.mjs',[line,limit||'all',phase],slot);
     if(phase===limit)break;
   }
 }
 process.exit(0);
}
const {readFileSync}=await import('node:fs');
const slot=readFileSync(0,'utf8'), saved=JSON.parse(slot);
const ctx=await pilot({vale:true,slot});
const {G,S,X,modal,dayOf,hourOf,R,Q,p,D,step,walk,use,talk,checkpoint,press,close,objTo,runFloor,pos,trace,st,blank}=ctx;
const ob=id=>G.cell.objs.find(o=>o.id===id||o.cid===id);
const spot=id=>G.cells.vale.spots[id];
const inside=id=>{use(objTo('in_'+id));assert.equal(G.cell.id,'in_'+id);};
const out=()=>{use(objTo('vale'));assert.equal(G.cell.id,'vale')};
function settle(){
 for(let i=0;i<240 && (G.combatT>0||p.act);i++)step();
}
function wait(h){
 settle();
 X.wait();
 assert.equal(G.menu,'rest');
 const input=document.getElementById('rSl');
 assert.ok(h>=1&&h<=24);input.value=String(h);input.oninput();
 const before=S.clock,timeout=globalThis.setTimeout;
 try{
   globalThis.setTimeout=(fn,ms,...args)=>ms===650?fn(...args):timeout(fn,ms,...args);
   press('go');
 }finally{globalThis.setTimeout=timeout;}
 assert.ok(Math.abs(S.clock-before-60*h)<.001);
 step();
}
function until(hour){const h=(hour-Math.floor(hourOf())+24)%24;if(h)wait(h);}
function train(){while(S.lvlReady)R.levelUp(["str","end","agi"]);}
function mark(note){checkpoint(note);trace('combat',JSON.stringify(st));trace('time',dayOf(),hourOf(),pos(p),S.track,G.menu);}
function fight(m){
 assert.ok(m,'no opponent');
 for(let n=0;n<20&&!m.dead&&!m.yielded;n++){
   walk(m,1.45,false,()=>m.dead||m.yielded);
   // The boss and player can end up on opposite sides of the same corner.
   if(!m.dead&&!m.yielded){
     trace('reacquire',pos(p),pos(m),m.hp);
     for(let j=0;j<10;j++)step({...blank(),my:-1,mx:.5});
   }
 }
 assert.ok(m.dead||m.yielded);
}
function stairs(id){
 trace('stairs',G.cell.id);
 assert.equal(G.cell.id,id+'_d1');
 for(let f=1;f<=D[id].floors;f++)runFloor(id,f);
 assert.equal(G.cell.id,id);assert.equal(S.world.delved[id],1);
}
function recruit(){
 const coin=S.gold;
 talk('brakka','Persuade');
 assert.equal(G.menu,'persuade');
 press('go','bribe');
 assert.ok(S.gold<coin,'Brakka must be paid');
 close();
 talk('brakka','Travel with me');
 assert.ok(S.followers.includes('brakka'));
 console.log('Brakka joined for',coin-S.gold,'coin');
}
Object.assign(ctx,{recruit,inside,out,wait,until,train,settle,ob,fight,stairs,spot,mark});
const [exit,first,...quests]=paths[route];
step();
const v=S.world.vfall;
const kit=state=>[state.gold,state.eq,state.inv,state.followers];
assert.deepEqual(kit(S),kit(saved),'gear and coin on reload');
assert.deepEqual(v.fall,saved.world.vfall?.fall,'fall on reload');
if(saved.world.vfall?.fall){
 assert.equal(v.regionalDue,saved.world.vfall.regionalDue);
 assert.equal(S.track,saved.track,'objective on reload');
 assert.ok(!v.fall.escapePending);
}
if(stage!=='earn'){
 assert.equal(v.due,v.ends[0].day+7);
 assert.deepEqual(v.ends.map(e=>e.line),[route]);
 for(const id of quests)assert.equal(Q.st(id),100,id);
}
if(stage==='before'){
 if(G.cell.id.startsWith('in_'))out();
 while(dayOf()<v.due-1)wait(24);
 assert.equal(dayOf(),v.due-1);
 assert.ok(!v.fall);
 console.log('Before the fall',dayOf(),X.playerLand(),v.due);
}
if(stage==='fall'){
 assert.ok(!v.fall);
 assert.equal(dayOf(),v.due-1);
 const here=X.playerLand(), gear=structuredClone(S.eq);
 assert.equal(here,route==='harron'?'east':'vale');
 wait(24);
 assert.equal(G.menu,'vfall');
 const f=v.fall;
 assert.deepEqual([f.day,f.exit,f.exitLine,v.regionalDue],[v.due,exit,route,v.due+30]);
 assert.notEqual(f.line,route);
 assert.equal(!!f.escapePending,here==='vale');
 assert.deepEqual(JSON.parse(localStorage.getItem(R.KEY)).world.vfall.fall,f);
 press('go');step();
 assert.ok(!f.escapePending);
 assert.deepEqual(S.eq,gear);
 console.log('Fall',f.day,f.line,'escape',f.exit,'deadline',v.regionalDue,'dead',f.dead.length,'moved',Object.keys(f.moved).length,'start',G.cell.id,X.playerLand(),S.track,Q.st(first));
 console.log('Survivors',Object.keys(f.moved).filter(k=>f.moved[k]===exit).join(', '));
 assert.equal(S.track,first);
 assert.equal(Q.st(first),10);
}
if(v.fall){
 const f=v.fall;
 assert.equal(v.regionalDue,f.day+30);
 assert.equal(f.exit,exit);
 assert.ok(Object.keys(f.moved).length);
 for(const key of f.dead)assert.ok(S.npc[key].dead&&!f.moved[key]);
 for(const [key,dest] of Object.entries(f.moved)){
   assert.equal(S.world.moved[key].to,dest,key);
   assert.ok(S.world.since[key].some(m=>m.id==='fall_'+f.line&&m.to===dest),key);
 }
}
let heard;
ctx.witness=key=>{
 const f=v.fall;
 assert.equal(f.moved[key],exit);
 talk(key,'Where did you go when the Vale fell?');
 const land={east:'Cinderlands',west:'Red Reach',north:'Salt Coast',south:'Thornwild'}[exit];
 assert.ok(modal.firstElementChild.markup.includes('in the '+land+'.')||modal.firstElementChild.markup.includes('to the '+land+'.'));
 for(let i=0;i<8;i++){
   const m=X.sinceTest.pending(key).at(-1);
   assert.ok(m,'no more memories');
   talk(key,'What has happened since');
   assert.ok(m.seen);
   if(m.id==='fall_'+f.line){heard=key;break;}
 }
 assert.equal(heard,key);
 console.log(ctx.NPCS[key].name,'remembers',f.line,'in',exit,'on day',dayOf());
};
if(stage==='explore'){
 assert.equal(S.track,first);
 assert.equal(Q.st(first),10);
 await (await import('./vale-'+route+'.mjs')).explore(ctx);
 assert.ok(heard);
 assert.ok(Q.st(first)>10);
}
if(stage==='verify'){
 assert.ok(Q.st(first)>10);
 assert.equal(S.track,saved.track);
 assert.ok(Object.keys(v.fall.moved).some(key=>v.fall.moved[key]===exit&&S.world.since[key].some(m=>m.seen&&m.id==='fall_'+v.fall.line)));
 assert.equal(v.regionalDue,saved.world.vfall.regionalDue);
 // Use Wait in the new region. No day or quest writes. The staged t464 suite
 // also covers a second protected land and a journey on the deadline itself.
 const {on}=await import('../wayfarer/js/core.js');
 const {FALL,fallen,daysLeft}=await import('../wayfarer/js/lands.js');
 const wave=[];
 on('regionalDeadline',day=>wave.push(day));
 assert.equal(X.playerLand(),exit);
 assert.equal(daysLeft(exit),null);
 while(dayOf()<v.regionalDue-1)wait(24);
 for(const dir of Object.keys(FALL)){
   assert.ok(!fallen(dir));
   assert.equal(daysLeft(dir),dir===exit?null:1);
 }
 wait(24);
 assert.equal(v.regionalWaveDay,v.regionalDue);
 assert.deepEqual(wave,[v.regionalDue]);
 for(const [dir,flag] of Object.entries(FALL))
   assert.equal(Q.flag(flag),dir===exit?undefined:v.regionalDue);
 assert.deepEqual(v.fall,saved.world.vfall.fall,'fall should not repeat');
 assert.equal(S.track,saved.track);
 console.log('Verified',route,exit,S.track,Q.st(S.track),'wave',v.regionalWaveDay);
}
if(stage==='earn'){
 train();
 mark('opening');
 if(route!=='river')await (await import('./vale-'+route+'.mjs')).earn(ctx);
 step();
 for(const id of quests)assert.equal(Q.st(id),100,id);
 assert.deepEqual(v.ends.map(e=>e.line),[route]);
 assert.equal(v.due,v.ends[0].day+7);
 console.log('Earned',route,v.ends,'due',v.due,X.playerLand(),S.track);
}
assert.ok(!p.dead&&R.save());
mark(stage);
process.stdout.write('VALE_SAVE '+localStorage.getItem(R.KEY)+'\n',()=>process.exit(0));
