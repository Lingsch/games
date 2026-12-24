// Ways to put a deck together. Both games use them.
import { fullDeck, makeCard } from './cards.js';

const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const renumber = list => list.map((c, i) => ({ ...c, id: 'c' + i }));

export const full = () => fullDeck();
// Every face card and ace becomes this one
export const oneFace = rank => () => fullDeck().map(c => (c.rank === 1 || c.rank > 10 ? { ...c, rank } : c));
export const onlyRanks = ranks => () => fullDeck('c', 0, ranks);
export const onlySuits = suits => () => fullDeck('c', 0, ALL, suits);
export const several = (recipe, times) => () => renumber(Array.from({ length: times }, () => recipe()).flat());
export const twoOfEach = () => renumber(ALL.flatMap(r => (r % 2 ? ['S', 'H'] : ['C', 'D']).map(s => makeCard('', r, s))));
export const withJokers = n => () => renumber([...fullDeck(), ...Array.from({ length: n }, () => makeCard('', 0, null))]);
export const plus = (recipe, extra) => () => renumber([...recipe(), ...extra.map(([rank, suit]) => makeCard('', rank, suit))]);
