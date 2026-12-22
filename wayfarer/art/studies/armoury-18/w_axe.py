from w_sword import *
R_=.032
def haft(m,a,b=None,y0=-.105,y1=.665,r=None,wob=.001,seg=10): pole(m,y0,y1,r or (lambda v:.0180+.0042*sstep(.22,.55,v)),a,b,wob=wob,n=13,seg=seg)
def grp(m,h,mt=None,y0=-.070,y1=.075,r=.0190,turns=7,cap=True):
    grip(m,y0,y1,r,turns,paint=srgb(h),sw=.002,sub=4)
    if mt:bands(m,(y1+.006,y0-.007),r+.0030,.010,met(mt))
    if cap and mt:m.lathe([(.017,-.083),(.0255,-.090),(.0275,-.101),(.0215,-.113),(0,-.117)],10,met(mt),angle=35)
def eyebox(m,h,y=.543,w=.058,hh=.132,d=.056,x=-.004): m.box((w,hh,d),met(h),bevel=.009,segs=2,M=TR(x,y,0),angle=30)
def head(m,P,sharp,t,face,edge,blunt=.003,wide=.016,**k): edged(m,P,t,[wide if i in sharp else blunt for i in range(len(P))],face,edge,**k)
def arc(P,n=4): return crv(P,n)
def axe_outline(top,edge_,bot,n=4):
    """top/bot: neck points; edge_: spline points of the cutting edge, top to bottom -> outline, sharp index set"""
    E=crv(edge_,n);P=list(top)+E+list(bot);return P,set(range(len(top),len(top)+len(E)))
def w_axe_rusty():
    m=Model('w_axe_rusty');haft(m,0x5a4632,0x7a6048,wob=.004)
    P,S=axe_outline([(-.010,.60),(.06,.612),(.12,.655)],[(.165,.715),(.215,.64),(.226,.56),(.214,.48),(.150,.40)],[(.10,.455),(.05,.478),(-.010,.485)]);i=sorted(S)[7];P[i]=(P[i][0]-.034,P[i][1]);j=sorted(S)[12];P[j]=(P[j][0]-.022,P[j][1])
    ru=lambda co,n,t:lerp(srgb(0x8a7a6c),srgb(0x9c4f22),sstep(-.1,.3,noise(co,28)));head(m,P,S,.0150,ru,lambda co,n,t:srgb(0xa89a8e) if noise(co,34)<.1 else srgb(0xa86030));m.box((.056,.128,.054),ru,bevel=.009,segs=2,M=TR(-.004,.543,0),angle=30)
    wrap(m,.40,.47,.0215,6,0xb09a78,.0050);wrap(m,.615,.650,.0205,3,0xb09a78,.0050);wrap(m,-.075,.070,.0195,11,0x8a7a5c,.0046)
    m.box((.040,.020,.044),grain(0x7a6048,0xa08468),bevel=.003,M=TR(0,.668,0)@RZ(.12));return m.finish(reach=R_)
def w_axe_steel():
    m=Model('w_axe_steel');haft(m,0x5a3a26,0x8a6040)
    P,S=axe_outline([(-.010,.615),(.05,.618),(.11,.660)],[(.150,.760),(.222,.690),(.256,.585),(.246,.470),(.196,.365),(.120,.320)],[(.128,.40),(.10,.455),(.05,.480),(-.010,.482)]);head(m,P,S,.0165,tone(0xcfd9e2,.3,.75,.88,1.08),hexc(0xffffff),wide=.026,mid=(.45,.72))
    eyebox(m,0xa8b4be);both(lambda M,s:(slab(m,[(-.030,.575),(.030,.575),(.056,.548),(.030,.520),(-.030,.520)],.0265,.0320,met(0x2f62b0),M=M@Matrix.Diagonal((s,1,1,1)),bevel=.0015),[stud(m,M@Fz(y,.0285,-.004),.0060,zone=None,paint=met(0xe8eef2)) for y in(.505,.592)]))
    for s in(1,-1):slab(m,[(-.008,.30),(.008,.30),(.010,.48),(-.010,.48)],-.003,.003,met(0xa8b4be),M=TR(0,0,s*.0225),bevel=.0012);[stud(m,Fz(y,s*.0250),.0046,zone=None,paint=met(0xe8eef2)) for y in(.32,.38,.44)]
    slab(m,[(-.026,.505),(-.026,.585),(-.070,.572),(-.076,.545),(-.070,.518)],-.014,.014,met(0xa8b4be),bevel=.004);grp(m,0x274a86,0xb9c4ce);m.lathe([(.019,.63),(.0245,.640),(.0225,.662),(.010,.690),(0,.700)],10,met(0xb9c4ce),angle=35);return m.finish(reach=R_)
