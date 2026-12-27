// Run after node tools/build.mjs --qa with Playwright and optional CHROME.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath: process.env.CHROME || undefined, args:['--disable-gpu']});
const errors=[];

async function check(boss,deck) {
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  p.setDefaultTimeout(6500);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
  await p.addInitScript(()=>localStorage.setItem('lcs.settings',JSON.stringify({tips:false,sound:0,music:0})));
  await p.goto(new URL('../dist/qa/index.html',import.meta.url).href);
  await p.waitForSelector('body.ready');
  await p.evaluate(async({deck,boss})=>{
    game.setMode('lie');
    game.profile.s.lie.open.decks[deck]=true;
    await game.newRun({deck,seed:'TIN363',heart:1});
    game.run.cheat({gate:5,gatekeeper:boss});
    game.sit();
  },{deck,boss});

  async function checkPortraits(when) {
    await p.waitForFunction(()=>game.screen.t && !game.screen.busy && !game.screen.going);
    await p.waitForTimeout(100);
    const v=await p.evaluate(()=>{
      const scr=game.screen, seats=scr.t.view().seats.slice(1);
      return {real:seats.map(e=>String(e.cards??'?')),
        display:seats.map(e=>scr.rivals[e.seat].cnt.textContent), rule:scr.ruleBox.textContent};
    });
    assert.deepEqual(v.display,v.real,[boss,deck,when].join(' '));
    return v;
  }
  const first=await checkPortraits('deal');
  if(boss==='farstrider') {
    assert.match(first.rule,/two ranks/);
    return p.close();
  }
  if(boss==='swallower')assert.equal(first.display[0],deck==='blackout'?'?':'10');

  // Hold the response window open on the reported two-card play.
  await p.evaluate(()=>{
    const scr=game.screen,t=scr.t;
    t.turnTo(1);
    t.s.plan=null;
    t.lay(1,t.rivals[0].hand.slice(0,2).map(c=>c.id),t.claims()[0]);
    t.s.play.caller=null;
    t.s.play.you=true;
    t.s.play.clock=null;
    scr.pump();
  });
  const claimed=await checkPortraits('two cards');
  if(boss==='swallower' && deck==='suits')assert.equal(claimed.display[0],'8');
  if(boss==='quiet')assert.equal(claimed.display[0],'?');

  // Make this pickup large enough to take Tin Can over the limit.
  await p.evaluate(()=>{
    const scr=game.screen,t=scr.t;
    t.s.play=null;
    t.s.phase='turn';
    t.s.pile.push(...t.s.well.splice(0,7).map(card=>({card,seat:0})));
    t.takePile(1);
    t.turnTo(0);
    scr.pump();
  });
  const pickup=await checkPortraits('pickup');
  if(boss==='swallower')assert.equal(pickup.display[0],deck==='blackout'?'?':'10');
  if(boss==='quiet')assert.notEqual(pickup.display[0],'?');
  if(boss==='twins')assert.equal(pickup.display[0],pickup.display[1]);
  await p.close();
}

try {
  await check('swallower','suits');
  await check('swallower','blackout');
  await check('twins','standard');
  await check('quiet','standard');
  await check('farstrider','skips');
  assert.deepEqual(errors,[]);
  console.log('Rival counts and Hopscotch rule verified at 390x844');
} finally {
  await browser.close();
}
