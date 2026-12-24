// Balance runs for Lie. node tools/liesim.mjs reads | runs | styles | hearts | decks | calls | pace | crowd | bosses | jokers | try | deckpace | trials [ids or all] [runs] [changes]
import { LIE } from '../src/core/index.js';
import { playLie, LIARS } from './liebot.mjs';
import { playLieRun } from './lierun.mjs';
import { TRIALS } from '../src/content/trials.js';
import { trialRun } from './bot.mjs';

const pct = x => (100 * x).toFixed(0).padStart(5);
const mean = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
const mid = (l, q = 0.5) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : 0; };
const guests = (gate, n, k) => { const list = Object.values(LIE.rivals).filter(p => p.gate <= gate); return Array.from({ length: n }, (_, i) => ({ id: list[(k * 7 + i * 3) % list.length].id })).filter((p, i, all) => all.findIndex(q => q.id === p.id) === i); };
// Time a person needs on top of what the bot takes: fiddling with cards, and watching the count
const HUMAN = 1000, COUNT = 1300;

// How often each read comes up and what it pays, with no jokers
function reads(deck = 'standard', heart = 1, person = 'good', n = 300, rivals = 1, dawn = 12) {
  const by = {}; let plays = 0, laps = 0, caught = 0, truths = 0, lies = 0, passedLies = 0, wrong = 0, total = 0; const ends = {}, scores = [], secs = [];
  for (let k = 0; k < n; k++) {
    const t = LIE.Table.start({ seed: 'rd' + k, deck, heart, bet: 1e12, rivals: guests(heart > 3 ? 4 : 1, rivals, k), rules: { rivals, dawn, race: false } }); let last = null, made = 0;
    const r = playLie(t, { person: LIARS[person], seed: k, watch: e => { if (e.type === 'score') { const key = e.reads.join('+'); const b = by[key] || (by[key] = { n: 0, sum: 0 }); b.n++; b.sum += e.total; made++; last = e; } } }); void last;
    plays += r.stats.plays; laps += r.laps; caught += r.stats.caught; truths += r.stats.truths; lies += r.stats.lies; passedLies += r.stats.liesPassed; wrong += r.stats.wrongCalls; total += r.score; ends[r.why] = (ends[r.why] || 0) + 1; scores.push(r.score); secs.push((r.ms + HUMAN * r.stats.plays + COUNT * made) / 1000);
  }
  console.log(`\n${deck}, heart ${heart}, ${rivals} rivals, ${person}: ${(laps / n).toFixed(1)} laps, ${mid(secs).toFixed(0)} s a round, score ${mid(scores).toFixed(0)} (${mid(scores, .1).toFixed(0)} to ${mid(scores, .9).toFixed(0)}), ${(total / plays).toFixed(0)} a turn. Ends ${JSON.stringify(ends)}`);
  console.log(`truths ${pct(truths / plays)}%, lies ${pct(lies / plays)}%, of the lies ${pct(caught / Math.max(1, lies))}% caught, wrong calls ${(wrong / n).toFixed(2)} a round`);
  for (const [k, b] of Object.entries(by).sort((a, z) => z[1].n - a[1].n)) console.log('  ' + k.padEnd(24) + (b.n / n).toFixed(2).padStart(6) + ' a round' + (b.sum / b.n).toFixed(0).padStart(8) + ' each' + pct(b.sum / total) + '% of all');
}

