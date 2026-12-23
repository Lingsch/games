# drawn.py: a drawn face, after the first sixteen peoples: one round clean shape for the head, big inlaid eyes with a dark edge, bold brows, a small nose, a mouth that is a line.
import sys;sys.path.insert(0,'/home/claude/hd/people')
from hair2 import *
from look import shot,sheet
from PIL import Image,ImageDraw
B2=dict(w=1.,crown=1.,deep=1.,facew=1.,cheek=1.,cheeky=0.,jaw=.3,jaww=1.,chin=1.,chinw=1.,chiny=.02,chinz=0.,brow=0.,browy=0.,nl=1.,nw=1.,nz=1.,nb=.6,hook=0.,tip=0.,
 eyex=.142,eyey=.432,er=.170,eyew=1.,eyeh=1.,tilt=0.,hood=0.,mw=1.,my=0.,smile=.7,neck=.80,age=0.,fat=0.,adam=0.,lash=.4)
def make2(**kw):
    p=dict(B2);p.update(kw);S=Soft();e=S.ell;w,fw,jw,jq,cy,ck,ft=[p[k] for k in('w','facew','jaww','jaw','chiny','cheek','fat')]
    # one round shape: the skull, and the face running out of it with no hollows
    e((0,.615,-.050),(.362*w,.385*p['crown'],.400*p['deep']),0);e((0,.400,.045),(.335*fw,.300,.310),.20)
    e((.120*fw,.300+p['cheeky'],.095),(.175*fw*(.8+.2*ck),.150*(.85+.15*ck),.180),.18,sym=1)
    fj=1+.15*ft;S.chain([(.190*fw*jw,.380,-.040),(.160*fw*jw*fj*(1+.12*jq),.215+cy*.5,.010),(.100*fw*jw*(1+.24*jq)*(1+.2*ft),.140+cy*.8,.110),(.036*p['chinw'],.108+cy,.178+p['chinz'])],[.110,.112+.008*ft,.100+.008*ft,.090],.16-.03*jq,sym=1)
    e((0,.205+cy*.6,.150),(.165*jw,.140,.170),.18);e((0,.082+cy,.212+p['chinz']),(.074*p['chinw'],.060*p['chin'],.070),.11)
    S.swell((0,.02+cy,.10),(.13,.06,.13),.05*ft)
    by=.610+p['browy'];S.swell((.12,by-.010,.30),(.12,.040,.07),.016*p['brow'],sym=1)
    # the nose: a small clean wedge
    nl,nw,nz=p['nl'],p['nw'],p['nz'];ty=.330-.055*(nl-1)+p['tip']*.014;f0=fz(S,0,ty);tz=f0+.040*nz
    S.chain([(0,ty+.120*nl,fz(S,0,ty+.12*nl)-.022+.012*p['nb']),(0,ty+.050*nl,f0-.010+.018*nz*p['nb']+.014*p['hook']),(0,ty+.004,tz-.030*nw**.5)],[.020*nw**.5,.026*nw**.6,.036*nw**.7],.050)
    e((0,ty,tz-.026),(.036*nw,.030,.032),.030);e((.026*nw,ty-.006,tz-.040),(.022*nw,.020,.028),.030,sym=1)
    # the eyes: an oval let into the face, flush with it
    ex,ey,er=p['eyex'],p['eyey'],p['er'];ze=fz(S,ex,ey);ez=ze-er*.985;S.eye=(ex,ey,ez,er);aw=.47*p['eyew'];ah=.60*p['eyeh'];S.al=[ex,ey,ez,er-.006,-aw,aw,ah*(1-.35*p['hood']),ah,p['tilt'],0.,1.,.62,.62]
    e((ex,ey,ez),(er+.0015,)*3,.045,sym=1)
    a=p['age'];S.swell((.105,.262,.285),(.022,.050,.05),-.010*a,sym=1)
    for i in range(2): S.swell((0,.715+i*.050,.30-i*.02),(.12,.0070,.06),-.0045*a)
    mw=.105*p['mw'];my=.186+p['my']+cy*.45;S.mouth=(mw,my,fz(S,0,my),0.);S.sm=.020*p['smile'];S.nose=(ty,tz,nw);S.browy=by
    S.add(5,S.al,.004,1,1)
    nk=p['neck'];S.chain([(0,.20,-.060),(0,-.10,-.075),(0,-.36,-.100)],[.150*nk,.150*nk,.175*nk],.080);e((0,.14,-.130),(.120*nk,.24,.10),.12);S.swell((0,-.075,.07),(.045,.05,.05),.014*p['adam']);S.add(4,[0,-1,0,.30],.002,2);S.p=p;return S
