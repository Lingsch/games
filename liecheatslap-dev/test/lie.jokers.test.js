import test from 'node:test';
import { assert, LIE, sit, say, theirs, settled, reckon, of, names, ids } from './liehelp.mjs';
import { run, shopping } from './helpers.mjs';
import { JOKERS } from '../src/content/lie.js';
import { stepOf } from '../src/core/lie/table.js';

const seen = new Set();
// id, what happens, and what the joker should add. Whatever is not named should be nothing.
function gives(id, setup = {}, want = {}) {
  seen.add(id);
  const { joker } = reckon({ jokers: [id], ...setup }), full = { chips: 0, mult: 0, xmult: 1, gold: 0, ...want };
  for (const k in full) assert.equal(joker[k], full[k], `${id} ${JSON.stringify({ ...setup, before: undefined })}: ${k} ${joker[k]}, wanted ${full[k]}`);
}
const it = (id, f) => { seen.add(id); test('joker ' + id, f); };
const lieRun = (o = {}) => run({ game: 'lie', ...o }), market = (o = {}) => shopping({ game: 'lie', ...o });
const own = (t, i = 0) => t.s.jokers[i].state.n;

test('plain and suits', () => {
  gives('stray_dog', {}, { mult: 4 }); gives('stray_dog', { how: 'bait' }, { mult: 4 }); gives('stray_dog', { how: 'catch' }, { mult: 4 });
  gives('limestone_block', {}, { chips: 30 });
  gives('heart_scarab', { play: '7H' }, { mult: 3 }); gives('heart_scarab', { play: '7S 7D' }, {}); gives('heart_scarab', { play: '7S 7H 9H' }, { mult: 6 });
  gives('heart_scarab', { play: '7H', how: 'bait', pile: '2H 3H 4S' }, { mult: 9 });
  gives('bright_faience', { play: '7D 7S' }, { mult: 3 }); gives('digging_stick', { play: '7S KS' }, { mult: 6 }); gives('lotus_pond', { play: '2C' }, { mult: 3 });
  gives('lotus_pond', { play: '7S', before: t => { t.you.hand[0].up = 'malachite'; } }, {});
});

test('reads', () => {
  gives('plain_speaker', { play: '7S' }, { mult: 12 }); gives('plain_speaker', { play: '7S 7H' }, {}); gives('plain_speaker', { play: '2C' }, {});
  gives('twin_sisters', { play: '7S 7H' }, { mult: 15 }); gives('twin_sisters', { play: '7S 7H 7D' }, {});
  gives('whole_loaf', { play: '7S 7H 7D' }, { chips: 100 }); gives('whole_loaf', { play: '7S 7H' }, {});
  gives('watered_beer', { play: '7S 9H' }, { mult: 12 }); gives('watered_beer', { play: '9H' }, {});
  gives('white_linen', { play: '9H' }, { chips: 50 }); gives('white_linen', { play: '7S' }, {});
  gives('bold_painter', { play: '9H KS' }, { mult: 9 }); gives('bold_painter', { play: '9H 7S' }, {});
  gives('guard_goose', { how: 'catch' }, { mult: 8 }); gives('guard_goose', {}, {});
  gives('baited_hook', { how: 'bait' }, { mult: 15 }); gives('baited_hook', {}, {});
  gives('fish_story', { play: '9H KS 2C' }, { xmult: 2 }); gives('fish_story', { play: '9H KS' }, {});
  gives('the_weaver', { play: '9H', before: t => { t.s.streak.lies = 2; } }, { xmult: 2 }); gives('the_weaver', { play: '9H', before: t => { t.s.streak.lies = 1; } }, {});
  gives('sealed_ledger', { how: 'catch' }, { xmult: 2 }); gives('sealed_ledger', { how: 'catch', hand: '7S 7H KS' }, {});
});

// --- suspicion
const sus = t => t.rivals.map(p => p.sus);
it('straight_face', () => { const rise = jokers => { const t = sit({ jokers, due: 7 }), was = t.rivals[0].sus; say(t, '7S 7H 7D'); return t.rivals[0].sus - was; }; assert.equal(rise([]), 14); assert.equal(rise(['straight_face']), 7); const caught = jokers => { const t = sit({ jokers, due: 7 }); say(t, '9H'); const was = t.rivals[0].sus; t.accuse(1); settled(t); return t.rivals[0].sus - was; }; assert.equal(caught(['straight_face']) * 2, caught([])); });
it('kind_eyes', () => { const o = { dealt: true, rivals: [{ id: 'userhat' }, { id: 'tuya' }] }; assert.ok(sit(o).view().seats.slice(1).every(p => p.step > 0)); assert.ok(sit({ ...o, jokers: ['kind_eyes'] }).view().seats.slice(1).every(p => p.step === 0)); });
test('joker nervous_laugh', () => { for (const [v, m] of [[10, 0], [30, 3], [60, 6], [90, 9]]) gives('nervous_laugh', { others: ['2S 3S', '4S 5S'], before: t => { t.rivals[0].sus = 5; t.rivals[1].sus = v; } }, { mult: m }); });
const chance = (o, play = '9H') => { const t = sit({ due: 7, wary: true, ...o }); say(t, play); return t.callChance(t.rivals[0], t.s.play, 1); };
it('loud_mouth', () => { assert.ok(chance({ jokers: ['loud_mouth'] }) > 1.3 * chance({})); gives('loud_mouth', {}, { mult: 6 }); });
it('quiet_room', () => { assert.ok(Math.abs(chance({ jokers: ['quiet_room'] }) / chance({}) - 0.75) < 1e-9); });
it('burnt_incense', () => { const go = (jokers, how) => { const t = sit({ jokers, due: 7, others: ['2S 3S', '4S 5S'], before: t => t.rivals.forEach(p => { p.sus = 95; }) }); return reckon({ t, how }).t.rivals.map(p => stepOf(p.sus)); }; assert.deepEqual(go(['burnt_incense'], 'bait'), [0, 0]); assert.ok(go([], 'bait')[1] > 0); assert.ok(go(['burnt_incense'], 'play')[1] > 0); });
it('infamous', () => { gives('infamous', {}, { xmult: 1.75 }); const t = sit({ jokers: ['infamous'], due: 7, before: t => { t.rivals[0].sus = 60; } }); say(t, '7S'); const was = t.rivals[0].sus; t.accuse(1); settled(t); assert.equal(t.rivals[0].sus, was, 'a bait would lower it'); t.newLap(); assert.equal(t.rivals[0].sus, was, 'and so would a lap'); });
test('joker old_reputation', () => { const certain = t => { t.rivals[0].sus = 85; }; gives('old_reputation', { play: '9H', before: certain }, { xmult: 3 }); gives('old_reputation', { play: '7S', before: certain }, {}); gives('old_reputation', { play: '9H' }, {}); });

