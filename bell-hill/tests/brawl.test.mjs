import test from 'node:test';
import assert from 'node:assert/strict';
import {start,spawn,step,choose,upgrades} from '../game/run.js';

// Isolate an event and keep the production clock, movement, hit tests and perks.
function arena(){
  const r=start('mags',41,'brawl');
  r.foes.length=0;
  r.due=r.nextStamp=r.nextStapler=r.nextKite=Infinity;
  return r;
}
test('quick play retains the 90 second finish and does not spawn extras',()=>{
  const r=start('bruno',41,'quick');r.tick=90*60-1;
  step(r);assert.equal(r.phase,'won');assert.equal(r.duration,90);
  assert.equal(r.keepsakes.length,0);assert.equal(r.boss,null);
});
test('passives only appear at minutes one and three and freeze gameplay',()=>{
  const r=arena();
  let first='';
  for(const moment of [60,180]){
    r.tick=moment*60-1;step(r);
    assert.equal(r.pickType,'passive');assert.equal(r.phase,'pick');
    assert.equal(r.offers.length,2);assert.ok(!r.offers.includes(first));
    assert.ok(r.offers.every(k=>upgrades[k]));
    step(r);assert.equal(r.time,moment);
    first=r.offers[0];choose(r,0);assert.equal(r.perks[first],1);
    assert.equal(r.phase,'live');
  }
  step(r);assert.equal(r.phase,'live');
});
test('early weapon choices and rank caps leave three distinct upgrades',()=>{
  const r=arena();
  for(let level=2;level<43;level++){
    r.xp=r.need;step(r);
    assert.equal(r.pickType,'upgrade');assert.equal(new Set(r.offers).size,3);
    assert.ok(r.offers.every(k=>upgrades[k]));
    if(level<4)assert.ok(['wreath','tacks'].includes(r.offers[0]));
    choose(r,0);
  }
  assert.equal(r.perks.tacks,5);assert.equal(r.perks.wreath,5);
});
test('four collectibles work once each and the spring permits one extra jump per landing',()=>{
  const r=arena(),p=r.player;
  for(const k of [...r.keepsakes]){
    p.x=k.x;p.y=k.y;p.z=k.z;step(r);step(r);
    assert.equal(r.perks[k.key],1);
  }
  assert.equal(r.found.length,4);assert.equal(r.keepsakes.length,0);
  step(r,{jump:true});for(let i=0;i<18;i++)step(r);
  const v=p.vy;step(r,{jump:true});assert.ok(p.vy>v);assert.equal(p.extra,0);
  for(let i=0;i<9;i++)step(r);
  const v2=p.vy;step(r,{jump:true});assert.ok(p.vy<v2);
  for(let i=0;i<75;i++)step(r);
  assert.equal(p.extra,1);
});
for(const type of ['stapler','kite','boss']){
  test(type+' locks its telegraph, leaves time to dodge and recovers',()=>{
    for(const dodge of [true,false]){
      const r=arena(),e=spawn(r,0,5,false,type);
      e.ready=0;r.attack=10;
      step(r);
      assert.equal(r.hazards[0].type,type);
      const h=r.hazards[0],x=h.x,z=h.z;
      for(let i=0;i<65;i++)step(r,dodge?{x:1}:{});
      assert.equal(r.hp,100);assert.equal(h.x,x);assert.equal(h.z,z);
      for(let i=0;i<50;i++)step(r);
      assert.equal(e.action,'recover');assert.ok(dodge?r.hp===100:r.hp<100);
    }
  });
}
test('Rubber Stamp appears at 300 seconds and the fight can end early or time out',()=>{
  for(const win of [true,false]){
    const r=arena();r.passiveIndex=2;r.tick=300*60-2;step(r);assert.equal(r.boss,null);
    step(r);assert.equal(r.time,300);assert.equal(r.boss.type,'boss');
    if(win){r.boss.hp=1;r.player.x=r.boss.x;r.player.z=r.boss.z;r.attack=0}
    else r.tick=360*60-1;
    step(r);assert.equal(r.phase,win?'won':'lost');
  }
});
test('both shared weapons damage enemies with no help from a swing',()=>{
  for(const key of ['wreath','tacks']){
    const r=arena(),e=spawn(r,0,11.2);r.perks[key]=5;r.attack=20;
    for(let i=0;i<20;i++)step(r);
    assert.equal(r.kills,1);assert.ok(e.hp<=0);
  }
});
