// What outlives a run: unlocks, marks, records, the collection. One profile holds two independent games.
//
// A goal's need is one of:
//   { stat: 'knockouts', n: 50 }          added up over every run
//   { combo: 'double', n: 60 }            uses of a combo (or a list of them)
//   { best: 'pileCards', n: 30 }          the best ever in one go
//   { runBest: 'challenges', n: 40 }      the most in a single run
//   { wins: 1 }  { decks: 5 }             runs won, different decks won with
//   { winDeck: 'jacks' } { winDecks: [] } won with these decks
//   { winHeart: 4 }                       won on this heart or a harder one
//   { found: 40 }                         different jokers owned
import { GAME_LIST } from './run.js';
import { BOARDS, BACKS } from '../content/shared.js';

const LOOK_GOALS = {
  boards: {
    ochre: { stat: 'rounds', n: 10 }, lapis: { wins: 1 }, malachite: { combo: 'sandwich', n: 40 }, papyrus: { found: 40 },
    river: { best: 'gate', n: 5 }, granite: { winHeart: 4 }, carnelian: { best: 'score', n: 50000 }, stars: { decks: 6 }, temple: { winHeart: 6 }, goldleaf: { winHeart: 8 },
  },
  backs: {
    reeds: { stat: 'rounds', n: 5 }, waves: { stat: 'rounds', n: 15 }, feathers: { stat: 'rounds', n: 30 }, night: { stat: 'rounds', n: 60 },
    pyramids: { best: 'gate', n: 4 }, sun: { best: 'gate', n: 6 }, moon: { best: 'gate', n: 8 }, cobra: { wins: 1 },
    jackal: { stat: 'keepers', n: 10 }, cat: { stat: 'keepers', n: 25 }, bees: { best: 'gold', n: 50 },
    falcon: { winHeart: 2 }, ankh: { winHeart: 3 }, djed: { winHeart: 4 }, crocodile: { winHeart: 5 }, lioness: { winHeart: 6 }, serpent: { winHeart: 7 }, gold: { winHeart: 8 },
    ibis: { found: 80 }, boat: { decks: 2 }, flames: { best: 'score', n: 100000 },
  },
};

// The artwork shares palette slots. Each game earns and equips its own set.
const FARM_GOALS = {
  boards: {
    ochre: [{ stat: 'truthsPassed', n: 12 }, 'Tell 12 truths that pass'],
    lapis: [{ stat: 'baits', n: 15 }, 'Make 15 Baits'],
    malachite: [{ wins: 1 }, 'Win a run of Lie'],
    papyrus: [{ combo: 'web', n: 10 }, 'Make 10 Webs of Lies'],
    river: [{ stat: 'emptied', n: 8 }, 'Empty your hand to win 8 rounds'],
    carnelian: [{ combo: 'proof', n: 5 }, 'Make 5 Proofs'],
    stars: [{ decks: 6 }, 'Win with 6 farm decks'],
  },
  backs: {
    reeds: [{ stat: 'liesPassed', n: 8 }, 'Get away with 8 lies'],
    waves: [{ stat: 'catches', n: 15 }, 'Catch 15 lies'],
    feathers: [{ combo: 'half', n: 20 }, 'Play 20 Half-Truths'],
    jackal: [{ stat: 'cleanKeepers', n: 10 }, 'Beat 10 gatekeepers without getting caught'],
    cat: [{ stat: 'fourPassed', n: 12 }, 'Get away with 4 cards at once 12 times'],
    flames: [{ combo: 'whopper', n: 40 }, 'Play 40 Whoppers'],
  },
};
const looks = () => ({ boards: {}, backs: {}, board: 'limestone', back: 'lotus' });
function credit(g, deck, heart) {
  if (!Number.isInteger(heart) || heart < 1 || heart > 8) return;
  const list = g.clears[deck] ||= [];
  if (!list.includes(heart)) list.push(heart);
}

const copy = o => JSON.parse(JSON.stringify(o));
const fresh = () => ({ runs: 0, wins: 0, losses: 0, stats: {}, combos: {}, best: {}, runBest: {}, marks: {}, clears: {}, looks: looks(), jokerMarks: {}, found: {}, open: { decks: {}, jokers: {} }, history: [] });
const sum = (list, f) => list.reduce((n, x) => n + f(x), 0);
const most = (list, f) => list.reduce((n, x) => Math.max(n, f(x)), 0);

