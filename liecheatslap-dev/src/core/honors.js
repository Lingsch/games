// Read only the numbers already banked by the game. These rewards never
// enter the decks, run state, random streams or ordinary unlock queues.
import { cast } from './cast.js';
import { completion } from './progress.js';

const games = ['lie', 'cheat', 'slap'];
const local = {
  lie: [
    ['hen', 'Henhouse Guard', 'Catch 12 lies.', 'stats', 'catches', 12],
    ['fox', 'Sly as a Fox', 'Get away with 60 lies.', 'stats', 'liesPassed', 60],
    ['apple', 'Honest to the Core', 'Win 5 tables without lying.', 'stats', 'honestRounds', 5],
    ['gate', 'Gate Crasher', 'Catch 5 rivals bluffing with their last cards.', 'combos', 'gatecrash', 5],
    ['bell', 'Supper Bell', 'Win 12 tables by emptying your hand.', 'stats', 'emptied', 12],
  ],
  cheat: [
    ['ace', 'Born Lucky', 'Win with 21 natural blackjacks.', 'stats', 'naturals', 21],
    ['fire', 'Hot Hand', 'Win 5 consecutive deals at one table.', 'best', 'streak', 5],
    ['shoe', 'Second Chance', 'Swap out of 30 busts and win those deals.', 'stats', 'bustSaves', 30],
    ['return', 'Comeback Kid', 'Score 25 Turnabouts.', 'combos', 'turnabout', 25],
    ['hat', 'Straight Shooter', 'Win 150 deals without swapping.', 'combos', 'honest', 150],
  ],
  slap: [
    ['sun', 'High Sun', 'Land 25 perfect slaps.', 'stats', 'perfects', 25],
    ['crook', 'Royal Decree', 'Win 35 face card challenges.', 'stats', 'challenges', 35],
    ['ankh', 'Life After Death', 'Slap back in 10 times.', 'stats', 'comebacks', 10],
    ['pyramid', 'Master Builder', 'Slap 10 Pyramids.', 'combos', 'pyramid', 10],
    ['eye', 'All Seeing', 'Beat 15 gatekeepers without a wrong slap.', 'stats', 'cleanKeepers', 15],
  ],
};
const names = {
  lie: ['County Champion', 'First Harvest', 'Best in Show', 'Golden Fleece', 'Barn Owl', 'Blue Ribbon', 'Lord of the Land'],
  cheat: ['Riverboat Ace', 'First Bounty', 'The Law', 'Mother Lode', 'The Archivist', 'Eight Ball', 'King of the West'],
  slap: ['Nile Voyager', 'First Offering', 'Sphinx Keeper', 'Golden Scarab', 'Royal Scribe', 'Eight Gates', 'Crown of Egypt'],
};
function badge(mode, symbol, name, goal, value, need) {
  const have = Math.min(need, Math.max(0, Number(value?.uses ?? value) || 0));
  return {id:mode+'.'+symbol, mode, symbol, name, goal, have, need, earned:have>=need};
}
export function honors(profile, trials = {}) {
  const book = {}, shared = [];
  let winners = 0, won = 0, tables = 0, cleared = 0, stars = 0;
  for (const game of games) {
    const g = profile.s[game], c = completion(profile, game, trials);
    if (g.wins) winners++;
    won += c.trials[0]; tables += c.trials[1];
    cleared += c.checks[0]; stars += c.checks[1];
    const mode = local[game].map(([symbol, name, goal, from, key, n]) =>
      badge(game, symbol, name, goal, g[from]?.[key], n));
    const milestones = [
      ['cup','Win a full run.',g.wins,1],
      ['flag','Beat your first trial.',c.trials[0],1],
      ['shield','Beat every trial in this game.',...c.trials],
      ['gem','Find every ' + cast[game].legend + '.',...c.legends],
      ['book','Find every collection entry.',...c.collection],
      ['eight','Win all eight difficulties with one deck.',c.mastered[0],1],
      ['crown','Win every difficulty on every deck.',...c.checks],
    ];
    milestones.forEach(([symbol, goal, value, need], i) =>
      mode.push(badge(game, symbol, names[game][i], goal, value, need)));
    book[game] = mode;
  }
  shared.push(badge('all','three','Triple Threat','Win a run in each game.',winners,3),
    badge('all','trail','Trailblazer','Beat every trial across all three games.',won,tables),
    badge('all','world','World Champion','Win every deck difficulty across all three games.',cleared,stars));
  const first = [...games.flatMap(g=>book[g]),...shared];
  shared.push(badge('all','grand','Grandmaster','Earn every other achievement.',first.filter(x=>x.earned).length,first.length));
  const grand = shared[shared.length-1];
  return {...book, all:shared, earned:grand.have + Number(grand.earned), total:first.length+1};
}
export function equipped(book, mode, id) {
  return [...book[mode],...book.all].find(a=>a.earned && a.id===id);
}
