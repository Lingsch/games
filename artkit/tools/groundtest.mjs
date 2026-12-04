// the ground hook in the game: a close look at the ground in lands and dungeons with the art on, and off for two of them
import puppeteer from 'puppeteer-core';
const ZONES = (process.argv[2] || 'vale,coast,north,wastes,catacombs,mines').split(',');
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'], protocolTimeout: 600000 });
const pg = await b.newPage(); await pg.setViewport({ width: 1000, height: 520 }); const errs = []; pg.on('pageerror', e => errs.push(e.message.slice(0, 240))); pg.on('console', m => { if ((m.type() === 'error' && !/favicon/.test(m.location().url || '')) || /art: |hook failed|hook colour/.test(m.text())) errs.push(m.text().slice(0, 240)); });
await pg.goto('http://localhost:8770/mmo/index.html'); await pg.waitForFunction('window.__ART && window.__G', { timeout: 60000 });
await pg.evaluate(() => { const G = __G; G.Game.newGame('bulwark', 'Rod', 1234); document.getElementById('title').classList.add('hide'); document.getElementById('hud').classList.remove('hide'); });
await new Promise(r => setTimeout(r, 2500)); for (let i = 0; i < 3; i++) { await pg.mouse.click(960, 25); await new Promise(r => setTimeout(r, 600)); }
const shot = async (name, land) => { const r = await pg.evaluate((land) => { const G = __G, S = G.S, h = S.hero, w = G.world, t = (w.towns && w.towns[0]) || { x: h.x, z: h.z }; for (const e of S.ents) if (e.mob) { e.remove = true; e.dead = true; e.hp = 0; } if (land) { h.x = t.x + 6; h.z = t.z - 52; } S.party.forEach(p => { p.hp = p.maxHp = 9e7; }); S.time = 12; S.camYaw = .5; S.camPitch = .55; S.camDist = 9; document.getElementById('hud').style.opacity = 0; for (const bt of document.querySelectorAll('button')) if (bt.textContent.trim() === 'Close' && bt.getClientRects().length) bt.click(); const m = w.ground && w.ground.material; return S.zone + ' map ' + (m && m.map ? m.map.image.width + ' x' + m.map.repeat.x.toFixed(1) : 'none') + ' ground calls ' + (__ART.G.sceneryCalls.ground || 0); }, land);
  await new Promise(r => setTimeout(r, 3500)); await pg.evaluate(() => { for (const bt of document.querySelectorAll('button')) if (/^(Close|Done)$/.test(bt.textContent.trim()) && bt.getClientRects().length) bt.click(); }); await new Promise(r => setTimeout(r, 900)); await pg.screenshot({ path: `/home/claude/shots/gr_${name}.png` }); return r; };
const DUN = /catacombs|mines|vaults|gaol|ossuary|cathedral|bonewhale/;
let i = 0;
for (const z of ZONES) { try {
  if (z !== 'vale') { await pg.evaluate(z => { const G = __G; G.Game.endScene && G.Game.endScene(); G.Game.travel(z, null, true); G.Game.endScene && G.Game.endScene(); }, z); await new Promise(r => setTimeout(r, 3500)); }
  console.log('on ', await shot(String(i).padStart(2, '0') + '_' + z + '_on', !DUN.test(z)));
  if (z === 'vale' || z === 'catacombs') { await pg.evaluate(async () => { __ART.set(0); await new Promise(r => setTimeout(r, 3500)); }); console.log('off', await shot(String(i).padStart(2, '0') + '_' + z + '_off', !DUN.test(z))); await pg.evaluate(async () => { __ART.set(1); await new Promise(r => setTimeout(r, 3500)); }); }
  i++; } catch (e) { console.log('FAIL', z, String(e.message).slice(0, 200)); } }
console.log('errors', JSON.stringify(errs.slice(0, 10))); await b.close();
