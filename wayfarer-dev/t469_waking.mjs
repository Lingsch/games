// node wayfarer-dev/t469_waking.mjs
// Exercise the production quests, save format, clock and inventory. Only the
// scene, combat events and location of the three speakers are simulated.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as C from '../wayfarer/js/core.js';
import * as R from '../wayfarer/js/rules.js';
import { ITEMS, MOBS } from '../wayfarer/js/data.js';

const { S, G, X } = C;
const slots = new Map(), events = {};
globalThis.localStorage = { getItem: k => slots.get(k), setItem: (k,v) => slots.set(k,v) };
const town = {x:-880,z:-60}, board = {kind:'board',x:-874,z:-65.2};
const people = { vantry:{x:-894,z:-72}, ruby:{x:-1200,z:230}, ash:{x:-1440,z:-208} };
const spots = { ironwater:town, dustwell:{x:-680,z:120}, crater:{x:-1540,z:10}, redmesa:{x:-1200,z:244}, hollow:{x:-1440,z:-220} };
G.cells.vale = { id:'vale', outdoor:true, objs:[board], spots };
X.boardItems = () => [{title:'Normal notice'}];
const Gm = {
  safeSpot:(x,z)=>({x,z}), bark(){},
  spawnMob(mk,x,z,o={}) {
    const { n:name, hp, lvl } = MOBS[mk];
    const e = { mk, name, x, z, hp, hpMax:hp, lvl, ai:{}, ...o };
    G.ents.push(e);
    return e;
  },
  removeEnt(e) {
    assert.ok(!e.gone && G.ents.includes(e),'removing an absent actor');
    e.gone = true; G.ents.splice(G.ents.indexOf(e),1);
  }
};
function section(file, start, end) {
  const s = readFileSync(new URL('../wayfarer/js/'+file+'.js',import.meta.url),'utf8');
  const a = s.indexOf(start), b = s.indexOf(end,a+start.length);
  assert.ok(a>=0 && b>a,'missing '+start);
  return s.slice(a,b).replace(/^export /gm,'');
}
const ctx = { ...C, R, Gm, ITEMS, westNpc:key=>people[key], on:(k,f)=>(events[k] ||= []).push(f) };
const code = section('quests','const QD =','// when a story stops') + section('westwar','const spot =','QD.west10 =') +
  section('westwar','const reachOrder =','const reachTick =');
const {Q,AMB,ambTick,tick,wake,followReach} = new Function(...Object.keys(ctx), code + '\nreturn {Q, AMB, ambTick, followReach, tick:wakeTick, wake:()=>wake};')(...Object.values(ctx));
const { set, st, setFlag, flag, QD } = Q;
QD.west4 = {name:'Two Badges and a Feather'};
QD.west10 = {name:'Into Deepcut'};
function emit(k,...args) { for (const f of events[k] || []) f(...args); }
const topic = (k,title) => Q.T.find(t=>t.npc===k && t.q.startsWith(title) && t.when());
const kill = e => { e.dead=true; e.hp=0; emit('kill',e,true); };
const snapshot = () => JSON.parse(slots.get(R.KEY));
const active = () => wake().ents.filter(e=>!e.dead && !e.gone);
const friends = () => G.ents.filter(e=>e.team==='summon' && !e.dead && !e.gone);
const at = (day,hour) => { S.clock = ((day-1)*24+hour)*60; };
function enter(pos=town, room='vale') {
  [...G.ents].forEach(Gm.removeEnt);
  G.cell = G.cells[room] || {id:room,backTo:people.vantry};
  G.player = { x:pos.x,z:pos.z,yaw:0,hp:S.hp,mp:S.mp,st:S.st,fx:[] };
  emit('enter',room);
  assert.equal(wake(),null);
  assert.ok(AMB.every(a=>!a.ents.length));
}
function fresh(slot=0) {
  R.useSlot(slot);
  R.newGame({people:'human',calling:'sellsword'});
  set('west4',100);
  setFlag('rubyMet');
  enter();
}
function reload(slot=0) {
  R.useSlot(slot); assert.ok(R.load());
  enter(S.pos,S.cell);
  tick(.01); ambTick();
}

