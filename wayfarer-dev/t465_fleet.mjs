// Node 24. Stage Wright's completed warship, the four allies and salt13.
// Sail and fight through game update, use and attack. Test two opposing
// fleets, a mid-battle reload, different slots, death and the landing save.
import assert from 'node:assert/strict';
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
const root='../wayfarer/js/';
const {S,G,X,dayOf,on,mulberry32}=await import(root+'core.js');
const Gm=await import(root+'game.js');
const R=await import(root+'rules.js');
const {ITEMS}=await import(root+'data.js');
const {close}=await import(root+'ui.js');
for(const name of ['quests','screens','grades','magic','saltplaces','seadungeons','saltstory','saltwar','saltend','west','westwar','south','east','lines','vfall','arrive','marks','guide2','realms','need','delve','guide','tut','elements','bow2','arcana','perks','fight','foes','armory','perkwork','shops','supplies']) await import(root+name+'.js');
const {Q}=await import(root+'quests.js');
Math.random=mulberry32(110);
X.hud=X.toast=()=>{};
delete X.sfx;
delete X.bark;
Gm.initWorld(document.createElement('canvas'));
G.titleCam=false;
const step=(input={},dt=.05)=>{
  G.input={mx:0,my:0,camDX:0,camDY:0,zoom:0,...input};
  Gm.update(dt);X.questTick(dt);
};
function stage(villain=false){
  R.newGame({name:'Captain',people:'human',calling:'sellsword'});
  S.seed=100042;
  S.pos={x:0,z:-1084,yaw:-Math.PI/2};
  S.world.shipName='Skylark';
  S.world.adm={path:'defy',final:'ally',rep:0};
  Object.assign(S.world.flags,{tutDone:1,warship:1,allyMerfolk:1,allyPirates:1,allyCompany:1,northOpen:1});
  if(villain){
    S.world.adm.final='villain';
    S.world.flags.navyLost=1;
    S.world.boats={ship:{x:-12,z:-1084,yaw:Math.PI,on:false}};
  }
  Q.set('salt13',10);S.track='salt13';
  Gm.startGame();step();
}
stage();
const {sailToMourne}=await import('./coast-sail.mjs');
const F=X.fleetTest;
let reloaded=false, mid;
const profile=()=>{
  const result=F.ghosts.filter(g=>!g.sunk).map(g=>[g.hp,g.x,g.z,g.yaw]);
  return {sunk:S.stats.shipsSunk||0,fleet:result};
};
function checkpoint(){
  if(reloaded||!(S.stats.shipsSunk>=1 && F.ghosts.some(g=>!g.sunk)))return;
  assert.ok(R.save());
  mid=localStorage.getItem(R.KEY);
  const expected=profile();
  assert.ok(R.load());
  Gm.startGame();
  assert.equal(G.cell.boat,F.SB());
  assert.ok(G.player.boat&&G.camDist>=13);
  X.questTick(.01);
  assert.deepEqual(profile(),expected);
  assert.equal(F.allyShips.length,2);
  reloaded=true;
}
const data=sailToMourne({step,checkpoint,log:console.log});
assert.ok(reloaded);
assert.equal(data.sunk,3);
assert.ok(data.shots>0);
assert.equal(Q.st('salt14'),10);
assert.equal(F.allyShips.length,0);
assert.ok(!S.world.seaBattle);
assert.equal(JSON.parse(localStorage.getItem(R.KEY)).quests.salt13.st,100);
const landing=G.cell.spots.mournelanding;
assert.ok(R.save()&&R.load());
Gm.startGame();step();
assert.ok(!G.player.boat&&!G.player.swim);
assert.ok(Math.hypot(G.player.x-landing.x,G.player.z-landing.z)<20);
console.log('voyage ok',data);
const savedWinner=localStorage.getItem(R.KEY);
const C=await import(root+'combat.js');
R.useSlot(1);
localStorage.setItem(R.KEY,mid);
assert.ok(R.load());
Gm.startGame();step();
assert.equal(F.ghosts.length,2);
assert.equal(F.allyShips.length,2);
// Same tab, other slot. Switching to a new fisherman must restore the Patience
// without the old captain's guns, enemies, or ship position.
R.useSlot(2);
R.newGame({name:'Harbour',people:'human',calling:'sellsword'});
Gm.startGame();step();
assert.ok(!G.player.boat&&!G.cell.boat.key&&G.cell.boat.ob.name==='The Patience');
assert.equal(F.SB().grp.visible,false);
assert.ok(!F.ghosts.length&&!F.allyShips.length&&!F.balls.length&&!X.endTest.battle());
R.useSlot(1);assert.ok(R.load());
Gm.startGame();step();
assert.ok(G.player.boat&&G.cell.boat===F.SB());
// Stage a lethal hit on the active ship. Death UI is skipped, but the
// ordinary kill, temple fee, twelve hours, and autosave still run.
delete X.died;
const clock=S.clock, cash=S.gold;
C.kill(G.player,null);
Gm.reviveAtTemple(5);
assert.equal(S.clock,clock+720);
assert.equal(S.gold,cash-5);
assert.ok(!G.player.boat&&!F.ghosts.length&&!F.allyShips.length&&!F.balls.length);
assert.ok(R.load());
assert.equal(S.world.boat.on,false);
assert.deepEqual([S.world.boat.x,S.world.boat.z],[-5,-1084]);
assert.equal(S.world.seaBattle.ships.filter(s=>s.hp>0).length,2);
assert.equal(Q.st('salt13'),10);
assert.equal(localStorage.getItem(R.SLOTS[0]),savedWinner);
console.log('slot, death, crew return and persistence checks passed');
// A legacy berth and the Admiral fighting for Orvane instead of the player.
stage(true);
assert.equal(F.SB().ob.x,-5);
const foe=sailToMourne({step,log:console.log});
assert.equal(foe.sunk,5);
assert.equal(Q.st('salt14'),10);
console.log('flagship and old berth checks passed',foe);
process.exit(0);
