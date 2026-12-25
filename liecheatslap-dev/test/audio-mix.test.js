import test from 'node:test';
import assert from 'node:assert/strict';
import { allowEffect, contextAction, level, volume, peakCurve } from '../src/audio/mix.js';

test('A fast score coalesces ticks without delaying a slap, a call or the total',()=>{
  const last=Object.create(null);
  assert.ok(allowEffect(last,'tick',0));
  assert.equal(allowEffect(last,'tick',25),false);
  assert.equal(allowEffect(last,'xmult',28),false);
  for (const id of ['slap','call','total','caught']) assert.ok(allowEffect(last,id,30));
  assert.ok(allowEffect(last,'joker',40));
  assert.equal(allowEffect(last,'joker',100),false);
  assert.ok(allowEffect(last,'joker',113));
});

test('A muted bus starts silent and fades all the way to zero on a slider change',()=>{
  const calls=[];
  const gain={ value:1, cancelScheduledValues:t=>calls.push(t),
    setValueAtTime:(v,t)=>calls.push([v,t]), linearRampToValueAtTime:(v,t)=>calls.push([v,t]) };
  volume(gain,level(0),0,true);
  assert.equal(gain.value,0);
  assert.deepEqual(calls,[]);
  gain.value=.5;
  volume(gain,level(0),12);
  assert.deepEqual(calls,[12,[.5,12],[0,12.018]]);
  for(const invalid of [NaN,-1,Infinity])assert.equal(level(invalid),0);
  assert.equal(level(2),1);
});

test('Interrupted Web Audio operations tolerate unavailable, throwing and rejected methods', async()=>{
  contextAction(null,'resume');
  contextAction({suspend(){ throw Error('not running'); }},'suspend');
  contextAction({resume(){ return Promise.reject(Error('interrupted')); }},'resume');
  await new Promise(resolve=>setImmediate(resolve));
});

test('Peak protection leaves normal signals alone and softens overlapping effects',()=>{
  const curve=peakCurve();
  assert.equal(curve[1024],0);
  assert.equal(curve[1152],.5);
  for(let i=1;i<curve.length;i++){
    assert.ok(curve[i]>=curve[i-1]);
    assert.ok(Math.abs(curve[i])<=.971);
    assert.equal(curve[i]+curve[curve.length-1-i],0);
  }
});
