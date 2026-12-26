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
  T('stair', 'The Long Stair', 'Only climbs count, and the night is over after {210 cards}. {Sinuhe the Leaper} joins you', { deck: 'ascending', heart: 3, rules: { dawn: 210 }, jokers: ['broken_stair'] }),
  T('borrowed', 'Borrowed Money', 'Start {20 gold} in debt with {Kawit the Pawnbroker}, and get {24 slaps} a round to pay it off', { heart: 2, gold: -20, rules: { slaps: 24 }, jokers: ['pawned_necklace'] }),
  T('court', 'The Whole Court', 'Nothing but faces and aces, so every card is a challenge, and {40 piles} to a round. {Bak the Gate Guard} joins you', { deck: 'faces', rules: { piles: 40 }, jokers: ['barred_gate'] }),
  T('masons', 'The Mason’s Wager', 'Outside ranks add up to the middle? Slap a Pyramid. {Ptah} rewards variety. Just {14 slaps} each round.', {deck:'floodplain',heart:3,jokers:['ptah'],rules:{slaps:14}}),
  T('twilight', 'Last Light', 'End on red, then black, then red again at each gate. Tap {Atum} to quadruple one pile. Night falls after {170 cards}.', {deck:'sunbark',heart:2,jokers:['atum'],rules:{dawn:170}}),
  T('sandclock', 'The Sand Clock', 'Slap one step up or down. Cards flip every {700 ms}. {Khonsu} rewards perfect timing. You have {24 piles}.', {deck:'obelisk',heart:3,jokers:['khonsu'],rules:{deal:'beat',pace:700,piles:24}}),
];
export const LIE_TRIALS = [
  T('liars', 'Full Barn', 'Six rivals at every table, 7 cards each, all of them {racing you to the bet}. You start with {Fencepost Felix}', { rules: { rivals: 6, rivalsMin: 6, handSize: 7, race: true, raceCards: 11, rivalOut: 'stay' }, jokers: ['false_friend'] }),
  T('three_lies', 'Three Bad Eggs', 'You may tell {3 lies} a round. After that, they always know. The night is over after {13 laps}', { rules: { lies: 3, dawn: 13, patience: 13 } }),
  T('blink', 'Rabbit Run', '{2 seconds} to call, {5 seconds} to play, and two rivals racing you to the bet', { heart: 2, rules: { callClock: 2000, turnClock: 5000, rivals: 2, race: true, raceCards: 33 } }),
  T('thief_face', 'Missing Chickens', 'Nobody has ever trusted you. Rivals call {about twice as often}, and they race you to the bet', { heart: 2, rules: { trust: 0.45, race: true, raceCards: 22 } }),
  T('stone_faces', 'Poker Pigs', '{Half the tells} at the table are for show, and rivals race you to the bet', { heart: 2, rules: { fakeTells: 0.8, race: true, raceCards: 28 } }),
  T('heavy_hands', 'Feed Sacks', '{17 cards} each, two rivals, and a race to the bet', { rules: { handSize: 17, rivals: 2, race: true, raceCards: 26 } }),
  T('caught_again', 'Barbed Wire', 'Get caught and you draw {4 cards} on top of the pile, and 2 more each time. Rivals race you to the bet', { heart: 2, rules: { caughtDraw: 4, caughtGrow: 2, race: true, raceCards: 25 } }),
  T('rising_water', 'The Creek Rises', 'Everybody draws {2 cards} every lap, and after {16 laps} the table is under water', { heart: 2, rules: { toll: 2, dawn: 16, patience: 16 } }),
  T('open_door', 'The Open Gate', 'The round ends the moment a rival is {out of cards}, and everybody starts with 6. {Latch the Bulldog} joins you', { heart: 3, rules: { rivalOut: 'end', handSize: 6, rivals: 3 }, jokers: ['doorstop'] }),
  T('long_memory', 'Small Town', 'Suspicion {never fades}, rivals race you to the bet, and you start with {Claxon the Cockerel}', { heart: 2, rules: { fade: 0, race: true, raceCards: 24 }, jokers: ['loud_mouth'] }),
  T('saint', 'Honor System', '{Scout the Sheepdog} and {Fair Deal Fern} join you. Win it with the truth', { heart: 4, rules: { raceCards: 23 }, jokers: ['temple_oath', 'honest_merchant'] }),
  T('blind_faith', 'Blind as a Bat', 'Half your cards are {face down}, and three rivals race you to the bet', { deck: 'blindfold', heart: 2, rules: { race: true, raceCards: 27, rivals: 3, rivalsMin: 2 } }),
  T('cider', 'Cider Press', 'Play one true card for the orchard bonus. {Dolly} rewards different moves. After {5 lies} they always know. Finish in {15 laps}.', {deck:'orchard',heart:3,jokers:['wool_spinner'],rules:{lies:5,dawn:15,patience:15}}),
  T('rumor', 'After Dark', 'No tells. Watch the exposed cards and let {Ace} triple your Catches and Baits. You have {3 seconds} to call and {14 laps} to win.', {deck:'lantern_walk',heart:3,jokers:['barnstormer'],rules:{callClock:3000,dawn:14,patience:14}}),
  T('gavel', 'Going Twice', 'Three rivals race you to the bet at regular tables. {Pip} rewards the first Catch or Bait each round. Start with {2 gold}.', {deck:'market_day',heart:4,gold:2,jokers:['silo_king'],rules:{rivals:3,rivalsMin:3,race:true,raceCards:23}}),
];
export const CHEAT_TRIALS = [
  T('rail','Railroad Math','Start with {Ledger Len}. Win 8 gates with just 7 deals per regular table.',{jokers:['ledger'],rules:{deals:7}}),
  T('twin','Two Shoes','Bootleg on Drifter. Two decks, 7 deals and {Billy Brass}.',{deck:'bootleg',heart:2,jokers:['spurs'],rules:{deals:7}}),
  T('honest','Sunday Service','An inspection at 3 heat. Every swap adds 3. Stay cool for {Lockbox Lula}.',{rules:{cost:3,maxHeat:3},jokers:['safe']}),
  T('hurry','Last Train','Five deals per regular table. Start with {Lasso Larry} and 8 gold.',{rules:{deals:5},gold:8,jokers:['lasso']}),
  T('low','Small Change','Penny Ante on Scout. Start with {Saddle Sal}. No tens or faces.',{deck:'penny',heart:3,jokers:['saddle']}),
  T('watch','Under Watch','Each swap costs 3 heat. Start with {Silk Delia} on Ranger.',{heart:4,jokers:['sleeves'],rules:{cost:3}}),
  T('aces','Ace in the Hole','Eight extra aces. Seven deals. Start on Deputy with {Ledger Len}.',{deck:'aces',heart:5,rules:{deals:7},jokers:['ledger']}),
  T('black','Midnight Run','Black Derby on Sheriff with 3 gold and {Lasso Larry}.',{deck:'derby',heart:6,gold:3,jokers:['lasso']}),
  T('red','Red River','Red Sunset on Marshal. Two gold and {Colt Hayes}.',{deck:'sunset',heart:7,gold:2,jokers:['colt']}),
  T('dust','Six Feet Deep','Six Shooter on Sheriff with 6 deals. {Saddle Sal} pays for long hands.',{deck:'colt',heart:6,rules:{deals:6},jokers:['saddle']}),
  T('big','High Noon','High Stakes on Marshal. A swap costs 3 heat. Look for a natural.',{deck:'high',heart:7,rules:{cost:3},jokers:['pocket']}),
  T('last','The Last Outlaw','Outlaw. Six deals per regular table and just 1 gold. Bring {Ledger Len} and {Silk Delia}.',{heart:8,gold:1,jokers:['ledger','sleeves'],rules:{deals:6}}),
  T('fork', 'Fork in the Road', 'Seven deals per regular table. Follow the count with {Raven Rose}. Stay honest below zero or swap above zero for ×3 Boost on a win.', {deck:'crossroads',heart:5,jokers:['raven'],rules:{deals:7}}),
  T('lowball', 'Lowball', 'Seven deals per regular table. Stand low with {Maverick Miles} for ×4 Boost on wins at 18 or less. Inspection at 4 heat.', {deck:'faro',heart:4,jokers:['maverick'],rules:{deals:7,maxHeat:4}}),
  T('landslide', 'Landslide', 'Seven deals per regular table and a tiny shoe. When the dealer busts, {Grizzly Boone} doubles your Base. At 25 or higher, he quadruples it.', {deck:'redrock',heart:3,jokers:['grizzly'],rules:{deals:7}}),
];
export const TRIALS = { cheat:CHEAT_TRIALS, slap: SLAP_TRIALS, lie: LIE_TRIALS };
