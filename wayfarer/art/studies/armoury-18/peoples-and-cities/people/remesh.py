# remesh.py: the plain body cut into even triangles (one half, its middle on x = 0)
import sys;sys.path.insert(0,'/home/claude/hd/people')
import numpy as np,pymeshlab as ml
from body import *
from topo import used,W as WD
def iso(V,F,l,it=12,ad=True):
    m=ml.MeshSet();m.add_mesh(ml.Mesh(V.astype(np.float64),F.astype(np.int32)));m.meshing_isotropic_explicit_remeshing(iterations=it,adaptive=ad,targetlen=ml.PureValue(l),featuredeg=60,checksurfdist=True,maxsurfdist=ml.PureValue(l*.25));q=m.current_mesh();return q.vertex_matrix().astype(np.float32),q.face_matrix().astype(np.int32)
def bodygrid(l=.034):
    T=body(sex=.35);V,F=T.mesh((0,-.02,-.19),(.27,1.56,.24),.0062);F=F[(V[F][:,:,1]<1.452).all(1)];V,F=used(V,F);V[V[:,0]<.0002,0]=0;v,f=iso(V,F,l);v[np.abs(v[:,0])<.004,0]=0;return T,v,f
if __name__=='__main__':
    from wire import *;from look import sheet
    ims=[]
    for l,ad in ((.034,False),(.036,True)):
        T=body(sex=.35);V,F=T.mesh((0,-.02,-.19),(.27,1.56,.24),.0062);F=F[(V[F][:,:,1]<1.452).all(1)];V,F=used(V,F);V[V[:,0]<.0002,0]=0;v,f=iso(V,F,l,ad=ad);print(l,ad,len(v),len(f),'mid',int((np.abs(v[:,0])<1e-4).sum()),int((np.abs(v[:,0])<.004).sum()))
        m=v*np.array([-1,1,1]);V2=np.concatenate([v,m]);F2=np.concatenate([f,f[:,::-1]+len(v)]);ims+=[wire(V2,F2,0,420,860,ctr=(0,.74,0),size=1.6),wire(V2,F2,.9,420,860,ctr=(0,.74,0),size=1.6),wire(V2,F2,2.6,420,860,ctr=(0,.74,0),size=1.6)]
    sheet(ims,6,'/tmp/body_i.png')
