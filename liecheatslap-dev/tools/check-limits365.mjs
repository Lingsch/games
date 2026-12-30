// Run after node tools/build.mjs --qa with Playwright and optional CHROME.
// Set QA_SHOTS to an external directory to keep phone screenshots.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--disable-gpu'] });
const errors = [];
const url = new URL('../dist/qa/index.html', import.meta.url).href;

async function mobile(mode, width, height, quiet = false) {
  const p = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true });
  p.setDefaultTimeout(10000);
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', msg => {
    if (msg.type() === 'error' || /Could not (resume|save) run/.test(msg.text())) errors.push(msg.text());
  });
  const name = (quiet ? 'whisker' : mode) + '-' + width + 'x' + height;
  const shot = async stage => {
    if (process.env.QA_SHOTS) await p.screenshot({ path: join(process.env.QA_SHOTS, name + '-' + stage + '.png') });
  };
  const lie = mode === 'lie';
  const full = lie ? 'Wrong calls 5/5' : 'Burns 10/10';
  const warning = lie ? 'Next wrong call ends run' : 'Next burn ends run';
  const clean = text => text.replace(/\s/g, '').toLowerCase();

  async function hud(expected, stage) {
    const tag = p.locator('.tags .allowance');
    await tag.waitFor({ state: 'visible' });
    await shot(stage);
    const data = await tag.evaluate(el => {
      const b = el.getBoundingClientRect();
      return {
        text: el.textContent,
        inView: b.left >= -1 && b.top >= 0 && b.bottom <= innerHeight + 1 && b.right <= innerWidth + 1,
        fits: el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1
      };
    });
    assert.equal(clean(data.text), clean(expected), name + ' ' + stage + ' ' + data.text);
    assert.ok(data.inView && data.fits, name + ' ' + stage + ' clipped ' + JSON.stringify(data));
  }

  await p.addInitScript(() => localStorage.setItem('lcs.settings', JSON.stringify({
    sound: 0, music: 0, tips: false, calm: true, speed: 4
  })));
  await p.goto(url);
  await p.waitForSelector('body.ready');
  await p.evaluate(async ({ mode, quiet }) => {
    game.setMode(mode);
    game.profile.s[mode].clears.standard = [1, 2, 3, 4, 5, 6, 7];
    await game.newRun({ deck: 'standard', seed: 'HARD365', heart: 8 });
    if (quiet) game.run.cheat({ gate: 5, gatekeeper: 'quiet' });
    game.sit();
  }, { mode, quiet });
  await p.waitForFunction(() => !game.screen.busy && !game.screen.going && !!document.querySelector('.tags .allowance'));
  await p.evaluate(() => { game.screen.paused = true; });
  await p.locator('.shout').waitFor({ state: 'hidden' });
  await hud(full, 'start');
  await p.locator('.tags .allowance').tap();
  await p.locator('.toast').filter({ hasText: lie ? 'Resets every table' : 'Resets every gate' }).waitFor();

  // Drive the actual penalty logic to the limit, then save with the next
  // decision open. Leave the final tap to the phone's touch controls.
  await p.evaluate(({ lie, quiet }) => {
    const r = game.run;
    let t = r.table;
    if (lie) {
      const lay = () => {
        const p = quiet ? t.rivals[0] : t.rivals.at(-1);
        const cards = t.hand(p).slice(0, quiet ? 2 : 1);
        t.s.pos = t.s.order.indexOf(cards[0].rank);
        t.turnTo(p.seat);
        t.lay(p.seat, cards.map(c => c.id), t.claims()[0]);
      };
      if (!quiet) for (let i = 0; i < 5; i++) {
        lay();
        if (!t.call()) throw Error('Could not call the honest claim');
        t.advance(t.val('reveal') + 0.01);
      }
      lay();
      Object.assign(t.s.play, { caller: null, you: true, clock: null });
    } else {
      for (const taps of [4, 4, 2]) {
        t.you.stack[0].rank = 8;
        t.play(0);
        t.advance(t.s.rules.flight + 1);
        t.s.due = t.s.wait = null;
        for (const p of t.rivals) p.plan = null;
        for (let i = 0; i < taps; i++) if (t.slap() !== 'wrong') throw Error('Expected a burn');
        if (r.s.round < 2) {
          t.give({ score: 1e8 });
          if (!r.settle().won || !r.leave().ok) throw Error('Could not advance to next table');
          t = r.sit();
        }
      }
    }
    if (!game.saveRun(true)) throw Error('Could not checkpoint table');
  }, { lie, quiet });
  await p.reload();
  await p.waitForSelector('body.ready');
  await p.evaluate(() => game.resume());
  await p.locator('button.readyb').tap();
  await p.waitForFunction(() => game.screen.t && !game.screen.paused && !game.screen.busy);
  await hud(quiet ? full : warning, 'resumed');

  if (quiet) {
    const state = await p.evaluate(() => {
      const s = game.screen, v = s.t.view();
      return [v.play.ids, v.play.n, v.pile.n, s.rivals[1].cnt.textContent, s.pile.map(card => card.id)];
    });
    assert.deepEqual(state, [null, null, null, '?', ['quiet']]);
    await p.locator('.callb').tap();
    await p.waitForFunction(() => !game.screen.t.s.play?.quiet && !game.screen.busy && !game.screen.going);
    assert.ok(await p.evaluate(() => !game.screen.pile.some(card => card.id === 'quiet')));
  } else {
    // Rotate the open decision and make sure small screens keep the warning.
    for (const [w, h] of [[320, 568], [844, 390], [width, height]]) {
      await p.setViewportSize({ width: w, height: h });
      await p.waitForFunction(() => game.screen.W === innerWidth && game.screen.H === innerHeight);
      if (w !== width) await hud(warning, 'resumed-' + w + 'x' + h);
    }
    await p.locator(lie ? '.callb' : '.zone').tap();
    await p.waitForSelector('.end[data-result=lost] .endp');
    await shot('defeat');
    const reason = lie ? 'Too many wrong calls' : 'Burn limit exceeded';
    assert.ok((await p.locator('.endp').textContent()).includes(reason), name + ' result');
    assert.equal(await p.evaluate(() => game.res.why), lie ? 'wrongCalls' : 'burns');
  }
  await p.close();
  console.log(name, quiet ? 'hidden play survived refresh and reveal' : 'HUD, refresh, touch and loss passed');
}

try {
  for (const mode of ['lie', 'slap']) await mobile(mode, 390, 844);
  await mobile('lie', 390, 844, true);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
