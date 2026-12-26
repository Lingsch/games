import { test } from 'node:test';
import { assert, Profile, Run, lay, score, parseCards } from './helpers.mjs';
import { reckon } from './liehelp.mjs';
import { journalEntry } from '../src/core/journal.js';

const run = (game, opts = {}) => Run.start({game,seed:'K',gold:15,...opts});
const add = (r, ids) => ids.forEach(id => assert.ok(r.addJoker(id)));
const snapshot = r => JSON.parse(JSON.stringify(r.save()));

test('Journal counts individual multipliers, repeats and copies once across a save and a sale', () => {
  const r = run('slap');
  add(r, ['your_own_shadow','old_king','echoing_hall','tax_scribe','temple_tithe']);
  const t = r.sit();
  t.s.bet = 1e9;
  const {e} = score({t:lay(t,'KH KS'),ms:193});
  const before = snapshot(r), live = journalEntry(r);
  assert.deepEqual(live.records,{play:e.total,mult:e.mult,streak:1,slapMs:193});
  assert.deepEqual(live.crew.map(j => j.plays),[1,1,1,0,0]);
  assert.deepEqual(live.crew[0].xmult,[[1.5,4]]);
  assert.deepEqual(live.crew[1].xmult,[[1.5,4]]);
  assert.equal(live.crew[2].replays,2);
  assert.equal(live.stats.slaps,1);
  live.crew[0].xmult[0][1] = 999;
  assert.deepEqual(snapshot(r),before,'reading and editing a journal never changes a run');
  const mid = Run.load(before);
  assert.deepEqual(journalEntry(mid),journalEntry(r));
  mid.table.finish(true,'bet');
  mid.settle();
  assert.deepEqual(journalEntry(mid).crew.map(j => j.gold),[0,0,0,4,3]);
  assert.equal(journalEntry(mid).stats.slaps,1);
  const other = mid.addJoker('old_king');
  assert.equal(other,null);
  const old = mid.s.jokers[1].key;
  mid.sell('joker',1);
  const next = mid.addJoker('old_king');
  mid.move(4,0);
  const entries = journalEntry(mid).crew;
  assert.equal(entries[0].key,next.key);
  assert.equal(entries[0].plays,0);
  assert.equal(entries.at(-1).key,old);
  assert.equal(entries.at(-1).active,false);
  assert.equal(entries.at(-1).plays,1);
  assert.deepEqual(journalEntry(Run.load(snapshot(mid))),journalEntry(mid));
});

test('Slap records valid reaction times, paid abilities and score after the sweep', () => {
  const r = run('slap');
  add(r,['ferryman','jackal_pup']);
  const t = r.sit();
  t.s.bet = 1e9;
  assert.ok(t.use(0));
  score({t:lay(t,'7H 7S'),ms:0});
  assert.equal(journalEntry(r).records.slapMs,undefined);
  score({t:lay(t,'6H 6S'),ms:216.6});
  score({t:lay(t,'4H 4S'),ms:321});
  const total = t.s.score;
  t.clearDeck('sweep');
  const p = Profile.load(null);
  r.settle(); p.record(r); p.record(r);
  const h = p.s.slap.history[0];
  assert.equal(p.s.slap.history.length,1);
  assert.equal(h.crew[0].gold,-3);
  assert.deepEqual(h.crew[0].xmult,[[3,1]]);
  assert.equal(h.crew[1].mult,12);
  assert.equal(h.records.slapMs,217);
  assert.equal(h.records.streak,3);
  assert.equal(p.s.slap.records.slapMs,217);
  assert.equal(h.score,total*3);
  assert.equal(h.killMult,3);
  assert.equal(h.why,'short');
  assert.deepEqual(h.tables,[[1,0,total*3,1e9,0,3]]);
});

test('Lie counts accepted bluffs, catch gold, finishes, and copied interest only when paid', () => {
  const r = run('lie');
  assert.ok(r.addJoker('stray_dog',{finish:'gilded'}));
  add(r,['fine_collector','mimic_ibis','buried_savings','night_porter']);
  const t = r.sit();
  t.s.bet = 1e9;
  t.you.hand = parseCards('9S 9D 9C 2H 7H 8S','c');
  t.s.seats[1].hand = parseCards('2S 2D 7D 3H 5S','r');
  for (const p of t.rivals) p.barred = true;
  t.s.pos = t.s.order.indexOf(7);
  t.turnTo(0); t.look(); t.drain();
  reckon({t,play:'9S 9D 9C'});
  reckon({t,how:'catch',theirs:'2S'});
  const before = journalEntry(r);
  assert.equal(before.records.bluff,3);
  assert.equal(before.stats.catches,1);
  assert.equal(before.crew[0].plays,2);
  assert.equal(before.crew[0].chips,100);
  assert.equal(before.crew[0].mult,8);
  assert.deepEqual(before.crew.map(j=>j.gold),[0,1,0,0,0]);
  const lost = Run.load(snapshot(r));
  lost.table.finish(false,'out'); lost.settle();
  assert.deepEqual(journalEntry(lost).crew.map(j=>j.gold),[0,1,0,0,0]);
  t.finish(true,'bet'); r.settle();
  assert.deepEqual(journalEntry(r).crew.map(j=>j.gold),[0,1,3,3,4]);
});

