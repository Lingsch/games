// Build --qa first. Exercise live items through the actual touch controls.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-gpu']});
const errors=[];
async function check(mode,width,height) {
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  p.on('pageerror',e=>{errors.push(e.message);console.log('Page error:',e.message)});
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.setDefaultTimeout(9000);
  const snap=async n=>{if(process.env.CAPTURES)await p.screenshot({path:process.env.CAPTURES+'/'+mode+'-'+width+'-'+n+'.png'})};
  const tap=async selector=>{await p.locator(selector).first().tap();await p.waitForTimeout(205)};
  try {
    // Writing test settings on reload would hide an empty file store from
    // the game's built-in recovery check. Seed them only on the first visit.
    await p.addInitScript(()=>{
      if (performance.getEntriesByType('navigation')[0]?.type!=='reload')
        localStorage.setItem('lcs.settings',JSON.stringify({calm:true,sound:0,music:0,tips:false}));
    });
    await p.goto(new URL('../dist/qa/index.html',import.meta.url).href);
    await p.waitForSelector('body.ready');
    await p.evaluate(async mode=>{
      game.setMode(mode);
      await game.newRun({deck:'standard',gold:30,seed:'UPGRADE'});
      const r=game.run;
      r.openShop();game.route();
    },mode);
    await p.waitForSelector('[data-service=joker] .till');
    await snap('market');
    await tap('[data-service=joker] .till');
    assert.equal(await p.locator('.jarov .orderlist .till').count(),2);
    await tap('.jarov .orderlist .till');
    await p.waitForFunction(()=>game.run.s.phase==='shop' && game.run.s.jokers.length===1);
    await p.evaluate(()=>{
      const r=game.run;
      r.s.shop.jars.find(j=>!j.sold).id='mark';
      r.addItem('spell','s_iron');
      game.screen.build();
    });
    await tap('[data-service=mark] .till');await snap('marks');
    await tap('.jarov .orderlist .till');await snap('keep');
    await tap('.detail button:text-is("Keep for match")');
    assert.equal(await p.evaluate(()=>game.run.s.items[1]?.kind),'mark');
    await tap('.market footer .gold');await p.waitForSelector('.gate');
    await tap('.gate footer .gold');await p.waitForSelector('.table');
    await p.waitForFunction(()=>!game.screen.busy);
    const item=mode==='cheat'?'.ctItem':'.table .items .it';
    const open=async()=>{
      await tap(item);await snap('item');
      await tap('.detail button:text-is("Use")');
      await p.waitForSelector('.target-card');
      assert(await p.evaluate(()=>game.screen.paused));
      const before=await p.evaluate(()=>JSON.stringify(game.run.table.save()));
      await p.waitForTimeout(320);
      assert.equal(before===await p.evaluate(()=>JSON.stringify(game.run.table.save())),true);
    };
    await open();await snap('picker');
    await tap('.live-upgrade .closex');
    assert.deepEqual(await p.evaluate(()=>[game.screen.paused,game.run.s.items.length]),[false,2]);
    await open();await tap(mode==='cheat'?'.target-card:has(.sleeve-tag)':'.target-card');
    await snap('selected');
    await tap('.live-upgrade .gold');
    assert.deepEqual(await p.evaluate(()=>[game.screen.paused,game.run.s.items.length,game.run.s.cards.some(c=>c.up==='iron')]),[false,1,true]);
    await open();await tap('.target-card');await snap('markpick');await tap('.live-upgrade .gold');
    await snap('done');
    assert.deepEqual(await p.evaluate(()=>{
      const d=JSON.parse(localStorage.getItem('lcs.run.'+game.mode)).d;
      return [game.screen.paused,d.items.length,d.cards.some(c=>!!c.mark),d.cards.some(c=>c.up==='iron')];
    }),[false,0,true,true]);
    await p.reload();await p.waitForSelector('body.ready');
    await tap('.plays.has-run .gold:has-text("Continue")');await p.waitForSelector('.readyb');
    assert.deepEqual(await p.evaluate(()=>[game.run.s.items.length,game.run.s.cards.some(c=>!!c.mark),game.run.s.cards.some(c=>c.up==='iron')]),[0,true,true]);
    console.log(mode,width,height,'recruit, carry, cancel, live material and mark, resume passed');
  } catch(e) {await snap('failure'); console.log((await p.locator('body').innerText()).slice(-395));throw e;}
  finally {await p.close();}
}
try{
  for(const args of [['lie',390,844],['cheat',844,390],['slap',320,568],['cheat',390,844],['lie',568,320],['slap',844,390]])await check(...args);
  assert.deepEqual(errors,[]);
} finally {await b.close()}
