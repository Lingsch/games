import test from 'node:test';
import assert from 'node:assert/strict';
import { Profile, GAMES } from '../src/core/index.js';
import { TRIALS } from '../src/content/trials.js';
import { resetProgress } from '../src/core/progress.js';
import { equipped, honors } from '../src/core/honors.js';

const modes = ['lie','cheat','slap'];
test('there are 40 unique pins, none awarded on a new profile',()=>{
  const p = Profile.load(), before = p.save();
  const book = honors(p);
  assert.equal(book.earned,0);
  assert.equal(book.total,40);
  const pins = [...book.all,...modes.flatMap(g=>book[g])];
  assert.equal(new Set(pins.map(a=>a.id)).size,40);
  assert.equal(new Set(pins.map(a=>a.name)).size,40);
  assert.deepEqual(p.save(),before);
});

test('pins follow banked records and honor the existing custom and test exclusions',()=>{
  const p = Profile.load();
  const s = {game:'slap',mode:'custom',stats:{perfects:25,best:{},combos:{}},found:{},gate:1};
  p.record({s});
  p.record({s:{...s,mode:'run',touched:true}});
  assert.equal(honors(p).earned,0);
  s.mode = 'run';
  s.stats.perfects = 24;
  p.record({s}); p.record({s});
  assert.equal(honors(p).slap[0].have,24);
  assert.equal(equipped(honors(p),'slap','slap.sun'),undefined);
  s.stats.perfects = 30;
  p.record({s});
  const state = p.save(), book = honors(Profile.load(state));
  assert.equal(book.earned,1);
  assert.equal(equipped(book,'slap','slap.sun').have,25);
  assert.equal(equipped(book,'lie','slap.sun'),undefined);
  assert.deepEqual(p.save(),state);
});

test('only current trials count, and one deck requires eight distinct wins',()=>{
  const p = Profile.load(), deck = Object.keys(GAMES.cheat.decks)[0];
  p.s.cheat.clears = {[deck]:[8,8,8,8,8,8,8,8]};
  assert.equal(honors(p,{cheat:{retired:true}}).earned,0);
  p.s.cheat.clears[deck] = [1,2,3,4,5,6,7,8];
  const book = honors(p,{cheat:{[TRIALS.cheat[0].id]:true}});
  assert.equal(book.earned,2);
  assert.ok(equipped(book,'cheat','cheat.eight'));
  assert.ok(equipped(book,'cheat','cheat.flag'));
});

test('full completion, partial reset and full reset recalculate every shared pin',()=>{
  const p = Profile.load(), trials = {};
  for (const key of modes) {
    const g = p.s[key], G = GAMES[key];
    g.wins = 1;
    g.stats = {catches:12,liesPassed:60,honestRounds:5,emptied:12,naturals:21,
      bustSaves:30,perfects:25,challenges:35,comebacks:10,cleanKeepers:15};
    g.best.streak = 5;
    g.combos = {gatecrash:5,turnabout:25,honest:150,pyramid:10};
    for (const deck of Object.keys(G.decks)) g.clears[deck] = G.hearts.map((_,i)=>i+1);
    for (const kind of ['joker','rival','gatekeeper','god','spell','amulet','curse'])
      g.found[kind] = Object.fromEntries(Object.keys(G[kind+'s']).map(id=>[id,true]));
    trials[key] = Object.fromEntries(TRIALS[key].map(t=>[t.id,true]));
  }
  p.s.lie.stats.catches--;
  assert.equal(honors(p,trials).earned,38);
  p.s.lie.stats.catches++;
  const book = honors(p,trials);
  assert.equal(book.earned,40);
  for (const mode of modes) assert.ok(equipped(book,mode,'all.grand'));
  const values = {trials,profile:p.save()};
  const store = {get:(k,d)=>values[k]??d,set:(k,v)=>{values[k]=v;return true;}};
  const partial = resetProgress(store,p,'lie'), after = honors(partial,values.trials);
  assert.equal(after.earned,24);
  assert.equal(equipped(after,'cheat','all.grand'),undefined);
  assert.ok(equipped(after,'cheat','cheat.crown'));
  const fresh = resetProgress(store,partial,'all');
  assert.equal(honors(fresh,values.trials).earned,0);
});