def w_axe_silver():
    m=Model('w_axe_silver');haft(m,0x4a5468,0x7a86a0)
    E=crv([(.066,.760),(.160,.740),(.232,.660),(.254,.555),(.226,.450),(.150,.375),(.060,.352)],4);I=crv([(.104,.395),(.142,.460),(.150,.555),(.134,.640),(.100,.705)],4);P=E+I;S=set(range(2,len(E)-2));head(m,P,S,.0125,tone(0xe6ecf4,.35,.75,.9,1.06),hexc(0xffffff),blunt=.004,wide=.022)
    slab(m,[(-.020,.572),(.146,.578),(.146,.532),(-.020,.518)],-.0110,.0110,met(0xb8c4d8),bevel=.003);eyebox(m,0xd8dee8,y=.545,hh=.110)
    both(lambda M,s:(gem(m,M@Fz(.545,.0275,-.004*s),.0150,0x3f62b8,0xcfe2ff),[m.lathe([(r,0),(r,.0012),(0,.0014)],12,hexc(0x4c6ea8),M=M@Fz(y,.0122,s*x),angle=30,ao=.1) for x,y,r in((.170,.660,.0075),(.190,.610,.0090),(.198,.555,.0105),(.188,.500,.0090),(.166,.452,.0075))]))
    edged(m,crv([(-.022,.580),(-.060,.592),(-.092,.560),(-.060,.566),(-.040,.545),(-.060,.524),(-.092,.530),(-.060,.498),(-.022,.510)],2),.0100,.004,met(0xd8dee8),hexc(0xffffff));grp(m,0xe8e6ee,0xd8dee8);m.lathe([(.019,.60),(.024,.610),(.018,.650),(.006,.700),(0,.735)],10,met(0xd8dee8),angle=35);return m.finish(reach=R_)
def w_axe_bark():
    m=Model('w_axe_bark');haft(m,0x5a3a20,0x8a6038,wob=.005)
    P,S=axe_outline([(-.012,.625),(.05,.608),(.10,.640)],[(.150,.735),(.225,.660),(.246,.560),(.228,.455),(.160,.365)],[(.10,.440),(.05,.470),(-.012,.462)]);head(m,P,S,.0190,lambda co,n,t:lerp(srgb(0x6a4426),srgb(0xb0824c),.5+.5*math.sin(math.hypot(co.x+.05,co.y-.545)*190+3*noise(co,9))),hexc(0xf0c878),wide=.024)
    m.box((.060,.150,.060),grain(0x4a3018,0x7a5838),bevel=.014,segs=2,M=TR(-.004,.545,0),angle=40)
    for k in range(4):m.tube([V3(.030*math.sin(a+k*1.6),lerp(.43,.665,u),.030*math.cos(a+k*1.6)) for u in[i/14 for i in range(15)] for a in[u*5]],lambda u:.0062*(1-.35*u),6,hexc(0x4f9a4a),angle=70)
    for (x,y,z,a,L) in((.03,.66,.012,-.9,.060),(-.03,.65,-.010,.8,.055),(-.034,.50,.016,2.0,.050),(.026,.44,.020,-2.4,.045),(0,.672,0,.1,.064)):leaf(m,TR(x,y,z)@RZ(a)@RX(.15),L,.0165,0x3f8a3f,0x9ada6a,t=.003)
    wrap(m,-.070,.070,.0200,10,0x5f9a48,.0040);ball(m,.0255,grain(0x7a5230,0xb98a54),M=TR(0,-.105,0));return m.finish(reach=R_)
def w_axe_kiln():
    m=Model('w_axe_kiln');haft(m,0x4a2a20,0x6a4434);P=[(-.012,.640),(.085,.640),(.190,.725),(.246,.700),(.246,.395),(.190,.365),(.085,.455),(-.012,.455)];head(m,P,{3,4},.0220,tone(0x4c4a5c,.36,.72,.85,1.25,.10),hexc(0xc0bccc),blunt=.007,wide=.030)
    both(lambda M,s:[(slab(m,[(s*x,y) for x,y in q],.0205,.0236,met(0x35333f),M=M,bevel=.0014),slab(m,[(s*(cx+(x-cx)*.62),cy+(y-cy)*.70) for x,y in q],.0232,.0246,two(0xff5a14,0xffd070,cy-.05,cy+.05),M=M,bevel=0,ao=.1)) for q in([(.075,.605),(.110,.628),(.110,.468),(.075,.490)],[(.128,.640),(.166,.668),(.166,.424),(.128,.454)]) for cx,cy in[(sum(p[0] for p in q)/4,sum(p[1] for p in q)/4)]])
    m.box((.078,.170,.066),met(0x5c5a6a),bevel=.010,segs=2,M=TR(-.004,.548,0),angle=30);both(lambda M,s:[stud(m,M@Fz(y,.033,-.004*s),.0085,zone=None,paint=hexc(0xff8a2a)) for y in(.492,.548,.604)])
    slab(m,[(-.040,.590),(-.040,.506),(-.100,.522),(-.118,.548),(-.100,.574)],-.022,.022,met(0x4c4a5c),bevel=.005);grp(m,0x7a2f1c,0x5c5a6a);bands(m,(.44,.655),.0235,.016,met(0x5c5a6a));return m.finish(reach=.04)
