import sys; land=sys.argv[1] if len(sys.argv)>1 else 'glasmuir'; sys.argv=['x','/games/luckluster/',land]
src=open('/tmp/co.py').read().replace("viewport={'width':800,'height':480}","viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True")
src=src.replace("RD.tidy(i?{race:'varr',skin:1,cloth:3,hat:0}:{race:'human',hair:1,skin:1,hat:2})","RD.tidy(i?{v:3,race:'varr',skin:0,hair:1,eye:1,style:1,beard:0,cloth:2,robe:0,hat:1,cloak:1,staff:0}:{v:3,race:'human',skin:1,hair:2,eye:1,style:2,beard:0,cloth:1,robe:0,hat:2,cloak:0,staff:0})")
exec(src)
SAFE="G.P.hp=Math.max(G.P.hp,G.st.hp*.8); G.P.mana=Math.max(G.P.mana,G.st.mana*.6); G.P.inv=.01; G.P.fl=0; window.__inp={mx:0,mz:0,aim:false,aimA:0,auto:true};"
A.evaluate("()=>{ const {G}=__LL; const r=G.map.rooms.filter(r=>r.type==='pack').sort((a,b)=>(b.x1-b.x0)-(a.x1-a.x0))[0]; window.__c=[r.cx,r.cz]; G.P.x=r.cx-1.1; G.P.z=r.cz+1.0; }"); c=A.evaluate("()=>window.__c"); B.evaluate("c=>{ const {G}=__LL; G.P.x=c[0]+1.2; G.P.z=c[1]+1.5; }",c); pump(6,SAFE)
A.evaluate("""async([r])=>{ const {G}=__LL, D=await import('./js/data.js'), R=D.REGIONS[r], M=R.mix[2].map(x=>x[0]), L=[R.named[0],...M,...M,...M]; L.forEach((k,i)=>{ const a=i/L.length*6.283+.3,d=4.6+(i%3)*1.0; const e=G.spawnTest(k,1.3+Math.sin(a)*d*.75,-1.4+Math.cos(a)*d); e.aggro=1; e.rise=0; e.cd=.7+(i%4)*.3; }); }""",[land])
pump(16,SAFE)
A.evaluate("()=>{ __gm.defend(1); }"); B.evaluate("()=>{ __gm.defend(1); }")
pump(14,SAFE); 
for pg in W: pg.evaluate("()=>{ __LL.S.toasts.length=0; document.getElementById('toasts').innerHTML=''; __LL.UI.tickHud(); }")
paint('duo'); print(errs()); b.close(); p.stop()
