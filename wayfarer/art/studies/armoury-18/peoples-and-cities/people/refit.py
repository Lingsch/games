# refit.py : the old suits made to sit on the new body: off the skin everywhere, round over the shoulders, with new normals; and how each corner hangs on the body's corners
import sys,json;sys.path.insert(0,'/home/claude/hd/people')
from fitview import *
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree
BN=['pelvis','spine','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR']
TT=body(sex=.35,chunk=CH);S_TR=noarm(TT);S_TL=noarm(TT);S_TL.S=S_TL.S+part(TT,'l').S;S_ARM=arms(TT);S_LEG=part(TT,'l');S_LT=part(TT,'l');S_LT.S=S_LT.S+S_TR.S;S_ALL=TT;S_HEAD=make()
def dist(S,P): D,N=S.at((P/BS).astype(np.float32));l=np.maximum(np.linalg.norm(N,axis=1),1e-6);return D*BS,N/l[:,None]
def weld(P):
    k=np.round(P*20000).astype(np.int64);u,i=np.unique(k,axis=0,return_inverse=True);return len(u),i.ravel()
def lap(n,i,F):
    G=i[F];a=np.concatenate([G[:,0],G[:,1],G[:,2],G[:,1],G[:,2],G[:,0]]);b=np.concatenate([G[:,1],G[:,2],G[:,0],G[:,0],G[:,1],G[:,2]]);M=coo_matrix((np.ones(len(a)),(a,b)),shape=(n,n)).tocsr();M.data[:]=1;M.setdiag(0);d=np.asarray(M.sum(1)).ravel();return M,np.maximum(d,1)
def trin(P,F):
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);N=np.zeros_like(P);[np.add.at(N,F[:,k],n) for k in range(3)];l=np.linalg.norm(N,axis=1);return N/np.maximum(l,1e-12)[:,None],l>1e-12
def refit(s):
    P=s['P'].astype(np.float64).copy();F=s['F'];g=s['g'];mode=g[:,0];b=g[:,1];nm=np.array([BN[i] for i in b]);n=len(P);arm=np.isin(nm,['armL','armR','foreL','foreR','handL','handR']);leg=np.isin(nm,['legL','legR','shinL','shinR','footL','footR'])&(mode!=6);head=(nm=='head')|(mode==4)|(mode==5);box=mode==3;P0=P.copy();c=s['D']
    nu,iw=weld(s['O']);cnt=np.bincount(iw,minlength=nu)
    # sleeves run round over the shoulder instead of standing up as a tube
    for sd in ('L','R'):
        m=(nm=='arm'+sd)&(mode==1);J=np.array(TT.J['armL'])*BS*np.array([1 if sd=='L' else -1,1,1])
        if m.any():
            D,N=dist(S_ARM,P[m]);v=(J[1]-P[m][:,1])/(J[1]-TT.J['foreL'][1]*BS);near=m.copy();k=np.clip((.16-v)/.16,0,1);want=np.clip(c[m]*.83,.004,.045);Q=P[m]-N*((D-want)*(D>want)*k)[:,None];Q=np.where((np.abs(c[m])<.05)[:,None],Q,P[m]);P[m]=Q
    groups=[(~arm&~leg&~head&~box&(mode!=6)&(mode!=7),S_TR,.83,.0045),(mode==6,S_TL,0,.012),(mode==7,S_ALL,0,.020),(arm&~box,S_ARM,.80,.0040),(leg&~box,S_LEG,.83,.0040)]
    hd=((mode==4)|(mode==5));HO=np.array([0,TT.J['head'][1]*BS+.006,.016])
    def push(P,it=1):
        if hd.any():
            for _ in range(it): D,N=S_HEAD.at(((P[hd]-HO)/HU).astype(np.float32));l=np.maximum(np.linalg.norm(N,axis=1),1e-6);P[hd]=P[hd]+N/l[:,None]*np.clip(.0045-D*HU,0,.03)[:,None]
        for m,S,k,lo in groups:
            if not m.any(): continue
            for _ in range(it): D,N=dist(S,P[m]);want=np.maximum(lo,np.where((c[m]<8)&(k>0),np.clip(c[m]*k*.8,0,.03),lo));P[m]=P[m]+N*np.clip(want-D,0,.05)[:,None]
        return P
    P=push(P,3);d=P-P0
    # the moves are shared out between neighbours, then once more off the skin
    M,dg=lap(nu,iw,F);dw=np.stack([np.bincount(iw,d[:,q],nu)/cnt for q in range(3)],1);w0=dw.copy()
    for _ in range(6): dw=.5*dw+.5*(M@dw)/dg[:,None]
    P=P0+dw[iw];P=push(P,2);Pw=np.stack([np.bincount(iw,P[:,q],nu)/cnt for q in range(3)],1);P=Pw[iw]
    a,ok=trin(s['O'],F);bb,ok2=trin(P,F);N=s['N']+(bb-a)*(ok&ok2)[:,None];N/=np.maximum(np.linalg.norm(N,axis=1),1e-6)[:,None];r=dict(s);r['P']=P.astype(np.float32);r['N']=N.astype(np.float32);return r
def picr(ids,yaws=(.0,.9,math.pi*.92),W=330,H=560,body_=True,ctr=(0,.86,0),size=1.86,keep=None):
    o=[]
    if body_: o+=newbody()
    for i in ids: s=refit(load('/home/claude/hd/people/fit/t',i));o.append((s['P'],s['N'],tinted(s),s['F']))
    return [shot(o,y,.04,W,H,ctr=ctr,size=size,eye=8) for y in yaws]
if __name__=='__main__':
    ims=[]
    for a in sys.argv[2:]: ims+=picr(a.split('+'))
    print(sheet(ims,6,sys.argv[1]))
