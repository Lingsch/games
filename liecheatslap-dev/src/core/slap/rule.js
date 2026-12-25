// The slap rule: what counts at this table. Decks set it. Two-rule decks merge two.
//   base     'combos' (everything you know), 'climb', 'fall', 'suits', 'steps' or 'magic'
//   mixed    the cards of a combo must be red and black
//   parity   'odd' or 'even': only when the top card is
//   cursed   a rank that spoils any combo it is part of
//   patience how many cards the pile needs first
//   flipped  Jacks give 4 chances, aces 1
//   hidden   the player isn't told
import { countOf } from '../cards.js';

export const RULES = {
  all:       { name: 'All combos',      text: () => 'Slap any combo you know' },
  opposites: { name: 'Opposites',       text: () => 'Combos count only when they mix red and black', set: { mixed: true } },
  climb:     { name: 'Climb',           text: () => 'Slap a card one higher than the last. Longer climbs pay far more', set: { base: 'climb' } },
  fall:      { name: 'Descent',         text: () => 'Slap a card one lower than the last. Longer descents pay far more', set: { base: 'fall' } },
  steps:     { name: 'Obelisk', text: () => 'Slap one rank higher or lower than the last card', set: { base: 'steps' } },
  daylight:  { name: 'Red finish', text: () => 'Slap a combo only when its last card is red', set: { lastColor: 'red' } },
  nightfall: { name: 'Black finish', text: () => 'Slap a combo only when its last card is black', set: { lastColor: 'black' } },
  suits:     { name: 'Suits',           text: () => 'Slap three or more of one suit in a row', set: { base: 'suits' } },
  odds:      { name: 'Odds',            text: () => 'Combos count only on odd cards. Aces, Jacks and Kings are odd', set: { parity: 'odd' } },
  evens:     { name: 'Evens',           text: () => 'Combos count only on even cards. Queens are even', set: { parity: 'even' } },
  magic:     { name: 'Magic Number',    text: r => `Slap two cards in a row that add to ${r.number}. Face cards are 10, aces are 1`, set: { base: 'magic' } },
  cursed:    { name: 'Cursed Card',     text: r => `The ${RANKS[r.cursed]} is cursed. Any combo that uses it is a wrong slap`, set: {} },
  patience:  { name: 'Patience',        text: r => `No slaps until the pile has ${r.patience} cards`, set: { patience: 5 } },
  flipped:   { name: 'Flipped',         text: () => 'Jacks give 4 chances, Queens 3, Kings 2, aces 1', set: { flipped: true } },
};
const RANKS = ['Joker', 'ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Jack', 'Queen', 'King'];

export const SHIFTS = ['opposites', 'climb', 'fall', 'suits', 'odds', 'evens', 'magic', 'cursed', 'patience', 'flipped'];
export const SECRETS = ['opposites', 'climb', 'fall', 'suits', 'odds', 'evens'];    // rules you can work out by watching

const blank = () => ({ ids: ['all'], base: 'combos', mixed: false, parity: null, cursed: null, patience: 0, flipped: false, number: null, hidden: false });

// Build the rule for one round. ids: from RULES, plus 'shifting' and 'hidden'. cards: the player's deck, so the
// magic number and the cursed rank fit what is really in it.
export function makeRule(ids, rng, cards = [], secret = null, round = 0) {
  const rule = blank();
  let list = ids.map(id => id === 'sunbark' ? (round === 1 ? 'nightfall' : 'daylight') : id);
  if (list.includes('shifting')) list = list.map(x => (x === 'shifting' ? rng.pick(SHIFTS.filter(y => fits(y, cards))) : x));
  if (list.includes('hidden')) {
    rule.hidden = true;
    list = list.map(x => (x === 'hidden' ? secret || rng.pick(SECRETS.filter(y => fits(y, cards))) : x));
  }
  rule.ids = list.length ? list : ['all'];
  for (const id of rule.ids) Object.assign(rule, (RULES[id] || RULES.all).set || {});
  if (rule.base === 'magic') rule.number = magicNumber(rng, cards);
  if (rule.ids.includes('cursed')) rule.cursed = cursedRank(rng, cards);
  return rule;
}

// Can this rule ever be met with these cards?
export function fits(id, cards) {
  if (!cards.length) return true;
  const ranks = new Set(cards.map(c => c.rank)), suits = new Set(cards.map(c => c.suit));
  const colors = new Set(cards.map(c => (c.suit === 'H' || c.suit === 'D' ? 'r' : c.suit ? 'b' : ''))); colors.delete('');
  if (id === 'opposites') return colors.size > 1;
  if (id === 'climb' || id === 'fall' || id === 'steps') return [...ranks].some(r => r && (ranks.has(r + 1) || (r === 13 && ranks.has(1))));
  if (id === 'odds') return [...ranks].some(r => r % 2 === 1);
  if (id === 'evens') return [...ranks].some(r => r && r % 2 === 0);
  if (id === 'suits') return [...suits].some(s => cards.filter(c => c.suit === s).length >= 3);
  if (id === 'cursed') return ranks.size > 2;
  if (id === 'flipped') return cards.some(c => c.rank === 1 || c.rank > 10);
  return true;
}

// A number that two neighbors add to often enough to be worth watching for
function magicNumber(rng, cards) {
  const by = {}, n = cards.length || 52;
  const list = cards.length ? cards : null;
  const counts = {};
  if (list) { for (const c of list) { const v = countOf(c); if (!Number.isNaN(v)) counts[v] = (counts[v] || 0) + 1; } }
  else for (let v = 1; v <= 10; v++) counts[v] = v === 10 ? 16 : 4;
  for (const a in counts) for (const b in counts) {
    const pairs = counts[a] * (a === b ? counts[b] - 1 : counts[b]);
    by[+a + +b] = (by[+a + +b] || 0) + pairs / (n * Math.max(1, n - 1));
  }
  const all = Object.keys(by).map(Number).filter(k => k !== 10 && by[k] > 0);
  const good = all.filter(k => by[k] >= 0.055 && by[k] <= 0.105);
  if (good.length) return rng.pick(good);
  return all.length ? all.sort((x, y) => Math.abs(by[x] - 0.08) - Math.abs(by[y] - 0.08))[0] : 11;
}

function cursedRank(rng, cards) {
  const ranks = [...new Set(cards.map(c => c.rank).filter(Boolean))];
  return rng.pick(ranks.length ? ranks : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
}

export function describeRule(rule) {
  const defs = rule.ids.map(id => RULES[id] || RULES.all);
  return {
    id: rule.ids.join('+'),
    name: defs.map(d => d.name).join(' and '),
    text: defs.map(d => d.text(rule)).join('. '),
    number: rule.number, rank: rule.cursed, hidden: !!rule.hidden,
  };
}
