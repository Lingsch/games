# figure.py: a whole person of any people, dressed, for the picture page (the game does the same in folk.js and folkwear.js)
import sys;sys.path.insert(0,'/home/claude/hd/people')
import io,contextlib
from tails3 import *
from racelook import *
import bodyparts as BP
_bv,_bn=BP.bodycarry(BP.TB0);M1=np.array([-1,1,1],np.float32);NBD=len(_bv);BD0=np.concatenate([_bv,_bv*M1])*BS;from scipy.spatial import cKDTree;KBD=cKDTree(BD0);HU_,HS_=.430,1.31;HOFF0=np.array([0,TB.J['head'][1]*BS+.006,.016],np.float32);HB0=np.concatenate([BV,BV*M1])*HU_+HOFF0
isA=BP.ISARM
def carriage(P,leg=0.,arm=0.,**k):
    # the body of a people: its corners now, how they face, and its joints
    T=BP.body(**{**dict(sex=0.),**P});v,n=BP.bodycarry(T);v=v*BS;J={k_:np.array(x)*BS for k_,x in T.J.items()};hy=J['legL'][1];ay=J['armL'][1];kl,ka=1+leg,1+arm;up=hy*(kl-1)
    y=v[:,1].copy();a=isA&(y<ay);w=np.where(a,1.,0.);y=np.where(a,ay+(y-ay)*ka,y);y=np.where((w>.5)|(y>hy),y+up,y*kl);v[:,1]=y
    for q in J:
        if q in('foreL','handL'): J[q][1]=ay+(J[q][1]-ay)*ka
        J[q][1]=J[q][1]*kl if q in('legL','shinL','footL') else J[q][1]+up
    return np.concatenate([v,v*M1]).astype(np.float32),np.concatenate([n,n*M1]).astype(np.float32),J,T
