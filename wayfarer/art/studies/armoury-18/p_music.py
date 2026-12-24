# What is played on in the inns (Build 18.1). Real sizes in metres. buildmu.py bakes them; packmu.py writes art/props/music.bin.
# How each one lies: fiddle: chin at 0, scroll at +z, strings up (+y). bow: frog at 0, tip at +x, hair down (-y). lute: sound-hole at 0, strings to +z,
# neck to +x. boxend: the hand's side at -x, the bellows' side at 0. bellows: from x 0 to x 1, stretched by the game. whistle, pipes, mouth: the lips at 0,
# the tube down (-y) or the row along x. harp: its foot at 0, pillar to the front (+z). drum: skin to +z. beater: held in the middle. thumb: tines to +y.
from p_kit import *
from p_city import tag
S0=lambda f:tag(f,0)
def lac(h,dark=None,rim=None,a=.60,b=1.22,g=.16,ax=2,gl=.55):      # varnish: the grain runs along `ax`, a light on the shoulder, darker toward the edge
    A=C(h);D=C(dark if dark is not None else hx(h,.42))
    def f(co,n,t):
        q=(co.x,co.y,co.z);u=[q[i] for i in range(3) if i!=ax];gr=noise(V3(u[0]*70,u[1]*70,q[ax]*5),3)*g;k=lerp(a,b,sstep(-.9,.95,n.y*.7+n.z*.45))*(1+gr);c=A*k
        if rim:c=lerp(c,D*k,sstep(rim[0],rim[1],rim[2](co)))
        return c+gl*.30*sstep(.80,.99,n.y*.62+n.z*.62+n.x*.30)*np.array([1,.92,.78])
    return S0(f)
def plain(h,a=.62,b=1.16,nz=.07,f=22):
    A=C(h);return S0(lambda co,n,t:A*(lerp(a,b,sstep(-.9,.95,n.y*.8+n.z*.35))*(1+nz*noise(V3(co.x*f,co.y*f,co.z*f),2))))
brass=lambda h=0xdaa540:S0(irn(h,1.4)); steel=lambda h=0xc8ccd6:S0(irn(h,1.6))
STR=0xf2e8c8
def outline(P,n=5):return spline([V3(x,y,0) for x,y in P],n)
def slab(m,O,y0,y1,paint,arch=0,ax='y',cy_=0,bev=.004,**k):      # a flat shape with a rounded edge, bellied by `arch`; O: points (x,z)
    c=V3(sum(p.x for p in O)/len(O),0,sum(p.y for p in O)/len(O));R=[]
    H=y1-y0
    for u,s in((0,.90),(.10,.965),(.30,1.0),(.70,1.0),(.90,.965),(1,.90)):R.append([V3(c.x+(p.x-c.x)*s,y0+H*u,c.z+(p.y-c.z)*s) for p in O])
    top=[[V3(c.x+(p.x-c.x)*s,y1+arch*(1-(s/.9)**2),c.z+(p.y-c.z)*s) for p in O] for s in(.72,.48,.24,.02)];bot=[[V3(c.x+(p.x-c.x)*s,y0-arch*(1-(s/.9)**2),c.z+(p.y-c.z)*s) for p in O] for s in(.02,.24,.48,.72)]
    return m.loft(bot+R+top,paint,caps=False,angle=50,**k)
