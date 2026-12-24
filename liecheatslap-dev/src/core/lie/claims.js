// What a player has to say, and whether it is true.
// Inside the engine a claim is { kind, value }: kind 'rank' (1 to 13), 'suit' ('S'...), 'color' ('red', 'black') or 'parity' ('odd', 'even').
import { rankOf, isJoker, SUIT_NAMES } from '../cards.js';

export const MODES = {
  rank:   { name: 'In Order',       text: 'Claim the next rank each turn: aces, twos, threes and so on to kings, then aces again', kind: 'rank', step: 1 },
  skips:  { name: 'Skips',          text: 'The rank jumps by three every turn', kind: 'rank', step: 3 },
  updown: { name: 'Up or Down',     text: 'Claim one rank above or below the last claim', kind: 'rank' },
  stuck:  { name: 'Stuck',          text: 'The rank stays the same until somebody calls', kind: 'rank', step: 1 },
  free:   { name: 'Free Tongue',    text: 'Claim any rank except the one just said', kind: 'rank' },
  suit:   { name: 'Suits',          text: 'Claim suits in turn: Spades, Hearts, Clubs, Diamonds', kind: 'suit', step: 1 },
  color:  { name: 'Colors',         text: 'Claim red on one turn and black on your next', kind: 'color', step: 1 },
  parity: { name: 'Odds and Evens', text: 'Claim odd on one turn and even on your next. Aces, Jacks and Kings are odd, Queens are even', kind: 'parity', step: 1 },
};
// Where the truth comes easily people hold more cards, play fewer of them and hold some back, or a round would be over
// in four turns. A deck can still have its own idea about any of it. See src/core/lie/decks.js
export const EASY = { free: { hand: 16, keep: 0.85 }, suit: { max: 2, hand: 15, keep: 0.6 }, color: { max: 2, hand: 15, keep: 0.75 }, parity: { max: 2, hand: 15, keep: 0.75 } };
export const SHIFTS = ['skips', 'updown', 'stuck', 'free', 'suit', 'color', 'parity'];
const VALUES = { suit: ['S', 'H', 'C', 'D'], color: ['red', 'black'], parity: ['odd', 'even'] };

const plainly = (c, { kind, value }) => (kind === 'rank' ? c.rank === value : kind === 'suit' ? c.suit === value
  : kind === 'color' ? (value === 'red' ? c.suit === 'H' || c.suit === 'D' : c.suit === 'S' || c.suit === 'C') : c.rank > 0 && c.rank % 2 === (value === 'odd' ? 1 : 0));

// The order things are claimed in: only what is really in the deck, and never the cursed one
export function orderOf(kind, cards, cursed = null) {
  const all = kind === 'rank' ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : VALUES[kind];
  const list = all.filter(value => cards.some(c => plainly(c, { kind, value }))), left = list.filter(v => v !== cursed);
  return left.length ? left : list;
}

// Is this card what the claim says? bend: { court, near } from your jokers
export function isTrue(card, claim, bend = {}) {
  if (card.up === 'basalt') return false;
  if (isJoker(card) || plainly(card, claim)) return true;
  if (claim.kind !== 'rank') return false;
  const r = rankOf(card), away = Math.abs(r - claim.value);
  if ((away === 1 || away === 12) && (card.up === 'malachite' || bend.near)) return true;
  return !!bend.court && r >= 11 && claim.value >= 11;
}

const ONE = [null, 'ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
const NUMBER = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const word = ({ kind, value }, one) => (kind === 'rank' ? (one ? ONE[value] : value === 6 ? 'sixes' : ONE[value] + 's')
  : kind === 'suit' ? (one ? SUIT_NAMES[value].slice(0, -1) : SUIT_NAMES[value]) : `${value} card${one ? '' : 's'}`);

// What the table hears: "two sevens", "one ace", "three red cards", "some kings"
export const spoken = (claim, n) => `${n == null ? 'some' : NUMBER[n] || n} ${word(claim, n === 1)}`;
// A claim the way the screen gets it
export const shown = c => (c ? { kind: c.kind, value: c.value, [c.kind]: c.value, words: word(c, false) } : null);
