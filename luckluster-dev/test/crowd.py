# a crowd of each land's creatures at phone size, close to the wizard
import sys; sys.path.insert(0,'/home/claude/llbake')
from play import Play
from PIL import Image
out=sys.argv[1]; regs=sys.argv[2].split(','); p=Play(520,760,True,1,path=(sys.argv[3] if len(sys.argv)>3 else None)); p.ready(); ims=[]
for r in regs:
    p.start(r,floor=2,level=8); p.ev("()=>{ document.getElementById('hud').style.display='none'; }")
    p.ev("""([r])=>{ const {G,RD,S}=__LL; return import('./js/data.js').then(D=>{ const R=D.REGIONS[r], ks=[...new Set(R.mix.flat().map(x=>x[0]))]; const rm=G.map.rooms.find(q=>q.type==='pack')||G.map.rooms[1]; G.P.x=rm.cx; G.P.z=rm.cz+2; G.foes.length=0; const L=[R.named[0],...ks,...ks,R.spawner]; L.forEach((k,i)=>{ const a=i/L.length*6.283+.3, d=3.2+(i%3)*1.3; const e=G.spawnTest(k,Math.sin(a)*d*1.1,-1+Math.cos(a)*d*1.0); e.aggro=0; e.face=a+Math.PI; e.rise=0; }); G.P.inv=0; }); }""",[r])
    p.step(8,1/30,True,"for(const e of G.foes){ e.cd=9; e.aggro=0; }"); p.shot('/tmp/_o.jpg',88); ims.append(Image.open('/tmp/_o.jpg').convert('RGB').copy())
W=520; S=Image.new('RGB',(W*len(ims),760)); [S.paste(im,(W*i,0)) for i,im in enumerate(ims)]; S.save(out,quality=86); print(p.errs()[0][:3]); p.close()
