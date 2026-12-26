// Crooked 21 uses one shared shoe. The dealer can draw any of the fancy cards
// too. Give every physical copy its own id so a shatter only removes one.
import { full, onlyRanks, onlySuits, twoOfEach } from '../recipes.js';

const ranks = (...rs) => onlyRanks(rs);
const extra = (...rs) => () => [...full(), ...ranks(...rs)()];
const dress = (when, bonus, cards = full) => () => cards().map(c => when(c) ?
  { ...c, ...bonus } : c);
const red = c => c.suit === 'H' || c.suit === 'D';
const face = c => c.rank > 10;
const one = rank => c => c.rank === rank;
const low = c => c.rank >= 2 && c.rank <= 6;
const routes = {
  bootleg:'Bootleg', derby:'Black Derby', sunset:'Red Sunset', penny:'Penny Ante',
  aces:'Aces High', colt:'Six Shooter', high:'High Stakes',
};
function west(id, name, text, sample, cards, bets, goal, rules) {
  const recipe = () => cards().map((c, n) => ({ ...c, id:'c'+n }));
  routes[id] = name;
  let need, words;
  if (typeof goal === 'string') {
    need = { winDeck:goal };
    words = 'Win with ' + routes[goal];
  } else if (Array.isArray(goal)) {
    need = { winDecks:goal };
    words = 'Win with both ' + goal.map(key => routes[key]).join(' and ');
  } else {
    need = goal.need;
    words = goal.text;
  }
  return { id, name, text, sample, recipe, cards:recipe, bets, need, goal:words,
    n:recipe().length, rule:[], tableRules:rules };
}
const collection = n => ({ need:{decks:n}, text:'Win with ' + n + ' different Cheat decks' });
const clear = (n,name) => ({ need:{winHeart:n}, text:'Win on ' + name + ' or harder' });

