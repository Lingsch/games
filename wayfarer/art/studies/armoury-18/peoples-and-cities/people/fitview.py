# fitview.py : suits on the new body, in pictures
import sys,json;sys.path.insert(0,'/home/claude/hd/people')
from mannequin import *
from look import shot,sheet
TINT=[(.55,.30,.24),(.30,.36,.50),(.85,.68,.30),(.3,.8,.9)]
def load(dirn,id):
    h=json.load(open(f'{dirn}/{id}.json'));b=open(f'{dirn}/{id}.raw','rb').read();nv,ni=h['nv'],h['ni'];o=0
    def tk(t,n):
        nonlocal o
        a=np.frombuffer(b,t,n,o);o+=a.nbytes;return a
    P=tk('<f4',nv*3).reshape(nv,3).copy();O=tk('<f4',nv*3).reshape(nv,3).copy();D=tk('<f4',nv).copy();N=tk('i1',nv*3).reshape(nv,3)/127.;C=tk('u1',nv*3).reshape(nv,3)/255.;z=tk('u1',nv);g=tk('u1',nv*5).reshape(nv,5);ix=tk('<u2',ni).reshape(-1,3).astype(np.int32);h.update(O=O,D=D,P=P,N=N.astype(np.float32),C=C.astype(np.float32),z=z,g=g,F=ix);return h
def tinted(s,T=TINT):
    C=s['C'].copy()
    for i in range(4): m=s['z']==i;C[m]=np.clip(C[m]*2*np.array(T[i]),0,1.2)
    return C.astype(np.float32)
_b=None
def newbody(kw=dict(sex=.35)):
    global _b
    if _b is None:
        T=body(**{**kw,'chunk':CH});V,F=T.mesh((-.27,0,-.19),(.27,1.56,.24),.010);sk=np.array((.90,.68,.52),np.float32);out=[(V*BS,T.normals(V),np.ones((len(V),3),np.float32)*sk,F)]
        for sd in (1,-1):
            Q=hand(0);v,f=Q.mesh((-.05,-.22,-.06),(.06,.058,.085),.0048);m=Q.normals(v);M=np.array([sd,1,1],np.float32);out.append(((v*HS+np.array(T.J['handL'],np.float32)*BS)*M,m*M,np.ones((len(v),3),np.float32)*sk,f if sd>0 else f[:,::-1]))
        import gridview as gv;S,h=gv.gridhead({},{},skin=(.90,.68,.52));off=np.array([0,T.J['head'][1]*BS+.006,.016],np.float32);out+=[(V*HU+off,N,C,F) for V,N,C,F in h];_b=out
    return _b
def pic(ids,dirn='/home/claude/hd/people/fit/t',body_=True,yaws=(.0,.9,math.pi*.92),W=330,H=560,hide=None,ctr=(0,.86,0),size=1.86):
    o=[]
    if body_: o+=newbody()
    for i in ids: s=load(dirn,i);o.append((s['P'],s['N'],tinted(s),s['F']))
    return [shot(o,y,.04,W,H,ctr=ctr,size=size,eye=8) for y in yaws]
if __name__=='__main__':
    sets=[a.split('+') for a in sys.argv[2:]];ims=[]
    for s in sets: ims+=pic(s)
    print(sheet(ims,6,sys.argv[1]))
