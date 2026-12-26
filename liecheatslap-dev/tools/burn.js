// node tools/play.mjs "" 390x844@2 shots/burn tools/burn.js
// Exercise a real save and abandon the page while a burn is still animating.
p.setDefaultTimeout(9000);
const tap = async sel => { await p.locator(sel).first().tap(); };
const check = (ok, msg) => { if (!ok) throw new Error(msg); };
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lcs.settings', JSON.stringify({tips:false, music:0, sound:0, speed:4})); });
await p.reload(); await p.waitForFunction(()=>window.game);
await p.evaluate(async () => {
  await game.newRun({deck:'standard',heart:1,seed:'BURN4'});
  const r = game.run;
  r.addJoker('ember_bowl'); r.addJoker('burnt_offering');
  r.s.gate=2; r.s.round=2; r.s.keepers[2]='heket'; r.deal();
  game.sit();
  const t=r.table;
  t.s.rules.slips=t.s.rules.bluffs=0;
  for (const [i,seat] of t.s.seats.entries()) seat.stack[0].rank=i ? 3 : 2;
});
await tap('.mine');
await p.waitForFunction(()=>game.run.table.s.wait==='tap' && game.run.table.s.pile.length===2);
for (let i=1;i<=11;i++) {
  await tap('.zone');
  await p.waitForFunction(n => !game.screen.busy && game.run.table.s.burned===n,i);
}
await tap('.jk');
await p.locator('.detail .closex').waitFor();
const detail = await p.locator('.detail .sheet').innerText();
check(/rare pharaoh/i.test(detail) && detail.includes('+33 Boost'), 'Ember Bowl detail');
await shot('ember');
await tap('.detail .closex'); await wait(320);
await tap('.zone');
const snap = await p.evaluate(() => {
  const t=JSON.parse(localStorage.getItem('lcs.run.slap')).d.table;
  return { burns:t.burned, pile:t.pile.length, ids:t.pile.map(e=>e.card.id), stack:t.seats[0].stack.length };
});
check(snap.burns===12 && snap.pile===14, 'burn saved before animation');
await p.reload(); await p.waitForFunction(()=>window.game);
await tap('.plays .btn:has-text("Continue")');
await p.waitForFunction(()=>game.run?.table?.s.burned===12);
check(await p.evaluate(x=>{
  const t=game.run.table.s;
  return t.seats[0].stack.length===x.stack && t.pile.length===x.pile &&
    t.pile.every((e,i)=>e.card.id===x.ids[i]) && game.screen.pile.filter(c=>c.dead&&c.in.firstChild).length===3;
},snap),'saved pile and three visible backs');
await tap('.readyb'); await wait(320);
await shot('restored');
await p.locator('.jk').nth(1).tap(); await p.locator('.detail .closex').waitFor();
const twin=await p.locator('.detail .sheet').innerText();
check(/rare pharaoh/i.test(twin) && twin.includes('+60 Base'), 'Burnt Offering detail');
await tap('.detail .closex'); await wait(320);
for(let i=13; i<=25; i++){
  await tap('.zone');await p.waitForFunction(n=>!game.screen.busy && game.run.table.s.burned===n,i);
}
await p.waitForFunction(()=>game.run.table.s.dealt>=3);
check(await p.evaluate(()=>game.screen.pile.filter(c=>c.dead && c.in.firstChild).length<=3),'burn canvas limit');
console.log('25 burns, both Rare details, mid-burn checkpoint, Continue, card IDs, canvas budget and rival deal passed');
