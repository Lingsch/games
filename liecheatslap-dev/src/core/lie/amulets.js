// Amulets that belong to Lie. The shared ones work in the run, not at the table.
const more = share => v => 1 - (1 - v) * share;
export const AMULET_LOGIC = {
  cat1: { mods: { dealt: v => v - 1 } },
  cat2: { mods: { dealt: v => v - 1 } },                                    // two in all with the first
  ear1: { mods: { tellShows: (v, { t }) => (v && !t.s.amulets.includes('ear2') ? more(0.6)(v) : v) } },
  ear2: { mods: { tellShows: v => (v ? more(0.25)(v) : v) } },
};
