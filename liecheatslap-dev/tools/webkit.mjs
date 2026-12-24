// Opens the built game in WebKit (Safari's engine family) through WebKitWebDriver, with the few Playwright-like calls the test tools use.
// Needs: apt-get install webkit2gtk-driver xvfb
import { spawn, spawnSync } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const HOOK = `window.__err=[];addEventListener('error',e=>__err.push('ERROR '+e.message+' '+((e.error&&e.error.stack)||'').slice(0,400)));addEventListener('unhandledrejection',e=>__err.push('REJECT '+((e.reason&&(e.reason.message+' '+(e.reason.stack||'')))||e.reason).slice(0,400)));const ce=console.error;console.error=(...a)=>{__err.push('CONSOLE '+a.map(x=>x&&x.stack||String(x)).join(' ').slice(0,400));ce(...a)};`;
export async function openWebKit({ w = 390, h = 700, dist = 'dist/index.html' } = {}) {
  dist = path.resolve(dist); const env = { ...process.env, GDK_BACKEND: 'x11', LIBGL_ALWAYS_SOFTWARE: '1', NO_AT_BRIDGE: '1' }; for (const k of Object.keys(env)) if (/proxy/i.test(k)) delete env[k];
  const n = 100 + (process.pid % 800), port = 9000 + (process.pid % 900), web = port + 1000, kids = [], kid = (c, a) => { const k = spawn(c, a, { env: { ...env, DISPLAY: ':' + n }, stdio: ['ignore', 'pipe', 'pipe'] }); for (const s of [k.stdout, k.stderr]) s.on('data', d => process.env.LOUD && process.stderr.write(d)); kids.push(k); };
  const srv = http.createServer((q, r) => {
    if (q.url.startsWith('/frame?')) { const u = new URLSearchParams(q.url.slice(7)); r.writeHead(200, { 'content-type': 'text/html' }); return r.end(`<!doctype html><body style="margin:0;background:#333"><iframe id=f allow="autoplay" style="border:0;display:block;width:${u.get('w')}px;height:${u.get('h')}px" src="/${u.get('q') || ''}"></iframe>`); }
    const u = q.url.split('?')[0], f = u === '/' ? dist : path.join(path.dirname(dist), path.normalize(u)); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(f === dist ? String(d).replace('<head>', '<head><script>' + HOOK + '</script>') : d); } });
  }).listen(web);
  kid('Xvfb', [':' + n, '-screen', '0', '2100x1500x24', '-nolisten', 'tcp']); await wait(900); kid('WebKitWebDriver', ['--port=' + port]); await wait(900);
  const call = async (m, u, b) => { const r = await fetch(`http://127.0.0.1:${port}${u}`, { method: m, body: b ? JSON.stringify(b) : undefined, headers: { 'content-type': 'application/json' } }), j = await r.json(); if (j.value?.error) throw new Error(j.value.error + ': ' + (j.value.message || '').slice(0, 600)); return j.value; };
  const s = await call('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'MiniBrowser', 'webkitgtk:browserOptions': { binary: '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', args: ['--automation'] } } } }), sid = '/session/' + s.sessionId;
  await call('POST', sid + '/timeouts', { script: 600000, pageLoad: 60000 }); await call('POST', sid + '/window/rect', { width: 1500, height: 1300 }); await wait(400); if (process.env.LOUD) console.log('window', await call('POST', sid + '/execute/sync', { script: 'return [innerWidth,innerHeight,screen.width,screen.height]', args: [] }));
  const frame = id => call('POST', sid + '/frame', { id }), seen = new Set();
  const p = {
    version: s.capabilities.browserVersion, waitForTimeout: wait, setDefaultTimeout() {}, on() {}, url: () => `http://localhost:${web}/`,
    evaluate: async (f, a) => { const v = await call('POST', sid + '/execute/async', { script: `const __a=arguments[0],done=arguments[arguments.length-1];Promise.resolve().then(()=>(${typeof f === 'string' ? '()=>(' + f + ')' : f})(__a)).then(v=>done({v:v===undefined?null:v}),e=>done({e:String(e&&e.message)+' '+String(e&&e.stack||e)}))`, args: [a ?? null] }); if (v?.e) throw new Error(v.e); return v?.v; },
    goto: async u => { await frame(null); await call('POST', sid + '/url', { url: `http://localhost:${web}/frame?` + new URLSearchParams({ w, h, q: u.includes('?') ? u.slice(u.indexOf('?')) : '' }) }); await frame(0); },
    reload: async () => { await p.evaluate(() => { document.body.className = ''; setTimeout(() => location.reload(), 0); }); await wait(300); },
    waitForFunction: async f => { for (let i = 0; i < 300; i++) { try { if (await p.evaluate(f)) return; } catch (e) { if (i > 100) throw e; } await wait(100); } throw new Error('waited too long'); },
    addScriptTag: async ({ path: f }) => p.evaluate(`(0,eval)(${JSON.stringify(fs.readFileSync(f, 'utf8'))}),1`),
    click: async (x, y, ms = 40) => { await call('POST', sid + '/actions', { actions: [{ type: 'pointer', id: 'm', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerMove', duration: 0, x: Math.round(x), y: Math.round(y) }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: ms }, { type: 'pointerUp', button: 0 }] }] }); },
    keyboard: { press: async k => { const v = { Escape: '\uE00C', Enter: '\uE007', Space: ' ', ArrowLeft: '\uE012', ArrowRight: '\uE014', ArrowUp: '\uE013', ArrowDown: '\uE015' }[k] || k; await call('POST', sid + '/actions', { actions: [{ type: 'key', id: 'k', actions: [{ type: 'keyDown', value: v }, { type: 'keyUp', value: v }] }] }); } },
    // The page sits in a frame of exactly the asked size, because the browser window itself can't be as narrow as a phone
    top: async f => { await frame(null); try { return await f(); } finally { await frame(0); } },
    size: async (W, H) => { [w, h] = [W, H]; await p.top(() => call('POST', sid + '/execute/sync', { script: 'const f=document.getElementById("f");f.style.width=arguments[0]+"px";f.style.height=arguments[1]+"px"', args: [W, H] })); await wait(200); return p.evaluate(() => [innerWidth, innerHeight]); },
    screenshot: async ({ path: f }) => { const b = Buffer.from(await p.top(() => call('GET', sid + '/screenshot')), 'base64'); fs.writeFileSync(f, b); spawnSync('python3', ['-c', 'import sys;from PIL import Image;m=Image.open(sys.argv[1]);m.crop((0,0,int(sys.argv[2]),int(sys.argv[3]))).save(sys.argv[1])', f, String(w), String(h)]); },
    // Errors on the page since the last look, each one once
    errors: async () => (await p.evaluate(() => (window.__err || []).splice(0))).filter(e => !seen.has(e.slice(0, 120)) && seen.add(e.slice(0, 120))),
    close: async () => { try { await call('DELETE', sid); } catch {} srv.close(); kids.reverse().forEach(k => k.kill()); },
  };
  p.touchscreen = { tap: (x, y) => p.click(x, y) }; return p;
}
