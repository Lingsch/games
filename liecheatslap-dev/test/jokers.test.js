import test from 'node:test';
import { assert, SLAP, table, lay, score, count, run, shopping, parseCards } from './helpers.mjs';
import { JOKERS } from '../src/content/slap.js';

const seenTests = new Set();
// id, setup, what the joker should add. Leave a number out if it should be nothing.
function gives(id, setup, want = {}) {
  seenTests.add(id);
  const { joker } = score({ jokers: [id], ...setup });
  const full = { chips: 0, mult: 0, xmult: 1, gold: 0, ...want };
  for (const k in full) assert.equal(joker[k], full[k], `${id} ${JSON.stringify({ ...setup, before: undefined })}: ${k} ${joker[k]}, wanted ${full[k]}`);
}
const it = (id, f) => { seenTests.add(id); test(id, f); };

it('royal_census', () => {
  gives('royal_census', {pile:'AS KC 5S 5D'}, {mult:4});
  gives('royal_census', {pile:'AS KS QD JC JC'}, {mult:6});
  gives('royal_census', {pile:'8S 8D'});
});
test('plain and suits', () => {
  gives('jackal_pup', {}, { mult: 4 });
  gives('mud_brick', {}, { chips: 40 });
  gives('carnelian_bead', { pile: '2H 9H 7S 7H' }, { mult: 6 });
  gives('gold_ring', { pile: '2D 9H 7S 7H' }, { mult: 2 });
  gives('obsidian_flake', { pile: '2S 9H 7S 7H' }, { mult: 4 });
  gives('papyrus_stem', { pile: '2S 9H 7S 7H' }, {});
  gives('papyrus_stem', { pile: '2S/malachite 9C 7S 7H' }, { mult: 4 });
});

test('combos', () => {
  gives('twin_fish', { pile: '7S 7H' }, { mult: 9 });
  gives('twin_fish', { pile: '4S 6H' }, {});
  gives('barley_loaf', { pile: '7S 2H 7H' }, { mult: 9 });
  gives('barley_loaf', { pile: '7S 7H' }, {});
  gives('tally_stick', { pile: '4S 6H' }, { chips: 70 });
  gives('coiled_asp', { pile: '7S 2H 9C 7H' }, { chips: 70 });
  gives('wedding_cup', { pile: 'KS QH' }, { mult: 25 });
  gives('capsized_boat', { pile: '9S 6H' }, { mult: 25 });
  gives('stone_stair', { pile: '4S 5H 6D 7C' }, { xmult: 4 });
  gives('stone_stair', { pile: '7S 7H' }, {});
});

test('the size of the pile', () => {
  gives('grain_basket', { pile: '2S 9C 7S 7H' }, { chips: 32 });
  gives('grain_basket', { pile: '2S 9C 7S 7H', dead: '3C' }, { chips: 40 });
  gives('quick_sparrow', { pile: '2S 9C 7S 7H' }, { mult: 10 });
  gives('quick_sparrow', { pile: '2S 9C KD 7S 7H' }, {});
  gives('patient_fisherman', { pile: '2S 9C KD 3S 8H JC 4D 2C 7S 7H' }, { xmult: 2 });
  gives('patient_fisherman', { pile: '9C KD 3S 8H JC 4D 2C 7S 7H' }, {});
  gives('odd_sandal', { pile: '9C 7S 7H' }, { mult: 8 });
  gives('odd_sandal', { pile: '7S 7H' }, {});
  gives('paired_oars', { pile: '7S 7H' }, { chips: 60 });
  gives('paired_oars', { pile: '9C 7S 7H' }, {});
  gives('royal_granary', { pile: '2S 9C 7S 7H' }, { xmult: 1.4 });
});

test('timing and streaks', () => {
  gives('falcons_eye', { ms: 200 }, { mult: 12 });
  gives('falcons_eye', { ms: 600 }, {});
  gives('sleepy_cat', { ms: 600 }, { chips: 60 });
  gives('sleepy_cat', { ms: 200 }, {});
  gives('sleepy_cat', { how: 'challenge' }, {});
  gives('rowers_drum', { ms: 200, state: { rowers_drum: { n: 6 } } }, { mult: 7 });
  gives('rowers_drum', { ms: 600, state: { rowers_drum: { n: 6 } } }, { mult: 6 });
  gives('rope_maker', { before: t => { t.s.streak = 3; } }, { mult: 8 });
  gives('night_watchman', {}, { mult: 18 });
  gives('night_watchman', { before: t => { t.s.wins = 1; } }, {});
});
it('rowers_drum', () => {
  const t = table({ jokers: ['rowers_drum'], state: { rowers_drum: { n: 6 } }, pile: '7S 2H' });
  t.miss(0, 300); assert.equal(t.s.jokers[0].state.n, 1);
  t.miss(0, 300); assert.equal(t.s.jokers[0].state.n, 0);
});
it('rope_maker', () => {
  const t = table({ jokers: ['rope_maker'], pile: '7S 7H' });
  assert.equal(score({ t }).joker.mult, 2);
  lay(t, '7S 7H'); assert.equal(score({ t }).joker.mult, 4);
  lay(t, '7S 7H'); t.hit(1, 500); t.drain();
  lay(t, '7S 7H'); assert.equal(score({ t }).joker.mult, 2, 'a pile lost starts it again');
});

