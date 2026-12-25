import test from 'node:test';
import assert from 'node:assert/strict';
import { Run, GAMES } from '../src/core/index.js';

test('Promotions affect random offers and keep owned joker prices and progress intact', () => {
  const changes={
    slap: {U:{rope_maker:5,ripe_fig:4,date_cluster:5,tax_scribe:6},R:{gold_weigher:6,rowers_drum:6,rising_nile:6,grave_digger:6}},
    lie: {U:{nervous_laugh:5,night_porter:6,street_argument:5},R:{gold_tooth:6,hungry_goat:6,fine_collector:5}}
  };
  for(const [game,tiers] of Object.entries(changes))for(const [r,items] of Object.entries(tiers))for(const [id,price] of Object.entries(items)){
    const run=Run.start({game,seed:'KEEP'});
    const rng={pick:pool=>pool.find(x=>x.id===id) || pool[0]};
    assert.equal(run.make('joker',null,{rarity:r,rng}).id,id);
    assert.notEqual(run.make('joker',null,{rarity:r==='R'?'U':'C',rng}).id,id);
    const j=run.addJoker(id);
    if('n' in j.state) j.state.n=11;
    const resumed=Run.load(run.save()),owned=resumed.s.jokers[0];
    assert.deepEqual(owned,j);
    assert.equal(resumed.fullPrice(owned),price);
    assert.equal(resumed.sellPrice(owned),Math.floor(price/2));
  }
});
test('Every mode still has 120 distinct jokers and ten legends',()=>{
  for(const g of Object.values(GAMES)){
    const all=Object.values(g.jokers);
    assert.equal(all.length,120);
    assert.equal(all.filter(x=>x.r==='L').length,10);
    for(const j of all) assert.ok(g.jokerLogic[j.id] && j.text && ['C','U','R','L'].includes(j.r),j.id);
  }
});
