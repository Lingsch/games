import test from 'node:test';
import {assert,run,Run} from './helpers.mjs';
for(const game of ['lie','slap']){
  test(game+' first market always provides a usable common',()=>{
    for(let k=0;k<30;k++){
      const r=run({game,seed:'S'+k});
      r.openShop();
      const first=r.shop().goods[0];
      assert.equal(first.kind,'joker');
      assert.equal(r.game.jokers[first.id].r,'C');
      assert.ok(!first.tablesLeft && r.game.jokerFits(r,first.id));
    }
  });
  test(game+' rental persists for three played tables across reloads',()=>{
    let r,g;
    for(let i=0;i<100;i++){
      r=run({game,seed:'RENT'+i,heart:3,gold:60});
      r.cheat({gate:2,round:0});r.openShop();
      g=r.shop().goods.find(x=>x.tablesLeft);
      if(g)break;
    }
    assert.ok(g);assert.ok(!r.shop().goods[0].tablesLeft);
    assert.ok(r.buy(g.key).ok);assert.equal(r.worth('joker',0),0);
    r.leave();
    for(let n=3;n>0;n--){
      r=Run.load(r.save());
      assert.equal(r.s.jokers[0].tablesLeft,n);
      r.sit().give({score:1e9});
      const res=r.settle();assert.ok(res.won);
      assert.equal(res.did.some(d=>d.type==='expired'),n===1);
      r.leave();
    }
    assert.equal(r.s.jokers.length,0);
  });
}
