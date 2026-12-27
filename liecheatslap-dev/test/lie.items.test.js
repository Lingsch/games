import test from 'node:test';
import { assert, LIE, sit, say, theirs, settled, reckon, of, names, ids } from './liehelp.mjs';
import { run, shopping, Run } from './helpers.mjs';
import { MATERIALS, CARTOUCHES, SPELLS, CURSES, OMENS, AMULETS } from '../src/content/shared.js';
import * as TEXT from '../src/content/lie.js';
import { AMULET_LOGIC } from '../src/core/lie/amulets.js';
import { TABLE_SPELLS } from '../src/core/lie/spells.js';
import { KEEPER_LOGIC } from '../src/core/lie/gatekeepers.js';
import { AMULET_MODS, SPELL_LOGIC } from '../src/core/items.js';

const done = new Set();
const it = (id, f) => { done.add(id); test(id, f); };
const lieRun = (o = {}) => run({ game: 'lie', ...o }), market = (o = {}) => shopping({ game: 'lie', ...o });
const dealt = (o = {}) => sit({ dealt: true, ...o }).you.hand.length;

// --- gods
test('every read has a god that raises it', () => {
  assert.deepEqual(Object.values(LIE.gods).map(g => g.combo).sort(), Object.keys(LIE.combos).sort());
  for (const g of TEXT.GODS) { const r = market(), up = LIE.combos[g.combo].up; r.cheat({ god: g.id }); assert.equal(r.text('god', g.id), `Raises {${LIE.combos[g.combo].name}} one level for {+${up[0]} Base} and {+${up[1]} Boost} (now {level 1})`); r.useItem(0); assert.equal(r.levelOf(g.combo), 2); }
  const at = level => reckon({ play: '7S 7H', combos: { twin: { level, uses: 0, xp: 0 } } }).e.steps[0], a = at(1), b = at(3); assert.equal(b.chips - a.chips, 2 * LIE.combos.twin.up[0]); assert.equal(b.mult - a.mult, 2 * LIE.combos.twin.up[1]);
});
test('a god card works in the middle of a round', () => { const r = lieRun(); r.cheat({ god: 'g_truth' }); r.sit(); assert.ok(r.canUse(0).ok); r.useItem(0); assert.equal(r.table.levelOf('truth'), 2); });

// --- table spells
const item = id => [{ id, kind: 'spell', key: 'a' }];
it('s_mouth', () => { const t = sit({ items: item('s_mouth'), due: 7, wary: true }); assert.equal(t.view().items[0].ready, true); assert.ok(t.useItem(0)); assert.equal(t.s.items.length, 0); say(t, '9H KS 2C 7S'); assert.ok(t.s.play.sealed); assert.equal(t.s.play.caller, null); assert.equal(of(settled(t), 'called').length, 0); });
it('s_hearts', () => { for (const [card, lie] of [['2S', true], ['7C', false]]) { const t = sit({ items: item('s_hearts'), others: ['2S 7C 3S'] }); assert.equal(t.useItem(0), false, 'nothing stands yet'); theirs(t, card, { due: 7 }); t.drain(); assert.ok(t.useItem(0)); assert.equal(of(t.drain(), 'learned')[0].lie, lie); } });
it('s_away', () => { const t = sit({ items: item('s_away'), due: 7, hand: '7S 8H 9H 5S', well: '2H' }); assert.ok(t.useItem(0)); assert.equal(names(t.you.hand), '7S'); assert.equal(t.s.well.length, 4); assert.equal(of(t.drain(), 'gave')[0].to, 'well'); assert.equal(t.s.turn, 0); assert.equal(sit({ items: item('s_away'), hand: '7S' }).useItem(0), false, 'never your last card'); const big = sit({ items: item('s_away'), due: 7 }); big.useItem(0); assert.equal(big.you.hand.length, 3); });