// --- getting away with it
it('silver_tongue', () => { const t = sit({ jokers: ['silver_tongue'], due: 7, wary: true, heart: 7, before: t => { t.s.told.lies = 0; t.rivals[0].hand.push(...t.s.well.splice(0, 0)); } }); say(t, '7S'); assert.equal(t.s.play.sealed, false, 'a truth is not covered'); settled(t); t.s.pos = 6; t.turnTo(0); say(t, '9H KS 2C'); assert.equal(t.s.play.sealed, true); assert.equal(t.s.play.caller, null); assert.equal(of(settled(t), 'called').length, 0); t.turnTo(0); say(t, '7H'); assert.equal(t.s.play.sealed, false, 'only the first lie'); });
it('clay_seal', () => { const t = sit({ jokers: ['clay_seal'], due: 7, wary: true }); assert.equal(t.view().jokers[0].ready, true); assert.ok(t.use(0)); assert.ok(!t.use(0), 'once a round'); assert.equal(t.view().sealed, true); say(t, '9H KS 2C 7S'); assert.equal(t.s.play.sealed, true); assert.equal(t.s.play.caller, null); assert.equal(t.view().sealed, false); settled(t); t.turnTo(0); say(t, '7H'); assert.equal(t.s.play.sealed, false); });
it('scapegoat', () => { const r = reckon({ jokers: ['scapegoat'], how: 'caught', play: '9H', pile: '2S 3S 4S 5S 6S', others: ['8S', '10S 10H'], by: 2 }); assert.equal(r.t.you.hand.length, 5); assert.equal(r.t.rivals[0].hand.length, 1 + 6, 'the next one at the table'); assert.deepEqual(of(r.events, 'took').map(e => e.seat), [1]); assert.equal(r.t.s.caught, 1); const p = reckon({ jokers: ['scapegoat'], how: 'catch', theirs: '2S', due: 2, hand: '7S 7H' }); assert.equal(p.t.you.hand.length, 3, 'a wrong call is not being caught'); });
it('sworn_witness', () => { const t = sit({ jokers: ['sworn_witness'], due: 7, pile: '2S 3S' }); say(t, '9H'); t.accuse(1); let ev = settled(t); assert.equal(of(ev, 'took')[0].seat, 1); assert.equal(of(ev, 'honest').length, 1); assert.equal(of(ev, 'score')[0].how, 'bait'); assert.equal(t.s.caught, 0); t.s.pos = 6; t.turnTo(0); say(t, 'KS'); t.accuse(1); ev = settled(t); assert.equal(of(ev, 'took')[0].seat, 0, 'only the first time'); assert.equal(of(ev, 'caught').length, 1); const truth = sit({ jokers: ['sworn_witness'], due: 7 }); say(truth, '7S'); truth.accuse(1); settled(truth); assert.deepEqual(truth.s.once, {}, 'the truth needs no witness'); });
it('loose_floor_stone', () => { const r = reckon({ jokers: ['loose_floor_stone'], how: 'caught', play: '9H', pile: '2S 3S 4S 5S 6S 8S' }); assert.equal(of(r.events, 'took').length, 0); assert.equal(of(r.events, 'swallowed')[0].cards.length, 7); assert.equal(r.t.you.hand.length, 5); r.t.s.pos = 6; r.t.turnTo(0); say(r.t, 'KS'); r.t.accuse(1); assert.equal(of(settled(r.t), 'took').length, 1, 'only the first of a round'); });
it('final_breath', () => { const go = (jokers, hand, level = 1) => { const r = lieRun({ seed: 'last' }); for (const joker of jokers) r.cheat({ joker }); r.s.combos.lastword = { level, uses: 0, xp: 0 }; const t = r.sit(); t.s.score=t.s.bet-1; t.you.hand = t.you.hand.slice(0, 1); for (const p of t.rivals) p.barred = true; t.play([t.you.hand[0].id]); settled(t); assert.equal(t.s.result.why, 'empty'); return r.settle().lines.map(l => [l.why, l.amount]); }; assert.deepEqual(go([]).filter(l => l[0] !== 'round'), [['sweep', 1]]); assert.deepEqual(go(['final_breath'], '', 3).filter(l => l[0] !== 'round'), [['sweep', 3], ['joker', 8]]); });
it('bribe_purse', () => {
  const t = sit({ jokers: ['bribe_purse'], due: 7, gold: 4, pile: '2S 3S' }); assert.equal(t.view().jokers[0].ready, false); say(t, '9H'); t.accuse(1); const c = of(t.drain(), 'called')[0]; assert.equal(c.wait, 3000, 'there is time to pay'); assert.equal(t.view().jokers[0].ready, true);
  assert.ok(t.use(0)); assert.equal(t.s.gold, 2); const ev = settled(t); assert.equal(of(ev, 'takenback').length, 1); assert.equal(of(ev, 'passed').length, 1); assert.equal(of(ev, 'score')[0].how, 'play'); assert.equal(t.you.hand.length, 5);
  const poor = sit({ jokers: ['bribe_purse'], due: 7, gold: 1 }); say(poor, '9H'); poor.accuse(1); assert.equal(of(poor.drain(), 'called')[0].wait, 1100); assert.equal(poor.use(0), false);
});
it('swift_sandals', () => { const t = sit({ jokers: ['swift_sandals'], due: 7 }), n = t.you.hand.length; assert.ok(t.use(0)); assert.equal(t.s.turn, 1); assert.equal(t.you.hand.length, n); assert.equal(t.claims()[0].value, 7, 'they get your rank'); assert.equal(of(t.drain(), 'skip')[0].seat, 0); assert.equal(sit({ jokers: ['swift_sandals'], turn: 1 }).use(0), false); });
it('loud_relative', () => {
  const o = { jokers: ['loud_relative'], due: 7, wary: true, others: ['2S 3S 4S 5S 7C', '4H 5H'] }, t = sit(o); say(t, '9H KS 2C'); assert.equal(t.callChance(t.rivals[0], t.s.play, 1), 0); assert.ok(t.callChance(t.rivals[1], t.s.play, 1) > 0);
  for (let seed = 1; seed < 60; seed++) { const g = sit({ ...o, seed, heart: 7, before: x => { x.s.told.lies = 9; } }); say(g, '9H'); assert.equal(g.s.play.caller.seat, 2, 'even a lie too many'); }
  const one = sit({ ...o, others: ['2S 3S 4S'] }); say(one, '9H KS 2C'); assert.ok(one.callChance(one.rivals[0], one.s.play, 1) > 0, 'with one rival there is nobody to compare');
  assert.equal(LIE.jokerFits(lieRun(), 'loud_relative'), true); assert.equal(LIE.jokerFits(lieRun({ heart: 3 }), 'loud_relative'), true);
});

