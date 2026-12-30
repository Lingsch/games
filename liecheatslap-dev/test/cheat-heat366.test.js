import test from 'node:test';
import assert from 'node:assert/strict';
import {Run} from '../src/core/index.js';
import {restartRun} from '../src/core/progress.js';

const copy = r => Run.load(JSON.parse(JSON.stringify(r.save())));
const start = options => Run.start({game:'cheat', deck:'standard', seed:'SUN1', heart:8, ...options});

function second(run) {
  const t = run.sit();
  assert.ok(t.swap(0) && t.stand() && t.next());
  assert.equal(t.view().total,13);
  assert.ok(t.canSwap());
  return t;
}
for (const [deck,heat] of [['standard',2],['silverline',3]]) {
  test('An overheated bust cannot call an inspection on '+deck+' even after saving',()=>{
    const run=start({deck}), table=second(run);
    assert.ok(table.hit());
    const resumed=copy(run), t=resumed.table;
    assert.equal(t.view().total,23);
    assert.equal(t.s.heat,heat);
    assert.equal(t.view().canSwap,false);
    assert.equal(t.view().bustLocked,true);
    assert.ok(t.view().canStand);
    const snapshot=JSON.stringify(resumed.save());
    assert.equal(t.swap(0),false);
    assert.equal(JSON.stringify(resumed.save()),snapshot);
    assert.ok(t.stand());
    assert.equal(t.s.last.outcome,'bust');
    assert.equal(t.s.stats.caught,0);
    assert.equal(t.s.heat,heat-1);
    assert.equal(t.s.stats.deals,2);
    assert.ok(t.next());
    assert.ok(t.canSwap());
    assert.equal(t.view().bustLocked,false);
    assert.equal(t.s.heat,heat-1);
  });
  test('A live hand can still be sacrificed on '+deck,()=>{
    const t=second(start({deck}));
    const sleeve=t.s.sleeve.id;
    assert.ok(t.swap(0));
    assert.equal(t.s.last.outcome,'caught');
    assert.equal(t.s.sleeve.id,sleeve);
    assert.equal(t.s.heat,0);
    assert.equal(t.s.stats.caught,1);
    assert.equal(t.s.last.points,0);
  });
}
test('A safe rescue after busting is legal, including after a save',()=>{
  const run=start({seed:'ACE104',heart:1}), t=run.sit();
  assert.ok(t.hit());
  const tt=copy(run).table;
  assert.equal(tt.view().total,24);
  assert.equal(tt.view().bustLocked,false);
  assert.equal(tt.view().preview[2],21);
  assert.ok(tt.swap(2));
  assert.equal(tt.view().total,21);
  assert.equal(tt.s.rescue,true);
  assert.equal(tt.s.heat,2);
});
test('Folding uses the actual cooling rule, including a frozen deal',()=>{
  const t=second(start({deck:'silverline'}));
  assert.ok(t.hit());
  t.s.gatekeeper='frost';
  t.s.deal=3;
  assert.equal(t.cool(),0);
  assert.equal(t.view().bustLocked,true);
  assert.ok(t.stand());
  assert.equal(t.s.heat,3);
});
test('Refreshing the swap limit after a bust reopens an affordable rescue',()=>{
  const r=start({}),t=second(r);
  assert.ok(t.hit());
  assert.equal(t.view().bustLocked,true);
  t.give({joker:'tailor'});
  assert.equal(t.view().maxHeat,5);
  assert.ok(t.canSwap());
  assert.ok(t.swap(0));
  assert.equal(t.s.heat,4);
});
test('Old 3.6.5 saves retain their inspection rules through reload and restart',()=>{
  const r=start({cheatVersion:0}), t=second(r);
  assert.ok(t.hit());
  const before=copy(r);
  assert.equal(before.table.s.opening,undefined);
  assert.equal(before.s.rules.cheatVersion,undefined);
  assert.ok(before.table.swap(0));
  assert.equal(before.table.s.last.outcome,'caught');
  assert.equal(before.table.s.heat,0);
  const tt=second(restartRun(before));
  assert.ok(tt.hit() && tt.swap(0));
  assert.equal(tt.s.last.outcome,'caught');
  const current=restartRun(start({}));
  assert.equal(current.s.rules.cheatVersion,366);
  assert.equal(second(current).s.rules.cheatVersion,366);
});
test('Cheat version applies only to new regular games on the current curve',()=>{
  for(const mode of ['custom','classic','trial']) assert.equal(start({mode}).s.rules.cheatVersion,undefined);
  for(const curve of [25,26,261,280,340]) assert.equal(start({curve}).s.rules.cheatVersion,undefined);
  for(const game of ['slap','lie']) assert.equal(start({game}).s.rules.cheatVersion,undefined);
  for(let heart=1;heart<=8;heart++)assert.equal(start({heart}).s.rules.cheatVersion,366);
});
