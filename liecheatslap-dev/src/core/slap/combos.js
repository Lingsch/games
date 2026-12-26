import { moveValue } from '../scoring.js';
// Everything you can slap, and how to find it.
import { countOf, rankOf, isCourt, isSuit, isRed, isBlack, isJoker, SUITS } from '../cards.js';

// chips x mult at level 1. up: what a level adds. more: what each card past `size` adds.
// start: known from the first run. see: how much longer than a double it takes to spot. miss: how often a tired eye skips it.
// level: which combo's level it uses, when it isn't its own.
// The rarer a combo, the more it is worth. In 100 cards of a standard deck you meet about 5 Doubles, 3 or 4 Tens,
// 3 Sandwiches, 1 or 2 Top-Bottoms, and less than 1 each of Marriages, Six-Nines and Runs (node tools/sim.mjs rates).
export const COMBOS = {
  double:    { name: 'Double',        text: 'Two of the same rank in a row',                    chips: 10, mult: 2, up: [10, 1],  size: 2, start: true,  see: 1.00, miss: 0.02 },
  ten:       { name: 'Ten',           text: 'Two cards in a row that add to 10. Aces are 1',    chips: 15, mult: 2, up: [15, 1],  size: 2, start: true,  see: 1.18, miss: 0.08 },
  sandwich:  { name: 'Sandwich',      text: 'Two of the same rank with one card between them',  chips: 20, mult: 3, up: [15, 1],  size: 2, start: true,  see: 1.15, miss: 0.06 },
  topbottom: { name: 'Top-Bottom',    text: 'The top card matches the first card of the pile',  chips: 25, mult: 4, up: [20, 1],  size: 2, start: true,  see: 1.30, miss: 0.14 },
  marriage:  { name: 'Marriage',      text: 'A King and a Queen together',                      chips: 30, mult: 6, up: [25, 2],  size: 2, start: true,  see: 1.05, miss: 0.04 },
  sixnine:   { name: 'Six-Nine',      text: 'A 6 and a 9 together',                             chips: 30, mult: 6, up: [25, 2],  size: 2, start: true,  see: 1.05, miss: 0.04 },
  run:       { name: 'Run',           text: 'Three or more in order, up or down',               chips: 40, mult: 8, up: [25, 2],  size: 3, more: [40, 8], start: true, see: 1.25, miss: 0.08 },
  triple:    { name: 'Triple',        text: 'Three face cards in a row, or three of one rank',  chips: 40, mult: 5, up: [25, 2],  size: 3, see: 1.00, miss: 0.04 },
  four:      { name: 'Four',          text: 'Four face cards in a row, or four of one rank',    chips: 80, mult: 14, up: [50, 5], size: 4, more: [40, 8], see: 0.95, miss: 0.02 },
  flush:     { name: 'Flush',         text: 'Three or more of one suit in a row',               chips: 25, mult: 4, up: [20, 1],  size: 3, more: [20, 3], see: 1.10, miss: 0.08 },
  mirror:    { name: 'Mirror',        text: 'Four cards that read the same both ways, by suit or by rank. By rank pays far more', chips: 25, mult: 4, up: [20, 1], size: 4, more: [15, 2], see: 1.30, miss: 0.14 },
  fifteen:   { name: 'Fifteen',       text: 'Cards in a row that add to 15. Face cards are 10, aces are 1', chips: 15, mult: 2, up: [15, 1], size: 2, more: [10, 1], see: 1.35, miss: 0.16 },
  twentyone: { name: 'Twenty-One',    text: 'Cards in a row that add to 21. Face cards are 10, aces are 1 or 11', chips: 21, mult: 2, up: [15, 1], size: 2, more: [10, 1], see: 1.35, miss: 0.16 },
  pyramid:   { name: 'Pyramid',       text: 'Of three cards, the outer two add up to the middle. Faces count as 10 and aces as 1', chips: 30, mult: 5, up: [20, 2], size: 3, see: 1.32, miss: 0.13 },
  joker:     { name: 'Joker',         text: 'Any Joker card, the moment it lands',              chips: 20, mult: 2, up: [10, 1],  size: 1, level: 'double', see: 0.85, miss: 0.01 },
  // Only on rule decks
  climb:     { name: 'Climb',         text: 'A card one higher than the last. Longer climbs pay far more', chips: 20, mult: 4, up: [20, 1], size: 2, level: 'run', see: 1.08, miss: 0.04, long: true },
  fall:      { name: 'Descent',       text: 'A card one lower than the last. Longer descents pay far more', chips: 20, mult: 4, up: [20, 1], size: 2, level: 'run', see: 1.08, miss: 0.04, long: true },
  magic:     { name: 'Magic Number',  text: 'Two cards in a row that add to the magic number. Face cards are 10, aces are 1', chips: 25, mult: 4, up: [20, 1], size: 2, level: 'ten', see: 1.22, miss: 0.09 },
  // Not slapped: a pile won by an unanswered face card
  challenge: { name: 'Challenge',     text: 'A pile won by a face card or ace nobody could answer. Jacks pay least, aces most', chips: 10, mult: 2, up: [10, 1],  size: 1, start: true, see: 1, miss: 0 },
};
// Climbs and descents by length: chips and mult
const LONG = [[20, 4], [50, 12], [100, 30], [160, 60], [240, 100]];
for (const id in COMBOS) COMBOS[id].id = id;

