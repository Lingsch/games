import test from 'node:test';
import { assert, LIE, SLAP, Run, Profile, run as start, shopping } from './helpers.mjs';
import { playLie, LIARS } from '../tools/liebot.mjs';
import { playLieRun } from '../tools/lierun.mjs';
import { playRun } from '../tools/bot.mjs';
import { DECKS } from '../src/core/lie/decks.js';
import { chairs } from '../src/core/lie/rivals.js';

const run = (o = {}) => start({ game: 'lie', ...o }), market = (o = {}) => shopping({ game: 'lie', ...o });
const through = (r, each = () => {}) => { while (r.s.phase !== 'won') { each(r.offer()); r.sit().give({ score: 1e15 }); r.settle(); if (r.s.phase === 'shop') r.leave(); } return r; };

test('a run of Lie goes gate by gate', () => {
  const seen = [], r = through(run(), o => { seen.push(`${o.gate}${o.round}${o.kind[0]}`); assert.equal(!!o.gatekeeper, o.round === 2); assert.equal(!!o.omen, o.round < 2); assert.ok(o.rule && o.rule.name); });
  assert.equal(seen.length, 24); assert.equal(seen[23], '82g'); assert.equal(new Set(Object.values(r.s.keepers)).size, 8); assert.ok(LIE.gatekeepers[r.s.keepers[8]].last); for (let g = 1; g < 8; g++) assert.ok(LIE.gatekeepers[r.s.keepers[g]].gate <= g && !LIE.gatekeepers[r.s.keepers[g]].last);
  assert.ok(r.endless().ok); r.leave(); assert.equal(r.offer().gate, 9); assert.ok(r.offer().bet > 2 * LIE.bets[7]);
});
test('tables fill up with the heart, and the bet you were shown is the bet you get', () => {
  for (let heart = 1; heart <= 8; heart++) {
    const max = LIE.levelRules(heart).rivals; let most = 0, r = run({ heart, seed: 'fill' + heart });
    through(r, o => { const own = o.gatekeeper && chairs(o.gatekeeper); if (!own) most = Math.max(most, o.rivals.length); assert.ok(own || o.rivals.length <= max, `${heart}: ${o.rivals.length}`); if (o.gatekeeper) assert.equal(o.rivals[0].id, o.gatekeeper, 'the gatekeeper has the first chair'); else assert.equal(new Set(o.rivals.map(p => p.id)).size, o.rivals.length);
      const shown = r.betAt(o.gate, o.round) * (o.gatekeeper === 'weigher' ? 1.25 : 1); assert.ok(Math.abs(o.bet - shown) <= shown * 0.03 + 5, `${o.bet} ${shown}`); assert.equal(r.keeperAt(o.gate), o.gatekeeper || r.keeperAt(o.gate)); });
    assert.equal(most, max, 'heart ' + heart);
  }
  const small = through(run({ deck: 'pairs', heart: 8 }), o => assert.ok(o.gatekeeper || o.rivals.length <= 2, 'a small deck seats fewer people')); assert.notEqual(small.s.keepers[8], 'fortytwo');
});
test('bigger tables and harder hearts ask for more', () => { const bet = (heart, rules) => run({ heart, rules }).betAt(3, 0); assert.ok(bet(1, { rivals: 4, rivalsMin: 4 }) > 1.5 * bet(1)); assert.ok(bet(3) > bet(2) && bet(2) > bet(1)); const r = run(); assert.equal(Math.round(r.betAt(3, 1) / r.betAt(3, 0) * 100), 150); assert.equal(Math.round(r.betAt(3, 2) / r.betAt(3, 0) * 100), 200); });