// --- knowing things
it('crack_in_the_wall', () => { const t = sit({ jokers: ['crack_in_the_wall'], others: ['2S 3S', '4S 5S'] }), v = t.view(); assert.deepEqual(v.seats.map(p => p.seen.length), [0, 2, 2]); assert.ok(t.rivals[0].hand.some(c => c.id === v.seats[1].seen[0].id)); assert.equal(sit().view().seats[1].seen.length, 0); });
it('careful_count', () => { gives('careful_count', {}, { mult: 3 }); assert.equal(sit().view().unseen, null); assert.equal(sit({ jokers: ['careful_count'], due: 7, others: ['7C 2S'] }).view().unseen, 1, 'you hold three of them'); assert.equal(sit({ jokers: ['careful_count'], due: 13, others: ['KH KD'], well: 'KC' }).view().unseen, 3); });
it('truth_feather', () => { for (const [cards, lie] of [['2S', true], ['7C', false]]) { const t = sit({ jokers: ['truth_feather'], due: 7, others: ['2S 7C 3S'] }); assert.equal(t.view().jokers[0].ready, false); theirs(t, cards, { due: 7 }); assert.equal(t.view().play.lie, null); assert.ok(t.use(0)); assert.equal(of(t.drain(), 'learned')[0].lie, lie); assert.equal(t.view().play.lie, lie); assert.ok(!t.use(0), 'you know already'); settled(t); theirs(t, '3S'); assert.ok(t.use(0), 'twice a round'); settled(t); } });
it('mirror_behind_them', () => { const t = sit({ jokers: ['mirror_behind_them'], others: ['2S 3S', '4S 5S'] }); assert.ok(t.use(0)); const e = of(t.drain(), 'shown')[0]; assert.equal(e.ms, 5000); assert.equal(e.cards.length, 4); t.advance(4900); assert.deepEqual(t.view().seats.map(p => p.seen.length), [0, 2, 2]); t.advance(200); assert.deepEqual(t.view().seats.map(p => p.seen.length), [0, 0, 0]); });
const tells = (o, cards) => { let shown = 0; for (let seed = 1; seed <= 200; seed++) { const t = sit({ seed, due: 7, others: [cards], rivals: [{ id: 'paneb' }], ...o }); t.turnTo(1); shown += t.s.plan.tell ? 1 : 0; } return shown; };
it('palm_reader', () => { assert.ok(tells({}, '7C') > 8); assert.equal(tells({ jokers: ['palm_reader'] }, '7C'), 0); assert.ok(tells({ jokers: ['palm_reader'] }, '2S') > 150); assert.equal(LIE.jokerFits(lieRun({ deck: 'silence' }), 'palm_reader'), false); });

// --- gold
it('crocodile_tears', () => { const t = sit({ jokers: ['crocodile_tears'], due: 7, gold: 0, hand: '9H KS 2C 3H 4H' }); for (const [card, gold] of [['9H', 2], ['KS', 4], ['2C', 4], ['3H', 4]]) { t.s.pos = 6; t.turnTo(0); say(t, card); t.accuse(1); settled(t); assert.equal(t.s.gold, gold); } });
test('Egg Money rolls as Rare and keeps its normal buy and sell prices', () => {
  const r = lieRun(), id = 'fine_collector';
  // Choose Egg Money whenever it is in the offered rarity pool.
  const rng = { pick: pool => pool.find(j => j.id === id) || pool[0] };
  assert.notEqual(r.make('joker', null, { rarity: 'C', rng }).id, id);
  const egg = r.make('joker', null, { rarity: 'R', rng });
  assert.equal(egg.id, id);
  assert.equal(r.fullPrice(egg), 5);
  assert.equal(r.sellPrice(egg), 2);
});
it('fine_collector', () => { assert.equal(reckon({ jokers: ['fine_collector'], how: 'catch', gold: 0 }).t.s.gold, 1); assert.equal(reckon({ jokers: ['fine_collector'], how: 'bait', gold: 0 }).t.s.gold, 0); });
const won = r => { r.sit(); r.table.give({ score: 1e12 }); return r.settle(); };
it('night_porter', () => { const r = lieRun(); r.cheat({ joker: 'night_porter' }); assert.deepEqual(won(r).lines.filter(l => l.why === 'joker').map(l => l.amount), [4]); });
it('borrowed_rings', () => { const r = market(); r.s.gold = 0; assert.ok(!r.canAfford(1)); r.cheat({ joker: 'borrowed_rings' }); assert.ok(r.canAfford(20)); assert.ok(!r.canAfford(21)); r.s.gold = -10; assert.ok(r.sell('joker', 0).ok); assert.equal(r.s.gold, -9, 'the debt stays'); assert.ok(!r.canAfford(1)); });
it('honest_merchant', () => {
  for (const how of ['play','bait']) {
    gives('honest_merchant', { how }, { gold: 1 });
    gives('honest_merchant', { how, before: t => { t.s.stats.truthsPassed=1; t.s.stats.baits=1; } }, { gold: 1 });
    gives('honest_merchant', { how, before: t => { t.s.stats.truthsPassed=2; t.s.stats.baits=1; } });
  }
  gives('honest_merchant', { play: '9H' });
  gives('honest_merchant', { how: 'catch' });
});
test('joker gold_tooth', () => { gives('gold_tooth', { gold: 11 }, { mult: 3 }); gives('gold_tooth', { gold: 2 }, {}); gives('gold_tooth', { gold: -5 }, {}); });
it('buried_savings', () => { const r = lieRun(); r.s.gold = 12; const a = won(r).lines.find(l => l.why === 'interest').amount, q = lieRun(); q.s.gold = 12; q.cheat({ joker: 'buried_savings' }); assert.equal(a, 2); assert.equal(won(q).lines.find(l => l.why === 'interest').amount, 4); });

