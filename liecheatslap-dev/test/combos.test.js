import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCards } from '../src/core/cards.js';
import { findCombos, whyWrong, valueOf, START_COMBOS, EXTRA_COMBOS } from '../src/core/slap/combos.js';
import { makeRule, describeRule, SHIFTS } from '../src/core/slap/rule.js';
import { Rng } from '../src/core/rng.js';
import { DECKS, deckCards } from '../src/core/slap/decks.js';

const START = new Set(START_COMBOS), EVERY = new Set([...START_COMBOS, ...EXTRA_COMBOS]);
const rule = (more = {}) => ({ base: 'combos', mixed: false, parity: null, cursed: null, patience: 0, number: null, ...more });
const find = (text, { known = START, bend, ...r } = {}) => findCombos(parseCards(text), rule(r), known, bend);
const ids = (text, o) => find(text, o).map(c => c.id).sort().join(' ');
const cardsOf = (text, id, o) => find(text, o).find(c => c.id === id).cards.join(' ');

test('the simple combos', () => {
  assert.equal(ids('7S 7H'), 'double');
  assert.equal(ids('7S 2C 7H'), 'sandwich');
  assert.equal(ids('4S 6H'), 'ten');
  assert.equal(ids('AS 9H'), 'ten');
  assert.equal(ids('KS QH'), 'marriage');
  assert.equal(ids('QS KH'), 'marriage');
  assert.equal(ids('6S 9H'), 'sixnine');
  assert.equal(ids('9S 6H'), 'sixnine');
  assert.equal(ids('7S 2C 9D 7H'), 'topbottom');
  assert.equal(ids('4S 5H 6C'), 'run');
  assert.equal(ids('4S 5H 6C 7D'), 'run');
  assert.equal(ids('2S 9H'), '');
  assert.equal(ids('7S'), '');
  assert.equal(ids(''), '');
});

test('exactly which cards are in it', () => {
  assert.equal(cardsOf('2S 7S 7H', 'double'), 'c1 c2');
  assert.equal(cardsOf('2S 7S 3C 7H', 'sandwich'), 'c1 c3');
  assert.equal(cardsOf('7S 2C 9D 7H', 'topbottom'), 'c0 c3');
  assert.equal(cardsOf('KS 4S 5H 6C 7D', 'run'), 'c1 c2 c3 c4');
  assert.equal(find('KS 3D 4S 5H 6C 7D')[0].n, 5);
});

test('two at once', () => {
  assert.equal(ids('5S 5H'), 'double ten');
  assert.equal(ids('7S 3C 7H'), 'sandwich ten', '3 and 7 make a ten, the 7s a sandwich');
  assert.equal(ids('5S 2C 5D 5H'), 'double ten topbottom');
  assert.equal(ids('6C 2C 9H 6D'), 'sixnine topbottom');
});

test('the same two cards never count twice', () => {
  assert.equal(ids('7S 7H'), 'double', 'top-bottom needs more than two cards');
  assert.equal(ids('7S 2C 7H'), 'sandwich', 'a three-card pile is a sandwich, not also top-bottom');
  assert.equal(ids('7S 7H 7D'), 'double topbottom');
  assert.equal(ids('7S 2C 7H', { known: new Set(['topbottom']) }), 'topbottom');
});

test('runs: ace high or low, never round the corner', () => {
  assert.equal(ids('AS 2H 3C 4D'), 'run');
  assert.equal(ids('4S 3H 2C AD'), 'run');
  assert.equal(ids('JS QH KC AD'), 'run');
  assert.equal(ids('AS KH QC JD'), 'run');
  assert.equal(ids('QS KH AC'), 'run');
  assert.equal(ids('KS AH 2C'), '');
  assert.equal(ids('QS KH AC 2D'), '');
  assert.equal(ids('KS AH 2C 3D'), 'run', 'the ace starts a new one');
  assert.equal(find('KS AH 2C 3D')[0].n, 3);
  assert.equal(ids('4S 5H 6C 5D'), 'sandwich');
  assert.equal(ids('10S JH QC KD'), 'marriage run');
  assert.equal(find('10S JH QC KD').find(c => c.id === 'run').n, 4);
  assert.equal(ids('4S 5H'), '');
  assert.equal(ids('4S 6H 7C'), '');
  assert.equal(ids('4S 6H 7C', { bend: { gaps: true } }), 'run');
  assert.equal(ids('9S 7H 5C', { bend: { gaps: true } }), 'run');
  assert.equal(ids('4S 7H 8C', { bend: { gaps: true } }), '');
  assert.equal(ids('4S 6H 5C', { bend: { gaps: true } }), '', 'still one way only');
});

