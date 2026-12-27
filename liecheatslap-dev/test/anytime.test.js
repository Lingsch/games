import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, Run } from '../src/core/index.js';
import { canCarry, liveTargets } from '../src/core/live-cards.js';

const start=(game,extra={})=>Run.start({game,seed:'ANYTIME',gold:10,...extra});
const resume=r=>Run.load(JSON.parse(JSON.stringify(r.save())));
for (const [game,G] of Object.entries(GAMES)) {
  test(game+' all 57 spells, upgrades and curses can be kept and used in a match',()=>{
    for (const kind of ['spell','god','curse']) for (const def of Object.values(G[kind+'s'])) {
      assert(canCarry(G,kind,def.id));
      let success=false;
      for (let i=0;i<30&&!success;i++) {
        const run=start(game,{seed:'ITEM'+i,gold:15});
        run.addJoker(Object.keys(G.jokers)[0]);
        run.s.used='s_iron';
        run.openShop();
        run.openJar(kind);
        // Supply each legal choice in turn, independently of shop weights.
        run.s.jar.cards[0]={kind,id:def.id};
        assert(run.take(0,[],{carry:true}).ok,def.id);
        if (run.s.jar) run.skip();
        run.leave();
        run.sit();
        const r=resume(run), card=r.s.items[0];
        const targets=def.targets?liveTargets(r,kind,def.id).slice(0,def.targets.max).map(c=>c.id):[];
        const before=r.save();
        const can=r.canUse(0,targets);
        assert.deepEqual(r.save(),before,def.id+' inspection');
        if(!can.ok)continue;
        const result=r.useItem(0,targets);
        assert(result.ok,def.id);
        assert.equal(r.s.items.includes(card),!!result.armed,def.id);
        assert.equal(r.s.items,r.table.s.items);
        assert.equal(r.s.jokers,r.table.s.jokers);
        const restored=resume(r);
        assert.deepEqual(restored.save(),r.save(),def.id+' checkpoint');
        restored.table.view();restored.table.advance?.(1000);restored.table.view();
        success=true;
      }
      assert(success,def.id);
    }
  });
  test(game+' active purse, last use and free item slot survive a checkpoint',()=>{
    const r=start(game,{gold:0});
    r.addItem('spell','s_purse');
    r.addItem('spell','s_again');
    const t=r.sit();
    assert(!r.canUse(0).ok);
    t.s.gold=9;t.s.earned=9;
    assert(r.useItem(0).ok);
    assert.equal(t.s.gold,18);assert.equal(t.s.earned,18);
    assert(r.useItem(0).ok);
    assert.deepEqual(t.s.items.map(x=>x.id),['s_purse']);
    const loaded=resume(r);
    assert(loaded.useItem(0).ok);
    assert.equal(loaded.table.s.gold,36);
    assert.equal(loaded.s.stats.spellsUsed,3);
    loaded.addItem('spell','s_names');
    loaded.addItem('spell','s_market');
    assert(loaded.useItem(0).ok);
    assert.deepEqual(loaded.s.items.map(x=>x.kind),['spell','god']);
    assert(loaded.useItem(1).ok);
    assert.equal(loaded.s.stats.godsUsed,1);
    loaded.addItem('curse','c_ennead');
    assert(loaded.useItem(1).ok);
    assert.equal(loaded.table.s.gold,0);assert.equal(loaded.table.s.earned,0);
  });
  test(game+' a locked Legendary pool never costs the curse or its trade',()=>{
    const r=start(game);
    r.s.locked=Object.values(G.jokers).filter(j=>j.r==='L').map(j=>j.id);
    r.addJoker(Object.keys(G.jokers)[0]);r.addItem('curse','c_soul');r.sit();
    const before=r.save();
    assert(!r.useItem(0).ok);
    assert.deepEqual(r.save(),before);
  });
}

test('Sweet Cherries changes three visible cards during the call window, never the claim or the clock',()=>{
  const r=start('lie',{deck:'suits'});
  r.addItem('spell','s_south');
  const t=r.sit(); t.turnTo(1);
  t.lay(1,[t.rivals[0].hand[0].id],t.claims()[0]);
  assert.equal(t.s.phase,'window');
  const play=structuredClone(t.s.play), at=t.s.at;
  const targets=t.you.hand.filter(c=>c.suit!=='H').slice(0,3).map(c=>c.id);
  assert.equal(targets.length,3);
  assert(!r.useItem(0,[play.ids[0]]).ok);
  assert(r.useItem(0,targets).ok);
  assert.deepEqual(t.s.play,play);assert.equal(t.s.at,at);
  const restored=resume(r);
  for(const id of targets){
    assert.equal(restored.table.you.hand.find(c=>c.id===id).suit,'H');
    assert.equal(restored.s.cards.find(c=>c.id===id).suit,'H');
  }
  assert.equal(restored.s.items.length,0);
});

