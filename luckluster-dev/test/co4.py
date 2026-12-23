exec(open('/tmp/co.py').read())
SAFE="G.P.hp=G.st.hp; G.P.mana=G.st.mana; if(window.__inp) window.__inp.auto=true; else window.__inp={mx:0,mz:0,aim:false,aimA:0,auto:true};"
ok=lambda n,c: print(('PASS ' if c else 'FAIL ')+n)
for _ in range(6): pump(100,SAFE); s=[st(A),st(B)]; print(s[0]['foes'],s[1]['foes'],s[0]['run'][3],s[1]['run'][3],[pg.evaluate('()=>__LL.S.run.wave') for pg in W])
paint('horde'); ok('waves match',A.evaluate('()=>__LL.S.run.wave')==B.evaluate('()=>__LL.S.run.wave'))
A.evaluate("()=>{ const {G}=__LL; G.P.inv=0; G.P.ward=null; __gm.CO.hurt(9999,'the test',null); }"); pump(5); time.sleep(1.4); pump(5,SAFE); w0=B.evaluate('()=>__LL.S.run.wave'); 
for _ in range(5): pump(100,SAFE)
s=st(B); print(json.dumps(s),B.evaluate('()=>__LL.S.run.wave')); ok('guest carries the horde on',s['on2'] and B.evaluate('()=>__LL.S.run.wave')>w0); print(errs()); b.close(); p.stop()
