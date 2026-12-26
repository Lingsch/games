import test from 'node:test';
import assert from 'node:assert/strict';
import { Run, GAMES } from '../src/core/index.js';
import { markSet } from '../src/core/marks.js';
import { canApplyLive, castLive, checkLive, isUpgrade, liveTargets } from '../src/core/live-cards.js';

function start(game, options = {}) {
  const run = Run.start({game, seed:'CARD', ...options});
  run.sit();
  return run;
}
function resume(r) { return Run.load(JSON.parse(JSON.stringify(r.save()))); }
const ids = list => list.map(c=>c.id);
const book = (r,id)=>r.s.cards.find(c=>c.id===id);
function use(r, kind, id, ...targets) {
  assert.deepEqual(checkLive(r,kind,id,targets), {ok:true});
  castLive(r,kind,id,targets);
}

for (const [game,G] of Object.entries(GAMES)) {
  test(game+' only allows card bonuses during an active run',()=>{
    const r=Run.start({game, seed:'BONUS'});
    assert(!canApplyLive(r,'spell','s_iron'));
    r.sit();
    for(const [kind,list] of [['spell',G.spells],['curse',G.curses]]) {
      for (const d of Object.values(list)) {
        const expected=!!d.makes || ['s_westbrand','c_ink'].includes(d.id);
        assert.equal(isUpgrade(G,kind,d.id),expected,d.id);
        assert.equal(canApplyLive(r,kind,d.id),expected,d.id);
      }
    }
    assert.equal(Object.keys(markSet(game)).length,16);
    for(const id of Object.keys(markSet(game))) assert(canApplyLive(r,'mark',id));
    assert(!canApplyLive(r,'mark','constructor'));
    assert(!canApplyLive(r,'mark',game==='lie'?'ankh':'cow'));
    const original = r.save(), target = liveTargets(r,'spell','s_iron')[0].id;
    for(const bad of [[],null,{},Array(1),['missing'],[target,target]]) {
      assert.equal(checkLive(r,'spell','s_lapis',bad).why,'targets');
      assert.equal(checkLive(r,'mark',Object.keys(markSet(game))[0],bad).why,'targets');
    }
    assert.deepEqual(r.save(),original);
    r.table.s.phase='over';
    assert.equal(checkLive(r,'spell','s_iron',[target]).why,'phase');
    assert.deepEqual(liveTargets(r,'spell','s_iron'),[]);
    assert(!canApplyLive(start(game,{mode:'classic'}),'spell','s_iron'));
  });

  test(game+' all eight material spells stack with a mark and seal on the live copy',()=>{
    const r=resume(start(game)), t=r.table;
    const sample=(game==='slap'? t.you.stack : game==='lie'?t.you.hand:t.s.hand)[0];
    const mark=Object.keys(markSet(game))[0];
    use(r,'mark',mark,sample.id);
    assert.equal(checkLive(r,'mark',mark,[sample.id]).why,'targets');
    use(r,'curse','c_ink',sample.id);
    const seal=sample.seal;
    assert(G.cartouches[seal]);
    for (const d of Object.values(G.spells).filter(d=>d.makes)) {
      use(r,'spell',d.id,sample.id);
      for(const c of [book(r,sample.id),sample]) {
        assert.equal(c.mark,mark);
        assert.equal(c.seal,seal);
        assert.equal(c.up,d.makes);
      }
    }
    assert.equal(r.s.stats.spellsUsed,8);
    assert.equal(r.s.stats.cursesUsed,1);
    assert.equal(r.s.used,'s_natron');
    assert.deepEqual(resume(r).save(),r.save());
  });

  test(game+' ink pays once from actual table gold, including gold earned or spent since the deal',()=>{
    for(const amount of [-2,0,3,8]){
      const r=start(game,{gold:2}),s=r.table.s;
      s.gold=amount;
      s.earned=amount-2;
      const targets=ids(liveTargets(r,'curse','c_ink')).slice(0,2);
      use(r,'curse','c_ink',...targets);
      const paid=Math.min(5,Math.max(amount,0));
      assert.equal(s.gold,amount-paid);
      assert.equal(s.earned,amount-2-paid);
      assert.equal(r.s.gold,s.gold);
      assert.equal(resume(r).table.s.gold,s.gold);
      for (const id of targets) assert.ok(G.cartouches[book(r,id).seal]);
    }
  });
}

