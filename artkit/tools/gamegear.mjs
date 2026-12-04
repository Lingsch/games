// in the game: is the hero drawn from what is equipped, does it follow a change of gear, does art off hand the outfit back?
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'], protocolTimeout: 600000 });
const pg = await b.newPage(); await pg.setViewport({ width: 900, height: 620 }); const errs = []; pg.on('pageerror', e => errs.push(e.message.slice(0, 240))); pg.on('console', m => { if (m.type() === 'error' || /art: |art layer/.test(m.text())) errs.push(m.text().slice(0, 240)); });
await pg.goto('http://localhost:8770/mmo/index.html'); await pg.waitForFunction('window.__ART && window.__G', { timeout: 60000 });
const shot = async (name, cls) => { await pg.evaluate(() => { const S = __G.S, h = S.hero; for (const e of S.ents) if (e.mob) { e.remove = true; e.dead = true; e.hp = 0; } S.party.forEach(p => { p.hp = p.maxHp = 9e7; }); S.time = 12; S.camYaw = Math.PI; S.camPitch = .12; S.camDist = 4.2; document.getElementById('hud').style.opacity = 0; for (const bt of document.querySelectorAll('button')) if (bt.textContent.trim() === 'Close' && bt.getClientRects().length) bt.click(); }); await new Promise(r => setTimeout(r, 1800)); await pg.screenshot({ path: `/home/claude/shots/gg_${name}.png` }); return pg.evaluate(() => __G.S.party.map(p => (p.isHero ? 'HERO ' : '') + p.cls + ' ' + String(p.kind).slice(0, 60)).join(' | ')); };
for (const [cls, wear] of [['bulwark', 'plate'], ['longwatch', 'leather'], ['elementalist', 'cloth']]) {
  await pg.evaluate(c => { const G = __G; G.Game.newGame(c, 'Rod', 1234); document.getElementById('title').classList.add('hide'); document.getElementById('hud').classList.remove('hide'); }, cls);
  await new Promise(r => setTimeout(r, 2500)); for (let i = 0; i < 3; i++) { await pg.mouse.click(860, 25); await new Promise(r => setTimeout(r, 600)); }
  console.log(cls, 'starter:', await shot(cls + '_0start', cls));
  await pg.evaluate((cls, wear) => { const S = __G.S, g = S.gear[S.heroCls], mk = (slot, lvl, rarity, extra = {}) => ({ uid: 9000 + Math.random() * 999 | 0, name: 'Test ' + slot + lvl, slot, type: wear, armorType: wear, lvl, rarity, stats: { sta: 1 }, value: 1, ...extra });
    g.head = mk('head', 22, 3, { set: 's6_tank' }); g.chest = mk('chest', 22, 3, { set: 's6_tank' }); g.legs = mk('legs', 44, 2); g.feet = mk('feet', 5, 1, { crafted: true }); g.neck = mk('neck', 30, 4, { type: 'neck', armorType: null }); g.ring = mk('ring', 30, 4, { type: 'ring', armorType: null }); if (g.weapon) { g.weapon.lvl = 48; g.weapon.rarity = 4; } }, cls, wear);
  console.log(cls, 'geared:', await shot(cls + '_1gear', cls));
}
console.log('off:', await pg.evaluate(async () => { __ART.set(0); await new Promise(r => setTimeout(r, 1500)); return __G.S.party.map(p => String(p.kind).slice(0, 40)).join(' | '); })); await shot('zz_off');
console.log('on:', await pg.evaluate(async () => { __ART.set(1); await new Promise(r => setTimeout(r, 1500)); return __G.S.party.map(p => String(p.kind).slice(0, 40)).join(' | '); })); await shot('zz_on');
console.log('gear kinds made:', await pg.evaluate(() => Object.keys(__ART.G.R.kinds).filter(k => k.startsWith('gear:')).length));
console.log('errors', JSON.stringify(errs.slice(0, 10))); await b.close();
