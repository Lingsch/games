import test from 'node:test';
import { assert, SLAP, table, lay, score, count, run, shopping, parseCards } from './helpers.mjs';
import { SPELLS, CURSES, AMULETS, OMENS, JARS, MATERIALS, CARTOUCHES } from '../src/content/shared.js';
import * as TEXT from '../src/content/slap.js';
import { SPELL_LOGIC, CURSE_LOGIC, AMULET_MODS, OMEN_LOGIC } from '../src/core/items.js';
import { AMULET_LOGIC } from '../src/core/slap/amulets.js';
import { TABLE_SPELLS } from '../src/core/slap/spells.js';
import { KEEPER_LOGIC } from '../src/core/slap/gatekeepers.js';

const done = new Set();
const it = (id, f) => { done.add(id); test(id, f); };
// Use a spell or curse on the first cards of a deck
function cast(id, { n = 0, before = null, seed = 'A', deck } = {}) {
  done.add(id);
  const r = shopping({ seed, ...(deck ? { deck } : null) }), kind = id.startsWith('c_') ? 'curse' : 'spell';
  if (before) before(r);
  r.cheat({ [kind]: id });
  const at = r.s.items.length - 1, targets = r.s.cards.slice(0, n).map(c => c.id), was = JSON.parse(JSON.stringify(r.s.cards));
  const out = r.useItem(at, targets);
  return { r, out, was, cards: targets.map(t => r.s.cards.find(c => c.id === t)) };
}

test('spells that turn cards into a material', () => {
  for (const s of SPELLS.filter(x => x.makes)) {
    const { cards, out } = cast(s.id, { n: s.targets.max });
    assert.ok(out.ok, s.id); assert.ok(cards.every(c => c.up === s.makes), s.id);
    assert.equal(cast(s.id, { n: s.targets.max + 1 }).out.why, 'targets'); assert.equal(cast(s.id, { n: 0 }).out.why, 'targets');
  }
});
it('s_rising', () => { const { cards, was } = cast('s_rising', { n: 2 }); assert.deepEqual(cards.map(c => c.rank), [was[0].rank + 1, was[1].rank + 1]); const k = cast('s_rising', { before: r => { r.s.cards[0].rank = 13; }, n: 1 }); assert.equal(k.cards[0].rank, 1); });
it('s_sinking', () => { const { cards } = cast('s_sinking', { n: 2 }); assert.deepEqual(cards.map(c => c.rank), [13, 1], 'an ace sinks to a king, a 2 to an ace'); });
it('s_becoming', () => { const { r, was } = cast('s_becoming', { n: 2, before: x => { x.s.cards[1].up = 'lapis'; } }); assert.deepEqual([r.s.cards[0].rank, r.s.cards[0].suit, r.s.cards[0].up], [was[1].rank, was[1].suit, 'lapis']); assert.equal(r.s.cards[0].id, was[0].id); });
it('s_forgetting', () => assert.equal(cast('s_forgetting', { n: 2 }).r.s.cards.length, 50));
test('winds', () => { for (const [id, suit] of [['s_south', 'H'], ['s_east', 'D'], ['s_north', 'S'], ['s_west', 'C']]) assert.ok(cast(id, { n: 3 }).cards.every(c => c.suit === suit), id); });
it('s_names', () => { const { r } = cast('s_names'); assert.equal(r.s.items.length, 2); assert.ok(r.s.items.every(i => i.kind === 'god')); assert.equal(cast('s_names', { before: x => x.cheat({ god: 'g_ten' }) }).r.s.items.length, 2); });
it('s_voices', () => { const { r } = cast('s_voices'); assert.equal(r.s.items.length, 2); assert.ok(r.s.items.every(i => i.kind === 'spell' && i.id !== 's_voices')); });
it('s_purse', () => { assert.equal(cast('s_purse', { before: r => { r.s.gold = 7; } }).r.s.gold, 14); assert.equal(cast('s_purse', { before: r => { r.s.gold = 70; } }).r.s.gold, 90); });
it('s_market', () => { assert.equal(cast('s_market', { before: r => { r.s.gold = 0; r.cheat({ joker: 'war_chariot' }); r.cheat({ joker: 'mud_brick' }); } }).r.s.gold, 4); });
it('s_company', () => { assert.equal(cast('s_company').r.s.jokers.length, 1); assert.equal(cast('s_company', { before: r => { for (let i = 0; i < 5; i++) r.cheat({ joker: 'mud_brick' }); } }).out.why, 'room'); });
it('s_again', () => {
  assert.equal(cast('s_again').out.why, 'room', 'nothing said yet');
  const { r } = cast('s_again', { before: x => { x.cheat({ god: 'g_ten' }); x.useItem(0); } }); assert.deepEqual(r.s.items.map(i => i.id), ['g_ten']);
});
it('s_shine', () => { let n = 0; for (let i = 0; i < 300; i++) n += cast('s_shine', { seed: 'sh' + i, before: r => r.cheat({ joker: 'mud_brick' }) }).r.s.jokers[0].finish ? 1 : 0; assert.ok(n > 75 && n < 125, 'one in three: ' + n); });

