import test from 'node:test';
import assert from 'node:assert/strict';
import { Run, GAMES } from '../src/core/index.js';
import { beginRun, restartRun } from '../src/core/progress.js';
import { outlook, budget } from '../src/core/outlook.js';

const start=(game,options={})=>Run.start({game,seed:'GATECARD',...options});
function at(run,gate,round=0) {
  run.s.gate=gate;
  run.s.round=round;
  run.deal();
  return run;
}
test('New base bets preserve the openers and raise the final test in each game',()=>{
  for(const [game,prior,now] of [['lie',108000,151200],['slap',165000,227700],['cheat',33600,50400]]){
    const a=start(game,{curve:25}), b=start(game,{curve:261});
    // Compare equal-size tables. The Henhouse deliberately prices extra rivals.
    if (game==='lie') for(const r of [a,b]) for(let i=1;i<=8;i++)r.s.keepers[i]='nosey';
    assert.equal(a.offer().bet,b.offer().bet);
    assert.equal(Math.round(a.betAt(8,2)),prior);
    assert.equal(Math.round(b.betAt(8,2)),now);
    for(let gate=2;gate<=8;gate++) for(let i=0;i<3;i++) {
      assert.ok(b.betAt(gate,i)>a.betAt(gate,i));
      assert.ok(b.betAt(gate,i)>b.betAt(gate-1,i));
    }
    const classic=start(game,{mode:'classic'});
    assert.equal(outlook(classic),null);
    assert.equal(classic.sit().s.bet,0);
    for (const mode of ['custom','trial']) {
      const x=start(game,{mode}), y=start(game,{mode,curve:25});
      assert.deepEqual(at(x,6).save(),at(y,6).save());
      assert.equal(x.s.curve,undefined);
    }
  }
});

test('An old run keeps its future bets and deadlines on load and same-seed restart',()=>{
  for(const [game,deck,old,current] of [['lie','standard',18,15],['slap','standard',138,143],['cheat','colt',9,6]]){
    const legacy=start(game,{deck,curve:25});
    assert.equal(legacy.s.curve,undefined);
    const loaded=Run.load(legacy.save());
    const replay=restartRun(loaded);
    const latest=start(game,{deck});
    for (const run of [legacy,loaded,replay]) {
      const info=outlook(at(run,8));
      assert.equal(info.limit,old);
      assert.equal(info.bet,legacy.offer().bet);
    }
    assert.equal(outlook(at(latest,8)).limit,current);
    assert.equal(outlook(at(restartRun(latest),8)).limit,current);
    const t=loaded.sit();
    assert.deepEqual(Run.load(loaded.save()).table.save(),t.save());
  }
});

test('All 960 deck and level previews agree with actual seating and leave the shop unchanged',()=>{
  for (const [game,g] of Object.entries(GAMES)) for (const deck of Object.keys(g.decks)) for (let heart=1;heart<=8;heart++){
    const run=at(start(game,{heart,deck}),heart,1);
    run.openShop();
    const before=run.save(), info=outlook(run);
    assert.deepEqual(run.save(),before);
    assert.ok(info.bet>0&&info.limit>0);
    assert.equal(info.bet,info.bossBet);
    assert.equal(info.round,2);
    run.leave();
    const o=run.offer();
    assert.equal(o.gatekeeper,info.keeper);
    const t=run.sit();
    assert.equal(info.bet,t.s.bet);
    assert.equal(info.limit,game==='cheat'?t.s.deals:t.s.rules.dawn);
    if (info.bonus) assert.equal(info.minimum,Math.ceil(info.bet/info.bonus));
    assert.ok(!('hand' in info || 'dealer' in info || 'shoe' in info));
    if(o.rule?.hidden)assert.deepEqual(info.rule,{hidden:true});
  }
});

test('The market crosses gates correctly and recalculates after a purchase',()=>{
  const r=at(start('cheat'),3,2);
  r.openShop();
  const before=outlook(r);
  assert.deepEqual([before.gate,before.round,before.limit],[4,0,9]);
  r.addJoker('timetable');
  assert.equal(outlook(r).limit,10);
  r.leave();
  assert.equal(outlook(r).limit,10);
  const t=r.sit();
  assert.equal(t.s.deals,10);
  assert.equal(budget(r.s,t.s).left,10);
  assert.equal(budget(r.s,{...t.s,phase:'result'}).left,9);
  assert.equal(budget(r.s,{...t.s,phase:'result',deals:11}).left,10);
});

test('Short shoes retain explicit limits and extra deals from equipment and bosses',()=>{
  for(const deck of ['colt','hardscrabble']){
    for(const [heart,n] of [[1,6],[4,5],[8,4]]){
      const run=start('cheat',{deck,heart});
      assert.equal(outlook(run).limit,n);
      run.addJoker('timetable');
      assert.equal(outlook(run).limit,n+1);
      run.s.overtime=true;
      assert.equal(outlook(run).limit,n+2);
      assert.ok(run.s.overtime);
      assert.equal(run.sit().s.deals,n+2);
    }
    assert.equal(start('cheat',{deck,rules:{deals:12}}).sit().s.deals,12);
  }
  assert.equal(beginRun({game:'cheat',mode:'trial',trial:'dust',seed:'TRIAL'}).sit().s.deals,6);
});

test('The scoring budget changes independently of the reaction clocks',()=>{
  for (let h=1;h<=8;h++){
    for(const [game,keys] of [['slap',['quick','perfect','great','grace','forgive','flight']],['lie',['turnClock','callClock','clockLeast','reveal']]]){
      const rules=curve=>at(start(game,{heart:h,curve}),8).sit().s.rules;
      const a=rules(25), b=rules(26);
      for(const key of keys)assert.deepEqual(a[key],b[key]);
    }
  }
  const lie=at(start('lie',{rules:{dawn:42,patience:38}}),7).sit();
  assert.deepEqual([lie.s.rules.dawn,lie.s.rules.patience],[42,38]);
});

test('Slap specialties keep old saves, entry bets and rising gate targets',()=>{
  for (const deck of ['aces','cursedsuits']) {
    const before=start('slap',{deck,curve:26});
    const now=start('slap',{deck,curve:261});
    assert.equal(now.offer().bet,before.offer().bet);
    const oldPreview=outlook(at(before,8));
    const newPreview=outlook(at(now,8));
    for(const copy of [Run.load(before.save()),restartRun(before)]) {
      assert.equal(copy.s.curve,26);
      const view=outlook(at(copy,8));
      assert.equal(view.bet,oldPreview.bet);
      assert.equal(view.limit,oldPreview.limit);
    }
    if (deck==='aces') {
      assert.ok(newPreview.bet>oldPreview.bet);
      assert.equal(newPreview.limit,oldPreview.limit);
    } else {
      assert.ok(newPreview.bet<oldPreview.bet);
      assert.ok(newPreview.limit>oldPreview.limit);
    }
    for(let heart=1;heart<=8;heart++) {
      const r=start('slap',{deck,heart});
      for(let i=2;i<=8;i++) assert.ok(r.betAt(i,2)>r.betAt(i-1,2));
    }
  }
});
