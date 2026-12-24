import test from 'node:test';
import { assert, run, shopping, Run } from './helpers.mjs';
import { markSet } from '../src/core/marks.js';

for (const game of ['slap', 'lie']) {
  test(game + ' always offers two different marks and one plain card on every deck', () => {
    for (const deck of Object.keys(run({ game }).game.decks)) {
      const r = shopping({ game, deck }), cards = r.shop().cards;
      assert.equal(r.s.cards.filter(c => c.mark).length, 0);
      assert.equal(cards.length, 3);
      const marks = cards.map(g => g.card.mark).filter(Boolean);
      assert.equal(new Set(marks).size, 2);
      assert.ok(marks.every(m => markSet(game)[m]));
      assert.equal(cards.filter(g => !g.card.mark && !g.card.up && !g.card.seal).length, 1);
      assert.ok(cards.every(g => g.can));
    }
  });

  test(game + ' card purchases and removals persist through rerolls, saves and the next deal', () => {
    const r = shopping({ game, gold: 20 }), offers = r.shop().cards;
    const g = offers[0], id = r.s.cards[0].id;
    assert.ok(r.buy(g.key).ok);
    assert.equal(r.buy(g.key).why, 'sold');
    assert.equal(r.s.cards.length, 53);
    const bought = r.s.cards.at(-1);
    assert.equal(bought.mark, g.card.mark);
    assert.ok(r.trim(id).ok);
    assert.equal(r.s.gold, 20 - g.price - 2);
    assert.equal(r.s.stats.spent, g.price + 2);
    assert.ok(r.reroll().ok);
    const saved = Run.load(JSON.parse(JSON.stringify(r.save())));
    assert.deepEqual(saved.shop().cards.slice(1), offers.slice(1));
    assert.equal(saved.buy(g.key).why, 'sold');
    assert.equal(saved.trim(bought.id).why, 'sold');
    assert.equal(saved.s.cards.length, 52);
    saved.leave();
    assert.equal(saved.trim(bought.id).why, 'phase');
    const state = saved.sit().save();
    const all = [...state.seats.flatMap(p => p.hand || p.stack), ...(state.well || [])];
    assert.equal(all.find(c => c.id === bought.id).mark, bought.mark);
    assert.ok(!all.find(c => c.id === id));
    assert.equal(all.length, 52);
    saved.table.give({ score: 1e9 }); saved.settle();
    assert.equal(saved.removal().used, false);
    assert.equal(saved.removal().price, 3);
    assert.ok(saved.shop().cards.every(x => !x.sold));
    assert.equal(saved.buy(g.key).why, 'phase');
  });

  test(game + ' handles old open markets, insufficient gold and short decks', () => {
    const original = shopping({ game, gold: 0 }), old = original.save();
    delete old.shop.cards;
    old.cards[1].mark = original.scribe().ids[1];
    const r = Run.load(old);
    assert.deepEqual(r.s.cards, old.cards);
    assert.deepEqual(r.shop().cards, original.shop().cards);
    const before = r.save();
    assert.equal(r.buy(r.shop().cards[0].key).why, 'gold');
    assert.equal(r.trim(r.s.cards[0].id).why, 'gold');
    assert.deepEqual(r.save(), before);
    r.s.gold = 10;
    assert.equal(r.trim('missing').why, 'targets');
    r.s.cards.length = 14;
    assert.equal(r.trim(r.s.cards[0].id).why, 'targets');
    assert.equal(r.s.gold, 10);
    assert.equal(r.s.cards.length, 14);
  });
}

test('share by default on every difficulty, retain separate Slap by choice and on old saves', () => {
  for (let heart = 1; heart <= 8; heart++) for (const mode of ['classic','run','custom','trial']) {
    const r = run({ mode, heart });
    assert.equal(r.s.rules.shared, true);
    assert.equal(r.sit().s.seats.flatMap(p => p.stack).length, 52);
    assert.equal(run({ game: 'lie', mode, heart }).s.shared, true);
  }
  for (const opt of [{ shared: false }, { mode: 'custom', rules: { shared: false } }]) {
    const r = run(opt);
    assert.equal(r.s.rules.shared, false);
    assert.equal(r.sit().you.stack.length, 52);
  }
  const old = run({ shared: false }).save();
  delete old.rules.shared;
  assert.equal(Run.load(old).sit().you.stack.length, 52);
});

test('only market removals raise the fee, which caps at ten gold', () => {
  const r = shopping({ gold: 500 });
  r.cast('spell', 's_forgetting', [r.s.cards[0].id]);
  for (let n = 0; n < 12; n++) {
    const fee = Math.min(2 + n, 10), gold = r.s.gold;
    assert.equal(r.removal().price, fee);
    assert.ok(r.trim(r.s.cards[0].id).ok);
    assert.equal(r.s.gold, gold - fee);
    r.leave(); r.openShop();
  }
});

test('deck removal effects respect the same minimum as the market', () => {
  const r = run();
  r.s.cards.length = 19;
  assert.ok(r.check('curse', 'c_grave').ok);
  r.s.cards.pop();
  assert.equal(r.check('curse', 'c_grave').ok, false);
  r.s.cards.length = 15;
  const ids = r.s.cards.slice(0, 2).map(c => c.id);
  assert.equal(r.check('spell', 's_forgetting', ids).ok, false);
  assert.ok(r.check('spell', 's_forgetting', [ids[0]]).ok);
  r.cast('spell', 's_forgetting', [ids[0]]);
  r.addJoker('grave_digger');
  r.sit().give({ score: 1e9 });
  r.settle();
  assert.equal(r.s.cards.length, 14);
  assert.equal(r.removal().enough, false);
});
