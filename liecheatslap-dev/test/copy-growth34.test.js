import test from 'node:test';
import { assert, SLAP, LIE, Run, table, score, lay } from './helpers.mjs';
import { reckon, of } from './liehelp.mjs';

test('Thoth and both copy directions trigger together on every fifth pile, including after reload', () => {
  for (const jokers of [['your_own_shadow','thoth'],['thoth','first_memory'],['your_own_shadow','thoth','first_memory']]) {
    let t = table({jokers,pile:'7S 7H'});
    for (let i = 1; i <= 11; i++) {
      if (i === 5 || i === 6) t = SLAP.Table.load(t.save());
      const r = score({t, how:i === 10 ? 'challenge' : 'slap'});
      assert.equal(t.s.jokers[jokers.indexOf('thoth')].state.n,i);
      jokers.forEach((id,k) => assert.equal(r.sum(k).xmult,i % 5 ? 1 : 5,id + ' pile ' + i));
      lay(t,'7S 7H');
    }
  }
});

test('Two owned Thoths retain separate counters and only pay their own copies', () => {
  const t = table({jokers:['thoth','your_own_shadow','thoth','first_memory'],pile:'7S 7H'});
  t.s.jokers[0].state.n = 4;
  t.s.jokers[2].state.n = 3;
  const factors = r => t.s.jokers.map((_,i) => r.sum(i).xmult);
  assert.deepEqual(factors(score({t})),[5,1,1,5]);
  lay(t,'7S 7H');
  assert.deepEqual(factors(score({t})),[1,5,5,1]);
  assert.deepEqual([t.s.jokers[0].state.n,t.s.jokers[2].state.n],[6,5]);
});

test('Copies on either side see the same new value from the current perfect slap', () => {
  for (const [id,stat,value] of [['rowers_drum','mult',1],['unfinished_pyramid','chips',2]]) {
    const r = score({jokers:['your_own_shadow',id,'first_memory'],ms:200});
    assert.deepEqual([0,1,2].map(i => r.sum(i)[stat]),[value,value,value]);
    assert.equal(r.t.s.jokers[1].state.n,value);
  }
});

test('Apep eats a pile once, grows each owner once, and shares the multiplier after a reload', () => {
  for (const jokers of [['mimic_ibis','apep'],['apep','old_echo'],['mimic_ibis','apep','apep','old_echo']]) {
    const r = reckon({jokers,how:'caught',play:'9H',pile:'2S 3S 4S 5S'});
    assert.equal(of(r.events,'swallowed').length,1);
    assert.equal(r.t.s.gone.length,5);
    const t = LIE.Table.load(r.t.save());
    for (const j of t.s.jokers) assert.equal(j.state.n,j.id === 'apep' ? .1 : undefined);
    t.turnTo(0);
    const next = reckon({t,play:'7S'});
    jokers.forEach((id,i) => assert.equal(next.sum(i).xmult,1.1,id));
  }
});

test('An earlier one-use swallow consumes the pile without feeding Apep', () => {
  const r = reckon({jokers:['loose_floor_stone','mimic_ibis','apep'],how:'caught',play:'9H',pile:'2S 3S 4S 5S'});
  assert.equal(of(r.events,'swallowed').length,1);
  assert.equal(r.t.s.jokers[2].state.n,0);
});

for (const [game,id,left,right,event,amount,limit] of [
  ['slap','beggars_bowl','your_own_shadow','first_memory','rivalWrong',1,5],
  ['lie','crocodile_tears','mimic_ibis','old_echo','caught',2,2],
]) {
  function setup(jokers) {
    const r = Run.start({game,seed:'PAID',gold:0});
    for (const j of jokers) r.addJoker(j);
    r.sit();
    return r;
  }
  const earn = r => r.table.fx.fire(event,{t:r.table});
  test(game + ' capped payouts persist for each owner and each copier across moves and reloads', () => {
    for (const jokers of [[id,right],[left,id]]) {
      let r = setup(jokers);
      earn(r);
      assert.equal(r.table.s.gold,2*amount);
      assert.ok(r.move(0,1).ok);
      earn(r); // the copier now has no target
      assert.equal(r.table.s.gold,3*amount);
      r = Run.load(r.save());
      assert.ok(r.move(1,0).ok);
      for (let i=0; i<limit; i++) earn(r);
      assert.equal(r.table.s.gold,2*amount*limit);
      assert.ok(r.move(0,1).ok);
      assert.ok(r.move(1,0).ok);
      earn(r);
      assert.equal(r.table.s.gold,2*amount*limit);
    }
  });
  test(game + ' old saves retain the already paid portion of the round', () => {
    const data = setup([id,right]).save();
    delete data.table.income;
    data.jokers[0].state.n = data.table.jokers[0].state.n = limit - 1;
    const r = Run.load(data);
    earn(r); earn(r);
    assert.equal(r.table.s.gold,2*amount);
  });
}