export const START_COMBOS = Object.keys(COMBOS).filter(id => COMBOS[id].start && id !== 'challenge');
export const EXTRA_COMBOS = ['triple', 'four', 'flush', 'mirror', 'fifteen', 'twentyone', 'pyramid'];
export const levelKey = id => COMBOS[id].level || id;

// Which challenge card won the pile: the easier it is to win with, the less it adds. [more chips, mult]
export const CHALLENGE_RANK = { 11: [0, 2], 12: [5, 3], 13: [10, 4], 1: [15, 6] };

// Chips and mult of one combo
export function valueOf(combo, level = 1, s = null) {
  const d = COMBOS[combo.id], n = combo.n || d.size, extra = Math.max(0, n - d.size);
  let chips = d.chips, mult = d.mult;
  if (d.long) { const l = LONG[Math.min(LONG.length, n - 1) - 1] || LONG[0]; chips = l[0] + 80 * Math.max(0, n - 6); mult = l[1] + 50 * Math.max(0, n - 6); }
  else if (d.more) { chips += d.more[0] * extra; mult += d.more[1] * extra; }
  if (combo.exact) { chips += 60; mult += 10; }                    // a Mirror by rank
  if (combo.id === 'challenge') { const r = CHALLENGE_RANK[combo.rank] || [0, 2]; chips += r[0]; mult = r[1]; }
  return moveValue(s,d,level,{chips,mult});
}

export function comboName(combo) {
  const d = COMBOS[combo.id];
  if ((d.more || d.long) && combo.n > d.size) return `${d.name} of ${combo.n}`;
  return d.name;
}

// Longest stretch of cards in order that ends on the top card. dir 1 climbs, -1 descends.
// An ace is low or high, but one stretch can't use it both ways, so nothing wraps round.
// gap: steps of two also count.
function stretch(live, dir, ok, gap = false) {
  let best = 1;
  for (const ace of [1, 14]) {
    const v = c => { const r = rankOf(c); return r === 0 ? NaN : r === 1 ? ace : r; };
    let n = 1;
    const step = (a, b) => { const d = (v(b) - v(a)) * dir; return d === 1 || (gap && d === 2); };
    while (n < live.length && step(live[live.length - n - 1], live[live.length - n])
      && (!ok || ok(live[live.length - n - 1], live[live.length - n]))) n++;
    if (n > best) best = n;
  }
  return best;
}

// How many cards off the top can all be the same suit
function suited(live, smudged) {
  let best = 0;
  for (const suit of SUITS) {
    let n = 0;
    while (n < live.length && isSuit(live[live.length - 1 - n], suit, smudged)) n++;
    if (n > best) best = n;
  }
  return best;
}

// Shortest set of cards off the top that adds to the target, or 0
function sumTo(live, target, softAce) {
  let hard = 0, aces = 0;
  for (let n = 1; n <= live.length; n++) {
    const c = live[live.length - n], v = countOf(c);
    if (Number.isNaN(v)) return 0;
    hard += v;
    if (c.rank === 1) aces++;
    if (n >= 2 && (hard === target || (softAce && aces && hard + 10 === target))) return n;
    if (hard >= target) return 0;
  }
  return 0;
}

const last = (live, n) => live.slice(live.length - n);
const opposite = (a, b) => (isRed(a) && isBlack(b)) || (isBlack(a) && isRed(b));
const mixed = cards => cards.some((a, i) => cards.some((b, j) => i !== j && opposite(a, b)));