def w_axe_lamp():
    m=Model('w_axe_lamp');haft(m,0x7a3a24,0xa8603c);C_=(.110,.548)
    P,S=axe_outline([(-.010,.605),(.060,.612)],[(.118,.735),(.205,.680),(.248,.590),(.248,.506),(.205,.416),(.118,.361)],[(.060,.484),(-.010,.490)]);head(m,P,S,.0135,tone(0xf7e9c4,.35,.75,.88,1.05),hexc(0xfffdf0),wide=.024)
    for i in range(9):a=math.pi*(i-4)/9.5;both(lambda M,s,a=a:slab(m,[(s*(C_[0]+math.cos(a+d)*q),C_[1]+math.sin(a+d)*q) for d,q in((-.10,.050),(0,.094),(.10,.050))],.0130,.0152,met(0xd9a441),M=M,bevel=0,ao=.2))
    both(lambda M,s:(m.lathe([(.042,0),(.042,.006),(.034,.009),(.031,.006)],18,met(0xd9a441),M=M@Fz(C_[1],.0130,s*C_[0]),angle=30),m.lathe([(.032,.002),(.026,.013),(.012,.020),(0,.022)],14,lambda co,n,t:lerp(srgb(0xfff6b8),srgb(0xffa82a),sstep(.0,.032,math.hypot(co.x-C_[0],co.y-C_[1]))),M=M@Fz(C_[1],.0130,s*C_[0]),angle=50,ao=0)))
    eyebox(m,0xd9a441,y=.548,hh=.120);m.lathe([(.022,.600),(.028,.606),(.030,.616),(.026,.622)],10,met(0xd9a441),angle=30);flame(m,TR(0,.622,0),.0190,.085,(0xfff6c0,0xffc040,0xf07a20));grp(m,0xb8462a,0xd9a441);bands(m,(.45,.34),.0230,.010,met(0xd9a441));return m.finish(reach=R_)
def w_axe_frost():
    m=Model('w_axe_frost');haft(m,0x7a6a5a,0xa89884)
    P,S=axe_outline([(-.010,.620),(.07,.640),(.13,.690)],[(.188,.735),(.226,.640),(.224,.520),(.196,.395),(.150,.300)],[(.118,.340),(.108,.450),(.060,.490),(-.010,.486)]);head(m,P,S,.0170,two(0x6ab8e0,0xdff4ff,.30,.74,nz=.10),hexc(0xffffff),wide=.024,mid=(.4,.7),angle=9)
    eyebox(m,0x8a98a4,y=.552,hh=.140);both(lambda M,s:[m.tube([V3(s*(.050+.012*i),.52+.0*i,.0178-.001*i),V3(s*(.062+.012*i),.575,.0176-.001*i)],.0024,4,hexc(0x3a6a9a),M=M,ao=.1) for i in range(5)])
    for (x,z,a,r,h) in((-.030,.0,1.45,.024,.110),(-.028,.012,1.05,.016,.075),(-.028,-.010,1.85,.015,.070)):crystal(m,TR(x,.555,z)@RZ(a),r,h,0x5ab0e0,0xeafaff,6,.8)
    fur(m,.470,.020,.046,(0xe8eef2,0xb8c4cc,0x8a98a4),13,3);wrap(m,-.075,.075,.0195,11,0x5a7a9a,.0046);bands(m,(.655,),.0215,.014,met(0x8a98a4));ball(m,.0240,tone(0xe8dcc0,-.13,-.08,.85,1.05),M=TR(0,-.108,0));return m.finish(reach=R_)
def w_axe_storm():
    m=Model('w_axe_storm');haft(m,0x4a5a6a,0x6a7e90)
    P,S=axe_outline([(-.010,.588),(.08,.590),(.14,.612)],[(.196,.672),(.224,.600),(.226,.520),(.200,.448)],[(.14,.500),(.08,.512),(-.010,.512)]);head(m,P,S,.0150,tone(0xb0c0c8,.42,.7,.86,1.1),hexc(0xffffff),wide=.018)
    m.tube(spline([(-.010,.552,0),(-.066,.556,0),(-.118,.534,0),(-.148,.486,0)],4),lambda u:.0205*(1-u)**.7+.0006,8,tone(0xb0c0c8,.47,.58,1.15,.9),angle=45);eyebox(m,0xc88a38,y=.550,hh=.104)
    def anchor(M,s):
        M=M@TR(s*.112,.552,.0145);m.box((.0060,.058,.003),met(0xc88a38),bevel=.0006,M=M);m.box((.026,.0052,.003),met(0xc88a38),bevel=.0006,M=M@TR(0,.018,0));m.tube([M@V3(.021*math.sin(a),-.010-.019*math.cos(a),0) for a in[lerp(-1.35,1.35,i/10) for i in range(11)]],.0030,6,met(0xc88a38),angle=80);torus(m,.0060,.0020,met(0xc88a38),M=M@TR(0,.035,0)@RX(math.pi/2),seg=10)
    both(anchor);wrap(m,-.076,.085,.0195,13,0xe0d2a8,.0048);wrap(m,.36,.45,.0205,7,0xe0d2a8,.0048);bands(m,(.468,.632),.0220,.013,met(0xc88a38))
    m.tube(spline([(0,-.092,.020),(.030,-.120,.028),(.034,-.170,.022),(.004,-.196,.014),(-.026,-.168,.018),(-.020,-.118,.024),(0,-.092,.020)],4),.0042,6,hexc(0xe0d2a8),angle=70);ball(m,.0230,met(0xc88a38),M=TR(0,-.106,0));return m.finish(reach=R_)
