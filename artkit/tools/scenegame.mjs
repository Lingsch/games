// in the game: visits towns and woods in the given zones with the art layer's scenery, photographs them, then switches the art off and on
import puppeteer from 'puppeteer-core';
const ZONES = (process.argv[2] || 'vale,north,coast').split(',');
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'], protocolTimeout: 600000 });
const pg = await b.newPage(); await pg.setViewport({ width: 1100, height: 560 }); const errs = []; pg.on('pageerror', e => errs.push(e.message.slice(0, 200))); pg.on('console', m => { if (m.type() === 'error' || /art layer|art: |scenery hook/.test(m.text())) errs.push(m.text().slice(0, 200)); });
await pg.goto('http://localhost:8770/mmo/index.html'); await pg.waitForFunction('window.__ART && window.__G', { timeout: 60000 });
await pg.evaluate(() => { const G = __G; G.Game.newGame('bulwark', 'Rod', 1234); document.getElementById('title').classList.add('hide'); document.getElementById('hud').classList.remove('hide'); });
await new Promise(r => setTimeout(r, 2500)); for (let i = 0; i < 3; i++) { await pg.mouse.click(1060, 25); await new Promise(r => setTimeout(r, 700)); }
const close = () => pg.evaluate(() => { for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Close' && b.getClientRects().length) b.click(); });
const view = async (name, where) => { const r = await pg.evaluate((where) => { const G = __G, S = G.S, h = S.hero, w = G.world, t = (w.towns && w.towns[0]) || w.town || { x: 0, z: 0 }; for (const e of S.ents) if (e.mob) { e.remove = true; e.dead = true; e.hp = 0; }
    let x = t.x, z = t.z - 26; if (where === 'in') { x = t.x + 2; z = t.z - 6; } if (where === 'wood') { const T = (w.trees || []); const q = T[Math.floor(T.length * .37)] || { x: t.x + 70, z: t.z + 70 }; x = q.x; z = q.z - 9; }
    h.x = x; h.z = z; h.yaw = 0; S.party.forEach(p => { p.hp = p.maxHp = 9e7; if (p !== h) { p.x = h.x + 300; p.z = h.z + 300; } }); S.time = 12; S.camYaw = 0; S.camPitch = where === 'in' ? .22 : .3; S.camDist = where === 'in' ? 9 : 14; document.getElementById('hud').style.opacity = 0; return S.zone + ' ' + where + ' hero ' + Math.round(x) + ',' + Math.round(z) + ' trees ' + (w.trees || []).length; }, where);
  await new Promise(r => setTimeout(r, 2200)); await close(); await new Promise(r => setTimeout(r, 600)); await pg.screenshot({ path: `/home/claude/shots/sc_${name}.png` }); return r; };
let i = 0;
for (const z of ZONES) {
  if (z !== 'vale') { await pg.evaluate(z => { const G = __G; G.Game.endScene && G.Game.endScene(); G.Game.travel(z, null, true); G.Game.endScene && G.Game.endScene(); }, z); await new Promise(r => setTimeout(r, 3500)); }
  else { await pg.evaluate(() => __G.rebuildScenery()); await new Promise(r => setTimeout(r, 3000)); }
  for (const where of ['out', 'in', 'wood']) console.log(await view(String(i++).padStart(2, '0') + '_' + z + '_' + where, where));
  console.log('  hook calls so far', JSON.stringify(await pg.evaluate(() => __ART.G.sceneryCalls)));
}
// switch the art off (the game's own shapes must come back), then on again
const off = await pg.evaluate(async () => { const before = JSON.stringify(__ART.G.sceneryCalls); __ART.set(0); await new Promise(r => setTimeout(r, 3500)); return 'art off: hooks left in SCENERY = ' + Object.keys(__G.SCENERY).length + ', calls unchanged = ' + (before === JSON.stringify(__ART.G.sceneryCalls)); });
console.log(off, await view('90_off', 'in'));
const onAgain = await pg.evaluate(async () => { __ART.set(1); await new Promise(r => setTimeout(r, 3500)); return 'art on: hooks in SCENERY = ' + Object.keys(__G.SCENERY).join(','); });
console.log(onAgain, await view('91_on', 'in'));
console.log('points per model:', await pg.evaluate(async () => { const P = await import('/artkit/models/people.js'), Sc = await import('/artkit/models/scenery.js'), K = await import('/artkit/models/propkit.js'); const out = []; P.setStyle({ hue: 0, pal: null, ghost: 0, ink: false, det: .3 }); for (const s of ['vale', 'north', 'coast']) { for (let i = 0; i < 3; i++) out.push(s + ' tree' + i + ' ' + P.bake(Sc.treeOf(K.STYLES[s], i), 1).attributes.position.count); out.push(s + ' wall ' + P.bake(Sc.wall(K.STYLES[s], 'human', 3.4), 1).attributes.position.count); out.push(s + ' house0 ' + P.bake(Sc.house(K.STYLES[s], 0, {}), 1).attributes.position.count + ' house7 ' + P.bake(Sc.house(K.STYLES[s], 7, { w: 10, d: 7, floors: 2, h: 5.6, sign: '#c8782a' }), 1).attributes.position.count); } return out.join(' | '); }));
console.log('errors', JSON.stringify(errs.slice(0, 10))); await b.close();
