// Spells used in the middle of a round of Lie.
export const TABLE_SPELLS = {
  s_mouth: { ready: t => t.s.phase === 'turn' && !t.s.sealed, run: t => t.seal() },
  s_hearts: { ready: t => t.canLearn(), run: t => t.learn() },
  s_away: { ready: t => t.s.phase === 'turn' && t.you.hand.length > 1, run: t => t.putBack(t.most(0, Math.min(3, t.you.hand.length - 1))) },
};