export const westDecks = [
  // Different rank distributions change the meaning of a running count.
  west('cut','Thumb Cut','Hearts and Spades have A, 3, 5, 7, 9, J, K. Clubs and Diamonds have 2, 4, 6, 8, 10, Q.',
    'AS 2D 5H', twoOfEach, 1, 'derby'),
  west('number','Cattle Drive','Only 2s through 10s. No aces or face cards.',
    '3H 10S 8C', ranks(2,3,4,5,6,7,8,9,10), .9, 'sunset'),
  west('odd','Odd Trail','Only aces, 3s, 5s, 7s, 9s, Jacks and Kings.',
    'AS 5D KH', ranks(1,3,5,7,9,11,13), 1, 'penny'),
  west('even','Even Trail','Only 2s, 4s, 6s, 8s, 10s and Queens. 20 is the highest safe total.',
    '2H 8S QD', ranks(2,4,6,8,10,12), .77, 'odd'),
  west('splitrail','Split Rail','Black suits have aces and 2s through 6s. Red suits have aces and 7s through Kings.',
    '2S 8H AD', () => full().filter(c => c.rank===1 || red(c)!==low(c)), 1, ['sunset','derby']),
  west('twilight','Night Express','Twice as many 2s, 3s, 4s, 5s, 6s and 10s as usual.',
    '5S 5S 10H', extra(2,3,4,5,6,10), .98, 'cut'),
  west('royals','Royal Mail','All Jacks, Queens and Kings become aces. Only 10s can pair with an ace for 21.',
    'AH AS 10D', dress(face, {rank:1}), 1, 'aces'),
  west('stamp','Dead Man’s Draw','Twice as many 8s, 9s and 10s as usual.',
    '9D 9D 10C', extra(8,9,10), .93, 'high'),

  // Marks and materials only appear at the start on these specialty decks.
  west('sevens','Lucky Sevens','Start with twelve 7s. Each 7 in a winning 21 gives ×1.4 Boost.',
    '7H 7D 7H', dress(one(7), {mark:'twentyone'}, extra(7,7)), 1.04, 'number'),
  west('glasspass','Glass Pass','All face cards are Glass. Each scores ×1.5 Boost with a 1 in 6 chance to break.',
    'KS~alabaster QD~alabaster JH~alabaster', dress(face, {up:'alabaster'}), 1.1, collection(4)),
  west('railroad','Iron Horse','Keep an 8, 9 or 10 in your sleeve for ×1.2 Boost on every win.',
    '8H~iron 9D~iron 10C~iron', dress(c => c.rank>=8 && c.rank<=10, {up:'iron'}), 1.04, 'twilight'),
  west('quarry','Lead Mine','5s have no suit and count as zero toward 21. Each scores +60 Base.',
    '5H~basalt 5C~basalt 9D', dress(one(5), {up:'basalt'}), 1.08, 'glasspass'),
  west('salts','Silver Creek','Each 2, 3 or 4 in your winning hand removes 1 heat.',
    '2H~natron 3D~natron 4C~natron', dress(c => c.rank>=2 && c.rank<=4, {up:'natron'}), 1.02, 'colt'),
  west('opal','Painted Mesa','Aces and Queens count as every suit.',
    'AD~malachite 9S QH~malachite', dress(c => c.rank===1 || c.rank===12, {up:'malachite'}), 1.05, 'splitrail'),
  west('prospect','Gold Pan','Each 9 and 10 pays 1 gold the first time it scores per table.',
    '9H 9S 10D', dress(c => c.rank===9 || c.rank===10, {mark:'stake'}), 1.03, 'stamp'),
  west('switchback','Switchback','Each 2 through 6 scores +4 Boost if the count is above zero when you stand.',
    '2S 4D 6C', dress(low, {mark:'spur'}), 1.11, 'railroad'),
  west('sundowner','Sundowner','Each Queen and King scores +35 Base if you stand with at least 3 heat.',
    'QC JD KH', dress(c => c.rank>=12, {mark:'shade'}), 1.03, 'salts'),
  west('cactus','Prickly Pass','Start with eight aces. Win after a swap for ×1.35 Boost per ace in your hand.',
    'AD AD 7C', dress(one(1), {mark:'cactus'}, extra(1)), 1.06, 'royals'),
  west('clean','Clean Hands','Each black 2 through 10 scores +3 Boost if you win without swapping.',
    '3C 7S 9S', dress(c => !red(c) && c.rank>=2 && c.rank<=10, {mark:'deputy'}), 1.09, clear(2,'Drifter')),
  west('trailboss','Boss Run','Against gatekeepers, each red Jack, Queen or King scores +40 Base.',
    'JH KD QD', dress(c => red(c) && face(c), {mark:'trailboss'}), 1.04, collection(9)),
  west('bronco','Bronco','Each 6, 7 and 8 in your winning hand scores twice.',
    '6D 7C 8S', dress(c => c.rank>=6 && c.rank<=8, {seal:'red'}), 1.04, ['sevens','cactus']),
  west('post','Pony Express','Win the table. Each King in your hand or sleeve earns a Wanted Poster if you have room.',
    'KD KH KC', dress(one(13), {seal:'blue'}), 1.02, ['prospect','opal']),
  west('hardscrabble','Hard Country','Only aces through 8s. Three fewer deals per table. Win with 4+ cards for +5 Boost per 4 or 5.',
    'AH 4C 5S', dress(c => c.rank===4 || c.rank===5, {mark:'wheel'}, ranks(1,2,3,4,5,6,7,8)), 1, ['colt','even']),
  west('roulette','Glass River','Eight aces and eight 10s. Each scores ×1.65 Boost with a 1 in 5 chance to break.',
    '10H AC 10H', dress(c => c.rank===1 || c.rank===10, {mark:'glassjaw'}, extra(1,10)), 1.19, ['glasspass','royals']),

  // Exchange time at the table for a different amount of risk in the sleeve.
  west('curfew','Curfew','One fewer deal per table. The inspection limit rises by 2 heat.',
    '2H KS 9D', full, .89, clear(3,'Scout'), {deals:-1,maxHeat:2}),
  west('patrol','Border Patrol','One extra deal per table. The inspection limit drops by 1 heat.',
    'KD 7H 3S', full, 1.04, 'clean', {deals:1,maxHeat:-1}),
  west('backdoor','Back Door','No aces. One fewer deal per table. Each swap costs 1 less heat.',
    '4C 10C QD', ranks(2,3,4,5,6,7,8,9,10,11,12,13), .87, ['curfew','sundowner'], {deals:-1,cost:-1}),
  west('lastcall','Last Call','Two fewer deals per table. Win with two cards for +35 Base per 10 or face card.',
    '10S JH QC', dress(c => c.rank>=10, {mark:'fence'}), .87, collection(18), {deals:-2}),
  // The final four open through wins with specific shoes or wider mastery.
  west('crossroads','Crossroads','At Stand, a positive count gives +4 Boost per red 4, 5 or 6. A negative count gives +32 Base per black 10 or face card.',
    '4H 6D KS', dress(c => red(c) && c.rank>=4 && c.rank<=6, {mark:'spur'},
      dress(c => !red(c) && c.rank>=10, {mark:'mine'})), 1.09, ['switchback','sundowner']),
  west('silverline','Silver Line','Swaps cost 1 extra heat. Each 7, 8 or 9 in your winning hand removes 1 heat.',
    '7C~natron 8H~natron 9D~natron', dress(c => c.rank>=7 && c.rank<=9, {up:'natron'}), .96,
    ['salts','clean'], {cost:1}),
  west('faro','Faro','No 5s, 6s, Jacks or Queens. Twice as many 7s as usual.',
    '7S 7S KH', ranks(1,2,3,4,7,7,8,9,10,13), 1.03, collection(14)),
  west('redrock','Red Rock','Only Hearts and Clubs. Both 9s score ×1.5 Boost with a 1 in 6 chance to break.',
    '9H~alabaster 9C~alabaster KH', dress(one(9), {up:'alabaster'}, onlySuits(['H','C'])), 1.14, ['crossroads','silverline']),
];
