import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES } from '../src/core/index.js';

for (const G of Object.values(GAMES)) {
  test(G.id + ' has 120 distinct named portraits, including ten legends', () => {
    const cards = Object.values(G.jokers);
    assert.deepEqual(Object.keys(G.cast.names).sort(), Object.keys(G.jokers).sort());
    assert.equal(cards.length, 120);
    assert.equal(new Set(cards.map(j => j.name)).size, 120);
    assert.equal(cards.filter(j => j.r === 'L').length, 10);
    for (const j of cards) {
      assert.ok(j.legacyName && j.name);
      assert.equal(G.name('joker', j.id), j.name);
      assert.ok(G.jokerLogic[j.id]);
    }
    for (const kind of ['joker','spell','curse','jar','finish','omen','amulet','gatekeeper']) {
      for (const id of Object.keys(G[kind === 'finish' ? 'finishes' : kind + 's'])) {
        assert.doesNotMatch(G.text(kind, id) || '', /\bjokers?\b|undefined/i, kind + ' ' + id);
      }
    }
    assert.match(G.text('curse','c_soul'), new RegExp(G.cast.legend));
    assert.match(G.text('jar','joker'), new RegExp(G.cast.one));
  });
}
test('Wild still adds playing-card Jokers, separate from the Court', () => {
  assert.match(GAMES.slap.text('deck','wild'), /four Joker cards/);
  assert.equal(GAMES.slap.name('combo','joker'), 'Joker');
  assert.match(GAMES.slap.decks.wild.goal, /five Pharaohs/);
});

test('all characters have individual flavor lines separate from their rules', () => {
  const lines = new Set();
  for (const G of Object.values(GAMES)) {
    assert.deepEqual(Object.keys(G.cast.lines).sort(),Object.keys(G.jokers).sort());
    for (const {id,line} of Object.values(G.jokers)) {
      assert.equal(line,G.cast.lines[id]);
      assert.ok(line.length >= 10 && line.length <= 100, id);
      assert.doesNotMatch(line,/[{}<>]/);
      assert.ok(!G.text('joker',id).includes(line));
      lines.add(line.toLowerCase().trim());
    }
  }
  assert.equal(lines.size,360);
});
