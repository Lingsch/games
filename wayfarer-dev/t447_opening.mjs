// Fixed-seed Fair opening. A small DOM shim captures the real menu handlers.
// After newGame, movement and interaction go through the world update and
// nearby focus list. No scene jumps, damage injection or grants on this route.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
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
const {S,G,X}=await import(root+'core.js');
const Gm=await import(root+'game.js');
const R=await import(root+'rules.js');
const {Q}=await import(root+'quests.js');
await import(root+'screens.js');
await import(root+'guide.js');
await import(root+'guide2.js');
await import(root+'delve.js');
await import(root+'tut.js');
const {BUILDINGS}=await import(root+'places.js');
X.toast=msg=>assert.doesNotMatch(msg,/save failed/i);
delete X.bark;
delete X.sfx;
X.hud=()=>{};
Gm.initWorld(document.createElement('canvas'));
if(process.argv.includes('--from-creator')){
  const runner=fileURLToPath(new URL('t449_creator.mjs',import.meta.url));
  const child=spawnSync(process.execPath,[runner,'--export',...(process.argv.includes('--human')?['--human']:[])],{encoding:'utf8'});
  assert.equal(child.status,0,child.stderr);
  const row=child.stdout.split('\n').find(line=>line.startsWith('CREATOR_SAVE '));
  assert.ok(row,'creator save was not produced');
  localStorage.setItem(R.KEY,row.slice('CREATOR_SAVE '.length));
  assert.ok(R.load());
  assert.deepEqual([S.name,S.calling,S.seed,S.cell],['Rowan','sellsword',100042,'toll_d1']);
  Gm.startGame();
}else{
  R.newGame({name:'Rowan',people:'human',calling:'sellsword',look:{seed:'test'}});
  S.seed=100042;
  Gm.startGame();
  X.intro();
  press('go');
}
S.opts.hints=false;
assert.equal(S.opts.diff??1,1);
G.input={mx:0,my:0,camDX:0,camDY:0};
const p=G.player;
const pos=o=>[+o.x.toFixed(1),+o.z.toFixed(1)];
const goal=()=>X.guideTest.goal();
const step=(dt=.05)=>{Gm.update(dt);X.questTick(dt)};
step();

const {ITEMS}=await import(root+'data.js');
const {close}=await import(root+'ui.js');
const dist=o=>Math.hypot(p.x-o.x,p.z-o.z);
const point=(x,z)=>({x,z});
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
function walk(...points){for(const xy of points)walkTo(point(...xy));}
assert.equal(S.track,'first');
X.follow('first');
assert.equal(goal(),null);
X.follow('first');
walk([-29,-21],[-29,-32]);
for(let i=0;i<3;i++){use(object('cell0'));press('force');}
assert.ok(G.cell.dv.gates[0].open);
walk([-10,-32]);use(object('kit'));
assert.equal(S.gold,30);
walk([15,-32],[32,-32]);
use(object('lev2'));
walk([32,-18],[32,-12],[24,-12]);
use(object('key3'));
walk([20,-8],[20,0]);
use(object('door3'));
walk([10,0]);
use(object('br4_1'));use(object('br4_0'));use(object('br4_2'));
walk([-8,0],[-20,0],[-40,0],[-40,-4],[-31,-4],[-31,0],[-32,12],[-32,24]);
use(object('rest6'));
walk([-32,32],[-17,32],[-4,32],[-4,36],[8,36]);
use(object('lev7'));
assert.match(goal().text,/Gaoler/);
walk([4,36],[4,32],[20,32],[32,32]);
assert.match(goal().text,/Leave the toll-house/);
use(object('door'));
assert.equal(G.cell.id,'vale');
walk([2,32],[2,-20]);
use(object('in_watch'));
function talk(key,line){
 const npc=actor(key);
 assert.ok(npc,key);
 const g=goal();
 assert.ok(g.here&&!g.away,key+' should be marked inside');
 assert.deepEqual([g.x,g.z],[npc.x,npc.z]);
 assert.ok(g.text.includes(npc.name),key);
 // The map still uses world coordinates while the compass points to the NPC.
 const door=BUILDINGS[G.cell.id.slice(3)].door;
 const map=X.tracked();
 assert.deepEqual([map.x,map.z],[door.x,door.z]);
 use(npc);
 const button=[...modal.firstElementChild.markup.matchAll(/data-a="(a[0-9]+)">([^<]*)<\/button>/g)].find(m=>m[2].includes(line));
 assert.ok(button,line+' unavailable');
 press(button[1]);
 close();
}
talk('ilse','Raiders are holding people');
assert.equal(S.gold,70);
walk([0,0]);use(object('vale'));
use(object('board'));close();
assert.equal(Q.st('first'),40);
walk([2,-14],[2,-19]);use(object('in_inn'));
talk('marta','What is going on round here?');
walk([-2,3],[0,3]);use(object('vale'));
walk([2,-19],[2,0],[29,0]);use(object('in_temple'));
talk('maren','Anything need carrying?');
assert.equal(R.itemCount('x_marenjam'),1);
walk([0,0]);use(object('vale'));
walk([29,0],[46,0],[180,0],[196,3],[225,-28],[238,-100]);
use(object('in_tower'));
talk('corwin','Jam, from Sister Maren');
walk([0,2]);use(object('vale'));
walk([238,-100],[225,-28],[196,3],[180,0],[46,0],[29,0]);
use(object('in_temple'));talk('maren','He said it was adequate');
assert.equal(S.gold,100);
assert.ok(S.spells.includes('mend'));
assert.equal(R.itemCount('p_heal'),2);
assert.ok(R.save()&&R.load());
assert.deepEqual([S.gold,Q.st('jam'),Q.st('first'),S.cell],[100,100,100,'in_temple']);
assert.ok(S.spells.includes('mend'));
// Optional isolated handoff to the longer regional test. Avoid any disk save.
if(process.argv.includes('--export')){
  process.stdout.write('OPENING_SAVE '+localStorage.getItem(R.KEY)+'\n',()=>process.exit(0));
}else{
  console.log({frames,health:p.hp,coin:S.gold,level:S.lvl,heals:R.itemCount('p_heal'),mend:true});
  process.exit(0);
}
