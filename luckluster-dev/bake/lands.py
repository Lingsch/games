# a picture of each land for the map room: art/lands.webp (2 across, 480x270 each)
import sys; sys.path.insert(0,'/home/claude/llbake')
from play import Play
from PIL import Image
import os; OUT=os.environ.get('LLOUT','/home/claude/games/luckluster')
rs=sys.argv[1].split(',') if len(sys.argv)>1 else ['duhrmarrow','brannoch','glasmuir','vhalkenn','teskaroth','aurmouth']; W,H=1120,630
p=Play(W,H); p.ready(); ims=[]
for r in rs:
    print(r,p.start(r)); p.ev("(()=>{ document.getElementById('hud').style.display='none'; document.getElementById('vig').style.display='none'; __LL.RD.R.zoom=1.02; })()")
    p.ev("""([r])=>{ const {G,RD,S}=__LL; return import('./js/data.js').then(D=>{ const R=D.REGIONS[r], big=[...R.named], ks=[...new Set(R.mix.flat().map(x=>x[0]))]; G.foes.length=0; const L=[big[0],ks[0],ks[1],ks[3]||ks[2],ks[ks.length-1],ks[2]]; L.forEach((k,i)=>{ const a=[2.7,1.3,4.6,5.5,.5,3.6][i], d=[4.4,4.2,4.0,4.8,3.6,3.0][i]; const e=G.spawnTest(k,Math.sin(a)*d*1.25,Math.cos(a)*d*.85); e.aggro=0; e.face=a+Math.PI; }); G.P.inv=0; }); }""",[r])
    p.step(16,1/30,True,"for(const e of G.foes){ e.cd=9; e.aggro=0; }"); p.shot('/tmp/_l.png'.replace('png','jpg'),95); im=Image.open('/tmp/_l.jpg').resize((480,270),Image.LANCZOS); ims.append(im); print([e[:200] for e in p.errs()[0]][:2])
rows=(len(ims)+1)//2; out=Image.new('RGB',(960,270*rows))
for i,im in enumerate(ims): out.paste(im,((i%2)*480,(i//2)*270))
out.save(OUT+'/art/lands.webp',quality=82,method=6); out.save('/tmp/lands.jpg',quality=88); p.close()