def w_axe_canyon():
    m=Model('w_axe_canyon');haft(m,0xa8683c,0xd09860,y0=-.12,y1=.62,r=.0170)
    P,S=axe_outline([(-.012,.572),(.05,.570),(.10,.590)],[(.160,.636),(.182,.560),(.178,.480),(.150,.420)],[(.10,.470),(.05,.490),(-.012,.486)]);head(m,P,S,.0135,tone(0xb8c0c0,.4,.65,.86,1.1),hexc(0xffffff),wide=.016)
    both(lambda M,s:edged(m,star(8,.017,.5),.0020,.002,met(0x3ab8b0),hexc(0x9af0e8),M=M@TR(s*.110,.530,.0135)));eyebox(m,0x7a8488,y=.530,hh=.100,w=.050,d=.048);m.lathe([(0,0),(.012,0),(.017,.030),(.024,.046),(.024,.054),(.016,.054),(.013,.040),(0,.038)],10,met(0x7a8488),M=TR(-.026,.530,0)@RZ(math.pi/2),angle=35)
    for i,c in enumerate((0xc8402c,0xf0e6d0,0x2a9a98,0xf0c040,0xc8402c)):band(m,.36+.016*i,.0178,.0125,zone=None,paint=hexc(c),seg=12)
    for k,(a,L,c) in enumerate(((.35,.150,(0xf4f0e6,0xf4f0e6,0x3a2c28)),(-.05,.170,(0xf4f0e6,0xf4f0e6,0x8a2a20)),(-.45,.140,(0xc88a50,0xa86838,0x3a2c28)))):
        m.tube(spline([(-.014,.462,.012),(-.030-.012*k,.440,.018),(-.034-.016*k,.418,.018)],3),.0016,4,hexc(0x8a5a38));ball(m,.0055,hexc((0x3ab8b0,0xd84a2a,0xf0c040)[k]),M=TR(-.034-.016*k,.414,.018),seg=7,rows=5);feather(m,TR(-.034-.016*k,.405,.018)@RZ(math.pi-a*.5),L,.0155,c)
    wrap(m,.418,.470,.0185,5,0x8a5a38,.0048);wrap(m,-.085,.060,.0172,11,0x7a4a2c,.0044)
    for i in range(5):m.tube(spline([(.008-.004*i,-.106,.012),(.020-.009*i,-.135,.018),(.012-.011*i,-.180-.012*(i%2),.014)],3),.0022,4,hexc(0x9a5a30))
    return m.finish(reach=R_)
def w_axe_peaks():
    m=Model('w_axe_peaks');haft(m,0xb8843c,0xe0b870,r=.0180)
    P=crv([(.0,.632),(.080,.632),(.160,.600),(.222,.528),(.246,.440)],5)+crv([(.236,.448),(.200,.500),(.140,.560),(.070,.585),(.0,.590)],5);n=len(P);k=n//2;Q=[]
    for i,(x,y) in enumerate(P):Q.append((x,y+(.012 if i>=k and i%2 and i<n-6 else 0)))
    edged(m,Q,.0105,.0045,tone(0xc0c8cc,.42,.64,.85,1.1),hexc(0xf4f8fa));edged(m,crv([(0,.632),(-.060,.640),(-.112,.622)],4)+crv([(-.118,.566),(-.060,.590),(0,.590)],4),.0125,[.003]*8+[.010]*4+[.003]*6 if False else .004,tone(0xc0c8cc,.55,.64,.85,1.1),hexc(0xf4f8fa))
    m.box((.052,.066,.042),met(0xc83a2c),bevel=.007,segs=2,M=TR(0,.612,0),angle=30);both(lambda M,s:stud(m,M@Fz(.612,.021),.0095,zone=None,paint=met(0xe8eef2)))
    for a,b,c in((.44,.50,0x3f7be0),(.30,.34,0xf0c040)):wrap(m,a,b,.0185,5,c,.0040)
    m.tube(spline([(.018,.470,.010),(.050,.420,.026),(.040,.330,.030),(.052,.250,.022),(.030,.180,.022),(.018,.110,.012)],5),.0050,7,lambda co,nn,t:srgb(0x3f7be0) if math.sin(co.y*180)>-.4 else srgb(0xf4f0e4),angle=70)
    torus(m,.017,.0036,met(0xc83a2c),M=TR(.046,.285,.028)@RX(math.pi/2)@RY(.3)@Matrix.Diagonal((.75,1,1.35,1)),seg=14);grp(m,0x3a3a42,0xc0c8cc);m.lathe([(.014,-.112),(.010,-.130),(.002,-.165),(0,-.168)],8,met(0xc0c8cc),angle=40);return m.finish(reach=R_)
