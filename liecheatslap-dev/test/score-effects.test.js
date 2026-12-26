import test from 'node:test';
import assert from 'node:assert/strict';
import {scoreAccent,decorateScore} from '../src/ui/score-effects.js';

const game = {
  id:'slap',
  jokers:{king:{r:'L'}, queen:{r:'R'}, jack:{r:'R'}, nine:{r:'U'}, two:{r:'C'}},
};
const step = (id,i,values={mult:1}) => Object.freeze({by:'joker',id,i,...values});
const result = (...steps) => Object.freeze({total:1,mult:3,steps:Object.freeze(steps)});

test('score accents follow each mode’s gate curve and require a scoring play', () => {
  for (const [id,first,last] of [['slap',10,75],['lie',15,180],['cheat',10,105]]) {
    const check = (gate,mult,points=1) => scoreAccent({...game,id},gate,id==='cheat'?{points,mult}:{total:points,mult});
    assert.equal(check(1,first-1),null);
    assert.equal(check(1,first).peak,true);
    assert.equal(check(8,last-1),null);
    assert.equal(check(8,last).peak,true);
    assert.equal(check(9,last).peak,true);
    assert.equal(check(8,last,0),null);
  }
});

test('a legendary and rare or three qualifying characters share one highlight', () => {
  const pair = scoreAccent(game,2,result(step('king',1,{xchips:1.5}),step('queen',0,{chips:3})));
  assert.equal(pair.peak,false);
  assert.equal(pair.linked,true);
  assert.deepEqual([...pair.slots],[[1,'king'],[0,'queen']]);
  const trio = scoreAccent(game,2,result(step('queen',0),step('jack',1),step('nine',2,{xmult:2})));
  assert.equal(trio.linked,true);
  assert.equal(trio.slots.size,3);
});

test('repeated slots, finishes, common cards, penalties and gold alone do not trigger a combination', () => {
  const base = [step('queen',0),step('jack',1)];
  for (const extra of [step('queen',0),step('king',0),step('king',2,{by:'finish',mult:2}),step('two',2),
                       step('king',2,{chips:-1,xmult:.5}),step('king',2,{gold:4})]) {
    assert.equal(scoreAccent(game,1,result(...base,extra)),null);
  }
});

test('less motion, instant counting, skipping and destroyed tables bypass DOM effects', () => {
  for (const [table,set] of [[{},{calm:true}],[{},{speed:4}],[{skipCount:true},{}],[{dead:true},{}]]) {
    assert.doesNotThrow(() => decorateScore(table,null,null,set));
  }
});
