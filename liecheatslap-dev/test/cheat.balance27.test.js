import test from 'node:test';
import assert from 'node:assert/strict';
import { Run } from '../src/core/index.js';
import { parseCards } from '../src/core/cards.js';

function start(...ids) {
  const r=Run.start({game:'cheat',seed:'PAYDIRT'});
  for(const id of ids) assert.ok(r.addJoker(id));
  r.sit().s.bet=1e7;
  return r;
}

function deal(r,hand,{count=0,swapped=false,dealer='10C 8D'}={}) {
  const t=r.table;
  if(t.s.phase==='result') assert.ok(t.next());
  Object.assign(t.s,{hand:parseCards(hand,'p'),dealer:parseCards(dealer,'d'),count,swapped});
  assert.ok(t.stand());
  return t.s.last;
}

test('Handbill excludes Payday and Saddle Horn counts all winning cards',()=>{
  const r=start('saddle','handbill');
  for(const [hand,n] of [['10S 9H',2],['2H 3D 5C 10S',4]]) {
    const result=deal(r,hand);
    assert.equal(result.steps.find(x=>x.id==='saddle').chips,n*8);
    assert.equal(result.steps.find(x=>x.id==='handbill').mult,result.combos.length-1);
  }
});

test('Grace and Maverick cover distinct winning totals',()=>{
  const r=start('grace','maverick');
  for(const [hand,id,mult] of [['10S 9H','maverick',4],['10S QH','grace',3],['AS QH','grace',3]]) {
    const result=deal(r,hand);
    assert.deepEqual(result.steps.filter(x=>x.by==='joker').map(x=>[x.id,x.xmult]),[[id,mult]]);
  }
});

test('Pay Dirt and Stray Dog pay only on their first two qualifying wins each',()=>{
  let r=start('pan','stray');
  const hand='2H 3D 5C 10S';
  assert.equal(deal(r,hand,{count:-2,dealer:'AS KS'}).outcome,'loss');
  assert.equal(deal(r,'10S 9H',{count:-1}).gold,0);
  assert.equal(deal(r,hand,{count:-2,swapped:true}).gold,2);
  assert.equal(deal(r,hand,{count:-2}).gold,4);
  r=Run.load(r.save());
  assert.equal(deal(r,hand,{count:-3}).gold,2);
  assert.equal(deal(r,hand,{count:-3}).gold,0);
  assert.equal(r.table.s.earned,8);
  r.table.give({score:1e8});
  assert.ok(r.settle().won);
  r.leave();
  r.sit();
  assert.equal(deal(r,hand,{count:-2}).gold,4);
});

test('Mirror Twins and Canyon Echo each get two payouts without spending the original’s allowance',()=>{
  for(const ids of [['twins','pan'],['stray','echo']]) {
    let r=start(...ids);
    for(const amount of [4,4,0]) {
      assert.equal(deal(r,'2H 3D 5C 10S',{count:-2}).gold,amount);
      r=Run.load(r.save());
    }
  }
});

test('The Bluff pays once per win and only for an entire table without swaps',()=>{
  for(const [boss,swaps,win,expected] of [[false,0,true,2],[true,0,true,8],[false,1,true,0],[true,1,true,0],[false,0,false,0]]) {
    const r=start('bluff'), t=r.table;
    t.s.gatekeeper=boss?'warden':null;
    t.s.stats.swaps=swaps;
    if(win) t.give({score:1e8});
    else {
      t.s.deals=t.s.deal;
      deal(r,'9C 7H 8D');
    }
    const lines=r.settle().lines.filter(x=>x.why==='joker');
    assert.deepEqual(lines.map(x=>x.amount),expected?[expected]:[]);
  }
});
