// node wayfarer-dev/t455_persistence.mjs
// Exercise the same realm actions as the game, with staged borders and no renderer.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import * as F from '../wayfarer/js/farscript.js';
import * as C from '../wayfarer/js/core.js';
import * as words from '../wayfarer/js/realmwords.js';
import * as lastWords from '../wayfarer/js/lastwords.js';
import * as yourWords from '../wayfarer/js/yourwords.js';

const { S, X } = C;
function load(name, scope, end = '') {
  const source = readFileSync(new URL('../wayfarer/js/' + name + '.js', import.meta.url), 'utf8');
  const local = source.replace(/^import .*|^export \{.*$/gm, '').replace(/export /g, '');
  return new Function(...Object.keys(scope), '{' + local + '\n' + end + '}')(...Object.values(scope));
}
const RL = load('realms', { ...C, F, ...words, seedOf: () => S.seed, sizeOf: () => S.worldSize },
  'return { ...X.realmTest, reconcile, say, RUINK, xy, idxOf, ownerI, realm, realmCounts, nOf, countOf };');
const ctx = { ...C, ...RL, RL, F, Q: { QD: {}, set(k, st) { S.quests[k] = { st }; } }, card: o => o, bind() {}, open() {}, close() {} };
load('yours', { ...ctx, W: yourWords, NPCS: {} });
const { tookBy, won } = load('realmtown', { ...ctx, W: words }, 'return { tookBy, won };');
load('ways', ctx);
const journal = [];
load('last', { ...ctx, W: lastWords, R: { journal(line) { journal.push(line); } }, RT: { realmFight: () => false } });
X.farLandTest = { LS: id => S.world.far.lands[id] ||= {} };

const day = 100, total = 62;
function setup(lands) {
  const w = { n: 8, R: {}, day, log: [], hold: {}, pace: 0 };
  C.setState({ seed: 1, worldSize: 'small', clock: (day - 1) * 1440 + 480, stats: {}, quests: {},
    world: { realms: w, flags: { tutDone: 1 }, far: { lands: {}, fronts: {} } } });
  const cells = Array(64).fill('.');
  cells[0] = cells[36] = '#';
  for (const [c, n] of Object.entries(lands)) {
    const ruin = RL.RUINK[c];
    w.R[c] = { seat: ruin ? 0 : cells.indexOf('.'), ruin, str: 1, ally: '', wars: {}, over: '',
      temper: ruin ? 'cruel' : 'careful', name: c };
    for (let j = 0; j < n; j++) cells[cells.indexOf('.')] = c;
  }
  w.own = cells.join('');
  return w;
}
function reload() {
  C.setState(JSON.parse(JSON.stringify(S)));
  RL.catchUp();
  return S.world.realms;
}
function locked(w, by, n = 44) {
  assert.deepEqual(w.last, { day, by, share: n / total });
  assert.equal(w.log.filter(e => e[1] === 'most').length, 1);
  assert.equal(S.world.fin, undefined);
}

test('A signed alliance can cross 70% and break on the same day', () => {
  const w = setup({ a: 28, b: 16 });
  RL.befriend(w, day, 'a', 'b');
  assert.equal(RL.share('a', w), 44 / total);
  RL.declare(w, day, 'a', 'b');
  assert.equal(RL.share('a', w), 28 / total);
  locked(reload(), 'a');
});

test('Vassals join a formal alliance once and the first record survives later events', () => {
  const w = setup({ a: 23, b: 13, c: 7, d: 1 });
  RL.finish(w, day, 'c', 'b', true);
  RL.befriend(w, day, 'a', 'b');
  RL.befriend(w, day, 'a', 'b');
  assert.equal(RL.share('a', w), 43 / total);
  assert.equal(w.last, undefined);
  RL.finish(w, day, 'd', 'b', true);
  locked(w, 'a');
  RL.finish(w, day, 'b', 'a', true);
  RL.step(w, day + 1);
  locked(w, 'a');
});

test('Taking the final town clears the old orders and records the player immediately', () => {
  const w = setup({ Y: 43, a: 1 });
  const i = w.R.a.seat;
  RL.declare(w, day, 'Y', 'a');
  w.R.Y.march = { o: 'a', i };
  X.yoursTest.take(i, 'a');
  assert.equal(w.R.a.end, day);
  assert.equal(w.R.Y.march, null);
  locked(w, 'Y');
});

test('A town taken for a rival can start the final story on the spot', () => {
  const w = setup({ a: 43, b: 3 });
  const L = RL.landI(w.own.indexOf('.'));
  tookBy({ id: L.id, far: L }, 'a');
  locked(w, 'a');
});

test('A battlefield victory moves the displaced capital and ends an empty realm', () => {
  const w = setup({ a: 42, b: 2 });
  RL.declare(w, day, 'a', 'b');
  for (let left = 1; left >= 0; left--) {
    const seat = w.R.b.seat;
    w.job = { st: 10, k: 'strike', c: 'a', o: 'b', to: seat };
    won({ c: { far: RL.landI(seat) }, side: 'strike' });
    assert.equal(w.own[seat], 'a');
    assert.equal(w.job.st, 20);
    if (left) {
      assert.equal(w.own[w.R.b.seat], 'b');
      assert.equal(w.last, undefined);
    }
  }
  assert.equal(w.R.b.end, day);
  assert.deepEqual(w.R.a.wars, {});
  locked(w, 'a');
});

test('A same-day save is reconciled before the next turn, preserving earlier alternate routes', () => {
  setup({ a: 44 });
  locked(reload(), 'a');
  const other = setup({ a: 46 });
  other.last = { day: 68, by: 'a', share: 0.4, how: 'coin' };
  assert.deepEqual(reload().last, other.last);
});

test('One-sided treaties and vassal alliances cannot manufacture a trigger', () => {
  const w = setup({ a: 25, b: 20, c: 5 });
  w.R.a.ally = 'b';
  assert.equal(reload().last, undefined);
  const now = RL.RW();
  now.R.b.over = 'c';
  RL.befriend(now, day, 'a', 'b');
  assert.equal(reload().last, undefined);
});

test('Combat delays the introduction even after the original alliance breaks', () => {
  const w = setup({ a: 31, b: 13 });
  RL.befriend(w, day, 'a', 'b');
  RL.declare(w, day, 'a', 'b');
  reload();
  const { G } = C;
  Object.assign(G, { player: { boat: true }, cell: { outdoor: true }, combatT: 5, titleCam: null, menu: null });
  X.questTick(1);
  assert.equal(S.world.fin, undefined);
  G.combatT = 0;
  X.questTick(1);
  assert.equal(S.world.fin?.by, 'a');
  assert.equal(S.quests.last.st, 10);
  assert.equal(S.world.fin.end, undefined);
  reload();
  X.questTick(1);
  assert.deepEqual(journal, [lastWords.LOG[10]]);
});
