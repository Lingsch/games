// node wayfarer-dev/t466_coast_guide.mjs
// Exercise the quest definitions, schedules, item handling, and saved choices
// with a tiny set of actors and landmarks. No renderer or campaign startup.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as C from '../wayfarer/js/core.js';
import * as R from '../wayfarer/js/rules.js';
import {ITEMS, SPELLS, MOBS} from '../wayfarer/js/data.js';
import {NPCS, npcAlive, whereIs} from '../wayfarer/js/people.js';

const {S, X, G, dayOf} = C;
const source = name => readFileSync(new URL('../wayfarer/js/' + name + '.js', import.meta.url), 'utf8');
const CGrid = new Function('clamp', 'return ' + source('world').match(/class CGrid \{[^]*?\n\}/)[0])(C.clamp);
const summonSite = new Function('G', 'clearSight', 'return ' + source('combat').match(/function summonSite\([^]*?\n\}/)[0])(
  G, (a,b) => !G.cell.col.blocksBlow(a,b));
const storage = new Map(), listeners = {}, ghosts = [], MOURNE = {x: 120, z: -300};
globalThis.localStorage = {getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v)};
let actions;
function emit(type, ...args) { for (const fn of listeners[type] || []) fn(...args); }
const BUILDINGS = {};
for (const [i, key] of ['watch','ssaltcellar','srose','sadmiralty','bwA','swrights','scompany'].entries())
  BUILDINGS[key] = {key, door: {x: i + 1, z: -20}};
const ctx = {
  ...C, R, ITEMS, SPELLS, NPCS, npcAlive, whereIs, BUILDINGS, ghosts, MOURNE,
  on: (type, fn) => (listeners[type] ||= []).push(fn),
  card: opts => opts, open() {}, close() {}, bind(k, a) { actions = a; },
  PH: {container() {}}, put: () => true, dungeon(id, name, map, theme, out, fill) {
    const c = {id, map, mobs: [], objs: [], fires: [], col: new CGrid(8)};
    map.forEach((row, j) => [...row].forEach((ch, i) => {
      const x = (i - map[0].length/2)*4 + 2, z = (j - map.length/2)*4 + 2;
      if (ch === '#') return c.col.add({x, z, hw: 2, hd: 2});
      if (ch === 'E') c.start = {x, z: z-1};
      fill(c, ch, x, z, {gb: {}});
    }));
    return c;
  },
  Gm: {bark() {}, spawnMob(mk, x, z) { const e = {mk, x, z, ai: {}}; G.ents.push(e); return e; }},
  bringAllies() {}, dropAllies() {}, spawnGhost(x, z, opts) { ghosts.push({x, z, ...opts}); }
};
function load(name, members) {
  const code = source(name).replace(/^import .*/gm, '').replace(/export /g, '');
  const mod = new Function(...Object.keys(ctx), '{' + code + '\nreturn {' + members + '};}')(...Object.values(ctx));
  Object.assign(ctx, mod);
}
load('quests', 'Q');
load('saltstory', 'coastNpc, coastObject, coastPoint, followCoast');
load('saltwar', 'allies, warTick: tick');
load('saltend', 'battleTick, checkSword');
const {QD, st, set, flag, setFlag, give, T} = ctx.Q;
function reset() {
  R.newGame({people: 'human', calling: 'sellsword'});
  G.cells = {}; G.cell = {id: 'vale', outdoor: true, objs: []}; G.ents = []; ghosts.length = 0;
  G.player = {x: 0, z: 0, yaw: 0, fx: [], hp: S.hp, mp: S.mp, st: S.st};
  emit('enter', 'vale');
}
function task(npc, q) {
  const topic = T.find(t => t.npc === npc && t.q === q && t.when());
  assert.ok(topic, npc + ' / ' + q);
  return topic;
}
function throne() {
  G.cells.vale = {spots: {mourne: MOURNE}, objs: [], necroPosts: []};
  G.cell = X.buildCell('mournkeep'); G.ents = [];
  emit('enter', 'mournkeep');
}
function retry() { assert.ok(R.load()); throne(); }