def surf(S,x,y,off=0.):
    P=front(S,np.asarray(x,float),np.broadcast_to(np.asarray(y,float),np.shape(x)));_,N=S.at(P);N/=np.maximum(np.linalg.norm(N,axis=1),1e-6)[:,None];return P+N*off,N
def skin2(S,col,h=.0062):
    V,F=S.mesh((-.50,-.32,-.56),(.50,1.08,.56),h);ex,ey,ez,er=S.eye;r=np.sqrt((np.abs(V[:,0])-ex)**2+(V[:,1]-ey)**2+(V[:,2]-ez)**2);hid=r<er-.0005;F=F[~hid[F].any(1)];u=np.zeros(len(V),bool);u[F]=True;ix=np.cumsum(u)-1;V=V[u];F=ix[F].astype(np.int32);N=S.normals(V);return V,N,F
def tone(S,V,N,skin,blush=.5,lips=None,lipk=0.,freckle=0.,stubble=0.,hair=(.3,.2,.1),crisp=1.):
    # flat, clean colour: warm cheeks and nose, a little shade under the chin
    x,y,z=np.abs(V[:,0]),V[:,1],V[:,2];C=np.ones((len(V),3),np.float32)*np.array(skin,np.float32);g=lambda c,r,p=1.:np.exp(-(((x-c[0])/r[0])**2+((y-c[1])/r[1])**2)**p)*(z>.05);ex,ey=S.eye[:2];ty=S.nose[0];mw,my=S.mouth[:2]
    def mix(m,c): m=np.clip(m,0,1)[:,None];C[:]=C*(1-m)+C*np.array(c,np.float32)*m
    mix(blush*g((ex+.050,ey-.150),(.060,.036),1.+crisp),(1.04,.70,.66));mix(blush*.55*g((0,ty),(.050,.034)),(1.03,.80,.76));mix(.30*np.clip((.10-y)/.12,0,1),(.80,.70,.72))
    if stubble: mix(stubble*np.clip(1.3*g((0,.12),(.20,.13))+1.1*np.exp(-(((x-.20)/.09)**2+((y-.22)/.10)**2)),0,1)*(y<.28),(.74,.72,.78))
    if lipk: L=my+S.sm*np.clip(x/mw,0,1.2)**2;d=np.clip(1-(x/(mw*.82))**2,0,1);m=np.clip(np.minimum(L+.020*d**.6-y,y-L+.030*d**.7)/.006,0,1)*(x<mw*.82)*(z>.1);mix(m*lipk,lips)
    if freckle:
        r=np.random.default_rng(3)
        for a,b in np.stack([r.uniform(-.24,.24,26),r.uniform(.285,.372,26)],-1): mix(freckle*np.exp(-(((V[:,0]-a)/.0085)**2+((y-b)/.0085)**2)**2)*(z>.1),(.74,.56,.46))
    return C
