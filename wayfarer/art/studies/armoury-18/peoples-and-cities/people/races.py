# races.py: the sixteen peoples, each from its own first design: the shape of the head, what is drawn on it, its markings, its parts, its build.
import sys;sys.path.insert(0,'/home/claude/hd/people')
from kin import *
import head as HD
RC=lambda h:tuple(round(float(v),4) for v in hx3(h))
def done(S,eye=(.150,.425,1.),mouth=(.180,1.),nose=(.31,1.),brow=.60,neck=.8,nz=(-.062,-.078,-.104),p=None,snub=None):
    # the neck, and where the features lie: eye (x, y, size), mouth (y, size), nose (y, width)
    nk=neck;S.chain([(0,.22,nz[0]),(0,-.10,nz[1]),(0,-.36,nz[2])],[.146*nk,.146*nk,.172*nk],.085);S.add(4,[0,-1,0,.30],.002,2);ex,ey,es=eye;my,ms=mouth;ty,nw=nose
    S.mouth=(.085*ms,my,fz(S,0,my),.9);S.sm=.01;S.nose=(ty,fz(S,0,ty),nw);S.browy=brow;z=fz(S,ex,ey);S.eye=(ex,ey,z-.15,.15);S.al=[ex,ey,z-.15,.144,-.5,.5,.5,.5,.1,0,1,.6,.6];S.zm=S.mouth[2];S.cz=.05;S.p={**HD.BASE,**(p or {})};S.lm=dict(eye=eye,mouth=mouth,nose=snub);S.sharp=.75 if snub else 0.;return S
q_=lambda k,d,**o:d if k is None else k
# ---------- the shapes of the heads ----------
def h_axolotl(f):
    S=Soft();S.ell((0,.455,-.030),(.490,.360,.415),0);S.ell((0,.330,.050),(.440,.255,.360),.18);S.ell((0,.215,.130),(.300,.150,.260),.16);return done(S,(.232,.455,1.08),(.262,1.85),(.38,1.),.70,.92,snub=(.395,1.7))
def h_quetzal(f):
    S=Soft();S.ell((0,.555,-.045),(.392-.010*f,.405,.415),0);S.ell((0,.360,.030),(.300,.260,.300),.18);return done(S,(.185,.500,1.06),(.215,1.),(.36,1.),.68,.95)
def h_grael(f):
    S=Soft();a=1-.06*f;S.box((0,.580,-.045),(.350*a,.345,.350),0,r=.115);S.box((0,.235,.070),(.300*a*(1-.05*f),.185,.260),.050,r=.085);S.box((0,.672,.235),(.290*a,.052,.105),.026,r=.032);S.box((.300*a,.420,.040),(.085,.170,.170),.05,sym=1,r=.045);S.box((0,.430,.310),(.058,.110,.062),.012,r=.016,rot=(-.12,0,0));return done(S,(.155,.470,.98),(.200,1.25),(.35,1.4),.61,1.35,snub=(.400,1.5))
def h_trollkin(f):
    S=Soft();a=1-.05*f;S.ell((0,.690,-.085),(.318*a,.290,.340),0);S.ell((0,.330,.010),(.405*a,.270,.340),.16);S.ell((0,.250,.190),(.320*a,.185,.225),.14);S.ell((0,.445,.360),(.150*a,.092,.110),.055);S.ell((.115*a,.425,.345),(.062,.056,.070),.035,sym=1);return done(S,(.170*a,.560,.92),(.235,2.05),(.44,2.2),.700,1.42,nz=(-.10,-.11,-.12),snub=(.445,2.4))
def h_treant(f):
    S=Soft();a=1-.05*f;S.cap((0,.200,-.010),(0,.900,-.020),.325*a,.385*a,0);
    for i in range(13): t=math.radians(52+i*21.3);r=.335*a+.012*(i%3);S.cap((math.sin(t)*r*.93,.06,math.cos(t)*r*.93-.01),(math.sin(t)*r*1.12,.90,math.cos(t)*r*1.12-.02),.034+.010*(i%2),.044+.010*((i+1)%2),.030)
    S.ell((0,.150,.050),(.260*a,.150,.270),.12);S.ell((0,.375,.352*a),(.036,.030,.040),.022);S.add(4,[0,1,0,.925],.018,2);return done(S,(.150,.470,1.),(.235,1.),(.375,1.),.625,1.0,snub=(.375,.9))
