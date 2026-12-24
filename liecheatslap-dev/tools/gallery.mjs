// node tools/gallery.mjs <module that exports sheet(ctx,w,h)> <out.png> [w] [h] [scale] [arg]
import * as esbuild from 'esbuild'; import { chromium } from 'playwright'; import fs from 'node:fs'; import path from 'node:path';
const [,, mod, out, w='1200', h='900', s='1', arg=''] = process.argv;
const font = f => fs.readFileSync(new URL('./font/'+f, import.meta.url)).toString('base64');
const entry = `import { sheet } from ${JSON.stringify(path.resolve(mod))}; (async()=>{ await Promise.all([document.fonts.load('400 20px Lintel'),document.fonts.load('900 20px Lintel')]); const c=document.getElementById('c'),x=c.getContext('2d'); x.scale(${s},${s}); const t=performance.now(); await sheet(x,${w},${h},${JSON.stringify(arg)}); console.log('drawn in',Math.round(performance.now()-t),'ms'); document.title='done'; })().catch(e=>{console.log('ERR '+e.stack);document.title='done'})`;
const r = await esbuild.build({ stdin:{ contents:entry, resolveDir:process.cwd() }, bundle:true, write:false, format:'iife', logLevel:'error' });
const html = `<style>@font-face{font-family:Lintel;src:url(data:font/woff2;base64,${font('Lintel.woff2')})}@font-face{font-family:Lintel;font-weight:900;src:url(data:font/woff2;base64,${font('Lintel-Heavy.woff2')})}body{margin:0;background:#777}</style><canvas id=c width=${w*s} height=${h*s}></canvas><script>${r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')}</script>`;
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox'] }); const p = await b.newPage({ viewport:{ width:w*s, height:h*s } });
p.on('console', m => console.log(m.text().slice(0,900))); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.setContent(html); await p.waitForFunction(()=>document.title==='done',{timeout:120000}); await p.screenshot({ path:out }); await b.close();
