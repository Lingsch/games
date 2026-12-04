import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage(); await pg.setViewport({ width: 1320, height: 600 });
pg.on('pageerror', e => console.log('ERR', String(e).slice(0, 300))); pg.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) console.log('C', m.text().slice(0, 300)); });
await pg.goto('http://localhost:8770/artkit/samples/beasts/?' + (process.argv[2] || '')); await pg.waitForFunction('window.__done', { timeout: 90000 }).catch(() => console.log('timeout')); await new Promise(r => setTimeout(r, 800));
const h = await pg.evaluate(() => document.documentElement.scrollHeight);
for (let i = 0, y = 0; y < h; i++, y += 1216) await pg.screenshot({ path: `/home/claude/shots/beasts_${i}.png`, clip: { x: 0, y, width: 1320, height: Math.min(1216, h - y) } });
console.log('ok', h); await b.close();
