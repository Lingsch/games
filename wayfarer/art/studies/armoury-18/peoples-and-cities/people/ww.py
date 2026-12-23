# ww.py: a smooth, simple head (no lids, no lips); the features are drawn on it by the shader. The first try at the Wind Waker manner.
import sys,json,base64;sys.path.insert(0,'/home/claude/hd/people')
from hair2 import *
import facepaint as FP
AZ,Y0,Y1,ZC=FP.AZ,FP.Y0,FP.Y1,FP.ZC
BW=dict(w=1.,crown=1.,deep=1.,facew=1.,cheek=1.,cheeky=0.,jaw=.25,jaww=1.,chin=1.,chinw=1.,chiny=.02,chinz=0.,brow=.3,browy=0.,nl=1.,nw=1.,nz=1.,nb=.7,hook=0.,tip=0.,neck=.80,age=0.,fat=0.,adam=0.)
def make_w(**kw):
    p=dict(BW);p.update(kw);S=Soft();e=S.ell;w,fw,jw,jq,cy,ck,ft=[p[k] for k in('w','facew','jaww','jaw','chiny','cheek','fat')]
    e((0,.635,-.055),(.350*w,.357*p['crown'],.392*p['deep']),0);e((0,.550,.055),(.318*w,.310,.300),.14)
    e((0,.350,.070),(.278*fw,.300,.272),.16);e((.135*fw,.345+p['cheeky'],.125),(.105*ck**.5,.085*ck**.5,.110*ck**.5),.16,sym=1)
    fj=1+.17*ft;S.chain([(.170*fw*jw*(1+.05*ft),.400,-.040),(.135*fw*jw*fj*(1+.18*jq),.245+cy*.5,.020),(.080*fw*jw*(1+.24*jq)*(1+.26*ft),.152+cy*.8-.008*ft,.120),(.030*p['chinw'],.116+cy,.172+p['chinz'])],[.110,.110+.008*jq+.008*ft,.104+.010*ft,.100+.004*ft],.17-.03*jq,sym=1)
    e((0,.200+cy*.7,.150),(.140*jw,.130,.150),.17);e((0,.084+cy,.214+p['chinz']),(.070*p['chinw'],.056*p['chin'],.068),.12);S.swell((0,.02+cy,.10),(.13,.06,.13),.055*ft)
    e((0,.225+cy*.4,.214),(.108,.090,.088),.13)
    by=.600+p['browy'];S.swell((.12,by-.012,.30),(.12,.040,.07),.010*p['brow'],sym=1)
    # a small nose, one clean wedge
    nl,nw,nz=p['nl'],p['nw'],p['nz'];ty=.312-.055*(nl-1)+p['tip']*.014;f0=fz(S,0,ty);tz=f0+.046*nz
    S.chain([(0,ty+.150*nl,fz(S,0,ty+.150*nl)-.020+.010*p['nb']),(0,ty+.070*nl,f0-.012+.016*nz*p['nb']+.016*p['hook']),(0,ty+.010,tz-.026*nw**.5)],[.015*nw**.5,.019*nw**.6,.027*nw**.7],.040);e((0,ty+.002,tz-.022),(.026*nw,.022,.024),.022);e((.020*nw,ty-.004,tz-.036),(.017*nw,.015,.022),.022,sym=1)
    a=p['age'];S.swell((.105,.262,.285),(.022,.050,.05),-.010*a,sym=1)
    nk=p['neck'];S.chain([(0,.20,-.062),(0,-.10,-.078),(0,-.36,-.104)],[.146*nk,.146*nk,.172*nk],.085);e((0,.13,-.140),(.118*nk,.25,.105),.12);S.swell((0,-.075,.07),(.045,.05,.05),.014*p['adam']);S.add(4,[0,-1,0,.30],.002,2);S.p=p;S.browy=by;S.nose=(ty,tz,nw);S.mouth=(.09,.186+cy*.45,fz(S,0,.186+cy*.45),.0);S.sm=.012;S.eye=(.15,.43,.2,.15);return S
