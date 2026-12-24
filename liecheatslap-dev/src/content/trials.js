// Trials: whole runs with something wrong from the start. Everything here is an ordinary deck, heart and set of rules,
// so a trial is a custom run that somebody else set up. Beaten ones keep a mark.
// Hard but fair: `node tools/sim.mjs trials` and `node tools/liesim.mjs trials` play them. Somebody good should win 15 to
// 45 percent of them, and somebody new to it a few. The numbers in the words are the numbers in the rules, so change both.
const T = (id, name, text, o = {}) => ({ id, name, text, deck: 'standard', heart: 1, gates: 8, rules: {}, jokers: [], ...o });

export const SLAP_TRIALS = [
  T('chairs', 'Six Chairs', 'Six rivals at every table, from the first to the last, and {38 piles} to a round', { rules: { rivals: 6, rivalsMin: 6, piles: 38 } }),
  T('twenty', 'Twenty Slaps', 'You get {20 slaps} a round, and not one more', { heart: 2, rules: { slaps: 20 } }),
  T('runaway', 'The Runaway Cart', 'Cards deal themselves, fast and {faster every lap}, and the road ends after {200 cards}', { rules: { deal: 'beat', pace: 600, hurry: 0.15, dawn: 200 } }),
  T('lamp', 'The Lamp Goes Out', 'Every card goes {dark} half a second after it lands, and you get {22 slaps} a round', { heart: 2, rules: { darkAfter: 500, slaps: 22 } }),
  T('hot_hands', 'Hot Hands', 'A wrong slap burns {10 cards}, and the next one 20. No slapping back in, and {33 piles} to a round', { rules: { burn: 10, burnGrow: 10, comebacks: 0, piles: 33 } }),
  T('wanted', 'Everybody Wants It', 'Three rivals at every table. They are slow, but all of them {race you to the bet}', { rules: { race: true, raceCards: 24, rivals: 3, rivalsMin: 3, quick: [2400, 1700] } }),
  T('careless', 'Quick and Careless', 'One rival at a time, {twice as fast} as usual. They slap wrong all the time and fake whenever they feel like it', { rules: { quick: [800, 525], slips: 3, bluffs: 2, rivals: 1 } }),
  T('toll_road', 'The Toll Road', 'Everybody pays {5 cards} into the pile every lap, and there are {36 piles} to a round', { rules: { toll: 5, rivals: 3, piles: 36 } }),
  T('one_step', 'One Step', 'Red cards only, 26 of them, and the night is over after {150 cards}. Run out once and {it is over}', { deck: 'red', heart: 2, rules: { comebacks: 0, dawn: 150 } }),
  T('stair', 'The Long Stair', 'Only climbs count, and the night is over after {210 cards}. You already own the {Broken Stair}', { deck: 'ascending', heart: 3, rules: { dawn: 210 }, jokers: ['broken_stair'] }),
  T('borrowed', 'Borrowed Money', 'Start {20 gold} in debt with a {Pawned Necklace}, and get {24 slaps} a round to pay it off', { heart: 2, gold: -20, rules: { slaps: 24 }, jokers: ['pawned_necklace'] }),
  T('court', 'The Whole Court', 'Nothing but faces and aces, so every card is a challenge, and {40 piles} to a round. You already own the {Barred Gate}', { deck: 'faces', rules: { piles: 40 }, jokers: ['barred_gate'] }),
];
export const LIE_TRIALS = [
  T('liars', 'Six Liars', 'Six rivals at every table, 7 cards each, all of them {racing you to the bet}. You start with a {False Friend}', { rules: { rivals: 6, rivalsMin: 6, handSize: 7, race: true, raceCards: 11, rivalOut: 'stay' }, jokers: ['false_friend'] }),
  T('three_lies', 'Three Lies', 'You may tell {3 lies} a round. After that, they always know. The night is over after {13 laps}', { rules: { lies: 3, dawn: 13, patience: 13 } }),
  T('blink', 'Do Not Blink', '{2 seconds} to call, {5 seconds} to play, and one rival at a time who races you to the bet', { heart: 2, rules: { callClock: 2000, turnClock: 5000, rivals: 1, race: true, raceCards: 33 } }),
  T('thief_face', 'The Face of a Thief', 'Nobody has ever trusted you. Rivals call {about twice as often}, and they race you to the bet', { heart: 2, rules: { trust: 0.45, race: true, raceCards: 22 } }),
  T('stone_faces', 'Stone Faces', '{Half the tells} at the table are for show, and rivals race you to the bet', { heart: 2, rules: { fakeTells: 0.8, race: true, raceCards: 28 } }),
  T('heavy_hands', 'Heavy Hands', '{20 cards} each, one rival at a time, and a race to the bet', { rules: { handSize: 20, rivals: 1, race: true, raceCards: 26 } }),
  T('caught_again', 'Caught Again', 'Get caught and you draw {4 cards} on top of the pile, and 2 more each time. Rivals race you to the bet', { heart: 2, rules: { caughtDraw: 4, caughtGrow: 2, race: true, raceCards: 25 } }),
  T('rising_water', 'Rising Water', 'Everybody draws {2 cards} every lap, and after {16 laps} the table is under water', { heart: 2, rules: { toll: 2, dawn: 16, patience: 16 } }),
  T('open_door', 'The Open Door', 'The round ends the moment a rival is {out of cards}, and everybody starts with 6. You already own the {Doorstop}', { heart: 3, rules: { rivalOut: 'end', handSize: 6, rivals: 3 }, jokers: ['doorstop'] }),
  T('long_memory', 'Long Memories', 'Suspicion {never fades}, rivals race you to the bet, and you start with a {Loud Mouth}', { heart: 2, rules: { fade: 0, race: true, raceCards: 24 }, jokers: ['loud_mouth'] }),
  T('saint', 'The Saint', 'You own {Temple Oath} and {Honest Merchant}. Win it with the truth', { heart: 4, rules: { raceCards: 23 }, jokers: ['temple_oath', 'honest_merchant'] }),
  T('blind_faith', 'Half a Hand', 'Half your cards are {face down}, and three rivals race you to the bet', { deck: 'blindfold', heart: 2, rules: { race: true, raceCards: 27, rivals: 3, rivalsMin: 2 } }),
];
export const TRIALS = { slap: SLAP_TRIALS, lie: LIE_TRIALS };
