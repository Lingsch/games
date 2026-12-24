// Every table rule in one plain object. A heart (difficulty level) is a set of changes to it, and each heart keeps
// the changes of the ones below. The test panel and jokers can change any of it in the middle of a round.

export const BASE_RULES = {
  // dealing
  deal: 'tap',          // 'tap': you flip your cards. 'timer': you flip, but not forever. 'beat': cards deal themselves
  flipTime: 2600,       // timer: ms before your card flips itself
  pace: 900,            // ms between cards that play themselves
  flight: 130,          // ms from leaving a stack to lying face up
  rest: 550,            // ms of quiet after a pile is taken
  grace: 1000,          // ms to slap after an unanswered challenge, before the pile is taken
  // rivals
  rivals: 1,            // most rivals at a table
  rivalsMin: 1,         // rivals at the first table
  quick: [1600, 1050],  // how long rivals take to slap, first gate and last gate
  slips: 1,             // how often rivals miss and slap wrong
  bluffs: 0.5,          // how often rivals who bluff do it. Over 1, everybody does
  rivalsReturn: false,  // knocked out rivals can slap back in
  // penalties
  burn: 1,              // cards a wrong slap costs
  burnGrow: 0,          // and this many more for every wrong slap you already made this round
  strikes: 3,           // wrong slaps you get while you have no cards
  comebacks: -1,        // times you can slap back in per round. -1 is no limit
  comebackCards: 24,    // how many cards you get to do it
  // pressure
  race: false,          // rivals score too, first to the bet takes the round
  raceCards: 72,        // how many cards' worth of piles a rival needs to reach the bet
  lap: 40,              // cards dealt at the table per lap
  hurry: 0,             // each lap deals this much faster
  toll: 0,              // cards everyone pays into the pot each lap
  slaps: 0,             // slaps you get per round, 0 for no limit
  piles: 0,             // piles until the round is over, 0 for no limit
  restless: 160,        // after this many cards even a calm table starts to hurry, so nobody can grind for ever
  dawn: 600,            // and after this many the night is over and the round is lost
  // winning
  sweep: true,          // holding every card wins the round
  bets: 1,              // size of the bets
  // the pile
  order: 'same',        // 'same': won piles keep their order. 'shuffle': your stack is shuffled
  deadScore: false,     // burned cards are worth chips too
  shared: false,        // one deck split between everybody
  chances: { 1: 4, 13: 3, 12: 2, 11: 1 },
  // slap timing: up to these times, and what they are worth
  perfect: 420, great: 700,
  perfectMult: 1.25, greatMult: 1.1,
  forgive: 160,         // ms in which slapping the card before the newest one costs nothing
  darkAfter: 0,         // ms until pile cards hide their faces, 0 for never
};

export const HEARTS = [
  { key: 'feather', name: 'Feather',  text: 'One slow rival, and you flip your own cards. Out of cards? Slap back in as often as you like.', rules: {} },
  { key: 'reed', name: 'Reed',     text: 'Wait too long and your card flips itself. Up to two rivals.', rules: { deal: 'timer', rivals: 2, quick: [1450, 900] } },
  { key: 'clay', name: 'Clay',     text: 'Every wrong slap burns one more card than the last. You can slap back in twice a round.', rules: { burnGrow: 1, quick: [1300, 780], comebacks: 2 } },
  { key: 'granite', name: 'Granite',  text: 'The race: rivals score their piles too, and the first to the bet takes the round. Up to three rivals.', rules: { race: true, rivals: 3, quick: [1200, 700] } },
  { key: 'bronze', name: 'Bronze',   text: 'Cards deal themselves on the beat. You can slap back in once a round. Up to four rivals.', rules: { deal: 'beat', rivals: 4, pace: 1000, quick: [1100, 620], comebacks: 1 } },
  { key: 'lead', name: 'Lead',     text: 'The deal gets faster every 40 cards, and every rival fakes slaps. Up to five rivals.', rules: { hurry: 0.08, rivals: 5, bluffs: 1.5, quick: [1020, 560] } },
  { key: 'gold', name: 'Gold',     text: 'You get 25 slaps a round, and everyone pays a card into the pile every 40 cards.', rules: { slaps: 25, toll: 1, quick: [1010, 550] } },
  { key: 'devourer', name: 'Devourer', text: 'A round ends after 50 piles, and there is no slapping back in. Up to six rivals.', rules: { rivals: 6, rivalsMin: 2, piles: 50, comebacks: 0, quick: [940, 500] } },
];
HEARTS.forEach((h, i) => { h.id = h.n = i + 1; });

const copy = o => JSON.parse(JSON.stringify(o));

// The full rules of heart n, with anything else laid on top
export function levelRules(n = 1, more = {}) {
  const out = copy(BASE_RULES);
  for (const h of HEARTS.slice(0, Math.max(1, Math.min(8, n)))) Object.assign(out, copy(h.rules));
  return Object.assign(out, copy(more || {}));
}

// How long a middling rival takes to slap at this gate
export function rivalPace(rules, gate = 1) {
  const [a, b] = Array.isArray(rules.quick) ? rules.quick : [rules.quick, rules.quick];
  const k = Math.max(0, Math.min(1.6, (gate - 1) / 7));
  return a * Math.pow(b / a, k);
}
