import sys,json,http.server,threading,functools
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
h=http.server.ThreadingHTTPServer(('127.0.0.1',8898),functools.partial(H,directory='/home/claude/hd'));threading.Thread(target=h.serve_forever,daemon=True).start()
out,file,lst,w,hh,cols=sys.argv[1],sys.argv[2],sys.argv[3],*map(int,sys.argv[4:7])
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport=dict(width=1800,height=1400))
    pg.on('console',lambda m:print('LOG',m.text[:400]));pg.on('pageerror',lambda e:print('ERR',str(e)[:400]))
    pg.goto('http://127.0.0.1:8898/sheet.html');pg.wait_for_function('window.ready',timeout=60000)
    pg.evaluate('([f,l,w,h,c])=>shot(f,l,w,h,c)',[file,json.loads(lst),w,hh,cols]);pg.locator('canvas').first.screenshot(path=out) if 0 else None
    import base64;open(out,'wb').write(base64.b64decode(pg.evaluate("R.domElement.toDataURL('image/png')").split(',')[1]));b.close()
