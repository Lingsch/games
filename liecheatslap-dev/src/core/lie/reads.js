import { earned, moveValue } from '../scoring.js';
// Everything that scores in Lie. chips x mult at level 1, up: what a level adds, more: what each card past `size` adds.
// In new runs, extra reads add both values. Older scores use the original base values below.
import { rankOf } from '../cards.js';

export const rankPair = cards => cards.length === 2 && rankOf(cards[0]) > 0 && rankOf(cards[0]) === rankOf(cards[1]);

export const READS = {
  truth:    { name: 'Plain Truth',  text: 'One true card, and nobody called',                    chips: 10, mult: 1, up: [10, 1], size: 1 },
  twin:     { name: 'Twin Truth',   text: 'Two true cards together',                             chips: 15, mult: 2, up: [15, 1], size: 2 },
  whole:    { name: 'Whole Truth',  text: 'Three or more true cards together',                   chips: 30, mult: 3, up: [20, 2], size: 3, more: [20, 2] },
  half:     { name: 'Half-Truth',   text: 'True and false cards together',                       chips: 20, mult: 2, up: [15, 1], size: 1, more: [15, 1] },
  white:    { name: 'White Lie',    text: 'One false card, and nobody called',                   chips: 10, mult: 1, up: [10, 1], size: 1 },
  bold:     { name: 'Bold Lie',     text: 'Two false cards together',                            chips: 20, mult: 2, up: [15, 1], size: 2 },
  whopper:  { name: 'Whopper',      text: 'Three or more false cards together',                  chips: 35, mult: 3, up: [20, 2], size: 3, more: [15, 1] },
  catch:    { name: 'Catch',        text: 'You call, and it was a lie. The whole pile scores',   chips: 10, mult: 2, up: [15, 1], size: 1 },
  bait:     { name: 'Bait',         text: 'You told the truth and got called. The whole pile scores', chips: 20, mult: 3, up: [20, 2], size: 1 },
  web:      { name: 'Web of Lies',  text: 'Your third lie in a row to pass, and every one after', chips: 20, mult: 2, up: [15, 1], size: 1, extra: true },
  proof:    { name: 'Proof',        text: 'A Catch while you hold three or more of what they claimed', chips: 20, mult: 2, up: [15, 1], size: 1, extra: true },
  cuckoo:   { name: 'Cuckoo Eggs', text: 'Pass exactly two false cards of the same rank', chips: 10, mult: 2, up: [10, 1], size: 1, extra: true },
  hayride:  { name: 'Hayride', text: 'A Bait on a pile of at least 10 cards, including your play', chips: 15, mult: 2, up: [10, 1], size: 1, extra: true },
  gatecrash: { name: 'Gate Crash', text: 'Catch a rival bluffing with the last of their cards', chips: 25, mult: 2, up: [20, 1], size: 1, extra: true },
  lastword: { name: 'Last Word',    text: 'The play that empties your hand and wins the round. Pays 1 gold for every level',                     chips: 40, mult: 3, up: [30, 2], size: 1, extra: true },
};
for (const id in READS) READS[id].id = id;

export function valueOf(read, level = 1, s = null) {
  const d = READS[read.id], extra = d.more ? Math.max(0, (read.n || d.size) - d.size) : 0;
  if (earned(s)) return moveValue(s,d,level,d,read.n);
  return {
    chips: d.chips + (d.more ? d.more[0] * extra : 0) + d.up[0] * (level - 1),
    mult: d.mult + (d.more ? d.more[1] * extra : 0) + d.up[1] * (level - 1),
  };
}

// The read of a play. trues and falses are how many cards of each. loose: two count as three
export function readOf(trues, falses, loose = false) {
  if (trues && falses) return { id: 'half', n: falses };
  const n = trues || falses, big = n >= 3 || (loose && n === 2);
  const id = trues ? (big ? 'whole' : n === 2 ? 'twin' : 'truth') : big ? 'whopper' : n === 2 ? 'bold' : 'white';
  return { id, n };
}
