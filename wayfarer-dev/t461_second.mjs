// Pipe the VICTORY line from t460_replay.mjs --export here. Test each of
// the ten New Game Plus starts using the same completed, unmodified slot.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {create,byId,click,focusTitle} from './creator-fixture.mjs';
const input=readFileSync(0,'utf8').split('\n').find(l=>l.startsWith('VICTORY '));
assert.ok(input,'expected t460 victory');
const done=JSON.parse(input.slice(8));
localStorage.setItem('wayfarer-1',done.slot);
localStorage.setItem('wf_plus',done.plus);
window.wfNoCuts=true;
const element=document.createElement;
document.createElement=tag=>{
  const el=element(tag);
  if(tag==='div'){
    el.children=[{style:{}},{style:{}},{style:{}}];el.firstChild=el.children[0];
    el.querySelector=q=>q===".xr"?el.children[0]:q===".xh"?el.children[2]:null;
  }
  return el;
};
document.querySelector ??= ()=>null;
const root='../wayfarer/js/';
const main=readFileSync(new URL(root+'main.js',import.meta.url),'utf8');
for(const m of main.matchAll(/\bimport\s+(?:[^;'"\n]*?\bfrom\s+)?'\.\/([^']+\.js)'/g))await import(root+m[1]);
const {G,S,X,mulberry32}=await import(root+'core.js');
Math.random=mulberry32(114);
const Gm=await import(root+'game.js'),R=await import(root+'rules.js'),screens=await import(root+'screens.js');
const {START}=await import(root+'againwords.js');
const {close}=await import(root+'ui.js');
const {loadFolk,folkReady}=await import(root+'folk.js');
const {plus}=await import(root+'reckon.js');
const RL=await import(root+'realms.js');
X.toast=X.hud=()=>{};delete X.sfx;delete X.bark;
Gm.initWorld(create('canvas'));
G.touch=true;G.input={mx:0,my:0,camDX:0,camDY:0,zoom:0};
await loadFolk();assert.ok(folkReady(),String(window.wfArtErrors));
const h=plus().hero;
const gear=['w_cinderblade','a_basaltplate','x_ring'],skills=['heavy','smith','block'],spells=['fireball','ward','stoneskin'];
const stages={north:'salt2',west:'west4',south:'south1',east:'east2'};
for(const start of ['gold','lich','green','titan','far','north','west','south','east','vale']){
  assert.ok(START[start]);
  console.error('start',start);
  if(G.menu)close();
  localStorage.removeItem('wayfarer-2');
  focusTitle();screens.title();click('neu');
  assert.equal(R.KEY,'wayfarer-2');
  click('kin','varr');click('people','human');click('next');
  click('sex','0');click('ready','3');click('next');click('set','undersigned');click('next');
  byId('crName').value='Cairn';byId('crSeed').value='357142';
  click('next');
  click('start',start);
  for(const k of gear)click('gear',k);
  for(const k of skills)click('skill',k);
  for(const k of spells)click('spell',k);
  click('spell','mend'); // fourth pick stays out
  click('friend','brakka');
  assert.ok(!R.hasSave());click('go');
  if(S.plus.at){
    // Capture the real first save while the trip is still fading in.
    const pending=localStorage.getItem(R.KEY);
    assert.equal(JSON.parse(pending).plus.arriving,'far_'+S.plus.at.join('_'));
    await new Promise(r=>setTimeout(r,130));
    if(start==='titan'){
      const first=S.cell, owner=S.world.realms.own;
      localStorage.setItem(R.KEY,pending);
      focusTitle();screens.title();click('cont','1');
      await new Promise(r=>setTimeout(r,180));
      assert.equal(S.cell,first);
      assert.equal(S.world.realms.own,owner);
    }
  }
  if(start==='vale'){assert.equal(G.menu,'tut');click('go')}
  assert.ok(R.load());
  assert.deepEqual([S.name,S.seed,S.calling,S.plus.start,S.plus.from,S.plus.friend],['Cairn',357142,'undersigned',start,'Rowan','brakka']);
  assert.equal(S.world.approve.brakka,30);
  for(const k of gear)assert.equal(R.itemCount(k),1,k);
  for(const k of spells)assert.ok(S.spells.includes(k),k);
  for(const k of skills)assert.equal(S.skills[k].v,h.skills[k],k);
  assert.ok(!S.spells.includes('mend')&&!S.world.fin&&!S.stats.lastDone&&!S.quests.east11&&!S.world.vfall?.fall);
  assert.equal(S.cell,G.cell.id);
  if(start==='vale')assert.equal(G.cell.dvOf,'toll');
  if(stages[start]){
    assert.equal(X.playerLand(),start);
    const q=stages[start];
    assert.ok(S.quests[q]?.st>0&&S.quests[q].st<100,q);
    assert.equal(S.track,q);
  }
  if(S.plus.at){
    assert.ok(!S.plus.arriving);
    assert.equal(S.cell,'far_'+S.plus.at.join('_'));
    assert.equal(S.lvl,10);
    if(start!=='far'){
      X.questTick(.1);
      assert.ok(G.cell.envoy?.act,'missing envoy '+start);
      const marker=X.tracked();
      assert.deepEqual([marker?.id,marker?.x,marker?.z],['envoy',G.cell.envoy.x,G.cell.envoy.z]);
      G.cell.envoy.act();click('task');
      const orders=S.world.far.rav.task;
      assert.equal(JSON.parse(localStorage.getItem(R.KEY)).world.far.rav.task.land,orders.land);
      assert.equal(X.tracked()?.id,'envoy');
      assert.ok(Number.isFinite(X.tracked()?.x));
      if(start==='gold'){
        // Skip the journeys across the map. Buy the well and report through
        // real interactions, including a repeated input on the old panel.
        const visit=async id=>{
          X.farGo(...id.split('_').slice(1).map(Number));
          await new Promise(r=>setTimeout(r,160));
          assert.equal(G.cell.id,id);
          X.questTick(.1);
        };
        await visit(orders.land);
        assert.equal(X.tracked()?.x,G.cell.errOb.x);
        const cash=S.gold;
        G.cell.errOb.act();click('alt');
        assert.equal(S.gold,cash-250);
        assert.ok(JSON.parse(localStorage.getItem(R.KEY)).world.far.rav.task.done);
        await visit(orders.from);
        assert.equal(X.tracked()?.x,G.cell.envoy.x);
        G.cell.envoy.act();click('pay');click('pay');
        assert.ok(R.load());
        assert.deepEqual([S.gold,S.world.far.rav.rank,S.world.far.rav.done,S.world.far.rav.task],[cash-100,1,1,null]);
      }
      assert.equal(S.world.born,start);
      assert.equal(S.world.far.rav.id,start);
      assert.equal(RL.ownerOf(G.cell.far),RL.RUIN[start]);
    }
  }
  assert.equal(localStorage.getItem('wayfarer-1'),done.slot);
  assert.equal(plus().n,1);
  console.log(start,S.cell,S.track,S.world.born||'',S.pos.x,S.pos.z);
}
assert.equal(Object.keys(START).length,10);
process.exit(0);