// --- amulets
it('cat1', () => { assert.equal(dealt({ amulets: ['cat1'] }), 11); });
it('cat2', () => { assert.equal(dealt({ amulets: ['cat1', 'cat2'] }), 10); assert.equal(dealt({ amulets: ['cat1', 'cat2'], jokers: ['light_pack'], rivals: ['ipuy', 'senu', 'baki', 'kawit', 'meru', 'merit'].map(id => ({ id })) }), 6, 'seven each at a full table, and never fewer than six for you'); assert.equal(LIE.amulets.cat2.needs, 'cat1'); });
const tells = (amulets, card) => { let n = 0; for (let seed = 1; seed <= 400; seed++) { const t = sit({ seed, due: 7, others: [card], rivals: [{ id: 'djehuti' }], amulets }); t.turnTo(1); n += t.s.plan.tell ? 1 : 0; } return n / 400; };
it('ear1', () => { const a = tells([], '2S'), b = tells(['ear1'], '2S'); assert.ok(a > 0.55 && a < 0.72, a); assert.ok(b > a + 0.06, `${a} ${b}`); assert.equal(tells([], '7C'), tells(['ear1'], '7C'), 'nothing changes when they are honest'); });
it('ear2', () => { assert.ok(tells(['ear1', 'ear2'], '2S') > 0.86); });
test('ears stay away from decks without tells', () => { for (const deck of ['silence', 'silent_blackout']) assert.equal(LIE.amuletFits(lieRun({ deck }), 'ear1'), false); const seen = new Set(); for (let i = 0; i < 60; i++) seen.add(market({ deck: 'silence', seed: 'e' + i }).shop().amulet.id); assert.ok(!seen.has('ear1')); });

it('s_lavender', () => {
  const t = sit({items:item('s_lavender'), others:['2D 3D','4H 5H']});
  t.calm();
  assert.equal(t.useItem(0), false);
  t.rivals[0].sus = 90;
  assert.ok(t.useItem(0));
  assert.equal(t.mood(), 0);
});
it('s_feral', () => {
  const t = sit({items:item('s_feral')});
  t.turnTo(1);
  const plan=structuredClone(t.s.plan);
  assert.ok(t.useItem(0), 'usable while a rival plans a play');
  assert.deepEqual(t.s.plan,plan);
  t.turnTo(0);
  assert.equal(t.useItem(0),false,'spent exactly once');
  const wild = t.you.hand.at(-1);
  assert.ok(wild.temp && t.read([wild.id]).lie === false);
  assert.equal(t.result().added.length, 0);
});
it('s_auctioneer', () => {
  const t = sit({items:item('s_auctioneer'),pile:'3D 4S 5H 2H 8S'});
  assert.ok(t.useItem(0));
  assert.equal(t.s.earned, 2);
  assert.equal(t.s.pile.length, 5);
  assert.equal(sit({items:item('s_auctioneer'),pile:'2D'}).useItem(0),false);
  const u = sit({items:item('s_auctioneer'),pile:'2D 3D 4D 5D 6D 7D 8D 9D 10D JD QD KD AD 2C'});
  assert.ok(u.useItem(0));
  assert.equal(u.s.earned, 6);
});
it('s_crows', () => {
  const t = sit({items:item('s_crows'),others:['4D 5D','2D','3D'],well:'9S 8S'});
  assert.ok(t.useItem(0));
  assert.deepEqual(t.rivals.map(p => t.hand(p).length),[2,3,1]);
  assert.equal(t.s.well.length,0);
  assert.equal(sit({items:item('s_crows'),well:''}).useItem(0),false);
});
it('rosette', () => {
  assert.equal(reckon({amulets:['rosette'],how:'bait'}).t.s.earned, 2);
  assert.equal(reckon({amulets:['rosette'],how:'bait',before:t=>{t.s.stats.baits=1;}}).t.s.earned, 0);
});
it('quilt', () => {
  const plain = sit(), quilt = sit({amulets:['quilt']});
  assert.equal(quilt.weight(),plain.weight());
  for (const t of [plain,quilt]) t.s.norm=t.you.hand.length-4;
  assert.equal(plain.weight(),.8);
  assert.equal(quilt.weight(),.9);
});
it('whistle', () => {
  const test = ms => reckon({amulets:['whistle'],how:'catch',ms}).e.grade;
  assert.equal(test(1150),'snap');
  assert.equal(test(1900),'quick');
  assert.equal(test(2050),null);
});
it('hotplate', () => {
  const t=sit({amulets:['hotplate']});
  assert.equal(t.heatOf(2),0);
  assert.equal(t.heatOf(6),2);
  assert.equal(sit({amulets:['hotplate'],keeper:'shades'}).heatOf(6),0);
});
it('spurs', () => {
  const t=sit({amulets:['spurs']});
  assert.equal(t.nerve(2),2.1);
  assert.equal(t.nerve(0),1);
});

