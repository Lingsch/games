import test from 'node:test';
import { assert, LIE, Run } from './helpers.mjs';

const start = (heart = 1, opts = {}) => Run.start({ game: 'lie', seed: 'scales', heart, ...opts });

test('Lie: later bets rise even after the Weigher and a change in the number of opponents', () => {
  for (const deck of ['standard', 'pairs']) for (let heart = 1; heart <= 8; heart++) {
    const r = start(heart, { deck });
    for (let gate = 1; gate <= 8; gate++) {
      // Keepers with extra chairs are deliberately included in the comparison.
      r.s.keepers[gate] = gate === 8 ? 'maat_boss' : gate === 3 ? 'twins' : 'nosey';
      const first = r.betAt(gate, 0), second = r.betAt(gate, 1), boss = r.betAt(gate, 2);
      assert.ok(first < second && second < boss);
      if (gate === 1) continue;
      for (let round = 0; round < 3; round++) {
        assert.ok(r.betAt(gate, round) >= 1.5 * r.betAt(gate - 1, round), deck + ' heart ' + heart + ' gate ' + gate);
      }
      if (gate >= 5) {
        const weigher = LIE.keeperLogic.weigher.mods.bet(r.betAt(gate - 1, 2));
        assert.ok(boss >= 1.2 * weigher, 'the next gatekeeper still costs at least 20% more');
      }
    }
  }
});

test('Lie: Chick still gives time to think, but limits how long a player can grind points', () => {
  const r = start(), t = r.sit();
  assert.equal(t.val('turnClock'), 0);
  assert.equal(t.val('callClock'), 0);
  assert.equal(t.val('mercy'), 1);
  assert.ok(t.s.rules.patience < t.s.rules.dawn && t.s.rules.dawn < 30);
  assert.ok(r.betAt(8, 2) > 2 * r.betAt(6, 2));
  const custom = start(1, { mode: 'custom', rules: { bets: 0.5, dawn: 42, patience: 38 } });
  // Custom uses its own multiplier and preserves the original target curve.
  assert.equal(custom.betAt(5, 0), start(1,{mode:'custom'}).betAt(5, 0) / 2);
  assert.equal(custom.betAt(5, 0), start(1,{curve:25}).betAt(5, 0) / 2);
  assert.equal(custom.sit().s.rules.dawn, 42);
  const classic = start(1, { mode: 'classic' });
  assert.equal(classic.offer().bet, 0);
  assert.equal(classic.sit().s.rules.dawn, 20);
});
