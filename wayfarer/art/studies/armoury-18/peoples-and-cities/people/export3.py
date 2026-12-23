# export3.py OUT: the sixteen peoples for the game: folk.bin (heads, bodies, sliders, hands, parts), hair.bin and hairlite.bin, the coats and the paint
import sys,os,json,struct,gzip,time,warnings;warnings.filterwarnings('ignore');sys.path.insert(0,'/home/claude/hd/people')
from feats3 import *
import bodyparts as BP, hair as HR, facepaint as FP, vis
from bodyparts import bodycarry,bodyweights,bodyshade,handpart,DV,DF,ISARM,TB0,J0_,body
import pyfqmr
from PIL import Image
BS,HU,HS=.845,.430,1.31;blob=bytearray();H={'v':3};out=sys.argv[1] if len(sys.argv)>1 else WD;os.makedirs(out+'/war',exist_ok=True)
TN={'uint8':'u1','int8':'i1','uint16':'u2','int16':'i2'}
def put(a,t,c=0):
    a=np.asarray(a);c=c or (a.shape[1] if a.ndim==2 else 1);a=np.ascontiguousarray(a.astype(t)).reshape(-1,c);w=a.dtype.itemsize;d=np.diff(a.astype(np.int64),axis=0,prepend=0);d=(d&(255 if w==1 else 65535)).astype('u1' if w==1 else '<u2').T.copy().view('u1');o=len(blob)
    if w==2: d=d.reshape(-1,2);blob.extend(d[:,0].tobytes());blob.extend(d[:,1].tobytes())
    else: blob.extend(d.tobytes())
    return [o,int(a.size),TN[a.dtype.name],c]
PS=.0004;pos=lambda V:put(np.clip(np.round(np.asarray(V)/PS),-32767,32767),np.int16);nor=lambda N:put(np.clip(np.round(np.asarray(N)*42)*3,-126,126),np.int8);col=lambda C:put(np.clip(np.round(np.asarray(C)*196),0,255),np.uint8);frac=lambda w:put(np.clip(np.round(np.asarray(w)*255),0,255),np.uint8)
def small(D): s=max(2e-4,float(np.abs(D).max())/120);return dict(s=round(s,8),d=put(np.round(D/s),np.int8))
r5=lambda a:[round(float(x),5) for x in a]
# ---------- the head's corners ----------
wj,wl,wn=weights();EVn=len(EV);n=len(BV)+EVn;F0=np.concatenate([BF,EF+len(BV)]);j1=np.zeros((n,2),int);w1=np.zeros((n,2));nb_=len(BV);j1[:nb_,0]=np.where(wn>.004,1,2);w1[:nb_,0]=np.where(wn>.004,wn,wj);j1[:nb_,1]=2;w1[:nb_,1]=0
uv=np.zeros((n,2));uv[:nb_]=(FP.uvof()+.25)/1.5;assert uv.min()>=0 and uv.max()<=1,(uv.min(0),uv.max(0))
def headof(S,V,N,size,point=0.): v,nn,c,_=earpart(S,size,point);return np.concatenate([V,v]),np.concatenate([N,nn]),c
V0,N0=BV,calm(S0,BV,BF);V0,N0,ec=headof(S0,V0,N0,1.);C0_=np.ones((n,3));C0_[nb_:]=ec
H['head']=dict(n=n,face=nb_,tri=put(F0,np.uint16),shade=col(C0_),uv=put(np.round(uv*65535),np.uint16),j=put(j1,np.uint8),w=frac(w1),joints=JN,pos=pos(V0),nor=nor(N0),marks=r5(marks(S0)))
H['heads']={};HOST={}
for k in ORDER:
    for f in (0,1):
        S,V,N=headgrid(k,f);v,nn,_=headof(S,V,N,1. if k in('human','deepforge') else .01);H['heads'][k+'mf'[f]]=dict(pos=pos(v),nor=nor(nn),marks=r5(marks(S)));HOST[k,f]=(S,V)
