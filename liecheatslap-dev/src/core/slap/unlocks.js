// Slap jokers that start locked, and what opens them. need is explained in src/core/profile.js.
export const JOKER_GOALS = {
  // uncommon
  stone_stair:      { goal: 'Slap 3 runs', need: { combo: 'run', n: 3 } },
  patient_fisherman:{ goal: 'Win 5 piles of 12 cards or more', need: { stat: 'bigPiles', n: 5 } },
  war_chariot:      { goal: 'Win 40 challenges', need: { stat: 'challenges', n: 40 } },
  gold_weigher:     { goal: 'Hold 30 gold at once', need: { best: 'gold', n: 30 } },
  mirror_lake:      { goal: 'Win 15 challenges in one run', need: { runBest: 'challenges', n: 15 } },
  water_clock:      { goal: 'Land 25 perfect slaps', need: { stat: 'perfects', n: 25 } },
  reed_boat:        { goal: 'Slap back in once', need: { stat: 'comebacks', n: 1 } },
  face_thief:       { goal: 'Knock out 15 rivals', need: { stat: 'knockouts', n: 15 } },
  shedding_snake:   { goal: 'Use 10 god cards', need: { stat: 'godsUsed', n: 10 } },
  last_throw:       { goal: 'Win a round with 5 cards or fewer in your stack', need: { stat: 'closeCalls', n: 1 } },
  crowded_table:    { goal: 'Win a round against 3 rivals', need: { best: 'rivals', n: 3 } },
  scarab_swarm:     { goal: 'Beat 5 gatekeepers', need: { stat: 'keepers', n: 5 } },
  // rare
  fed_crocodile:    { goal: 'Sell 10 jokers', need: { stat: 'sold', n: 10 } },
  royal_granary:    { goal: 'Win a pile of 20 cards', need: { best: 'pileCards', n: 20 } },
  empty_chairs:     { goal: 'Knock out 3 rivals in one round', need: { best: 'knockouts', n: 3 } },
  your_own_shadow:  { goal: 'Win a run', need: { wins: 1 } },
  first_memory:     { goal: 'Win runs with 3 different decks', need: { decks: 3 } },
  // legends
  osiris:           { goal: 'Slap back in 10 times', need: { stat: 'comebacks', n: 10 } },
  ra:               { goal: 'Win a run on Clay or harder', need: { winHeart: 3 } },
  thoth:            { goal: 'Slap 100 tens', need: { combo: 'ten', n: 100 } },
  nut:              { goal: 'Win 500 cards from rivals', need: { stat: 'cardsTaken', n: 500 } },
  maat_scales:      { goal: 'Beat 40 gatekeepers without a wrong slap', need: { stat: 'cleanKeepers', n: 40 } },
  ptah:             { goal: 'Slap 15 Pyramids', need: { combo: 'pyramid', n: 15 } },
  neith:            { goal: 'Slap 400 Doubles or Sandwiches', need: { combo: ['double','sandwich'], n: 400 } },
  khonsu:           { goal: 'Land 300 perfect slaps', need: { stat: 'perfects', n: 300 } },
  isis:             { goal: 'Use 5 curses', need: { stat: 'cursesUsed', n: 5 } },
};
