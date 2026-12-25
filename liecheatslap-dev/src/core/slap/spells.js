// Spells used in the middle of a round of Slap.
export const TABLE_SPELLS = {
  s_tide: {
    ready: t => !t.s.air && !t.s.early && t.live().length >= 2,
    run(t) {
      // The new top card can create a slap or spoil one the rivals planned.
      for (const r of t.rivals) r.plan = null;
      t.s.landAt = t.s.at;
      t.turnOver();
      t.planAll();
    },
  },
  s_silt: {
    ready: t => t.live().length > 0,
    run(t) {
      t.addToStack(t.copies(t.live().slice(-3)));
      // A spell can end a last chance, but cannot earn a slap-back badge.
      if (t.s.edge) {
        t.s.edge = null;
        t.you.barred = false;
        t.s.strikes = t.s.rules.strikes;
        t.emit('comeback', { ok: true });
      }
    },
  },
  s_lullaby: { ready: t => !t.s.slow, run: t => t.slowTime(0.5, 6000) },
  s_dusk: {
    ready: t => t.s.rules.dawn > 0,
    run(t) {
      t.s.rules.dawn += 24;
      if (t.s.settle?.how === 'dawn') { t.s.settle = null; t.arm(); }
    },
  },
  s_sun: { run: t => t.freeze(null, 3000) },
  s_hour: { run: t => t.see(5) },
  s_twice: { ready: t => !!t.richest(), run: t => t.steal(t.richest().seat, 5) },
};
