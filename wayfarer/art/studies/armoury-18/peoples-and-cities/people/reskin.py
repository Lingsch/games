# reskin.py : the shells of the old suits (body, sleeves, legs, boots) made anew as smooth cloth on the new body, in the old colours; the rest laid on top
import sys,json;sys.path.insert(0,'/home/claude/hd/people')
from comps import *
from cloth import garment
from scipy.ndimage import distance_transform_edt as EDT, gaussian_filter1d as G1, map_coordinates as MC
from PIL import Image,ImageDraw
OA=dict(pelvis=.64,spine=.74,head=1.18,arm=1.10,fore=.85,hand=.62,leg=.64,shin=.34,foot=.07);J_=TT.J
KO=[0,.07,.34,.64,.74,1.10,1.18,1.658];KN=[0,J_['footL'][1],J_['shinL'][1],J_['pelvis'][1],J_['spine'][1],J_['armL'][1],J_['head'][1],2.0]      # (in the body's own units, before it is scaled)
up_=lambda y:np.interp(y,KO,KN);dn=lambda y:np.interp(y,KN,KO);AO_,AN_=[.30,.62,.85,1.10,1.30],[J_['handL'][1]-.40,J_['handL'][1],J_['foreL'][1],J_['armL'][1],J_['armL'][1]+.24];ua=lambda y:np.interp(y,AO_,AN_);da=lambda y:np.interp(y,AN_,AO_)
NT,NY=240,300;YA,YB=.40,1.16
def raster(O,F,arm=None):
    # which directions and heights (old body) a piece covers, as a signed distance: positive outside it
    im=Image.new('L',(NT*3,NY),0);d=ImageDraw.Draw(im);c=np.array([0,0,0]) if arm is None else np.array([arm[0],0,arm[1]]);Q=O-c;th=np.arctan2(Q[:,0],Q[:,2]);y0,y1=(YA,YB) if arm is None else arm[2:]
    for t in F:
        a=th[t].copy();a=a[0]+((a-a[0]+np.pi)%(2*np.pi)-np.pi);yy=(O[t,1]-y0)/(y1-y0)*NY
        for k in (-1,0,1): u=((a/(2*np.pi)+.5+k+1))*NT;d.polygon([(float(p),float(q)) for p,q in zip(u,yy)],fill=255,outline=255)
    m=np.array(im)>0;m=m|np.roll(m,NT,1)|np.roll(m,-NT,1);m=m[:,NT:2*NT];return m
def sdm(m,ry,rt):
    # signed distance (metres) of the mask, wrapped round
    M=np.concatenate([m]*3,1);s=(ry,rt);d=EDT(~M,sampling=s)-EDT(M,sampling=s);return d[:,NT:2*NT]
def at_tab(T,th,v):
    u=(th/(2*np.pi)+.5)*NT-.5;w=np.clip(v*NY-.5,0,NY-1.001);P=np.concatenate([T[:,-2:],T,T[:,:2]],1);sh=np.shape(th);return MC(P,[np.ravel(w),np.ravel(u%NT)+2],order=1,mode='nearest').reshape(sh)
def prof(x,d,lo,hi,n=24):
    # middle offset by height, filled and smoothed
    b=np.clip(((x-lo)/(hi-lo)*n).astype(int),0,n-1);r=np.full(n,np.nan)
    for i in range(n):
        q=d[b==i]
        if len(q): r[i]=np.median(q)
    k=np.nonzero(~np.isnan(r))[0];r=np.interp(np.arange(n),k,r[k]);r=G1(r,.8,mode='nearest');X=lo+(np.arange(n)+.5)/n*(hi-lo);return lambda v:np.interp(v,X,r)
