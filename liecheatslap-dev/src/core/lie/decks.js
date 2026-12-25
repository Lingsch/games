// The Lie decks. Names and words are in src/content/lie.js; this is what is in them and how they play.
//   cards    the recipe        claim   how claims go (see claims.js), 'shifting' picks one each round
//   max, min cards a turn      cursed  one value a round is left out of the count
//   (claims.js has the usual numbers for each way of claiming)
//   hand     dealt instead of the usual 12 (claims that are easy to meet need bigger hands)
//   keep     how often rivals hold back each card past the first, on decks where the truth comes easily
//   bets     what the bets are multiplied by
//   trick    glass, oracle, thief, blackout, blindfold, silence, confession
import { DECKS as WORDS } from '../../content/lie.js';
import { full, onlyRanks, several, twoOfEach, withJokers } from '../recipes.js';

const PLAY = {
  standard: {}, eggbasket: { max: 2, trick: ['eggbasket'], bets: 0.85 },
  scarecrow: { trick: ['scarecrow'], bets: 1.1 }, fox: { trick: ['fox'] },
  stampede: { max: 5, trick: ['stampede'], bets: 1.05 },
  pairs: { cards: twoOfEach, bets: 0.7 }, low: { trick: ['sprouts'], cards: onlyRanks([1, 2, 3, 4, 5, 6, 7]), keep: 0.5, bets: 0.9 }, high: { trick: ['pasture'], cards: onlyRanks([8, 9, 10, 11, 12, 13, 1]), keep: 0.5, bets: 0.9 },
  double: { cards: several(full, 2), max: 6, bets: 1.5 }, nofaces: { trick: ['field'], cards: onlyRanks([2, 3, 4, 5, 6, 7, 8, 9, 10]) }, faces: { cards: several(onlyRanks([11, 12, 13, 1]), 3), max: 3, hand: 16, keep: 0.6, bets: 1.7 },
  wild: { cards: withJokers(4), bets: 1.6 },
  glass: { trick: ['glass'], bets: 1.1 }, oracle: { trick: ['oracle'] }, thief: { trick: ['thief'] }, blackout: { trick: ['blackout'] },
  updown: { claim: 'updown' }, stuck: { claim: 'stuck' }, free: { claim: 'free', bets: 0.75 },
  suits: { claim: 'suit' }, colors: { claim: 'color', bets: 0.85 }, oddeven: { claim: 'parity', bets: 0.72 },
  singles: { max: 1, bets: 0.7 }, loud: { min: 2, bets: 1.1 }, skips: { claim: 'skips' }, shifting: { claim: 'shifting' }, cursed: { cursed: true },
  blindfold: { trick: ['blindfold'], bets: 0.85 }, silence: { trick: ['silence'] }, confession: { trick: ['confession'], bets: 0.9 },
  orchard: { trick: ['orchard'] }, barbed_wire: { trick: ['barbed_wire'] },
  market_day: { trick: ['market_day'], bets: 1.1 }, lantern_walk: { trick: ['lantern_walk', 'silence'] },
  switchback: { trick: ['switchback'] }, windrows: { trick: ['windrows'], bets: 1.05 },
  cursed_suits: { claim: 'suit', cursed: true }, blind_stuck: { claim: 'stuck', trick: ['blindfold'], bets: 0.8 }, loud_colors: { claim: 'color', min: 2, max: 3, hand: 17, keep: 0.9, bets: 0.7 }, silent_blackout: { trick: ['silence', 'blackout'] },
};

const NEEDS = {
  scarecrow: { stat: 'catches', n: 5 }, fox: { stat: 'baits', n: 5 }, stampede: { combo: 'whopper', n: 3 },
  low: { stat: 'truthsPassed', n: 15 }, high: { combo: 'half', n: 10 }, double: { wins: 1 },
  nofaces: { stat: 'plainRounds', n: 1 }, faces: { stat: 'faceLies', n: 1 }, wild: { combo: 'twin', n: 5 }, glass: { best: 'playScore', n: 10000 }, oracle: { stat: 'catches', n: 50 }, thief: { best: 'catches', n: 3 },
  blackout: { winHeart: 2 }, updown: { combo: 'web', n: 3 }, stuck: { stat: 'baits', n: 10 }, free: { stat: 'liesPassed', n: 100 }, suits: { stat: 'honestRounds', n: 1 }, colors: { winDeck: 'suits' }, oddeven: { winDeck: 'colors' },
  singles: { stat: 'singleRounds', n: 1 }, loud: { stat: 'fourPassed', n: 1 }, skips: { combo: 'bold', n: 15 }, shifting: { decks: 5 }, cursed: { winHeart: 3 }, blindfold: { stat: 'emptied', n: 1 }, silence: { winHeart: 4 },
  orchard: { winDecks: ['low', 'cursed'] }, barbed_wire: { winHeart: 5 },
  market_day: { decks: 18 }, lantern_walk: { winDecks: ['oracle', 'silence'] },
  switchback: { winDecks: ['eggbasket', 'stampede'] }, windrows: { winDecks: ['scarecrow', 'high'] },
  confession: { stat: 'cleanLastGate', n: 1 }, cursed_suits: { decks: 10 }, blind_stuck: { decks: 12 }, loud_colors: { decks: 15 }, silent_blackout: { winHeart: 7 },
};

export const DECKS = {};
for (const d of WORDS) DECKS[d.id] = { ...d, ...(NEEDS[d.id] ? { need: NEEDS[d.id] } : null), cards: full, trick: [], ...PLAY[d.id] };

export const deckCards = id => (DECKS[id] || DECKS.standard).cards();
