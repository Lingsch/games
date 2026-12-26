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
  west('cut','Thumb Cut','Two of each rank. Odd ranks are Hearts and Spades. Even ranks are Clubs and Diamonds.',
    'AS 2D 5H', twoOfEach, 1, 'derby'),
  west('number','Cattle Drive','Only 2 through 10. There are no aces to soften a hit.',
    '3H 10S 8C', ranks(2,3,4,5,6,7,8,9,10), .9, 'sunset'),
  west('odd','Odd Trail','Aces, odd numbers, Jacks and Kings. Only a face card and ace make 21 on the deal.',
    'AS 5D KH', ranks(1,3,5,7,9,11,13), 1, 'penny'),
  west('even','Even Trail','Only even numbers and Queens. Add an odd card or change a rank to make 21.',
    '2H 8S QD', ranks(2,4,6,8,10,12), .77, 'odd'),
  west('splitrail','Split Rail','Black cards are 2 through 6. Red cards are 7 through King. Both colors keep their aces.',
    '2S 8H AD', () => full().filter(c => c.rank===1 || red(c)!==low(c)), 1, ['sunset','derby']),
  west('twilight','Night Express','Two of each 2 through 6 and two of each 10. All other ranks appear once per suit.',
    '5S 5S 10H', extra(2,3,4,5,6,10), .98, 'cut'),
  west('royals','Royal Mail','Every face card becomes an ace. Tens still make naturals.',
    'AH AS 10D', dress(face, {rank:1}), 1, 'aces'),
  west('stamp','Dead Man’s Draw','Twice as many 8s and 9s. Four extra 10s. Only one set of aces.',
    '9D 9D 10C', extra(8,9,10), .93, 'high'),

  // Marks and materials only appear at the start on these specialty decks.
  west('sevens','Lucky Sevens','Eight extra 7s. Every 7 has Lucky 21 for ×1.4 Boost on a winning 21.',
    '7H 7D 7H', dress(one(7), {mark:'twentyone'}, extra(7,7)), 1.04, 'number'),
  west('glasspass','Glass Pass','All face cards are Glass. Each scores ×1.5 Boost but may shatter for good.',
    'KS~alabaster QD~alabaster JH~alabaster', dress(face, {up:'alabaster'}), 1.1, collection(4)),
  west('railroad','Iron Horse','The 8s, 9s and 10s are Rail Iron. Park one in your sleeve for ×1.2 Boost on wins.',
    '8H~iron 9D~iron 10C~iron', dress(c => c.rank>=8 && c.rank<=10, {up:'iron'}), 1.04, 'twilight'),
  west('quarry','Lead Mine','The 5s become Lead. They count as zero for both players and add 60 Base when you win.',
    '5H~basalt 5C~basalt 9D', dress(one(5), {up:'basalt'}), 1.08, 'glasspass'),
  west('salts','Silver Creek','Every 2, 3 and 4 is Silver. Each one in your winning hand removes 1 heat.',
    '2H~natron 3D~natron 4C~natron', dress(c => c.rank>=2 && c.rank<=4, {up:'natron'}), 1.02, 'colt'),
  west('opal','Painted Mesa','Aces and Queens are Opal. Each counts as every suit.',
    'AD~malachite 9S QH~malachite', dress(c => c.rank===1 || c.rank===12, {up:'malachite'}), 1.05, 'splitrail'),
  west('prospect','Gold Pan','The 9s and 10s carry Silver Dollar marks. Each pays 1 gold the first time it scores per table.',
    '9H 9S 10D', dress(c => c.rank===9 || c.rank===10, {mark:'stake'}), 1.03, 'stamp'),
  west('switchback','Switchback','Every 2 through 6 bears a Spur. Each adds 4 Boost if you stand at a positive count.',
    '2S 4D 6C', dress(low, {mark:'spur'}), 1.11, 'railroad'),
  west('sundowner','Sundowner','Queens and Kings carry Sundown marks. Each adds 35 Base at 3 or more heat.',
    'QC JD KH', dress(c => c.rank>=12, {mark:'shade'}), 1.03, 'salts'),
  west('cactus','Prickly Pass','An extra ace in each suit. Every ace bears a Prickly Pear for ×1.35 Boost after a swap.',
    'AD AD 7C', dress(one(1), {mark:'cactus'}, extra(1)), 1.06, 'royals'),
  west('clean','Clean Hands','All black number cards have Clean Cuffs. Each adds 3 Boost on an honest win.',
    '3C 7S 9S', dress(c => !red(c) && c.rank>=2 && c.rank<=10, {mark:'deputy'}), 1.09, clear(2,'Drifter')),
  west('trailboss','Boss Run','Every red face card carries a Trail Boss mark, adding 40 Base against gatekeepers.',
    'JH KD QD', dress(c => red(c) && face(c), {mark:'trailboss'}), 1.04, collection(9)),
  west('bronco','Bronco','All 6s, 7s and 8s are branded red. They score an extra time.',
    '6D 7C 8S', dress(c => c.rank>=6 && c.rank<=8, {seal:'red'}), 1.04, ['sevens','cactus']),
  west('post','Pony Express','Each King has a Blue Brand. Win a table holding one to earn a Wanted Poster if you have room.',
    'KD KH KC', dress(one(13), {seal:'blue'}), 1.02, ['prospect','opal']),
  west('hardscrabble','Hard Country','Aces to 8s. Three fewer deals in a run. Wagon Wheel 4s and 5s each add 5 Boost on wins with four or more cards.',
    'AH 4C 5S', dress(c => c.rank===4 || c.rank===5, {mark:'wheel'}, ranks(1,2,3,4,5,6,7,8)), 1, ['colt','even']),
  west('roulette','Glass River','Twice as many aces and 10s. Every one carries Glass Jaw for ×1.65 Boost with a chance to break.',
    '10H AC 10H', dress(c => c.rank===1 || c.rank===10, {mark:'glassjaw'}, extra(1,10)), 1.19, ['glasspass','royals']),

  // Exchange time at the table for a different amount of risk in the sleeve.
  west('curfew','Curfew','One fewer deal. You can take 2 more heat before inspection.',
    '2H KS 9D', full, .89, clear(3,'Scout'), {deals:-1,maxHeat:2}),
  west('patrol','Border Patrol','One extra deal. Inspection comes at 1 less heat.',
    'KD 7H 3S', full, 1.04, 'clean', {deals:1,maxHeat:-1}),
  west('backdoor','Back Door','Swaps cost 1 less heat. You lose one deal and all four aces.',
    '4C 10C QD', ranks(2,3,4,5,6,7,8,9,10,11,12,13), .87, ['curfew','sundowner'], {deals:-1,cost:-1}),
  west('lastcall','Last Call','Two fewer deals. Every 10 and face card adds 35 Base on a winning two-card hand.',
    '10S JH QC', dress(c => c.rank>=10, {mark:'fence'}), .87, collection(18), {deals:-2}),
  // The final four open through wins with specific shoes or wider mastery.
  west('crossroads','Crossroads','A positive count gives red 4s through 6s +4 Boost each. A negative count gives black tens and faces +32 Base each.',
    '4H 6D KS', dress(c => red(c) && c.rank>=4 && c.rank<=6, {mark:'spur'},
      dress(c => !red(c) && c.rank>=10, {mark:'mine'})), 1.09, ['switchback','sundowner']),
  west('silverline','Silver Line','Swaps cost 1 extra heat. Every 7, 8 and 9 is Silver and cools 1 heat on a win.',
    '7C~natron 8H~natron 9D~natron', dress(c => c.rank>=7 && c.rank<=9, {up:'natron'}), .96,
    ['salts','clean'], {cost:1}),
  west('faro','Faro','Only aces, 2s, 3s, 4s, 7s, 8s, 9s, tens and Kings. Twice as many 7s as any other rank.',
    '7S 7S KH', ranks(1,2,3,4,7,7,8,9,10,13), 1.03, collection(14)),
  west('redrock','Red Rock','Only Hearts and Clubs. Both 9s are Glass. Each gives ×1.5 Boost on a win but can shatter.',
    '9H~alabaster 9C~alabaster KH', dress(one(9), {up:'alabaster'}, onlySuits(['H','C'])), 1.14, ['crossroads','silverline']),
];