test('A tracked letter follows the next person and the right entrance as schedules change', () => {
  reset();
  S.lvl = 5; task('dapple', 'A letter from Saltmarrow').then(); S.track = 'salt1';
  assert.deepEqual(QD.salt1.mark(10), BUILDINGS.watch.door);
  task('ilse', 'A letter from Saltmarrow').then();
  assert.equal(S.track, 'salt2');
  assert.deepEqual(QD.salt2.mark(10), {x: NPCS.rose.work.x, z: NPCS.rose.work.z});
  S.clock = 23 * 60;
  assert.deepEqual(QD.salt2.mark(10), BUILDINGS.srose.door);
  G.ents.push({key: 'rose', name: 'Rose', x: -1, z: 5});
  assert.deepEqual(QD.salt2.localGoal(), {x: -1, z: 5, text: 'Speak to Rose'});
  task('rose', 'Dapple sent me').then();
  assert.equal(S.track, 'salt3');
  assert.deepEqual(QD.salt3.mark(10), BUILDINGS.ssaltcellar.door);
  set('salt3', 40); task('admiral', 'A man from the Vale walked into the sea').opts()[1].then();
  assert.equal(S.track, 'salt5');
  G.cells.vale = {objs: [{id: 'lightdoor', x: 20, z: 4}], spots: {}};
  assert.deepEqual(QD.salt5.mark(10), {x: 20, z: 4});
  G.cell = {id: 'lighthouse', objs: [{id: 'greatlamp', x: 1, z: 2}]};
  const keeper = {mk: 'drownedkeeper', x: 21, z: 23}; G.ents.push(keeper);
  assert.equal(QD.salt5.localGoal(G.cell).x, 21);
  keeper.dead = true;
  assert.equal(QD.salt5.localGoal(G.cell).x, 1);
  X.greatLamp(); assert.equal(st('salt5'), 50);
  assert.deepEqual(QD.salt5.mark(50), BUILDINGS.sadmiralty.door);
  task('admiral', 'The Gullwatch Light burns').then();
  assert.equal(S.track, 'salt6');
});

test('Both ally jobs accept earlier loot, repair old saves, and lead to orders after two allies', () => {
  reset();
  set('salt5', 100); X.saltAct2(); setFlag('northOpen');
  assert.deepEqual(QD.salt9.mark(10), BUILDINGS.scompany.door);
  S.clock = 23 * 60;
  assert.deepEqual(QD.salt9.mark(10), BUILDINGS.ssaltcellar.door);
  give('x_redds'); give('x_tidepearl');
  task('redd', 'The Admiral wants your ships').then();
  task('siv', 'Will Shellhome fight?').then();
  assert.equal(st('salt6'), 30); assert.equal(st('salt7'), 30);
  set('salt6', 20); set('salt7', 20);
  assert.equal(QD.salt6.localGoal({id: 'grim', objs: [{cid:'grimbox', x: 12}]}).x, 12);
  assert.equal(QD.salt7.localGoal({id: 'seacave', objs: [{cid:'merrowhoard', x: 18}]}).x, 18);
  emit('enter', 'vale');
  assert.equal(st('salt6'), 30); assert.equal(st('salt7'), 30);
  S.track = 'salt6';
  task('redd', "The Drowned Captain's log").then(); ctx.warTick(.01);
  assert.equal(S.track, 'salt7'); assert.equal(st('salt10'), 0);
  X.grotto(); ctx.warTick(.01);
  assert.equal(st('salt10'), 10); assert.equal(S.track, 'salt10');
  for (const pick of ['none', 'graves', 'salt8']) {
    S.track = pick; ctx.warTick(.01); assert.equal(S.track, pick);
  }
});

