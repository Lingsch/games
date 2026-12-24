// node tools/play.mjs <query> <WxH@s> <outprefix> <script.js>  : open the built game, run steps, take pictures
import { chromium } from 'playwright'; import path from 'node:path'; import fs from 'node:fs';
const [,, query = '', size = '390x700@2', out = 'shots/p', script] = process.argv; const [wh, s = '1'] = size.split('@'), [w, h] = wh.split('x').map(Number);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +s, hasTouch: true, isMobile: w < 600 }); const p = await c.newPage(); let errs = 0;
p.on('console', m => { if (['error', 'log', 'warning'].includes(m.type())) console.log('[' + m.type() + ']', m.text().slice(0, 700)); }); p.on('pageerror', e => { errs++; console.log('PAGE ERROR', e.message.slice(0, 500), (e.stack || '').split('\n').slice(1, 4).join(' | ').slice(0, 400)); });
await p.goto('file://' + path.resolve(process.env.DIST || 'dist/index.html') + query); await p.waitForFunction(() => document.body.classList.contains('ready')); let n = 0; const shot = async name => { await p.screenshot({ path: `${out}-${name ?? n++}.png` }); };
if (script) { const f = new Function('p', 'shot', 'w', 'h', 'wait', 'process', 'return (async()=>{' + fs.readFileSync(script, 'utf8') + '})()'); const r = await f(p, shot, w, h, ms => p.waitForTimeout(ms), process); if (r !== undefined) console.log('=>', typeof r === 'string' ? r : JSON.stringify(r)); } else { await p.waitForTimeout(1500); await shot(); }
await b.close(); if (errs) { console.log(errs + ' page errors'); process.exitCode = 1; }
