import test from 'node:test';
import assert from 'node:assert/strict';
import { Run, GAMES } from '../src/core/index.js';
import { parseCards } from '../src/core/cards.js';

const start=(game,deck,options={})=>Run.start({game,deck,seed:'SUPPORT',...options});
const fits=(r,id)=>r.game.jokerFits(r,id);
const weight=(r,id)=>r.game.jokerWeight(r,id);

test('Two by Two looks at matching cards instead of the original deck size',()=>{
  const r=start('lie','pairs');
  const check=expected=>{
    for(const id of ['whole_loaf','sealed_ledger'])assert.equal(fits(r,id),expected,id);
  };
  check(false);
  r.s.cards.push(...parseCards('3D','extra'));
  check(true);
  r.s.cards.at(-1).up='basalt';
  check(false);
  r.s.cards.at(-1).up='malachite';
  check(true);
  r.s.cards.pop();
  r.addJoker('card_up_the_sleeve');
  check(true);
  assert.ok(fits(r,'twin_sisters'));
});

test('Chicken Math changes read bonuses but preserves rewards for playing two cards',()=>{
  const r=start('lie','eggbasket');
  assert.ok(fits(r,'twin_sisters') && fits(r,'bold_painter'));
  assert.ok(!fits(r,'whole_loaf') && !fits(r,'fish_story'));
  r.addJoker('loose_count');
  assert.ok(!fits(r,'twin_sisters') && !fits(r,'bold_painter'));
  assert.ok(fits(r,'whole_loaf') && fits(r,'fish_story'));
  for(const id of ['one_voice','pair_of_oxen','river_delta','calf_yoke']) assert.ok(fits(r,id),id);
  const s=start('lie','singles');
  s.addJoker('extra_finger');
  assert.ok(fits(s,'whole_loaf') && fits(s,'twin_sisters'));
});

test('Lie filters according to actual card materials and restores weight as support returns',()=>{
  const r=start('lie','nofaces');
  for(const c of r.s.cards)if(c.rank<=5 || c.suit==='H')c.up='basalt';
  for(const id of ['small_talk','heart_scarab','name_dropper'])assert.ok(!fits(r,id));
  r.s.cards.push(...parseCards('KH','extra'));
  for(const id of ['heart_scarab','name_dropper']) {
    assert.ok(fits(r,id));
    assert.ok(weight(r,id)>0 && weight(r,id)<1);
  }
  r.s.cards.push(...parseCards('QH JH 3S','new'));
  for(const id of ['heart_scarab','name_dropper'])assert.equal(weight(r,id),1);
  assert.ok(fits(r,'small_talk'));
});

test('Crooked 21 tests distinct cards and minimum totals in the edited shoe',()=>{
  const r=start('cheat','standard');
  r.s.cards=parseCards('8H 9H 10C JD QD KC');
  for(const id of ['poncho','tinroof','tripod','dynamite','stray','mesa'])assert.ok(!fits(r,id),id);
  assert.ok(fits(r,'mountains'));
  r.s.cards[0].up='basalt';
  assert.ok(!fits(r,'mountains'));
  assert.ok(fits(r,'tinroof'));
  assert.ok(!fits(r,'stray'));
  r.s.cards.push(...parseCards('AS 9C','added'));
  for(const id of ['poncho','mountains','tinroof','tripod','dynamite','stray','mesa'])assert.ok(fits(r,id),id);
  r.s.cards=parseCards('2H 3C 4S 7D 8D 10H');
  assert.ok(!fits(r,'pan'));
  r.s.cards.push(...parseCards('AS','added'));
  assert.ok(fits(r,'pan'));
});

test('Niche Cowboy weights follow the current shoe, cost and deal allowance',()=>{
  const r=start('cheat','backdoor');
  assert.ok(weight(r,'hush')<.05 && weight(r,'hush')>0);
  assert.ok(!fits(r,'stetson'));
  r.s.cards.push(...parseCards('AS','extra'));
  assert.ok(fits(r,'stetson'));
  assert.equal(weight(r,'stetson'),.06);
  r.s.cards.push(...parseCards('AH','second'));
  assert.equal(weight(r,'stetson'),.35);
  r.s.cards.push(...parseCards('AC','third'));
  assert.equal(weight(r,'stetson'),1);
  r.s.rules.cost=2;
  assert.equal(weight(r,'hush'),1);
  const s=start('cheat','bootleg');
  assert.ok(weight(s,'lastdrop')<.05 && weight(s,'lastdrop')>0);
  s.s.rules.deals=16;
  assert.equal(weight(s,'lastdrop'),1);
  s.s.rules.deals=9;
  s.s.cards.length=52;
  assert.equal(weight(s,'lastdrop'),1);
});

test('Deck fit and weighting are deterministic, side-effect free and leave broad choices',()=>{
  for(const game of ['lie','cheat']) for(const deck in GAMES[game].decks) {
    const r=start(game,deck), before=r.save(), all=Object.values(r.game.jokers);
    const pool=all.filter(j=>fits(r,j.id));
    for(const j of pool) assert.ok(weight(r,j.id)>0 && weight(r,j.id)<=1,j.id);
    for(const tier of ['C','U','R','L'])assert.ok(pool.filter(j=>j.r===tier&&weight(r,j.id)===1).length>=3,deck+' '+tier);
    assert.deepEqual(r.save(),before);
  }
});
