import sys; sys.argv=['x','/g62/luckluster/','brannoch']
src=open('/tmp/co.py').read().replace("viewport={'width':800,'height':480}","viewport={'width':390,'height':844} if i==0 else {'width':844,'height':390},has_touch=True,is_mobile=True")
exec(src)
SAFE="G.P.hp=Math.max(G.P.hp,40); G.P.mana=G.st.mana; window.__inp={mx:0,mz:0,aim:false,aimA:0,auto:true};"
# walk both to a pack, wake it, fight
A.evaluate("()=>{ const {G}=__LL; const r=G.map.rooms.find(r=>r.type==='pack'); G.P.x=r.cx; G.P.z=r.cz+3; }"); B.evaluate("()=>{ const {G}=__LL; const r=G.map.rooms.find(r=>r.type==='pack'); G.P.x=r.cx+2.4; G.P.z=r.cz+3.4; }")
pump(45,SAFE); paint('ph'); print(json.dumps(st(A))[:300]); print(json.dumps(st(B))[:300]); pump(30,SAFE); paint('ph2')
# the friend levels: the game keeps running for me, they are safe
B.evaluate("()=>{ const {S,G,UI}=__LL; S.run.picks.push(1); UI.levelUpModal(); }"); hp0=B.evaluate("()=>__LL.G.P.hp"); pump(40,SAFE); print('friend picking, hp',hp0,B.evaluate("()=>__LL.G.P.hp"),'foes move for host',A.evaluate("()=>__LL.G.t")); B.screenshot(path='/tmp/co_pick_1.jpg',type='jpeg')
B.evaluate("()=>document.querySelector('#modal [data-o]').click()"); pump(5,SAFE)
print(errs()); b.close(); p.stop()
