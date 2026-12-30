import test from 'node:test';
import assert from 'node:assert/strict';
import { Profile, Run } from '../src/core/index.js';
import { playDeal } from '../tools/advanced-cheat.mjs';

const start = seed => Run.start({game:'cheat', seed, heart:1, profile:Profile.load()});
const reload = run => Run.load(JSON.parse(JSON.stringify(run.save())));
const ranks = cards => cards.map(c => c.rank);
const moves = t => t.s.last.combos.map(c => c.id);

// Every spell is bought from the first market with the gold from the opening
// table. Checkpoint on both sides of the cast, before the dealer card turns up.
function fromShop(seed, spell, deal, opening) {
  const run = start(seed);
  const first = run.sit();
  while (first.s.phase !== 'over') assert.ok(playDeal(first, 'standard'));
  assert.ok(run.settle().won);
  const offer = run.shop().goods.find(g => g.id === spell);
  assert.ok(offer, seed+' should offer '+spell);
  assert.ok(run.buy(offer.key).ok);
  assert.ok(run.leave().ok);
  const second = run.sit();
  while (second.s.deal < deal) assert.ok(playDeal(second, 'standard'));

  const before = reload(run), view = before.table.view();
  assert.equal(view.phase, 'play');
  assert.deepEqual(ranks(view.hand), opening);
  assert.equal(view.changedOpener, false);
  const targets = spell === 's_becoming' ? view.hand : [view.hand[0]];
  assert.ok(before.useItem(0, targets.map(c => c.id)).ok);
  const t = reload(before).table;
  assert.equal(t.view().dealer[1], null);
  assert.equal(t.view().count, view.count);
  assert.equal(t.view().seen, view.seen);
  assert.equal(t.view().items.length, 0);
  return t;
}

test('Ace in the Hole makes Twenty-One and the dealer still draws', () => {
  const t = fromShop('N102', 's_ace', 1, [4,11]);
  assert.deepEqual(ranks(t.view().hand), [1,11]);
  assert.equal(t.view().changedOpener, true);
  assert.ok(t.stand());
  assert.equal(t.s.last.outcome, 'win');
  assert.deepEqual(ranks(t.view().dealer), [9,2,9]);
  assert.equal(t.s.last.natural, false);
  assert.equal(t.s.stats.naturals, 0);
  assert.ok(moves(t).includes('perfect'));
  assert.ok(!moves(t).includes('natural'));
  assert.ok(t.next());
  assert.equal(t.view().changedOpener, false);
});

test('A spell-made 21 loses to a dealt dealer Natural instead of pushing', () => {
  const t = fromShop('N906', 's_ace', 9, [3,12]);
  assert.equal(t.view().total, 21);
  assert.ok(t.stand());
  assert.deepEqual(ranks(t.view().dealer), [12,1]);
  assert.equal(t.s.last.natural, false);
  assert.equal(t.s.last.outcome, 'loss');
  assert.equal(t.s.last.points, 0);
  assert.deepEqual(moves(t), []);
});

test('Carbon Copy creates a valid flush but cannot manufacture Twin Spurs', () => {
  const t = fromShop('N203', 's_becoming', 1, [10,11]);
  assert.deepEqual(ranks(t.view().hand), [11,11]);
  assert.equal(t.view().changedOpener, true);
  assert.ok(t.stand());
  assert.equal(t.s.last.outcome, 'win');
  assert.ok(moves(t).includes('flush'));
  assert.ok(!moves(t).includes('twinscore'));
});

test('Changing an ace to Spades preserves a genuine Natural and adds Same Suit', () => {
  const t = fromShop('N49', 's_north', 2, [1,10]);
  assert.equal(t.view().changedOpener, false);
  assert.deepEqual(t.view().hand.map(c => c.suit), ['S','S']);
  assert.ok(t.stand());
  assert.equal(t.s.last.natural, true);
  assert.equal(t.s.stats.naturals, 1);
  assert.ok(moves(t).includes('natural'));
  assert.ok(moves(t).includes('flush'));
  assert.ok(!moves(t).includes('perfect'));
  assert.deepEqual(ranks(t.view().dealer), [5,1]);
});

test('Changing only a suit preserves a genuine opening pair', () => {
  const t = fromShop('N66', 's_south', 6, [10,10]);
  assert.equal(t.view().hand[0].suit, 'H');
  assert.equal(t.view().changedOpener, false);
  assert.ok(t.stand());
  assert.ok(moves(t).includes('twinscore'));
});

test('Twin Spurs survives a sleeve swap on the third card', () => {
  const run = start('L0'), t = run.sit();
  assert.deepEqual(ranks(t.view().hand), [6,6]);
  assert.ok(t.hit());
  assert.ok(t.swap(2));
  const resumed = reload(run).table;
  assert.deepEqual(ranks(resumed.view().hand), [6,6,9]);
  assert.ok(resumed.stand());
  assert.ok(moves(resumed).includes('twinscore'));
  assert.ok(moves(resumed).includes('crook'));
  assert.ok(moves(resumed).includes('perfect'));
});

test('A dealt ten and ace stay natural when a spell changes the ten to a Jack',()=>{
  const r=start('B189');
  r.addItem('spell','s_rising');
  const t=r.sit();
  assert.deepEqual(ranks(t.view().hand),[10,1]);
  assert.equal(t.view().natural,true);
  assert.ok(r.useItem(0,[t.s.hand[0].id]).ok);
  const tt=reload(r).table;
  assert.deepEqual(ranks(tt.view().hand),[11,1]);
  assert.equal(tt.view().natural,true);
  assert.ok(tt.stand());
  assert.equal(tt.s.last.natural,true);
  assert.equal(tt.s.last.outcome,'win');
  assert.ok(moves(tt).includes('natural'));
});
