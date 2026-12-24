import test from 'node:test';
import { assert, LIE, Run, run } from './helpers.mjs';

const chance = t => t.callChance(t.rivals[0], t.s.play, 1);

test('Lie rivals allow a truthful claim of a rank added to the deck', () => {
  const r = run({ game: 'lie', deck: 'nofaces', seed: 12 });
  const ace = r.addCard({ rank: 1, suit: 'H', mark: 'cow' });
  const t = r.sit();
  assert.ok(t.play([ace.id]).ok);
  assert.equal(t.s.play.lie, false);
  assert.ok(chance(t) < 0.5, 'the new ace is possible');
  assert.equal(chance(Run.load(r.save()).table), chance(t));
});

test('Lie rivals know when the last copy of a rank is in their hand', () => {
  const r = run({ game: 'lie', seed: 12 });
  for (const c of r.s.cards.filter(c => c.rank === 1 && c.suit !== 'H')) r.removeCard(c);
  const t = r.sit();
  assert.ok(t.rivals[0].hand.some(c => c.rank === 1));
  assert.ok(t.play([t.you.hand[0].id]).ok);
  assert.equal(t.s.play.claim.value, 1);
  assert.equal(chance(t), 0.94);
  assert.equal(chance(Run.load(r.save()).table), chance(t));
});

test('resuming a Lie table counts the opening deck once across shared hands, the well, the pile and retired cards', () => {
  const cards = LIE.startCards('standard').slice(3);
  const t = LIE.Table.start({ cards, gatekeeper: 'twins', rivals: [{ id: 'twins' }] });
  t.vanish(0, [t.you.hand[0]], 'hand', 'effect');
  t.addCards([{ rank: 0, suit: null }]);
  assert.ok(t.play([t.you.hand[0].id]).ok);
  const restored = LIE.Table.load(t.save());
  assert.deepEqual(restored.plain.map(c => c.id).sort(), cards.map(c => c.id).sort());
});

test('a destruction spell that leaves fewer than 42 cards replaces a scheduled Forty-Two with a suitable final keeper', () => {
  const r = run({ game: 'lie' });
  r.s.gate = 8;
  r.s.round = 1;
  r.s.cards.length = 42;
  r.s.keepers[8] = 'fortytwo';
  r.openShop();
  assert.equal(r.keeperAt(8), 'fortytwo');
  r.cheat({ spell: 's_forgetting' });
  assert.ok(r.useItem(0, [r.s.cards[0].id]).ok);
  r.leave();
  const boss = r.offer().gatekeeper;
  assert.notEqual(boss, 'fortytwo');
  assert.ok(LIE.gatekeepers[boss].last);
  assert.ok(r.sit().s.seats.every(p => p.hand.length > 0));
});

test('an older offer of the six judges still deals everyone in after the deck shrinks', () => {
  for (const n of [14, 20, 21, 35, 42, 52]) {
    const cards = LIE.startCards('standard').slice(0, n);
    const t = LIE.Table.start({ cards, gatekeeper: 'fortytwo', short: 8 });
    assert.equal(t.rivals.length, 6);
    assert.ok(t.s.seats.every(p => p.hand.length > 0));
    assert.equal(new Set(t.rivals.map(p => p.hand.length)).size, 1);
    assert.equal(t.s.seats.flatMap(p => p.hand).length + t.s.well.length, n);
  }
});