export class Profile {
  constructor(state) { this.s = state; }

  static load(obj) {
    const s = obj ? copy(obj) : {};
    s.v = 2;
    for (const id of Object.keys(GAME_LIST)) {
      const base = fresh(), have = s[id] || {};
      s[id] = { ...base, ...have, open: { ...base.open, ...(have.open || {}) } };
      const g = s[id];
      // Older saves stored only the best win and the last twenty results.
      // Never fill in unplayed levels or transfer wins from retired decks.
      if (!have.clears) {
        for (const [deck, heart] of Object.entries(g.marks)) {
          if (GAME_LIST[id].decks[deck]) credit(g, deck, heart);
          else delete g.marks[deck];
        }
        for (const r of g.history) if (r.won && GAME_LIST[id].decks[r.deck]) credit(g, r.deck, r.heart);
      }
      if (!have.looks && id === 'slap' && s.shared) g.looks = { ...looks(), ...s.shared };
    }
    delete s.shared;
    return new Profile(s);
  }
  save() { return copy(this.s); }

  need(game, kind, id) {
    if (kind === 'boards' || kind === 'backs') {
      if (game==='cheat' && kind==='boards' && id==='malachite') return {stat:'swaps', n:30};
      if (game==='cheat' && kind==='backs' && id==='ibis') return {found:30};
      if (game === 'lie' && FARM_GOALS[kind][id]) return FARM_GOALS[kind][id][0];
      return LOOK_GOALS[kind][id] || null;
    }
    const def = GAME_LIST[game][kind][id];
    return def ? def.need || null : null;
  }
  words(game, kind, id) {
    if (game==='cheat' && LOOK_GOALS[kind]) {
      if (id==='malachite') return 'Make 30 sleeve swaps';
      if (id==='ibis') return 'Collect 30 different jokers';
      const n = LOOK_GOALS[kind][id]?.winHeart;
      if (n) return 'Win on ' + GAME_LIST.cheat.hearts[n-1].name + (n===8 ? '' : ' or harder');
    }
    if (game === 'lie' && FARM_GOALS[kind]) {
      const goal = FARM_GOALS[kind][id];
      if (goal) return goal[1];
      const n = LOOK_GOALS[kind][id]?.winHeart;
      if (n) return 'Win a run on ' + GAME_LIST.lie.hearts[n - 1].name + (n === 8 ? '' : ' or harder');
    }
    if (kind === 'boards') return (BOARDS.find(x => x.id === id) || {}).goal || null;
    if (kind === 'backs') return (BACKS.find(x => x.id === id) || {}).goal || null;
    return (GAME_LIST[game][kind][id] || {}).goal || null;
  }

  // How far along a need is, against one game's numbers or both together
  progress(need, games) {
    const list = games.map(g => this.s[g]);
    const wonDecks = g => Object.keys(g.marks).filter(d => g.marks[d] > 0);
    if (need.stat) return { have: sum(list, g => g.stats[need.stat] || 0), need: need.n };
    if (need.combo) return { have: sum(list, g => sum([].concat(need.combo), c => g.combos[c] || 0)), need: need.n };
    if (need.best) return { have: most(list, g => g.best[need.best] || 0), need: need.n };
    if (need.runBest) return { have: most(list, g => g.runBest[need.runBest] || 0), need: need.n };
    if (need.wins) return { have: sum(list, g => g.wins), need: need.wins };
    if (need.decks) return { have: sum(list, g => wonDecks(g).length), need: need.decks };
    if (need.found) return { have: sum(list, g => Object.keys((g.found && g.found.joker) || {}).length), need: need.found };
    if (need.winDeck) return { have: list.some(g => g.marks[need.winDeck]) ? 1 : 0, need: 1 };
    if (need.winDecks) return { have: need.winDecks.filter(d => list.some(g => g.marks[d])).length, need: need.winDecks.length };
    if (need.winHeart) return { have: list.some(g => Object.values(g.marks).some(h => h >= need.winHeart)) ? 1 : 0, need: 1 };
    return { have: 0, need: 1 };
  }

  // { text, have, need, done } for anything that has to be earned, null if it never was locked
  goal(game, kind, id) {
    const need = this.need(game, kind, id);
    if (!need) return null;
    const p = this.progress(need, [game]);
    return { text: this.words(game, kind, id), have: Math.min(p.have, p.need), need: p.need, done: this.open(game, kind, id) || p.have >= p.need };
  }

