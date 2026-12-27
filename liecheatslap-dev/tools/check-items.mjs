// After --qa. Touch the same item tray in a rival window, during a deal and between tables.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-gpu']});
const errors=[];
async function check(mode,width,height) {
  const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.setDefaultTimeout(7000);
  const tap=async selector=>{await p.locator(selector).first().tap();};
  const action=async name=>{await tap('.detail:not(.out) button:text-is("'+name+'")');await p.waitForSelector('.detail',{state:'detached'});};
  const snap=async key=>{if(process.env.CAPTURES)await p.screenshot({path:process.env.CAPTURES+'/'+mode+'-'+width+'-'+key+'.png'});};
  const item=mode==='cheat'?'.ctItem':'.table .items .it';
  try {
    await p.addInitScript(()=>localStorage.setItem('lcs.settings',JSON.stringify({tips:false,calm:true,sound:0,music:0})));
    await p.goto(new URL('../dist/qa/index.html',import.meta.url).href);await p.waitForSelector('body.ready');
    await p.evaluate(async mode=>{
      game.setMode(mode);
      if(mode==='lie') game.profile.s.lie.open.decks.suits=true;
      await game.newRun({deck:mode==='lie'?'suits':'standard',gold:32,seed:'TIN363'});
      const r=game.run;
      r.addItem('spell','s_south');
      r.addItem('god',Object.keys(r.game.gods)[0]);
      if(mode==='lie')r.cheat({gate:5,gatekeeper:'swallower'});
      game.sit();
      if(mode!=='cheat') game.screen.scale=0;
    },mode);
    await p.waitForSelector(item);
    await p.waitForFunction(()=>!game.screen.busy && !game.screen.going);
    if(mode==='lie'){
      assert.equal(await p.evaluate(()=>game.screen.rivals[1].cnt.textContent),'10');
      await p.evaluate(()=>{
        const t=game.run.table;
        t.turnTo(1);t.s.plan=null;
        t.lay(1,t.rivals[0].hand.slice(0,2).map(c=>c.id),t.claims()[0]);game.screen.pump();
      });
      await p.waitForFunction(()=>!game.screen.busy && !game.screen.going && game.screen.rivals[1].cnt.textContent==='8');
      assert.equal(await p.evaluate(()=>game.run.table.s.phase),'window');
      await snap('TinCan');
    }
    await tap(item);await p.waitForSelector('.detail:not(.out) button:text-is("Use")');await snap('spell');
    await action('Use');await p.waitForSelector('.target-card');
    const state=await p.evaluate(()=>[game.screen.paused,game.run.s.items.length,game.run.table.s.at]);
    assert.deepEqual(state.slice(0,2),[true,2]);
    await tap('.target-card');
    await tap('.live-upgrade .closex');await p.waitForSelector('.live-upgrade',{state:'detached'});
    assert.deepEqual(await p.evaluate(()=>[game.screen.paused,game.run.s.items.length]),[false,2]);
    await tap(item);await action('Use');await p.waitForSelector('.target-card');
    const before=await p.evaluate(()=>game.run.s.cards.filter(c=>c.suit==='H').length);
    const cards=p.locator('.target-card:not([aria-label*="Hearts" i])');
    const n=Math.min(3,await cards.count());
    assert(n>0);
    for(let k=0;k<n;k++) await cards.nth(k).tap();
    await snap('targets');
    await tap('.live-upgrade .gold');await p.waitForSelector('.live-upgrade',{state:'detached'});
    assert.deepEqual(await p.evaluate(()=>[game.screen.paused, game.run.s.items.length,game.run.s.cards.filter(c=>c.suit==='H').length]),[false,1,before+n]);
    if(mode==='lie')assert(await p.evaluate(()=>game.screen.hand.every(c=>game.run.table.you.hand.find(x=>x.id===c.card.id)?.suit===c.card.suit)));
    const level=()=>p.evaluate(()=>{const r=game.run;return r.levelOf(Object.values(r.game.gods)[0].combo)});
    const old=await level();
    await tap(item);await action('Use');assert.equal(await level(),old+1);
    assert.equal(await p.evaluate(()=>game.run.s.items.length),0);
    await p.evaluate(()=>{
      const r=game.run;r.addItem('curse','c_ennead');
      game.screen.buildItems(r.table.view());
    });
    await tap(item);await action('Use');
    assert.deepEqual(await p.evaluate(()=>[game.run.s.items.length,game.run.table.s.gold,game.run.s.gold]),[0,0,0]);
    if(mode==='lie'){
      await p.evaluate(()=>{game.run.addItem('spell','s_feral');game.screen.buildItems(game.run.table.view())});
      const old=await p.evaluate(()=>game.run.table.you.hand.length);
      await tap(item);await action('Use');
      await p.waitForFunction(n=>game.screen.hand.length===n+1,old);
      assert.equal(await p.evaluate(()=>game.run.table.s.phase),'window');
    }
    console.log(mode,width,'cancel, suit conversion, live upgrade and curse passed');
  } finally {await p.close()}
}
async function arm() {
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  p.setDefaultTimeout(7000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>localStorage.setItem('lcs.settings',JSON.stringify({tips:false,calm:true,music:0,sound:0})));
  await p.goto(new URL('../dist/qa/index.html',import.meta.url).href);await p.waitForSelector('body.ready');
  await p.evaluate(async()=>{
    game.setMode('slap');await game.newRun({deck:'standard',seed:'ARM363'});
    game.run.addItem('spell','s_lullaby');
    game.screen.build();
  });
  for(const label of ['Arm','Disarm','Arm']){
    await p.tap('.gate .it');
    await p.tap('.detail:not(.out) button:text-is("'+label+'")');
    await p.waitForSelector('.detail',{state:'detached'});
    assert.equal(await p.locator('.gate .it.armed').count(),label==='Arm'?1:0);
  }
  await p.tap('.gate footer .gold');
  await p.waitForFunction(()=>game.run.table?.s.slow && !game.run.s.items.length);
  assert.equal(await p.locator('.table .items .it').count(),0);
  console.log('Gate arming, disarming and automatic cast passed');
  await p.close();
}
try{
  for(const g of ['lie','cheat','slap']) await check(g,390,844);
  await check('lie',320,568);
  await arm();
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
