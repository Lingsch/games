import test from 'node:test';
import assert from 'node:assert/strict';
import { CHEAT, Profile, Run } from '../src/core/index.js';
import { Table } from '../src/core/cheat/table.js';
import { parseCards, cardShort } from '../src/core/cards.js';
import { markSet } from '../src/core/marks.js';
import { CHEAT_TIPS } from '../src/core/cheat/guide.js';

const start = (deck, heart=1, extra={}) => Run.start({ game:'cheat', seed:'SILVER', deck, heart, ...extra });
const table = (deck, heart, extra) => start(deck,heart,extra).sit();

test('Cheat has 36 independent shoes with unique card ids and visible samples drawn from each shoe',()=>{
  const {decks,materials,cartouches}=CHEAT, seen=new Set();
  assert.equal(Object.keys(decks).length,36);
  for(const d of Object.values(decks)){
    const cards=d.recipe();
    assert.equal(d.n,cards.length,d.name);
    assert.equal(new Set(cards.map(c=>c.id)).size,d.n,d.name);
    assert.ok(cards.length>=14,d.name);
    assert.ok(d.bets>0,d.name);
    for(const c of cards){
      assert.ok(c.rank>=1 && c.rank<=13,d.name);
      if(c.up)assert.ok(materials[c.up],d.name);
      if(c.mark)assert.ok(markSet('cheat')[c.mark],d.name);
      if(c.seal)assert.ok(cartouches[c.seal],d.name);
    }
    const label=c=>cardShort(c)+(c.up?'~'+c.up:'');
    const pool=cards.map(label);
    if(d.sample)for(const token of d.sample.split(' ')){
      const i=pool.indexOf(token);
      assert.ok(i!==-1,d.name+' '+token);
      pool.splice(i,1);
    }
    const signature=JSON.stringify([cards.map(c=>[label(c),c.mark,c.seal]).sort(),d.tableRules]);
    assert.ok(!seen.has(signature),d.name);
    seen.add(signature);
    cards[0].rank=0;
    assert.notEqual(d.recipe()[0].rank,0);
  }
});

test('Cheat unlocks Bootleg gradually and gates the rest by milestones with no circular dependencies',()=>{
  const p=Profile.load(), r=start('standard');
  const opened=()=>Object.keys(CHEAT.decks).filter(id=>p.open('cheat','decks',id));
  assert.deepEqual(opened(),['standard']);
  r.s.stats.rounds=17;
  p.record(r);
  assert.deepEqual(opened(),['standard']);
  r.s.stats.rounds=18;
  p.record(r);
  assert.deepEqual(opened(),['standard','bootleg']);
  r.s.stats.rounds=24;
  r.s.phase='won';
  r.s.result={won:true,why:'bet'};
  p.record(r);
  assert.deepEqual(opened(),['standard','bootleg']);
  const g=p.s.cheat;
  Object.assign(g.stats,{rounds:200,naturals:60,bustSaves:50});
  Object.assign(g.combos,{longshot:60});
  g.wins=10;
  g.marks.standard=3;
  for(let pass=0;pass<36;pass++){
    p.unlock('cheat');
    for(const id of opened())g.marks[id] ||= 1;
  }
  assert.deepEqual(opened(),Object.keys(CHEAT.decks));
  for(const d of Object.values(CHEAT.decks)){
    if(d.id!=='standard') assert.ok(d.goal && !d.goal.includes('undefined'),d.name);
  }
  assert.equal(p.open('slap','decks','queens'),false);
});

test('Challenge deck tradeoffs stack with badges, yield to custom settings, and survive a save',()=>{
  for(const [deck,deals,max,cost] of [['curfew',6,6,2],['patrol',8,3,2],['backdoor',6,4,1],['lastcall',5,4,2]]){
    const run=start(deck,8), t=run.sit(), v=t.view();
    assert.equal(v.deals,deals,deck);
    assert.equal(v.maxHeat,max,deck);
    assert.equal(v.cost,cost,deck);
    assert.deepEqual(v,Run.load(run.save()).table.view());
    const custom=table(deck,8,{mode:'custom',rules:{deals:12,maxHeat:9,cost:3}}).view();
    assert.deepEqual([custom.deals,custom.maxHeat,custom.cost],[12,9,3]);
    const plain=table(deck,8,{mode:'classic'}).view();
    assert.equal(plain.deals,1);
    assert.equal(plain.sleeve,null);
  }
});

test('All 30 regular dealers have distinct public rules. All 17 bosses have tips and logic',()=>{
  const list=Object.values(CHEAT.rivals), bosses=Object.values(CHEAT.gatekeepers);
  assert.equal(list.length,30);
  assert.equal(bosses.length,17);
  assert.equal(new Set([...list,...bosses].map(d=>d.id)).size,47);
  assert.equal(new Set(list.map(d=>d.habit)).size,30);
  for(const d of bosses){
    assert.ok(CHEAT_TIPS[d.id],d.id);
    assert.ok(CHEAT.keeperLogic[d.id],d.id);
  }
  for(const d of [...list,...bosses]){
    const make = () => Table.start({seed:'STOP',bet:1e6,
      gatekeeper:d.title?d.id:null, rivals:[{id:d.id,seat:1,name:d.name}]});
    const t=make();
    assert.equal(t.view().heat,d.startHeat||0,d.name);
    if(!d.title){
      const plain=Table.start({seed:'PLAIN',classic:true,rivals:[{id:d.id,name:d.name,seat:1}]});
      assert.doesNotMatch(plain.view().rule,/swap|heat/i,d.name);
    }
    if(d.watch){
      t.s.deal=d.watch;
      assert.equal(t.view().cost,3,d.name);
    }
    // An opening 10 and 9. Replace the 9 with another 9 to trigger the swap rule.
    for(const swapped of [false,true]){
      const h=make(), stop=swapped&&d.swapStop?d.swapStop:d.stop;
      h.s.heat=0;
      h.s.hand=parseCards('10C 9D','p');
      h.s.sleeve=parseCards('9H','s')[0];
      h.s.dealer=parseCards('AS '+(stop-11)+'S','d');
      if(swapped)h.swap(1);
      assert.equal(h.s.swapped,swapped);
      h.stand();
      assert.equal(h.s.dealer.length>2,!!(d.soft && !(swapped&&d.swapStop)),d.name);
    }
  }
});

test('Even Trail filters unreachable offers until the player changes the shoe',()=>{
  const r=start('even');
  const check=(possible,natural)=>{
    for(const id of ['perfect','drawdown','natural']){
      const expected=id==='natural'?natural:possible;
      assert.equal(CHEAT.godUseful(r,CHEAT.gods['wanted_'+id]),expected,id);
      assert.equal(CHEAT.levelIds(r).includes(id),expected,id);
    }
    assert.equal(CHEAT.jokerFits(r,'rope'),possible);
    assert.equal(CHEAT.jokerFits(r,'beacon'),possible);
  };
  check(false,false);
  r.addCard(parseCards('KS','extra')[0]);
  r.addCard(parseCards('5C/basalt','extra')[0]);
  check(false,false);
  r.addCard(parseCards('5D','extra')[0]);
  check(true,false);
  r.addCard(parseCards('AH','extra')[0]);
  check(true,true);
});