def w_axe_fire():
    m=Model('w_axe_fire');haft(m,0x3a2420,0x5a3a32,wob=.003);r=random.Random(4)
    P=[(-.030,.640),(.040,.650),(.100,.700),(.150,.752),(.210,.690),(.236,.640),(.258,.560),(.236,.500),(.240,.440),(.180,.350),(.110,.420),(.050,.450),(-.030,.450)];ro=lambda co,n,t:srgb(0x3f3a46)*(.82+.6*max(-.3,noise(co,24)))
    head(m,P,{3,4,5,6,7,8,9},.0270,ro,lambda co,n,t:lerp(srgb(0xff7a1e),srgb(0xffd860),sstep(-.3,.4,noise(co,30))),blunt=.012,wide=.020,angle=7,mid=(.5,.7))
    for q in([(.020,.600),(.062,.606),(.090,.572),(.140,.600),(.186,.640)],[(.090,.572),(.110,.520),(.160,.505),(.205,.470)],[(.030,.520),(.070,.500),(.110,.520)],[(.140,.600),(.180,.570),(.220,.565)]):both(lambda M,s,q=q:m.tube([V3(s*x,y,.0285) for x,y in q],lambda u:.0062*(1-.55*u),5,lambda co,n,t:lerp(srgb(0xffe08a),srgb(0xff6a18),sstep(.02,.2,abs(co.x))),M=M,angle=30,ao=0))
    m.loft([[V3(x,.548+v.x*q,v.z*q*.8) for v in ringpts(0,1,1,7,2)] for x,q in((-.020,.066),(-.050,.052),(-.084,.036),(-.110,.018),(-.130,.002))],ro,angle=8);wrap(m,-.075,.075,.0195,10,0x8a2f1c,.0048);wrap(m,.36,.43,.0205,6,0x8a2f1c,.0050);m.lathe([(.017,-.088),(.030,-.098),(.026,-.120),(0,-.130)],6,ro,angle=8);return m.finish(reach=.04)
def w_axe_dead():          # a scythe, two-handed
    m=Model('w_axe_dead');S=spline([(.020,-.42,0),(.004,-.20,0),(-.004,0,0),(.004,.30,0),(.026,.62,0),(.030,.86,0)],6);m.tube(S,lambda u:.0165+.003*math.sin(u*7),9,grain(0x3a3034,0x5a4c50),angle=60)
    P=crv([(.020,.905),(.110,.900),(.230,.852),(.330,.755),(.385,.630)],6)+crv([(.372,.640),(.300,.735),(.205,.800),(.110,.828),(.026,.826)],6);n=len(P);k=n//2;edged(m,P,.0090,[.004]*k+[.016]*(n-k-1)+[.004],two(0x4a4c5c,0x8a90a4,.6,.92,nz=.1),lambda co,nn,t:srgb(0xe4ecf4) if t%n>=k-1 else srgb(0x5a5c6c))
    both(lambda M,s:slab(m,[(s*x,y) for x,y in crv([(.060,.870),(.140,.862),(.220,.828)],4)+crv([(.214,.822),(.138,.850),(.060,.858)],4)],.0088,.0104,two(0xc8ffe0,0x4fd89a,.06,.22,0),M=M,bevel=0,ao=.1))
    skull(m,TR(.028,.862,0)@RY(math.pi/2),.044);m.lathe([(.022,.770),(.027,.778),(.024,.800),(.026,.815)],10,met(0x4a4a58),M=TR(.028,0,0),angle=35)
    for y,x in((.16,-.002),(-.17,.002)):m.tube(spline([(x,y,0),(x-.030,y+.006,.020),(x-.052,y+.028,.030),(x-.056,y+.052,.030)],4),lambda u:.0125-.003*u,8,tone(0xe8dcc0,nz=.08),angle=60);bands(m,(y,),.0205,.020,met(0x4a4a58))
    ribbon(m,[(.034,.800,.020),(.052,.740,.030),(.036,.680,.024),(.056,.610,.030),(.040,.550,.022)],lambda u:.0150*(1-.4*u),0x4a2a5a);ribbon(m,[(.026,.800,.022),(.010,.750,.030),(.018,.690,.026),(.0,.640,.026)],lambda u:.0130*(1-.4*u),0x5a3a6a)
    m.lathe([(.018,-.40),(.022,-.41),(.012,-.45),(0,-.47)],8,met(0x4a4a58),M=TR(.018,0,0),angle=35);return m.finish(reach=.04)
def w_axe_empire():          # the bundle of rods
    m=Model('w_axe_empire')
    for i in range(9):
        a=TAU*i/8;q=.0170 if i<8 else 0;m.lathe([(0,-.112-.004*(i%3))]+[(.0092,-.108),(.0092,.70+.006*(i%2))]+[(0,.706+.006*(i%2))],7,grain(0x8a5a34 if i%2 else 0xa87242,0xc89a60),M=TR(q*math.sin(a),0,q*math.cos(a)),angle=45)
    for y in(-.060,.010,.080,.25,.42,.665):m.lathe([(.0265,y-.011),(.0300,y-.008),(.0300,y+.008),(.0265,y+.011)],16,tone(0x9a2030,nz=.05),angle=30)
    P,S=axe_outline([(-.012,.605),(.06,.600),(.11,.622)],[(.172,.690),(.232,.640),(.250,.550),(.232,.460),(.172,.410)],[(.11,.478),(.06,.500),(-.012,.495)]);head(m,P,S,.0145,tone(0xd2dadf,.4,.7,.86,1.1),hexc(0xffffff),wide=.020);eyebox(m,0xc8963c,y=.550,hh=.120,w=.070,d=.070,x=0)
    both(lambda M,s:([leaf(m,M@TR(s*.105+q*.022*math.sin(a),.545-.030*math.cos(a),.0150)@RZ(-q*(math.pi-a)*.95+0),.020,.0058,0xa8741c,0xf0cc68,curl=.02,t=.0014) for q in(1,-1) for a in(.3,.9,1.5,2.1)],stud(m,M@Fz(.550,.035),.0130,zone=None,paint=met(0xc8963c))))
    ball(m,.0190,met(0xc8963c),M=TR(0,.722,0));m.lathe([(.024,.700),(.026,.706),(.018,.712)],12,met(0xc8963c),angle=30);return m.finish(reach=.03)
