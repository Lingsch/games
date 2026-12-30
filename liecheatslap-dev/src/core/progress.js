// Keep the reset boundary identical to the game's save slots. Settings and
// other games on this site never belong to a reset.
import { GAMES, Profile, Run } from './index.js';
import { TRIALS } from '../content/trials.js';
import { BOARDS, BACKS } from '../content/shared.js';

const modes = ['lie','cheat','slap'];
const slots = g => ['run.'+g, 'run.'+g+'.custom', 'run.'+g+'.trial'];
export const progressKeys = ['profile', 'seen', 'trials', ...modes.flatMap(slots)];

export function resetProgress(store, profile, scope) {
  if (scope !== 'all' && !modes.includes(scope)) throw new Error('Unknown game');
  const all = scope === 'all', games = all ? modes : [scope];
  const clean = Profile.load(null).save(), next = all ? clean : profile.save();
  const trials = all ? {} : {...store.get('trials', {})};
  const seen = all ? [] : store.get('seen', []).filter(k => !k.startsWith(scope+'.'));
  const changes = new Map();
  for (const g of games) {
    next[g] = clean[g];
    delete trials[g];
    for (const k of [...slots(g), 'deck.'+g, 'heart.'+g, 'custom.'+g]) changes.set(k, undefined);
  }
  // A present, fresh profile also tells sync this is an intentional reset.
  changes.set('seen',seen);
  changes.set('trials',trials);
  changes.set('profile',next);
  if (all) changes.set('mode','slap');
  const previous = [...changes.keys()].map(k => [k, store.get(k)]);
  for (const [key,value] of changes) {
    if (!store.set(key,value)) {
      for (const [k,v] of previous) store.set(k,v);
      return null;
    }
  }
  return Profile.load(next);
}

export function beginRun(options) {
  if (options.mode !== 'trial') return Run.start(options);
  const trial = TRIALS[options.game].find(t => t.id === options.trial);
  if (!trial) throw new Error('Unknown trial');
  const {deck,heart,gold,gates,rules} = trial;
  const run = Run.start({...options,deck,heart,gold,gates,rules});
  run.s.trial = trial.id;
  for (const id of trial.jokers) run.addJoker(id);
  run.collect();
  return run;
}

export function restartRun(run, profile) {
  const {game,mode,trial,deck,heart,seed,shared,gates,rules} = run.s;
  return beginRun({game,mode,trial,deck,heart,seed,profile,shared,curve:run.s.curve ?? 25,
    mistakeLimit:rules?.mistakeLimit ?? 0, cheatVersion:rules?.cheatVersion ?? 0,
    ...(mode === 'custom' ? {gates,rules} : {})});
}

// Count only entries still present in this build. A retired deck or trial
// must never inflate a player's record.
export function completion(profile, game, trials = {}) {
  const G = GAMES[game], decks = Object.keys(G.decks);
  const won = decks.reduce((n,id) => n+G.hearts.filter((_,i)=>profile.beaten(game,id,i+1)).length,0);
  const count = (list, fn) => [list.filter(fn).length, list.length];
  const items = {jokers:'joker', gods:'god', spells:'spell', curses:'curse',
    amulets:'amulet', rivals:'rival', gatekeepers:'gatekeeper'};
  const found = Object.entries(items).flatMap(([key,kind]) =>
    Object.keys(G[key]).map(id => profile.found(game,kind,id)));
  return {
    checks:[won,decks.length*G.hearts.length],
    mastered:count(decks,id=>G.hearts.every((_,i)=>profile.beaten(game,id,i+1))),
    trials:count(TRIALS[game], t=>!!trials[game]?.[t.id]),
    collection:count(found, Boolean),
    legends:count(Object.values(G.jokers).filter(j=>j.r==='L'),j=>profile.found(game,'joker',j.id)),
    boards:count(BOARDS,b=>profile.open(game,'boards',b.id)),
    backs:count(BACKS,b=>profile.open(game,'backs',b.id)),
  };
}
