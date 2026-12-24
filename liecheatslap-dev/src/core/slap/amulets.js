// Amulets that belong to Slap. The shared ones work in the run, not at the table.
const extra = n => ({ t }) => { t.addToStack(t.copies(t.rng.sample(t.yourDeck(), n))); t.rng.shuffle(t.you.stack); };
const has = (t, id) => t.s.amulets.includes(id);

export const AMULET_LOGIC = {
  falcon1: { on: { start: x => { if (!has(x.t, 'falcon2')) extra(5)(x); } } },
  falcon2: { on: { start: extra(10) } },
  cobra1: { mods: { rivalMs: (v, { t }) => (has(t, 'cobra2') ? v : v * 1.06) } },
  cobra2: { mods: { rivalMs: v => v * 1.12 } },
};
