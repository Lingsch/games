# bake a set of recipes and draw a line-up: look.py file ids... -> /tmp/look.jpg
import sys; sys.path.insert(0,'/home/claude/llbake')
from bk import *
from PIL import Image, ImageDraw
def look(files, ids, path='/tmp/look.jpg', cols=6, cw=330, ch=360, st=None, ry=.6, zoom=1.0, lod=0, extra=None):
    b=bake(files,ids); s=Studio(1600,900); s.load(b,lod); info=s.b.ev('()=>Object.fromEntries(Object.entries(fig).map(([k,m])=>[k,m.h]))')
    sts=st or [dict(t=.5)]; n=len(ids)*len(sts); rows=(n+cols-1)//cols; im=Image.new('RGB',(cw*cols,ch*rows)); d=ImageDraw.Draw(im); i=0
    for k in ids:
        for q in sts:
            h=max(info[k],.55); D=(3.1*h+1.4)/zoom
            s.shot([dict(id=k,x=0,z=0,ry=ry,st=dict(q))],'/tmp/_c.jpg',at=(0,h*.75+D*.22,D),to=(0,h*.48,0),w=cw,h=ch,fov=32)
            im.paste(Image.open('/tmp/_c.jpg'),((i%cols)*cw,(i//cols)*ch)); d.text(((i%cols)*cw+6,(i//cols)*ch+4),f'{k} {info[k]:.2f}m',fill=(255,230,150)); i+=1
    im.save(path,quality=90); s.close(); return b
if __name__=='__main__':
    look(sys.argv[1].split(','),sys.argv[2].split(','),cols=int(sys.argv[3]) if len(sys.argv)>3 else 6)
