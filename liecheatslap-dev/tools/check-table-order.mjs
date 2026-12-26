// Build with --qa. Use Playwright and optional CHROME.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME || undefined,args:['--disable-gpu']});
const errors=[];
const lineups={
  lie:['mimic_ibis','stray_dog','mirror_behind_them','limestone_block'],
  slap:['your_own_shadow','jackal_pup','held_breath','mud_brick'],
  cheat:['twins','spurs','tailor','lasso']
};
async function check(mode,width=390,height=844) {
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  p.setDefaultTimeout(6500);
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.on('console',m=>{if (m.type()==='error') errors.push(m.text());});
  await p.addInitScript(()=>localStorage.setItem('lcs.settings',JSON.stringify({tips:false,sound:0,music:0})));
  await p.goto(new URL('../dist/qa/index.html',import.meta.url).href);
  await p.waitForSelector('body.ready');
  const keys=await p.evaluate(async ({mode,ids})=>{
    const app=window.game;
    app.setMode(mode);
    await app.newRun({deck:'standard',heart:1,seed:'ORDER34'});
    const keys=ids.map(id=>app.run.addJoker(id).key);
    app.sit();
    return keys;
  },{mode,ids:lineups[mode]});
  await p.waitForFunction(()=>window.game.screen.lineup.ready());
  await p.waitForTimeout(620);
  const cards=p.locator('.table .order-card');
  const art=await p.evaluateHandle(()=>[...document.querySelectorAll('.table .order-card')].map(el=>[el,el.querySelector('canvas'),el.dataset.key]));
  const center=i=>cards.nth(i).evaluate(el=>{
    const r=el.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};
  });
  const checkOrder=async (from,to)=>{
    if (from!=null) keys.splice(to,0,...keys.splice(from,1));
    const data=await p.evaluate(elements=>{
      const t=window.game.screen, row=t.run.s.jokers;
      return {
        actual:row.map(j=>j.key),
        visual:t.lineup.cards().map(el=>el.dataset.key),
        logical:t.t.s.jokers.map(j=>j.key),
        artwork:elements.every(([el,canvas,key])=>el.isConnected && el.dataset.key===key && el.contains(canvas)),
        clean:!t.lineup.pointer && !document.querySelector('.moving,.ordering,.over:not(.out)'),
        uses:t.t.s.uses || {}
      };
    },art);
    assert.deepEqual(data.actual,keys);
    assert.deepEqual(data.visual,keys);
    assert.deepEqual(data.logical,keys);
    assert(data.clean && data.artwork);
    return data;
  };
  assert.equal(await cards.count(),4);
  await checkOrder();
  const cdp=await p.context().newCDPSession(p);
  const send=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]});
  const drag=async (from,to,cancel)=>{
    const a=await center(from), b=await center(to);
    await send('touchStart',a);
    await send('touchMove',b);
    await p.waitForSelector('.ordering .moving');
    await send(cancel?'touchCancel':'touchEnd');
    await p.waitForSelector('.ordering .moving',{state:'detached'});
  };
  // The active card is dragged twice, without using it. A canceled touch
  // must leave every card where it started.
  await drag(2,1,true);
  await checkOrder();
  await drag(2,1,false);
  const state=await checkOrder(2,1);
  assert.deepEqual(state.uses,{});
  await p.waitForTimeout(200);
  if (mode==='cheat') {
    const v=await p.evaluate(()=>window.game.screen.v);
    assert.equal(v.maxHeat,v.rules.maxHeat+2);
    assert((await p.locator('.ctHeat').innerText()).includes('/'+v.maxHeat));
  } else {
    assert.equal(await p.locator('.table .order-card.act').count(),2);
    assert.equal(await p.locator('.table .order-card .useit').count(),2);
  }
  await cards.nth(3).tap();
  await p.tap('.detail button:text-is("Move left")');
  await p.waitForSelector('.detail',{state:'detached'});
  await checkOrder(3,2);
  await cards.nth(2).focus();
  await p.keyboard.press('Enter');
  await p.tap('.detail button:text-is("Move right")');
  await p.waitForSelector('.detail',{state:'detached'});
  await checkOrder(2,3);
  // Mouse drag between rows on a sideways phone.
  const a=await center(1), b=await center(3);
  await p.mouse.move(a.x,a.y); await p.mouse.down();
  await p.mouse.move(b.x,b.y,{steps:4}); await p.mouse.up();
  await checkOrder(1,3);
  await p.waitForTimeout(220);
  await p.waitForFunction(({mode,keys})=>{
    const s=JSON.parse(localStorage.getItem('lcs.run.'+mode));
    return JSON.stringify(s?.d.jokers.map(j=>j.key))===JSON.stringify(keys) &&
      JSON.stringify(s.d.table.jokers.map(j=>j.key))===JSON.stringify(keys);
  },{mode,keys});
  if (mode!=='cheat') {
    assert.equal(await p.locator('.table .order-card.act').count(),1);
    const pt=await center(3);
    await send('touchStart',pt);
    await p.waitForSelector('.detail button:text-is("Use")');
    await send('touchEnd');
    await p.tap('.detail .closex');
    await p.waitForSelector('.detail',{state:'detached'});
    assert.deepEqual(await p.evaluate(()=>window.game.run.table.s.uses),{});
    await cards.nth(3).tap();
    const uses=await p.evaluate(()=>window.game.run.table.s.uses);
    assert.equal(uses[keys[3]],mode==='lie'?0:1);
  }
  await p.waitForFunction(()=>window.game.screen.lineup.ready());
  await send('touchStart',await center(0));
  await send('touchMove',await center(2));
  await p.waitForSelector('.ordering .moving');
  // A standing drag cannot change a claim or a deal which starts resolving.
  const paused=await p.evaluate(mode=>{
    const a=window.game.screen,t=a.t;
    if (mode==='cheat') a.act('stand');
    else if (mode==='slap') a.flip();
    else { a.sel=[t.you.hand[0].id]; a.play(); }
    return a.paused;
  },mode);
  assert(!paused);
  await send('touchEnd');
  const current=await p.evaluate(()=>window.game.run.s.jokers.map(j=>j.key));
  assert.deepEqual(current,keys);
  await p.close();
  console.log(mode,width,height,'touch, mouse, keyboard, copies and persistence passed');
}
try {
  for (const mode of ['lie','slap','cheat']) await check(mode);
  await check('cheat',844,390);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
