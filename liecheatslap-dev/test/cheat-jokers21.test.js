import test from 'node:test';
import assert from 'node:assert/strict';
import { CHEAT, Profile, Run } from '../src/core/index.js';
import { Table } from '../src/core/cheat/table.js';
import { parseCards } from '../src/core/cards.js';
import { frontier } from '../src/art/frontier.js';

const ids=Object.keys(CHEAT.jokers).slice(45,115);
const start=()=>Run.start({game:'cheat',seed:'TRAIL'});
const fixtures={
  checkers:['10C 9H','chips',32],
  bandana:['10C 9S','mult',4],
  brush:['7H 8S 6S','chips',44],
  cattlepass:['AD 2H 8C','mult',6],
  hoe:['10S 9D','mult',4],
  crown:['JS QH','chips',40],
  duel:['9S 10C','mult',4],
  lookout:['10H 9C','chips',45,{dealer:'3C 6C 8S'}],
  bull:['10H 9C','mult',5],
  twenty:['KS 10C','chips',55],
  acesup:['10C 10S','chips',30,{swapped:true}],
  sunrise:['10S 9C','chips',60],
  embers:['10S 9C','chips',30,{heat:1}],
  bullseye:['10S 9C','mult',8],
  dust:['10S 9C','chips',60,{discard:Array(37).fill({})}],
  cuff:['10C 5C 6H','chips',40,{sleeve:'2C'}],
  bridge:['8S 9C','mult',7,{dealer:'10C 6H 7H'}],
  openrange:['KH 8H','mult',8],
  fort:['6H 4C QD','chips',45,{gatekeeper:'warden',dealer:'10S 8C'}],
  sawmill:['2D 2S 6C 10D','chips',45],
  tripod:['AD AS 8C','mult',5],
  reflection:['10C 10S','chips',55],
  weathervane:['9D KC','chips',35,{count:2}],
  rebound:['9D KC','mult',5,{deal:3}],
  coinpurse:['9D 5C 7D','gold',1],
  drawbridge:['9D KC','chips',48,{dealer:'2S 4S 6D 6H'}],
  quickchange:['9D KC','chips',70,{swapped:true,priorSwap:true,heat:4}],
  whistle:['9D KC','mult',5,{heat:4}],
  prairie:['9D KC 6C/basalt','chips',20],
  feather:['AC 8S','xmult',1.8],
  cliff:['9D KC','chips',90,{dealer:'10S 6S KD'}],
  signal:['5H 4S QH','mult',6,{count:3}],
  lastdrop:['5H 4S QH','xmult',1.7,{shoe:Array(15).fill({})}],
  wink:['10H QS','mult',5],
  pan:['9C QH','gold',2,{count:-2}],
  forge:['5H/lapis 4S/carnelian 10D','chips',80],
  brand:['9H QC','mult',8,{seal:'gold'}],
  mountains:['6S 9S 4D','xmult',1.5],
  blackboard:['10C 9H','chips',72,{combos:{honest:{level:8,xp:0,uses:0}}}],
  shackles:['10S 9H','mult',10,{wins:6}],
  boots:['10S AD','mult',7,{gold:4}],
  talltimber:['10S AD','mult',6],
  satchel:['10S AD','chips',40,{items:[{},{}]}],
  whiskey:['10S AD','xmult',1.6,{heat:1}],
  ribbons:['10S AD','mult',4,{finish:'ka'}],
  track:['5D 6C 9S','mult',6],
  lightning:['AC KC','xmult',2.5],
  revolver:['10S 9S','xmult',3],
  border:['10S 9D','xmult',1.8,{count:-3}],
  fuse:['AD 8D','xmult',2.4,{heat:5}],
  sundown:['KH 9C','xmult',1.8],
  posterboy:['KH 9C','xmult',2.2,{gatekeeper:'warden',dealer:'10S 8D'}],
  stage:['AD KD','xmult',2],
  forty:['10C 9S','xmult',2,{gold:49}],
  dynamite:['10C 4C 5H','xmult',2.3],
  totem:['KC 8H','xmult',2,{sleeve:'8S',mark:'trail'}],
};
function score(id, cards, {dealer='10S 7H', sleeve='8H',seal,mark,finish,wins=0,...opts}={}){
  const t=Table.start({seed:'GOLD',bet:1e7});
  const s=t.s;
  t.give({joker:id,finish});
  Object.assign(s,{hand:parseCards(cards),dealer:parseCards(dealer,'d'),sleeve:parseCards(sleeve,'s')[0],count:0,...opts});
  s.stats.winsHand=wins;
  if(mark)s.sleeve.mark=mark;
  if(seal)s.sleeve.seal=seal;
  t.stand();
  assert.equal(s.last.outcome,'win');
  return s.last.steps.find(x=>x.by==='joker'&&x.id===id&&!x.finish);
}
for (const [id,[cards,key,amount,opts]] of Object.entries(fixtures)) {
  test('Frontier joker scores once on its hand · '+id,()=>{
    const bonus=score(id,cards,opts);
    assert.equal(bonus?.[key],amount);
    if(id==='lightning')assert.equal(score(id,'AS KC',{swapped:true}),undefined);
  });
}
test('Card counting, sleeve swaps and rank tests respect the exact limits',()=>{
  assert.equal(score('signal','KS 8D',{swapped:true,count:-1}).mult,6);
  assert.equal(score('signal','KS 8D',{swapped:true,count:1}),undefined);
  assert.equal(score('border','KS 8D',{count:2}),undefined);
  assert.equal(score('bullseye','KS 8D',{count:1}),undefined);
  assert.equal(score('forty','KS 8D',{gold:25}).xmult,1.6);
  assert.equal(score('forty','KS 8D',{gold:24}),undefined);
  assert.equal(score('whistle','KS 8D',{heat:3}),undefined);
  assert.equal(score('whistle','5C/natron 4S KH',{heat:4}).mult,5);
  assert.equal(score('feather','AC KC 8S'),undefined);
  assert.equal(score('cattlepass','AS KC'),undefined);
  assert.equal(score('crown','QS/basalt 9C 9S'),undefined);
  assert.equal(score('checkers','9H/malachite 10H').chips,32);
  assert.equal(score('checkers','9H 10H/malachite').chips,32);
  assert.equal(score('checkers','9H 10H'),undefined);
  assert.equal(score('cuff','KH 9S',{sleeve:'8S/basalt'}),undefined);
  assert.equal(score('lastdrop','KS 8D',{shoe:Array(16).fill({})}),undefined);
});
test('Hush Money affects only opening swaps and never makes one free',()=>{
  const r=start();
  r.addJoker('twins'); r.addJoker('hush');
  const t=r.sit();
  t.s.bet=1e7;
  assert.equal(t.view().cost,1);
  assert.ok(t.swap(0));
  assert.equal(t.s.heat,1);
  t.stand();
  t.next();
  assert.equal(t.view().cost,2);
});
test('Cold Spring cools a clean deal only with a small card up your sleeve',()=>{
  const t=Table.start({seed:'LASSO',bet:1e7});
  t.give({joker:'canteen'});
  t.s.sleeve=parseCards('2D')[0];
  t.s.heat=4;
  assert.equal(t.view().cool,3);
  t.stand();
  assert.equal(t.s.heat,1);
  t.next();
  t.s.sleeve=parseCards('7C')[0];
  assert.equal(t.view().cool,1);
});
test('Trading Post and Monkey Wrench affect rolls without paying out negative prices',()=>{
  const r=start();
  r.addJoker('awning');r.addJoker('wrench');
  r.sit().give({score:9999});
  r.settle();
  assert.equal(r.s.shop.goods.length,3);
  assert.equal(r.rerollPrice(),3);
  r.s.amulets.push('scarab1','scarab2');
  r.dirty();
  assert.equal(r.rerollPrice(),0);
});
test('Chuckwagon and The Bluff pay only at qualifying tables',()=>{
  for(const [gold,swaps,expected] of [[12,0,11],[13,0,8],[8,1,3],[15,1,0]]){
    const r=start();
    r.addJoker('soup');r.addJoker('bluff');
    r.s.gold=gold;
    r.s.offer.gatekeeper='warden';
    const t=r.sit();
    t.s.stats.swaps=swaps;
    t.give({score:9999});
    const rows=r.settle().lines.filter(l=>l.why==='joker');
    assert.equal(rows.reduce((v,l)=>v+l.amount,0),expected);
  }
});
const growing={
  press:['god',{},10,80,'chips'],
  tonic:['cast',{kind:'spell'},2,10,'mult'],
  shortcut:['skip',{},3,12,'mult'],
  carpenter:['cardAdded',{},15,90,'chips'],
  auction:['sell',{kind:'joker'},2,12,'mult'],
  windmill:['settle',{won:true,t:{left:3}},10,80,'chips'],
  redemption:['cast',{kind:'curse'},3,18,'mult'],
};
for(const [id,[event,extra,step,cap,key]] of Object.entries(growing)){
  test('Canyon Echo copies the bonus, never progress · '+id,()=>{
    const r=start();
    const j=r.addJoker(id);
    r.addJoker('echo');
    const fire=()=>r.fx.fire(event,{run:r,...extra});
    if(event==='sell')r.fx.fire(event,{run:r,kind:'item'});
    if(event==='cast')r.fx.fire(event,{run:r,kind:extra.kind==='spell'?'curse':'spell'});
    if(event==='settle')r.fx.fire(event,{run:r,won:true,t:{left:2}});
    assert.equal(j.state.n,0);
    fire();
    assert.equal(j.state.n,step);
    for(let i=0;i<20;i++)fire();
    assert.equal(j.state.n,cap);
    const again=Run.load(r.save());
    assert.match(again.text('joker',id,0),new RegExp('now .*'+cap+' '+(key==='chips'?'Base':'Boost')));
    const t=again.sit();
    t.s.hand=parseCards('10S 9C');
    t.s.dealer=parseCards('9D 8H');
    t.stand();
    assert.deepEqual(t.s.last.steps.filter(x=>x.by==='joker').map(x=>[x.id,x[key]]),[[id,cap],['echo',cap]]);
  });
}
test('A copy loop stays inert even when another joker still scores',()=>{
  const r=start();r.addJoker('twins');r.addJoker('echo');r.addJoker('spurs');
  const t=r.sit();t.s.hand=parseCards('AS KS');t.s.dealer=parseCards('8C 9C');
  t.stand();
  assert.deepEqual(t.s.last.steps.filter(x=>x.by==='joker').map(x=>x.id),['spurs']);
});
test('Every new joker has its own picture, test and reachable goal type',()=>{
  const p=Profile.load(null);
  assert.equal(ids.length,70);
  assert.deepEqual(new Set([...Object.keys(fixtures),...Object.keys(growing),'echo','hush','canteen','awning','wrench','bluff','soup']),new Set(ids));
  assert.deepEqual(new Set(Object.keys(frontier)),new Set(ids));
  assert.equal(ids.filter(k=>!p.open('cheat','jokers',k)).length,23);
  assert.ok(!p.open('cheat','jokers','sundown'));
  for(const id of ids){
    const j=CHEAT.jokers[id];
    assert.equal(typeof frontier[id],'function');
    assert.equal(typeof j.text,'string');
    if(!j.need)continue;
    const goal=p.goal('cheat','jokers',id);
    assert.ok(goal.text&&goal.need>0&&!goal.done,id);
    for(const deck of j.need.winDecks||[j.need.winDeck].filter(Boolean))assert.ok(CHEAT.decks[deck],id+' '+deck);
    if(j.need.combo)assert.ok(CHEAT.combos[j.need.combo],id);
  }
});

test('Market checks the live deck before offering a specialist',()=>{
  const r=start();
  const fits=id=>CHEAT.jokerFits(r,id);
  r.s.cards=parseCards('2D 4D 6D 8D 10D');
  for(const id of ['checkers','reflection','cattlepass','coinpurse','hoe','crown','feather','lightning','forge','brand']){
    assert.equal(fits(id),false,id);
  }
  r.s.cards.push(...parseCards('AD QS 4D/lapis 5S','second'));
  r.s.cards[2].seal='red';
  for(const id of ['checkers','reflection','cattlepass','coinpurse','hoe','crown','feather','lightning','forge','brand']){
    assert.equal(fits(id),true,id);
  }
});
