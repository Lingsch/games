# the gate: the line drops while the host's phone is away, the friend knocks early, the link that knocks for you
import subprocess, time, sys; sys.argv=['x','/games/luckluster/','duhrmarrow']
D='/home/claude/llbake/npm/peer'; srv=None
def up():
    global srv; srv=subprocess.Popen(['node','srv2.cjs'],cwd=D,stdout=subprocess.PIPE); srv.stdout.readline()
def down(): srv.kill(); srv.wait()
up(); src=open('/tmp/co.py').read(); head=src.split("if '--broker' in sys.argv:\n    A.evaluate",1)[0].replace("BASE+('?broker=ws://127.0.0.1:9111/peerjs' if '--broker' in sys.argv else '')","BASE+'?broker=ws://127.0.0.1:9112/peerjs'"); exec(head)
state=lambda pg: pg.evaluate("()=>[__LL.NET.state,__LL.NET.code,__LL.NET.say,!!__LL.NET.on]")
def leave():
    for pg in W: pg.evaluate("()=>__net.bye()")
    time.sleep(1); print('  parted',state(A),state(B))
def waitfor(pg,s,T=20000):
    try: pg.wait_for_function("s=>__LL.NET.state===s",arg=s,polling=100,timeout=T); return True
    except Exception: print('   TIMEOUT waiting for',s,state(pg)); return False
def both(T=30000):
    try:
        for pg in W: pg.wait_for_function('__LL.NET.on&&__LL.NET.f',polling=100,timeout=T)
        return True
    except Exception: print('   NOT JOINED',state(A),state(B)); return False
ok=lambda n,c: print(('PASS ' if c else 'FAIL ')+n,flush=True)
# 1 the line drops for a while, then the friend knocks
A.evaluate("()=>__net.host()"); waitfor(A,'waiting'); code=state(A)[1]; down(); time.sleep(4); up(); time.sleep(5); print('after the line dropped',state(A)); B.evaluate("c=>__net.join(c)",code); ok('same letters work after the line dropped',both()); leave()
# 2 the page is left for a few seconds and the old line is still there
A.evaluate("()=>__net.host()"); waitfor(A,'waiting'); code=state(A)[1]; A.evaluate("()=>{ window.__h=true; Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__h}); document.dispatchEvent(new Event('visibilitychange')); }"); time.sleep(4); A.evaluate("()=>{ window.__h=false; document.dispatchEvent(new Event('visibilitychange')); }"); time.sleep(2.5); print('back at the page',state(A)); B.evaluate("c=>__net.join(c)",code); ok('coming back under the same letters',both()); leave()
# 3 the friend knocks while the phone is away
A.evaluate("()=>__net.host()"); waitfor(A,'waiting'); code=state(A)[1]; A.evaluate("()=>{ window.__WS=WebSocket; window.WebSocket=function(){ throw new Error('away'); }; }"); down(); time.sleep(.5); up(); B.evaluate("c=>__net.join(c)",code); time.sleep(9); print('knocking early',state(B)); A.evaluate("()=>{ window.WebSocket=window.__WS; }"); ok('a knock that came early is answered',both()); leave()
# 4 nobody there
t=time.time(); B.evaluate("()=>__net.join('QQQQQ')"); time.sleep(7); print('nobody there',state(B)); waitfor(B,'off',60000); print('gave up after',round(time.time()-t),state(B)); 
# 5 a wrong service address says so
down(); B.evaluate("()=>__net.join('ABCDE')"); time.sleep(3); print('no service',state(B)); A.evaluate("()=>__net.host()"); time.sleep(3); print('no service, host',state(A)); up()
print(errs()); b.close(); p.stop(); down()
