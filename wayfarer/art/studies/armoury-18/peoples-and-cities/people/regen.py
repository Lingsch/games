# regen.py : make the shared set of corners afresh from the plain head and body
import sys,glob,os;sys.path.insert(0,'/home/claude/hd/people')
from topo import *
S0,D,v,f=base(int(sys.argv[1]) if len(sys.argv)>1 else 1200);v[np.abs(v[:,0])<.0015,0]=0
# the edge along the middle must be exactly in the middle
E_=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);u,c=np.unique(E_,axis=0,return_counts=True);b=u[c==1];bv=np.unique(b);low=v[bv,1]<NECK+.02;m_=bv[~low];v[m_[v[m_,0]<.02],0]=0;mid=bv[v[bv,0]<1e-6]
print('corners',len(v),'triangles',len(f),'middle',len(mid));np.savez(W+'/base.npz',V=v,F=f,mid=mid);v=settle(S0,v,S0,v.copy(),mid,4);np.savez(W+'/base.npz',V=v,F=f,mid=mid)
for q in ('body','ear','hand0','hand1'):
    p=f'{W}/{q}.npz'
    if os.path.exists(p) and q=='ear': os.remove(p)
