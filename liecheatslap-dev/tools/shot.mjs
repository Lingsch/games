// node tools/shot.mjs <page or url> <out.png> [WxH[@scale]] [js to run] [wait ms]
import { chromium } from 'playwright'; import path from 'node:path';
const [,, page, out, size='390x844@2', js='', wait='300'] = process.argv;
const [wh, s='1'] = size.split('@'), [w,h] = wh.split('x').map(Number);
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'] });
const c = await b.newContext({ viewport:{width:w,height:h}, deviceScaleFactor:+s, hasTouch:true, isMobile:w<600 });
const p = await c.newPage(); p.on('console', m => console.log('['+m.type()+']', m.text().slice(0,600))); p.on('pageerror', e => console.log('PAGE ERROR', e.message.slice(0,900), (e.stack||'').split('\n').slice(1,4).join(' | ')));
await p.goto(/^https?:/.test(page) ? page : 'file://'+path.resolve(page)); await p.waitForTimeout(250);
if (js) { const r = await p.evaluate(js); if (r !== undefined) console.log('=>', typeof r==='string'?r:JSON.stringify(r)); }
await p.waitForTimeout(+wait); await p.screenshot({ path:out }); await b.close();