const row = r => ['mud_brick', 'jackal_pup', 'war_chariot'].forEach(joker => r.cheat({ joker }));
it('c_thin', () => { const { r } = cast('c_thin', { before: row }); assert.equal(r.s.jokers.filter(j => j.finish === 'ka').length, 1); r.leave(); assert.equal(r.sit().you.stack.length, 23, 'three cards short of a shared half-deck'); });
it('c_jewels', () => { const { r } = cast('c_jewels', { before: row }); assert.deepEqual(r.s.jokers.map(j => j.finish), ['jeweled']); });
it('c_twin', () => { const { r } = cast('c_twin', { before: row }); assert.equal(r.s.jokers.length, 2); assert.equal(r.s.jokers[0].id, r.s.jokers[1].id); assert.notEqual(r.s.jokers[0].key, r.s.jokers[1].key); });
it('c_oneface', () => { const { r } = cast('c_oneface'); const f = r.s.cards.filter(c => c.rank > 10); assert.equal(f.length, 12); assert.equal(new Set(f.map(c => c.rank)).size, 1); assert.equal(r.s.cards.filter(c => c.rank === 1).length, 4); });
it('c_onesuit', () => { const { r } = cast('c_onesuit', { before: x => { x.s.gold = 21; } }); assert.equal(new Set(r.s.cards.map(c => c.suit)).size, 1); assert.equal(r.s.gold, 10); });
it('c_grave', () => { const { r } = cast('c_grave', { before: x => { x.s.gold = 1; } }); assert.equal(r.s.cards.length, 47); assert.equal(r.s.gold, 21); });
it('c_ennead', () => { const { r } = cast('c_ennead'); assert.equal(r.s.gold, 0); for (const id of [...SLAP.startCombos, 'challenge']) assert.equal(r.levelOf(id), 2, id); });
it('c_soul', () => { const { r } = cast('c_soul', { before: row }); assert.equal(r.s.jokers.length, 3); assert.ok(!r.s.jokers.some(j => j.id === 'mud_brick'), 'the cheapest goes'); assert.equal(SLAP.jokers[r.s.jokers[2].id].r, 'L'); });
it('c_guest', () => { const { r } = cast('c_guest'); assert.equal(SLAP.jokers[r.s.jokers[0].id].r, 'R'); assert.equal(r.s.gold, 0); });
it('c_crypt', () => { const { r, was } = cast('c_crypt', { n: 1 }); assert.equal(r.s.cards.length, 53); assert.ok(r.s.cards.filter(c => c.rank === was[0].rank && c.suit === was[0].suit).length >= 2); });
it('c_ink', () => { const { r, cards } = cast('c_ink', { n: 2, before: x => { x.s.gold = 9; } }); assert.ok(cards.every(c => c.seal)); assert.equal(r.s.gold, 4); });
it('c_royal', () => { const { r } = cast('c_royal'); assert.equal(r.s.cards.length, 53); assert.ok(r.s.cards.slice(-3).every(c => c.rank > 10 && c.up)); });