// --- materials
const card = (text, more) => t => { const c = t.you.hand[0]; Object.assign(c, more); };
const mat = (up, o = {}) => reckon({ play: '7S', before: card('7S', { up }), ...o });
test('materials', () => {
  for (const m of MATERIALS) done.add('m_' + m.id);
  const steps = (up, o) => mat(up, o).cards.map(({ chips, mult, xmult, gold }) => ({ ...(chips != null && { chips }), ...(mult && { mult }), ...(xmult && { xmult }), ...(gold && { gold }) }));
  assert.deepEqual(steps('lapis'), [{ chips: 7 }, { chips: 30 }]); assert.deepEqual(steps('carnelian'), [{ chips: 7 }, { mult: 4 }]); assert.deepEqual(steps('basalt'), [{ chips: 0 }, { chips: 60 }]);
  assert.deepEqual(mat('basalt').reads, ['white'], 'Basalt is never the truth'); assert.equal(of(mat('basalt', { how: 'caught' }).events, 'caught').length, 1);
  let broke = 0, paid = 0; for (let seed = 1; seed <= 600; seed++) { const a = mat('alabaster', { seed }); assert.equal(a.cards[1].xmult, 1.5); if (of(a.events, 'shatter').length) { broke++; assert.equal(a.t.s.pile.length, 0); assert.deepEqual(a.t.s.broken, ['h0']); } paid += mat('gold', { seed, gold: 0 }).t.s.gold; }
  assert.ok(broke > 65 && broke < 140, 'one in six: ' + broke); assert.ok(paid > 160 && paid < 240, 'one in three: ' + paid);
  const iron = reckon({ play: '7S', before: t => { t.you.hand[1].up = 'iron'; } }); assert.deepEqual(iron.cards.filter(c => c.held).map(c => c.xmult), [1.2]); assert.equal(mat('iron').cards.length, 1, 'not once it is played');
  const near = t => { t.you.hand[0].up = 'malachite'; }; for (const [due, read] of [[6, 'truth'], [7, 'truth'], [8, 'truth'], [9, 'white']]) assert.deepEqual(reckon({ play: '7S', due, before: near }).reads, [read], 'a 7 said to be a ' + due); assert.deepEqual(reckon({ hand: 'AS 2S', play: 'AS', due: 13, before: near }).reads, ['truth'], 'an ace beside kings');
  const n = reckon({ play: '9H', how: 'caught', pile: '2S 3S', from: 0, before: t => { t.s.pile[0].card.up = 'natron'; } }); assert.equal(of(n.events, 'took')[0].n, 2); assert.equal(of(n.events, 'vanish')[0].why, 'natron'); assert.equal(n.t.s.gone.length, 1);
  const other = reckon({ play: '7S', how: 'bait', pile: '2S 3S', before: t => { t.s.pile[0].card.up = 'natron'; } }); assert.equal(of(other.events, 'took')[0].n, 3, 'rivals take it like any other');
});

