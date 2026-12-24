// Balance runs for Slap. node tools/sim.mjs rates | rounds | runs [heart] [deck] [person] | decks | values | habits | trials [ids or all] [runs] [changes]
import { SLAP } from '../src/core/index.js';
import { TRIALS } from '../src/content/trials.js';
import { playSlap, playRun, trialRun, PEOPLE } from './bot.mjs';
import { valueOf } from '../src/core/slap/combos.js';

const pct = x => (100 * x).toFixed(1).padStart(6);
const mean = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
const mid = (l, q = 0.5) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : 0; };
const ALL = [...SLAP.startCombos, ...SLAP.extraCombos];

// How often each combo turns up, per card dealt, on every deck
function rates(decks = Object.keys(SLAP.decks), n = 60) {
  const cols = ['double', 'sandwich', 'ten', 'topbottom', 'marriage', 'sixnine', 'run', 'climb', 'fall', 'magic', 'joker', 'triple', 'four', 'flush', 'mirror', 'fifteen', 'twentyone'];
  console.log('Combos per 100 cards dealt (everything learned), any at all, challenges won per 100 cards, cards per pile');
  console.log('deck'.padEnd(13) + cols.map(c => c.slice(0, 6).padStart(7)).join('') + '    any   start  chall  pile');
  for (const deck of decks) {
    const by = {}; let cards = 0, any = 0, start = 0, chall = 0, piles = 0, taken = 0;
    for (let k = 0; k < n; k++) {
      const t = SLAP.Table.start({ seed: deck + k, deck, heart: 1, gate: 3, bet: 1e15, known: ALL, rivals: [{ id: 'merit', cards: 40 }, { id: 'nefer', cards: 40 }] });
      t.s.rules.restless = 0;
      playSlap(t, { seed: k, watch: e => {
        if (e.type === 'land') { cards++; if (e.combos.length) any++; if (e.combos.some(c => SLAP.startCombos.includes(c.id) || ['climb', 'fall', 'magic', 'joker'].includes(c.id))) start++; for (const c of e.combos) by[c.id] = (by[c.id] || 0) + 1; }
        if (e.type === 'win') { piles++; taken += e.cards.length; if (e.how !== 'slap') chall++; }
      } });
    }
    console.log(deck.padEnd(13) + cols.map(c => (by[c] ? (100 * by[c] / cards).toFixed(2) : '').padStart(7)).join('') + pct(any / cards) + pct(start / cards) + pct(chall / cards) + (taken / piles).toFixed(1).padStart(6));
  }
}

// One round at a time: how long, who wins, what a pile is worth, without any jokers
function rounds(decks = Object.keys(SLAP.decks), heart = 1, person = 'average', n = 40, gate = 1) {
  console.log(`Rounds with no jokers: heart ${heart}, gate ${gate}, ${person} player, second table of the gate`);
  console.log('deck'.padEnd(13) + '  won%  sweep%  cards  secs  piles/min  score/pile  score/100 cards');
  for (const deck of decks) {
    const r = [];
    for (let k = 0; k < n; k++) {
      const run = SLAP.newRun ? SLAP.newRun() : null; void run;
      const t = SLAP.Table.start({ seed: deck + k, deck, heart, gate, bet: SLAP.bets[gate - 1] * 1.5, rivals: [{ id: 'merit', cards: 13 + 3 * gate }] });
      r.push({ ...playSlap(t, { person: PEOPLE[person], seed: k }), dealt: t.s.dealt });
    }
    const secs = r.map(x => x.ms / 1000), score = r.reduce((a, x) => a + x.score, 0), piles = r.reduce((a, x) => a + x.stats.piles, 0), cards = r.reduce((a, x) => a + x.dealt, 0);
    console.log(deck.padEnd(13) + pct(mean(r.map(x => (x.won ? 1 : 0)))) + pct(mean(r.map(x => (x.why === 'sweep' ? 1 : 0)))) + mean(r.map(x => x.dealt)).toFixed(0).padStart(7) + mean(secs).toFixed(0).padStart(6) + (60 * piles / secs.reduce((a, b) => a + b, 0)).toFixed(1).padStart(11) + (score / piles).toFixed(0).padStart(12) + (100 * score / cards).toFixed(0).padStart(14));
  }
}

