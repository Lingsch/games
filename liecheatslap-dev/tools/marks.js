// Run with tools/play.mjs. Touch the new controls with a full row and larger text.
// G=lie node tools/play.mjs "" 375x548@2 shots/lie tools/marks.js
// G=slap node tools/play.mjs "" 844x390@1 shots/slap tools/marks.js
p.setDefaultTimeout(8000);
const tap=async s=>{await p.locator(s).first().tap();await wait(300)};
const G=process.env.G||'lie';
await p.evaluate((g)=>{localStorage.clear();localStorage.setItem('lcs.settings',JSON.stringify({big: true,tips:false,sound:0,music:0,speed:4}));localStorage.setItem('lcs.mode',JSON.stringify(g))},G);
await p.reload();await p.waitForFunction(()=>document.body.classList.contains('ready'));await wait(340);
await p.evaluate(g=>game.newRun({game:g,deck:'standard',seed:'BIO',gold:20}),G);
await wait(250);
await tap('footer .btn:text("Deck")'); await shot('deck');
await tap('.markhead button'); await shot('marks');
console.log('guide rows',await p.locator('.markrow').count());
await tap('.markguide button:text("Close")');await tap('.deckview .btn:text("Close")');
await p.evaluate(()=>{const r=game.run;for (const id of Object.keys(r.game.jokers).slice(0,5))r.addJoker(id);r.openShop();game.route()});await wait(500);
await shot('shop');
await p.evaluate(()=>{game.run.openJar('mark_big'); game.screen.jar()});await wait(500);
await shot('scribe');
for(let i=0;i<2;i++){
  await tap('.jc:not(.taken) .btn');await tap('.inscribe .dc:not(.marked)');await shot('picked');await tap('.inscribe .btn.gold');
}
if(!await p.evaluate(()=>game.run.s.cards.filter(c=>c.mark).length===2&&game.run.s.gold===20)) throw Error('no marks');
await tap('.price.swap');await tap('.tradelist .traderow');await wait(2100);await shot('trade'); await tap('.trade .btn.gold'); await wait(200);
if(!await p.evaluate(()=>game.run.s.jokers.length===5&&game.run.s.stats.sold===1&&game.run.s.shop.goods[0].sold))throw Error('bad trade');
await p.evaluate(()=>{game.run.openJar('joker');game.screen.jar()});await wait(400);
await tap('.jarbox .btn:text("Swap")');await tap('.tradelist .traderow'); await tap('.trade .btn.gold');await wait(500);
console.log('end',await p.evaluate(()=>[game.run.s.stats.sold,game.run.s.phase,game.run.s.gold,game.run.s.items.length,document.querySelectorAll('.over').length]));
if(!await p.evaluate(()=>game.run.s.jokers.length===5&&game.run.s.stats.sold===2&&game.run.s.phase==='shop'))throw Error('failed jar swap');
await tap('footer .btn:text("Next table")');await tap('footer .btn:text("Sit down")'); await wait(1250);await shot('table');
