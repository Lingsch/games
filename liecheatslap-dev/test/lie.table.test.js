import test from 'node:test';
import { assert, LIE, sit, say, theirs, settled, reckon, of, names, ids, parseCards } from './liehelp.mjs';
import { run } from './helpers.mjs';
import { Rng } from '../src/core/rng.js';
import { isTrue, spoken, orderOf, shown, MODES } from '../src/core/lie/claims.js';
import { readOf, valueOf, READS } from '../src/core/lie/reads.js';
import { DECKS } from '../src/core/lie/decks.js';
import { HEARTS } from '../src/core/lie/levels.js';

const rank = value => ({ kind: 'rank', value });
const one = text => parseCards(text)[0];
const PEOPLE = ['ipuy', 'senu', 'baki', 'kawit', 'meru', 'merit'];
const seats = n => PEOPLE.slice(0, n).map(id => ({ id }));

// ---------------------------------------------------------------- claims

test('what is true', () => {
  assert.ok(isTrue(one('7S'), rank(7))); assert.ok(!isTrue(one('8S'), rank(7))); assert.ok(isTrue(one('**'), rank(7)), 'a Joker is always the truth'); assert.ok(isTrue(one('**'), { kind: 'suit', value: 'H' }));
  assert.ok(!isTrue(one('7S/basalt'), rank(7))); assert.ok(!isTrue(one('7S/basalt'), { kind: 'suit', value: 'S' }));
  for (const [c, kind, value, yes] of [['7S', 'suit', 'S', 1], ['7S', 'suit', 'C', 0], ['7H', 'color', 'red', 1], ['7D', 'color', 'red', 1], ['7C', 'color', 'red', 0], ['7C', 'color', 'black', 1], ['AS', 'parity', 'odd', 1], ['JS', 'parity', 'odd', 1], ['QS', 'parity', 'even', 1], ['KS', 'parity', 'odd', 1], ['10S', 'parity', 'odd', 0]]) assert.equal(isTrue(one(c), { kind, value }), !!yes, `${c} as ${value}`);
});
test('what the table hears', () => {
  assert.equal(spoken(rank(7), 2), 'two sevens'); assert.equal(spoken(rank(1), 1), 'one ace'); assert.equal(spoken(rank(6), 3), 'three sixes'); assert.equal(spoken(rank(6), 1), 'one six'); assert.equal(spoken(rank(13), null), 'some kings'); assert.equal(spoken(rank(12), 4), 'four queens'); assert.equal(spoken(rank(11), 7), 'seven jacks');
  assert.equal(spoken({ kind: 'suit', value: 'H' }, 1), 'one Heart'); assert.equal(spoken({ kind: 'suit', value: 'S' }, 3), 'three Spades'); assert.equal(spoken({ kind: 'color', value: 'red' }, 2), 'two red cards'); assert.equal(spoken({ kind: 'parity', value: 'odd' }, 1), 'one odd card');
  assert.deepEqual(shown(rank(7)), { kind: 'rank', value: 7, rank: 7, words: 'sevens' }); assert.equal(shown({ kind: 'suit', value: 'H' }).suit, 'H');
});
test('ranks that are not in the deck are never asked for', () => {
  const order = deck => LIE.Table.start({ seed: 1, deck, rivals: seats(1) }).s.order;
  assert.deepEqual(order('standard'), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]); assert.deepEqual(order('eggbasket'), order('standard')); assert.deepEqual(order('faces'), [1, 11, 12, 13]); assert.deepEqual(order('low'), [1, 2, 3, 4, 5, 6, 7]); assert.deepEqual(order('nofaces'), [2, 3, 4, 5, 6, 7, 8, 9, 10]); assert.deepEqual(order('suits'), ['S', 'H', 'C', 'D']); assert.deepEqual(order('colors'), ['red', 'black']);
  assert.deepEqual(orderOf('suit', parseCards('7S 7H 9H')), ['S', 'H']); assert.deepEqual(orderOf('rank', parseCards('7S'), 7), [7], 'never nothing at all');
});
test('the count: in order, and skipping three', () => {
  const heard = (deck, people, n) => { const t = LIE.Table.start({ seed: 2, deck, rivals: seats(people - 1), bet: 1e12 }), out = []; for (let i = 0; i < n; i++) { out.push(t.claims()[0].value); t.count(t.s); } return out; };
  assert.deepEqual(heard('standard', 2, 15), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 1, 2]); assert.deepEqual(heard('skips', 2, 6), [1, 4, 7, 10, 13, 3]);
  assert.deepEqual(heard('colors', 2, 6), ['red', 'black', 'black', 'red', 'red', 'black']); assert.deepEqual(heard('suits', 4, 8), ['S', 'H', 'C', 'D', 'H', 'C', 'D', 'S']); assert.deepEqual(heard('nofaces', 3, 11), [2, 3, 4, 5, 6, 7, 8, 9, 10, 3, 4]);
});
test('everybody gets every claim, whatever the deck and the table', () => {
  for (const deck of Object.keys(DECKS)) for (let people = 2; people <= 7; people++) for (const keeper of [null, 'farstrider']) {
    if (keeper && !LIE.keeperFits(run({ game: 'lie', deck }), keeper)) continue;
    const t = LIE.Table.start({ seed: 4, deck, rivals: keeper ? [{ id: keeper }, ...seats(people - 2)] : seats(people - 1), gatekeeper: keeper, bet: 1e12 }); if (['updown', 'free', 'stuck'].includes(t.s.mode)) continue;
    const got = Array.from({ length: people }, () => new Set()), len = t.s.order.length, sight = [];
    for (let i = 0; i < people * len * 4; i++) { got[i % people].add(t.claims()[0].value); if (i % people === 0) sight.push(t.claims()[0].value); t.count(t.s); }
    for (const [i, g] of got.entries()) assert.equal(g.size, len, `${deck}, ${people} people, seat ${i}: ${[...g]}`);
    if (len === 2) for (let i = 1; i < sight.length; i++) assert.notEqual(sight[i], sight[i - 1], `${deck}, ${people} people: your own turns alternate`);
    if (people > 1 && len > 2 && people <= 4 && len > people) assert.ok(new Set(sight.slice(0, 3)).size > 1, `${deck} ${people}: ${sight.slice(0, 5)}`);
  }
});
test('what is ahead of you is what comes', () => {
  for (const deck of ['standard', 'eggbasket', 'suits', 'colors', 'faces', 'cursed', 'skips', 'low']) for (const n of [1, 2, 3, 5]) {
    const t = LIE.Table.start({ seed: 9, deck, rivals: seats(n), bet: 1e12, rules: { trust: 1e9 } }), told = []; for (const p of t.rivals) p.barred = true;
    for (let i = 0; i < 3000 && told.length < 8 && t.s.phase !== 'over'; i++) { t.advance(40); if (t.rivals.some(p => p.out)) break; if (t.s.phase === 'window' && t.s.play.you) t.pass(); if (t.s.phase === 'turn' && t.s.turn === 0) { const a = t.ahead(0, 3).map(c => c.value); assert.equal(a[0], t.claims()[0].value); told.push(a); t.play([t.you.hand[0].id]); if (t.s.phase !== 'over') assert.deepEqual(t.ahead(0, 2).map(c => c.value), a.slice(1), `${deck} ${n}: while your play stands`); } }
    for (let i = 1; i < told.length; i++) assert.equal(told[i][0], told[i - 1][1], `${deck}, ${n} rivals`); assert.ok(told.length > 1, deck + n);
  }
});
test('the rule says when a claim is skipped', () => { const text = (deck, n) => LIE.Table.start({ seed: 1, deck, rivals: seats(n) }).rule().text; assert.ok(!/skipped/.test(text('standard', 1))); assert.match(text('suits', 1), /One is skipped each time round, so everybody gets every suit$/); assert.ok(!/skipped/.test(text('suits', 2))); assert.match(text('nofaces', 2), /every rank$/); assert.ok(!/skipped/.test(text('colors', 1))); });

