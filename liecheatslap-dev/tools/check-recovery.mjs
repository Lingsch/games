// Build with --qa, then run in an isolated Playwright context. The injected
// faults end on reload. CHROME can point to a locally installed browser.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--disable-gpu'] });
const errors = [];
const url = new URL('../dist/qa/index.html', import.meta.url).href;

async function open() {
  const p = await browser.newPage({viewport:{width:390,height:844}, isMobile:true, hasTouch:true});
  p.setDefaultTimeout(12000);
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(url);
  await p.waitForSelector('body.ready');
  return p;
}
async function play(fault, win = true) {
  const p = await open();
  await p.evaluate(async ({fault, win}) => {
    const app = window.game;
    app.setMode('slap');
    const trial = fault === 'trials';
    await app.newRun({deck:'standard', seed:'RECOVER', ...(trial ? {mode:'trial',trial:'chairs'} : {})});
    app.saveProfile();
    const r = app.run;
    r.s.gate = 8;
    r.s.round = 2;
    r.deal();
    const t = r.sit();
    app.saveRun(true);
    const write = Storage.prototype.setItem, remove = Storage.prototype.removeItem;
    window.fault = fault;
    Storage.prototype.setItem = function(key, value) {
      if (key === 'lcs.' + window.fault || window.fault === 'all') throw new DOMException('Simulated full store', 'QuotaExceededError');
      return write.call(this, key, value);
    };
    Storage.prototype.removeItem = function(key) {
      if (window.fault === 'remove' && key === 'lcs.run.slap') return;
      return remove.call(this, key);
    };
    t.s.score = win ? t.s.bet : 0;
    t.finish(win, win ? 'bet' : 'slaps');
    app.settle();
  }, {fault,win});
  await p.waitForSelector('.retryResult');
  // A background flush cannot replace a pending result with an ordinary save.
  await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  return p;
}
async function reload(p, slot = 'run.slap') {
  await p.reload();
  await p.waitForSelector('body.ready');
  await p.evaluate(key => window.game.resume(key), slot);
}
const state = p => p.evaluate(() => {
  const db = key => JSON.parse(localStorage.getItem('lcs.' + key));
  const g = db('profile').slap;
  const slot = key => { const s = db(key); return s?.pending ? 'recover' : s?.d.phase ?? null; };
  return [g.runs, g.wins, g.history.length, slot('run.slap'), slot('run.slap.trial'), db('trials')?.slap?.chairs ?? 0];
});
const win = [1,1,1,null,null,0];
try {
  for (const fault of ['all','profile']) {
    const p = await play(fault);
    assert.deepEqual(await state(p), [0,0,0,fault === 'all' ? 'table' : 'recover',null,0]);
    await p.evaluate(() => { window.fault = ''; });
    await p.locator('.retryResult .gold').tap();
    await p.waitForSelector('.cash');
    assert.deepEqual(await state(p), win);
    await p.close();
    console.log('Retry passed', fault);
  }
  for (const fault of ['profile','remove','trials','loss']) {
    const p = await play(fault === 'loss' ? 'profile' : fault, fault !== 'loss');
    const trial = fault === 'trials';
    assert.equal((await state(p))[trial ? 4 : 3], 'recover');
    await reload(p, trial ? 'run.slap.trial' : 'run.slap');
    await p.waitForSelector(fault === 'loss' ? '.end' : '.cash');
    assert.deepEqual(await state(p), trial ? [0,0,0,null,null,1] : fault === 'loss' ? [1,0,1,null,null,0] : win);
    await p.close();
    console.log('Interrupted result passed', fault);
  }
  const interrupted = await open();
  await interrupted.evaluate(async () => {
    const app = window.game;
    app.setMode('lie');
    await app.newRun({deck:'standard',seed:'ACTIVE'});
    const write = Storage.prototype.setItem;
    window.fault = true;
    Storage.prototype.setItem = function(key, value) {
      if (key === 'lcs.run.lie' && window.fault) return;
      return write.call(this,key,value);
    };
    app.run.s.gold = 29;
    app.title();
  });
  await interrupted.waitForSelector('.retryRun');
  await interrupted.evaluate(() => { window.fault = false; });
  await interrupted.locator('.retryRun .gold').tap();
  await interrupted.waitForSelector('.title .plays.has-run');
  await interrupted.reload();
  await interrupted.locator('.title .plays .gold').tap();
  await interrupted.waitForSelector('.gate');
  assert.equal(await interrupted.evaluate(() => window.game.run.s.gold),29);
  await interrupted.close();
  console.log('Active run retry passed');
  const p = await open();
  const stale = await p.evaluate(async () => {
    const app = window.game;
    app.setMode('cheat');
    await app.newRun({deck:'standard',seed:'TABS'});
    const key = 'lcs.run.cheat', latest = JSON.parse(localStorage.getItem(key));
    latest.d.gold = 57;
    localStorage.setItem(key, JSON.stringify(latest));
    window.dispatchEvent(new Event('pagehide'));
    return JSON.parse(localStorage.getItem(key)).d.gold;
  });
  assert.equal(stale,57);
  console.log('Stale background flush passed');
  await p.close();
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
