# lab.py SCRIPT.js [OUT.png] : run a script in the lab page (it may be async); print its result; save the canvas if OUT is given
import sys,json,http.server,threading,functools,base64
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
h=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/night'));threading.Thread(target=h.serve_forever,daemon=True).start()
js=open(sys.argv[1]).read();out=sys.argv[2] if len(sys.argv)>2 and sys.argv[2]!='-' else None;dump=sys.argv[3] if len(sys.argv)>3 else None
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport=dict(width=1800,height=1400))
    pg.on('console',lambda m:print('LOG',m.text[:500]) if 'GL Driver' not in m.text and 'GPU stall' not in m.text else None);pg.on('pageerror',lambda e:print('ERR',str(e)[:600]))
    pg.goto(f'http://127.0.0.1:{h.server_address[1]}/icon.html');pg.wait_for_function('window.ready',timeout=60000)
    pg.set_default_timeout(280000)
    res=pg.evaluate('async()=>{const wait=async(f,n=400)=>{for(let i=0;i<n;i++){if(f())return true;await new Promise(r=>setTimeout(r,50))}return false};'+js+'}')
    if dump: json.dump(res,open(dump,'w')); print('dumped',len(json.dumps(res)))
    else: print(json.dumps(res)[:4000])
    if out: open(out,'wb').write(base64.b64decode(pg.evaluate("R.domElement.toDataURL('image/png')").split(',')[1]))
    b.close()
