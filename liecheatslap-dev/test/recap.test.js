import test from 'node:test';
import { assert, run, table, score, lay, parseCards } from './helpers.mjs';
import { recentScores, rememberScore, scoreRecord, tableMargin, exact } from '../src/ui/recap-data.js';

test('Slap shows the full burn payout from Khepri the Firekeeper and the timing multiplier in order', () => {
  const r = run(), t = table({pile:'7S 2H', stack:18, jokers:['ember_bowl','burnt_offering'],rules:{burn:11}});
  t.miss(0, 1);
  lay(t, '7S 7H');
  const {e} = score({t,ms:10}), original = structuredClone(e);
  rememberScore(r,e);
  const [play] = recentScores(r);
  assert.equal(play.total, e.total);
  assert.deepEqual(play.rows.map(x=>x.running),e.steps.map(s=>s.run));
  assert.equal(play.rows.find(x=>x.name === 'Khepri the Firekeeper').effect, '+33 Boost');
  assert.ok(play.rows.some(x=>x.by === 'grade' && x.effect.includes('×')));
  assert.deepEqual(e,original);
});

test('Lie keeps the final scoring play separate from the whole-table double', () => {
  const r = run({game:'lie'}), t = r.sit();
  t.s.gone.push(...t.you.hand.splice(1));
  t.s.score = 100;
  t.s.bet = 20000;
  for (const p of t.rivals) p.barred = true;
  assert.ok(t.play([t.you.hand[0].id]).ok);
  t.advance(3000);
  const e = t.drain().find(e=>e.type==='score'), before = r.save();
  rememberScore(r,e);
  assert.deepEqual(r.save(),before);
  const result = r.settle(), [rec] = recentScores(r);
  assert.equal(result.score, 2 * (rec.total+100));
  assert.equal(tableMargin(result).math, exact(rec.total+100)+' × 2 = '+exact(result.score));
  assert.equal(tableMargin(result).label, exact(20000-result.score)+' short');
});

test('Cheat records only scored deals and does not duplicate a redraw', () => {
  const r = run({game:'cheat'}), t = r.sit();
  t.s.hand=parseCards('10C 9H','h');
  t.s.dealer=parseCards('10S 7H','d');
  t.stand();
  const v=t.view(), before = r.save();
  const visible = new Map(v.hand.map(c=>[c.id,'Visible card']));
  for(let i=0;i<3;i++) rememberScore(r,v.last,v.deal,visible);
  assert.equal(recentScores(r).length,1);
  const rec=recentScores(r)[0];
  assert.equal(rec.total,v.last.points);
  assert.equal(rec.deal,1);
  assert.ok(rec.rows.some(row=>row.name==='Visible card'));
  assert.ok(rec.rows.some(row=>row.name.endsWith('Lv 1')));
  assert.deepEqual(rec.rows.at(-1).running,[v.last.chips,v.last.mult]);
  assert.deepEqual(r.save(), before);
  rememberScore(r,{points:0,steps:[]},2);
  assert.equal(recentScores(r).length,1);
});

test('Score history is isolated by run, newest first and capped at three plays', () => {
  const r = run(), {e} = score();
  for(let i=1;i<=5;i++) { r.s.gate=i;rememberScore(r,e); }
  rememberScore(r,{...e,seat:2});
  rememberScore(r,{...e,how:'gift'});
  assert.deepEqual(recentScores(r).map(x=>x.gate),[5,4,3]);
  assert.equal(recentScores(run()).length,0);
  const classic=run({mode:'classic'});
  rememberScore(classic,e);
  assert.equal(recentScores(classic).length,0);
});
test('Recap preserves fractional, negative, zero, mark, gold and replay effects',()=>{
  const r=run();
  const entry=scoreRecord(r.game,{steps:[
    {by:'card',mark:'ankh',chips:18},
    {by:'card',chips:0,card:3,again:true},
    {by:'heat',xmult:1.125,mult:-2,gold:1},
  ]},r.s);
  assert.equal(entry.rows[0].name,'Ankh');
  assert.ok(entry.rows[1].name.endsWith('again'));
  assert.equal(entry.rows[1].effect,'+0 Base');
  assert.equal(entry.rows[2].effect,'−2 Boost · ×1.125 Boost · +1 gold');
  assert.equal(tableMargin({score:1200001,bet:1200000}).label,'1 over the bet');
  assert.equal(tableMargin({score:400,bet:400}).label,'Bet met exactly');
  assert.equal(tableMargin({score:0,bet:100}).ratio,0);
});