test('saves: any moment, and the run goes on the same', () => {
  const play = r => { const t = r.table; for (let i = 0; i < 500 && t.s.phase !== 'over'; i++) { t.tick(80); const s = t.s; if (s.phase === 'turn' && s.turn === 0 && i % 9 === 0) for (const n of t.numbers()) { const c = t.claims()[0], list = t.openPlay() ? t.fits(0, c) : t.you.hand; if (t.play(list.slice(0, n).map(x => x.id), c).ok) break; } if (s.phase === 'window' && s.play.you && i % 11 === 0) { if (i % 4) t.pass(); else t.call(); } } return JSON.stringify(t.save()); };
  for (const deck of ['standard', 'glass', 'free', 'blindfold', 'shifting', 'confession']) {
    const a = run({ deck, seed: 'save', heart: 4 }); a.cheat({ joker: 'practiced_liar' }); a.cheat({ joker: 'apep' }); a.sit(); play(a);
    const b = Run.load(JSON.parse(JSON.stringify(a.save()))); assert.equal(b.s.phase, 'table'); assert.equal(b.game, LIE); assert.equal(play(a), play(b), deck); assert.strictEqual(b.table.s.jokers, b.s.jokers); if (a.table.s.phase !== 'over') { a.table.give({ score: 1e12 }); b.table.give({ score: 1e12 }); }
    assert.deepEqual(a.settle(), b.settle()); assert.deepEqual(a.shop(), b.shop()); if (a.s.phase === 'shop') { const c = Run.load(JSON.parse(JSON.stringify(a.save()))); a.leave(); c.leave(); assert.deepEqual(a.offer(), c.offer()); }
  }
});
test('the same seed gives the same run', () => { const a = run({ seed: 'SAME' }), b = run({ seed: 'SAME' }); assert.deepEqual(a.offer(), b.offer()); assert.deepEqual(a.sit().save(), b.sit().save()); assert.notDeepEqual(run({ seed: 'OTHER' }).sit().save().seats, a.table.save().seats); });

test('what a round pays', () => {
  const r = run(); r.s.gold = 11; r.sit().give({ score: 1e9 }); const s = r.settle(); assert.deepEqual(s.lines.map(l => [l.why, l.amount]), [['round', 3], ['interest', 2]]); assert.equal(s.why, 'bet'); assert.equal(r.s.phase, 'shop'); assert.equal(r.shop().won.length, 0, 'the cards are all yours in this game, so there are none to buy back');
  const lost = run(); lost.sit().finish(false, 'out'); const l = lost.settle(); assert.equal(l.won, false); assert.equal(lost.s.phase, 'lost'); assert.deepEqual(l.lines, []); assert.equal(lost.s.result.why, 'out');
});
test('cards that shatter are gone for good', () => { const r = run({ deck: 'glass' }), t = r.sit(), c = t.you.hand[0]; t.s.pile = [{ card: c, seat: 0, up: false }]; t.you.hand.shift(); t.shatter(c); t.give({ score: 1e9 }); r.settle(); assert.equal(r.s.cards.length, 51); assert.ok(!r.s.cards.some(x => x.id === c.id)); });

test('classic: the whole deck dealt out, no bet, first to empty their hand', () => {
  const r = run({ mode: 'classic', rules: { rivals: 4 } }), o = r.offer(); assert.equal(o.bet, 0); assert.equal(o.rivals.length, 4); assert.equal(o.gatekeeper, null); const t = r.sit(); assert.deepEqual(t.s.seats.map(p => p.hand.length), [10, 10, 10, 10, 10]); assert.equal(t.val('miss'), false, 'the plain game');
  const ends = {}; for (let k = 0; k < 40; k++) { const c = run({ mode: 'classic', seed: 'c' + k, rules: { rivals: 3 } }), out = playLie(c.sit(), { person: LIARS.plain, seed: k, style: 'empty' }); ends[out.why + (out.won ? '+' : '-')] = (ends[out.why + (out.won ? '+' : '-')] || 0) + 1; assert.ok(['empty', 'out', 'time'].includes(out.why)); const s = c.settle(); assert.equal(c.s.phase, out.won ? 'won' : 'lost'); assert.deepEqual(s.lines, []); } console.log('classic', JSON.stringify(ends));
  const few = run({ mode: 'classic', rules: { rivals: 2 } }), d = few.sit(); d.you.hand.length = 3; d.s.lap = d.s.rules.dawn - 1; d.newLap(); assert.deepEqual(d.s.result, { won: true, why: 'time' }, 'fewest cards at dawn'); const many = run({ mode: 'classic', rules: { rivals: 2 } }), m = many.sit(); m.rivals[0].hand.length = 2; m.s.lap = m.s.rules.dawn - 1; m.newLap(); assert.equal(m.s.result.won, false);
});
test('custom: any deck, any rules', () => { const r = run({ mode: 'custom', deck: 'suits', rules: { rivals: 5, rivalsMin: 5, turnClock: 7000, lies: 2, rivalOut: 'stay' } }); assert.equal(r.offer().rivals.length, 5); const t = r.sit(); assert.equal(t.view().due, 7000); assert.equal(t.view().lies, 2); assert.equal(t.rule().id, 'suit'); });

