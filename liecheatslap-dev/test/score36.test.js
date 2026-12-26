import test from 'node:test';
import { assert, Run, run, lay, score, parseCards } from './helpers.mjs';
import { restartRun } from '../src/core/progress.js';
import { moveValue, practiceXP } from '../src/core/scoring.js';
import { say, settled } from './liehelp.mjs';

test('Slap adds Double and Ten on two fives, keeps the timing reward and credits paid levels',()=>{
  function five(curve,level=1,ms=900){
    const r=run({curve});
    if (level>1) r.raise('double',level-1);
    return score({t:lay(r.sit(),'5C 5D'),ms}).e;
  }
  assert.equal(five(340).total,140);
  const e=five(360);
  assert.deepEqual([e.chips,e.mult,e.total],[35,2,70]);
  assert.equal(five(360,1,220).total,87);
  assert.equal(five(360,2).total,135);
});
test('Crooked 21 ordinary twenty needs more deals. The same bonuses still add their full value',()=>{
  function twenty(curve,level=1,bonus=''){
    const r=run({game:'cheat',curve});
    if(level>1)r.raise('payday',level-1);
    const t=r.sit();
    Object.assign(t.s,{hand:parseCards('10C'+bonus+' QH','h'),dealer:parseCards('10D 7S','d'),count:3});
    t.stand();return t.s.last;
  }
  assert.equal(twenty(340).points,156);
  assert.equal(twenty(360).points,35);
  assert.equal(twenty(360,2).points,86);
  assert.equal(twenty(360,1,'/lapis').points,65);
  assert.equal(twenty(360,1,'/carnelian').points,175);
});
test('Lie practice lesson, read preview and final score use the same stacking rule',()=>{
  for (const curve of [340,360]) {
    const t=run({game:'lie',curve}).sit();
    t.you.hand=parseCards('7H','h');
    t.s.pos=t.s.order.indexOf(7);
    for (const p of t.rivals) p.barred=true;
    const read=t.read([t.you.hand[0].id]);
    assert.deepEqual([read.chips,read.mult],curve===360?[25,3]:[50,3]);
    say(t,'7H');
    const e=settled(t).find(e=>e.type==='score');
    assert.equal(e.total,curve===360?215:383);
  }
});
for (const game of ['cheat','slap','lie']) {
  test(game+' saves practice on the table, keeps upgrade increments, and retains earlier scores on restart',()=>{
    for(const curve of [340,360]){
      const r=run({game,curve}), s=r.sit().s;
      for (const d of Object.values(r.game.combos)){
        const a=moveValue(s,d),b=moveValue(s,d,2);
        assert.deepEqual([b.chips-a.chips,b.mult-a.mult],d.up);
      }
      assert.equal(practiceXP(s,'one'),1);
      const reloaded=Run.load(r.save());
      assert.equal(practiceXP(reloaded.table.s,'one'),curve===360?0:1);
      assert.equal(practiceXP(reloaded.table.s,'two'),1);
      assert.equal(restartRun(reloaded).s.curve,curve);
      const next=run({game,curve});
      next.s.gate=2;next.deal();
      const n=next.sit().s;
      assert.deepEqual([0,1,2].map(()=>practiceXP(n,'one')),curve===360?[1,1,0]:[1,1,1]);
    }
  });
}
test('Jacks counts each pile for achievements but gives just one practice XP per move at Gate 1',()=>{
  const r=run({deck:'jacks'}),t=r.sit();
  for(let i=0;i<15;i++)t.practice('double');
  assert.deepEqual(r.s.combos.double,{level:1,uses:15,xp:1});
  assert.equal(t.s.stats.combos.double,15);
  r.raise('double',1);
  assert.deepEqual(t.s.combos.double,{level:2,uses:15,xp:1});
});
