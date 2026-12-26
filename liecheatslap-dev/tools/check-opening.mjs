// node tools/check-opening.mjs [seeds per deck] [difficulty] [seed prefix] [--json]
// Every deck plays the first gate of a normal eight-gate run, including
// built-in perks and practice. Never skip tables or take anything in a market.
// Reuse the regular public-information players from the full-run deck scan.
import assert from 'node:assert/strict';
import { GAMES, Run } from '../src/core/index.js';
import { currentCurve } from '../src/core/pressure.js';
import { PEOPLE, playSlap } from './bot.mjs';
import { LIARS, playLie, resetAppraisal } from './liebot.mjs';
import { regularDeal } from './advanced.mjs';

const args = process.argv.slice(2);
const [count = '12', level = '1', prefix = 'OPEN/'] = args.filter(a => a !== '--json');
const seeds = Number(count), heart = Number(level);
if (!Number.isSafeInteger(seeds) || seeds < 1 || !Number.isInteger(heart) || heart < 1 || heart > 8)
  throw Error('Expect a positive seed count and difficulty from 1 through 8.');

function opening(game, deck, seed) {
  if (game === 'lie') resetAppraisal();
  // A one-gate run would face a final boss instead of the ordinary Gate 1 boss.
  const run = Run.start({game, deck, heart, seed});
  const first = [];
  let cleared = 0, target;
  for (let round = 0; round < 3; round++) {
    const table = run.sit(), payouts = round === 0 ? first : [];
    // Read actual payouts, including any overshoot. A final sweep bonus
    // belongs to the whole table and must not inflate a single play.
    const watch = e => { if (e.type === 'score') payouts.push(e.total); };
    const options = {seed:seed+'/1/'+round, watch};
    if (game === 'slap') playSlap(table, {...options, person:PEOPLE.average});
    else if (game === 'lie') playLie(table, {...options, person:LIARS.good, style:'any'});
    else {
      while (table.s.phase !== 'over') assert(regularDeal(table, deck), 'Stuck deal on '+seed);
      for (const e of table.drain()) if (e.type === 'result' && e.outcome === 'win') payouts.push(e.points);
    }
    const result = run.settle();
    assert.equal(payouts.reduce((a,b) => a+b, 0) * (result.killMult || 1), result.score, seed);
    if (round === 0) target = result.bet;
    if (!result.won) break;
    cleared++;
    if (round < 2) assert(run.leave().ok);
  }
  assert.equal(run.s.stats.spent, 0);
  return {first, target, cleared};
}

const round1 = n => Math.round(n * 10) / 10;
const mean = xs => xs.length ? round1(xs.reduce((a,b) => a+b,0) / xs.length) : null;
function summary(runs) {
  const rate = test => round1(100 * runs.filter(test).length / runs.length);
  const wins = runs.filter(r => r.cleared >= 1);
  const plays = runs.flatMap(r => r.first);
  // Each run with a payout contributes once to the first-play percentiles.
  // Longer tables contribute more plays to the per-action mean.
  const first = runs.flatMap(r => r.first.slice(0,1)).sort((a,b) => a-b);
  const quantile = p => first[Math.ceil(first.length*p)-1] ?? null;
  return {
    runs:runs.length, openingTarget:mean(runs.map(r => r.target)),
    scoringPlays:plays.length, pointsPerPlay:mean(plays), firstPayoutMedian:quantile(.5), firstPayoutP90:quantile(.9),
    playsPerOpeningWin:mean(wins.map(r => r.first.length)),
    onePlayWinPct:rate(r => r.cleared && r.first.length === 1),
    table1Pct:rate(r => r.cleared >= 1), table2Pct:rate(r => r.cleared >= 2), gate1Pct:rate(r => r.cleared === 3)
  };
}

const report = {seeds, heart, prefix, curve:currentCurve, games:{}};
for (const [game, data] of Object.entries(GAMES)) {
  const all = [], decks = {};
  for (const deck of Object.keys(data.decks)) {
    const runs = Array.from({length:seeds}, (_,i) => opening(game, deck, prefix+game+'/'+deck+'/'+i));
    decks[deck] = summary(runs);
    for (const run of runs) all.push(run);
  }
  const overall = summary(all);
  report.games[game] = {overall, decks};
  if (!args.includes('--json')) {
    const list = Object.entries(decks).sort(([,a],[,b]) =>
      a.table1Pct-b.table1Pct || a.table2Pct-b.table2Pct || a.gate1Pct-b.gate1Pct);
    const show = entries => entries.map(([id,r]) => id+' '+[r.table1Pct,r.table2Pct,r.gate1Pct].join('/')).join(', ');
    console.log(game, overall);
    console.log('Lowest clear rates, cumulative % through tables 1/2/3', show(list.slice(0,3)));
    console.log('Highest clear rates, cumulative % through tables 1/2/3', show(list.slice(-3).reverse()));
  }
}
if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
