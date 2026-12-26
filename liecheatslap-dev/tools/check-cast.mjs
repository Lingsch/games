// Run after node tools/build.mjs --qa with Playwright and optional CHROME.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {GAMES} from '../src/core/index.js';
const {chromium} = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({executablePath:process.env.CHROME || undefined, args:['--disable-gpu']});
const errors = [];
async function enter(calm=false) {
  const p = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(5500);
  await p.addInitScript(calm=>localStorage.setItem('lcs.settings', JSON.stringify({calm,music:0,sound:0,tips:false})),calm);
  await p.goto(new URL('../dist/qa/index.html',import.meta.url).href);
  await p.waitForSelector('body.ready');
  return p;
}
const cases = [['lie','fine_collector','rumor'],['cheat','spurs','lowball'],['slap','ember_bowl','twilight']];
try {
  for (const [mode,id,trial] of cases) {
    const p = await enter(), G = GAMES[mode], card = G.jokers[id];
    await p.tap('[data-mode='+mode+']');
    const found = Object.fromEntries(Object.values(G.jokers).filter(j=>j.id===id||j.r==='L').map(j=>[j.id,true]));
    await p.evaluate(({mode,found})=>{ window.game.profile.s[mode].found.joker = found; },{mode,found});
    const snapshot = () => p.evaluate(()=>JSON.stringify(window.game.profile.s));
    const before = await snapshot();
    await p.tap('nav button:has-text("Collection")');
    await p.tap('button[aria-label="Next page"]');
    assert.match(await p.locator('.album-nav').innerText(),/Page 2 /);
    for (const q of [card.legacyName, card.name]) {
      await p.fill('.album input',q);
      await p.tap('.album-card[aria-label="'+card.name+'"]');
      const text = await p.locator('.detail .words').innerText();
      const expected = G.text('joker',id).replace(/[{}]/g,'').replace(/(^|[^a-z])x(?=\d)/g,'$1×');
      assert.equal(await p.locator('.detail .words p').first().textContent(),expected);
      assert(!card.line && !text.includes('Formerly'));
      assert.equal(await p.locator('.detail .line,.arrival').count(),0);
      await p.tap('.detail .closex');
      await p.waitForSelector('.detail',{state:'detached'});
    }
    await p.tap('.tabsrow button:has-text("'+G.cast.legends+'")');
    await p.tap('.album-card:not(.unk)');
    await p.waitForSelector('.detail [data-actor]');
    assert.equal(await p.getByText('Replay entrance').count(),0);
    const dismiss = async which => {
      await p.tap(which+' .closex');
      await p.waitForSelector(which,{state:'detached'});
    };
    await dismiss('.detail');
    await p.tap('.legendhelp button');
    assert.equal(await p.locator('.legend-preview').count(),10);
    await p.tap('.legend-preview');
    const legend = await p.locator('.detail [data-actor]').getAttribute('data-actor');
    assert.equal(G.jokers[legend].r,'L');
    assert.equal(await p.locator('.detail .line,.arrival').count(),0);
    await dismiss('.detail');
    await dismiss('.guide');
    assert.equal(await snapshot(),before);
    await p.evaluate(t=>window.game.newRun({mode:'trial',trial:t}),trial);
    await p.waitForSelector('.gate');
    const roster=()=>p.evaluate(()=>window.game.run.s.jokers);
    const loan=await roster();
    assert(loan.some(j=>G.jokers[j.id].r==='L'));
    assert.equal(await p.locator('.over:not(.out),.arrival').count(),0);
    await p.evaluate(()=>{
      const app=window.game, r=app.run;
      r.addItem('curse','c_soul'); r.collect(); app.route();
    });
    await p.tap('.shelf .it');
    await p.tap('.detail button:text-is("Use")');
    await p.waitForSelector('.detail',{state:'detached'});
    const gift=(await roster()).find(j=>!loan.some(old=>old.key===j.key));
    assert.equal(G.jokers[gift.id].r,'L');
    assert.equal(await p.locator('.over:not(.out),.arrival').count(),0);
    await p.close();
    console.log(mode,'album, inspection, direct trial and Legendary reward passed');
  }

  for (const calm of [true,false]) {
    const p = await enter(calm);
    await p.evaluate(async()=>{
      const app = window.game;
      app.setMode('cheat');
      await app.newRun({deck:'standard',heart:1,seed:'TEST',shared:false});
      app.run.addJoker('twenty');
      const s = app.run.sit().s;
      s.bet=99999; s.deals=3;
      s.hand[0].rank=10; s.hand[1].rank=13;
      s.dealer[0].rank=10; s.dealer[1].rank=8;
      app.table();
      window.poses = [];
      const face = document.querySelector('.ctTray [data-actor]');
      new MutationObserver(()=>window.poses.push(face.dataset.pose)).observe(face,{attributes:true,attributeFilter:['data-pose']});
    });
    await p.waitForTimeout(700);
    await p.tap('.ct-stand');
    await p.waitForTimeout(850);
    const [paid,poses] = await p.evaluate(()=>[window.game.screen.v.last.steps.some(s=>s.by==='joker'),window.poses]);
    assert(paid);
    assert.equal(poses.includes('react'),!calm);
    if (calm) assert.equal(poses.length,0);
    await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Ability reaction and Less motion passed');
} finally {await browser.close()}