def mu_fiddle():
    m=Model('mu_fiddle');V=0xa8481a;half=[(0,-.004),(.052,.004),(.094,.038),(.100,.078),(.076,.116),(.056,.142),(.060,.168),(.078,.196),(.080,.232),(.058,.268),(.024,.286)]
    O=outline(half+[(0,.288)]+[(-x,z) for x,z in half[::-1][:-1]],4);rim=lambda co:abs(co.x)/(.099 if co.z<.14 else .080)*.75+.25*abs(co.z-.14)/.15
    slab(m,O,-.018,.018,lac(V,0x4a1808,(.55,1.0,rim)),arch=.012)
    for s in(-1,1):tb(m,[(s*.030,.0315,.112),(s*.038,.0305,.128),(s*.034,.0305,.150),(s*.043,.0300,.170)],.0030,0x1a0c06,5,4,plain(0x1a0c06))      # the two openings
    bx(m,(.040,.022,.150),(0,.006,.350),V,bev=.008,paint=lac(V));bx(m,(.036,.009,.262),(0,.030,.296),0x1e1410,bev=.004,paint=lac(0x2a1c16,gl=.8))      # neck and fingerboard
    bx(m,(.034,.036,.062),(0,.002,.452),V,bev=.007,paint=lac(V));ro(m,[(0,-.017),(.020,-.017),(.022,-.010),(.022,.010),(.020,.017),(0,.017)],(0,.010,.494),V,14,lac(V),RZ(math.pi/2));ro(m,[(0,-.021),(.010,-.021),(.012,0),(.010,.021),(0,.021)],(0,.010,.494),V,12,lac(hx(V,1.15)),RZ(math.pi/2))
    for i,(z,s) in enumerate(((.434,1),(.446,-1),(.460,1),(.472,-1))):tb(m,[(-s*.016,.004,z),(s*.036,.004,z)],.0045,0x1a1210,6,1,lac(0x2a1c16));ro(m,[(0,-.012),(.0045,-.010),(.0085,0),(.0045,.010),(0,.012)],(s*.044,.004,z),0x1a1210,8,lac(0x2a1c16))      # pegs
    bx(m,(.042,.026,.007),(0,.040,.142),0xd8b080,bev=.002,paint=lac(0xe0bc88));bx(m,(.026,.010,.080),(0,.036,.046),0x1e1410,bev=.004,paint=lac(0x2a1c16,gl=.8));bx(m,(.066,.014,.046),(.052,.030,.016),0x1e1410,bev=.007,paint=lac(0x2a1c16,gl=.8))      # bridge, tailpiece, chin-rest
    for i in range(4):x=(i-1.5);tb(m,[(x*.0050,.043,.084),(x*.0078,.0545,.142),(x*.0050,.0370,.424)],.0011,STR,4,1,steel())
    return m
def mu_bow():
    m=Model('mu_bow');tb(m,[(0,0,0),(.16,.008,0),(.34,.006,0),(.52,-.006,0),(.555,-.020,0)],lambda u:lerp(.0058,.0040,u),0x6a3418,7,5,lac(0x7a3c1a));bx(m,(.050,.024,.013),(.030,-.014,0),0x1a1210,bev=.004,paint=lac(0x2a1c16,gl=.8));bx(m,(.014,.028,.010),(.556,-.018,0),0x6a3418,bev=.003,paint=lac(0x7a3c1a))
    bx(m,(.500,.0022,.0105),(.305,-.0265,0),0xf4eede,bev=0,paint=plain(0xf4eede,.80,1.10,.03));ro(m,[(0,-.008),(.0062,-.008),(.0062,.008),(0,.008)],(-.006,0,0),0xc8ccd6,8,steel(),RZ(math.pi/2));tb(m,[(.060,.0035,0),(.100,.0055,0)],.0066,0xc8ccd6,8,1,steel());return m
