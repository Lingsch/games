// node tools/advanced.mjs [seeds] [curve] [decks] [games] [level] [seed prefix]
// To compare identical starting conditions, run once with 25, once with current.
// Starter uses fresh unlocks every run. Explicit deck IDs and all use open pools.
// JSONL: game, deck, level, cohort, seed, win, gate, zero-based table, reason,
// final jokers, total spent. The cohort groups results by deck.
import { pathToFileURL } from 'node:url';
import { GAMES, Profile, Run } from '../src/core/index.js';
import { currentCurve } from '../src/core/pressure.js';
import { playRun, PEOPLE } from './bot.mjs';
import { playLie, LIARS, resetAppraisal } from './liebot.mjs';
import { farmShop } from './advanced-lie.mjs';
import { act } from './cheatbot.mjs';
import { frontierShop, playDeal } from './advanced-cheat.mjs';

const slapShopper = {
  priority: {
    rowers_drum:15, rising_nile:13, gold_weigher:11, unfinished_pyramid:14,
    nut:15, khonsu:13, ptah:14, black_land:9, red_land:9, full_storehouse:9,
    first_memory:8, your_own_shadow:9, mud_brick:6, quick_sparrow:6, grain_basket:7,
    rope_maker:8, falcons_eye:7, paired_oars:6, crowded_table:5, royal_granary:8,
    night_lamp:7, market_scales:9, royal_tally:7, thoth:9, cheap_wine:7,
    first_stone:5, jackal_pup:5, grave_digger:8, ripe_fig:7, flood_priest:5, paved_court:7
  },
  multipliers: new Set(['market_scales','night_lamp','ptah','khonsu']),
  pass: (run, value) => run.s.jokers.length >= 2 && value < 3,
  reserve: 15
};

// Never stand on 12 against a low dealer in a shoe with no high cards.
// Use the same public swap rule as the regular bot for the other decisions.
export function regularDeal(t,deck) {
  if (t.s.phase === 'play' && ['colt','penny','hardscrabble'].includes(deck)) {
    const v=t.view();
    if (v.canHit && v.total < 18 && !(v.canSwap && v.heat + v.cost < v.maxHeat && v.preview.some(n=>n>=19&&n<=21))) return t.hit();
  }
  return act(t,'smart');
}

export function simulate(opts) {
  const { game, seed, profile, deck } = opts;
  if (game === 'slap') return playRun({...opts, person:opts.regular?PEOPLE.average:PEOPLE.sharp, shopper:slapShopper});
  if (game === 'lie') resetAppraisal();
  const run = Run.start(opts);
  opts.start?.(run);
  const s = run.s;
  while (s.phase === 'offer') {
    const table = run.sit();
    if (game === 'lie') {
      playLie(table, {person:opts.regular?LIARS.good:LIARS.sharp, style:'any', seed:seed+'/'+s.gate+'/'+s.round});
    } else {
      while (table.s.phase !== 'over') {
        if (!(opts.regular ? regularDeal(table,deck) : playDeal(table,deck))) throw Error('No legal action in Cheat on '+seed);
      }
    }
    run.settle();
    profile?.record(run);
    if (s.phase === 'shop') {
      if (game === 'lie') farmShop(run);
      else frontierShop(run);
    }
  }
  return run;
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const [n='70',version='current',set='starter',modes='lie,cheat,slap',level='1',prefix='PRAIRIE26/'] = process.argv.slice(2);
  const curve = version === 'current' ? currentCurve : Number(version), heart = Number(level);
  if (![25,26,261,280,currentCurve].includes(curve) || !Number.isInteger(heart) || heart < 1 || heart > 8 ||
      !Number.isSafeInteger(+n) || +n < 1) throw Error('Use a positive seed count, curve 25, 26, 261, 280 or current, and level 1 to 8.');
  const starter = Profile.load();
  const cases = modes.split(',').flatMap(game => {
    if (!Object.hasOwn(GAMES,game)) throw Error('Unknown game '+game);
    const all = Object.keys(GAMES[game].decks);
    const decks = set === 'starter' ? all.filter(id => starter.open(game,'decks',id))
      : set === 'all' ? all : set.split(',');
    return decks.map(deck => {
      if (!all.includes(deck)) throw Error('Unknown '+game+' deck '+deck);
      return {game,deck};
    });
  });

  for (let i=0; i<+n; i++) for (const {game,deck} of cases) {
    const seed = prefix+i;
    const profile = set === 'starter' ? Profile.load() : null;
    const {s} = simulate({deck,heart,seed,game,profile,curve});
    if (!['won','lost'].includes(s.phase)) throw Error('Incomplete '+game+' run on '+seed);
    console.log(JSON.stringify([game,deck,heart,deck,seed,Number(s.phase==='won'),s.gate,s.round,
      s.result.why,s.jokers.map(j=>j.id),s.stats.spent]));
  }
}
