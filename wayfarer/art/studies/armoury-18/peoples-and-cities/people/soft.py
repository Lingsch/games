# soft.py: soft shapes -> a mesh
import numpy as np,ctypes,os,math
from skimage import measure
L=ctypes.CDLL(os.path.join(os.path.dirname(os.path.abspath(__file__)),'libsdf.so'));FP=ctypes.POINTER(ctypes.c_float);fp=lambda a:a.ctypes.data_as(FP)
def eul(rx=0,ry=0,rz=0):
    cx,sx,cy,sy,cz,sz=math.cos(rx),math.sin(rx),math.cos(ry),math.sin(ry),math.cos(rz),math.sin(rz)
    X=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Y=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Z=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]);return Y@X@Z
class Soft:
    def __init__(s): s.S=[]
    def add(s,t,p,k=.0,op=0,sym=0): q=[float(t),float(sym),float(op),float(k)]+[float(v) for v in p];s.S.append(q+[0.]*(20-len(q)));return s
    def ell(s,c,r,k=.05,op=0,sym=0,rot=(0,0,0)): return s.add(0,[*c,*r,*eul(*rot).T.ravel()],k,op,sym)
    def cap(s,a,b,ra,rb=None,k=.05,op=0,sym=0,sq=1.,ax=(0,0,1)): return s.add(1,[*a,*b,ra,ra if rb is None else rb,*ax,sq],k,op,sym)
    def box(s,c,h,k=.05,op=0,sym=0,rot=(0,0,0),r=.01): return s.add(2,[*c,*h,*eul(*rot).T.ravel(),r],k,op,sym)
    def swell(s,c,r,amt,sym=0): return s.add(3,[*c,*r,amt],0,0,sym)
    def chain(s,P,R,k=.05,op=0,sym=0,bl=.22,**q):
        # (two links share a ball: joined softly they would swell there, so the links of one chain are joined almost hard)
        for i in range(len(P)-1): s.cap(P[i],P[i+1],R[i],R[i+1],k if i==0 else min(k,R[i]*bl),op,sym,**q)
        return s
    def arr(s): return np.ascontiguousarray(np.array(s.S,np.float32))
    def mesh(s,lo,hi,h):
        A=s.arr();lo=np.array(lo,np.float32);n=[int(math.ceil((hi[i]-lo[i])/h))+1 for i in range(3)];G=np.zeros(n,np.float32);L.grid(fp(A),len(A),fp(lo),ctypes.c_float(h),*n,fp(G))
        V,F,_,_=measure.marching_cubes(G,0,spacing=(h,h,h));V=(V+lo).astype(np.float32);V=s.snap(V,3);return V,F[:,::-1].astype(np.int32) if s.flip(V,F) else F.astype(np.int32)
    def flip(s,V,F):
        n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);_,N=s.at(V[F[:,0]]);return (n*N).sum()<0
    def at(s,P,normals=True):
        A=s.arr();P=np.ascontiguousarray(P,np.float32);D=np.zeros(len(P),np.float32);N=np.zeros((len(P),3),np.float32);L.at(fp(A),len(A),fp(P),len(P),fp(D),fp(N) if normals else None);return D,N
    def snap(s,V,it=4,step=1.):
        V=V.astype(np.float32).copy()
        for _ in range(it): D,N=s.at(V);g=np.maximum((N*N).sum(1),.15);V-=(np.clip(D,-.03,.03)*step/g)[:,None]*N
        return V
    def normals(s,V): _,N=s.at(V);return N/np.maximum(np.linalg.norm(N,axis=1),1e-6)[:,None]
