import sys, json, time, threading, http.server, socketserver, functools, base64, os
from playwright.sync_api import sync_playwright
port = int(os.environ.get('GPORT', 9003)); ROOT = '/home/claude/games'; OUT = '/home/claude/art-sheets'; os.makedirs(OUT, exist_ok=True)
groups = sys.argv[1:] or ['peoples', 'townsfolk', 'foes', 'creatures']
TITLES = {'buildings': 'buildings of the Vale and the four lands', 'peoples': 'peoples, hair, beards, weapons and armour', 'townsfolk': 'named townsfolk', 'foes': 'human-shaped foes and the dead', 'creatures': 'creatures and beasts'}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(('127.0.0.1', port), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gallery.js')).read()
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox', '--mute-audio'])
    pg = b.new_page(viewport={'width': 1000, 'height': 640}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'http://127.0.0.1:{port}/wayfarer/index.html'); pg.wait_for_function("!!window.wf && !!document.querySelector('#title button')", timeout=120000)
    pg.evaluate("wf.R.newGame({ name: 'Tester', people: 'human', calling: 'sellsword', look: { seed: 'face1' } }); document.getElementById('title').classList.add('hide'); wf.G.titleCam = false; wf.Gm.startGame(); wf.S.clock = Math.floor(wf.S.clock/1440)*1440 + 12*60; 1")
    time.sleep(3); pg.evaluate(js)
    for gname in groups:
        r = pg.evaluate("g => g[0] === 'buildings' ? GAL.runB(g[1]) : GAL.run(g[0], g[1])", [gname, TITLES[gname]])
        for i, d in enumerate(r['sheets']):
            open(f'{OUT}/wayfarer-{gname}-{i+1:02d}.png', 'wb').write(base64.b64decode(d.split(',', 1)[1]))
        open(f'{OUT}/wayfarer-{gname}-list.txt', 'w').write('\n'.join(r['names']) + '\n')
        print(gname, r['count'], 'items', len(r['sheets']), 'sheets', 'errors:', r['errs'][:5], flush=True)
    print('page errors:', errs[:5])
    b.close()