it('s_sun', () => { const t = table({ items: [{ id: 's_sun', kind: 'spell', key: 'a' }], pile: '7S 7H' }); assert.ok(t.useItem(0)); assert.equal(t.view().seats[1].frozen, 3000); assert.equal(t.s.items.length, 0); });
it('s_hour', () => {
  const t = table({ items: [{ id: 's_hour', kind: 'spell', key: 'a' }], rivals: [{ id: 'ipuy', cards: 20 }, { id: 'baki', cards: 20 }] }); for (const p of t.rivals) p.barred = true;
  t.useItem(0); const want = t.view().peek.map(p => p.seat + p.card.id), got = []; assert.equal(want.length, 5);
  for (let i = 0; i < 400 && got.length < 5; i++) { t.tick(50); t.flip(); for (const e of t.drain()) { if (e.type === 'land') got.push(e.seat + e.card.id); } }
  assert.deepEqual(got.slice(0, 3), want.slice(0, 3)); assert.equal(t.view().peek.length, 0);
});
it('s_twice', () => { const t = table({ items: [{ id: 's_twice', kind: 'spell', key: 'a' }], rivals: [{ id: 'ipuy', cards: 9 }, { id: 'baki', cards: 20 }] }); t.useItem(0); assert.equal(t.s.seats[2].stack.length, 15); assert.equal(t.you.stack.length, 57); });
test('only table spells work at the table', () => { const t = table({ items: [{ id: 's_gold', kind: 'spell', key: 'a' }] }); assert.equal(t.useItem(0), false); assert.equal(t.useItem(4), false); });

const own = (...ids) => r => ids.forEach(amulet => r.cheat({ amulet }));
const withA = (...ids) => { ids.forEach(i => done.add(i)); const r = shopping(); own(...ids)(r); return r; };
test('amulets of the shop', () => {
  const size = r => { r.leave(); r.sit().give({ score: 1e9 }); r.settle(); return r.shop().goods.length; };
  assert.deepEqual([size(withA()), size(withA('loop1')), size(withA('loop1', 'loop2'))], [2, 3, 4]);
  assert.deepEqual([withA('scales1').priced(8), withA('scales1', 'scales2').priced(8)], [6, 4]);
  assert.deepEqual([withA().rerollPrice(), withA('scarab1').rerollPrice(), withA('scarab1', 'scarab2').rerollPrice()], [5, 3, 1]);
  assert.deepEqual([withA('case1').itemRoom(), withA('case1', 'case2').itemRoom()], [3, 4]);
  const r = withA('djed1'); r.cheat({ joker: 'war_chariot' }); assert.equal(r.worth('joker', 0), 7);
  assert.equal(withA('djed1', 'djed2').jokerRoom(), 6);
  const interest = (gold, ...a) => { const x = withA(...a); x.leave(); x.s.gold = gold; x.sit().give({ score: 1e9 }); return (x.settle().lines.find(l => l.why === 'interest') || { amount: 0 }).amount; };
  assert.deepEqual([interest(200), interest(200, 'knot1'), interest(200, 'knot1', 'knot2'), interest(4)], [5, 10, 20, 0]);
  const shine = (...a) => { const x = withA(...a), rng = x.stream('t'); let n = 0; for (let i = 0; i < 20000; i++) n += x.rollFinish(rng) ? 1 : 0; return n / 20000; };
  const [a, b, c] = [shine(), shine('plume1'), shine('plume1', 'plume2')]; assert.ok(b / a > 1.7 && b / a < 2.3 && c / a > 3.5 && c / a < 4.5);
});
test('the eye', () => {
  const r = withA('eye1'); r.s.combos.marriage = { level: 1, uses: 9, xp: 0 }; r.s.combos.ten = { level: 1, uses: 3, xp: 0 };
  for (let i = 0; i < 10; i++) { r.openJar('god'); assert.ok(r.jar().cards.some(c => c.id === 'g_marriage')); r.skip(); }
  const e = withA('eye1', 'eye2'); e.cheat({ god: 'g_ten' }); e.useItem(0); assert.equal(e.levelOf('ten'), 3); assert.match(e.text('god', 'g_ten'), /two levels.*\+30 chips.*level 3/);
});
test('amulets of the table', () => {
  ['falcon1', 'falcon2', 'cobra1', 'cobra2'].forEach(i => done.add(i));
  assert.equal(table({ amulets: ['falcon1'] }).you.stack.length, 57); assert.equal(table({ amulets: ['falcon1', 'falcon2'] }).you.stack.length, 62);
  const speed = amulets => { const t = table({ amulets }); return t.speedOf(t.rivals[0]); };
  assert.equal((speed(['cobra1']) / speed([])).toFixed(2), '1.06'); assert.equal((speed(['cobra1', 'cobra2']) / speed([])).toFixed(2), '1.12');
});

