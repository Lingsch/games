// node wayfarer-dev/t471_west_entry.mjs
// Load the quest modules with a small dungeon builder. The room plans, actors'
// schedules, interactions, journal and save / reload code come from the game.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as C from '../wayfarer/js/core.js';
import * as R from '../wayfarer/js/rules.js';
import {ITEMS, SPELLS} from '../wayfarer/js/data.js';
import {NPCS, npcAlive, whereIs} from '../wayfarer/js/people.js';
const {G, S, X} = C;
const storage = new Map(), events = {}, pages = [], toasts = [];
globalThis.localStorage = {getItem: k => storage.get(k), setItem: (k,v) => storage.set(k,v)};
X.toast = text => toasts.push(text);
const emit = (event, ...args) => (events[event] || []).forEach(fn => fn(...args));
const BUILDINGS = {watch:{door:{x:-1,z:4}}, iwsheriff:{door:{x:-894,z:50}}};
const lifthead = {x:-540,z:10};
const hatch = {id:'follyhatch',x:11,z:21};
const gb = new Proxy({}, {get: () => () => {}});
function dungeon(id, name, map, theme, out, fill) {
  const c = {id,map,mobs:[],objs:[],fires:[]};
  map.forEach((row,j) => [...row].forEach((ch,i) => {
    if (ch === '#') return;
    const x = (i - map[0].length/2)*4 + 2, z = (j - map.length/2)*4 + 2;
    if (ch === 'E') {
      c.start = {x,z:z-1};
      c.objs.push({kind:'door',to:'vale',x,z:z+1.2,out});
    }
    fill(c,ch,x,z,{gb});
  }));
  return c;
}
function enterCell(id, at) {
  const c = G.cell = G.cells[id] ||= X.buildCell(id);
  S.cell = id;
  Object.assign(G.player,at?.x != null ? at : c.start);
  G.ents = (c.mobs || []).map(({mob,x,z},i) => ({mk:mob,x,z,dkey:id+'_m'+i}));
  emit('enter',id);
  return true;
}
const env = {
  ...C, R, ITEMS, SPELLS, NPCS, npcAlive, whereIs, BUILDINGS,
  on: (event,fn) => (events[event] ||= []).push(fn),
  PH: {TILE:{},container() {}}, EXTRA: [], dungeon, flat: () => lifthead,
  Gm: {enterCell, removeEnt(e) { G.ents.splice(G.ents.indexOf(e),1); }},
  enterDungeon: (id,back) => enterCell(id,{back}),
  card: opts => opts, bind() {}, open(k) { pages.push(k.body); }
};
function load(name, members) {
  const source = readFileSync(new URL('../wayfarer/js/'+name+'.js',import.meta.url),'utf8');
  const body = source.replace(/^import .*/gm,'').replace(/export /g,'');
  Object.assign(env,new Function(...Object.keys(env),'{' + body + '\nreturn {' + members + '};}')(...Object.values(env)));
}
load('quests','Q');
load('west','westNpc, westExit');
const {T,st,set,flag,setFlag,QD} = env.Q;
const topic = (key,q) => T.find(t => t.npc === key && t.q === q && t.when());
const ob = id => G.cell.objs.find(o => o.id === id);
const wheels = () => G.cell.objs.filter(o => o.id?.startsWith('gear'));
const warden = () => G.ents.find(e => e.mk === 'enginewarden');
const goal = id => QD[id].localGoal(G.cell,G.player);
const xy = o => ({x:o.x,z:o.z});
function reset() {
  R.newGame({people:'human',calling:'sellsword'});
  G.cells = {vale:{id:'vale',outdoor:true,objs:[hatch,{id:'liftdown',x:-540,z:12.6}],
    spots:{follyhatch:{x:11,z:23.5},lifthead}}};
  G.player = {x:11,z:20,yaw:0,fx:[],hp:S.hp,mp:S.mp,st:S.st};
  pages.length = toasts.length = 0;
  enterCell('vale');
}
function reload() {
  assert.ok(R.save());
  assert.ok(R.load());
  if (S.cell !== 'vale') delete G.cells[S.cell];
  enterCell(S.cell,S.pos);
}
function killWarden() {
  const e = warden();
  e.dead = true;
  S.world.dead[e.dkey] = C.dayOf();
  emit('kill',e);
}
function startCity() {
  reset();
  S.lvl = 4;
  X.follyHatch();
  ob('tunnelwest').act();
  assert.equal(st('west1'),100);
  assert.equal(st('west2'),10);
}
test('A watched hatch points to Ilse, then to the hatch and the tunnel. Both inscriptions survive', () => {
  reset();
  setFlag('follyEnd','watch');
  X.follyHatch();
  assert.equal(st('west1'),0);
  assert.match(toasts.at(-1),/level 4/);
  S.lvl = 4;
  X.follyHatch();
  assert.equal(S.cell,'vale');
  assert.deepEqual(QD.west1.mark(10),BUILDINGS.watch.door);
  G.cell = {id:'in_watch'};
  G.ents = [{key:'ilse',name:'Ilse',x:6,z:2}];
  assert.deepEqual(xy(goal('west1')),{x:6,z:2});
  topic('ilse','Let me go under the Folly').then();
  assert.deepEqual(QD.west1.mark(10),xy(hatch));
  enterCell('vale');
  X.follyHatch();
  assert.equal(S.cell,'warshaft');
  assert.deepEqual(xy(goal('west1')),xy(ob('tunnelwest')));
  for (const note of G.cell.objs.filter(o => o.id?.startsWith('shaftnote'))) note.act();
  assert.equal(new Set(pages).size,2);
  assert.equal(st('west1'),20);
  reload();
  ob('tunnelwest').act();
  assert.equal(st('west2'),10);
});
test('An absent watchwoman or Warden cannot seal the hatch. Escape bypasses the normal level gate', () => {
  for (const key of ['g6','ilse']) {
    reset();
    setFlag('follyEnd','watch');
    S.npc[key] = {dead:1};
    S.lvl = 4;
    X.follyHatch();
    assert.equal(S.cell,'warshaft');
  }
  reset();
  setFlag('follyEnd','watch');
  setFlag('shaftOk');
  set('west1',10);
  X.follyHatch();
  reload();
  assert.equal(st('west1'),10);
  ob('tunnelwest').act();
  enterCell('warshaft');
  assert.deepEqual(xy(goal('west2')),xy(ob('tunnelwest')));
  ob('tunnelwest').act();
  assert.equal(st('west2'),10);
  assert.equal(wheels().length,3);
  assert.equal(G.cell.objs.filter(o => o.id === 'liftup').length,1);
  assert.ok(G.ents.every(e => Math.hypot(e.x-G.player.x,e.z-G.player.z) > 10));
});
function permutations(a) {
  return a.length ? a.flatMap(x => permutations(a.filter(y => y !== x)).map(p => [x,...p])) : [[]];
}
test('All 24 orders of wheels and Warden work across saves. The upper guardian never counts', () => {
  for (const order of permutations([0,1,2,'warden'])) {
    startCity();
    const ids = wheels().map(o => o.id);
    assert.equal(new Set(ids).size,3);
    assert.deepEqual(xy(goal('west2')),xy(ob('gear-24_6')));
    emit('kill',{mk:'enginewarden',mini:true});
    assert.equal(st('west2'),10);
    let down = false, turned = 0;
    for (const step of order) {
      ob('liftup').act();
      assert.equal(S.cell,'undercity');
      if (step === 'warden') { killWarden(); down = true; }
      else {
        const wheel = ob(ids[step]);
        wheel.act(wheel);
        wheel.act(wheel);
        turned++;
      }
      reload();
      const fixed = down && turned === 3;
      assert.equal(wheels().filter(o => o.gone).length,turned);
      assert.equal(st('west2'),fixed ? 100 : down ? 20 : turned === 3 ? 30 : 10);
      assert.equal(!!flag('liftWorks'),fixed);
      assert.equal(st('west3'),fixed ? 10 : 0);
      if (fixed) assert.deepEqual(xy(goal('west3')),xy(ob('liftup')));
      else if (turned === 3) assert.deepEqual(xy(goal('west2')),xy(warden()));
      else assert.ok(wheels().some(o => !o.gone && o.x === goal('west2').x && o.z === goal('west2').z));
    }
    enterCell('vale',{x:11,z:23});
    assert.deepEqual(QD.west3.mark(10),xy(hatch));
    X.follyHatch();
    assert.deepEqual(xy(goal('west3')),xy(ob('tunnelwest')));
    ob('tunnelwest').act();
    ob('liftup').act();
    assert.equal(st('west4'),10);
    assert.equal(S.cell,'vale');
    const entries = S.journal.length;
    S.clock += 6*1440;
    X.liftDown();
    assert.ok(!warden());
    assert.deepEqual(xy(goal('west4')),xy(ob('liftup')));
    ob('liftup').act();
    assert.equal(S.journal.length,entries);
  }
});
test('Recover the old death record, ignore stale gears, and restore progress from the journal alone', () => {
  reset();
  X.liftDown();
  assert.equal(S.cell,'vale');
  enterCell('undercity');
  assert.equal(st('west2'),10);
  S.world.dead[warden().dkey] = C.dayOf();
  S.world.west = {gears:{gone:1}};
  reload();
  assert.equal(st('west2'),20);
  const list = wheels();
  for (const w of list.slice(0,2)) w.act(w);
  assert.ok(!flag('liftWorks'));
  list[2].act(list[2]);
  assert.ok(flag('liftWorks'));
  startCity();
  S.world.west = {};
  set('west2',30);
  reload();
  assert.ok(wheels().every(o => o.gone));
  killWarden();
  assert.ok(flag('liftWorks'));
});
test('The two lift introductions, the ore wagon and revisits retain their own choices', () => {
  for (const branch of ['pask','ketta','wagon']) {
    startCity();
    if (branch === 'wagon') {
      S.plus = {start:'west'};
      setFlag('liftWorks');
      set('west2',100); set('west3',100); set('west4',20);
      enterCell('vale');
      assert.ok(!topic('vantry','Pask sent me'));
    } else {
      for (const wheel of wheels()) wheel.act(wheel);
      killWarden();
      ob('liftup').act();
      const at = NPCS[branch].work;
      Object.assign(G.player,xy(at));
      assert.deepEqual(QD.west4.mark(10),xy(at));
      const intro = topic(branch,branch === 'pask' ? 'Were you waiting for me?' : 'You want to tell me something?');
      intro.opts()[1].then();
      assert.equal(st('west4'),10);
      intro.opts()[0].then();
    }
    X.liftDown();
    reload();
    ob('liftup').act();
    assert.equal(st('west4'),branch === 'ketta' ? 30 : 20);
    if (branch === 'ketta') {
      assert.deepEqual(QD.west4.mark(30),xy(NPCS.ash.work));
      topic('ash','Ketta brought me').then();
    } else {
      assert.deepEqual(QD.west4.mark(20),BUILDINGS.iwsheriff.door);
      G.cell = {id:'in_iwsheriff'};
      G.ents = [{key:'vantry',name:'Sheriff Vantry',x:2,z:-6}];
      assert.deepEqual(xy(goal('west4')),xy(G.ents[0]));
      topic('vantry',branch === 'pask' ? 'Pask sent me' : 'I came in on the ore wagon').then();
    }
    assert.equal(st('west4'),100);
  }
  const c = {objs:[{kind:'door',to:'undercity_d2',x:0,z:0},{kind:'door',to:'vale',x:2,z:3}]};
  assert.deepEqual(env.westExit(c,'Leave'),{x:2,z:3,text:'Leave'});
});
test('Evacuated guards and lost contacts do not strand the introduction', () => {
  reset();
  S.lvl = 4;
  S.world.moved = {g6:{to:'north'}};
  setFlag('follyEnd','watch');
  X.follyHatch();
  assert.equal(S.cell,'warshaft');
  enterCell('vale');
  set('west4',10);
  S.npc.pask = {dead:true};
  assert.deepEqual(QD.west4.mark(10),xy(NPCS.ketta.work));
  S.npc.ketta = {dead:true};
  assert.ok(topic('vantry','I came to see the Sheriff'));
  assert.ok(topic('ash','I had to find my own way here'));
  set('west4',20);
  S.npc.vantry = {dead:true};
  reload();
  assert.deepEqual(QD.west4.mark(20),xy(NPCS.ash.work));
  topic('ash','I had to find my own way here').then();
  assert.equal(st('west4'),100);
});
test('a sole surviving Ruby can introduce the Reach, even if met before',()=>{
  for (const stage of [10,20,30]){
    reset();set('west4',stage);setFlag('rubyMet');
    S.npc.vantry={dead:true};S.npc.ash={dead:true};
    assert.deepEqual(QD.west4.mark(stage),xy(NPCS.ruby.work));
    assert.match(QD.west4.stages[stage](),/Ruby/);
    topic('ruby','Who keeps the peace now?').then();
    assert.equal(st('west4'),100);
  }
});
