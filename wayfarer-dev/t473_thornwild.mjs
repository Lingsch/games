// Run with Node 24. Creator, Dunmere, the Vale calamity and the Thornwild.
// One character across fresh processes. Only the saved slot crosses stages.
// Uses known routes, UI actions, actual game combat and an accelerated fade.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {pilot} from './campaign-pilot.mjs';
import assert from 'node:assert/strict';
const phase=process.argv[2];
const stages=['mill','lake','flood','fall','landing','temples','apes','steps','raid','throne','ixmel','heart','return'];
if(!phase){
 let input;
 for(const stage of ['opening',...stages]){
   const args=stage==='opening'?[fileURLToPath(new URL('t447_opening.mjs',import.meta.url)),'--from-creator','--export']:[fileURLToPath(import.meta.url),stage];
   const child=spawnSync(process.execPath,args,{input,encoding:'utf8',maxBuffer:16*1024*1024});
   if(process.env.TRACE||child.status!==0)process.stderr.write(child.stderr||'');
   const lines=(child.stdout||'').trim().split('\n');
   for(const line of lines)if(!/^(OPENING|SOUTH)_SAVE /.test(line))console.log(line);
   assert.equal(child.status,0,'stopped at '+stage);
   input=lines.find(l=>/^(OPENING|SOUTH)_SAVE /.test(l))?.replace(/^[A-Z_]+ /,'');
   assert.ok(input,'missing slot after '+stage);
 }
 console.log('Thornwild completed and reloaded.');
 process.exit(0);
}
assert.ok(stages.includes(phase));
const {G,S,X,Gm,actor,modal,dayOf,hourOf,R,Q,p,D,step,walk,use,talk,checkpoint,press,close,objTo,runFloor,pos,range,trace,st,blank}=await pilot({south:true,vale:process.argv.includes('--vale')});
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
function save(){
 assert.ok(R.save());process.stdout.write('SOUTH_SAVE '+localStorage.getItem(R.KEY)+'\n',()=>process.exit(0));
}
step();train();mark('arrival');

