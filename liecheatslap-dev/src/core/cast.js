// Each mode has a cast. Internal kinds and IDs still identify exactly the same
// rules, inventory slots, unlocks and saved scores as in 2.8.
import { names as cowboys } from '../content/cowboys.js';
import { names as critters } from '../content/critters.js';
import { names as pharaohs } from '../content/pharaohs.js';

import { lines as cowboysLines } from '../content/cowboys-lines.js';
import { lines as crittersLines } from '../content/critters-lines.js';
import { lines as pharaohsLines } from '../content/pharaohs-lines.js';
export const cast = {
  lie: { names: critters, lines: crittersLines, one: 'Critter', many: 'Critters', group: 'The Barnyard', legend: 'Farmyard Legend', legends: 'Farmyard Legends' },
  cheat: { names: cowboys, lines: cowboysLines, one: 'Cowboy', many: 'Cowboys', group: 'The Posse', legend: 'Outlaw', legends: 'Outlaws' },
  slap: { names: pharaohs, lines: pharaohsLines, one: 'Pharaoh', many: 'Pharaohs', group: 'The Court', legend: 'Egyptian God', legends: 'Egyptian Gods' }
};

// Only call this on inventory copy. Rank zero in the Wild deck is still a Joker.
export function castWords(game, s) {
  if (!s) return s;
  const { one, many, legend, legends } = cast[game];
  return s.replace(/legendary jokers\b/gi, legends).replace(/legendary joker\b/gi, legend)
    .replace(/\b(?:farm |Cheat )?jokers?\b/gi, word => /s$/i.test(word) ? many : one);
}

export function themeCast(G) {
  const castInfo = G.cast = cast[G.id];
  const words = s => castWords(G.id, s);
  // Some of these definitions are shared between games. Keep the display
  // fields local, and don't change object order or copy the effect handlers.
  for (const kind of ['jokers','spells','curses','amulets','omens','jars','finishes','gatekeepers','decks']) {
    const entries = { ...G[kind] };
    for (const [id, def] of Object.entries(entries)) {
      const entry = { ...def };
      if (kind === 'jokers') {
        entry.legacyName = def.name;
        entry.name = castInfo.names[id];
        entry.line = castInfo.lines[id];
      }
      if (kind === 'jars') {
        entry.name = words(def.name);
        entry.label = words(def.label);
      }
      if (def.goal) entry.goal = words(def.goal);
      if (kind !== 'decks' && def.text) {
        entry.text = typeof def.text === 'string' ? words(def.text) :
          { ...def.text, [G.id]: words(def.text[G.id]) };
      }
      entries[id] = entry;
    }
    G[kind] = entries;
  }
  return G;
}
