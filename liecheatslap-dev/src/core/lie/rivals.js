// How rivals lie, call and give themselves away. The people are in src/content; gatekeepers get their numbers here.
import { RIVALS as PEOPLE } from '../../content/shared.js';
import { BOSSES } from '../../content/lie.js';
import { byId } from '../words.js';

// Keep the stable seat IDs, gates, tells and AI values. Only these neighbors play at the farm.
const FARM = {
  ipuy: ['Pip', 'pond keeper', 'A frog with a hopeless poker face. That grin usually means he had no match.'],
  senu: ['Fleece', 'wool merchant', 'Plays it safe. A hoof to the cheek can mean a bluff.'],
  baki: ['Buster', 'plowman', 'Watch for a tapping hoof before you believe a claim of three.'],
  kawit: ['Clara', 'egg seller', 'Starts chatting about the weather when she has something to hide.'],
  meru: ['Old Ned', 'cart driver', 'He goes stone still just when he needs a lie to pass.'],
  merit: ['Clover', 'dairy maid', 'Usually tells the truth. Watch where she looks when she plays.'],
  nebamun: ['Nib', 'grain inspector', 'Counts kernels for a living. Rubs his nose when the numbers don’t add up.'],
  paneb: ['Bandit', 'coop locksmith', 'A fox who loves a big bluff. He’s in a hurry to get it past you.'],
  tiaa: ['Mabel', 'pond patrol', 'A wing to her cheek might give a lie away. Sometimes she just has an itch.'],
  huya: ['Hoot', 'night watchman', 'Likes to claim one true card. Goes very still when he can’t.'],
  sabu: ['Tucker', 'fence tester', 'A tapping hoof often means this ram is about to try a big lie.'],
  nefer: ['Red', 'morning caller', 'Taps a beat when he thinks he can fool you.'],
  djau: ['Drake', 'pond ferryman', 'He stops to think before he takes a chance.'],
  amenia: ['Hazel', 'butter maker', 'Her eyes drift toward the pasture when she bluffs.'],
  khety: ['Ranger', 'herd dog', 'Quick to call. Even quicker to play when he has to bluff.'],
  sennedjem: ['Bramble', 'brush clearer', 'Tells the truth when he can. Think twice if he takes a long pause.'],
  kenna: ['Jet', 'corn picker', 'Watch his eyes. A glance at the cornfield may mean a big bluff.'],
  pashed: ['Patch', 'night picker', 'Scratches his mask when he sneaks a false card past you.'],
  roma: ['Hamlet', 'truffle trader', 'Claims he’s never told a lie. Just look at that smile.'],
  userhat: ['Gus', 'toll collector', 'Doubts you from the first deal. Taps a foot when he needs you to trust him.'],
  tuya: ['Floss', 'wool grader', 'She can spot a bad yarn. When she spins one, she looks away.'],
  tamit: ['Mittens', 'barn mouser', 'Freezes before a pounce or a bluff. Both happen often.'],
  hori: ['Dash', 'racehorse', 'Loves to rush a handful of bad cards past a sleepy rival.'],
  ankhu: ['Bun', 'root gardener', 'Usually cautious. Freezes like a rabbit in a row of carrots when bluffing.'],
  iti: ['Scout', 'trail guide', 'Slows down for a moment when he’s picked up a bad scent.'],
  henut: ['Vixen', 'egg broker', 'Keep an eye on her. She looks away when she tries a big bluff.'],
  neshi: ['Paddle', 'pond guide', 'Talks through big claims and hopes nobody counts the cards.'],
  bunefer: ['Calico', 'cream taster', 'Wipes a whisker when she’s trying to get away with something.'],
  naunakht: ['Daisy', 'milk inspector', 'Starts suspicious. Watch for a little smile when it’s her turn to bluff.'],
  djehuti: ['Doc', 'country vet', 'Calls often. A long pause is a rare chance to catch him at his own game.'],
};
export const RIVALS = byId(PEOPLE.map(({ id, gate, tell, lie }) => {
  const [name, trade, habit] = FARM[id];
  return { id, gate, tell, lie, name, trade, habit };
}));
export const GATEKEEPERS = byId(BOSSES);

