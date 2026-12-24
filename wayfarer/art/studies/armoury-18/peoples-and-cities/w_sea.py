# What the sea gives (Build 18.2), as small objects for the pack, the table and the hand: art/gear/g.  python3 w_sea.py out.json
import sys,json
from w_things import *
from larder import fish
from p_sea import GP,flat3,ball,shellhalf,V3 as _V,twigs,blade,TR as TT,RX as XR,RY as YR,RZ as ZR,sstep as SS
import p_sea as S,random as rnd
def f_oyster():
    m=Model('f_oyster');shellhalf(m,.055,TT(0,.020,-.028)@XR(math.pi)@YR(math.pi),0x4a4a42,0x9a9a88,0xe0e4ec,5);shellhalf(m,.055,TT(0,.022,-.028)@XR(-.62),0x4a4a42,0x9a9a88,0xe8ecf4,5);ball(m,.021,GP(0xb8a890,0xf4ecdc),M=TT(0,.021,.002)@Matrix.Diagonal((1.2,.42,1,1)),seg=12,rows=6);return m.finish(reach=.04)
def f_urchin():
    m=Model('f_urchin');r=.030;ball(m,r,GP(0x241830,0x7a4a8a),M=TT(0,.045,0),seg=12,rows=8)
    for i in range(60):
        z1=1-1.7*(i+.5)/60;a=i*2.39996;q=math.sqrt(max(0,1-z1*z1));d=V3(q*math.cos(a),z1,q*math.sin(a));o=V3(0,.045,0);m.tube([o+d*r*.9,o+d*r*(2.05 if z1>-.4 else 1.45)],lambda u:.0024*(1-.8*u),4,lambda co,n,t,o=o:lerp(C(0x1a1024),C(0xb88ad0),SS(r,r*2.2,(co-o).length)),angle=80,ao=.2)
    return m.finish(reach=.03)
def x_starfish():
    m=Model("x_starfish");R=.085;V=[V3(0,.026,0)]+[V3((R if i%2==0 else R*.40)*math.sin(TAU*i/10),.003 if i%2==0 else .010,(R if i%2==0 else R*.40)*math.cos(TAU*i/10)) for i in range(10)]+[V3(0,.0,0)];F=[(0,1+i,1+(i+1)%10) for i in range(10)]+[(11,1+(i+1)%10,1+i) for i in range(10)]
    m.mesh(V,F,lambda co,n,t:lerp(C(0xc0482a),C(0xffb860),SS(0,.026,co.y)*.8+.2*SS(.2,.9,n.y)),bevel=.002,angle=25)
    for k in range(5):a=TAU*k/5;[ball(m,.0036,flat3(0xfff0d0),M=TT(R*u*math.sin(a),.026*(1-u)+.004,R*u*math.cos(a)),seg=6,rows=4) for u in(.2,.4,.6,.8)]
    return m.finish(reach=.03)
def x_conch():
    m=Model('x_conch');P=[];n=60;k=.42
    for i in range(n):u=i/(n-1);a=u*TAU*3.1;r=.155*(1-u)**1.15;P.append(V3(r*math.cos(a)*.75,.115+r*math.sin(a)*.62-.03*u,-.13+.36*u)*k)
    m.tube(P,lambda u:(.105*(1-u)**.9+.006)*k,12,lambda co,n,t:lerp(C(0xb8683a),C(0xffe8c0),SS(-.6,.9,n.y*.7+.4*math.sin(co.z*110))),angle=60);m.lathe([(q*k,y*k) for q,y in((.02,-.02),(.10,.0),(.135,.05),(.115,.07),(.05,.03),(0,.015))],16,lambda co,n,t:lerp(C(0xf07a8a),C(0xffd8d0),SS(-.3,.9,n.y)),M=TT(.10*k,.11*k,-.17*k)@XR(-1.35)@ZR(-.4)@Matrix.Diagonal((1,1,.72,1)),caps=False,angle=70);return m.finish(reach=.04)
def x_sponge():
    m=Model('x_sponge')
    for x,z,r,h,c in((0,0,.045,.075,0xf0c040),(.052,.018,.030,.048,0xe8a030),(-.040,.034,.026,.040,0xf0d070)):m.lathe([(r*.55,0),(r*.95,h*.2),(r*1.05,h*.6),(r*.92,h*.92),(r*.55,h),(r*.38,h*.82),(0,h*.70)],20,lambda co,n,t,c=c:C(c)*(lerp(.66,1.16,SS(-.6,.9,n.y))*(1+.45*noise(V3(co.x*70,co.y*70,co.z*70),1))),M=TT(x,0,z),caps=False,deform=lambda v,a,q=x:v*(1+.10*math.sin(a*3+q*90)+.05*math.sin(a*8+v.y*90)),angle=60)
    return m.finish(reach=.04)
def x_coral():
    m=Model('x_coral');P=lambda co,n,t:lerp(C(0x8a1420),C(0xff6a5a),SS(-.6,.9,n.y*.8+n.x*.2));B=XR(math.pi/2-.12);q=rnd.Random(12);twigs(m,(0,.014,-.080),(0,.10,1),.052,.0095,3,q,P);return m.finish(reach=.03)
