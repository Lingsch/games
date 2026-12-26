// Run against dist/qa with Playwright installed. Set CHROME to use a local Chromium.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--disable-gpu'] });
const errors = [];

async function check(market) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  page.setDefaultTimeout(6000);
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('lcs.settings', JSON.stringify({ sound: 0, music: 0, tips: false })));
  await page.goto(new URL('../dist/qa/index.html', import.meta.url).href);
  await page.waitForSelector('body.ready');
  const order = await page.evaluate(async shop => {
    const app = window.game;
    app.setMode('cheat');
    await app.newRun({ deck: 'standard', heart: 1, seed: 'ORDER', gold: 2 });
    const run = app.run;
    // Twins copies the next card. Timetable adds a deal, Wrench discounts refresh.
    const keys = ['twins', 'timetable', 'wrench', 'twenty'].map(id => run.addJoker(id).key);
    if (shop) run.openShop();
    app.route();
    return keys;
  }, market);
  const cards = page.locator('.shelf .sj .jk');
  await cards.first().scrollIntoViewIfNeeded();
  const originals = await page.evaluateHandle(() => ({
    row: document.querySelector('.shelf .sj'),
    cards: [...document.querySelectorAll('.sj .jk')].map(el => [el, el.dataset.key, el.querySelector('canvas')]),
    stock: [...document.querySelectorAll('.inventory canvas')]
  }));
  if (market) assert.ok(await originals.evaluate(o => o.stock.length), 'Expected stock artwork');
  const [twins, timetable, wrench] = order;
  // Allow the batched write to happen on its own, before pagehide can flush it.
  const saved = () => page.waitForFunction(expected => {
    const data = JSON.parse(localStorage.getItem('lcs.run.cheat'));
    return JSON.stringify(data?.d.jokers.map(j => j.key)) === JSON.stringify(expected);
  }, order);
  async function verify(from, to) {
    if (from != null) order.splice(to, 0, order.splice(from, 1)[0]);
    const state = await page.evaluate(({ row, cards, stock }) => ({
      keys: window.game.run.s.jokers.map(j => j.key),
      shown: [...row.querySelectorAll('.jk')].map(el => el.dataset.key),
      retained: row.isConnected && cards.every(([el, key, art]) => el.dataset.key === key && row.contains(el) && el.contains(art))
        && stock.every(el => el.isConnected),
      dragging: row.matches('.dragging') || [...row.children].some(el => el.style.transform || el.matches('.lifted'))
    }), originals);
    assert.deepEqual(state, { keys: order, shown: order, retained: true, dragging: false });
    const copied = order[order.indexOf(twins) + 1];
    const deals = copied === timetable ? 11 : 10;
    assert.match(await page.locator(market ? '.next-bet' : '.table-limit').innerText(), new RegExp('\\b' + deals + ' deals\\b'));
    if (market) {
      const refresh = page.locator('.market .refresh');
      const price = copied === wrench ? 1 : 3;
      assert.equal(await refresh.locator('.tender').innerText(), String(price));
      assert.equal(await refresh.getAttribute('aria-label'), 'Refresh stock for ' + price + ' gold');
      assert.equal(await refresh.isEnabled(), price <= 2);
    }
  }
  await verify();
  const touch = await page.context().newCDPSession(page);
  const send = (type, point) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] });
  const center = i => cards.nth(i).evaluate(el => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  });
  // Cancel after the neighbors have actually shifted, then reuse the same card.
  for (const cancel of [true, false]) {
    await send('touchStart', await center(1));
    await send('touchMove', await center(3));
    await page.waitForSelector('.sj.dragging .lifted');
    await send(cancel ? 'touchCancel' : 'touchEnd');
    // The touch command can return before the browser delivers pointercancel.
    await page.waitForSelector('.sj.dragging',{state:'detached'});
    if (cancel) await verify();
    else await verify(1, 3);
  }
  await saved();

  for (const [from, to] of [[3, 1], [0, 3], [3, 0]]) {
    const a = await center(from), b = await center(to);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps: 3 });
    await page.mouse.up();
    await verify(from, to);
  }
  for (const [from, to] of [[0, 1], [1, 0], [1, 2]]) {
    await cards.nth(from).tap();
    await page.getByRole('button', { name: to > from ? 'Move right' : 'Move left', exact: true }).tap();
    await page.locator('.detail').waitFor({ state: 'detached' });
    await verify(from, to);
  }
  await saved();
  await page.close();
  console.log(market ? 'Market' : 'Gate', 'reorder, copy effects and save passed');
}

try {
  await check(false);
  await check(true);
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