class Old:
    # the colours of one old piece, looked up by direction and height
    def __init__(s,suit,v,c=(0,0),R=.18): s.s=suit;s.v=v;O=suit['O'][v];s.c=c;s.R=R;th=np.arctan2(O[:,0]-c[0],O[:,2]-c[1]);s.K=cKDTree(np.stack([np.sin(th)*R,np.cos(th)*R,O[:,1]],1))
    def __call__(s,th,y,k=4):
        d,i=s.K.query(np.stack([np.sin(th)*s.R,np.cos(th)*s.R,y],1),k=min(k,len(s.v)));d=d.reshape(len(th),-1);i=i.reshape(len(th),-1);w=1/(d+.006)**2;w/=w.sum(1)[:,None];q=s.v[i];C=(s.s['C'][q]*w[:,:,None]).sum(1);z=s.s['z'][q[:,0]];return C,z
def finish(V,N,F,C,z,kind,cloth=0.,off=0.): return dict(off=off,P=(V*BS).astype(np.float32),N=N,F=F,C=np.clip(C,0,1).astype(np.float32),z=z.astype(np.uint8),kind=kind,cw=np.full(len(V),cloth,np.float32))
SX=J_['armL'][0]
def neckhole(rn): return lambda x,y,z:np.where(y>1.30,rn-np.sqrt(x*x*.92+((z+.022)*np.where(z<-.022,1.42,1.))**2),-1)
def wr(y,a,b): return sm(a,b,y)
def trunk_shell(s,c,d,arms_=True,low=None,coll=None):
    # the body of a coat, a shirt, a cuirass
    v=c['v'];lab=np.zeros(len(s['P']),bool);lab[v]=True;F=s['F'][lab[s['F'][:,0]]];O=s['O'];m=raster(O,F);yy=YA+(np.arange(NY)+.5)/NY*(YB-YA);top=int((1.055-YA)/(YB-YA)*NY)
    hi=O[v][:,1].max();
    if hi>1.075: m[top:]=m[top-6:top].any(0)      # as open in front above as below
    tc=np.abs((np.arange(NT)+.5)/NT*2*np.pi-np.pi)>2.0;rows=m[:,tc].mean(1)>.6;m[np.ix_(rows,tc)]=True
    if hi>1.06 and coll is not None and len(coll)>4:      # a whole collar behind and at the sides, however ragged the old edge was: only the front may stand open
        ab=np.abs((np.arange(NT)+.5)/NT*2*np.pi-np.pi);t0=int((.985-YA)/(YB-YA)*NY);side=ab>.95
        if m[t0-8:t0][:,side].mean()>.8: m[t0:,side]=True
        from scipy.ndimage import binary_closing as BC
        w=NT//2+4;q=np.concatenate([m[t0:]]*3,1);m[t0:]=(BC(q,np.ones((3,15)),border_value=1)|q)[:,NT:2*NT]
    sd=sdm(m,(YB-YA)/NY*1.06,2*np.pi*.16/NT);lo=O[v][:,1].min();rt=np.hypot(O[v][:,0],O[v][:,2])[O[v][:,1]>hi-.02];rn=float(np.clip(np.min(rt)*.66 if hi>1.10 else .05,.066,.12))/BS
    cut=lambda x,y,z:at_tab(sd,np.arctan2(x,z),(dn(y)-YA)/(YB-YA))/BS
    dd=d/BS*.86;soft=dd<.03;B=noarm(TT);B.S=B.S+(part(TT,'l').S[:2] if lo<.80 else []);B.cap((0,1.34,-.046),(0,1.475,-.052),.046,.040,.05);cuts=[cut,lambda x,y,z:np.abs(x)-(SX+(.006 if arms_ else -.012)-.0*y)]
    if hi>1.10: cuts.append(neckhole(rn));cuts.append((lambda x,y,z:y-(1.4367-.27*z)) if coll is None else (lambda x,y,z:np.minimum(y-(coll[3]-.27*z),(1-np.sqrt((x/coll[0])**2+((z-coll[1])/coll[2])**2))*coll[0]*1.4)) if len(coll)<5 else (lambda x,y,z:y-(coll[3]-.27*z+.036*np.clip((x/coll[0])**2,0,1.3))-1.15*coll[0]*np.clip(np.sqrt((x/coll[0])**2+((z-coll[1])/coll[2])**2)-.80,0,None)))      # a clean ring round the neck, a little higher at the back
    V,N,F2=garment(B,lambda x,y,z:np.maximum(dd,.006)+.003*sm(1.0,1.30,y),cuts,(-.30,up_(lo)-.04,-.24),(.30,1.50,.28),.0070,folds=None if not soft else (lambda x,y,z:.0028*np.sin(y*62+np.abs(x)*22+z*9)*sm(1.16,1.05,y)*sm(.93,1.0,y)*(np.abs(x)>.03)))
    th=np.arctan2(V[:,0],V[:,2]);C,z=Old(s,v)(th,np.minimum(dn(V[:,1]),hi));return finish(V,N,F2,C,z,'trunk',off=d)
