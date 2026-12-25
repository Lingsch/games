// Real touch regression. Run tools/play.mjs with tools/guide.js on upright and landscape phones.
p.setDefaultTimeout(4500);
const tap = async s => { await p.locator(s).first().tap(); await wait(245); };
const expect = (ok, reason) => { if (!ok) throw new Error(reason); };
const checkX = async sel => {
  const ok = await p.locator(sel + ' .closex').evaluate(e => {
    const a = e.getBoundingClientRect(), b = e.closest('.sheet, .top, .screen').getBoundingClientRect();
    return a.width >= 43 && a.height >= 43 && a.top >= 0 && a.right <= innerWidth && b.right - a.right < 36 &&
      a.top - b.top < 45 && e.contains(document.elementFromPoint(a.x + a.width / 2, a.y + a.height / 2));
  });
  expect(ok, 'unreachable X on ' + sel);
  await tap(sel + ' .closex');
};
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lcs.settings',JSON.stringify({ big:true, tips:false, music:0, sound:0, speed:4 })); });
await p.reload(); await p.waitForFunction(()=>document.body.classList.contains('ready')); await wait(420);
for (const [name,cls] of [['Play','setup'],['Trials','trials'],['Custom','custom'],['Collection','coll'],['Tables','looks']]) {
  await tap('.title button:has-text("' + name + '")'); await checkX('.' + cls);
}
await tap('.nav:has-text("Settings")'); await shot('settings');
const speed = p.getByRole('slider',{name:'Rival card speed'});
await speed.press('End');
expect(await speed.inputValue() === '3','speed slider');
await p.locator('.settings .sheet').evaluate(e => e.scrollTop = e.scrollHeight);
await wait(100); await shot('scrolled');
await tap('.settings .btn.red'); await checkX('.ask'); await checkX('.settings');
await p.reload(); await p.waitForFunction(()=>document.body.classList.contains('ready')); await wait(410);
await tap('.nav:has-text("Guide")'); await shot('guide');
for (const [mode, name, spell] of [['Slap', 'Sky Iron', 'Spell of Sky Iron'], ['Lie', 'Horseshoe', 'Lucky Horseshoe']]) {
  await tap('.gmodes button:has-text("' + mode + '")');
  await tap('.gtabs button:has-text("The run")');
  await tap('[data-topic=legends]');
  expect(await p.locator('.gtopic .kind').count()===5,'five legendary jokers');
  expect((await p.locator('.gtopic').innerText()).includes(mode==='Slap'?'Curse of the Open Mouth':'Wolf at the Door'), 'legendary source');
  await tap('.gback');
  if(mode==='Lie') {
    await tap('[data-topic=tractors]');
    expect(await p.locator('.gtopic .kind').count()===14,'tractor card for each move');
    expect(!/\bgods?\b/i.test(await p.locator('.gtopic').innerText()),'farm names');
    await tap('.gback');
  }
  await tap('.gtabs button:has-text("Materials")'); await shot(mode + '-materials');
  expect(await p.locator('.gtabs').evaluate(e=>e.scrollWidth<=e.clientWidth+1), 'tab widths');
  expect(await p.locator('[data-topic^="material-"]').count()===8,'eight materials');
  await tap('[data-topic=material-iron]'); await shot(mode + '-iron');
  expect(await p.locator('.gtopic h2').innerText()===name, 'localized name');
  expect((await p.locator('.matdetail').innerText()).includes(spell), 'matching material spell');
  expect(await p.locator('.matcompare canvas').count()===2, 'before and after');
  await tap('.gback'); await tap('[data-topic=seals]');
  expect(await p.locator('.markrow').count()===4,'four seals');
  await tap('.gback'); await p.locator('.guide input').fill(name);
  await tap('[data-topic=material-iron]'); await tap('.gback');
}
await tap('.gmodes button:has-text("Slap")');
await tap('.gtabs button:has-text("Combos")'); await shot('combos');
expect(await p.locator('.gentry').count() === 17,'17 slap patterns');
await tap('[data-topic=sandwich]'); await shot('sandwich'); await tap('.gback');
await p.locator('.guide input').fill('pile turns over'); await tap('[data-topic=turnover]');
expect(await p.locator('.gexample .pic').count() === 8,'both piles');
await shot('khepri'); await tap('.gback');
expect(await p.locator('.guide input').inputValue() === 'pile turns over','search survived');
await tap('.gmodes button:has-text("Lie")'); await tap('.gtabs button:has-text("Moves")');
expect(await p.locator('.gentry').count() === 14,'14 moves');
await tap('[data-topic=half]'); await shot('half'); await tap('.gback');
await tap('.gtabs button:has-text("The run")'); await tap('[data-topic=market]'); await shot('goods');
await tap('.gback'); await tap('[data-topic=marks]'); expect(await p.locator('.markrow').count()===16,'marks'); await checkX('.guide');
expect(await p.evaluate(()=>game.mode === 'slap'), 'guide changed mode');
await p.evaluate(async()=>{await game.newRun({deck:'standard',heart:1,seed:'BOOK',gold:40});game.run.cheat({gate:2,round:2,gatekeeper:'khepri'});game.route()});
await wait(380); await shot('gate'); await tap('.bosshelp'); await checkX('.guide');
await tap('footer .btn:has-text("Combos")');await shot('inrun');await tap('.combo:has-text("Sandwich")');await checkX('.guide');await checkX('.combos');
await tap('footer .btn:has-text("Deck")');await tap('.deckview .dc');await shot('detail');await checkX('.detail');await checkX('.deckview');
await checkX('.gate');await tap('.plays .btn:has-text("Continue")');
await tap('footer .btn:has-text("Sit down")');await wait(1350);
expect(await p.evaluate(()=>game.run.table.playSpeed===3),'setting lost');
await tap('.rival');await tap('.detail .btn:has-text("Rule explained")');await checkX('.guide');
expect(await p.evaluate(()=>game.screen.paused),'boss explanation resumed play early');
await checkX('.detail');
await tap('.hud .ic');await tap('.pausem .btn:has-text("Game guide")');await checkX('.guide');
expect(await p.evaluate(()=>game.screen.paused),'guide resumed table too soon');
await tap('.pausem .btn:has-text("Settings")');await speed.press('Home');await checkX('.settings');await checkX('.pausem');
expect(await p.evaluate(()=>!game.screen.paused && game.run.table.playSpeed===.5),'in-game speed');
await p.evaluate(()=>{game.run.table.give({score:1e9});}); await wait(3550);
await checkX('.cash');await wait(400);
await p.evaluate(()=>{game.run.openJar('joker');game.screen.jar()});await wait(400);
await checkX('.jarov'); await checkX('.ask');
expect(await p.evaluate(()=>game.run.s.phase==='jar'),'lost picks');
await checkX('.jarov'); await tap('.ask .btn.red'); await checkX('.market');
await tap('.plays .btn:has-text("Continue")');expect(await p.evaluate(()=>game.run.s.phase==='shop'),'market save lost');
console.log(w,h,'guide, menu and speed checks passed');
