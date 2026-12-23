# export2.py OUT: everything the game needs for its people, in one file (folk.bin), but for the paint and the clothes
import sys,os,json,struct,gzip,time,warnings;warnings.filterwarnings('ignore');sys.path.insert(0,'/home/claude/hd/people')
import bodyparts as BP
from bodyparts import *
from feats import *
import hair as HR, facepaint as FP, tails as TL
import pyfqmr
BS,HU,HS=.845,.430,1.31;blob=bytearray();H={'v':2}
TN={'uint8':'u1','int8':'i1','uint16':'u2','int16':'i2'}
def put(a,t,c=0):
    # numbers into the file: each column as differences from the one before it, low bytes apart from high ones
    a=np.asarray(a);c=c or (a.shape[1] if a.ndim==2 else 1);a=np.ascontiguousarray(a.astype(t)).reshape(-1,c);w=a.dtype.itemsize;d=np.diff(a.astype(np.int64),axis=0,prepend=0);d=(d&(255 if w==1 else 65535)).astype('u1' if w==1 else '<u2').T.copy().view('u1');o=len(blob)
    if w==2: d=d.reshape(-1,2);blob.extend(d[:,0].tobytes());blob.extend(d[:,1].tobytes())
    else: blob.extend(d.tobytes())
    return [o,int(a.size),TN[a.dtype.name],c]
PS=.0004;pos=lambda V:put(np.clip(np.round(np.asarray(V)/PS),-32767,32767),np.int16);nor=lambda N:put(np.clip(np.round(np.asarray(N)*42)*3,-126,126),np.int8);col=lambda C:put(np.clip(np.round(np.asarray(C)*196),0,255),np.uint8);frac=lambda w:put(np.clip(np.round(np.asarray(w)*255),0,255),np.uint8)
def small(D):
    # a set of moves, in small numbers with one scale
    s=max(2e-4,float(np.abs(D).max())/120);return dict(s=round(s,8),d=put(np.round(D/s),np.int8))
def joinparts(P):
    V=[];N=[];C=[];F=[];o=0
    for v,n,c,f,*_ in P: V.append(v);N.append(n);C.append(c);F.append(np.asarray(f)+o);o+=len(v)
    return np.concatenate(V),np.concatenate(N),np.concatenate(C),np.concatenate(F)
# ---------- the head's corners ----------
base=headparts(S0,{});V0,N0,C0_,F0=joinparts(base);n=len(V0);wj,wl,wn=weights();j1=np.zeros((n,2),int);w1=np.zeros((n,2));role=np.zeros(n,int);o=0
for k,(v,nn,c,f,r,x) in enumerate(base):
    s=slice(o,o+len(v));role[s]={'skin':0,'hair':1,'dark':2}[r]
    if k==0: j1[s,0]=np.where(wn>.004,1,2);w1[s,0]=np.where(wn>.004,wn,wj);j1[s,1]=3;w1[s,1]=np.where(wn>.004,0,wl)
    elif x: j1[s,0]=JN.index(x[0]);w1[s,0]=x[1]
    o+=len(v)
sizes=[len(p[0]) for p in base];uv=np.zeros((n,2));q=FP.uvof(BV);q[:,0]=(.5+np.arctan2(BV[:,0],BV[:,2]-FP.ZC)/(2*FP.AZ)+.25)/1.5;uv[:len(BV)]=np.clip(q,0,1)
H['head']=dict(n=n,face=len(BV),parts=sizes,tri=put(F0,np.uint16),shade=col(C0_),role=put(role,np.uint8),uv=put(np.round(uv*65535),np.uint16),j=put(j1,np.uint8),w=frac(w1),joints=JN,pos=pos(V0),nor=nor(N0),marks=[round(float(x),5) for x in marks(S0)])
def headof(P,l): S=make(**P);v,nn,_,_=joinparts(headparts(S,l));assert len(v)==n;return S,v,nn
H['heads']={};HOST={}
for k in ORDER:
    K=KIN[k]
    for fem in (0,1):
        S,v,nn=headof({**K['P'],**(K['Q'] if fem else {})},K['M'] if fem else K['L']);H['heads'][k+('f' if fem else 'm')]=dict(pos=pos(v),nor=nor(nn),marks=[round(float(x),5) for x in marks(S)]);HOST[k,fem]=(S,v)