// --- streaks and balance
test('it takes no nerve to tell a lie that cannot be called', () => {
  const brave = o => reckon(o).e.steps.filter(s => s.by === 'nerve').map(s => s.xmult); assert.deepEqual(brave({ play: '9H KS 2C' }), [2.2]); assert.deepEqual(brave({ play: '7S 9H' }), [1.4]); assert.deepEqual(brave({ play: '7S' }), []); assert.deepEqual(brave({ how: 'bait' }), []);
  assert.deepEqual(brave({ jokers: ['silver_tongue'], play: '9H KS 2C' }), []); assert.deepEqual(brave({ jokers: ['fine_print'], play: '7S 9H' }), []); assert.deepEqual(brave({ jokers: ['fine_print'], play: '9H' }), [1.4]);
});
test('streaks', () => {
  gives('forked_tongue', { play: '9H' }, { mult: 4 }); gives('forked_tongue', { play: '9H', before: t => { t.s.streak.lies = 3; } }, { mult: 16 }); gives('forked_tongue', { play: '7S', before: t => { t.s.streak.lies = 3; } }, {});
  gives('temple_oath', { play: '7S' }, { chips: 20 }); gives('temple_oath', { play: '7S', before: t => { t.s.streak.truths = 2; } }, { chips: 60 }); gives('temple_oath', { play: '9H', before: t => { t.s.streak.truths = 2; } }, {}); gives('temple_oath', { how: 'bait', before: t => { t.s.streak.truths = 2; } }, { chips: 60 });
  gives('two_faced', { play: '7S' }, {}); gives('two_faced', { play: '7S', before: t => { t.s.lastTold = true; } }, { xmult: 1.75 }); gives('two_faced', { play: '9H', before: t => { t.s.lastTold = true; } }, {}); gives('two_faced', { play: '9H', before: t => { t.s.lastTold = false; } }, { xmult: 1.75 }); gives('two_faced', { how: 'bait', before: t => { t.s.lastTold = true; } }, { xmult: 1.75 });
  gives('balanced_heart', { play: '7S' }, {}); gives('balanced_heart', { play: '7S', before: t => { t.s.told.lies = 1; } }, { xmult: 3 }); gives('balanced_heart', { play: '9H', before: t => { t.s.told.lies = 1; } }, {}); gives('balanced_heart', { how: 'catch', before: t => { t.s.told = { lies: 2, truths: 2 }; } }, { xmult: 3 });
  gives('first_impression', {}, { mult: 20 }); gives('first_impression', { how: 'bait' }, { mult: 20 }); gives('first_impression', { before: t => { t.s.stats.plays = 1; } }, {}); gives('first_impression', { how: 'catch' }, {});
});
it('clean_record', () => {
  const r = lieRun(); r.cheat({ joker: 'clean_record' }); won(r); assert.equal(r.s.jokers[0].state.n, 0.2); r.leave(); won(r); assert.equal(r.s.jokers[0].state.n, 0.4); assert.match(r.text('joker', 'clean_record', 0), /\(now \{x1\.4 Boost\}\)$/);
  gives('clean_record', { state: { clean_record: { n: 0.5 } } }, { xmult: 1.5 }); gives('clean_record', {}, {});
  r.leave(); r.sit(); r.table.s.stats.caught = 1; r.table.give({ score: 1e12 }); r.settle(); assert.equal(r.s.jokers[0].state.n, 0.4, 'a round with a slip adds nothing, and takes nothing');
});

// --- the pile
test('joker kindling', () => { gives('kindling', { pile: '2S 3S 4S 5S 6S' }, { mult: 10 }); gives('kindling', {}, {}); gives('kindling', { how: 'catch', pile: '3S 4S' }, { mult: 4 }); });
test('the size of the pile', () => {
  gives('cold_hands', { pile: '2S 3S' }, { mult: 8 }); gives('cold_hands', { pile: '2S 3S 4S' }, {});
  gives('tall_stack', { pile: '2S 3S 4S 5S 6S 8S 9S 10S 2H' }, { xmult: 2 }); gives('tall_stack', { pile: '2S 3S 4S 5S 6S 8S 9S 10S' }, {});
});
it('hungry_goat', () => { const t = sit({ jokers: ['hungry_goat'], due: 7, pile: '2S 3S 4S' }); say(t, '9H'); let ev = settled(t); assert.equal(of(ev, 'vanish').length, 0, 'not before the lap is round'); theirs(t, '4S', { due: 8 }); ev = settled(t); const v = of(ev, 'vanish'); assert.equal(v.length, 1); assert.equal(names(v[0].cards), '2S', 'the bottom one'); assert.equal(t.s.eaten, 1); assert.equal(t.s.pile.length, 4); assert.equal(reckon({ t, play: 'KS' }).joker.mult, 4); });

// --- your hand
const dealt = (jokers, more = {}) => sit({ dealt: true, jokers, ...more }).you.hand.length;
it('light_pack', () => { assert.equal(dealt([]), 12); assert.equal(dealt(['light_pack']), 9); });
it('deep_sleeves', () => { assert.equal(dealt(['deep_sleeves']), 15); gives('deep_sleeves', {}, { mult: 4 }); });
it('sleight_of_hand', () => { const t = sit({ jokers: ['sleight_of_hand'], due: 7, hand: '7S 8H 9H 4S 5S 6S', well: 'KS KH KD KC' }); assert.ok(t.use(0)); assert.equal(names(t.you.hand), '7S 9H 4S ' + names(t.you.hand.slice(3)), 'your next claims are 7, 9, jack, king, 2, 4, 6, 8, 10, queen, ace, 3 and 5'); assert.ok(t.you.hand.slice(3).every(c => c.rank === 13)); assert.equal(t.s.well.length, 4); assert.ok(!t.use(0)); assert.equal(t.s.turn, 0, 'your turn goes on'); assert.equal(sit({ jokers: ['sleight_of_hand'], well: '' }).use(0), false); });
it('card_up_the_sleeve', () => { const t = sit({ dealt: true, jokers: ['card_up_the_sleeve'] }), j = t.you.hand.find(c => c.rank === 0); assert.equal(t.you.hand.length, 13); assert.ok(j.temp); assert.ok(t.read([j.id]).lie === false); for (const value of [1, 5, 13]) assert.ok(t.trueFor(0, j, { kind: 'rank', value })); });
it('extra_finger', () => { assert.equal(sit({ dealt: true }).view().max, 4); const t = sit({ jokers: ['extra_finger'], due: 7 }); assert.equal(t.view().max, 6); say(t, '7S 7H 7D 9H KS 2C'); assert.equal(sit({ jokers: ['extra_finger'], deck: 'singles' }).view().max, 3); });
test('few or many cards', () => {
  gives('thin_excuse', {}, { mult: 18 }); gives('thin_excuse', { hand: '7S 2H 3H 4H 5H 6H 8H 9H' }, {});
  gives('last_cards', { hand: '7S 2H 3H 4H 5H 6H' }, { xmult: 2.5 }); gives('last_cards', { hand: '7S 2H 3H 4H 5H 6H 8H' }, {});
  const many = '7S 2H 3H 4H 5H 6H 8H 9H 10H JH QH KH AH 2D 3D 4D 5D 6D'; gives('overloaded_donkey', { hand: many + ' 8D' }, { xmult: 2.5 }); gives('overloaded_donkey', { hand: many }, {});
});

