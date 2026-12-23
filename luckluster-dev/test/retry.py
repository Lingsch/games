import subprocess, time, sys; sys.argv=['x','/games/luckluster/','duhrmarrow']
D='/home/claude/llbake/npm/peer'; srv=subprocess.Popen(['node','srv2.cjs'],cwd=D,stdout=subprocess.PIPE); srv.stdout.readline()
src=open('/tmp/co.py').read(); head=src.split("if '--broker' in sys.argv:\n    A.evaluate",1)[0].replace("BASE+('?broker=ws://127.0.0.1:9111/peerjs' if '--broker' in sys.argv else '')","BASE+'?broker=ws://127.0.0.1:9112/peerjs'"); exec(head)
for bad in (1,9):
    for pg in W: pg.evaluate("(bad)=>{ const O=window.__O||(window.__O=window.RTCPeerConnection); let n=0; window.RTCPeerConnection=function(c){ n++; window.__n=n; return new O(n<=bad?{...c,iceTransportPolicy:'relay'}:c); }; }",bad)
    A.evaluate("()=>__net.host()"); A.wait_for_function("__LL.NET.state==='waiting'",polling=100,timeout=15000); code=A.evaluate("()=>__LL.NET.code"); t=time.time(); B.evaluate("c=>__net.join(c)",code)
    try:
        for pg in W: pg.wait_for_function('__LL.NET.on&&__LL.NET.f',polling=100,timeout=50000)
        print('bad first',bad,'JOINED after',round(time.time()-t,1),[pg.evaluate('()=>__n') for pg in W])
    except Exception: print('bad first',bad,'not joined after',round(time.time()-t,1),[pg.evaluate('()=>[__LL.NET.state,__LL.NET.say,__n]') for pg in W])
    for pg in W: pg.evaluate("()=>__net.bye()")
    time.sleep(1)
print(errs()); b.close(); p.stop(); srv.kill()
