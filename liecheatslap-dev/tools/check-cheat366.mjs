// Local QA page only. Set CHROME to Chromium, CAPTURES to an optional output directory.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const { chromium }=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME || undefined,args:['--disable-gpu']});
const errors=[];
async function check(which,width,height){
  const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  p.setDefaultTimeout(9500);
  p.on('pageerror',e=>errors.push(e.message));
  const tap=async selector=>p.locator(selector).first().tap();
  const shot=async stage=>{
    if(process.env.CAPTURES)await p.screenshot({path:join(process.env.CAPTURES,which+'-'+width+'-'+stage+'.png')});
  };
  const resume=async()=>{
    await p.reload();
    await p.waitForSelector('body.ready');
    await p.evaluate(()=>game.resume('run.cheat'));
    await tap('.readyb');
    await p.waitForFunction(()=>game.screen.t && !game.screen.paused);
  };
  try{
    await p.addInitScript(()=>localStorage.setItem('lcs.settings',JSON.stringify({tips:false,calm:true,sound:0,music:0})));
    await p.goto(new URL('../dist/qa/index.html',import.meta.url).href);
    await p.waitForSelector('body.ready');
    await p.evaluate(async heat=>{
      game.setMode('cheat');
      if(heat)game.profile.s.cheat.clears.standard=[1,2,3,4,5,6,7];
      await game.newRun({deck:'standard',heart:heat?8:1,seed:heat?'SUN1':'N102'});
      if(!heat){
        const r=game.run,t=r.sit();
        for(const a of ['hit','stand','next','hit','swap','stand','next','swap','stand','next','hit','hit','stand'])
          if(!t[a](1))throw Error(a);
        if(!r.settle().won || !r.buy(r.shop().goods.find(g=>g.id==='s_ace').key).ok || !r.leave().ok)throw Error('Shop');
      }
      game.sit();
    },which==='heat');
    if(which==='heat'){
      await tap('.ctMine .ctPaper');await tap('.ct-swap');await tap('.ct-stand');await tap('.ct-next');
      assert.equal(await p.locator('.ct-swap').isEnabled(),true);
      await tap('.ct-hit');
      await p.waitForFunction(()=>game.screen.v.bustLocked);
      await resume();
      await p.keyboard.press('x');
      assert.equal(await p.locator('.ct-swap').isDisabled(),true);
      assert.match(await p.locator('.ctHint').textContent(),/Fold with 1 heat/);
      await shot('bust');
      await tap('.ct-stand');
      assert.deepEqual(await p.evaluate(()=>[game.run.table.s.heat,game.run.table.s.last.outcome,game.run.table.s.stats.caught]),[1,'bust',0]);
    }else{
      await tap('.ctItem');await tap('.detail:not(.out) button:text-is("Use")');
      await tap('.target-card');await tap('.live-upgrade .gold');
      await p.waitForFunction(()=>game.screen.v.total===21);
      await resume();
      assert.match(await p.locator('.ctHint').textContent(),/Twenty-One/);
      await shot('changed');
      await tap('.ct-stand');
      assert.deepEqual(await p.evaluate(()=>{const t=game.run.table.s;return [t.last.natural,t.last.outcome,t.dealer.length,t.last.combos.some(c=>c.id==='perfect')]}),[false,'win',3,true]);
    }
    await shot('end');
    console.log(which,width,height,'touch, reload, decision, resolution OK');
  }catch(e){await shot('error');throw e;}finally{await p.close();}
}
try {
  for(const [w,h] of [[390,844],[320,568],[844,390]])for(const mode of ['heat','spell'])await check(mode,w,h);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