def sleeve_shell(s,cs,sd):
    # one sleeve out of its old parts (upper, lower), if they are of one stuff
    sg=1 if sd=='L' else -1;v=np.concatenate([c['v'] for c in cs]);O=s['O'][v].copy();ok=(s['g'][v][:,0]==1)&(s['D'][v]<8);y=O[:,1];lo,hi=y.min(),y[ok].max();f=prof(y[ok],s['D'][v][ok],lo,max(hi,lo+.02),20);ax=(.219*sg,0.)
    yl=ua(lo);top=hi>1.02;A=arms(TT);el=J_['foreL'][1];wd=f(lo)>.030;ytop=ua(min(hi,1.099)) if not top else 9
    off=lambda x,y_,z:np.maximum(f(np.clip(da(y_),lo,1.08))/BS*.80,.0055)*(1-.25*sm(1.30,1.42,y_))+.003
    def fo(x,y_,z):
        r=.0030*np.sin(y_*140+np.abs(x)*38)*sm(el+.10,el+.0,y_)*sm(el-.11,el-.02,y_)
        if wd: r=r+.006*np.sin(np.arctan2(z,np.abs(x)-SX)*6)*sm(el,yl,y_)
        return r
    cuts=[lambda x,y_,z:yl-y_,lambda x,y_,z:(SX-.052)-x*sg]
    if not top: cuts.append(lambda x,y_,z:y_-ytop)
    x0,x1=(SX-.09,.42) if sg>0 else (-.42,-(SX-.09));V,N,F2=garment(A,off,cuts,(x0,yl-.03,-.20),(x1,1.49 if top else ytop+.03,.20),.0068,folds=fo);th=np.arctan2(V[:,0]-SX*sg,V[:,2]);C,z=Old(s,v,ax,.10)(th,da(V[:,1]));return finish(V,N,F2,C,z,'arm',off=float(np.median(s['D'][v][ok])))
def leg_shell(s,cs,off0=None):
    # trousers, hose, leg plates: hips and both legs in one
    v=np.concatenate([c['v'] for c in cs]);O=s['O'][v];g=s['g'][v];lo,hi=O[:,1].min(),O[:,1].max();lim=(g[:,0]<2)&(s['D'][v]<8);f=prof(O[lim][:,1],s['D'][v][lim],lo,hi,20);S=Soft();S.S=noarm(TT).S+part(TT,'l').S;S.ell((0,.905,-.006),(.158,.115,.104),.05);S.cap((.070,.88,.0),(.082,.74,.004),.092,.082,.05,sym=1);yt,yb=up_(hi),up_(lo);kn=J_['shinL'][1]
    fo=lambda x,y,z:.0030*np.sin(y*105+np.abs(x)*50)*sm(kn+.12,kn+.05,y)*sm(kn-.12,kn-.02,y)
    legs=lambda x,y,z:np.where(y<.80,0,0)
    V,N,F2=garment(S,lambda x,y,z:np.clip(f(np.clip(dn(y),lo,hi))/BS*.84,.0055,.05)+.002,[lambda x,y,z:y-yt,lambda x,y,z:yb-y],(-.28,yb-.03,-.22),(.28,yt+.03,.24),.0078,folds=fo);x=np.abs(V[:,0]);sgn=np.sign(V[:,0]);y=dn(V[:,1]);tl=V[:,1]<J_['legL'][1]-.02;th=np.where(tl,np.arctan2(x-J_['legL'][0],V[:,2]),np.arctan2(x,V[:,2]))*sgn
    vl=v[(g[:,0]==1)&(s['O'][v][:,0]>0)];vt=v[g[:,0]!=1];C=np.zeros((len(V),3));z=np.zeros(len(V),int)
    if len(vl): c1,z1=Old(s,vl,(.095,0),.09)(np.abs(th),y);C[tl]=c1[tl];z[tl]=z1[tl]
    if len(vt)<4: vt=vl
    c2,z2=Old(s,vt,(0,0),.16)(th,y) if len(vt) else (c1,z1)
    if not len(vl): c1,z1=c2,z2;C[tl]=c1[tl];z[tl]=z1[tl]
    C[~tl]=c2[~tl];z[~tl]=z2[~tl];return finish(V,N,F2,C,z,'leg')