# ---------- the sliders of the face ----------
d_=dict
HM=[('facew',d_(facew=.86),d_(facew=1.16)),('facel',d_(chiny=.066),d_(chiny=-.036)),('cheek',d_(cheek=.55),d_(cheek=1.8)),('cheeky',d_(cheeky=-.036),d_(cheeky=.036)),('jaww',d_(jaww=.80),d_(jaww=1.26)),('jaw',None,d_(jaw=1.15)),('chinw',d_(chinw=.55),d_(chinw=2.0)),('chin',d_(chin=.70),d_(chin=1.5)),('chinz',d_(chinz=-.032),d_(chinz=.048)),
 ('headw',d_(w=.92),d_(w=1.09)),('crown',d_(crown=.91),d_(crown=1.09)),('brow',d_(brow=-.6),d_(brow=2.6)),('nl',d_(nl=.58),d_(nl=1.40)),('nw',d_(nw=.60),d_(nw=1.90)),('nz',d_(nz=.10),d_(nz=1.75)),('nb',d_(nb=.0),d_(nb=2.1)),('hook',d_(hook=-.8),d_(hook=1.5)),('tip',d_(tip=-1.4),d_(tip=1.7)),
 ('neck',d_(neck=.60),d_(neck=1.30)),('age',None,d_(age=1.)),('fat',None,d_(fat=1.)),('adam',None,d_(adam=1.7)),('ears',d_(_ear=.72),d_(_ear=1.5)),('point',None,d_(_point=1.)),('child',None,d_(w=1.02,facew=1.05,crown=1.02,cheek=1.35,chiny=.066,chinw=.80,jaww=.88,nl=.62,nw=.78,nz=.30,nb=.5,neck=.62))]
H['hm']=[];mk0=np.array(marks(S0))
for k,lo,hi in HM:
    e=dict(k=k)
    for s,P in (('lo',lo),('hi',hi)):
        if P is None: continue
        P=dict(P);e_,pt=P.pop('_ear',1.),P.pop('_point',0.);S=make(**P);V=settle(S0,BV,S,carry(S0,BV,S,QB),MID);v,_,_=headof(S,V,N0[:nb_],e_,pt);e[s]=dict(**small(v-V0),m=r5(np.array(marks(S))-mk0))
    H['hm'].append(e)
# ---------- bodies ----------
nm,A,Bj,Wb=bodyweights();v0,n0=bodycarry(TB0);x,y,z=v0.T;NBH=len(DV)
H['body']=dict(n=NBH,tri=put(DF,np.uint16),shade=col(bodyshade(TB0,v0,n0)),j=put(np.stack([A,Bj],-1),np.uint8),w=frac(Wb),joints=nm,pos=pos(v0*BS),nor=nor(n0),at={k:r5(np.array(TB0.J[k])*BS) for k in nm})
H['bodies']={}
for k in ORDER:
    for f in (0,1): T=body(**{'sex':float(f),**F_[k][f].get('P',{})});v,_=bodycarry(T);H['bodies'][k+'mf'[f]]=dict(**small((v-v0)*BS),at={q:r5((np.array(T.J[q])-np.array(J0_[q]))*BS) for q in nm})
BM=[('fat',d_(thin=1.1),d_(fat=1.25)),('mass',d_(mass=-.55),d_(mass=1.25)),('sh',d_(sh=.86),d_(sh=1.18)),('hip',d_(hip=.86),d_(hip=1.18)),('bust',d_(sex=1.,bust=.45),d_(sex=1.,bust=2.)),('limb',d_(armw=.82,farw=.82,legw=.86),d_(armw=1.45,farw=1.45,legw=1.20))];H['bm']=[];bF=bodycarry(body(sex=1.))[0]
for k,lo,hi in BM:
    e=dict(k=k)
    for s,P in (('lo',lo),('hi',hi)): ref=bF if k=='bust' else v0;Jr=body(sex=1.).J if k=='bust' else J0_;T=body(**({'sex':.35}|P));v,_=bodycarry(T);e[s]=dict(**small((v-ref)*BS),at={q:r5((np.array(T.J[q])-np.array(Jr[q]))*BS) for q in nm})
    H['bm'].append(e)
H['hands']=[]
for g in (0,1):
    v,nn,c,f,w=handpart(g);tipw=np.clip((-v[:,1]-.125)/.05,0,1) if g==0 else np.zeros(len(v));sc=np.array([1.08,.90,1.10]) if g==0 else np.ones(3);H['hands'].append(dict(pos=pos(v*HS*sc),nor=nor(nn),shade=col(.75+.25*c),tri=put(f,np.uint16),w=frac(w),tip=frac(tipw)))
