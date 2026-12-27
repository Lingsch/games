import test from 'node:test';
import { assert, run, shopping, Run } from './helpers.mjs';
import { markPool } from '../src/core/marks.js';

const service = (r, kind) => r.shop().jars.find(j => r.game.jars[j.id].holds === kind);
const reload = r => Run.load(JSON.parse(JSON.stringify(r.save())));

for (const game of ['slap', 'lie']) {
  test(game + ' offers two changing items, two distinct services and one amulet per gate', () => {
    const kinds = new Set(), seconds = new Set();
    for (let seed = 1; seed <= 12; seed++) {
      const r = shopping({ game, seed, gold: 500 });
      for (let gate = 1; gate <= 5; gate++) {
        const amulet = r.shop().amulet.id, regular = new Set(), deckOffers = [];
        for (let round = 0; round < 3; round++) {
          const { goods, jars } = r.shop();
          const holds = jars.map(x => r.game.jars[x.id].holds);
          assert.equal(jars.length, 2);
          assert.notEqual(holds[0], holds[1]);
          holds.forEach(k => kinds.add(k));
          assert.equal(r.shop().amulet.id, amulet);
          if (round < 2) {
            const all = [...holds, ...goods.map(x => x.kind)];
            assert.ok(all.includes('god') || all.includes('spell'));
            all.forEach(k => regular.add(k));
            deckOffers.push(holds.filter(k => k === 'card' || k === 'mark'));
          }
          assert.equal(goods.length, 2);
          if (gate===1 && round===0) assert.equal(goods[0].kind, 'joker');
          seconds.add(goods[1].kind);
          const before = r.shop(), recent = goods.filter(g => g.kind === 'joker').map(g => g.id);
          assert.ok(r.reroll().ok);
          const after = r.shop();
          assert.deepEqual(after.jars, before.jars);
          assert.deepEqual(after.amulet, before.amulet);
          assert.equal(after.goods.length, 2);
          for (const g of after.goods) if (g.kind==='joker') assert.ok(!recent.includes(g.id));
          assert.ok(!after.goods.some(x => goods.some(g => g.key === x.key)));
          assert.ok(r.leave().ok);
          r.openShop();
        }
        assert.ok(regular.has('spell') && regular.has('god'));
        assert.ok(deckOffers.every(k => k.length));
        assert.ok(deckOffers[0].some(k => deckOffers[1].some(other => other !== k)));
        if (gate === 1) {
          assert.ok(deckOffers[0].includes('card'));
          assert.ok(deckOffers[1].includes('mark'));
        }
      }
    }
    for (const k of ['joker', 'spell', 'god', 'card', 'mark', 'curse']) assert.ok(kinds.has(k), k);
    assert.ok(seconds.size > 1);
    for (const k of seconds) assert.ok(['joker', 'god', 'spell', 'combo', 'curse'].includes(k));
  });

  test(game + ' card choices include two different usable marks and a plain card on every deck', () => {
    for (const deck of Object.keys(run({ game }).game.decks)) {
      const r = shopping({ game, deck });
      assert.ok(r.s.cards.every(c => !c.mark));
      for (const [id, size, picks] of [['card', 3, 1], ['card_big', 5, 2]]) {
        r.openJar(id);
        const j = r.jar(), cards = j.cards.map(c => c.card);
        assert.equal(j.name, (game === 'slap' ? 'Scribe' : 'Farmhand') + ' · ' + r.game.jars[id].label);
        assert.equal(cards.length, size);
        assert.equal(j.picks, picks);
        const marks = cards.map(c => c.mark).filter(Boolean);
        assert.ok(new Set(marks).size >= 2);
        assert.ok(marks.every(m => markPool(r).includes(m)));
        assert.ok(cards.some(c => !c.mark && !c.up && !c.seal), deck);
        assert.ok(r.skip().ok);
      }
    }
  });

  test(game + ' orders one service, adds a choice and removes cards only through an effect', () => {
    const r = shopping({ game, gold: 30 }), g = service(r, 'card'), id = r.s.cards[0].id;
    assert.equal(r.trim, undefined);
    assert.equal(r.removal, undefined);
    assert.equal(r.scribe, undefined);
    assert.equal(r.shop().cards, undefined);
    assert.ok(r.shop().goods.every(x => x.kind !== 'card'));
    assert.ok(r.buy(g.key).ok);
    assert.equal(r.s.gold, 30 - g.price);
    assert.equal(r.s.stats.spent, g.price);
    assert.equal(r.s.cards.length, 52);
    assert.equal(r.s.phase, 'jar');
    assert.ok(!r.reroll().ok && !r.leave().ok);
    const saved = reload(r), j = saved.jar();
    assert.deepEqual(j, r.jar());
    const index = j.cards.findIndex(c => c.card.mark);
    assert.ok(saved.take(index).ok);
    if (j.picks > 1) assert.ok(saved.skip().ok);
    assert.equal(saved.s.cards.length, 53);
    assert.equal(saved.s.gold, 30 - g.price);
    const bought = saved.s.cards.at(-1);
    assert.equal(bought.mark, j.cards[index].card.mark);
    assert.equal(saved.buy(g.key).why, 'sold');
    assert.ok(saved.reroll().ok);
    assert.equal(saved.buy(g.key).why, 'sold');
    saved.cheat({ spell: 's_forgetting' });
    assert.ok(saved.useItem(0, [id]).ok);
    assert.equal(saved.useItem(0, [bought.id]).ok, false);
    assert.equal(saved.s.stats.spent, g.price + 5);
    saved.leave();
    const state = saved.sit().save();
    const all = [...state.seats.flatMap(p => p.hand || p.stack), ...(state.well || [])];
    assert.equal(all.find(c => c.id === bought.id).mark, bought.mark);
    assert.ok(!all.find(c => c.id === id));
    assert.equal(all.length, 52);
    saved.table.give({ score: 1e9 }); saved.settle();
    assert.equal(saved.buy(g.key).why, 'phase');
    const reward = service(saved, 'mark');
    assert.ok(saved.buy(reward.key).ok);
    const mark = saved.jar().cards[0].id;
    assert.ok(saved.take(0, [saved.s.cards[0].id]).ok);
    assert.equal(saved.s.cards[0].mark, mark);
  });

  test(game + ' mark offers are limited by the number of unmarked targets, including changes after stocking', () => {
    const r = shopping({ game, gold: 30 });
    r.leave();
    const [blank, ...other] = r.s.cards;
    for (const c of other) c.mark = markPool(r)[0];
    r.openShop();
    const offer = service(r, 'mark');
    assert.equal(offer.id, 'mark');
    assert.equal(offer.can, true);
    const reject = (run, key) => {
      const before = run.save();
      assert.equal(service(run, 'mark').can, false);
      assert.equal(run.buy(key).why, 'targets');
      assert.deepEqual(run.save(), before);
    };
    // A two-pick offer needs two available cards, even if one could still take a mark.
    const large = reload(r);
    large.s.shop.jars.find(x => x.key === offer.key).id = 'mark_big';
    reject(large, offer.key);
    // A spell can fill the final blank after a normal offer appears.
    r.cheat({ spell: 's_becoming' });
    assert.ok(r.useItem(0, [blank.id, other[0].id]).ok);
    assert.ok(r.s.cards.every(c => c.mark));
    reject(r, offer.key);
    r.openShop();
    assert.equal(service(r, 'mark'), undefined);
    assert.ok(service(r, 'card'));
  });

  test(game + ' unaffordable offers stay closed and skipped picks give no refund or cards', () => {
    const r = shopping({ game, gold: 0 }), g = service(r, 'card'), before = r.save();
    assert.equal(r.buy(g.key).why, 'gold');
    assert.deepEqual(r.save(), before);
    r.s.gold = g.price;
    assert.ok(r.buy(g.key).ok);
    assert.ok(r.skip().ok);
    assert.equal(r.s.gold, 0);
    assert.deepEqual(r.s.cards, before.cards);
    assert.equal(r.s.phase, 'shop');
    assert.equal(r.buy(g.key).why, 'sold');
    assert.ok(!r.take(0).ok);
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

test('deck removal effects respect a 14-card minimum', () => {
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
  assert.equal(r.canCut(1), false);
});
