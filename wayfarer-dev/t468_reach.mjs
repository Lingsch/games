// Run with Node 24. Creator, Folly, Red Reach and Deepcut.
// One character across fresh processes. Only the saved slot crosses stages.
// Uses known routes, UI actions, actual game combat and an accelerated fade.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {pilot} from './campaign-pilot.mjs';
import assert from 'node:assert/strict';
const phase=process.argv[2];
const stages=['folly','party','shaft','city','lift','work','dust','wagon','war','siege','mine','crane','core','home','water'];
if(!phase){
 let input;
 for(const stage of ['opening',...stages]){
   const args=stage==='opening'?[fileURLToPath(new URL('t447_opening.mjs',import.meta.url)),'--from-creator','--export']:[fileURLToPath(import.meta.url),stage];
   const child=spawnSync(process.execPath,args,{input,encoding:'utf8',maxBuffer:16*1024*1024});
   if(process.env.TRACE||child.status!==0)process.stderr.write(child.stderr||'');
   const lines=(child.stdout||'').trim().split('\n');
   for(const line of lines)if(!/^(OPENING|REACH)_SAVE /.test(line))console.log(line);
   assert.equal(child.status,0,'stopped at '+stage);
   input=lines.find(l=>/^(OPENING|REACH)_SAVE /.test(l))?.replace(/^[A-Z_]+ /,'');
   assert.ok(input,'missing slot after '+stage);
 }
 console.log('Red Reach completed and reloaded.');
 process.exit(0);
}
assert.ok(stages.includes(phase));
const {G,S,X,dayOf,hourOf,R,Q,p,D,step,walk,use,talk,checkpoint,press,close,objTo,runFloor,pos,range,trace,st,blank}=await pilot({west:true});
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
 assert.ok(R.save());process.stdout.write('REACH_SAVE '+localStorage.getItem(R.KEY)+'\n',()=>process.exit(0));
}
step();train();mark('arrival');

