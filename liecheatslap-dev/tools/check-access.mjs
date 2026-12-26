// Build --qa first. The gamepad here is simulated. Test hardware separately.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({executablePath:process.env.CHROME || undefined,args:['--disable-gpu']});
const errors=[];
async function check(mode,width,height) {
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  p.setDefaultTimeout(16000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(mode=>{
    // Seed only the initial page, never overwrite preferences on reload.
    if (performance.getEntriesByType('navigation')[0]?.type!=='reload') {
      localStorage.setItem('lcs.settings', JSON.stringify({sound:0,music:0,calm:true,tips:false,big:true}));
      localStorage.setItem('lcs.mode',JSON.stringify(mode));
    }
    const pad={index:1,mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};
    Object.defineProperty(navigator,'getGamepads',{value:()=>[null,pad]});
    window.press=async i=>{
      const frame=()=>new Promise(r=>requestAnimationFrame(r));
      await frame(); await frame();
      pad.buttons[i].pressed=true;
      await frame();await frame();await frame();
      pad.buttons[i].pressed=false;
      await frame();await frame();
    };
  },mode);
  const press=i=>p.evaluate(i=>window.press(i),i);
  const snap=async name=>{if (process.env.CAPTURE) await p.screenshot({path:process.env.CAPTURE+'/'+name+'-'+mode+'.png'});};
  await p.goto(new URL('../dist/qa/index.html',import.meta.url).href);
  await p.waitForSelector('body.ready');
  assert(!await p.locator('html.contrast').count());
  await p.tap('button.nav:has-text("Settings")');
  await p.tap('.settings button:has-text("High contrast")');
  await p.waitForSelector('html.contrast');
  await snap('settings');
  await p.tap('.settings button:text-is("Keyboard and controller")');
  await p.waitForSelector('.controls');
  assert(await p.locator('.controls .sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await snap('controls');
  await press(1);
  assert.equal(await p.locator('.over:not(.out)').count(),1);
  await p.focus('input[aria-label=Sound]');
  await press(14);
  assert.equal(await p.locator('input[aria-label=Sound]').inputValue(),'0');
  await press(15);
  assert.equal(await p.locator('input[aria-label=Sound]').inputValue(),'0.05');
  await p.keyboard.press('Escape');
  await p.waitForSelector('.settings',{state:'detached'});
  assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('lcs.settings')).contrast));
  await p.reload();await p.waitForSelector('body.ready');
  const restored=await p.evaluate(()=>{
    const prefs=JSON.parse(localStorage.getItem('lcs.settings'));
    return [prefs.contrast,prefs.sound,document.documentElement.classList.contains('contrast')];
  });
  assert.deepEqual(restored,[true,.05,true]);
  await press(13);
  assert.equal(await p.locator('button.mode.on:focus').count(),1);
  await p.keyboard.press('ArrowDown');
  assert.equal(await p.locator('.plays .gold:focus').count(),1);
  await press(0);
  await p.waitForSelector('.setup');
  await p.focus('.seed input');
  await p.keyboard.type('A123');
  await p.keyboard.press('ArrowLeft');
  assert.equal(await p.locator('.seed input').evaluate(el=>el.selectionStart),3);
  await p.tap('footer .gold');await p.waitForSelector('.gate');
  await snap('gate');
  await p.tap('.gate footer .gold');
  await p.waitForSelector('.table');
  await p.waitForTimeout(480);
  await snap('table');
  await press(9);
  await p.waitForSelector('.pausem');
  await p.evaluate(()=>{
    window.sent=[];
    const s=window.game.screen;
    const old=s.key.bind(s);
    s.key=e=>{window.sent.push(e.key);old(e);};
  });
  await press(2);await press(3);await press(7);
  assert.deepEqual(await p.evaluate(()=>window.sent),[]);
  await press(9);
  await p.waitForSelector('.pausem',{state:'detached'});
  if (mode==='lie') {
    await p.locator('.hc').first().focus();await p.keyboard.press('ArrowRight');
    assert.equal(await p.locator('.hc:focus').count(),1);
  }
  if (mode==='lie') {
    await press(0);
    assert.equal(await p.evaluate(()=>window.game.screen.sel.length),1);
    await press(0);
    assert.equal(await p.evaluate(()=>window.game.screen.sel.length),0);
  }
  const expected=await p.evaluate(mode=>mode==='cheat'?(window.game.screen.v.phase==='play'?'h':'Enter'):mode==='lie'?'Enter':'d',mode);
  await press(2);
  assert.deepEqual(await p.evaluate(()=>window.sent),[expected]);
  await p.evaluate(async mode=>{
    const app=window.game;
    await app.title();
    localStorage.removeItem('lcs.run.'+mode);
    app.setMode(mode);
    await app.newRun({deck:'standard',heart:1,seed:'ORDERS',gold:2});
    app.run.openShop();
    app.route();
  },mode);
  await p.waitForSelector('.market');
  await snap('market');
  await p.locator('.market .inspect:enabled').first().focus();
  await press(0);
  await p.waitForSelector('.over:not(.out)');
  await snap('inspect');
  await press(1);
  await p.waitForSelector('.over',{state:'detached'});
  await p.close();
  console.log(mode,width,height,'contrast, menus, keyboard, gamepad, pause and shop passed');
}
try {
  for(const params of [['slap',320,568],['lie',390,844],['cheat',844,390]]) await check(...params);
  assert.deepEqual(errors,[]);
}finally{await b.close();}