// --- their hands
it('heavy_bag', () => { const n = jokers => reckon({ jokers, how: 'bait' }).t.rivals[0].hand.length; assert.equal(n(['heavy_bag']), n([]) + 2); const mine = jokers => reckon({ jokers, how: 'caught', play: '9H' }).t.you.hand.length; assert.equal(mine(['heavy_bag']), mine([])); });
it('doorstop', () => { const t = sit({ jokers: ['doorstop'], due: 7, others: ['2S', '3S 4S'] }); theirs(t, '2S'); let ev = settled(t); assert.equal(of(ev, 'out').length, 0); assert.equal(t.rivals[0].hand.length, 4); assert.equal(of(ev, 'drew')[0].n, 4); t.rivals[1].hand = t.rivals[1].hand.slice(0, 1); theirs(t, names(t.rivals[1].hand), { seat: 2 }); ev = settled(t); assert.equal(of(ev, 'out').length, 1, 'only the first'); });
it('sore_loser', () => {
  const t = sit({ jokers: ['sore_loser'], due: 7, others: ['2S 3S 4S 5S 6S', '3H 4H 5H 6H'], wary: true, rules: { trust: 1e9 } }); say(t, '7S'); t.accuse(1); settled(t);
  assert.equal(t.view().seats[1].barred, true); assert.equal(t.view().seats[2].barred, false); let turns = 0;
  for (; turns < 9 && t.view().seats[1].barred; turns++) { if (t.s.turn === 0) say(t, names(t.you.hand.slice(0, 1))); else { const s = t.s.turn; theirs(t, names(t.s.seats[s].hand.slice(0, 1)), { seat: s }); } settled(t); }
  assert.equal(turns, 3, 'three people, so three plays');
});
test('joker crowd_pleaser', () => { gives('crowd_pleaser', {}, { mult: 3 }); gives('crowd_pleaser', { others: ['2S 3S', '4S 5S', '6S 8S'] }, { mult: 9 }); gives('crowd_pleaser', { others: ['2S 3S', '4S 5S', '6S 8S'], before: t => { t.rivals[0].out = true; } }, { mult: 6 }); });
it('street_argument', () => { const r = reckon({ jokers: ['street_argument'], how: 'other' }); assert.equal(own(r.t), 6); assert.equal(own(reckon({ jokers: ['street_argument'], how: 'bait' }).t), 0); gives('street_argument', { state: { street_argument: { n: 18 } } }, { chips: 18 }); });
it('false_friend', () => { const o = { how: 'other', pile: '3H 4H' }; assert.equal(reckon(o).e, undefined); const r = reckon({ ...o, jokers: ['false_friend'] }); assert.equal(r.e.how, 'other'); assert.deepEqual(r.reads, ['catch']); assert.equal(r.cards.length, 3); assert.equal(r.t.s.score, r.total); assert.equal(reckon({ jokers: ['false_friend'], how: 'other', theirs: '2S', due: 2 }).e, undefined, 'no lie, no pile'); assert.equal(LIE.jokerFits(lieRun(), 'false_friend'), true); });

test('what you play', () => {
  gives('small_talk', { play: '7S 2C' }, { mult: 3 }); gives('small_talk', { hand: 'AS 5H 6H 7S', play: 'AS 5H 6H' }, { mult: 6 }); gives('small_talk', { how: 'bait', pile: '2S 3S 9S' }, { mult: 6 });
  gives('name_dropper', { play: '7S KS' }, { chips: 25 }); gives('name_dropper', { hand: 'AS JH QH 7S', play: 'AS JH QH' }, { chips: 50 });
  gives('odd_one_out', { play: '7S' }, { mult: 7 }); gives('odd_one_out', { play: '7S 9H 2C' }, { mult: 7 }); gives('odd_one_out', { play: '7S 9H' }, {}); gives('odd_one_out', { play: '7S', how: 'bait', pile: '2S 3S 4S' }, { mult: 7 }); gives('odd_one_out', { how: 'catch' }, {});
  gives('pair_of_oxen', { play: '7S 9H' }, { chips: 50 }); gives('pair_of_oxen', { play: '7S 9H 2C KS' }, { chips: 50 }); gives('pair_of_oxen', { play: '7S' }, {}); gives('pair_of_oxen', { how: 'catch', theirs: '2S 3S' }, {});
  gives('one_voice', { play: '7S KS' }, { xmult: 2 }); gives('one_voice', { play: '7S 7H' }, {}); gives('one_voice', { play: '7S' }, {}); gives('one_voice', { play: '7S KS', hand: '7S KS 2H', how: 'caught' }, {});
  gives('bald_faced', { hand: 'KS QH 2S', play: 'KS QH' }, { xmult: 2.5 }); gives('bald_faced', { hand: 'KS QH 2S', play: 'KS 2S' }, {}); gives('bald_faced', { hand: 'KS KH 2S', play: 'KS KH', due: 13 }, {});
});

test('scoring again', () => {
  const times = (o, id) => reckon(o).cards.filter(c => c.card === id && c.chips).length;
  for (const id of ['stammer', 'choir_of_frogs', 'old_witness', 'repeated_oath']) seen.add(id);
  const s = reckon({ jokers: ['stammer'], play: '7S 9H' }); assert.deepEqual(s.cards.map(c => c.chips), [7, 7, 7, 9]); assert.deepEqual(s.cards.map(c => !!c.again), [false, true, true, false]);
  assert.deepEqual(reckon({ jokers: ['stammer'], how: 'bait', pile: '2S' }).cards.map(c => c.chips), [2, 7, 7, 7]); assert.equal(times({ jokers: ['stammer'], how: 'catch', theirs: '2S' }, 'r1_0'), 1);
  assert.deepEqual(reckon({ jokers: ['choir_of_frogs'], play: 'KS 7S' }).cards.map(c => c.chips), [10, 10, 7]);
  assert.deepEqual(reckon({ jokers: ['old_witness'], how: 'catch', pile: '3H', theirs: '2S' }).cards.map(c => c.chips), [3, 3, 2, 2]); assert.equal(reckon({ jokers: ['old_witness'], play: '7S' }).cards.length, 1);
  assert.deepEqual(reckon({ jokers: ['repeated_oath'], play: '7S 9H KS' }).cards.map(c => c.chips), [7, 9, 9, 10, 10]);
});

