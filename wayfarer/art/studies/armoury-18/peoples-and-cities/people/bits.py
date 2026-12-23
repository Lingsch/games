# bits.py: building blocks for horns, ears, gills, crests, wings, tails. Every piece is (V, N, C, F, role, joint); roles say whose colour it takes:
# 'skin' 'hair' 'horn' 'acc' (the people's second colour) 'acc2' 'fix' (its own colour, as painted). C is the shade (or for 'fix' the colour).
import sys;sys.path.insert(0,'/home/claude/hd/people')
from parts import *
hx3=lambda h:np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],np.float32)
def mir(p): V,N,C,F,r,j=p;M=np.array([-1,1,1],np.float32);return (V*M,N*M,C,F[:,::-1],r,j)
def two(L): return [q for p in L for q in (p,mir(p))]
def tube(P,R,role='horn',n=16,m=8,ridge=0.,rings=0,flat=1.,up=None,joint='head',c0=.80,c1=1.05,tip=True,twist=0.,fold=None):
    # a pointed, bent rod through the points P with half-widths R; ridge: rings pressed into it
    P=cr(np.array(P,np.float32),n);t=np.linspace(0,1,n);R=np.interp(t,np.linspace(0,1,len(R)),R);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];u=np.array(up if up is not None else (0,0,1.),np.float32);u=u-(u@T[0])*T[0]
    if np.linalg.norm(u)<1e-3: u=np.array([1.,0,0])
    u/=np.linalg.norm(u);A=[];B=[]
    for i in range(n): u=u-(u@T[i])*T[i];u/=np.linalg.norm(u);A.append(u);B.append(np.cross(T[i],u))
    A=np.array(A);B=np.array(B);r=R*(1+ridge*np.sin(t*rings*2*np.pi));V=[];ang=np.linspace(0,2*np.pi,m,endpoint=False)
    for i in range(n):
        for a in ang: a2=a+twist*t[i];V.append(P[i]+(B[i]*math.cos(a2)+A[i]*math.sin(a2)*flat)*r[i])
    F=[]
    for i in range(n-1):
        for j in range(m): a=i*m+j;b=i*m+(j+1)%m;F+=[(a,b,b+m),(a,b+m,a+m)]
    e=(n-1)*m
    if tip: V.append(P[-1]+T[-1]*R[-1]*.9);k=len(V)-1;F+=[(e+j,e+(j+1)%m,k) for j in range(m)]
    V=np.array(V,np.float32);F=np.array(F,np.int32);N=smooth(V,F);c=np.repeat(P,m,0);c=np.concatenate([c,P[-1:]]) if tip else c
    if ((V-c)*N).sum()<0: F=F[:,::-1];N=-N
    s=np.repeat(c0+(c1-c0)*t*(1+0*t),m);s=s*(1-.5*abs(ridge)*4*np.repeat(np.clip(-np.sin(t*rings*2*np.pi),0,1),m)*min(1,abs(ridge)*8));s=np.concatenate([s,[c1]]) if tip else s
    return (V,N,np.repeat(s[:,None],3,1).astype(np.float32),F,role,joint)
def blob(S,lo,hi,h,role='skin',joint='head',ao=.30,col=None,under=.12,cnt=None):
    # soft shapes as a piece, darker where they are shut in
    V,F=S.mesh(lo,hi,h);N=S.normals(V);a=np.zeros(len(V))
    for d,k in ((.02,.45),(.05,.55)): D,_=S.at((V+N*d).astype(np.float32),False);a+=k*np.clip(1-D/d,0,1)
    s=(1-ao*np.clip(a,0,1))*(1-under*np.clip(-N[:,1],0,1));C=np.repeat(s[:,None],3,1).astype(np.float32)
    if col is not None: C=C*np.array(col,np.float32)
    return (V,N,C,F,role,joint)
def tint(p,f):
    # f(V, N) -> factor (n,) or (n,3)
    V,N,C,F,r,j=p;k=f(V,N);k=k[:,None] if k.ndim==1 else k;return (V,N,(C*k).astype(np.float32),F,r,j)
def leafear(root,tip,w,cup=.45,droop=0.,back=(0,0,1.),n=5,inner=1.,joint='ear',h=.0075,bend=(0,0,0),notch=0.):
    # a long ear from the root to the tip, hollow in front; w: how broad; back: which way its hollow looks
    a,b=np.array(root,float),np.array(tip,float);d=b-a;L=np.linalg.norm(d);S=Soft();P=[];R=[];f=np.array(back,float);f/=np.linalg.norm(f);bd=np.array(bend,float)
    for i in range(n+1):
        t=i/n;p=a+d*t+bd*math.sin(math.pi*t)+np.array([0,-droop*t*t*L,0]);P.append(tuple(p));R.append(w*(.50+1.05*t if t<.38 else .90*(1-((t-.38)/.62)**1.6)+.09))
    S.chain(P,R,.02,sq=.34,ax=tuple(f));Q=[tuple(np.array(p)+f*w*.30) for p in P[:-1]];q=[r*.66 for r in R[:-1]];S.chain(Q,q,.016,op=1,sq=.40,ax=tuple(f))
    pts=np.array(P);lo=pts.min(0)-w*1.3;hi=pts.max(0)+w*1.3;p=blob(S,lo,hi,h,'skin',joint,ao=.55);V,N,C,F,r,j=p;m=np.clip((N@f-.2)/.5,0,1)*np.clip(1-np.abs((V-a)@d/(L*L)-.45)/.6,0,1);c=C*(1-m[:,None])+C*np.array([1.02,.80,.80])*m[:,None]*inner+C*m[:,None]*(1-inner);return (V,N,c.astype(np.float32),F,r,j)
def leaf(P,w,role='acc',h=None,tone=1.,flat=(0,0,1),n=8,joint='head',point=1.,root=.4,S=None,cloth=0,streak=.12):
    # a feather or a leaf: a flat pointed lock through the points P (x, y, z)
    H=Hair(S or S0,1,n);H.n=n;H.lock([('f',*p) for p in P],w,h or w*.16,tone=tone,flat=flat,n=n,point=point,root=root,streak=streak);V,N,C,F,_,_=H.out[0];return (V,N,C,F,role,joint)
def fuse(L):
    # pieces of one role and joint made into one
    out={}
    for p in L: out.setdefault((p[4],p[5]),[]).append(p)
    R=[]
    for (r,j),q in out.items():
        o=0;F=[]
        for p in q: F.append(p[3]+o);o+=len(p[0])
        R.append((np.concatenate([p[0] for p in q]),np.concatenate([p[1] for p in q]),np.concatenate([p[2] for p in q]),np.concatenate(F),r,j))
    return R
