# joining by letter many times, with a pause between the letters like a person's
import sys, time, json; N=int(sys.argv[1]); GAP=float(sys.argv[2]); sys.argv=['x','/games/luckluster/']
src=open('/tmp/co.py').read(); head=src.split("if '--broker' in sys.argv:\n    A.evaluate",1)[0]; exec(head)
for pg in W: pg.evaluate("()=>{ const O=window.RTCPeerConnection; window.__pcs=[]; window.RTCPeerConnection=function(...a){ const p=new O(...a); p.__log=[]; const t0=performance.now(); for(const k of ['connectionstatechange','iceconnectionstatechange','icegatheringstatechange']) p.addEventListener(k,()=>p.__log.push(Math.round(performance.now()-t0)+':'+p.connectionState+'/'+p.iceConnectionState+'/'+p.iceGatheringState)); window.__pcs.push(p); return p; }; }")
good=0
for k in range(N):
    t=time.time(); L=A.evaluate("()=>__net.letter()"); t1=time.time(); time.sleep(GAP); R=B.evaluate("t=>__net.reply(t)",L); t2=time.time(); time.sleep(GAP); A.evaluate("t=>__net.open(t)",R); okk=1
    try:
        for pg in W: pg.wait_for_function('__LL.NET.on&&__LL.NET.f',polling=100,timeout=12000)
    except Exception: okk=0
    good+=okk; print(k,'ok' if okk else 'FAILED','letter',round(t1-t,1),'reply',round(t2-t1-GAP,1),'join',round(time.time()-t2-GAP,1),flush=True)
    if not okk or k==0: print('   A',A.evaluate("()=>[__LL.NET.state,__LL.NET.say,__pcs.at(-1).__log,__pcs.at(-1).localDescription&&__pcs.at(-1).localDescription.sdp.match(/a=candidate.*/g)]")); print('   B',B.evaluate("()=>[__LL.NET.state,__LL.NET.say,__pcs.at(-1).__log,__pcs.at(-1).localDescription&&__pcs.at(-1).localDescription.sdp.match(/a=candidate.*/g)]"))
    for pg in W: pg.evaluate("()=>__net.bye()")
    time.sleep(.5)
print('joined',good,'of',N,errs()); b.close(); p.stop()