test('challenges and faces', () => {
  gives('spear_bearer', { how: 'challenge' }, { mult: 12 });
  gives('spear_bearer', {}, {});
  gives('war_chariot', { how: 'challenge' }, { xmult: 2 });
  gives('war_chariot', {}, {});
  gives('young_soldier', { pile: 'JS 2H JH KD 7S 7H' }, { mult: 12 });
  gives('lady_of_the_house', { pile: 'JS 2H QH KD 7S 7H' }, { mult: 6 });
  gives('old_king', { pile: 'KS 2H KH 7S 7H' }, { xmult: 2.25 });
  gives('first_stone', { pile: 'AS 2H 7S 7H' }, { chips: 20, mult: 4 });
});
it('barred_gate', () => {
  const t = table({ jokers: ['barred_gate'] }), [q, j] = parseCards('QS JS');
  assert.equal(t.chances(q, 0, 1), 1); assert.equal(t.chances(j, 0, 1), 1, 'never below one'); assert.equal(t.chances(q, 1, 0), 2);
});
it('side_door', () => {
  const t = table({ jokers: ['side_door'] }), [q] = parseCards('QS');
  assert.equal(t.chances(q, 1, 0), 3); assert.equal(t.chances(q, 0, 1), 2);
});
it('hostage_taker', () => {
  const r = score({ jokers: ['hostage_taker'], how: 'challenge' });
  assert.equal(count(r.events, 'steal'), 2);
  assert.equal(r.t.s.seats[1].stack.length, 18);
  assert.equal(count(score({ jokers: ['hostage_taker'] }).events, 'steal'), 0);
});

test('gold', () => {
  gives('salt_trader', { pile: '2S 9C KD 3S 8H JC 4D 2C 9H 5S 7S 7H' }, { gold: 3 });
  gives('salt_trader', { pile: '7S 7H' }, {});
  gives('gold_weigher', { gold: 11 }, { mult: 3 });
  gives('gold_weigher', { gold: -4 }, {});
});
it('tax_scribe', () => {
  const r = run(); r.cheat({ joker: 'tax_scribe' }); const t = r.sit(); t.give({ score: 1e9 });
  assert.equal(r.settle().lines.find(l => l.why === 'joker').amount, 4);
});
it('tomb_robber', () => {
  const t = table({ jokers: ['tomb_robber'], pile: '7S 7H', rivals: [{ id: 'ipuy', cards: 1 }, { id: 'baki', cards: 9 }] });
  t.s.seats[1].stack = [];
  const { events } = score({ t });
  assert.deepEqual(events.filter(e => e.type === 'gold').map(e => e.amount), [2, 3]);
});
it('beggars_bowl', () => {
  const t = table({ jokers: ['beggars_bowl'], pile: '7S 2H' });
  for (let i = 0; i < 8; i++) t.miss(1, 400);
  assert.equal(t.s.gold, 15, 'five at most');
});
it('pawned_necklace', () => {
  const r = shopping(); r.s.gold = 0;
  assert.equal(r.canAfford(5), false); r.cheat({ joker: 'pawned_necklace' });
  assert.equal(r.canAfford(20), true); assert.equal(r.canAfford(21), false);
});
it('court_jeweler', () => {
  let paid = 0, n = 0;
  for (let seed = 1; seed < 300; seed++) { const r = score({ jokers: ['court_jeweler'], pile: 'KS QH 2C JD 7S 7H', seed }); paid += r.joker.gold; n += 3; }
  assert.ok(paid / n > 0.15 && paid / n < 0.25, 'about one in five: ' + paid / n);
  gives('court_jeweler', { pile: 'AS 7S 7H' }, {});
});
it('temple_tithe', () => {
  const r = run(); r.s.gold = 12; r.cheat({ joker: 'temple_tithe' }); const t = r.sit(); t.give({ score: 1e9 });
  assert.equal(r.settle().lines.find(l => l.why === 'interest').amount, 4);
});

