# bodyparts.py: one set of corners for every body (one half), and the hands, open and closed
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from parts import *
from body import *
HERE=os.path.dirname(os.path.abspath(__file__))
def dec(tag,V,F,w,cnt,fac):
    np.savez(f'{WD}/{tag}_in.npz',V=V,F=F,W=w);subprocess.run(['python3',HERE+'/decim.py',f'{WD}/{tag}_in.npz',f'{WD}/{tag}.npz',str(cnt),str(fac)],check=True,stdout=subprocess.DEVNULL);Z=np.load(f'{WD}/{tag}.npz');return Z['V'],Z['F']
# The arms are held a little away while the corners are laid, so that hand and hip do not grow together; then they are let down again.
SPR=.17;TB0=body(sex=.35);TS0=body(sex=.35,spread=SPR);J0_=TB0.J
def armpart(T): S=Soft();S.S=T.S[T.i2:];return S
def bodybase(l=.034):
    p=WD+'/body.npz'
    if not os.path.exists(p): subprocess.run(['python3','-c',f"""
import sys;sys.path.insert(0,{HERE!r})
from remesh import *
T=body(sex=.35,spread={SPR});V,F=T.mesh((0,-.02,-.19),(.36,1.56,.24),.0062);F=F[(V[F][:,:,1]<1.452).all(1)];V,F=used(V,F);V[V[:,0]<.0002,0]=0;v,f=iso(V,F,{l},ad=False);v[np.abs(v[:,0])<.004,0]=0;np.savez({p!r},V=v,F=f)
"""],check=True,env={**os.environ,'LD_LIBRARY_PATH':'/home/claude/stub'},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    Z=np.load(p);return Z['V'],Z['F']
DV,DF=bodybase();DQ=shapes(TS0,DV)
def _arm():
    Q=armpart(TS0);R=Soft();R.S=TS0.S[:TS0.i2];a=Q.at(DV,False)[0];t=R.at(DV,False)[0];sx,sy,_=J0_['armL'];return (a<t-.002)&(DV[:,0]>sx-.06)&(DV[:,1]<sy+.01)
ISARM=_arm()
def unspread(T,V,N=None,k=1.):
    # the arms let down
    ax,ay,az=T.J['armL'];w=np.where(ISARM,ss(ay+.015,ay-.055,DV[:,1]),0.)*k;c,s=math.cos(SPR),math.sin(SPR);q=V-np.array([ax,ay,0]);R=np.stack([q[:,0]*c+q[:,1]*s,q[:,1]*c-q[:,0]*s,q[:,2]],-1)+np.array([ax,ay,0]);V2=V*(1-w[:,None])+R*w[:,None]
    if N is None: return V2.astype(np.float32)
    M=np.stack([N[:,0]*c+N[:,1]*s,N[:,1]*c-N[:,0]*s,N[:,2]],-1);N2=N*(1-w[:,None])+M*w[:,None];return V2.astype(np.float32),(N2/np.linalg.norm(N2,axis=1)[:,None]).astype(np.float32)
from scipy.sparse import coo_matrix
def neigh(n,F): i=np.concatenate([F[:,0],F[:,1],F[:,2],F[:,1],F[:,2],F[:,0]]);j=np.concatenate([F[:,1],F[:,2],F[:,0],F[:,0],F[:,1],F[:,2]]);M=coo_matrix((np.ones(len(i)),(i,j)),shape=(n,n)).tocsr();M.data[:]=1;return M,np.asarray(M.sum(1)).ravel()
NBM,NBN=neigh(len(DV),DF)
def bodycarry(T0,it=8):
    T=body(**{**T0.p,'spread':SPR})
    num=np.zeros_like(DV,dtype=float);den=np.zeros(len(DV))+1e-3
    for s,(w,q) in zip(T.S,DQ):
        if w is None: continue
        t,p=int(s[0]),np.array(s[4:])
        if t in(0,3): x=(q*p[3:6])@(np.array(p[6:15]).reshape(3,3) if t==0 else np.eye(3))+p[:3]
        else: hc,vv=q;r=p[6]+(p[7]-p[6])*hc;x=p[:3]+hc[:,None]*(p[3:6]-p[:3])+vv*r[:,None]
        num+=w[:,None]*(x-DV);den+=w
    d=num/den[:,None]
    for _ in range(10): d=.35*d+.65*(NBM@d)/NBN[:,None]      # neighbours move together
    v=(DV+d).astype(np.float32);mid=DV[:,0]<1e-6;top=DV[:,1]>1.451;v[mid,0]=0
    for _ in range(it): D,N=T.at(v);g=np.maximum((N*N).sum(1),.2);v=v-(np.clip(D,-.02,.02)*.8/g)[:,None]*N;v[mid,0]=0
    return unspread(T,v,T.normals(v))
def bodyweights():
    # (first joint, second joint, how much of the second) for each corner of the plain body
    J=J0_;x,y,z=unspread(TS0,DV).T;sx,sy,_=J['armL'];n=len(DV);A=np.zeros(n,int);Bj=np.zeros(n,int);W=np.zeros(n);nm=['pelvis','spine','head','armL','foreL','handL','legL','shinL','footL'];ix={k:i for i,k in enumerate(nm)}
    arm=ISARM&(y>.70)
    for i in range(n):
        if arm[i] and y[i]<1.20:
            f=float(ss(J['foreL'][1]+.038,J['foreL'][1]-.038,y[i]));h=float(ss(J['handL'][1]+.050,J['handL'][1]-.004,y[i]))
            if h>0: a,b,w='foreL','handL',h
            else: a,b,w='armL','foreL',f
        elif y[i]>1.20: a,b,w='spine','armL',float(ss(sx-.062,sx+.030,x[i]+.10*max(0,1.30-y[i])))
        elif y[i]>.90 or x[i]<.0: a,b,w='spine','pelvis',float(ss(1.055,.955,y[i]))
        else: a,b,w='spine','pelvis',1.
        if not arm[i] and y[i]<.965:
            hx,hy,_=J['legL'];t=float(ss(.945,.800,y[i]+.10*max(0,.035-x[i])*3));
            if t>0: a,b,w='pelvis','legL',t
            k=float(ss(J['shinL'][1]+.050,J['shinL'][1]-.050,y[i]));q=float(ss(J['footL'][1]+.040,J['footL'][1]-.012,y[i]))
            if k>0: a,b,w='legL','shinL',k
            if q>0: a,b,w='shinL','footL',q
        if w>.5: a,b,w=b,a,1-w
        A[i],Bj[i],W[i]=ix[a],ix[b],w
    return nm,A,Bj,W
def bodyshade(T,V,N):
    T=T if T.p['spread'] else T
    ao=np.zeros(len(V))
    for h,k in ((.012,.25),(.030,.35),(.060,.40)): D,_=T.at((V+N*h).astype(np.float32),False);ao+=k*np.clip(1-D/h,0,1)
    C=np.ones((len(V),3));C*=(1-.30*np.clip(ao,0,1))[:,None]*np.array([[1.,.985,.975]])**np.clip(ao*3,0,1)[:,None];J=T.J
    for n,o,r,k in (('foreL',(0,0,-.03),.045,.5),('shinL',(0,-.01,.045),.060,.45),('footL',(0,-.05,.10),.08,.35)): d=np.linalg.norm(V-np.array(J[n])-np.array(o),axis=1);m=(k*np.exp(-(d/r)**2))[:,None];C=C*(1-m)+C*np.array([[1.02,.86,.83]])*m
    return C.astype(np.float32)
def handpart(grip,cnt=560,fem=0.):
    p=f'{WD}/hand{grip}.npz'
    if not os.path.exists(p): Q=hand(grip);v,f=Q.mesh((-.05,-.22,-.06),(.06,.058,.085),.0036);keep=(v[f][:,:,1]<.050).all(1);v,f=used(v,f[keep]);dec(f'hand{grip}',v,f,np.full(len(v),.5),cnt,0)
    Z=np.load(p);Q=hand(grip);v,f=Z['V'],Z['F'];n=Q.normals(v);ao=np.zeros(len(v))
    for h,k in ((.006,.4),(.014,.4)): D,_=Q.at((v+n*h).astype(np.float32),False);ao+=k*np.clip(1-D/h,0,1)
    C=(1-.34*np.clip(ao,0,1))[:,None]*np.array([[1.0,.955,.94]]);kn=np.clip((-v[:,1]-.060)/.03,0,1)*np.exp(-((v[:,1]+.074)/.012)**2)*(n[:,0]>.2);C=C*(1-.35*kn[:,None])+C*np.array([[1.02,.84,.80]])*.35*kn[:,None];return v,n,C.astype(np.float32),f,ss(.050,.012,v[:,1])
if __name__=='__main__':
    nm,A,Bj,W=bodyweights();print('body',len(DV),len(DF),{n:int((A==i).sum()) for i,n in enumerate(nm)});print('hands',[ (len(handpart(g)[0]),len(handpart(g)[3])) for g in (0,1)])
    from wire import *;from look import sheet;ims=[]
    for kw in (dict(),dict(sex=1.,fat=.35),dict(thin=.8,sh=.96),dict(mass=.5),dict(fat=1.,mass=.4)):
        T=body(**kw);v,n=bodycarry(T);m=v*np.array([-1,1,1]);V=np.concatenate([v,m]);F=np.concatenate([DF,DF[:,::-1]+len(v)]);ims+=[wire(V,F,0,300,620,ctr=(0,.74,0),size=1.6),wire(V,F,.9,300,620,ctr=(0,.74,0),size=1.6)]
    for g in (0,1):
        v,n,c,f,w=handpart(g);ims+=[wire(v,f,-1.57,300,620,ctr=(0,-.06,0),size=.30)]
    sheet(ims,6,'/tmp/body_w.png')
