// Build with --qa. Each scenario uses its own temporary storage.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({executablePath:process.env.CHROME || undefined,args:['--disable-gpu']});
const errors = [];
async function check({mode, name, calm=false, speed=1, trial=false, old=false, loss=false, triple=false, width=390, height=844}) {
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(9000);
  await page.addInitScript(({calm,speed})=>{
    localStorage.setItem('lcs.settings',JSON.stringify({calm,speed,music:0,sound:0,big:true}));
    window.rewardTimes=[];
    const animate=Element.prototype.animate;
    Element.prototype.animate=function(frames,options) {
      if(this.classList.contains('pin-burst')) window.rewardTimes.push(options.duration);
      return animate.apply(this,arguments);
    };
  },{calm,speed});
  await page.goto(new URL('../dist/qa/index.html',import.meta.url).href);
  await page.waitForSelector('body.ready');
  await page.evaluate(async ({mode,old,loss,triple,trial})=>{
    const app=window.game;
    app.setMode(mode);
    if (old) app.profile.s[mode].wins=1;
    if (triple) {app.profile.s.lie.wins=1;app.profile.s.cheat.wins=1;}
    if (loss) app.profile.s[mode].stats.catches=11;
    app.saveProfile();
    await app.newRun({deck:'standard',seed:'PIN',...(trial ? {mode:'trial',trial:'chairs'}:{})});
    const r=app.run;
    r.s.gate=8;r.s.round=2;r.deal();
    const t=r.sit();
    if(triple) t.s.stats.perfects=25;
    if(loss) t.s.stats.catches=1;
    t.s.score=loss ? 0 : t.s.bet;
    if(mode==='cheat') Object.assign(t.s,{phase:'over',won:true,why:'bet'});
    else t.finish(!loss,loss?'out':'bet');
    app.settle();
  },{mode,old,loss,triple,trial});
  await page.waitForSelector(loss ? '.end' : '.cash');
  const reward=page.locator('.pin-strip');
  assert.equal(await reward.count(),old?0:1);
  if(!old) {
    assert.ok((await reward.innerText()).toLowerCase().includes(name.toLowerCase()));
    assert.equal(await reward.locator('canvas').count(),triple ? 3 : 1);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const times=await page.evaluate(()=>window.rewardTimes);
    assert.equal(times.length,calm || speed>=4 ? 0 : triple ? 3 : 1);
    assert.ok(times.every(n=>n<=(speed>=2 ? 300 : 600)));
    assert.ok(await reward.evaluate(el=>el.scrollWidth <= el.clientWidth+1 && getComputedStyle(el).pointerEvents==='none'));
    if(loss) {
      await page.setViewportSize({width:height,height:width});
      await page.waitForTimeout(350);
      assert.equal(await reward.count(),1);
      assert.deepEqual(await page.evaluate(()=>window.rewardTimes),times);
    }
  }
  if(!loss) {
    await page.locator('.cash .gold').tap();
    await page.waitForSelector('.end');
    await page.waitForSelector('.cash',{state:'detached'});
    assert.equal(await reward.count(),0,'The cash-out reward must not repeat at the end.');
  }
  if(triple) {
    await page.locator('.end footer button:text-is("Title")').tap();
    await page.waitForSelector('.title');
    const prefs=await page.evaluate(()=>{
      localStorage.setItem('lcs.honorPins',JSON.stringify({slap:'slap.cup',cheat:'all.three',lie:'lie.cup',slapSeen:2,allSeen:1}));
      window.game.reset('slap');
      return JSON.parse(localStorage['lcs.honorPins']);
    });
    assert.deepEqual(prefs,{lie:'lie.cup',slapSeen:0,allSeen:0});
    // Simulate restoring an old profile after reset. Former rewards are
    // available again, but must not still be marked as newly earned.
    await page.evaluate(()=>{window.game.profile.s.slap.wins=1;});
    await page.locator('.nav:has-text("Collection")').tap();
    await page.locator('.tb:text-is("Achievements")').tap();
    assert.equal(await page.locator('.pin-row.earned small:text-is("New")').count(),0);
    assert.equal(await page.locator('.pin-row.earned').count(),2);
  }
  await page.close();
  console.log(mode,old?'No repeat':name,'passed');
}
try {
  await check({mode:'slap',name:'Nile Voyager',width:320,height:568});
  await check({mode:'lie',name:'County Champion',speed:2});
  await check({mode:'cheat',name:'Riverboat Ace',speed:4,width:844,height:390});
  await check({mode:'slap',name:'Triple Threat',triple:true,width:320,height:568});
  await check({mode:'slap',name:'First Offering',trial:true,calm:true});
  await check({mode:'lie',name:'Henhouse Guard',loss:true});
  await check({mode:'lie',old:true});
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
