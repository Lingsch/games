// The Slap decks. cards: what is in it. rule: what can be slapped. trick: anything else.
// bets: this deck scores so high that its bets are bigger. slow: it takes longer to score, so rivals in a race need more too.
import { fullDeck, makeCard } from '../cards.js';
import { oneFace, onlyRanks, onlySuits, several, twoOfEach, withJokers, plus } from '../recipes.js';

export const DECKS = {
  // What is in the deck
  standard:  { name: 'Standard',  text: '52 cards. Start with 7 slap combos. Face cards and aces start challenges.', start: true },
  jacks:     { name: 'Jacks',     text: '2s through 10s and 16 Jacks. Only Jacks start challenges. You get 1 flip to answer.', cards: oneFace(11), start: true },
  queens:    { name: 'Queens',    text: '2s through 10s and 16 Queens. Only Queens start challenges. You get 2 flips to answer.', cards: oneFace(12), goal: 'Win a run with the Jacks deck', need: { winDeck: 'jacks' } },
  kings:     { name: 'Kings',     text: '2s through 10s and 16 Kings. Only Kings start challenges. You get 3 flips to answer.', cards: oneFace(13), goal: 'Win a run with the Queens deck', need: { winDeck: 'queens' } },
  aces:      { name: 'Aces',      text: '2s through 10s and 16 aces. Only aces start challenges. You get 4 flips to answer.', cards: oneFace(1), goal: 'Win a run with the Kings deck', need: { winDeck: 'kings' } },
  pairs:     { name: 'Pairs',     text: '26 cards. One red and one black card of each rank.',
               cards: twoOfEach, goal: 'Win a round with 5 cards or fewer in your stack', need: { stat: 'closeCalls', n: 1 } },
  red:       { name: 'Red',       text: '26 cards. Hearts and Diamonds only.', cards: onlySuits(['H', 'D']), goal: 'Slap 60 doubles', need: { combo: 'double', n: 60 } },
  black:     { name: 'Black',     text: '26 cards. Spades and Clubs only.', cards: onlySuits(['S', 'C']), goal: 'Slap 60 sandwiches', need: { combo: 'sandwich', n: 60 } },
  low:       { name: 'Low',       text: '26 cards. Aces through 6 plus two 7s. Only aces start challenges.', cards: plus(onlyRanks([1, 2, 3, 4, 5, 6]), [[7, 'S'], [7, 'H']]), goal: 'Slap 60 tens', need: { combo: 'ten', n: 60 } },
  high:      { name: 'High',      text: '26 cards. 8s through Kings plus two aces. 14 cards start challenges.', bets: 2, cards: plus(onlyRanks([8, 9, 10, 11, 12, 13]), [[1, 'S'], [1, 'H']]), goal: 'Win 100 challenges', need: { stat: 'challenges', n: 100 } },
  double:    { name: 'Double',    text: '104 cards. Two copies of every card.', cards: several(fullDeck, 2), goal: 'Win a pile of 30 cards', need: { best: 'pileCards', n: 30 } },
  nofaces:   { name: 'No Faces',  text: '36 cards. 2s through 10s only. No challenges. Win piles by slapping.', cards: onlyRanks([2, 3, 4, 5, 6, 7, 8, 9, 10]), start: true },
  faces:     { name: 'Faces Only', text: '48 cards. Jacks, Queens, Kings and aces only. Every card starts a challenge. Higher bets.', bets: 4, cards: several(onlyRanks([11, 12, 13, 1]), 3), goal: 'Win 40 challenges in one run', need: { runBest: 'challenges', n: 40 } },
  wild:      { name: 'Wild',      text: '56 cards including four Joker cards. Slap any Joker as soon as it lands.', cards: withJokers(4), goal: 'Win a run with every slot filled (normally five jokers)', need: { stat: 'winsFullRow', n: 1 } },
  // Tricks
  thief:     { name: 'Thief',     text: 'At each market, add one card you captured to your deck for free.', trick: 'thief', goal: 'Knock out 50 rivals', need: { stat: 'knockouts', n: 50 } },
  oracle:    { name: 'Oracle',    text: 'You can see the next card in your stack before you flip it.', trick: 'oracle', goal: 'Land 100 perfect slaps', need: { stat: 'perfects', n: 100 } },
  glass:     { name: 'Glass',     text: 'Your cards give triple Base. Each has a 1 in 30 chance to break permanently when it scores.', trick: 'glass', goal: 'Score 50,000 with one pile', need: { best: 'pileScore', n: 50000 } },
  blackout:  { name: 'Blackout',  text: 'Each card on the pile turns face down after about a second. It still counts.', trick: 'blackout', goal: 'Beat a gatekeeper without one wrong slap', need: { stat: 'cleanKeepers', n: 1 } },
  // Rules: harder, and no perk
  opposites: { name: 'Opposites', text: 'Slap only combos that include both red and black cards.', rule: ['opposites'], slow: 1.25, goal: 'Reach gate 4', need: { best: 'gate', n: 4 } },
  ascending: { name: 'Ascending', text: 'Slap only when the new card is one rank higher than the previous card.', rule: ['climb'], slow: 1.3, goal: 'Slap 5 runs', need: { combo: 'run', n: 5 } },
  descending:{ name: 'Descending', text: 'Slap only when the new card is one rank lower than the previous card.', rule: ['fall'], slow: 1.3, goal: 'Win a run with the Ascending deck', need: { winDeck: 'ascending' } },
  suits:     { name: 'Suits',     text: 'Slap only when 3 or more cards in a row have the same suit.', rule: ['suits'], slow: 1.6, goal: 'Slap 25 flushes', need: { combo: 'flush', n: 25 } },
  odds:      { name: 'Odds',      text: 'Slap only combos that end on an odd rank. Aces, Jacks and Kings are odd.', rule: ['odds'], slow: 1.25, goal: 'Win a run on Reed or harder', need: { winHeart: 2 } },
  evens:     { name: 'Evens',     text: 'Slap only combos that end on an even rank. Queens are even.', rule: ['evens'], slow: 1.5, goal: 'Win a run with the Odds deck', need: { winDeck: 'odds' } },
  magic:     { name: 'Magic Number', text: 'Slap only when the top 2 cards add up to the target number for that table.', rule: ['magic'], slow: 1.5, goal: 'Slap 25 fifteens or twenty-ones', need: { combo: ['fifteen', 'twentyone'], n: 25 } },
  shifting:  { name: 'Shifting Sands', text: 'Each table starts with a random rule. You see it before the first flip.', rule: ['shifting'], slow: 1.5, goal: 'Win runs with 5 different decks', need: { stat: 'decksWon', n: 5 } },
  cursed:    { name: 'Cursed Card', text: 'Each table picks a cursed rank. Combos that use that rank do not count.', rule: ['cursed'], goal: 'Win a run on Granite or harder', need: { winHeart: 4 } },
  patience:  { name: 'Patience',  text: 'You can slap combos once the pile has 5 cards. Burned cards do not count.', rule: ['patience'], slow: 1.25, goal: 'Win 25 piles of 12 cards or more', need: { stat: 'bigPiles', n: 25 } },
  flipped:   { name: 'Flipped',   text: 'Challenge limits are reversed. Jacks give 4 tries, Queens 3, Kings 2 and aces 1.', rule: ['flipped'], goal: 'Win a run with the Aces deck', need: { winDeck: 'aces' } },
  hidden:    { name: 'Hidden Rule', text: 'Each gate has a secret slap rule. Watch what your rivals slap to learn it.', rule: ['hidden'], slow: 1.5, goal: 'Win a run on Lead or harder', need: { winHeart: 6 } },
  // Two rules at once, for late on
  solitaire: { name: 'Solitaire', text: 'Slap only when the new card is one rank lower and the opposite color.', rule: ['fall', 'opposites'], slow: 1.8, late: true, goal: 'Win with both the Descending and Opposites decks', need: { winDecks: ['descending', 'opposites'] } },
  longclimb: { name: 'Long Climb', text: 'Slap only if the rank goes up by one and the pile has at least 5 unburned cards.', rule: ['climb', 'patience'], slow: 1.6, late: true, goal: 'Win with both the Ascending and Patience decks', need: { winDecks: ['ascending', 'patience'] } },
  cursedsuits: { name: 'Cursed Suits', text: 'Slap 3 or more cards of one suit in a row only if none has the cursed rank.', rule: ['suits', 'cursed'], slow: 1.6, late: true, goal: 'Win with both the Suits and Cursed Card decks', need: { winDecks: ['suits', 'cursed'] } },
  darkmagic: { name: 'Dark Magic', text: 'Slap only if the top 2 cards add up to the target. Cards turn face down after about a second.', rule: ['magic'], slow: 1.5, trick: 'blackout', late: true, goal: 'Win with both the Magic Number and Blackout decks', need: { winDecks: ['magic', 'blackout'] } },
  upsidedown: { name: 'Upside Down', text: 'Combos must end on an odd rank. Jacks give 4 tries, Queens 3, Kings 2 and aces 1.', rule: ['odds', 'flipped'], slow: 1.25, late: true, goal: 'Win with both the Odds and Flipped decks', need: { winDecks: ['odds', 'flipped'] } },
  blindfaith: { name: 'Blind Faith', text: 'Each gate has a secret slap rule. Pile cards turn face down after about a second.', rule: ['hidden'], slow: 1.5, trick: 'blackout', late: true, goal: 'Win with both the Hidden Rule and Blackout decks', need: { winDecks: ['hidden', 'blackout'] } },
  floodplain: {
    name: 'Floodplain', sample: '3S 7H 4D', learn: ['pyramid'], bets: 1.1,
    text: 'Aces through 9 and Jacks. Twice as many 3s, 4s and 7s. Start with Pyramid. Bets are 10% higher.',
    cards: onlyRanks([1,2,3,4,5,6,7,8,9,11,3,4,7]),
    goal: 'Win runs with 7 different decks', need: { decks: 7 },
  },
  twincrowns: {
    name: 'Twin Crowns', sample: 'QS KH KD', bets: 1.15,
    text: '2s through 10s plus 8 Queens and 8 Kings. Bets are 15% higher.',
    cards: onlyRanks([2,3,4,5,6,7,8,9,10,12,12,13,13]),
    goal: 'Win runs with both the Queens and Kings decks', need: { winDecks: ['queens','kings'] },
  },
  obelisk: {
    name: 'Obelisk', sample: '5H 6D 5S', rule: ['steps'], bets: 1.25, late: true,
    text: 'Slap only if the rank goes up or down by one. Both use the Run level. Bets are 25% higher.',
    goal: 'Win a run with the Descending deck', need: { winDeck: 'descending' },
  },
  sunbark: {
    name: 'Sun Bark', sample: '5H 5C 5D', rule: ['sunbark'], slow: 1.4, late: true,
    text: 'At each gate, combos must end on red at tables 1 and 3 and on black at table 2.',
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
