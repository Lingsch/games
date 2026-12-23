# head.py: one head, out of about sixty soft shapes. Units: the chin is at 0, the crown at 1; +z is the face.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from soft import *
BASE=dict(
 w=1., crown=1., deep=1.,        # the skull: breadth, height, depth
 facew=1., cheek=1., cheeky=0.,  # the face: breadth, how round the cheeks are, how high
 jaw=.25, jaww=1., chin=1., chinw=1., chiny=.020, chinz=0.,   # jaw: 0 soft and round, 1 square
 brow=.3, browy=0.,
 nl=1., nw=1., nz=1., nb=.7, hook=0., tip=0.,  # nose: length, width, how far out, bridge
 neck=.80, age=0., fat=0., adam=0.,
 snout=0., snr=1., nosey=0.)     # snout: how far the nose, mouth and chin stand forward (beasts), and how thick it is
def fz(S,x,y,z=1.0):
    # where the face is, straight ahead of (x, y), with the shapes laid so far
    P=np.array([[x,y,z]],np.float32)
    for _ in range(60): D,_n=S.at(P,False);P[0,2]-=min(.05,max(-.05,float(D[0])))*.8
    return float(P[0,2])
def make(**kw):
    # a smooth, simple head: a round skull, a clean jaw, a small nose. Eyes, brows and mouth are not modelled: they are drawn on it (toon.js, drawnFace)
    p=dict(BASE);p.update({k:v for k,v in kw.items() if k in BASE});S=Soft();e=S.ell;w,fw,jw,jq,cy,ck,ft,sn,sr=[p[k] for k in('w','facew','jaww','jaw','chiny','cheek','fat','snout','snr')];dz=.20*sn
    e((0,.640,-.055),(.346*w,.352*p['crown'],.390*p['deep']),0);e((0,.550,.055),(.316*w,.310,.300),.14)
    e((0,.350,.070),(.278*fw,.300,.272),.16);e((.135*fw,.345+p['cheeky'],.125),(.105*ck**.5,.085*ck**.5,.110*ck**.5),.16,sym=1)
    fj=1+.17*ft;S.chain([(.170*fw*jw*(1+.05*ft),.400,-.040),(.135*fw*jw*fj*(1+.18*jq),.245+cy*.5,.020),(.080*fw*jw*(1+.24*jq)*(1+.26*ft),.152+cy*.8-.008*ft,.120),(.030*p['chinw'],.116+cy,.172+p['chinz']+dz*.62)],[.110,.110+.008*jq+.008*ft,.104+.010*ft,.100+.004*ft],.17-.03*jq,sym=1)
    e((0,.200+cy*.7,.150+dz*.45),(.140*jw,.130,.150+dz*.40),.17);e((0,.084+cy,.214+p['chinz']+dz*.62),(.070*p['chinw'],.056*p['chin'],.068),.12);S.swell((0,.02+cy,.10),(.13,.06,.13),.055*ft)
    e((0,.225+cy*.4,.214+dz*.88),(.108,.090,.088),.13)
    S.cap((0,.330,.150),(0,.292+p['nosey']*.5,.200+dz*.92),(.060+.055*min(1,sn*2))*sr,(.056+.030*min(1,sn*2))*sr,.028+.090*min(1,sn))
    by=.600+p['browy'];S.swell((.12,by-.012,.30),(.12,.040,.07),.010*p['brow'],sym=1)
    # a small nose, one clean wedge
    nl,nw,nz=p['nl'],p['nw'],p['nz'];ty=.312-.055*(nl-1)+p['tip']*.014+p['nosey'];f0=fz(S,0,ty);tz=f0+.046*nz
    S.chain([(0,ty+.150*nl,fz(S,0,ty+.150*nl)-.020+.010*p['nb']),(0,ty+.070*nl,f0-.012+.016*nz*p['nb']+.016*p['hook']),(0,ty+.010,tz-.026*nw**.5)],[.015*nw**.5,.019*nw**.6,.027*nw**.7],.040);e((0,ty+.002,tz-.022),(.026*nw,.022,.024),.022);e((.020*nw,ty-.004,tz-.036),(.017*nw,.015,.022),.022,sym=1)
    a=p['age'];S.swell((.105,.262,.285),(.022,.050,.05),-.010*a,sym=1)
    # a slim neck
    nk=p['neck'];S.chain([(0,.20,-.062),(0,-.10,-.078),(0,-.36,-.104)],[.146*nk,.146*nk,.172*nk],.085);e((0,.13,-.140),(.118*nk,.25,.105),.12);S.swell((0,-.075,.07),(.045,.05,.05),.014*p['adam']);S.add(4,[0,-1,0,.30],.002,2)
    my=.180+cy*.45;S.mouth=(.085,my,fz(S,0,my),.9);S.sm=.010;S.nose=(ty,tz,nw);S.browy=by;S.eye=(.150,.425,fz(S,.150,.425)-.15,.15);S.al=[.150,.425,S.eye[2],.144,-.5,.5,.5,.5,.1,0,1,.6,.6];S.zm=S.mouth[2];S.cz=.05;S.p=p;return S
