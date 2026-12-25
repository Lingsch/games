import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { GAMES,Run } from '../src/core/index.js';
import { restartRun } from '../src/core/progress.js';
import { outlook } from '../src/core/outlook.js';

const make=(game,options={})=>Run.start({game,seed:'GATE-28',...options});
function final(run) {
  run.s.gate=8;
  run.s.round=2;
  run.deal();
  return run.sit().s;
}
function prices(run,gate){
  const list=[];
  for(const b of Object.values(run.game.gatekeepers)) {
    if (gate===8 ? !b.last : b.last || b.gate>gate) continue;
    if (!run.game.keeperFits(run,b.id)) continue;
    run.s.keepers[gate]=b.id;
    list.push(run.targetAt(gate,2));
  }
  assert.ok(list.length);
  return [...new Set(list)].sort((a,b)=>a-b);
}

test('All 960 ladders rise even after premium bosses and quote all possible finales',()=>{
  let count=0;
  for(const [game,g] of Object.entries(GAMES)) for(const deck of Object.keys(g.decks)) for(let heart=1;heart<=8;heart++) {
    const run=make(game,{deck,heart}), saved=run.save();
    const forecast=outlook(run);
    assert.deepEqual(run.save(),saved);
    let previous=0;
    for (let gate=1;gate<=8;gate++){
      const current=prices(run,gate);
      assert.ok(current[0] >= previous * (gate===8?1.45:1.25),[game,deck,heart,gate]);
      if(gate===8)assert.deepEqual(forecast.finalBets,current);
      previous=current.at(-1);
    }
    count++;
  }
  assert.equal(count,960);
});
test('Finale prices and deck clocks stay attached to the original run',()=>{
  for(const [game,deck,old,now,limits] of [
    ['slap','standard',[227700],[250500],[115,143]],
    ['slap','jacks',[268700],[295600],[95,130]],
    ['lie','standard',[151200,268800],[166300,295700],[14,15]],
    ['cheat','standard',[50400,55400],[61500,67600],[9,9]]
  ]){
    for (const [index,curve] of [261,undefined].entries()){
      const a=make(game,{deck,curve});
      for(const r of [Run.load(a.save()),restartRun(a)]) {
        const p=outlook(r);
        assert.deepEqual(p.finalBets,index?now:old);
        const t=final(r);
        assert.ok(p.finalBets.includes(t.bet));
        if(game!=='cheat') assert.equal(t.rules.dawn,limits[index]);
        else assert.ok([9,10].includes(t.deals));
      }
    }
  }
});
test('Slap leaves room for restrictive rules, honours overrides and keeps player timing',()=>{
  for(const heart of [1,4,6,8]){
    const prior=final(make('slap',{heart,deck:'suits',curve:261}));
    const now=final(make('slap',{heart,deck:'suits'}));
    assert.ok(now.seats.length<=4);
    for(const k of ['perfect','great','grace','forgive','quick','flight','burn','burnGrow','comebacks'])
      assert.deepEqual(prior.rules[k],now.rules[k]);
  }
  const forced=final(make('slap',{heart:8,deck:'suits',rules:{rivalsMin:5,rivals:5,dawn:205,comebackCards:30}}));
  assert.equal(forced.seats.length,6);
  assert.deepEqual([forced.rules.dawn,forced.rules.comebackCards],[205,30]);
});
test('Race relief respects overrides and applies to normal runs only',()=>{
  const race=o=>make('lie',{heart:8,deck:'double',...o}).sit().s.rules.raceCards;
  assert.ok(race({})>race({curve:261}));
  assert.equal(race({rules:{raceCards:17}}),17);
  assert.equal(race({mode:'custom'}),race({curve:261}));
  for(const mode of ['trial','custom']) assert.deepEqual(outlook(make('lie',{mode})).finalBets,[]);
});

test('Parallel balance batches honour custom seed prefixes, offsets and both cohorts',()=>{
  const dir=mkdtempSync(join(tmpdir(),'lcs-seeds-'));
  try {
    const path=join(dir,'result.jsonl');
    execFileSync(process.execPath,[fileURLToPath(new URL('../tools/deck-scan.mjs',import.meta.url)),
      path,'2','2','1','control,rare','cheat:standard','SAMPLE/','17']);
    const rows=readFileSync(path,'utf8').trim().split('\n').map(x=>JSON.parse(x));
    assert.deepEqual(rows.map(x=>x[3]+' '+x[4]).sort(),
      ['control SAMPLE/17','control SAMPLE/18','rare SAMPLE/17','rare SAMPLE/18']);
    assert.ok(rows.every(x=>x[3]==='rare'?!!x[11]:!x[11]));
  }finally{rmSync(dir,{recursive:true,force:true});}
});