test('Lie a rank change and a two-card copy cannot erase a required face-up play',()=>{
  const r=start('lie',{deck:'confession'});r.addItem('spell','s_rising');r.addItem('spell','s_becoming');
  const t=r.sit(),[only,other]=t.you.hand;
  t.s.plays=4;t.s.pos=t.s.order.indexOf(only.rank);
  for(const c of t.you.hand.slice(1)) c.up=r.chosen([c.id])[0].up='basalt';
  assert(!r.useItem(0,[only.id]).ok);
  assert(!r.useItem(1,[only.id,other.id]).ok);
  assert.equal(t.s.items.length,2);
  assert(r.useItem(1,[other.id,only.id]).ok);
  assert.equal(other.rank,only.rank);
  assert(t.play([other.id]).ok);
});

test('Lie a spell can wait in the market, cancel, rearm and trigger on the first rival claim',()=>{
  const r=start('lie');
  r.openShop();r.addItem('spell','s_hearts');
  assert.equal(r.useItem(0).armed,true);assert.equal(r.s.stats.spellsUsed,0);
  assert.equal(r.useItem(0).armed,false);assert(!r.s.items[0].armed);
  r.leave();assert.equal(r.useItem(0).armed,true);
  const loaded=resume(r); const t=loaded.sit();
  assert.equal(t.view().items[0].armed,true);
  t.turnTo(1);
  t.advance(t.s.plan.at-t.s.at+1);
  assert.equal(t.s.play.learned,t.s.play.lie);
  assert.equal(t.s.items.length,0);assert.equal(loaded.s.stats.spellsUsed,1);
  assert.equal(t.drain().filter(e=>e.type==='learned').length,1);
});

test('Slap an armed pile spell keeps its slot until a live card lands, even on reload',()=>{
  const r=start('slap');r.addItem('spell','s_silt');
  const t=r.sit();
  assert.equal(r.useItem(0).armed,true);
  assert(t.flip());
  const loaded=resume(r), table=loaded.table;
  const stack=table.you.stack.length;
  assert.equal(table.view().items[0].armed,true);
  table.advance(table.s.rules.flight);
  assert.equal(table.you.stack.length,stack+1);
  assert.equal(loaded.s.items.length,0);
  assert.equal(loaded.s.stats.spellsUsed,1);
});
test('Cheat a rank spell changes the hand now but does not count a revealed card twice',()=>{
  const r=start('cheat');r.addItem('spell','s_rising');const t=r.sit(), c=t.s.hand[0];
  const old=c.rank, count=t.s.count, seen=t.s.seen;
  assert(r.useItem(0,[c.id]).ok);
  assert.equal(c.rank,old%13+1);
  assert.equal(r.chosen([c.id])[0].rank,c.rank);
  assert.equal(t.s.count,count);assert.equal(t.s.seen,seen);
  assert.deepEqual(resume(r).table.view(),t.view());
});

test('Lie arming both slots casts each exactly once at the deal and never again on restore',()=>{
  const r=start('lie');
  r.addItem('spell','s_feral');r.addItem('spell','s_mouth');
  assert.equal(r.useItem(0).armed,true);
  assert.equal(r.useItem(1).armed,true);
  const t=r.sit();
  assert.equal(t.s.sealed,1);
  assert.equal(t.you.hand.filter(c=>c.temp).length,1);
  assert.deepEqual(t.drain().filter(e=>e.type==='spell').map(e=>e.id),['s_feral','s_mouth']);
  assert.equal(r.s.items.length,0);
  const loaded=resume(r);loaded.table.advance(1);
  assert.equal(loaded.table.you.hand.filter(c=>c.temp).length,1);
  assert.equal(loaded.s.stats.spellsUsed,2);
  assert.equal(loaded.s.used,'s_mouth');
  assert.equal(loaded.table.s.score,0);
  assert(!loaded.useItem(0).ok);
});