// Whole runs
function runs(heart = 1, deck = 'standard', person = 'good', n = 60, quiet = false, rules = {}, style = 'any') {
  const by = {}, ends = {}, times = []; let won = 0, tables = 0, empties = 0, bets = 0; const laps = [];
  for (let k = 0; k < n; k++) {
    let ms = 0;
    const run = playLieRun({ deck, heart, rules, seed: `lie${k}`, person: LIARS[person], style, onRound: ({ offer, t, r }) => {
      const key = offer.gate * 3 + offer.round - 3, b = by[key] || (by[key] = { pace: [], laps: [], secs: [], won: 0, n: 0, best: [], bet: [], empty: 0, caught: 0 }), st = t.s.stats;
      const sec = (t.s.real + HUMAN * st.plays + COUNT * (st.truthsPassed + st.liesPassed + st.catches + st.baits)) / 1000;
      b.n++; b.pace.push(r.score / (t.s.lap + 1)); b.laps.push(t.s.lap + 1); laps.push(t.s.lap + 1); b.secs.push(sec); b.won += r.won ? 1 : 0; b.best.push(st.best.playScore / r.bet); b.bet.push(r.bet); b.empty += r.why === 'empty' ? 1 : 0; b.caught += st.caught; ms += sec; tables++; empties += r.why === 'empty' ? 1 : 0; bets += r.why === 'bet' ? 1 : 0;
      if (!r.won) { const key = `${offer.gate}.${offer.round}${offer.gatekeeper ? ' (' + offer.gatekeeper + ')' : ''} ${r.why}`; ends[key] = (ends[key] || 0) + 1; }
    } });
    if (run.s.phase === 'won') { won++; times.push(ms / 60); }
  }
  if (!quiet) {
    console.log(`\nheart ${heart} ${deck} ${person}: ${won}/${n} runs won, a won run takes about ${mid(times).toFixed(0)} min (${mid(times, .1).toFixed(0)} to ${mid(times, .9).toFixed(0)}), hands emptied ${pct(empties / tables)}%`);
    console.log('table    bet     seen  won%  empty%  laps (mid, 90%)  secs   best / bet   score a lap (20%, mid, 80%)');
    for (const k in by) { const b = by[k]; console.log(`${Math.floor(k / 3) + 1}.${k % 3}`.padEnd(5) + String(mid(b.bet)).padStart(9) + String(b.n).padStart(7) + pct(b.won / b.n) + pct(b.empty / b.n) + mid(b.laps).toFixed(0).padStart(8) + mid(b.laps, .9).toFixed(0).padStart(6) + mid(b.secs).toFixed(0).padStart(9) + mid(b.best).toFixed(2).padStart(9) + '     ' + [.2, .5, .8].map(q => mid(b.pace, q).toFixed(0).padStart(8)).join('')); }
    console.log('lost at:', Object.entries(ends).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, v]) => `${k} x${v}`).join(', ') || 'nowhere');
  }
  const why = {}; for (const [k, v] of Object.entries(ends)) { const w = k.split(' ').pop(); why[w] = (why[w] || 0) + v; }
  return { won: won / n, min: mid(times), laps: mean(laps), empty: empties / tables, byBet: bets / Math.max(1, bets + empties), why };
}

const [cmd = 'runs', a, b, c, d, e] = process.argv.slice(2);
if (cmd === 'reads') reads(a || 'standard', +b || 1, c || 'good', +d || 300, +e || 1);
if (cmd === 'runs') for (const h of String(a || '1').split(',')) runs(+h, b || 'standard', c || 'good', +d || 60, false, {}, e || 'any');
if (cmd === 'styles') { console.log(`heart ${a || 1}, ${b || 'good'}: runs won, minutes, laps, hands emptied, lost by`); for (const style of ['any', 'truth', 'lie', 'catch', 'bait', 'empty']) { const r = runs(+a || 1, c || 'standard', b || 'good', +d || 60, true, e ? JSON.parse(e) : {}, style); console.log(style.padEnd(7), pct(r.won) + '%', r.min.toFixed(0).padStart(5), r.laps.toFixed(1).padStart(6), pct(r.empty) + '%', JSON.stringify(r.why)); } }
if (cmd === 'hearts') { console.log(`${a || 'standard'}: runs won, minutes of a won run, laps a round, of the rounds won: by the bet, by emptying the hand`); for (const person of String(b || 'plain,good,sharp').split(',')) for (const h of d ? d.split(',').map(Number) : [1, 2, 3, 4, 5, 6, 7, 8]) { const r = runs(h, a || 'standard', person, +c || 60, true); console.log(person.padEnd(7), h, pct(r.won) + '%', r.min.toFixed(0).padStart(5), r.laps.toFixed(1).padStart(6), (100 * r.byBet).toFixed(1).padStart(7) + '%', (100 - 100 * r.byBet).toFixed(1).padStart(6) + '%', JSON.stringify(r.why)); } }
if (cmd === 'decks') { const h = +a || 1, person = b || 'good', n = +c || 30, only = d ? d.split(',') : null; console.log(`heart ${h}, ${person}: runs won, minutes, laps a round, hands emptied, lost by`); for (const deck of only || Object.keys(LIE.decks)) { const r = runs(h, deck, person, n, true); console.log(deck.padEnd(16), pct(r.won) + '%', r.min.toFixed(0).padStart(5), r.laps.toFixed(1).padStart(6), pct(r.empty) + '%', JSON.stringify(r.why)); } }
export { runs, reads };

