// Spells used in the middle of a round of Slap.
export const TABLE_SPELLS = {
  s_sun: { run: t => t.freeze(null, 3000) },
  s_hour: { run: t => t.see(5) },
  s_twice: { ready: t => !!t.richest(), run: t => t.steal(t.richest().seat, 5) },
};
