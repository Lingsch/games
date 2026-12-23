# gridview.py : heads on the shared corners, as pictures
import sys;sys.path.insert(0,'/home/claude/hd/people')
from parts import *
from look import shot,sheet
from wire import wire
def gridhead(P,l={},skin=(.93,.72,.58),hair=(.35,.20,.12),eye=(.30,.46,.62),iris=.62,pupil=.30):
    S=make(**P);out=[];M=np.array([-1,1,1],np.float32)
    for v,n,c,f,r,x in headparts(S,l):
        k=np.array(skin if r=='skin' else hair if r=='hair' else (1,1,1),np.float32);out.append((v,n,(c*k).astype(np.float32),f));out.append((v*M,n*M,(c*k).astype(np.float32),f[:,::-1]))
    for V,N,C,F in colour(eyes(S,iris=iris,pupil=pupil),skin,hair,eye): out.append((V,N,C,F))
    return S,out
def views(P,l={},yaws=(0,.6,1.57),W=330,H=400,ctr=(0,.42,.03),size=1.5,w=False,**k):
    S,o=gridhead(P,l,**k);ims=[shot(o,y,.02,W,H,ctr=ctr,size=size,eye=4) for y in yaws]
    if w:
        v,n,c,f,*_=headparts(S,l)[0];m=v*np.array([-1,1,1]);ims.append(wire(np.concatenate([v,m]),np.concatenate([f,f[:,::-1]+len(v)]),.5,W,H,ctr=ctr,size=size))
    return ims
