import test from 'node:test';
import assert from 'node:assert/strict';
import {Run, LIE, GAMES} from '../src/core/index.js';

function boss(deck='suits', gatekeeper='swallower', options={}) {
  const r=Run.start({game:'lie',deck,seed:'TIN363',...options});
  r.cheat({gate:5,gatekeeper});
  return r.sit();
}
function account(t) {
  const s=t.s;
  const ids=[...s.well,...s.gone,...s.pile.map(e=>e.card),...s.seats.flatMap(p=>p.hand)].map(c=>c.id);
  assert.equal(ids.length,52);
  assert.equal(new Set(ids).size,52);
  assert(t.hand(t.rivals[0]).length<=10);
  assert.equal(t.view().seats[1].cards,t.rivals[0].hand.length);
}

test('Four Fields deals Tin Can 10, reports 10 and drops to 8 on a two-card claim',()=>{
  const t=boss(), events=t.drain();
  assert.deepEqual(events.find(e=>e.type==='start').seats.map(s=>s.cards),[15,10,15]);
  const eaten=events.find(e=>e.type==='vanish');
  assert.equal(eaten.why,'swallowed');
  assert.deepEqual(eaten.cards,t.s.gone.map(c=>({id:c.id})));
  assert.equal(eaten.cards.length,5);
  t.turnTo(1);
  t.s.plan=null;
  t.lay(1,t.rivals[0].hand.slice(0,2).map(c=>c.id),t.claims()[0]);
  assert.equal(t.view().seats[1].cards,8);
  account(t);
  t.takePile(1);
  account(t);
});

test('Tin Can caps large pickups, redirected piles, tolls, spell draws and gifts immediately',()=>{
  const t=boss('standard'), [p,other]=t.rivals;
  t.drain();
  t.s.pile.push(...t.s.well.splice(0,10).map(card=>({card,seat:0})));
  t.takePile(1);
  const take=t.drain().find(e=>e.type==='took');
  assert.deepEqual([take.hand,take.eaten],[10,10]);
  account(t);
  t.gain(1,t.s.well.splice(0,1));
  assert.equal(t.drain().find(e=>e.type==='took').hand,10);
  account(t);
  t.draw(1,3);
  assert.equal(t.drain().find(e=>e.type==='drew').hand,10);
  account(t);
  t.giveTo(1,t.you.hand.slice(0,2));
  assert.equal(t.hand(p).length,10);
  account(t);
  t.s.rules.toll=1;
  t.newLap();
  account(t);
  assert.equal(t.hand(other).length,12);
  t.giveTo(2,t.you.hand.slice(0,2));
  assert.equal(t.hand(other).length,14);
  account(t);
});

test('Draws and older saves never eat the cards in Tin Can’s pending play',()=>{
  const t=boss('standard');
  t.turnTo(1);
  const planned=t.s.plan.cards;
  t.draw(1,4);
  account(t);
  const save=t.save();
  save.seats[1].hand.push(...save.well.splice(0,7));
  const active=LIE.Table.load(save);
  assert.equal(save.seats[1].hand.length,17);
  assert.equal(active.rivals[0].hand.length,10);
  account(active);
  assert.deepEqual(active.drain(),[]);
  assert.deepEqual(active.save(),LIE.Table.load(active.save()).save());
  assert(planned.every(id=>active.rivals[0].hand.some(c=>c.id===id)));
  active.advance(active.s.plan.at-active.s.at+1);
  assert.equal(active.rivals[0].hand.length,10-planned.length);
  account(active);
});

test('A standalone Tin Can table enforces the limit even without an explicit rival list',()=>{
  const t=LIE.Table.start({gatekeeper:'swallower',rules:{handSize:20}});
  assert.equal(t.rivals[0].id,'swallower');
  assert.deepEqual(t.view().seats.map(p=>p.cards),[17,10,17]);
  account(t);
});

test('Power Cut keeps the counts secret even while Tin Can eats',()=>{
  const t=boss('blackout');
  assert.equal(t.drain().find(e=>e.type==='start').seats[1].cards,null);
  t.draw(1,2);
  assert.equal(t.drain().find(e=>e.type==='drew').hand,null);
  assert.equal(t.view().seats[1].cards,null);
  assert.equal(t.rivals[0].hand.length,10);
});

test('Hopscotch overrides Leapfrog with exactly two ranks in the rule, claim and preview',()=>{
  for(const deck of ['standard','skips']) {
    const t=boss(deck,'farstrider');
    assert.equal(t.stepSize(),2);
    assert.match(t.rule().text,/two ranks/);
    assert.equal(t.rule().id,'farstrider');
    assert.equal(t.claims()[0].value,1);
    t.moveOn(t.claims()[0]);
    assert.equal(t.claims()[0].value,3);
  }
  const r=Run.start({game:'lie',deck:'standard',seed:'SHORT'});
  r.s.cards=r.s.cards.filter(c=>c.rank<=4);
  assert(!LIE.keeperFits(r,'farstrider'));
  assert.equal(LIE.Table.start({deck:'skips'}).stepSize(),3);
});

test('All advertised gatekeepers occupy their assigned tables and preserve their active rules on reload',()=>{
  for(const [game,G] of Object.entries(GAMES)) for(const b of Object.values(G.gatekeepers)) {
    const r=Run.start({game,deck:'standard',seed:'BOSS363'});
    r.cheat({gate:b.last?8:Math.max(b.gate,5),gatekeeper:b.id});
    assert.equal(r.offer().gatekeeper,b.id,b.name);
    const t=r.sit();
    assert.equal(t.s.keeper||t.s.gatekeeper,b.id,b.name);
    const restored=Run.load(r.save()).table;
    assert.equal(restored.s.keeper||restored.s.gatekeeper,b.id,b.name);
    assert.deepEqual(restored.view(),t.view(),b.name);
  }
});