def boot_shell(s,cs,sd):
    sg=1 if sd=='L' else -1;v=np.concatenate([c['v'] for c in cs]);O=s['O'][v];g=s['g'][v];foot=g[:,0]==3;sh=(g[:,0]==1)&(s['D'][v]<8);hi=O[sh][:,1].max() if sh.any() else max(.10,O[:,1].max());f=prof(O[sh][:,1],s['D'][v][sh],min(.075,O[sh][:,1].min()),hi,12) if sh.any() and hi>.12 else (lambda y:np.full(np.shape(y),.014));yt=up_(hi);S=part(TT,'l')
    V,N,F2=garment(S,lambda x,y,z:np.clip(f(np.clip(dn(y),.075,hi))/BS*.84,.008,.045)*sm(.07,.13,y)+.012*(1-sm(.07,.13,y)),[lambda x,y,z:y-yt,lambda x,y,z:-y-.003,lambda x,y,z:-x*sg],(.0 if sg>0 else -.26,-.012,-.17),(.26 if sg>0 else 0,yt+.03,.25),.0066)
    lo_,hi_=np.array([.0396,0,-.098]),np.array([.1552,.116,.2206]);p=V*BS*np.array([sg,1,1]);vf=v[foot];vs=v[sh] if sh.any() else vf;C=np.zeros((len(V),3));z=np.zeros(len(V),int);low=V[:,1]<.115 if len(vf) else np.zeros(len(V),bool)
    if len(vf):
        Of=s['O'][vf]*np.array([sg,1,1]);a,b=Of.min(0),Of.max(0);q=p[low];a2,b2=q.min(0),q.max(0);t=a+(q-a2)/np.maximum(b2-a2,1e-5)*(b-a);K=cKDTree(Of);d,i=K.query(t,k=3);w=1/(d+.004)**2;w/=w.sum(1)[:,None];C[low]=(s['C'][vf[i]]*w[:,:,None]).sum(1);z[low]=s['z'][vf[i[:,0]]]
    up2=~low
    if up2.any(): c1,z1=Old(s,vs,(.095*sg,0),.08)(np.arctan2(V[:,0]-J_['footL'][0]*sg,V[:,2]),np.minimum(dn(V[:,1]),hi));C[up2]=c1[up2];z[up2]=z1[up2]
    return finish(V,N,F2,C,z,'foot')