// How rivals treat your claims, by size and mood, and what your score is after so many laps. No jokers, no bet
function calls(heart = 1, rivals = 1, person = 'good', n = 300, deck = 'standard', gate = 1) {
  const by = {}, at = {}, marks = [3, 5, 7, 9, 12, 15], ends = {}; let laps = [], catches = 0, chances = 0, theirLies = 0, theirs = 0;
  for (let k = 0; k < n; k++) {
    const t = LIE.Table.start({ seed: 'c' + k, deck, heart, bet: 1e12, rivals: guests(gate, rivals, k), rules: { rivals } }); let seen = 1, step = 0;
    const r = playLie(t, { person: LIARS[person], seed: k, watch: (e, t) => {
      if (e.type === 'lap') { seen = e.lap; if (marks.includes(seen - 1)) (at[seen - 1] || (at[seen - 1] = [])).push(t.s.score); }
      if (seen > 15) return;
      if (e.type === 'claim' && e.seat === 0) { step = t.mood(); const p = t.s.play, b = `${Math.min(4, p.n)} ${step}`; const q = by[b] || (by[b] = { n: 0, called: 0, lies: 0 }); q.n++; q.called += p.caller ? 1 : 0; q.lies += p.lie ? 1 : 0; }
      if (e.type === 'claim' && e.seat) { theirs++; if (t.s.play && t.s.play.lie) theirLies++; }
      if (e.type === 'caught' && e.by === 0) catches++;
    } }); void chances; laps.push(r.laps); ends[r.why] = (ends[r.why] || 0) + 1;
  }
  console.log(`\nheart ${heart}, ${rivals} rivals, ${person}, ${deck}: ${mid(laps)} laps (${mid(laps, .1)} to ${mid(laps, .9)}), ends ${JSON.stringify(ends)}. Rivals lie ${pct(theirLies / theirs)}%, you catch ${pct(catches / theirLies)}% of it (first 15 laps)`);
  console.log('your claims called, by number of cards and the worst mood at the table (calm, wary, suspicious, certain)');
  for (const c of [1, 2, 3, 4]) console.log('  ' + c + ' cards ' + [0, 1, 2, 3].map(m => { const q = by[`${c} ${m}`]; return q ? `${pct(q.called / q.n)}% of ${String(q.n).padEnd(4)}` : ''.padStart(13); }).join('  '));
  console.log('  score after laps ' + marks.map(m => `${m}: ${mid(at[m] || []).toFixed(0)} (${mid(at[m] || [], .2).toFixed(0)}-${mid(at[m] || [], .8).toFixed(0)}, ${pct((at[m] || []).length / n).trim()}%)`).join('   '));
}
if (cmd === 'calls') calls(+a || 1, +b || 1, c || 'good', +d || 300, e || 'standard');

// What people score in a lap at every gate, if losing did not end the run. For setting the bets
if (cmd === 'pace') {
  console.log('score a lap, per gate, as if each table asked for the same (bet 1, 1.5 and 2 divided out)');
  for (const key of String(a || '1plain,1good').split(',')) { const h = +key[0], person = key.slice(1), by = {}, n = +b || 24, laps = {};
    for (let k = 0; k < n; k++) playLieRun({ heart: h, seed: 'pace' + k, person: LIARS[person], immortal: true, onRound: ({ offer, t, r }) => { (by[offer.gate] || (by[offer.gate] = [])).push(r.score / (t.s.lap + 1) / [1, 1.5, 2][offer.round]); (laps[offer.gate] || (laps[offer.gate] = [])).push(t.s.lap + 1); } });
    console.log(key.padEnd(8), Object.values(by).map(l => mid(l).toFixed(0).padStart(7)).join(''), '   laps', Object.values(laps).map(l => mid(l).toFixed(0).padStart(3)).join('')); }
}