test('up or down, free tongue and stuck', () => {
  let t = sit({ deck: 'updown', due: 7 }); assert.deepEqual(t.view().claims.map(c => c.value), [7], 'the first claim is given'); say(t, '7S'); assert.deepEqual(t.claims().map(c => c.value), [8, 6]); settled(t); t.turnTo(0); assert.equal(t.play(ids(t.you.hand, '7H'), { value: 9 }).why, 'claim'); say(t, '7H', 6); assert.deepEqual(t.claims().map(c => c.value), [7, 5]); t.s.pos = 12; t.s.said = 13; assert.deepEqual(t.claims().map(c => c.value), [1, 12]); assert.deepEqual(t.view().ahead, []);
  t = sit({ deck: 'free' }); assert.equal(t.claims().length, 13); say(t, 'KS', 13); assert.equal(t.claims().length, 12); assert.ok(!t.claims().some(c => c.value === 13));
  t = sit({ deck: 'stuck', due: 7 }); say(t, '7S'); settled(t); assert.equal(t.claims()[0].value, 7); t.turnTo(0); say(t, '7H'); t.accuse(1); settled(t); assert.equal(t.claims()[0].value, 8, 'a call moves it on'); theirs(t, '2S'); t.advance(100); t.call(); settled(t); assert.equal(t.claims()[0].value, 9);
});

// ---------------------------------------------------------------- reads and scoring

test('every read is named right', () => {
  const got = (a, b, loose) => readOf(a, b, loose).id; assert.deepEqual([got(1, 0), got(2, 0), got(3, 0), got(4, 0), got(1, 1), got(3, 1), got(0, 1), got(0, 2), got(0, 3), got(0, 5)], ['truth', 'twin', 'whole', 'whole', 'half', 'half', 'white', 'bold', 'whopper', 'whopper']);
  for (const [play, read] of [['7S', 'truth'], ['7S 7H', 'twin'], ['7S 7H 7D', 'whole'], ['7S 9H', 'half'], ['9H', 'white'], ['9H KS', 'bold'], ['9H KS 2C', 'whopper']]) assert.deepEqual(reckon({ play }).reads, [read]);
  assert.deepEqual(reckon({ how: 'bait' }).reads, ['bait']); assert.deepEqual(reckon({ how: 'catch', hand: '7S 2C' }).reads, ['catch']); assert.deepEqual(reckon({ how: 'catch', hand: '7S 7H 7D' }).reads, ['catch', 'proof']); assert.deepEqual(reckon({ how: 'catch', hand: '7S 7H' }).reads, ['catch']); assert.equal(reckon({ how: 'caught', play: '9H' }).e, undefined);
  assert.deepEqual(reckon({ hand: '9H', play: '9H' }).reads, ['white', 'lastword']); assert.deepEqual(reckon({ hand: '7S', play: '7S', how: 'bait' }).reads, ['bait', 'lastword']); assert.deepEqual(reckon({ play: '9H', before: t => { t.s.streak.lies = 2; } }).reads, ['white', 'web']); assert.deepEqual(reckon({ hand: '9H', play: '9H', before: t => { t.s.streak.lies = 6; } }).reads, ['white', 'web', 'lastword']);
});
test('bigger reads of a kind are worth more, and levels add up', () => {
  for (const id of ['whole', 'whopper', 'half']) { const a = valueOf({ id, n: READS[id].size }), b = valueOf({ id, n: READS[id].size + 1 }); assert.equal(b.chips - a.chips, READS[id].more[0]); assert.equal(b.mult - a.mult, READS[id].more[1]); }
  for (const id in READS) { const a = valueOf({ id }), b = valueOf({ id }, 4); assert.equal(b.chips - a.chips, 3 * READS[id].up[0]); assert.equal(b.mult - a.mult, 3 * READS[id].up[1]); }
});
test('the sum: chips add, a second read multiplies, then heat, then a quick call', () => {
  const flat = { rules: { weight: 0, nerve: 0 } }, r = reckon({ ...flat, play: '9H', pile: '2S 3S 4S 5S 6S 8S 9S 10S', before: t => { t.s.streak.lies = 2; } }), { white, web } = READS;
  assert.deepEqual(r.e.steps.map(s => s.by), ['combo', 'combo', 'card', 'heat']); assert.equal(r.e.steps[1].xmult, web.mult); assert.equal(r.e.steps[3].mult, 2); assert.equal(r.total, (white.chips + web.chips + 9) * (white.mult * web.mult + 2)); assert.equal(r.t.s.score, r.total); assert.deepEqual(r.e.steps.at(-1).run, [r.e.chips, r.e.mult]);
  const c = ms => reckon({ ...flat, how: 'catch', hand: '2C 3C', ms, pile: '3S 4S' }); assert.deepEqual([c(500), c(1200), c(3000)].map(x => x.e.grade), ['snap', 'quick', null]); const base = READS.catch.chips + 3 + 4 + 2; assert.deepEqual([c(500), c(1200), c(3000)].map(x => x.total), [1.2, 1.1, 1].map(k => Math.floor(Math.round(base * k * 1000) / 1000 * READS.catch.mult)));
  assert.deepEqual(reckon({ how: 'bait', pile: '2S 3S' }).cards.map(x => x.chips), [2, 3, 7], 'a bait scores the whole pile'); assert.deepEqual(reckon({ play: '7S', pile: '2S 3S' }).cards.map(x => x.chips), [7], 'a play that passes scores its own cards');
});
test('read() promises what the count then gives', () => {
  const rng = Rng.from('promise'); let n = 0;
  for (let k = 0; k < 400; k++) {
    const t = LIE.Table.start({ seed: 'r' + k, deck: rng.pick(Object.keys(DECKS)), rivals: seats(1 + rng.int(3)), bet: 1e12, heart: 1 }); for (const p of t.rivals) p.barred = true;
    t.s.streak.lies = rng.int(4); const c = rng.pick(t.claims()), nums = t.numbers(); if (!nums.length) continue; const list = rng.sample(t.you.hand, rng.pick(nums)).map(x => x.id), said = t.read(list, c); if (!said.ok) continue; const hidden = list.some(id => t.s.blind.includes(id));
    t.drain(); assert.ok(t.play(list, c).ok); assert.equal(of(t.drain(), 'claim')[0].words, said.words); const lie = t.s.play.lie, e = of(settled(t), 'score')[0]; if (hidden) { assert.equal(said.lie, null); continue; }
    assert.equal(lie, said.lie); assert.deepEqual(e.reads, said.reads.map(r => r.id)); assert.equal(e.steps.filter(s => s.by === 'combo').reduce((a, s) => a + s.chips, 0), said.chips); assert.equal(e.steps.filter(s => s.by === 'combo').at(-1).run[1], said.mult); n++;
  } assert.ok(n > 250, n);
});

