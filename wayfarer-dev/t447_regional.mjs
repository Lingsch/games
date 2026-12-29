// Isolated, scripted campaign test. --from-creator drives the title, creator,
// tutorial and delivery before this section. Default mode skips the opening.
// The regional checks stage Vale prerequisites, travel, time and harvest focus,
// skipping extra floors. Inventory, purchases, alchemy and combat use gameplay
// handlers. The scene fixture replaces rendering and browser storage.
import assert from 'node:assert/strict';
import './scene-fixture.mjs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root='../wayfarer/js/';
const {S,G,X,dayOf}=await import(root+'core.js');
const Gm=await import(root+'game.js');
const R=await import(root+'rules.js');
const C=await import(root+'combat.js');
const {Q}=await import(root+'quests.js');
const UI=await import(root+'ui.js');
await import(root+'screens.js');
const {ITEMS}=await import(root+'data.js');
const {NPCS}=await import(root+'people.js');
await import(root+'saltplaces.js');
await import(root+'saltstory.js');
await import(root+'west.js');
const {fallen,daysLeft}=await import(root+'lands.js');
await import(root+'south.js');
await import(root+'east.js');
await import(root+'guide.js');
await import(root+'marks.js');
await import(root+'guide2.js');
await import(root+'arrive.js');
const {LAST}=await import(root+'vfall.js');
const tick=X.questTick;
const {want}=await import(root+'need.js');

