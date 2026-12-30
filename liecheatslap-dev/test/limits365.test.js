import test from 'node:test';
import { assert, Run, lay } from './helpers.mjs';
import { restartRun } from '../src/core/progress.js';
import { budget, outlook } from '../src/core/outlook.js';

const start = (game, heart = 8, opts = {}) => Run.start({ game, heart, seed: 'HARD365', ...opts });
const reload = r => Run.load(JSON.parse(JSON.stringify(r.save())));

function check(t, scope, limit, used) {
  assert.deepEqual(t.view().mistakes, { scope, limit, used, left: limit - used });
  assert.notEqual(t.s.phase, 'over');
}

function nextTable(r) {
  r.table.give({ score: 1e8 });
  assert.ok(r.settle().won);
  const shop = reload(r);
  assert.ok(shop.leave().ok);
  return reload(shop);
}

function lost(r, why) {
  const t = r.table;
  assert.equal(t.s.phase, 'over');
  t.advance(5000);
  assert.deepEqual(t.drain().filter(e => e.type === 'end').map(e => e.why), [why]);
  assert.equal(t.result().why, why);
  const resumed = reload(r);
  const result = resumed.settle();
  assert.equal(result.won, false);
  assert.equal(result.why, why);
  assert.equal(resumed.s.phase, 'lost');
  assert.deepEqual(resumed.s.result, { won: false, why });
  assert.equal(resumed.settle(), null);
  return result.stats;
}

// Choose the rank due so the claim is known. The last rival acts just
// before us, so a wrong call has time to cost the normal skipped turn.
function claim(t, honest = true, p = t.rivals.at(-1)) {
  const card = t.hand(p)[0];
  t.s.pos = t.s.order.indexOf(honest ? card.rank : card.rank % 13 + 1);
  t.turnTo(p.seat);
  if (p.seat === 0) assert.ok(t.play([card.id]).ok);
  else t.lay(p.seat, [card.id], t.claims()[0]);
  assert.equal(t.s.play.lie, !honest);
}

const reveal = t => t.advance(t.val('reveal') + 0.01);

for (const [heart, calls, burns] of [[7, 6, 12], [8, 5, 10]]) {
  test(`Lie heart ${heart} allows ${calls} wrong calls and loses on the next reveal`, () => {
    let r = start('lie', heart), t = r.sit();
    check(t, 'table', calls, 0);
    for (let n = 1; n <= calls; n++) {
      claim(t);
      assert.ok(t.call());
      check(t, 'table', calls, n - 1);
      reveal(t);
      assert.equal(t.s.stats.wrongCalls, n);
      assert.equal(t.drain().filter(e => e.type === 'skip' && e.seat === 0).length, 1);
      check(t, 'table', calls, n);
    }
    r = reload(r);
    check(r.table, 'table', calls, calls);
    claim(r.table);
    assert.ok(r.table.call());
    r = reload(r);
    check(r.table, 'table', calls, calls);
    reveal(r.table);
    assert.equal(lost(r, 'wrongCalls').wrongCalls, calls + 1);
  });

  test(`Slap heart ${heart} allows ${burns} burn events across all three tables`, () => {
    let r = start('slap', heart), used = 0;
    for (let round = 0; round < 3; round++) {
      const t = r.sit();
      check(t, 'gate', burns, used);
      lay(t, '8S');
      const taps = Math.min(4, burns - used);
      for (let i = 1; i <= taps; i++) {
        // Repeat the same exposed card. Costs grow, even when a joker
        // would only reward the first burn on that card.
        assert.equal(t.slap(), 'wrong');
        assert.equal(t.s.stats.burned, i * (i + 1) / 2);
        check(t, 'gate', burns, ++used);
      }
      if (round < 2) r = nextTable(r);
    }
    r = reload(r);
    check(r.table, 'gate', burns, burns);
    if (heart === 8) {
      // An early tap is pending until the next card lands without a combo.
      r.table.you.stack[0].rank = 3;
      r.table.play(0);
      assert.equal(r.table.slap(), 'early');
      r = reload(r);
      check(r.table, 'gate', burns, burns);
      r.table.advance(r.table.s.rules.flight + 1);
    } else {
      assert.equal(r.table.slap(), 'wrong');
    }
    assert.equal(r.table.slap(), 'no');
    assert.equal(lost(r, 'burns').wrongs, burns - 8 + 1);
  });
}