// --- cartouches
const winWith = (seal, out) => { const r = lieRun({ seed: 'seal' }), t = r.sit(), hand = t.you.hand.map(c => c.id), c = r.s.cards.find(x => hand.includes(x.id) !== out); c.seal = seal; t.give({ score: 1e12 }); return { r, lines: r.settle().lines }; };
test('cartouches', () => {
  for (const c of CARTOUCHES) done.add('t_' + c.id);
  assert.deepEqual(reckon({ play: '7S 9H', before: card('7S', { seal: 'red' }) }).cards.map(c => c.chips), [7, 7, 9]);
  assert.deepEqual(winWith('gold', true).lines.filter(l => l.why === 'cartouche').map(l => l.amount), [2]); assert.equal(winWith('gold', false).lines.filter(l => l.why === 'cartouche').length, 0);
  assert.deepEqual(winWith('blue', false).r.s.items.map(i => i.kind), ['god']); assert.equal(winWith('blue', true).r.s.items.length, 0);
  const v = reckon({ how: 'bait', before: card('7S', { seal: 'violet' }) }); assert.equal(of(v.events, 'item').length, 1); assert.equal(v.t.s.items[0].kind, 'spell'); assert.equal(reckon({ how: 'caught', play: '9H', pile: '2S', before: t => { t.s.pile[0].card.seal = 'violet'; } }).t.s.items.length, 0, 'only when a rival takes it');
});
it('blue cartouche', () => { const r = lieRun({ seed: 'seal' }); r.s.combos = { bait: { level: 1, uses: 9, xp: 0 } }; const t = r.sit(); r.s.cards.find(x => t.you.hand.some(h => h.id === x.id)).seal = 'blue'; t.give({ score: 1e12 }); r.settle(); assert.deepEqual(r.s.items.map(i => i.id), ['g_bait']); });

// --- the shared spells, curses and omens work in this game too
test('spells and curses do the same here', () => {
  for (const s of SPELLS) { const r = market({ seed: s.id }); r.cheat({ joker: 'stray_dog' }); r.cheat({ god: 'g_twin' }); r.useItem(0); r.cheat({ spell: s.id }); const n = s.targets ? s.targets.max : 0, out = r.useItem(0, r.s.cards.slice(0, n).map(c => c.id)); assert.ok(out.ok, s.id + ' ' + out.why); if (s.makes) assert.ok(r.s.cards.slice(0, n).every(c => c.up === s.makes), s.id); }
  for (const c of CURSES) { const r = market({ seed: c.id }); r.cheat({ joker: 'stray_dog' }); r.cheat({ joker: 'fish_story' }); r.cheat({ curse: c.id }); const n = c.targets ? c.targets.max : 0, out = r.useItem(0, r.s.cards.slice(0, n).map(x => x.id)); assert.ok(out.ok, c.id + ' ' + out.why); }
  const all = market(); all.cheat({ curse: 'c_ennead' }); all.useItem(0); for (const id of Object.keys(LIE.combos)) assert.equal(all.levelOf(id), 2, id);
  const thin = market(); thin.cheat({ joker: 'stray_dog' }); thin.cheat({ curse: 'c_thin' }); thin.useItem(0); thin.leave(); assert.equal(thin.sit().you.hand.length, 13, 'a little worse off is a card more in your hand');
});
test('omens do the same here', () => { for (const o of OMENS) { const r = lieRun({ seed: o.id }); r.s.gold = 9; r.s.offer.omen = o.id; const was = r.s.keepers[1] || r.keeperAt(1), out = r.skipTable(); assert.ok(out.ok, o.id); if (o.id === 'o_door') assert.notEqual(r.s.keepers[1], was); if (o.id === 'o_mirror') assert.equal(r.s.gold, 18); if (o.id === 'o_school') assert.ok(Object.values(r.s.combos).some(c => c.level === 4)); if (/gods|scribe|stranger|grave/.test(o.id)) assert.equal(r.s.phase, 'jar'); } });

