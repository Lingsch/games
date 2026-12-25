import test from 'node:test';
import { assert, run, table, lay, score, Run } from './helpers.mjs';

function clear(t, game) {
  if (game === 'slap') {
    for (const p of t.rivals) t.you.stack.push(...p.stack.splice(0));
    t.afterPile(0);
  } else {
    t.s.gone.push(...t.you.hand.splice(0));
    t.done(0);
  }
}

for (const [game, mult, end] of [['slap', 3, 'sweep'], ['lie', 2, 'empty']]) {
  test(game + ' a deck kill resolves exactly once, even across saves', () => {
    for (const base of [0, 99, 100, 200]) {
      const r = run({ game });
      const t = r.sit();
      t.s.bet = mult * 100;
      t.s.score = base;
      clear(t, game);
      const won = base >= 100, why = won ? end : 'short';
      const e = t.drain().filter(e => e.type === 'end');
      assert.equal(e.length, 1);
      assert.equal(e[0].score, base * mult);
      assert.equal(e[0].killMult, mult);
      const resumed = Run.load(r.save());
      resumed.table.clearDeck(end);
      assert.equal(resumed.table.s.score, base * mult);
      const result = resumed.settle();
      assert.equal(result.won, won);
      assert.equal(result.why, why);
      assert.equal(result.score, base * mult);
      assert.equal(resumed.s.phase, won ? 'shop' : 'lost');
      assert.equal(result.lines.some(l => l.why === 'sweep'), won);
    }
  });

  test(game + ' the score target wins independently and awards no clear bonus', () => {
    const r = run({ game }), t = r.sit();
    t.s.score = t.s.bet;
    if (game === 'slap') t.afterPile(0); else t.done(0);
    assert.equal(t.result().score, t.s.bet);
    assert.equal(t.result().why, 'bet');
    assert.equal(t.result().killMult, undefined);
    assert.ok(r.settle().won);
  });

  test(game + ' Classic, trials, custom and a pre-update table retain immediate wins', () => {
    for (const mode of ['classic', 'trial', 'custom', 'run']) {
      const r = run({ game, mode });
      r.sit();
      const state = r.save();
      if (mode === 'run') delete state.table.rules.killMult;
      const t = Run.load(state).table;
      clear(t, game);
      assert.deepEqual(t.s.result, { won: true, why: end });
    }
  });
}

test('Slap a final pile counts before the sweep multiplier and the score target', () => {
  const r = run(), t = r.sit();
  t.s.score = 100;
  t.s.bet = 301;
  t.you.stack.push(...t.rivals[0].stack.splice(0));
  lay(t, '7S 7H');
  const play = score({ t });
  assert.equal(t.result().score, (100 + play.total) * 3);
  assert.equal(t.result().why, 'sweep');
});

test('Lie the last card must survive a challenge, then scores before doubling', () => {
  const t = run({ game: 'lie' }).sit();
  t.s.gone.push(...t.you.hand.splice(1));
  t.s.score = 100;
  t.s.bet = 201;
  for (const p of t.rivals) p.barred = true;
  assert.ok(t.play([t.you.hand[0].id]).ok);
  assert.equal(t.s.phase, 'window');
  t.advance(3000);
  const play = t.drain().find(e => e.type === 'score');
  assert.equal(t.result().score, (100 + play.total) * 2);
  assert.equal(t.result().why, 'empty');
});

test('Slap one real multi-card miss can still earn +33 mult and +55 chips', () => {
  const t = table({ pile: '7S 2H', stack: 18, jokers: ['ember_bowl', 'burnt_offering'], rules: { burn: 11 } });
  t.miss(0, 1);
  lay(t, '7S 7H');
  const x = score({ t });
  assert.equal(x.sum(0).mult, 33);
  assert.equal(x.sum(1).chips, 55);
});

test('Lie from gate four only a caught bluff can teach rivals your next tell', () => {
  const r = run({ game: 'lie' });
  assert.equal(r.sit().s.rules.learnClaims, false);
  const b = run({ game: 'lie' });
  b.cheat({ gate: 4 });
  const t = b.sit();
  assert.equal(t.s.rules.learnClaims, true);
  const [claim] = t.claims();
  const lie = t.you.hand.find(c => !t.trueFor(0, c, claim));
  t.play([lie.id], claim);
  assert.equal(t.s.lastBluffSize, undefined);
  t.accuse(1);
  t.resolve();
  assert.equal(t.s.lastBluffSize, 1);
  const check = repeat => {
    const u = Run.load(b.save()).table;
    u.rivals[0].sus = 10;
    u.turnTo(0);
    u.play(u.you.hand.slice(0, repeat ? 1 : 2).map(c => c.id));
    assert.equal(u.s.lastBluffSize, 0);
    return u.rivals[0].sus;
  };
  assert.equal(check(true), 10 + 12 + 2);
  assert.equal(check(false), 10 + 6);
});
