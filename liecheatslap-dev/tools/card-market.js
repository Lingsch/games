// G=slap node tools/play.mjs "" 390x760@1 shots/slap tools/card-market.js
// G=lie node tools/play.mjs "?inset=0,42,18,42" 844x390@1 shots/lie tools/card-market.js
const G = process.env.G || 'slap';
const test = (ok, why) => { if (!ok) throw Error(why); };
const tap = async sel => { await p.locator(sel).first().tap({ timeout: 5000 }); await wait(300); };
const read = () => p.evaluate(() => {
  const r = game.run;
  return [r.s.cards.length, r.s.cards.filter(c => c.mark).length, r.s.gold, r.s.rules.shared ?? r.s.shared];
});
await p.evaluate(([g,big]) => {
  localStorage.clear();
  localStorage.setItem('lcs.settings', JSON.stringify({ big, tips: false, sound: 0, music: 0, speed: 4 }));
  localStorage.setItem('lcs.mode', JSON.stringify(g));
}, [G, !!process.env.BIG]);
await p.reload(); await p.waitForFunction(() => document.body.classList.contains('ready')); await wait(350);
await tap('.plays .btn:text("Play")');
if (G === 'slap') {
  test(await p.locator('.setup .check').first().getAttribute('aria-checked') === 'true', 'not shared by default');
  await tap('.setup .check'); await tap('.setup .check');
}
await tap('footer .btn:text("Sit down")');
const [n,m,,shared] = await read();
test(n === 52 && !m && shared, 'default deck');
await p.evaluate(() => { const r = game.run; r.s.seed = 'north'; r.s.gold = 21; r.openShop(); game.route(); });
await wait(400); await shot('market');
const stamp = () => p.evaluate(() => { const s = game.run.shop(); return JSON.stringify([s.jars.map(x=>x.key), s.amulet.id]); });
const fixed = await stamp();
test(!await p.locator('.deckbar,.cardstore,.trim,.scribe').count(), 'fixed card services are gone');
test(await p.locator('[data-service]').count() === 2, 'two services');
test(await p.locator('.inventory .billrow').count() === 2, 'two stock slots');
await tap('.refresh'); test(await stamp() === fixed, 'refresh changed the services');
await tap('[data-service=card] .inspect'); await shot('inspect'); await tap('.service .closex');
await tap('[data-service=card] .till'); await wait(350); await shot('cards');
test(!/\bnull\b|undefined/.test(await p.locator('.receipt').innerText()), 'bad label');
test(await p.locator('.receipt .billrow .markname').count() >= 2, 'two marked choices');
await tap('.receipt .billrow:has(.markname) .inspect'); await shot('large'); await tap('.detail .closex');
await tap('.receipt .billrow:has(.markname) .till');
test(String(await read()) === [53,1,12,true].join(), 'purchase');
await tap('footer .btn:text("Next table")');
await p.evaluate(() => { game.run.openShop(); game.route(); });await wait(350);
await tap('[data-service=mark] .till');await wait(350);await shot('choices');
const old = await p.evaluate(() => JSON.stringify(game.run.jar()));
await p.reload(); await p.waitForFunction(()=>document.body.classList.contains('ready')); await wait(300);
await tap('.plays .btn:text("Continue")');await wait(550);
test(await p.evaluate(() => JSON.stringify(game.run.jar())) === old, 'changed choices on reload');
await tap('.receipt .billrow .inspect');await shot('mark');await tap('.detail .closex');
await tap('.receipt .billrow .till');await tap('.inscribe .dc:not(.marked)');await tap('.deckview .closex');
test(String(await read()) === [53,1,8,true].join(), 'cancel used a pick');
await tap('.receipt .billrow .till');await tap('.inscribe .dc:not(.marked)');await tap('.inscribe .btn.gold');
test(String(await read()) === [53,2,8,true].join(), 'mark');
await tap('footer .btn:text("Deck")');await tap('.markedonly');await shot('marked');
test(await p.locator('.deckview .cardoffer').count()===2, 'marked list');
await tap('.deckview .closex');
await tap('footer .btn:text("Next table")');await tap('footer .btn:text("Sit down")');await wait(1200);
test(await p.evaluate(() => {
  const r = game.run, s = r.table.s;
  return r.s.cards.filter(c => c.mark).every(c => JSON.stringify(s).includes('"mark":"' + c.mark + '"'));
}), 'missing marks');
console.log(G, 'refresh, inspect, order, add, reload, mark, deal passed', await read());
