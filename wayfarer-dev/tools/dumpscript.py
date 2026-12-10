#!/usr/bin/env python3
"""dumpscript.py OUT.json: boots the game headless and writes every talk line (lives, written people, retellings,
pairs, ties, big questions, towns) as JSON. Used by script.py to build the live script."""
import sys, json, time, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
ROOT = '/home/claude/games'; port = 9007
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(('127.0.0.1', port), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--mute-audio'])
    page = b.new_page(); page.goto(f'http://127.0.0.1:{port}/wayfarer/index.html')
    t0 = time.time()
    while time.time() - t0 < 120:
        try:
            if page.evaluate("!!window.wf && !!window.wf.X.lifeTest"): break
        except Exception: pass
        time.sleep(.5)
    d = page.evaluate("""(()=>{const LT=wf.X.lifeTest,M=LT.MOMENTS,o={moments:{},links:LT.LINKS,pairs:LT.PAIRS,towns:LT.TOWNS,big:{}};
      for(const id in M){const m=M[id];o.moments[id]={chip:m.chip,tags:m.tags,h:m.h,p:m.p,d:m.d,g:m.g,lie:m.lie||null,re:m.re||{},own:m.own||null,needs:m.needs||null,vs:m.vs||null,small:!!m.small,secret:!!m.secret};}
      for(const k in LT.BIG)o.big[k]={chip:LT.BIG[k].chip,a:LT.BIG[k].a};
      o.choir=(wf.X.choirTest?.HOLDS||[]).map(h=>({id:h.id,name:h.name,part:h.part,sign:h.sign}));
      o.names=Object.fromEntries(Object.entries(wf.X.lifeTest.PINNED).map(([k])=>[k,(window.NPCS0||{})[k]]));return o})()""")
    names = page.evaluate("import('/wayfarer/js/people.js').then(P=>Object.fromEntries(Object.entries(P.NPCS).map(([k,n])=>[k,[n.name,n.title||'']])))")
    d['names'] = names
    json.dump(d, open(sys.argv[1], 'w'), indent=1); print('ok', len(d['moments']))
    b.close()
