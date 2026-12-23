# cloth.py: clothes as skins laid over a body: the body's own shapes, let out by so much, cut at the hems, with folds pressed in
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from whole import *
import ctypes,soft as SF
def field(T,P): return T.at(P,False)[0]
def garment(T,out,cuts,lo,hi,h=.0075,extra=None,folds=None,keep=None):
    # out: how far off the skin (a number, or a function of x, y, z); cuts: functions that are positive outside the cloth; extra: more shapes joined in (Soft)
    A=T.arr();lo=np.array(lo,np.float32);n=[int(math.ceil((hi[i]-lo[i])/h))+1 for i in range(3)];G=np.zeros(n,np.float32);SF.L.grid(fp(A),len(A),fp(lo),ctypes.c_float(h),*n,fp(G));ax=[lo[i]+h*np.arange(n[i]) for i in range(3)];X,Y,Z=np.meshgrid(*ax,indexing='ij');X=X.astype(np.float32);Y=Y.astype(np.float32);Z=Z.astype(np.float32)
    if keep is not None: G=np.maximum(G,keep(X,Y,Z))
    G=G-(out(X,Y,Z) if callable(out) else out)
    if extra is not None:
        E=extra.arr();g2=np.zeros(n,np.float32);SF.L.grid(fp(E),len(E),fp(lo),ctypes.c_float(h),*n,fp(g2));k=.035;hh=np.clip(k-np.abs(G-g2),0,None)/k;G=np.minimum(G,g2)-hh**3*k/6
    if folds is not None: G=G-folds(X,Y,Z)
    for c in cuts: q=c(X,Y,Z);k=.006;hh=np.clip(k-np.abs(G-q),0,None)/k;G=np.maximum(G,q)+hh**3*k/6
    V,F,_,_=measure.marching_cubes(G,0,spacing=(h,h,h));V=(V+lo).astype(np.float32);g=np.stack(np.gradient(G,h),-1).astype(np.float32)
    from scipy.ndimage import map_coordinates as mc
    q=((V-lo)/h).T;N=np.stack([mc(g[...,i],q,order=1) for i in range(3)],-1);N/=np.maximum(np.linalg.norm(N,axis=1),1e-6)[:,None];f=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);F=F if (f*N[F[:,0]]).sum()>0 else F[:,::-1];return V,N.astype(np.float32),F.astype(np.int32)
def bodyof(kw,arms=True,legs=True,trunk=True):
    T=body(**kw);return T
