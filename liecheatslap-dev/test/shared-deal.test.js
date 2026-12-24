import test from 'node:test';
import { assert, Run, run, shopping, SLAP } from './helpers.mjs';

const resume = r => Run.load(JSON.parse(JSON.stringify(r.save())));
const ids = cards => cards.map(c => c.id).sort();

test('the default Slap deal uses the edited deck exactly once, including after saves', () => {
  const r = shopping({ gold: 50, rules: { rivals: 3, rivalsMin: 3 } });
  r.openJar('card_big');
  const choices = r.jar().cards;
  assert.ok(r.take(choices.findIndex(x => x.card.mark)).ok);
  assert.ok(r.take(choices.findIndex(x => !x.card.mark)).ok);
  const card = r.s.cards.at(-1);
  r.openJar('mark');
  assert.ok(r.take(0, [card.id]).ok);
  r.cast('spell', 's_lapis', [card.id]);
  r.changeCard(card, { seal: 'red' });
  r.cast('spell', 's_forgetting', [r.s.cards[0].id]);
  const saved = resume(r);
  saved.leave();
  const t = saved.sit();
  assert.deepEqual(t.s.seats.map(p => p.stack.length), [14, 13, 13, 13]);
  assert.deepEqual(ids(t.yourDeck()), ids(r.s.cards));
  for (const p of t.s.seats) for (const c of p.stack) {
    assert.equal(c.owner, p.seat);
    const original = saved.s.cards.find(x => x.id === c.id);
    assert.equal(original.owner, 0);
    for (const key of ['rank', 'suit', 'up', 'seal', 'mark']) assert.equal(c[key], original[key]);
  }
  assert.ok(t.flip());
  const mid = resume(saved);
  assert.deepEqual(mid.table.save(), t.save());
  assert.deepEqual(ids(mid.table.yourDeck()), ids(r.s.cards), 'includes the card in flight');
  mid.table.give({ score: 1e9 });
  mid.settle();
  assert.deepEqual(mid.s.cards, r.s.cards);
  mid.leave();
  assert.deepEqual(ids(mid.sit().yourDeck()), ids(r.s.cards));
});

test('a marked card dealt to a rival pays on your pile, and can shatter permanently', () => {
  const r = run({ shared: true });
  for (const c of r.s.cards) c.mark = 'flame';
  const table = r.sit();
  const id = table.rivals[0].stack[0].id;
  assert.equal(table.steal(1), 1);
  assert.ok(table.s.taken.some(c => c.id === id));
  const mid = resume(r), t = mid.table;
  const card = t.you.stack.pop();
  assert.equal(card.id, id);
  assert.equal(card.owner, 1);
  t.s.pile.push({ card, dead: false, at: 0 });
  t.odds = () => true;
  t.take(0, 'challenge', { rank: 11 });
  const score = t.drain().find(e => e.type === 'score');
  assert.ok(score.steps.some(x => x.card === id && x.mark === 'flame' && x.xmult === 1.65));
  assert.deepEqual(t.s.broken, [id]);
  assert.ok(!ids(t.yourDeck()).includes(id));
  assert.ok(!ids(t.result().won$).includes(id));
  t.give({ score: 1e9 });
  const end = resume(mid);
  end.settle();
  assert.equal(end.s.cards.length, 51);
  assert.ok(!ids(end.s.cards).includes(id));
  end.leave();
  assert.deepEqual(ids(end.sit().yourDeck()), ids(end.s.cards));
});

test('shared deck effects cover rival seats and exclude temporary and refill cards', () => {
  const r = run({ shared: true, deck: 'glass' });
  for (const c of r.s.cards) Object.assign(c, { rank: 7, up: 'natron', mark: 'lotus' });
  const t = r.sit(), p = t.rivals[0], card = p.stack.shift();
  t.s.pile.push({ card, dead: false, at: 0 });
  t.take(1, 'challenge', { rank: 11 });
  assert.equal(t.you.stack.at(-1), card, 'Natron returns to the player');
  t.s.pile.push({ card: t.you.stack.pop(), dead: false, at: 0 });
  t.odds = () => true;
  t.take(0, 'challenge', { rank: 11 });
  assert.ok(t.drain().find(e => e.type === 'score').steps.some(x => x.card === card.id && x.chips === 21));
  assert.deepEqual(t.s.broken, [card.id]);
  t.addToStack(t.copies(t.you.stack.slice(0, 1)));
  t.you.stack.push(...p.stack.splice(0));
  t.refill(p);
  assert.deepEqual(ids(t.yourDeck()), ids(r.s.cards).filter(id => id !== card.id));
});

test('a very small shared deck only seats rivals who can be dealt in', () => {
  const r = shopping({ shared: true, rules: { rivals: 6, rivalsMin: 6 } });
  r.s.cards.length = 5;
  r.leave();
  assert.equal(r.offer().rivals.length, 4);
  assert.deepEqual(r.sit().s.seats.map(p => p.stack.length), [1, 1, 1, 1, 1]);
});

test('classic has no deck shop, and separate stacks keep rival cards outside the run deck', () => {
  assert.equal(run({ mode: 'classic' }).ownDeck(), false);
  const r = run({ rules: { shared: false } }), t = r.sit();
  assert.deepEqual(ids(t.you.stack), ids(r.s.cards));
  assert.ok(t.rivals[0].stack.length);
  assert.deepEqual(ids(t.yourDeck()), ids(r.s.cards));
  assert.ok(SLAP.jokerFits(r, 'embalmer'));
});
