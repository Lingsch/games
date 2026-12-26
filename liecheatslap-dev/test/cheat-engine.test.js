import test from 'node:test';
import assert from 'node:assert/strict';
import { CHEAT } from '../src/core/cheat/game.js';
import { Table, value, hilo } from '../src/core/cheat/table.js';
import { CHEAT_BASICS, CHEAT_MOVES, CHEAT_TIPS } from '../src/core/cheat/guide.js';
import { parseCards } from '../src/core/cards.js';
import { Run, GAME_LIST } from '../src/core/run.js';
import { act, play } from '../tools/cheatbot.mjs';
GAME_LIST.cheat=CHEAT;

const start=(seed='WILD',o={})=>Run.start({game:'cheat',seed,...o});
const hand=(player,other,sleeve,opts={})=>{
  const t=Table.start({seed:'winning',bet:1e7,...opts});
  t.s.hand=parseCards(player,'p');
  t.s.dealer=parseCards(other,'d');
  if(sleeve)t.s.sleeve=parseCards(sleeve,'s')[0];
  return t;
};
const sum=arr=>arr.reduce((a,b)=>a+b,0);

test('Cheat blackjack handles multiple aces, faces and rankless Lead',()=>{
  assert.deepEqual(value(parseCards('AH AD 9D')),{total:21,soft:true});
  assert.deepEqual(value(parseCards('AH AD 9D KD')),{total:21,soft:false});
  assert.deepEqual(value(parseCards('QH JD 8S/basalt')),{total:20,soft:false});
  assert.deepEqual(parseCards('AH 2S 6D 7C 9S 10H JD KD AC/basalt').map(hilo),[-1,1,1,0,0,-1,-1,-1,0]);
});
test('Cheat rescues a bust once, carries the eight forward and cools after a clean deal',()=>{
  const t=hand('10C 6S','KS 9D','5H');
  t.s.shoe.push(parseCards('8C','e')[0]);
  assert.equal(t.hit(),true);
  assert.equal(t.view().total,24);
  assert.equal(t.view().preview[2],21);
  assert.equal(t.hit(),false);
  assert.equal(t.swap(-1),false);
  assert.equal(t.swap(2),true);
  assert.equal(t.swap(0),false);
  assert.equal(t.view().heat,2);
  assert.equal(t.view().sleeve.rank,8);
  assert.equal(t.stand(),true);
  assert.equal(t.stand(),false);
  assert.equal(t.s.last.outcome,'win');
  assert.deepEqual(t.s.last.combos.map(c=>c.id),['payday','crook','perfect','rescue']);
  t.next();
  assert.equal(t.view().sleeve.rank,8);
  t.stand();assert.equal(t.s.heat,1);
});
test('Cheat inspection at threshold costs one deal, resets heat and keeps the sleeve',()=>{
  const t=hand('7H 10C','8S 10D','4D',{heart:8});
  t.s.heat=t.maxHeat()-t.cost();
  assert.equal(t.swap(0),true);
  assert.equal(t.view().phase,'result');
  assert.equal(t.s.last.outcome,'caught');
  assert.equal(t.s.sleeve.rank,4);
  assert.equal(t.s.score,0);
  assert.equal(t.s.heat,0);
  assert.equal(t.s.stats.caught,1);
  assert.equal(t.next(),true);
  assert.equal(t.next(),false);
  assert.equal(t.s.deal,2);
});
test('Cheat hole cards never enter Hi-Lo or Pocket Ledger before their reveal',()=>{
  const r=start();
  r.addJoker('ledger');
  const t=r.sit(), v=t.view();
  assert.equal(v.dealer[1],null);
  assert.equal(v.seen,4);
  assert.equal(v.count,sum([v.sleeve,...v.hand,v.dealer[0]].map(hilo)));
  assert.equal(sum(v.rankCount),v.shoe+1);
  const h=t.s.dealer[1], revealable=t.s.shoe.findIndex(c=>hilo(c)!==hilo(h));
  [t.s.dealer[1],t.s.shoe[revealable]]=[t.s.shoe[revealable],h];
  assert.deepEqual(t.view(),v);
  t.swap(0);
  assert.equal(t.view().count,v.count);
  assert.deepEqual(t.view().rankCount,v.rankCount);
  t.stand();
  const a=t.view();
  assert.equal(sum(a.rankCount),a.shoe);
  assert.equal(a.count,v.count+sum(a.dealer.slice(1).map(hilo)));
  assert.equal(a.last.count,v.count);
});
test('Cheat Pocket Ledger scoring uses the count at the decision, never the dealer reveal',()=>{
  for(const [count,hole,bonus] of [[3,'KC',true],[2,'6D',false]]){
    const t=hand('KH AD','JS '+hole,'10S');
    t.give({joker:'ledger'});
    t.s.count=count;
    t.stand();
    assert.equal(t.s.last.steps.some(step=>step.id==='ledger'&&step.mult===2),bonus);
  }
});
test('Cheat reshuffling excludes the held sleeve and recycles revealed cards once',()=>{
  const r=start('COUNT',{deck:'colt',rules:{deals:16}});
  r.addJoker('ledger');
  const t=r.sit();
  t.s.bet=1e7;
  while(t.s.phase!=='over'){
    const s=t.s,v=t.view(), cards=[...s.shoe,...s.hand,...s.dealer,s.sleeve,...s.discard];
    assert.equal(new Set(cards.map(c=>c.id)).size,24);
    assert.equal(cards.length,24);
    assert.equal(sum(v.rankCount),v.shoe+(v.phase==='play'?1:0));
    act(t);
  }
  assert.ok(t.s.reshuffles>0);
  assert.equal(t.s.stats.deals,16);
  assert.equal(t.s.why,'deals');
  assert.equal(r.settle().won,false);
  assert.equal(r.s.phase,'lost');
});
test('Cheat Classic has an honest push replay and ends on a decisive hand',()=>{
  const t=hand('AS 10D','AH KC',null,{classic:true});
  assert.equal(t.s.sleeve,null);
  assert.equal(t.swap(0),false);
  t.stand();
  assert.equal(t.s.last.outcome,'push');
  assert.equal(t.next(),true);
  t.s.hand=parseCards('7C 7H 7D');
  t.s.dealer=parseCards('AH 10C');
  t.stand();
  assert.equal(t.s.phase,'over');
  assert.equal(t.s.won,false);
  assert.equal(t.s.score,0);
});
test('Cheat special dealers affect stopping, tie rules and the heat shown before a decision',()=>{
  const t=hand('10C 9D','10S 9C','7C',{gatekeeper:'velvet'});
  t.stand(); assert.equal(t.s.last.outcome,'loss');
  const f=hand('10C 9D','AC 6C','7C',{gatekeeper:'judge'});
  f.stand(); assert.ok(f.s.dealer.length>2);
  f.next(); assert.equal(f.view().cost,3);
  const w=hand('10C 9D','AC 6C','7C');
  w.stand(); assert.equal(w.s.dealer.length,2);
  const b=hand('AH KC','AD 10S','7C',{gatekeeper:'velvet'});
  b.stand(); assert.equal(b.s.last.outcome,'push');
});
test('Cheat save and reload preserve hand, hidden cards, count and the next market',()=>{
  const a=start('WANTED');
  a.addJoker('wagon');
  a.addJoker('ledger');
  a.sit().swap(0);
  let b=Run.load(a.save());
  for(let i=0;i<100&&a.table.s.phase!=='over';i++){
    assert.deepEqual(b.table.view(),a.table.view());
    act(a.table);act(b.table);
    b=Run.load(b.save());
  }
  assert.deepEqual(a.settle(),b.settle());
  assert.deepEqual(a.shop(),b.shop());
  assert.deepEqual(a.save(),b.save());
});
test('Cheat levels all ten moves via Wanted Posters and links guide entries and bosses',()=>{
  const r=start('WANTED');
  assert.ok(CHEAT_BASICS.some(t=>t.id==='count-cards'));
  assert.deepEqual(CHEAT_MOVES.map(t=>t.id),Object.keys(CHEAT.combos));
  for(const {id,combo} of Object.values(CHEAT.gods)){
    r.addItem('god',id);
    assert.equal(r.useItem(0).ok,true);
    assert.equal(r.levelOf(combo),2);
  }
  for(const id of Object.keys(CHEAT.gatekeepers))assert.ok(CHEAT_TIPS[id]);
  assert.equal(Object.values(CHEAT.jokers).filter(j=>j.r==='L').length,10);
  assert.equal(Object.values(CHEAT.jokers).length,120);
  for(const group of ['spells','omens','curses','jars','amulets','materials','cartouches','finishes']){
    for(const def of Object.values(CHEAT[group])){
      assert.equal(typeof def.name,'string',def.id);
      assert.equal(typeof def.text,'string',def.id);
      assert.doesNotMatch(def.name+' '+def.text,/god card|tractor|egypt|farm box/i);
    }
  }
});
test('Cheat every joker and deck can resolve deterministic wins without corrupting scores',()=>{
  for(const id of Object.keys(CHEAT.jokers)){
    const t=hand('AH KC','9S 8D','2C');
    t.give({joker:id});
    t.stand();
    assert.ok(Number.isFinite(t.s.score)&&t.s.score>0,id);
  }
  for(const deck of Object.keys(CHEAT.decks)) for(let heart=1;heart<=8;heart++){
    const r=start('CAMP',{heart,deck});
    const t=r.sit();
    for(let i=0;i<300&&t.s.phase!=='over';i++)assert.ok(act(t));
    assert.ok(r.settle());
  }
});
test('Cheat deterministic bot completes a whole eight-gate run with normal markets',()=>{
  const outcomes=Array.from({length:6},(_,i)=>play({seed:'HOLD'+i}));
  assert.ok(outcomes.some(s=>s.phase==='won'&&s.stats.keepers===8&&s.stats.tables===24));
});