  open(game, kind, id) {
    if (!this.need(game, kind, id)) return true;
    if (kind === 'boards' || kind === 'backs') return !!this.s[game].looks[kind][id];
    return !!this.s[game].open[kind][id];
  }
  locked(game) { return Object.keys(GAME_LIST[game].jokers).filter(id => !this.open(game, 'jokers', id)); }
  mark(game, deck) { return this.s[game].marks[deck] || 0; }
  beaten(game, deck, heart) { return !!this.s[game].clears[deck]?.includes(heart); }
  cleared(game, deck) { return this.s[game].clears[deck]?.length || 0; }
  topHeart(game, deck) {
    const max = GAME_LIST[game].hearts.length;
    let n = 1;
    while (n < max && this.beaten(game, deck, n)) n++;
    return n;
  }
  found(game, kind, id) { return !!((this.s[game].found[kind] || {})[id]); }
  pick(game, kind, id) { if (this.open(game, kind + 's', id)) this.s[game].looks[kind] = id; }

  // Take in what a run has done since the last time. Returns what that unlocked.
  record(run) {
    const r = run.s, over = r.phase === 'won' || r.phase === 'lost' || !!r.result;
    if (r.touched || r.mode !== 'run') return [];
    const g = this.s[r.game], was = r.banked || { stats: {}, combos: {} }, now = r.stats;
    for (const k in now) if (typeof now[k] === 'number' && k !== 'mostGold') g.stats[k] = (g.stats[k] || 0) + now[k] - (was.stats[k] || 0);
    for (const k in now.combos) g.combos[k] = (g.combos[k] || 0) + now.combos[k] - (was.combos[k] || 0);
    for (const k in now) if (typeof now[k] === 'number') g.runBest[k] = Math.max(g.runBest[k] || 0, now[k]);
    for (const k in now.best) g.best[k] = Math.max(g.best[k] || 0, now.best[k]);
    g.best.score = Math.max(g.best.score || 0, now.best[GAME_LIST[r.game].bestScore] || 0);
    g.best.gold = Math.max(g.best.gold || 0, now.mostGold || 0);
    g.best.gate = Math.max(g.best.gate || 0, r.gate);
    for (const kind in r.found) for (const id of r.found[kind]) (g.found[kind] || (g.found[kind] = {}))[id] = true;
    r.banked = { stats: Object.fromEntries(Object.entries(now).filter(([, v]) => typeof v === 'number')), combos: { ...now.combos }, ended: was.ended || false };
    if (over && !r.banked.ended) {
      r.banked.ended = true;
      const won = !!(r.result && r.result.won);
      g.runs++; if (won) g.wins++; else g.losses++;
      if (won) {
        credit(g, r.deck, r.heart);
        g.marks[r.deck] = Math.max(g.marks[r.deck] || 0, r.heart);
        for (const j of r.jokers) g.jokerMarks[j.id] = Math.max(g.jokerMarks[j.id] || 0, r.heart);
        g.stats.decksWon = Object.keys(g.marks).length;
      }
      g.history.unshift({ deck: r.deck, heart: r.heart, won, why: r.result && r.result.why, gate: r.gate, round: r.round, seed: r.seed, jokers: r.jokers.map(j => j.id), best: now.best[GAME_LIST[r.game].bestScore] || 0 });
      g.history.length = Math.min(g.history.length, 20);
    }
    return this.unlock(r.game);
  }

  // Open everything whose goal is met
  unlock(game) {
    const out = [];
    const list = (kind, ids, both) => {
      for (const id of ids) {
        if (this.open(game, kind, id)) continue;
        const goal = this.goal(game, kind, id);
        if (goal.have < goal.need) continue;
        if (both) this.s[game].looks[kind][id] = true; else this.s[game].open[kind][id] = true;
        const name = both ? (kind === 'boards' ? BOARDS : BACKS).find(x => x.id === id).name : GAME_LIST[game][kind][id].name;
        out.push({ game, kind, id, name });
      }
    };
    list('decks', Object.keys(GAME_LIST[game].decks));
    list('jokers', Object.keys(GAME_LIST[game].jokers));
    list('boards', BOARDS.map(b => b.id), true);
    list('backs', BACKS.map(b => b.id), true);
    return out;
  }
}