# ---------- pieces ----------
RO=dict(skin=0,hair=1,fix=2,horn=3,acc=4,acc2=5,dark=6,x1=7,x2=8,x3=9,x4=10);M1=np.array([-1,1,1],np.float32)
full0=np.concatenate([BV,BV*M1]);KT=cKDTree(full0);bd=np.concatenate([v0,v0*M1])*BS;KB=cKDTree(bd)
def thin(p,cnt):
    V,N,C,F,r,j=p
    if len(F)<=cnt: return p
    # corners that lie on one spot are one (or the thinning would tear the piece), unless its sides are meant to be flat
    flat=len(np.unique(np.round(V*5000).astype(int),axis=0))<len(V)*.7
    if flat: return p
    q=pyfqmr.Simplify();q.setMesh(V.astype(np.float64),F.astype(np.int32));q.simplify_mesh(target_count=int(cnt),aggressiveness=4,preserve_border=True,verbose=False);v,f,_=q.getMesh()
    if len(f)<4: return p
    K=cKDTree(V);d,i=K.query(v,k=3);w=1/(d+.0004)**2;w/=w.sum(1)[:,None];nn=(N[i]*w[:,:,None]).sum(1);nn/=np.maximum(np.linalg.norm(nn,axis=1),1e-6)[:,None];return (v.astype(np.float32),nn.astype(np.float32),(C[i]*w[:,:,None]).sum(1).astype(np.float32),f.astype(np.int32),r,j)
BUD=dict(gills=3400,tail=1500,beak=900,crest=1000,down=900,limb=1000,mane=2200,chin=500,tusks=560,crown=3400,planks=2400,skirt=1000,horns=700,feelers=1000,fur=1100,knobs=360,ears=460,top=1100,visor=420,key=1500,frill=900)
def shedto(parts,B):
    T=sum(len(p[3]) for p in parts)
    return parts if T<=B else [thin(p,max(14,len(p[3])*B/T)) for p in parts]