def hang(p,BF):
    # one loose part goes as one, with the skin at its root
    v=p[0];d,i=KBD.query(v,k=1);r=v[np.argsort(d)[:max(3,len(v)//25)]].mean(0);d,i=KBD.query(r,k=4);w=1/(d+.01)**2;w/=w.sum();m=((BF[i]-BD0[i])*w[:,None]).sum(0);return (v+m.astype(np.float32),*p[1:])
SUITS={}
def suit(id):
    if id not in SUITS:
        import pickle,os;f=f'/home/claude/hd/people/w/suit_{id}.pkl'
        if os.path.exists(f): SUITS[id]=pickle.load(open(f,'rb'))
        else:
            import finish
            with contextlib.redirect_stdout(io.StringIO()): SUITS[id]=finish.make_suit(id)
            pickle.dump(SUITS[id],open(f,'wb'))
    return SUITS[id]
DYE=[(.55,.30,.24),(.30,.36,.50),(.85,.68,.30),(.3,.8,.9)]
BNM=['pelvis','spine','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR'];BIX={k:i for i,k in enumerate(BNM)};_nm,_A,_B,_W=BP.bodyweights();_side=lambda k,sd:k if k in('pelvis','spine','head') else k[:-1]+sd
BJ=np.array([[BIX[_side(_nm[a[i]],sd)] for a in (_A,_B)] for sd in 'LR' for i in range(NBD)]);BW=np.concatenate([_W,_W])
def rotm(x,y,z): return eul(x,y,z)
STAND=dict(arm=(-.10,0,.17),fore=(-.42,0,.03),leg=(0,.10,.055),shin=(.02,0,-.02),head=(0,-.12,0),spine=(0,0,0))
def frames(J,st):
    M={}
    for k in BNM:
        b=k.rstrip('LR') if k not in('pelvis','spine','head') else k;sd=-1 if k[-1]=='R' and k not in('pelvis','spine','head') else 1;a=st.get(b,(0,0,0));par={'pelvis':None,'spine':'pelvis','head':'spine','arm':'spine','fore':'arm','hand':'fore','leg':'pelvis','shin':'leg','foot':'shin'}[b];par=par if par in(None,'pelvis','spine') else par+k[-1];R=rotm(a[0],a[1]*sd,a[2]*sd);p=J[k if k in J else k[:-1]+'L']*np.array([sd,1,1])
        if par is None: M[k]=(R,p-R@p)
        else: Rp,tp=M[par];Rw=Rp@R;w=Rp@p+tp;M[k]=(Rw,w-Rw@p)
    return M
def posed(V,N,ji,jw,M):
    R=np.array([M[k][0] for k in BNM],np.float32);T=np.array([M[k][1] for k in BNM],np.float32);a,b=ji[:,0],ji[:,1];w=jw[:,None].astype(np.float32);f=lambda X,i,t:np.einsum('nij,nj->ni',R[i],X)+(T[i] if t else 0);V2=f(V,a,1)*(1-w)+f(V,b,1)*w;N2=f(N,a,0)*(1-w)+f(N,b,0)*w;return V2.astype(np.float32),(N2/np.maximum(np.linalg.norm(N2,axis=1),1e-6)[:,None]).astype(np.float32)
def one_(v,k): j=BIX.get(k);return np.tile([j,j],(len(v),1)),np.zeros(len(v))
JOF=lambda j:j.rstrip('!') if j.rstrip('!') in BIX else 'spine' if j in('wingL','wingR','wingbL','wingbR','key') else 'pelvis' if j=='tail' else 'head'
def figure(kin,f=0,parts=(),styles=(),bparts=(),P={},leg=0.,arm=0.,head=1.,hand=1.,h=1.,nk=0.,fwd=0.,wear=(),dye=None,belly=None,handc=None,footc=None,bodyc=None,stand=STAND,focus=False,draw={},col={},ear=1.):
    JS=[]
    R=RACE[kin];C={k:np.array(hx3(v),np.float32) for k,v in {**R['col'],**col}.items()};C['fix']=np.ones(3,np.float32);C['dark']=np.array([.17,.12,.14],np.float32);O=[];z2=lambda v:np.zeros((len(v),2))
    hd=build(kin,f,parts,styles,draw,col,ear,raw=True);BF,BN_,J,T=carriage({**dict(sex=float(f)),**P},leg,arm);hs=HU_*head;off=np.array([0,J['head'][1]+.006+nk,.016+fwd],np.float32)
    for v,n,c,t,u in hd['raw']: O.append((v*hs+off,n,c,t,u));JS.append(one_(v,'head'))
    tri=np.concatenate([BP.DF,BP.DF[:,::-1]+NBD]);cov=np.zeros(2*NBD,bool);wl=[(suit(w) if isinstance(w,str) else suit(w[0]),None if isinstance(w,str) else w[1]) for w in wear]
    for s,_ in wl: cov|=s['cb']
    c=np.tile(C['skin'] if bodyc is None else np.array(hx3(bodyc),np.float32),(2*NBD,1));y=BF[:,1]
    if belly is not None: k=np.clip(BN_[:,2]*1.8-np.abs(BF[:,0])*4.5,0,1)*(y>J['legL'][1]-.03);k=(k>.5)[:,None];c=np.where(k,np.array(hx3(belly),np.float32),c)
    if footc is not None: c=np.where((y<J['shinL'][1]*.72)[:,None],np.array(hx3(footc),np.float32),c)
    keep=~cov[tri].all(1);tk=np.zeros(2*NBD,bool);tk[tri[keep].ravel()]=True;b=BF-BN_*(.0065*(cov&tk))[:,None];O.append((b,BN_,c,tri[keep],z2(b)));JS.append((BJ,BW))
    v,n,cc,t,_=BP.handpart(0);hc=C['skin'] if handc is None else np.array(hx3(handc),np.float32);gl=[s for s,_ in wl if s['glove']]
    for sd in (1,-1): m=np.array([sd,1,1],np.float32);O.append(((v*HS_*hand*np.array([1.08,.90,1.10],np.float32)+J['handL'].astype(np.float32))*m,n*m,np.tile(hc,(len(v),1))*(.75+.25*cc),t if sd>0 else t[:,::-1],z2(v)));JS.append(one_(v,'handL' if sd>0 else 'handR'))
    for g in bparts:
        ps=g();grp={}
        for p in ps:
            if p[5][:4]=='wing' or p[5] in('tail','key'): grp.setdefault(p[5],[]).append(p[0])
        mv={k:hang((np.concatenate(v),),BF)[0][0]-v[0][0] for k,v in grp.items()}
        for p in ps:
            q=(p[0]+mv[p[5]],*p[1:]) if p[5] in mv else hang(p,BF);O.append((q[0],q[1],(flatten(q[2]) if q[4]!='fix' else q[2])*C[q[4]],q[3],z2(q[0])));JS.append(one_(q[0],JOF(q[5])))
    HF=hd['V'];HF=np.concatenate([HF,HF*M1])*hs+off
    for s,dy in wl:
        X=s['P'].astype(np.float32).copy();t0,I,W=s['T'],s['I'],s['W'].astype(np.float32);m=t0==0;X[m]+=((BF[I[m]]-BD0[I[m]])*W[m][:,:,None]).sum(1);m=t0==1
        if m.any(): a=(HB0[I[m]]*W[m][:,:,None]).sum(1);e=(HF[I[m]]*W[m][:,:,None]).sum(1);X[m]=e+(X[m]-a)*head
        m=t0==2
        if m.any(): sg=np.where(X[m][:,:1]>=0,1,-1)*np.array([1,0,0])+np.array([0,1,1]);X[m]=J['handL']*sg+(X[m]-J3['handL']*sg)*hand
        D=dy or dye or DYE;cc=s['C'].copy()
        for i in range(4): q=s['z']==i;cc[q]=np.clip(cc[q]*2*np.array(hx3(D[i]) if isinstance(D[i],int) else D[i]),0,1.2)
        O.append((X,s['N'],cc,s['F'],z2(X)));JS.append((s['J'],s['jw']))
    if stand:
        M=frames(J,stand);O=[(*posed(p[0].astype(np.float32),np.asarray(p[1],np.float32),j[0],np.asarray(j[1]),M),*p[2:]) for p,j in zip(O,JS)]
    if focus: R_h,t_h=(M['head'] if stand else (np.eye(3),np.zeros(3)));cc_=(R_h@(off+np.array([0,.46,0])*hs)+t_h).astype(np.float32);O=[((p[0]-cc_)/(hs*h),*p[1:]) for p in O]
    o=0;Fs=[]
    for p in O: Fs.append(np.asarray(p[3])+o);o+=len(p[0])
    cat=np.concatenate;return dict(P=b64(cat([p[0] for p in O])*h,'<f4'),N=b64(cat([p[1] for p in O]),'<f4'),C=b64(np.clip(cat([p[2] for p in O]),0,1),'<f4'),U=b64(cat([p[4] for p in O]),'<f4'),I=b64(cat(Fs),'<u4'),**{k:v for k,v in hd.items() if k in('face','coat')})