// The same by number of rivals, on one heart's rules
if (cmd === 'crowd') for (let r = 1; r <= 6; r++) { const by = {}, laps = [], secs = [], n = +c || 12; for (let k = 0; k < n; k++) playLieRun({ heart: +a || 3, seed: 'crowd' + k, person: LIARS[b || 'good'], immortal: true, rules: { rivals: r, rivalsMin: r, race: false }, onRound: ({ offer, t, r: res }) => { (by[offer.gate] || (by[offer.gate] = [])).push(res.score / (t.s.lap + 1) / [1, 1.5, 2][offer.round]); laps.push(t.s.lap + 1); secs.push(t.s.real / 1000 / (t.s.lap + 1)); } }); console.log(r, 'rivals', Object.values(by).map(l => mid(l).toFixed(0).padStart(7)).join(''), '   laps', mean(laps).toFixed(1), ' table seconds a lap', mean(secs).toFixed(1)); }

// Every gatekeeper at the gate where they matter, with whatever people have built by then: rounds won, laps, and how
if (cmd === 'bosses') {
  const heart = +a || 1, person = b || 'good', n = +c || 24, rules = d ? JSON.parse(d) : {};
  console.log(`gatekeepers, heart ${heart}, ${person}: gate, tables won, laps (mid), score a lap against the usual, lost by`);
  for (const id of ['(anybody)', ...Object.keys(LIE.gatekeepers)]) {
    const last = id !== '(anybody)' && LIE.gatekeepers[id].last, gate = last ? 8 : 5; let won = 0, m = 0; const laps = [], pace = [], why = {};
    for (let k = 0; k < n; k++) playLieRun({ heart, seed: 'boss' + k, person: LIARS[person], immortal: true, gates: gate, rules, start: r => { if (id !== '(anybody)') r.s.keepers[gate] = id; }, onRound: ({ offer, t, r }) => {
      const at = id === '(anybody)' ? offer.gate === gate && offer.round === 1 : offer.gate === gate && offer.round === 2; if (!at) return; const real = t.s.result.really; m++; won += real ? 0 : 1; if (real) why[real] = (why[real] || 0) + 1; laps.push(t.s.lap + 1); pace.push(r.score / (t.s.lap + 1) / r.bet);
    } });
    console.log(id.padEnd(12), gate, pct(won / m) + '%', mid(laps).toFixed(0).padStart(4), (100 * mid(pace)).toFixed(1).padStart(7) + '% of the bet a lap', JSON.stringify(why));
  }
}

// What each joker does for somebody who owns it from the start and never sells it: how much more they score a lap, against the same runs without it
if (cmd === 'jokers') {
  const heart = +a || 3, n = +b || 10, rules = d ? JSON.parse(d) : {}, style = e || 'any', named = c && !c.includes('/') ? c.split(',') : null, [part, of] = named ? [1, 1] : (c || '1/1').split('/').map(Number), ids = named || Object.keys(LIE.jokers).filter((x, i) => i % of === part - 1);
  const go = joker => { const by = []; let laps = 0, m = 0, lost = 0; for (let k = 0; k < n; k++) playLieRun({ heart, style, seed: 'jk' + k, immortal: true, rules, keep: joker, start: r => { if (joker) r.cheat({ joker }); }, onRound: ({ offer, t, r }) => { const i = k * 24 + (offer.gate - 1) * 3 + offer.round; by[i] = Math.log(Math.max(1, r.score) / (t.s.lap + 1) / r.bet); laps += t.s.lap + 1; m++; lost += t.s.result.really ? 1 : 0; } }); return { by, laps: laps / m, lost: lost / m }; };
  const base = go(null), out = [];
  for (const id of ids) { const r = go(id), d = r.by.map((v, i) => (v == null || base.by[i] == null ? null : v - base.by[i])).filter(v => v != null); const early = r.by.map((v, i) => (i % 24 < 9 ? v - base.by[i] : null)).filter(v => v != null), late = r.by.map((v, i) => (i % 24 >= 15 ? v - base.by[i] : null)).filter(v => v != null); out.push({ id, all: Math.exp(mean(d)), early: Math.exp(mean(early)), late: Math.exp(mean(late)), laps: r.laps, lost: r.lost }); }
  console.log(`heart ${heart}, ${style}: baseline ${base.laps.toFixed(1)} laps, tables lost ${(100 * base.lost).toFixed(1)}%`);
  for (const o of out.sort((x, y) => y.all - x.all)) console.log(o.id.padEnd(20), LIE.jokers[o.id].r, 'x' + o.all.toFixed(2), ' gates 1-3 x' + o.early.toFixed(2), ' gates 6-8 x' + o.late.toFixed(2), ' laps ' + o.laps.toFixed(1), ' lost ' + (100 * o.lost).toFixed(1) + '%');
}

