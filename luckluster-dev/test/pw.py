import sys, json, time
from playwright.sync_api import sync_playwright
ARGS=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--max-old-space-size=4096','--disable-background-networking','--disable-component-update','--disable-sync','--disable-default-apps','--no-first-run','--disable-features=OptimizationHints,MediaRouter']
class B:
    def __init__(s, w=1200, h=800, port=8790, mobile=False, dsf=1):
        s.p=sync_playwright().start(); s.b=s.p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        s.c=s.b.new_context(viewport={'width':w,'height':h},device_scale_factor=dsf,has_touch=mobile,is_mobile=mobile); s.pg=s.c.new_page(); s.log=[]; s.base=f'http://127.0.0.1:{port}'
        s.pg.on('console',lambda m: s.log.append(m.type+': '+m.text) if 'GL Driver' not in m.text else None); s.pg.on('pageerror',lambda e: s.log.append('PAGEERR '+str(e)))
        s.pg.on('requestfailed',lambda r: s.log.append('REQFAIL '+r.url))
        s.pg.on('response',lambda r: s.log.append(f'HTTP{r.status} '+r.url) if r.status>=400 else None)
    def go(s,path,wait=None,timeout=30000):
        s.pg.goto(s.base+path); 
        if wait:
            try: s.pg.wait_for_function(wait,timeout=timeout)
            except Exception as e:
                print('WAIT FAILED', s.log[:12], s.pg.evaluate('window.__errs||[]')); raise SystemExit(1)
    def ev(s,js,arg=None): return s.pg.evaluate(js,arg)
    def close(s): s.b.close(); s.p.stop()
