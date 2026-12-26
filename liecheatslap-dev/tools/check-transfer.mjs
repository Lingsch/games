// Offline, tap-driven transfer and suspension checks. Build normal + --qa first.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-gpu']});
const errors=[];
const modes=['lie','cheat','slap'];
async function open(qa,width,height) {
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.setDefaultTimeout(7000);
  await p.context().setOffline(true);
  await p.goto(new URL('../dist/'+(qa?'qa/':'')+'index.html',import.meta.url).href);
  await p.waitForSelector('body.ready');
  return p;
}
async function tap(p,selector) {
  await p.locator(selector).first().tap();
  await p.waitForTimeout(185);
}
async function inspect(p,selector,name) {
  const info=await p.locator(selector+' .sheet').evaluate(e=>[e.scrollWidth,e.clientWidth]);
  assert.ok(info[0]<=info[1]+1,name+' overflows');
  if (process.env.CAPTURES) await p.screenshot({path:process.env.CAPTURES+'/'+name+'.png'});
}
const manage=async p=>{await tap(p,'.nav:has-text("Settings")');await tap(p,'.settings .backupgo')};
try {
  const p=await open(true,390,844);
  for(const g of modes) {
    await tap(p,'[data-mode='+g+']');
    await tap(p,'.plays .gold');
    await tap(p,'.setup footer .gold');
    await tap(p,'.gate footer .gold');
    await p.waitForSelector('.table .hud');
    // Duplicate lifecycle notifications in both orders. A closing .out
    // dialog must not suppress suspension.
    const start=await p.evaluate(g=>{
      const suspend=()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
      const freeze=()=>document.dispatchEvent(new Event('freeze'));
      if (g==='lie') freeze(); else suspend();
      suspend(); freeze();
      if (!game.screen.paused || document.querySelectorAll('.pausem:not(.out)').length!==1) throw Error('pause '+g);
      return JSON.stringify(game.run.table.save());
    },g);
    await p.waitForTimeout(450);
    const last=await p.evaluate(()=>{
      window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
      document.dispatchEvent(new Event('resume'));
      return JSON.stringify(game.run.table.save());
    });
    assert.equal(start,last);
    await tap(p,'.pausem .gold');
    assert.equal(await p.evaluate(()=>game.screen.paused),false);
    await tap(p,'[aria-label=Pause]');
    await tap(p,'.pausem button:text-is("Settings")');
    await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
    assert.equal(await p.locator('.pausem:not(.out)').count(),1);
    await tap(p,'.settings .closex');
    await tap(p,'.pausem button:text-is("Save and leave")');
    await p.waitForSelector('.title');
    console.log(g,'suspend, nested settings, wake and checkpoint passed');
  }
  const original=await p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('lcs.run.')).map(k=>[k,localStorage[k]])));
  assert.equal(Object.keys(original).length,3);
  await p.evaluate(()=>{localStorage.setItem('test-unrelated','123');localStorage.setItem('lcs.settings','{"speed":2}')});
  await manage(p);
  await inspect(p,'.backups','transfer');
  const [download]=await Promise.all([p.waitForEvent('download'),tap(p,'.backups .gold')]);
  const bytes=await fs.readFile(await download.path());
  assert(!bytes.includes('test-unrelated') && !bytes.includes('lcs.settings'));
  const backup={name:download.suggestedFilename(),mimeType:'application/json',buffer:bytes};
  for (const [w,h] of [[320,568],[844,390]]) {
    const dest=await open(false,w,h);
    assert.equal(await dest.evaluate(()=>typeof window.game),'undefined');
    await dest.evaluate(()=>localStorage.setItem('lcs.settings','{"speed":4}'));
    await manage(dest);
    const input=dest.locator('.backups input');
    await input.setInputFiles({...backup,buffer:Buffer.from('{oops')});
    await dest.waitForSelector('.backup-status:has-text("incompatible")');
    await input.setInputFiles(backup);
    await dest.waitForSelector('.restore-preview.in');
    await dest.waitForTimeout(230);
    await inspect(dest,'.restore-preview','restore'+w);
    await tap(dest,'.restore-preview .closex');
    assert.equal(await dest.evaluate(()=>localStorage.getItem('lcs.run.slap')),null);
    const load=async()=>{
      await dest.locator('.backups input').setInputFiles(backup);
      await tap(dest,'.restore-preview .red');
      assert(await dest.evaluate(o=>Object.keys(o).every(k=>localStorage[k]===o[k]),original));
      assert.equal(await dest.evaluate(()=>localStorage['lcs.settings']),'{"speed":4}');
    };
    await load();
    await manage(dest);
    await tap(dest,'.backups button:text-is("Undo last restore")');
    await tap(dest,'.ask .red');
    assert.equal(await dest.evaluate(()=>localStorage.getItem('lcs.run.slap')),null);
    await manage(dest);
    await load();
    await dest.reload();await dest.waitForSelector('body.ready');
    for(const mode of modes) {
      await tap(dest,'[data-mode='+mode+']');
      await tap(dest,'.plays .gold');
      await tap(dest,'.readyb');
      await tap(dest,'[aria-label=Pause]');
      await tap(dest,'.pausem button:text-is("Save and leave")');
    }
    console.log(w,'invalid file, preview, cancel, restore, undo, reload, all 3 runs passed');
    await dest.close();
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
