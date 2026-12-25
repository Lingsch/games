import test from 'node:test';
import { assert, SLAP, LIE, Run } from './helpers.mjs';

for (const G of [SLAP, LIE]) {
  const start = (seed='STAR144') => Run.start({ game:G.id, seed });
  test(G.id + ' all ten Legendaries can be found in ordinary Curses offers', () => {
    const found = new Set();
    for (const seed of [144,793,1047,1339,1522,1656,2438,3351,4197,4574]) {
      const r = start('STAR'+seed);
      assert.equal(r.skipTable().omen, 'o_grave');
      const i = r.jar().cards.findIndex(c => c.id==='c_soul');
      assert.ok(r.take(i).ok);
      assert.equal(r.s.jokers.length, 1);
      const id = r.s.jokers[0].id;
      assert.equal(G.jokers[id].r, 'L');
      found.add(id);
    }
    assert.equal(found.size, 10);
    assert.deepEqual(found,new Set(Object.keys(G.jokers).filter(k=>G.jokers[k].r==='L')));
  });

  test(G.id + ' the cheapest joker can give up its no-slot finish to a Legendary in a full row', () => {
    for(const full of [true,false]){
      const r=start();
      const items=Object.values(G.jokers).filter(x=>x.r!=='L').sort((a,b)=>a.price-b.price);
      const cheap=r.addJoker(items[0].id,{finish:'ka'});
      for(const j of items.slice(-5)) if(full) r.addJoker(j.id);
      const n=r.s.jokers.length;
      assert.equal(r.jokerSpace(),full?0:5);
      r.skipTable();
      const result=r.take(r.jar().cards.findIndex(c=>c.id==='c_soul'));
      assert.ok(result.ok);
      assert.equal(r.s.jokers.length,n);
      assert.ok(!r.s.jokers.some(j=>j.key===cheap.key));
      const last=r.s.jokers.at(-1);
      assert.equal(G.jokers[last.id].r,'L');
      assert.equal(last.finish,full?'ka':null);
      assert.equal(r.jokerSpace(),full?0:4);
    }
  });
}

test('The farm uses Tractor Cards for all fifteen moves and retains item IDs on reload', () => {
  for (const pool of Object.values(LIE)) if (pool && typeof pool==='object') {
    for (const d of Object.values(pool)) for(const k of ['name','line','text','goal','label']) {
      if (typeof d?.[k]==='string') assert.doesNotMatch(d[k],/\bgods?\b/i);
    }
  }
  assert.equal(LIE.jars.god.label,'Tractor Cards');
  assert.equal(LIE.jars.god_big.label,'Tractor Cards');
  assert.equal(SLAP.jars.god.label,'God cards');
  assert.equal(Object.keys(LIE.gods).length,15);
  assert.deepEqual(new Set(Object.keys(LIE.combos)), new Set(Object.values(LIE.gods).map(d=>d.combo)));
  for (const {id,combo} of Object.values(LIE.gods)) {
    const run=Run.start({game:'lie',seed:'FIELD'});
    run.addItem('god',id);
    const r=Run.load(run.save());
    const before=r.levelOf(combo);
    assert.ok(r.useItem(0).ok);
    assert.equal(r.levelOf(combo),before+1);
    assert.equal(r.s.stats.godsUsed,1);
  }
});
