// Build --site and --portable first. Optionally pass a prior dist/site directory
// to exercise a real update (e.g. 3.4.0). Otherwise simulate a previous build.
// All network traffic and save data stay in a disposable local browser context.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const mime = { js:'application/javascript', html:'text/html', webmanifest:'application/manifest+json', png:'image/png' };
const root = fileURLToPath(new URL('../dist/', import.meta.url));
const filesHaveAppleIcon = folder => readFileSync(resolve(folder,'index.html'),'utf8').includes('href="apple-touch-icon.png"');
function build(folder) {
  const icons = JSON.parse(readFileSync(resolve(folder,'manifest.webmanifest'))).icons.map(x=>x.src.split('?')[0]);
  return Object.fromEntries(['index.html','sw.js','manifest.webmanifest','icon-180.png',...(filesHaveAppleIcon(folder)?['apple-touch-icon.png']:[]),...icons]
    .map(file => [file, readFileSync(resolve(folder, file))]));
}
const game = build(resolve(root,'site')), portable = build(resolve(root,'portable'));
const mark = data => 'lcs-' + createHash('sha256').update(data).digest('hex').slice(0,12);
function patch(html) {
  return { ...game, 'index.html':html,
    'sw.js':game['sw.js'].toString().replace(mark(game['index.html']), mark(html)) };
}
const previous = process.argv[2] ? build(process.argv[2]) : patch(game['index.html'] + '\n');
const invalid = patch('not deployed');
invalid['index.html'] = game['index.html'].subarray(0, 1500);
const sync = `window.RodSync={
  async start({game,keys,wait}) { window.calls=[game,keys.includes('lcs.run.cheat'),wait]; },
  arm() { window.calls.push(document.body.classList.contains('ready')); }
};`;
let files = previous, fault = '', helperRequests = 0;
const hanging = new Set();
const server = createServer((req,res) => {
  const file = new URL(req.url, 'http://localhost').pathname.slice(1).replace(/^play\//,'') || 'index.html';
  if (fault === 'disconnected') return res.destroy();
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Type', mime[file.split('.').pop()] || 'text/plain');
  if (file === 'sync.js') {
    helperRequests++;
    if (fault === 'hung') {
      hanging.add(res);
      res.on('close', () => hanging.delete(res));
      return;
    }
    if (fault === 'portal') {
      res.setHeader('Content-Type','text/html');
      return res.end('<p>Sign in to Wi-Fi</p>');
    }
    return res.end(sync);
  }
  if (fault === 'hung' && file.endsWith('.png')) { res.statusCode=404; return res.end(); }
  if (!Object.hasOwn(files,file)) { res.statusCode=404; return res.end(); }
  res.end(files[file]);
});
const browser = await chromium.launch({ executablePath:process.env.CHROME || undefined, args:['--disable-gpu'] });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const home = 'http://127.0.0.1:' + server.address().port + '/play/';
const current = mark(game['index.html']) + ':' + home;
const errors = [];
async function open(context) {
  const p = context ? await context.newPage() : await browser.newPage({viewport:{width:390,height:844}, isMobile:true, hasTouch:true});
  p.setDefaultTimeout(12000);
  p.on('pageerror', e => errors.push(e.message));
  return p;
}
async function launch(p,url = home) {
  const r = await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.waitForSelector('body.ready');
  await p.waitForFunction(async () => navigator.serviceWorker.controller &&
    (await navigator.serviceWorker.getRegistration())?.active?.state === 'activated');
  return r;
}
async function tap(p,selector) {
  await p.locator(selector).first().tap();
  await p.waitForTimeout(175);
}
async function status(p, expected='Ready offline') {
  await tap(p,'.nav:has-text("Settings")');
  await p.waitForFunction(text => document.querySelector('.offlineinfo')?.textContent.startsWith(text),expected);
  await tap(p,'.settings .closex');
}
async function update(p, expected) {
  const state = await p.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    const result = new Promise(resolve => {
      const limit = setTimeout(() => resolve('no update'), 10000);
      reg.addEventListener('updatefound', () => {
        const next = reg.installing;
        next.addEventListener('statechange', () => {
          if (next.state === 'activated' || next.state === 'redundant') {
            clearTimeout(limit); resolve(next.state);
          }
        });
      }, {once:true});
    });
    await reg.update();
    return result;
  });
  assert.equal(state,expected);
}
const save = p => p.evaluate(() => JSON.parse(localStorage['lcs.run.cheat']).d);
try {
  // Create a real checkpoint on the previous build.
  const context = await browser.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true});
  let p = await open(context);
  await launch(p);
  for (const s of ['[data-mode=cheat]', '.plays .gold', '.setup footer .gold', '.gate footer .gold',
    '[aria-label=Pause]', 'button:text-is("Save and leave")']) await tap(p,s);
  await p.waitForSelector('.title');
  await status(p);
  const checkpoint = await save(p);
  assert.equal(checkpoint.phase,'table');
  const keep = ['lcs-other', 'lcs-111111111111', current.replace('/play/','/second/')];
  await p.evaluate(async keys => {
    for (const k of keys) await (await caches.open(k)).put('/second/', new Response('keep'));
  },keep);
  files = game;
  await update(p,'activated');
  assert.deepEqual((await p.evaluate(() => caches.keys())).sort(), [...keep,current].sort());
  console.log('Upgraded',mark(previous['index.html']),'to',mark(game['index.html']),'and retained sibling caches');
  // A 200 response with partial HTML during deployment cannot activate.
  files = invalid;
  await update(p,'redundant');
  assert.deepEqual((await p.evaluate(() => caches.keys())).sort(), [...keep,current].sort());
  // Cold offline launch using the installed app URL and the explicit index.
  await p.close();
  await context.setOffline(true);
  fault = 'disconnected';
  p = await open(context);
  for (const url of [home,home+'index.html?source=installed']) {
    const r = await launch(p,url);
    assert(r.fromServiceWorker());
    assert((await r.body()).equals(game['index.html']));
    assert.deepEqual(await p.evaluate(() => window.calls),['liecheatslap',true,100,true]);
    await status(p);
    assert.deepEqual(await save(p),checkpoint);
  }
  await tap(p,'.plays .gold');
  await tap(p,'.readyb');
  await p.waitForSelector('.screen.table');
  console.log('Rejected partial update, launched offline, preserved and resumed the original checkpoint');
  await context.setOffline(false);
  files = game;
  fault = 'portal';
  await launch(p);
  assert.deepEqual(await p.evaluate(() => window.calls),['liecheatslap',true,5000,true]);
  // Prove readiness is tied to this worker and its page, even if a sibling
  // cache could satisfy a naive search across the entire origin.
  await p.evaluate(async ({current,home}) => {
    const own = await caches.open(current);
    await (await caches.open('lcs-other')).put(home,await own.match(home));
    await own.put(home,new Response('Bad page',{headers:{'Content-Type':'text/html'}}));
  },{current,home});
  await status(p,'Offline copy unavailable');
  fault = '';
  await launch(p);
  await status(p);
  console.log('Ignored a captive portal response, detected a damaged offline copy and repaired it online');
  await context.close();

  // A helper that never sends headers cannot block gameplay or installation.
  fault = 'hung';
  p = await open();
  await launch(p);
  assert(hanging.size);
  await status(p);
  for (const res of hanging) res.end(sync);
  await p.waitForFunction(() => !!window.RodSync);
  assert.equal(await p.evaluate(() => window.calls),undefined);
  await p.context().setOffline(true);
  await launch(p);
  await status(p);
  await p.close();
  console.log('Missing icons and a stalled or late sync helper do not block launch or overwrite a run');

  files = portable;
  fault = '';
  helperRequests = 0;
  p = await open();
  await launch(p);
  const manifest = JSON.parse(files['manifest.webmanifest']);
  assert.equal(new URL(manifest.start_url,home).href,home);
  assert.equal(manifest.scope,'./');
  assert.equal(await p.evaluate(async () => (await navigator.serviceWorker.ready).scope),home);
  await p.context().setOffline(true);
  assert((await launch(p)).fromServiceWorker());
  await status(p);
  const icons = await p.evaluate(async () => {
    const savedManifest = await (await fetch(document.querySelector('link[rel=manifest]').href)).json();
    const urls = [document.querySelector('link[rel=apple-touch-icon]').href,
      document.querySelector('link[rel=icon][sizes="192x192"]').href, ...savedManifest.icons.map(i=>i.src)];
    return Promise.all(urls.map(async url => {
      const img = new Image();
      img.src = url;
      await img.decode();
      return [img.naturalWidth,img.naturalHeight];
    }));
  });
  assert.deepEqual(icons,[180,192,192,512,512].map(n=>[n,n]));
  assert(manifest.icons.some(i=>i.purpose==='maskable'));
  console.log('Offline Apple touch icon, favicon and all three launcher sizes decoded');
  assert.equal(helperRequests,0);
  for (const key of ['sw.js','index.html']) assert(!portable[key].includes('../sync.js'));
  assert.deepEqual(errors,[]);
  console.log('Portable site installs and reopens offline with no external sync requests');
} finally {
  await browser.close();
  server.close();
  server.closeAllConnections();
}
