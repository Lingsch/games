// Usage: node tools/check-endless.mjs matrix.jsonl > continuations.jsonl
// Replay up to two Gate 8 wins per deck at D1. Change only how much
// each subsequent gate costs. Keep the exact winning deck and shopper.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {simulate} from './advanced.mjs';
import {endlessFactor} from '../src/core/pressure.js';
const lines=readFileSync(process.argv[2],'utf8').trim().split('\n').map(s=>JSON.parse(s));
const selected=new Map();
for (const [g,d,h,policy,seed,won] of lines) {
  if(h!==1 || policy!=='regular' || !won) continue;
  const key=g+'/'+d;
  if (!selected.has(key)) selected.set(key,[]);
  selected.get(key).push(seed);
}
function replay(game,deck,seed,legacy){
  let win,cleared=0;
  const r=simulate({game,deck,heart:1,regular:true,seed,start(run){
    const settle=run.settle, original=run.betAt;
    if (legacy) run.betAt=function(gate,round){
      const bet=original.call(this,gate,round),n=gate-8;
      return n>0 ? bet/endlessFactor(this.s,n)*endlessFactor({curve:280},n) : bet;
    };
    run.settle=function(){
      const result=settle.call(this);
      assert(Number.isFinite(result.bet)&&Number.isFinite(result.score));
      if(result.won && this.s.round===2) cleared=this.s.gate;
      if(this.s.phase==='won'){
        win=this.save();
        assert(this.endless().ok);
      }
      if(cleared===12)this.s.phase='won';
      return result;
    };
  }});
  assert(win && cleared>=8,game+' '+deck+' '+seed+' was not a reproducible win');
  return {win,cleared,gate:r.s.gate,round:r.s.round};
}
for (const [k,seeds] of [...selected].sort()) {
  const [game,deck]=k.split('/');
  for(const seed of seeds.sort((a,b)=>Number(a.split('/').at(-1))-Number(b.split('/').at(-1))).slice(0,2)) {
    const {win:old,...prior}=replay(game,deck,seed,true);
    const {win:current,...now}=replay(game,deck,seed,false);
    assert.deepEqual(old,current);
    console.log(JSON.stringify([game,deck,seed,prior,now]));
  }
}
