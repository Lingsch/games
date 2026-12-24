import test from 'node:test';
import { assert, run, table, score, shopping, Run } from './helpers.mjs';
import { reckon } from './liehelp.mjs';
import { markPool, markSet } from '../src/core/marks.js';

for (const game of ['slap', 'lie']) {
  test(game + ': marks survive a deal, a save, a copy and a market visit', () => {
    const r = run({ game });
    assert.equal(Object.keys(markSet(game)).length, 16);
    assert.ok(r.s.cards.every(c => !c.mark && !c.up && !c.seal));
    r.openShop();
    const targets = r.s.cards.slice(0, 2).map(c => c.id);
    assert.ok(r.inscribe(r.scribe().ids[0], targets).ok);
    r.leave();
    const org = r.s.cards.filter(c => c.mark);
    assert.equal(org.length, 2);
    const t = r.sit(), state = t.save();
    const dealt = [...state.seats.flatMap(x => x.stack || x.hand || []), ...(state.well || [])];
    for (const c of org) assert.equal(dealt.find(v => v.id === c.id).mark, c.mark);
    const restored = Run.load(JSON.parse(JSON.stringify(r.save())));
    assert.deepEqual(restored.table.save(), state);
    restored.table.give({ score: 1e8 }); restored.settle();
    assert.equal(restored.addCard(org[0]).mark, org[0].mark);
    const clean = restored.s.cards.find(c => !c.mark);
    restored.cast('spell','s_becoming',[clean.id,org[0].id]);
    assert.equal(clean.mark, org[0].mark);
    assert.equal(run({ game, mode: 'classic' }).s.cards.some(c => c.mark), false);
    const legacy = r.save(); for (const c of legacy.cards) delete c.mark;
    assert.ok(Run.load(legacy).table.view().seats.length);
  });

  test(game + ': scribe limits, choice, payment and resuming a shop', () => {
    const r = shopping({ game, gold: 50 }), a = r.scribe(), ids = r.s.cards.filter(c => !c.mark).slice(0, 2).map(c => c.id);
    assert.equal(a.ids.length, 3); assert.equal(new Set(a.ids).size, 3);
    assert.equal(r.inscribe('bad',ids).ok, false);
    const other = r.s.cards.at(-1);
    other.mark = a.ids[2];
    for (const targets of [[], ['bad'], [ids[0],ids[0]], [other.id]]) assert.equal(r.inscribe(a.ids[0],targets).ok,false);
    delete other.mark;
    assert.equal(r.s.gold,50);
    r.reroll(); assert.deepEqual(r.scribe(),a);
    assert.equal(r.inscribe(a.ids[1],ids).ok,true);
    assert.equal(r.s.gold,43);
    assert.equal(r.s.stats.spent,7);
    const saved = Run.load(r.save());
    assert.equal(saved.s.cards.filter(c => c.mark).length,2);
    assert.equal(saved.scribe().used,true);
    saved.leave(); saved.openShop(); assert.equal(saved.scribe().used,true);
    assert.equal(saved.inscribe(a.ids[0],ids).why,'sold');
    saved.cheat({gate:2}); saved.openShop(); assert.equal(saved.scribe().used,false);
    saved.openJar('card'); assert.ok(saved.jar().cards.some(c => c.card.mark));
  });

  test(game + ': a god or spell and a joker on each stall, including rerolls', () => {
    for (let n = 0; n < 30; n++) {
      const r = shopping({ game, seed: 'goods'+n, gold: 80 });
      const goods = () => r.shop().goods.filter(x => !x.gift);
      const one = goods()[1].kind;
      assert.ok(['god','spell'].includes(one));
      const recent = goods().filter(g => g.kind === 'joker').map(g => g.id);
      for (let j = 0; j < 3; j++) {
        assert.equal(goods().length,3); assert.equal(goods()[0].kind,'joker');
        assert.ok(['god','spell'].includes(goods()[1].kind));
        r.reroll();
        if (!j) assert.ok(!recent.includes(goods()[0].id));
      }
      r.leave(); r.openShop();
      assert.equal(goods()[1].kind, one === 'god' ? 'spell' : 'god');
    }
  });

  test(game + ': swap quotes are harmless, sale proceeds count and the slot stays put', () => {
    const r = shopping({ game, gold: 100 });
    const g = r.shop().goods[0];
    for (const j of Object.keys(r.game.jokers).filter(id => id !== g.id).slice(0,5)) r.addJoker(j);
    const old = r.s.jokers.map(j => j.id), price = r.sellPrice(r.s.jokers[2]);
    const before = r.save(), q = r.tradeQuote(g.key,2);
    assert.deepEqual(r.save(),before); assert.equal(q.net,g.price-price);
    r.s.gold = q.net - 1;
    const poor = r.save();
    assert.equal(r.trade(g.key,2).why,'gold'); assert.deepEqual(r.save(),poor);
    r.s.gold++;
    assert.ok(r.trade(g.key,2).ok); assert.equal(r.s.gold,0); assert.equal(r.s.stats.sold,1);
    old[2]=g.id; assert.deepEqual(r.s.jokers.map(j=>j.id),old);
    assert.equal(r.trade(g.key,2).ok,false);
    r.openJar('joker');
    const i = r.s.jar.cards.findIndex(c => c.finish !== 'ka'), id = r.s.jar.cards[i].id;
    assert.ok(r.trade(i,0).ok); assert.equal(r.s.jokers[0].id,id); assert.equal(r.s.phase,'shop');
    assert.equal(r.s.stats.sold,2);
  });
}

