// A sleeve and the dealer share this deck. The split only keeps one copy of
// the original bonuses. A new four cannot duplicate a rare brand or mark.
export const westernSpells = {
  s_westpair: {
    can: (_, [card]) => card.rank >= 8 && card.up !== 'basalt',
    run(run, [card]) {
      run.changeCard(card, {rank:Math.min(10, card.rank) - 4});
      run.addCard({rank:4, suit:card.suit});
    },
  },
  s_westbrand: {
    can: (_, [card]) => !card.seal,
    run: (run, [card]) => run.changeCard(card, {seal:'blue'}),
  },
  s_westbargain: {
    can: run => !run.s.hotMoney,
    run(run) {
      run.pay(4, 'spell');
      run.s.hotMoney = true;
    },
  },
  s_westdraw: {
    can: run => !run.s.overtime && run.s.gold >= 4,
    run(run) {
      run.pay(-4, 'spell');
      run.s.overtime = true;
    },
  },
};
