// Build the standalone page first. Simulate empty storage for exactly
// one reload, then persistent loss. No shadow copy should be written.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-gpu']});
const errors=[];
try {
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
    const left=Number(sessionStorage.testHide||0);
    sessionStorage.visits=String(Number(sessionStorage.visits||0)+1);
    if(left>0){
      sessionStorage.testHide=String(left-1);
      const get=Storage.prototype.getItem;
      Storage.prototype.getItem=function(k){
        if (this===localStorage && k.startsWith('lcs.')) return null;
        return get.call(this,k);
      };
    }
  });
  await p.goto(new URL('../dist/index.html',import.meta.url).href);
  await p.waitForSelector('body.ready');
  await p.tap('.nav:has-text("Settings")');await p.tap('.settings button:has-text("High contrast")');
  await p.waitForSelector('html.contrast');await p.keyboard.press('Escape');
  await p.tap('.plays .gold');await p.tap('.setup footer .gold');
  const original=await p.evaluate(()=>{
    window.dispatchEvent(new Event('pagehide'));
    sessionStorage.testHide='1';
    return localStorage.getItem('lcs.run.slap');
  });
  assert.ok(original);
  await p.reload();await p.waitForSelector('body.ready');
  assert(await p.locator('html.contrast').count());
  assert.equal(await p.evaluate(()=>sessionStorage.visits),'3');
  assert.equal(await p.evaluate(()=>localStorage.getItem('lcs.run.slap')),original);
  assert(await p.locator('.plays .gold:has-text("Continue")').count());
  await p.evaluate(()=>{sessionStorage.testHide='4'});
  await p.reload();await p.waitForSelector('body.ready');
  await p.waitForSelector('.toast:has-text("Saves unavailable")');
  await p.waitForTimeout(400);
  assert.equal(await p.evaluate(()=>sessionStorage.visits),'5');
  assert(!await p.evaluate(()=>JSON.stringify(sessionStorage).includes('deck')));
  assert.deepEqual(errors,[]);
  console.log('Recovered empty file reload with original high contrast and run. Persistent loss warns without a reload loop.');
} finally {await browser.close()}