test('Lie Lucky Horseshoe pays on a held card immediately after a reload',()=>{
  const r=resume(start('lie')), [held,played]=r.table.you.hand;
  use(r,'spell','s_iron',held.id);
  use(r,'mark','diamond',played.id);
  const t=resume(r).table;
  assert.equal(t.view().hand.find(h=>h.card.id===held.id).card.up,'iron');
  assert(t.play([played.id]).ok);
  t.score('play',t.s.play);
  const score=t.drain().find(e=>e.type==='score');
  assert(score.steps.some(s=>s.card===held.id&&s.held&&s.xmult===1.2));
  assert(score.steps.some(s=>s.card===played.id&&s.mark==='diamond'&&s.chips===4));
});

test('Lie excludes blind, rival, temporary, played and hidden cards from the picker',()=>{
  const r=start('lie',{deck:'blindfold'}),t=r.table;
  const visible=t.view().hand.filter(c=>!c.hidden).map(c=>c.card.id);
  assert.deepEqual(ids(liveTargets(r,'spell','s_lapis')),visible);
  const hidden=t.s.blind[0],opponent=t.rivals[0].hand[0].id;
  assert(!checkLive(r,'mark','cow',[hidden]).ok);
  assert(!checkLive(r,'curse','c_ink',[opponent]).ok);
  const [first,second]=visible;
  t.you.hand.find(c=>c.id===first).temp=true;
  assert(!checkLive(r,'spell','s_lapis',[first]).ok);
  assert(t.play([second]).ok);
  assert(!checkLive(r,'spell','s_lapis',[second]).ok);
});

test('Lie cannot lose its last legal face-up card after Confession prompts a play',()=>{
  const r=start('lie',{deck:'confession'}),t=r.table;
  t.s.plays=4;
  const only=t.you.hand[0];
  t.s.pos=t.s.order.indexOf(only.rank);
  for (const c of t.you.hand.slice(1)) c.up=book(r,c.id).up='basalt';
  assert(t.openPlay());
  assert.equal(checkLive(r,'spell','s_basalt',[only.id]).why,'targets');
  assert(t.play([only.id]).ok);
});

test('Cheat uses the visible hand and sleeve only. Blue Steel and Rail Iron pay on a winning deal',()=>{
  const r=resume(start('cheat',{seed:'BONUS3'})),s=r.table.s;
  const [first]=s.hand, sleeve=s.sleeve;
  assert.deepEqual(ids(liveTargets(r,'spell','s_iron')),[...ids(s.hand),sleeve.id]);
  for(const c of [...s.dealer,s.shoe[0]])assert(!checkLive(r,'spell','s_iron',[c.id]).ok);
  use(r,'spell','s_westbrand',sleeve.id);
  assert(!checkLive(r,'spell','s_westbrand',[sleeve.id]).ok);
  use(r,'spell','s_iron',sleeve.id);
  use(r,'mark','badge',first.id);
  const restored=resume(r),t=restored.table;
  assert.equal(t.view().sleeve.up,'iron');
  assert.equal(t.view().sleeve.seal,'blue');
  assert(t.stand());
  assert(t.s.last.steps.some(e=>e.card===sleeve.id&&e.xmult===1.2));
  assert(t.s.last.steps.some(e=>e.card===first.id&&e.mark==='badge'&&e.mult===2));
  assert(restored.settle().won);
  assert(restored.s.items.some(it=>it.kind==='god'));
});

