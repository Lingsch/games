# topo.py: one set of triangles for every head. The plain head is cut to about a thousand corners (one half; the other is its mirror), with the
# mouth slit open between the lips; `carry` then takes those corners over to any other head, each going along with the shapes it lies on.
import sys,os,subprocess;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from hair import *
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'w')
def lipline(S,x):
    mw,my,mz,lp=S.mouth;sm=S.sm;return np.interp(np.abs(x),[0,.18*mw,.55*mw,1.05*mw,1.4*mw],[my-.002,my+.001,my-.0015+sm*.15,my-.001+sm*1.15,my-.001+sm*1.5])
def cut(V,F,f,reg):
    # split the triangles of a region where the number f changes sign, and part the mesh there
    V=[tuple(v) for v in V];f=list(f);h={};out=[];lab=[]
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in h: t=f[a]/(f[a]-f[b]);va,vb=np.array(V[a]),np.array(V[b]);h[k]=len(V);V.append(tuple(va+(vb-va)*t));f.append(0.)
        return h[k]
    for t in F:
        t=list(t)
        if not all(reg[i] for i in t if i<len(reg)): out.append(t);lab.append(0);continue
        s=[0 if abs(f[i])<1e-9 else (1 if f[i]>0 else -1) for i in t]
        if min(s)>=0 or max(s)<=0: out.append(t);lab.append(1 if max(s)>0 else -1);continue
        if 0 in s:
            k=s.index(0);a,b,c=t[k],t[(k+1)%3],t[(k+2)%3];m=mid(b,c);out+=[[a,b,m],[a,m,c]];lab+=[1 if f[b]>0 else -1,1 if f[c]>0 else -1]
        else:
            k=[i for i in range(3) if s[i]!=s[(i+1)%3] and s[i]!=s[(i+2)%3]][0];a,b,c=t[k],t[(k+1)%3],t[(k+2)%3];m,n=mid(a,b),mid(a,c);out+=[[a,m,n],[m,b,c],[m,c,n]];lab+=[1 if f[a]>0 else -1]+[1 if f[b]>0 else -1]*2
    return np.array(V,np.float64),np.array(out,np.int64),np.array(lab),np.array(f)
def used(V,F,*A):
    u=np.zeros(len(V),bool);u[F]=True;ix=np.cumsum(u)-1;return (V[u],ix[F].astype(np.int32),*[a[u] for a in A])
NECK=-.285
def dense(S,h=.0062):
    V,F=S.mesh((0,-.33,-.56),(.48,1.06,.52+.2*S.p['snout']),h);F=F[(V[F][:,:,1]>NECK).all(1)];V,F=used(V,F);V[V[:,0]<h*.02,0]=0;return V.astype(np.float32),F
