import test from 'node:test';
import assert from 'node:assert/strict';
import { SLAP } from '../src/core/index.js';
import { Rng } from '../src/core/rng.js';
import { DECKS } from '../src/core/slap/decks.js';
import { RIVALS, GATEKEEPERS } from '../src/core/slap/rivals.js';
import { playSlap, playRun, PEOPLE } from '../tools/bot.mjs';
import { score } from './helpers.mjs';

const { Table } = SLAP;
const everyCard = t => [...t.s.seats.flatMap(p => p.stack), ...t.s.pile.map(e => e.card), ...(t.s.air ? [t.s.air.card] : []), ...t.s.gone];
export function checkCards(t, note) {
  const all = everyCard(t).map(c => c.id);
  assert.equal(new Set(all).size, all.length, note + ': the same card is in two places');
  for (const c of everyCard(t)) assert.ok(c && c.id, note);
  return all.length;
}

test('every deck, level and table size plays to an end with no card lost or doubled', () => {
  const rng = Rng.from('fuzz'), ends = {};
  const people = [PEOPLE.slow, PEOPLE.average, PEOPLE.sharp, { quick: 300, spread: 0.6, miss: 3, slip: 0.2, flip: 200, bluff: 0.3 }];
  let n = 0;
  for (const deck of Object.keys(DECKS)) for (let heart = 1; heart <= 8; heart++) for (let rivals = 1; rivals <= 6; rivals++) {
    const seed = `${deck}-${heart}-${rivals}`, gate = 1 + rng.int(8), boss = rng.chance(0.4) ? rng.pick(Object.keys(GATEKEEPERS)) : null;
    const guests = rng.sample(Object.keys(RIVALS), rivals).map(id => ({ id, cards: 5 + rng.int(48) }));
    if (boss) guests[0].id = boss;
    const t = Table.start({ seed, deck, heart, gate, gatekeeper: boss, bet: rng.pick([100, 500, 2000, 1e5, 1e12]), rivals: guests, rules: rng.chance(0.15) ? { shared: true } : rng.chance(0.15) ? { rivalsReturn: true } : {} });
    const before = checkCards(t, seed), limit = before + 400;
    let made = 0;
    const result = playSlap(t, { person: rng.pick(people), seed, watch: e => { if (e.type === 'extra' || e.type === 'refill') made += e.cards.length; } });
    assert.equal(checkCards(t, seed), before + made, seed + ': cards went missing');
    assert.ok(result.why, seed);
    assert.ok(t.s.dealt <= 600 && before < limit);
    ends[result.why] = (ends[result.why] || 0) + 1;
    n++;
  }
  console.log(n, 'rounds', JSON.stringify(ends));
});

test('a saved round goes on exactly as it would have', () => {
  for (let k = 0; k < 40; k++) {
    const make = () => Table.start({ seed: 'save' + k, deck: Object.keys(DECKS)[k % 36], heart: 1 + (k % 8), gate: 3, bet: 5000, rivals: [{ id: 'baki', cards: 20 }, { id: 'tamit', cards: 20 }] });
    const a = make(), b0 = make();
    const log = t => { const out = []; for (let i = 0; i < 1500 && t.s.phase !== 'over'; i++) { t.tick(40); if (t.s.wait === 'tap' || t.s.wait === 'timer') if (i % 9 === 0) t.flip(); if (t.found().length && i % 13 === 0) t.slap(); out.push(...t.drain()); } return out; };
    for (let i = 0; i < 300; i++) for (const t of [a, b0]) { t.tick(40); if ((t.s.wait === 'tap' || t.s.wait === 'timer') && i % 9 === 0) t.flip(); t.drain(); }
    const b = Table.load(JSON.parse(JSON.stringify(b0.save())));
    assert.deepEqual(log(a), log(b));
    assert.deepEqual(a.save(), b.save());
  }
});

test('burned cards: worth nothing, or their chips where the table says so', () => {
  const plain = score({ pile: '7S 7H', dead: 'KS 9C AH' }), on = score({ pile: '7S 7H', dead: 'KS 9C AH', rules: { deadScore: true } });
  assert.deepEqual(plain.cards.map(c => c.chips), [7, 7]); assert.deepEqual(on.cards.map(c => c.chips), [7, 7, 10, 9, 11]); assert.deepEqual(on.cards.map(c => !!c.dead), [false, false, true, true, true]);
  assert.equal(on.e.chips - plain.e.chips, 30); assert.equal(on.e.mult, plain.e.mult);
  const m = score({ pile: '7S 7H', dead: 'KS', rules: { deadScore: true }, before: t => { t.s.pile[0].card.up = 'lapis'; } }); assert.equal(m.e.chips, plain.e.chips + 10, 'only the chips of the card itself');
});

test('rivals slap wrong and fake about as often as they should', () => {
  const habits = (heart, rules = {}) => { let cards = 0, wrong = 0, fakes = 0; for (let k = 0; k < 5; k++) playRun({ heart, rules, seed: 'habit' + k, buys: false, onRound: ({ t }) => { cards += t.s.dealt; }, watch: e => { if (e.type === 'wrong' && e.seat) wrong++; if (e.type === 'bluff' && e.seat) fakes++; } }); assert.ok(cards > 1500, 'enough cards: ' + cards); return { wrong: cards / wrong, fakes: cards / fakes }; };
  const calm = habits(1), lead = habits(6), base = SLAP.levelRules(1), wild = habits(1, { slips: 3 * base.slips, bluffs: 3 * base.bluffs });
  assert.ok(calm.wrong > 50 && calm.wrong < 105, 'Feather: a wrong slap every ' + calm.wrong); assert.ok(calm.fakes > 65 && calm.fakes < 145, 'Feather: a fake every ' + calm.fakes);
  assert.ok(lead.fakes > 20 && lead.fakes < 38, 'Lead: a fake every ' + lead.fakes); assert.ok(calm.wrong / wild.wrong > 2 && calm.wrong / wild.wrong < 4 && calm.fakes / wild.fakes > 2 && calm.fakes / wild.fakes < 4.5, 'three times as much: ' + calm.wrong / wild.wrong + ' ' + calm.fakes / wild.fakes);
});