// ---------------------------------------------------------------- calls and piles

test('after a call things come in the order the contract says', () => {
  const kinds = r => { const l = r.events.map(e => e.type).filter(x => !['window', 'level'].includes(x)); return l.slice(l.indexOf('called')); }, low = t => { t.rivals[0].sus = 60; };
  assert.deepEqual(kinds(reckon({ how: 'bait', before: low })).slice(0, 8), ['called', 'reveal', 'honest', 'score', 'took', 'suspicion', 'skip', 'lap']);
  const b = reckon({ how: 'caught', play: '7S 9H', heart: 3, before: t => { t.rivals[0].sus = 20; } }); assert.deepEqual(kinds(b), ['called', 'reveal', 'caught', 'took', 'drew', 'suspicion', 'turn']); assert.deepEqual(of(b.events, 'reveal')[0].bad, ['h3'], 'the nine is the lie'); assert.equal(of(b.events, 'reveal')[0].cards.length, 2);
  assert.deepEqual(kinds(reckon({ how: 'catch' })), ['called', 'reveal', 'caught', 'score', 'took', 'lap', 'turn']);
});
test('who takes the pile', () => {
  const o = { pile: '2S 3S 4S' }; let r = reckon({ ...o, how: 'caught', play: '9H' }); assert.equal(r.t.you.hand.length, 6 - 1 + 4); assert.equal(r.t.s.pile.length, 0);
  r = reckon({ ...o, how: 'bait' }); assert.equal(r.t.rivals[0].hand.length, 10 + 4); r = reckon({ ...o, how: 'catch' }); assert.equal(r.t.rivals[0].hand.length, 10 - 1 + 4); r = reckon({ ...o, how: 'catch', theirs: '7C', others: ['7C 2S'] }); assert.equal(r.t.you.hand.length, 6 + 4); assert.equal(r.e, undefined); assert.equal(r.t.s.stats.wrongCalls, 1);
  r = reckon({ ...o, how: 'other' }); assert.equal(r.t.rivals[0].hand.length, 9 + 4); assert.equal(r.e, undefined, 'their business'); r = reckon({ ...o }); assert.equal(r.t.s.pile.length, 4);
});
test('whoever calls wrong misses a turn', () => {
  const who = ev => ev.filter(e => e.type === 'turn' || e.type === 'skip').map(e => `${e.type} ${e.seat}`), o = { others: ['2S 3S 4S', '4H 5H 6H'] };
  let r = reckon({ ...o, how: 'caught', play: '9H' }); assert.equal(r.t.view().seats[0].miss, false, 'a liar has lost enough'); const all = { rules: { miss: 'all' } };
  r = reckon({ ...o, ...all, how: 'caught', play: '9H' }); assert.equal(r.t.view().seats[0].miss, true); assert.equal(r.t.s.turn, 1); assert.deepEqual(who(r.events), ['turn 1']); theirs(r.t, '4H', { seat: 2 }); let ev = settled(r.t); assert.deepEqual(who(ev).slice(-2), ['skip 0', 'turn 1']); assert.equal(of(ev, 'skip')[0].why, 'pile'); assert.equal(r.t.view().seats[0].miss, false);
  r = reckon({ ...o, how: 'bait' }); assert.deepEqual(who(r.events), ['skip 1', 'turn 2'], 'they called wrong'); r = reckon({ ...all, how: 'catch' }); assert.deepEqual(who(r.events), ['turn 1', 'turn 0'], 'he played, you called, and now it is your turn'); say(r.t, '7S'); assert.deepEqual(who(settled(r.t)), ['skip 1', 'turn 0'], 'you go twice');
  r = reckon({ ...o, ...all, how: 'other' }); assert.deepEqual([r.t.s.seats[1].miss, r.t.s.turn], [true, 2]); assert.equal(r.t.claims()[0].value, 8, 'a turn missed is a claim not made: the count waits'); r = reckon({ ...o, how: 'bait', rules: { miss: false } }); assert.equal(r.t.view().seats[1].miss, false);
  const last = sit({ due: 7, others: ['2S', '3S 4S'], before: t => { t.you.miss = true; } }); theirs(last, '2S'); settled(last); assert.equal(last.s.turn, 0, 'a last turn is never missed');
  const a = reckon({ ...o, ...all, how: 'caught', play: '9H' }).t.view().ahead; assert.deepEqual(a.map(c => c.value), [12, 2, 5], 'and what is ahead of you knows it');
});
test('call wrong and you cannot call until the turn you miss has gone by', () => {
  const t = sit({ due: 7, others: ['7C 2S 3S', '4H 5H 6H'] }); theirs(t, '7C'); t.advance(200); assert.ok(t.call()); let ev = settled(t); assert.deepEqual(of(ev, 'mute').map(e => e.on), [true]); assert.equal(t.view().seats[0].barred, true);
  theirs(t, '4H', { seat: 2 }); assert.equal(t.view().play.you, false); assert.equal(t.call(), false); ev = settled(t); assert.deepEqual(of(ev, 'mute').map(e => e.on), [false]); assert.equal(t.view().seats[0].barred, false); theirs(t, '2S'); assert.equal(t.view().play.you, true); t.advance(100); assert.ok(t.call());
  const right = reckon({ how: 'catch' }); assert.equal(right.t.view().seats[0].barred, false);
});
test('a light hand scores more and a heavy one less', () => {
  const by = (hand, o = {}) => reckon({ hand, ...o }).e.steps.filter(s => s.by === 'hand').map(s => s.xmult), eleven = '2H 3H 4H 5H 6H 8H 9H 10H JH QH KH'; assert.deepEqual(by('7S ' + eleven + ' AH'), [], 'as many as you were dealt'); assert.deepEqual(by('7S ' + eleven), [1.05]); assert.deepEqual(by('7S 2H 3H'), [1.5]); assert.deepEqual(by('7S ' + eleven + ' AH 2D 3D 4D 5D'), [0.8]); assert.deepEqual(by(eleven, { how: 'catch' }), [1.05], 'for catches too');
  assert.equal(sit({ hand: '7S' }).view().weight, 1.55); assert.equal(sit({ hand: Array(40).fill('2H').join(' ') }).view().weight, 0.3); assert.equal(LIE.Table.start({ seed: 1, rivals: seats(6) }).view().weight, 1, 'seven cards is what everybody gets at a full table'); assert.deepEqual(reckon({ jokers: ['stray_dog'], hand: '7S 2H 3H' }).e.steps.map(s => s.by).slice(-2), ['joker', 'hand'], 'after the jokers');
});
test('false cards that get past them multiply', () => { const by = play => reckon({ play }).e.steps.filter(s => s.by === 'nerve').map(s => s.xmult); assert.deepEqual(['7S', '9H', '9H KS', '7S 9H', '9H KS 2C'].map(p => by(p)[0]), [undefined, 1.4, 1.8, 1.4, 2.2]); });
test('a bigger table makes your own plays worth more', () => {
  const more = (others, o = {}) => reckon({ others, ...o }).e.steps.filter(s => s.by === 'crowd').map(s => s.xmult); assert.deepEqual(more(['2S 3S']), []); assert.deepEqual(more(['2S 3S', '4S 5S']), [1.4]); assert.deepEqual(more(['2S 3S', '4S 5S', '6S 8S'], { how: 'bait' }), [1.8]); assert.deepEqual(more(['2S 3S', '4S 5S'], { how: 'catch' }), []); assert.equal(sit({ others: ['2S', '3S', '4S', '5S', '6S', '8S'] }).view().crowd, 3); assert.deepEqual(more(['2S 3S', '4S 5S'], { before: t => { t.rivals[1].out = true; } }), []);
});
test('a full lap at a crowded table does not drag', () => {
  for (const [n, most] of [[1, 5000], [2, 8500], [4, 12000], [5, 13000], [6, 14000]]) { let sum = 0; const runs = 40; for (let seed = 1; seed <= runs; seed++) { const t = LIE.Table.start({ seed, rivals: seats(n), bet: 1e12, rules: { trust: 1e9 } }); for (const p of t.rivals) p.barred = true; t.play([t.you.hand[0].id]); let laps = 0; for (let i = 0; i < 9000 && !laps; i++) { t.advance(20); if (t.s.phase === 'window' && t.s.play.you) t.pass(); laps += of(t.drain(), 'lap').length; } sum += t.s.at; } assert.ok(sum / runs < most, `${n} rivals: ${Math.round(sum / runs)} ms`); }
});
test('you cannot call or play out of turn', () => { const t = sit({ due: 7 }); assert.equal(t.call(), false); assert.equal(t.pass(), false); say(t, '7S'); assert.equal(t.call(), false, 'not your own'); assert.equal(t.play(ids(t.you.hand, '7H')).why, 'turn'); settled(t); theirs(t, '2S'); t.advance(100); assert.ok(t.pass()); assert.equal(t.call(), false, 'you let it go'); const c = sit({ due: 7 }); theirs(c, '2S'); assert.equal(c.view().play.you, true); c.advance(100); c.call(); assert.equal(c.view().phase, 'called'); assert.equal(c.view().play.you, false, 'somebody has called'); assert.equal(sit({ due: 7 }).play([]).why, 'count'); assert.equal(sit({ due: 7 }).play(['nope']).why, 'count'); assert.equal(sit({ due: 7 }).play(sit({ due: 7 }).you.hand.slice(0, 5).map(c => c.id)).why, 'count'); });
test('suspicion rises with the size of a claim, jumps when you are caught and drops when they call wrong', () => {
  const sus = o => { const t = sit({ due: 7, others: ['2S 3S', '4S 5S'], ...o, before: t => { t.rivals.forEach(p => { p.sus = 50; }); if (o.before) o.before(t); } }); return reckon({ t, ...o }).t.rivals.map(p => p.sus - 50); };
  assert.deepEqual(['7S', '7S 7H', '7S 7H 7D', '7S 7H 7D 9H'].map(play => sus({ play })[0]), [2, 6, 14, 24]); assert.deepEqual(sus({ play: '9H', how: 'caught' }), [27, 27]); assert.deepEqual(sus({ play: '7S', how: 'bait', by: 1 }), [2 - 35, 2 - 12]); assert.deepEqual(sus({ how: 'catch' }), [0, 0]);
  const t = sit({ others: ['2S'], before: x => { x.rivals[0].sus = 95; } }); t.newLap(); assert.ok(t.rivals[0].sus < 90 && t.rivals[0].sus > 70, 'it fades a little each lap'); const l = sit({ heart: 6, others: ['2S'], before: x => { x.rivals[0].sus = 95; } }); l.newLap(); assert.equal(l.rivals[0].sus, 95, 'from Lead on it never does');
  const v = sit({ others: ['2S', '3S', '4S', '5S'], before: x => [10, 30, 60, 90].forEach((s, i) => { x.rivals[i].sus = s; }) }).view().seats; assert.deepEqual(v.map(p => p.step), [null, 0, 1, 2, 3]); assert.deepEqual(v.map(p => p.value), [null, 10, 30, 60, 90]);
});
test('rivals call for the right reasons', () => {
  const p = (play, o = {}) => { const t = sit({ due: 7, wary: true, ...o }); say(t, play); return t.callChance(t.rivals[0], t.s.play, 1); }, far = '2C 3C 4C 5C 6C 8C';
  assert.ok(p('9H KS', { hand: '9H KS ' + far, others: ['7S 7H 7D 2S'] }) > 0.9, 'they hold three sevens themselves'); assert.ok(p('7S 7H 7D') > p('7S'), 'a bigger claim'); assert.ok(p('7S', { before: t => { t.rivals[0].sus = 95; } }) > 2 * p('7S', { before: t => { t.rivals[0].sus = 5; } }), 'suspicion');
  const pile = '2S 3S 4S 5S 6S 8S 9S 10S 2D 3D 4D 5D'; assert.ok(p('7S', { pile, hand: '7S ' + far }) < p('7S', { hand: '7S ' + far }), 'a big pile gives them pause'); assert.ok(p('7S', { hand: '7S 2C 3C' }) > p('7S', { hand: '7S ' + far }), 'nearly out'); assert.ok(p('7S', { hand: '7S' }) > p('7S', { hand: '7S 2C' }), 'the last card');
  // what they cannot know never matters: the same claim, whether it is true or not
  assert.equal(p('7S', { hand: '7S 2C 3C 4C' }), p('2C', { hand: '7S 2C 3C 4C' }));
});