const KEEPERS = {
  nosey:       { honest: 0.8, bold: 0.25, wary: 40, shows: 0.8, slips: 0.08, nerve: 0.5, tell: 'eyes' },
  bonebreaker: { honest: 0.75, bold: 0.4, wary: 45, shows: 0.8, slips: 0.1, nerve: 0.8, tell: 'tap' },
  whiteteeth:  { honest: 0.55, bold: 0.4, wary: 35, shows: 0, slips: 0, nerve: 0.6, tell: 'smile' },
  farstrider:  { honest: 0.75, bold: 0.35, wary: 35, shows: 0.8, slips: 0.1, nerve: 0.7, tell: 'rush' },
  questioner:  { honest: 0.85, bold: 0.2, wary: 50, shows: 0.75, slips: 0.08, nerve: 0.8, tell: 'talk' },
  shades:      { honest: 0.65, bold: 0.35, wary: 40, shows: 0.75, slips: 0.08, nerve: 0.6, tell: 'stiff' },
  blood:       { honest: 0.65, bold: 0.45, wary: 40, shows: 0.75, slips: 0.1, nerve: 0.8, tell: 'touch' },
  behind:      { honest: 0.8, bold: 0.25, wary: 50, shows: 0.72, slips: 0.06, nerve: 0.6, tell: 'pause' },
  fire:        { honest: 0.6, bold: 0.5, wary: 40, shows: 0.75, slips: 0.12, nerve: 0.9, tell: 'tap' },
  doorkeeper:  { honest: 0.85, bold: 0.2, wary: 50, shows: 0.72, slips: 0.05, nerve: 0.5, tell: 'stiff' },
  quiet:       { honest: 0.6, bold: 0.4, wary: 40, shows: 0.7, slips: 0.08, nerve: 0.6, tell: 'eyes' },
  twins:       { honest: 0.65, bold: 0.35, wary: 40, shows: 0.72, slips: 0.1, nerve: 0.6, tell: 'smile' },
  swallower:   { honest: 0.6, bold: 0.6, wary: 40, shows: 0.7, slips: 0.1, nerve: 1, tell: 'touch' },
  weigher:     { honest: 0.75, bold: 0.3, wary: 50, shows: 0.7, slips: 0.06, nerve: 0.7, tell: 'pause' },
  maat_boss:   { honest: 1, bold: 0.05, wary: 60, shows: 0.7, slips: 0.05, nerve: 0.7, tell: 'stiff' },
  anubis_boss: { honest: 0.75, bold: 0.3, wary: 60, shows: 0.65, slips: 0.05, nerve: 0.8, tell: 'eyes' },
  fortytwo:    { honest: 0.7, bold: 0.3, wary: 40, shows: 0.68, slips: 0.08, nerve: 0.6, tell: 'touch' },
};
const PLAIN = { honest: 0.75, bold: 0.3, wary: 35, shows: 0.8, slips: 0.1, nerve: 0.6 };
const HENS = ['Peck', 'Penny', 'Poppy', 'Pearl', 'Peanut', 'Pepper'];

export function styleOf(id) {
  const boss = KEEPERS[id], person = RIVALS[id], raw = boss || (person && person.lie) || PLAIN;
  return { id, boss: !!boss, name: boss ? GATEKEEPERS[id].name : person ? person.name : 'Rival', tell: (boss && boss.tell) || (person && person.tell) || 'eyes', ...raw };
}

// Some gatekeepers take more than one chair. shares: the seat whose hand they play from
export function chairs(keeper) {
  if (keeper === 'twins') return [{ id: 'twins', name: 'Woolly' }, { id: 'twins', name: 'Dolly', shares: 1 }];
  if (keeper === 'fortytwo') return HENS.map(name => ({ id: 'fortytwo', name }));
  return null;
}