def h_varr(f):
    S=Soft();S.ell((0,.560,-.045),(.392,.385,.395),0);S.ell((.130,.365,.050),(.205-.012*f,.180,.215),.18,sym=1);S.ell((0,.300,.265),(.165,.120,.170),.090);S.ell((.052,.275,.350),(.075,.062,.075),.040,sym=1);S.ell((0,.205,.300),(.080,.050,.085),.050);S.ell((0,.345,.420),(.050,.034,.034),.018);return done(S,(.172,.500,1.06),(.232,.80),(.345,1.4),.66,.92,snub=(.340,1.25))
def h_goblin(f):
    S=Soft();S.ell((0,.560,-.050),(.415,.360,.385),0);S.ell((0,.380,.040),(.385-.010*f,.270,.330),.18);S.ell((0,.200,.140),(.200-.02*f,.130,.190),.15);n=1-.25*f;S.chain([(0,.430,.330),(0,.385,.415),(0,.350,.415+.075*n)],[.040,.046*n,.030*n],.045);return done(S,(.190,.490,1.16),(.232,1.75),(.35,1.3),.70,.66,snub=(.372,1.35))
def h_kobold(f):
    S=Soft();S.ell((0,.620,-.075),(.330,.345,.370),0);S.ell((0,.470,.010),(.300,.250,.300),.12);l=1-.10*f;S.chain([(0,.445,.170),(0,.395,.400*l),(0,.370,.560*l)],[.215,.185,.150],.09,sq=.80,ax=(0,1,0));S.chain([(0,.255,.080),(0,.225,.330*l),(0,.225,.500*l)],[.190,.160,.125],.045,sq=.62,ax=(0,1,0));S.ell((.075,.470,.630*l),(.038,.030,.045),.030,sym=1);S.ell((.150,.620,.180),(.085,.070,.100),.06,sym=1);return done(S,(.205,.590,1.02),(.300,2.0),(.42,1.),.745,.98,p=dict(snout=1.))
def h_bee(f):
    S=Soft();S.ell((0,.535,-.030),(.398,.395,.400),0);S.ell((0,.350,.040),(.345-.012*f,.260,.320),.18);S.ell((0,.200,.120),(.200,.130,.210),.16);return done(S,(.178,.450,1.10),(.215,.95),(.33,.7),.66,.74)
def h_mushroom(f):
    S=Soft();S.ell((0,.485,-.010),(.392,.350,.380),0);S.ell((0,.330,.030),(.352,.250,.330),.18);S.ell((0,.190,.100),(.220,.140,.230),.16);return done(S,(.165,.405,1.02),(.205,.90),(.32,.7),.60,.92)
def h_moth(f):
    S=Soft();S.ell((0,.540,-.030),(.392,.390,.395),0);S.ell((0,.355,.040),(.335-.012*f,.260,.315),.18);S.ell((0,.200,.125),(.185,.130,.205),.16);return done(S,(.182,.455,1.12),(.220,.88),(.33,.7),.68,.78)
def h_clockwork(f):
    S=Soft();S.box((0,.525,-.020),(.388,.405,.385),0,r=.225);S.ell((0,.260,.030),(.290-.010*f,.215,.290),.12);return done(S,(.150,.470,1.10),(.240,1.05),(.36,.7),.655,.62)