def mu_lute():
    m=Model('mu_lute');W=0xb8642a;T=0xe2b878;P=[(-.190,0),(-.183,.052),(-.150,.106),(-.098,.138),(-.036,.142),(.030,.120),(.088,.082),(.136,.044),(.160,.026)];O=outline(P+[(x,-z) for x,z in P[::-1][:-1]],4);c=V3(-.03,0,0)
    # the bowl at the back, in ribs of two woods
    ribs=[];
    for u in[i/9 for i in range(10)]:
        a=u*math.pi/2;s=math.cos(a)**.62;ribs.append([V3(c.x+(p.x-c.x)*s,p.y*s,-.118*math.sin(a)) for p in O])
    n=len(O);w1,w2=lac(W,ax=0),lac(0x7a3a18,ax=0)
    def rib(co,nn,t):a=math.atan2(co.z+.0,co.y if abs(co.y)>1e-6 else 1e-6);k=int((math.atan2(-co.z*1.15,co.y)/math.pi)*11);return (w1 if k%2==0 else w2)(co,nn,t)
    m.loft(ribs,S0(rib),caps=False,angle=60)
    top=[[V3(c.x+(p.x-c.x)*s,p.y*s,z) for p in O] for s,z in((1.0,0),(1.012,.004),(1.0,.009),(.94,.010),(.5,.0115),(.02,.012))];e=lambda co:max(abs(co.y)/.142,abs(co.x+.03)/.165)
    m.loft(top,lac(T,0x8a5228,(.84,.96,e),ax=0,gl=.35),caps=False,angle=50)
    # the rose: a hole with a cut star in it
    ro(m,[(0,.0125),(.034,.0128)],(.012,0,0),0x2a160c,20,plain(0x2a160c),RX(math.pi/2));[tb(m,[(.012+.034*math.cos(a),.034*math.sin(a),.0142),(.012+.034*math.cos(a+2.4),.034*math.sin(a+2.4),.0142)],.0021,T,4,1,plain(0xc89456)) for a in[i*TAU/6 for i in range(6)]]
    m.lathe([(.033,.012),(.034,.0155),(.0385,.0155),(.0395,.012)],22,plain(0x5a2c14),M=TR(.012,0,0)@RX(math.pi/2),caps=False,angle=50)
    bx(m,(.018,.120,.012),(-.112,0,.016),0x3a2014,bev=.004,paint=lac(0x4a2616))
    bx(m,(.250,.040,.026),(.250,0,-.006),W,bev=.009,paint=lac(W,ax=0));bx(m,(.262,.042,.007),(.236,0,.0125),0x1e1410,bev=.003,paint=lac(0x2a1c16,ax=0,gl=.7))
    for i in range(8):x=.352-.262*(1-.944**(i*1.6+1));bx(m,(.0028,.043,.0034),(x,0,.0168),0xdaa540,bev=0,paint=brass())
    R=TR(.372,0,.004)@Matrix.Rotation(1.05,4,'Y');m.box((.120,.044,.022),lac(W,ax=0),bevel=.006,segs=1,M=R@TR(.052,0,0))
    for i in range(4):
        for s in(-1,1):p=R@V3(.018+i*.024,s*.036,0);tb(m,[tuple(R@V3(.018+i*.024,s*.018,0)),tuple(p)],.0032,0x1a1210,5,1,lac(0x2a1c16));m.lathe([(0,-.008),(.006,-.005),(.0075,0),(.006,.005),(0,.008)],7,lac(0xe8dcc0,gl=.3),M=TR(*(R@V3(.018+i*.024,s*.042,0)))@Matrix.Rotation(1.05,4,'Y'))
    for i in range(6):y=(i-2.5);tb(m,[(-.112,y*.0118,.0236),(.366,y*.0056,.0205)],.0010,STR,4,1,steel(0xf0e4c0))
    return m
def _hex(r,k=6,o=0):return [V3(0,r*math.cos(TAU*i/k+o),r*math.sin(TAU*i/k+o)) for i in range(k)]
def mu_boxend():
    m=Model('mu_boxend');W=0x6a2418
    m.loft([[V3(x,p.y*s,p.z*s) for p in _hex(.092)] for x,s in((0,.985),(-.004,1.0),(-.030,1.0),(-.034,.965),(-.0345,.86))],lac(W,0x2a0c08,(.75,1.0,lambda co:math.hypot(co.y,co.z)/.092),ax=1),angle=28)
    m.loft([[V3(x,p.y*s,p.z*s) for p in _hex(.074)] for x,s in((-.034,1.0),(-.0375,1.0),(-.0385,.95))],brass(),angle=28)
    for a in range(6):t=a*TAU/6+.52;tb(m,[(-.0388,.026*math.cos(t),.026*math.sin(t)),(-.0395,.050*math.cos(t+.3),.050*math.sin(t+.3)),(-.0388,.060*math.cos(t+.75),.060*math.sin(t+.75))],.0022,0x3a2010,4,4,plain(0x4a2a12))
    for r in range(2):
        for i in range(4):ro(m,[(.0055,0),(.0055,.006),(.003,.008),(0,.008)],(-.038,.014-.028*r,-.027+.018*i),0xf4ecd8,8,plain(0xf6eedc),RZ(math.pi/2))
    tb(m,[(-.037,.046,-.050),(-.066,.044,-.030),(-.070,.044,.0),(-.066,.044,.030),(-.037,.046,.050)],lambda u:.0070,0x3a2416,6,4,plain(0x4a2c1a),squash=.4);[ro(m,[(.006,0),(.004,.004),(0,.005)],(-.036,.046,z),0xdaa540,7,brass(),RZ(math.pi/2)) for z in(-.050,.050)]
    return m
def mu_bellows():
    m=Model('mu_bellows');A,B,D=C(0x2e5a6a),C(0xd8b45a),C(0x18262c);R=[];N=9
    for i in range(N):
        for u,s in((0,.80),(.42,.985),(.58,.985)):R.append([V3((i+u)/N,p.y*s,p.z*s) for p in _hex(.090)])
    R.append([V3(1,p.y*.80,p.z*.80) for p in _hex(.090)])
    def f(co,n,t):r=math.hypot(co.y,co.z)/.090;return lerp(D,lerp(A,B,1 if (co.x*N%1)>.42 and (co.x*N%1)<.60 else 0),sstep(.74,.90,r))*lerp(.62,1.15,sstep(-.9,.9,n.y*.8+n.z*.3))
    m.loft(R,S0(f),caps=False,angle=25);return m