// Stub DOM clicks for the escape and barter menus. Use the real handlers.
const create=document.createElement;
document.createElement=tag=>{
  const el=create(tag);
  if(tag==='div'){el.children=[create('i'),create('span'),create('em')];el.firstChild=el.children[0];}
  if(tag==='template'){
    const card=el.content.firstChild;
    card.contains=()=>true;
    card.addEventListener=(k,fn)=>{
      if(k==='click') card.press=(a,id)=>fn({target:{closest:()=>({dataset:{a,id}})}});
    };
  }
  return el;
};
const modal=document.getElementById('modal');
modal.appendChild=child=>modal.current=child;
X.hud=()=>{};
X.toast=()=>{};
delete X.sfx;
delete X.bark;
Gm.initWorld(document.createElement('canvas'));
// --from-opening uses the exact state after the on-foot tutorial and delivery.
// Keep the quick standalone variant available for isolated combat checks.
const creator=process.argv.includes('--from-creator');
const linked=creator || process.argv.includes('--from-opening');
if(linked){
  const runner=fileURLToPath(new URL('t447_opening.mjs',import.meta.url));
  const child=spawnSync(process.execPath,[runner,'--export',...(creator?['--from-creator']:[])],{encoding:'utf8',maxBuffer:8*1024*1024});
  assert.equal(child.status,0,child.stderr);
  const row=child.stdout.split('\n').find(line=>line.startsWith('OPENING_SAVE '));
  assert.ok(row,'opening save was not produced');
  localStorage.setItem(R.KEY,row.slice('OPENING_SAVE '.length));
  assert.ok(R.load());
  assert.deepEqual([S.seed,S.gold,Q.st('first'),Q.st('jam'),S.cell],[100042,100,100,100,'in_temple']);
}else{
  R.newGame({name:'Regional',people:'human',calling:'sellsword',look:{seed:'test'}});
  S.seed=100042;
}
S.opts.diff=1;
S.opts.noDelve=true;
Gm.startGame();
G.input={mx:0,my:0,camDX:0,camDY:0};
const tracked=id=>{
  assert.equal(S.track,id);
  assert.equal(X.tracked()?.id,id);
  assert.ok(Number.isFinite(X.tracked().x) && Number.isFinite(X.tracked().z),id);
};
const topic=(npc,q)=>{
  const a=X.topics(npc).find(t=>t.q===q);
  assert.ok(a,q);
  a.then?.();
  return a;
};
if(linked){
  const exit=G.cell.objs.find(o=>o.to==='vale');
  Gm.enterCell('vale',exit.at);
}else{
  X.guideStart(20);
  topic('ilse','Raiders are holding people under the toll-house');
  topic('maren','Anything need carrying?');
  topic('corwin','Jam, from Sister Maren');
  topic('maren','He said it was adequate');
}
const buy=(key,id,qty)=>{
  X.barter({key,npc:NPCS[key]});
  for(let i=0;i<qty;i++) modal.current.press('buy',id);
  UI.close();
};
buy('fenna','f_apple',8);
buy('granny','p_fire',1);
assert.equal(R.itemCount('f_apple'),8);
assert.ok(S.gold>=0 && S.spells.includes('mend'));
// Script the selection of unowned, unpicked plants from the generated map.
// Take a larger reserve on the long route. Every dose costs two plants.
const healing=linked?27:17,stamina=11;
for(const [kind,qty] of [['hollin',healing+stamina],['tuskroot',healing],['sunwort',stamina]]){
  const plants=G.cell.objs.filter(o=>o.kind==='plant'&&o.plant.kind===kind&&!o.owner);
  plants.sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));
  for(const ob of plants){
    if(R.itemCount('i_'+kind)>=qty)break;
    G.focus={ob};
    Gm.interact();
    assert.ok(X.picked(ob.id));
    for(let i=0;i<16;i++)Gm.update(.025);
  }
}
for(let i=0;i<healing+stamina;i++){
  const herbs=['i_hollin',i<healing?'i_tuskroot':'i_sunwort'];
  assert.ok(herbs.every(id=>R.itemCount(id)>0));
  assert.deepEqual(R.brew(herbs),[i<healing?'p_heal':'p_stam',1]);
}
assert.equal(fallen('vale'),false);
assert.ok(R.save());
const provisions=localStorage.getItem(R.KEY);
// Stage Harron's line at completion while still in the Vale.
Q.set('east1',100);
tick(3);
tick(3);
assert.equal(S.world.vfall.due,8);
Gm.passTime(7*24,false,true);
tick(3);
assert.equal(G.menu,'vfall');
assert.equal(fallen('vale'),true);
assert.equal(want(),1);
assert.equal(S.world.vfall.fall.exit,'east');
modal.current.press('go');
assert.equal(X.playerLand(),'east');
assert.equal(JSON.parse(localStorage.getItem(R.KEY)).track,'east2');
tick(3);
assert.equal(Q.st('arr_east'),10);
assert.ok(want()<1);
tracked('east2');
assert.ok(R.load());
Gm.startGame();
tick(3);
tracked('east2');
topic('gorrum','Where am I?');
tracked('east3');
Gm.enterCell('in_cmine');
// Target the nearest visible enemy, preferring the boss. Read telegraphs and
// incoming bolts and drive the normal update loop with a 25 ms input step.
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function fight(mobs,win,range=13) {
  let held=false,followedHeart=false,sawEngine=false; const p=G.player;
  for (let i=0;i<4400&&!p.dead&&!win();i++){
    const foes=G.ents.filter(e=>mobs.includes(e.mk)&&!e.dead&&!e.gone);
    const target=foes.filter(e=>!G.cell.col.blocksBlow(p,e)&&dist(p,e)<range&&(G.cell.id!=='titanheart'||e.mk==='warengine'||dist(p,e)<6)).sort((a,b)=>Number(b.mk===mobs[0])-Number(a.mk===mobs[0])||dist(p,a)-dist(p,b))[0];
    if(!target && ['emberdeep','titanheart'].includes(G.cell.id)){
      const quest=G.cell.id==='emberdeep'?'east6':'east10';
      const goal=Q.QD[quest].localGoal(G.cell,p);
      assert.ok(goal);
      if(quest==='east10'){
        assert.equal(G.cell.col.blocksBlow(p,goal),false);
        followedHeart=true;
      }
      G.lockOn=null;
      G.camYaw=Math.atan2(goal.x-p.x,goal.z-p.z)-Math.PI;
      Object.assign(G.input,{my:1,mx:0,alt:false,atk:false,atkDown:false,sprint:p.st>61,roll:false});
      Gm.update(.025);tick(.025);
      continue;
    }
    assert.ok(target,mobs[0]);
    if(target.mk==='warengine' && !sawEngine){
      const goal=Q.QD.east10.localGoal(G.cell,p);
      assert.equal(goal.x,target.x);
      assert.equal(goal.z,target.z);
      sawEngine=true;
    }
    const d=dist(p,target);
    // Let the Hydra approach the shore before closing to melee range.
    if(target.mk==='lavahydra' && d>6){
      Gm.update(.025);tick(.025);
      continue;
    }
    G.lockOn=target;
    const incoming=foes.map(e=>e.act).filter(a=>a&&a.tgt===p&&!a.done&&!a.shot).map(a=>a.hitU*a.dur-a.t);
    const block=incoming.some(t=>t>=0&&t<.17),ready=!p.act||p.act.swing&&p.act.done&&p.act.t/p.act.dur>.76,near=d<=ITEMS[S.eq.weapon].reach+.12;
    Object.assign(G.input,{alt:block,my:!near&&!block?1:0,atk:ready&&near&&!block&&!incoming.some(t=>t>=0&&t<.31),sprint:!near&&p.st>30});
    G.input.atkDown=G.input.atk&&!held;
    held=G.input.atk;
    if(!near)G.camYaw=Math.atan2(target.x-p.x,target.z-p.z)-Math.PI;
    const shot=C.shots.some(s=>{
      if(s.owner===p)return false;
      const dx=p.x-s.x,dz=p.z-s.z,t=(dx*s.vx+dz*s.vz)/(s.vx*s.vx+s.vz*s.vz);
      return t>=0&&t<.22&&Math.hypot(dx-s.vx*t,dz-s.vz*t)<.85;
    });
    G.input.roll=Boolean(shot&&(!p.act||p.act.swing&&(p.act.done||p.act.t/p.act.dur<.22))&&p.st>18);
    G.input.mx=G.input.roll?1:0;
    if(G.input.roll){G.input.my=0;G.input.atkDown=false;}
    if(p.st<15&&mobs[0]!=='magmaling'&&R.itemCount('p_stam')) R.useItem('p_stam');
    if(p.hp<(linked?55:45)&&R.itemCount('p_heal'))R.useItem('p_heal');
    if(p.hp<66&&!p.act&&p.mp>=18&&S.spells.includes('mend')) C.castSpell('mend');
    Gm.update(.025);
    tick(.025);
  }
  const boss=G.ents.find(e=>e.mk===mobs[0]);
  assert.ok(!p.dead && win(),mobs[0]+' remaining HP '+Math.ceil(boss?.hp)+' at '+Math.round(p.x)+','+Math.round(p.z));
  if(mobs[0]==='warengine'){
    assert.ok(followedHeart && sawEngine);
    assert.equal(Q.QD.east10.localGoal(G.cell,p),null);
  }
  G.input={mx:0,my:0,camDX:0,camDY:0};
}
assert.equal(G.ents.filter(e=>e.mk==='magmaling').length,5);
fight(['magmaling'],()=>Q.st('east3')===20);
topic('gorrum','The Rock-Mouth is clear');
tracked('east5');
topic('voss','Who are you people?');
topic('voss','Food for Last Ember');
assert.equal(Q.st('east4'),100);
topic('thrain','Your chain');
tracked('east6');
Gm.passTime(24,false,true);
Gm.enterCell('in_cmine');
X.emberDeep();
assert.equal(R.itemCount('p_fire'),1);
R.useItem('p_fire');
fight(['emberlord','firewisp','magmaling'],()=>Q.st('east6')===100);
tracked('east2');
assert.equal(R.itemCount('x_livingember'),1);
topic('gorrum','I have a living ember');
tracked('east7');
assert.equal(Q.st('east2'),100);
assert.ok(R.save());
const beforeAudiences=localStorage.getItem(R.KEY);
Gm.enterCell('vale',G.cells.vale.spots.hydrashore);
X.eastTest.mereTick();
UI.close();
tracked('east8');
const throne=G.cells.vale.objs.find(o=>o.id==='titanseat');
assert.deepEqual([X.tracked().x,X.tracked().z],[throne.x,throne.z]);
X.titanSeat();
UI.close();
tracked('east9');
topic('gorrum','I have chosen').opts.find(o=>o.t.startsWith('The Hydra.')).then();
Gm.passTime(24,false,true);
tracked('east10');
Gm.enterCell('vale',G.cells.vale.spots.titanseat);
X.eastTest.warTick();
assert.equal(Q.QD.east10.localGoal({id:'titanheart'},G.player),null);
fight(['titanking'],()=>Q.st('east10')===100);
function finishEast(title){
  tracked('east11');
  const gold=S.gold;
  const reward=topic('gorrum','It is over');
  assert.equal(S.gold,gold+800);
  reward.then(); // Repeat a stale hand-in callback.
  assert.equal(S.gold,gold+800);
  assert.equal(Q.st('east11'),100);
  assert.equal(S.world.eastTitle,title);
  assert.ok(Q.flag('eastDone'));
  assert.equal(R.itemCount('a_basaltplate'),1);
  assert.equal(R.itemCount('w_cinderblade'),1);
  assert.ok(R.save() && R.load());
  assert.equal(S.world.eastTitle,title);
  console.log('completed',title);
}
finishEast('Hydra-Speaker');
const ending=localStorage.getItem(R.KEY);
// The fallback clock uses the pre-Harron save with no completed Vale line.
R.useSlot(1);
localStorage.setItem(R.KEY,provisions);
assert.ok(R.load());
Gm.startGame();
tick(3);
Gm.passTime(24*LAST,false,true);
tick(3);
assert.equal(G.menu,'vfall');
assert.equal(S.world.vfall.fall.exit,'north');
assert.equal(fallen('vale'),true);
modal.current.press('go');
tick(3);
assert.equal(S.track,'salt2');
assert.equal(X.playerLand(),'north');
assert.equal(Q.st('arr_north'),10);
topic('rose','I came over the pass, from the Vale.');
assert.equal(Q.st('salt3'),10);
assert.equal(daysLeft('north'),null);
assert.equal(daysLeft('east'),29);
Gm.passTime(30*24,false,true);
tick(3);
assert.equal(fallen('north'),false);
assert.equal(fallen('east'),true);
assert.equal(localStorage.getItem(R.SLOTS[0]),ending);
// Simulate the restoration flag independently of the Quiet quest.
S.world.vfall.clean=dayOf();
assert.equal(fallen('vale'),false);

