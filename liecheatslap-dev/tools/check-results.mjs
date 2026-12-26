// After building --qa, exercise the artwork on real End screens in
// disposable browser profiles. No test fixture is embedded in the game.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME || undefined,args:['--disable-gpu']});
const errors=[], scenes=new Set();
const url=new URL('../dist/qa/index.html',import.meta.url).href;

async function exercise(mode, won, width, height, settings={}) {
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(14000);
  page.on('pageerror',err=>errors.push(err.message));
  await page.addInitScript(o=>localStorage.setItem('lcs.settings',JSON.stringify({
    sound:0, music:0, tips:false, calm:false, speed:1, ...o
  })),settings);
  await page.goto(url);
  await page.waitForSelector('body.ready');
  await page.evaluate(async ({mode,won})=>{
    const app=window.game;
    app.setMode(mode);
    await app.newRun({deck:'standard',heart:1,seed:'RESULTS'});
    const run=app.run;
    run.s.gate=8; run.s.round=2;run.deal();
    const table=run.sit(), s=table.s;
    s.score=s.bet+(won?450:-20);
    if(mode==='cheat') Object.assign(s,{phase:'over',won,why:won?'bet':'deals',last:{text:'Final deal'}});
    else table.finish(won,won?'bet':'time');
    app.settle();
  },{mode,won});
  if(won) await page.locator('.cash .gold').tap();
  await page.waitForSelector('.end .result-art');
  const data=await page.evaluate(()=>{
    const result=document.querySelector('.end'), art=result.querySelector('.result-art');
    const before=art.toDataURL();
    const active=art.classList.contains('playing');
    const status=result.dataset.result;
    const profile=localStorage.getItem('lcs.profile');
    result.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
    const after=art.toDataURL();
    const boxes=[...result.querySelectorAll('.endb > *')].map(el=>el.getBoundingClientRect());
    const collision=boxes.some((r,i)=>boxes.slice(i+1).some(b=>
      Math.min(r.right,b.right)-Math.max(r.left,b.left)>1 &&
      Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>1));
    return {
      active, changed:before!==after, status, collision,
      stopped:!art.classList.contains('playing'),
      saved:profile===localStorage.getItem('lcs.profile'),
      scene:after
    };
  });
  const moving=!settings.calm && settings.speed!==4;
  assert.equal(data.status,won?'won':'lost');
  assert.equal(data.active,moving);
  assert.equal(data.changed,moving);
  assert.equal(data.collision,false,mode+' widgets must not overlap');
  assert.ok(data.stopped && data.saved);
  assert.ok(data.scene.length>2000);
  scenes.add(data.scene);
  await page.locator('.review-actions button:has-text("Run review")').tap();
  await page.locator('.runreview .closex').tap();
  await page.locator('.end footer button:text-is("Title")').tap();
  await page.waitForSelector('.title');
  await page.close();
}

try {
  for(const mode of ['lie','cheat','slap']){
    await exercise(mode,false,844,390);
    await exercise(mode,true,390,844);
    console.log(mode,'victory, defeat, skip and review passed');
  }
  assert.equal(scenes.size,6);
  await exercise('lie',false,320,568,{calm:true,big:true});
  await exercise('cheat',true,1366,768,{speed:4});
  console.log('Less motion, larger text and instant count passed');
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