test('Cheat Boot Hill grants all ten legendary jokers from ordinary seeded offers',()=>{
  const found=new Set();
  for(const n of [144,793,1047,1339,1522,1656,2438,3351,4197,4574]){
    const r=start('STAR'+n);
    assert.equal(r.skipTable().omen,'o_grave');
    const i=r.jar().cards.findIndex(c=>c.id==='c_soul');
    assert.ok(r.take(i).ok);
    const id=r.s.jokers[0].id;
    assert.equal(CHEAT.jokers[id].r,'L');
    found.add(id);
    if(n===144)assert.equal(id,'grace');
  }
  assert.equal(found.size,10);
  const r=start();
  const cheap=r.addJoker('spurs',{finish:'ka'});
  for(const id of ['snake','baron','outlaw','denim','timetable'])r.addJoker(id);
  r.addItem('curse','c_soul');
  assert.ok(r.useItem(0).ok);
  assert.equal(r.jokerSpace(),0);
  assert.ok(!r.s.jokers.includes(cheap));
  assert.equal(r.s.jokers.at(-1).finish,'ka');
  assert.equal(CHEAT.jokers[r.s.jokers.at(-1).id].r,'L');
});
test('Cheat all run spells and curses execute against the shared deck and survive a save',()=>{
  for(const kind of ['spell','curse']){
    for(const def of Object.values(CHEAT[kind+'s'])){
      const r=start('MAGIC'+def.id);
      r.addJoker('lasso');
      r.addJoker('spurs');
      r.s.used='wanted_payday';
      assert.ok(r.addItem(kind,def.id));
      const targets=def.id==='s_westpair'?[r.s.cards.find(c=>c.rank===9).id]:['s_ace','s_split'].includes(def.id)?[r.s.cards.find(c=>c.rank===6).id]:r.s.cards.slice(0,def.targets?.max||0).map(c=>c.id);
      assert.equal(r.useItem(0,targets).ok,true,def.id);
      assert.ok(r.s.found[kind].includes(def.id));
      if(def.makes)for(const id of targets)assert.equal(r.s.cards.find(c=>c.id===id).up,def.makes);
      if(def.id==='s_names')assert.ok(r.s.items.length===2&&r.s.items.every(i=>CHEAT.gods[i.id]));
      if(def.id==='s_again')assert.equal(r.s.items[0].id,'wanted_payday');
      if(def.id==='s_forgetting')assert.equal(r.s.cards.length,50);
      if(def.id==='c_grave')assert.equal(r.s.cards.length,47);
      const count=r.s.cards.length;
      const t=Run.load(r.save()).sit();
      if(def.id==='c_thin')assert.equal(t.s.deals,8);
      assert.equal(t.view().shoe+5,count);
      while(t.s.phase!=='over')assert.ok(act(t));
    }
  }
});
test('Cheat Wanted Poster at table carries through settlement as the latest cast',()=>{
  const r=start();
  r.addItem('god','wanted_crook');
  r.useItem(0);
  r.addItem('god','wanted_honest');
  const t=r.sit();
  assert.ok(r.useItem(0).ok);
  assert.equal(t.s.combos.honest.level,2);
  while(t.s.phase!=='over')assert.ok(act(t));
  r.settle();
  assert.equal(r.s.used,'wanted_honest');
});
test('Cheat every Broker service works in a real market, including two-pick offers',()=>{
  for(const d of Object.values(CHEAT.jars)){
    const r=start('GIFT'+d.id,{gold:50});
    r.addJoker('lasso');
    r.addJoker('spurs');
    const t=r.sit();
    while(t.s.phase!=='over')assert.ok(act(t));
    assert.equal(r.settle().won,true);
    r.s.shop.jars[0].id=d.id;
    const offer=r.shop().jars[0], gold=r.s.gold;
    assert.ok(r.buy(offer.key).ok);
    assert.equal(r.s.gold,gold-offer.price);
    const snap=r.jar();
    assert.equal(snap.cards.length,d.size);
    assert.equal(snap.picks,d.picks);
    assert.equal(snap.name,'Broker · '+d.label);
    for(let i=0;i<d.picks;i++){
      const item=snap.cards[i];
      const len=item.kind==='mark'?1:CHEAT[item.kind+'s']?.[item.id]?.targets?.min||0;
      const targets=r.s.cards.filter(c=>!c.mark && (item.id!=='s_westpair'||c.rank>=8) && (!['s_split','s_ace'].includes(item.id)||c.rank>=2&&c.rank<=9)).slice(0,len).map(c=>c.id);
      assert.ok(r.take(i,targets).ok,d.id+' '+item.id);
    }
    assert.equal(r.s.phase,'shop');
    const change=snap.cards.slice(0,d.picks).reduce((n,it)=>n+(it.kind==='card'||['s_split','s_westpair'].includes(it.id)?1:it.id==='s_forgetting'?-1:it.id==='c_grave'?-5:0),0);
    assert.equal(r.s.cards.length,52+change);
    if(d.holds==='mark')assert.equal(r.s.cards.filter(c=>c.mark).length,d.picks);
    if(d.holds==='god')assert.equal(r.s.stats.godsUsed,d.picks);
    r.leave();
    assert.equal(r.s.phase,'offer');
  }
});
test('Cheat staged deck goals keep late decks locked after repeated Riverboat starts without cross-game spill',async()=>{
  const {Profile}=await import('../src/core/index.js');
  const profile=Profile.load(null);
  assert.equal(profile.open('cheat','decks','standard'),true);
  assert.equal(profile.open('cheat','decks','high'),false);
  for(let k=0;k<16;k++){
    const state=play({seed:'HOLD'+k});
    const run=Run.load(state);
    profile.record(run);
    profile.record(run); // do not bank the same run twice
  }
  assert.equal(profile.s.cheat.runs,16);
  assert.equal(profile.topHeart('cheat','standard'),2);
  assert.equal(profile.open('cheat','decks','bootleg'),true);
  assert.equal(profile.open('cheat','decks','sunset'),false);
  assert.equal(profile.open('cheat','decks','lastcall'),false);
  for(const id of Object.keys(CHEAT.decks)){
    if(id!=='standard')assert.equal(profile.topHeart('cheat',id),1);
  }
  assert.equal(profile.s.lie.runs,0);
  assert.equal(profile.s.slap.runs,0);
  assert.deepEqual(Profile.load(profile.save()).s,profile.s);
});
test('Cheat ACE104 tutorial seed saves 24 by swapping the eight',()=>{
  const t=start('ACE104').sit();
  assert.equal(t.view().total,16);
  assert.equal(t.view().sleeve.rank,5);
  t.hit();
  assert.equal(t.view().total,24);
  assert.equal(t.view().hand[2].rank,8);
  t.swap(2);
  assert.equal(t.view().total,21);
  assert.equal(t.view().sleeve.rank,8);
  t.stand();
  assert.equal(t.s.last.outcome,'win');
  assert.equal(t.s.last.points,174);
  assert.equal(t.s.won,false);
  assert.equal(t.s.phase,'result');
  const prior=start('ACE104',{curve:340}).sit();
  prior.hit(); prior.swap(2); prior.stand();
  assert.equal(prior.s.won,true);
  assert.equal(prior.s.last.points,637);
});