// Try numbers on a heart: node tools/liesim.mjs try '5 good 40 {"bets":2.2}' '5 good 40 {"bets":2.6,"raceCards":30}'
if (cmd === 'try') for (const x of process.argv.slice(3)) { const [h, person, n, ...rest] = x.split(' '), r = runs(+h, 'standard', person, +n, true, JSON.parse(rest.join(' ') || '{}')); console.log(x.padEnd(50), pct(r.won) + '%', r.min.toFixed(0).padStart(4) + ' min', r.laps.toFixed(1).padStart(5) + ' laps', pct(r.empty) + '% emptied', JSON.stringify(r.why)); }

// How much more or less people score on each deck than on Standard, whatever its bets are now
if (cmd === 'deckpace') {
  const heart = +a || 3, n = +b || 10, [part, of] = (c || '1/1').split('/').map(Number), go = deck => { const list = [], laps = []; let outs = 0; for (let k = 0; k < n; k++) playLieRun({ deck, heart, seed: 'dp' + k, immortal: true, onRound: ({ offer, t, r }) => { list.push(Math.log(Math.max(1, r.score) / (t.s.lap + 1) / (r.bet / (LIE.decks[deck].bets || 1)))); laps.push(t.s.lap + 1); outs += t.s.result.really === 'out' ? 1 : 0; } }); return { pace: mean(list), laps: mean(laps), outs: outs / list.length }; };
  const base = go('standard'); console.log(`heart ${heart}: standard ${base.laps.toFixed(1)} laps, rounds lost to a rival going out ${(100 * base.outs).toFixed(1)}%`);
  for (const deck of Object.keys(LIE.decks).filter((x, i) => i % of === part - 1)) { const r = go(deck); console.log(deck.padEnd(16), 'x' + Math.exp(r.pace - base.pace).toFixed(2), 'of the usual score a lap, bets now x' + (LIE.decks[deck].bets || 1), ' laps', r.laps.toFixed(1), ' lost to a rival going out', (100 * r.outs).toFixed(1) + '%'); }
}

// Every trial: how often the good and the plain person win, how long it takes, the longest round, and what ends the others.
// node tools/liesim.mjs trials three_lies 40 '{"rules":{"lies":4}}' tries other numbers on one of them
if (cmd === 'trials') {
  const n = +b || 40, change = c ? JSON.parse(c) : {}, list = TRIALS.lie.filter(t => !a || a === 'all' || a.split(',').includes(t.id));
  console.log('trial         person  won   min  laps (mean, most)  lost by');
  for (const t of list) for (const person of (d || 'good,plain').split(',')) {
    const trial = { ...t, ...change, rules: { ...t.rules, ...change.rules } }, mins = [], ends = {}, why = {}, laps = []; let won = 0;
    for (let k = 0; k < n; k++) {
      let ms = 0;
      const run = playLieRun({ ...trialRun(trial), seed: `trial${k}`, person: LIARS[person], onRound: ({ t, r, offer }) => { const st = t.s.stats; ms += t.s.real + HUMAN * st.plays + COUNT * (st.truthsPassed + st.liesPassed + st.catches + st.baits); laps.push(t.s.lap + 1); if (!r.won) { const g = `${offer.gate}.${offer.round}`; ends[g] = (ends[g] || 0) + 1; why[r.why] = (why[r.why] || 0) + 1; } } });
      if (run.s.phase === 'won') { won++; mins.push(ms / 60000); }
    }
    console.log(t.id.padEnd(13), person.padEnd(6), pct(won / n).trim().padStart(3) + '%', mid(mins).toFixed(0).padStart(4), mean(laps).toFixed(1).padStart(6), String(Math.max(...laps)).padStart(4), '  ', JSON.stringify(why), Object.entries(ends).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => `${k} x${v}`).join(', '));
  }
}