test('scoring again', () => {
  const times = (id, o) => { seenTests.add(id); const r = score({ jokers: [id], ...o }); const n = {}; for (const c of r.cards) n[c.card] = (n[c.card] || 0) + 1; return Object.values(n); };
  assert.deepEqual(times('echoing_hall', { pile: '2S 7S 7H' }), [1, 1, 3]);
  assert.deepEqual(times('mirror_lake', { pile: 'KS AS 7S 7H' }), [2, 1, 1, 1]);
  assert.deepEqual(times('small_drum', { pile: '2S 5S AS 6D 7S 7H' }), [2, 2, 1, 1, 1, 1]);
  assert.deepEqual(times('funeral_song', { pile: '7S 7H', stack: 12 }), [2, 2]);
  assert.deepEqual(times('funeral_song', { pile: '7S 7H', stack: 13 }), [1, 1]);
  assert.deepEqual(times('ra', { pile: '2S 7S 7H' }), [2, 2, 2]);
});

const two = [{ id: 'hori', cards: 20 }, { id: 'ipuy', cards: 20 }];      // Hori is quick, Ipuy is slow
it('held_breath', () => {
  const t = table({ jokers: ['held_breath'], pile: '7S 7H' });
  const at = t.s.at;
  assert.ok(t.use(0)); t.advance(400); assert.equal(t.s.at, at, 'nothing else moves'); t.advance(200); assert.ok(t.s.at > at);
  assert.ok(t.use(0)); assert.equal(t.use(0), false, 'twice a round');
});
it('cold_stare', () => {
  const t = table({ jokers: ['cold_stare'], pile: '7S 7H', rivals: two });
  t.planAll(); assert.ok(t.use(0));
  assert.ok(t.view().seats.slice(1).every(p => p.frozen === 4000)); assert.ok(t.rivals.every(p => !p.plan));
  assert.equal(t.view().jokers[0].ready, false);
});
it('water_clock', () => { const t = table({ jokers: ['water_clock'] }); const at = t.s.at; t.use(0); t.advance(1000); assert.equal(Math.round(t.s.at - at), 500); t.advance(5000); t.advance(1000); assert.equal(Math.round(t.s.at - at), 4000); });
it('undertow', () => {
  const t = table({ jokers: ['undertow'] });
  assert.equal(t.view().jokers[0].ready, false, 'nothing to take back yet');
  const first = t.you.stack[0].id; t.flip(); t.advance(200); assert.equal(t.s.pile.length, 1);
  assert.ok(t.use(0)); assert.equal(t.s.pile.length, 0); assert.equal(t.you.stack[0].id, first); assert.equal(t.s.turn, 0);
});
it('turned_to_stone', () => {
  const t = table({ jokers: ['turned_to_stone'], rivals: two }); t.use(0);
  assert.equal(t.s.seats[1].barred, true); assert.equal(t.s.seats[2].barred, false);
});
it('heavy_air', () => { const a = table({}), b = table({ jokers: ['heavy_air'] }); assert.equal(Math.round(b.speedOf(b.rivals[0]) - a.speedOf(a.rivals[0])), 100); });
it('blue_lotus', () => {
  const a = table({ rivals: two }), b = table({ jokers: ['blue_lotus'], rivals: two }), k = i => b.speedOf(b.rivals[i]) / a.speedOf(a.rivals[i]);
  assert.equal(k(0).toFixed(3), '1.300'); assert.equal(k(1), 1);
});
it('stung_hand', () => { const t = table({ jokers: ['stung_hand'], pile: '7S 2H' }); t.miss(1, 300); assert.equal(t.view().seats[1].frozen, 6000); });
it('scarab_swarm', () => { const { t } = score({ jokers: ['scarab_swarm'], rivals: two }); assert.ok(t.view().seats.slice(1).every(p => p.frozen === 2000)); });
it('cobra_basket', () => {
  const t = table({ jokers: ['cobra_basket'], pile: '7S 7H', rivals: two }); t.hit(1, 300);
  assert.equal(t.view().seats[1].frozen, 5000); assert.equal(t.view().seats[2].frozen, 0);
});
it('shadow_clock', () => {
  for (const [jokers, want] of [[[], 'late'], [['shadow_clock'], 'hit']]) {
    const t = table({ jokers, rules: { grace: 5000 } });
    lay(t, '9S 7H'); t.you.stack.unshift(...parseCards('7C 2D', 'x')); t.s.turn = 0; t.arm(); t.rivals[0].barred = true;
    t.flip(); t.advance(200); t.s.turn = 0; t.arm(); t.flip(); t.advance(131);      // the 2 has just covered the double
    t.advance(100); assert.equal(t.slap(), want);
  }
});

