// Build with --qa. Run with Playwright installed and optionally CHROME set.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import assert from 'node:assert/strict';
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ['--disable-gpu']
});
const errors = [];
async function open(game) {
  const page = await browser.newPage({viewport:{width:390,height:844}, isMobile:true,hasTouch:true});
  page.setDefaultTimeout(8000);
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if(m.type()==='error') errors.push(m.text()); });
  await page.goto(new URL('../dist/qa/index.html',import.meta.url).href);
  await page.waitForSelector('body.ready');
  await page.evaluate(async id => {
    const a=window.game;
    a.setMode(id);
    await a.newRun({deck:'standard',heart:1,seed:'TEST',shared:false});
  },game);
  return page;
}
async function replay(page, mode) {
  await page.waitForSelector('.endj .jk');
  await page.locator('.endj .jk').first().tap();
  await page.locator('.detail .closex').tap();
  await page.locator('.end footer .gold').tap();
  await page.waitForSelector('.gate');
  assert.deepEqual(await page.evaluate(() => {
    const s=window.game.run.s;
    return [s.game,s.deck,s.heart,s.seed!=='TEST',s.shared,s.phase];
  }), [mode,'standard',1,true,mode!=='slap','offer']);
  await page.close();
}

try {
  // A real wrong slap uses the last available attempt. The burn and the
  // loss both animate before the results screen wires up each joker.
  for (const burn of [1, 11]) {
    const p=await open('slap');
    await p.locator('.gate footer button').filter({hasText:'Combos'}).tap();
    await p.locator('.over .combo').first().waitFor();
    await p.locator('.over .closex').tap();
    await p.evaluate(n=>{
      const a=window.game,r=a.run;
      r.addJoker('ember_bowl');
      r.addJoker('burnt_offering');
      const t=r.sit(),s=t.s;
      s.rules.burn=n; s.slapsLeft=1;
      s.pile=[{card:{...t.you.stack.shift(),rank:7},dead:false,at:s.at}];
      t.seen=null; t.dirty();
      s.turn=0; s.air=null; s.wait='tap'; s.due=null; s.landAt=s.at;
      a.table();
    },burn);
    await p.locator('[aria-label="Slap the pile"]').tap();
    await p.waitForFunction(()=>window.game.run.table?.s.phase==='over');
    assert.equal(await p.evaluate(()=>window.game.run.table.s.burned),burn);
    await p.waitForSelector('.end');
    assert.equal(await p.evaluate(()=>window.game.res.why),'slaps');
    await replay(p,'slap');
    console.log('Burn and replay passed',burn);
  }

  const p=await open('cheat');
  await p.evaluate(()=>{
    const a=window.game;
    a.run.addJoker('twenty');
    const t=a.run.sit(),s=t.s;
    s.bet=99999; s.deals=3;
    a.table();
  });
  for (let i=1;i<=3;i++){
    await p.evaluate(()=>{
      const a=window.game, s=a.run.table.s;
      s.hand[0].rank=10; s.hand[1].rank=13; s.dealer[0].rank=10; s.dealer[1].rank=8;
      a.screen.pump();
    });
    await p.locator('.ct-stand').tap();
    if(i!==3)await p.locator('.ct-next').tap();
  }
  const saved=()=>p.evaluate(()=>JSON.stringify(window.game.run.save()));
  const before=await saved();
  await p.locator('.hud .betbox').tap();
  const tabs=p.locator('.recap .scoretabs button');
  assert.equal(await tabs.count(),3);
  for (let i=0;i<3;i++){
    await tabs.nth(i).tap();
    assert.match(await p.locator('.scoremeta').innerText(), new RegExp('Deal '+(3-i)));
    assert.equal(await p.locator('.scorecredit.from-card:visible').count(),2);
    assert.match(await p.locator('.scorecredit.from-joker').first().innerText(),/Twenty Paces/);
    assert.ok(await p.locator('.recap .sheet').evaluate(n=>n.scrollWidth<=n.clientWidth));
  }
  await p.locator('.recap .closex').tap();
  assert.equal(await saved(),before);
  await p.locator('.ct-finish').tap();
  await replay(p,'cheat');
  assert.deepEqual(errors,[]);
  console.log('Three-deal recap and replay passed');
} finally { await browser.close(); }