test('The fleet leads to Wright, the commissioned ship, live opponents, the beach and the Keep', () => {
  reset(); S.track = 'salt13'; set('salt13', 10); set('salt8', 10);
  const mark = () => QD.salt13.mark(10);
  assert.deepEqual(mark(), BUILDINGS.swrights.door);
  set('salt8', 20); S.world.shipDay = dayOf() + 2;
  assert.match(QD.salt13.stages[10](), /ready on day/);
  S.clock += 2 * 1440;
  assert.match(QD.salt13.stages[10](), /name the warship/);
  task('wright', 'Is she ready?').opts()[0].then();
  const ship = {boatKey: 'ship', x: -8, z: 44}, door = {id:'mournekeep', x: 4, z: 19};
  G.cells.vale = {objs: [ship, door], spots: {mournelanding: {x: 5, z: 7}}};
  G.player.boat = true; G.cell.boat = {key: 'patience'};
  assert.deepEqual(mark(), {x: -8, z: 44});
  G.cell.boat.key = 'ship'; S.world.boat = {...MOURNE};
  assert.deepEqual(mark(), MOURNE);
  ghosts.push({x: 0, z: 0}); ctx.battleTick(.01);
  assert.ok(ghosts.length > 2);
  const target = ghosts.at(-1); target.x = 2; target.z = 3;
  assert.deepEqual(mark(), {x: 2, z: 3});
  for (const g of ghosts) if (g.record) g.sunk = true;
  ctx.battleTick(6); assert.equal(S.track, 'salt14');
  assert.deepEqual(QD.salt14.mark(10), {x: 5, z: 7});
  G.player.boat = false;
  assert.deepEqual(QD.salt14.mark(10), {x: 4, z: 19});
  for (const final of ['ally', 'you', 'villain']) {
    S.world.adm.final = final;
    assert.deepEqual(QD.salt16.mark(10), final === 'ally' ? BUILDINGS.sadmiralty.door : {x: NPCS.prentice.work.x, z: NPCS.prentice.work.z});
  }
});

test('The cave entrance has a clear landing and the guards cover both bends', () => {
  reset();
  const {col, start, mobs} = X.buildCell('seacave');
  assert.deepEqual(mobs.map(m => m.mob), ['merrowqueen', ...Array(8).fill('merrow')]);
  for (const m of mobs) {
    assert.ok(!col.resolve({...m}, .5));
    assert.ok(C.dist(m, start) > 16);
    assert.ok(mobs.every(n => n === m || C.dist(m,n) >= 4));
    if (m.mob === 'merrow') assert.ok(col.blocked(m.x, m.z, start.x, start.z));
  }
  for (const sign of [-1,1]) assert.equal(mobs.filter(m => m.z > 0 && sign*m.x > 0).length, 2);
});

test('Mourne has separate patrols and space for summons on the throne dais', () => {
  reset(); set('salt15', 10); throne();
  const {col, start, mobs} = G.cell, boss = mobs[0];
  assert.deepEqual(mobs.map(m => m.mob), ['gravelord','bonegiant','siren','ghostcrew','bonegiant','siren','ghostcrew','siren','ghostcrew']);
  for (const m of mobs) {
    assert.ok(!col.resolve({...m}, .5));
    assert.ok(C.dist(m, start) > 17);
    assert.ok(mobs.every(n => n === m || C.dist(m,n) >= 4));
  }
  const seen = (x, z) => mobs.filter(m => C.dist(m, {x,z}) <= 17 && !col.blocked(m.x,m.z,x,z));
  assert.deepEqual(seen(0, 8), []);
  for (const x of [-8,8]) {
    const patrol = seen(x, 8);
    assert.ok(patrol.length > 0 && patrol.every(m => x*m.x > 0));
  }
  assert.deepEqual(seen(0, 0), [boss]);
  for (let i = 0; i < 360; i++) {
    const at = summonSite(boss, i * Math.PI/180, 3);
    assert.ok(C.dist(boss, at) > 2.99 && !col.resolve({...at}, .5));
  }
});

