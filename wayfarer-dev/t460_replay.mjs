// Pipe t453_campaign.mjs --all --export-hydra into this test.
// The player waits outside the Vale. All calendar, front, quest and ending
// transitions run in the game. Skip walking within scenes and between seats.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import './scene-fixture.mjs';
const lines=readFileSync(0,'utf8').trim().split('\n');
const slot=lines.find(s=>s.startsWith('CAMPAIGN_SAVE '))?.slice(14) || lines.at(-1);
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
const {S,G,X}=await import(root+'core.js');
const Gm=await import(root+'game.js');
const R=await import(root+'rules.js'), C=await import(root+'combat.js');
const {SPELLS,ITEMS}=await import(root+'data.js');
const {close}=await import(root+'ui.js');
const main=readFileSync(new URL(root+'main.js',import.meta.url),'utf8');
for(const m of main.matchAll(/\bimport\s+(?:[^;'"\n]*?\bfrom\s+)?'\.\/([^']+\.js)'/g)) await import(root+m[1]);
const {dayOf,mulberry32}=await import(root+'core.js');
const RL=await import(root+'realms.js');
const {Q}=await import(root+'quests.js');
const {plus}=await import(root+'reckon.js');
const trace=(...a)=>{if(process.env.TRACE) console.error(...a)};
Math.random=mulberry32(117);
X.toast=X.hud=()=>{}; delete X.sfx; delete X.bark;
document.querySelector ??= ()=>null;
Gm.initWorld(document.createElement('canvas'));
G.titleCam=false;G.input={mx:0,my:0,camDX:0,camDY:0,zoom:0};
localStorage.setItem(R.KEY,slot);
assert.ok(R.load());
assert.deepEqual([S.name,S.seed,Q.st('east11')],['Rowan',100042,100]);
assert.ok(!S.world.fin&&!S.stats.lastDone&&!plus().n);
Gm.startGame();
const tick=()=>{X.questTick(3);if(G.menu==='vfall')press('go');else if(G.menu){trace('panel',G.menu);close()}};
const wait=()=>{Gm.passTime(24,false,true);tick()};
const where=()=>[dayOf(),G.cell.id,G.menu,G.combatT,S.world.vfall?.fall?.day,S.world.realms?.day,S.world.realms?.last,Q.st('last')];
Gm.update(.05); trace('load',where());
tick();
while(!S.world.fin && dayOf()<1500){
  wait();
  if(dayOf()%25===0) trace('day',where(),RL.realmCounts(RL.RW()));
}
const W=RL.RW(), e=S.world.fin;
trace('last',where(),e);
assert.equal(e?.st,10);assert.ok(W.last.share>=.70);
const act=id=>{
  const obj=G.cell.objs.find(o=>o.id==='last_'+id);
  assert.ok(obj?.act,'absent '+id+' at '+where());obj.act();
};
tick();act('clerk');press('go');press('x');
for(let i=0;i<100&&!G.cell.makers;i++)await new Promise(resolve=>setTimeout(resolve,30));
assert.ok(G.cell.makers);
tick();act('one');press('us');press('ask');press('x');
trace('table',where(),e);
for(let t=0;e.st===30&&t<30;t++){
  for(const code of X.lastTest.alive()){
    if(e.yes[code]||e.st!==30)continue;
    for(let i=0;i<W.own.length;i++){
      if(W.own[i]!==code)continue;
      const far=RL.landI(i), row=X.farTalkRows({far,id:far.id},-1).find(r=>r.a==='last');
      if(!row)continue;
      row.fn();press('x');break;
    }
  }
  if(e.st===30)wait();
}
assert.equal(e.st,40);
tick();act('table');
for(const code of Object.keys(e.yes).filter(k=>!W.R[k].end).slice(0,2)){press('l'+code);press('t')}
press('what');press('alone');press('x');
assert.equal(e.st,60);
tick();act('one');press('me');press('n');press('n');
const saved=localStorage.getItem(R.KEY), result=JSON.parse(saved), p=plus();
assert.deepEqual([result.stats.lastDone,result.world.fin.st,result.world.fin.end,result.world.fin.signed],[1,100,'alone','me']);
assert.equal(p.n,1);assert.ok(p.calls.includes('undersigned'));
console.log(JSON.stringify({trigger:W.last,end:dayOf(),yes:e.yes,hero:p.hero.name,skills:p.hero.skills,spells:p.hero.spells,friends:p.hero.friends,gear:p.hero.gear.map(g=>g.id)}));
if(process.argv.includes('--export')){
  process.stdout.write('VICTORY '+JSON.stringify({slot:saved,plus:localStorage.getItem('wf_plus')})+'\n',()=>process.exit(0));
}else process.exit(0);
