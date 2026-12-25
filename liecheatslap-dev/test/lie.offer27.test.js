import test from 'node:test';
import { assert, LIE, Run, run } from './helpers.mjs';

// Pick the requested joker whenever it actually appears in the draw pool.
function offered(r, id) {
  const rng = { pick: pool => pool.find(j => j.id === id) || pool[0] };
  return r.make('joker', null, { rarity: LIE.jokers[id].r, rng })?.id === id;
}

test('Singles offers Seed Catalog and Mixed Flock only while Extra Farmhand allows pairs', () => {
  const r = run({ game: 'lie', deck: 'singles' });
  r.s.gate = 3;
  r.deal();
  r.openShop();
  const check = (market, expected) => {
    for (const id of ['fine_print', 'river_delta']) assert.equal(offered(market, id), expected, id);
  };
  check(r, false);
  r.addJoker('extra_finger');
  check(r, true);
  const loaded = Run.load(r.save());
  check(loaded, true);
  assert.ok(loaded.sell('joker', 0).ok);
  check(loaded, false);
});

test('Mixed Flock still needs two scoring suits, and Seed Catalog only needs a mixed claim', () => {
  const r = run({ game: 'lie' });
  r.s.gate = 3;
  assert.ok(offered(r, 'river_delta'));
  for (const c of r.s.cards) if (c.suit !== 'H') c.up = 'basalt';
  assert.ok(!offered(r, 'river_delta'));
  assert.ok(offered(r, 'fine_print'));
  delete r.s.cards.find(c => c.suit === 'S').up;
  assert.ok(offered(r, 'river_delta'));
});
