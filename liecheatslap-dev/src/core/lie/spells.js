// Spells used in the middle of a round of Lie.
// A pending face-up turn must still have a legal play after weeding.
function weeds(t) {
  const keep = t.s.phase === 'turn' && !t.s.turn && t.openPlay() ? t.limits(0).min : 1;
  const n = Math.min(3,t.you.hand.length - keep);
  if (n <= 0) return [];
  const safe = t.s.phase === 'turn' && !t.s.turn && t.openPlay()
    ? t.claims().map(q=>t.fits(0,q)).find(cards=>cards.length >= keep)?.slice(0,keep) : null;
  return t.most(0,n,c=>!safe?.includes(c));
}
export const TABLE_SPELLS = {
  s_lavender: { ready: t => t.mood() > 0, run: t => t.calm() },
  s_feral: { run: t => t.addCards([{ rank: 0, suit: null }]) },
  s_auctioneer: {
    ready: t => t.s.pile.length >= 2,
    run: t => t.addGold(Math.min(6, Math.floor(t.s.pile.length / 2)), 'spell'),
  },
  s_crows: {
    ready: t => t.s.well.length > 0 && t.inPlay.length > 0,
    run: t => {
      const first = t.inPlay.sort((a, b) => t.hand(a).length - t.hand(b).length || a.seat - b.seat)[0];
      t.draw(first.seat, 3);
      t.look();
    },
  },
  s_mouth: { ready: t => !t.s.sealed, run: t => t.seal() },
  s_hearts: { ready: t => t.canLearn(), run: t => t.learn() },
  s_away: { ready: t => t.you.hand.length > 1 && (!t.openPlay() || weeds(t).length > 0), run: t => t.putBack(weeds(t)) },
};