test('Lie counts neither successful calls, being caught, rival mistakes nor passes', () => {
  const t = start('lie').sit();
  claim(t, false);
  assert.ok(t.call());
  reveal(t);
  assert.equal(t.s.stats.catches, 1);
  claim(t);
  t.accuse(1);
  reveal(t);
  claim(t, false, t.you);
  t.accuse(1);
  reveal(t);
  assert.equal(t.s.stats.caught, 1);
  claim(t, true, t.you);
  t.accuse(1);
  reveal(t);
  assert.equal(t.s.stats.baits, 1);
  claim(t);
  assert.ok(t.pass());
  assert.equal(t.s.stats.wrongCalls, 0);
  check(t, 'table', 5, 0);
});

test('Lie starts each table and restart with the full allowance', () => {
  const r = start('lie'), t = r.sit();
  claim(t);
  assert.ok(t.call());
  reveal(t);
  check(t, 'table', 5, 1);
  check(restartRun(r).sit(), 'table', 5, 0);
  check(nextTable(r).sit(), 'table', 5, 0);
});

test('Slap excludes blocked burns, rival burns, other effects, empty stacks and hits', () => {
  const r = start('slap');
  r.addJoker('linen_wrapping');
  const t = r.sit();
  lay(t, '8S');
  assert.equal(t.slap(), 'wrong');
  assert.equal(t.s.stats.burned, 0);
  const rival = t.rivals[0], before = rival.stack.length;
  t.miss(rival.seat, 300);
  assert.ok(rival.stack.length < before);
  assert.equal(t.burn(0, 1, 'effect'), 1);
  t.you.stack = [];
  assert.equal(t.slap(), 'wrong');
  assert.equal(t.s.stats.wrongs, 2);
  assert.equal(t.s.stats.burned, 1);
  lay(t, '7S 7H');
  assert.equal(t.slap(), 'hit');
  check(t, 'gate', 10, 0);
});

test('Slap keeps burns through a skip and resets at a new gate or restart', () => {
  let r = start('slap');
  const t = r.sit();
  lay(t, '8S');
  assert.equal(t.slap(), 'wrong');
  r = nextTable(r);
  r.s.offer.omen = 'o_wheel';
  assert.ok(r.skipTable().ok);
  r = reload(r);
  assert.equal(r.s.round, 2);
  check(r.sit(), 'gate', 10, 1);
  check(restartRun(r).sit(), 'gate', 10, 0);
  r = nextTable(r);
  assert.equal(r.s.gate, 2);
  check(r.sit(), 'gate', 10, 0);
});

for (const game of ['lie', 'slap']) {
  test(`${game} leaves the first six hearts, other modes and old saves uncapped`, () => {
    const uncapped = t => assert.ok(t.view().mistakes == null);
    for (let heart = 1; heart <= 6; heart++) uncapped(start(game, heart).sit());
    for (const mode of ['classic', 'custom', 'trial']) uncapped(start(game, 8, { mode }).sit());
    // A pre-3.6.5 run uses the same curve and has no limit in its rules.
    const r = start(game);
    r.sit();
    const old = r.save();
    delete old.rules.mistakeLimit;
    delete old.table.rules.mistakeLimit;
    const resumed = Run.load(old);
    uncapped(resumed.table);
    uncapped(restartRun(resumed).sit());
    uncapped(nextTable(resumed).sit());
  });
}

test('Cheat has no wrong call or burn limit on either high heart', () => {
  for (const heart of [7, 8]) assert.ok(start('cheat', heart).sit().view().mistakes == null);
});

test('Slap forecasts carry burns into the next table and clear them at the next gate', () => {
  const r = start('slap');
  for (let i = 1; i <= 3; i++) {
    const t = r.sit();
    lay(t, '8S');
    assert.equal(t.slap(), 'wrong');
    assert.equal(budget(r.s, t.s).mistakes.left, 10 - i);
    t.give({ score: 1e8 });
    assert.ok(r.settle().won);
    const expected = i === 3 ? 10 : 10 - i;
    const snapshot = JSON.stringify(r.save());
    assert.equal(outlook(r).mistakes.left, expected);
    assert.equal(JSON.stringify(r.save()), snapshot);
    assert.ok(r.leave().ok);
    assert.equal(outlook(r).mistakes.left, expected);
  }
});