def w_axe_dream():
    m=Model('w_axe_dream');haft(m,0x3a2f78,0x6a58b8);E=crv([(.040,.775),(.140,.770),(.225,.690),(.258,.570),(.225,.450),(.140,.370),(.040,.365)],5);I=crv([(.110,.420),(.160,.490),(.176,.570),(.160,.650),(.110,.720)],4);P=E+I
    head(m,P,set(range(3,len(E)-3)),.0120,lambda co,n,t:lerp(srgb(0xf6e6a0),srgb(0xffffff),sstep(.4,.72,co.y)),hexc(0xfffef0),blunt=.004,wide=.020);slab(m,[(-.020,.590),(.172,.582),(.172,.558),(-.020,.546)],-.008,.008,met(0x8a78d8),bevel=.0025)
    m.box((.056,.108,.052),met(0x5a48a8),bevel=.012,segs=2,M=TR(0,.568,0),angle=30);both(lambda M,s:edged(m,star(5,.022,.45),.0045,.0035,hexc(0xffe88a),hexc(0xfffbe0),M=M@TR(0,.568,.0270)))
    m.tube([V3(.128,.560,0),V3(.128,.500,0)],.0010,4,hexc(0xfff4c0));edged(m,star(5,.0230,.45),.0055,.0040,hexc(0xffd86a),hexc(0xfffbe0),M=TR(.128,.478,0));edged(m,star(4,.0125,.4),.003,.002,hexc(0xfff0a8),hexc(0xffffff),M=TR(.096,.648,0))
    for i,(x,y,q) in enumerate(((-.036,.60,.024),(-.056,.575,.020),(-.034,.545,.022),(-.074,.590,.014))):ball(m,q,hexc(0xf4eaff if i%2 else 0xd8c8f8),M=TR(x,y,0),seg=10,rows=6,ao=.5)          # a bit of cloud, stuck to the back
    grp(m,0xf0a8c8,0xe8d48a);bands(m,(.44,.665),.0225,.012,met(0xe8d48a));return m.finish(reach=R_)
def w_axe_godbones():
    m=Model('w_axe_godbones');haft(m,0x9a7a54,0xc8a878,wob=.004);bo=lambda co,n,t:lerp(srgb(0xc0a070),srgb(0xf4e8cc),sstep(-.35,.4,noise(co,18)+.4*n.z))
    P=crv([(-.016,.655),(.060,.676),(.130,.690),(.196,.700),(.222,.668)],4)+crv([(.200,.640),(.130,.632),(.060,.600),(.030,.540),(.026,.470),(-.016,.470)],4);edged(m,P,.0250,.010,bo,bo,angle=45)
    for i,(x,y,L,w) in enumerate(((.205,.655,.090,.016),(.170,.645,.118,.0185),(.130,.636,.105,.0175),(.092,.622,.084,.0155),(.060,.600,.062,.0130))):m.loft([[V3(x+q.x*w*(1-max(0,u)**1.6)+.014*u*u,y-L*u,q.z*w*.72*(1-max(0,u)**1.6)) for q in ringpts(0,1,1,8)] for u in(-.12,.1,.35,.6,.85,.995)],lambda co,n,t,y=y,L=L:lerp(srgb(0xd8b880),srgb(0xfffaf0),sstep(y-.1*L,y-.5*L,co.y)),angle=45)
    wrap(m,.455,.500,.0290,4,0x8a4a34,.0060);wrap(m,.615,.650,.0300,3,0x8a4a34,.0060);m.box((.050,.190,.050),bo,bevel=.014,segs=2,M=TR(-.002,.560,0),angle=45);wrap(m,-.075,.075,.0200,10,0x8a4a34,.0048)
    ring=[V3((.004+.020*u**1.2)*math.sin(u*TAU*2),-.104+(.004+.020*u**1.2)*math.cos(u*TAU*2),0) for u in[i/34 for i in range(35)]];m.tube(ring,lambda u:.003+.0066*u,8,bo,squash=1.3,angle=60);return m.finish(reach=.04)
