# finish.py ID ... : a suit ready for the game: skirts in folds, shells brought down to a few hundred triangles, every corner tied to the body's own corners
import sys,json,struct,gzip,os,time,warnings;sys.path.insert(0,'/home/claude/hd/people');warnings.filterwarnings('ignore')
from reskin import *
from kinview import split
import bodyparts as BP, parts as PT
import pyfqmr
def decim(V,F,cnt,w=None):
    if len(F)<=cnt: return V,F
    m=pyfqmr.Simplify();m.setMesh(V.astype(np.float64),F.astype(np.int32));m.simplify_mesh(target_count=cnt,aggressiveness=4,preserve_border=False,verbose=False);v,f,_=m.getMesh();return v.astype(np.float32),f.astype(np.int32)
def under(new):
    # what lies wholly beneath another cloth of the same suit is left out
    for a in range(len(new)):
        for b in range(len(new)):
            A,B=new[a],new[b]
            if a==b or A['kind']!=B['kind'] or A.get('off',0)>=B.get('off',0): continue
            if (A['P'][:,0].mean()>.02)!=(B['P'][:,0].mean()>.02): continue
            qn,nn=samples(B['P'].astype(float),B['N'],B['F'],14000);K=cKDTree(qn);d,i=K.query(A['P'],k=1);v=qn[i]-A['P'];h=(v*A['N']).sum(1);lat=np.linalg.norm(v-h[:,None]*A['N'],axis=1);cov=(h>.0005)&(h<.045)&(lat<.007)
            F=A['F'];
            for _ in range(5): u=np.zeros(len(cov),bool);bad=~cov[F].all(1);u[F[bad].ravel()]=True;cov=cov&~u      # leave a margin along the edges
            F=F[~cov[F].all(1)];use=np.zeros(len(cov),bool);use[F]=True;ix=np.cumsum(use)-1;A['F']=ix[F].astype(np.int32)
            for k in ('P','N','C','z'): A[k]=A[k][use]
    return [q for q in new if len(q['F'])>20]
COUNT={'trunk':1150,'arm':520,'leg':1500,'foot':640}
def slim(q):
    # fewer triangles, more where the colour changes or the cloth ends
    V,N,F,C=q['P'],q['N'],q['F'],q['C'];K=cKDTree(V);k=q['kind'][:3] if q['kind'][:3]=='arm' else q['kind'];nu=len(V);E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);dc=np.linalg.norm(C[E[:,0]]-C[E[:,1]],axis=1);dn_=1-(N[E[:,0]]*N[E[:,1]]).sum(1);w=np.zeros(nu)
    for a,b in ((dc*6,E[:,0]),(dc*6,E[:,1]),(dn_*2.5,E[:,0]),(dn_*2.5,E[:,1])): np.maximum.at(w,b,np.clip(a,0,1))
    v,f=decim(V,F,COUNT[k],.78+.22*np.clip(w,0,1));d,i=K.query(v,k=3);u=1/(d+.0006)**2;u/=u.sum(1)[:,None];g=lambda a:(a[i]*u[:,:,None]).sum(1);n=g(N);tn,ok=trin(v.astype(float),f);bad=(n*tn).sum(1)<.2;n=np.where(bad[:,None],tn,n);n/=np.maximum(np.linalg.norm(n,axis=1),1e-6)[:,None];c=g(C)
    caps=(n[:,1]<-.75)&(v[:,1]>.12) if k!='foot' else np.zeros(len(v),bool);c=np.where(caps[:,None],c*.55,c);return dict(P=v,N=n.astype(np.float32),F=f,C=np.clip(c,0,1).astype(np.float32),z=q['z'][i[:,0]],kind=k)
# ---------- the folds of a skirt ----------
def fold(P,y0,y1,amp):
    th=np.arctan2(P[:,0],P[:,2]);r=np.hypot(P[:,0],P[:,2]);t=np.clip((y1-P[:,1])/(y1-y0),0,1.05);a=amp*t**1.2;d=a*(np.sin(11*th+.7*np.sin(3*th)+.5*np.sin(P[:,1]*9))+.35*np.sin(23*th+1.7));k=(r+d)/np.maximum(r,1e-5);Q=P.copy();Q[:,0]*=k;Q[:,2]*=k;return Q
