// Kept once per run, outside the table's saved state. Record only resolved
// player actions, never a score preview, redraw or a rival's hidden cards.
export const newJournal = (partial = false) => ({ partial, crew: {}, records: {}, tables: [] });
const newMember = j => ({
  id: j.id, key: j.key, finish: j.finish || null,
  plays: 0, chips: 0, mult: 0, gold: 0, replays: 0, xmult: [], xchips: []
});

export function enlist(book, j) {
  if (!book || !j?.key) return;
  const row = book.crew[j.key] ??= newMember(j);
  row.finish = j.finish || null;
  return row;
}

// Income outside scoring includes paid abilities, catches, settlement and
// interest. The source is the owned instance, even when copying a neighbor.
export function creditGold(book, source, n) {
  if (!book || !n || source?.by !== 'joker') return;
  const row = enlist(book, source.joker);
  if (row) row.gold += n;
}

function factor(list, n) {
  if (n == null || n === 1) return;
  const group = list.find(row => row[0] === n);
  if (group) group[1]++;
  else list.push([n, 1]);
}

function mergeRecords(to, from) {
  for (const name of ['play','mult','streak','bluff']) {
    if (from[name] > (to[name] || 0)) to[name] = from[name];
  }
  if (from.slapMs > 0 && (!to.slapMs || from.slapMs < to.slapMs)) to.slapMs = from.slapMs;
  return to;
}

export function creditPlay(table, tally) {
  const book = table.journal;
  if (!book) return;
  const s = table.s, { records } = book;
  // Lie tracks consecutive successful bluffs, Slap consecutive piles and
  // Cheat consecutive winning deals. Each starts at zero on the next table.
  const streak = s.game === 'lie' ? s.streak.lies : s.streak;
  const bluff = s.game === 'lie' && tally.lie ? tally.play.n : 0;
  // A queued slap landing with the card is legal but has no reaction time.
  const slapMs = s.game === 'slap' && tally.how === 'slap' ? Math.round(tally.ms) : 0;
  mergeRecords(records, { play: tally.total, mult: tally.m, streak, bluff, slapMs });
  const seen = new Set();
  for (const step of tally.steps) {
    if (step.by !== 'joker') continue;
    const row = enlist(book, s.jokers[step.i]);
    if (!row || row.id !== step.id) continue;
    row.chips += step.chips || 0;
    row.mult += step.mult || 0;
    row.gold += step.gold || 0;
    factor(row.xmult, step.xmult);
    factor(row.xchips, step.xchips);
    seen.add(row);
  }
  // Count replays, not the bonuses granted by the replayed cards themselves.
  if (tally.replaysBy) for (const [i, count] of tally.replaysBy) {
    const row = enlist(book, s.jokers[i]);
    if (row) { row.replays += count; seen.add(row); }
  }
  for (const row of seen) row.plays++;
}

export function recordTable(state, result, table) {
  const book = state.journal;
  if (state.game==='cheat') book.finalDeal = table?.last?.text;
  book.tables.push([state.gate, state.round, result.score, result.bet, +result.won, result.killMult || 1]);
  // Normal play has at most 24 tables. Bound the trail in endless games.
  if (book.tables.length > 24) { book.tables.shift(); book.partial = true; }
}

const totals = {
  slap: ['slaps','perfects','wrongs','piles','lostPiles','burned','challenges','knockouts','comebacks'],
  lie: ['plays','lies','liesPassed','catches','baits','caught','wrongCalls','truths','truthsPassed'],
  cheat: ['deals','swaps','caught','winsHand','naturals','bustSaves']
};

// A snapshot, not a view into mutable saved data. The finished run may
// continue into endless play. Its original victory should stay in the book.
export function journalEntry(run) {
  const s = run.s, book = s.journal || newJournal(true), table = run.table?.s;
  const last = book.tables.at(-1);
  const stats = {};
  for (const k of ['spent','jokersBought','skipped','tables','keepers', ...totals[s.game]]) {
    stats[k] = (s.stats[k] || 0) + (table?.stats[k] || 0);
  }
  const scoreKey = run.game?.bestScore;
  const best = Math.max(s.stats.best[scoreKey] || 0, table?.stats.best[scoreKey] || 0, book.records.play || 0);
  const records = mergeRecords({...book.records}, { play:best, streak:s.stats.best.streak });
  const active = new Set(s.jokers.map(j => j.key));
  const members = [...s.jokers.map(j => book.crew[j.key] || newMember(j)),
    ...Object.values(book.crew).filter(row => !active.has(row.key))];
  const crew = members.map(row => ({...row, active:active.has(row.key),
    xmult:row.xmult.map(pair => pair.slice()), xchips:row.xchips.map(pair => pair.slice())}));
  const atOffer = s.phase === 'offer' || s.jar?.back === 'offer';
  const outcome = s.phase === 'won' || s.phase === 'lost' ? s.result : null;
  return {
    deck:s.deck, heart:s.heart, won:!!outcome?.won, why:outcome?.why || null,
    gate:s.gate, round:s.round, seed:s.seed, jokers:s.jokers.map(j => j.id), best,
    keeper:s.offer?.gatekeeper || null, score:table?.score ?? (atOffer ? 0 : last?.[2] || 0),
    bet:table?.bet ?? (atOffer ? s.offer?.bet || 0 : last?.[3] || 0),
    killMult:table ? table.killMult || 1 : atOffer ? 1 : last?.[5] || 1,
    rounds:s.stats.rounds, shared:s.shared, partial:book.partial, stats, records, crew,
    ...(outcome && book.finalDeal ? {finalDeal:book.finalDeal} : {}),
    tables:book.tables.map(row => row.slice())
  };
}

// Old profiles already stored high scores, Crooked 21 streaks and the last
// 20 outcomes. Recover those records without inventing any missing data.
export function priorRecords(g) {
  const records = {currentStreak:0,runStreak:0};
  for (const entry of [...g.history].reverse()) {
    mergeRecords(records, entry.records || {play:entry.best});
    finishStreak(records,entry.won);
  }
  return mergeRecords(records,{play:g.best.score, streak:g.best.streak});
}
function finishStreak(records, won) {
  records.currentStreak = won ? records.currentStreak + 1 : 0;
  records.runStreak = Math.max(records.runStreak,records.currentStreak);
}

export function updateRecords(g, run, finished) {
  const top = g.records;
  mergeRecords(top, run.s.journal?.records || {});
  mergeRecords(top, {play:g.best.score, streak:g.best.streak});
  if (!finished) return;
  const entry = journalEntry(run);
  finishStreak(top,entry.won);
  g.history.unshift(entry);
  g.history.length = Math.min(g.history.length,20);
}
