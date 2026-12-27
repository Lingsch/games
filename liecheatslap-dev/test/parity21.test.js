import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, Profile, Run } from '../src/core/index.js';
import { markSet } from '../src/core/marks.js';
import { BOARDS,BACKS } from '../src/content/shared.js';
import { TRIALS } from '../src/content/trials.js';
import { Table } from '../src/core/cheat/table.js';
import { parseCards } from '../src/core/cards.js';
import { play } from '../tools/cheatbot.mjs';

for(const [game,G] of Object.entries(GAMES)){
  test(game+' complete roster and upgrade coverage',()=>{
    for(const [kind,n] of Object.entries({decks:40,jokers:120,hearts:8,rivals:30,gatekeepers:17,
      spells:30,amulets:25,gods:15,omens:12,curses:12,materials:8,cartouches:4,finishes:4,jars:11})){
      assert.equal(Object.keys(G[kind]).length,n,kind);
    }
    assert.equal(Object.values(G.jokers).filter(j=>j.r==='L').length,10);
    assert.equal(Object.keys(markSet(game)).length,16);
    assert.equal(TRIALS[game].length,15);
    assert.deepEqual(new Set(Object.values(G.gods).map(x=>x.combo)),new Set(Object.keys(G.combos).filter(k=>!G.combos[k].level)));
    const p=Profile.load(null);
    for (const [kind,ids] of Object.entries({boards:BOARDS,backs:BACKS,decks:Object.values(G.decks),jokers:Object.values(G.jokers)})) {
      for (const {id} of ids) if(!p.open(game,kind,id)){
        const goal=p.goal(game,kind,id);
        assert.ok(goal.text&&!goal.text.includes('undefined')&&goal.need>0&&!goal.done,game+': '+kind+'/'+id);
      }
    }
  });
}
test('All Crooked 21 badges survive independently, including every new deck',()=>{
  const p=Profile.load(null);
  for(const deck of Object.keys(GAMES.cheat.decks))for(let heart=1;heart<=8;heart++){
    const r=Run.start({game:'cheat',deck,heart,seed:'BARS'});
    r.s.phase='won';r.s.result={won:true,why:'bet'};
    assert.equal(p.topHeart('cheat',deck),heart);
    p.record(r);p.record(r);
  }
  const q=Profile.load(p.save());
  assert.equal(q.s.cheat.wins,320);
  for(const deck of Object.keys(GAMES.cheat.decks))assert.equal(q.cleared('cheat',deck),8);
  assert.equal(q.s.lie.wins+q.s.slap.wins,0);
});
test('Opening Riverboat clears grant a back, a table and Bootleg. Old looks and decks stay earned',()=>{
  const p=Profile.load(null);
  // DUST11 completes all 24 tables with the 3.6.3 market mix. DUST4 now loses at Gate 6.
  const s=play({seed:'DUST11',profile:p});
  assert.equal(s.phase,'won');
  assert.equal(p.s.cheat.stats.rounds,24);
  assert.deepEqual(Object.keys(p.s.cheat.open.decks),['bootleg']);
  assert.deepEqual(Object.keys(p.s.cheat.looks.boards),['lapis']);
  assert.deepEqual(Object.keys(p.s.cheat.looks.backs),['reeds']);
  assert.equal(p.topHeart('cheat','standard'),2);
  const saved=p.save(); saved.cheat.open.decks.high=true;
  saved.cheat.looks.backs.moon=true;saved.cheat.looks.back='moon';
  const q=Profile.load(saved);
  assert.ok(q.open('cheat','decks','high')&&q.open('cheat','backs','moon'));
  assert.equal(q.s.cheat.looks.back,'moon');
  assert.ok(q.goal('cheat','decks','high').done);
  assert.equal(q.topHeart('cheat','high'),1);
});
test('A met goal records progress while its table milestone is still locked',()=>{
  const p=Profile.load(null),g=p.s.lie;
  g.stats.catches=5;g.stats.rounds=13;
  p.unlock('lie');
  assert.ok(!p.open('lie','decks','scarecrow'));
  const m=p.goal('lie','decks','scarecrow');
  assert.deepEqual([m.have,m.need,m.done],[13,14,false]);
  g.stats.rounds++;p.unlock('lie');assert.ok(p.open('lie','decks','scarecrow'));
});
test('Ice and amulets stay with the intended table, hand and amount',()=>{
  const r=Run.start({game:'cheat',deck:'standard',seed:'TANK'});
  r.addItem('spell','s_chill');assert.ok(r.useItem(0).ok);
  const t=r.sit();assert.equal(t.cool(),3);assert.equal(r.s.ice,false);
  t.s.heat=4;t.stand();assert.equal(t.s.heat,1);assert.equal(t.cool(),1);
  for (let n=0;n<=2;n++){
    const a=Table.start({seed:'GATE',bet:999999,gatekeeper:'pearl',amulets:['flask'+n,'bounty'+n]});
    assert.equal(a.s.heat,2-n);
    const b=Table.load(a.save());
    for(let i=0;i<3;i++){
      b.s.hand=parseCards('AS KC'); b.s.dealer=parseCards('10S 8D'); b.stand();
      assert.equal(b.s.last.gold,i<n?1:0);b.next();
    }
  }
});
test('Pair, weak stand, count and near-inspection moves trigger from public decisions',()=>{
  const run=(mine,theirs,heat=0,swap=-1)=>{
    const t=Table.start({seed:'SURE',bet:1000000});
    t.s.hand=parseCards(mine);t.s.dealer=parseCards(theirs);t.s.heat=heat;t.s.count=0;
    t.s.sleeve=parseCards('9H')[0];
    if(swap>=0)t.swap(swap);t.stand();
    return t.s.last.combos.map(x=>x.id);
  };
  const pair=run('9C 9S','10D 7C');
  assert.ok(pair.includes('twinscore')&&pair.includes('evening'));
  assert.ok(run('10S 4C','10C QS 6C').includes('bustline'));
  const thin=run('9C 3S','10D 7C',3,1);
  assert.ok(thin.includes('razor')&&!thin.includes('twinscore'));
});
