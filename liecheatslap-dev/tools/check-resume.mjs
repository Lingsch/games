// Compare a live table with one reconstructed from the same JSON snapshot.
// Require identical public events, settlement, and next saved state.
import {GAMES,Run} from '../src/core/index.js';
import {playSlap} from './bot.mjs';
import {playLie,resetAppraisal} from './liebot.mjs';
import {act} from './cheatbot.mjs';
import assert from 'node:assert/strict';
const statuses={};
const totals={won:0,lost:0,pending:0,swaps:0,wrong:0};
let n=0;
function trace(r){
 const {game}=r.s, t=r.table;
 const log=[];
 const watch=e=>{log.push(e); if(e.type==='score'){assert.ok(Number.isFinite(e.score));assert.ok(Number.isFinite(e.total))}};
 if(game==='slap')playSlap(t,{watch,seed:'BRIDGE'});
 else if (game==='lie'){resetAppraisal();playLie(t,{watch,seed:'BRIDGE'})}
 else {
  let count=0;
  while(t.s.phase!=='over'){assert.ok(++count<300);assert.ok(act(t));log.push(...t.drain())}
 }
 assert.equal(t.s.phase,'over');assert.ok(Number.isFinite(t.s.score));assert.ok(Number.isFinite(t.s.bet));
 const res=r.settle();assert.ok(['shop','won','lost'].includes(r.s.phase));
 const out=r.save();assert.ok(Number.isFinite(out.gold));
 if(r.s.phase==='shop')assert.deepEqual(Run.load(out).save(),out);
 return JSON.parse(JSON.stringify({log,res,out}));
}
for(const [game,def] of Object.entries(GAMES))for(const deck of Object.keys(def.decks))for(let heart=1;heart<=8;heart++){
 ++n;const seed='BRIDGE'+n;
 try{
  const r=Run.start({game,deck,heart,seed}),t=r.sit();
  if(game==='cheat') {
    const q=Run.start({game,deck,heart,seed}), qt=q.sit();
    if(qt.canSwap()&&qt.s.heat+qt.cost()<qt.maxHeat()){
      assert.ok(qt.swap(0)); qt.drain(); const other=Run.load(JSON.parse(JSON.stringify(q.save())));
      assert.notEqual(other.table.s.phase,'over');
      assert.deepEqual(trace(q),trace(other));
      totals.swaps++;
    }
  }
  if(game==='slap'){if(!t.flip())t.advance(210);t.advance(45)}
  if(game==='lie'){let moved=false;for(const q of t.claims()){const cards=(t.openPlay()?t.fits(0,q):t.you.hand).slice(0,t.limits(0).min);if(t.play(cards.map(c=>c.id),q).ok){moved=true;break;}}assert.ok(moved);t.advance(70)}
  if(game==='cheat'){assert.ok(act(t));}
  t.drain();
  if(game==='slap') {
    const q=Run.start({game,deck,heart,seed}), qt=q.sit();
    if(!qt.flip())qt.advance(750);
    if(qt.s.air)qt.advance(qt.s.air.at-qt.s.at+0.01);
    if(qt.s.pile.length && !qt.found().length && qt.slap()==='wrong'){
      qt.drain();const other=Run.load(JSON.parse(JSON.stringify(q.save())));
      assert.deepEqual(trace(q),trace(other));totals.wrong++;
    }
  }
  if(t.s.phase==='over'){assert.equal(game,'cheat');assert.ok(t.s.won);totals.pending++}
  const stage=game+'-'+t.s.phase+(t.s.air?'-air':'');statuses[stage]=(statuses[stage]||0)+1;
  const save=JSON.parse(JSON.stringify(r.save())),b=Run.load(save);
  assert.deepEqual(b.save(),save);
  const aout=trace(r),bout=trace(b);
  totals[aout.res.won?'won':'lost']++;
  assert.deepEqual(aout,bout);
 } catch(error) {
   console.error('Mismatch',game,deck,heart,seed);
   throw error;
 }
}
assert.ok(totals.swaps>0 && totals.wrong>0);
console.log({combinations:n,comparisons:n+totals.swaps+totals.wrong,statuses,totals});