// Whole runs, with shopping
function runs(heart = 1, deck = 'standard', person = 'average', n = 60) {
  const by = {}, ends = {}, times = []; let won = 0, sweeps = 0, tables = 0;
  for (let k = 0; k < n; k++) {
    let ms = 0;
    const run = playRun({ deck, heart, seed: `sim${k}`, person: PEOPLE[person], onRound: ({ offer, t, r }) => {
      const key = offer.gate * 3 + offer.round - 3, b = by[key] || (by[key] = { cards: [], secs: [], won: 0, n: 0, ratio: [], best: [], bet: [], sweep: 0 });
      b.n++; b.cards.push(t.s.dealt); b.secs.push(t.s.real / 1000); b.won += r.won ? 1 : 0; b.ratio.push(r.score / r.bet); b.best.push(t.s.stats.best.pileScore); b.bet.push(r.bet); b.sweep += r.why === 'sweep' ? 1 : 0;
      ms += t.s.real; tables++; sweeps += r.why === 'sweep' ? 1 : 0;
      if (!r.won) ends[`${offer.gate}.${offer.round} ${r.why}`] = (ends[`${offer.gate}.${offer.round} ${r.why}`] || 0) + 1;
    } });
    if (run.s.phase === 'won') { won++; times.push(ms / 60000); }
  }
  console.log(`\nheart ${heart} ${deck} ${person}: ${won}/${n} runs won, table time of a won run ${mid(times).toFixed(1)} min (${mid(times, 0.1).toFixed(1)} to ${mid(times, 0.9).toFixed(1)}), sweeps ${pct(sweeps / tables)}%`);
  console.log('table    bet     seen  won%  sweep%  cards  secs (mid, 90%)   best pile / bet');
  for (const k in by) { const b = by[k]; console.log(`${Math.floor(k / 3) + 1}.${k % 3}`.padEnd(5) + String(mid(b.bet)).padStart(9) + String(b.n).padStart(7) + pct(b.won / b.n) + pct(b.sweep / b.n) + mid(b.cards).toFixed(0).padStart(7) + mid(b.secs).toFixed(0).padStart(6) + mid(b.secs, 0.9).toFixed(0).padStart(6) + mid(b.best.map((x, i) => x / b.bet[i])).toFixed(2).padStart(12)); }
  console.log('lost at:', Object.entries(ends).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${k} x${v}`).join(', ') || 'nowhere');
}

const [cmd = 'rates', a, b, c, d] = process.argv.slice(2);
if (cmd === 'rates') rates(a ? a.split(',') : undefined, +b || 60);
if (cmd === 'rounds') rounds(a && a !== 'all' ? a.split(',') : undefined, +b || 1, c || 'average', 40, +d || 1);
if (cmd === 'runs') for (const h of String(a || '1').split(',')) runs(+h, b || 'standard', c || 'average', +d || 60);
if (cmd === 'values') for (const id of Object.keys(SLAP.combos)) { const v = valueOf({ id }, 1); console.log(id.padEnd(11), v.chips, 'x', v.mult); }
// One line per deck: how whole runs go
if (cmd === 'decks') {
  const heart = +a || 1, person = b || 'average', n = +c || 24;
  console.log(`Whole runs, heart ${heart}, ${person}: deck, runs won, table minutes of a won run, cards per table, where the rest ended`);
  for (const deck of Object.keys(SLAP.decks)) {
    let won = 0; const mins = [], cards = [], ends = {};
    for (let k = 0; k < n; k++) {
      let ms = 0; const run = playRun({ deck, heart, seed: `d${k}`, person: PEOPLE[person], onRound: ({ t, r, offer }) => { ms += t.s.real; cards.push(t.s.dealt); if (!r.won) ends[offer.gate + ' ' + r.why] = (ends[offer.gate + ' ' + r.why] || 0) + 1; } });
      if (run.s.phase === 'won') { won++; mins.push(ms / 60000); }
    }
    console.log(deck.padEnd(13), pct(won / n) + '%', mid(mins).toFixed(0).padStart(5), mean(cards).toFixed(0).padStart(6), '  ', Object.entries(ends).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k, v]) => `gate ${k} x${v}`).join(', '));
  }
}

// Every trial: how often the good and the plain person win, how long it takes, the longest round, and what ends the others.
// node tools/sim.mjs trials fifteen 40 '{"rules":{"slaps":18}}' tries other numbers on one of them
if (cmd === 'trials') {
  const n = +b || 40, change = c ? JSON.parse(c) : {}, list = TRIALS.slap.filter(t => !a || a === 'all' || a.split(',').includes(t.id));
  console.log('trial        person   won   min  most cards a round   lost at');
  for (const t of list) for (const person of (d || 'average,slow').split(',')) {
    const trial = { ...t, ...change, rules: { ...t.rules, ...change.rules } }, mins = [], ends = {}, why = {}; let won = 0, most = 0;
    for (let k = 0; k < n; k++) {
      let ms = 0;
      const run = playRun({ ...trialRun(trial), seed: `trial${k}`, person: PEOPLE[person], onRound: ({ t, r, offer }) => { ms += t.s.real; most = Math.max(most, t.s.dealt); if (!r.won) { const g = `${offer.gate}.${offer.round}`; ends[g] = (ends[g] || 0) + 1; why[r.why] = (why[r.why] || 0) + 1; } } });
      if (run.s.phase === 'won') { won++; mins.push(ms / 60000); }
    }
    console.log(t.id.padEnd(12), person.padEnd(8), pct(won / n).trim().padStart(4) + '%', mid(mins).toFixed(0).padStart(4), String(most).padStart(6), '  ', JSON.stringify(why), Object.entries(ends).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => `${k} x${v}`).join(', '));
  }
}

// How often rivals slap wrong and fake, per 100 cards dealt at the table, over whole runs on every heart, and with both dials at three times
if (cmd === 'habits') {
  const n = +a || 8, hearts = b ? b.split(',').map(Number) : [1, 2, 3, 4, 5, 6, 7, 8];
  console.log('heart  dials  rivals  wrong slaps per 100 cards (one every)  fakes per 100 (one every)  runs won');
  for (const heart of hearts) for (const dial of [1, 3]) {
    const base = SLAP.levelRules(heart), rules = dial === 1 ? {} : { slips: base.slips * dial, bluffs: base.bluffs * dial }; let cards = 0, wrong = 0, fakes = 0, seats = 0, tables = 0, won = 0;
    for (let k = 0; k < n; k++) {
      const run = playRun({ heart, rules, seed: `habit${k}`, person: PEOPLE[c || 'average'], onRound: ({ t }) => { cards += t.s.dealt; seats += t.s.seats.length - 1; tables++; }, watch: e => { if (e.type === 'wrong' && e.seat) wrong++; if (e.type === 'bluff' && e.seat) fakes++; } });
      if (run.s.phase === 'won') won++;
    }
    console.log(String(heart).padEnd(7), 'x' + dial, (seats / tables).toFixed(1).padStart(8), (100 * wrong / cards).toFixed(2).padStart(12), ('(' + (cards / Math.max(1, wrong)).toFixed(0) + ')').padStart(8), (100 * fakes / cards).toFixed(2).padStart(18), ('(' + (cards / Math.max(1, fakes)).toFixed(0) + ')').padStart(8), `   ${won}/${n}`);
  }
}
