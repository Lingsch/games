import sys,base64; sys.path.insert(0,'/home/claude/llbake')
from looks import looks
from pw import B
b=B(); b.go('/llbake/bake.html?r=tw1','window.allReady===true'); n=b.ev('allN'); print(b.ev('__errs')); b.close()
d=looks(['tw1'],n,path='/tmp/tw.jpg',cols=11,cw=175,ch=170,ry=.25); open('/home/claude/games/luckluster/art/t.bin','wb').write(base64.b64decode(d))