// ---------------------------------------------------------------- tells and time

test('tells come before the play, and mean it more often than not', () => {
  const kinds = { pause: 'djau', rush: 'paneb', eyes: 'merit', touch: 'senu', tap: 'baki', smile: 'ipuy', talk: 'kawit', stiff: 'meru' };
  for (const [tell, id] of Object.entries(kinds)) {
    let lies = 0, truths = 0, slow = [], usual = [];
    for (let seed = 1; seed <= 200; seed++) for (const card of ['2S', '7C']) { const t = sit({ seed, due: 7, others: [card + ' 9C'], rivals: [{ id }] }); t.s.pos = 6; t.turnTo(1); const plan = { ...t.s.plan }, lie = plan.cards.some(c => t.rivals[0].hand.find(x => x.id === c).rank !== 7); if (plan.tell) { assert.equal(plan.tell, tell); if (lie) lies++; else truths++; t.drain(); t.advance(9000); const ev = t.drain(), at = ev.findIndex(e => e.type === 'tell'), claim = ev.findIndex(e => e.type === 'claim'); assert.ok(at >= 0 && at < claim); assert.ok(Math.abs(ev[claim].at - ev[at].at - ev[at].ms) <= 1); slow.push(plan.at); } else usual.push(plan.at); }
    assert.ok(lies > 3 * truths, `${tell}: ${lies} ${truths}`); const mid = l => l.reduce((a, b) => a + b, 0) / l.length; if (tell === 'pause') assert.ok(mid(slow) > 1.4 * mid(usual)); if (tell === 'rush') assert.ok(mid(slow) < 0.7 * mid(usual));
  }
});
test('the call clock runs out and the play passes', () => { const t = sit({ heart: 2, others: ['2S 3S'], due: 7 }); theirs(t, '2S'); assert.equal(of(t.drain(), 'window')[0].ms, 4000); t.advance(3900); assert.equal(t.s.phase, 'window'); assert.equal(t.view().wait, 'call'); assert.ok(t.view().due <= 101); t.advance(120); assert.equal(of(t.drain(), 'passed').length, 1); const u = sit({ others: ['2S 3S'], due: 7 }); theirs(u, '2S'); u.advance(60000); assert.equal(u.s.phase, 'window', 'no clock on Feather'); assert.ok(u.call()); });
test('the call clock shrinks every lap from Lead on, but never to nothing', () => { const t = sit({ heart: 6 }); const at = lap => { t.s.lap = lap; return Math.round(t.clock()); }; assert.equal(at(0), 4000); assert.equal(at(1), 3680); assert.ok(at(5) < at(4)); assert.equal(at(40), 1500); assert.equal(sit({ heart: 5, before: x => { x.s.lap = 9; } }).clock(), 4000); });
test('a call clock set very short stays that short', () => { const t = sit({ heart: 6, rules: { callClock: 800 } }); assert.equal(t.clock(), 800); t.s.lap = 20; assert.equal(t.clock(), 800, 'and does not shrink any further'); const u = sit({ heart: 2, rules: { callClock: 1000 }, others: ['2S 3S'], due: 7 }); theirs(u, '2S'); assert.equal(of(u.drain(), 'window')[0].ms, 1000); u.advance(990); assert.equal(u.view().wait, 'call'); u.advance(20); assert.equal(u.view().wait, 'auto'); assert.equal(u.call(), false, 'too late'); u.advance(1500); assert.equal(of(u.drain(), 'passed').length, 1); });
test('the turn clock plays a random card for you', () => { const t = sit({ heart: 5, due: 7 }), n = t.you.hand.length; assert.equal(t.view().due, 10000); t.advance(9900); assert.equal(t.s.phase, 'turn'); t.advance(200); const ev = t.drain(); assert.equal(of(ev, 'late').length, 1); assert.equal(of(ev, 'claim')[0].seat, 0); assert.equal(t.you.hand.length, n - 1); assert.equal(sit({ heart: 4 }).view().due, null); const loud = sit({ heart: 5, deck: 'loud', due: 7 }); loud.advance(10001); assert.equal(of(loud.drain(), 'claim')[0].n, 2, 'two on the Loud deck'); });
test('slow time holds the clocks', () => { const t = sit({ heart: 5, due: 7 }); t.slowTime(0.5, 4000); t.advance(4000); assert.equal(t.view().due, 8000); });

