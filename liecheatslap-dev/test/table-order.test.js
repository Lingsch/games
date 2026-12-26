import test from 'node:test';
import { assert, run, Run } from './helpers.mjs';

test('Reordering copies preserves a paid charge without letting another ability spend it', () => {
  let r = run({game:'slap',gold:12});
  const [copy] = ['your_own_shadow','ferryman','atum'].map(id=>r.addJoker(id));
  let t = r.sit();
  const start = t.s.gold;
  assert(t.use(0));
  assert.equal(t.s.gold,start - 3);
  assert.equal(t.s.saved[copy.key],true);
  assert(r.move(1,2).ok);
  assert.equal(t.tapped(0).as,'atum');
  assert.equal(t.use(0),false);
  assert.equal(t.s.saved[copy.key],undefined);
  const pile = [];
  const score = () => t.fx.run(t.tapped(0),'pile',{t,s:{how:'slap',xmult:x=>pile.push(x)}});
  score();
  assert.deepEqual(pile,[]);
  r = Run.load(r.save());
  t = r.table;
  assert(r.move(2,1).ok);
  assert.equal(t.s.saved[copy.key],true);
  score(); score();
  assert.deepEqual(pile,[3]);
  assert.equal(t.use(0),false);
});

test('Swapping Lie copies cannot rearm a one-shot shield or confuse its flag with a different power', () => {
  const r = run({game:'lie'});
  ['mimic_ibis','sworn_witness','loose_floor_stone'].forEach(id=>r.addJoker(id));
  const t = r.sit(), use = k=>t.fx.run(t.tapped(0),k,{t});
  assert(use('shield'));
  assert(r.move(1,2).ok);
  assert(use('swallow'));
  assert(r.move(1,2).ok);
  assert.equal(use('shield'),false);
  assert(r.move(1,2).ok);
  assert.equal(use('swallow'),false);
});

test('Live moves update both effect caches without modifying a deal, key, or settled score', () => {
  const r=run({game:'cheat'});
  ['twins','timetable','spurs'].forEach(id=>r.addJoker(id));
  const t=r.sit(), before=t.save();
  assert.equal(t.val('deals',0),2);
  assert.equal(r.val('deals',0),2);
  assert(!r.move(0,undefined).ok);
  assert(!r.move(0,.5).ok);
  assert(r.move(1,2).ok);
  assert.equal(t.val('deals',0),1);
  assert.equal(r.val('deals',0),1);
  before.jokers.push(...before.jokers.splice(1,1));
  assert.deepEqual(t.save(),before);
  assert.deepEqual(Run.load(r.save()).table.save(),before);
});