test('Strike spends the cutlass once. Only a victory settles the region, even on reload', () => {
  reset(); set('salt13', 10); set('dark1', 10); S.track = 'dark1';
  give('w_stroud'); R.equip('w_stroud', true);
  throne(); X.throne(); assert.equal(st('dark1'), 30);
  X.throne(); actions.strike(); actions.strike(); actions.kneel();
  assert.equal(R.itemCount('w_stroud'), 0); assert.notEqual(S.eq.weapon, 'w_stroud');
  assert.equal(st('dark1'), 40); assert.equal(S.world.darkEnd, undefined);
  assert.equal(G.ents.length, 1); assert.equal(G.ents[0].betrayed, true);
  retry(); emit('enter', 'mournkeep');
  assert.equal(G.ents.length, 1); assert.equal(G.ents[0].ai.tgt, G.player);
  assert.equal(QD.dark1.localGoal(G.cell).text, 'Defeat the Gravelord');
  emit('kill', {mk: 'gravelord', warLord: true, betrayed: true});
  assert.equal(st('dark1'), 40); assert.equal(flag('gravelordDead'), undefined);
  G.ents = []; emit('time', 8, false);
  assert.equal(G.ents.length, 1); assert.ok(G.ents[0].betrayed);
  const boss = G.ents[0], add = {mk: 'skeleton', owner: boss}, mine = {mk: 'skeleton', owner: G.player};
  G.ents.push(add, mine);
  boss.loot = [['x_bonecrown',1],['gold',23]];
  emit('kill', boss); emit('kill', boss);
  assert.equal(add.timer, 0); assert.equal(mine.timer, undefined);
  assert.equal(st('dark1'), 100); assert.equal(S.world.darkEnd, 'betrayer');
  assert.equal(S.world.saltTitle, 'Lord of the Drowned');
  assert.equal(st('salt13'), 99); assert.equal(st('salt16'), 0);
  assert.equal(R.itemCount('x_bonecrown'), 1); assert.deepEqual(boss.loot, [['gold',23]]);
  retry();
  assert.ok(!G.cell.mobs.some(m => m.mob === 'gravelord')); assert.equal(G.ents.length, 0);
  assert.equal(S.world.darkEnd, 'betrayer'); assert.equal(st('dark1'), 100);
});

test('An unfinished older challenge resumes without creating a second sword', () => {
  reset(); set('dark1', 30); S.world.darkEnd = 'betrayer'; R.save(); retry();
  assert.equal(st('dark1'), 40); assert.equal(S.world.darkEnd, undefined);
  assert.equal(R.itemCount('w_stroud'), 0); assert.equal(G.ents[0].betrayed, true);
});

test('Kneeling after the flagship sinks closes the normal ending and keeps the city fallen', () => {
  reset(); set('salt13', 100); set('salt14', 10); S.world.adm = {final: 'villain'}; set('dark1', 10);
  throne(); X.throne(); assert.equal(R.itemCount('w_stroud'), 1);
  X.throne(); actions.kneel(); actions.strike(); actions.kneel();
  assert.equal(G.ents.length, 0); assert.equal(R.itemCount('w_stroud'), 0);
  assert.equal(R.itemCount('x_bonecrown'), 1); assert.equal(S.world.darkEnd, 'heir');
  retry();
  assert.equal(flag('necropolis'), 1); assert.equal(st('salt14'), 99);
  assert.ok(!G.cell.mobs.some(m => m.mob === 'gravelord')); assert.equal(G.ents.length, 0);
  assert.equal(S.world.saltTitle, 'Heir of Mourne');
});

test('Leaving the sword with Stroud still permits the fleet victory in the same throne room', () => {
  reset(); set('dark1', 10); S.track = 'dark1';
  throne(); X.throne(); assert.equal(st('dark1'), 20);
  R.save(); retry(); assert.ok(!G.cell.mobs.some(m => m.mob === 'gravelord'));
  set('salt15', 10); emit('enter', 'mournkeep');
  assert.equal(G.ents.length, 1); assert.equal(G.ents[0].betrayed, undefined);
  emit('kill', G.ents[0]); assert.equal(st('dark1'), 99);
  assert.equal(st('salt16'), 10); assert.equal(S.track, 'salt16');
  assert.equal(S.world.darkEnd, undefined);
});

test('The Kestrel returns to Mourne with the sword and after a failed challenge before the Admiral’s bargain', () => {
  reset(); setFlag('northOpen'); set('salt11', 50);
  const passage = () => task('tolland', 'Passage on the Kestrel').opts().some(o => o.t.includes('Isle of Mourne'));
  assert.equal(passage(), false);
  set('dark1', 10); assert.ok(passage());
  throne(); X.throne();
  assert.equal(st('dark1'), 20); assert.ok(passage());
  G.cell = {id: 'in_sadmiralty', objs: []};
  S.npc.admiral = {dead: dayOf()}; emit('npcdead', 'admiral');
  assert.equal(st('salt12'), 0); assert.equal(st('dark1'), 30);
  assert.equal(R.itemCount('w_stroud'), 1); assert.ok(passage());
  throne(); X.throne(); actions.strike();
  G.cell = {id: 'vale', outdoor: true, objs: []}; G.ents = [];
  assert.ok(R.save()); assert.ok(R.load()); emit('enter', 'vale');
  assert.equal(st('salt12'), 0); assert.equal(st('dark1'), 40);
  assert.equal(R.itemCount('w_stroud'), 0); assert.ok(passage());
});

