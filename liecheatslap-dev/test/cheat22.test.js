import test from 'node:test';
import assert from 'node:assert/strict';
import { CHEAT, Profile, Run } from '../src/core/index.js';
import { Table } from '../src/core/cheat/table.js';
import { parseCards } from '../src/core/cards.js';
import { CHEAT_MOVES } from '../src/core/cheat/guide.js';

const legends=['marigold','raven','mesa','maverick','grizzly'];
const start=(o={})=>Run.start({game:'cheat',seed:'PRAIRIE',...o});
const play=(...amulets)=>Table.start({seed:'CREEK',bet:1e6,amulets});
function deal(t,hand='KH 9S',dealer='10C 7D',extra={}){
  if(t.s.phase==='result')assert.ok(t.next());
  Object.assign(t.s,{hand:parseCards(hand,'p'),dealer:parseCards(dealer,'d'),count:0,...extra});
  assert.ok(t.stand());
  return t.s.last;
}

test('All four new shoes play at every difficulty and preserve the shared shoe on resume',()=>{
  for(const [deck,n] of [['crossroads',52],['silverline',52],['faro',40],['redrock',26]]){
    for(let heart=1;heart<=8;heart++){
      const r=start({deck,heart});
      assert.equal(r.s.cards.length,n);
      const t=r.sit();
      assert.equal(t.s.shoe.length,n-5);
      assert.deepEqual(Run.load(r.save()).table.view(),t.view());
      if(deck==='silverline')assert.equal(t.cost(),3);
    }
  }
  const cards=id=>CHEAT.decks[id].recipe();
  assert.equal(cards('crossroads').filter(c=>c.mark==='spur').length,6);
  assert.equal(cards('crossroads').filter(c=>c.mark==='mine').length,8);
  assert.equal(cards('silverline').filter(c=>c.up==='natron').length,12);
  assert.equal(cards('faro').filter(c=>c.rank===7).length,8);
  assert.equal(cards('redrock').filter(c=>c.up==='alabaster').length,2);
});
test('New Legendary rewards stay gated until their own career milestones',()=>{
  const profile=Profile.load();
  const r=start({profile});
  for(const id of legends){
    assert.equal(CHEAT.jokers[id].r,'L');
    assert.equal(profile.open('cheat','jokers',id),false);
    assert.ok(r.s.locked.includes(id));
  }
  for(let n=0;n<75;n++)assert.ok(!legends.includes(r.make('joker',null,{rarity:'L'}).id));
  const g=profile.s.cheat;
  for(const d of Object.keys(CHEAT.decks))g.marks[d]=6;
  g.combos.turnabout=160;
  g.stats.rounds=750;
  profile.unlock('cheat');
  for(const id of legends)assert.ok(profile.open('cheat','jokers',id),id);
  assert.ok(legends.every(id=>!start({profile}).s.locked.includes(id)));
});
test('Turnabout requires an immediate clean comeback and levels with its Wanted Poster',()=>{
  const r=start();
  r.addItem('god','wanted_turnabout');
  assert.ok(r.useItem(0).ok);
  assert.ok(CHEAT_MOVES.find(c=>c.id==='turnabout').examples.length);
  const t=r.sit();
  t.s.bet=1e6;
  assert.equal(deal(t,'8H 9C','9C 9D').outcome,'loss');
  const next=Run.load(r.save()).table;
  const step=deal(next).steps.find(x=>x.id==='turnabout');
  assert.deepEqual([step.chips,step.mult],[14,2]);
  assert.equal(deal(next,'10S 8C','10H 8D').outcome,'push');
  assert.ok(!deal(next).steps.some(x=>x.id==='turnabout'));
  assert.equal(deal(next,'10C 7H 9D').outcome,'bust');
  assert.ok(!deal(next,'10D 9C','10H 8D',{swapped:true}).steps.some(x=>x.id==='turnabout'));
});
test('Marigold, Raven, Maverick and Grizzly use sleeve, count, stand and final dealer totals',()=>{
  function bonus(joker,hand,dealer,extra){
    const t=play();
    t.give({joker});
    const v=deal(t,hand,dealer,extra);
    return v.steps.filter(x=>x.id===joker);
  }
  const sleeve=c=>parseCards(c,'s')[0];
  const may=bonus('marigold','KH 8C','KS 7H',{sleeve:sleeve('3H')});
  assert.deepEqual([may[0].xmult,may[1].gold],[2.5,1]);
  assert.equal(bonus('marigold','KH 8C','KS 7H',{sleeve:sleeve('3H/basalt')}).length,0);
  assert.equal(bonus('raven','KH 8C','2D 10S 5H',{count:-1})[0].xmult,3);
  assert.equal(bonus('raven','KH 8C','KS 7H',{count:1,swapped:true})[0].xmult,3);
  assert.equal(bonus('raven','KH 8C','KS 7H',{count:0}).length,0);
  assert.equal(bonus('maverick','6H QC 2H')[0].xmult,4);
  assert.equal(bonus('maverick','9C 10H')[0].xmult,4);
  assert.equal(bonus('maverick','KC 10H').length,0);
  assert.equal(bonus('grizzly','KH 7C','6H 8D 10S')[0].xchips,2);
  assert.equal(bonus('grizzly','KH 7C','6H 9D 10S')[0].xchips,4);
});
test('Mesa Jo can fill a newly freed slot once per table and her bonus caps at 24',()=>{
  const r=start();
  r.addJoker('mesa');
  r.addItem('god','wanted_honest'); r.addItem('god','wanted_crook');
  const t=r.sit();
  t.s.bet=1e6;
  const hand='2C 2H 4H 4C 5S 3D';
  assert.equal(deal(t,hand,'10C 9D').steps.find(x=>x.id==='mesa').mult,24);
  assert.ok(r.useItem(0).ok);
  deal(t,hand,'10C 9D');
  assert.equal(r.s.items[1].kind,'spell');
  assert.ok(r.useItem(0).ok);
  const again=Run.load(r.save());
  deal(again.table,hand,'10C 9D');
  assert.equal(again.s.items.length,1);
});
test('Make Change protects existing bonuses, Blue Steel keeps existing brands intact',()=>{
  const r=start();
  const king=r.s.cards.find(c=>c.rank===13), other=r.s.cards.find(c=>c.rank===8);
  Object.assign(king,{up:'gold',mark:'shade',seal:'red'});
  other.up='basalt';
  r.addItem('spell','s_westpair');
  r.addItem('spell','s_westbrand');
  assert.ok(!r.useItem(0,[other.id]).ok);
  assert.ok(r.useItem(0,[king.id]).ok);
  const added=r.s.cards.at(-1);
  assert.deepEqual([king.rank,king.seal,king.up,king.mark],[6,'red','gold','shade']);
  assert.deepEqual([added.rank,added.suit,added.up,added.seal,added.mark],[4,king.suit,null,null,undefined]);
  assert.ok(!r.useItem(0,[king.id]).ok);
  assert.ok(r.useItem(0,[added.id]).ok);
  assert.equal(added.seal,'blue');
});
test('Hot Money and Overtime wait until the next table, survive saves and cannot stack',()=>{
  const r=start({gold:0});
  r.addItem('spell','s_westdraw');
  r.addItem('spell','s_westbargain');
  assert.ok(!r.useItem(0).ok);
  assert.ok(r.useItem(1).ok);
  assert.equal(r.s.gold,4);
  assert.ok(r.useItem(0).ok);
  assert.equal(r.s.gold,0);
  r.s.gold=8;
  for(const id of ['s_westdraw','s_westbargain'])assert.ok(!r.check('spell',id).ok);
  const again=Run.load(r.save()), t=again.sit();
  assert.deepEqual([t.s.deals,t.s.heat],[10,2]);
  assert.ok(!again.s.hotMoney && !again.s.overtime);
  t.give({score:9999});
  again.settle();
  again.leave();
  const next=again.sit();
  assert.deepEqual([next.s.deals,next.s.heat],[9,CHEAT.rivals[next.s.rivals[0].id].startHeat||0]);
});
test('Pocket Watch refunds exactly one push, including on the last deal',()=>{
  const t=play('pocketwatch');
  t.s.deal=t.s.deals;
  assert.equal(deal(t,'10H 9S','10D 9C').outcome,'push');
  assert.equal(t.s.phase,'result');
  const saved=Table.load(t.save());
  assert.equal(deal(saved,'10H 9S','10D 9C').outcome,'push');
  assert.equal(saved.s.phase,'over');
  assert.equal(saved.s.deals,10);
});
test('Hatband and Spyglass trigger once while Matchbook uses heat before cooling',()=>{
  const t=play('hatband','matchbook','telescope');
  const first=deal(t,'10H 9S','10D 8C',{count:-4,swapped:true,heat:5});
  assert.equal(first.gold,1);
  assert.equal(first.steps.find(x=>x.id==='matchbook').chips,25);
  assert.equal(t.s.heat,4);
  const again=deal(t,'10H 9S','10D 8C',{count:4,swapped:true,heat:5});
  assert.equal(again.gold,0);
  assert.equal(t.s.heat,5);
});
test('Saloon Chalk carries surplus XP through a level and counts the actual use only once',()=>{
  const t=play('chalk');
  t.s.combos.payday={level:2,xp:5,uses:11};
  deal(t,'KS 9S','10C 7D');
  assert.deepEqual(t.s.combos.payday,{level:3,xp:1,uses:12});
  assert.equal(t.s.combos.flush.xp,2);
  deal(t,'KS 9S','10C 7D');
  assert.equal(t.s.combos.flush.xp,3);
});