test('Lie a wild card on a pending claim updates the hand without restarting the call',()=>{
  const r=start('lie');r.addItem('spell','s_feral');
  const t=r.sit();t.turnTo(1);
  t.lay(1,[t.rivals[0].hand[0].id],t.claims()[0]);
  const before=structuredClone(t.s.play), n=t.you.hand.length;
  t.drain();
  assert(r.useItem(0).ok);
  assert.equal(t.you.hand.length,n+1);
  assert.equal(t.you.hand.at(-1).temp,true);
  assert.equal(t.drain().filter(e=>e.type==='drew' && e.seat===0).length,1);
  assert.deepEqual(t.s.play,before);
  assert.equal(t.s.phase,'window');
  assert.equal(r.s.stats.spellsUsed,1);
  assert(!r.useItem(0).ok);
});

test('Cheat a completed deal cannot be rescored by creating or copying move upgrades',()=>{
  const r=start('cheat',{seed:'BONUS3'});
  r.s.offer.bet=999999;
  r.addItem('spell','s_names');r.addItem('spell','s_again');
  const t=r.sit();t.stand();
  assert.equal(t.s.phase,'result');assert(t.s.score>0);
  const settled=s=>structuredClone([s.score,s.last,s.stats,s.hand,s.count,s.seen,s.unseen,s.deal]);
  const before=settled(t.s);
  assert(r.useItem(0).ok);
  assert.equal(r.s.items.length,2);
  const g=r.s.items[1], combo=r.game.gods[g.id].combo, level=r.levelOf(combo);
  assert(r.useItem(1).ok);
  assert(!r.useItem(1).ok);
  assert(r.useItem(0).ok);
  const loaded=resume(r);
  assert.deepEqual(loaded.s.items.map(it=>it.id),[g.id]);
  assert.notEqual(loaded.s.items[0].key,g.key);
  assert(loaded.useItem(0).ok);
  assert.equal(loaded.levelOf(combo),level+2);
  assert.equal(loaded.s.stats.godsUsed,2);
  assert.equal(loaded.s.stats.spellsUsed,2);
  loaded.addItem('curse','c_ennead');
  assert(loaded.useItem(0).ok);
  assert.equal(loaded.levelOf(combo),level+3);
  assert.equal(loaded.s.items.length,0);
  assert.deepEqual(settled(loaded.table.s),before);
  assert(!loaded.table.stand());
  assert.equal(loaded.table.s.score,before[0]);
});

test('Cheat next-table modifiers and payments cannot be stacked by a reload',()=>{
  const r=start('cheat');
  r.addItem('spell','s_westdraw');r.addItem('spell','s_westdraw');
  const t=r.sit(),{deals,gold}=t.s;
  assert(r.useItem(0).ok);
  assert.equal(t.s.gold,gold-4);assert.equal(t.s.deals,deals);
  const loaded=resume(r), before=loaded.save();
  assert(!loaded.useItem(0).ok);
  assert.deepEqual(loaded.save(),before);
  assert.equal(loaded.s.overtime,true);
});

test('Unavailable copies and rare rewards cannot consume a slot, charge gold or produce another rarity',()=>{
  const r=start('lie');
  r.s.used='unavailable';
  const rares=Object.values(r.game.jokers).filter(j=>j.r==='R').map(j=>j.id);
  r.addJoker(rares[0]);r.s.locked=rares.slice(1);
  r.addItem('spell','s_again');r.addItem('curse','c_guest');
  r.sit();
  const before=r.save();
  assert(!r.useItem(0).ok);
  assert(!r.useItem(1).ok);
  assert.deepEqual(r.save(),before);
});

test('Lie a curse taking the only truthful recruit triggers the ordinary Confession pass',()=>{
  const r=start('lie',{deck:'confession'});
  r.addItem('curse','c_soul');r.addJoker('close_enough');
  const t=r.sit(),[only,...rest]=t.you.hand;
  t.s.plays=4;t.s.pos=t.s.order.indexOf(only.rank%13+1);
  for(const c of rest) c.up='basalt';
  assert.deepEqual(t.numbers(),[1]);t.drain();
  assert(r.useItem(0).ok);
  assert.equal(t.s.plays,5);
  assert.equal(t.drain().filter(e=>e.type==='skip' && e.seat===0 && e.why==='open').length,1);
  assert.notEqual(t.s.turn,0);
  assert.deepEqual(resume(r).table.view(),t.view());
});
