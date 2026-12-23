# whole.py: head, hair, body and hands put together; H is how high the head is
import sys;sys.path.insert(0,'/home/claude/hd/people')
from hair import *;from body import *;from look import *
HU=.243
def person(P,look,h=.0072):
    S=make(**P);pr=skin(S,h,**look.get('paint',{}))+ears(S,look.get('ear',1.),look.get('point',0))+eyes(S,iris=look.get('iris',.60))+lids(S,look.get('lash',.2),look.get('low',.5))+brows(S,**look.get('brow',{}))
    for f,k in look.get('style',()): pr+=f(S,**k)
    return S,pr
def dressed(P,look,B={},grip=(0,0),H=HU,bh=.010):
    S,pr=person(P,look);T=body(**B);J=T.J;up=J['head'][1]+.012;off=np.array([0,up,.020],np.float32);out=[]
    for V,N,C,F,z,j in pr: out.append((V*H+off,N,C,F,z,j))
    V,N,F=bodymesh(T,bh);C=np.ones((len(V),3),np.float32);out.append((V,N,C,F,'skin','body'))
    for sd,g in ((1,grip[0]),(-1,grip[1])):
        Q=hand(g,fem=B.get('sex',0));v,f=Q.mesh((-.05,-.22,-.06),(.06,.075,.085),.0042);n=Q.normals(v);M=np.array([sd,1,1],np.float32);out.append(((v+np.array(J['handL'],np.float32))*M,n*M,np.ones((len(v),3),np.float32)*np.array([1.0,.97,.96],np.float32),f if sd>0 else f[:,::-1],'skin','hand'))
    return S,T,out
