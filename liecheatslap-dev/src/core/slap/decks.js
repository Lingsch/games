// The Slap decks. cards: what is in it. rule: what can be slapped. trick: anything else.
// bets: this deck scores so high that its bets are bigger. slow: it takes longer to score, so rivals in a race need more too.
import { fullDeck, makeCard } from '../cards.js';
import { oneFace, onlyRanks, onlySuits, several, twoOfEach, withJokers, plus } from '../recipes.js';

export const DECKS = {
  // What is in the deck
  standard:  { name: 'Standard',  text: 'All 52 cards, all the combos.', start: true },
  jacks:     { name: 'Jacks',     text: 'Every face card and ace is a Jack. One chance to answer, every time.', cards: oneFace(11), start: true },
  queens:    { name: 'Queens',    text: 'Every face card and ace is a Queen. Two chances to answer.', cards: oneFace(12), goal: 'Win a run with the Jacks deck', need: { winDeck: 'jacks' } },
  kings:     { name: 'Kings',     text: 'Every face card and ace is a King. Three chances to answer.', cards: oneFace(13), goal: 'Win a run with the Queens deck', need: { winDeck: 'queens' } },
  aces:      { name: 'Aces',      text: 'Every face card is an ace. Four chances to answer.', cards: oneFace(1), goal: 'Win a run with the Kings deck', need: { winDeck: 'kings' } },
  pairs:     { name: 'Pairs',     text: 'Two of every rank, 26 cards. Half the usual stack, so you run out sooner.',
               cards: twoOfEach, goal: 'Win a round with 5 cards or fewer in your stack', need: { stat: 'closeCalls', n: 1 } },
  red:       { name: 'Red',       text: 'Hearts and diamonds only, 26 cards.', cards: onlySuits(['H', 'D']), goal: 'Slap 60 doubles', need: { combo: 'double', n: 60 } },
  black:     { name: 'Black',     text: 'Spades and clubs only, 26 cards.', cards: onlySuits(['S', 'C']), goal: 'Slap 60 sandwiches', need: { combo: 'sandwich', n: 60 } },
  low:       { name: 'Low',       text: 'Aces to 6 and a pair of 7s, 26 cards. Tens come easy.', cards: plus(onlyRanks([1, 2, 3, 4, 5, 6]), [[7, 'S'], [7, 'H']]), goal: 'Slap 60 tens', need: { combo: 'ten', n: 60 } },
  high:      { name: 'High',      text: '8 to King and a pair of aces, 26 cards. Challenges everywhere, and the bets are twice as big.', bets: 2, cards: plus(onlyRanks([8, 9, 10, 11, 12, 13]), [[1, 'S'], [1, 'H']]), goal: 'Win 100 challenges', need: { stat: 'challenges', n: 100 } },
  double:    { name: 'Double',    text: 'Two full decks, 104 cards. Doubles turn up everywhere.', cards: several(fullDeck, 2), goal: 'Win a pile of 30 cards', need: { best: 'pileCards', n: 30 } },
  nofaces:   { name: 'No Faces',  text: '2s to 10s only, 36 cards. No challenges, just slaps.', cards: onlyRanks([2, 3, 4, 5, 6, 7, 8, 9, 10]), start: true },
  faces:     { name: 'Faces Only', text: 'Jacks, Queens, Kings and aces, 48 cards. Nothing but challenges, and the bets are four times as big.', bets: 4, cards: several(onlyRanks([11, 12, 13, 1]), 3), goal: 'Win 40 challenges in one run', need: { runBest: 'challenges', n: 40 } },
  wild:      { name: 'Wild',      text: '52 cards and four Joker cards. A Joker card can always be slapped.', cards: withJokers(4), goal: 'Win a run with every slot filled (normally five jokers)', need: { stat: 'winsFullRow', n: 1 } },
  // Tricks
  thief:     { name: 'Thief',     text: 'After every round, keep one of the cards you won. Free.', trick: 'thief', goal: 'Knock out 50 rivals', need: { stat: 'knockouts', n: 50 } },
  oracle:    { name: 'Oracle',    text: 'You always see your next card.', trick: 'oracle', goal: 'Land 100 perfect slaps', need: { stat: 'perfects', n: 100 } },
  glass:     { name: 'Glass',     text: 'Each glass card adds triple its usual Base and has a 1 in 30 chance to shatter when it scores. Shattered cards are gone for good.', trick: 'glass', goal: 'Score 50,000 with one pile', need: { best: 'pileScore', n: 50000 } },
  blackout:  { name: 'Blackout',  text: 'Cards on the pile go dark after a moment. Slap from memory.', trick: 'blackout', goal: 'Beat a gatekeeper without one wrong slap', need: { stat: 'cleanKeepers', n: 1 } },
  // Rules: harder, and no perk
  opposites: { name: 'Opposites', text: 'Combos count only when they mix red and black.', rule: ['opposites'], slow: 1.25, goal: 'Reach gate 4', need: { best: 'gate', n: 4 } },
  ascending: { name: 'Ascending', text: 'The only slap is a card one higher than the last. Longer climbs pay far more.', rule: ['climb'], slow: 1.3, goal: 'Slap 5 runs', need: { combo: 'run', n: 5 } },
  descending:{ name: 'Descending', text: 'The only slap is a card one lower than the last. Longer descents pay far more.', rule: ['fall'], slow: 1.3, goal: 'Win a run with the Ascending deck', need: { winDeck: 'ascending' } },
  suits:     { name: 'Suits',     text: 'The only slap is three of one suit in a row.', rule: ['suits'], slow: 1.6, goal: 'Slap 25 flushes', need: { combo: 'flush', n: 25 } },
  odds:      { name: 'Odds',      text: 'Combos count only on odd cards.', rule: ['odds'], slow: 1.25, goal: 'Win a run on Reed or harder', need: { winHeart: 2 } },
  evens:     { name: 'Evens',     text: 'Combos count only on even cards.', rule: ['evens'], slow: 1.5, goal: 'Win a run with the Odds deck', need: { winDeck: 'odds' } },
  magic:     { name: 'Magic Number', text: 'Each round picks a number. Two cards that add to it are the only slap.', rule: ['magic'], slow: 1.5, goal: 'Slap 25 fifteens or twenty-ones', need: { combo: ['fifteen', 'twentyone'], n: 25 } },
  shifting:  { name: 'Shifting Sands', text: 'The slap rule changes every round.', rule: ['shifting'], slow: 1.5, goal: 'Win runs with 5 different decks', need: { stat: 'decksWon', n: 5 } },
  cursed:    { name: 'Cursed Card', text: 'One rank is cursed each round. Any combo that uses it is a wrong slap.', rule: ['cursed'], goal: 'Win a run on Granite or harder', need: { winHeart: 4 } },
  patience:  { name: 'Patience',  text: 'No slaps until the pile has five cards.', rule: ['patience'], slow: 1.25, goal: 'Win 25 piles of 12 cards or more', need: { stat: 'bigPiles', n: 25 } },
  flipped:   { name: 'Flipped',   text: 'Jacks give 4 chances, Queens 3, Kings 2, aces 1.', rule: ['flipped'], goal: 'Win a run with the Aces deck', need: { winDeck: 'aces' } },
  hidden:    { name: 'Hidden Rule', text: 'Nobody tells you the slap rule. Watch the others and work it out. It changes at every gate.', rule: ['hidden'], slow: 1.5, goal: 'Win a run on Lead or harder', need: { winHeart: 6 } },
  // Two rules at once, for late on
  solitaire: { name: 'Solitaire', text: 'The only slap is one lower and the other color, like the old card game.', rule: ['fall', 'opposites'], slow: 1.8, late: true, goal: 'Win with both the Descending and Opposites decks', need: { winDecks: ['descending', 'opposites'] } },
  longclimb: { name: 'Long Climb', text: 'Climbs only, and only once the pile has five cards.', rule: ['climb', 'patience'], slow: 1.6, late: true, goal: 'Win with both the Ascending and Patience decks', need: { winDecks: ['ascending', 'patience'] } },
  cursedsuits: { name: 'Cursed Suits', text: 'Three of a suit is the only slap, and one rank each round spoils it.', rule: ['suits', 'cursed'], slow: 1.6, late: true, goal: 'Win with both the Suits and Cursed Card decks', need: { winDecks: ['suits', 'cursed'] } },
  darkmagic: { name: 'Dark Magic', text: 'The magic number, on a pile that goes dark.', rule: ['magic'], slow: 1.5, trick: 'blackout', late: true, goal: 'Win with both the Magic Number and Blackout decks', need: { winDecks: ['magic', 'blackout'] } },
  upsidedown: { name: 'Upside Down', text: 'Combos count only on odd cards, and the chances are flipped.', rule: ['odds', 'flipped'], slow: 1.25, late: true, goal: 'Win with both the Odds and Flipped decks', need: { winDecks: ['odds', 'flipped'] } },
  blindfaith: { name: 'Blind Faith', text: 'A hidden rule on a pile that goes dark.', rule: ['hidden'], slow: 1.5, trick: 'blackout', late: true, goal: 'Win with both the Hidden Rule and Blackout decks', need: { winDecks: ['hidden', 'blackout'] } },
  floodplain: {
    name: 'Floodplain', sample: '3S 7H 4D', learn: ['pyramid'], bets: 1.1,
    text: 'Aces through 9 and Jacks, with extra 3s, 4s and 7s. Start with Pyramid. Bets are 10% higher.',
    cards: onlyRanks([1,2,3,4,5,6,7,8,9,11,3,4,7]),
    goal: 'Win runs with 7 different decks', need: { decks: 7 },
  },
  twincrowns: {
    name: 'Twin Crowns', sample: 'QS KH KD', bets: 1.15,
    text: '2 through 10, plus two Queens and two Kings of each suit. Bets are 15% higher.',
    cards: onlyRanks([2,3,4,5,6,7,8,9,10,12,12,13,13]),
    goal: 'Win runs with both the Queens and Kings decks', need: { winDecks: ['queens','kings'] },
  },
  obelisk: {
    name: 'Obelisk', sample: '5H 6D 5S', rule: ['steps'], bets: 1.25, late: true,
    text: 'Slap one rank higher or lower. Both directions level up with Run. Bets are 25% higher.',
    goal: 'Win a run with the Descending deck', need: { winDeck: 'descending' },
  },
  sunbark: {
    name: 'Sun Bark', sample: '5H 5C 5D', rule: ['sunbark'], slow: 1.4, late: true,
    text: 'Combos must end on red at the first table and the gatekeeper. At the middle table, end on black.',
    goal: 'Win runs with both the Red and Black decks', need: { winDecks: ['red','black'] },
  },
};
for (const id in DECKS) DECKS[id].id = id;

export const deckCards = id => (DECKS[id] && DECKS[id].cards ? DECKS[id].cards() : fullDeck());

// Cards for a rival: drawn from the plain version of the same deck, so the whole table plays with the same kind of cards
export function rivalCards(deckId, seat, n, rng, prefix = '') {
  const plain = deckCards(deckId).map(c => ({ ...c, up: null }));
  const out = [];
  while (out.length < n) for (const c of rng.shuffle([...plain])) if (out.length < n) out.push(c);
  return out.map((c, i) => makeCard(`${prefix}r${seat}-${i}`, c.rank, c.suit, seat));
}