def near(a,b,e=.17): return np.linalg.norm(np.array(a)-np.array(b))<e
def plan(s):
    # which old pieces become shells, and which stay
    lab,L=comps(s);shells=[];used=set()
    for c in L:
        m,b=c['modes'],c['bones'];n0=m.get(0,0);sp=np.isin(s['g'][c['v']][:,1],[0,1,2]).mean()
        if c['area']>.20 and n0>=40 and sp>.95 and c['off'] and c['off'][0]<.045 and c['hi'][1]>1.0: shells.append(('trunk',[c]));used.add(c['q'])
    for sd in ('L','R'):
        up=[c for c in L if c['modes'].get(1,0)>=24 and c['bones'][0] in('arm'+sd,) and c['area']>.075 and c['hi'][1]-c['lo'][1]>.09];fo=[c for c in L if c['modes'].get(1,0)>=24 and c['bones'][0]=='fore'+sd and c['area']>.05 and c['hi'][1]-c['lo'][1]>.10]
        up.sort(key=lambda c:c['off'][0]);fo.sort(key=lambda c:c['off'][0])
        for c in list(up):
            g=[c]
            for f in list(fo):
                if near(c['col'],f['col']) and f['hi'][1]>c['lo'][1]-.02 and f['lo'][1]<c['lo'][1]: g.append(f);fo.remove(f);break
            shells.append(('arm'+sd,g));used.update(q['q'] for q in g)
        for f in fo: shells.append(('arm'+sd,[f]));used.add(f['q'])
    lg=[c for c in L if c['q'] not in used and c['modes'].get(1,0)>=24 and c['bones'][0][:-1] in('leg','shin') and c['area']>.05 and c['lo'][1]>-.01];hips=[c for c in L if c['q'] not in used and c['modes'].get(0,0)>=20 and c['hi'][1]<.90 and c['area']>.05];feet=[c for c in L if c['modes'].get(3,0)>=20 and c['bones'][0][:4]=='foot' and c['area']>.02]
    boots=bool(feet) and not any(c['bones'][0][:3]=='leg' and c['hi'][1]>.5 for c in lg)
    if boots:
        for sd in ('L','R'):
            q=[c for c in feet if c['bones'][0][-1]==sd]+[c for c in lg if c['bones'][0][-1]==sd and (c['bones'][0]=='shin'+sd) and c['hi'][1]-c['lo'][1]>.05];big=max(q,key=lambda c:c['area'])
            if q: q=[c for c in q if c is big or near(c['col'],big['col'],.22)];shells.append(('foot'+sd,q));used.update(c['q'] for c in q)
    elif lg:
        q=[c for c in lg if c['area']>.09 or c['hi'][1]-c['lo'][1]>.2];th=[c for c in q if c['bones'][0][:3]=='leg'];sh=[c for c in q if c['bones'][0][:4]=='shin']
        if th:
            base=max(th,key=lambda c:c['area']);g=[c for c in th+sh+hips if near(c['col'],base['col'],.25)];shells.append(('leg',g));used.update(c['q'] for c in g)
    return lab,L,shells,used
