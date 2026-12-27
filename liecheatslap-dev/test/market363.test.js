import test from 'node:test';
import assert from 'node:assert/strict';
import {GAMES,Profile,Run} from '../src/core/index.js';

const target = {joker:45,spell:20,god:20,curse:10,legend:5};
for (const [game,G] of Object.entries(GAMES)) {
  const category = g => g.kind==='joker' && G.jokers[g.id].r==='L' ? 'legend' : g.kind==='combo' ? 'god' : g.kind;
  const profile = Profile.load();
  test(game+' rolls each market slot and refresh from the same five categories',()=>{
    const rates = [[],[]];
    for (const deck of Object.keys(G.decks)) for (let heart=1;heart<=8;heart++) {
      const r=Run.start({game,deck,heart,seed:'STOCK363/'+deck+'/'+heart,gold:1000});
      r.s.firstMarket=true;
      r.s.gate=1+heart%8;
      for (let round=0;round<3;round++) {
        r.s.round=round;
        r.openShop();
        for (const refresh of [0,1]) {
          if (refresh) assert(r.reroll().ok);
          const goods=r.s.shop.goods;
          assert.equal(goods.length,2);
          assert.equal(new Set(goods.map(g=>g.kind+'/'+g.id)).size,2);
          for (const [index,g] of goods.entries()) {
            const kind=category(g);
            rates[refresh].push(kind);
            if (g.kind==='joker') assert(G.jokerFits(r,g.id));
            if (g.kind==='combo') assert(G.combosToLearn(r).includes(g.id));
            if (g.kind==='god') assert(G.godUseful(r,G.gods[g.id]));
            if (g.tablesLeft) {
              assert.equal(kind,'joker');
              assert(index===1 && !refresh && heart>=3 && r.s.gate>=2);
            }
          }
        }
      }
    }
    for (const offers of rates) {
      for (const [kind,percent] of Object.entries(target)) {
        const actual=100*offers.filter(k=>k===kind).length/offers.length;
        assert(Math.abs(actual-percent)<3.5,kind+' observed '+actual+'%');
      }
    }
  });
  test(game+' direct Legendary and curse offers remain purchasable with a full character row',()=>{
    const r=Run.start({game,seed:'BUY363',gold:1e6,profile});
    for(const j of Object.values(G.jokers).filter(j=>j.r==='C').slice(0,5)) r.addJoker(j.id);
    assert.equal(r.jokerSpace(),0);
    r.openShop();
    const available = Object.values(G.jokers).filter(j=>j.r==='L'&&!r.s.locked.includes(j.id));
    assert.equal(available.length,1);
    const seen=new Set();
    for(let i=0;i<200 && seen.size<2;i++) {
      assert(r.reroll().ok);
      for(const g of r.shop().goods) {
        const kind=category(g);
        if(!['curse','legend'].includes(kind) || g.finish==='ka') continue;
        const loaded=Run.load(r.save());
        assert(g.name && g.text && g.can);
        assert.equal(loaded.shop().goods.find(x=>x.key===g.key).id,g.id);
        if(kind==='legend'){
          assert.equal(g.id,available[0].id);
          assert.equal(loaded.buy(g.key).why,'room');
          const q=loaded.tradeQuote(g.key,0);
          assert(q.ok && loaded.trade(g.key,0).ok);
          assert.equal(loaded.s.gold,r.s.gold-q.net);
          assert.equal(loaded.s.jokers.length,5);
          assert.equal(loaded.s.jokers[0].id,g.id);
        } else {
          assert(loaded.buy(g.key).ok);
          assert.equal(loaded.s.items[0].kind,'curse');
          assert.equal(loaded.s.items[0].id,g.id);
          assert.equal(loaded.s.gold,r.s.gold-g.price);
        }
        assert.equal(loaded.buy(g.key).why,'sold');
        seen.add(kind);
      }
    }
    assert.equal(seen.size,2);
  });
  test(game+' empty or already-owned Legendary pools leave full, distinct stock',()=>{
    const r=Run.start({game,seed:'EMPTY363',gold:1e6,profile});
    r.openShop();
    const id=r.recruitPool('L')[0].id;
    for(const owned of [true,false]) {
      if(owned) r.addJoker(id);
      else {r.destroyJoker(r.s.jokers[0].key);r.s.locked.push(id);}
      for(let i=0;i<120;i++){
        assert(r.reroll().ok);
        const goods=r.s.shop.goods;
        assert.equal(goods.length,2);
        assert(goods.every(g=>category(g)!=='legend'));
        assert.equal(new Set(goods.map(g=>g.kind+'/'+g.id)).size,2);
      }
    }
  });
}