function checkGoal(id,target){
 if(!process.argv.includes('--vale'))return;
 if(S.track!==id)X.follow(id);
 const g=X.guideTest.goal();
 assert.deepEqual([g?.id,g?.here,g?.x,g?.z],[id,true,target.x,target.z],id+' in '+G.cell.id);
}
if(phase==='mill'){
 out();walk({x:2,z:1});talk('harrow','The drowned chapel');
 inside('mill');talk('haskett','The wheel');
 function below(){use(objTo('millrace'));assert.equal(G.cell.id,'millrace');}
 checkGoal('race',objTo('millrace'));
 below();checkGoal('race',actor('wat'));talk('wat','Let go of the sluice','Leave him be.');
 checkGoal('race',objTo('in_mill'));
 inside('mill');checkGoal('race',actor('haskett'));talk('haskett','Little Wat is down there');
 checkGoal('race',objTo('millrace'));
 below();checkGoal('race',actor('wat'));talk('wat','Let go of the sluice','Haskett says the flood is over.');
 checkGoal('race',ob('sluice'));
 use(ob('sluice')); assert.equal(Q.st('race'),30);checkGoal('race',objTo('in_mill'));
 inside('mill');checkGoal('race',actor('haskett'));talk('haskett','The wheel turns');talk('haskett','The flood marks');
 assert.equal(Q.st('race'),100);assert.ok(Q.flag('watRest')&&!Q.flag('watKilled'));
 out();inside('school');checkGoal('flood',actor('gubbins'));talk('gubbins','The water is rising');out();
 assert.equal(Q.st('flood'),20);
 walk({x:2,z:1});talk('harrow','The water is rising');
 inside('hobb');talk('hobb','Trade');press('buy','x_picto');close();
 assert.ok(R.itemCount('x_picto'));out();
 talk('aldous','The water is rising');talk('aldous','The drowned bell');
 talk('aldous','Your boat','For the day');
 assert.equal(Q.st('bell'),20);assert.ok(Gm.boatPaid());mark('The Mill Race');save();
}
if(phase==='lake'){
 assert.ok(Gm.boatPaid());const boat=G.cell.boat;
 trace('dock',pos(boat.ob),X.bellSpot(),pos(p));
 use(boat.ob);step();assert.ok(p.boat);
 function sail(to,r=3){
   const b=S.world.boat;
   for(let i=0;i<1200&&range(to,b)>r;i++){
     G.camYaw=Math.atan2(to.x-b.x,to.z-b.z)-Math.PI;
     step({...blank(),my:Math.min(1,range(b,to)*.105)});
   }
   trace('sail',pos(b),pos(to),G.boatV);assert.ok(range(to,b)<r+.15);
 }
 sail({x:-18,z:272});sail(X.bellSpot());
 for(let i=0;i<56;i++)step();
 assert.ok(boat.haul);Gm.interact();assert.ok(R.itemCount('x_bell'));
 mark('Bell on deck');
 for(let i=0;i<90&&!Gm.thingNow();i++)step();
 const eye=Gm.thingNow();assert.ok(eye,'no sighting');
 for(let i=0;i<27;i++){
   G.camYaw=Math.atan2(eye.x-p.x,eye.z-p.z)-Math.PI;G.camPitch=.08;step();
 }
 G.cam.updateMatrixWorld();assert.ok(R.useItem('x_picto'));Gm.render();
 assert.ok(X.hasPic('thing'));mark('Something in Dunmere');
 sail({x:-30,z:277},4);sail({x:-15,z:264},4);sail(boat.home,2);
 for(let i=0;i<42;i++)step();
 Gm.interact();assert.ok(!p.boat);walk({x:-18,z:222},3);
 until(9);walk({x:2,z:1});talk('harrow','A picture of the thing');
 inside('temple');checkGoal('bell',actor('maren'));talk('maren','The Dunmere bell');
 checkGoal('flood',actor('maren'));talk('maren','A flood watch');
 step();assert.ok(Q.flag('bellHung')&&Q.flag('floodEnd')==='bell');
 assert.equal(S.world.lines.river.end.proper,'rung');
 mark('The flood watch');save();
}