mk=lambda **k:(lambda f:HD.make(**{**k,**(k.get('F_',{}) if f else {})}))
def hum(m,w): return lambda f:HD.make(**(w if f else m))
HEAD=dict(human=hum(dict(jaw=.50,jaww=1.07,facew=1.03,chinw=1.20,chin=1.04,chiny=.014,nl=1.06,nw=1.08,nz=1.10,neck=.93,adam=.4,brow=.7),dict(jaw=0,jaww=.98,facew=1.0,chinw=.90,chiny=.025,nl=.88,nw=.86,nz=.82,neck=.74)),
 axolotl=h_axolotl,quetzal=h_quetzal,grael=h_grael,trollkin=h_trollkin,treant=h_treant,varr=h_varr,
 sallow=hum(dict(w=1.0,facew=.97,jaww=.92,chinw=.86,chiny=.012,cheek=.9,nl=1.0,nw=.78,nz=.82,neck=.74),dict(w=1.0,facew=.96,jaww=.86,chinw=.74,chiny=.020,nl=.84,nw=.72,nz=.66,neck=.64)),
 deepforge=hum(dict(w=1.12,crown=.93,facew=1.24,jaww=1.34,jaw=.9,chinw=2.0,chin=1.15,chiny=.020,cheek=1.25,nl=1.05,nw=1.95,nz=1.60,nb=.9,neck=1.36,brow=1.2),dict(w=1.10,crown=.94,facew=1.20,jaww=1.20,jaw=.35,chinw=1.6,chiny=.030,cheek=1.3,nl=.92,nw=1.55,nz=1.20,neck=1.08)),
 shellhome=hum(dict(w=1.04,facew=1.06,jaww=1.0,jaw=.05,chinw=1.0,chiny=.030,nl=.72,nw=.80,nz=.52,nb=.3,neck=.78),dict(w=1.04,facew=1.05,jaww=.94,jaw=0,chinw=.85,chiny=.036,nl=.66,nw=.74,nz=.44,nb=.2,neck=.68)),
 goblin=h_goblin,kobold=h_kobold,bee=h_bee,mushroom=h_mushroom,moth=h_moth,clockwork=h_clockwork)
ORDER=['human','axolotl','quetzal','grael','trollkin','treant','varr','sallow','deepforge','shellhome','goblin','kobold','bee','mushroom','moth','clockwork']
# ---------- the shared corners on any of them ----------
def ray(S,c,D,t0=1.05):
    # the skin, seen from c along the directions D
    t=np.full(len(D),t0,np.float32);c=np.asarray(c,np.float32)
    for _ in range(60): d=np.asarray(S.at((c+D*t[:,None]).astype(np.float32),False)[0]);t-=np.clip(d,-.03,.10)*.85
    return c+D*t[:,None]
def drop(S,P,it=14):
    P=P.astype(np.float32).copy()
    for _ in range(it): D,N=S.at(P);g=np.maximum((N*N).sum(1),.2);P-=(np.clip(D,-.03,.03)*.8/g)[:,None]*N
    return P
def onto(S1,it=5):
    # each corner of the plain head finds its place on this one: round the eyes and the mouth the pattern keeps its proportions, and the rest is shared out smoothly
    V=BV;lm=S1.lm;(ex,ey,es),(my,ms)=lm['eye'],lm['mouth'];c0=np.array([0,.50,-.06],np.float32);d=V-c0;l=np.linalg.norm(d,axis=1);D=d/l[:,None];low=V[:,1]<.02;X=ray(S1,c0,D);X[low]=V[low]
    e0=np.array([.150,.425]);r=np.hypot(V[:,0]-e0[0],V[:,1]-e0[1]);we=np.exp(-(np.maximum(0,r-.095)/.050)**2)*(V[:,2]>.10);m0=np.array([0,.180]);rm=np.hypot(V[:,0]/1.35,(V[:,1]-m0[1])/.75);wm=np.exp(-(np.maximum(0,rm-.060)/.045)**2)*(V[:,2]>.12)*(1-we)
    T=X.copy();pe=np.stack([ex+(V[:,0]-e0[0])*es,ey+(V[:,1]-e0[1])*es],1);pm=np.stack([V[:,0]*ms,my+(V[:,1]-m0[1])*(.55+.45*ms)],1);front_=lambda q:np.array([[a,b,fz(S1,float(a),float(b))] for a,b in q],np.float32)
    ie=np.nonzero(we>.02)[0];im=np.nonzero(wm>.02)[0];T[ie]=front_(pe[ie]);T[im]=front_(pm[im]);w=np.maximum(we,wm)
    if lm.get('nose'):      # the many small corners of the plain nose go to this one
        ny,ns=lm['nose'];n0=np.array([0,S0.nose[0]+.012]);rn=np.hypot(V[:,0]/.75,V[:,1]-n0[1]);wn=np.exp(-(np.maximum(0,rn-.040)/.028)**2)*(V[:,2]>.20)*(1-w);i=np.nonzero(wn>.02)[0];T[i]=front_(np.stack([V[i,0]*ns,ny+(V[i,1]-n0[1])*ns],1));w=np.maximum(w,wn)
    w[low]=1;dT=T-X
    from scipy.sparse import diags,identity
    from scipy.sparse.linalg import spsolve
    M,n=nbr(len(V));Lp=diags(n)-M;A=Lp.T@Lp;W=diags(w**2*30);Q=np.stack([spsolve((A+W+identity(len(V))*1e-4).tocsc(),(w**2*30)*dT[:,k]) for k in range(3)],1);Y=X+Q;mid=MID;Y[mid,0]=0;Y=drop(S1,Y);Y[mid,0]=0
    ty=V[:,1]<-.283
    for _ in range(it):      # the corners spread themselves evenly between, but keep the pattern
        d=Y-V;m=(M@d)/n[:,None];k=(.45*(1-np.clip(w,0,1)))[:,None];Y=V+d*(1-k)+m*k;Y[mid,0]=0;Y=drop(S1,Y,5);Y[mid,0]=0;Y[ty,1]=V[ty,1]
    return Y.astype(np.float32)
