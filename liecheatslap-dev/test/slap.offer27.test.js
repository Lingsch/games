import test from 'node:test';
import { assert, run, SLAP } from './helpers.mjs';

// Ask the market to choose this joker whenever its pool actually contains it.
function offered(r, id) {
  const rng = { pick: pool => pool.find(j => j.id === id) || pool[0] };
  return r.make('joker', null, { rarity: SLAP.jokers[id].r, rng })?.id === id;
}

test('Palace Gossip needs a Jack and a playable partner, even after deck edits', () => {
  for (const shared of [true, false]) {
    for (const deck of ['jacks', 'queens', 'kings', 'aces', 'nofaces', 'twincrowns', 'suits']) {
      assert.equal(offered(run({ deck, shared }), 'palace_gossip'), false, deck);
    }
    assert.ok(offered(run({ shared }), 'palace_gossip'));
    const r = run({ shared });
    for (const c of r.s.cards) if (c.rank === 11) c.up = 'basalt';
    assert.equal(offered(r, 'palace_gossip'), !shared);
    assert.ok(offered(r, 'wedding_cup'));
  }
});

test('Wedding Cup can use the extra marriages enabled by Palace Gossip', () => {
  const r = run({ deck: 'jacks' });
  r.addCard({ rank: 12, suit: 'H' });
  assert.ok(offered(r, 'palace_gossip'));
  assert.equal(offered(r, 'wedding_cup'), false);
  r.addJoker('palace_gossip');
  assert.ok(offered(r, 'wedding_cup'));
  const evens = run({ deck: 'evens' });
  evens.s.cards = evens.s.cards.filter(c => c.rank !== 12);
  assert.equal(offered(evens, 'palace_gossip'), false);
  const mixed = run({ deck: 'opposites' });
  mixed.s.cards = mixed.s.cards.filter(c => c.suit === 'H' || c.suit === 'D');
  assert.equal(offered(mixed, 'palace_gossip'), false);
  mixed.addCard({ rank: 13, suit: 'S' });
  assert.ok(offered(mixed, 'palace_gossip'));
});

test('Empty Chairs uses the run’s possible opponents, including future tables', () => {
  for (const shared of [true, false]) {
    assert.equal(offered(run({ shared }), 'empty_chairs'), false);
    const reed = run({ shared, heart: 2 });
    assert.equal(reed.offer().rivals.length, 1);
    assert.ok(offered(reed, 'empty_chairs'));
    assert.equal(offered(run({ shared, heart: 6, rules: { rivals: 1 } }), 'empty_chairs'), false);
    const short = run({ shared, rules: { rivals: 3 } });
    short.s.cards.length = 2;
    assert.equal(offered(short, 'empty_chairs'), !shared);
  }
  const custom = run({ mode: 'custom', rules: { sweep: false, rivals: 1 } });
  assert.ok(offered(custom, 'empty_chairs'));
  custom.addJoker('empty_chairs');
  const t = custom.sit();
  t.s.gone.push(...t.rivals[0].stack.splice(0));
  assert.equal(t.afterPile(0), false);
  assert.equal(t.s.knocked, 1);
  assert.ok(t.count('challenge', { rank: 11 }).steps.some(x => x.id === 'empty_chairs' && x.xmult > 1));
});

test('A lone returning rival or resurrected gatekeeper gives no early knockout credit', () => {
  for (const keeper of [null, 'bastet', 'osiris_boss']) {
    const r = run({ rules: { rivalsReturn: !keeper } });
    if (keeper) {
      r.s.round = 2;
      r.s.keepers[1] = keeper;
      r.deal();
      assert.equal(r.offer().gatekeeper, keeper);
    }
    assert.equal(offered(r, 'empty_chairs'), false);
    const t = r.sit(), rival = t.rivals[0];
    t.s.gone.push(...rival.stack.splice(0));
    t.knockouts(0);
    assert.equal(t.s.knocked, 0);
    assert.ok(rival.lurking || rival.stack.length);
  }
});