// --- gatekeepers
const boss = (id, o = {}) => sit({ keeper: id, rivals: [{ id }, ...(o.more || []).map(x => ({ id: x }))], due: 7, ...o });
const chances = (id, play, o = {}) => { const t = boss(id, { wary: true, ...o }); say(t, play, o.claim); return t.callChance(t.rivals[0], t.s.play, 1); };
it('nosey', () => {
  const t = boss('nosey', { wary: true }), id = t.s.exposed; assert.ok(id); assert.equal(t.view().hand.filter(c => c.shown).length, 1); const name = names([t.you.hand.find(c => c.id === id)]);
  const lie = sit({ keeper: 'nosey', rivals: [{ id: 'nosey' }], due: 7, wary: true, hand: '9H KS', seed: 5 }); lie.s.exposed = lie.you.hand[0].id; say(lie, '9H'); assert.ok(lie.callChance(lie.rivals[0], lie.s.play, 1) > 0.9, 'they can all see it is a 9'); const hidden = sit({ keeper: 'nosey', rivals: [{ id: 'nosey' }], due: 7, wary: true, hand: '9H KS', seed: 5 }); hidden.s.exposed = hidden.you.hand[1].id; say(hidden, '9H'); assert.ok(hidden.callChance(hidden.rivals[0], hidden.s.play, 1) < 0.7);
  say(t, name); const ev = settled(t); assert.ok(t.s.exposed !== id && t.you.hand.some(c => c.id === t.s.exposed), 'always one'); assert.equal(of(ev, 'exposed').length, 1);
});
it('bonebreaker', () => { const n = k => of(reckon({ t: k ? boss('bonebreaker') : sit({ due: 7 }), how: 'caught', play: '9H' }).events, 'drew').map(e => [e.n, e.why]); assert.deepEqual(n(true), [[3, 'caught']]); assert.deepEqual(n(false), []); const t = boss('bonebreaker', { heart: 3, hand: '9H KS 2C 3H' }), got = []; for (const c of ['9H', 'KS']) { t.s.pos = 6; t.turnTo(0); say(t, c); t.accuse(1); got.push(of(settled(t), 'drew')[0].n); } assert.deepEqual(got, [4, 5], 'on top of what the heart does'); });
it('whiteteeth', () => { let n = 0; for (let seed = 1; seed <= 150; seed++) { const t = boss('whiteteeth', { seed, more: ['ipuy'], others: ['2S', '3S'] }); for (const s of [1, 2]) { t.turnTo(s); n += t.s.plan.tell ? 1 : 0; } } assert.equal(n, 0); });
it('farstrider', () => { const t = boss('farstrider', { due: 7 }); say(t, '7S'); settled(t); assert.equal(t.claims()[0].value, 9); assert.deepEqual(t.view().ahead.map(c => c.value), [11, 2, 6]); assert.equal(LIE.keeperFits(lieRun({ deck: 'suits' }), 'farstrider'), false); });
it('questioner', () => { for (let seed = 1; seed <= 40; seed++) { const t = boss('questioner', { seed, more: ['ipuy'], others: ['2S 3S', '4S 5S'], wary: true }); say(t, '7S'); assert.equal(t.s.play.caller.seat, 1); settled(t); assert.equal(t.s.seats[1].called, 0); t.turnTo(0); const before = t.s.play; say(t, '7H'); assert.ok(before === null); } const t = boss('questioner', { more: ['ipuy'], others: ['2S 3S', '4S 5S'], wary: true, rules: { trust: 1e9 } }); t.s.seats[1].called = 0; say(t, '7S'); assert.equal(t.s.play.caller, null, 'once is enough'); settled(t); t.s.lap = 1; t.s.pos = 6; t.turnTo(0); say(t, '7H'); assert.equal(t.s.play.caller.seat, 1); });
it('shades', () => { const pile = '2S 3S 4S 5S 6S 8S 9S 10S'; assert.equal(reckon({ t: boss('shades', { pile }) }).e.steps.filter(s => s.by === 'heat').length, 0); assert.equal(boss('shades', { pile }).view().heat, 0); assert.equal(reckon({ pile }).e.steps.filter(s => s.by === 'heat')[0].mult, 2); });
it('blood', () => { const r = reckon({ t: boss('blood', { jokers: ['heart_scarab'] }), play: '7S 7H 7D' }); assert.deepEqual(r.cards.map(c => c.chips), [7, 7]); assert.deepEqual(r.e.steps.filter(s => s.by === 'gatekeeper').map(s => [s.card, s.chips, s.text]), [['h1', 0, 'Drunk']]); assert.equal(r.joker.steps, 0); });
it('behind', () => {
  const taken = '9H 9S 9D', o = { hand: '7S 7H 9H 9S 9D 2C', before: t => { t.s.saw = t.you.hand.slice(2, 5).map(c => c.id); } }; void taken;
  assert.ok(chances('behind', '9H 9S', { ...o, due: 9 }) < 0.35, 'he saw you take three nines'); assert.ok(chances('behind', '7S', { ...o, hand: '7S 9H', due: 8, before: t => { t.s.saw = t.you.hand.map(c => c.id); } }) > 0.9, 'and knows you hold no eight');
  const more = reckon({ t: boss('behind', { pile: '2S 3S' }), how: 'caught', play: '9H' }); assert.equal(more.t.s.saw.length, 3);
});
it('fire', () => { const t = boss('fire', { pile: '2S 3S 4S 5S 6S 8S 9S 10S 2H' }), r = reckon({ t }); assert.equal(of(r.events, 'vanish')[0].why, 'fire'); assert.equal(of(r.events, 'vanish')[0].cards.length, 10); assert.equal(t.s.pile.length, 0); assert.ok(r.total > 0, 'the play still counts'); assert.equal(of(reckon({ t: boss('fire', { pile: '2S 3S' }) }).events, 'vanish').length, 0); });
it('doorkeeper', () => { const t = boss('doorkeeper'); say(t, '7S'); settled(t); t.s.pos = 6; t.turnTo(0); assert.equal(t.play(ids(t.you.hand, '7H')).why, 'same'); assert.equal(t.read(ids(t.you.hand, '7H')).why, 'same'); say(t, '7H 7D'); settled(t); t.s.pos = 6; t.turnTo(0); assert.equal(t.play(ids(t.you.hand, '9H KS')).why, 'same'); say(t, '9H'); const one = boss('doorkeeper', { hand: '7S 9H' }); say(one, '7S'); settled(one); one.s.pos = 6; one.turnTo(0); assert.ok(one.play(ids(one.you.hand, '9H')).ok, 'your last card always goes'); });
it('quiet', () => { const t = boss('quiet', { others: ['2S 3S 4S 5S', '6S 8S'], more: ['ipuy'], pile: '2H' }); t.drain(); theirs(t, '2S 3S'); const e = of(t.drain(), 'claim')[0], v = t.view(); assert.deepEqual([e.n, e.ids, e.pile, e.words], [null, null, null, 'some sevens']); assert.equal(v.play.n, null); assert.equal(v.pile.n, null); assert.equal(v.seats[1].cards, null); assert.equal(v.seats[2].cards, 2); settled(t); theirs(t, '6S', { seat: 2 }); assert.equal(of(t.drain(), 'claim')[0].n, 1, 'the others speak up'); });
it('twins', () => { const t = sit({ dealt: true, keeper: 'twins', rivals: [{ id: 'twins' }] }); assert.deepEqual(t.s.seats.map(p => p.name), ['You', 'Woolly', 'Dolly']); assert.equal(t.hand(t.s.seats[2]), t.hand(t.s.seats[1])); assert.deepEqual(t.view().seats.map(p => p.cards), [12, 12, 12]); assert.equal(t.s.well.length, 28); const n = t.s.seats[1].hand.length; t.turnTo(2); const plan = t.s.plan; t.lay(2, plan.cards, plan.claim); assert.equal(t.s.seats[1].hand.length, n - plan.cards.length, 'one hand'); assert.equal(t.mayCall(t.s.seats[1], t.s.play), false); assert.equal(t.s.play.caller, null); });
it('swallower', () => { const t = boss('swallower', { pile: '2S 3S 4S 5S 6S', others: ['2H 3H 4H 5H 6H 8H 9H 10H'] }), r = reckon({ t, how: 'bait' }); assert.equal(t.rivals[0].hand.length, 10); assert.equal(of(r.events, 'vanish').at(-1).why, 'swallowed'); assert.equal(sit({ dealt: true, keeper: 'swallower', rivals: [{ id: 'swallower' }] }).rivals[0].hand.length, 10); });
it('weigher', () => { const r = lieRun(); r.cheat({ gate: 4, gatekeeper: 'nosey' }); const bet = r.offer().bet; r.cheat({ gate: 4, gatekeeper: 'weigher' }); assert.ok(Math.abs(r.offer().bet - bet * 1.25) <= 100, `${bet} ${r.offer().bet}`); });
it('maat_boss', () => {
  const o = { wary: true, rules: { trust: 1e9 }, hand: '9H KS 2C 3H 7S 7H' }, t = boss('maat_boss', o); say(t, '9H'); assert.equal(t.s.play.caller, null); settled(t); t.s.pos = 6; t.turnTo(0); say(t, 'KS'); assert.equal(t.s.play.caller.seat, 1); settled(t); t.s.pos = 6; t.turnTo(0); say(t, '2C'); assert.equal(t.s.play.caller.seat, 1, 'and so is a third'); settled(t);
  t.s.pos = 6; t.turnTo(0); say(t, '7S'); assert.equal(t.s.play.caller, null); settled(t); t.s.pos = 6; t.turnTo(0); say(t, '3H'); assert.equal(t.s.play.caller, null, 'a truth in between clears it');
});
it('anubis_boss', () => { const half = r => r.e.steps.filter(s => s.by === 'gatekeeper').map(s => s.xmult); assert.deepEqual(half(reckon({ t: boss('anubis_boss'), play: '9H' })), [0.5]); assert.deepEqual(half(reckon({ t: boss('anubis_boss'), play: '7S' })), []); assert.deepEqual(half(reckon({ t: boss('anubis_boss', { before: t => { t.s.told = { lies: 1, truths: 2 }; } }), play: '9H' })), [], 'as many truths as lies'); });
it('fortytwo', () => { const t = sit({ keeper: 'fortytwo', rivals: [{ id: 'fortytwo' }], others: ['2S', '3S', '4S', '5S', '6S', '8S'], due: 7 }); assert.equal(t.rivals.length, 6); assert.equal(new Set(t.rivals.map(p => p.name)).size, 6); say(t, '7S 7H 7D'); assert.equal(new Set(t.rivals.map(p => Math.round(p.sus * 1e6))).size, 1, 'they all think the same'); t.accuse(3); settled(t); assert.equal(new Set(t.rivals.map(p => Math.round(p.sus * 1e6))).size, 1); assert.ok(t.rivals[0].sus < 40); });
test('gatekeepers who would do nothing stay away', () => {
  for (const [deck, list] of [['suits', ['farstrider']], ['faces', ['farstrider']], ['silence', ['whiteteeth']], ['singles', ['doorkeeper', 'quiet']]]) { const met = new Set(); for (let i = 0; i < 50; i++) for (let g = 1; g < 8; g++) met.add(lieRun({ deck, seed: 'k' + i }).keeperAt(g)); for (const id of list) assert.ok(!met.has(id), `${id} on ${deck}`); assert.ok(met.size >= 11, deck + ' ' + met.size); }
});

test('everything in the Lie lists has logic and a test', () => {
  const missing = [], want = (id, logic) => { if (!logic) missing.push(id + ' has no logic'); if (!done.has(id)) missing.push(id); };
  for (const s of TEXT.SPELLS) want(s.id, TABLE_SPELLS[s.id]); for (const a of TEXT.AMULETS) want(a.id, AMULET_LOGIC[a.id]); for (const b of TEXT.BOSSES) want(b.id, KEEPER_LOGIC[b.id]);
  for (const m of MATERIALS) if (!done.has('m_' + m.id)) missing.push(m.id); for (const c of CARTOUCHES) if (!done.has('t_' + c.id)) missing.push('cartouche ' + c.id); assert.deepEqual(missing, []); void AMULET_MODS; void SPELL_LOGIC; void AMULETS; void Run;
});