test('Cheat material changes refresh totals without counting cards twice or changing a settled hand',()=>{
  const r=start('cheat',{seed:'BONUS0'}),t=r.table,s=t.s;
  const [c]=s.hand, count=s.count, unseen=[...s.unseen], seen=s.seen, total=t.view().total;
  use(r,'spell','s_basalt',c.id);
  assert.equal(t.view().total,total-c.rank);
  assert.deepEqual([s.count,s.unseen,s.seen],[count,unseen,seen]);
  t.stand();assert.equal(s.phase,'result');
  assert.deepEqual(ids(liveTargets(r,'spell','s_iron')),[s.sleeve.id]);
  const last=structuredClone(s.last);
  use(r,'spell','s_iron',s.sleeve.id);
  assert.deepEqual(s.last,last);
  assert(t.next());
  assert.equal(t.view().sleeve.up,'iron');
});

test('Slap exposes the original order only, including shared cards and cards in flight',()=>{
  const r=start('slap'),t=r.table;
  const deck=ids(r.s.cards);
  assert.deepEqual(ids(liveTargets(r,'spell','s_iron')),deck);
  const rival=t.rivals[0].stack[0];
  use(r,'spell','s_iron',rival.id);
  assert.equal(rival.up,'iron');
  assert.equal(rival.owner,t.rivals[0].seat);
  assert(rival.shared);
  assert(t.flip());
  const air=t.s.air.card;
  use(r,'mark','ankh',air.id);
  assert.equal(air.mark,'ankh');
  assert.deepEqual(ids(liveTargets(r,'spell','s_iron')),deck);
  const restored=resume(r);
  restored.table.advance(restored.table.s.rules.flight);
  assert.equal(restored.table.s.pile.at(-1).card.mark,'ankh');
  restored.table.shatter(restored.table.s.pile.at(-1).card);
  assert.equal(checkLive(restored,'spell','s_gold',[air.id]).why,'targets');
});

test('Slap never touches rival decks or copies, even if an ID collides',()=>{
  const r=start('slap',{shared:false}),t=r.table;
  const rival=t.rivals[0].stack[0], first=t.you.stack[0];
  assert(!checkLive(r,'spell','s_iron',[rival.id]).ok);
  rival.id=first.id;
  const temp={...first,temp:true};
  t.you.stack.push(temp);
  use(r,'spell','s_iron',first.id);
  assert.equal(first.up,'iron');
  assert.equal(temp.up,null);
  assert.equal(rival.up,null);
});

test('Slap updates a cached combo only when the live pile actually changes',()=>{
  const r=start('slap'),t=r.table;
  const a=t.you.stack[1], b=t.yourDeck().find(c=>c.rank===a.rank&&c.id!==a.id);
  for(const c of [a,b]){
    const p=t.s.seats.find(p=>p.stack.includes(c));
    p.stack.splice(p.stack.indexOf(c),1);
    t.s.pile.push({card:c,dead:false,at:0});
  }
  t.dirty();
  assert(t.found().some(c=>c.id==='double'));
  const held=t.you.stack[0];
  const schedule=structuredClone(t.rivals.map(p=>p.plan));
  use(r,'spell','s_iron',held.id);
  use(r,'mark','ankh',a.id);
  assert.deepEqual(t.rivals.map(p=>p.plan),schedule);
  use(r,'spell','s_basalt',a.id);
  assert.equal(t.found().length,0);
  use(r,'spell','s_lapis',a.id);
  assert(t.found().some(c=>c.id==='double'));
  const after=resume(r).table;
  assert.equal(after.slap(),'hit');
  const steps=after.drain().find(e=>e.type==='score').steps;
  assert(steps.some(s=>s.card===a.id&&s.mark==='ankh'&&s.chips===18));
  assert(steps.some(s=>s.card===a.id&&s.up==='lapis'&&s.chips===30));
  assert(steps.some(s=>s.card===held.id&&s.held&&s.xmult===1.1));
});
