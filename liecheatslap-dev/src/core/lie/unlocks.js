// Lie jokers that start locked, and what opens them. need is explained in src/core/profile.js.
export const JOKER_GOALS = {
  // uncommon
  calf_yoke:        { goal: 'Pass 5 pairs as Cuckoo Eggs', need: { combo: 'cuckoo', n: 5 } },
  pitchfork:        { goal: 'Score 3 Hayrides', need: { combo: 'hayride', n: 3 } },
  fish_story:       { goal: 'Get away with 5 Whoppers', need: { combo: 'whopper', n: 5 } },
  the_weaver:       { goal: 'Get away with 3 lies in a row', need: { combo: 'web', n: 1 } },
  sealed_ledger:    { goal: 'Make 10 Proofs', need: { combo: 'proof', n: 10 } },
  final_breath:     { goal: 'Win a round by emptying your hand', need: { stat: 'emptied', n: 1 } },
  infamous:         { goal: 'Get caught 25 times', need: { stat: 'caught', n: 25 } },
  scapegoat:        { goal: 'Take a pile of 15 cards or more', need: { best: 'pileTaken', n: 15 } },
  bribe_purse:      { goal: 'Hold 30 gold at once', need: { best: 'gold', n: 30 } },
  mirror_behind_them: { goal: 'Make 25 catches', need: { stat: 'catches', n: 25 } },
  gold_tooth:       { goal: 'Hold 40 gold at once', need: { best: 'gold', n: 40 } },
  one_voice:        { goal: 'Get away with 4 cards at once', need: { stat: 'fourPassed', n: 1 } },
  overloaded_donkey: { goal: 'Win a round holding 15 cards or more', need: { stat: 'heavyWins', n: 1 } },
  temple_dues:      { goal: 'Use 10 Tractor Cards', need: { stat: 'godsUsed', n: 10 } },
  doorstop:         { goal: 'Lose a round to a rival who goes out', need: { stat: 'outlasted', n: 1 } },
  // rare
  balanced_heart:   { goal: 'Tell 100 truths that pass', need: { stat: 'truthsPassed', n: 100 } },
  clean_record:     { goal: 'Beat a gatekeeper without being caught', need: { stat: 'cleanKeepers', n: 1 } },
  bald_faced:       { goal: 'Get away with a lie made of 3 face cards', need: { stat: 'faceLies', n: 1 } },
  mimic_ibis:       { goal: 'Win a run', need: { wins: 1 } },
  old_echo:         { goal: 'Win runs with 3 different decks', need: { decks: 3 } },
  // legends
  maat:             { goal: 'Win a round playing only truths', need: { stat: 'honestRounds', n: 1 } },
  set:              { goal: 'Tell 200 lies that pass', need: { stat: 'liesPassed', n: 200 } },
  anubis:           { goal: 'Make 100 catches', need: { stat: 'catches', n: 100 } },
  apep:             { goal: 'Take 300 cards from piles', need: { stat: 'taken', n: 300 } },
  medjed:           { goal: 'Win a run on Rabbit or harder', need: { winHeart: 3 } },
};
