# the friend's side gives up waiting before the reply is pasted: can it still join? (their first tries go to an address that does not answer, as behind a home router)
import sys, time, json, zlib, base64; GAP=float(sys.argv[1]); sys.argv=['x','/games/luckluster/']
src=open('/tmp/co.py').read(); head=src.split("if '--broker' in sys.argv:\n    A.evaluate",1)[0]; exec(head)
for pg in W: pg.evaluate("()=>{ const O=window.RTCPeerConnection; window.__pcs=[]; window.RTCPeerConnection=function(...a){ const p=new O(...a); p.__log=[]; const t0=performance.now(); for(const k of ['connectionstatechange','iceconnectionstatechange']) p.addEventListener(k,()=>p.__log.push(Math.round(performance.now()-t0)+':'+p.connectionState+'/'+p.iceConnectionState)); window.__pcs.push(p); return p; }; }")
un=lambda t: json.loads(zlib.decompress(base64.urlsafe_b64decode(t+'='*(-len(t)%4)),-15)); 
def pk(o): c=zlib.compressobj(9,zlib.DEFLATED,-15); d=c.compress(json.dumps(o).encode())+c.flush(); return base64.urlsafe_b64encode(d).decode().rstrip('=')
L=A.evaluate("()=>__net.letter()"); o=un(L); o['d']['sdp']=o['d']['sdp'].replace('192.0.2.2','10.255.255.1'); R=B.evaluate("t=>__net.reply(t)",pk(o)); t=time.time(); time.sleep(GAP); print('friend while waiting',B.evaluate("()=>[__LL.NET.state,__LL.NET.say,__pcs.at(-1).__log,__LL.S.toasts.map(t=>t.t)]")); A.evaluate("t=>__net.open(t)",R)
try:
    for pg in W: pg.wait_for_function('__LL.NET.on&&__LL.NET.f',polling=100,timeout=30000)
    print('JOINED after',round(time.time()-t))
except Exception: print('NOT JOINED')
print(B.evaluate("()=>[__LL.NET.state,__LL.NET.say,__pcs.at(-1).__log]")); print(A.evaluate("()=>[__LL.NET.state,__LL.NET.say,__pcs.at(-1).__log]")); b.close(); p.stop()