// ---------------------------------------------------------------- the hearts

test('each heart keeps what is below it', () => {
  assert.equal(HEARTS.length, 8); const r = n => LIE.levelRules(n); assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map(n => r(n).rivals), [2, 2, 2, 3, 4, 5, 5, 6]); assert.deepEqual([1, 2, 8].map(n => r(n).callClock), [0, 4000, 4000]); assert.deepEqual([2, 3, 8].map(n => r(n).caughtDraw), [0, 1, 1]); assert.deepEqual([3, 4, 8].map(n => r(n).race), [false, true, true]); assert.deepEqual([4, 5].map(n => r(n).turnClock), [0, 10000]); assert.deepEqual([6, 7, 8].map(n => r(n).lies), [0, 5, 5]); assert.deepEqual([6, 7].map(n => r(n).toll), [0, 1]); assert.deepEqual([7, 8].map(n => r(n).rivalOut), ['last', 'end']); assert.equal(r(5).fade > 0, true); assert.equal(r(6).fade, 0);
});
test('getting caught draws one more card each time', () => { const t = sit({ heart: 3, due: 7, hand: '9H KS 2C 3H 7S' }), drew = []; for (const c of ['9H', 'KS', '2C']) { t.s.pos = 6; t.turnTo(0); say(t, c); t.accuse(1); drew.push(of(settled(t), 'drew')[0].n); } assert.deepEqual(drew, [1, 2, 3]); assert.equal(of(reckon({ heart: 2, how: 'caught', play: '9H' }).events, 'drew').length, 0); const dry = reckon({ heart: 3, how: 'caught', play: '9H', well: '' }); assert.equal(of(dry.events, 'drew').length, 0, 'a dry well gives nothing'); });
test('the race: rivals score what they get away with', () => { const t = sit({ heart: 4, bet: 1000, due: 7, others: ['2S 3S 4S 5S'], pile: '2H 3H 4H' }); theirs(t, '2S 3S'); const e = of(settled(t), 'race')[0]; assert.equal(e.seat, 1); assert.ok(e.gain > 0 && e.score === e.gain && e.bet === 1000); assert.equal(t.view().seats[1].score, e.gain); t.rivals[0].score = 995; theirs(t, '4S'); settled(t); assert.deepEqual([t.s.result.won, t.s.result.why], [false, 'race']); const c = reckon({ heart: 4, bet: 1000, how: 'caught', play: '9H', pile: '2S 3S 4S' }); assert.ok(of(c.events, 'race')[0].gain > 40, 'and a pile they win from you'); const late = reckon({ heart: 4, bet: 1000, how: 'caught', play: '9H', pile: '2S 3S 4S', before: t => { t.s.gate = 8; } }); assert.ok(of(late.events, 'race')[0].gain > 1.7 * of(c.events, 'race')[0].gain, 'and they hurry more at the last gates'); assert.equal(of(reckon({ heart: 4, bet: 1000, how: 'bait' }).events, 'race').length, 0); const calm = sit({ heart: 3, bet: 1000, others: ['2S 3S 4S'] }); theirs(calm, '2S'); assert.equal(of(settled(calm), 'race').length, 0); });
test('five lies, and then every one is called', () => { for (let seed = 1; seed < 20; seed++) { const t = sit({ seed, heart: 7, due: 7, wary: true, hand: '9H KS 7S 2C', rules: { trust: 1e9, lies: 1 } }); assert.equal(t.view().lies, 1); say(t, '9H'); assert.equal(of(t.drain(), 'liesleft')[0].left, 0); assert.equal(t.s.play.caller, null); settled(t); t.s.pos = 6; t.turnTo(0); say(t, '7S'); assert.equal(t.s.play.caller, null, 'the truth is still safe'); settled(t); t.s.pos = 6; t.turnTo(0); say(t, 'KS'); assert.equal(t.s.play.caller.seat, 1); } assert.equal(sit({ heart: 6 }).view().lies, null); });
test('everybody draws a card each lap on Gold', () => { const t = sit({ heart: 7, others: ['2S 3S', '4S 5S'], due: 7 }); t.newLap(); const d = of(t.drain(), 'drew'); assert.deepEqual(d.map(e => [e.seat, e.n, e.why, !!e.cards]), [[0, 1, 'lap', true], [1, 1, 'lap', false], [2, 1, 'lap', false]]); assert.equal(t.s.well.length, 6); });
test('tells can be faked on Devourer', () => { const slips = heart => { let n = 0; for (let seed = 1; seed <= 300; seed++) { const t = sit({ seed, heart, due: 7, others: ['7C 7D'], rivals: [{ id: 'merit' }], rules: { rivalsMin: 1 } }); t.turnTo(1); n += t.s.plan.tell ? 1 : 0; } return n / 300; }; assert.ok(slips(8) > slips(7) + 0.1); });
test('when a rival goes out: a last turn, the end, or the others play on', () => {
  const go = (rivalOut, more = {}) => { const t = sit({ due: 7, others: ['2S', '3S 4S'], rules: { rivalOut }, ...more }); theirs(t, '2S'); return { t, ev: settled(t) }; };
  let { t, ev } = go('last'); assert.equal(of(ev, 'out')[0].left, 1); assert.equal(of(ev, 'lastturn').length, 1); assert.equal(t.s.turn, 0); assert.equal(t.view().last, true); say(t, '7S'); settled(t); assert.deepEqual(t.s.result, { won: false, why: 'out' });
  ({ t } = go('last', { hand: '7S' })); say(t, '7S'); settled(t); assert.deepEqual(t.s.result, { won: true, why: 'empty' }, 'the last turn can still win it'); ({ t } = go('last', { bet: 5 })); say(t, '7S'); settled(t); assert.equal(t.s.result.why, 'bet'); ({ t } = go('last')); say(t, '9H'); t.accuse(2); settled(t); assert.equal(t.s.result.why, 'out');
  ({ t } = go('end')); assert.deepEqual(t.s.result, { won: false, why: 'out' });
  ({ t, ev } = go('stay', { others: ['2S', '3S', '4S 5S'] }));
  assert.equal(of(ev, 'out').length, 1); assert.equal(t.s.phase, 'turn'); assert.equal(t.view().seats[1].out, true);
  assert.equal(t.view().last, false); theirs(t, '3S', { seat: 2 }); settled(t);
  assert.equal(t.view().last, true); assert.equal(t.s.turn, 0); say(t, '7S'); settled(t);
  assert.equal(t.s.result.why, 'out', 'a final play instead of a heads-up round');
  const c = sit({ due: 7, others: ['2S'], hand: '7S 7H' }); theirs(c, '2S'); c.advance(100); assert.ok(c.call()); settled(c); assert.equal(c.s.phase, 'turn', 'caught on the last card, so not out'); assert.equal(c.rivals[0].hand.length, 1);
});
test('getting rid of every card wins, if you get away with it', () => { const t = sit({ due: 7, hand: '9H' }); say(t, '9H'); assert.equal(t.s.phase, 'window'); const ev = settled(t); assert.deepEqual(t.s.result, { won: true, why: 'empty' }); assert.ok(ev.findIndex(e => e.type === 'score') < ev.findIndex(e => e.type === 'end')); const u = sit({ due: 7, hand: '9H', pile: '2S' }); say(u, '9H'); u.accuse(1); settled(u); assert.equal(u.s.phase, 'turn'); assert.equal(u.you.hand.length, 2); const v = sit({ due: 7, hand: '7S' }); say(v, '7S'); v.accuse(1); settled(v); assert.equal(v.s.result.why, 'empty', 'called, and it was true'); });
test('the bet ends it on the spot', () => { const t = sit({ due: 7, bet: 10 }); say(t, '7S 7H'); const ev = settled(t); assert.equal(ev.at(-1).type, 'end'); assert.deepEqual(t.s.result, { won: true, why: 'bet' }); assert.equal(t.view().phase, 'over'); assert.deepEqual(t.view().claims, []); });
test('a long night: every play is called, and then dawn', () => { const t = sit({ due: 7, wary: true, rules: { trust: 1e9 }, before: x => { x.s.lap = x.s.rules.patience; } }); say(t, '7S'); assert.ok(t.s.play.caller); const d = sit({ before: x => { x.s.lap = x.s.rules.dawn - 11; } }); assert.equal(d.view().dawn, null); d.newLap(); assert.equal(of(d.drain(), 'dawn')[0].left, 10); assert.equal(d.view().dawn, 10); d.s.lap = d.s.rules.dawn - 1; d.newLap(); assert.deepEqual(d.s.result, { won: false, why: 'time' }); });