const jobs = [
  ['west5','vantry','Any work',spots.dustwell,'Jem Vossel',4,150],
  ['west6','ruby','Got any work',{x:-950,z:-180},'Wagon Boss Harle',4,220],
  ['west7','ash','What troubles',spots.crater,'A Listener in a Good Coat',5,140]
];
for (const [id,k,title,point,boss,n,pay] of jobs) test(id+' restores only surviving ambushers and pays once',()=>{
  fresh();
  const gold = S.gold, raid = AMB.find(a=>a.q===id);
  topic(k,title).then();
  assert.deepEqual(QD[id].mark(10),point);
  enter(point);
  ambTick();
  if (id!=='west6') { assert.equal(raid.ents.length,0); at(1,20); ambTick(); }
  assert.equal(raid.ents.length,n);
  const last=raid.ents.at(-1), removed=raid.ents[1];
  assert.equal(last.name,boss);
  assert.ok(last.hp>MOBS[last.mk].hp);
  kill(last);
  Gm.removeEnt(removed); ambTick();
  assert.equal(raid.ents.length,n-1);
  assert.ok(raid.ents.every(e=>e.name!==boss && e!==removed));
  kill(removed);
  assert.ok(R.save());
  reload();
  assert.equal(raid.ents.length,n-1);
  assert.ok(!raid.ents.some(e=>e.name===boss));
  const stale = raid.ents[0];
  fresh(1); set(id,10); at(1,21); enter(point); ambTick(); kill(stale);
  assert.equal(raid.ents.length,n);
  assert.equal(S.quests[id].down.filter(Boolean).length,0);
  reload();
  G.player.x+=160; ambTick(); assert.equal(raid.ents.length,0);
  G.player.x-=160; ambTick();
  raid.ents.forEach(kill);
  assert.ok(R.save());
  reload();
  assert.equal(st(id),20);
  assert.deepEqual(QD[id].mark(20),people[k]);
  const item=id==='west6'?'x_humore':'x_cranering';
  if (id!=='west5') assert.equal(R.itemCount(item),id==='west6'?3:1);
  reload();
  if (id!=='west5') assert.equal(R.itemCount(item),id==='west6'?3:1);
  if (id==='west5') {
    enter({x:1,z:4},'in_iwsheriff');
    G.ents.push({key:k,name:'Sheriff Vantry',x:3,z:5});
    assert.equal(QD[id].localGoal().x,3);
    const opts = topic(k,'The Dust Well').opts(); opts[0].then(); opts[1].then();
  } else {
    const done = topic(k,id==='west6'?'The ore':'The Listeners');
    done.then(); done.then();
  }
  assert.equal(st(id),100); assert.equal(S.gold,gold+pay);
  if (id!=='west5') assert.equal(R.itemCount(item),1);
});
test('lost ore offers a lower fee, two lumps still earn full pay',()=>{
  for (const n of [0,1,2]) {
    fresh(); set('west6',20);
    if (n) Q.give('x_humore',n);
    const gold=S.gold;
    assert.equal(!!topic('ruby','The ore'),n===2);
    const t=topic('ruby',n===2?'The ore':'I lost the ore');
    t.then(); t.then();
    assert.equal(st('west6'),100);
    assert.equal(S.gold,gold+(n===2?220:50));
    assert.equal(R.itemCount('x_humore'),n%2);
  }
});