const omen = (id, before) => { done.add(id); const r = run(); if (before) before(r); r.s.offer.omen = id; const out = r.skipTable(); assert.ok(out.ok); return { r, out }; };
const toShop = r => { r.sit().give({ score: 1e9 }); r.settle(); return r.shop(); };
test('omens', () => {
  const g = toShop(omen('o_guest').r).goods.find(x => x.gift); assert.equal(g.price, 0); assert.equal(SLAP.jokers[g.id].r, 'U');
  const p = toShop(omen('o_prince').r).goods.find(x => x.gift); assert.equal(SLAP.jokers[p.id].r, 'R'); assert.equal(p.price, Math.round(SLAP.jokers[p.id].price / 2));
  for (const [id, jar] of [['o_gods', 'god'], ['o_scribe', 'spell'], ['o_stranger', 'joker'], ['o_grave', 'curse']]) { const { r } = omen(id); assert.equal(r.s.phase, 'jar'); assert.equal(r.jar().id, jar); r.skip(); assert.equal(r.s.phase, 'offer'); assert.equal(r.offer().round, 1); }
  const { r } = omen('o_debt'); assert.deepEqual(r.s.omens, ['o_debt']); assert.ok(!('omen' in Object.fromEntries((r.sit().give({ score: 1e9 }), r.settle().lines.map(l => [l.why, 1]))))); r.leave(); r.sit().give({ score: 1e9 });
  assert.equal(r.settle().lines.find(l => l.why === 'omen').amount, 15); assert.deepEqual(r.s.omens, []);
  assert.equal(omen('o_mirror', x => { x.s.gold = 9; }).r.s.gold, 18); assert.equal(omen('o_mirror', x => { x.s.gold = 90; }).r.s.gold, 115);
  const s = omen('o_school').r; assert.deepEqual(Object.values(s.s.combos).map(c => c.level), [4]);
  const h = omen('o_shine').r; const shop = toShop(h); h.s.gold = 99; const j = shop.goods.find(x => x.kind === 'joker'); assert.ok(h.buy(j.key).ok); assert.ok(h.s.jokers[0].finish); assert.deepEqual(h.s.omens, []);
  done.add('o_door'); const d = run(); const was = d.keeperAt(1); d.s.offer.omen = 'o_door'; d.skipTable(); assert.notEqual(d.keeperAt(1), was); d.sit().give({ score: 1e9 }); d.settle(); d.leave(); assert.equal(d.offer().gatekeeper, d.keeperAt(1));
  const w = omen('o_wheel').r; toShop(w); assert.equal(w.shop().reroll, 0); w.s.gold = 0; assert.ok(w.reroll().ok); assert.ok(w.reroll().ok); w.leave(); toShop(w); assert.equal(w.shop().reroll, 5);
  assert.equal(run({}).skipTable().ok, true); const b = run(); b.cheat({ round: 2 }); assert.equal(b.offer().omen, null); assert.equal(b.skipTable().ok, false, 'gatekeepers cannot be skipped');
});