test('triples and fours: faces in a row, or one rank in a row', () => {
  const o = { known: new Set(['triple', 'four']) };
  assert.equal(ids('2S JH KD QC', o), 'triple');
  assert.equal(cardsOf('2S JH KD QC', 'triple', o), 'c1 c2 c3');
  assert.equal(ids('2S JH KD QC JC', o), 'four');
  assert.equal(ids('AS KH QD', o), '', 'an ace is not a face card');
  assert.equal(ids('7S 7H 7D', o), 'triple');
  assert.equal(ids('7S 7H 7D 7C', o), 'four');
  assert.equal(ids('JS 2H KD QC', o), '');
  assert.equal(ids('JH KD/basalt QC', o), '');
  assert.equal(ids('JH KD QC JS', { known: new Set(['triple']) }), 'triple');
});

test('mirrors: by suit, or by rank for far more', () => {
  const o = { known: new Set(['mirror']) };
  assert.equal(ids('2S 9H 4H KS', o), 'mirror');
  assert.equal(ids('2S 9H 4H KD', o), '');
  assert.equal(ids('2S 9S 4S KS', o), '', 'one suit is a flush, not a mirror');
  assert.equal(ids('KC 4S 7H 7S 4D', o), 'mirror');
  assert.equal(find('KC 4S 7H 7S 4D', o)[0].exact, true);
  assert.equal(find('KC 4S 7H 2S 7D 4D', o)[0].n, 5);
  assert.equal(find('2S 9H 4H KS', o)[0].exact, undefined);
  assert.equal(ids('7S 7H 7D 7C', o), '');
  assert.ok(valueOf({ id: 'mirror', n: 4, exact: true }).mult >= 3 * valueOf({ id: 'mirror', n: 4 }).mult);
});

test('extra combos', () => {
  const o = { known: EVERY };
  assert.equal(ids('2S 9S 5S', o), 'flush');
  assert.equal(find('2S 9S 5S KS', o).find(c => c.id === 'flush').n, 4);
  assert.equal(ids('2H 9S 5S', o), '');
  assert.equal(ids('KH 5S', o), 'fifteen');
  assert.equal(ids('6H 9S', o), 'fifteen sixnine');
  assert.equal(ids('2H 6S 7D', o), 'fifteen');
  assert.equal(ids('4S 7H 4D', o), 'fifteen sandwich', '4 + 7 + 4');
  assert.equal(ids('KH AS', o), 'twentyone', 'an ace can be 11 here');
  assert.equal(ids('KH 5S 6D', o), 'twentyone');
  assert.equal(ids('KH 9S AD AC', o), 'double twentyone', '10 + 9 + 1 + 1');
  assert.equal(ids('KH QS AD', o), 'twentyone');
  assert.equal(ids('7S 7H 7D 7C', o), 'double four topbottom twentyone');
  assert.equal(ids('8H 7S 6D', o), 'run twentyone', 'the fifteen was a card ago');
  assert.equal(ids('7S 7H 7D', o), 'double topbottom triple twentyone');
});

test('Joker cards', () => {
  assert.equal(ids('**'), 'joker');
  assert.equal(ids('7S ** 7H'), 'sandwich');
  assert.equal(ids('7S **'), 'joker');
  assert.equal(ids('** 7S'), '');
  assert.equal(ids('** **'), 'double joker');
  assert.equal(ids('4S ** 5H 6D'), '');
});

test('jokers that bend the rules', () => {
  assert.equal(ids('KD 7S 2C 9C 7H', { bend: { wide: true } }), 'sandwich');
  assert.equal(ids('7S 2C 9C 7H', { bend: { wide: true } }), 'sandwich', 'and not top-bottom for the same two cards');
  assert.equal(ids('4S 5H', { bend: { crooked: true } }), 'ten');
  assert.equal(ids('4S 7H', { bend: { crooked: true } }), 'ten');
  assert.equal(ids('AS 10H', { bend: { crooked: true } }), '', 'tens are two number cards, 10 itself is not in one');
  assert.equal(ids('JS QH', { bend: { gossip: true } }), 'marriage');
  assert.equal(ids('KS JH', { bend: { gossip: true } }), 'marriage');
  assert.equal(ids('2H 9D 5H', { known: EVERY, bend: { smudge: true } }), 'flush');
  assert.equal(ids('2H 9D 5S', { known: EVERY, bend: { smudge: true } }), '');
});

test('materials', () => {
  const o = { known: EVERY };
  assert.equal(ids('7S/basalt 7H'), '');
  assert.equal(ids('7S 7H/basalt'), '');
  assert.equal(ids('7S 7H/basalt 7D'), 'sandwich');
  assert.equal(ids('2S 9H/malachite 5S', o), 'flush');
  assert.equal(ids('2S 9H/malachite 5D', o), '');
  assert.equal(ids('7S/malachite 7C', { mixed: true }), 'double', 'malachite is red and black');
  assert.equal(ids('7S/basalt 7C/basalt', { mixed: true }), '');
});

