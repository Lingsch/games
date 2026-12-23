# export.py: everything the game needs for its people, in one file: art/people/folk.bin (and folk-paint.webp)
import sys,os,json,struct,gzip;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bodyparts import *
import hair as HR, facepaint as FP
exec(open(os.path.dirname(os.path.abspath(__file__))+'/three.py').read())
blob=bytearray();H={'v':1}
def put(a,t):
    a=np.ascontiguousarray(np.asarray(a).astype(t))
    while len(blob)%4: blob.append(0)
    o=len(blob);blob.extend(a.tobytes());return [o,int(a.size),{'uint8':'u1','int8':'i1','uint16':'u2','int16':'i2','uint32':'u4','float32':'f4'}[a.dtype.name]]
PS=1.6/32767;HU=.243
pos=lambda V:put(np.clip(np.round(np.asarray(V)/PS),-32767,32767),np.int16);nor=lambda N:put(np.clip(np.round(np.asarray(N)*127),-127,127),np.int8);col=lambda C:put(np.clip(np.round(np.asarray(C)*196),0,255),np.uint8);frac=lambda w:put(np.clip(np.round(np.asarray(w)*255),0,255),np.uint8)
# ---------- heads ----------
def joinparts(P):
    V=[];N=[];C=[];F=[];o=0
    for v,n,c,f,*_ in P: V.append(v);N.append(n);C.append(c);F.append(np.asarray(f)+o);o+=len(v)
    return np.concatenate(V),np.concatenate(N),np.concatenate(C),np.concatenate(F)
base=headparts(S0,{});V,N,C,F=joinparts(base);n=len(V);wj,wl,wn=weights();j1=np.zeros((n,2),int);w1=np.zeros((n,2));role=np.zeros(n,int);o=0
for k,(v,nn,c,f,r,x) in enumerate(base):
    s=slice(o,o+len(v));role[s]={'skin':0,'hair':1,'dark':2}[r]
    if k==0: j1[s,0]=np.where(wn>.004,1,2);w1[s,0]=np.where(wn>.004,wn,wj);j1[s,1]=3;w1[s,1]=np.where(wn>.004,0,wl)
    elif x: j1[s,0]=JN.index(x[0]);w1[s,0]=x[1]
    o+=len(v)
uv=np.zeros((n,2));q=FP.uvof(BV);q[:,0]=np.clip(q[:,0],.004,.996);uv[:len(BV)]=q
H['head']=dict(n=n,face=len(BV),tri=put(F,np.uint16),shade=col(C),role=put(role,np.uint8),uv=put(np.round(uv*65535),np.uint16),j=put(j1,np.uint8),w=frac(w1),joints=JN)
def onehead(name,P,l,**k):
    S=make(**P);v,nn,_,_=joinparts(headparts(S,l));assert len(v)==n;return dict(name=name,pos=pos(v),nor=nor(nn),marks=[round(float(x),5) for x in marks(S)],**k)
LIB=[('man',{},{},{}),('woman',dict(w=.98,cheekw=.97,jaww=.86,jawy=.008,lift=.022,chin=.88,chinw=.78,brow=.45,browy=.004,nl=.95,nw=.86,nz=.82,nb=.85,tip=.7,eyer=.079,eyey=.476,open=1.02,tilt=.05,mw=1.02,lip=1.05,smile=.6,neck=.82,cheek=.7,fat=.08),dict(lash=.9,brow=dict(thick=.72,arch=.15)),{})]+[(k,THREE[k][0],THREE[k][1],{}) for k in THREE]
H['heads']=[onehead(a,b,c,**d) for a,b,c,d in LIB]
# ---------- the eye: a cap of a ball with the iris cut in rings ----------
v,f,z=eyeball(1.,.61,.27,20);H['eye']=dict(pos=pos(v),zone=put(z,np.uint8),tri=put(f,np.uint16))
c=np.zeros(3);az,el=.20,.24;Q=np.array([onball(c,1.012,np.array([az]),np.array([el]))[0]]+[onball(c,1.010,np.array([az+.115*math.sin(t)]),np.array([el+.13*math.cos(t)]))[0] for t in np.linspace(0,2*math.pi,8)[:-1]]);H['spark']=dict(pos=pos(Q),tri=put([(0,1+(j+1)%7,1+j) for j in range(7)],np.uint16))
# ---------- bodies ----------
nm,A,Bj,Wb=bodyweights();v0,n0=bodycarry(TB0);H['body']=dict(n=len(DV),tri=put(DF,np.uint16),shade=col(bodyshade(TB0,v0,n0)),j=put(np.stack([A,Bj],-1),np.uint8),w=frac(Wb),joints=nm)
def onebody(name,**kw):
    T=body(**kw);v,nn=bodycarry(T);return dict(name=name,pos=pos(v),nor=nor(nn),at={k:[round(float(x),4) for x in T.J[k]] for k in nm})
H['bodies']=[onebody('man'),onebody('woman',sex=1.),onebody('manfat',fat=1.),onebody('womanfat',sex=1.,fat=1.),onebody('manthin',thin=1.,sh=.96),onebody('womanthin',sex=1.,thin=1.,sh=.97),onebody('manbig',mass=1.,sh=1.03),onebody('womanbig',sex=1.,mass=1.,sh=1.04)]
# ---------- hands ----------
H['hands']=[]
for g in (0,1): v,nn,c,f,w=handpart(g);H['hands'].append(dict(pos=pos(v),nor=nor(nn),shade=col(c),tri=put(f,np.uint16),w=frac(w)))
# ---------- hair ----------
full=np.concatenate([BV,BV*np.array([-1,1,1],np.float32)])
from scipy.spatial import cKDTree
KT=cKDTree(full)
def style(name,parts,joint):
    V,N,C,F=joinparts(parts);d,i=KT.query(V,k=3);w=1/(d+.004)**2;w/=w.sum(1)[:,None];fall=np.clip((.33-V[:,1])/.55,0,1) if joint=='beard' else np.clip((.30-V[:,1])/.6,0,1)*np.clip((d[:,0]-.05)/.08,0,1);return dict(name=name,joint=joint,pos=pos(V),nor=nor(N),shade=col(C),tri=put(F,np.uint16),bind=put(np.where(i<len(BV),i,i-len(BV)+32768),np.uint16),bw=frac(w),cloth=frac(fall*.55),tris=len(F))
def styles(tag):
    out=[]
    for nme,f,k,j in (('crop',crop,{},'hair'),('bun',bun,{},'hair'),('fringe',fringe,{},'hair'),('beardlong',beard,dict(long=.26),'beard')): out.append(style(nme,f(S0,**k),j))
    return out
HR.Hair.CAP=False;H['hair']=styles('full');HR.Hair.SEG=.62;HR.Hair.SIX=False;H['hairlite']=styles('lite')
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);raw=struct.pack('<4sI',b'FOLK',len(h))+h+bytes(blob);out=sys.argv[1] if len(sys.argv)>1 else WD;open(out+'/folk.bin','wb').write(raw);z=gzip.compress(raw,9);print('raw',len(raw)//1024,'KB, zipped',len(z)//1024,'KB; hair',[(s['name'],s['tris']) for s in H['hair']],[(s['name'],s['tris']) for s in H['hairlite']])
