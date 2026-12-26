// Run after building --qa. Verify mobile scores in the market and guide.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME || undefined,args:['--disable-gpu']});
const errors=[];
try {
  for (const [game,name,base,old] of [['cheat','Straight Arrow',[5,0],[12,1]],['lie','Plain Truth',[5,1],[10,1]],['slap','Double',[10,1],[10,2]]]) {
    for(const curve of [340,360]){
      const page=await browser.newPage({viewport:{width:360,height:700},isMobile:true,hasTouch:true});
      page.on('pageerror',e=>errors.push(e.message));
      await page.addInitScript(()=>localStorage.setItem('lcs.settings',JSON.stringify({tips:false,calm:true,sound:0,music:0})));
      await page.goto(new URL('../dist/qa/index.html',import.meta.url).href);
      await page.waitForSelector('body.ready');
      await page.evaluate(async ([mode,curve])=>{
        game.setMode(mode);
        await game.newRun({deck:'standard',seed:'LEVEL36',curve});
        game.run.openShop();
        game.route();
      },[game,curve]);
      await page.locator('.market footer button').nth(1).tap();
      const row=page.locator('button.combo').filter({has:page.locator('.cname b',{hasText:name})}).first();
      const [chips,mult]=curve===340?old:base;
      assert.equal(await row.locator('.vc').innerText(),mult?String(chips):'+'+chips+' chips');
      assert.equal(await row.locator('.vm').count(),mult?1:0);
      if (mult)assert.equal(await row.locator('.vm').innerText(),String(mult));
      assert.equal((await row.innerText()).includes('XP'),curve===360);
      if(process.env.CAPTURES)await page.waitForTimeout(350);
      if(process.env.CAPTURES && curve===360)await page.screenshot({path:process.env.CAPTURES+'/'+game+'-xp.png'});
      await row.tap();
      await page.waitForSelector('.gtopic .gscore');
      assert.equal(await page.locator('.gscore .vc').innerText(),chips+' chips');
      assert.equal(await page.locator('.gscore .vm').count(),mult?1:0);
      if(mult)assert.equal(await page.locator('.gscore .vm').innerText(),mult+' mult');
      console.log(game,curve,'moves and guide agree');
      await page.close();
    }
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
