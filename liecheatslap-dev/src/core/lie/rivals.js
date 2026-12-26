// How rivals lie, call and give themselves away. The people are in src/content; gatekeepers get their numbers here.
import { RIVALS as PEOPLE } from '../../content/shared.js';
import { BOSSES } from '../../content/lie.js';
import { byId } from '../words.js';

// Keep the stable seat IDs, gates, tells and AI values. Only these neighbors play at the farm.
const FARM = {
  ipuy: ['Pip', 'pond keeper', 'Rarely bluffs with more than one card.'],
  senu: ['Fleece', 'wool merchant', 'Usually plays a match when possible.'],
  baki: ['Buster', 'plowman', 'Watch for a false card mixed into a large claim.'],
  kawit: ['Clara', 'egg seller', 'Often gives a tell when bluffing.'],
  meru: ['Old Ned', 'cart driver', 'Usually starts with low suspicion.'],
  merit: ['Clover', 'dairy maid', 'Usually tells the truth when holding a match.'],
  nebamun: ['Nib', 'grain inspector', 'Prefers small claims when bluffing.'],
  paneb: ['Bandit', 'coop locksmith', 'Often bluffs with several cards.'],
  tiaa: ['Mabel', 'pond patrol', 'A tell can occur on a truthful play too.'],
  huya: ['Hoot', 'night watchman', 'Rarely adds a false card to a match.'],
  sabu: ['Tucker', 'fence tester', 'May mix a false card into a truthful play.'],
  nefer: ['Red', 'morning caller', 'Watch the tell on a claim of two or more.'],
  djau: ['Drake', 'pond ferryman', 'Usually plays a match if one is available.'],
  amenia: ['Hazel', 'butter maker', 'Watch for a bluff when the claim changes.'],
  khety: ['Ranger', 'herd dog', 'May add a false card even with a matching rank.'],
  sennedjem: ['Bramble', 'brush clearer', 'Usually plays matching cards when possible.'],
  kenna: ['Jet', 'corn picker', 'May bluff with several cards at once.'],
  pashed: ['Patch', 'night picker', 'Watch for a false card mixed into the claim.'],
  roma: ['Hamlet', 'truffle trader', 'Can bluff even while holding a match.'],
  userhat: ['Gus', 'toll collector', 'Starts with high suspicion.'],
  tuya: ['Floss', 'wool grader', 'Starts suspicious and usually plays a match.'],
  tamit: ['Mittens', 'barn mouser', 'May bluff even with a matching rank.'],
  hori: ['Dash', 'racehorse', 'Watch for large bluffs.'],
  ankhu: ['Bun', 'root gardener', 'Usually plays a match. Some bluffs have no tell.'],
  iti: ['Scout', 'trail guide', 'A bluff can pass without a tell.'],
  henut: ['Vixen', 'egg broker', 'May mix true and false cards in a single claim.'],
  neshi: ['Paddle', 'pond guide', 'Often bluffs with more than one card.'],
  bunefer: ['Calico', 'cream taster', 'Can bluff without showing a tell.'],
  naunakht: ['Daisy', 'milk inspector', 'Starts suspicious. A bluff can have no tell.'],
  djehuti: ['Doc', 'country vet', 'Starts with high suspicion and can hide a bluff.'],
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
