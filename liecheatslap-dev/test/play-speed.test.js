import test from 'node:test';
import { assert, table } from './helpers.mjs';
import { sit, say } from './liehelp.mjs';

const speeds = [0.5, 1, 3];
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} should equal ${b}`);

test('Play speed is a local preference, bounded and independent of table time', () => {
  for (const t of [table(), sit({ heart: 5 })]) {
    const before = t.save();
    assert.equal(t.playSpeed, 1);
    for (const [value, expected] of [[0, 0.5], [1.5, 1.5], [40, 3], [NaN, 1], [Infinity, 1]]) {
      t.setPlaySpeed(value);
      assert.equal(t.playSpeed, expected);
      assert.deepEqual(t.save(), before);
    }
    t.setPlaySpeed(3);
    t.slowTime(0.5, 400);
    t.advance(500);
    assert.equal(t.s.at, 300);
    assert.equal(t.s.real, 500);
  }
});

// A clean deal with no mistakes or fakes, unless the test enables them.
function deal(speed, rules = {}, options = {}) {
  const t = table({ ...options, rules: { slips: 0, bluffs: 0, ...rules } });
  t.setPlaySpeed(speed);
  if (options.pile) t.arm();
  return t;
}

function flip(t, rank) {
  t.you.stack[0].rank = rank;
  assert.ok(t.flip());
  t.advance(t.s.rules.flight);
}

test('Slap speeds up only the rival’s idle delay, keeping both flights and your next timer', () => {
  const delays = speeds.map(speed => {
    const t = deal(speed, { deal: 'timer', flipTime: 2400 });
    flip(t, 2);
    t.rivals[0].stack[0].rank = 4;
    const gap = t.s.due - t.s.at;
    t.advance(gap - 1);
    assert.equal(t.s.air, null);
    t.advance(1);
    assert.equal(t.s.air.seat, 1);
    near(t.s.air.at - t.s.at, t.s.rules.flight);
    t.advance(t.s.rules.flight);
    assert.equal(t.s.wait, 'timer');
    t.advance(2399);
    assert.equal(t.s.air, null);
    t.advance(1);
    assert.equal(t.s.air.seat, 0);
    return gap;
  });
  speeds.forEach((speed, i) => near(delays[i] * speed, delays[1]));
});

test('Slap on the beat gives your own card a full beat after the rival lands', () => {
  for (const speed of speeds) {
    const t = deal(speed, { deal: 'beat', pace: 1030, flight: 130 });
    t.you.stack[0].rank = 2;
    t.rivals[0].stack[0].rank = 4;
    t.advance(1030);
    assert.equal(t.s.dealt, 1);
    t.advance(900 / speed + 130);
    assert.equal(t.s.dealt, 2);
    assert.equal(t.s.turn, 0);
    t.advance(1029);
    assert.equal(t.s.dealt, 2);
    t.advance(1);
    assert.equal(t.s.dealt, 3);
    assert.equal(t.s.last, 0);
  }
});

test('Slap preserves the last millisecond of a double that the rivals missed', () => {
  let normalLanding;
  for (const speed of [1, 0.5, 3]) {
    for (const ms of [-1, 1]) {
      const t = deal(speed, {}, { pile: '7H' });
      t.rivals[0].barred = true;
      t.rivals[0].stack[0].rank = 2;
      flip(t, 7);
      assert.equal(t.rivals[0].plan, null);
      normalLanding ??= t.s.due + t.s.rules.flight;
      t.advance(normalLanding - t.s.at + ms);
      assert.equal(t.slap(), ms < 0 ? 'hit' : 'late');
    }
  }
});

test('Slap preserves grade boundaries and points when your card makes the double', () => {
  for (const [ms, grade] of [[420, 'perfect'], [421, 'great'], [700, 'great'], [701, 'good']]) {
    const scores = speeds.map(speed => {
      const t = deal(speed, { pace: 1100 }, { pile: '7H' });
      t.rivals[0].barred = true;
      flip(t, 7);
      assert.equal(t.rivals[0].plan, null);
      const due = t.s.due;
      t.advance(ms);
      assert.equal(t.slap(), 'hit');
      const score = t.drain().find(e => e.type === 'score');
      assert.equal(score.grade, grade);
      assert.ok(score.total > 0);
      return { due, score };
    });
    for (const s of scores) assert.deepEqual(s, scores[1]);
  }
});

test('Slap grades the exact cutoff correctly after a fractional rival delay', () => {
  for (const speed of speeds) {
    for (const [ms, grade] of [[420, 'perfect'], [700, 'great']]) {
      const t = deal(speed, {}, { seed: 1 });
      t.rivals[0].barred = true;
      t.rivals[0].stack[0].rank = 7;
      flip(t, 7);
      t.advance(t.s.due - t.s.at + t.s.rules.flight);
      t.advance(ms);
      assert.equal(t.slap(), 'hit');
      assert.equal(t.drain().find(e => e.type === 'score').grade, grade);
    }
  }
});

test('Lie grades the exact cutoff correctly after a fractional rival delay', () => {
  for (const speed of speeds) {
    for (const [ms, grade] of [[800, 'snap'], [801, 'quick'], [1600, 'quick'], [1601, null]]) {
      const t = sit({ seed: 16, turn: 1, heart: 5, due: 7, others: ['2S 3D 4S 5D 6D 8C'],
        before: t => t.setPlaySpeed(speed) });
      t.advance(t.s.plan.at);
      t.advance(ms);
      assert.ok(t.call());
      assert.equal(t.s.call.grade, grade);
    }
  }
});

test('Slap never moves a rival hand, its tell or the next flip across that hand', () => {
  for (const kind of ['slap', 'fake']) {
    const plans = speeds.map(speed => {
      const t = kind === 'slap'
        ? deal(speed, { quick: 470 }, { pile: '7H' })
        : deal(speed, { bluffs: 100 }, { pile: '4H', seed: 1 });
      flip(t, kind === 'slap' ? 7 : 9);
      const { at, tellAt } = t.rivals[0].plan;
      assert.equal(t.rivals[0].plan.kind, kind);
      const due = t.s.due;
      assert.ok(at < due);
      t.advance(at - t.s.at);
      assert.ok(t.drain().some(e => e.type === (kind === 'slap' ? 'slap' : 'bluff') && e.seat === 1));
      return { at, tellAt, due };
    });
    for (const p of plans) assert.deepEqual(p, plans[1]);
  }
});

test('Slap keeps the full grace period after unanswered challenges and final-card doubles', () => {
  for (const speed of speeds) for (const dawn of [false, true]) {
    const t = deal(speed, { grace: 950, dawn: dawn ? 2 : 100 });
    t.rivals[0].barred = true;
    t.rivals[0].stack[0].rank = 5;
    flip(t, dawn ? 5 : 11);
    t.advance(t.s.due - t.s.at + t.s.rules.flight);
    assert.equal(t.s.settle.how, dawn ? 'dawn' : 'challenge');
    t.advance(949);
    assert.equal(t.s.score, 0);
    assert.equal(t.s.result, null);
    if (dawn) assert.equal(t.slap(), 'hit');
    else t.advance(1);
    assert.ok(t.s.score > 0);
  }
});

test('Lie changes rival thinking time without changing the claim, call window or reveal', () => {
  const results = speeds.map(speed => {
    const t = sit({ heart: 5, due: 7, others: ['2S 3D 4S 5D 6D 7C'] });
    t.setPlaySpeed(speed);
    say(t, '7S');
    const until = t.s.play.until;
    t.advance(until);
    const wait = t.s.plan.at - t.s.at;
    t.advance(wait);
    assert.ok(t.s.play.lie);
    const claim = t.drain().find(e => e.type === 'claim' && e.seat === 1);
    near(t.s.play.clock - t.s.at, 4000);
    t.advance(3999);
    assert.ok(t.call());
    near(t.s.call.until - t.s.at, t.s.rules.reveal);
    t.advance(t.s.rules.reveal);
    assert.equal(t.s.stats.catches, 1);
    return { wait, play: { until, ids: claim.ids, words: claim.words, score: t.s.score } };
  });
  results.forEach(({ wait, play }, i) => {
    near(wait * speeds[i], results[1].wait);
    assert.deepEqual(play, results[1].play);
  });
});

test('Lie preserves your timed turns and calls and leaves Feather untimed', () => {
  for (const speed of speeds) {
    const timed = sit({ heart: 5, before: t => t.setPlaySpeed(speed) });
    timed.advance(9999);
    assert.equal(timed.s.wait, 'play');
    timed.advance(1);
    assert.ok(timed.drain().some(e => e.type === 'late'));
    for (const heart of [1, 5]) {
      const t = sit({ heart, turn: 1, before: t => t.setPlaySpeed(speed) });
      t.advance(t.s.plan.at);
      assert.equal(t.view().wait, 'call');
      t.advance(heart === 1 ? 60000 : 4000);
      assert.equal(t.call(), heart === 1);
    }
  }
});
