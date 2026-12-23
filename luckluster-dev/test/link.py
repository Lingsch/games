import subprocess, time, sys; sys.path.insert(0,'/home/claude/llbake')
from pw import B
from PIL import Image
D='/home/claude/llbake/npm/peer'; srv=subprocess.Popen(['node','srv2.cjs'],cwd=D,stdout=subprocess.PIPE); srv.stdout.readline(); Q='broker=ws://127.0.0.1:9112/peerjs'; ims=[]
import pw; pw.ARGS=[a for a in pw.ARGS if 'disable-features' not in a]+['--disable-features=OptimizationHints,MediaRouter,WebRtcHideLocalIpsWithMdns']
class X: pass
first=None
def page(q):
    global first
    if not first: b=pw.B(390,844,8790,True,1); first=b
    else:
        b=X(); b.base=first.base; b.log=[]; c=first.b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True); b.pg=c.new_page(); b.pg.on('console',lambda m: b.log.append(m.type+': '+m.text) if m.type in ('error','warning') else None); b.pg.on('pageerror',lambda e: b.log.append('PAGEERR '+str(e))); b.close=c.close
    b.pg.set_default_timeout(60000); b.pg.goto(b.base+'/games/luckluster/?'+q); b.pg.wait_for_function('window.__LL'); time.sleep(2); print('page up',flush=True); return b
def shot(pg): time.sleep(1); pg.screenshot(path='/tmp/_k.png'); ims.append(Image.open('/tmp/_k.png').convert('RGB').copy())
h=page(Q); h.pg.click('#tNew'); h.pg.wait_for_selector('#cGo'); h.pg.fill('#cName','Hedda'); h.pg.click('#cGo'); h.pg.wait_for_selector('#gToGate'); time.sleep(1.5); h.pg.click('#gToGate'); time.sleep(1.5); h.pg.evaluate("document.getElementById('coOpen').click()"); time.sleep(.5); h.pg.click('#cOpen'); h.pg.wait_for_function("__LL.NET.state==='waiting'"); shot(h.pg); code=h.pg.evaluate('__LL.NET.code'); print('code',code)
j=page('gate='+code.lower()+'&'+Q); print('address after',j.pg.evaluate('location.search')); shot(j.pg); j.pg.click('#tNew'); j.pg.wait_for_selector('#cGo'); j.pg.fill('#cName','Orrin'); j.pg.click('#cGo'); j.pg.wait_for_selector('#kGo'); shot(j.pg); j.pg.click('#kGo')
try: j.pg.wait_for_function('__LL.NET.on&&__LL.NET.f',timeout=25000); print('joined',j.pg.evaluate('__LL.NET.f.name'),h.pg.evaluate('__LL.NET.f&&__LL.NET.f.name'))
except Exception: print('not joined',j.pg.evaluate('[__LL.NET.state,__LL.NET.say]'),h.pg.evaluate('[__LL.NET.state,__LL.NET.say]'))
time.sleep(1.5); shot(j.pg); shot(h.pg)
# set out for real, with the buttons
h.pg.click('#gGo'); 
for x in (h,j): x.pg.wait_for_function("__LL.UI.view.screen==='run'&&__LL.G.on",timeout=40000)
time.sleep(1); print('both out',[x.pg.evaluate("[__LL.S.run.region,__LL.S.run.seed,__LL.G.foes.length,!!document.querySelector('#modal [data-o]')]") for x in (h,j)])
for x in (h,j): x.pg.click('#modal [data-o]'); time.sleep(.8); x.pg.click('#modal [data-o]')
time.sleep(4); shot(h.pg); shot(j.pg); print('playing',[x.pg.evaluate("[__LL.G.pause,__LL.G.t>0,__LL.S.char.build.attack[0]]") for x in (h,j)])
for x in (h,j): print([l for l in x.log if 'google' not in l and 'favicon' not in l and 'GPU stall' not in l and '404' not in l][:4])
first.close(); srv.kill(); S=Image.new('RGB',(390*len(ims),844)); [S.paste(im,(390*i,0)) for i,im in enumerate(ims)]; S.save('/tmp/link.jpg',quality=86)
