import test from 'node:test';
import assert from 'node:assert/strict';
import {GAMES,Run} from '../src/core/index.js';
import {outlook} from '../src/core/outlook.js';
import {restartRun} from '../src/core/progress.js';

for (const game of Object.keys(GAMES)) {
  const start = (opts={}) => Run.start({game,seed:'WHEEL5',...opts});
  test(game+' grants two free refreshes, including across reloads, then uses normal escalating prices',()=>{
    const a=start();
    a.s.offer.omen='o_wheel';
    assert(a.skipTable().ok);
    a.sit().give({score:1e8});
    a.settle();
    assert.equal(a.s.shop.free,true);
    a.s.gold=0;
    assert.equal(a.shop().reroll,0);
    assert(a.reroll().ok);
    const b=Run.load(a.save());
    assert.equal(b.shop().reroll,0);
    assert(b.reroll().ok);
    assert.equal(b.shop().reroll,5);
    const saved=b.save();
    assert(!b.reroll().ok);
    assert.deepEqual(b.save(),saved);
    b.s.gold=10;
    assert(b.reroll().ok);
    assert.equal(b.s.gold,5);
    assert.equal(b.rerollPrice(),6);
    assert.equal(Run.load(b.save()).rerollPrice(),6);
  });
  test(game+' keeps 3.3 table prices on resume and restart and preserves 3.4 on its original runs',()=>{
    const a=start({curve:280,heart:6}), b=start({heart:6,curve:340});
    assert.equal(b.s.curve,340);
    assert.equal(a.offer().bet,b.offer().bet);
    for (const r of [a,Run.load(a.save()),restartRun(a)]) {
      assert.equal(r.s.curve,280);
      assert.deepEqual(outlook(r).finalBets,outlook(a).finalBets);
      assert.notDeepEqual(outlook(r).finalBets,outlook(b).finalBets);
    }
    assert.equal(restartRun(b).s.curve,340);
    assert.equal(start({mode:'classic'}).s.curve,undefined);
  });
  test(game+' has finite, rising endless gates with a gentler transition out of Gate 8',()=>{
    for (const id of Object.keys(GAMES[game].decks)) for(let heart=1;heart<=8;heart++) {
      const a=start({heart,deck:id});
      a.s.endless=true;
      let prev=a.targetAt(8,2);
      for (let g=9;g<=20;g++) {
        const small=a.targetAt(g,0),big=a.targetAt(g,1),boss=a.targetAt(g,2);
        assert(small<big&&big<boss);
        assert(Number.isFinite(boss)&&boss>prev,game+'/'+id+'/'+heart+'/'+g);
        prev=boss;
      }
      assert(Number.isFinite(a.targetAt(1000,2)));
    }
    const current=start(),legacy=start({curve:280});
    assert(current.targetAt(9,0)>current.betAt(8,2));
    assert(current.targetAt(9,0)<legacy.targetAt(9,0));
    assert(legacy.targetAt(12,0)>current.targetAt(12,0)*3);
  });
}
