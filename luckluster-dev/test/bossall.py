import sys; sys.path.insert(0,'/home/claude/llbake')
from play import Play
from PIL import Image
out=sys.argv[1]; low=len(sys.argv)>2 and sys.argv[2]=='low'
B={'duhrmarrow':3,'brannoch':4,'glasmuir':5,'vhalkenn':6,'teskaroth':7,'aurmouth':8}; p=Play(520,760,True,1); p.ready(); rows=[]
if low: p.ev("()=>{ __LL.S.settings.quality='low'; __LL.RD.setQuality('low'); }")
for r,f in B.items():
    p.start(r,floor=f,level=12); p.ev("()=>{ document.getElementById('hud').style.display='none'; const {G}=__LL; const q=G.map.rooms.find(q=>q.type==='boss'); G.P.x=q.cx; G.P.z=q.cz+5; }")
    ims=[]
    for n in (75,40,45):
        p.step(n,1/30,True,"G.P.hp=G.st.hp; G.P.mana=G.st.mana; G.P.inv=9;"); p.shot('/tmp/_o.jpg',85); ims.append(Image.open('/tmp/_o.jpg').convert('RGB').copy())
    print(r,p.ev("()=>{ const b=__LL.G.boss; return b?[b.type,Math.round(b.hp),b.act&&b.act.k,+b.x.toFixed(1),+b.z.toFixed(1)]:null; }"),[e[:200] for e in p.errs()[0]][:2]); S=Image.new('RGB',(520*3,760)); [S.paste(im,(520*i,0)) for i,im in enumerate(ims)]; rows.append(S.resize((1170,570)))
S=Image.new('RGB',(2340,570*3)); [S.paste(im,((i%2)*1170,(i//2)*570)) for i,im in enumerate(rows)]; S.save(out,quality=85); p.close()