test('jokers and gods that could never work on a deck are not offered', () => {
  const offered = (deck, heart = 3) => { const r = market({ deck, heart }), out = new Set(); for (let i = 0; i < 1800; i++) out.add(r.make('joker').id); return out; }, gods = deck => { const r = market({ deck }), out = new Set(); for (let i = 0; i < 400; i++) out.add(r.make('god').id); return out; };
  const suits = offered('suits'); for (const id of ['court_gossip', 'close_enough', 'careful_count', 'whole_loaf', 'fish_story']) assert.ok(!suits.has(id), id); assert.ok(suits.has('stray_dog') && suits.has('twin_sisters')); const no = offered('nofaces'); for (const id of ['name_dropper', 'choir_of_frogs', 'bald_faced']) assert.ok(!no.has(id), id); const one = offered('singles'); for (const id of ['twin_sisters', 'whole_loaf', 'fish_story', 'one_voice', 'bold_painter', 'loose_count']) assert.ok(!one.has(id), id); assert.ok(!offered('loud').has('plain_speaker')); const oneFace = market(); oneFace.s.cards = oneFace.s.cards.filter(c => c.rank < 12); assert.ok(!LIE.jokerFits(oneFace, 'court_gossip'), 'only one face there'); assert.ok(offered('standard', 1).has('false_friend')); assert.ok(!offered('standard').has('apep'), 'legends only come from a curse');
  assert.ok(!gods('suits').has('g_whole') && !gods('singles').has('g_twin') && gods('standard').size === 15); assert.ok(!gods('pairs').has('g_proof'), 'there are never three');
  const r = market({ deck: 'singles' }); r.cheat({ joker: 'extra_finger' }); assert.ok(LIE.levelIds(r).includes('whopper'), 'three cards at once after all');
});

