#!/usr/bin/env python3
"""live.py PORT ROOT W H [touch] : one browser that stays open; it does what is put into /tmp/live/in (see l.py), so the game can be played step by step and looked at"""
import sys, json, time, threading, http.server, socketserver, os, functools, glob
from playwright.sync_api import sync_playwright
port, ROOT, W, H = int(sys.argv[1]), sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); touch = len(sys.argv) > 5 and sys.argv[5] == 'touch'
D = os.environ.get('LIVE', '/tmp/live'); os.makedirs(D + '/in', exist_ok=True); os.makedirs(D + '/out', exist_ok=True); os.makedirs(D + '/pics', exist_ok=True)
for f in glob.glob(D + '/in/*') + glob.glob(D + '/out/*'): os.remove(f)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(('127.0.0.1', port), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, has_touch=touch, is_mobile=touch); page = ctx.new_page(); cdp = ctx.new_cdp_session(page)
    page.on('console', lambda m: errs.append(f'[{m.type}] {m.text}'[:400]) if m.type == 'error' or (m.type == 'warning' and 'GL Driver' not in m.text and 'GPU stall' not in m.text) else None); page.on('pageerror', lambda e: errs.append(f'[pageerror] {e}'[:700]))
    page.goto(f'http://127.0.0.1:{port}/wayfarer/index.html'); print('open', flush=True); open(D + '/ready', 'w').write('1'); last = time.time()
    while time.time() - last < 3600:
        L = sorted(glob.glob(D + '/in/*.json'))
        if not L: time.sleep(.05); page.wait_for_timeout(30); continue
        last = time.time(); f = L[0]; n = os.path.basename(f); c = json.load(open(f)); os.remove(f); r = {}
        if c.get('quit'): open(D + '/out/' + n, 'w').write('{"quit":1}'); break
        try:
            for s in (c['do'] if 'do' in c else [c]):
                if 'reload' in s: page.reload()
                if 'size' in s: page.set_viewport_size({'width': s['size'][0], 'height': s['size'][1]})
                if 'js' in s: r.setdefault('js', []).append(page.evaluate(s['js']))
                if 'btn' in s:      # press what says this, as a finger would: the first thing on the screen that can be pressed and holds these words
                    q = page.evaluate("""t=>{const L=[...document.querySelectorAll('button,.row,.pick,[data-a],.tab,.chip,a,label,input,#prompt,#hintc')].filter(e=>{const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&(e.innerText||e.value||e.title||'').toLowerCase().includes(t.toLowerCase())&&getComputedStyle(e).visibility!=='hidden'});const top=L.filter(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return h&&(e.contains(h)||h.contains(e))});const e=(top.length?top:L).sort((a,b)=>(a.innerText||'').length-(b.innerText||'').length)[0];if(!e)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,(e.innerText||e.value||'').slice(0,60),!!top.length]}""", s['btn'])
                    if q: (page.touchscreen.tap if touch else page.mouse.click)(q[0], q[1])
                    r.setdefault('btn', []).append(q)
                if 'gc' in s:
                    for _ in range(2): cdp.send('HeapProfiler.enable'); cdp.send('HeapProfiler.collectGarbage')
                    u = cdp.send('Runtime.getHeapUsage'); r.setdefault('gc', []).append([s['gc']] + [round(u.get(k, 0) / 1e6) for k in ('usedSize', 'embedderHeapUsedSize', 'backingStorageSize')])
                if 'snap' in s:
                    fo = open(s['snap'], 'w'); cb = lambda e: fo.write(e['chunk']); cdp.on('HeapProfiler.addHeapSnapshotChunk', cb); cdp.send('HeapProfiler.takeHeapSnapshot', {'reportProgress': False}); page.wait_for_timeout(500); fo.close(); cdp.remove_listener('HeapProfiler.addHeapSnapshotChunk', cb)
                if 'tap' in s: (page.touchscreen.tap if touch else page.mouse.click)(s['tap'][0], s['tap'][1])
                if 'key' in s: page.keyboard.press(s['key'])
                if 'hold' in s: page.keyboard.down(s['hold']); page.wait_for_timeout(s.get('ms', 600)); page.keyboard.up(s['hold'])
                if 'type' in s: page.keyboard.type(s['type'])
                if 'wait' in s: page.wait_for_timeout(s['wait'])
                if 'until' in s:
                    t0 = time.time()
                    while time.time() - t0 < s.get('max', 60) and not page.evaluate(s['until']): page.wait_for_timeout(200)
                    r.setdefault('until', []).append(round(time.time() - t0, 1))
                if 'shot' in s:
                    page.screenshot(path=f"{D}/pics/{s['shot']}.jpg", type='jpeg', quality=82, timeout=90000); r['shot'] = s['shot']
        except Exception as e: r['error'] = str(e)[:700]
        if errs: r['errs'] = errs[:12]; errs.clear()
        open(D + '/out/' + n + '.t', 'w').write(json.dumps(r, default=str)); os.rename(D + '/out/' + n + '.t', D + '/out/' + n)
    b.close()
print('closed', flush=True)