# ---------- the sliders of the face ----------
HM=[('facew',d_(facew=.86),d_(facew=1.16)),('facel',d_(chiny=.066),d_(chiny=-.036)),('cheek',d_(cheek=.55),d_(cheek=1.8)),('cheeky',d_(cheeky=-.036),d_(cheeky=.036)),('jaww',d_(jaww=.80),d_(jaww=1.26)),('jaw',None,d_(jaw=1.15)),('chinw',d_(chinw=.55),d_(chinw=2.0)),('chin',d_(chin=.70),d_(chin=1.5)),('chinz',d_(chinz=-.032),d_(chinz=.048)),
 ('headw',d_(w=.92),d_(w=1.09)),('crown',d_(crown=.91),d_(crown=1.09)),('eyer',d_(eyer=.118),d_(eyer=.180)),('eyex',d_(eyex=.133),d_(eyex=.170)),('eyey',d_(eyey=.410),d_(eyey=.466)),('tilt',d_(tilt=-.09),d_(tilt=.20)),('open',d_(open=.68),d_(open=1.10)),('hood',None,d_(hood=.95)),('sock',d_(sock=.1),d_(sock=2.3)),
 ('brow',d_(brow=-.6),d_(brow=2.3)),('browy',d_(browy=-.022),d_(browy=.040)),('browt',{},{},d_(brow=dict(thick=.30)),d_(brow=dict(thick=2.1,bush=.5))),('browa',{},{},d_(brow=dict(arch=-.55)),d_(brow=dict(arch=.75))),
 ('nl',d_(nl=.58),d_(nl=1.34)),('nw',d_(nw=.60),d_(nw=1.85)),('nz',d_(nz=.08),d_(nz=1.60)),('nb',d_(nb=.1),d_(nb=2.1)),('hook',d_(hook=-.8),d_(hook=1.4)),('tip',d_(tip=-1.4),d_(tip=1.7)),('mw',d_(mw=.68),d_(mw=1.52)),('lip',d_(lip=.42),d_(lip=1.6)),('smile',d_(smile=-.5),d_(smile=1.95)),('my',d_(my=-.021),d_(my=.021)),
 ('neck',d_(neck=.60),d_(neck=1.30)),('age',None,d_(age=1.)),('fat',None,d_(fat=1.)),('adam',None,d_(adam=1.7)),('snout',None,d_(snout=.35)),('ears',{},{},d_(ear=.72),d_(ear=1.5)),('point',None,{},None,d_(point=1.)),
 ('child',None,d_(w=1.02,facew=1.05,crown=1.02,cheek=1.35,chiny=.066,chinw=.80,jaww=.88,nl=.62,nw=.78,nz=.30,nb=.5,eyer=.166,eyey=.418,browy=.006,mw=.84,lip=.92,neck=.62))]
H['hm']=[];mk0=np.array(marks(S0))
for q in HM:
    k,lo,hi=q[:3];llo=q[3] if len(q)>3 else {};lhi=q[4] if len(q)>4 else {};e=dict(k=k)
    for s,P,l in (('lo',lo,llo),('hi',hi,lhi)):
        if P is None: continue
        S,v,_=headof(P,l or {});e[s]=dict(**small(v-V0),m=[round(float(x),5) for x in np.array(marks(S))-mk0])
    H['hm'].append(e)
# ---------- the eye ----------
v,f,z=eyeball(1.,1.,.5,20);H['eye']=dict(pos=pos(v),zone=put(z,np.uint8),tri=put(f,np.uint16),seg=20)
c=np.zeros(3);H['sparks']=[]
for az,el,a,b in ((.19,.22,.135,.155),(-.17,-.23,.055,.060)): Q=np.array([onball(c,1.012,np.array([az]),np.array([el]))[0]]+[onball(c,1.010,np.array([az+a*math.sin(t)]),np.array([el+b*math.cos(t)]))[0] for t in np.linspace(0,2*math.pi,9)[:-1]]);H['sparks'].append(dict(pos=pos(Q),tri=put([(0,1+(j+1)%8,1+j) for j in range(8)],np.uint16)))
# ---------- bodies ----------
nm,A,Bj,Wb=bodyweights();v0,n0=bodycarry(TB0);x,y,z=v0.T;arm=ISARM;
# how far round and along each corner lies, for the pattern of the skin
th=np.where(arm,np.arctan2(x-J0_['armL'][0],z),np.where(y<.86,np.arctan2(x-J0_['legL'][0],z),np.arctan2(x,z)));ru=np.where(arm,.040,np.where(y<.86,.060,.115));buv=np.stack([th*ru*BS/.70,y*BS/.486],-1)
H['body']=dict(n=len(DV),tri=put(DF,np.uint16),shade=col(bodyshade(TB0,v0,n0)),j=put(np.stack([A,Bj],-1),np.uint8),w=frac(Wb),joints=nm,pos=pos(v0*BS),nor=nor(n0),at={k:[round(float(x)*BS,5) for x in TB0.J[k]] for k in nm},uv=put(np.clip(np.round(buv*16384),-32767,32767),np.int16))
BM=[('sexm',None,d_(sex=0.)),('sexf',None,d_(sex=1.)),('fat',d_(thin=1.1),d_(fat=1.25)),('mass',d_(mass=-.55),d_(mass=1.25)),('sh',d_(sh=.86),d_(sh=1.18)),('hip',d_(hip=.86),d_(hip=1.18)),('bust',d_(sex=1.,bust=.45),d_(sex=1.,bust=2.))];H['bm']=[]
bF=bodycarry(body(sex=1.))[0]
for k,lo,hi in BM:
    e=dict(k=k)
    for s,P in (('lo',lo),('hi',hi)):
        if P is None: continue
        ref=bF if k=='bust' else v0;Jr=body(sex=1.).J if k=='bust' else J0_;T=body(**({'sex':.35}|P));v,_=bodycarry(T);e[s]=dict(**small((v-ref)*BS),at={q:[round(float(a-b)*BS,5) for a,b in zip(T.J[q],Jr[q])] for q in nm})
    H['bm'].append(e)
