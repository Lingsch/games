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
const price = await p.evaluate(() => game.run.shop().cards[0].price);
await tap('.cardstore'); await shot('stock');
test(await p.locator('.cardoffer').count() === 3, 'missing stock');
await tap('.cardoffer .gp'); await shot('large'); await tap('.detail .closex');
await tap('.cardoffer .gold');
test(String(await read()) === [53,1,21-price,true].join(), 'purchase');
await tap('.trim'); await tap('.removal .dc:not(.marked)'); await tap('.removal .btn.gold'); await tap('.detail .closex');
test(String(await read()) === [53,1,21-price,true].join(), 'cancel cut');
await tap('.trim'); await tap('.removal .dc:not(.marked)'); await tap('.removal .btn.gold'); await shot('review'); await tap('.detail .btn.red');
test(String(await read()) === [52,1,19-price,true].join(), 'remove');
await tap('.scribe'); await tap('.scribeview .markrow');
await tap('.inscribe .dc:not(.marked)'); await tap('.inscribe .dc:not(.marked):not(.sel)'); await tap('.inscribe .btn.gold');
test(String(await read()) === [52,3,17-price,true].join(), 'scribe');
await p.reload(); await p.waitForFunction(() => document.body.classList.contains('ready')); await wait(400);
await tap('.plays .btn:text("Continue")'); await wait(350);
test(String(await read()) === [52,3,17-price,true].join(), 'reload');
await tap('footer .btn:text("Deck")'); await shot('edited'); await tap('.markedonly');
test(await p.locator('.deckview .cardoffer').count() === 3, 'marked list');
await shot('bonuses'); await tap('.deckview .cardoffer'); await tap('.detail .closex');
await tap('.markedonly'); await tap('.deckview .closex');
await tap('footer .btn:text("Next table")'); await tap('footer .btn:text("Sit down")'); await wait(1100);
test(await p.evaluate(() => {
  const r = game.run, s = r.table.s;
  return r.s.cards.filter(c => c.mark).every(c => JSON.stringify(s).includes('"mark":"' + c.mark + '"'));
}), 'missing marks');
console.log(G, 'buy, inspect, cancel, remove, mark, reload, deal passed', await read());