def eyes2(S,iris=(.25,.45,.6),ir=.78,pr=.42,white=(.98,.97,.95),dark=(.13,.09,.13),lash=.4,edge=1.,low=.55,look=(0,0),spark=1.):
    ex,ey,ez,er=S.eye;al=S.al;aw=al[5];out=[];n=25;iris=np.array(iris,np.float32);R0=aw*ir/.62*.62   # the size of the iris goes with the width of the eye
    R=[0,R0*pr/ir*.98,R0*pr/ir*1.02,R0*.74,R0*.90,R0,R0*1.06,aw*1.7,1.4];Z=[4,4,2,3,2,1,0,0,0];pal=np.array([white,iris*.30,iris,np.minimum(1,iris*1.45+.12),dark],np.float32);seg=30
    for sd in (1,-1):
        c=np.array([sd*ex,ey,ez]);V=[(0,0,1.)];C=[4];F=[]
        for i,a in enumerate(R[1:]):
            for j in range(seg): t=2*math.pi*j/seg;V.append((math.sin(a)*math.sin(t),math.sin(a)*math.cos(t)*1.0,math.cos(a)));C.append(Z[i+1])
        for j in range(seg): F.append((0,1+(j+1)%seg,1+j))
        for i in range(len(R)-2):
            for j in range(seg): a=1+i*seg+j;b=1+i*seg+(j+1)%seg;F+=[(a,b,b+seg),(a,b+seg,a+seg)]
        V=np.array(V,np.float32);lx,ly=look;cy_,sy=math.cos(lx),math.sin(lx);cx_,sx=math.cos(ly),math.sin(ly);M=np.array([[cy_,0,sy],[0,1,0],[-sy,0,cy_]])@np.array([[1,0,0],[0,cx_,-sx],[0,sx,cx_]]);V=(V@M.T).astype(np.float32);col=pal[C];col=col*(1-.22*np.clip((V[:,1]-.30*al[6])/(.5*al[6]),0,1)*0)[:,None];out.append(((V*er+c).astype(np.float32),V,col.astype(np.float32),np.array(F,np.int32)))
        if spark:
            for az,el,a,b in ((-.12*1.0,.30*aw/.47*al[6]/.6,.105*spark,.120*spark),(.15,-.20*aw/.47,.050*spark,.055*spark)):
                P=[(az,el)]+[(az+a*math.sin(t),el+b*math.cos(t)) for t in np.linspace(0,2*math.pi,13)[:-1]];Q=onball(c,er*1.012,np.array([p[0] for p in P])+lx,np.array([p[1] for p in P])+0);out.append((Q.astype(np.float32),np.tile([[0,.3,.95]],(13,1)).astype(np.float32),np.full((13,3),1.25,np.float32),np.array([(0,1+(j+1)%12,1+j) for j in range(12)],np.int32)))
        # the dark edge: thick above, thin below
        m=33;az=np.linspace(-aw,aw,m);u,l=up_lo(al,az);t=np.linspace(0,1,m);M=np.array([sd,1,1],np.float32);c0=np.array([ex,ey,ez]);k=np.sin(np.pi*np.clip(t,.02,.98))**.5
        th=(.050+.055*lash*t)*edge*(.35+.65*k);wing=np.where(t>.88,(t-.88)/.12,0)*lash
        a=onball(c0,er+.0030,az,u-.030);b=onball(c0,er+.0075,az*(1+.05*edge)+wing*.06,u+th*.35+wing*.05);d=onball(c0,er+.0065,az*(1+.13*edge)+wing*.10,u+th+wing*.12);V,F=strip([a,b,d]);F=face_out(V,F,c0);V=V*M;G=F if sd>0 else F[:,::-1];out.append((V.astype(np.float32),smooth(V.astype(np.float32),G),np.tile(np.array(dark,np.float32),(len(V),1)),G))
        th=.030*low*edge*(.4+.6*k);a=onball(c0,er+.0030,az,l+.022);b=onball(c0,er+.0068,az*(1+.05*edge),l-th*.4);d=onball(c0,er+.0055,az*(1+.10*edge),l-th);V,F=strip([a,b,d]);F=face_out(V,F,c0);V=V*M;G=F if sd>0 else F[:,::-1];lc=np.array(dark,np.float32)*.55+.45*np.array((.55,.33,.30),np.float32) if low<.9 else np.array(dark,np.float32);out.append((V.astype(np.float32),smooth(V.astype(np.float32),G),np.tile(lc,(len(V),1)).astype(np.float32),G))
    return out