// Every pattern the top card makes, before any filter
function patterns(live, rule, known, bend) {
  const n = live.length, out = [];
  if (!n) return out;
  const top = live[n - 1], p = live[n - 2], q = live[n - 3];
  const rt = rankOf(top), rp = p ? rankOf(p) : NaN;
  const add = (id, cards, size = cards.length) => out.push({ id, n: size, cards });
  if (isJoker(top)) add('joker', [top]);

  if (rule.base === 'climb' || rule.base === 'fall' || rule.base === 'steps') {
    for (const dir of rule.base === 'steps' ? ['climb', 'fall'] : [rule.base]) {
      const len = stretch(live, dir === 'climb' ? 1 : -1, rule.mixed ? opposite : null);
      if (len >= 2) add(dir, last(live, len));
    }
    return out;
  }
  if (rule.base === 'suits') {
    const len = suited(live, bend.smudge);
    if (len >= 3) add('flush', last(live, len));
    return out;
  }
  if (rule.base === 'magic') {
    if (p && countOf(top) + countOf(p) === rule.number) add('magic', [p, top]);
    return out;
  }

  let same = 1;
  while (same < n && rankOf(live[n - 1 - same]) === rt) same++;
  let paired = null;                         // the card the top one is already matched with
  if (same >= 2 && known.has('double')) { add('double', [p, top]); paired = p; }
  if (same === 1 && known.has('sandwich')) {
    if (q && rankOf(q) === rt) { add('sandwich', [q, top]); paired = q; }
    else if (bend.wide && live[n - 4] && rankOf(live[n - 4]) === rt) { add('sandwich', [live[n - 4], top]); paired = live[n - 4]; }
  }
  if (n >= 3 && known.has('topbottom') && rankOf(live[0]) === rt && live[0] !== paired) add('topbottom', [live[0], top]);
  if (known.has('triple') || known.has('four')) {
    let faces = 0;
    while (faces < n && isCourt(live[n - 1 - faces])) faces++;
    const len = Math.max(same, faces);
    if (len >= 4 && known.has('four')) add('four', last(live, len));
    else if (len >= 3 && known.has('triple')) add('triple', last(live, 3));
  }

  if (p) {
    const sum = rt + rp;
    if (known.has('ten') && rt >= 1 && rt <= 9 && rp >= 1 && rp <= 9 && (sum === 10 || (bend.crooked && (sum === 9 || sum === 11)))) add('ten', [p, top]);
    const lo = Math.min(rt, rp), hi = Math.max(rt, rp);
    if (known.has('marriage') && ((lo === 12 && hi === 13) || (bend.gossip && lo === 11 && (hi === 12 || hi === 13)))) add('marriage', [p, top]);
    if (known.has('sixnine') && lo === 6 && hi === 9) add('sixnine', [p, top]);
  }
  if (known.has('run')) {
    const len = Math.max(stretch(live, 1, null, bend.gaps), stretch(live, -1, null, bend.gaps));
    if (len >= 3) add('run', last(live, len));
  }
  if (known.has('flush')) {
    const len = suited(live, bend.smudge);
    if (len >= 3) add('flush', last(live, len));
  }
  if (known.has('mirror') && n >= 4) {
    let exact = 0;
    for (let len = n; len >= 4 && !exact && same < 4; len--) {
      let ok = true;
      for (let i = 0; ok && i < len >> 1; i++) ok = rankOf(live[n - 1 - i]) === rankOf(live[n - len + i]);
      if (ok) exact = len;
    }
    const four = last(live, 4), twin = (a, b) => SUITS.some(x => isSuit(a, x, bend.smudge) && isSuit(b, x, bend.smudge));
    if (exact) { add('mirror', last(live, exact)); out[out.length - 1].exact = true; }
    else if (twin(four[0], four[3]) && twin(four[1], four[2]) && suited(four, bend.smudge) < 4) add('mirror', four);
  }
  if (q && known.has('pyramid') && countOf(q) + countOf(top) === countOf(p)) add('pyramid', [q, p, top]);
  if (known.has('fifteen')) { const len = sumTo(live, 15, false); if (len) add('fifteen', last(live, len)); }
  if (known.has('twentyone')) { const len = sumTo(live, 21, true); if (len) add('twentyone', last(live, len)); }
  return out;
}

// Why a pattern doesn't count under the table's rule, or null if it does
function blocked(combo, live, rule) {
  if (rule.patience && live.length < rule.patience) return 'patience';
  const top = live[live.length - 1];
  if (rule.cursed != null && combo.cards.some(c => rankOf(c) === rule.cursed)) return 'cursed';
  if (combo.id === 'joker') return null;
  if (rule.lastColor === 'red' && !isRed(top)) return 'red';
  if (rule.lastColor === 'black' && !isBlack(top)) return 'black';
  if (rule.parity === 'odd' && rankOf(top) % 2 !== 1) return 'odd';
  if (rule.parity === 'even' && rankOf(top) % 2 !== 0) return 'even';
  if (rule.mixed && !mixed(combo.cards)) return 'color';
  return null;
}

const STRAIGHT = {};

// What a slap on this pile would score. live is the pile bottom to top, without burned cards.
// known: a Set of combo ids that are in play. bend: { wide, gaps, smudge, crooked, gossip } from jokers.
// Returns [{ id, n, cards: [ids] }].
export function findCombos(live, rule, known, bend = STRAIGHT) {
  const out = [];
  for (const c of patterns(live, rule, known, bend)) if (!blocked(c, live, rule)) out.push({ id: c.id, n: c.n, cards: c.cards.map(x => x.id), ...(c.exact ? { exact: true } : null) });
  return out;
}

// Why a slap here is wrong: 'nothing', or the rule that spoiled a combo that would otherwise count
export function whyWrong(live, rule, known, bend = STRAIGHT) {
  let why = 'nothing';
  for (const c of patterns(live, rule, known, bend)) { const b = blocked(c, live, rule); if (!b) return null; if (why === 'nothing') why = b; }
  if (why === 'nothing' && rule.mixed && (rule.base === 'climb' || rule.base === 'fall')
    && patterns(live, { ...rule, mixed: false }, known, bend).length) why = 'color';
  if (why === 'nothing' && rule.patience && live.length < rule.patience) why = 'patience';
  return why;
}