def headgrid(kin,f):
    S=HEAD[kin](f)
    if hasattr(S,'lm'): V=onto(S)
    else: V=settle(S0,BV,S,carry(S0,BV,S,QB),MID)
    return S,V,calm(S,V,BF)

# ---------- markings: (a, b, c) in the colours ca, cb, cc of the people ----------
E_=lambda d,e=.006:np.clip(d/e+.5,0,1)
def oval(x,y,cx,cy,rx,ry,rot=0.,p=2.):
    c,s=math.cos(rot),math.sin(rot);u,v=x-cx,y-cy;u,v=u*c+v*s,v*c-u*s;return E_((1-(np.abs(u/rx)**p+np.abs(v/ry)**p)**(1/p))*min(rx,ry))
dots=lambda x,y,L:np.maximum.reduce([oval(x,y,a,b,r,r) for a,b,r in L])
def dia(x,y,cx,cy,w,h,rot=0.): c,s=math.cos(rot),math.sin(rot);u,v=x-cx,y-cy;u,v=u*c+v*s,v*c-u*s;return E_((1-np.abs(u)/w-np.abs(v)/h)*min(w,h))
wave=lambda x,k,a,p=0.:a*np.sin(x*k+p)
def m_axolotl(S,x,y,z,sx):
    top=.318-1.05*np.maximum(0,x-.175)+wave(x,34,.006);return E_(top-y)*(z>-.05),oval(x,y,.335,.290,.058,.036)*(z>0),dots(x,y,[(.055,.392,.0125),(.245,.705,.015),(.290,.668,.010),(.200,.735,.009)])*(z>0)
def m_quetzal(S,x,y,z,sx):
    ex,ey=S.eye[:2];a=np.maximum(oval(x,y,ex+.020,ey-.004,.135,.142),oval(x,y,ex+.130,ey-.060,.120,.085,-.5));return a*(z>-.12),dots(x,y,[(ex+.075,ey-.165,.0135),(ex+.110,ey-.150,.0125),(ex+.142,ey-.128,.0115)])*(z>0),E_(.135+.020*np.sin(x*46)-y)*(z>.0)*E_(.16-x)
def m_grael(S,x,y,z,sx):
    ex,ey=S.eye[:2];from scipy.spatial import cKDTree
    g=np.random.default_rng(7);P=g.uniform((-.9,-.3,-.5),(.9,1.1,.5),(150,3));q=np.stack([sx,y,z],-1);d,_=cKDTree(P).query(q+.014*np.stack([np.sin(y*31),np.sin(sx*27),np.sin(y*23)],-1),k=2);cr=E_(.0085-(d[:,1]-d[:,0]),.008)*(np.hypot(x-ex,y-ey)>.11);return dots(x,y,[(ex-.030,ey-.128,.0145),(ex+.016,ey-.136,.0130),(ex+.056,ey-.126,.0115)])*(z>0),cr*.55*(np.sin(sx*9+y*7)>-.35),E_(np.sin(sx*3.1+2)*.5+np.sin(y*5.3+z*4)*.5-.55,.02)
