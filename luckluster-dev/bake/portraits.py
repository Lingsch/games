# faces of everything that walks: art/faces.webp and js/faces.js
import sys, base64, json; sys.path.insert(0,'/home/claude/llbake')
from bk import Studio
from PIL import Image
A='/home/claude/games/luckluster/art/'
s=Studio(400,400)
s.b.ev("()=>{ fl.visible=false; scene.background=null; gl.setClearColor(0x14141b,1); hemi.intensity=1.7; sun.intensity=2.6; torch.intensity=22; }")
ids=[]; packs=sys.argv[1:] or ['r1','r2','r3','r4','r5','r6','fam','p','c','r7','r8','r9']
for k in packs:
    ids+=s.load(base64.b64encode(open(A+k+'.bin','rb').read()).decode())
ids=[i for i in ids if i not in('bones2','p_crow','p_cat','p_w1','p_w2','p_w3','p_w5','p_w6','p_w7','p_w0','p_w4')]
info=s.b.ev("""()=>Object.fromEntries(Object.entries(fig).map(([k,m])=>{ const P=m.mesh[0].P, b=[9e9,9e9,9e9,-9e9,-9e9,-9e9]; for(let i=0;i<P.length;i+=3) for(let a=0;a<3;a++){ b[a]=Math.min(b[a],P[i+a]); b[a+3]=Math.max(b[a+3],P[i+a]); } const hd=m.head>=0?[m.p0[m.head*3],m.p0[m.head*3+1],m.p0[m.head*3+2]]:null; return [k,{h:m.h,b,hd}]; }))""")
C=96; cols=16; rows=(len(ids)+cols-1)//cols; im=Image.new('RGB',(C*cols,C*rows))
for n,k in enumerate(ids):
    q=info[k]; h=q['h']; b=q['b']; w=max(b[3]-b[0],b[5]-b[2]); hd=q['hd']; person=hd and hd[1]>h*.55 and w<h*1.2
    WR=('wight','bogwight','ashwraith','lenswraith','bellringer','sealwraith')
    SM={'puffseed':.62,'moonjelly':.6,'lureeye':.6,'openeye':.6,'tallymark':.62,'openaccount':.7,'bellmother':.7}
    if k in SM: cy=(b[1]+b[4])/2; span=(b[4]-b[1])*1.25
    elif k=='firstcounter': cy=h*.62; span=h*.95
    elif k=='leviathan': cy=h*.80; span=h*.55
    elif k in ('reefeel','underworm','reefking'): cy=h*.55; span=h*2.6
    elif k in WR: person=0; cy=h*.66; span=h*.72
    elif person: cy=hd[1]+h*.03; span=h*.62
    elif hd and hd[1]>.1 and w>=h*.9: cy=max(h*.5,hd[1]*.75+h*.12); span=max(h,w*.62)*1.02
    else: cy=(b[1]+b[4])/2; span=max((b[4]-b[1])*1.12,w*.8)
    D=span/2/0.268; ry=.55; cz=(hd[2]*.45 if hd and not person else 0)
    s.shot([dict(id=k,x=0,z=0,ry=ry,st=dict(t=.6,mv=0))],'/tmp/_f.jpg',at=(0,cy+span*.18,D),to=(0,cy,0),w=192,h=192,fov=30); im.paste(Image.open('/tmp/_f.jpg').resize((C,C),Image.LANCZOS),((n%cols)*C,(n//cols)*C))
im.save(A+'faces.webp',quality=84,method=6); im.save('/tmp/faces.jpg',quality=88)
open('/home/claude/games/luckluster/js/faces.js','w').write("// Faces of everything that walks (art/faces.webp): 16 across, 96 pixels each.\nconst L = `"+' '.join(ids)+"`.split(' '), AT = Object.fromEntries(L.map((k, i) => [k, i])), ROWS = Math.ceil(L.length / 16);\nexport const face = (k, cls = '') => { const i = AT[k] ?? 0; return `<i class=\"fc ${cls}\" style=\"background-position:${(i % 16) / 15 * 100}% ${ROWS > 1 ? (i / 16 | 0) / (ROWS - 1) * 100 : 0}%\"></i>`; };\nexport const hasFace = k => k in AT;\n"); print(len(ids),im.size); s.close()