def finer(s,r,lab,A,k):
    # a part of the suit with every triangle cut in four, k times: new corners go to the end of the lists
    v=np.unique(A);ix=np.full(len(lab),-1);ix[v]=np.arange(len(v));f=ix[A];P,N=r['P'][v].astype(float),r['N'][v].astype(float);C=s['C'][v];O=s['O'][v];g=s['g'][v].astype(float);z=s['z'][v];lb=lab[v]
    for _ in range(k):
        E=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);u,jx=np.unique(E,axis=0,return_inverse=True);jx=jx.ravel();n=len(P);m=len(f);mid=lambda a:np.concatenate([a,(a[u[:,0]]+a[u[:,1]])/2]);z=np.concatenate([z,z[u[:,0]]]);lb=np.concatenate([lb,lb[u[:,0]]]);gm=(g[u[:,0]]+g[u[:,1]])/2;gm[:,:3]=g[u[:,0]][:,:3];P,N,C,O=mid(P),mid(N),mid(C),mid(O);g=np.concatenate([g,gm]);a,b,c=jx[:m]+n,jx[m:2*m]+n,jx[2*m:]+n;f=np.concatenate([np.stack([f[:,0],a,c],1),np.stack([a,f[:,1],b],1),np.stack([c,b,f[:,2]],1),np.stack([a,b,c],1)])
    N/=np.maximum(np.linalg.norm(N,axis=1),1e-6)[:,None];n0=len(lab)
    for q,a in (('C',C),('O',O),('z',z),('g',np.round(g).astype(s['g'].dtype)),('D',np.full(len(P),9.))): s[q]=np.concatenate([s[q],a.astype(s[q].dtype)])
    r['P']=np.concatenate([r['P'],P.astype(np.float32)]);r['N']=np.concatenate([r['N'],N.astype(np.float32)]);return np.concatenate([lab,lb]),f.astype(np.int32)+n0
def skirts(s,r,lab,L,rest):
    m6=s['g'][:,0]==6
    if not m6.any(): return r,s,rest,np.zeros(0,int)
    s,r=dict(s),dict(r);y=r['P'][m6][:,1];y0,y1=y.min(),y.max();amp=float(np.interp(y1-y0,[.10,.25,.55],[.0022,.0050,.0105]));fl=lab[rest[:,0]];out=[];late=[]
    old=s['F'];nl=s['nl']//3;key=lambda a:a[:,0].astype(np.int64)*4000037+a[:,1]*2003+a[:,2];lt=np.isin(key(rest),key(old[nl:]))
    for c in L:
        m=fl==c['q']
        if not m.any(): continue
        f=rest[m];k=0
        if c['modes'].get(6,0)>=20 and max(c['modes'],key=c['modes'].get)==6:
            q=r['P'][f];e=np.max([np.linalg.norm(q[:,a]-q[:,b],axis=1) for a,b in ((0,1),(1,2),(2,0))],0);e=float(np.average(e,weights=e*e));w=c['hi'][0]-c['lo'][0]
            if w>.25: k=0 if e<.036 else 1 if e<.075 else 2
            if len(f)*4**k>2600: k=max(0,k-1)
        if k: lab,f=finer(s,r,lab,f,k)
        out.append(f);late.append(np.full(len(f),bool(lt[m].mean()>.5)))
    rest=np.concatenate(out);late=np.concatenate(late)
    m6=s['g'][:,0]==6;P0=r['P'].astype(float);P1=P0.copy();P1[m6]=fold(P0[m6],y0,y1,amp);a,o1=trin(P0,rest);b,o2=trin(P1,rest);N=r['N']+(b-a)*(o1&o2)[:,None];N/=np.maximum(np.linalg.norm(N,axis=1),1e-6)[:,None];r['P']=P1.astype(np.float32);r['N']=N.astype(np.float32);return r,s,rest,late