// ---------------------------------------------------------------- the decks

test('what is in every deck', () => {
  const n = id => LIE.startCards(id).length, has = (id, f) => LIE.startCards(id).filter(f).length;
  for (const [id, size] of Object.entries({ standard: 52, eggbasket: 52, scarecrow: 52, fox: 52, stampede: 52, pairs: 26, low: 28, high: 28, double: 104, nofaces: 36, faces: 48, wild: 56, suits: 52 })) assert.equal(n(id), size, id);
  for (const id of ['jacks', 'queens', 'kings', 'aces']) assert.ok(!DECKS[id]);
  for (const id of ['eggbasket', 'scarecrow', 'fox', 'stampede']) for (let r = 1; r <= 13; r++) assert.equal(has(id, c => c.rank === r), 4);
  assert.equal(has('wild', c => c.rank === 0), 4); for (let r = 1; r <= 13; r++) assert.equal(has('pairs', c => c.rank === r), 2); assert.equal(has('faces', c => c.rank === 1), 12); assert.equal(has('nofaces', c => c.rank > 10 || c.rank === 1), 0); assert.equal(has('high', c => c.rank === 1 || c.rank > 7), 28); assert.equal(has('low', c => c.rank <= 7), 28);
  assert.equal(Object.keys(DECKS).length, 40); for (const id in DECKS) { const cards = LIE.startCards(id); assert.equal(new Set(cards.map(c => c.id)).size, cards.length, id); }
});
test('how many cards a turn', () => { const lim = deck => { const v = sit({ deck, dealt: true }).view(); return [v.min, v.max]; }; assert.deepEqual(lim('standard'), [1, 4]); assert.deepEqual(lim('double'), [1, 6]); assert.deepEqual(lim('singles'), [1, 1]); assert.deepEqual(lim('loud'), [2, 4]); const last = sit({ deck: 'loud', hand: '7S', due: 7 }); assert.deepEqual([last.view().min, last.view().max], [1, 1], 'one if it is your last'); assert.equal(sit({ deck: 'loud', due: 7 }).play(sit({ deck: 'loud', due: 7 }).you.hand.slice(0, 1).map(c => c.id)).why, 'count'); for (let seed = 1; seed < 30; seed++) { const t = sit({ deck: 'loud', seed, dealt: true }); t.turnTo(1); assert.ok(t.s.plan.cards.length >= 2); const s = sit({ deck: 'singles', seed, dealt: true }); s.turnTo(1); assert.equal(s.s.plan.cards.length, 1); } });
test('everybody gets the same share', () => { const deal = (deck, n, more = {}) => { const t = LIE.Table.start({ seed: 1, deck, rivals: seats(n), ...more }); return [t.s.seats.map(p => p.hand.length), t.s.well.length]; }; assert.deepEqual(deal('standard', 1), [[12, 12], 28]); assert.deepEqual(deal('pairs', 1), [[12, 12], 2]); assert.deepEqual(deal('pairs', 3), [[6, 6, 6, 6], 2]); assert.deepEqual(deal('low', 6), [[4, 4, 4, 4, 4, 4, 4], 0]); assert.deepEqual(deal('standard', 3, { rules: { handSize: 52 } }), [[13, 13, 13, 13], 0]); });
test('Oracle: two cards in every hand, and they stay the same two', () => { const t = sit({ deck: 'oracle', dealt: true, rivals: seats(3) }), a = t.view().seats.map(p => p.seen.map(c => c.id)); assert.deepEqual(a.map(x => x.length), [0, 2, 2, 2]); t.look(); assert.deepEqual(t.view().seats.map(p => p.seen.map(c => c.id)), a); });
test('Glass: triple chips, and cards that break', () => { assert.deepEqual(reckon({ deck: 'glass', play: '7S 9H' }).cards.map(c => c.chips), [21, 27]); let broke = 0; for (let seed = 1; seed <= 900; seed++) { const r = reckon({ deck: 'glass', play: '7S', seed }); if (of(r.events, 'shatter').length) { broke++; assert.deepEqual(r.t.s.broken, ['h0']); assert.equal(r.t.s.pile.length, 0); } } assert.ok(broke > 12 && broke < 55, 'about one in thirty: ' + broke); });
test('Thief: a liar you catch takes your two most awkward cards too', () => { const r = reckon({ deck: 'thief', how: 'catch', hand: '7S 8S 9S 10S 6S', due: 7 }), g = of(r.events, 'gave')[0]; assert.equal(g.to, 'thief'); assert.equal(g.by, 1); assert.equal(g.cards.length, 2); assert.equal(r.t.you.hand.length, 3); assert.equal(r.t.rivals[0].hand.length, 10 + 2); assert.equal(reckon({ deck: 'thief', how: 'catch', hand: '7S' }).t.you.hand.length, 1, 'never your last card'); assert.equal(of(reckon({ deck: 'thief', how: 'catch', theirs: '7C', others: ['7C 2S'] }).events, 'gave').length, 0); });
test('Blackout: no counts, no moods', () => { const t = sit({ deck: 'blackout', due: 7 }), v = t.view(); assert.deepEqual([v.seats[1].cards, v.seats[1].step, v.seats[1].value], [null, null, null]); assert.equal(v.seats[0].cards, 6); say(t, '7S 7H 7D'); t.accuse(1); const ev = settled(t); assert.equal(of(ev, 'suspicion').length, 0); assert.equal(of(ev, 'took')[0].hand, null); });
test('Blindfold: half of what you hold is face down to you too', () => { const t = sit({ deck: 'blindfold', dealt: true }), v = t.view(); assert.equal(v.hand.filter(c => c.hidden).length, 6); assert.ok(v.hand.filter(c => c.hidden).every(c => c.card.rank === undefined && c.card.id && !c.fits)); const h = v.hand.find(c => c.hidden).card.id, r = t.read([h]); assert.equal(r.lie, null); assert.ok(r.ok); t.play([h]); assert.equal(of(t.drain(), 'claim')[0].cards[0].hidden, true); assert.equal(t.view().pile.cards[0].card, null); t.accuse(1); const e = of(settled(t), 'reveal')[0]; assert.ok(e.cards[0].rank >= 0, 'face up at last'); });
test('Silence: no tells', () => { for (let seed = 1; seed < 80; seed++) { const t = sit({ deck: 'silence', seed, due: 7, others: ['2S'] }); t.turnTo(1); assert.equal(t.s.plan.tell, null); } });
test('Confession: every fifth play lies face up and is true', () => {
  const t = sit({ deck: 'confession', due: 7, before: x => { x.s.plays = 4; } }); assert.equal(t.view().open, true); assert.equal(t.play(ids(t.you.hand, '9H')).why, 'open'); assert.equal(t.read(ids(t.you.hand, '9H')).why, 'open'); say(t, '7S 7H'); const e = of(t.drain(), 'claim')[0]; assert.equal(e.open, true); assert.equal(e.cards.length, 2); assert.equal(t.view().wait, 'auto'); assert.equal(of(settled(t), 'called').length, 0);
  const none = sit({ deck: 'confession', due: 7, hand: '9H KS', before: x => { x.s.plays = 4; } }); assert.equal(none.s.turn, 1, 'nothing true to show, so the turn passes'); assert.equal(none.s.plays, 5); const r = sit({ deck: 'confession', others: ['7C 2S'], due: 7, before: x => { x.s.plays = 4; } }); r.turnTo(1); assert.deepEqual(r.s.plan.cards, ['r1_0']);
});
test('Cursed Rank: one rank is never asked for', () => { const seen = new Set(); for (let seed = 1; seed < 80; seed++) { const t = LIE.Table.start({ seed, deck: 'cursed', rivals: seats(1) }); assert.equal(t.s.order.length, 12); assert.ok(!t.s.order.includes(t.s.cursed)); assert.equal(t.rule().cursed.value, t.s.cursed); seen.add(t.s.cursed); } assert.ok(seen.size >= 11); const s = LIE.Table.start({ seed: 1, deck: 'cursed_suits', rivals: seats(1) }); assert.equal(s.s.order.length, 3); assert.equal(s.rule().cursed.kind, 'suit'); });
test('Shifting Sands: another rule every round, known before you sit down', () => { const modes = new Set(); for (let i = 0; i < 40; i++) { const r = run({ game: 'lie', deck: 'shifting', seed: 'sh' + i }), rule = r.offer().rule; assert.equal(r.sit().rule().id, rule.id); assert.deepEqual(r.table.rule(), rule); modes.add(rule.id); } assert.equal(modes.size, 7); });
test('Suits and colors in a hand', () => { const t = sit({ deck: 'suits', hand: '7S 8S 9H KD', mode: 'suit' }); assert.equal(t.claims()[0].value, 'S'); assert.deepEqual(t.view().hand.map(c => c.fits), [true, true, false, false]); assert.deepEqual(reckon({ t, play: '7S 8S' }).reads, ['twin']); assert.deepEqual(t.truths({ kind: 'suit', value: 'D' }), ['h3']); assert.deepEqual(reckon({ t: sit({ deck: 'colors', hand: '7S 8H 9H KD' }), play: '8H KD' }).reads, ['twin']); assert.deepEqual(reckon({ t: sit({ deck: 'oddeven', hand: 'AS 8H JH QD' }), play: 'JH QD' }).reads, ['half']); });