it('linen_wrapping', () => {
  const t = table({ jokers: ['linen_wrapping'], pile: '7S 2H' }), n = t.you.stack.length;
  t.miss(0, 300); assert.equal(t.you.stack.length, n); t.miss(0, 300); assert.equal(t.you.stack.length, n - 1);
});
it('second_heart', () => { assert.equal(table({ rules: { comebacks: 1 }, jokers: ['second_heart'] }).view().comebacks, 2); assert.equal(table({ jokers: ['second_heart'] }).view().comebacks, null); });
it('reed_boat', () => {
  const t = table({ jokers: ['reed_boat'], stack: 0, rules: { comebacks: 0 }, pile: '7S 7H' }); t.hit(1, 300);
  assert.equal(t.you.stack.length, 10); assert.equal(t.s.jokers.length, 0, 'then it sinks'); assert.notEqual(t.s.phase, 'over');
  const ids = t.you.stack.map(c => c.id); assert.equal(new Set(ids).size, 10);
});
it('ember_bowl', () => { const t = table({ jokers: ['ember_bowl'], pile: '7S 2H' }); t.miss(0, 1); lay(t, '7S 2H 3C'); t.miss(0, 1); lay(t, '7S 7H'); assert.equal(score({ t }).joker.mult, 6); });
it('burnt_offering', () => { const t = table({ jokers: ['burnt_offering'], pile: '7S 2H' }); t.miss(0, 1); lay(t, '7S 2H 3C'); t.miss(0, 1); lay(t, '7S 7H'); assert.equal(score({ t }).joker.chips, 10); });

it('pickpocket', () => {
  const r = score({ jokers: ['pickpocket'], rivals: [{ id: 'ipuy', cards: 8 }, { id: 'baki', cards: 15 }] }), e = r.events.find(x => x.type === 'steal');
  assert.equal(e.from, 2); assert.equal(count(score({ jokers: ['pickpocket'], how: 'challenge' }).events, 'steal'), 0);
});
it('face_thief', () => {
  const t = table({ jokers: ['face_thief'], rivals: [{ id: 'ipuy', cards: 30 }, { id: 'baki', cards: 30 }] }), got = t.start$.filter(e => e.type === 'steal');
  assert.equal(got.length, 2); assert.ok(got.every(e => e.card.rank > 10));
});
it('double_crown', () => {
  const t = table({ jokers: ['double_crown'] }); assert.equal(t.you.stack.length, 62);
  assert.equal(new Set(t.you.stack.map(c => c.id)).size, 62); assert.equal(t.you.stack.filter(c => c.temp).length, 10);
});
it('embalmer', () => { const r = run(); r.cheat({ joker: 'embalmer' }); r.sit().give({ score: 1e9 }); r.settle(); assert.equal(r.s.cards.filter(c => c.up).length, 1); });
it('grave_digger', () => {
  const r = run(); r.cheat({ joker: 'grave_digger' }); r.sit().give({ score: 1e9 }); r.settle();
  assert.equal(r.s.cards.length, 51); assert.equal(r.s.cards.filter(c => c.rank === 2).length, 3); assert.equal(r.s.jokers[0].state.n, 2);
  gives('grave_digger', { state: { grave_digger: { n: 8 } } }, { mult: 8 });
});
test('cards in hand and in the pile', () => {
  gives('full_storehouse', { stack: 14 }, { chips: 28 });
  gives('river_stones', { pile: '2S 5C AS 6D 7S 7H' }, { mult: 6 });
  gives('scribes_palette', { pile: '2S 6C 10S JD 7S 7H' }, { chips: 48 });
});

