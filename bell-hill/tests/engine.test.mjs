import test from 'node:test';
import assert from 'node:assert/strict';
import {clock,STEP,Grid} from '../engine/core.js';
import {move,ground,newBody} from '../engine/motion.js';
import {start,step,spawn,choose} from '../game/run.js';
import {makeHero} from '../art/actors.js';
test('fixed clock reproduces the same 6 seconds at 30, 60 and 120 Hz',()=>{
  const outcomes=[];
  for(const hz of [30,60,120]){
    const r=start('mags',12);
    const t=clock(()=>{step(r,{x:Math.sin(r.time),z:Math.cos(r.time),jump:r.tick===31,slide:r.tick===47});choose(r,0)},()=>{});
    for(let i=0;i<hz*6;i++)t(1/hz);
    assert.equal(r.tick,360);outcomes.push([r.player.x,r.player.z,r.hp,r.pins,r.foes.map(e=>e.x)]);
  }
  assert.deepEqual(outcomes[0],outcomes[1]);assert.deepEqual(outcomes[0],outcomes[2]);
});
test('ramps have matching edges and side walls stay solid',()=>{
  for(const s of [-1,1])for(const k of [-1,1]){
    assert.equal(ground(s*12,k*18),0);assert.equal(ground(s*12,k*9),3.6);
    const p=newBody();p.x=s*12;p.z=k*19;
    for(let i=0;i<90;i++)move(p,{z:-k},STEP);
    assert.equal(p.y,3.6);assert.equal(p.air,false);
  }
  const p=newBody();p.z=0;for(let i=0;i<100;i++)move(p,{x:1},STEP);assert.ok(p.x<8);
});
test('slam resolves once with extra energy from a ledge',()=>{
  const r=start('bruno');const p=r.player;p.x=8.2;p.z=0;p.y=3.6;p.peak=3.6;
  for(let i=0;i<100;i++)step(r,{x:-1,jump:i===0,slide:i===31});
  assert.equal(r.slams,1);assert.equal(p.y,0);assert.equal(p.slam,false);
});
test('a launched target connects with the next one, even after a lethal strike',()=>{
  const r=start();r.foes=[];r.due=90;r.attack=999;
  const e=spawn(r,0,12.7),f=spawn(r,0,10.7);e.hp=1;
  for(let i=0;i<10;i++)step(r,{z:-1,slide:i===0});
  assert.ok(f.hp<=0);assert.equal(r.pins,1);
});
test('grid separates nearby and far buckets and retires old entries',()=>{
  const g=new Grid();let n=0;g.build([{x:0,z:0},{x:7,z:1}]);g.visit(0,0,1,()=>n++);assert.equal(n,1);g.build([]);g.visit(0,0,5,()=>n++);assert.equal(n,1);
});
test('upgrade prompt freezes the clock, offers three choices, and grants one',()=>{
  const r=start();r.xp=r.need;step(r);assert.equal(r.phase,'pick');const t=r.tick;step(r);
  assert.equal(r.tick,t);assert.equal(new Set(r.offers).size,3);choose(r,1);choose(r,0);assert.equal(Object.keys(r.perks).length,1);assert.equal(r.phase,'live');
});
test('red stamp hazard gives fair warning and can be dodged',()=>{
  for(const dodge of [true,false]){
    const r=start();r.foes=[];r.due=91;r.nextStamp=.1;
    for(let i=0;i<10;i++)step(r);assert.ok(r.warning);assert.equal(r.hp,100);
    for(let i=0;i<85;i++)step(r,{x:dodge?1:0});assert.equal(r.hp,dodge?100:82);
  }
});
test('both characters have real 3D meshes and animated rigs',()=>{
  for(const key of ['bruno','mags']){
    const h=makeHero(key);h.animate(1,8,false,true,.3);let meshes=0;
    h.root.traverse(c=>{if(c.isMesh)meshes++});assert.ok(meshes>3);
  }
});
test('standing still loses, an active route can win for either character',()=>{
  for(const hero of ['bruno','mags'])for(const active of [true,false]){
    const r=start(hero,41);for(let i=0;i<5400;i++){
      step(r,active?{x:Math.cos(r.time*.75),z:-Math.sin(r.time*.75),jump:i%100===40,slide:i%100===72||i%100===28}:{});
      choose(r,0);if(r.phase!=='live')break;
    }
    assert.equal(r.phase,active?'won':'lost');
    if(active){assert.equal(r.tick,5400);assert.ok(r.pins>0)}
  }
});
