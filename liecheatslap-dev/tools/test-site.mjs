// node tools/test-site.mjs <url>  : offline play and save sync, with a pretend GitHub
import { chromium } from 'playwright'; const url = process.argv[2];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-gpu'] }); const gists = {}; let n = 0, calls = [];
const device = async (name, key) => { const c = await b.newContext({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true, serviceWorkers: 'allow' }); await c.route('https://api.github.com/**', r => { const q = r.request(), u = new URL(q.url()), m = q.method(); calls.push(name + ' ' + m + ' ' + u.pathname); const H = { 'access-control-allow-origin': '*', 'access-control-expose-headers': 'x-oauth-scopes', 'x-oauth-scopes': 'gist' }, send = (o, s = 200) => r.fulfill({ status: s, headers: H, contentType: 'application/json', body: JSON.stringify(o) }); if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: { ...H, 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } }); if (u.pathname === '/gists' && m === 'GET') return send(Object.values(gists).map(g => ({ id: g.id, description: g.description, files: g.files }))); if (u.pathname === '/gists' && m === 'POST') { const d = q.postDataJSON(), id = 'g' + ++n; gists[id] = { id, description: d.description, files: d.files }; return send(gists[id], 201); } const id = u.pathname.split('/')[2]; if (m === 'PATCH') { Object.assign(gists[id].files, q.postDataJSON().files); return send(gists[id]); } return gists[id] ? send(gists[id]) : send({}, 404); }); const p = await c.newPage(); p.on('pageerror', e => console.log(name, 'PAGE ERROR', e.message)); if (key) await c.addInitScript(() => localStorage.setItem('rg_sync_key', 'test')); await p.goto(url); await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 15000 }); return { c, p }; };
const A = await device('A', true); await A.p.evaluate(() => { game.profile.s.slap.looks.back = 'cobra'; game.saveProfile(); game.newRun({ deck: 'standard', heart: 1, seed: 'SYNCME1' }); }); await A.p.waitForTimeout(400); const seed = await A.p.evaluate(async () => { await RodSync.now(); return [game.run.s.seed, Object.keys(localStorage).filter(k => k.startsWith('lcs')).join()]; }); console.log('A', seed, 'gists', Object.keys(gists).length);
const B = await device('B', true); console.log('B sees', await B.p.evaluate(() => [game.savedRun('slap'), game.profile.s.slap.looks.back, document.querySelector('.plays')?.textContent].join(' | ')));
const C = await device('C', false); await C.p.waitForTimeout(1500); console.log('C worker', await C.p.evaluate(async () => { const r = await navigator.serviceWorker.ready; return [r.active?.state, await caches.keys()].join(' '); })); await C.p.reload(); await C.p.waitForTimeout(800); await C.c.setOffline(true); await C.p.reload(); await C.p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 15000 }); console.log('C offline', await C.p.evaluate(() => [document.title, typeof RodSync, !!document.querySelector('.logo')].join(' | '))); await C.p.screenshot({ path: '/tmp/s/site-offline.png' });
await C.p.locator('.nav:has-text("Settings")').tap();
await C.p.locator('.offlineinfo:text("Ready offline")').waitFor({ timeout: 5000 });
await C.p.locator('.settings .closex').tap();
await C.p.evaluate(async () => {
  await game.newRun({ deck: 'standard', seed: 'OFFLINE', gold: 20 });
  game.run.openShop(); game.saveRun(true); game.route();
});
await C.p.locator('.sealed .openprice').first().tap();
await C.p.locator('.jc:has(.markname) .btn').first().tap();
await C.p.reload();
await C.p.locator('.plays .btn:has-text("Continue")').tap();
await C.p.waitForFunction(() => game.run?.s.cards.length === 53 && game.run.s.cards.some(c => c.mark));
console.log('Offline indicator, sealed purchase, reload and resume passed');
console.log(calls.length, 'calls'); await b.close();