def mu_whistle():
    m=Model('mu_whistle');c=0xd8b060;L=.50
    m.lathe([(.0078,0),(.0092,-.012),(.0110,-.022),(.0110,-.060)],12,plain(0xe8dcc0),caps=False,angle=50);m.lathe([(.0122,-.056),(.0122,-.068),(.0112,-.070),(.0112,-.140),(.0120,-.142),(.0120,-.150),(.0112,-.152),(.0110,-L),(.0118,-L-.002),(.0118,-L-.012),(.0092,-L-.013)],14,brass(c),caps=False,angle=40);m.lathe([(.0092,-L-.013),(.0088,-L+.02)],12,plain(0x140c06),caps=False)
    bx(m,(.0085,.012,.004),(0,-.044,.0106),0x140c06,bev=.001,paint=plain(0x140c06))
    for y in(-.215,-.250,-.285,-.335,-.370,-.410):m.lathe([(0,.0004),(.0040,.0004),(.0046,-.001)],9,plain(0x140c06),M=TR(0,y,.0110)@RX(math.pi/2))
    return m
def mu_pipes():
    m=Model('mu_pipes');n=9;w=.0186
    for i in range(n):
        x=(i-(n-1)/2)*w;L=.215-.0165*i;c=vr(0xc89a4a,.10);m.lathe([(.0066,-.002),(.0084,-.002),(.0088,.002),(.0086,-.006),(.0088,-L*.45),(.0082,-L*.46),(.0090,-L*.47),(.0086,-L),(0,-L-.002)],9,lac(c,ax=1,gl=.4),M=TR(x,0,0),caps=False,angle=45);m.lathe([(.0066,-.002),(.0064,-.03)],8,plain(0x1c1008),M=TR(x,0,0),caps=False)
    for y,c in((-.036,0xa8342a),(-.070,0x2e6a5a)):m.loft([[V3(x,y+yy,z) for x,yy,z in((-.086,s*.007,-.0098),(.086,s*.007-.0,-.0098),(.0875,s*.007,0),(.086,s*.007,.0098),(-.086,s*.007,.0098),(-.0875,s*.007,0))] for s in(-1,1)],plain(c,.66,1.14,.16,60),angle=30)
    tb(m,[(.084,-.036,.004),(.110,-.090,.012),(.104,-.150,.010)],.0020,0xa8342a,5,4,plain(0xa8342a));ro(m,[(0,.010),(.006,.004),(.005,-.008),(0,-.012)],(.104,-.156,.010),0xe8c85a,7,brass());return m
def mu_mouth():
    m=Model('mu_mouth');bx(m,(.118,.012,.026),(0,0,.010),0x7a3a1a,bev=.002,paint=lac(0x8a4420,ax=0));[m.loft([[V3(x,s*y,z+.010) for x,z in((-.060,-.0135),(.060,-.0135),(.062,0),(.060,.0135),(-.060,.0135),(-.062,0))] for y in(.006,.0125,.0150)],steel(0xd0d4de),angle=35) for s in(1,)]
    m.loft([[V3(x,-y,z+.010) for x,z in((-.060,.0135),(.060,.0135),(.062,0),(.060,-.0135),(-.060,-.0135),(-.062,0))] for y in(.006,.0125,.0150)],steel(0xd0d4de),angle=35)
    for i in range(10):bx(m,(.0075,.0080,.002),((i-4.5)*.0108,0,-.0032),0x140c06,bev=0,paint=plain(0x140c06))
    return m