if(phase==='flood'){
  out();inside('watch');talk('ilse','What about the people');out();
  walk({x:2,z:1});
  talk('fenna','Trade');
  for(let i=0;i<8;i++)press('buy','f_apple');
  assert.equal(R.itemCount('f_apple'),8);
  close();
  // Buy the ingredients. The mill-road plot is empty until the garden is built.
  talk('granny','Trade');
  for(const [id,n] of [['i_tuskroot',4],['i_hollin',6],['i_sunwort',2],['p_heal',3]])
    for(let i=0;i<n;i++)press('buy',id);
  close();
  assert.equal(R.itemCount('i_tuskroot'),4);
  function alch(other,id,n){
    const first=R.itemCount(id);
    assert.ok(R.itemCount(other)>=n);
    assert.ok(R.itemCount('i_hollin')>=n);
    press('add','i_hollin');press('add',other);
    for(let i=0;i<n;i++)press('brew');
    if(R.itemCount('i_hollin'))press('un','i_hollin');
    if(R.itemCount(other))press('un',other);
    assert.equal(R.itemCount(id),first+n);
  }
  use(G.cell.objs.find(o=>o.st==='alch'));
  alch('i_tuskroot','p_heal',4);
  const stam=Math.min(R.itemCount('i_hollin'),R.itemCount('i_sunwort'));
  if(stam)alch('i_sunwort','p_stam',stam);
  close();
  checkpoint('provisions');

  talk('brakka','Slip them 20 coin');
  talk('brakka','Travel with me');
  assert.ok(S.followers.includes('brakka'));
  checkpoint('hired');

  walk({x:-250,z:94});
  walk({x:2,z:1});
  walk({x:200,z:5});
  walk({x:249,z:58});while(p.st<96)step();
  walk({x:252,z:68});
  walk({x:271,z:92},1.4,false,()=>G.ents.some(e=>e.mk==="sorrel"&&e.dead));
  const captain=G.ents.find(e=>e.mk==='sorrel'&&e.dead);
  assert.ok(captain,'Sorrel');
  use(captain);press('all');
  assert.equal(R.itemCount('x_spellbook'),1);
  checkpoint('notes recovered');

 walk({x:2,z:1});inside('watch');talk('ilse','Sorrel Gilt is dead');out();
 assert.equal(Q.st('giltcamp'),100);
 for(const id of ['w_sword_steel','a_cuirass_steel','a_helm_steel','sh_kite'])if(R.itemCount(id))R.equip(id);
 trace('kit',S.eq,S.gold,S.inv.map(i=>i.id));train();mark('Gilt camp');save();
}
if(phase==='fall'){
 talk('gant','Trade');
 for(let i=0;i<3;i++)press('buy','k_whet');
 press('buy','k_armorkit');close();
 assert.equal(R.itemCount('k_whet'),3);
 if(!R.itemCount('w_sword_steel')){
  talk('hetta','Trade');press('buy','w_sword_steel');close();R.equip('w_sword_steel');
 }
 trace('kit',S.eq,S.gold);assert.equal(S.eq.weapon,'w_sword_steel');
 const v=S.world.vfall;assert.equal(v.due,9);
 while(dayOf()<v.due)wait(24);
 assert.equal(v.fall?.exit,'south');assert.equal(G.menu,'vfall');
 trace('fall',v.fall);press('go');step();
 assert.equal(X.playerLand(),'south');assert.equal(Q.st('south1'),10);
 assert.equal(v.regionalDue,39);mark('Escape downriver');save();
}
if(phase==='landing'){
 assert.equal(S.track,'south1');
 talk('kaya','I came down the river','Thank you, Warden.');step();
 assert.equal(Q.st('south2'),100);assert.equal(S.track,'south3');
 talk('kaya','I am new here');assert.equal(Q.st('arr_south'),20);
 use(ob('landing'));assert.ok(S.world.ways.landing);until(9);
 walk(spot('stockade'),12);walk(spot('itzala'),12);
 use(ob('itzala'));assert.ok(S.world.ways.itzala);
 use(G.cell.objs.find(o=>o.name==='Temple Notices'));close();
 assert.equal(Q.st('arr_south'),30);train();mark('Itzala');save();
}
if(phase==='temples'){
 inside('sinn');talk('zeli','What is going on');talk('zeli','You look tired');out();
 inside('sstore');talk('ama','Aldous sends his love');out();
 assert.ok(R.itemCount('x_amaletter'));
 talk('ixmel','You rule here?');step();assert.equal(Q.st('south3'),20);
 talk('tahla','You are the Mother-of-Moons');step();
 assert.equal(Q.st('south4'),10);assert.equal(S.track,'south4');
 assert.equal(Q.st('ss_zeli'),10);assert.equal(Q.st('arr_south'),100);
 train();mark('Two Temples');save();
}
function clearEncounter(q,done){
 for(let i=0;i<350&&!done();i++){
    const e=X.southEnemy(q);
    if(e)walk(e,1,false,()=>!X.southEnemy(q)||done());
    step();
 }
 assert.ok(done(),q+' unfinished');
}
if(phase==='apes'){
 walk(spot('itzala'),12);walk(spot('apes'),10);
 const herbs=G.cell.objs.filter(o=>o.id?.startsWith('ape_moss_'));
 assert.equal(herbs.length,6);
 for(const o of herbs.slice(0,5))use(o);
 use(ob('heartseed'));clearEncounter('south4',()=>S.world.south.apesDone);
 use(ob('heartseed'));assert.ok(R.itemCount('x_heartseed'));
 train();mark('Old Grey');
 inside('sinn');talk('zeli','Five moonmoss');out();assert.equal(Q.st('ss_zeli'),100);
 talk('tahla','The Heart-Seed','Keep it, Mother.');step();
 assert.equal(S.world.south.seed,'moon');assert.equal(Q.st('south6'),10);
 mark('The moon-pool');save();
}
if(phase==='steps'){
 use(ob('stepsdoor'));stairs('steps');
 use(ob('steps_satchel'));press('all');
 use(ob('godtablet'));assert.equal(G.menu,'tablet');close();
 out();train();assert.equal(Q.st('south7'),10);
 assert.ok(!Q.st('south8'));until(20);mark('Drowned Steps');save();
}
if(phase==='raid'){
 walk(spot('moontemple'),12,false,()=>!!X.southEnemy('south7'));
 clearEncounter('south7',()=>Q.st('south7')===20);
 assert.equal(S.world.south.raid,'held');train();mark('Moon Temple held');
 talk('tahla','The Thorn Sisters are gone');step();assert.equal(S.track,'south8');
 talk('tahla',"The god's name");step();assert.equal(Q.st('south9'),10);
 assert.equal(S.world.thread.south,1);
 mark('The Green That Counts');save();
}
if(phase==='throne'){
 use(ob('thronedoor'));stairs('thronedeep');train();
 use(ob('throne_medicine'));press('all');mark('Sunken Throne');save();
}
if(phase==='ixmel'){
 use(ob('greenaltar'));assert.equal(G.menu,'ixmel');press('fight');
 fight(X.southTest.ix());assert.equal(Q.st('south10'),100);train();mark('Ixmel');
 for(let i=0;i<60&&!X.southTest.gf();i++)step();
 fight(X.southTest.gf());assert.equal(Q.st('south11'),20);train();mark('Green Father');save();
}
if(phase==='heart'){
 use(ob('greenaltar'));press('sleep');assert.equal(S.world.south.end,'sleep');
 assert.equal(R.itemCount('w_moonspear'),1);out();
 talk('aldous','A letter from Ama');assert.ok(Q.flag('freeRiver'));assert.equal(Q.st('ss_ama'),100);
 const gold=S.gold;talk('tahla','It is finished');step();
 assert.equal(S.gold,gold+800);assert.equal(S.world.southTitle,'Moon-Sworn');
 assert.ok(R.itemCount('a_jaguarhide'));assert.ok(Q.flag('southDone'));
 for(let i=1;i<=12;i++)assert.equal(Q.st('south'+i),100);
 mark('Moon-Sworn');save();
}
if(phase==='return'){
 assert.equal(S.world.southTitle,'Moon-Sworn');assert.equal(S.world.south.letter,'camp');
 until(10);inside('sstore');talk('ama','The net he kept');out();
 assert.equal(Q.st('ss_net'),10);
 use(ob('itzala'));assert.equal(G.menu,'way');press('go','landing');step();
 const purse=S.gold, time=S.clock;
 use(ob('southboat'));step();assert.equal(X.playerLand(),'vale');
 assert.equal(Q.st('ss_net'),10);
 use(ob('riverpost'));press('net');assert.equal(Q.st('ss_net'),20);
 use(ob('riverpost'));press('sail');step();assert.equal(X.playerLand(),'south');
 assert.ok(S.clock-time>=36*60&&S.clock-time<37*60);assert.equal(S.gold,purse);
 use(ob('amanet'));press('moss');assert.equal(Q.st('ss_net'),100);
 const before=R.itemCount('i_moonmoss');
 use(ob('amanet'));assert.equal(R.itemCount('i_moonmoss'),before);
 wait(24);use(ob('amanet'));assert.equal(R.itemCount('i_moonmoss'),before+1);
 assert.ok(R.save()&&R.load());assert.equal(S.world.south.net,'moss');
 assert.equal(S.world.south.netDay,dayOf());assert.equal(S.gold,purse);
 mark('The Net on the Peg');save();
}