def w_axe_elder():
    m=Model('w_axe_elder');haft(m,0x5a4028,0x8a6a44,wob=.006)
    P,S=axe_outline([(-.040,.600),(.040,.625),(.110,.640)],[(.176,.665),(.218,.600),(.228,.540),(.212,.475),(.170,.420)],[(.110,.455),(.040,.478),(-.040,.500)]);head(m,P,S,.0250,lambda co,n,t:srgb(0x7a8a84)*(1+.45*noise(co,34)),lambda co,n,t:srgb(0xc8d8d0)*(1.1 if t%2 else .85),blunt=.010,wide=.024,angle=6,mid=(.5,.72))
    for k in range(5):          # the roots have hold of it
        a=k*TAU/5;m.tube(spline([V3(.024*math.sin(a),.40,.024*math.cos(a)),V3(.030*math.sin(a+.5),.46,.032*math.cos(a+.5)),V3(.020+.034*math.sin(a+1.0),.53,.036*math.cos(a+1.0)),V3(.026*math.sin(a+1.8),.61,.032*math.cos(a+1.8)),V3(.012*math.sin(a+2.4),.685,.014*math.cos(a+2.4))],4),lambda u:.0115*(1-.55*u),7,grain(0x4a3420,0x7a5a38),angle=60)
    for (x,y,z,a,L) in((.01,.685,0,-.5,.060),(0,.690,0,.45,.066),(-.03,.48,.020,1.9,.044),(-.026,.62,-.02,1.2,.050)):leaf(m,TR(x,y,z)@RZ(a),L,.0170,0x3a8a48,0xa8e070,t=.003)
    both(lambda M,s:m.tube([V3(s*(.115+(.004+.0195*u)*math.cos(u*TAU*1.75)),.548+(.004+.0195*u)*math.sin(u*TAU*1.75),.0215-.012*u) for u in[i/26 for i in range(27)]],.0034,5,hexc(0x4fd89a),M=M,ao=.1))
    wrap(m,-.075,.075,.0205,10,0x6a8a4a,.0044);ball(m,.0265,grain(0x5a4028,0x8a6a44),M=TR(0,-.108,0));return m.finish(reach=.04)
def w_axe_shire():          # a cleaver
    m=Model('w_axe_shire');P=[(-.024,.250),(.150,.246),(.178,.262),(.184,.300),(.190,.600),(.176,.630),(.140,.645),(-.024,.640)];edged(m,P,.0090,[.003,.006,.016,.018,.018,.012,.004,.003],tone(0xc8d2d6,.25,.64,.86,1.08),lambda co,n,t:srgb(0xffffff) if t%8 in(1,2,3,4) else srgb(0x9aa6ac))
    both(lambda M,s:(m.lathe([(.0205,0),(.0195,.0016),(.0155,.0016),(.0145,.0002)],16,met(0x8a969c),M=M@Fz(.600,.0090,s*.010),angle=30,ao=.2),m.lathe([(.0145,.0004),(0,.0006)],14,hexc(0x33434c),M=M@Fz(.600,.0090,s*.010),ao=0),[m.box((.002,.030,.001),hexc(0x9aa6ac),bevel=0,M=M@TR(s*x,y,.0092)@RZ(.5),ao=0) for x,y in((.09,.42),(.105,.45),(.06,.36),(.12,.33))]))
    slab(m,[(-.024,.210),(.030,.215),(.034,.252),(-.024,.262)],-.0135,.0135,met(0xc88a38),bevel=.003)
    m.loft([[V3(q.x*a+c,y,q.z*b) for q in ringpts(0,1,1,12,2.8)] for y,a,b,c in((-.115,.012,.010,-.004),(-.106,.027,.018,-.004),(-.080,.029,.0185,-.002),(-.030,.0215,.0165,0),(.040,.0225,.0165,0),(.120,.0215,.0165,.001),(.218,.0225,.0155,.002))],grain(0x8a4a24,0xc07c44),angle=55)
    both(lambda M,s:[stud(m,M@Fz(y,.0162),.0065,zone=None,paint=met(0xd9a441)) for y in(-.040,.050,.140)]);slab(m,crv([(.046,.012),(.020,.030),(.0,.018),(-.030,.034),(-.052,.010),(-.030,-.002),(-.016,-.036),(.004,-.016),(.030,-.030),(.040,-.008)],2,True),.0186,.0215,hexc(0xf4f0e4),M=TR(-.002,-.078,0)@Matrix.Diagonal((.35,.4,1,1)),bevel=0,ao=.2);return m.finish(reach=R_)