def m_trollkin(S,x,y,z,sx):
    a=E_(.305+wave(x,26,.010)-.35*np.maximum(0,x-.12)-y)*(z>-.02)*E_(.395-x);return a,dots(x,y,[(.235,.810,.028),(.285,.745,.020),(.180,.865,.018),(.330,.540,.018),(.352,.500,.012)])*(z>-.3),oval(x,y,.068,.418,.025,.017,.3)*(z>.3)
def m_treant(S,x,y,z,sx):
    a=np.arctan2(sx,z);w=np.sin(a*11+1.4*np.sin(y*5+a)+.6*np.sin(y*13));front=E_(.27-np.abs(x)+.02*np.sin(y*24),.02)*(z>.05);l=E_(np.abs(w)*-1+.17+.10*np.sin(y*9+a*5),.05)*(1-front*.92);k=np.maximum.reduce([E_(.010-np.abs(np.hypot((x-cx)/1.0,(y-cy)/1.5)-r),.006)*(z>.0) for cx,cy,r in ((.235,.245,.016),(.235,.245,.036))]);cut_=E_(np.cos(a*6.3+1.)-.55-.5*np.maximum(0,.80-y)*2,.04)*(y>.55)*(1-front)
    return np.maximum(l,k),dots(x,y,[(.205,.315,.011),(.232,.300,.009),(.180,.298,.008)])*(z>0),cut_
def m_varr(S,x,y,z,sx):
    ex,ey=S.eye[:2];blaze=E_(.026+.10*np.clip((y-.52)/.42,0,1)**1.3-x)*(y>.40)*(z>-.10);muz=E_(.355+.12*np.maximum(0,.20-x)-.10*np.maximum(0,x-.22)-y)*(z>-.06);brow=oval(x,y,ex-.004,ey+.172,.100,.024,.30);a=np.maximum.reduce([blaze,muz,brow*(z>0)]);b=np.maximum(oval(x,y,ex+.004,ey-.004,.128,.140),oval(x,y,ex+.125,ey-.050,.115,.070,-.45))*(z>-.05)*(1-brow);a=np.where(b>.5,0,a)
    ty=S.nose[0];return a,b,np.maximum(oval(x,y,0,ty+.004,.052,.032),E_(.0085-x)*(y<ty)*(y>S.mouth[1]))*(z>.2)
def m_sallow(S,x,y,z,sx):
    ex,ey=S.eye[:2];return np.maximum.reduce([dia(x,y,ex-.004,ey-.142,.0125,.034),dia(x,y,ex+.032,ey-.136,.0120,.030),dia(x,y,ex+.066,ey-.122,.0110,.025)])*(z>0),dia(x,y,0,.745,.024,.062)*(z>0),np.maximum(dia(x,y,.052,.735,.010,.022),dia(x,y,.090,.720,.008,.017))*(z>0)
def m_deepforge(S,x,y,z,sx): return 0*x,dots(x,y,[(.205,.318,.0095),(.238,.306,.0085),(.262,.326,.0075),(.222,.290,.0070)])*(z>0),0*x
def m_shellhome(S,x,y,z,sx):
    ex,ey=S.eye[:2];q=np.stack([z*1.0,y],-1);r=.034;row=np.round(y/(r*.86));cx=np.round(z/r-.5*(row%2))*r+.5*(row%2)*r;d=np.hypot(z-cx,y-row*r*.86);sc=E_(.0045-np.abs(d-r*.52),.005)*E_(.02+.10*np.sin(y*7+1)-z-.02,.03)*(x>.12)*(y>.12);return dots(x,y,[(ex-.028,ey-.132,.0135),(ex+.052,ey-.128,.0125)])*(z>0),dots(x,y,[(ex+.012,ey-.140,.0140),(ex+.086,ey-.108,.0110)])*(z>0),sc*.8
