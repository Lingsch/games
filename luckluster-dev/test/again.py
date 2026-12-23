exec(open('/tmp/co.py').read().replace("'/g62/luckluster/'","'/games/luckluster/'"))
SAFE="G.P.hp=G.st.hp; G.P.mana=G.st.mana;"
ok=lambda n,c: print(('PASS ' if c else 'FAIL ')+n,flush=True)
info=lambda pg: pg.evaluate("()=>{ const {S,G,NET,UI}=__LL,H=__gm.HK,b=document.getElementById('gGo'); return {on:NET.on,hk:H.on,out:NET.f&&NET.f.out,scr:UI.view.screen,run:S.run&&[S.run.region,S.run.floor,S.run.seed],foes:G.foes.length,gold:S.meta.gold,go:b&&b.textContent,dis:b&&b.disabled,veil:!!document.getElementById('veil'),t:S.toasts.map(t=>t.t).slice(-2)}; }")
def show(tag=''): print('  ',tag,'A',json.dumps(info(A))); print('  ',tag,'B',json.dumps(info(B)))
def die(pg,other=None):
    pg.evaluate("()=>{ const {G}=__LL; G.P.inv=0; G.P.ward=null; __gm.CO.hurt(9999,'the test',null); }")
    for _ in range(60):
        time.sleep(.05)
        if other: other.evaluate("()=>{ const {G}=__LL; if(G.on){ G.P.hp=G.st.hp; __gm.update(1/30,{mx:0,mz:0,aim:false,aimA:0,auto:false}); G.events.length=0; } }")
        if pg.evaluate("()=>{ const {G,UI}=__LL, h=G.events.find(e=>e.type==='home'); if(!h) return false; G.events.length=0; G.pause=0; UI.view.screen='return'; UI.returnModal(h.sum); return true; }"): return
    print('no home event')
def settle(pg): pg.evaluate("()=>{ const b=document.getElementById('rOk')||document.getElementById('rDebt'); b.click(); }"); time.sleep(.3)
def out(T=30000):
    for pg in W: pg.wait_for_function("__LL.UI.view.screen==='run'&&__LL.G.on&&__gm.HK.on",polling=100,timeout=T)