def w_axe_machine():          # a round saw on a stick
    m=Model('w_axe_machine');haft(m,0x4a5058,0x6a727a,wob=0);n=18;P=[]
    for i in range(n):a=TAU*i/n;P+=[(.112*math.sin(a),.112*math.cos(a)),(.140*math.sin(a+.10),.140*math.cos(a+.10)),(.112*math.sin(a+.16),.112*math.cos(a+.16))]
    C_=TR(.118,.560,0);edged(m,P,.0050,.0055,lambda co,nn,t:srgb(0xb0babe)*(1+.10*math.sin(math.atan2(co.x-.118,co.y-.56)*3)),hexc(0xf4f8fa),M=C_,angle=8);m.lathe([(.060,0),(.058,.006),(.046,.009),(.040,.006)],18,met(0xb87a30),M=C_@Fz(0,.004),angle=30);m.lathe([(.060,0),(.058,.006),(.046,.009),(.040,.006)],18,met(0xb87a30),M=C_@Fz(0,-.004),angle=30)
    for s in(1,-1):
        slab(m,[(-.030,.600),(.118,.592),(.142,.560),(.118,.528),(-.030,.520)],-.004,.004,met(0x5a5f66),M=TR(0,0,s*.0185),bevel=.0015);stud(m,Fz(.560,s*.021,.118),.0170,zone=None,paint=met(0xc88a38));[stud(m,Fz(y,s*.021,-.004),.0065,zone=None,paint=met(0xc88a38)) for y in(.540,.580)]
    m.box((.074,.120,.062),met(0xa83a24),bevel=.008,segs=2,M=TR(-.036,.560,0),angle=30)          # the little engine
    for i in range(4):m.box((.080,.007,.068),met(0x7a2a1c),bevel=.001,M=TR(-.036,.522+.025*i,0))
    m.tube(spline([(-.050,.615,.012),(-.056,.660,.012),(-.040,.690,.012),(-.044,.720,.012)],4),lambda u:.0095+.003*u,8,met(0x8a9096),angle=50);m.tube(spline([(-.066,.510,.010),(-.070,.420,.014),(-.034,.340,.018),(-.016,.260,.014)],5),.0052,7,met(0xb87a30),angle=70)
    m.tube([V3(0,y,0) for y in[lerp(-.075,.078,i/28) for i in range(29)]],lambda u:.0195+.0022*math.cos(u*TAU*13),12,tone(0x2c3038,nz=.1),angle=40);bands(m,(.084,-.084,.26,.46),.0225,.013,met(0xb87a30));m.lathe([(.017,-.090),(.026,-.094),(.026,-.114),(0,-.118)],6,met(0x8a9096),angle=20);return m.finish(reach=.04)
def w_axe_bright():          # two-headed, blue and white
    m=Model('w_axe_bright');haft(m,0xf0ece0,0xffffff)
    for s in(1,-1):
        P,S=axe_outline([(-.004,.598),(.050,.594),(.095,.628)],[(.130,.710),(.186,.650),(.206,.548),(.186,.446),(.130,.386)],[(.095,.468),(.050,.502),(-.004,.498)]);head(m,[(s*x,y) for x,y in P],S,.0125,tone(0xe8c890,.4,.7,.86,1.1),hexc(0xfff4d8),wide=.018)
        both(lambda M,q,s=s:[m.tube([V3(q*s*(.150+.010*math.sin(i*2.1)),.440+.018*i,.0105) for i in(k,k+1)],.0030,4,hexc(0x2a6ad0),M=M,ao=.1) for k in range(12)])
    m.lathe([(.020,.480),(.032,.488),(.036,.520),(.030,.548),(.036,.576),(.032,.608),(.020,.616)],14,met(0xe0b050),angle=35);both(lambda M,s:m.lathe([(.0165,0),(.015,.006),(.0075,.009),(0,.0095)],14,lambda co,n,t:srgb(0xffffff) if math.hypot(co.x,co.y-.548)>.0085 else srgb(0x2a6ad0),M=M@Fz(.548,.0290),angle=40))
    m.lathe([(.020,.630),(.024,.640),(.012,.672),(.018,.690),(.008,.720),(0,.728)],10,met(0xe0b050),angle=35);grp(m,0x2a6ad0,0xe0b050)
    for y in(.18,.30,.42):m.lathe([(.0205,y-.012),(.0222,y-.009),(.0222,y+.009),(.0205,y+.012)],12,hexc(0x2a6ad0),angle=30)
    return m.finish(reach=R_)
def w_axe_giant():          # somebody's razor
    m=Model('w_axe_giant');P=[(-.010,.250),(.090,.262),(.118,.290),(.122,.690),(.106,.735),(.050,.742),(.030,.705),(-.010,.690)];edged(m,P,.0145,[.003,.010,.040,.040,.028,.008,.004,.003],tone(0xd0dade,.25,.74,.88,1.06),hexc(0xffffff),mid=(.5,.55));m.box((.022,.44,.032),met(0xa8b4ba),bevel=.005,M=TR(-.012,.470,0))
    for s in(1,-1):          # the scales it folds into
        O=crv([(-.024,.310),(.010,.312),(.024,.240),(.022,.060),(.020,-.060),(.010,-.116),(-.012,-.122),(-.026,-.090),(-.026,.060),(-.030,.220)],3,True);slab(m,O,-.0045,.0045,lambda co,n,t:lerp(srgb(0x8a3a2c),srgb(0xe07a50),.5+.5*math.sin(co.y*46+4*noise(co,16))),M=TR(0,0,s*.0145),bevel=.0022,segs=2)
        for y in(.275,-.085):stud(m,Fz(y,s*.0185,-.004),.0098,zone=None,paint=met(0xd9a441))
    m.box((.030,.020,.022),met(0xd9a441),bevel=.003,M=TR(-.002,-.100,0));both(lambda M,s:m.tube([V3(s*(.045+.012*math.cos(a)),.520+.020*math.sin(a),.0148) for a in[TAU*i/16 for i in range(17)]],.0018,4,hexc(0x8a98a0),M=M,ao=0))
    return m.finish(reach=R_)