def m_goblin(S,x,y,z,sx):
    ex,ey=S.eye[:2];return oval(x,y,.268,.318,.056,.032,.10)*(z>0),dots(x,y,[(.246,.324,.0085),(.272,.313,.0085),(.293,.330,.0070)])*(z>0),dots(x,y,[(.250,.800,.024),(.300,.745,.016),(.215,.850,.014)])*(z>-.3)
def m_kobold(S,x,y,z,sx):
    # the pale throat: its hinder edge is a line drawn on the flat picture, for round the corner of the jaw a cut through space would be all steps
    my=S.mouth[1];R2=int(round((len(x)*2)**.5));c=np.arange(len(x))%(R2//2)+R2//2;r=np.arange(len(x))//(R2//2);k=512/R2;t=np.clip((r*k-415)/95,0,1);edge=np.clip(((288+112*t*t*(3-2*t))-c*k)/2.4+.5,0,1);top=np.where(y<.13,1,E_(my-.012+.16*np.maximum(0,.16-z)-y));return np.minimum(top,edge),dia(x,y,0,.800,.045,.085)*(z>0),oval(x,y,.074,.478,.021,.017)*(z>.45)
blushy=lambda bx,by,rx=.050,ry=.033:(lambda S,x,y,z,sx:(oval(x,y,bx,by,rx,ry)*(z>0),dots(x,y,[(bx-.022,by+.006,.0075),(bx+.003,by-.008,.0075),(bx+.024,by+.007,.0070)])*(z>0),0*x))
def m_clockwork(S,x,y,z,sx):
    v=(np.abs(x/.318)**2.6+np.abs((y-.445)/.232)**2.6)**(1/2.6);a=E_((1-v)*.25)*(z>.0);b=E_((1.115-v)*.25)*(z>.0)*(1-a);c=np.maximum.reduce([E_(.0050-np.abs(y-.795),.004),E_(.0050-np.abs(z+.02),.004)*(y>.06)*(y<.795),dots(x,y,[(.110,.850,.013),(.215,.838,.013)])*(z>0)]);return a,b,c*(1-np.maximum(a,b))
MASK=dict(axolotl=m_axolotl,quetzal=m_quetzal,grael=m_grael,trollkin=m_trollkin,treant=m_treant,varr=m_varr,sallow=m_sallow,deepforge=m_deepforge,shellhome=m_shellhome,goblin=m_goblin,kobold=m_kobold,bee=blushy(.275,.300),mushroom=blushy(.262,.268),moth=blushy(.275,.300),clockwork=m_clockwork)
R_=512
def coatmap(kin,f=0,hd=None):
    # the markings of a people laid out round the head, three grey pictures
    from facepaint import uvof
    S,V,N=hd or headgrid(kin,f);u,v=uvof().T;X=u*R_-.5;Y=(1-v)*R_-.5;P=np.zeros((R_,R_,3),np.float32);ok=np.zeros((R_,R_),bool)
    for t in BF:
        x,y=X[t],Y[t];x0,x1,y0,y1=max(0,int(math.floor(x.min()))-1),min(R_-1,int(math.ceil(x.max()))+1),max(0,int(math.floor(y.min()))-1),min(R_-1,int(math.ceil(y.max()))+1);d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
        if abs(d)<1e-9 or x1<x0 or y1<y0: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));b=((gx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(gy-y[0]))/d;c=((x[1]-x[0])*(gy-y[0])-(gx-x[0])*(y[1]-y[0]))/d;a=1-b-c;m=(a>=-.02)&(b>=-.02)&(c>=-.02)
        if m.any(): w=np.stack([a[m],b[m],c[m]],-1);P[gy[m],gx[m]]=w@V[t];ok[gy[m],gx[m]]=True
    from scipy.ndimage import distance_transform_edt as EDT
    h=ok.copy();h[:,:R_//2]=False;i=EDT(~h,return_distances=False,return_indices=True);P=P[i[0],i[1]][:,R_//2:].reshape(-1,3);out=[];f_=MASK[kin];x,y,z=P.T;A=f_(S,np.abs(x),y,z,x);B=f_(S,np.abs(x),y,z,-x)
    for a,b in zip(A,B): out.append(np.concatenate([b.reshape(R_,R_//2)[:,::-1],a.reshape(R_,R_//2)],1))
    return np.clip(out,0,1)