gate=lambda pg: pg.evaluate("()=>{ const {UI}=__LL; UI.view.reg='duhrmarrow'; UI.showGuild('gate'); }")
die(B,A); time.sleep(.3); a,bb=info(A),info(B); ok('in touch after a death',a['on'] and bb['on'] and not a['hk'] and not bb['hk'] and bb['out']==1 and a['out']==0)
settle(B); gate(B); bb=info(B); ok('B is told A is still out',bb['dis'] and 'Waiting' in bb['go']); pump(20,SAFE); ok('A plays on alone',info(A)['scr']=='run')
die(A,None); time.sleep(.3); a,bb=info(A),info(B); ok('B hears A is back',bb['out']==0 and any('back at the gate' in t for t in bb['t']))
settle(A); gate(A); a=info(A); ok('A may choose again',a['dis'] is False); show('home again')
g0=a['gold']; A.evaluate("()=>document.getElementById('gGo').click()"); out(); pump(20,SAFE); a,bb=info(A),info(B); ok('second trip together',a['run'][2]==bb['run'][2] and a['foes']==bb['foes']); print('  ',a['run'],a['foes'],bb['foes'])
A.evaluate("()=>{ const {G}=__LL; const r=G.map.rooms.find(r=>r.type==='pack'); G.P.x=r.cx; G.P.z=r.cz+3; }"); pump(90,SAFE+"window.__inp={mx:0,mz:0,aim:false,aimA:0,auto:true};"); s=[st(A),st(B)]; ok('still in step after a fight',s[0]['foes']==s[1]['foes'] and s[0]['run'][3]==s[1]['run'][3]); print('  kills',s[0]['run'][3],s[1]['run'][3])
# ask while the friend is still settling up; think better of it
die(B,A); die(A,None); settle(A)
A.evaluate("()=>{ __LL.S.meta.cleared.duhrmarrow=1; __LL.UI.view.reg='brannoch'; __LL.UI.showGuild('gate'); }"); g0=info(A)['gold']; A.evaluate("()=>{ __LL.S.toasts.length=0; document.getElementById('gGo').click(); }"); time.sleep(1); a=info(A); ok('a busy friend is waited for, and the fare comes back',a['on'] and a['gold']==g0 and not a['veil'] and any('settling up' in t for t in a['t'])); print('  ',a['gold'],g0,a['t'])
settle(B); gate(B); A.evaluate("()=>{ __LL.UI.view.reg='brannoch'; __LL.UI.showGuild('gate'); __LL.S.toasts.length=0; document.getElementById('gGo').click(); document.getElementById('vStop').click(); }"); time.sleep(1.5); a,bb=info(A),info(B); ok('thinking better of it',a['on'] and bb['on'] and a['gold']==g0 and not a['veil'] and not bb['veil'] and a['scr']=='guild' and bb['scr']=='guild'); show()
A.evaluate("()=>{ document.getElementById('gGo').click(); }"); out(); pump(20,SAFE); a,bb=info(A),info(B); ok('and going after all',a['run'][0]=='brannoch' and a['run'][2]==bb['run'][2] and a['gold']==g0-(50)); print('  ',a['run'],a['gold'],g0)
# a line that goes dead
t0=time.time(); said=None
while time.time()-t0<22:
    B.evaluate("(js)=>{ const {S,G}=__LL; new Function('G','S',js)(G,S); __gm.update(1/30,{mx:0,mz:0,aim:false,aimA:0,auto:false}); G.events.length=0; }",SAFE); time.sleep(.1); i=info(B)
    if said is None and any('gone quiet' in t for t in i['t']): said=round(time.time()-t0,1)
    if not i['hk']: break
print('  quiet after',said,'parted after',round(time.time()-t0,1)); ok('a dead line is noticed and then let go',said is not None and not info(B)['hk'] and info(B)['scr']=='run')
A.evaluate("()=>{ if(__LL.G.on){ __LL.UI.pauseModal(); document.getElementById('pQuit').click(); } }"); time.sleep(.5); A.evaluate("()=>{ const {S}=__LL; S.run=null; }")
L=A.evaluate("()=>{ __LL.UI.showGuild('gate'); return __net.letter(); }"); die(B,None); settle(B); gate(B); R=B.evaluate("t=>__net.reply(t)",L); A.evaluate("t=>__net.open(t)",R)
for pg in W: pg.wait_for_function('__LL.NET.on&&__LL.NET.f',polling=100,timeout=15000)
gate(A); A.evaluate("()=>document.getElementById('gGo').click()"); out(); pump(10,SAFE); print('  fourth trip',info(A)['run'],info(B)['run'])
# quit to the title
A.evaluate("()=>{ __LL.UI.pauseModal(); document.getElementById('pQuit').click(); }"); time.sleep(.6); pump(20,SAFE); a,bb=info(A),info(B); ok('quitting to the title parts the pair',not a['on'] and not bb['on'] and not bb['hk'] and bb['scr']=='run' and a['scr']=='title')
m0=B.evaluate("()=>__LL.G.foes.filter(e=>!e.dead).map(e=>e.x)"); B.evaluate("()=>{ const {G}=__LL; const r=G.map.rooms.find((r,i)=>r.type==='pack'&&G.foes.some(e=>!e.dead&&e.room===r.i)); if(r){ G.P.x=r.cx; G.P.z=r.cz; } }"); pump(40,SAFE); m1=B.evaluate("()=>__LL.G.foes.filter(e=>!e.dead).map(e=>e.x)"); ok('foes still move for the one left',sum(abs(x-y)>.05 for x,y in zip(m0,m1))>0)
print(errs()); b.close(); p.stop()
