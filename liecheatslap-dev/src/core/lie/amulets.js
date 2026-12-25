// Amulets that belong to Lie. The shared ones work in the run, not at the table.
const more = share => v => 1 - (1 - v) * share;
export const AMULET_LOGIC = {
  rosette: { on: { pile: ({ s, t }) => { if (s.how === 'bait' && t.s.stats.baits === 1) s.gold(2); } } },
  quilt: { mods: { weight: (v, { t }) => t.you.hand.length > t.s.norm ? v / 2 : v } },
  hotplate: { mods: { heat: v => Math.max(1, v - 1) } },
  whistle: { mods: { grades: v => ({ snap: v.snap + 400, quick: v.quick + 400 }) } },
  spurs: { mods: { nerve: v => v + 0.15 } },
  cat1: { mods: { dealt: v => v - 1 } },
  cat2: { mods: { dealt: v => v - 1 } },                                    // two in all with the first
  ear1: { mods: { tellShows: (v, { t }) => (v && !t.s.amulets.includes('ear2') ? more(0.6)(v) : v) } },
  ear2: { mods: { tellShows: v => (v ? more(0.25)(v) : v) } },
};
