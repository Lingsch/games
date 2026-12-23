import sys; sys.path.insert(0,'/home/claude/llbake')
from bk import *
from PIL import Image, ImageDraw
def looks(files, ids, path='/tmp/looks.jpg', cols=12, cw=165, ch=180, ry=.5):
    b=bake(files,ids,fn='bakeStills'); s=Studio(1600,900); info=s.loads(b); rows=(len(ids)+cols-1)//cols; im=Image.new('RGB',(cw*cols,ch*rows)); d=ImageDraw.Draw(im)
    for i,k in enumerate(ids):
        h,r=info[k]; q=max(h,r*1.3,.4); D=2.7*q+.8
        s.shot([dict(id=k,ry=ry)],'/tmp/_c.jpg',at=(0,q*.75+D*.25,D),to=(0,h*.45,0),w=cw,h=ch,fov=34); im.paste(Image.open('/tmp/_c.jpg'),((i%cols)*cw,(i//cols)*ch)); d.text(((i%cols)*cw+3,(i//cols)*ch+2),f'{k} {h}m',fill=(255,230,150))
    im.save(path,quality=88); s.close(); return b
if __name__=='__main__': looks(sys.argv[1].split(','),sys.argv[2].split(','),cols=int(sys.argv[3]) if len(sys.argv)>3 else 12, cw=int(sys.argv[4]) if len(sys.argv)>4 else 165, ch=int(sys.argv[5]) if len(sys.argv)>5 else 180)