def calm(S,V,F,it=26):
    # hard-edged shading shows every small bump: the skin's lean is shared out between neighbours, but for the nose
    from scipy.sparse import coo_matrix
    N=S.normals(V);n=len(V);i=np.concatenate([F[:,0],F[:,1],F[:,2],F[:,1],F[:,2],F[:,0]]);j=np.concatenate([F[:,1],F[:,2],F[:,0],F[:,0],F[:,1],F[:,2]]);M=coo_matrix((np.ones(len(i)),(i,j)),shape=(n,n)).tocsr();M.data[:]=1;d=np.asarray(M.sum(1)).ravel()[:,None];ty,tz,nw=S.nose;k=np.exp(-((V[:,0]/.070)**2+((V[:,1]-ty-.03)/.11)**2)**2)*(V[:,2]>.2);k=(.85*(1-k))[:,None]
    for _ in range(it): N=N*(1-k)+k*(M@N)/d;N/=np.linalg.norm(N,axis=1)[:,None]
    return N.astype(np.float32)
def mesh_w(S,h=.0075):
    V,F=S.mesh((-.50,-.32,-.56),(.50,1.08,.56),h);N=calm(S,V,F);a=np.arctan2(V[:,0],V[:,2]-ZC);uv=np.stack([.5+a/(2*AZ),(V[:,1]-Y0)/(Y1-Y0)],-1);return V,N,F,uv
def ear_w(S,size=1.15,point=0.):
    E=ear(1,point);v,f=E.mesh((-.05,-.14,-.08),(.07,.20+.06*point,.08),.0070);n=E.normals(v);out=[];a=.55;c,s=math.cos(a),math.sin(a);R=np.array([[c,0,-s],[0,1,0],[s,0,c]],np.float32);w=np.array([[.30,.425,-.055]],np.float32)
    for _ in range(14): d,N=S.at(w);w[:,0]-=(d-(-.004))*.9
    V=(v*size)@R.T+w;N=n@R.T;m=np.clip((.013-v[:,0])/.02,0,1)*(np.abs(v[:,1])<.06);C=1-m[:,None]*np.array([[.10,.32,.36]])
    for sd in (1,-1): out.append(((V*np.array([sd,1,1])).astype(np.float32),(N*np.array([sd,1,1])).astype(np.float32),C.astype(np.float32),f if sd>0 else f[:,::-1]))
    return out
b64=lambda a,t:base64.b64encode(np.ascontiguousarray(a,t).tobytes()).decode()
def pack(P,styles,skin,hair,face,ear_=dict(),flat=.55):
    # -> what the page needs to draw one head
    S=make_w(**P);V,N,F,uv=mesh_w(S);C=np.tile(np.array(skin,np.float32),(len(V),1));Hair.CAP=False;ha=np.array(hair,np.float32);hairy=[f for f in styles if 'beard' not in f.__name__]
    if hairy:      # the roots of the hair on the scalp
        q=V-C0;a=np.degrees(np.arctan2(np.abs(q[:,0]),q[:,2]));el=np.degrees(np.arcsin(np.clip(q[:,1]/np.linalg.norm(q,axis=1),-1,1)));L=hairline(32,27,-6,7,-33);ln=np.interp(a,np.arange(181),[L(v) for v in range(181)]);m=(el>ln+1)[:,None];C=np.where(m,ha*.80,C)
    P_=[(V,N,C,F,uv+np.array([1.,0]))]
    for v,n,c,f in ear_w(S,**ear_): P_.append((v,n,c*np.array(skin,np.float32),f,np.zeros((len(v),2))))
    for f in styles:
        for v,n,c,t,z,j in f(S): c=1+(c-c.mean())*(1-flat);P_.append((v,n,(c*ha),t,np.zeros((len(v),2))))
    o=0;Fs=[]
    for p in P_: Fs.append(np.asarray(p[3])+o);o+=len(p[0])
    cat=np.concatenate;return dict(P=b64(cat([p[0] for p in P_]),'<f4'),N=b64(cat([p[1] for p in P_]),'<f4'),C=b64(np.clip(cat([p[2] for p in P_]),0,1),'<f4'),U=b64(cat([p[4] for p in P_]),'<f4'),I=b64(cat(Fs),'<u4'),face=face)