GROUP={'horns','tusks','crown','cap','top','visor','wings','tail','key','feelers','ears','gills','beak','mane!','knobs'}
def piece(parts,mode,host,joint0=None,group=False,cloth=False):
    # 'skin': every corner goes with the skin beneath it; 'root' (on the head) and 'body': each loose part, or each group, goes as one, with the skin at its root
    V=[];N=[];C=[];F=[];R=[];J=[];G=[];o=0;roots=[];joints=[];hv=host if host is not None else V0;fh=np.concatenate([hv[:nb_],hv[:nb_]*M1]) if mode!='body' else bd;K=cKDTree(fh);NH_=nb_ if mode!='body' else NBH
    for p in parts:
        v,nn,c,f,r,j=p;j=joint0 or j;ever=j[-1]=='!';j=j.rstrip('!')
        if j in('ear','ant'): j=j+('L' if v[:,0].mean()>0 else 'R')
        if j not in joints: joints.append(j)
        c=flatten(np.asarray(c,np.float32)) if r!='fix' else np.asarray(c,np.float32);V.append(v);N.append(nn);C.append(c);F.append(np.asarray(f)+o);R.append(np.full(len(v),RO[r]));J.append(np.full(len(v),joints.index(j)));G.append((o,len(v),j,ever));o+=len(v)
    V,N,C,F,R,J=[np.concatenate(a) for a in (V,N,C,F,R,J)];grey=np.abs(C-C.mean(1)[:,None]).max()<.03;C=np.round(C*49)/49;e=dict(tris=len(F),pos=pos(V),**({'nor':nor(N)} if mode!='skin' else {}),shade=put(np.clip(np.round((C[:,:1] if grey else C)*196),0,255),np.uint8),tri=put(F,np.uint16),joints=joints,mode=mode)
    if len(np.unique(R))>1: e['role']=put(R,np.uint8)
    else: e['rl']=int(R[0])
    if len(joints)>1: e['j']=put(J,np.uint8)
    enc=lambda i:np.where(i<NH_,i,i-NH_+32768)
    if mode!='skin':
        rid=np.zeros(len(V),int);key={}
        ev={}
        for q,(a,m,j,ever) in enumerate(G):
            v=V[a:a+m];sd=0 if abs(v[:,0].mean())<.03 else (1 if v[:,0].mean()>0 else -1);k=(j,sd) if group or j[:4]=='wing' or j in('tail','key') else (j,q)
            if k not in key: key[k]=len(key)
            rid[a:a+m]=key[k];ev[key[k]]=1 if ever or j[:4]=='wing' or j in('tail','key') else 0
        for k,q in key.items():
            ix=np.nonzero(rid==q)[0];d,i=K.query(V[ix],k=1);near=ix[np.argsort(d)[:max(3,len(ix)//25)]];c=V[near].mean(0);d,i=K.query(c,k=4);w=1/(d+.01)**2;w/=w.sum();roots.append([r5(c),[int(x) for x in enc(i)],[round(float(x),3) for x in w],joints.index(k[0]),ev[q]])
        assert len(roots)<256,len(roots);e['rid']=put(rid,np.uint8);e['roots']=roots
    if cloth: d,i=KT.query(V,k=1);beard=joint0=='beard';fall=np.clip((.33-V[:,1])/.55,0,1) if beard else np.clip((.30-V[:,1])/.6,0,1)*np.clip((d-.05)/.08,0,1);e['cloth']=frac(fall*.55)
    elif joints[0]=='tail': r0=np.array(roots[0][0]);d=np.linalg.norm(V-r0,axis=1);e['tw']=frac(np.clip(d/d.max(),0,1))
    return e
H['pieces']={};H['feats']={};t=time.time()
for k in ORDER:
    H['feats'][k]=[]
    for g,title,opts,dm,df in FE[k]:
        L=[]
        for i,(nme,hp,bp) in enumerate(opts):
            ids=[];S,hv=HOST[k,0];B=BUD.get(g,1300);ph=[p for q in hp for p in q(S)];pb=[p for q in bp for p in q()];T=max(1,sum(len(p[3]) for p in ph+pb))
            for tag,ps,md in (('h',ph,'root'),('b',pb,'body')):
                if not ps: continue
                ps=shedto(ps,B*sum(len(p[3]) for p in ps)/T) if T>B else ps;id=f'{k}.{g}.{i}{tag}';H['pieces'][id]=piece(ps,md,hv if md=='root' else None,group=g in GROUP);H['pieces'][id]['host']=k+'m';ids.append(id)
            L.append([nme,*ids])
        H['feats'][k].append(dict(k=g,t=title,o=L,m=dm,f=df))
print('pieces',len(H['pieces']),sum(p['tris'] for p in H['pieces'].values()),round(time.time()-t,1),'s')
# ---------- who they are ----------
KEEP=('skin','hair','acc','acc2','horn','ca','cb','cc','x1','x2','x3','x4');H['kin']={}
for k in ORDER:
    R=RACE[k];q=F_[k];e=dict(c={a:R['col'][a] for a in KEEP if a in R['col']},m=R['m'],coat=1 if k in MASK else 0)
    if 'f' in R: e['f']={a:v for a,v in R['f'].items() if v!=R['m'].get(a)}
    e['b']=[{a:q[f][a] for a in ('h','head','hand','leg','arm','nk','fwd') if a in q[f]}|({'nk':NK[k]} if 'nk' not in q[f] else {}) for f in (0,1)]
    for a in ('handc','footc','bodyc'):
        if a in q[0]: e[a]=q[0][a]
    H['kin'][k]=e
H['order']=ORDER;H['PS']=PS;H['HU']=HU;H['up']=round(TB0.J['head'][1]*BS+.006,5);H['hz']=.016
exec(open('/home/claude/hd/people/styles.py').read());H['styles']=[dict(k=k,n=nme,s=sx,j=j) for k,nme,sx,j,_ in STYLES]
def save(H,name): h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);raw=struct.pack('<4sI',b'FOLK',len(h))+h+bytes(blob);z=gzip.compress(raw,9,mtime=0);open(out+'/'+name,'wb').write(z);print(name,'raw',len(raw)//1024,'KB, zipped',len(z)//1024,'KB, header',len(h)//1024,'KB',flush=True)
save(H,'folk.bin');what=sys.argv[2] if len(sys.argv)>2 else 'all'
if what in('all','hair'):
    HR.Hair.CAP=False;HEADB=[(BV,BF),(BV*np.array([-1,1,1],np.float32),BF[:,::-1].copy())]
    for tag,seg,six in (('hair',.80,True),('hairlite',.56,False)):
        blob=bytearray();Q={};HR.Hair.SEG,HR.Hair.SIX=seg,six
        for k,nme,sx,j,fn in STYLES: Q[k]=piece([(V,N,C,F,'hair',jj) for V,N,C,F,_,jj in vis.shed(fn(S0),HEADB,least=2 if six else 4)],'skin',V0,j,cloth=True);Q[k]['host']='base'
        print(tag,[(k,Q[k]['tris']) for k in Q]);save(dict(v=3,pieces=Q),tag+'.bin')
if what in('all','coat'):
    for k in ORDER:
        if k in MASK: c=coatmap(k,0);o=Image.new('L',(512*3,512));[o.paste(Image.fromarray((np.clip(m,0,1)*255).astype(np.uint8)),(i*512,0)) for i,m in enumerate(c)];o.save(f'{out}/coat-{k}.webp',quality=86,method=6);print(k,os.path.getsize(f'{out}/coat-{k}.webp'),end=' ')