def mu_harp():
    m=Model('mu_harp');W=0x9a5426;G=0xe0b04a
    # the sound-box leans back toward the player, the pillar stands to the front, and the neck comes over in a curve
    B0,B1=V3(0,.03,-.10),V3(0,.56,-.26);N=[(0,.56,-.26),(0,.665,-.195),(0,.640,-.060),(0,.680,.070),(0,.735,.165)];Fp=[(0,.735,.165),(0,.52,.215),(0,.28,.190),(0,.05,.085)]
    d=(B1-B0).normalized();q=V3(1,0,0);u=q.cross(d)
    m.loft([[B0+d*(t*(B1-B0).length)+q*(x*lerp(.075,.040,t))+u*(z*lerp(.060,.034,t)) for x,z in((-1,.55),(-.70,-.55),(0,-1),(.70,-.55),(1,.55),(.86,.80),(-.86,.80))] for t in(0,.04,.35,.7,.97,1)],lac(W,0x4a2010,None,ax=1),angle=35)
    tb(m,N,lambda t:lerp(.024,.019,t),W,9,6,lac(W,ax=2),squash=.75);tb(m,Fp,lambda t:.0165+.006*math.sin(t*math.pi),W,10,6,lac(hx(W,1.06),ax=1));bx(m,(.120,.036,.260),(0,.016,-.010),W,bev=.012,paint=lac(hx(W,.86)))
    ro(m,[(0,-.026),(.020,-.024),(.030,-.006),(.026,.014),(.012,.026),(0,.030)],(0,.748,.176),G,12,brass(G));[ro(m,[(.021,-.006),(.0245,0),(.021,.006)],(0,y,z),G,12,brass(G)) for y,z in((.52,.214),(.28,.190))]
    P=spline([V3(*p) for p in N],8);M_=16
    for i in range(M_):
        t=.05+.90*i/(M_-1);a=B0+(B1-B0)*(.10+.84*(1-i/(M_-1)))+u*.040*.9;b=P[min(len(P)-1,int((1-t)*0+t*(len(P)-1)))];a=B0+(B1-B0)*(.92-.84*i/(M_-1))+u*.028;c=0xc83a2a if i%7==0 else 0x2a4a8a if i%7==3 else STR
        tb(m,[tuple(a),(b.x,b.y-.012,b.z)],.0011,c,4,1,plain(c));ro(m,[(.0035,-.012),(.0035,.012),(0,.013)],(.018,b.y+.002,b.z),G,6,brass(G),RZ(math.pi/2))
    return m
def mu_drum():
    m=Model('mu_drum');W=0x8a4a22;S=C(0xe8d4a8);E=C(0xb08a58)
    m.lathe([(.212,-.060),(.220,-.056),(.220,.042),(.214,.050),(.205,.052)],30,lac(W,0x4a2010,None,ax=2),M=RX(math.pi/2),caps=False,angle=40);m.lathe([(.205,.052),(.196,.040),(.200,-.058),(.212,-.060)],30,lac(hx(W,.8),ax=2),M=RX(math.pi/2),caps=False,angle=40)
    def skin(co,n,t):
        r=math.hypot(co.x,co.y)/.212;k=1+.10*noise(V3(co.x*9,co.y*9,1),3);c=lerp(S,E,sstep(.70,1.0,r))*k;a=math.atan2(co.y,co.x)
        if n.z<0:return c*.72
        q=abs(math.sin(a*3));kn=abs(r-(.40+.10*q))<.030 or abs(r-(.40-.10*q))<.026 or abs(r-.60)<.013;return lerp(c,C(0x8a2a1c),.80 if kn else 0)*lerp(1.0,.93,sstep(0,.25,.25-r))
    m.lathe([(.2135,.030),(.2135,.050),(.206,.0565),(.150,.0560),(.110,.0560),(.090,.0560),(.060,.0560),(.030,.0560),(0,.0560)],48,S0(skin),M=RX(math.pi/2),caps=False,angle=50);m.lathe([(0,.050),(.10,.050),(.200,.050)],24,S0(skin),M=RX(math.pi/2)@Matrix.Rotation(0,4,'Y'),caps=False)
    for i in range(20):a=TAU*i/20;ro(m,[(.0055,0),(.0045,.003),(0,.0045)],(.2205*math.cos(a),.2205*math.sin(a),.024),0xdaa540,6,brass(),RZ(a-math.pi/2))
    for a in(0,math.pi/2):bx(m,(.400 if a==0 else .018,.018 if a==0 else .400,.014),(0,0,-.034),W,bev=.004,paint=lac(hx(W,1.1),ax=0 if a==0 else 1))
    return m
def mu_beater():
    m=Model('mu_beater');m.lathe([(0,-.118),(.010,-.114),(.0155,-.100),(.0125,-.080),(.0070,-.055),(.0062,0),(.0070,.055),(.0125,.080),(.0155,.100),(.010,.114),(0,.118)],10,lac(0xc89456,ax=1),caps=False,angle=50);return m
