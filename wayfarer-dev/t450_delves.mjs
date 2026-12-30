import assert from 'node:assert/strict';
import './scene-fixture.mjs';
const { G, S, X } = await import('../wayfarer/js/core.js');
const R = await import('../wayfarer/js/rules.js');
const Gm = await import('../wayfarer/js/game.js');
const C = await import('../wayfarer/js/combat.js');
const { MOBS, ITEMS } = await import('../wayfarer/js/data.js');
const { PLANS, layPlan, prove } = await import('../wayfarer/js/delveplan.js');
for (const name of ['quests','magic','seadungeons','delve','guide','landmap','wreck']) await import('../wayfarer/js/' + name + '.js');
const { DELVE, layout, legacyLayout } = X.delveTest;
const { delveGoal, bearing } = X.guideTest;
const saveAndLoad = () => { assert.ok(R.save() && R.load()); Gm.startGame(); };
const dir = [[0,1],[0,-1],[1,0],[-1,0]];
function walk(map, walls) {
  const j = map.findIndex(r => /[Eu]/.test(r)), i = map[j].search(/[Eu]/);
  const q = [[i,j,0]], dist = new Map([[i+','+j,0]]), marks = {};
  for (const [x,y,d] of q) {
    const ch = map[y][x];
    (marks[ch] ??= []).push(d);
    for (const [dx,dy] of dir) {
      const u = x+dx, v = y+dy, k = u+','+v;
      if (dist.has(k) || walls.includes(map[v]?.[u] || '#')) continue;
      dist.set(k,d+1); q.push([u,v,d+1]);
    }
  }
  return marks;
}
function check({map, meta}, first, label) {
  const hidden = walk(map, '#SD'), found = walk(map, '#D');
  assert.ok(hidden['>'] && hidden['@'] && !hidden.$ && found.$, label);
  const [u,v] = meta.discovery.seam, [dx,dy] = meta.discovery.face;
  assert.equal(map[v][u],'S'); assert.notEqual(map[v+dy][u+dx],'#');
  if (map.some(r => r.includes('D'))) {
    assert.equal(hidden['!']?.length,1,label);
    const save = hidden['!'][0] - walk(map,'#S')['!'][0];
    assert.ok(save >= 6,label+' return gate '+save);
  }
  if (label !== 'toll' && label !== 'fallback') {
    assert.ok(!prove(map.map(r => r.replaceAll('D','#')),meta,first),label);
  }
}
const floors = [];
const savings = [], shapes = new Set();
for (const [id,D] of Object.entries(DELVE)) for (let f = 1; f <= D.floors; f++) {
  const plan = layout(id,f), {map,meta} = plan;
  floors.push([id,D,f,plan]);
  check(plan, f===1, id);
  shapes.add(map.map(row=>row.replace(/[^#]/g,'.')).join(''));
  if (id === 'toll') continue;
  assert.ok(!prove(map.map(r=>r.replace(/[Do]/g,'#')),meta,f===1),id);
  const before = walk(map,'#GDS'), after = walk(map,'#SD');
  assert.ok(!before['>'] && !before['!'] && (before.L || before.k || before.F?.length===3),id);
  if (f===1) { const [i,j] = meta.landing; assert.ok('.E'.includes(map[j][i])); }
  assert.ok(after.R && after.N && after.c,id);
  assert.equal(!!after.M, f===D.floors);
  for (const mob of Object.values(meta.placements)) assert.ok(MOBS[mob] && D.mobs.includes(mob),mob);
  savings.push(after['>'][0] - walk(map,'#S')['>'][0]);
}
assert.equal(shapes.size,27);
let tested = 0, cuts = 0;
const pool = ['rat','golem','skelarcher','skeleton'];
for (const type of [...PLANS,'fallback']) for (let seed=1; seed<=50; seed++) {
  const f=seed%3+1, big=!!(seed%2);
  const base = type==='fallback' ? null : layPlan(type,seed,f,{big,last:f===3});
  if (!base && type!=='fallback') continue;
  DELVE.fdfake = { R:3, mobs:pool, floors:3, lay:()=>base };
  const plan = layout('fdfake',f);
  check(plan,f===1,type);
  assert.deepEqual(layout('fdfake',f).map,plan.map);
  if (plan.meta.discovery.saved) cuts++;
  const ref = base || legacyLayout('fdfake',f);
  for (const ch of 'mMNFkLBG') assert.equal(plan.map.join('').split(ch).length,ref.map.join('').split(ch).length,type+ch);
  tested++;
}
delete DELVE.fdfake;
console.log({ named:floors.length, generated:tested, cuts, shortest:Math.min(...savings), longest:Math.max(...savings) });
X.toast = X.hud = X.say = () => {};
delete X.sfx; G.input = {};
Gm.initWorld(document.createElement('canvas'));
R.newGame({name:'Kestrel',people:'human',calling:'sellsword',look:{seed:'test'}});
G.titleCam = false; Gm.startGame();
const step = (o, offset=1) => {
  const p=G.player; p.x=o.x; p.z=o.z+offset; p.y=0; p.yaw=Math.PI;
};
function use(o) {
  assert.ok(o);
  step(o);
  const p=G.player;
  if (o.id?.endsWith('_seam')) {
    const [dx,dz]=G.cell.dv.discovery.face;
    p.x=o.x+dx; p.z=o.z+dz; p.yaw=Math.atan2(-dx,-dz);
  }
  const focus=Gm.nearbyChoices().find(f=>f.ob===o);
  assert.ok(focus, o.id); G.focus=focus; Gm.interact();
}
const by = id => G.cell.objs.find(o=>o.id===G.cell.id+'_'+id);
const canvas={width:800,getContext:()=>new Proxy({}, {get:(o,k)=>k==='measureText'?()=>({width:12}):()=>{}})};
let enemies=0, runes=0;
for (const [id,D,f,plan] of floors) {
  const cid=id+'_d'+f;
  Gm.enterCell(cid);
  const c=G.cell, T=c.dv, q=c.grid, d=T.discovery;
  assert.equal(c.id,cid); assert.equal(S.world.dv[cid].routeVersion,1);
  assert.ok(T.seam && T.cache.gone && T.syncMark);
  assert.equal(c.mobs.length, plan.map.join('').match(/[mM]/g)?.length || 0);
  for (const [item] of T.cache.items) assert.ok(ITEMS[item],item);
  for (const e of G.ents) if (e.dkey?.startsWith(cid+'_m')) {
    enemies++;
    if(id!=='toll'){
      e.yaw=Math.atan2(G.player.x-e.x,G.player.z-e.z);
      assert.ok(!C.perceives(e,G.player),cid+' spawn sight '+e.mk);
    }
    if(e.mk==='bigspider') assert.ok(e.def.loot.every(([id])=>id!=='x_queensac'));
    if(e.mk==='pirate' || e.mk==='piratebow') assert.ok(C.hostile(e,G.player));
  }
  const mini=G.ents.find(e=>e.mini);
  if(mini && id==='kell') assert.equal(mini.hpMax,448);
  if(mini && id==='warshaft') assert.equal(mini.hpMax,407);
  if(mini && id==='catacombs') assert.equal(mini.hpMax,202);
  if (process.env.WF_ATLAS) console.log('FLOOR '+JSON.stringify({id,cid,f,total:D.floors,title:D.name,theme:D.theme,name:d.name,
    map:plan.map,clue:d.clue,lock:d.lock,cache:d.cache,mark:d.mark,hint:d.hint,
    items:T.cache.items.map(([id,n])=>[ITEMS[id].name,n]),
    mobs:c.mobs.map(e=>[Math.round((e.x-2)/4+q.cols/2),Math.round((e.z-2)/4+q.rows/2),e.mini||MOBS[e.mob].n,!!e.mini,e.mob,MOBS[e.mob].ai]),
    gates:plan.meta.gates, saving:walk(plan.map,'#SD')['>'][0]-walk(plan.map,'#S')['>'][0]}));
  if (id!=='toll') {
    const obj={...delveGoal(c),here:true};
    const turn=bearing(c,G.player,obj);
    assert.ok(Number.isFinite(turn.x) && Number.isFinite(turn.z));
    if (id==='catacombs') assert.ok(turn.distance && !c.col.blocksBlow(G.player,turn), 'track a bend, not a wall');
  }
  const blocked = T.gates.find(g=>g.optional);
  assert.ok(blocked && !blocked.open && !blocked.col.off);
  const [dx,dz]=d.face, {x,z,i,j}=T.seam;
  const a={x:x+dx*4,z:z+dz*4}, b={x:x-dx*4,z:z-dz*4};
  assert.ok(c.col.blocksBlow(a,b));
  if (d.lock && d.lock !== 'heat') {
    use(by('seam')); assert.ok(!T.seam.open && T.cache.gone,cid+' opened too soon');
  }
  use(by('mark'));
  assert.ok(X.placeMapNote().includes(d.mark));
  step(a,0); assert.ok(X.placeMap(canvas));
  assert.equal(q.at(i,j),'#');
  const seen=()=>X.mapTest.seen().b[j*q.cols+i];
  assert.ok(!seen());
  if (id!=='toll') {
    const g=T.gates.find(g=>!g.optional);
    if(g.type==='key') { use(by('door0')); assert.ok(!g.open); use(by('key0')); use(by('door0')); }
    if(g.type==='lever') use(by('lev0'));
    if(g.type==='brazier') for(const b of T.braz) use(by('br'+b.key));
    assert.ok(g.open && g.col.off,cid);
    const target=delveGoal(c);
    assert.ok(/way down|Get past/.test(target.text),target.text);
    const down=c.objs.find(o=>o.delve);
    if (f===D.floors) assert.ok(X.doorBlock(down),cid+' guardian');
  }
  use(by('latch')); assert.ok(blocked.open && blocked.col.off);
  use(by('seam')); step(a,0); X.placeMap(canvas);
  assert.ok(seen() && T.seam.open && !T.cache.gone && !c.col.blocksBlow(a,b),cid);
  if (f===D.floors && D.floors>1) {
    Gm.enterCell(id+'_d1'); const lamp=by('mark');
    assert.equal(lamp.verb,'Take the rune');
    const count=()=>S.inv.filter(s=>s.id.startsWith('r_')).reduce((n,s)=>n+s.n,0);
    const was=count(); use(lamp); use(lamp); assert.equal(count(),was+1); runes++;
  }
}
// The rest supply is a single grant, including after a save and reload.
Gm.enterCell('toll_d1');
const countStamina=()=>R.itemCount('p_stam');
const beforeRest=countStamina();
const fire=()=>G.cell.objs.find(o=>o.name==='A Fire Somebody Left');
assert.equal(G.ents.find(e=>e.mini).hpMax,108);
use(fire());
assert.equal(countStamina(),beforeRest+1);
saveAndLoad();use(fire());
assert.equal(countStamina(),beforeRest+1);
assert.ok(MOBS.bigspider.loot.some(([id])=>id==='x_queensac'));
Gm.enterCell('catacombs_d1'); saveAndLoad();
assert.ok(G.cell.dv.seam.open && G.cell.dv.gates.every(g=>g.open && g.col.off));
assert.ok(!G.cell.dv.cache.gone);
const boss=G.ents.find(e=>e.mini); boss.dead=true;
const dn=G.cell.objs.find(o=>o.delve);
assert.ok(!X.doorBlock(dn)); Gm.enterCell(dn.to);
const back=G.cell.objs.find(o=>o.at?.up);
assert.equal(back?.to,'catacombs_d1'); assert.ok(!X.doorBlock(back)); Gm.enterCell(back.to,back.at);
assert.equal(G.player.z,G.cell.spots.down.z);
// A mixed save resumes a visited old floor exactly, then sees new plans below.
S.world.dv.ossuary_d1={g:{},s:{},b:{},k:{}};
delete G.cells.ossuary_d1; delete S.world.dv.ossuary_d2; delete S.world.floors.ossuary_d2;
Gm.enterCell('ossuary_d1');
assert.ok(!G.cell.dv.discovery);
assert.deepEqual(layout('ossuary',1),legacyLayout('ossuary',1));
const pos=[G.player.x,G.player.z]; saveAndLoad();
assert.deepEqual([G.player.x,G.player.z],pos);
assert.ok(!G.cell.dv.discovery);
Gm.enterCell('ossuary_d2'); assert.ok(G.cell.dv.discovery);
console.log({ enemies, runes, fog:true, gates:true, heartReturn:true, mixedSave:true });

// One shift kit on a western floor, even after changing equipment and reloading.
for (const [cid,weapon,item,n] of [
  ['warshaft_d1','w_sword_iron','k_whet',1],
  ['undercity_d1','w_bow_iron','arrow_iron',8],
  ['deepcut_d1','w_staff','p_mana',1]
]) {
  Gm.enterCell(cid);
  S.eq.weapon=weapon; S.spells=['spark'];
  const start=R.itemCount(item);
  use(fire()); assert.equal(R.itemCount(item),start+n,cid);
  saveAndLoad();
  S.eq.weapon='w_sword_iron';
  const before=R.itemCount('k_whet');
  use(fire()); assert.equal(R.itemCount('k_whet'),before);
  assert.equal(R.itemCount(item),start+n,cid);
}
console.log('Three western shift kits, one per floor after reload');
