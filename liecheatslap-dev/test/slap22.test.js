import test from 'node:test';
import { assert, SLAP, Profile, table, lay, score, run } from './helpers.mjs';
import { whyWrong } from '../src/core/slap/combos.js';

test('Pyramid can be learned and upgraded. Gaps, wildcards and Basalt do not fill the sum', () => {
  const r = run();
  const god = SLAP.gods.g_pyramid;
  assert.equal(SLAP.godUseful(r, god), false);
  assert.ok(!SLAP.combosToLearn(run({deck:'faces'})).includes('pyramid'));
  assert.ok(SLAP.combosToLearn(r).includes('pyramid'));
  r.cheat({combo:'pyramid', god:god.id});
  assert.ok(SLAP.godUseful(r, god));
  assert.ok(r.useItem(0).ok);
  const t = r.sit();
  for (const cards of ['2S 7H 5D','AH QC 9C','2D 7S 5H','4C 10C 6C']) {
    assert.ok(lay(t,cards).found().some(c=>c.id==='pyramid'), cards);
  }
  for (const cards of ['2S 7H 5D/basalt','** 7H 7D','2D 7C 3C 5H','2H 5D 7C']) {
    assert.ok(!lay(t,cards).found().some(c=>c.id==='pyramid'), cards);
  }
  const s = score({ t:lay(t,'2S 7H 5D') });
  const step = s.e.steps.find(x=>x.id==='pyramid');
  assert.deepEqual([step.level,step.chips,step.mult], [2,50,7]);
  assert.equal(r.s.combos.pyramid.uses, 1);
});
test('Floodplain starts with Pyramid and Twin Crowns doubles each royal pair', () => {
  const r = run({deck:'floodplain'}), twin = run({deck:'twincrowns'});
  for (const d of [r,twin]) {
    assert.equal(d.s.cards.length,52);
    assert.equal(new Set(d.s.cards.map(c=>c.id)).size,52);
  }
  assert.equal(r.s.cards.filter(c=>[3,4,7].includes(c.rank)).length,24);
  assert.ok(SLAP.levelIds(r).includes('pyramid'));
  assert.ok(!SLAP.combosToLearn(r).includes('pyramid'));
  assert.ok(lay(r.sit(),'3C 7D 4H').found().some(c=>c.id==='pyramid'));
  assert.equal(twin.s.cards.filter(c=>c.rank>11).length,16);
  assert.ok(!twin.s.cards.some(c=>[1,11].includes(c.rank)));
});
test('Obelisk accepts either direction but excludes doubles. Both directions practice Run', () => {
  const r = run({ deck:'obelisk' }), t = r.sit();
  assert.deepEqual(SLAP.levelIds(r), ['run','challenge']);
  assert.equal(lay(t,'7C 7D').found().length, 0);
  assert.equal(lay(t,'JC QD KH').found()[0].id, 'climb');
  score({ t });
  assert.equal(lay(t,'8C 7S').found()[0].id, 'fall');
  score({ t });
  assert.equal(r.s.combos.run.uses, 2);
});
test('Sun Bark changes color in the middle round and explains misses', () => {
  for (const round of [0,1,2]) {
    const r = run({deck:'sunbark'}), color = round===1 ? 'black' : 'red';
    r.cheat({gate:1, round});
    const t = r.sit();
    assert.equal(t.s.rule.lastColor, color);
    assert.ok(t.view().rule.text.includes(color));
    lay(t, round===1 ? '7S 7H' : '7H 7S');
    assert.equal(whyWrong(t.live(),t.s.rule,t.known()),color);
    assert.equal(lay(t, '7C 7S/malachite').found()[0].id,'double');
  }
});
test('Slap unlock goals permit all new items and a new profile can already find Atum', () => {
  const p = Profile.load(null), g = p.s.slap;
  const decks = ['floodplain','twincrowns','obelisk','sunbark'];
  const legends = ['ptah','maat_scales','neith','khonsu'];
  assert.ok(p.open('slap','jokers','atum'));
  for(const d of decks)assert.ok(!p.open('slap','decks',d));
  for(const j of legends)assert.ok(!p.open('slap','jokers',j));
  for(const d of ['red','black','queens','kings','jacks','standard','descending'])g.marks[d] = 1;
  g.combos = {double:200,sandwich:200,pyramid:15};
  g.stats = {perfects:300,cleanKeepers:40,rounds:1000};
  p.unlock('slap');
  for(const d of decks)assert.ok(p.open('slap','decks',d), d);
  for(const j of legends)assert.ok(p.open('slap','jokers',j), j);
});