it('unfinished_pyramid', () => { const t = table({ jokers: ['unfinished_pyramid'], pile: '7S 7H' }); assert.equal(score({ t }).joker.chips, 2); lay(t, '7S 7H'); assert.equal(score({ t }).joker.chips, 4); });
it('rising_nile', () => { const r = run(); r.cheat({ joker: 'rising_nile' }); r.sit().give({ score: 1e9 }); r.settle(); assert.equal(r.s.jokers[0].state.n, 3); gives('rising_nile', { state: { rising_nile: { n: 9 } } }, { mult: 9 }); });
it('shedding_snake', () => { const r = shopping(); r.cheat({ joker: 'shedding_snake', god: 'g_double' }); r.useItem(0); assert.equal(r.s.jokers[0].state.n, 0.1); gives('shedding_snake', { state: { shedding_snake: { n: 0.5 } } }, { xmult: 1.5 }); gives('shedding_snake', {}, {}); });
it('royal_tally', () => {
  const t = table({ jokers: ['royal_tally'], pile: '7S 7H', rivals: [{ id: 'ipuy', cards: 1 }, { id: 'baki', cards: 9 }] }); t.s.seats[1].stack = [];
  score({ t }); assert.equal(t.s.jokers[0].state.n, 0.1); gives('royal_tally', { state: { royal_tally: { n: 0.7 } } }, { xmult: 1.7 });
});
it('fed_crocodile', () => {
  const r = run(); r.cheat({ joker: 'fed_crocodile' }); r.cheat({ joker: 'war_chariot' }); r.cheat({ joker: 'mud_brick' }); r.sit();
  assert.deepEqual(r.s.jokers.map(j => j.id), ['fed_crocodile', 'mud_brick']); assert.equal(r.s.jokers[0].state.n, 6, 'a chariot costs 7 and sells for 3');
  gives('fed_crocodile', { state: { fed_crocodile: { n: 6 } } }, { mult: 6 });
});
it('melting_wax', () => {
  const t = table({ jokers: ['melting_wax'], state: { melting_wax: { n: 8 } }, pile: '7S 7H' });
  assert.equal(score({ t }).joker.chips, 8); lay(t, '7S 7H'); assert.equal(score({ t }).joker.chips, 4); assert.equal(t.s.jokers.length, 0);
  gives('melting_wax', {}, { chips: 120 });
});
it('date_cluster', () => {
  gives('date_cluster', {}, { mult: 20 });
  const r = run(); r.cheat({ joker: 'date_cluster' }); for (let i = 0; i < 5; i++) { r.sit().give({ score: 1e9 }); r.settle(); if (i < 4) assert.equal(r.s.jokers[0].state.n, 16 - 4 * i); r.leave(); }
  assert.equal(r.s.jokers.length, 0);
});
it('ripe_fig', () => {
  gives('ripe_fig', {}, { mult: 15 }); let gone = 0;
  for (let i = 0; i < 200; i++) { const r = run({ seed: 'fig' + i }); r.cheat({ joker: 'ripe_fig' }); r.sit().give({ score: 1e9 }); r.settle(); gone += r.s.jokers.length ? 0 : 1; }
  assert.ok(gone > 24 && gone < 60, 'about one in five: ' + gone);
});
it('cheap_wine', () => { const got = new Set(); for (let seed = 1; seed < 400; seed++) got.add(score({ jokers: ['cheap_wine'], seed }).joker.mult); assert.equal(Math.min(...got), 0); assert.equal(Math.max(...got), 20); });
it('knucklebones', () => { let hit = 0; for (let seed = 1; seed <= 600; seed++) { const m = score({ jokers: ['knucklebones'], seed }).joker.mult; assert.ok(m === 0 || m === 30); hit += m ? 1 : 0; } assert.ok(hit > 160 && hit < 240, 'one in three: ' + hit); });

test('multipliers with a condition', () => {
  gives('last_throw', { stack: 10 }, { xmult: 3 }); gives('last_throw', { stack: 11 }, {});
  gives('black_land', { pile: '7H 7S' }, { xmult: 1.75 }); gives('black_land', { pile: '7S 7H' }, {});
  gives('red_land', { pile: '7S 7H' }, { xmult: 1.75 }); gives('red_land', { pile: '7H 7S' }, {});
  const three = [{ id: 'ipuy', cards: 9 }, { id: 'baki', cards: 9 }, { id: 'merit', cards: 9 }];
  gives('crowded_table', { rivals: three }, { xmult: 1.75 });
  gives('empty_chairs', { rivals: three, before: t => { t.s.knocked = 2; } }, { xmult: 2 }); gives('empty_chairs', { rivals: three }, {});
  gives('balanced_scales', { pile: '2S 9H 7S 7H' }, { xmult: 2.5 }); gives('balanced_scales', { pile: '9H 7S 7H' }, {});
  gives('four_corners', { pile: '2S 9C 7D 7H' }, { xmult: 2 }); gives('four_corners', { pile: '2S 9S 7D 7H' }, {});
  gives('four_corners', { pile: '2S 9S/malachite 7D 7H' }, { xmult: 2 }); gives('four_corners', { pile: '2S/malachite 7H' , before: t => t.set({ rule: 'all' }), known: ['double'], ms: 1 }, {});
});

