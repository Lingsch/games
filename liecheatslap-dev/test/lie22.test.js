import test from 'node:test';
import { Run, Profile } from './helpers.mjs';
import { LIE, assert, reckon, sit, theirs, settled, of } from './liehelp.mjs';
import { lieTopics } from '../src/ui/guide-lie.js';

const deckSteps = opts => reckon(opts).e.steps.filter(s => s.by === 'deck');

test('Gate Crash rewards your own catch on a final bluff and levels through a Tractor Card', () => {
  const run = Run.start({game:'lie', seed:'POST'});
  run.addItem('god', 'g_gatecrash');
  run.sit();
  assert.ok(run.useItem(0).ok);
  const saved=Run.load(run.save());
  const r = reckon({ how:'catch', others:['2S','2H 3H'], combos:saved.s.combos });
  assert.deepEqual(r.reads, ['catch', 'proof', 'gatecrash']);
  assert.equal(r.t.s.stats.combos.gatecrash,1);
  const step = r.e.steps.find(s=>s.id==='gatecrash');
  assert.equal(step.level,2);
  assert.equal(step.chips,45);
  assert.equal(step.xmult,3);
  assert.deepEqual(reckon({how:'catch',others:['2S 3H']}).reads, ['catch','proof']);
  assert.deepEqual(reckon({how:'other',others:['2S','2H 3H'],jokers:['false_friend']}).reads, ['catch']);
  assert.ok(lieTopics.find(t=>t.id==='gatecrash')?.examples.length);
});

test('Apple Orchard rewards one true card, including a Half-Truth, and taxes pure bluffs', () => {
  const play = s => deckSteps({deck:'orchard',play:s})[0];
  assert.equal(play('7S').chips,30);
  assert.equal(play('7S 9H').chips,30);
  assert.equal(play('9H').xmult,.75);
  assert.equal(play('7S 7H'),undefined);
  assert.deepEqual(deckSteps({deck:'orchard',how:'bait'}),[]);
});

test('Barbed Wire forgives only the first missed call and still gives you the pile', () => {
  const t=sit({deck:'barbed_wire',others:['2S 3S 4S','5S 6S']});
  const n=t.you.hand.length;
  theirs(t,'2S',{due:2});
  assert.ok(t.call());
  settled(t);
  assert.equal(t.you.hand.length,n+1);
  assert.ok(!t.you.miss && !t.you.mute);
  const u=LIE.Table.load(t.save());
  theirs(u,'3S',{due:3});
  assert.ok(u.call());
  settled(u);
  assert.ok(u.you.miss && u.you.mute);
  assert.equal(of(reckon({deck:'barbed_wire',play:'9H',how:'caught'}).events,'drew')[0].n,2);
});

test('Farm Auction pays the first successful call or bait only and raises the bet', () => {
  const r=reckon({deck:'market_day',how:'bait'});
  assert.equal(r.t.s.earned,3);
  const t=LIE.Table.load(r.t.save());
  reckon({t,how:'catch'});
  assert.equal(t.s.earned,3);
  assert.equal(reckon({deck:'market_day',how:'catch'}).t.s.earned,3);
  const bet=deck=>Run.start({game:'lie',deck,seed:'FAIR'}).offer().bet;
  assert.ok(bet('market_day')>bet('standard'));
});

test('Lantern Walk exposes a rival card and pays only when passing onto an empty pile', () => {
  const deck='lantern_walk';
  const run=Run.start({game:'lie',deck,seed:'MOON'});
  run.sit();
  assert.ok(run.table.view().seats.slice(1).every(p=>p.seen.length===1));
  assert.ok(!LIE.amuletFits(run,'ear1') && !LIE.keeperFits(run,'whiteteeth'));
  assert.equal(deckSteps({deck})[0].xmult,1.5);
  assert.deepEqual(deckSteps({deck,pile:'9S'}),[]);
  assert.deepEqual(deckSteps({deck,how:'bait'}),[]);
});

test('Farm decks require mastery on the farm and use all eight independent difficulties', () => {
  const p=Profile.load(null);
  const decks=['orchard','barbed_wire','market_day','lantern_walk'];
  for(const id of decks) {
    assert.equal(p.open('lie','decks',id),false);
    for(let heart=1;heart<=8;heart++) {
      const run=Run.start({game:'lie',deck:id,heart,seed:'BARN'+heart});
      run.sit();
      assert.ok(run.table.rivals.length>=2);
      assert.equal(run.table.s.deck,id);
      assert.equal(run.table.s.heart,heart);
    }
  }
  for (const id of Object.keys(LIE.decks).slice(0,18)) p.s.lie.marks[id]=1;
  p.unlock('lie');
  assert.ok(p.open('lie','decks','market_day'));
  for (const id of ['orchard','barbed_wire','lantern_walk']) assert.ok(!p.open('lie','decks',id));
  Object.assign(p.s.lie.marks,{standard:5, cursed:1, silence:1});
  p.unlock('lie');
  assert.ok(decks.every(id=>p.open('lie','decks',id)));
});