const sides = [
  ['combine','vantry','combineguard','guard','blown Deepcut'],
  ['redmesa','ruby','mesarider','steal','took the powder'],
  ['hollow','ash','hollowscout','spoil','powder was wet']
];
function choose(k,side,verb) {
  fresh(); set('west8',5); set('west5',100);
  assert.ok(!topic(k,'The blast')); set('west7',100);
  topic(k,'The blast').then();
  enter(people[k]);
  assert.deepEqual(QD.west8.mark(10),people[k]);
  const opts = topic(k,'I have chosen').opts();
  const other = topic(k==='vantry'?'ruby':'vantry','I have chosen').opts()[0];
  opts[1].then(); assert.equal(st('west8'),10);
  assert.ok(opts[0].t.includes(verb)); opts[0].then(); other.then(); opts[0].then();
  assert.equal(st('west8'),20); assert.equal(S.world.westSide,side);
  assert.equal(S.world.westRep[side],25); assert.equal(flag('blastNight'),2);
  assert.equal(snapshot().world.westSide,side);
  enter();
  for (const [day,hour] of [[1,21],[2,0],[2,4],[2,19.999]]) {
    at(day,hour); tick(.1);
    assert.equal(st('west8'),20); assert.equal(wake(),null);
  }
  at(2,20); tick(.1);
  assert.equal(st('west8'),100); assert.equal(st('west9'),10);
}
function wave(w,n,ally) {
  assert.equal(wake().w,w); assert.equal(active().length,n);
  assert.ok(active().every(e=>e.hostilePC && e.ai.tgt===G.player));
  assert.deepEqual(friends().map(e=>e.mk),[ally,ally]);
  assert.ok(friends().every(e=>!e.hostilePC));
  assert.ok(active().some(e=>e.x===QD.west9.mark(10).x && e.z===QD.west9.mark(10).z));
}
for (const [side,k,ally,verb,line] of sides) test(side+' chooses once, holds all three waves and reports to its own leader',()=>{
  choose(k,side,verb);
  assert.ok(S.journal.some(j=>j.t.includes(line)));
  wave(1,4,ally);
  const lost=active()[1],victim=active()[0];
  Gm.removeEnt(lost); kill(victim); kill(victim); tick(5);
  wave(1,3,ally); assert.ok(!active().includes(lost));
  kill(lost); assert.ok(R.save()); reload(); wave(1,3,ally);
  active().forEach(kill); tick(5); wave(2,2,ally);
  assert.equal(snapshot().world.westWake.index,1);
  kill(active()[0]); enter({x:0,z:0},'in_temple'); at(3,9); tick(5);
  enter(); tick(5); assert.equal(wake(),null);
  at(3,21); tick(.1); wave(2,1,ally);
  active().forEach(kill); tick(5); wave(3,4,ally);
  const C=wake().C, child=Gm.spawnMob('listener',1,1,{owner:C});
  assert.equal(C.def.summons,null);assert.equal(MOBS.cranelistener.summons,'listener');
  if (side==='hollow') kill(C);
  else C.hp=C.hpMax*.25;
  tick(.1); assert.ok(child.gone); assert.ok(C.dead || C.gone);
  assert.ok(R.save()); reload(); wave(3,3,ally);
  assert.ok(!active().some(e=>e.mk==='cranelistener'));
  active().forEach(kill); tick(5);
  assert.equal(st('west9'),20);
  assert.equal(wake(),null); assert.equal(friends().length,0);
  assert.equal(snapshot().world.westWake,undefined);
  reload();
  assert.equal(S.journal.filter(j=>j.t.startsWith('Ironwater held.')).length,1);
  assert.deepEqual(QD.west9.mark(20),people[k]);
  assert.equal(sides.filter(([,who])=>topic(who,'Ironwater held')).length,1);
  const gold=S.gold, done=topic(k,'Ironwater held');
  done.then(); done.then();
  reload();
  assert.equal(st('west9'),100); assert.equal(st('west10'),10);
  assert.equal(S.gold,gold+300); assert.equal(S.world.westRep[side],35);
});
test('removal, stale callbacks and restored journeys cannot earn victories',()=>{
  choose('vantry','combine','guard');
  const old=active()[0];
  kill(active()[1]); assert.ok(R.save());
  fresh(1); S.world.westSide='hollow'; set('west9',10); at(2,21); tick(.1);
  kill(old); wave(1,4,'hollowscout');
  active().forEach(Gm.removeEnt); tick(5); wave(1,4,'hollowscout');
  [...G.ents].forEach(Gm.removeEnt); tick(5); wave(1,4,'hollowscout');
  active().forEach(kill); tick(5); wave(2,2,'hollowscout');
  const stale=active()[0];
  // A load swaps out the save first, even before an enter event arrives.
  R.useSlot(0); assert.ok(R.load()); kill(stale); tick(.1);
  wave(1,3,'combineguard'); assert.equal(S.world.westWake.down.filter(Boolean).length,1);
  reload(1); wave(2,2,'hollowscout');
  G.player.x-=200; tick(5); assert.equal(wake(),null); assert.equal(friends().length,0);
  G.player.x+=200; tick(5); wave(2,2,'hollowscout');
});
test('one surviving leader, missed watch, displaced leader and Ironwater board',()=>{
  fresh(); setFlag('westRuin'); set('west5',100);
  assert.deepEqual(X.westLeaders(),['vantry']);
  assert.ok(topic('vantry','The blast')); assert.ok(!topic('ruby','The blast'));
  for (const side of ['redmesa','combine']) {
    fresh(); S.world.westSide=side;
    set('west8',20); setFlag('blastNight',2); at(4,1);
    tick(.1); assert.equal(st('west9'),10);
    set('west9',20); tick(.1);
    if (side==='redmesa') setFlag('westRuin'); else S.npc.vantry={dead:3};
    assert.deepEqual(QD.west9.mark(20),board);
    assert.equal(X.boardItems().length,1);
    enter(board); const [report,normal]=X.boardItems();
    assert.equal(normal.title,'Normal notice'); assert.equal(report.title,'Ironwater held');
    const gold=S.gold; report.take(); report.take();
    assert.equal(st('west10'),10); assert.equal(S.gold,gold+300); assert.equal(X.boardItems().length,1);
  }
});

test('a western pin moves through open work, allegiance and orders while other pins stay put',()=>{
  fresh(); S.track='west4'; followReach();
  assert.equal(st('west8'),5); assert.equal(S.track,'west8');
  assert.deepEqual(QD.west8.mark(5),people.vantry);
  set('west5',10); followReach(); assert.equal(S.track,'west5');
  set('west5',100); followReach(); assert.equal(S.track,'west8');
  assert.match(QD.west8.stages[5](),/second/);
  assert.deepEqual(QD.west8.mark(5),people.ruby);
  set('west6',10); followReach(); assert.equal(S.track,'west6');
  set('west6',100); followReach(); assert.equal(S.track,'west8');
  assert.match(QD.west8.stages[5](),/blast/);
  for (const id of ['none','wl_dora','east1']) {
    S.track=id;followReach();assert.equal(S.track,id);
  }
  S.track='west8'; set('west8',100); set('west9',10);
  followReach(); assert.equal(S.track,'west9');
  set('west9',100); set('west10',10);
  assert.ok(R.save()); reload(); assert.equal(S.track,'west10');
});