if(phase==='folly'){
 out();walk({x:2,z:1});
 talk('thorne','Your tower');
 talk('plumb','Come down');
 talk('plumb','Gharro wants his plans','Here is sixty coin.');
 assert.ok(R.itemCount('x_plans'));
 talk('thorne','Your plans');assert.equal(S.gold,190);
 talk('plumb','The hole under the hill');assert.equal(Q.st('west1'),10);
 X.follow('west1');
 mark('Folly');save();
}
if(phase==='party'){
  walk({x:2,z:1});
  talk('fenna','Trade');
  for(let i=0;i<8;i++)press('buy','f_apple');
  assert.equal(R.itemCount('f_apple'),8);
  close();
  const plants=G.cell.objs.filter(o=>o.kind==='plant'&&!o.owner&&Math.hypot(o.x+120,o.z-97)<25);
  const priority=['hollin','sunwort','tuskroot'];
  for(const o of plants.filter(o=>priority.includes(o.plant.kind)).sort((a,b)=>a.x-b.x)){
    use(o);assert.ok(X.picked(o.id));
  }
  checkpoint('harvest');
  talk('granny','Trade');
  for(let i=0;i<4;i++)press('buy','i_tuskroot');
  close();
  assert.equal(R.itemCount('i_tuskroot'),5);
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
  alch('i_tuskroot','p_heal',5);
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
  talk('gant','Trade');
  for(let i=0;i<4;i++)press('buy','k_whet');
  press('buy','k_armorkit');close();
  assert.equal(R.itemCount('k_whet'),4);
  mark('Party');save();
}
if(phase==='shaft'){
 use(ob('follyhatch'));stairs('warshaft');train();mark('War Shaft');
 use(ob('tunnelwest'));assert.equal(G.cell.id,'undercity_d1');save();
}
if(phase==='city'){
 stairs('undercity');train();mark('Undercity');save();
}
if(phase==='lift'){
 const boss=G.ents.find(e=>e.mk==='enginewarden');
 talk('ell','What are you doing down here?');
 for(const o of G.cell.objs.filter(o=>o.id?.startsWith('gear')))use(o);
 if(!boss.dead)fight(boss);
 assert.equal(Q.st('west2'),100);
 talk('ell','Thank you, Quartermaster');
 use(ob('liftup'));talk('pask','Were you waiting for me?','Lead on, Deputy.');
 assert.equal(Q.st('west4'),20);
 inside('iwsheriff');talk('vantry','Pask sent me');assert.equal(Q.st('west4'),100);
 train();mark('Ironwater');save();
}
function battle(quest,roster){
 for(let i=0;i<650&&Q.st(quest)===10;i++){
   const foes=roster().filter(e=>!e.dead&&!e.gone&&!e.yielded);
   foes.sort((a,b)=>range(p,a)-range(p,b));
   if(foes.length){
     const m=foes[0];
     walk(m,1.3,false,()=>m.dead||m.gone||m.yielded);
   }
   step();
 }
 assert.equal(Q.st(quest),20,quest);
}
function contract(q,at){
 const a=X.westWarTest.AMB.find(a=>a.q===q);
 walk(at,9,false,()=>a.ents.length>0);
 battle(q,()=>a.ents);
 train();mark(q);
}
if(phase==='work'){
 talk('vantry','Any work for a stranger?');step();
 assert.equal(Q.st('west5'),10);assert.equal(S.track,'west5');
 out();mark('Water Rights');save();
}
if(phase==='dust'){
 contract('west5',spot('dustwell'));
 inside('iwsheriff');const prior=S.gold;
 talk('vantry','The Dust Well','One of them');step();
 assert.equal(S.gold,prior+150);assert.equal(S.track,'west8');
 until(9);out();
 inside('iwsmith');talk('brann','Mend my gear','Mend it all');
 assert.equal(X.condOf(S.eq.weapon),1);
 mark('Dust Well');save();
}
if(phase==='wagon'){
 out();
 talk('ruby','You are Ruby Carn');talk('ruby','Got any work?');step();
 assert.equal(S.track,'west6');
 contract('west6',{x:-950,z:-180});assert.ok(R.itemCount('x_humore')>=3);
 const prior=S.gold;talk('ruby','The ore');step();
 assert.equal(S.gold,prior+220);assert.ok(X.westBlastReady());
 assert.equal(S.track,'west8');mark('Ore wagon');save();
}
if(phase==='war'){
 inside('iwsmith');talk('brann','Trade');
 press('buy','w_sword_steel');close();
 assert.ok(R.itemCount('w_sword_steel'));R.equip('w_sword_steel');
 assert.equal(S.eq.weapon,'w_sword_steel');
 out();inside('iwstore');talk('hix','Trade');
 for(let i=0;i<4;i++)press('buy','p_heal');
 close();out();inside('iwsheriff');
 talk('vantry','The blast at Deepcut');
 talk('vantry','I have chosen','I will guard the blast.');
 assert.equal(S.world.westSide,'combine');
 assert.equal(Q.st('west8'),20);wait(24);until(20);
 assert.equal(Q.st('west9'),10);
 mark('The blast');save();
}
if(phase==='siege'){
 out();battle('west9',()=>X.westWarTest.wake()?.ents||[]);
 train();mark('Ironwater held');
 inside('iwsheriff');const prior=S.gold;
 talk('vantry','Ironwater held');step();
 assert.equal(S.gold,prior+300);assert.equal(S.track,'west10');
 until(9);out();inside('iwsmith');
 talk('brann','Mend my gear','Mend it all');
 talk('brann','Trade');for(let i=0;i<4;i++)press('buy','k_whet');close();
 out();inside('iwstore');talk('hix','Trade');for(let i=0;i<2;i++)press('buy','p_heal2');close();
 mark('The order');save();
}
if(phase==='mine'){
 out();use(ob('deepcutgate'));stairs('deepcut');train();mark('Deepcut');save();
}
if(phase==='crane'){
 use(ob('cranespot'));assert.equal(G.menu,'crane');press('kill');
 fight(G.ents.find(e=>e.mk==='cranelistener'&&e.deepcutBattle));
 assert.equal(S.world.craneEnd,'fought');assert.equal(Q.st('west12'),10);
 train();mark('Crane');save();
}
if(phase==='core'){
 use(ob('enginecore'));fight(G.ents.find(e=>e.mk==='countingengine'&&e.deepcutBattle));
 assert.equal(Q.st('west12'),20);train();mark('The Counting Engine');save();
}
if(phase==='home'){
 use(ob('enginecore'));assert.equal(G.menu,'heart');press('shut');
 assert.equal(Q.st('west13'),10);assert.equal(R.itemCount('w_stariron'),1);
 out();inside('iwsheriff');
 const purse=S.gold;talk('vantry','It is finished');step();
 assert.equal(Q.st('west13'),100);assert.equal(S.gold,purse+900);
 assert.ok(R.save()&&R.load());
 assert.equal(S.world.westTitle,'Marshal of the Reach');
 assert.equal(S.world.heartEnd,'shut');assert.ok(Q.flag('westDone'));
 assert.equal(R.itemCount('x_marshalstar'),1);
 assert.equal(R.itemCount('w_stariron'),1);
 assert.equal(S.gold,purse+900);
 for(let i=1;i<=13;i++)if(i!==7)assert.equal(Q.st('west'+i),100);
 mark('Marshal of the Reach');save();
}

if(phase==='water'){
 out();
 function board(){
   const town=spot('ironwater');
   use(G.cell.objs.find(o=>o.kind==='board'&&range(town,o)<12));
   const index=X.boardItems().findIndex(b=>b.title==='Water for the Dry Road');
   assert.ok(index>=0);press('rd',String(index));close();
 }
 board();assert.equal(Q.st('wl_water'),10);
 use(ob('starwreck'));assert.equal(Q.st('wl_water'),20);
 walk({x:-1000,z:30},6);
 use(ob('dustpump'));assert.equal(Q.st('wl_water'),40);
 const gold=S.gold;board();assert.equal(S.gold,gold+120);
 assert.ok(R.save()&&R.load());assert.equal(Q.st('wl_water'),100);
 assert.equal(S.gold,gold+120);mark('Dust Well running');save();
}