H['hands']=[]
for g in (0,1):
    v,nn,c,f,w=handpart(g);tipw=np.clip((-v[:,1]-.125)/.05,0,1) if g==0 else np.zeros(len(v));H['hands'].append(dict(pos=pos(v*HS),nor=nor(nn),shade=col(c),tri=put(f,np.uint16),w=frac(w),tip=frac(tipw)))
# ---------- hair, horns, ears, wings: pieces ----------
RO=dict(skin=0,hair=1,fix=2,horn=3,acc=4,acc2=5,dark=6);M1=np.array([-1,1,1],np.float32);from scipy.spatial import cKDTree
full0=np.concatenate([BV,BV*M1]);KT=cKDTree(full0);bd=np.concatenate([v0,v0*M1])*BS;KB=cKDTree(bd);NB_=len(v0)
def thin(p,cnt):
    V,N,C,F,r,j=p
    if len(F)<=cnt: return p
    q=pyfqmr.Simplify();q.setMesh(V.astype(np.float64),F.astype(np.int32));q.simplify_mesh(target_count=cnt,aggressiveness=4,preserve_border=True,verbose=False);v,f,_=q.getMesh();K=cKDTree(V);d,i=K.query(v,k=3);w=1/(d+.0004)**2;w/=w.sum(1)[:,None];nn=(N[i]*w[:,:,None]).sum(1);nn/=np.maximum(np.linalg.norm(nn,axis=1),1e-6)[:,None];return (v.astype(np.float32),nn.astype(np.float32),(C[i]*w[:,:,None]).sum(1).astype(np.float32),f.astype(np.int32),r if isinstance(r,str) else r[i[:,0]],j)
