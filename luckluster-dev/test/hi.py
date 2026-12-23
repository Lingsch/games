# the first introductions go missing, on one side, the other, or both: they still end up knowing each other
exec(open('/tmp/co.py').read().split("if '--broker' in sys.argv:\n    A.evaluate",1)[0])
ok=lambda n,c: print(('PASS ' if c else 'FAIL ')+n,flush=True)
for a,b2 in ((0,0),(1,0),(0,1),(2,2),(3,1)):
    for pg,n in ((A,a),(B,b2)): pg.evaluate("(n)=>{ const P=RTCDataChannel.prototype; window.__send=window.__send||P.send; window.__lost=n; P.send=function(d){ if(window.__lost>0&&String(d).includes('\"hi\"')){ window.__lost--; return; } return window.__send.call(this,d); }; }",n)
    t=time.time(); L=A.evaluate("()=>__net.letter()"); R=B.evaluate("t=>__net.reply(t)",L); A.evaluate("t=>__net.open(t)",R)
    try:
        for pg in W: pg.wait_for_function('__LL.NET.on&&__LL.NET.f',polling=50,timeout=12000)
        ok(f'lost {a} and {b2}',True); print('   after',round(time.time()-t,1),[pg.evaluate('()=>__LL.NET.f.name') for pg in W])
    except Exception: ok(f'lost {a} and {b2}',False); print([pg.evaluate('()=>[__LL.NET.state,__LL.NET.on,!!__LL.NET.f]') for pg in W])
    for pg in W: pg.evaluate("()=>__net.bye()")
    time.sleep(.6)
print(errs()); b.close(); p.stop()