def i_dulse():
    m=Model('i_dulse')
    for i in range(9):a=-.9+1.8*i/8;L=.105+.02*math.sin(i*2);w=.017;P=[];S0=[]
    for i in range(9):
        a=-.85+1.7*i/8;L=.115+.02*math.sin(i*2.3);R=[]
        for j in range(7):u=j/6;c=V3(math.sin(a)*L*u,.006+.012*math.sin(u*3.1+i)+.0025*i,-.05+math.cos(a)*L*u);s=V3(math.cos(a),0,-math.sin(a));w=.015*math.sin(math.pi*min(1,u*.86+.10))**.7;R.append([c-s*w,c+V3(0,.004*math.sin(j*2+i),0),c+s*w])
        m.loft(R,lambda co,n,t:lerp(C(0x7a1a34),C(0xe85a74),SS(-.05,.07,co.z)),closed=False,caps=False,angle=80);m.loft([[p-V3(0,.0012,0) for p in r][::-1] for r in R],lambda co,n,t:lerp(C(0x5a1428),C(0xb84058),SS(-.05,.07,co.z)),closed=False,caps=False,angle=80)
    m.lathe([(.0125,-.010),(.0150,-.006),(.0150,.006),(.0125,.010)],12,hexc(0xd8b878),M=TT(0,.014,-.052)@XR(math.pi/2),caps=False,angle=40);return m.finish(reach=.03)
def f_cod():return fish('f_cod',.46,.070,0x5a6448,0xeee8d4,0x8a8458,stripe=0x424a30).finish(reach=.04)
def f_mack():return fish('f_mack',.34,.042,0x1f5a72,0xf0f4f4,0x5a7a86,stripe=0x0e2c40).finish(reach=.04)
def f_bream():return fish('f_bream',.36,.082,0xd05a64,0xffe4dc,0xe8606a,stripe=0xe88a90).finish(reach=.04)
def f_tuna():return fish('f_tuna',.62,.090,0x1a2a4c,0xe4ecf4,0xd8b03a,stripe=0x2a3e66).finish(reach=.04)
def f_carp():return fish('f_carp',.42,.080,0x8a5a1e,0xf4dc94,0xd8702a,stripe=0xb07a2a).finish(reach=.04)
def f_reef():return fish('f_reef',.30,.092,0x1a4ad8,0x7ab8ff,0xf8c830,stripe=0xf8d850).finish(reach=.04)
def f_puffer():
    m=Model('f_puffer');P=lambda co,n,t:lerp(C(0xfff8e8),lerp(C(0xb8902a),C(0xf4d468),SS(.2,.9,n.y)),SS(-.25,.15,n.y+.1*noise(V3(co.x*60,co.y*60,co.z*60),1)))*(.45 if n.y>.1 and noise(V3(co.x*55,co.y*55,co.z*55),3)>.36 else 1);m.lathe([(0,-.080),(.030,-.076),(.058,-.045),(.064,0),(.056,.040),(.032,.070),(.014,.084),(0,.086)],24,P,M=TT(0,.056,0)@XR(math.pi/2),caps=False,angle=70)
    for i in range(54):
        z1=1-1.55*(i+.5)/54;a=i*2.39996;q=math.sqrt(max(0,1-z1*z1));d=V3(q*math.cos(a),z1,q*math.sin(a));o=V3(0,.056,0);b=o+V3(d.x*.062,d.y*.062,d.z*.074);m.tube([b,b+d*.011],lambda u:.0026*(1-.9*u),4,flat3(0xf8ecc8),angle=80,ao=.2)
    fn=lambda co,n,t:C(0xf0a830)*lerp(.8,1.15,SS(-.3,.3,n.y))
    for z0,h in((-.074,.030),):
        for s in(1,-1):m.mesh([V3(0,.056+.012*s,z0),V3(0,.056+.030*s,z0-.040),V3(0,.056,z0-.034),V3(0,.056-.004*s,z0)],[(0,1,2,3),(3,2,1,0)],fn,angle=180,ao=.2)
    for s in(1,-1):
        m.mesh([V3(s*.060,.062,.010),V3(s*.092,.076,-.010),V3(s*.094,.056,-.018),V3(s*.060,.050,-.004)],[(0,1,2,3),(3,2,1,0)],fn,angle=180,ao=.2);ball(m,.0125,flat3(0xfff4d0),M=TT(s*.036,.086,.048),seg=12,rows=8);ball(m,.0078,flat3(0x101018),M=TT(s*.0415,.0905,.0535),seg=10,rows=6)
    return m.finish(reach=.04)
def f_crab():
    m=S.fi_crab();m.name='f_crab';m.parts=m.parts
    for ob,*_ in m.parts:
        for v in ob.data.vertices:v.co*=.36
    return m.finish(reach=.04)
if __name__=='__main__':
    out={}
    for n in [k for k,f in list(globals().items()) if callable(f) and getattr(f,'__module__','')=='__main__' and k[:2] in('f_','x_','i_') and k[1]=='_']:
        m=globals()[n]();out[n]=m.pack();print(n,len(m.data[4])//3,flush=True)
        for ob in list(bpy.data.objects):bpy.data.objects.remove(ob,do_unlink=True)
    json.dump(out,open(sys.argv[1],'w'))
