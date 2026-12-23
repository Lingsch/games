# comps.py : the separate pieces a suit is made of
import sys;sys.path.insert(0,'/home/claude/hd/people')
from refit import *
from scipy.sparse.csgraph import connected_components
def comps(s):
    nu,iw=weld(s['O']);M,_=lap(nu,iw,s['F']);k,l=connected_components(M,directed=False);lab=l[iw];F=s['F'];O=s['O'];fl=lab[F[:,0]];ar=np.linalg.norm(np.cross(O[F[:,1]]-O[F[:,0]],O[F[:,2]]-O[F[:,0]]),axis=1)/2;out=[]
    C=tinted(s)
    for q in range(k):
        v=np.nonzero(lab==q)[0];a=ar[fl==q].sum();g=s['g'][v];m=np.bincount(g[:,0],minlength=8);b=np.bincount(g[:,1],minlength=15);d=s['D'][v];d=d[d<8];out.append(dict(q=q,v=v,area=float(a),nt=int((fl==q).sum()),modes={int(i):int(m[i]) for i in np.nonzero(m)[0]},bones=[BN[i] for i in np.argsort(-b)[:4] if b[i]],lo=O[v].min(0),hi=O[v].max(0),col=C[v].mean(0),off=(float(np.median(d)),float(d.max())) if len(d) else None))
    return lab,sorted(out,key=lambda c:-c['area'])
if __name__=='__main__':
    for i in sys.argv[1:]:
        s=load('/home/claude/hd/people/fit/t',i);lab,L=comps(s);print('==',i,'tris',len(s['F']),'comps',len(L))
        for c in L[:14]: print('  %.3f'%c['area'],c['nt'],c['modes'],c['bones'],np.round(c['lo'],2),np.round(c['hi'],2),np.round(c['col'],2),c['off'])
