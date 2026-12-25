import test from 'node:test';
import { assert, LIE, SLAP, Profile, Run } from './helpers.mjs';
import { reckon, sit } from './liehelp.mjs';
import { TRIALS } from '../src/content/trials.js';
import { BOARDS, BACKS } from '../src/content/shared.js';

const start = opts => Run.start({ game: 'lie', seed: 'PASTURE', ...opts });
test('Bullshit always deals at least three independent hands, including at the twins', () => {
  function deal(r) {
    const o = r.offer(), t = r.sit();
    assert.ok(o.rivals.length >= 2);
    assert.equal(o.rivals.length, t.rivals.length);
    const hands = t.s.seats.filter(s => s.shares == null);
    assert.ok(hands.length >= 3 && hands.every(p => p.hand.length));
  }
  for (const deck of Object.keys(LIE.decks)) for (let heart = 1; heart <= 8; heart++) deal(start({deck, heart}));
  for (const mode of ['custom','classic','trial','run']) deal(start({mode, rules:{rivals:1,rivalsMin:1}}));
  for (const t of TRIALS.lie) deal(start({...t,mode:'trial'}));
  for (const keeper of Object.keys(LIE.gatekeepers)) {
    const r = start(); r.s.round = 2; r.s.keepers[1] = keeper; r.deal();
    assert.equal(r.offer().gatekeeper, keeper); deal(r);
  }
  const r = start(); r.s.cards.length = 14; r.deal(); deal(r);
  assert.equal(SLAP.levelRules(1).rivals, 1);
});
test('old two-person Lie offers and active tables are reseated before resuming', () => {
  for (const playing of [false, true]) {
    const r = start();
    if (playing) r.sit();
    const save = r.save();
    save.offer.rivals.length = 1;
    const restored = Run.load(save);
    assert.equal(restored.offer().rivals.length, 2);
    assert.equal(restored.sit().s.seats.length, 3);
    assert.equal(restored.s.stats.tables, 1);
  }
});
test('farm unlocks and equipped appearances stay on the farm', () => {
  const p = Profile.load(null);
  for (const [kind, list] of [['boards',BOARDS],['backs',BACKS]]) for (const d of list) {
    if (!d.start) assert.ok(p.goal('lie', kind, d.id).text);
  }
  const g = p.s.lie;
  Object.assign(g.stats, { rounds: 43, catches: 5, baits: 4, liesPassed: 10 });
  g.combos.whopper = 2; p.unlock('lie');
  assert.ok(p.open('lie','decks','scarecrow'));
  assert.ok(!p.open('lie','decks','stampede') && !p.open('lie','decks','fox'));
  g.stats.baits++; g.combos.whopper++; p.unlock('lie');
  assert.ok(p.open('lie','decks','stampede') && p.open('lie','decks','fox'));
  assert.ok(!p.open('slap','backs','reeds') && p.open('lie','backs','reeds'));
  p.pick('lie','back','reeds');
  const q = Profile.load(p.save());
  assert.equal(q.s.lie.looks.back, 'reeds'); assert.equal(q.s.slap.looks.back, 'lotus');
  assert.ok(!p.open('slap','decks','queens'));
});
test('the farm decks reward distinct bluffs, calls and hand sizes', () => {
  const bonus = (deck, o) => reckon({deck,...o}).e.steps.filter(x => x.by === 'deck').map(x => x.xmult ?? x.chips);
  assert.equal(sit({deck:'eggbasket'}).view().max, 2);
  assert.deepEqual(bonus('eggbasket',{play:'7S 7H'}), [1.5]);
  assert.deepEqual(bonus('eggbasket',{play:'7S'}), []);
  assert.equal(sit({deck:'scarecrow',dealt:true}).you.hand.length, 13);
  assert.deepEqual(bonus('scarecrow',{how:'catch'}), [2]);
  assert.deepEqual(bonus('fox',{play:'7S 9H'}), [2]);
  assert.deepEqual(bonus('fox',{play:'9H KS'}), [.75]);
  assert.equal(sit({deck:'stampede'}).view().max, 5);
  assert.deepEqual(bonus('stampede',{play:'7S 7D 9H'}), [1.75]);
  assert.equal(reckon({deck:'stampede',how:'caught',play:'9H'}).t.you.hand.length, 8);
  assert.deepEqual(bonus('low',{play:'7S'}), [25]);
  assert.deepEqual(bonus('high',{how:'bait',play:'9H',due:9}), [1.5]);
});

test('The Henhouse stops rotating when only one hen remains, or after the first exit on Stallion', () => {
  for (const heart of [1, 8]) {
    const t = sit({ heart, keeper:'fortytwo', rivals:[{id:'fortytwo'}], others:['2S','3S','4S','5S','6S','8S'] });
    const exits = heart === 8 ? 1 : 5;
    for (let i = 0; i < exits; i++) {
      assert.ok(!t.s.last);
      t.rivals[i].hand.length = 0;
      t.goesOut(t.rivals[i]);
    }
    assert.equal(t.s.last, 'now');
  }
});
