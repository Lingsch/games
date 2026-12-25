import test from 'node:test';
import { assert, table, parseCards, SLAP } from './helpers.mjs';

test('An early slap can burn the last card without canceling a counter-challenge', () => {
  const t = table({ pile: 'QH', stack: 2, jokers: ['ember_bowl', 'burnt_offering'] });
  t.s.challenge = { by: 1, seat: 0, rank: 12, left: 2, of: 2 };
  t.you.stack = parseCards('JS 2D', 's');
  t.arm();
  assert.ok(t.flip());
  assert.equal(t.slap(), 'early');
  t.advance(131);
  assert.equal(t.you.stack.length, 0);
  assert.equal(t.s.burned, 1);
  assert.equal(t.s.challenge.by, 0);
  assert.equal(t.s.challenge.seat, 1);
  assert.equal(t.s.settle, null);
  assert.equal(t.s.wait, 'auto');
  assert.ok(!t.drain().some(e => e.type === 'unanswered'));
});

test('Stealing a rival’s last five cards after they capture a burned card cancels their next deal', () => {
  const t = table({ pile: '8H', rivals: [{ id: 'ipuy', cards: 2 }], stack: 12, items: [{ id: 's_twice', kind: 'spell', key: 'it' }] });
  t.you.stack[1].rank = 8;
  t.arm();
  assert.equal(t.slap(), 'wrong');
  t.flip();
  t.advance(140);
  t.rivals[0].plan = {kind: 'slap', at: t.s.at + 280};
  t.advance(300);
  assert.equal(t.rivals[0].stack.length, 5);
  assert.equal(t.s.turn, 1);
  assert.equal(t.s.wait, 'auto');
  assert.ok(t.useItem(0));
  assert.equal(t.s.turn, 0);
  assert.equal(t.s.wait, 'tap');
  const reload = SLAP.Table.load(t.save());
  reload.advance(3000);
  assert.equal(reload.view().turn, 0);
  assert.equal(reload.s.air, null);
});

test('Restoring an empty scheduled seat never deals a nonexistent card', () => {
  const t = table({ stack: 10 });
  t.s.turn = 1;
  t.arm();
  t.you.stack.push(...t.rivals[0].stack.splice(0));
  const reload = SLAP.Table.load(t.save());
  reload.advance(3000);
  assert.equal(reload.view().turn, 0);
  assert.equal(reload.view().wait, 'tap');
  assert.equal(reload.s.air, null);
});

test('Old saves with a missing card in the air or on the pile keep every valid card', () => {
  for (const air of [true, false]) {
    const t = table({ pile: '8H 3S', dead:'4H', stack: 3 });
    const original = t.s.pile.map(e => e.card.id);
    t.s.turn = 1;
    t.you.stack.push(...t.rivals[0].stack.splice(0));
    if (air) t.s.air = {seat:1, at:90};
    else t.s.pile.push({dead:false, at:0});
    const reload = SLAP.Table.load(t.save());
    assert.equal(reload.view().turn, 0);
    assert.equal(reload.view().wait, 'tap');
    assert.deepEqual(reload.view().pile.map(e => e.card.id), original);
    assert.equal(reload.s.air, null);
    assert.ok(reload.flip());
    reload.advance(131);
    assert.equal(reload.view().pile.length, 4);
  }
});

test('Both Rare burn jokers pay once for repeated misses on the same face', () => {
  const jokers = ['ember_bowl', 'burnt_offering'];
  const t = table({ pile:'7S 2D', stack:18, jokers });
  for (const id of jokers) assert.equal(SLAP.jokers[id].r, 'R');
  t.arm();
  assert.equal(t.slap(), 'wrong');
  const saved = SLAP.Table.load(t.save());
  for (let i=1; i<11; i++) assert.equal(saved.slap(), 'wrong');
  assert.equal(saved.s.burned, 11);
  assert.equal(saved.s.pile.filter(c=>c.dead).length, 11);
  assert.equal(saved.you.stack.length, 7);
  saved.take(0, 'challenge', {rank:12});
  const steps = saved.drain().find(e => e.type === 'score').steps.filter(s=>s.by==='joker');
  assert.equal(steps.find(s=>s.i===0).mult, 3);
  assert.equal(steps.find(s=>s.i===1).chips, 5);
  assert.equal(saved.you.stack.length, 20);
});
