// Every table rule of Lie in one plain object. A heart is a set of changes to it and keeps the changes of those below.
// The test panel and jokers can change any of it in the middle of a round.
import { HEARTS as WORDS } from '../../content/lie.js';

export const BASE_RULES = {
  handSize: 12,         // cards dealt to everybody, if there are enough
  rivalCards: 0,        // and so many more to each rival
  mercy: 0,             // how often a round a rival who runs out of cards draws four more instead of leaving
  // time
  think: 1500,          // ms a rival takes over a turn
  window: 1300,         // ms rivals at least have to call a play
  callClock: 0,         // ms you have to call, 0 for as long as you like
  clockShrink: 0,       // share of the call clock lost each lap
  clockLeast: 1500,     // and it never shrinks below this
  turnClock: 0,         // ms you have for your turn, 0 for as long as you like
  reveal: 1100,         // ms between a call and the cards being turned over
  // rivals
  rivals: 2, rivalsMin: 2,
  trust: 1.25,          // higher, and rivals call less
  fakeTells: 0,         // how often they show their tell on purpose
  fade: 0.25,           // share of suspicion that fades each lap
  miss: 'caller',       // who misses their next turn: 'caller' whoever called wrong (you can't call until then either), 'all' whoever takes the pile, false nobody
  rivalOut: 'last',     // when a rival goes out: 'last' gives you one last turn, 'end' ends it on the spot, 'stay' the others play on
  // pressure
  caughtDraw: 0,        // cards you draw when you are caught
  caughtGrow: 0,        // and this many more each time
  race: false,          // rivals score too, first to the bet takes the round
  raceCards: 26,        // how many cards a rival has to get away with to reach the bet
  lies: 0,              // lies you may tell in a round before every one of them is called, 0 for no limit
  toll: 0,              // cards everybody draws each lap
  weight: 0.05,         // x mult less for every card you hold over what everybody was dealt, and more for every one under
  bets: 1,
  heat: 4,              // cards already on the pile per +1 mult
  nerve: 0.4,           // x mult more for every false card that gets past them
  crowd: 0.4,           // x mult more for your own plays for every rival past the first: a bigger table is harder to fool
  patience: 26,         // after this many laps every play gets called
  dawn: 30,             // and after this many the night is over and the round is lost
};

const CHANGES = [
  { mercy: 1, bets: 1, dawn: 18, patience: 16 },
  { mercy: 0, callClock: 4000, rivals: 2, trust: 1.1, bets: 1.2, dawn: 17, patience: 15 },
  { caughtDraw: 1, caughtGrow: 1, trust: 1, bets: 1.3 },
  { race: true, rivals: 3, raceCards: 30, bets: 1.4 },
  { turnClock: 10000, rivals: 4, trust: 0.95, raceCards: 24, bets: 1.5 },
  { fade: 0, clockShrink: 0.08, rivals: 5, trust: 0.9, raceCards: 21 },
  { lies: 5, toll: 1, raceCards: 17 },
  { rivals: 6, rivalsMin: 3, fakeTells: 0.18, rivalOut: 'end', trust: 0.85, raceCards: 15 },
];
export const HEARTS = WORDS.map((h, i) => ({ ...h, n: i + 1, rules: CHANGES[i] }));

const copy = o => JSON.parse(JSON.stringify(o));
export function levelRules(n = 1, more = {}) {
  const out = copy(BASE_RULES);
  for (const c of CHANGES.slice(0, Math.max(1, Math.min(8, n)))) Object.assign(out, copy(c));
  Object.assign(out, copy(more || {}));
  out.rivals = Math.max(2, Math.min(6, out.rivals));
  out.rivalsMin = Math.max(2, Math.min(out.rivals, out.rivalsMin));
  return out;
}