test('A round trip retires stale objective beacons and preserves the shared material', () => {
  const code=source('guide');
  const snippet=code.slice(code.indexOf('function marker('),code.indexOf('{ const t0 = X.questTick;',code.indexOf('function marker(')));
  let retired=0;
  class Builder {
    cyl(){} torus(){} ico(){}
    mesh(){return {geometry:{dispose(){retired++;}},position:{set(){}},rotation:{y:0}};}
  }
  const marker=new Function('GB','M','G','abroad',
    'let pil=null,pilCell=null,tU=0;'+snippet+';return marker')(Builder,{}, {player:{x:0,z:0}},()=>false);
  const cell=outdoor=>{
    const children=new Set();
    return {outdoor,children,hgt:()=>0,group:{add:m=>children.add(m),remove:m=>children.delete(m)}};
  };
  const quay=cell(true),hall=cell(false),here={x:15,z:10,here:true};
  for(let i=0;i<10;i++){
    marker(quay,here);marker(quay,here);assert.equal(quay.children.size,1);
    marker(hall,here);assert.equal(quay.children.size,0);assert.equal(hall.children.size,1);
    marker(quay,null);assert.equal(hall.children.size,0);
  }
  assert.equal(retired,20);
});

test('Only the Mother has a two-Mend limit. Coast reinforcements stop at their last health threshold',()=>{
  const spells=source('foes'), summon=source('combat');
  const think=spells.slice(spells.indexOf('X.foeSpell ='),spells.indexOf('X.foeSpellK ='));
  const choose=new Function('G','kitOf','selfCast','pick','const X={};'+think+';return X.foeSpell')(
    G,()=>({heal:'mend',bolts:[]}),e=>e.count++,()=>null);
  for(const def of [MOBS.merrowqueen,{}]){
    const e={hp:19,hpMax:100,def,count:0};
    for(let i=0;i<8;i++){G.time=i*10;choose(e);}
    assert.equal(e.count,def===MOBS.merrowqueen?2:8);
  }
  const script=summon.slice(summon.indexOf('    if (d.summons) {'),summon.indexOf("    if (ai === 'archer' || ai === 'caster')"));
  const tick=new Function('G','e','A','d','Gm','V','X','summonSite','dt','TAU','tgt',script);
  for(const [def,counts] of [[MOBS.merrowqueen,[0,0,1,1,2,2]],[MOBS.gravelord,[0,1,1,2,3,3]]]){
    const seen=[], e={hpMax:100}, ai={}, arena={ents:[]};
    const game={spawnMob(kind){seen.push(kind);return {ai:{}};}};
    for(const [index,hp] of [100,75,65,50,25,1].entries()){
      e.hp=hp;
      tick(arena,e,ai,def,game,{poof(){}},{},()=>({x:1,z:2}),20,Math.PI*2,{});
      assert.equal(seen.length,counts[index]);
      assert.ok(seen.every(k=>k===def.summons));
    }
  }
});

test('The east quay flag follows road access without duplicating across saves',()=>{
  const s=source('saltwar'), start=s.indexOf('let signals ='), end=s.indexOf('// ---------- 6:',start);
  const yard={objs:[],hgt:()=>1,col:{resolve:()=>false}};
  let open=false;
  const run=new Function('G','landAt','standing','flag',s.slice(start,end)+';return ()=>{placeSignals();return quaySignal;}')(
    {cells:{vale:yard}},()=>({x:1,z:1}),()=>({visible:true}),()=>open);
  assert.equal(run(),null);
  assert.equal(yard.objs.length,5);
  open=true;
  const pole=run();assert.equal(pole.ob.id,'sig_saltquay');
  for(let i=0;i<5;i++){
    open=false;assert.equal(run(),pole);
    assert.ok(pole.ob.gone&&!pole.mesh.visible);
    open=true;run();
    assert.ok(!pole.ob.gone&&pole.mesh.visible);
    assert.equal(yard.objs.length,6);
  }
});
