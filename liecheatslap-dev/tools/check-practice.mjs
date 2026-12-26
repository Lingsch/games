// Run against a QA build. The installed browser can be overridden with CHROME.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({
  executablePath:process.env.CHROME || undefined,
  args:['--disable-gpu']
});
const errors = [];
async function test(mode,width,height) {
  const p = await browser.newPage({
    viewport:{width,height}, isMobile:true, hasTouch:true,
    reducedMotion:width===320?'reduce':'no-preference'
  });
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if (m.type()==='error') errors.push(m.text());});
  p.setDefaultTimeout(7000);
  await p.addInitScript(()=>localStorage.setItem('lcs.settings',JSON.stringify({
    sound:0, music:0, tips:true, speed:4, big:innerWidth===320
  })));
  await p.goto(new URL('../dist/qa/index.html',import.meta.url).href);
  await p.waitForSelector('body.ready');
  const step = async n=>{
    const lesson=p.locator('.lesson[data-game='+mode+'][data-step="'+n+'"]');
    await lesson.waitFor();
    const [x,y]=await lesson.evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]);
    assert.ok(x<=1 && y<=1,mode+' '+n+' overflow '+x+' '+y);
  };
  const tap=selector=>p.locator(selector).first().tap();
  const next=()=>tap('.lesson-choices .gold');
  const wrong=async selector=>{
    await tap(selector);
    assert.ok(await p.locator('.lesson-note.tryagain').innerText());
  };
  await tap('[data-mode='+mode+']');
  await tap('.plays .gold');
  await tap('.train');
  await step(0);
  if (mode==='slap') {
    await wrong('.lesson-pile[aria-label="Slap the pile"]');
    await tap('.lesson-pile[aria-label="Flip top card"]');
    await step(1);
    await tap('.lesson-pile[aria-label="Slap the pile"]');
    await step(2);
    await wrong('.lesson-choices .quiet');
    await next();
  } else if (mode==='lie') {
    await wrong('.lesson button.lesson-card');
    await p.locator('.lesson button.lesson-card').last().tap();
    await step(1);
    await next();
    await step(2);
    await wrong('.lesson-choices .quiet');
    await next();
  } else {
    await next();
    await step(1);
    await wrong('.lesson button.lesson-card');
    await p.locator('.lesson button.lesson-card').last().tap();
    await step(2);
    assert.equal(await p.locator('.practice-heat .pending').count(),2);
    await next();
    await step(3);
    assert.equal(await p.locator('.practice-heat .filled').count(),2);
    await next();
  }
  await step(mode==='cheat'?4:3);
  await tap('.lesson.complete .quiet');
  await step(0);
  await tap('.lesson .closex');
  assert.equal(await p.evaluate(()=>localStorage.getItem('lcs.run.'+game.mode)),null);
  await tap('.setup footer .gold');
  const hint=p.locator('.gate .body .coach');
  await hint.waitFor();
  assert.ok(await hint.evaluate(el=>el.getBoundingClientRect().bottom<=
    el.parentNode.querySelector('.rows').getBoundingClientRect().top+1));
  await tap('.coach .closex');
  await tap('.gate footer .gold');
  await tap('[aria-label=Pause]');
  const state=()=>p.evaluate(()=>[game.screen.paused,JSON.stringify(game.run.save()),
    localStorage.getItem('lcs.run.'+game.run.s.game)]);
  const before=await state();
  assert.equal(before[0],true);
  await tap('.pausem button:text-is("Practice")');
  await step(0);
  await next();
  await step(1);
  // Optional lessons can be started from a paused game, replayed, or left
  // midway through without progressing the table, the profile or the RNG.
  const profile = await p.evaluate(()=>JSON.stringify(game.profile.save()));
  await tap('.lesson-switch button:last-child');
  await step(0);
  assert.equal(await p.locator('.lesson-switch button:last-child').getAttribute('aria-pressed'),'true');
  if(mode==='slap'){
    const names=()=>p.locator('.practice-pile .lesson-card').evaluateAll(cards=>cards.map(c=>c.getAttribute('aria-label')));
    const orig=await names();
    assert.deepEqual(orig,['Face down','Seven of Hearts','Seven of Clubs','Two of Diamonds','Four of Spades']);
    await tap('.practice-pile button');
    await step(1);
    assert.deepEqual(await names(),[orig[0],...orig.slice(1).reverse()]);
    await wrong('.lesson-choices .quiet');
    await tap('.practice-pile button');
    await step(2);
  }else if(mode==='lie'){
    await tap('.lesson-barn button');
    await step(1);
    assert.equal(await p.locator('.lesson-numbers b').first().innerText(),'403');
    await wrong('.lesson-choices button:first-child');
    await tap('.lesson-choices button:last-child');
    await step(2);
    await next();
    await step(3);
    assert.equal(await p.locator('.lesson-numbers b').first().innerText(),'405');
  }else{
    for(const [i,answer] of ['+1','+1','0'].entries()){
      assert.equal(await p.locator('.lesson-card[aria-label="Face down"]').count(),i<2?1:0);
      await wrong('.lesson-choices button:first-child');
      await tap('.lesson-choices button:text-is("'+answer+'")');
      await step(i+1);
    }
    assert.equal(await p.locator('.practice-meter b').innerText(),'0');
  }
  await tap('.lesson.complete .quiet');
  await step(0);
  await tap('.lesson-switch button:first-child');
  assert.equal(await p.locator('.lesson').getAttribute('data-lesson'),'basics');
  assert.equal(await p.evaluate(()=>JSON.stringify(game.profile.save())),profile);
  await tap('.lesson .closex');
  await p.locator('.practice').waitFor({state:'detached'});
  assert.deepEqual(await state(),before);
  if(mode==='slap'){
    // A huge instant count should leave one receipt and no card animation backlog.
    const summary=await p.evaluate(async()=>{
      const screen=game.screen;
      const steps=Array.from({length:100},(_,i)=>({by:'card',card:i+1,chips:2,run:[(i+1)*2,1]}));
      const ev={seat:0,total:200,chips:200,score:200,bet:600,mult:1,steps};
      await screen.count(ev);
      await screen.count({...ev,score:400});
      return [screen.el.querySelectorAll('.quick-score').length,
        screen.el.querySelectorAll('.lb.ct,.count.on').length,screen.score.textContent];
    });
    assert.deepEqual(summary,[1,0,'400']);
  }
  await tap('.pausem button:text-is("Back to the table")');
  await p.waitForFunction(()=>!game.screen.paused);
  await p.close();
  console.log(mode,width,height,'practice and pause passed');
}
try {
  for(const sample of [['slap',320,568],['lie',390,844],['cheat',568,320]]) await test(...sample);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