function stand(t, player = [10,10], dealer = [10,8]) {
  const hand = t.s.hand, house = t.s.dealer;
  [hand[0].rank,hand[1].rank] = player;
  [house[0].rank,house[1].rank] = dealer;
  assert.ok(t.stand());
}

test('Cheat retains exact scoring bonuses through result redraws and a lost deal', () => {
  const r = run('cheat');
  add(r,['dandy','echo','spurs','ticket','goldrush']);
  const t = r.sit();
  t.s.bet = 1e9;
  stand(t);
  t.view(); t.view();
  const entry = journalEntry(r);
  const copy = Run.load(snapshot(r));
  assert.deepEqual(entry,journalEntry(copy));
  assert.deepEqual(entry.crew.map(j=>j.replays),[2,2,0,0,0]);
  assert.deepEqual(entry.crew[4].xmult,[[2,1]]);
  const u = copy.table;
  u.next(); stand(u); u.next(); stand(u,[10,7],[10,8]); u.next(); stand(u);
  const now = journalEntry(copy);
  assert.equal(now.stats.deals,4);
  assert.equal(now.records.streak,2);
  assert.equal(now.crew[2].chips,75);
  assert.equal(now.crew[4].gold,3);
  assert.equal(now.crew[3].gold,0);
  assert.deepEqual(now.crew[4].xmult,[[2,3]]);
});

test('Active 3.1 saves start partial logs with no invented past contributions, preserving known best', () => {
  const r = run('cheat');
  add(r,['lasso']);
  const t = r.sit();
  t.s.bet = 1e9;
  stand(t);
  const old = snapshot(r);
  delete old.journal;
  const mid = Run.load(old);
  const h = journalEntry(mid);
  assert.ok(h.partial);
  assert.equal(h.records.play,t.s.stats.best.handScore);
  assert.equal(h.crew[0].plays,0);
  mid.table.next(); stand(mid.table);
  assert.equal(journalEntry(mid).crew[0].mult,2);
  assert.equal(journalEntry(mid).stats.deals,2);
});

test('History keeps 20 normal runs and lifetime streaks per game, including recovered 3.1 data', () => {
  const p = Profile.load({slap:{history:[{won:true,best:88888},{won:true,best:7}]}});
  assert.equal(p.s.slap.records.play,88888);
  assert.equal(p.s.slap.records.runStreak,2);
  const play = (seed,won = true,mode = 'run') => {
    const r = run('slap',{seed,mode});
    r.s.gate = 8; r.s.round = 2; r.deal();
    const t = r.sit();
    t.s.score = t.s.bet - Number(!won); t.finish(won,won?'bet':'time');
    r.settle(); p.record(r); p.record(r);
    return r;
  };
  for (let i=0;i<20;i++) play(String(i));
  play('lost',false);
  const good = play('win');
  play('ignore',true,'custom');
  const {history,records} = p.s.slap;
  assert.equal(history.length,20);
  assert.equal(history[0].seed,'win');
  assert.equal(history[1].why,'time');
  assert.ok(history[0].keeper);
  assert.equal(records.currentStreak,1);
  assert.equal(records.runStreak,22);
  assert.equal(records.play,88888);
  assert.equal(p.s.lie.records.runStreak,0);
  assert.deepEqual(Profile.load(p.save()).s,p.s);
  const final = structuredClone(history[0]);
  good.endless(); good.leave();
  good.sit().finish(false,'time'); good.settle(); p.record(good);
  assert.deepEqual(history[0],final);
  assert.equal(records.currentStreak,1);
});

test('A copied Chip factor and a finish share a play, without attributing combo or card points', () => {
  const r = run('cheat');
  add(r,['grizzly']);
  r.addJoker('echo',{finish:'painted'});
  const t = r.sit();
  t.s.bet = 1e9;
  t.s.shoe.at(-1).rank = 10;
  stand(t,[9,10],[10,5]);
  const h = journalEntry(r);
  assert.deepEqual(h.crew.map(c=>c.xchips), [[[4,1]],[[4,1]]]);
  assert.deepEqual(h.crew.map(c=>[c.plays,c.chips,c.mult]), [[1,0,0],[1,0,10]]);
  assert.equal(h.best,t.s.last.points);
});

test('A rival catching the bluff never grants the player the bluff-size record', () => {
  const r = run('lie');
  add(r,['crocodile_tears']);
  const t = r.sit();
  t.you.hand = parseCards('9S 9D 9C 2H 7H 8S','c');
  t.s.pos = t.s.order.indexOf(7);
  t.turnTo(0); t.look(); t.drain();
  reckon({t,play:'9S 9D 9C',how:'caught'});
  const h = journalEntry(r);
  assert.equal(h.stats.caught,1);
  assert.equal(h.records.bluff,undefined);
  assert.equal(h.crew[0].gold,2);
});

test('A skipped table never appears in the journal and does not change the best score', () => {
  const r = run('slap');
  const t = r.sit();
  t.s.score = t.s.bet; t.finish(true,'bet'); r.settle();
  r.leave(); r.skipTable();
  const h = journalEntry(r);
  assert.equal(h.tables.length,1);
  assert.equal(h.stats.skipped,1);
  assert.equal(h.score,0);
  assert.equal(h.bet,r.s.offer.bet);
  assert.equal(h.best,0);
});