# ---------- tied to the body ----------
MX=np.array([-1,1,1],np.float32);bv,bn=BP.bodycarry(BP.TB0);NB=len(bv);BD=np.concatenate([bv,bv*MX])*BS;BNO=np.concatenate([bn,bn*MX]);nm,A_,B_,W_=BP.bodyweights();half=len(bv);HDV=np.concatenate([PT.BV,PT.BV*MX]);HOFF=np.array([0,TT.J['head'][1]*BS+.006,.016],np.float32);HDP=HDV*HU+HOFF;HDN=PT.S0.normals(PT.BV);HDN=np.concatenate([HDN,HDN*MX]);NH=len(PT.BV)
def jn(k,sd): return k if k in('pelvis','spine','head') else k[:-1]+sd
JB=np.zeros((2*NB,15),np.float32)
for i in range(NB):
    for h,sd in ((0,'L'),(NB,'R')): JB[i+h,BN.index(jn(nm[A_[i]],sd))]+=1-W_[i];JB[i+h,BN.index(jn(nm[B_[i]],sd))]+=W_[i]
isarm=JB[:,[BN.index(k) for k in ('armL','foreL','handL','armR','foreR','handR')]].sum(1)>.5;isleg=JB[:,9:15].sum(1)>.5;side_=np.where(np.arange(2*NB)<NB,1,-1);outer=(BNO*np.array([1,0,1])*BD*np.array([1,0,1])).sum(1)>.35*np.hypot(BD[:,0],BD[:,2])*np.hypot(BNO[:,0],BNO[:,2])
def pick(set_,P,k,s0):
    ix=np.nonzero(set_)[0];K=cKDTree(BD[ix]);d,i=K.query(P,k=k);s=np.maximum(s0,.55*d[:,:1]);w=np.exp(-(d/s)**2/2);w/=w.sum(1)[:,None];o=np.argsort(-w,1)[:,:4];I=ix[np.take_along_axis(i,o,1)];w=np.take_along_axis(w,o,1);return I,w/w.sum(1)[:,None]
def bind(P,kind,g):
    # -> which corners, how much of each, and which kind of tie (0 the body, 1 the head, 2 the hand)
    n=len(P);I=np.zeros((n,4),int);W=np.zeros((n,4));T=np.zeros(n,int);nm_=np.array([BN[i] for i in g[:,1]]);m=g[:,0];sgx=np.where(P[:,0]>=0,1,-1);head=(nm_=='head')&(m!=0);hand=np.array([x[:4]=='hand' for x in nm_])&(m>=2);arm=np.array([x[:3]=='arm' or x[:4] in('fore','hand') for x in nm_])&~hand;leg=np.array([x[:3]=='leg' or x[:4] in('shin','foot') for x in nm_])&(m!=6);sk=m==6;cp=m==7;tr=~(head|hand|arm|leg|sk|cp)
    neckp=head&(P[:,1]<1.262);head=head&(~neckp|(P[:,1]>1.196));tr=tr|(neckp&~head)      # a collar's foot stands on the shoulders, its top goes round the neck, however thick
    if head.any():
        K=cKDTree(HDP);d,i=K.query(P[head],k=6);s=np.maximum(.012,.55*d[:,:1]);w=np.exp(-(d/s)**2/2);w/=w.sum(1)[:,None];o=np.argsort(-w,1)[:,:4];I[head]=np.take_along_axis(i,o,1);W[head]=np.take_along_axis(w,o,1);T[head]=1
    T[hand]=2
    for sd in (1,-1):
        for sel,st in ((arm,isarm|((np.abs(BD[:,0])>.115)&(BD[:,1]>1.08))),(leg,isleg)):
            q=sel&((np.array([x[-1] for x in nm_])=='L')==(sd>0))
            if q.any(): I[q],W[q]=pick(st&(side_==sd),P[q],6,.012)
    if tr.any(): I[tr],W[tr]=pick(~isarm|(BD[:,1]>1.10),P[tr],6,.014)
    if sk.any(): I[sk],W[sk]=pick((~isarm)&outer&(BD[:,1]>.10),P[sk],8,.030)
    if cp.any(): I[cp],W[cp]=pick((~isarm|(BD[:,1]>1.10))&outer&(BD[:,1]>.30),P[cp],8,.040)
    W/=np.maximum(W.sum(1),1e-9)[:,None];return I,W,T
def skinw(I,W):
    J=(JB[I]*W[:,:,None]).sum(1);o=np.argsort(-J,1)[:,:2];a=np.take_along_axis(J,o,1);a/=a.sum(1)[:,None];return o,a[:,1]
