// What outlives a run: unlocks, marks, records, the collection. One profile holds three independent games.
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
import { priorRecords, updateRecords } from './journal.js';
import { castWords } from './cast.js';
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

// Formerly open jokers. Keep the table thresholds together so existing owners
// and players who already completed the goals can keep their access on load.
const jokerMilestones28 = {
  slap: {rising_nile:18, grave_digger:29, ripe_fig:34, market_scales:41, date_cluster:46,
    rope_maker:54, royal_tally:60, vault_key:66, rowers_drum:91, twin_horizons:104},
  lie: {repeated_oath:18, old_magistrate:29, nervous_laugh:35, sworn_witness:46,
    old_reputation:59, hungry_goat:90, fine_collector:113},
  cheat: {outlaw:18, tinroof:30, tin:39, baron:45, sundown:62,
    grace:75, goldrush:90, midnight:113, reed:137},
};

// Award a milestone as soon as both parts have been earned. There is no reward
// queue, and no work done on the original goal is discarded. Counts are won
// tables, not attempts or skips. Difficulty badges never require a table count.
const milestones = {
  cheat: {
    decks:{penny:55, aces:70, colt:86},
    jokers:{...jokerMilestones28.cheat, feather:34, pan:52, press:66, tonic:81, shortcut:97, auction:106, fuse:117, stage:124},
  },
  lie: {
    decks:{scarecrow:14,fox:31,stampede:43,low:58,high:69,nofaces:81,faces:95,wild:108,
      glass:126,oracle:137,thief:148,updown:163,stuck:178,free:189,suits:203,singles:214,loud:226,
      skips:237,blindfold:253,confession:275},
    jokers:{...jokerMilestones28.lie, the_weaver:27,fish_story:39,scapegoat:50,bribe_purse:62,clean_record:73,mirror_behind_them:84,
      one_voice:97,final_breath:109,bald_faced:120,doorstop:131,infamous:142,calf_yoke:156,
      pitchfork:165,overloaded_donkey:176,gold_tooth:187,balanced_heart:198,temple_dues:210,
      sealed_ledger:222,maat:234,set:246,anubis:258,apep:270},
    boards:{ochre:37,lapis:87,papyrus:125,river:167,carnelian:229},
    backs:{reeds:8,waves:51,feathers:74,night:101,pyramids:115,sun:135,moon:155,cobra:177,
      jackal:197,cat:208,bees:233,ibis:260,flames:286},
  },
  slap: {
    decks:{pairs:14,blackout:31,opposites:43,faces:58,ascending:69,double:81,red:95,black:108,
      high:126,low:137,oracle:148,wild:163,thief:178,suits:189,glass:203,magic:214,patience:226},
    jokers:{...jokerMilestones28.slap, stone_stair:27,patient_fisherman:39,royal_granary:50,war_chariot:62,gold_weigher:73,
      mirror_lake:84,water_clock:97,scarab_swarm:109,reed_boat:120,face_thief:131,shedding_snake:142,
      fed_crocodile:156,last_throw:165,crowded_table:176,empty_chairs:187,osiris:210,thoth:222,nut:234,isis:246},
    boards:{ochre:37,malachite:87,papyrus:125,river:167,carnelian:229},
    backs:{reeds:8,waves:51,feathers:74,night:101,pyramids:115,sun:135,moon:155,cobra:177,
      jackal:197,cat:208,bees:233,ibis:260,flames:286},
  },
};
// Riverboat unlocks come from blackjack milestones. The remaining looks have
// the same difficulty or deck mastery goals as the other two games.
const WEST_GOALS = {
  boards: {
    ochre:[{stat:'keepers',n:12},'Beat 12 gatekeepers'],
    lapis:[{wins:1},'Win a run of Cheat'],
    malachite:[{stat:'swaps',n:210},'Make 210 sleeve swaps'],
    papyrus:[{found:50},'Collect 50 different Cowboys'],
    river:[{combo:'drawdown',n:45},'Win 45 Showdowns'],
    carnelian:[{combo:'rescue',n:70},'Win 70 Narrow Escapes'],
  },
  backs:{
    reeds:[{stat:'rounds',n:8},'Win 8 tables'],
    waves:[{stat:'rounds',n:48},'Win 48 tables'],
    feathers:[{stat:'rounds',n:96},'Win 96 tables'],
    night:[{stat:'rounds',n:180},'Win 180 tables'],
    pyramids:[{stat:'naturals',n:40},'Win with 40 naturals'],
    sun:[{combo:'perfect',n:120},'Score Twenty-One 120 times'],
    moon:[{combo:'streak',n:100},'Score Hot Streak 100 times'],
    cobra:[{wins:5},'Win 5 runs of Cheat'],
    jackal:[{stat:'keepers',n:42},'Beat 42 gatekeepers'],
    cat:[{stat:'keepers',n:85},'Beat 85 gatekeepers'],
    bees:[{stat:'godsUsed',n:55},'Use 55 Wanted Posters'],
    ibis:[{found:80},'Collect 80 different Cowboys'],
    flames:[{combo:'crook',n:500},'Win 500 Crooked Hands'],
  }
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
    const profile = new Profile(s);
    s.v = 2;
    for (const id of Object.keys(GAME_LIST)) {
      const base = fresh(), have = s[id] || {};
      s[id] = { ...base, ...have, open: { ...base.open, ...(have.open || {}) } };
      const g = s[id];
      g.records ??= priorRecords(g);
      // Earlier curses could award a Legendary before its goal. Keep those finds playable.
      for (const idFound of Object.keys(g.found.joker || {})) {
        if (g.found.joker[idFound] && GAME_LIST[id].jokers[idFound]?.r === 'L') g.open.jokers[idFound] = true;
      }
      if (obj?.[id]) for (const joker of Object.keys(jokerMilestones28[id])) {
        if (g.found.joker?.[joker] || g.jokerMarks[joker] || profile.goal(id, 'jokers', joker).done) {
          g.open.jokers[joker] = true;
        }
      }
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
    return profile;
  }
  save() { return copy(this.s); }

  need(game, kind, id) {
    if (kind === 'boards' || kind === 'backs') {
      if (game==='cheat' && WEST_GOALS[kind][id]) return WEST_GOALS[kind][id][0];
      if (game === 'lie' && FARM_GOALS[kind][id]) return FARM_GOALS[kind][id][0];
      return LOOK_GOALS[kind][id] || null;
    }
    const def = GAME_LIST[game][kind][id];
    return def ? def.need || null : null;
  }
  words(game, kind, id) {
    if (game==='cheat' && LOOK_GOALS[kind]) {
      if (WEST_GOALS[kind][id]) return WEST_GOALS[kind][id][1];
      const n = LOOK_GOALS[kind][id]?.winHeart;
      if (n) return 'Win on ' + GAME_LIST.cheat.hearts[n-1].name + (n===8 ? '' : ' or harder');
    }
    if (game === 'lie' && FARM_GOALS[kind]) {
      const goal = FARM_GOALS[kind][id];
      if (goal) return goal[1];
      const n = LOOK_GOALS[kind][id]?.winHeart;
      if (n) return 'Win a run on ' + GAME_LIST.lie.hearts[n - 1].name + (n === 8 ? '' : ' or harder');
    }
    if (kind === 'boards') return castWords(game, (BOARDS.find(x => x.id === id) || {}).goal) || null;
    if (kind === 'backs') return castWords(game, (BACKS.find(x => x.id === id) || {}).goal) || null;
    return (GAME_LIST[game][kind][id] || {}).goal || null;
  }

  // How far along a need is, against one game's numbers or both together
  progress(need, games) {
    const list = games.map(g => this.s[g]);
    // Ignore retired IDs when computing new goals, just as Collection does.
    // Previously unlocked rewards remain open.
    const wonDecks = id => Object.keys(GAME_LIST[id].decks).filter(d => this.s[id].marks[d] > 0);
    if (need.decks || need.stat === 'decksWon') return { have: sum(games, id => wonDecks(id).length), need: need.decks || need.n };
    if (need.stat) return { have: sum(list, g => g.stats[need.stat] || 0), need: need.n };
    if (need.combo) return { have: sum(list, g => sum([].concat(need.combo), c => g.combos[c] || 0)), need: need.n };
    if (need.best) return { have: most(list, g => g.best[need.best] || 0), need: need.n };
    if (need.runBest) return { have: most(list, g => g.runBest[need.runBest] || 0), need: need.n };
    if (need.wins) return { have: sum(list, g => g.wins), need: need.wins };
    if (need.found) return { have: sum(games, id => Object.keys(GAME_LIST[id].jokers).filter(k => this.found(id, 'joker', k)).length), need: need.found };
    if (need.winDeck) return { have: list.some(g => g.marks[need.winDeck]) ? 1 : 0, need: 1 };
    if (need.winDecks) return { have: need.winDecks.filter(d => list.some(g => g.marks[d])).length, need: need.winDecks.length };
    if (need.winHeart) return { have: games.some(id => wonDecks(id).some(d => this.s[id].marks[d] >= need.winHeart)) ? 1 : 0, need: 1 };
    return { have: 0, need: 1 };
  }

  // { text, have, need, done } for anything that has to be earned, null if it never was locked
  goal(game, kind, id) {
    const need = this.need(game, kind, id);
    if (!need) return null;
    const p = this.progress(need, [game]);
    const floor=milestones[game]?.[kind]?.[id]||0, tables=this.s[game].stats.rounds||0;
    const open=this.open(game,kind,id);
    const text=this.words(game,kind,id);
    if (open) return {text,have:p.need,need:p.need,done:true};
    if (floor>tables) {
      const earned=p.have>=p.need;
      const detail=text+(earned?' (done)':p.need>1?' ('+p.have+'/'+p.need+')':'')+'.';
      return {text:detail+' Win '+floor+' tables in total.',have:tables,need:floor,done:false};
    }
    return {text, have:Math.min(p.have,p.need),need:p.need,done:p.have>=p.need};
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
    // Older runs keep the pool they started with, including purchases made after the update.
    for (const id of r.found.joker || []) {
      if (jokerMilestones28[r.game][id] && !r.locked?.includes(id)) g.open.jokers[id] = true;
    }
    r.banked = { stats: Object.fromEntries(Object.entries(now).filter(([, v]) => typeof v === 'number')), combos: { ...now.combos }, ended: was.ended || false };
    const finished = over && !r.banked.ended;
    if (finished) {
      r.banked.ended = true;
      const won = !!(r.result && r.result.won);
      g.runs++; if (won) g.wins++; else g.losses++;
      if (won) {
        credit(g, r.deck, r.heart);
        g.marks[r.deck] = Math.max(g.marks[r.deck] || 0, r.heart);
        for (const j of r.jokers) g.jokerMarks[j.id] = Math.max(g.jokerMarks[j.id] || 0, r.heart);
        g.stats.decksWon = Object.keys(GAME_LIST[r.game].decks).filter(d => g.marks[d] > 0).length;
      }
    }
    updateRecords(g, run, finished);
    return this.unlock(r.game);
  }

  // Open everything whose goal is met
  unlock(game) {
    const out = [];
    const list = (kind, ids, both) => {
      for (const id of ids) {
        if (this.open(game, kind, id)) continue;
        const goal = this.goal(game, kind, id);
        if (!goal.done) continue;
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