def mouth2(S,dark=(.34,.13,.13),th=.0062,curl=1.,open_=0.):
    mw,my,mz,_=S.mouth;n=25;x=np.linspace(-mw,mw,n);t=np.abs(x)/mw;y=my+S.sm*(t**2)*1.15-.004*(1-t**2)*0;k=np.sqrt(np.clip(1-t**6,0,1))*(.62+.38*(1-t**2));a,_=surf(S,x,y+th*k,.0016);m,_=surf(S,x,y,.0040);b,_=surf(S,x,y-th*k-open_*.10*(1-t**2)**.7,.0016);V,F=strip([a,m,b]);F=face_out(V,F,(0,my,mz-.6));out=[(V,smooth(V,F),np.tile(np.array(dark,np.float32),(len(V),1)),F)]
    if curl:      # the little tucks at the corners
        for sd in (1,-1):
            yy=np.linspace(-.0085,.0085,7)*curl;xx=np.full(7,sd*(mw+.002))-sd*.004*np.cos(yy/.0085/max(curl,.1)*1.4);w=.0036*np.sqrt(np.clip(1-(yy/.0095/max(curl,.1))**2,0,1));y1=my+S.sm*1.15+yy;a,_=surf(S,xx-w,y1,.0022);b,_=surf(S,xx+w,y1,.0022);V,F=strip([a,b]);F=face_out(V,F,(0,my,mz-.6));out.append((V,smooth(V,F),np.tile(np.array(dark,np.float32),(len(V),1)),F))
    return out
def brows2(S,hair,thick=1.,arch=.2,length=1.,drop=0.,ang=0.,rough=0.,bush=.4,inner=.052):
    out=[];n=15;t=np.linspace(0,1,n);ex,ey=S.eye[:2];x=inner+.190*length*t;top=ey+S.eye[3]*math.sin(S.al[6]);y0=max(S.browy-.02,top+.045)+drop;cy=y0+.030*np.sin(np.pi*np.clip(t*.95+.03,0,1))*(1+arch)-.018*t**2.2+ang*(t-.45)*.10
    w=.0225*thick*np.clip(t/.07,0,1)**.5*(1-.70*t**1.9);r=np.random.default_rng(5);jag=rough*r.uniform(-1,1,n)*.008
    L=[(cy-w,.0008),(cy-w*.55,.0085+.007*bush),(cy+w*.45+jag,.0100+.011*bush),(cy+w+jag*1.4,.0014)];rows=[surf(S,x,yy,o)[0] for yy,o in L];V,F=strip(rows);F=face_out(V,F,(.1,.5,0))
    for sd in (1,-1): W=(V*np.array([sd,1,1])).astype(np.float32);G=F if sd>0 else F[:,::-1];k=np.tile(np.concatenate([np.full(n,v) for v in (.80,.94,1.06,1.10)])[:,None],(1,3))*np.array(hair,np.float32);out.append((W,smooth(W,G),k.astype(np.float32),G))
    return out
def ears2(S,skin,size=1.2,point=0.):
    E=ear(1,point);v,f=E.mesh((-.05,-.14,-.08),(.07,.20+.06*point,.08),.0060);n=E.normals(v);out=[];a=.55;c,s=math.cos(a),math.sin(a);R=np.array([[c,0,-s],[0,1,0],[s,0,c]],np.float32);w=np.array([[.30,.425,-.055]],np.float32)
    for _ in range(14): d,N=S.at(w);w[:,0]-=(d-(-.004))*.9
    V=(v*size)@R.T+w;N=n@R.T;C=np.ones((len(V),3),np.float32)*np.array(skin,np.float32);m=np.clip((.013-v[:,0])/.02,0,1)*(np.abs(v[:,1])<.06);C=C*(1-m[:,None])+C*np.array([.92,.66,.60],np.float32)*m[:,None]
    for sd in (1,-1): out.append(((V*np.array([sd,1,1])).astype(np.float32),(N*np.array([sd,1,1])).astype(np.float32),C.astype(np.float32),f if sd>0 else f[:,::-1]))
    return out
def person(P={},skin=(.93,.71,.56),hair=(.34,.20,.11),eye={},paint={},brow={},mouth={},ear_=dict(size=1.2),styles=(crop,),h=.0062):
    S=make2(**P);V,N,F=skin2(S,skin,h);o=[(V,N,tone(S,V,N,skin,**paint),F)]+eyes2(S,**{'lash':S.p['lash'],**eye})+mouth2(S,**mouth)+brows2(S,hair,**brow)
    if ear_: o+=ears2(S,skin,**ear_)
    Hair.CAP=False
    for f in styles:
        for v,n,c,t,z,j in f(S): o.append((v,n,(c*np.array(hair,np.float32)).astype(np.float32),t))
    # the roots of the hair
    if styles and any('beard' not in f.__name__ for f in styles):
        q=V-C0;a=np.degrees(np.arctan2(np.abs(q[:,0]),q[:,2]));el=np.degrees(np.arcsin(np.clip(q[:,1]/np.linalg.norm(q,axis=1),-1,1)));L=hairline(32,27,-6,7,-33);ln=np.interp(a,np.arange(181),[L(v) for v in range(181)]);m=np.clip((el-ln)/4+.5,0,1)[:,None];o[0]=(V,N,(o[0][2]*(1-m)+m*np.array(hair,np.float32)*.62).astype(np.float32),F)
    return S,o
