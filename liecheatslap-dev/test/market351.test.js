import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Run,GAMES,Profile} from '../src/core/index.js';
import {liveTargets} from '../src/core/live-cards.js';
import {beginRun} from '../src/core/progress.js';
import {TRIALS} from '../src/content/trials.js';
import {markSet} from '../src/core/marks.js';

const save=r=>Run.load(JSON.parse(JSON.stringify(r.save())));
const specials=['spear_bearer','war_chariot','hostage_taker','barred_gate','side_door'];
function firstMarket(r) {
  r.s.gold=100;
  r.openShop();
  const shop=r.shop(), hire=shop.jars[0];
  assert.equal(hire.id,'joker');
  assert.equal(hire.price,r.priced(4));
  assert.equal(shop.jars.length,2);
  assert.notEqual(r.game.jars[shop.jars[1].id].holds,'joker');
  if (r.s.round!==2) {
    assert(shop.goods.some(g=>g.kind===r.featuredKind()));
    assert(['card','mark'].includes(shop.jars[1].id));
  }
  assert(r.reroll().ok);
  assert.deepEqual(r.shop().jars,shop.jars);
  const reloaded=save(r);
  assert(reloaded.buy(hire.key).ok);
  const options=reloaded.jar();
  assert.equal(options.picks,1);
  assert.equal(options.cards.length,2);
  assert.notEqual(options.cards[0].id,options.cards[1].id);
  for(const c of options.cards) {
    assert.equal(c.kind,'joker');
    assert(!r.s.locked.includes(c.id));
    assert(r.game.jokerFits(r,c.id));
  }
  assert(reloaded.take(0).ok);
  assert.equal(reloaded.s.phase,'shop');
  assert(!reloaded.buy(hire.key).ok);
}
for(const [game,G] of Object.entries(GAMES)){
  test(game+' opening service offers two distinct recruits on every deck and difficulty',()=>{
    for(const deck in G.decks)for(let heart=1;heart<=8;heart++) {
      const r=Run.start({game,deck,heart,profile:Profile.load(null),seed:'SHOP'+deck+heart});
      firstMarket(r);
    }
  });
  test(game+' first actual shop includes recruitment after either skip and in trials and custom',()=>{
    for (const count of [1,2]) {
      const r=Run.start({game,seed:'SKIP'+count});
      for(let n=0;n<count;n++){
        assert(r.skipTable().ok);
        if(r.s.phase==='jar')r.skip();
      }
      firstMarket(r);
    }
    firstMarket(beginRun({game,seed:'C',mode:'custom'}));
    firstMarket(beginRun({game,seed:'T',mode:'trial',trial:TRIALS[game][0].id}));
  });
  test(game+' paid mark picks can be carried exactly once, with normal slot limits',()=>{
    const r=Run.start({game,seed:'MARKS',gold:20});
    r.openShop();
    r.s.shop.jars[1].id='mark_big';
    const q=r.shop().jars[1];
    assert(r.buy(q.key).ok);
    const id=r.s.jar.cards[0].id;
    assert(r.take(0,[],{carry:true}).ok);
    assert.equal(r.s.gold,20-q.price);
    assert(!r.take(0,[],{carry:true}).ok);
    assert.equal(r.s.jar.picks,1);
    r.addItem('spell','s_iron');
    assert.equal(r.take(1,[],{carry:true}).why,'room');
    assert(r.take(1,[r.s.cards[0].id]).ok);
    const a=save(r);
    assert(!a.useItem(0,[a.s.cards[0].id]).ok);
    assert(a.useItem(0,[a.s.cards[1].id]).ok);
    assert.equal(a.s.cards[1].mark,id);
    assert.equal(a.s.items.length,1);
  });
  test(game+' kept mark and spell resolve on a single live card, including after resume',()=>{
    let r=Run.start({game,seed:'UPGRADE'});
    r.openShop();
    r.openJar('mark');
    assert(r.take(0,[],{carry:true}).ok);
    r.openJar('spell');
    r.s.jar.cards[0].id='s_iron';
    assert(r.take(0,[],{carry:true}).ok);
    const mark=r.s.items[0].id;
    assert(Object.hasOwn(markSet(game),mark));
    r.leave();r.sit();
    r=save(r);
    const c=liveTargets(r,'mark',mark)[0];
    for(const inv of [[],['missing'],[c.id,c.id]]) assert(!r.useItem(0,inv).ok);
    assert.equal(r.s.items.length,2);
    assert(r.useItem(0,[c.id]).ok);
    assert(!liveTargets(r,'mark',mark).some(k=>k.id===c.id));
    assert(r.useItem(0,[c.id]).ok);
    r=save(r);
    assert.equal(r.s.stats.spellsUsed,1);
    assert.equal(r.s.items.length,0);
    const t=r.table, cards= game==='lie'?t.you.hand:game==='slap'?t.yourDeck():[...t.s.hand,t.s.sleeve];
    for (const list of [r.s.cards,cards]) {
      const changed=list.find(x=>x.id===c.id);
      assert.equal(changed.up,'iron');assert.equal(changed.mark,mark);
    }
  });
}
test('Slap challenge recruits follow real cards and the active rules',()=>{
  const r=Run.start({game:'slap',deck:'nofaces',seed:'OFFER'});
  const fit=id=>r.game.jokerFits(r,id), weight=id=>r.game.jokerWeight(r,id);
  assert(specials.every(k=>!fit(k)));
  const card=r.addCard({rank:13,suit:'S',up:'basalt'});
  assert(specials.every(k=>!fit(k)));
  assert(!fit('old_king'));
  r.changeCard(card,{up:null,rank:11});
  assert(!fit('barred_gate'));
  assert(fit('war_chariot'));
  assert(weight('war_chariot')<.05);
  for(let k=0;k<6;k++)r.addCard({rank:12,suit:'D'});
  assert(fit('barred_gate'));
  assert.equal(weight('war_chariot'),1);
  const a=Run.start({game:'slap',deck:'faces',seed:'OFFER'});
  assert(!a.game.jokerFits(a,'tally_stick'));
  assert(!a.game.jokerFits(a,'side_door'));
  assert(a.game.jokerWeight(a,'war_chariot')<.05);
  const j=Run.start({game:'slap',deck:'jacks',seed:'OFFER'});
  assert(!j.game.jokerFits(j,'barred_gate'));
  assert.equal(j.game.jokerWeight(j,'war_chariot'),1);
});
test('Slap suppresses marginal challenges without changing explicit grants or rarity',()=>{
  const r=Run.start({game:'slap',deck:'nofaces',seed:'FIT351'});
  r.s.gate=2;r.addCard({rank:11,suit:'S'});
  let hits=0;
  for(let i=0;i<4000;i++) if(specials.includes(r.make('joker').id))hits++;
  assert(hits>0 && hits<40,'challenge frequency '+hits);
  const direct=r.make('joker','barred_gate');
  assert.equal(direct.id,'barred_gate');
  for(const rarity of ['C','U','R','L'])assert.equal(r.game.jokers[r.make('joker',null,{rarity}).id].r,rarity);
});