def mu_thumb():
    m=Model('mu_thumb');W=0xa8602c;bx(m,(.150,.034,.185),(0,0,0),W,bev=.009,paint=lac(W,0x5a2a12,(.55,1.0,lambda co:max(abs(co.x)/.075,abs(co.z)/.0925)),ax=2),segs=2);ro(m,[(0,.0176),(.020,.0178)],(0,0,.030),0x1c1008,18,plain(0x1c1008));m.lathe([(.0195,.0172),(.0205,.0196),(.0240,.0196),(.0250,.0172)],18,plain(0x5a2c14),M=TR(0,0,.030),caps=False)
    bx(m,(.128,.008,.010),(0,.021,-.052),0x3a2014,bev=.002,paint=lac(0x4a2616,ax=0));tb(m,[(-.062,.030,-.066),(.062,.030,-.066)],.0032,0xc8ccd6,6,1,steel())
    for i in range(9):x=(i-4)*.0130;L=.108-.0088*abs(i-4);tb(m,[(x,.024,-.082),(x,.030,-.062),(x,.0300,-.040),(x,.0375,-.050+L)],.0029,0xc8ccd6,5,3,steel(),squash=.5)
    for i in range(3):bx(m,(.012,.0022,.012),((i-1)*.030,.0178,.074),0xd8b45a,bev=0,paint=plain((0xa8342a,0xe8c85a,0x2e6a5a)[i]),R=Matrix.Rotation(.785,4,'Y'))
    return m
def mu_handdrum():
    m=Model('mu_handdrum');W=0x7a4420;m.lathe([(.120,0),(.126,.010),(.104,.090),(.088,.190),(.096,.290),(.140,.420),(.158,.520),(.160,.575)],22,lac(W,0x3a1c0c,None,ax=1),caps=False,angle=50);m.lathe([(.112,.006),(0,.010)],16,plain(0x140c06),caps=False)
    def sk(co,n,t):r=math.hypot(co.x,co.z)/.162;return lerp(C(0xecdcb4),C(0x9a7446),sstep(.62,1.0,r))*(1+.10*noise(V3(co.x*14,1,co.z*14),3))*lerp(.75,1.08,sstep(-.4,.9,n.y))
    m.lathe([(.1625,.545),(.1640,.578),(.156,.590),(.110,.592),(.055,.592),(0,.592)],26,S0(sk),caps=False,angle=50);[m.lathe([(r,y-.006),(r+.006,y),(r,y+.006)],22,plain(0xd8c08a,.62,1.15,.25,80),caps=False,angle=50) for r,y in((.1628,.548),(.1500,.470),(.0905,.200))]
    n=14
    for i in range(n):
        a,b=TAU*i/n,TAU*(i+.5)/n;f=lambda q,r,y:(r*math.sin(q),y,r*math.cos(q));tb(m,[f(a,.167,.548),f(b,.154,.472)],.0028,0xe0cc98,4,1,plain(0xe0cc98));tb(m,[f(b,.154,.472),f(a+TAU/n,.167,.548)],.0028,0xe0cc98,4,1,plain(0xe0cc98))
    for k,(y,c) in enumerate(((.385,0xa8342a),(.355,0xe8c85a),(.325,0x2e6a5a))):r=lerp(.096,.140,(y-.290)/.13)+.002;m.lathe([(r-.001,y-.011),(r+.004,y),(r+.001,y+.011)],22,plain(c),caps=False,angle=50)
    return m
def mu_hat():
    m=Model('mu_hat');c=0x4a5a3a;m.lathe([(0,.004),(.070,.006),(.092,.016),(.104,.050),(.108,.088),(.128,.098),(.170,.094),(.186,.100),(.186,.106),(.170,.101),(.128,.106),(.101,.094),(.097,.052),(.084,.024),(.060,.016),(0,.015)],24,plain(c,.55,1.12,.20,40),deform=lambda v,a:v+V3(0,.012*math.sin(a*2+1)*sstep(.10,.18,math.hypot(v.x,v.z)),0),angle=60);m.lathe([(.1085,.066),(.112,.076),(.1105,.088)],24,plain(0xa8342a),caps=False,angle=50)
    rn=random.Random(3)
    for i in range(9):a=rn.uniform(0,TAU);r=.058*math.sqrt(rn.random());ro(m,[(0,0),(.0125,0),(.0135,.0015),(.0125,.003),(0,.003)],(r*math.sin(a),.016+.003*(i%4),r*math.cos(a)),0xdaa540,12,brass(0xe8b84a if i%3 else 0xc8ccd6),RX(rn.uniform(-.3,.3))@RZ(rn.uniform(-.3,.3)))
    return m