test('each sealed offer grants the indicated number of choices', () => {
  for (const jar of JARS) {
    done.add('jar_' + jar.id);
    const r = shopping({ seed: jar.id }); r.openJar(jar.id); const j = r.jar();
    assert.equal(j.cards.length, jar.size, jar.id); assert.equal(j.picks, jar.picks); assert.ok(j.cards.every(c => c.kind === jar.holds));
    if (jar.holds !== 'card') assert.equal(new Set(j.cards.map(c => c.id)).size, jar.size, 'all different');
    let left = jar.picks;
    for (let i = 0; i < jar.size && r.s.phase === 'jar'; i++) {
      const c = j.cards[i], def = c.kind === 'spell' || c.kind === 'curse' ? r.definition(c.kind, c.id) : {}, n = def.targets ? def.targets.max : 0;
      const targets = c.kind === 'mark' ? [r.s.cards[i].id] : r.s.cards.slice(0, n).map(x => x.id);
      const out = r.take(i, targets); if (out.ok) left--; else assert.ok(['room', 'targets'].includes(out.why), c.id + out.why);
    }
    if (r.s.phase === 'jar') { assert.ok(left > 0); r.skip(); } else assert.equal(left, 0);
    assert.equal(r.s.phase, 'shop');
  }
});

test('materials', () => {
  const step = (up, o = {}) => { done.add('m_' + up); const r = score({ pile: `7S 7H/${up} 7C`.replace('7S', '4S'), ...o }); return r.e.steps.filter(s => s.up === up); };
  assert.equal(step('lapis')[0].chips, 30); assert.equal(step('carnelian')[0].mult, 4); assert.equal(step('alabaster')[0].xmult, 1.5);
  const b = score({ pile: '2S/basalt 7S 7H' }); assert.equal(b.cards.find(c => c.up === 'basalt').chips, 60); assert.equal(b.cards[0].chips, 0); step('basalt', { pile: '2S/basalt 7S 7H' });
  let gold = 0, broke = 0; for (let seed = 1; seed <= 600; seed++) { gold += step('gold', { seed }).length; broke += count(score({ pile: '7S/alabaster 7H', seed }).events, 'shatter'); }
  assert.ok(gold > 160 && gold < 240, 'one in three: ' + gold); assert.ok(broke > 70 && broke < 130, 'one in six: ' + broke);
  const t = table({ pile: '7S 7H' }); t.you.stack[0].up = 'iron'; t.you.stack[5].up = 'iron'; assert.deepEqual(score({ t }).e.steps.filter(s => s.up === 'iron').map(s => s.xmult), [1.1, 1.1]); done.add('m_iron');
  done.add('m_malachite'); assert.equal(table({ pile: '2H 9S/malachite 5H', known: ['flush'] }).found()[0].id, 'flush');
  done.add('m_natron'); const n = table({ pile: '7S/natron 7H' }), mine = n.you.stack.length; n.hit(1, 300); assert.equal(n.you.stack.length, mine + 1); assert.equal(n.you.stack.at(-1).up, 'natron');
  // a shattered card leaves the deck for good
  const r = run(); r.s.cards.forEach(c => { c.up = 'alabaster'; }); const rt = r.sit(); for (let i = 0; i < 9; i++) { lay(rt, '3S 3H'); rt.s.pile[0].card.id = r.s.cards[i].id; rt.s.pile[0].card.up = 'alabaster'; rt.you.stack = rt.you.stack.filter(c => c.id !== r.s.cards[i].id); rt.hit(0, 900); } const lost = rt.s.broken.length; rt.give({ score: 1e9 }); r.settle(); assert.ok(lost > 0); assert.equal(r.s.cards.length, 52 - lost);
});