test('opposite colors', () => {
  const o = { mixed: true };
  assert.equal(ids('7H 7S', o), 'double');
  assert.equal(ids('7H 7D', o), '');
  assert.equal(ids('7H 2D 7S', o), 'sandwich');
  assert.equal(ids('7H 2S 7D', o), '');
  assert.equal(ids('KS QC', o), '');
  assert.equal(whyWrong(parseCards('7H 7D'), rule(o), START), 'color');
  assert.equal(whyWrong(parseCards('7H 2D'), rule(o), START), 'nothing');
  assert.equal(whyWrong(parseCards('7H 7S'), rule(o), START), null);
});

test('climbs and descents', () => {
  const up = { base: 'climb' }, down = { base: 'fall' };
  assert.equal(ids('5S 6H', up), 'climb');
  assert.equal(ids('5S 7H', up), '');
  assert.equal(ids('6S 5H', up), '');
  assert.equal(ids('6S 5H', down), 'fall');
  assert.equal(ids('KS AH', up), 'climb');
  assert.equal(ids('AS 2H', up), 'climb');
  assert.equal(ids('AS KH', down), 'fall');
  assert.equal(find('5S 6H 7D 8C', up)[0].n, 4);
  assert.equal(find('QS KS AH 2D', up)[0].n, 2);
  assert.equal(ids('7S 7H', up), '');
  assert.ok(valueOf({ id: 'climb', n: 4 }).mult > 5 * valueOf({ id: 'climb', n: 2 }).mult);
  // the old card game: one lower and the other color
  assert.equal(ids('6S 5H', { base: 'fall', mixed: true }), 'fall');
  assert.equal(ids('6S 5C', { base: 'fall', mixed: true }), '');
  assert.equal(whyWrong(parseCards('6S 5C'), rule({ base: 'fall', mixed: true }), START), 'color');
  assert.equal(find('7C 6S 5H', { base: 'fall', mixed: true })[0].n, 2);
});

test('suits, odd, even, cursed, patience, magic', () => {
  assert.equal(ids('2S 9S 5S', { base: 'suits' }), 'flush');
  assert.equal(ids('9S 9H', { base: 'suits' }), '');
  assert.equal(ids('9S 9H', { parity: 'odd' }), 'double');
  assert.equal(ids('8S 8H', { parity: 'odd' }), '');
  assert.equal(ids('QS KH', { parity: 'odd' }), 'marriage');
  assert.equal(ids('KS QH', { parity: 'odd' }), '');
  assert.equal(ids('KS QH', { parity: 'even' }), 'marriage');
  assert.equal(whyWrong(parseCards('8S 8H'), rule({ parity: 'odd' }), START), 'odd');
  assert.equal(ids('4S 6H', { cursed: 6 }), '');
  assert.equal(ids('6S 4H', { cursed: 6 }), '');
  assert.equal(ids('4S 4H', { cursed: 6 }), 'double');
  assert.equal(ids('4S 6C 4H', { cursed: 6 }), 'sandwich', 'the card in the middle is not part of it');
  assert.equal(whyWrong(parseCards('4S 6H'), rule({ cursed: 6 }), START), 'cursed');
  assert.equal(ids('2S 9H 7S 7H', { patience: 5 }), '');
  assert.equal(ids('2S 9H KC 7S 7H', { patience: 5 }), 'double');
  assert.equal(whyWrong(parseCards('2S 9H 7S 7H'), rule({ patience: 5 }), START), 'patience');
  assert.equal(ids('KS 3H', { base: 'magic', number: 13 }), 'magic');
  assert.equal(ids('6S 7H', { base: 'magic', number: 13 }), 'magic');
  assert.equal(ids('6S 6H', { base: 'magic', number: 13 }), '');
});

test('every deck can make its rule, and says so', () => {
  for (const id in DECKS) {
    const cards = deckCards(id);
    assert.equal(new Set(cards.map(c => c.id)).size, cards.length, id + ' has repeated card ids');
    for (let seed = 0; seed < 30; seed++) {
      const rule = makeRule(DECKS[id].rule || [], Rng.from(seed, id), cards);
      const d = describeRule(rule);
      assert.ok(d.name && d.text && !/undefined|null|NaN/.test(d.text), id + ': ' + d.text);
      if (id === 'shifting') assert.ok(SHIFTS.includes(rule.ids[0]));
      if (id === 'hidden') assert.ok(rule.hidden);
      if (rule.base === 'magic') assert.ok(rule.number >= 9 && rule.number <= 20, 'number ' + rule.number);
    }
  }
  const count = id => deckCards(id).length;
  assert.deepEqual(['standard', 'jacks', 'pairs', 'red', 'black', 'low', 'high', 'double', 'nofaces', 'faces', 'wild'].map(count), [52, 52, 26, 26, 26, 26, 26, 104, 36, 48, 56]);
  assert.equal(deckCards('jacks').filter(c => c.rank === 11).length, 16);
  assert.equal(Object.keys(DECKS).length, 36);
});
