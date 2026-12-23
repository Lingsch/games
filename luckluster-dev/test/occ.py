# phone-size looks from the south edge of rooms: what stands between you and the camera?
import sys; sys.path.insert(0,'/home/claude/llbake')
from play import Play
from PIL import Image
out=sys.argv[1]; regs=sys.argv[2].split(','); p=Play(390,760,True,1); p.ready(); rows=[]
for r in regs:
    p.start(r,floor=2,level=8); ims=[]
    p.ev("()=>{ document.getElementById('hud').style.display='none'; }")
    for k in range(4):
        p.ev("([k])=>{ const {G}=__LL; const R=G.map.rooms.filter(q=>q.type!=='start'); const q=R[k%R.length]; let x=q.cx,z=q.z1-2; while(G.map.cells[(z|0)*G.map.W+(x|0)]!==1&&z>q.z0) z-=1; G.P.x=x; G.P.z=z; G.active=null; G.foes.forEach(e=>{ e.aggro=0; }); }",[k])
        p.step(3,1/30,True,"G.P.inv=9; G.P.hp=G.st.hp; G.active=null;"); p.shot('/tmp/_o.jpg',85); ims.append(Image.open('/tmp/_o.jpg').convert('RGB').copy())
    S=Image.new('RGB',(390*4,760)); [S.paste(im,(390*i,0)) for i,im in enumerate(ims)]; rows.append(S)
W,H=rows[0].size; S=Image.new('RGB',(W,H*len(rows))); [S.paste(im,(0,H*i)) for i,im in enumerate(rows)]; S.save(out,quality=84); print(p.errs()[0][:3]); p.close()