def cover(P,N,F,BV_,BN_,far):
    # which corners of the body have cloth in front of them: rays straight out of the skin
    from scipy.spatial import cKDTree as KD
    cen=P[F].mean(1);K=KD(cen);tri=P[F];out=np.zeros(len(BV_),bool);r=np.linalg.norm(tri-cen[:,None],axis=2).max(1).max()+far
    for i,(o,d) in enumerate(zip(BV_-BN_*.012,BN_)):
        c=K.query_ball_point(o+d*far*.5,r*.75+far*.5)
        if not c: continue
        a,b,e=tri[c,0],tri[c,1]-tri[c,0],tri[c,2]-tri[c,0];h=np.cross(d,e);q=(b*h).sum(1);ok=np.abs(q)>1e-12;f=1/np.where(ok,q,1);s=o-a;u=f*(s*h).sum(1);x=np.cross(s,b);v=f*(x@d);t=f*(e*x).sum(1);out[i]=(ok&(u>=-.02)&(v>=-.02)&(u+v<=1.02)&(t>0)&(t<far+.012)).any()
    return out
def make_suit(id):
    s,r,new,rest,sh=reskin(id);lab,L=comps(s);r,s,rest,late0=skirts(s,r,lab,L,rest);new=under(new);new=[slim(q) for q in new];tr2=[q for q in new if q['kind']=='trunk']
    if len(tr2)>1:      # the shirt beneath is drawn in a little at the shoulders, where both have few corners
        q=max(tr2,key=lambda q:-np.median(np.linalg.norm(q['P'][:,[0,2]],axis=1)));w=np.clip((q['P'][:,1]-1.04)/.05,0,1)[:,None]*.0055;q['P']=(q['P']-q['N']*w).astype(np.float32)
    P=[];N=[];C=[];Z=[];I=[];W=[];T=[];J=[];JW=[];CW=[];F=[];o=0;glove=None
    # hands are not covered by a shape of their own: a glove colours the hand itself
    lt=s['nl']//3;KIND={'trunk':('spine',0),'arm':('arm',1),'leg':('leg',1),'foot':('foot',3)}
    for q in new:
        k=q['kind'];n=len(q['P']);sd='L' if q['P'][:,0].mean()>=0 else 'R';g=np.zeros((n,5),int)
        if k=='trunk': g[:,1]=BN.index('spine')
        elif k=='arm': g[:,0]=1;g[:,1]=BN.index('arm'+sd)
        elif k=='foot': g[:,0]=1;g[:,1]=BN.index('foot'+sd)
        else:
            hi=q['P'][:,1]>.735;g[:,0]=np.where(hi,0,1);g[:,1]=np.where(hi,1,np.where(q['P'][:,0]>=0,BN.index('legL'),BN.index('legR')))
        i,w,t=bind(q['P'],k,g);jj,jw=skinw(i,w);P.append(q['P']);N.append(q['N']);C.append(q['C']);Z.append(q['z']);I.append(i);W.append(w);T.append(t);J.append(jj);JW.append(jw);CW.append(np.zeros(n));F.append(q['F']+o);o+=n
    for q in s.get('rings',[]):      # the new bands round the neck join what was laid on
        n0=len(r['P']);n=len(q['P']);ok=len(rest) and len(late0)
        for k,a in (('P',q['P']),('N',q['N'])): r[k]=np.concatenate([r[k],a.astype(np.float32)])
        g=np.zeros((n,s['g'].shape[1]),s['g'].dtype);g[:,0]=2;g[:,1]=BN.index('head');g[:,2]=BN.index('head')
        s=dict(s)
        for k,a in (('C',q['C']),('z',q['z']),('g',g),('O',q['P']),('D',np.full(n,9.))): s[k]=np.concatenate([s[k],a.astype(s[k].dtype)])
        rest=np.concatenate([rest,q['F']+n0]).astype(np.int32)
        if len(late0): late0=np.concatenate([late0,np.zeros(len(q['F']),bool)])
    ns=sum(len(f) for f in F)
    if len(rest):
        v=np.unique(rest);ix=np.full(len(r['P']),-1);ix[v]=np.arange(len(v));g=s['g'][v].astype(int);p=r['P'][v];nms=np.array([BN[a] for a in g[:,1]]);hb=np.array([x[:4]=='hand' for x in nms])&(g[:,0]==3)
        # the old mitten: only its colour is kept
        f=ix[rest];hf=hb[f].all(1)
        if hf.any():
            big=hf;c=tinted_raw(s,v)[f[big]].mean(1);ar=np.linalg.norm(np.cross(p[f[big][:,1]]-p[f[big][:,0]],p[f[big][:,2]]-p[f[big][:,0]]),axis=1);zz=s['z'][v][f[big][:,0]];zi=int(np.bincount(zz,weights=ar).argmax());m=zz==zi;glove=dict(z=zi,c=[round(float(x),3) for x in np.average(s['C'][v][f[big][m][:,0]],axis=0,weights=ar[m])]);f=f[~hf]
        i,w,t=bind(p,'rest',g);jj,jw=skinw(np.where((t==1)[:,None],0,i),w);old=(g[:,0]>=2);jj=np.where(old[:,None],g[:,1:3],jj);jw=np.where(old,g[:,3]/255.,jw);hd=(t==1)&(p[:,1]>=1.262);jj[hd]=[2,2];jw[hd]=0;P.append(p);N.append(r['N'][v]);C.append(s['C'][v]);Z.append(s['z'][v]);I.append(i);W.append(w);T.append(t);J.append(jj);JW.append(jw);CW.append(g[:,4]/255.);
        # what phones leave out comes last
        s0=s['F'];key=lambda a:a[:,0].astype(np.int64)*4000037+a[:,1]*2003+a[:,2];late=np.isin(key(rest),key(s0[lt:])) if not len(late0) else late0;late=late[~hf];F+= [f[~late]+o,f[late]+o];nl=ns+int((~late).sum())
    else: nl=ns
    cat=np.concatenate;d=dict(id=id,P=cat(P).astype(np.float32),N=cat(N).astype(np.float32),C=cat(C).astype(np.float32),z=cat(Z).astype(np.uint8),I=cat(I),W=cat(W),T=cat(T),J=cat(J),jw=cat(JW),cw=cat(CW),F=cat(F).astype(np.int32),nl=nl,glove=glove,old={k:s.get(k) for k in ('hide','sl','tr','sh','over','dye','tinted','neck')});u=np.zeros(len(d['P']),bool);u[d['F']]=True;ixx=np.cumsum(u)-1
    for k in ('P','N','C','z','I','W','T','J','jw','cw'): d[k]=d[k][u]
    d['F']=ixx[d['F']].astype(np.int32);b=(d['T']!=1);pf=d['F'];hf=(d['T'][pf]==1).all(1);d['cb']=cover(d['P'],d['N'],pf[~hf],BD,BNO,.075) if (~hf).any() else np.zeros(2*NB,bool);d['ch']=cover(d['P'],d['N'],pf[hf],HDP,HDN,.12) if hf.any() else np.zeros(2*NH,bool)
    if hf.any(): up=HDV[:,1]>.58;d['ch']=d['ch']|(up&cover(d['P'],d['N'],pf[hf],HDP,HDN,.46))      # (a tall hat stands well off the crown it covers)
    return d
def tinted_raw(s,v): return s['C'][v]
def view(d): C=d['C'].copy();[C.__setitem__(d['z']==i,np.clip(C[d['z']==i]*2*np.array(TINT[i]),0,1.2)) for i in range(4)];return (d['P'],d['N'],C.astype(np.float32),d['F'])
if __name__=='__main__':
    out=[]
    for i in sys.argv[2:]:
        t=time.time();d=make_suit(i);print(i,'tris',len(d['F']),'lite',d['nl'],'corners',len(d['P']),'covers',int(d['cb'].sum()),int(d['ch'].sum()),'glove',d['glove'],round(time.time()-t,1));out.append(d)
    ims=[]
    for d in out: ims+=[shot(newbody()+[view(d)],y,.04,330,560,ctr=(0,.86,0),size=1.86,eye=8) for y in (.4,2.7)]
    print(sheet(ims,6,sys.argv[1]))
