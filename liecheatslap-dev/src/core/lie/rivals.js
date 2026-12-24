// How rivals lie, call and give themselves away. The people are in src/content; gatekeepers get their numbers here.
import { RIVALS as PEOPLE } from '../../content/shared.js';
import { BOSSES } from '../../content/lie.js';
import { byId } from '../words.js';

export const RIVALS = byId(PEOPLE);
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
const JUDGES = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];

export function styleOf(id) {
  const boss = KEEPERS[id], person = RIVALS[id], raw = boss || (person && person.lie) || PLAIN;
  return { id, boss: !!boss, name: boss ? GATEKEEPERS[id].name : person ? person.name : 'Rival', tell: (boss && boss.tell) || (person && person.tell) || 'eyes', ...raw };
}

// Some gatekeepers take more than one chair. shares: the seat whose hand they play from
export function chairs(keeper) {
  if (keeper === 'twins') return [{ id: 'twins', name: 'The Elder Twin' }, { id: 'twins', name: 'The Younger Twin', shares: 1 }];
  if (keeper === 'fortytwo') return JUDGES.map(n => ({ id: 'fortytwo', name: `The ${n} Judge` }));
  return null;
}