test('cartouches', () => {
  const r1 = score({ pile: '7S 7H', before: t => { t.s.pile[0].card.seal = 'red'; } }); assert.equal(r1.cards.filter(c => c.card === 'p0').length, 2); done.add('t_red');
  const r = run({ shared: false }); r.s.cards[0].seal = 'gold'; r.s.cards[1].seal = 'gold'; r.s.cards[2].seal = 'blue'; r.s.combos.marriage = { level: 1, uses: 4, xp: 0 }; const t = r.sit(); t.s.gone.push(t.you.stack.splice(t.you.stack.findIndex(c => c.id === r.s.cards[1].id), 1)[0]);
  t.give({ score: 1e9 }); const s = r.settle(); assert.deepEqual(s.lines.filter(l => l.why === 'cartouche').map(l => l.amount), [2]); assert.deepEqual(r.s.items.map(i => i.id), ['g_marriage']); done.add('t_gold'); done.add('t_blue');
  const v = table({ pile: '7S 2H' }); v.you.stack[0].seal = 'violet'; v.miss(0, 300); assert.equal(v.s.items.length, 1); assert.equal(v.s.items[0].kind, 'spell'); done.add('t_violet');
});

test('gods', () => {
  for (const g of TEXT.GODS) { done.add(g.id); const r = shopping(); r.cheat({ god: g.id }); assert.ok(SLAP.combos[g.combo], g.id); assert.match(r.text('god', g.id), /Raises \{.+\} one level/); r.useItem(0); assert.equal(r.levelOf(g.combo), 2); assert.equal(r.s.stats.godsUsed, 1); }
  assert.equal(SLAP.jokers && Object.keys(SLAP.gods).length, 15);
  const a = score({ combos: {} }), b = score({ combos: { double: { level: 3, uses: 0, xp: 0 } } }); assert.equal(b.e.steps[0].chips - a.e.steps[0].chips, 20); assert.equal(b.e.steps[0].mult - a.e.steps[0].mult, 2);
});

