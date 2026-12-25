import test from 'node:test';
import assert from 'node:assert/strict';
import { Run } from '../src/core/index.js';
import { createStore, readRun, saveKey } from '../src/ui/save-storage.js';

function memory() {
  const data = new Map();
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, raw) => data.set(key, raw),
    removeItem: key => data.delete(key),
  };
}

test('all nine save keys and existing run data survive a round trip', () => {
  const db = memory(), store = createStore(() => db);
  for (const game of ['slap', 'cheat', 'lie']) {
    for (const mode of ['run', 'custom', 'trial']) {
      const run = Run.start({ game, mode, seed: 'STORAGE' });
      const key = 'run.' + game + (mode === 'run' ? '' : '.' + mode);
      assert.equal(saveKey(run.s), key);
      for (const phase of ['offer', 'table', 'shop', 'jar']) {
        if (phase === 'table') run.sit();
        if (phase === 'shop') run.openShop();
        if (phase === 'jar') run.openJar(run.s.shop.jars[0].id);
        const saved = { t: 'Gate 1', d: run.save() };
        assert.equal(store.set(key, saved), true);
        assert.equal(db.getItem('lcs.' + key), JSON.stringify(saved));
        assert.equal(Run.load(readRun(store, key).value.d).s.phase, phase);
      }
      assert.equal(store.set(key, undefined), true);
      assert.equal(readRun(store, key).status, 'empty');
    }
  }
});

test('unreadable, incomplete and misfiled saves stay untouched', () => {
  const db = memory(), store = createStore(() => db), key = 'run.slap';
  const d = Run.start({ game: 'slap', seed: 'STORAGE' }).save();
  delete d.mode;
  store.set(key, { d });
  assert.equal(readRun(store, key).status, 'ok');
  for (const raw of ['{', 'null', '{}', ...[{ game: 'cheat' }, { mode: 'trial' }, { phase: 'table' },
    { phase: 'jar' }, { phase: 'shop' }, { phase: 'unknown' }].map(value => JSON.stringify({ d: { ...d, ...value } }))]) {
    db.setItem('lcs.' + key, raw);
    assert.equal(readRun(store, key).status, 'invalid');
    assert.equal(db.getItem('lcs.' + key), raw);
  }
});

test('denied storage is distinguishable from an empty save', () => {
  const store = createStore(() => { throw new Error('storage blocked'); });
  assert.equal(readRun(store, 'run.cheat').status, 'unavailable');
  assert.equal(store.get('mode', 'slap'), 'slap');
  assert.equal(store.set('run.cheat', {}), false);
  assert.equal(store.set('run.cheat', undefined), false);
});

test('throwing and silently discarded writes report failure and preserve the old value', () => {
  const db = memory(), store = createStore(() => db);
  assert.equal(store.set('profile', { wins: 1 }), true);
  const write = db.setItem;
  for (const fail of [() => { throw new Error('full'); }, () => {}]) {
    db.setItem = db.removeItem = fail;
    assert.equal(store.set('profile', { wins: 2 }), false);
    assert.equal(store.set('profile', undefined), false);
    assert.deepEqual(store.get('profile'), { wins: 1 });
  }
  db.setItem = write;
  assert.equal(store.set('profile', { wins: 2 }), true);
});
