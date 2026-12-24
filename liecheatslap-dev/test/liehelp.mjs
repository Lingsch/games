// A Lie table with hands, pile and claims you choose. Nobody calls by themselves unless you ask for it.
import { assert, LIE, parseCards } from './helpers.mjs';
export { assert, LIE, parseCards };

const PEOPLE = ['ipuy', 'senu', 'baki', 'kawit', 'meru', 'merit'];
const PLAIN = '2S 3S 4S 5S 6S 8S 9S 10S 2D 3D';

// hand, others: [hands], pile, from (whose pile cards), well, due (the claim value due now), jokers, state, finish, keeper, deck, heart, rules, rivals, gold, amulets, items, combos, wary: rivals may call by themselves
export function sit(o = {}) {
  const logic = LIE.jokerLogic, others = o.others || [PLAIN];
  const jokers = (o.jokers || []).map((id, i) => ({ key: 'j' + i, id, state: { ...(logic[id].init ? logic[id].init() : {}), ...((o.state || {})[id] || {}) }, finish: (o.finish || {})[id] || null }));
  const t = LIE.Table.start({
    seed: o.seed || 3, deck: o.deck || 'standard', heart: o.heart || 1, gate: 1, bet: o.bet == null ? 1e9 : o.bet, gold: o.gold == null ? 10 : o.gold, gatekeeper: o.keeper || null,
    rivals: o.rivals || others.map((_, i) => ({ id: PEOPLE[i] })), rules: { mercy: 0, ...o.rules }, mode: o.mode, jokers, combos: o.combos || {}, amulets: o.amulets || [], items: o.items || [], itemRoom: 2, short: o.short || 0, cards: o.cards && parseCards(o.cards, 'c'),
  }, x => { x.stock = (kind, id) => ({ key: 'made', id: id || 's_gold', kind, state: {} }); });
  t.start$ = t.drain();
  if (o.dealt) return t;
  t.you.hand = parseCards(o.hand || '7S 7H 7D 9H KS 2C', 'h');
  others.forEach((text, i) => { const p = t.s.seats[i + 1]; if (p && p.shares == null) p.hand = parseCards(text, `r${i + 1}_`); });
  if (o.pile) t.s.pile = parseCards(o.pile, 'p').map(card => ({ card, seat: o.from == null ? 1 : o.from, up: false }));
  t.s.well = parseCards(o.well == null ? '3C 4C 5C 6C 8C 9C 10C JC QC' : o.well, 'w');
  if (!o.wary) for (const p of t.rivals) p.barred = true;
  if (o.due != null) t.s.pos = t.s.order.indexOf(o.due);
  if (o.before) o.before(t);
  t.turnTo(o.turn || 0); t.look(); t.drain();
  return t;
}

// Card ids by name: 'KS 7H'
export const ids = (hand, text) => { const left = [...hand]; return parseCards(text, 'q').map(q => { const i = left.findIndex(c => c.rank === q.rank && c.suit === q.suit); assert.ok(i >= 0, 'not in that hand: ' + text); return left.splice(i, 1)[0].id; }); };
export const names = list => list.map(c => (c.rank ? ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'][c.rank] + c.suit : '**')).join(' ');
export const of = (events, type) => events.filter(e => e.type === type);

// You play these cards
export function say(t, text, value = null) { const r = t.play(ids(t.you.hand, text), value == null ? null : { value }); assert.ok(r.ok, `${text}: ${r.why}`); return t; }
// A rival plays these cards of its own
export function theirs(t, text, { seat = 1, due = null } = {}) {
  if (due != null) t.s.pos = t.s.order.indexOf(due);
  t.turnTo(seat); t.lay(seat, ids(t.hand(t.s.seats[seat]), text), t.claims()[0]);
  return t;
}
// Time goes on until the play that stands is settled
export function settled(t) { const n = t.s.plays; for (let i = 0; i < 400 && t.s.phase !== 'over' && !(t.s.phase === 'turn' && t.s.plays === n); i++) { if (t.s.phase === 'window' && t.s.play.you) t.pass(); t.advance(25); } return t.drain(); }

// Play something and look at the count. how: 'play' (it passes), 'bait' (true and called), 'caught', 'catch' (you call theirs), 'other' (rival 2 catches rival 1)
export function reckon(o = {}) {
  const t = o.t || sit({ due: 7, ...(o.how === 'other' ? { others: [PLAIN, '4H 5H 6H 8H'] } : null), ...o }), how = o.how || 'play';
  if (how === 'play' || how === 'bait' || how === 'caught') { say(t, o.play || '7S', o.claim); if (how !== 'play') t.accuse(o.by || 1); }
  else { theirs(t, o.theirs || '2S', { due: o.due || 7 }); if (how === 'catch') { t.advance(o.ms || 2500); assert.ok(t.call()); } else t.accuse(2); }
  const events = settled(t), e = of(events, 'score')[0];
  const sum = i => { const out = { chips: 0, mult: 0, xmult: 1, gold: 0, steps: 0 }; for (const x of e ? e.steps : []) if (x.by === 'joker' && x.i === i) { out.steps++; out.chips += x.chips || 0; out.mult += x.mult || 0; out.xmult = Math.round(out.xmult * (x.xmult || 1) * 1e6) / 1e6; out.gold += x.gold || 0; } return out; };
  return { t, e, events, sum, joker: sum(0), cards: e ? e.steps.filter(x => x.by === 'card') : [], total: e && e.total, reads: e && e.reads };
}