// --- gatekeepers
const boss = (id, o = {}) => table({ keeper: id, rivals: [{ id, cards: 20 }, ...(o.more || [])], ...o });
it('sobek', () => { let miss = 0; for (let seed = 1; seed < 200; seed++) { const t = boss('sobek', { seed, pile: '3S 7S 7H' }); t.planAll(); miss += t.rivals[0].plan ? 0 : 1; } assert.equal(miss, 0); });
it('bastet', () => {
  const t = boss('bastet', { pile: '7S 7H' }); t.rivals[0].stack = []; t.hit(0, 900); let ev = t.drain(); assert.equal(count(ev, 'lurk'), 1); assert.equal(count(ev, 'knockout'), 0); assert.notEqual(t.s.phase, 'over');
  lay(t, '7S 7H'); assert.ok(t.canSlap(t.rivals[0])); t.hit(1, 300); ev = t.drain(); assert.equal(count(ev, 'returned'), 1); assert.equal(t.rivals[0].stack.length, 2);
  t.rivals[0].stack = []; lay(t, '7S 7H'); t.hit(0, 900); lay(t, '7S 7H'); t.hit(1, 300); t.rivals[0].stack = []; lay(t, '7S 7H'); t.drain(); t.hit(0, 900); assert.equal(count(t.drain(), 'knockout'), 1, 'the third time she stays out'); assert.equal(t.s.result.why, 'sweep');
});
it('khepri', () => { const t = boss('khepri'); t.rivals[0].barred = true; let turned = 0; for (let i = 0; i < 4000 && turned < 2; i++) { t.tick(50); t.flip(); for (const e of t.drain()) if (e.type === 'turnover') { turned++; assert.equal(t.s.dealt % 8, 0); } } assert.equal(turned, 2); });
it('taweret', () => { const t = boss('taweret', { pile: '7S 2H' }), n = t.you.stack.length; t.miss(0, 1); assert.equal(t.you.stack.length, n - 3); const m = t.rivals[0].stack.length; t.miss(1, 1); assert.equal(t.rivals[0].stack.length, m - 1); });
it('serket', () => { const t = boss('serket'); assert.ok(t.start$.some(e => e.type === 'poison')); t.s.poison = 'H'; lay(t, '7S 7H'); const r = score({ t }); assert.deepEqual(r.e.steps.filter(s => s.by === 'gatekeeper').map(s => [s.card, s.chips]), [['p1', 0]]); assert.equal(r.cards.length, 1); });
it('wepwawet', () => { const t = boss('wepwawet'), [k, j] = parseCards('KS JS'); assert.equal(t.chances(k, 1, 0), 2); assert.equal(t.chances(j, 1, 0), 1); assert.equal(t.chances(k, 0, 1), 3); });
it('babi', () => { let wrong = 0; for (let seed = 1; seed <= 300; seed++) { const t = boss('babi', { seed, pile: '2S KH' }); t.planAll(); wrong += t.rivals[0].plan && t.rivals[0].plan.kind === 'wrong' ? 1 : 0; } assert.ok(wrong > 25, 'often wrong: ' + wrong); });
it('heket', () => { const gaps = new Set(); const t = boss('heket', { rules: { deal: 'beat' } }); for (let i = 0; i < 400; i++) { t.tick(50); for (const e of t.drain()) if (e.type === 'turn' && e.ms > 0) gaps.add(e.ms); } assert.ok(Math.max(...gaps) > 2 * Math.min(...gaps)); });
it('khnum', () => { const r = score({ t: boss('khnum', { pile: 'KS AH 7S 7H' }) }); assert.deepEqual(r.cards.map(c => c.chips), [0, 11, 7, 7]); });
it('nephthys', () => { let same = 0, n = 0; for (let seed = 1; seed < 60; seed++) { const t = boss('nephthys', { seed }); t.rivals[0].barred = true; let mine = null; for (let i = 0; i < 200; i++) { t.tick(50); t.flip(); for (const e of t.drain()) if (e.type === 'land') { if (e.seat === 0) mine = e.card; else if (mine) { n++; same += e.card.rank === mine.rank && e.card.suit === mine.suit ? 1 : 0; } } } } assert.ok(same / n > 0.42 && same / n < 0.6, same / n); });
it('sekhmet', () => { const t = boss('sekhmet', { pile: '7S 7H' }), was = t.speedOf(t.rivals[0]); t.hit(1, 300); assert.ok(t.speedOf(t.rivals[0]) < was * 0.95); });
it('set', () => { const t = boss('set', { pile: '7S 7H' }), was = t.you.stack.map(c => c.id).join(); t.hit(1, 300); assert.notEqual(t.you.stack.map(c => c.id).join(), was); assert.equal(count(t.drain(), 'shuffle'), 1); });
it('medjed', () => { const r = score({ jokers: ['mud_brick', 'jackal_pup'], keeper: 'medjed', rivals: [{ id: 'medjed', cards: 20 }] }); assert.equal(r.sum(0).steps, 0); assert.equal(r.sum(1).mult, 4); assert.equal(r.t.view().jokers[0].off, true); });
it('geb', () => { const r = run(), bet = r.cheat({ gate: 4, gatekeeper: 'sobek' }) && r.offer().bet; r.cheat({ gate: 4, gatekeeper: 'geb' }); assert.ok(Math.abs(r.offer().bet - bet * 1.25) <= 100); });
it('apep', () => { const t = boss('apep', { pile: '7S 2H' }); assert.equal(t.view().pile[1].dark, false); t.advance(850); assert.equal(t.view().pile[1].dark, true); assert.ok(t.val('hurry') > 0.09); });
it('ammit', () => { const r = score({ keeper: 'ammit', rivals: [{ id: 'ammit', cards: 20 }], pile: '2S 9C KD 7S 7H' }); assert.equal(r.events.find(e => e.type === 'eat').cards.length, 2); assert.equal(r.cards.length, 3); assert.ok(r.events.findIndex(e => e.type === 'eat') < r.events.findIndex(e => e.type === 'score')); });
it('osiris_boss', () => { const t = boss('osiris_boss', { pile: '7S 7H' }); t.rivals[0].stack = []; t.hit(0, 900); assert.equal(t.rivals[0].stack.length, 20); assert.equal(count(t.drain(), 'refill'), 1); t.rivals[0].stack = []; lay(t, '7S 7H'); t.hit(0, 900); assert.equal(t.s.result.why, 'sweep'); });

