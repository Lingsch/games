import assert from 'node:assert/strict';
import { SLAP, LIE, Run, Profile } from '../src/core/index.js';
import { parseCards, parseCard } from '../src/core/cards.js';

export { assert, SLAP, LIE, Run, Profile, parseCards, parseCard };

// A table with a pile you choose. Options: pile, dead (burned cards), owners, jokers, state, finish, stack, rivals, rules, deck, keeper, amulets, items, gold, known, combos, seed
export function table(o = {}) {
  const jokers = (o.jokers || []).map((id, i) => ({ key: 'j' + i, id, state: { ...(SLAP.jokerLogic[id].init ? SLAP.jokerLogic[id].init() : {}), ...((o.state || {})[id] || {}) }, finish: (o.finish || {})[id] || null }));
  const t = SLAP.Table.start({
    seed: o.seed || 5, deck: o.deck || 'standard', heart: o.heart || 1, gate: o.gate || 1, bet: o.bet == null ? 1e9 : o.bet, gold: o.gold == null ? 10 : o.gold,
    rivals: o.rivals || [{ id: 'ipuy', cards: 20 }], rules: o.rules, gatekeeper: o.keeper || null, jokers, combos: o.combos || {}, known: o.known, amulets: o.amulets || [],
    items: o.items || [], itemRoom: o.itemRoom || 2, cards: o.cards && parseCards(o.cards, 'c'), short: o.short || 0, rule: o.rule,
  }, x => { x.stock = o.stock || ((kind, id) => ({ key: 'made', id: id || 's_gold', kind, state: {} })); });
  if (o.stack != null) t.s.gone.push(...t.you.stack);
  if (o.stack != null) t.you.stack = parseCards(Array(o.stack).fill('2C').join(' '), 'st');
  t.start$ = t.drain();
  if (o.pile) lay(t, o.pile, o.dead);
  return t;
}

// Put cards on the pile as if they had just landed
export function lay(t, text, dead = '') {
  const s = t.s, live = parseCards(text.replace(/!/g, ''), 'p');
  const own = text.trim().split(/\s+/).map(x => (x.includes('!') ? 1 : 0));
  s.pile = [...parseCards(dead, 'd').map(card => ({ card, dead: true, at: s.at })), ...live.map((card, i) => ({ card: { ...card, owner: own[i] }, dead: false, at: s.at }))];
  s.landAt = s.at; s.due = null; s.wait = null; s.air = null; t.seen = null; t.dirty();
  return t;
}

// Slap it, or win it by challenge, and look at the count
export function score(o = {}) {
  const t = o.t || table({ pile: '7S 7H', ...o });
  if (o.before) o.before(t);
  if (o.how === 'challenge') { t.s.challenge = { by: 0, seat: 1, rank: o.rank || 12, left: 0, of: 2 }; t.take(0, 'challenge', { rank: o.rank || 12 }); }
  else t.hit(0, o.ms == null ? 900 : o.ms);
  const events = t.drain(), e = events.find(x => x.type === 'score');
  const by = i => e.steps.filter(x => x.by === 'joker' && x.i === i);
  const sum = i => { const out = { chips: 0, mult: 0, xmult: 1, gold: 0, steps: by(i).length }; for (const x of by(i)) { out.chips += x.chips || 0; out.mult += x.mult || 0; out.xmult = Math.round(out.xmult * (x.xmult || 1) * 1e6) / 1e6; out.gold += x.gold || 0; } return out; };
  return { t, e, events, sum, joker: sum(0), cards: e.steps.filter(x => x.by === 'card'), total: e.total };
}

export const count = (events, type) => events.filter(e => e.type === type).length;
export const run = (o = {}) => { const r = Run.start({ game: 'slap', deck: 'standard', heart: 1, seed: 'TEST', ...o }); return r; };
// Give a run something and stand it in the shop
export function shopping(o = {}) { const r = run(o); r.openShop(); return r; }