test('Cheat all 16 frontier marks pay on a winning player card, never on a hidden dealer card',async()=>{
  const {markSet,markPool}=await import('../src/core/marks.js');
  const expected={
    trail:{chips:18},badge:{mult:2},stake:{gold:1},rodeo:{replays:2},
    wheel:{mult:5},fence:{chips:35},cactus:{xmult:1.35},deputy:{mult:3},
    shade:{chips:35},spur:{mult:4},mine:{chips:32},bustsave:{xmult:1.6},
    trailboss:{chips:40},glassjaw:{xmult:1.65},twentyone:{xmult:1.4},streaker:{mult:5},
  };
  const r=start();
  assert.equal(r.s.cards.some(c=>c.mark),false);
  assert.deepEqual(new Set(markPool(r)),new Set(Object.keys(expected)));
  assert.equal(Object.keys(markSet('cheat')).length,16);
  for(const [mark,reward] of Object.entries(expected)){
    const t=hand(mark==='wheel'?'2C 3C 6H KD':'AC KH','10H 8D','7S',{gatekeeper:'warden'});
    const s=t.s;
    s.hand[0].mark=mark;
    s.dealer[1].mark=mark;
    s.swapped=mark==='cactus'||mark==='bustsave';
    s.rescue=mark==='bustsave';
    s.streak=8;
    s.heat=3;
    s.count=mark==='mine'?-1:1;
    t.stand();
    assert.equal(s.last.outcome,'win',mark);
    const steps=s.last.steps;
    assert.ok(!steps.some(step=>step.card===s.dealer[1].id),mark);
    if(mark==='rodeo'){
      assert.equal(steps.filter(st=>st.card===s.hand[0].id&&st.chips===11).length,2);
    } else {
      const step=steps.find(st=>st.mark===mark);
      assert.ok(step,mark);
      for(const [field,amount] of Object.entries(reward))assert.equal(step[field],amount,mark);
    }
    const losing=hand('5H 8C','KH 9C','7D');
    losing.s.hand[0].mark=mark;
    losing.stand();
    assert.equal(losing.s.last.points,0);
    assert.equal(losing.s.last.gold,0);
    assert.equal(losing.s.last.steps.length,0);
  }
});
test('Cheat 15 trials start with their own rules, reload, end and leave regular unlocks alone',async()=>{
  const {TRIALS}=await import('../src/content/trials.js');
  const {Profile}=await import('../src/core/index.js');
  const profile=Profile.load(null), before=profile.save();
  assert.equal(TRIALS.cheat.length,15);
  assert.equal(new Set(TRIALS.cheat.map(t=>t.id)).size,15);
  for(const trial of TRIALS.cheat){
    const {id,deck,gold,gates,rules,jokers,heart}=trial;
    assert.ok(CHEAT.decks[deck],id);
    assert.equal(gates,8);
    const r=start('TRIAL'+id,{mode:'trial',deck,heart,gates,gold,rules,profile});
    r.s.trial=id;
    for(const joker of jokers){
      assert.ok(CHEAT.jokers[joker],joker);
      r.cheat({joker});
    }
    assert.equal(r.s.gold,gold??4);
    const t=r.sit();
    for(const [k,v] of Object.entries(rules))assert.equal(t.s.rules[k],v,id);
    assert.deepEqual(t.s.jokers.map(j=>j.id),jokers);
    const again=Run.load(r.save());
    assert.deepEqual(again.table.view(),t.view(),id);
    let tables=0;
    while(again.s.phase==='table'){
      const table=again.table;
      while(table.s.phase!=='over')assert.ok(act(table));
      assert.ok(again.settle());
      tables++;
      assert.ok(tables<=24,id);
      if(again.s.phase==='shop'){again.leave();again.sit();}
    }
    assert.ok(['won','lost'].includes(again.s.phase));
    assert.deepEqual(profile.record(again),[]);
  }
  assert.deepEqual(profile.save(),before);
});