// --- things that grow or fade
const after = (id, how, n, o = {}) => assert.equal(own(reckon({ jokers: [id], how, ...o }).t), n, `${id} ${how}`);
it('salted_wound', () => { after('salted_wound', 'caught', 4, { play: '9H' }); after('salted_wound', 'play', 0, { play: '9H' }); gives('salted_wound', { state: { salted_wound: { n: 18 } } }, { chips: 18 }); });
it('practiced_liar', () => { after('practiced_liar', 'play', 1, { play: '9H' }); after('practiced_liar', 'play', 0); after('practiced_liar', 'caught', 0, { play: '9H' }); gives('practiced_liar', { play: '9H', state: { practiced_liar: { n: 4 } } }, { mult: 5 }); gives('practiced_liar', { how: 'catch', state: { practiced_liar: { n: 4 } } }, { mult: 4 }); });
it('fishing_cat', () => { after('fishing_cat', 'bait', 8); after('fishing_cat', 'play', 0); gives('fishing_cat', { how: 'bait', state: { fishing_cat: { n: 24 } } }, { chips: 32 }); });
it('old_magistrate', () => { after('old_magistrate', 'catch', 0.05); after('old_magistrate', 'bait', 0); gives('old_magistrate', { how: 'catch', state: { old_magistrate: { n: 0.45 } } }, { xmult: 1.5 }); });
it('temple_dues', () => { const r = market(); r.cheat({ joker: 'temple_dues' }); r.cheat({ god: 'g_twin' }); r.useItem(0); assert.equal(r.s.jokers[0].state.n, 0.1); r.cheat({ spell: 's_company' }); r.useItem(0); assert.equal(r.s.jokers[0].state.n, 0.1); gives('temple_dues', { state: { temple_dues: { n: 0.7 } } }, { xmult: 1.7 }); });
it('candle_end', () => { gives('candle_end', {}, { chips: 80 }); after('candle_end', 'play', 76); after('candle_end', 'bait', 80); after('candle_end', 'catch', 80); const r = reckon({ jokers: ['candle_end'], state: { candle_end: { n: 4 } } }); assert.equal(r.joker.chips, 4); assert.equal(r.t.s.jokers.length, 0); assert.equal(of(r.events, 'jokerGone').length, 1); });
it('fresh_bread', () => { const o = { jokers: ['fresh_bread'], state: { fresh_bread: { n: 3 } } }; assert.equal(own(sit(o)), 12, 'fresh every round'); gives('fresh_bread', {}, { mult: 12 }); const t = sit(o); t.newLap(); t.newLap(); assert.equal(own(t), 8); for (let i = 0; i < 9; i++) t.newLap(); assert.equal(own(t), 0); });

test('chance', () => {
  seen.add('cheap_perfume'); seen.add('throwing_sticks'); const got = new Set(); let hits = 0;
  for (let seed = 1; seed <= 600; seed++) { const m = reckon({ jokers: ['cheap_perfume'], seed }).joker; assert.equal(m.steps, 1); got.add(m.mult); const s = reckon({ jokers: ['throwing_sticks'], seed }).joker.mult; assert.ok(s === 0 || s === 18); hits += s ? 1 : 0; }
  assert.equal(got.size, 13, 'every number from 0 to 12'); assert.equal(Math.max(...got), 12); assert.ok(hits > 160 && hits < 240, 'one in three: ' + hits);
});

// --- bending the truth
it('court_gossip', () => { const o = { jokers: ['court_gossip'], due: 12, hand: 'JS QS KS AS 10S' }; assert.deepEqual(reckon({ ...o, play: 'JS QS KS' }).reads, ['whole']); assert.deepEqual(reckon({ ...o, play: 'KS AS' }).reads, ['half']); assert.deepEqual(reckon({ ...o, due: 10, play: 'JS' }).reads, ['white']); assert.equal(of(reckon({ ...o, play: 'JS', how: 'bait' }).events, 'honest').length, 1); });
it('loose_count', () => { const o = { jokers: ['loose_count'] }; assert.deepEqual(reckon({ ...o, play: '7S 7H' }).reads, ['whole']); assert.deepEqual(reckon({ ...o, play: '9H KS' }).reads, ['whopper']); assert.deepEqual(reckon({ ...o, play: '7S 9H' }).reads, ['half']); assert.deepEqual(reckon({ ...o, play: '7S' }).reads, ['truth']); const e = reckon({ ...o, play: '9H KS' }).e.steps[0]; assert.deepEqual([e.chips, e.mult], [LIE.combos.whopper.chips, LIE.combos.whopper.mult]); });
it('close_enough', () => { const o = { jokers: ['close_enough'], hand: '6S 7S 8S 9S KS AS 2S' }; assert.deepEqual(reckon({ ...o, play: '6S 7S 8S' }).reads, ['whole']); assert.deepEqual(reckon({ ...o, play: '9S' }).reads, ['white']); assert.deepEqual(reckon({ ...o, due: 1, play: 'KS AS 2S' }).reads, ['whole'], 'kings and aces are neighbors'); const t = sit({ ...o, others: ['6S 8S'], due: 7 }); theirs(t, '6S'); assert.equal(t.s.play.lie, true, 'only for you'); });
it('fine_print', () => { const r = reckon({ jokers: ['fine_print'], play: '7S 9H', how: 'bait' }); assert.equal(of(r.events, 'honest').length, 1); assert.deepEqual(r.reads, ['bait']); assert.equal(of(r.events, 'took')[0].seat, 1); assert.equal(of(reckon({ jokers: ['fine_print'], play: '9H', how: 'caught' }).events, 'caught').length, 1); assert.deepEqual(reckon({ jokers: ['fine_print'], play: '7S 9H' }).reads, ['half'], 'it only matters when you are called'); });

// --- copies
it('mimic_ibis', () => { const r = reckon({ jokers: ['mimic_ibis', 'stray_dog'] }); assert.equal(r.sum(0).mult, 4); assert.equal(r.sum(1).mult, 4); assert.equal(reckon({ jokers: ['stray_dog', 'mimic_ibis'] }).sum(1).steps, 0); const g = reckon({ jokers: ['mimic_ibis', 'practiced_liar'], play: '9H' }); assert.equal(g.sum(0).mult, 1); assert.equal(own(g.t, 1), 1, 'it grows once'); const u = sit({ jokers: ['mimic_ibis', 'clay_seal'], due: 7 }); assert.ok(u.use(0)); assert.equal(u.s.sealed, 1); });
it('old_echo', () => { const r = reckon({ jokers: ['stray_dog', 'limestone_block', 'old_echo'] }); assert.equal(r.sum(2).mult, 4); assert.equal(reckon({ jokers: ['old_echo', 'stray_dog'] }).sum(0).steps, 0); const run = market(); run.cheat({ joker: 'stray_dog' }); run.cheat({ joker: 'old_echo' }); assert.match(run.text('joker', 'old_echo', 1), /\(now \{Scraps the Stray\}\)$/); });

