import test from 'node:test';
import assert from 'node:assert/strict';
import { Run, GAMES } from '../src/core/index.js';
import { markSet } from '../src/core/marks.js';
import { effectInfo, previewCards, previewChange } from '../src/ui/effect-info.js';

for (const game of Object.values(GAMES)) {
  const mode = game.id;
  const start = () => Run.start({ game:mode, deck:'standard', heart:1, seed:'MINE9' });
  test(mode + ' shows each material spell’s actual effect without needing a run', () => {
    const spells = Object.values(game.spells).filter(spell => spell.makes);
    assert.equal(spells.length,8);
    for (const {id,makes} of spells) {
      const info = effectInfo(game, 'spell', id);
      assert.equal(info.name,game.materials[makes].name);
      assert.ok(info.text.startsWith(game.text('material',makes).replace('chance to pay','chance to earn')));
    }
    assert.equal(effectInfo(game,'spell','s_rising'),null);
    assert.equal(effectInfo(game,'spell','s_gold').name, {cheat:'Gold Dust',lie:'Honeycomb',slap:'Gold Leaf'}[mode]);
    assert.match(effectInfo(game,'spell','s_gold').text,/\{1 in 3\} chance to earn \{1 gold\} when it scores/);
  });
  test(mode + ' preview is a copy, matches the actual spell and retains mark and seal', () => {
    for (const spell of Object.values(game.spells).filter(x=>x.makes)) {
      const run = start(), card = run.s.cards[2];
      Object.assign(card, {up:'iron',mark:Object.keys(markSet(mode))[0],seal:'red'});
      const saved = JSON.stringify(run.save());
      const list = previewCards(run.s.cards);
      assert.notEqual(list,run.s.cards);
      const view = previewChange(game,card,spell.makes);
      assert.notEqual(view.after,card);
      assert.equal(view.keep.length,2);
      assert.equal(JSON.stringify(run.save()),saved);
      assert.equal(run.check('spell',spell.id,[card.id]).ok,true);
      run.cast('spell',spell.id,[card.id]);
      assert.deepEqual(view.after,card);
      assert.match(previewChange(game,card,spell.makes).change,/won’t stack/);
    }
  });
  test(mode + ' shows scoring conditions and accounts for the two-level upgrade', () => {
    const run = start();
    run.s.amulets.push('eye2');
    const before = JSON.stringify(run.save());
    for (const god of Object.values(game.gods)) {
      const move = game.combos[god.combo];
      const info = effectInfo(game,'god',god.id,run);
      assert.equal(info.name,move.name);
      assert.ok(info.text.startsWith(move.text));
      assert.equal(info.note,'Level 1 → 3');
      assert.equal(effectInfo(game,'god',god.id).note,null);
    }
    assert.equal(JSON.stringify(run.save()),before);
  });
  test(mode + ' describes random outcomes without drawing any', () => {
    const run = start(), before = JSON.stringify(run.save());
    for (const [kind,id,options] of [['spell','s_shine',game.finishes],['curse','c_ink',game.cartouches]]) {
      const values = effectInfo(game,kind,id,run).choices;
      assert.deepEqual(values.map(o=>o.name),Object.values(options).map(o=>o.name));
      assert.ok(values.every(o=>o.text.length>4));
    }
    assert.equal(effectInfo(game,'curse','c_jewels').name,game.finishes.jeweled.name);
    assert.equal(JSON.stringify(run.save()),before);
  });
}