MAN=dict(P=dict(jaw=.7,jaww=1.10,chinw=1.30,chin=1.05,chiny=.010,eyeh=.80,eyew=.98,hood=.25,nl=1.1,nw=1.12,nz=1.25,mw=1.12,neck=.98,adam=.4,lash=.15,browy=-.012,cheek=.9),brow=dict(thick=1.45,arch=0.,ang=.10),paint=dict(blush=.35),hair=(.34,.20,.11),eye=dict(iris=(.27,.47,.66)))
WOM=dict(P=dict(facew=.98,jaww=.95,jaw=.05,chinw=.9,chiny=.030,eyeh=1.0,eyew=1.04,hood=.12,nl=.85,nw=.85,nz=.85,mw=.98,neck=.72,lash=1.),brow=dict(thick=.95,arch=.4),paint=dict(blush=.6,lips=(.98,.52,.52),lipk=.85,freckle=.5),hair=(.62,.22,.08),eye=dict(iris=(.30,.60,.34)),styles=(bun,))
OLD=dict(P=dict(age=1.,jaw=.4,eyeh=.72,hood=.6,nl=1.25,nw=1.35,nz=1.5,mw=1.05,neck=.86,lash=0.,browy=-.005,facew=.98),brow=dict(thick=1.7,arch=.1,rough=1.,bush=1.2),paint=dict(blush=.6),hair=(.92,.91,.88),skin=(.94,.74,.62),eye=dict(iris=(.42,.52,.60)),styles=(fringe,beard))
DARK=dict(P=dict(jaw=.4,jaww=1.02,chinw=1.1,chiny=.018,eyeh=.88,hood=.2,nl=1.,nw=1.45,nz=1.05,mw=1.1,neck=.9,lash=.3),brow=dict(thick=1.3),paint=dict(blush=.4),skin=(.48,.30,.20),hair=(.12,.09,.09),eye=dict(iris=(.38,.24,.12)),styles=(afro,shortbeard))
STOUT=dict(P=dict(fat=1.2,facew=1.12,jaww=1.10,jaw=.2,cheek=1.2,chinw=1.2,eyeh=.70,eyew=.9,hood=.3,nl=.95,nw=1.5,nz=1.35,mw=1.2,smile=1.2,neck=1.1,lash=.2),brow=dict(thick=1.2,arch=.5),paint=dict(blush=.8),skin=(.95,.72,.60),hair=(.75,.52,.24),eye=dict(iris=(.32,.40,.30)),styles=(bowl,handlebar))
ELDER=dict(P=dict(age=.9,facew=.95,jaww=.92,jaw=.1,chinw=.9,chiny=.026,eyeh=.80,hood=.45,nl=1.05,nw=1.1,nz=1.2,mw=1.0,neck=.72,lash=.5),brow=dict(thick=.8,arch=.5),paint=dict(blush=.7,lips=(.95,.60,.58),lipk=.6),skin=(.92,.74,.64),hair=(.80,.79,.80),eye=dict(iris=(.45,.36,.55)),styles=(lowbun,))
def go(L,out,yaws=(0,.5,1.35),W=330,H=380,cols=3,**k):
    ims=[]
    for q in L:
        S,o=person(**q)
        for y in yaws: ims.append(shot(o,y,.04,W,H,ctr=(0,.46,0),size=1.55,eye=4.5))
    print(sheet(ims,cols,out))
if __name__=='__main__': go((MAN,WOM,OLD,DARK,STOUT,ELDER),'/tmp/d1.png',(.12,.62),300,350,4)
