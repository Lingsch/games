exec(open('/tmp/co.py').read())
for pg in W: pg.evaluate("async()=>{ window.__wd=await import('./js/world.js'); window.__st=await import('./js/state.js'); }")
SAFE="G.P.hp=G.st.hp; G.P.mana=G.st.mana;"
def both(js,arg=None): return [pg.evaluate(js,arg) for pg in W]
ok=lambda n,c: print(('PASS ' if c else 'FAIL ')+n)
# 1. a sealed room, opened by the guest walking in
i=B.evaluate("()=>{ const {G}=__LL; const i=G.map.rooms.findIndex(r=>r.type==='elite'||r.type==='trap'); const r=G.map.rooms[i]; G.P.x=r.cx+1; G.P.z=r.cz+1; return i; }"); pump(12,SAFE); s=[st(A),st(B)]; print(json.dumps(s[0]),json.dumps(s[1])); ok('sealed for both',s[0]['active'] and s[1]['active']); ok('host pulled in',abs(s[0]['P'][0]-s[1]['P'][0])<4)
pump(60,SAFE); s=[st(A),st(B)]; ok('same foes',s[0]['foes']==s[1]['foes']); print('foes',s[0]['foes'],s[1]['foes'])
# kill everything near, half by each
KILL="G.P.hp=G.st.hp; for(const e of G.foes) if(!e.dead&&!(e.rise>0)&&__gm.CO.within(e,G.active||{x0:-1,x1:-1,z0:-1,z1:-1})) __gm.CO.hit(e,e.max*.3,'flame',{});"
for _ in range(14): pump(25,KILL)
s=[st(A),st(B)]; ok('room opened for both',not s[0]['active'] and not s[1]['active']); c=both("()=>__LL.G.chests.length"); ok('each has a chest',c[0]>0 and c[1]>0); print('kills',[x['run'][3] for x in s],'purse',[x['run'][4] for x in s], 'drops',both("()=>__LL.G.drops.length"))
# 2. the guest takes the stair
B.evaluate("()=>{ const {G}=__LL; G.P.x=G.stair.x; G.P.z=G.stair.z; }"); pump(6,SAFE); B.evaluate("()=>__gm.descend()"); pump(20,SAFE); s=[st(A),st(B)]; ok('both on floor 2',s[0]['run'][1]==2 and s[1]['run'][1]==2 and s[0]['foes']==s[1]['foes']); print(json.dumps(s[0]),json.dumps(s[1]))
A.evaluate("()=>{ const {G}=__LL; G.P.x=G.stair.x; G.P.z=G.stair.z; }"); pump(6,SAFE); A.evaluate("()=>__gm.descend()"); pump(20,SAFE); s=[st(A),st(B)]; ok('both on floor 3',s[0]['run'][1]==3 and s[1]['run'][1]==3)
# 3. the boss
A.evaluate("()=>{ const {G}=__LL; const r=G.map.rooms.find(r=>r.type==='boss'); G.P.x=r.cx; G.P.z=r.cz+4; }"); pump(120,SAFE); s=[st(A),st(B)]; ok('boss for both',all(both("()=>!!(__LL.G.boss&&!__LL.G.boss.dead)"))); print(both("()=>[__LL.G.boss.type,Math.round(__LL.G.boss.hp),__LL.G.boss.act&&__LL.G.boss.act.k]"))
pump(60,SAFE); paint('boss')
for _ in range(16): pump(12,"G.P.hp=G.st.hp; if(G.boss&&!G.boss.dead) __gm.CO.hit(G.boss,G.boss.max*.06,'stone',{});")
pump(30,SAFE); ok('boss down for both',all(both("()=>!!(__LL.G.stair&&__LL.G.stair.home)"))); print('stair',both("()=>__LL.G.stair&&__LL.G.stair.next"),'active',[x['active'] for x in (st(A),st(B))])
# 4. the guest presses on
B.evaluate("()=>__gm.pressOn('glasmuir')"); time.sleep(.3)
for _ in range(60):
    pump(2,SAFE); s=[st(A),st(B)]
    if s[0]['run'] and s[1]['run'] and s[0]['run'][0]=='glasmuir' and s[1]['run'][0]=='glasmuir' and s[1]['foes']>0: break
    time.sleep(.25)
pump(20,SAFE); s=[st(A),st(B)]; ok('both in glasmuir',s[0]['run'][0]=='glasmuir' and s[1]['run'][0]=='glasmuir' and s[0]['run'][2]==s[1]['run'][2] and s[0]['foes']==s[1]['foes']); print(json.dumps(s[0]),json.dumps(s[1]))
# 5. the guest dies
B.evaluate("()=>{ const {G}=__LL; G.P.inv=0; G.P.ward=null; __gm.CO.hurt(9999,'the test',null); }"); pump(10); time.sleep(1.4); pump(10,SAFE); s=[st(A),st(B)]; ok('host goes on alone',s[0]['on2'] and not s[0]['on'] and s[0]['f'] is None); print(json.dumps(s[0]),json.dumps(s[1])); pump(60,SAFE)
print(errs()); b.close(); p.stop()
