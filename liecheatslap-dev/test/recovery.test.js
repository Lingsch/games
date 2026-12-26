import test from 'node:test';
import assert from 'node:assert/strict';
import { Profile, Run } from '../src/core/index.js';
import { resetProgress } from '../src/core/progress.js';
import { createStore, readRun, saveKey } from '../src/ui/save-storage.js';
import { prepareResult, commitResult, checkpoint } from '../src/ui/recovery.js';

function setup(game) {
  const data = new Map();
  const db = {
    getItem: k => data.get(k) ?? null,
    setItem: (k,v) => { if (db.fail?.(k,v)) throw new Error('Blocked'); data.set(k,v); },
    removeItem: k => { if (!db.fail?.(k)) data.delete(k); },
  };
  const profile = Profile.load(null), run = Run.start({game, seed:'RECOVERY', profile});
  const store = createStore(() => db), key = saveKey(run.s);
  store.set('profile', profile.save());
  const progress = store.watch('profile'), slot = store.watch(key);
  slot.set(checkpoint(run));
  function load() {
    const saved = readRun(store, key);
    assert.equal(saved.status, 'ok');
    const {d,pending} = saved.value;
    const resumed = Run.load(d);
    const p = Profile.load(store.get('profile'));
    const tx = prepareResult(resumed, p, pending.res, pending.lastSeats, pending);
    assert.equal(commitResult(tx, store, store.watch(key), store.watch('profile')), true);
    return resumed;
  }
  return {db,profile,run,store,key,slot,progress,load};
}
function finish(run, profile) {
  const t = run.sit();
  t.s.score = t.s.bet;
  if (run.s.game === 'cheat') Object.assign(t.s, {won:true,why:'bet',phase:'over'});
  else t.finish(true,'bet');
  return prepareResult(run,profile,run.settle(),[]);
}

for (const game of ['slap','lie','cheat']) {
  for (const failure of ['profile','shop']) {
    test(game + ' recovers an interrupted ' + failure + ' write with no extra payouts', () => {
      const {db,profile,run,store,key,slot,progress,load} = setup(game);
      const first = finish(run,profile);
      assert.equal(commitResult(first,store,slot,progress),true);
      run.leave();
      const second = finish(run,first.next);
      db.fail = (k,v) => failure === 'profile' ? k === 'lcs.profile' :
        k === 'lcs.' + key && !JSON.parse(v).pending;
      assert.equal(commitResult(second,store,slot,progress),false);
      assert.equal(store.get('profile')[game].stats.rounds, failure === 'profile' ? 1 : 2);
      assert.ok(readRun(store,key).value.pending);
      db.fail = null;
      const resumed = load();
      assert.equal(store.get('profile')[game].stats.rounds,2);
      assert.equal(resumed.s.banked.stats.rounds,2);
      assert.equal(resumed.s.gold,run.s.gold);
      assert.deepEqual(resumed.s.shop,JSON.parse(JSON.stringify(run.s.shop)));
      assert.equal(readRun(store,key).value.pending,undefined);
      assert.equal(readRun(store,key).value.d.phase,'shop');
      resumed.leave();
      const third = finish(resumed,Profile.load(store.get('profile')));
      assert.equal(commitResult(third,store,store.watch(key),store.watch('profile')),true);
      assert.equal(store.get('profile')[game].stats.rounds,3);
    });
  }
}

test('reset clears a staged result, and retry from an old tab cannot restore it', () => {
  const {db,profile,run,store,key,slot,progress} = setup('slap');
  const tx = finish(run,profile);
  db.fail = k => k === 'lcs.profile';
  assert.equal(commitResult(tx,store,slot,progress),false);
  db.fail = null;
  assert.ok(resetProgress(store,profile,'slap'));
  assert.equal(commitResult(tx,store,slot,progress),false);
  assert.equal(slot.changed,true);
  assert.equal(readRun(store,key).status,'empty');
  assert.equal(store.get('profile').slap.stats.rounds,undefined);
});

test('failed first write keeps the last usable checkpoint and never awards a partial win', () => {
  const {db,profile,run,store,key,slot,progress} = setup('lie');
  run.s.gate=8; run.s.round=2; run.deal();
  slot.set(checkpoint(run));
  const previous = store.get(key), tx = finish(run,profile);
  db.fail = () => true;
  assert.equal(commitResult(tx,store,slot,progress),false);
  assert.deepEqual(store.get(key),previous);
  assert.equal(store.get('profile').lie.wins,0);
  assert.equal(profile.s.lie.wins,0);
  db.fail=null;
  assert.equal(commitResult(tx,store,slot,progress),true);
  assert.equal(store.get('profile').lie.wins,1);
  assert.equal(readRun(store,key).status,'empty');
});