def feature(S,V):
    # where more corners are wanted: the nose, the line of the jaw, the chin, the brow
    ty,tz,nw=S.nose;x,y,z=V.T;g=lambda c,r:np.exp(-(((x-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2))
    return np.clip(np.maximum.reduce([1.*g((.01,ty,tz-.02),(.045,.045,.06)),.62*g((.01,ty+.08,tz-.05),(.035,.09,.05)),.42*g((.04,.09,.22),(.12,.08,.12)),.34*g((.17,.20,.05),(.09,.12,.14)),.26*g((.14,.45,.27),(.16,.20,.12)),.20*g((0,.20,.30),(.14,.10,.12))]),.03,1)
def base(count=1200,fac=1.5):
    S=make();V,F=dense(S);w=feature(S,V);np.savez(f'{W}/h_in.npz',V=V,F=F,W=w);subprocess.run(['nice','-n','5','python3',os.path.dirname(os.path.abspath(__file__))+'/decim.py',f'{W}/h_in.npz',f'{W}/h_out.npz',str(count),str(fac)],check=True)
    Z=np.load(f'{W}/h_out.npz');v,f=Z['V'],Z['F'];return S,(V,F),v,f
# ---------- from one head to another ----------
def shapes(S,V):
    # where each corner lies as each shape sees it: (weight, place in the shape's own terms) -> used to put it at the same spot of the other head's shape
    out=[]
    for s in S.S:
        t,k,p=int(s[0]),s[3],np.array(s[4:]);X=V.astype(np.float64)
        if t in(0,3):
            R=np.array(p[6:15]).reshape(3,3) if t==0 else np.eye(3);q=(X-p[:3])@R.T/p[3:6];n=np.linalg.norm(q,axis=1)
            w=np.exp(-((n-1)*min(p[3:6])/.030)**2) if t==0 else .8*np.exp(-n*n);out.append((w,q))
        elif t==1:
            a,b=p[:3],p[3:6];d=b-a;h=((X-a)@d)/max(d@d,1e-9);hc=np.clip(h,0,1);c=a+hc[:,None]*d;r=p[6]+(p[7]-p[6])*hc;v=X-c;n=np.linalg.norm(v,axis=1);w=np.exp(-((n-r)/(.010+.8*min(p[6],.05)))**2)*(1.5 if p[6]<.02 else 1);out.append((w,(hc,v/np.maximum(r,1e-4)[:,None])))
        else: out.append((None,None))
    return out
_nb={}
def nbr(n):
    if n not in _nb:
        from scipy.sparse import coo_matrix
        F=np.load(W+'/base.npz')['F'];i=np.concatenate([F[:,0],F[:,1],F[:,2],F[:,1],F[:,2],F[:,0]]);j=np.concatenate([F[:,1],F[:,2],F[:,0],F[:,0],F[:,1],F[:,2]]);M=coo_matrix((np.ones(len(i)),(i,j)),shape=(n,n)).tocsr();M.data[:]=1;_nb[n]=(M,np.maximum(np.asarray(M.sum(1)).ravel(),1))
    return _nb[n]
ss_=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def carry(S0,V,S1,Q=None,it=10):
    # the same corners on another head
    Q=Q or shapes(S0,V);num=np.zeros_like(V,dtype=np.float64);den=np.zeros(len(V))+1e-3
    for s,(w,q) in zip(S1.S,Q):
        t,p=int(s[0]),np.array(s[4:])
        if w is None: continue
        if t in(0,3): R=np.array(p[6:15]).reshape(3,3) if t==0 else np.eye(3);x=(q*p[3:6])@R+p[:3]
        else: hc,v=q;a,b=p[:3],p[3:6];r=p[6]+(p[7]-p[6])*hc;x=a+hc[:,None]*(b-a)+v*r[:,None]
        num+=w[:,None]*(x-V);den+=w
    out=V+num/den[:,None]
    # neighbours move together
    d=out-V;M,n=nbr(len(V));k=(1-np.clip(feature(S0,V)*1.15,0,.9))[:,None]*.6
    for _ in range(5): d=d*(1-k)+k*(M@d)/n[:,None]
    out=V+d;out[V[:,0]<1e-6,0]=0;return out.astype(np.float32)
def settle(S0,V0,S1,V,mid,it=8):
    # down onto the skin of the new head
    ty=V0[:,1]<NECK+.004
    for _ in range(it):
        D,N=S1.at(V);g=np.maximum((N*N).sum(1),.2);step=(np.clip(D,-.02,.02)*.8/g)[:,None]*N;V=V-step;V[mid,0]=0;V[ty,1]=V0[ty,1]
    return V.astype(np.float32)
def calm(S,V,F,it=6,half=True):
    # hard-edged shading shows every small bump, so the way the skin leans is shared out between neighbours, but for the nose
    N=S.normals(V);M,n=nbr(len(V));d=n[:,None];ty,tz,nw=S.nose;k=np.exp(-((V[:,0]/.060)**2+((V[:,1]-ty-.03)/.10)**2)**2)*(V[:,2]>.2)*getattr(S,'sharp',1.);k=(.62*(1-k))[:,None];mid=V[:,0]<1e-6
    for _ in range(it): m=(M@N)/d;m[mid,0]=0;N=N*(1-k)+k*m;N/=np.maximum(np.linalg.norm(N,axis=1),1e-6)[:,None]
    N[mid,0]=0;N/=np.linalg.norm(N,axis=1)[:,None];return N.astype(np.float32)
if __name__=='__main__':
    import time;t=time.time();S,D,v,f=base();print(len(D[0]),len(D[1]),'->',len(v),len(f),round(time.time()-t,1));np.savez(f'{W}/base0.npz',V=v,F=f)