test('Slap: each glyph has its own trigger and payout', () => {
  const checks = {
    ankh:['chips',18], eye:['mult',3], lotus:['chips',8], sun:['xmult',1.4],
    feather:['mult',4], waves:['mult',2], djed:['chips',6], knot:['again',true],
    loaf:['gold',1], scales:['xmult',1.5], boat:['mult',5], star:['chips',40],
    flame:['xmult',1.65], scroll:['text','God card'], moon:['mult',2], pyramid:['chips',4],
  };
  assert.deepEqual(Object.keys(markSet('slap')),Object.keys(checks));
  for (const [id,[key,n]] of Object.entries(checks)) {
    const r = score({ pile: '7S 7S', ms: 200, how: id === 'eye' ? 'challenge' : 'slap',
      before: t => { t.s.pile[id === 'star' ? 1 : 0].card.mark = id; t.odds=()=>true; } });
    assert.equal(r.cards.find(x => id === 'knot' ? x.again : x.mark === id)?.[key],n,id);
    if (id === 'flame') assert.equal(r.t.s.broken.length,1);
    if (id === 'scroll') assert.equal(r.t.s.items[0].kind,'god');
  }
  const t = table({pile:'7S 7S'}); t.s.pile[0].card.mark='eye';
  assert.equal(score({t}).cards.some(c=>c.mark), false);
});

test('Lie: all 16 emoji marks pay for the right cards and moves', () => {
  const checks = {
    cow:['chips',24], poop:['mult',3], fire:['mult',1], mask:['xmult',1.5],
    bullseye:['xmult',1.5], rabbit:['chips',35], ice:['mult',5], dice:['mult',8],
    cash:['gold',1], book:['text','Spell'], diamond:['chips',4], mirror:['again',true],
    magnet:['chips',12], honey:['xmult',1.6], crown:['mult',5], bomb:['xmult',1.65],
  };
  assert.deepEqual(Object.keys(markSet('lie')),Object.keys(checks));
  for (const [id,[key,n]] of Object.entries(checks)) {
    const r = reckon({ hand:'7S 9S 3H', play: id === 'poop' ? '9S' : ['mask','magnet'].includes(id) ? '7S 9S' : '7S',
      pile: id === 'fire' ? '4D 9C' : '', how: id === 'bullseye' ? 'catch' : id === 'honey' ? 'bait' : 'play',
      before: t => { const cards = id === 'bullseye' ? t.rivals[0].hand : t.you.hand; cards[id === 'poop' ? 1 : 0].mark=id; t.odds=()=>true; } });
    assert.equal(r.cards.find(x => id === 'mirror' ? x.again : x.mark === id)?.[key],n,id);
    if (id === 'bomb') assert.equal(r.t.s.broken.length,1);
    if (id === 'book') assert.equal(r.t.s.items[0].kind,'spell');
  }
  for (const [mark,play] of [['poop','7S'],['cow','9H']]) {
    assert.ok(!reckon({ play, before: t=>t.you.hand.forEach(c=>c.mark=mark) }).cards.some(c=>c.mark));
  }
  assert.equal(reckon({ how:'caught', play:'9H', before: t=>t.you.hand.forEach(c=>c.mark='poop') }).e,undefined);
});

test('A retrigger repeats chips but cannot farm a once-per-table reward', () => {
  const r = score({ before:t=>Object.assign(t.s.pile[0].card,{mark:'loaf',seal:'red',up:'lapis'}) });
  assert.equal(r.cards.filter(c=>c.up==='lapis').length,2);
  assert.equal(r.cards.filter(c=>c.gold).length,1);
  assert.ok(shopping({shared:true}).scribe());
  assert.equal(markPool(run({deck:'nofaces'})).includes('eye'),false);
  assert.equal(markPool(run({game:'lie',deck:'singles'})).includes('mask'),false);
});