// ---------------------------------------------------------------- the test panel and the view

test('the test panel can change any rule in the middle of a round', () => {
  const t = sit({ due: 7 }); t.set({ callClock: 2500, trust: 9, bet: 777, gold: 3 }); assert.deepEqual(of(t.drain(), 'rules')[0].changed, ['callClock', 'trust', 'bet', 'gold']); assert.equal(t.view().bet, 777); assert.equal(t.view().gold, 3); assert.equal(t.clock(), 2500); t.set({ turnClock: 6000 }); assert.equal(t.view().due, 6000); t.set({ turnClock: 0 }); assert.equal(t.view().due, null); assert.ok(t.s.touched);
  for (const mode of Object.keys(MODES)) { t.set({ claim: mode }); const v = t.view(); assert.equal(v.rule.id, mode); assert.ok(v.claims.length >= 1); assert.equal(v.turn, 0); assert.equal(v.wait, 'play'); } const n = t.you.hand.length; t.give({ card: { rank: 0, suit: null } }); assert.equal(t.you.hand.length, n + 1); assert.ok(t.you.hand.at(-1).temp); t.give({ score: 5000 }); assert.equal(t.s.result.why, 'bet');
  const r = run({ game: 'lie' }); r.sit().give({ joker: 'stray_dog' }); assert.equal(r.s.jokers.length, 1); assert.equal(r.table.view().jokers.length, 1);
});
test('the view has what the contract promises', () => {
  const t = sit({ dealt: true, rivals: seats(2) }), v = t.view(); for (const k of ['at', 'phase', 'turn', 'wait', 'due', 'hand', 'claims', 'min', 'max', 'open', 'ahead', 'fits', 'pile', 'play', 'call', 'seats', 'score', 'bet', 'gold', 'lap', 'well', 'dawn', 'heat', 'lies', 'told', 'caught', 'streak', 'last', 'unseen', 'rule', 'jokers', 'items', 'slow']) assert.ok(k in v, k);
  assert.equal(v.ahead.length, 3); assert.equal(v.fits, v.hand.filter(c => c.fits).length); assert.ok(!JSON.stringify(v.seats).includes('"hand"'), 'never what rivals hold'); theirs(t, names(t.rivals[0].hand.slice(0, 1))); const w = t.view(); assert.equal(w.play.lie, null); assert.equal(w.pile.cards[0].card, null); assert.equal(w.pile.cards[0].seat, 1); for (const e of t.drain()) if (e.type === 'claim') assert.equal(e.cards, null, 'nothing given away');
});
test('nothing the screen gets says what a rival holds or whether they lie', () => {
  for (let seed = 1; seed <= 25; seed++) { const t = LIE.Table.start({ seed, deck: 'standard', heart: 1 + (seed % 8), rivals: seats(3), bet: 1e12 }), secret = new Set(t.rivals.flatMap(p => p.hand.map(c => c.id))); let guard = 0; const look = e => { const scan = o => { if (Array.isArray(o)) o.forEach(scan); else if (o && typeof o === 'object') { if (o.id && secret.has(o.id) && o.rank != null) assert.fail(`${e.type} shows ${JSON.stringify(o)}`); Object.values(o).forEach(scan); } }; scan(e); if (e.type === 'plan') assert.fail('plan'); }; for (const e of t.drain()) look(e); while (guard++ < 60 && t.s.phase !== 'over') { t.advance(100); for (const e of t.drain()) { if (e.type === 'reveal') guard = 99; else look(e); } look({ type: 'view', v: t.view() }); if (t.s.phase === 'window' && t.s.play.you) t.pass(); if (t.s.phase === 'turn' && t.s.turn === 0) break; } }
});
