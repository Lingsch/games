import test from 'node:test';
import { assert, LIE, Run, Profile } from './helpers.mjs';
import { Rng } from '../src/core/rng.js';
import { playLie, LIARS } from '../tools/liebot.mjs';
import { DECKS } from '../src/core/lie/decks.js';
import { RIVALS, GATEKEEPERS, chairs } from '../src/core/lie/rivals.js';

const { Table } = LIE;
const cards = t => [...t.s.seats.flatMap(p => (p.shares == null ? p.hand : [])), ...t.s.pile.map(e => e.card), ...t.s.well, ...t.s.gone];
function check(t, note) { const ids = cards(t).map(c => c.id); assert.equal(new Set(ids).size, ids.length, note + ': the same card is in two places'); return ids.length; }

test('every Lie deck, level and table size plays to an end with no card lost or doubled', () => {
  const rng = Rng.from('liefuzz'), ends = {}; let n = 0, longest = 0;
  for (const deck of Object.keys(DECKS)) for (let heart = 1; heart <= 8; heart++) for (let rivals = 1; rivals <= 6; rivals++) {
    const seed = `${deck}-${heart}-${rivals}`, boss = rng.chance(0.4) ? rng.pick(Object.keys(GATEKEEPERS)) : null, guests = rng.sample(Object.keys(RIVALS), rivals).map(id => ({ id }));
    if (boss && !chairs(boss)) guests[0].id = boss;
    const t = Table.start({ seed, deck, heart, gate: 1 + rng.int(8), gatekeeper: boss, bet: rng.pick([300, 2000, 1e12]), rivals: guests, rules: rng.chance(0.15) ? { rivalOut: 'stay' } : {} });
    const before = check(t, seed); let made = 0;
    const r = playLie(t, { person: rng.pick([LIARS.wild, LIARS.wild, LIARS.good, LIARS.plain]), seed, watch: e => { if (e.type === 'drew' && e.made) made += e.n; } });
    assert.equal(check(t, seed), before + made, seed + ': cards went missing'); assert.ok(r.why, seed);
    ends[r.why] = (ends[r.why] || 0) + 1; longest = Math.max(longest, r.laps); n++;
  }
  console.log(n, 'rounds of Lie', JSON.stringify(ends), 'longest', longest, 'laps');
});

test('a saved round of Lie goes on exactly as it would have', () => {
  for (let k = 0; k < Object.keys(DECKS).length; k++) {
    const deck = Object.keys(DECKS)[k], make = () => Table.start({ seed: 'save' + k, deck, heart: 1 + (k % 8), gate: 3, bet: 1e9, gatekeeper: k % 3 ? null : 'twins', rivals: [{ id: 'baki' }, { id: 'tamit' }, { id: 'roma' }] });
    const go = (t, from, to) => { const out = []; for (let i = from; i < to && t.s.phase !== 'over'; i++) { t.tick(60); const s = t.s; if (s.phase === 'turn' && s.turn === 0 && i % 11 === 0) { const { min, max } = t.limits(0), c = t.claims()[0]; for (let n = min; n <= max; n++) if (t.play(t.you.hand.filter(x => !t.openPlay() || t.trueFor(0, x, c)).slice(0, n).map(x => x.id), c).ok) break; } if (s.phase === 'window' && s.play.you && i % 13 === 0) { if (i % 3) t.pass(); else t.call(); } out.push(...t.drain()); } return out; };
    const a = make(), b0 = make(); go(a, 0, 400); go(b0, 0, 400); const b = Table.load(JSON.parse(JSON.stringify(b0.save())));
    assert.deepEqual(go(a, 400, 2000), go(b, 400, 2000), deck); assert.deepEqual(a.save(), b.save());
  }
});