def ear(size=1.,point=0.,out=1.):
    # the right ear by itself: x out, y up, z forward, about its own hole
    S=Soft();P=[(.004,-.075,.012),(.012,-.030,-.018),(.020,.030,-.040),(.024,.075,-.030),(.018,.094+.05*point,.000),(.008,.078,.026),(.002,.040,.034)]
    S.ell((.004,.005,-.004),(.016,.080,.036),.0,rot=(0,-.45,.10));S.chain(P,[.013,.0115,.0125,.0135,.013,.0105,.008],.014)
    S.chain([(.016,.050,-.012),(.018,.010,-.014),(.012,-.026,-.004)],[.008,.0095,.007],.012);S.ell((.004,-.078,.010),(.012,.022,.016),.016);S.ell((.006,.002,.026),(.010,.017,.010),.014)
    S.ell((.022,-.004,.008),(.016,.026,.014),.012,op=1);S.ell((.024,.052,.008),(.010,.020,.014),.010,op=1);return S
def eyeball(r,iris=.62,pupil=.30,seg=22):
    # the front of the ball, cut in rings so that iris and pupil have clean edges; colour zones: 0 white 1 rim 2 iris 3 iris light 4 pupil 5 spark
    R=[0,pupil*.98,pupil*1.04,iris*.72,iris*.90,iris,iris*1.045,1.0,1.45];Z=[4,4,2,3,2,1,0,0,0];V=[(0,0,r*1.004)];zc=[4];F=[]
    for i,a in enumerate(R[1:]):
        for j in range(seg):
            t=2*math.pi*j/seg;V.append((r*math.sin(a)*math.sin(t),r*math.sin(a)*math.cos(t),r*math.cos(a)*(1.004 if a<iris*1.05 else 1)));zc.append(Z[i+1])
    for j in range(seg): F.append((0,1+(j+1)%seg,1+j))
    for i in range(len(R)-2):
        for j in range(seg):
            a=1+i*seg+j;b=1+i*seg+(j+1)%seg;F+=[(a,b,b+seg),(a,b+seg,a+seg)]
    return np.array(V,np.float32),np.array(F,np.int32),np.array(zc)
def lidopen(S,V):
    # where the eye is open: how far above the lower lid and below the upper one a point lies, seen from the middle of the eyeball
    p=S.p;ex,ey,ez,er=S.eye;x=np.abs(V[:,0])-ex;y=V[:,1]-ey;z=V[:,2]-ez;az=np.arctan2(x,z);el=np.arctan2(y,np.hypot(x,z));a0,a1=-.80,.86;t=np.clip((az-a0)/(a1-a0),0,1);s=np.sin(np.pi*t**.92)
    up=(.44*p['open']-.10*p['hood'])*s**.62+.10*(t-.45)+p['tilt']*(t-.5);lo=-.30*p['open']**.5*s**.75+.06*(t-.5)+p['tilt']*(t-.5);inside=(az>a0)&(az<a1);r=np.sqrt(x*x+y*y+z*z);return az,el,up,lo,inside,r
