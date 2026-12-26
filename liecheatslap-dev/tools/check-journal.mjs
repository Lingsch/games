// Build --qa first. All fixtures go into isolated, disposable browser profiles.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({executablePath:process.env.CHROME || undefined,args:['--disable-gpu']});
const errors = [];
async function test(mode,width,height) {
  const page = await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  page.setDefaultTimeout(12500);
  page.on('pageerror', e=>errors.push(String(e)));
  const tap = async sel => page.locator(sel).first().tap();
  const text = sel => page.locator(sel).first().innerText();
  const close = async sel => {
    await tap(sel+' .closex');
    await page.waitForSelector(sel,{state:'detached'});
  };
  await page.goto(new URL('../dist/qa/index.html',import.meta.url).href);
  await page.waitForSelector('body.ready');
  await page.evaluate(async game=>{
    const a = window.game;
    a.setMode(game);
    await a.newRun({deck:'standard',heart:1,seed:'DAWN',gold:70,shared:false});
    const r=a.run;
    r.addJoker({cheat:'twenty',lie:'bean_counter',slap:'ember_bowl'}[game]);
    const t=r.sit();
    t.s.score=100;
    if(game==='cheat') Object.assign(t.s,{won:false,why:'deals',phase:'over',last:{text:'The dealer won.'}});
    else t.finish(false,'time');
    await a.settle();
  },mode);
  await tap('.review-actions button:has-text("Run review")');
  assert.match(await text('.runreview'),/DAWN/);
  assert.match(await text('.runreview'),/100/);
  if(mode==='cheat') assert.match(await text('.runreview'),/The dealer won/);
  await tap('.runreview .rj-tabs button:nth-child(2)');
  await tap('.runreview .rj-person');
  await close('.detail');
  await tap('.runreview .rj-tabs button:nth-child(3)');
  assert.equal(await page.locator('.rj-table.miss').count(),1);
  await close('.runreview');
  await tap('.end footer button:text-is("Title")');
  await page.reload();
  await page.waitForSelector('body.ready');
  // Older rows have no breakdown. A seed link must still restore deck, level and mode.
  await page.evaluate(mode=>{
    const a=window.game, g=a.profile.s[mode];
    g.history.push({deck:'standard',heart:1,seed:'OLD',gate:2,round:1,won:true,why:'bet',best:42,jokers:[]});
    g.runs++;g.wins++;a.saveProfile();
  },mode);
  const before=await page.evaluate(()=>localStorage['lcs.profile']);
  await tap('.nav:has-text("Journal")');
  const filter=page.locator('.runjournal select');
  assert.equal(await page.locator('.rj-entry').count(),2);
  await filter.selectOption('wins');
  await tap('.rj-entry');
  assert.match(await text('.runreview'),/Earlier entry/);
  await close('.runreview');
  await filter.selectOption('losses');
  await tap('.rj-entry');
  assert.match(await text('.runreview'),/DAWN/);
  assert.equal(await page.evaluate(()=>localStorage['lcs.profile']),before);
  await tap('.runreview .btn:text-is("Set up this seed")');
  await page.waitForSelector('.setup');
  assert.deepEqual(await page.evaluate(()=>[window.game.mode,window.game.screen.seed,window.game.screen.heart,window.game.screen.shared]),
    [mode,'DAWN',1,mode!=='slap']);
  await tap('.setup footer .gold');
  await page.waitForSelector('.gate');
  await page.evaluate(()=>{
    const a=window.game, r=a.run;
    r.openShop();a.route();a.saveRun(true);
  });
  const current = () => page.evaluate(()=>JSON.stringify(window.game.run.save()));
  const expected = await current();
  await tap('.market [aria-label=Pause]');
  await tap('.pausem button:text-is("This run")');
  await close('.runreview');
  await tap('.pausem .gold');
  await page.waitForSelector('.pausem',{state:'detached'});
  await tap('.market .billrow .inspect');
  await close('.detail');
  assert.equal(await current(),expected);
  await tap('.market [data-service] .inspect');
  assert.match(await text('.service'),/before you choose/);
  await close('.service');
  assert.equal(await current(),expected);
  assert.match(await text('.market .till'),/Buy|Take/);
  assert.match(await text('.market [data-service] .till'),/Order/);
  const cost=await page.locator('.market .billrow .till:enabled .tender').first().innerText();
  await tap('.market .billrow .till:enabled');
  assert.equal(await page.evaluate(()=>window.game.run.s.gold),JSON.parse(expected).gold-Number(cost));
  await page.close();
  console.log(mode,width,height,'end screen, history, filter, setup, active review and market checks passed');
}
try {
  await test('lie',320,568);
  await test('cheat',390,844);
  await test('slap',844,390);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