// --- legends
test('joker maat', () => { gives('maat', { play: '7S' }, { xmult: 3 }); gives('maat', { play: '7S 7H 7D' }, { xmult: 3 }); gives('maat', { play: '9H' }, {}); gives('maat', { play: '7S 9H' }, {}); gives('maat', { how: 'bait' }, { xmult: 3 }); gives('maat', { how: 'catch' }, {}); });
test('joker set', () => { gives('set', { play: '9H' }, { xmult: 3 }); gives('set', { play: '7S 9H' }, { xmult: 3 }); gives('set', { play: '7S' }, {}); gives('set', { how: 'catch' }, {}); });
it('anubis', () => { const t = sit({ jokers: ['anubis'], due: 7, others: ['2S 7C 3S', '4S 5S 6S'] }); theirs(t, '2S', { due: 7 }); assert.equal(of(t.drain(), 'learned')[0].lie, true); settled(t); theirs(t, '4S', { seat: 2 }); assert.equal(of(t.drain(), 'learned').length, 1, 'everybody'); settled(t); say(t, '9H'); assert.equal(of(t.drain(), 'learned').length, 0); settled(t); theirs(t, '7C', { due: 7 }); assert.equal(of(t.drain(), 'learned')[0].lie, false); });
it('apep', () => { const r = reckon({ jokers: ['apep'], how: 'caught', play: '9H', pile: '2S 3S 4S 5S' }); assert.equal(r.t.you.hand.length, 5); assert.equal(own(r.t), 0.1); assert.equal(of(r.events, 'swallowed')[0].cards.length, 5); assert.equal(of(r.events, 'took').length, 0); assert.equal(r.t.s.gone.length, 5); gives('apep', { state: { apep: { n: 0.5 } } }, { xmult: 1.5 }); });
it('medjed', () => { const t = sit({ jokers: ['medjed'], due: 7, wary: true, hand: '9H KS 2C 3H 4H' }); say(t, '9H'); assert.equal(t.s.play.sealed, true, 'four cards left'); const u = sit({ jokers: ['medjed'], due: 7, wary: true, hand: '9H KS 2C 3H 4H' }); say(u, '9H KS'); assert.equal(u.s.play.sealed, false); const z = sit({ jokers: ['medjed'], due: 7, hand: '9H', wary: true }); say(z, '9H'); assert.equal(z.s.play.sealed, false, 'going out can always be called'); });

it('scarlet_ink', () => {
  gives('scarlet_ink', { before: t => { t.you.hand[0].mark = 'cow'; } }, { mult: 8 });
  gives('scarlet_ink', { how: 'bait', pile: '2H 3D', before: t => { t.s.pile[0].card.mark = 'cow'; } }, {});
});
it('reed_case', () => {
  const t = sit({ jokers: ['reed_case'], due: 7 });
  reckon({ t, how: 'catch' }); assert.equal(t.s.items.pop().kind, 'spell');
  reckon({ t, how: 'catch' }); assert.equal(t.s.items.length, 0);
});
it('short_memory', () => {
  const t = sit({ jokers: ['short_memory'], due: 7 });
  assert.equal(reckon({ t, play: '7S' }).joker.steps, 0);
  t.turnTo(0); assert.equal(reckon({ t, play: '9H' }).joker.chips, 60);
  t.turnTo(0); assert.equal(reckon({ t, play: '7H KS' }).joker.steps, 0);
});
it('ox_cart', () => {
  const before = t => { t.you.hand[0].mark = 'cow'; t.s.pile[0].card.mark = 'poop'; };
  for (const [how, count] of [['play', 0], ['bait', 4], ['catch', 2]]) {
    const got = reckon({ jokers: ['ox_cart'], pile: '4S 5H', how, before });
    assert.equal(got.cards.filter(step => step.again).length, count);
  }
});
it('linen_bond', () => {
  const t = sit({ jokers: ['linen_bond'], due: 7, wary: true });
  for (const c of t.you.hand) c.mark = 'poop';
  say(t, '7S'); assert.equal(t.s.play.sealed, false); settled(t);
  t.s.pos = 6; t.turnTo(0); say(t, '9H'); assert.equal(t.s.play.sealed, true); settled(t);
  t.s.pos = 6; t.turnTo(0); say(t, 'KS'); assert.equal(t.s.play.sealed, false);
});
it('milk_jar', () => {
  const r = market({ gold: 50 });
  for (const joker of ['milk_jar', 'stray_dog', 'lotus_pond', 'plain_speaker', 'scarlet_ink']) r.cheat({ joker });
  const key = r.shop().goods[0].key, before = r.save();
  assert.ok(r.tradeQuote(key, 1).ok); assert.deepEqual(r.save(), before, 'quotes cannot mint god cards');
  assert.ok(r.trade(key, 1).ok); assert.equal(r.s.items[0].kind, 'god');
  r.sell('joker', 1); assert.equal(r.s.items.length, 1, 'once per market visit');
  r.leave(); r.openShop(); r.sell('joker', 1); assert.equal(r.s.items.length, 2);
});
it('oil_wick', () => {
  const r = lieRun(); r.cheat({ joker: 'oil_wick' });
  for (let n = 3; n; n--) { assert.equal(r.s.jokers[0].state.n, n); const t = r.sit(); assert.equal(t.heatOf(t.val('heat')), 4); t.give({ score: 1e9 }); r.settle(); r.leave(); }
  assert.equal(r.s.jokers.length, 0);
  assert.equal(sit({ jokers: ['oil_wick'], keeper: 'shades' }).heatOf(12), 0);
});
it('brass_bell', () => {
  const t = sit({ jokers: ['brass_bell'], due: 7, wary: true });
  assert.ok(t.use(0)); assert.equal(t.use(0), false); say(t, '7S');
  assert.equal(t.s.play.caller.seat, 1); assert.equal(of(settled(t), 'score')[0].how, 'bait');
  assert.equal(t.forced({ seat: 0 }, t.rivals), null);
  assert.equal(sit({ jokers: ['brass_bell'], turn: 1 }).use(0), false);
});
it('river_delta', () => {
  gives('river_delta', { play: '7S 9H 2C' }, { xmult: 2 });
  gives('river_delta', { play: '7H 9H' }, {}); gives('river_delta', { play: '7H' }, {});
  assert.equal(LIE.jokerFits(lieRun({ deck: 'singles' }), 'river_delta'), false);
});
it('empty_net', () => {
  gives('empty_net', { how: 'catch', hand: '2S 4H' }, { xmult: 2.5 });
  gives('empty_net', { how: 'catch', hand: '7S 4H' }, {});
});
it('gamblers_teeth', () => {
  gives('gamblers_teeth', { play: '9H' }, { xmult: 2.25 });
  gives('gamblers_teeth', { play: '9H', before: t => t.seal() }, {});
  gives('gamblers_teeth', { play: '7S' }, {});
  const t = sit({ jokers: ['gamblers_teeth'], due: 7 }), start = t.rivals[0].sus;
  say(t, '9H'); assert.equal(t.rivals[0].sus - start, 3);
});
it('scroll_rack', () => {
  gives('scroll_rack', { combos: { half: { level: 1 }, bait: { level: 2 }, bold: { level: 5 } } }, { xmult: 1.4 });
  gives('scroll_rack', { combos: Object.fromEntries(Object.keys(LIE.combos).map(k => [k, { level: 2 }])) }, { xmult: 2.2 });
});

