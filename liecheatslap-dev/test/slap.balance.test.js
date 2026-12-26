import test from 'node:test';
import { assert, run, table, SLAP } from './helpers.mjs';

test('late Slap bets rise sharply even immediately after Geb', () => {
  const r = run();
  for (let gate = 4; gate < 8; gate++) {
    for (const round of [0, 1, 2]) {
      assert.ok(r.betAt(gate + 1, round) >= 1.8 * r.betAt(gate, round));
    }
    r.cheat({ gate, gatekeeper: 'geb' });
    const heavy = r.offer().bet;
    r.cheat({ gate: gate + 1, gatekeeper: 'sobek' });
    assert.ok(r.offer().bet >= 1.4 * heavy, 'gate ' + (gate + 1));
  }
});

test('Slap dawn allows for extra rivals and slower decks, respecting explicit rules', () => {
  const dawn = opts => run(opts).sit().view().dawn;
  const solo = dawn();
  assert.ok(solo >= 130 && solo <= 200);
  assert.ok(dawn({ rules: { rivals: 3, rivalsMin: 3 } }) > solo);
  assert.ok(dawn({ deck: 'suits' }) > solo);
  assert.equal(dawn({ deck: 'suits', rules: { dawn: 177 } }), 177);
  assert.equal(dawn({ mode: 'trial', rules: { dawn: 210 } }), 210);
  assert.equal(dawn({ mode: 'classic' }), 600);
});

test('shared runs tighten dawn across early difficulties, stopping at gate eight', () => {
  const dawn = (gate, opts = {}) => {
    const r = run({ shared: true, ...opts });
    r.cheat({ gate });
    return r.sit().view().dawn;
  };
  assert.deepEqual([1, 2, 5, 8, 9].map(gate => dawn(gate)), [180, 168, 148, 143, 143]);
  assert.deepEqual([1,2,5,8,9].map(gate=>dawn(gate,{curve:25})),[180,174,156,138,138]);
  assert.equal(dawn(8, { shared: false }), 180);
  assert.equal(dawn(8, { heart: 2, curve: 280, rules: { rivals: 1 } }), 143);
  assert.equal(dawn(8, { heart: 2, rules: { rivals: 1 } }), 153);
  assert.equal(dawn(8, { heart: 2, rules: { rivalsMin: 2 } }), 153);
  assert.equal(dawn(8, { heart: 2, curve: 25, rules: { rivalsMin: 2 } }), 150);
  assert.equal(dawn(8, { heart: 4, curve: 280, rules: { rivalsMin: 3 } }), 153);
  assert.equal(dawn(8, { heart: 4, rules: { rivalsMin: 3 } }), 172);
  assert.equal(dawn(8, { rules: { dawn: 215 } }), 215);
  assert.equal(dawn(8, { mode: 'custom' }), 600);
});

function lastCard(first, bet = 1, jokers = []) {
  const t = table({ bet, jokers, rules: { dawn: 2 } });
  t.you.stack[0].rank = first;
  t.rivals[0].stack[0].rank = 7;
  t.rivals[0].barred = true;
  t.flip();
  t.advance(1550);
  assert.equal(t.s.dealt, 2);
  return t;
}

test('a double on the last card gives one slap window, even across a save', () => {
  const t = lastCard(7);
  assert.equal(t.flip(), false);
  const late = SLAP.Table.load(t.save());
  assert.equal(t.slap(), 'hit');
  assert.deepEqual(t.s.result, { won: true, why: 'bet' });
  late.advance(2000);
  assert.deepEqual(late.s.result, { won: false, why: 'time' });
  assert.equal(late.s.dealt, 2);
  const short = lastCard(7, 1e9);
  short.slap();
  assert.deepEqual(short.s.result, { won: false, why: 'time' });
});

test('the last challenge pays, a blank card closes the table, and a rescue still works', () => {
  const t = lastCard(11);
  t.advance(2000);
  assert.deepEqual(t.s.result, { won: true, why: 'bet' });
  assert.deepEqual(lastCard(2).s.result, { won: false, why: 'time' });
  const saved = lastCard(7, 1e9, ['reed_boat']);
  saved.advance(2000);
  assert.equal(saved.s.result, null);
  assert.equal(saved.s.jokers.length, 0);
  assert.ok(saved.flip());
});