test('profile: Lie tracks its own unlocks, including boards and backs', () => {
  const p = Profile.load(null); assert.deepEqual(Object.keys(DECKS).filter(d => p.open('lie', 'decks', d)).sort(), ['eggbasket', 'pairs', 'standard']); const goal = p.goal('lie', 'decks', 'double'); assert.match(goal.text, /win.*run/i); assert.deepEqual([goal.have, goal.need, goal.done], [0, 1, false]);
  const win = (deck, heart) => { const r = run({ deck, heart, profile: p, seed: deck }); while (r.s.phase !== 'won') { r.sit(); r.table.finish(true, 'bet'); r.settle(); if (r.s.phase === 'shop') { news.push(...p.record(r)); r.leave(); } } news.push(...p.record(r)); return r; }, news = []; const r = win('eggbasket', 1);
  assert.ok(news.some(n => n.kind === 'decks' && n.id === 'double')); assert.ok(news.some(n => n.kind === 'boards' && n.id === 'malachite')); assert.ok(news.some(n => n.kind === 'jokers' && n.id === 'mimic_ibis')); assert.equal(p.mark('lie', 'eggbasket'), 1); assert.equal(p.s.lie.stats.rounds, 24); assert.equal(p.s.slap.runs, 0); assert.ok(!p.open('slap', 'decks', 'queens')); assert.ok(p.open('lie', 'boards', 'malachite')); assert.ok(!p.open('lie', 'backs', 'boat')); assert.deepEqual(p.record(r), []);
  const s = start({ game: 'slap', profile: p }); while (s.s.phase !== 'won') { s.sit(); s.table.finish(true, 'bet'); s.settle(); if (s.s.phase === 'shop') s.leave(); } p.record(s);
  assert.ok(!p.open('lie', 'backs', 'boat') && !p.open('slap', 'backs', 'boat'), 'one deck win in each game does not combine');
  win('double', 3);
  assert.ok(news.some(n => n.kind === 'backs' && n.id === 'boat'));
  assert.ok(p.open('lie', 'backs', 'boat') && !p.open('slap', 'backs', 'boat')); assert.equal(p.mark('lie', 'double'), 3); assert.equal(p.topHeart('lie', 'double'), 1); assert.equal(p.topHeart('lie', 'eggbasket'), 2); assert.equal(p.topHeart('slap', 'standard'), 2); assert.ok(p.open('lie', 'decks', 'cursed') && p.open('lie', 'jokers', 'medjed'));
});
test('every Lie goal can be measured, and a third of the better jokers start locked', () => {
  const p = Profile.load(null), stats = new Set(), best = new Set(), combos = new Set(); for (const kind of ['decks', 'jokers']) for (const id in LIE[kind]) { const d = LIE[kind][id]; assert.equal(!!d.goal, !!d.need, id); if (!d.goal) continue; const g = p.goal('lie', kind, id); assert.ok(g.text && g.need > 0 && g.have === 0 && !g.done, id); if (d.need.stat) stats.add(d.need.stat); if (d.need.best) best.add(d.need.best); if (d.need.combo) combos.add(d.need.combo); }
  const locked = p.locked('lie'), by = r => locked.filter(id => LIE.jokers[id].r === r).length, all = r => Object.values(LIE.jokers).filter(j => j.r === r).length; assert.equal(by('L'), all('L') - 1); assert.equal(by('C'), 0); assert.ok(Math.abs(by('U') / all('U') - 1 / 3) < 0.09 && Math.abs(by('R') / all('R') - 1 / 3) < 0.09, `${by('U')}/${all('U')} ${by('R')}/${all('R')}`);
  // everything a goal counts is something that really gets counted
  const q = Profile.load(null); for (let k = 0; k < 14; k++) for (const [person, style] of [['good', 'any'], ['good', 'truth'], ['plain', 'any'], ['good', 'lie']]) q.record(playLieRun({ deck: ['standard', 'eggbasket', 'singles', 'nofaces', 'faces', 'double'][k % 6], heart: 1 + (k % 5), seed: 'goal' + k, person: LIARS[person], style }));
  const s = q.s.lie, never = [...stats].filter(k => !s.stats[k]).concat([...best].filter(k => !s.best[k]), [...combos].filter(k => !s.combos[k])); console.log('goals nobody moved in 56 runs:', never.join(' ') || 'none'); assert.ok(never.every(k => ['cleanLastGate', 'honestRounds', 'outlasted', 'faceLies', 'heavyWins', 'emptied', 'cleanKeepers', 'singleRounds', 'plainRounds'].includes(k)), never.join());
  const feat = (stats, r = {}, o = {}) => { const g = run(o.run || {}); Object.assign(g.s, o.s || {}); g.sit(); Object.assign(g.table.s.stats, { plays: 5, truths: 3, lies: 2, faces: 1, most: 2, ...stats }); if (r.hand != null) g.table.you.hand.length = r.hand; if (o.keeper) g.s.offer.gatekeeper = g.table.s.keeper = o.keeper; g.table.finish(r.won !== false, r.why || 'bet'); g.settle(); return g.s.stats; };
  assert.equal(feat({ lies: 0 }).honestRounds, 1); assert.equal(feat({}).honestRounds, undefined); assert.equal(feat({ faces: 0 }).plainRounds, 1); assert.equal(feat({ most: 1 }).singleRounds, 1); assert.equal(feat({}, { why: 'empty', hand: 0 }).emptied, 1); assert.equal(feat({}, { won: false, why: 'out' }).outlasted, 1); assert.equal(feat({}, {}, { keeper: 'nosey' }).cleanKeepers, 1); assert.equal(feat({ caught: 1 }, {}, { keeper: 'nosey' }).cleanKeepers, undefined); assert.equal(feat({}, {}, { keeper: 'maat_boss', s: { gate: 8 } }).cleanLastGate, 1); assert.equal(feat({}, {}, { keeper: 'maat_boss', s: { gate: 8, caughtLast: 1 } }).cleanLastGate, undefined);
  const h = run(); h.sit(); h.table.addCards(Array(6).fill({ rank: 2, suit: 'S' })); h.table.finish(true, 'bet'); h.settle(); assert.equal(h.s.stats.heavyWins, 1);
});

test('bots play whole runs of Lie on every deck and heart without a hitch', () => {
  let n = 0; const p = Profile.load(null);
  for (const deck of Object.keys(DECKS)) for (const heart of [1, 4, 8]) { const r = playRun({ game: 'lie', deck, heart, seed: deck + heart, profile: p, person: LIARS.wild, wild: true }); assert.ok(['won', 'lost'].includes(r.s.phase)); p.record(r); const g = playLieRun({ deck, heart, seed: deck + heart, profile: p }); assert.ok(['won', 'lost'].includes(g.s.phase)); p.record(g); n += 2; }
  console.log(n, 'runs of Lie, profile:', p.s.lie.wins, 'won,', Object.keys(p.s.lie.found.joker).length, 'jokers found'); assert.equal(p.s.slap.runs, 0); void SLAP;
});