test('bending the combos', () => {
  const can = (jokers, pile, known) => { jokers.forEach(j => seenTests.add(j)); return table({ jokers, pile, known }).found().map(c => c.id).join(' '); };
  assert.equal(can([], '3D 7S 2H 9C 7H'), ''); assert.equal(can(['wide_net'], '3D 7S 2H 9C 7H'), 'sandwich');
  assert.equal(can([], '4S 6H 7D'), ''); assert.equal(can(['broken_stair'], '4S 6H 7D'), 'run');
  assert.equal(can(['smudged_ink', 'flood_marker'], '2H 9D JH'), 'flush'); assert.equal(can(['flood_marker'], '2H 9D JH'), ''); assert.equal(can(['flood_marker'], '2H 9H JH'), 'flush');
  assert.equal(can(['crooked_sum'], '4S 5H'), 'ten'); assert.equal(can([], '4S 5H'), '');
  assert.equal(can(['palace_gossip'], 'JS QH'), 'marriage'); assert.equal(can([], 'JS QH'), '');
  assert.equal(can(['carved_triad'], '3H JS KH JD', ['x']), 'triple'); assert.equal(can(['carved_triad'], '3H JS KH JD QC', ['x']), 'four');
  assert.equal(can(['hand_mirror'], 'KD 4S 7H 7D 4C'), 'mirror'); assert.equal(can(['hand_mirror'], 'KD 4S 8H 3H 9S'), 'mirror'); assert.equal(can(['moon_calendar'], 'KS 5H'), 'fifteen'); assert.equal(can(['moon_calendar'], 'KS AH'), 'twentyone');
  // smudged ink also widens the jokers that look for suits
  assert.equal(score({ jokers: ['carnelian_bead', 'smudged_ink'], pile: '7D 7H' }).joker.mult, 4);
});

it('your_own_shadow', () => {
  const r = score({ jokers: ['your_own_shadow', 'jackal_pup'] }); assert.equal(r.sum(0).mult, 4); assert.equal(r.sum(1).mult, 4); assert.equal(r.e.steps.find(x => x.i === 0).id, 'your_own_shadow');
  assert.equal(score({ jokers: ['jackal_pup', 'your_own_shadow'] }).sum(1).steps, 0, 'nothing to its right');
  const grown = score({ jokers: ['your_own_shadow', 'unfinished_pyramid'] }); assert.equal(grown.t.s.jokers[1].state.n, 2, 'a copy never makes it grow twice');
  const chain = score({ jokers: ['your_own_shadow', 'your_own_shadow', 'mud_brick'] }); assert.equal(chain.sum(0).chips, 40);
  assert.equal(score({ jokers: ['your_own_shadow', 'first_memory'] }).total, score({}).total, 'two copiers copying each other do nothing');
  const t = table({ jokers: ['your_own_shadow', 'cold_stare'] }); assert.equal(t.view().jokers[0].ready, true); assert.ok(t.use(0)); assert.ok(t.use(1));
});
it('first_memory', () => { const r = score({ jokers: ['mud_brick', 'jackal_pup', 'first_memory'] }); assert.equal(r.sum(2).chips, 40); assert.equal(score({ jokers: ['first_memory', 'mud_brick'] }).sum(0).steps, 0); });

it('osiris', () => {
  const t = table({ jokers: ['osiris'], rules: { comebacks: 0 }, pile: '7S 7H' }); t.s.gone.push(...t.you.stack); t.you.stack = []; const all = t.yourDeck().length; t.hit(1, 300);
  assert.equal(all, 54); assert.equal(t.you.stack.length, 27); t.you.stack = []; lay(t, '7S 7H'); t.hit(1, 300); assert.equal(t.s.phase, 'over', 'once a round');
});
it('thoth', () => { const t = table({ jokers: ['thoth'], pile: '7S 7H' }), x = []; for (let i = 0; i < 10; i++) { x.push(score({ t }).joker.xmult); lay(t, '7S 7H'); } assert.deepEqual(x, [1, 1, 1, 1, 5, 1, 1, 1, 1, 5]); });
it('nut', () => { const t = table({ jokers: ['nut'], pile: '2S! 3H! 7S 7H!' }); score({ t }); assert.equal(t.s.jokers[0].state.n, 0.06); gives('nut', { state: { nut: { n: 0.5 } } }, { xmult: 1.5 }); });
it('isis', () => {
  const r = run(); r.cheat({ joker: 'isis' }); const t = r.sit(); t.s.taken = parseCards('3S KH 9D', 'q', 1); t.give({ score: 1e9 }); r.settle();
  assert.equal(r.s.cards.length, 53); const c = r.s.cards[52]; assert.equal(c.rank, 13); assert.ok(c.up);
});

