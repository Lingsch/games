// What each gatekeeper of Slap does to the table. How they slap (Sobek's Doubles, Babi's wildness) is in rivals.js.
import { isCourt } from '../cards.js';

export const KEEPER_LOGIC = {
  sobek: {},
  babi: {},
  bastet: { on: { seat: ({ p }) => { p.returns = 2; } } },
  khepri: { on: { land: ({ t }) => { if (t.s.dealt % 8 === 0) t.turnOver(); } } },
  taweret: { mods: { burnCards: (v, { seat }) => (seat === 0 && v > 0 ? v + 2 : v) } },
  serket: {
    on: { start: ({ t }) => {
      const suits = [...new Set(t.yourDeck().map(c => c.suit).filter(Boolean))];
      t.s.poison = t.rng.pick(suits.length ? suits : ['H']);
      t.emit('poison', { suit: t.s.poison });
    } },
    mods: { cardVoid: (v, { t, card }) => (card.suit === t.s.poison && card.up !== 'basalt' && card.up !== 'malachite' ? 'Poisoned' : v) },
  },
  wepwawet: { mods: { chances: (v, { to }) => (to === 0 ? Math.max(1, v - 1) : v) } },
  heket: { mods: { gap: (v, { t }) => v * t.rng.range(0.4, 1.9) } },
  khnum: { mods: { cardChips: (v, { card }) => (isCourt(card) ? 0 : v) } },
  nephthys: { on: { play: ({ t, seat, card }) => {
    const m = t.s.mine;
    if (seat && t.s.seats[seat].id === 'nephthys' && m && t.rng.chance(0.5)) Object.assign(card, { rank: m.rank, suit: m.suit, up: m.up, seal: m.seal, mark: m.mark || null, copied: true });
  } } },
  sekhmet: { on: { lostPile: ({ t, seat }) => { const p = t.s.seats[seat]; if (p.id === 'sekhmet') { p.boost *= 0.93; t.emit('quicken', { seat }); } } } },
  set: { on: { lostPile: ({ t, seat }) => { if (t.s.seats[seat].id === 'set' && t.you.stack.length > 1) { t.rng.shuffle(t.you.stack); t.emit('shuffle', { seat: 0, by: seat }); } } } },
  medjed: { blinds: true },
  geb: { mods: { bet: v => v * 1.25 } },
  apep: { mods: { darkAfter: v => (v > 0 ? Math.min(v, 800) : 800), hurry: v => v + 0.1 } },
  ammit: { on: { taking: ({ t }) => t.eat(Math.floor(t.s.pile.length / 2)) } },
  osiris_boss: { on: { dying: ({ t, p }) => {
    if (p.id !== 'osiris_boss' || t.s.saved.osiris_boss) return false;
    t.s.saved.osiris_boss = true;
    t.refill(p);
    return true;
  } } },
};
