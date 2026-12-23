# the Old Lands' scenery packs, and a sheet of each: stills2.py [s7 s8 s9]
import sys,re,base64; sys.path.insert(0,'/home/claude/llbake')
from bk import *
from PIL import Image, ImageDraw
s=open('/home/claude/llbake/st2.js').read(); al=list(dict.fromkeys(re.findall(r'ST\.([a-z0-9_]+) =',s))); pre={'s7':'o_','s8':'c_','s9':'n_'}
for k in (sys.argv[1:] or pre):
    ids=[i for i in al if i.startswith(pre[k])]; print('==',k,len(ids)); b=bake(['st2'],ids,f'/home/claude/games/luckluster/art/{k}.bin',fn='bakeStills')
    S=Studio(1600,900); info=S.loads(b); cols=8; cw=220; rows=-(-len(ids)//cols); im=Image.new('RGB',(cw*cols,cw*rows)); d=ImageDraw.Draw(im)
    for n,i in enumerate(ids):
        h,r=info[i]; q=max(h,r*1.6,.6); D=q*2.3+.8; S.shot([dict(id=i,x=0,z=0,ry=.4)],'/tmp/_s.jpg',at=(0,q*.9+D*.2,D),to=(0,h*.45,0),w=cw,h=cw,fov=32); im.paste(Image.open('/tmp/_s.jpg'),((n%cols)*cw,(n//cols)*cw)); d.text(((n%cols)*cw+4,(n//cols)*cw+3),f'{i} {h}',fill=(255,230,150))
    im.save(f'/tmp/st_{k}.jpg',quality=88); S.close()