it('river_heron', () => {
  const t = table({ jokers: ['river_heron'], pile: '7S 7H' });
  assert.equal(score({ t }).joker.chips, 0);
  lay(t, '7S 7H'); t.hit(1, 200); t.drain();
  assert.equal(score({ t: lay(t, '7S 7H') }).joker.chips, 110);
  assert.equal(score({ t: lay(t, '7S 7H') }).joker.chips, 0);
});
it('raised_palm', () => {
  const t = table({ jokers: ['raised_palm'], pile: '4S 7H', rivals: [{ id: 'ipuy', cards: 10 }, { id: 'baki', cards: 10 }] });
  assert.equal(t.fx.val('fool', 0.25, { t }), 0.7);
  t.rng.chance = () => true; assert.ok(t.bluff());
  assert.equal(t.s.stats.fooled, 2); assert.equal(t.s.gold, 14, 'paid once even with two rivals');
  assert.equal(t.fx.val('fool', 0.25, { t }), 0.25);
});
it('glyph_cutter', () => {
  gives('glyph_cutter', {}, {});
  gives('glyph_cutter', { before: t => { t.s.pile[0].card.mark = 'eye'; t.s.pile[1].card.mark = 'ankh'; } }, { chips: 90 });
});
it('ink_rubbing', () => {
  const t = table({ jokers: ['ink_rubbing', 'glyph_cutter'], pile: '7S 7H' });
  t.s.pile[0].card.mark = 'ankh'; t.s.pile[0].card.seal = 'red';
  assert.equal(score({ t }).sum(1).chips, 135, 'mark, seal and rubbing stack on the same card');
});
it('flood_priest', () => {
  const t = table({ jokers: ['flood_priest'], pile: '7S 7H', items: [{ kind: 'god', id: 'g_double' }], itemRoom: 1 });
  const big = '2S 3H 4S 6D 5C 9S JC QD 7S 7H';
  score({ t: lay(t, big) }); assert.equal(t.s.items.length, 1); t.s.items.pop();
  score({ t: lay(t, '7S 7H') }); assert.equal(t.s.items.length, 0);
  score({ t: lay(t, big) }); assert.equal(t.s.items.pop().kind, 'god');
  score({ t: lay(t, big) }); assert.equal(t.s.items.length, 0);
});
it('night_lamp', () => {
  gives('night_lamp', {}, { xmult: 1.8 });
  gives('night_lamp', { before: t => { t.s.stats.wrongs = 1; } }, {});
  const r = run(); r.cheat({ joker: 'night_lamp' });
  for (let n = 3; n; n--) { assert.equal(r.s.jokers[0].state.n, n); r.sit().give({ score: 1e9 }); r.settle(); r.leave(); }
  assert.equal(r.s.jokers.length, 0);
});
it('ferryman', () => {
  assert.equal(table({ jokers: ['ferryman'], gold: 2 }).use(0), false);
  const t = table({ jokers: ['ferryman'], gold: 3, pile: 'QS 4D 2S' });
  assert.ok(t.use(0)); assert.equal(t.s.gold, 0); assert.equal(t.use(0), false);
  assert.equal(score({ t, how: 'challenge' }).joker.steps, 0);
  const resumed = SLAP.Table.load(t.save());
  assert.equal(score({ t: lay(resumed, '7S 7H') }).joker.xmult, 3);
  assert.equal(score({ t: lay(resumed, '7S 7H') }).joker.steps, 0);
});
it('mirror_bank', () => {
  const result = score({ jokers: ['mirror_bank'], pile: '4C! 7S 7H!' });
  assert.deepEqual(result.cards.filter(c => c.again).map(c => c.card), ['p0', 'p2']);
});
it('paved_court', () => {
  gives('paved_court', { combos: { ten: { level: 2 }, sandwich: { level: 3 }, challenge: { level: 5 } } }, { mult: 8 });
  gives('paved_court', { combos: Object.fromEntries(SLAP.startCombos.map(k => [k, { level: 4 }])) }, { mult: 24 });
});
it('vault_key', () => {
  gives('vault_key', { keeper: 'sobek' }, { xmult: 2.5 });
  gives('vault_key', {}, { xmult: 0.85 });
});
it('market_scales', () => {
  const r = shopping();
  const sell = () => { r.cheat({ joker: 'mud_brick' }); assert.ok(r.sell('joker', r.s.jokers.length - 1).ok); };
  for (let i = 0; i < 3; i++) sell();
  r.cheat({ joker: 'market_scales' }); assert.match(r.text('joker', 'market_scales', 0), /x1.6 mult/);
  for (let i = 0; i < 6; i++) sell();
  r.leave(); assert.equal(score({ t: lay(r.sit(), '7S 7H') }).joker.xmult, 2.4);
});
it('twin_horizons', () => {
  gives('twin_horizons', { pile: '5S 5H' }, { xmult: 2.5 });
  gives('twin_horizons', { pile: '3D 7S 7H' }, { chips: 25 });
});

