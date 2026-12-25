import test from 'node:test';
import { Run, Profile } from './helpers.mjs';
import { LIE, assert, reckon, sit, say, ids, settled, of } from './liehelp.mjs';
import { lieTopics } from '../src/ui/guide-lie.js';

const pile = '2D 3S 4D 5H 6S 8D 9C 10S';
const step = ({e}) => e.steps.filter(s => s.by === 'deck').map(s => s.xmult);

test('Cuckoo Eggs previews and scores only an unchallenged same-rank pair of lies', () => {
  const t = sit({ due: 7, hand: '9H 9C 3C' });
  const choices = ids(t.you.hand,'9H 9C');
  const preview = t.read(choices);
  assert.deepEqual(preview.reads.map(r => r.id), ['bold', 'cuckoo']);
  assert.equal(preview.chips, 30);
  assert.equal(preview.mult, 4);
  const r = reckon({ t, play: '9H 9C' });
  assert.deepEqual(r.reads, ['bold', 'cuckoo']);
  assert.equal(t.s.stats.combos.cuckoo, 1);
  assert.deepEqual(reckon({hand:'9H 9C',play:'9H 9C',jokers:['loose_count']}).reads, ['whopper','cuckoo','lastword']);
  assert.deepEqual(reckon({hand:'9H/basalt 9C 3C',play:'9H 9C'}).reads, ['bold']);
  assert.deepEqual(reckon({play:'7S 7H'}).reads, ['twin']);
  assert.deepEqual(reckon({hand:'9H 9C 9S 3C',play:'9H 9C 9S'}).reads, ['whopper']);
  assert.equal(reckon({hand:'9H 9C 3C',play:'9H 9C',how:'caught'}).e, undefined);
});

test('Hayride includes the play itself and stacks with Bait and Last Word', () => {
  assert.deepEqual(reckon({how:'bait',pile}).reads, ['bait']);
  assert.deepEqual(reckon({how:'bait',pile,play:'7H 7S'}).reads, ['bait','hayride']);
  assert.deepEqual(reckon({how:'bait',pile,play:'7H 7S',hand:'7H 7S'}).reads, ['bait','hayride','lastword']);
  assert.deepEqual(reckon({how:'catch',pile:pile+' 8H',hand:'3C'}).reads, ['catch']);
});

test('Farm guide, markets and Tractor Cards cover the new moves', () => {
  for (const id of ['cuckoo','hayride']) {
    assert.ok(lieTopics.find(x=>x.id===id)?.examples.length);
    const run = Run.start({game:'lie',seed:'HAY'});
    run.addItem('god', 'g_'+id);
    const reload = Run.load(run.save());
    assert.ok(reload.useItem(0).ok);
    assert.equal(reload.levelOf(id),2);
  }
  const r = Run.start({game:'lie',deck:'singles',seed:'TEST'});
  assert.ok(!LIE.godUseful(r, LIE.gods.g_cuckoo));
  assert.ok(!LIE.jokerFits(r,'calf_yoke'));
  r.addJoker('extra_finger');
  assert.ok(LIE.godUseful(r, LIE.gods.g_cuckoo));
  assert.ok(LIE.jokerFits(r,'calf_yoke'));
  r.s.cards = r.s.cards.slice(0,13);
  assert.ok(!LIE.godUseful(r, LIE.gods.g_cuckoo));
});

test('Switchback Trail compares with your previous claim even across a save', () => {
  const t = sit({deck:'switchback',due:7});
  assert.deepEqual(step(reckon({t,play:'7S'})), []);
  t.turnTo(0);
  say(t,'9H KS');
  const u=LIE.Table.load(t.save());
  assert.deepEqual(step({e:of(settled(u),'score')[0]}), [1.5]);
  u.turnTo(0);
  assert.deepEqual(step(reckon({t:u,play:'7H 7D'})), [.75]);
  assert.deepEqual(step(reckon({deck:'switchback',how:'bait',before:t=>{t.s.lastN=3;}})), [1.5]);
  assert.deepEqual(step(reckon({deck:'switchback',how:'catch',before:t=>{t.s.lastN=3;}})), []);
});

test('Windrows pays for large calls and draws at most two extra cards on a miss', () => {
  for (const how of ['catch','bait']) {
    assert.deepEqual(step(reckon({deck:'windrows',how,pile:'2D 3S 4D 5H 6S'})), [1.5]);
    assert.deepEqual(step(reckon({deck:'windrows',how,pile:'2D 3S 4D 5H'})), []);
  }
  const wrong = well => reckon({deck:'windrows',how:'catch',due:2,hand:'9H 9C',well}).t;
  assert.equal(wrong('3D 4D 5D').you.hand.length,5);
  assert.equal(wrong('3D').you.hand.length,4);
  assert.equal(wrong('').you.hand.length,3);
});

test('Two wins on different qualifying decks unlock each new farm deck', () => {
  const p=Profile.load(null);
  for (const [name,first,second] of [['switchback','eggbasket','stampede'], ['windrows','scarecrow','high']]) {
    assert.ok(!p.open('lie','decks',name));
    p.s.lie.marks[first]=8;
    assert.equal(p.goal('lie','decks',name).have,1);
    assert.ok(!p.open('lie','decks',name));
    p.s.lie.marks[second]=1;
    assert.equal(p.goal('lie','decks',name).have,2);
    p.unlock('lie');
    assert.ok(p.open('lie','decks',name));
  }
});