def piece(name,parts,mode,host,joint0=None):
    # mode 'skin': every corner goes with the skin beneath it; 'root': each loose part goes as one, with the skin at its root
    V=[];N=[];C=[];F=[];R=[];J=[];G=[];o=0;roots=[];joints=[];hv=host if host is not None else V0;fh=np.concatenate([hv[:len(BV)],hv[:len(BV)]*M1]) if mode!='body' else bd;K=cKDTree(fh)
    for p in parts:
        v,nn,c,f,r,j=p;j=joint0 or j
        if j in('ear','ant'): j=j+('L' if v[:,0].mean()>0 else 'R')
        if j not in joints: joints.append(j)
        V.append(v);N.append(nn);C.append(c);F.append(np.asarray(f)+o);R.append(np.full(len(v),RO[r]) if isinstance(r,str) else np.asarray(r));J.append(np.full(len(v),joints.index(j)));G.append((o,len(v),j));o+=len(v)
    V,N,C,F,R,J=[np.concatenate(a) for a in (V,N,C,F,R,J)];NH_=len(BV) if mode!='body' else NB_;grey=np.abs(C-C.mean(1)[:,None]).max()<.02;C=np.round(C*49)/49;e=dict(tris=len(F),pos=pos(V),shade=put(np.clip(np.round(C[:,:1] if grey else C)*1 if False else np.round((C[:,:1] if grey else C)*196),0,255),np.uint8),tri=put(F,np.uint16),joints=joints,mode=mode);
    if len(np.unique(R))>1: e['role']=put(R,np.uint8)
    else: e['rl']=int(R[0])
    if len(joints)>1: e['j']=put(J,np.uint8)
    enc=lambda i:np.where(i<NH_,i,i-NH_+32768)
    if mode=='skin':
        pass
    else:
        # one root for all that hangs on one joint (and one side)
        rid=np.zeros(len(V),int);key={}
        for a,m,j in G:
            v=V[a:a+m];sd=0 if abs(v[:,0].mean())<.03 else (1 if v[:,0].mean()>0 else -1);k=(j,sd)
            if k not in key: key[k]=len(key)
            rid[a:a+m]=key[k]
        for k,q in key.items():
            ix=np.nonzero(rid==q)[0];d,i=K.query(V[ix],k=1);near=ix[np.argsort(d)[:max(3,len(ix)//25)]];c=V[near].mean(0);d,i=K.query(c,k=4);w=1/(d+.01)**2;w/=w.sum();roots.append(dict(p=[round(float(x),5) for x in c],i=[int(x) for x in enc(i)],w=[round(float(x),4) for x in w],j=joints.index(k[0])))
        e['rid']=put(rid,np.uint8);e['roots']=roots
    if name.startswith(('hair','beard')) or joint0 in('hair','beard'):
        d,i=KT.query(V,k=1);beard=joint0=='beard';fall=np.clip((.33-V[:,1])/.55,0,1) if beard else np.clip((.30-V[:,1])/.6,0,1)*np.clip((d-.05)/.08,0,1);e['cloth']=frac(fall*.55)
    elif joints[0]=='tail' or joints[0].startswith('wing'):
        r0=np.array(roots[0]['p']);d=np.linalg.norm(V-r0,axis=1);e['tw']=frac(np.clip(d/d.max(),0,1))
    return e
H['pieces']={};H['feats']={};t=time.time()
RIGID={'gills','beak','ears','horns','tusks','fins','teeth','frill','feelers','cap','key','rims'}
def build(calls,S,body_):
    o=[]
    for f,a in calls:
        o+=f(**a) if f in(tail,wings,backkey,twigs) else f(S,**a)
    return o
LIM=dict(ear_leaf=420,ear_beast=420,beak=900,stones=2600,cogs=1200)
for k in ORDER:
    H['feats'][k]=[]
    for g,title,opts,dm,df in FEATS[k]:
        L=[]
        for i,(nme,calls) in enumerate(opts):
            id=None
            if calls:
                id=f'{k}.{g}.{i}';S,hv=HOST[k,0];bdy=all(f in(tail,wings,backkey,twigs) for f,_ in calls);out=[];lt=[]
                for f,a in calls:
                    ps=build([(f,a)],S,bdy);lim=LIM.get(f.__name__)
                    if lim: ps=[thin(p,max(60,lim//(2 if len(ps)>1 and f.__name__!='stones' else 1)) if f.__name__!='stones' else max(40,2600//len(ps))) for p in ps]
                    out+=ps;pass
                md='body' if bdy else 'root' if g in RIGID else 'skin';H['pieces'][id]=piece(id,fuse(out) if all(isinstance(p[4],str) for p in out) and md=='skin' else out,md,None if bdy else hv);H['pieces'][id]['host']=k+'m'
            L.append([nme,id])
        H['feats'][k].append(dict(k=g,title=title,opts=L,m=dm,f=df))
print('pieces',len(H['pieces']),sum(p['tris'] for p in H['pieces'].values()),round(time.time()-t,1),'s')
H['kin']={k:dict(skin=KIN[k]['skin'],hair=KIN[k]['hair'],acc=KIN[k]['acc'],acc2=KIN[k]['acc2'],horn=KIN[k]['horn'],eye=KIN[k]['eye'],iris=KIN[k].get('iris',.62),pupil=KIN[k].get('pupil',.30),nose=KIN[k].get('nosec'),mask=bool(KIN[k].get('mask'))) for k in ORDER};H['order']=ORDER;H['PS']=PS;H['HU']=HU;H['up']=round(TB0.J['head'][1]*BS+.006,5);H['hz']=.016
exec(open('/home/claude/hd/people/styles.py').read());H['styles']=[dict(k=k,n=nme,s=sx,j=j) for k,nme,sx,j,_ in STYLES]
def save(H,name):
    h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);raw=struct.pack('<4sI',b'FOLK',len(h))+h+bytes(blob);z=gzip.compress(raw,9,mtime=0);open(out+'/'+name,'wb').write(z);print(name,'raw',len(raw)//1024,'KB, zipped',len(z)//1024,'KB, header',len(h)//1024,'KB')
out=sys.argv[1] if len(sys.argv)>1 else WD;save(H,'folk.bin')
HR.Hair.CAP=False
import vis
HEADB=[(BV,BF),(BV*np.array([-1,1,1],np.float32),BF[:,::-1].copy())]
for tag,seg,six in (('hair',.80,True),('hairlite',.56,False)):
    blob=bytearray();Q={};HR.Hair.SEG,HR.Hair.SIX=seg,six
    for k,nme,sx,j,fn in STYLES: Q[k]=piece(k,[(V,N,C,F,'hair',jj) for V,N,C,F,_,jj in vis.shed(fn(S0),HEADB,least=2 if six else 4)],'skin',V0,j);Q[k]['host']='base'
    print(tag,[(k,Q[k]['tris']) for k in Q]);save(dict(v=2,pieces=Q),tag+'.bin')
