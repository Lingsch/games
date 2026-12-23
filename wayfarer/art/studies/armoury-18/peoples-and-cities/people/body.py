# body.py: the body below the chin, in metres, standing with the arms down (the game's rest pose). Everything the clothes will cover is kept plain.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from face import *
BB=dict(sex=0.,mass=0.,fat=0.,thin=0.,sh=1.,hip=1.,leg=1.,bust=1.,chunk=2.2,spread=0.,armw=1.,farw=1.,legw=1.,footw=1.)      # chunk: rounder, simpler limbs and bigger feet, as in a cartoon
def joints(**kw):
    p=dict(BB);p.update(kw);f=p['sex'];sx=(.186-.022*f)*p['sh'];hx=.088
    return dict(pelvis=(0,.895,0),spine=(0,.985,0),head=(0,1.462,-.012),armL=(sx,1.372,-.010),foreL=(sx+.007,1.088,-.014),handL=(sx+.010,.818,.004),legL=(hx,.868,0),shinL=(hx+.002,.462,.004),footL=(hx+.002,.080,-.014))
def body(**kw):
    p=dict(BB);p.update(kw);f=p['sex'];m=p['mass'];ft=p['fat'];th=p['thin'];ck=p['chunk'];J=joints(**kw);S=Soft();e=S.ell;c=S.cap;sx=J['armL'][0];h=p['hip']*(.94+.12*f);g=1+.10*ft-.07*th;q=1+.12*m-.10*th-.13*f;wa=(1.10-.20*f)*(1+.30*ft-.06*th)
    # ribs, chest, back
    e((0,1.235,-.006),(.142*(1-.08*f)*g,.178,.100*(1-.06*f)*g),0);e((0,1.335,-.012),(.128*(sx/.186),.075,.080),.06)
    e((.070,1.285,.050),(.076*q,.056,.044*(1+.35*m)*(1-.25*f)),.045,sym=1)
    bu=p['bust']**.5*f;e((.066,1.248,.030+.040*f),(.024+.032*bu,.026+.032*bu,.020+.034*bu*p['bust']**.5),.012+.028*f,sym=1,rot=(.15,.22,0))
    c((.016,1.408,.010),(sx*.86,1.398,-.018),.0205,.021,.030,sym=1)
    S.chain([(0,1.448,-.040),(.050,1.428,-.044),(sx*.82,1.394,-.030)],[.040*q,.037*q,.035*q],.050,sym=1)
    e((.098,1.215,-.050),(.055*q,.120,.046*q),.060,sym=1)
    e((sx+.002,1.352,-.010),(.049*q*p['armw'],.066*p['armw']**.6,.050*q*p['armw']),.040,sym=1)
    # belly, hips, seat
    e((0,1.075-.022*ft,.002+.022*ft),(.120*wa,.135+.012*ft,.088*(1+.40*ft-.05*th)*(1-.06*f)),.070+.050*max(0,ft));e((0,.945,-.006),(.146*h*(1+.12*ft),.095,.100*(1+.12*ft)),.070)
    e((.070*h,.882,-.058),(.076*h,.084,.064*(1+.12*f+.15*ft)),.050,sym=1)
    S.i1=len(S.S)
    # legs
    hx=J['legL'][0]*1.0;k=(1+.10*f)*(1+.16*ft-.10*th+.06*m)*p['legw']
    S.chain([(hx*h,.870,.002),(hx+.006,.700,.010),(hx+.002,.560,.010),(hx+.002,.462,.008)],[.088*k**.8,.078*k,.060*k**.8*(1+.05*ck),.047*(1+.08*ck)*p['legw']**.7],.050,sym=1)
    S.chain([(hx+.002,.462,.006),(hx+.003,.345,-.020),(hx+.002,.200,-.018),(hx+.002,.085,-.014)],[.046*(1+.08*ck)*p['legw']**.7,.049*k**.8*(1+.08*ck),.037*k**.6*(1+.20*ck),.0295*(1+.30*ck)*p['legw']**.4],.030,sym=1)
    e((hx+.002,.452,.028),(.028,.036,.022),.030,sym=1)
    # feet
    fz_=(1+.10*ck)*p['footw']**.6;fw_=p['footw']**.7;S.chain([(hx+.002,.045,-.042*fz_),(hx+.006,.042,.035),(hx+.012,.030,.110*fz_),(hx+.014,.026,.150*fz_)],[.0335*(1+.18*ck)*fw_**.5,.034*(1+.16*ck)*fw_**.6,.029*(1+.24*ck)*fw_**.6,.0215*(1+.34*ck)*fw_**.6],.030,sym=1);e((hx+.010,.032,.095*fz_),(.041*(1+.16*ck)*fw_,.028*(1+.12*ck),.055*fz_),.03,sym=1);S.add(4,[0,-1,0,-.002],.006,2)
    S.i2=len(S.S)
    # arms
    ax,ay,az=J['armL'];fx,fy,fz=J['foreL'];wx,wy,wz=J['handL'];r=q*(1+.08*ft)*p['armw'];rf=(q*(1+.08*ft))**.8*p['farw'];wr_=1+.6*(p['farw']-1);_c,_s=math.cos(p['spread']),math.sin(p['spread']);A=lambda q:(ax+(q[0]-ax)*_c-(q[1]-ay)*_s,ay+(q[1]-ay)*_c+(q[0]-ax)*_s,q[2])
    S.chain([(ax,ay,az),A((ax+.004,(ay+fy)/2,az-.001)),A((fx,fy,fz))],[.044*r*(1+.06*ck),.041*r*(1+.08*ck),.0335*r**.6*(1+.10*ck)],.034,sym=1);e(A((ax+.003,1.235,.012)),(.030*r,.070,.027*r*(1+.3*m)),.028,sym=1);e(A((ax+.004,1.235,-.032)),(.030*r,.075,.026*r),.028,sym=1)
    S.chain([A((fx,fy,fz)),A((fx+.004,1.010,-.004)),A((wx+.006,.900,.004)),A((wx+.012,.838,.005))],[.0335*max(r,rf)**.6*(1+.10*ck),.0385*rf*(1+.12*ck),.0275*rf**.8*(1+.26*ck),.0225*wr_*(1+.36*ck)],.028,sym=1)
    S.J=J;S.p=p;return S
