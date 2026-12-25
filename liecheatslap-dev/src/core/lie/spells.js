// Spells used in the middle of a round of Lie.
const myTurn = t => t.s.phase === 'turn' && t.s.turn === 0;
export const TABLE_SPELLS = {
  s_lavender: { ready: t => myTurn(t) && t.mood() > 0, run: t => t.calm() },
  s_feral: { ready: myTurn, run: t => t.addCards([{ rank: 0, suit: null }]) },
  s_auctioneer: {
    ready: t => myTurn(t) && t.s.pile.length >= 2,
    run: t => t.addGold(Math.min(6, Math.floor(t.s.pile.length / 2)), 'spell'),
  },
  s_crows: {
    ready: t => myTurn(t) && t.s.well.length > 0 && t.inPlay.length > 0,
    run: t => {
      const first = t.inPlay.sort((a, b) => t.hand(a).length - t.hand(b).length || a.seat - b.seat)[0];
      t.draw(first.seat, 3);
      t.look();
    },
  },
  s_mouth: { ready: t => t.s.phase === 'turn' && !t.s.sealed, run: t => t.seal() },
  s_hearts: { ready: t => t.canLearn(), run: t => t.learn() },
  s_away: { ready: t => t.s.phase === 'turn' && t.you.hand.length > 1, run: t => t.putBack(t.most(0, Math.min(3, t.you.hand.length - 1))) },
};