it('calf_yoke', () => {
  gives('calf_yoke', {play:'7H 7S'}, {mult:16});
  gives('calf_yoke', {hand:'9H 9S 2C', play:'9H 9S'}, {mult:16});
  gives('calf_yoke', {play:'7H 7S', how:'bait'});
  gives('calf_yoke', {play:'7H 7S 7D'});
  gives('calf_yoke', {play:'7H 2C'});
});
it('pitchfork', () => {
  const pile = '2D 3D 4D 5D 6D';
  for (const how of ['catch','bait']) {
    gives('pitchfork', {how,pile}, {chips:55});
    gives('pitchfork', {how,pile:'2D 3D 4D 5D'});
  }
  gives('pitchfork', {pile});
});
it('bean_counter', () => {
  gives('bean_counter', { how:'catch', due:7, hand:'7S 7H 2C', play:'9H' }, {mult:4});
  gives('bean_counter', { how:'bait' });
});
it('barnstormer', () => {
  for (const how of ['catch', 'bait']) gives('barnstormer', { how }, { xmult: 3 });
  gives('barnstormer');
  const shared = reckon({ how: 'other', jokers: ['barnstormer', 'false_friend'] });
  assert.equal(shared.joker.xmult, 1);
});
it('blue_ox', () => {
  gives('blue_ox', { how: 'bait', pile: '2C 3D 4H' }, { xmult: 2.5 });
  gives('blue_ox', { how: 'bait', pile: '2C 3D 4H', keeper: 'blood' }, { mult: 10 });
  gives('blue_ox', { how: 'bait', pile: '2C 3D 4H/basalt' }, { mult: 10 });
  gives('blue_ox', { play: '7H KS' });
  const r = lieRun();
  r.s.cards = r.s.cards.filter(c => 'CS'.includes(c.suit));
  assert.equal(LIE.jokerFits(r, 'blue_ox'), false);
});
it('wool_spinner', () => {
  const r = reckon({ jokers: ['wool_spinner'], how: 'catch' });
  assert.equal(r.joker.xmult, 1.3, 'Catch plus Proof count immediately');
  const t = LIE.Table.load(r.t.save());
  t.turnTo(0);
  assert.equal(reckon({t, how: 'catch', theirs: '3S'}).joker.xmult, 1.3, 'same moves do not grow it');
  gives('wool_spinner', { before: t => { for (const id in LIE.combos) t.s.stats.combos[id] = 1; } }, { xmult: 2.5 });
});
it('silo_king', () => {
  for (const how of ['catch', 'bait']) gives('silo_king', { how }, { xmult: 6, gold: 3 });
  gives('silo_king', { how: 'catch', before: t => { t.s.stats.baits = 1; } });
  gives('silo_king', { how: 'bait', before: t => { t.s.stats.catches = 1; } });
});
it('molly_mule', () => {
  const r = reckon({ jokers: ['molly_mule'], play: '9H' });
  const t = LIE.Table.load(r.t.save());
  assert.equal(t.s.sealed, 1);
  t.turnTo(0);
  say(t, 'KS');
  assert.ok(t.s.play.sealed);
  settled(t);
  assert.equal(t.s.sealed, 0, 'a sealed lie never seals the next one');
  assert.equal(reckon({jokers:['molly_mule']}).t.s.sealed, 0);
});

test('every Lie joker has logic, a test and words that say what it does now', () => {
  assert.equal(JOKERS.length, 120); const missing = JOKERS.filter(j => !LIE.jokerLogic[j.id]).map(j => j.id); assert.deepEqual(missing, []); assert.deepEqual(Object.keys(LIE.jokerLogic).filter(id => !LIE.jokers[id]), []);
  for (const j of ['nervous_laugh', 'maat', 'set', 'old_reputation', 'gold_tooth', 'crowd_pleaser']) seen.add(j);
  assert.deepEqual(JOKERS.filter(j => !seen.has(j.id)).map(j => j.id), []);
  // anything whose worth changes shows it
  const changes = JOKERS.filter(j => /Gains|fewer each time|less every|for each step|for every (lie|truth) in a row|for every 3 gold|for every rival|for each card eaten/.test(j.text)).map(j => j.id), r = lieRun(); r.sit(); for (const joker of changes) r.cheat({ joker });
  for (const [i, id] of changes.entries()) assert.match(r.text('joker', id, i), /\(now \{.+\}\)$/, id);
});

test('Scoring bonuses for hand size, truth, pile draws and balance', () => {
  gives('light_pack', { hand: '7S 7H 7D 8H 9C JS JD JC AS AC' }, {chips:12});
  gives('light_pack', { hand: '7S 7H 7D 8H 9C JS JD JC AS AC 2C' });
  gives('extra_finger',{play:'7S 7H 7D'}, {mult:6});
  gives('extra_finger',{play:'7S 7H'});
  gives('extra_finger',{how:'catch',pile:'7S 7H 7D'});
  for(const how of ['catch','bait']) gives('heavy_bag',{how},{chips:40});
  gives('heavy_bag',{});
  for(const how of ['play','bait']) gives('card_up_the_sleeve',{how},{mult:4});
  gives('card_up_the_sleeve',{play:'9H'});
  gives('balanced_heart',{how:'catch',before:t=>{t.s.told={lies:1,truths:2};}},{xmult:1.5});
  gives('balanced_heart',{how:'catch',before:t=>{t.s.told={lies:1,truths:3};}});
});
test('Last Load awards only the best applicable amount after a win',()=>{
  for(const [left,expected] of [[0,8],[1,5],[5,5],[6,3]]){
    const r=lieRun();
    r.addJoker('final_breath');
    const t=r.sit();
    t.you.hand.length=left;
    t.finish(true,left?'bet':'empty');
    assert.deepEqual(r.settle().lines.filter(l=>l.why==='joker').map(l=>l.amount),[expected]);
  }
});