def hand(grip=0,big=1.,fem=0.):
    # a left hand about its own joint: the rod it grips runs along z through (0, -.035, .01); the palm faces the body (-x)
    S=Soft();b=big*(1-.12*fem);cx=.0245;e=S.ell
    S.chain([(.012,.046,.001),(.016,.012,.002)],[.0225*b,.0220*b],.012,sq=.80,ax=(1,0,0));S.box((cx,-.036,.004),(.0125*b,.040*b,.037*b),.014,r=.012,rot=(.02,0,0));e((cx-.007,-.012,.026),(.014,.030,.020),.014);e((cx-.006,-.020,-.022),(.012,.032,.015),.012)
    L=[(.0305,.044,.027,.021,.0098),(.0105,.049,.031,.022,.0102),(-.0095,.045,.028,.021,.0098),(-.0275,.035,.022,.018,.0087)]
    for i,(z,a,c,d,r) in enumerate(L):
        r*=b;y0=-.073+.004*(i==3)+.002*(i==0);P=[np.array([cx+.001,y0,z*b])];an=[.10+.05*i,.32+.05*i,.50] if not grip else [1.30,2.75,4.05];l=[a,c,d]
        if grip: l=[a*.80,c*1.02,d*1.0]
        for t,s in zip(an,l): P.append(P[-1]+np.array([-math.sin(t)*s,-math.cos(t)*s,0]))
        S.chain([tuple(v) for v in P],[r*1.06,r*1.0,r*.93,r*.80],.006)
        e(tuple(P[0]+np.array([.003,.002,0])),(r*1.15,r*1.25,r*1.1),.008)
    if grip: T=[(cx-.004,-.012,.034),(cx-.016,-.030,.047),(-.004,-.050,.045),(-.018,-.052,.034)]
    else: T=[(cx-.004,-.010,.032),(cx-.013,-.036,.052),(cx-.020,-.062,.061),(cx-.024,-.086,.062)]
    S.chain(T,[.0135*b,.0125*b,.0112*b,.0092*b],.012);return S
def bodymesh(S,h=.0085,lo=(-.27,.0,-.19),hi=(.27,1.56,.24)):
    V,F=S.mesh(lo,hi,h);return V,S.normals(V),F