def reskin(id,dirn='/home/claude/hd/people/fit/t'):
    s=load(dirn,id);lab,L,shells,used=plan(s);r=refit(s);new=[];coll=None;rings=[]
    for c in L:      # a ring round the neck
        if c['q'] in used or c['bones'][0]!='head' or not set(c['modes'])<={2} or c['hi'][1]>=1.37 or c['lo'][1]<=1.0: continue
        O=s['O'][c['v']];h=np.histogram(np.arctan2(O[:,0],O[:,2]),12,(-np.pi,np.pi))[0]
        if (h>0).sum()>=9:      # (laid where it will be further down: drawn in to the slimmer neck)
            if ringable(id,c,s): rings.append(c)
            q=.66 if c['hi'][1]<1.245 else .63;P=O*q/BS;low=O[:,1]<O[:,1].min()+.45*(O[:,1].max()-O[:,1].min());x=np.abs(P[low][:,0]).max();z0,z1=P[low][:,2].min()-.016/BS,P[low][:,2].max()-.016/BS;ty=up_(min(c['hi'][1],1.18))+max(c['hi'][1]-1.18,0)*.42/BS;by_=up_(min(c['lo'][1],1.18))+max(c['lo'][1]-1.18,0)*.42/BS;mid=min(ty-.010,by_+.045);e=(x+.011,(z0+z1)/2,(z1-z0)/2+.017,min(1.4367,mid+.27*z0));coll=e if coll is None or e[3]<coll[3] else coll
    tube=[c for c in L if c['bones'][0]=='head' and c['q'] not in used and 140<=len(c['v'])<=360 and c['area']<.045]      # (a band with a cord round its top was well made already)
    rings=[c for c in rings if not any(t['q']!=c['q'] and (abs(t['hi'][1]-c['hi'][1])<.012 or abs(t['lo'][1]-c['hi'][1])<.012) for t in tube)]
    if rings and coll is not None: coll=tuple(coll)+(1,)
    has_arm=any(k[:3]=='arm' for k,_ in shells)
    for k,g in shells:
        if k=='trunk': new.append(trunk_shell(s,g[0],g[0]['off'][0],has_arm,coll=coll))
        elif k[:3]=='arm': new.append(sleeve_shell(s,g,k[-1]))
        elif k=='leg': new.append(leg_shell(s,g))
        else: new.append(boot_shell(s,g,k[-1]))
    # collars drawn in to the slimmer neck
    P=r['P'];keepv=~np.isin(lab,list(used))
    for c in L:
        if c['q'] in used: continue
        if c['bones'][0]=='head' and set(c['modes'])<={2} and c['hi'][1]<1.37 and c['lo'][1]>1.0: v=c['v'];O=s['O'][v];q=.66 if c['hi'][1]<1.245 else .63;P[v,0]=O[:,0]*q;P[v,2]=O[:,2]*q-.016;P[v,1]=up_(np.minimum(O[:,1],1.18))*BS+np.maximum(O[:,1]-1.18,0)*.42
    s['rings']=[]
    if rings and coll is not None and any(k=='trunk' for k,_ in shells):
        E=rim(new)
        for k,c in enumerate(sorted(rings,key=lambda c:-c['hi'][1]) if E else []):
            v=c['v'];keepv[v]=False;C=s['C'][v];l=C.sum(1);zz=int(np.bincount(s['z'][v]).argmax());s['rings'].append(ring(np.median(C[l>=np.quantile(l,.45)],0),zz,E[0],E[1],(.017 if c['hi'][1]>1.172 else .009)-.009*k,.003+.0065*k))
    F=s['F'];rest=F[keepv[F[:,0]]];r['P']=P;lay_on(s,r,lab,used,new,rest);return s,r,new,rest,shells
NORING={'a_tabard_watch'}
def ringable(id,c,s):
    # a plain band of cloth: one colour, thin
    if id in NORING or c['hi'][1]>=1.20 or c['lo'][1]>=1.15 or len(c['v'])>200 or c['area']>.12: return False
    C=s['C'][c['v']];return float(C.std(0).mean())<.12
def neckr(th,y,off):
    # how far out one must go, in a direction and at a height, to stand clear of the neck and the shoulders
    HO=np.array([0,TT.J['head'][1]*BS+.006,.016],np.float32);ax=-.026;lo=np.full(len(th),.02);hi=np.full(len(th),.16)
    def d(r): p=np.stack([np.sin(th)*r,y,ax+np.cos(th)*r],1).astype(np.float32);return np.asarray(S_HEAD.at(((p-HO)/HU).astype(np.float32),False)[0])*HU-off
    for _ in range(22): m=(lo+hi)/2;q=d(m)<0;lo=np.where(q,m,lo);hi=np.where(q,hi,m)
    return (lo+hi)/2