const branch=(source=provisions)=>{
  R.useSlot(2);
  localStorage.setItem(R.KEY,source);
  assert.ok(R.load());
  Gm.startGame();
};
// Stage the other two completed Vale lines and take their real escape exits.
for(const [land,quests] of [['south',['bell','race','proof','flood']],['west',['folly','cellars','ledger','shore']]]){
  branch();
  for(const id of quests) Q.set(id,100);
  tick(3);
  tick(3);
  Gm.passTime(7*24,false,true);
  tick(3);
  assert.equal(G.menu,'vfall');
  assert.equal(S.world.vfall.fall.exit,land);
  modal.current.press('go');
  assert.equal(JSON.parse(localStorage.getItem(R.KEY)).track,land+'1');
  tick(3);
  assert.equal(S.track,land+'1');
  if(land==='south'){
    assert.equal(Q.st('arr_south'),10);
    assert.equal(X.playerLand(),'south');
    assert.equal(R.itemCount('c_veil'),S.look.female?0:1);
    const reply=topic('kaya','I came down the river').opts[0];
    assert.match(reply.t,S.look.female?/Thank you/:/veil/);
    reply.then();
    assert.equal(Q.st('south3'),10);
  }else{
    assert.equal(G.cell.id,'warshaft');
    X.tunnelWest();
    assert.equal(G.cell.id,'undercity');
    assert.equal(Q.st('west2'),10);
  }
}
// Existing arrivals and manual choices stay untouched.
branch();
Gm.enterCell('vale',G.cells.vale.spots.cragholm);
tick(3);
assert.equal(S.track,'arr_east');
// The floor also leads to the circle without a Vale fall. Stage the fight,
// trigger its portal, then try explicitly disabling the compass or changing tasks.
for(const choice of ['none','arr_east']){
  branch();
  Q.set('east1',10);
  S.track=choice==='none'?'none':'east1';
  X.eastTest.trap();
  tick(3);
  assert.equal(S.track,choice==='none'?'none':'east2');
  assert.equal(Q.st('arr_east'),10);
  if(choice==='arr_east') X.follow('arr_east');
  topic('gorrum','Where am I?');
  assert.equal(S.track,choice);
}
// Visit the Titan first, then pursue the two alternate endings.
let titanEnding;
for(const [choice,place] of [['The Titan.','hydrashore'],['Neither.','titanseat']]){
  branch(beforeAudiences);
  Gm.enterCell('vale',G.cells.vale.spots.titanseat);
  X.titanSeat();
  UI.close();
  tracked('east7');
  Gm.enterCell('vale',G.cells.vale.spots.hydrashore);
  X.eastTest.mereTick();
  UI.close();
  tracked('east9');
  const options=topic('gorrum','I have chosen').opts;
  options.find(o=>o.t.startsWith(choice)).then();
  const side=choice==='The Titan.'?'titan':'neither';
  for(const stale of options)stale.then();
  assert.equal(S.world.east.side,side);
  assert.equal(R.itemCount('x_hydrachain'),side==='titan'?1:0);
  tracked('east10');
  const dest=side==='neither'?G.cells.vale.objs.find(o=>o.id==='heartdoor'):G.cells.vale.spots[place];
  assert.deepEqual([X.tracked().x,X.tracked().z],[dest.x,dest.z]);
  Gm.passTime(24,false,true);
  Gm.enterCell('vale',G.cells.vale.spots[place]);
  if(choice==='The Titan.'){
    assert.equal(R.itemCount('x_hydrachain'),1);
    X.eastTest.warTick();
    fight(['lavahydra','hydrahead'],()=>Q.st('east10')===100,36);
    assert.equal(R.itemCount('x_hydrachain'),0);
    finishEast('Titan-Friend');
    titanEnding=localStorage.getItem(R.KEY);
  }else{
    assert.equal(Q.QD.east10.localGoal({id:'titanheart_d1'},G.player),null);
    X.heartDoor();
    assert.equal(G.cell.id,'titanheart');
    const right=Q.QD.east10.localGoal(G.cell,{x:1,z:15});
    assert.ok(right.x>0 && !G.cell.col.blocksBlow({x:1,z:15},right));
    fight(['warengine','magmaling','hollowshell'],()=>Q.st('east10')===100,36);
    finishEast('Breaker of Chains');
  }
}
// Restore a pre-fix save after the combat checks so this extra world load
// does not consume the next fight's seeded random numbers.
branch(titanEnding);
R.addItem('x_hydrachain',1);
assert.equal(R.itemCount('x_hydrachain'),1);
assert.ok(R.save() && R.load());
Gm.startGame();
assert.equal(R.itemCount('x_hydrachain'),0);
assert.ok(Q.flag('circleLit'));
assert.equal(S.world.eastTitle,'Titan-Friend');
assert.equal(localStorage.getItem(R.SLOTS[0]),ending);
console.log(creator?'From character creation.':linked?'From on-foot opening.':'Quick scenario.','PASS: four escapes, regional clock, ordinary arrival, all three Cinderlands endings, three isolated slots.');