it('s_tide', () => {
  const t = table({ pile:'7C 7S 9H', dead:'6S', items:[{ id:'s_tide' }] });
  assert.equal(t.found().length, 0);
  assert.ok(t.useItem(0));
  assert.equal(t.found()[0].id, 'double');
  assert.ok(t.s.pile[0].dead);
  assert.deepEqual(t.live().map(c=>c.rank), [9,7,7]);
});
it('s_silt', () => {
  const t = table({ items:[{ id:'s_silt' }] });
  assert.equal(t.useItem(0), false);
  lay(t, '4S 5C 6H 7D');
  t.s.edge = { cards:1, until:500 };
  assert.ok(t.useItem(0));
  assert.equal(t.s.edge, null);
  assert.equal(t.s.stats.comebacks, 0);
  const copies = t.you.stack.slice(-3);
  assert.deepEqual(copies.map(c=>c.rank), [5,6,7]);
  assert.ok(copies.every(c=>c.temp));
});
it('s_lullaby', () => {
  const t = table({ items:[{ id:'s_lullaby' }] });
  assert.ok(t.useItem(0));
  t.advance(6000);
  assert.equal(t.s.at, 3000);
  assert.equal(t.s.slow, null);
});
it('s_dusk', () => {
  const t = table({ rules:{dawn:20}, pile:'7C 7D', items:[{id:'s_dusk'}] });
  t.s.dealt = 20;
  t.arm();
  assert.equal(t.s.settle.how, 'dawn');
  assert.ok(t.useItem(0));
  assert.equal(t.s.settle, null);
  assert.equal(t.s.rules.dawn, 44);
  assert.ok(t.flip());
});
it('lotus1', () => {
  const t = table({ amulets:['lotus1'], pile:'7S 7H' });
  assert.equal(score({ t, ms:400 }).t.s.earned, 2);
  assert.equal(score({ t:lay(t,'7S 7D'), ms:380 }).t.s.earned, 2);
});
it('shell1', () => {
  const t = table({ amulets:['shell1'], heart:3, pile:'5S 3H' });
  t.miss(0, 20); t.miss(0, 20); t.miss(0, 20);
  assert.equal(t.s.burned, 4);
});
it('drum1', () => {
  const t = table({ amulets:['drum1'], pile:'7S 7H' });
  const a = score({ t }).e, b = score({ t:lay(t,'7S 7H') }).e;
  assert.equal(b.chips - a.chips, 25);
});
it('torch1', () => {
  const r = score({ amulets:['torch1'], dead:'5S 7D' });
  assert.deepEqual(r.cards.filter(c=>c.dead).map(c=>c.chips), [5,7]);
});
it('reed1', () => {
  const r = score({ amulets:['reed1'], how:'challenge', rank:11 });
  assert.equal(r.e.mult, 7);
});

test('everything in the content list has logic and a test', () => {
  const missing = [];
  for (const s of [...SPELLS, ...TEXT.SPELLS]) { if (!SPELL_LOGIC[s.id] && !TABLE_SPELLS[s.id]) missing.push(s.id + ' has no logic'); if (!done.has(s.id) && !s.makes && !/^s_(south|east|north|west)$/.test(s.id)) missing.push(s.id); }
  for (const c of CURSES) { if (!CURSE_LOGIC[c.id]) missing.push(c.id + ' has no logic'); if (!done.has(c.id)) missing.push(c.id); }
  for (const a of [...AMULETS, ...TEXT.AMULETS]) { if (!AMULET_MODS[a.id] && !AMULET_LOGIC[a.id]) missing.push(a.id + ' has no logic'); if (!done.has(a.id)) missing.push(a.id); }
  for (const o of OMENS) { if (!OMEN_LOGIC[o.id]) missing.push(o.id + ' has no logic'); if (!done.has(o.id)) missing.push(o.id); }
  for (const b of TEXT.BOSSES) { if (!KEEPER_LOGIC[b.id]) missing.push(b.id + ' has no logic'); if (!done.has(b.id)) missing.push(b.id); }
  for (const m of MATERIALS) if (!done.has('m_' + m.id)) missing.push(m.id);
  for (const c of CARTOUCHES) if (!done.has('t_' + c.id)) missing.push('cartouche ' + c.id);
  assert.deepEqual(missing, []);
});