def rim(new,n=36):
    # where the cloth ends round the neck: how high and how far out, in every direction
    P=np.concatenate([q['P'] for q in new if q['kind']=='trunk']).astype(float);x,y,z=P[:,0],P[:,1],P[:,2]+.026;r=np.hypot(x,z);m=(y>1.10)&(r<.125);th=np.arctan2(x,z)[m]%(2*np.pi);y,r=y[m],r[m];Y=np.full(n,np.nan);R=np.full(n,np.nan);b=(th/(2*np.pi)*n).astype(int)%n
    for i in range(n):
        q=(b==i)|(b==(i+1)%n)|(b==(i-1)%n)
        if q.sum()<4: continue
        Y[i]=np.quantile(y[q],.985);R[i]=np.median(r[q&(y>Y[i]-.007)])
    ok=~np.isnan(Y);k=np.arange(n)
    if ok.sum()<n*.6: return None
    f=lambda a:np.interp(k,np.concatenate([k[ok]-n,k[ok],k[ok]+n]),np.tile(a[ok],3));sm_=lambda a:np.fft.irfft(np.fft.rfft(f(a))*np.clip(1.4-np.arange(n//2+1)/5,0,1),n);return sm_(Y),sm_(R)
def ring(col,z,Y,R,tall,off,n=36):
    # a collar from beneath the edge of the cloth up to the neck, even all the way round
    th=np.arange(n)/n*2*np.pi;sm_=lambda a:np.fft.irfft(np.fft.rfft(a)*(np.arange(n//2+1)<6),n);yt=Y+tall;Rn=sm_(neckr(th,yt,.002));Rm=sm_(neckr(th,Y,.002));O=np.maximum(R,Rm+off+.004);rows=[]
    for dy,r in ((-.018,O-.009),(-.006,O-.0055),(.004,O*.6+(Rm+off)*.4+.001),(tall*.45,(Rm+Rn)/2+off+.0035),(tall-.0015,Rn+off+.0025),(tall,Rn+off+.0005),(tall-.0005,Rn+off-.0028),(tall-.012,(Rm+Rn)/2+off-.0036)): rows.append(np.stack([np.sin(th)*r,Y+dy,-.026+np.cos(th)*r],1))
    P=np.concatenate(rows).astype(np.float32);K=len(rows);F=[]
    for k in range(K-1):
        for i in range(n): a,b=k*n+i,k*n+(i+1)%n;c,d=a+n,b+n;F+=[(a,b,c),(b,d,c)]
    F=np.array(F,np.int32);N,_=trin(P.astype(float),F);out=np.stack([np.sin(th),0*th,np.cos(th)],1)
    if (N[3*n:4*n]*out).sum()<0: F=F[:,::-1];N=-N
    sh=np.concatenate([np.full(n,v) for v in (.70,.80,.94,1.,1.06,1.06,.86,.62)]);C=np.clip(np.array(col)[None]*sh[:,None],0,1);return dict(P=P,N=N.astype(np.float32),F=F.copy(),C=C.astype(np.float32),z=np.full(len(P),z,np.uint8))
def samples(P,N,F,n=9000):
    a=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1);g=np.random.default_rng(1);t=g.choice(len(F),n,p=a/a.sum());u,v=g.random(n),g.random(n);k=u+v>1;u[k],v[k]=1-u[k],1-v[k];A,B,C=F[t].T;w=1-u-v;f=np.cross(P[B]-P[A],P[C]-P[A]);nn=N[A]*w[:,None]+N[B]*u[:,None]+N[C]*v[:,None];nn/=np.maximum(np.linalg.norm(nn,axis=1),1e-6)[:,None];return P[A]*w[:,None]+P[B]*u[:,None]+P[C]*v[:,None],nn
def outof(p,K,Q,NN,k=5):
    d,i=K.query(p,k=k);w=1/(d+.002);w/=w.sum(1)[:,None];n=(NN[i]*w[:,:,None]).sum(1);n/=np.maximum(np.linalg.norm(n,axis=1),1e-6)[:,None];return ((p[:,None]-Q[i])*NN[i]).sum(2).mean(1),n,d[:,0]
def lay_on(s,r,lab,used,new,rest):
    # what lay outside the old shells lies outside the new ones
    if not new or not len(rest): return
    F=s['F'];sh=F[np.isin(lab[F[:,0]],list(used))];O=s['O'].astype(float);on,_=trin(O,F);qo,no=samples(O,on,sh);P=np.concatenate([q['P'] for q in new]).astype(float);N=np.concatenate([q['N'] for q in new]);o=0;G=[]
    for q in new: G.append(q['F']+o);o+=len(q['P'])
    qn,nn=samples(P,N,np.concatenate(G),16000);v=np.unique(rest);Ko,Kn=cKDTree(qo),cKDTree(qn);d0,_,a0=outof(O[v],Ko,qo,no);p=r['P'][v].astype(float);p0=p.copy()
    for _ in range(4): d1,n1,a1=outof(p,Kn,qn,nn);want=np.clip(d0*.8,.0042,.018);mv=np.where((d0>-.002)&(a0<.055)&((a1<.05)|(a1<.11)&(a0<.042)),np.clip(want-d1,-.03*(d0<.032),.03),0);p=p+n1*mv[:,None]
    # shared out over each loose piece
    nu,iw=weld(O[v]);ix=np.full(len(O),-1);ix[v]=np.arange(len(v));M,dg=lap(nu,iw,ix[rest]);cnt=np.bincount(iw,minlength=nu);d=p-p0;dw=np.stack([np.bincount(iw,d[:,k],nu)/cnt for k in range(3)],1)
    for _ in range(3): dw=np.where((np.linalg.norm(dw,axis=1)>=np.linalg.norm((M@dw)/dg[:,None],axis=1))[:,None],dw,.4*dw+.6*(M@dw)/dg[:,None])
    q=(p0+dw[iw]).astype(np.float32);nt=~np.isin(s['g'][v][:,0],[6,7])&((s['g'][v][:,0]!=2)|(q[:,1]<1.30))&(q[:,1]<1.36);q[nt]=outside(q[nt]);r['P'][v]=q
def outside(P,iw=None,least=.0035,deep=.035):
    # nothing worn may lie beneath the skin it was laid on
    p=P.astype(np.float32).copy()
    for _ in range(3):
        D,_n=TT.at((p/BS).astype(np.float32),False);D=np.asarray(D)*BS;m=(D<least)&(D>-deep)
        if not m.any(): break
        n=TT.normals((p[m]/BS).astype(np.float32));p[m]+=(n*np.minimum(least-D[m],.012)[:,None]).astype(np.float32)
    # and round the neck, which belongs to the head
    HO=np.array([0,TT.J['head'][1]*BS+.006,.016],np.float32);nk=(p[:,1]>1.12)&(p[:,1]<1.275)&(np.hypot(p[:,0],p[:,2])<.17)
    for _ in range(4):
        q=((p-HO)/HU).astype(np.float32);D=np.asarray(S_HEAD.at(q,False)[0])*HU;m=nk&(D<least)&(D>-.03)
        if not m.any(): break
        n=S_HEAD.normals(q[m]);n[:,1]=0;l=np.maximum(np.linalg.norm(n,axis=1),.25)[:,None];p[m]+=(n/l*np.minimum(least-D[m],.012)[:,None]).astype(np.float32)
    return p
def pack_view(id):
    s,r,new,rest,sh=reskin(id);o=[]
    for q in new: C=q['C'].copy();[C.__setitem__(q['z']==i,np.clip(C[q['z']==i]*2*np.array(TINT[i]),0,1.2)) for i in range(4)];o.append((q['P'],q['N'],C.astype(np.float32),q['F']))
    o.append((r['P'],r['N'],tinted(s),rest));return o,sh
if __name__=='__main__':
    import time;ims=[];views=dict(full=dict(yaws=(0,.9,2.9),W=330,H=560,ctr=(0,.86,0),size=1.86),top=dict(yaws=(0,.8,2.6),W=420,H=420,ctr=(0,1.04,0),size=.70))[sys.argv[2]]
    for a in sys.argv[3:]:
        o=[];t=time.time()
        for i in a.split('+'): q,sh=pack_view(i);o+=q;print(i,[(k,len(g)) for k,g in sh],round(time.time()-t,1))
        ims+=[shot(newbody()+o,y,.04,views['W'],views['H'],ctr=views['ctr'],size=views['size'],eye=8) for y in views['yaws']]
    print(sheet(ims,6,sys.argv[1]))
