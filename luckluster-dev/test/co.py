import sys, time, json; sys.path.insert(0,'/home/claude/llbake')
from playwright.sync_api import sync_playwright
import pw, play
ARGS=[a for a in pw.ARGS if 'disable-features' not in a]+['--disable-features=OptimizationHints,MediaRouter,WebRtcHideLocalIpsWithMdns']
BASE='http://127.0.0.1:8790'+(sys.argv[1] if len(sys.argv)>1 else '/games/luckluster/')
region=sys.argv[2] if len(sys.argv)>2 else 'duhrmarrow'; horde=len(sys.argv)>3 and sys.argv[3]=='horde'
p=sync_playwright().start(); b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS); W=[]
for i in range(2):
    c=b.new_context(viewport={'width':800,'height':480}); c.add_init_script(play.INIT); pg=c.new_page(); pg.log=[]; pg.on('console',lambda m,l=pg.log: l.append(m.type+': '+m.text) if m.type in('error','warning') and 'GL Driver' not in m.text and 'accounts.google' not in m.text else None); pg.on('pageerror',lambda e,l=pg.log: l.append('PAGEERR '+str(e)))
    pg.goto(BASE+('?broker=ws://127.0.0.1:9111/peerjs' if '--broker' in sys.argv else '')); pg.wait_for_function('window.__LL',polling=100)
    pg.evaluate("""async (i)=>{ window.__view=await import('./js/view.js'); window.__gm=await import('./js/game.js'); window.__net=await import('./js/net.js'); window.__co=await import('./js/coop.js'); const st=await import('./js/state.js'), {S,UI,RD}=__LL; S.meta=st.newMeta(); S.meta.gold=900; S.meta.returns=5; S.meta.deaths=2; for(const k of ['duhrmarrow','brannoch','glasmuir']) S.meta.cleared[k]=1; S.char=st.newChar(['Hedda','Orrin'][i],RD.tidy(i?{race:'varr',skin:1,cloth:3,hat:0}:{race:'human',hair:1,skin:1,hat:2})); S.char.level=5; S.char.build={attack:i?['galeblade','leech']:['firebolt','shard'],def:i?['guststep','cyclone']:['firering','windward'],ranks:{firebolt:3,shard:2,galeblade:3,leech:2,guststep:1,cyclone:2,firering:2,windward:2},ups:{}}; st.newDoors(); st.newWear(); st.save(); UI.showGuild('gate'); }""",i); W.append(pg)
A,B=W
def pump(n=1,js=''):
    for _ in range(n):
        for pg in W: pg.evaluate("""(js)=>{ const {S,G,UI,RD}=__LL; window.__t=(window.__t||0)+1/30; if(js) new Function('G','S',js)(G,S); if(UI.view.screen==='run'&&G.on){ __gm.update(1/30,window.__inp||{mx:0,mz:0,aim:false,aimA:0,auto:false}); G.events.length=0; __view.draw(); RD.dropFrame(); UI.tickHud(); } UI.tickToasts(); }""",js)
        time.sleep(.012)
def paint(tag):
    for i,pg in enumerate(W): pg.evaluate("()=>{ const {S,G,UI,RD}=__LL; __view.draw(); RD.frame(window.__t,G.P||{x:0,z:0},0); }"); pg.screenshot(path=f'/tmp/co_{tag}_{i}.jpg',type='jpeg',quality=86)
def st(pg): return pg.evaluate("()=>{ const {S,G,NET}=__LL, H=__gm.HK; return {net:NET.state,on:NET.on,scr:__LL.UI.view.screen,run:S.run&&[S.run.region,S.run.floor,S.run.seed,S.run.kills,S.run.purse],P:G.P&&[+G.P.x.toFixed(1),+G.P.z.toFixed(1),Math.round(G.P.hp)],f:H.f&&[+(H.f.x||0).toFixed(1),+(H.f.z||0).toFixed(1),H.f.hp],foes:G.foes.length,awake:G.foes.filter(e=>e.aggro).length,hpsum:Math.round(G.foes.reduce((a,e)=>a+e.hp,0)),active:G.active&&G.active.type,on2:G.on}; }")
def errs(): return [[e[:260] for e in pg.evaluate('__errs')][:4]+[l[:200] for l in pg.log if '404' not in l and 'Failed to load' not in l][:3] for pg in W]
if '--broker' in sys.argv:
    A.evaluate("()=>__net.host()"); A.wait_for_function("__LL.NET.state==='waiting'",polling=100,timeout=15000); code=A.evaluate("()=>__LL.NET.code"); print('code',code); B.evaluate("c=>__net.join(c)",code)
else:
    L=A.evaluate("()=>__net.letter()"); print('letter',len(L)); R=B.evaluate("t=>__net.reply(t)",L); print('reply',len(R)); A.evaluate("t=>__net.open(t)",R)
for pg in W: pg.wait_for_function('__LL.NET.on&&__LL.NET.f',polling=100,timeout=15000)
print('joined',[pg.evaluate("()=>__LL.NET.f.name") for pg in W]); 
A.evaluate("([r,h])=>{ const {UI}=__LL; UI.view.reg=r; UI.view.horde=UI.view.horde||{}; UI.view.horde[r]=h?1:0; UI.showGuild('gate'); }",[region,horde]); A.screenshot(path='/tmp/co_gate_0.jpg',type='jpeg'); B.evaluate("()=>__LL.UI.showGuild('gate')"); B.screenshot(path='/tmp/co_gate_1.jpg',type='jpeg')
A.evaluate("()=>document.getElementById('gGo').click()")
for pg in W: pg.wait_for_function("__LL.UI.view.screen==='run'&&__LL.G.on",polling=100,timeout=60000)
pump(20); print('start',json.dumps(st(A)),json.dumps(st(B)))
