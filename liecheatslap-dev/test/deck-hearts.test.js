import test from 'node:test';
import { assert, Profile, Run, SLAP, LIE, run } from './helpers.mjs';

// Force the final table's outcome so every deck can exercise settlement and recording.
function finish({ assisted, ...options }, won = true) {
  const r = run(options);
  if (assisted) r.cheat({ gold: 999 });
  if (r.s.mode !== 'classic') {
    r.s.gate = r.s.gates;
    r.s.round = 2;
    r.deal();
  }
  r.sit().finish(won, won ? 'bet' : 'out');
  r.settle();
  assert.equal(r.s.phase, won ? 'won' : 'lost');
  return r;
}

test('all 560 deck and heart wins are independent and survive the 20-run history limit', () => {
  const p = Profile.load(null);
  for (const game of [SLAP, LIE]) {
    const g = game.id;
    assert.equal(Object.keys(game.decks).length, g === 'slap' ? 36 : 34);
    for (const deck of Object.keys(game.decks)) {
      for (let heart = 1; heart <= 8; heart++) {
        const label = [g, deck, heart].join(' ');
        assert.equal(p.topHeart(g, deck), heart, label);
        assert.equal(p.beaten(g, deck, heart), false, label);
        p.record(finish({ game: g, deck, heart, profile: p }));
        assert.equal(p.beaten(g, deck, heart), true, label);
        assert.equal(p.cleared(g, deck), heart, label);
      }
      assert.equal(p.topHeart(g, deck), 8);
    }
  }
  const loaded = Profile.load(JSON.parse(JSON.stringify(p.save())));
  for (const game of [SLAP, LIE]) for (const deck of Object.keys(game.decks)) {
    assert.equal(loaded.cleared(game.id, deck), 8);
    for (let h = 1; h <= 8; h++) assert.ok(loaded.beaten(game.id, deck, h));
  }
});

test('replays and repeated records do not advance another heart', () => {
  const p = Profile.load(null);
  const win = finish({ game: 'lie', deck: 'standard' });
  p.record(win);
  p.record(Run.load(win.save()));
  assert.equal(p.s.lie.wins, 1);
  p.record(finish({ game: 'lie', deck: 'standard', seed: 'REMATCH' }));
  assert.equal(p.s.lie.wins, 2);
  assert.equal(p.cleared('lie', 'standard'), 1);
  assert.equal(p.topHeart('lie', 'standard'), 2);
  assert.equal(p.topHeart('lie', 'eggbasket'), 1);
  assert.equal(p.topHeart('slap', 'standard'), 1);
});

test('only unassisted victories in normal runs earn hearts', () => {
  for (const game of ['slap', 'lie']) {
    const p = Profile.load(null);
    const r = run({ game });
    r.sit().finish(true, 'bet');
    r.settle();
    p.record(r);
    p.record(finish({ game }, false));
    for (const mode of ['custom', 'trial', 'classic']) p.record(finish({ game, mode }));
    p.record(finish({ game, assisted: true }));
    assert.equal(p.cleared(game, 'standard'), 0);
    assert.equal(p.topHeart(game, 'standard'), 1);
  }
});

test('a legacy best heart and recorded wins fill exact spots without granting skipped hearts', () => {
  const p = Profile.load({ slap: {
    marks: { standard: 4, jacks: 8 },
    history: [
      { deck: 'standard', heart: 3, won: true },
      { deck: 'standard', heart: 2, won: false },
      { deck: 'standard', heart: 1, won: true },
      { deck: 'standard', heart: 1, won: true },
    ],
  } });
  assert.equal(p.mark('slap', 'standard'), 4);
  assert.equal(p.cleared('slap', 'standard'), 3);
  assert.equal(p.beaten('slap', 'standard', 2), false);
  assert.equal(p.topHeart('slap', 'standard'), 2);
  assert.equal(p.cleared('slap', 'jacks'), 1);
  assert.equal(p.topHeart('slap', 'jacks'), 1);
  assert.equal(p.cleared('lie', 'standard'), 0);
  p.record(finish({ game: 'slap', deck: 'standard', heart: 2 }));
  const q = Profile.load(p.save());
  assert.equal(q.topHeart('slap', 'standard'), 5);
  assert.equal(q.cleared('slap', 'standard'), 4);
  assert.equal(q.mark('slap', 'standard'), 4);
});