it('maat_scales', () => {
  const t = table({ pile: '7H 7S', jokers: ['maat_scales'] });
  t.hit(1, 10);
  assert.equal(score({ t:lay(t, '6C 6D') }).joker.xmult, 3);
  assert.equal(score({ t:lay(t, '7C 7D') }).joker.xmult, 1);
});
it('ptah', () => {
  const t = table({ pile:'5C 5S', jokers:['ptah'] });
  assert.equal(score({ t }).joker.xmult, 2);
  assert.equal(score({ t:lay(t, '7H 7D') }).joker.xmult, 2);
  assert.equal(score({ t:lay(t, 'QC 3S 4H'), how:'challenge' }).joker.xmult, 2.5);
  for (const id of ['sandwich','marriage','run','sixnine']) t.practice(id);
  assert.equal(score({ t:lay(t, '7H 7D') }).joker.xmult, 4);
});
it('neith', () => {
  const r = score({ pile:'5S 8H 5C 8C 4H 7S 7D', jokers:['neith'] });
  assert.deepEqual(r.cards.filter(c=>c.again).map(c=>c.card), ['p0','p0','p1','p1','p2','p2','p3','p3','p5','p5','p6','p6']);
});
it('khonsu', () => {
  gives('khonsu', { ms:420 }, { xmult:2, gold:1 });
  gives('khonsu', { ms:421 });
});
it('atum', () => {
  const t = table({ jokers:['atum'] });
  assert.ok(t.use(0));
  const copy = SLAP.Table.load(t.save());
  assert.equal(score({ t:lay(copy, '7S 7H') }).joker.xmult, 4);
  assert.equal(score({ t:lay(copy, '7S 7H') }).joker.xmult, 1);
  assert.equal(copy.use(0), false);
});

test('every joker has a test, and the ones that grow say their value', () => {
  assert.deepEqual(JOKERS.map(j => j.id).filter(id => !seenTests.has(id)), []);
  assert.deepEqual(JOKERS.map(j => j.id).filter(id => !SLAP.jokerLogic[id]), []);
  assert.deepEqual(Object.keys(SLAP.jokerLogic).filter(id => !SLAP.jokers[id]), []);
  for (const j of JOKERS) assert.equal(!!j.use, !!SLAP.jokerLogic[j.id].use, j.id); for (const j of JOKERS) if (j.use) assert.equal(SLAP.jokerLogic[j.id].use.uses, j.use, j.id);
  const r = shopping(); for (const j of JOKERS) { r.s.jokers = []; r.cheat({ joker: j.id }); const words = r.text('joker', j.id, 0); assert.ok(words.startsWith(j.text), j.id); assert.ok(!/undefined|NaN|null/.test(words), words); if (SLAP.jokerLogic[j.id].init && j.id !== 'beggars_bowl') assert.match(words, /\(now .*\{.+\}.*\)$/, j.id + ': ' + words); }
});

test('jokers work left to right', () => {
  assert.ok(score({ jokers: ['jackal_pup', 'patient_fisherman'], pile: '2S 9C KD 3S 8H JC 4D 2C 7S 7H' }).total > score({ jokers: ['patient_fisherman', 'jackal_pup'], pile: '2S 9C KD 3S 8H JC 4D 2C 7S 7H' }).total);
});

test('finishes', () => {
  const base = { jokers: ['jackal_pup'] };
  assert.deepEqual(score({ ...base, finish: { jackal_pup: 'gilded' } }).e.steps.filter(s => s.by === 'joker').map(s => [s.finish || '', s.chips || 0, s.mult || 0]), [['gilded', 50, 0], ['', 0, 4]]);
  assert.equal(score({ ...base, finish: { jackal_pup: 'painted' } }).joker.mult, 14);
  const j = score({ ...base, finish: { jackal_pup: 'jeweled' } }).e.steps.filter(s => s.by === 'joker'); assert.equal(j[1].xmult, 1.5); assert.equal(j[1].finish, 'jeweled');
  const r = shopping(); for (let i = 0; i < 5; i++) r.cheat({ joker: 'mud_brick' }); assert.equal(r.jokerSpace(), 0); r.setFinish(r.s.jokers[0], 'ka'); assert.equal(r.jokerSpace(), 1);
});
