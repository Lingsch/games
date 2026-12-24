// What each assessor does to the table. How well they lie is in rivals.js; the Twins' and the Forty-Two's chairs too.
import { isCourt } from '../cards.js';
import { isTrue } from './claims.js';

const is = (t, p, id) => p && p.id === id;
const ordered = (t, able, id) => able.find(p => is(t, p, id)) || null;

export const KEEPER_LOGIC = {
  // Everybody can see one card of yours, so everybody knows when it is played as something else
  nosey: { mods: { exposes: true }, on: { knows: ({ t, play, extra }) => {
    const id = t.s.exposedPlayed;
    if (id && play.ids.includes(id)) { const card = t.s.pile.find(e => e.card.id === id).card; if (!isTrue(card, play.claim)) extra.sure = true; else if (play.n === 1) extra.pt = 1; }
  } } },
  bonebreaker: { mods: { caughtDraw: v => v + 3 } },
  whiteteeth: { mods: { noTells: true } },
  farstrider: { mods: { step: (v, { t }) => (v && t.s.order.length > 4 ? v + 1 : v) } },
  questioner: { on: { forces: ({ t, able, who }) => { const p = ordered(t, able, 'questioner'); if (p && p.called !== t.s.lap) who.p = p; } } },
  shades: { mods: { heatMult: 0 } },
  blood: { mods: { cardVoid: (v, { card }) => (card.suit === 'H' && card.up !== 'basalt' ? 'Drunk' : v) } },
  // Remembers every card you picked up: only the cards he has not seen can surprise him
  behind: { on: { knows: ({ t, p, play, extra }) => {
    if (!is(t, p, 'behind')) return;
    const saw = new Set(t.s.saw), all = [...t.you.hand, ...t.s.pile.slice(-play.n).map(e => e.card)], known = all.filter(c => saw.has(c.id));
    const fits = known.filter(c => isTrue(c, play.claim)).length;
    if (fits >= play.n) extra.pt = 0.95;
    else { extra.had = Math.max(0, all.length - known.length); extra.left = Math.max(0, extra.left - fits); if (extra.had < play.n - fits) extra.sure = true; }
  } } },
  fire: { on: { settled: ({ t }) => { if (t.s.pile.length >= 10) t.vanish(null, t.s.pile.map(e => e.card), 'pile', 'fire'); } } },
  // The same number twice is refused, unless it is the only number you could play at all
  doorkeeper: { on: { refuses: ({ t, n }) => t.s.lastN === n && t.numbers().some(k => k !== n) } },
  quiet: { mods: { quiet: (v, { p }) => p.id === 'quiet' } },
  twins: {},
  swallower: { on: { took: ({ t, p }) => { if (is(t, p, 'swallower')) t.cap(p, 10); }, start: ({ t }) => { for (const p of t.rivals) if (is(t, p, 'swallower')) t.cap(p, 10); }, lap: ({ t }) => { for (const p of t.rivals) if (is(t, p, 'swallower')) t.cap(p, 10); } } },
  weigher: { mods: { bet: v => v * 1.25 } },
  maat_boss: { on: { forces: ({ t, play, able, who, worst }) => { if (play.lie && play.prev) who.p = ordered(t, able, 'maat_boss') || worst; } } },
  anubis_boss: { on: { pile: ({ s, t }) => { if (t.s.told.lies > t.s.told.truths) s.xmult(0.5); } } },
  // Six people run out of cards quickly, so a judge who does just leaves, and only the hardest heart ends it there
  fortytwo: { mods: { rivalOut: v => (v === 'end' ? 'last' : 'stay') } },
};
export { isCourt };
