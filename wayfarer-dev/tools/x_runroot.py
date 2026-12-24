#!/usr/bin/env python3
import os
"""Wayfarer test runner.  usage: python3 -I run.py <steps.json> [--port N]
steps.json: { "url": "wayfarer/dev.html", "viewport": [1280,800], "ready": "window.__ready", "timeout": 90,
              "steps": [ {"js": "...", "wait": 500, "shot": "name.png", "expect": "js expression that must be truthy", "key": "KeyW", "mouse": [x,y]} ] }
Prints console errors, page errors, failed expects, and the value of every "js" step (JSON)."""
import sys, json, time, threading, http.server, socketserver, os, functools
from playwright.sync_api import sync_playwright
ROOT = os.environ.get('WFROOT','/home/claude/games'); OUT = os.environ['XOUT']
spec = json.load(open(sys.argv[1])); port = int(sys.argv[sys.argv.index('--port') + 1]) if '--port' in sys.argv else 8765
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(('127.0.0.1', port), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
errors, logs, fails = [], [], []
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    vp = spec.get('viewport', [1280, 800]); ctx = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, device_scale_factor=spec.get('dpr', 1), has_touch=bool(spec.get('touch')), is_mobile=bool(spec.get('touch')))
    page = ctx.new_page()
    page.on('console', lambda m: (errors if m.type == 'error' else logs).append(f'[{m.type}] {m.text}'[:600]))
    page.on('pageerror', lambda e: errors.append(f'[pageerror] {e}'[:900]))
    page.goto(f'http://127.0.0.1:{port}/{spec["url"]}')
    t0 = time.time(); ok = False
    while time.time() - t0 < spec.get('timeout', 90):
        try:
            if page.evaluate(spec.get('ready', 'window.__ready === true')): ok = True; break
        except Exception as e: pass
        time.sleep(.5)
    print('READY' if ok else 'NOT READY (timeout)', f'after {time.time() - t0:.1f}s')
    for i, s in enumerate(spec.get('steps', [])):
        try:
            if s.get('reload'):
                page.reload(); t1 = time.time()
                while time.time() - t1 < 60:
                    try:
                        if page.evaluate(spec.get('ready', 'true')): break
                    except Exception as e: pass
                    time.sleep(.5)
                print(f'step {i} reloaded in {time.time() - t1:.1f}s')
            if 'js' in s:
                v = page.evaluate(s['js']); 
                if not s.get('quiet'): print(f'step {i} js ->', json.dumps(v, default=str)[:9000])
            if 'key' in s: page.keyboard.press(s['key'])
            if 'down' in s: page.keyboard.down(s['down'])
            if 'up' in s: page.keyboard.up(s['up'])
            if 'mouse' in s: page.mouse.click(s['mouse'][0], s['mouse'][1])
            if 'tap' in s: page.touchscreen.tap(s['tap'][0], s['tap'][1])
            if 'wait' in s: time.sleep(s['wait'] / 1000)
            if 'expect' in s:
                r = page.evaluate(s['expect'])
                if not r: fails.append(f'step {i} EXPECT FAILED: {s["expect"]} -> {json.dumps(r, default=str)[:300]}'); print('  !! at %d, not as expected' % i)
            if 'shot' in s: page.screenshot(path=os.path.join(OUT, s['shot']), timeout=90000); print('shot', s['shot'])
        except Exception as e:
            fails.append(f'step {i} threw: {str(e)[:700]}'); print('  !! at %d, an error: %s' % (i, str(e)[:500].replace(chr(10), ' | ')))
    b.close()
print('--- console errors (%d) ---' % len(errors)); [print(e) for e in errors[:40]]
print('--- failed expects/steps (%d) ---' % len(fails)); [print(f) for f in fails]
print('--- other console (%d, first 25) ---' % len(logs)); [print(l) for l in logs[:25]]
