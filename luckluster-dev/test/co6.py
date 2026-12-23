# the co-op screens at phone size: gate card, the code, the letter way, waiting, playing together, the friend leaving
import sys; sys.argv=['x','/g62/luckluster/','duhrmarrow']
src=open('/tmp/co.py').read().replace("viewport={'width':800,'height':480}","viewport={'width':390,'height':844} if i==0 else {'width':844,'height':390},has_touch=True,is_mobile=True")
head,tail=src.split("if '--broker' in sys.argv:\n    A.evaluate",1); head=head.replace("BASE+('?broker=ws://127.0.0.1:9111/peerjs' if '--broker' in sys.argv else '')","BASE+'?broker=ws://127.0.0.1:9111/peerjs'")
exec(head)
def shot(pg,n): pg.evaluate("()=>{ const {UI,RD,G}=__LL; UI.tickToasts&&UI.tickToasts(); }"); pg.screenshot(path=f'/tmp/cp_{n}.jpg',type='jpeg',quality=88)
def frames(pg,n=6):
    for _ in range(n): pg.evaluate("()=>{ const q=window.__q.splice(0); window.__tt=(window.__tt||performance.now())+33; for(const f of q) f(window.__tt); }")
for pg in W: frames(pg)
shot(A,'gate'); print(A.evaluate("()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id+':'+b.textContent.trim().slice(0,24)).join(' | ')"))
A.evaluate("()=>document.getElementById('coOpen').click()"); frames(A); shot(A,'modal'); print(A.evaluate("()=>[...document.querySelectorAll('#modal button,#modal input,#modal textarea')].filter(b=>b.offsetParent).map(b=>(b.id||b.tagName)+':'+(b.textContent||b.placeholder||'').trim().slice(0,30)).join(' | ')"))
B.evaluate("()=>document.getElementById('coOpen').click()"); frames(B); shot(B,'modal_b')
print(errs()); b.close(); p.stop()
