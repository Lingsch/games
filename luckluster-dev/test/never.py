# thinking better of it at every possible moment, from either side: nobody is left out there, and the gold is right
exec(open('/tmp/co.py').read())
ok=lambda n,c: print(('PASS ' if c else 'FAIL ')+n,flush=True)
info=lambda pg: pg.evaluate("()=>{ const {S,G,NET,UI}=__LL,H=__gm.HK; return [NET.on,H.on,UI.view.screen,!!S.run,S.meta.gold,!!document.getElementById('veil'),NET.go?1:0]; }")
def home(pg): pg.evaluate("()=>{ const {S,G,UI}=__LL; if(G.on){ __gm.HK.end('recall'); G.on=false; S.run=null; } UI.closeModal(); UI.view.reg='brannoch'; UI.showGuild('gate'); S.toasts.length=0; }")
for pg in W: home(pg)
time.sleep(.5); bad=0; res={}
for who in (0,1):
    for ms in (0,1,2,4,8,15,30,60):
        g0=[info(pg)[4] for pg in W]
        W[who].evaluate("(ms)=>{ window.__o=new MutationObserver(()=>{ const b=document.getElementById('vStop'); if(b&&!b.__s){ b.__s=1; if(ms===0) b.click(); else setTimeout(()=>{ if(document.getElementById('vStop')) b.click(); },ms); } }); window.__o.observe(document.body,{childList:true,subtree:true}); }",ms)
        A.evaluate("()=>document.getElementById('gGo').click()"); time.sleep(1.2); W[who].evaluate("()=>window.__o.disconnect()"); a,bb=info(A),info(B)
        both_out=a[1] and bb[1]; both_home=a[2]=='guild' and bb[2]=='guild' and not a[3] and not bb[3] and not a[5] and not bb[5]
        fair=(a[4]==g0[0]-50 if both_out else a[4]==g0[0]) and bb[4]==g0[1]; good=a[0] and bb[0] and (both_out or both_home) and fair; bad+=not good; res[(who,ms)]='out' if both_out else 'home' if both_home else 'SPLIT'
        if not good: print('  who',who,'ms',ms,a,bb,g0)
        for pg in W: home(pg)
        time.sleep(.4)
print(res); ok('never mind, sixteen ways',bad==0); print(errs()); b.close(); p.stop()
