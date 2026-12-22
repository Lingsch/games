from forge import *
W=lambda a,b,p=.8,e=1.5:(lambda u:lerp(a,b,u/p) if u<p else b*(1-((u-p)/(1-p))**e)+.0002)
T=lambda a,b,p=.84:(lambda u:lerp(a,b,u)*(1 if u<p else max(.04,1-((u-p)/(1-p))**2*.95)))
F=.03
def bl(m,y0,y1,w,t,h,**k):
    pk={q:k.pop(q) for q in('edge_b','body','ro','tip') if q in k};full=k.get('full',(.70,.62))
    blade(m,y0,y1,w,t,zone=None,paint=bpaint(h,pk.get('edge_b',1.3),pk.get('body',1),bool(full),y0,y1,pk.get('ro'),pk.get('tip')),**k)
def w_sword_rusty():
    m=Model('w_sword_rusty');r=random.Random(5);N=[(.22,.35),(.41,.55),(.63,.4),(.80,.5)]
    nt=lambda u,s:1-sum(d*math.exp(-((u-c)/.016)**2) for i,(c,d) in enumerate(N) if i%2==s)
    st=sorted(set([0,.04,.1,.16,.3,.36,.48,.56,.7,.75,.86,.9,.95,1]+[c+q for c,_ in N for q in(-.022,-.01,0,.01,.022)]))
    A,B,D=srgb(0x9a8a7c),srgb(0x9c4f22),srgb(0x5d3a28)
    blade(m,.104,.93,lambda u:W(.031,.027,.86,1.2)(u)*nt(u,0),T(.0088,.006),zone=None,right=lambda u:W(.031,.027,.86,1.2)(u)*nt(u,1),cx=lambda u:.016*math.sin(u*3.4)*u,st=st,full=(.6,.5),paint=lambda co,n,k:lerp(lerp(A,B,sstep(-.1,.35,noise(co,24))),D,sstep(.3,.6,noise(co,17)))*(1.15 if k in(0,6,8,14) else .92))
    guard(m,.100,.090,.004,.0115,.0125,zone=None,paint=lambda co,n,t:lerp(srgb(0x7a5a44),srgb(0x9c4f22),sstep(-.2,.3,noise(co,40)))*(1.1 if n.y>.3 else .85),lobe=.004)
    wrap(m,-.050,.070,.0165,9,0xa89878,.0046);pole(m,-.056,.080,.0155,0x4a3626)
    ribbon(m,[(.016,-.046,.008),(.030,-.070,.012),(.024,-.100,.010),(.034,-.130,.012)],.008,0xb0a080)
    pom(m,'disc',-.090,0x7a5238,1.0);return m.finish(reach=F)
def w_sword_steel():
    m=Model('w_sword_steel');bl(m,.108,1.0,W(.0325,.0255,.86,1.35),T(.0094,.0064),0xdfe8f0,full=(.62,.54))
    guard(m,.128,.094,-.034,.0105,.0125,zone=None,paint=met(0xb9c4ce),lobe=.0075,power=1.7)
    both(lambda M,s:slab(m,symm([(0,.146),(.016,.118),(.022,.098),(.014,.080),(0,.072)]),.008,.0185,met(0x8f9ba6),M=M,bevel=.002))
    both(lambda M,s:slab(m,[(0,.112),(.009,.098),(0,.084),(-.009,.098)],.017,.0225,met(0x2f62b0),M=M,bevel=.0014))
    hilt(m,0x274a86,0xb9c4ce,pm='octa',ps=1.05,y1=.072);return m.finish(reach=F)
def w_sword_silver():
    m=Model('w_sword_silver');bl(m,.112,.985,W(.0255,.0195,.8,1.7),T(.0085,.0058),0xf4f7fb,full=(.80,.74),fw=.30)
    for i in range(7):          # the moon's month, engraved
        k=abs(i-3)/3
        for s in(1,-1):
            y=.19+.075*i;m.lathe([(.0062,0),(.0062,.0012),(0,.0014)],12,hexc(0x4c6ea8),M=Fz(y,s*.0036),angle=30,ao=.1)
            if k>.05:m.lathe([(.0062*(1-.18*k),0),(.0062*(1-.18*k),.0010),(0,.0011)],12,hexc(0xe6ecf4),M=Fz(y,s*.0048,(1 if i<3 else -1)*.0056*k),angle=30,ao=.1)
    O=crv([(0,.076),(.040,.080),(.076,.100),(.094,.140),(.090,.178),(.078,.140),(.052,.114),(.020,.106),(0,.106)],4)
    edged(m,symm(O),.0095,.0045,met(0xe2e8f0),met(0xffffff));both(lambda M,s:gem(m,M@Fz(.092,.0100),.0115,0x3f62b8,0xcfe2ff))
    hilt(m,0xe8e6ee,0xd8dee8,pm='cres',ps=1.15,y1=.066);return m.finish(reach=F)
def w_sword_bark():
    m=Model('w_sword_bark');A,B=srgb(0x6a4426),srgb(0xa87a48);E_=srgb(0xf0c878)
    blade(m,.105,.95,lambda u:(.030+.006*math.sin(math.pi*min(1,u*1.25)))*(1 if u<.7 else (1-((u-.7)/.3)**1.7))+.0003,T(.0115,.0085),zone=None,full=None,paint=lambda co,n,k:E_ if k in(0,6,7,14) else lerp(A,B,.5+.5*math.sin(co.x*420+3*noise(V3(co.x*3,co.y*.6,0),11)))*(1.05 if k<7 else .9))
    for s in(1,-1):
        m.tube(spline([(0,.10,s*.0100),(.012,.18,s*.0105),(-.010,.27,s*.0105),(.010,.36,s*.0104),(-.007,.45,s*.0100),(.003,.53,s*.0095)],5),lambda u:.0040*(1-.6*u),6,hexc(0x4f9a4a),angle=70)
        for i,(x,y) in enumerate(((.012,.19),(-.010,.28),(.010,.37),(-.006,.46))):leaf(m,TR(x,y,s*.011)@(Matrix() if s>0 else RY(math.pi))@RZ((-1 if x*s>0 else 1)*.9),.040,.0125,0x3f8a3f,0x9ada6a)
    for s in(1,-1):
        for k,(L,a) in enumerate(((.115,1.15),(.080,.72))):leaf(m,TR(0,.082,0)@RZ(-s*a)@RX(.12*(1-2*k)),L,.0235,0x3a7f3c,0x8fd060,curl=.10,t=.006)
    ball(m,.0225,grain(0x6a4426,0xa87a48),M=TR(0,.086,0)@Matrix.Diagonal((1.1,1,.9,1)));wrap(m,-.046,.062,.0165,8,0x5f9a48,.0036);pole(m,-.056,.080,.0160,0x5a3a20,0x8a6038)
    ball(m,.024,grain(0x7a5230,0xb98a54,260),M=TR(0,-.078,0)@Matrix.Diagonal((1,1.15,1,1)));m.lathe([(.0265,-.070),(.027,-.062),(.018,-.052),(.010,-.050)],12,hexc(0x4a3018),angle=30);return m.finish(reach=F)
def w_sword_kiln():
    m=Model('w_sword_kiln');P=[(.030,.10),(.0335,.30),(.044,.72),(.047,.80),(.010,.93),(-.036,.83),(-.0385,.72),(-.030,.30),(-.030,.10)]
    edged(m,P,.0110,[.007,.012,.014,.014,.010,.012,.010,.008,.007],tone(0x4c4a5c,.1,.9,.85,1.2,.10),lambda co,n,t:srgb(0xb8b4c4)*(1.1 if co.x>0 else .75))
    for i,y in enumerate((.22,.35,.48,.61)):          # vents, still hot
        both(lambda M,s,y=y,i=i:(slab(m,[(-.012,y-.042),(.011,y-.036),(.013,y+.040),(-.013,y+.046)],.0095,.0126,met(0x35333f),M=M,bevel=.0012),slab(m,[(-.0065,y-.032),(.006,y-.028),(.0072,y+.030),(-.0072,y+.034)],.0120,.0134,two(0xff5a14,0xffd070,y-.03,y+.03),M=M,bevel=0,ao=.1)))
    slab(m,symm([(0,.116),(.060,.114),(.078,.104),(.082,.082),(.070,.074),(0,.070)]),-.0165,.0165,met(0x5c5a6a),bevel=.004)
    for x in(-.058,0,.058):both(lambda M,s,x=x:stud(m,M@Fz(.094,.0165,x),.0072,zone=None,paint=hexc(0xff8a2a)))
    hilt(m,0x7a2f1c,0x5c5a6a,pm=None,y1=.066,r=.0172);slab(m,symm([(0,-.054),(.024,-.058),(.028,-.082),(.018,-.100),(0,-.104)]),-.016,.016,met(0x5c5a6a),bevel=.004);both(lambda M,s:stud(m,M@Fz(-.080,.016),.0085,zone=None,paint=hexc(0xff8a2a)));return m.finish(reach=F)
def w_sword_lamp():
    m=Model('w_sword_lamp');L=[(.0085,.135),(.0150,.17),(.0150,.52),(.020,.60),(.021,.74)]
    for s in(1,-1):          # two bright tines with the light held between them
        P=[(.0065,.13),(.0065,.60),(.0,.66),(.0,.985),(.018,.86),(.0265,.72),(.0265,.30),(.0290,.13)];edged(m,[(s*x,y) for x,y in P],.0078,[.001,.001,.001,.001,.007,.009,.009,.009],tone(0xf7e9c4,.1,.95,.86,1.06),hexc(0xfffdf0))
    m.loft([[V3(x*q,y,z*q) for x,z in((.0064,0),(0,.0046),(-.0064,0),(0,-.0046))] for y,q in((.13,.8),(.2,1),(.52,1),(.62,.15))],lambda co,n,t:lerp(srgb(0xffb52a),srgb(0xfff6b8),sstep(.6,.15,co.y)),angle=10,ao=0)
    for y in(.24,.36,.48):both(lambda M,s,y=y:slab(m,poly(4,.0125),.0070,.0104,met(0xd9a441),M=M@TR(0,y,0),bevel=.0012))
    # the guard is a little lantern: four posts, a roof, a flame
    m.lathe([(0,.070),(.030,.070),(.034,.076),(.030,.082),(0,.082)],8,met(0xd9a441),angle=25);m.lathe([(0,.122),(.034,.122),(.036,.128),(.022,.142),(.010,.150),(0,.150)],8,met(0xd9a441),angle=25)
    for i in range(4):a=TAU*(i+.5)/4;rod(m,(.027*math.sin(a),.078,.027*math.cos(a)),(.027*math.sin(a),.126,.027*math.cos(a)),.0036,met(0xe8b860),6)
    flame(m,TR(0,.080,0),.0155,.044,(0xfff6c0,0xffc040,0xf07a20))
    for s in(1,-1):m.tube(spline([(s*.030,.076,0),(s*.066,.070,0),(s*.092,.086,0),(s*.090,.108,0),(s*.074,.106,0)],4),lambda u:.0082-.0045*u,7,met(0xd9a441),angle=60)
    hilt(m,0xb8462a,0xd9a441,pm='disc',ps=1.05,y1=.062,gemc=(0xe08a1a,0xfff0a0));return m.finish(reach=F)
def w_sword_frost():
    m=Model('w_sword_frost');P=[(.026,.10)]
    for i in range(9):y=.17+.075*i;P+=[(.0245-.0008*i,y),(.043-.0022*i,y+.022),(.0245-.0008*i,y+.030)]
    P+=[(.018,.88),(-.004,.965),(-.022,.86),(-.030,.62),(-.031,.30),(-.027,.10)]
    d=[.006]+[.004,.011,.004]*9+[.006,.004,.006,.007,.007,.006];edged(m,P,.0112,d,tone(0xf0e8d6,.1,.9,.86,1.05,.05),hexc(0xfffaf0))
    both(lambda M,s:edged(m,[(-s*.004+.0085,.14),(-s*.004+.0095,.5),(-s*.004+.001,.74),(-s*.004-.0085,.5),(-s*.004-.0085,.14)],.0145,.004,two(0x4fa8d8,0xc8f0ff,.14,.7),hexc(0xeaffff),M=M,ao=.2))
    m.loft([[V3(x,.088+.012*(x/.09)**2+q.x*h,q.z*h*1.1) for q in ringpts(0,1,1,10,2)] for x,h in((-.108,.001),(-.100,.007),(-.07,.013),(-.03,.0165),(0,.018),(.03,.0165),(.07,.013),(.100,.007),(.108,.001))],tone(0xe4d8bc,.07,.11,.85,1.05),angle=45)
    fur(m,.090,.019,.030,(0x7a8a96,0xb8c4cc,0xe8eef2),11,2);wrap(m,-.050,.060,.0165,10,0x8a6a4a,.0044);pole(m,-.056,.075,.0155,0x6a4a30)
    m.loft([[V3(r*math.cos(a),y,r*math.sin(a)) for a in[TAU*j/10 for j in range(10)]] for y,r in((-.105,.004),(-.098,.017),(-.080,.024),(-.062,.018),(-.052,.017))],tone(0xf0e8d6,-.1,-.05),angle=50);return m.finish(reach=F)
def w_sword_storm():
    m=Model('w_sword_storm');cx=lambda u:-.010*math.sin(u*math.pi*.5)+.060*u**2
    bl(m,.112,.80,lambda u:.030+.004*u if u<.72 else .033*(1-((u-.72)/.28)**1.15)+.0002,T(.0082,.0062,.8),0xc8d4da,cx=cx,right=lambda u:.030+.024*sstep(.15,.8,u) if u<.82 else (.054)*(1-((u-.82)/.18)**1.9)+.0002,full=(.60,.52),fw=.16)
    # a little ship's wheel for a guard, brass and teak
    torus(m,.056,.0088,met(0xd9a441),M=TR(0,.090,0),seg=24)
    for i in range(8):
        a=TAU*(i+.5)/8;rod(m,(.016*math.sin(a),.090,.016*math.cos(a)),(.080*math.sin(a),.090,.080*math.cos(a)),lambda u:.0046+.0022*math.sin(u*9),grain(0x7a4526,0xb0703c),7);ball(m,.0068,met(0xd9a441),M=TR(.082*math.sin(a),.090,.082*math.cos(a)),seg=8,rows=5)
    m.lathe([(0,.076),(.022,.076),(.026,.084),(.026,.098),(.018,.106),(0,.106)],12,met(0xd9a441),angle=30)
    m.tube(spline([(.056,.088,0),(.070,.050,0),(.062,-.010,0),(.034,-.060,0),(.006,-.080,0)],5),.0058,8,met(0xd9a441),squash=1.5,angle=70)
    wrap(m,-.054,.066,.0160,11,0xe0d2a8,.0042);pole(m,-.058,.080,.0150,0x5a3a24);pom(m,'ball',-.084,0xd9a441,1.0);return m.finish(reach=F)
def w_sword_plains():
    m=Model('w_sword_plains');cx=lambda u:-.030*math.sin(u*math.pi*.62)+.150*u**2.3
    bl(m,.106,1.0,lambda u:.0175 if u<.72 else .0175*(1-((u-.72)/.28)**1.4)+.0002,T(.0078,.0052),0xdce4ea,cx=cx,right=lambda u:.0195+.004*u if u<.86 else .0235*(1-((u-.86)/.14)**1.6)+.0002,full=(.72,.66),fw=.12)
    O=[(.104,.094),(.108,.084),(.098,.076),(.040,.080),(.018,.068),(0,.066)];slab(m,symm([(0,.112),(.016,.108),(.036,.096)]+O),-.009,.009,met(0xc89038),bevel=.003)
    both(lambda M,s:slab(m,symm([(0,.150),(.010,.128),(.013,.100),(0,.080)]),.006,.0125,met(0xc89038),M=M,bevel=.002));both(lambda M,s:gem(m,M@Fz(.096,.012),.0090,0xa8231c,0xff8a70))
    grip(m,-.046,.066,.0155,7,paint=srgb(0x3a2c26));bands(m,(.069,-.050),.0195,.010,met(0xc89038))
    H=[(-.052,0,.014,.013),(-.066,.004,.0165,.013),(-.080,.012,.018,.0125),(-.092,.026,.017,.0115),(-.098,.042,.012,.0095),(-.098,.055,.0085,.008),(-.097,.060,.002,.002)]          # a horse's head, bronze
    m.loft([[V3(x+q.x*a*(.9 if i>2 else 1),y+q.x*a*(.0 if i<3 else -.7),q.z*b) for q in ringpts(0,1,1,10,2.2)] for i,(y,x,a,b) in enumerate(H)],met(0xc89038),angle=45)
    for s in(1,-1):leaf(m,TR(.004,-.088,s*.007)@RZ(math.pi*.86)@RX(-.3*s),.020,.005,0x9a6a24,0xe8b860,t=.0025)
    for i in range(5):m.tube(spline([(-.014+.004*i,-.058-.008*i,0),(-.028+.004*i,-.066-.008*i,0),(-.032+.003*i,-.080-.007*i,0)],3),.0036,5,hexc(0x2a1c18),angle=60)
    m.tube(spline([(-.014,-.050,0),(-.030,-.040,.006),(-.038,-.060,.008)],4),.0024,5,hexc(0xb02a20));tassel(m,(-.038,-.066,.008),.085,0xc8281c);return m.finish(reach=F)
def w_sword_sands():
    m=Model('w_sword_sands');P=crv([(.026,.10),(.030,.26),(.036,.44),(.056,.62),(.096,.76),(.150,.875)],5)+crv([(.118,.842),(.072,.815),(.030,.755),(-.004,.62),(-.022,.44),(-.026,.26),(-.024,.10)],5)[1:]
    n=len(P);d=[.014 if i<24 else .005 for i in range(n)];d[0]=d[-1]=.004;edged(m,P,.0078,d,tone(0xd8dfe2,.1,.85,.84,1.08),lambda co,nn,t:srgb(0xffffff) if t%n<25 else srgb(0xb0b8bc))
    both(lambda M,s:m.tube(spline([(s*x,y,.0084) for x,y in((-.012,.13),(-.011,.30),(-.005,.46),(.012,.60),(.040,.70))],5),lambda u:.0036*(1-.5*u),5,met(0xe0a838),M=M,angle=60,ao=.2))
    for i,(x,y) in enumerate(((-.0105,.18),(-.0105,.27),(-.0085,.36),(-.002,.47))):both(lambda M,s,x=x,y=y:gem(m,M@Fz(y,.0084,s*x),.0072,0x12868e,0x80f0e0,.5))
    slab(m,symm(crv([(0,.112),(.020,.106),(.048,.092),(.074,.096),(.088,.114),(.100,.108),(.098,.086),(.080,.072),(.040,.070),(0,.076)],4)),-.0105,.0105,met(0xe0a838),bevel=.0035);both(lambda M,s:gem(m,M@Fz(.092,.0100),.0125,0x12868e,0x80f0e0))
    cxg=lambda y:V3(.012*math.sin((.07-y)*14),0,0);grip(m,-.050,.066,.0160,8,paint=srgb(0xf0ead8),axis=cxg);band(m,.069,.0200,.011,zone=None,paint=met(0xe0a838))
    c=cxg(-.056);m.lathe([(.016,-.050),(.021,-.056),(.017,-.064),(.026,-.078),(.024,-.092),(.012,-.104),(.004,-.116),(0,-.118)],12,met(0xe0a838),M=TR(c.x,0,0),angle=35);return m.finish(reach=.035)
def w_sword_jungle():
    m=Model('w_sword_jungle');P=symm(crv([(0,.925),(.036,.915),(.048,.88),(.047,.6),(.042,.3),(.034,.16),(.022,.10)],3))
    edged(m,P,.0135,.006,grain(0x8a5630,0xc08a52,170),hexc(0x6a3f22));r=random.Random(2)
    for s in(1,-1):          # eight black glass teeth a side
        for i in range(8):
            y=.215+.084*i;x=.0435+.004*sstep(.2,.8,y);h=.036;edged(m,[(s*(x-.006),y-h),(s*(x+.022+r.uniform(-.003,.003)),y-h*.55+r.uniform(-.006,.006)),(s*(x+.030+r.uniform(-.004,.002)),y+r.uniform(-.006,.006)),(s*(x+.020),y+h*.7),(s*(x-.006),y+h)],.0085,.009,tone(0x34323f,None,None,nz=.35,f=60),lambda co,n,t:srgb(0x3c3a4c)*(1.5 if t%3 else .8),angle=6)
    for i,(y,c) in enumerate(((.24,0xc8402c),(.36,0x2a9a78),(.48,0xe8b030),(.60,0xc8402c),(.72,0x2a9a78))):both(lambda M,s,y=y,c=c,i=i:(slab(m,[(-.026,y-.020),(0,y-.036),(.026,y-.020),(.026,y),(0,y-.014),(-.026,y)],.0125,.0150,hexc(c),M=M,bevel=.0008)))
    both(lambda M,s:gem(m,M@Fz(.835,.0130),.0170,0x1f8a5c,0x9af0b8,.5))
    wrap(m,-.050,.080,.0175,10,0xd8b070,.0042);pole(m,-.072,.110,.0165,0x6a3f22)
    for k,(a,L) in enumerate(((-.55,.13),(-.2,.16),(.2,.15),(.55,.12))):feather(m,TR(0,.098,.017)@RZ(math.pi+a)@RX(-.22),L,.0135,(0xf4ecd8,0x20a070,0x1a7a90) if k%2 else (0xf0c040,0xd83a2a,0x8a1c20))
    bands(m,(.096,-.058),.0215,.014,met(0xe0a838));ball(m,.022,grain(0x8a5630,0xc08a52),M=TR(0,-.080,0));return m.finish(reach=F)
def w_sword_river():
    m=Model('w_sword_river');bl(m,.108,1.0,W(.0200,.0158,.90,1.3),T(.0082,.0060,.90),0xe6eef0,full=None,edge=.70)
    both(lambda M,s:[m.box((.0042,.0042,.0014),hexc(0x3a8a72),bevel=0,M=M@TR(0,.17+.018*i,.0082)@RZ(math.pi/4),ao=.1) for i in range(7)])
    O=crv([(0,.114),(.026,.112),(.046,.120),(.062,.110),(.066,.094),(.054,.082),(.040,.088),(.026,.076),(0,.072)],4);slab(m,symm(O),-.0110,.0110,met(0xd9a441),bevel=.003)
    both(lambda M,s:(m.lathe([(.0205,0),(.0205,.0045),(.0170,.0062),(.0085,.0062),(.0065,.0040)],18,two(0x2f9a70,0x9ae8c0,-.02,.03,0),M=M@Fz(.093,.0100),angle=30)))
    m.loft([[V3(q.x*a,y,q.z*b) for q in ringpts(0,1,1,12,2.4)] for y,a,b in((-.066,.0150,.0128),(-.03,.0170,.0140),(.005,.0158,.0132),(.04,.0172,.0142),(.072,.0152,.0130))],tone(0x241c22,nz=.12),angle=60)
    bands(m,(.070,.004,-.062),.0178,.0085,met(0xd9a441));slab(m,symm(crv([(0,-.068),(.020,-.070),(.030,-.084),(.024,-.098),(.010,-.100),(0,-.110)],4)),-.0105,.0105,met(0xd9a441),bevel=.003);both(lambda M,s:gem(m,M@Fz(-.084,.0100),.0095,0x2f9a70,0xb0f4d0))
    m.tube(spline([(0,-.108,0),(.008,-.124,.004),(.004,-.140,.006)],4),.0020,5,hexc(0xc8281c));torus(m,.0085,.0030,hexc(0x4fb88a),M=TR(.004,-.150,.006)@RX(math.pi/2),seg=12);tassel(m,(.004,-.168,.006),.110,0xc8281c,r=.0085);return m.finish(reach=F)
def w_sword_elder():
    m=Model('w_sword_elder');P=symm(crv([(0,.955),(.012,.88),(.034,.74),(.050,.58),(.048,.44),(.034,.31),(.022,.22),(.020,.11)],4));n=len(P)
    edged(m,P,.0085,.012,two(0x2f7a58,0x9ed07a,.1,.95),hexc(0xe4f4c0))
    def vein(M,s):
        m.tube([V3(0,.11,.0090),V3(0,.5,.0092),V3(0,.90,.0060)],lambda u:.0040*(1-.75*u),5,hexc(0xd8f0a8),M=M,ao=.1,angle=60)
        for i in range(6):
            y=.30+.085*i;L=.034*math.sin(math.pi*min(1,(y-.12)/.80))+.004
            for q in(1,-1):m.tube([V3(0,y,.0090),V3(q*L*.6,y+.030,.0089),V3(q*L,y+.060,.0070)],lambda u:.0024*(1-.7*u),4,hexc(0xc8e890),M=M,ao=.1)
    both(vein)
    for s in(1,-1):
        m.tube(spline([(0,.090,0),(s*.040,.076,.010),(s*.078,.092,-.004),(s*.092,.120,.006),(s*.076,.136,0),(s*.062,.122,-.004)],5),lambda u:.0095-.0065*u,7,grain(0x5a4028,0x8a6a44),angle=70)
        leaf(m,TR(s*.080,.094,.004)@RZ(-s*1.9),.044,.0135,0x3a8a48,0xa8e070);leaf(m,TR(s*.046,.080,.010)@RZ(-s*2.6),.036,.0115,0x3a8a48,0xa8e070)
    m.tube([V3((.0120)*math.cos(u*22),lerp(-.060,.095,u),(.0120)*math.sin(u*22)) for u in[i/60 for i in range(61)]],.0085,6,grain(0x5a4028,0x9a7a4c),angle=70);m.tube([V3((.0120)*math.cos(u*22+math.pi),lerp(-.060,.095,u),(.0120)*math.sin(u*22+math.pi)) for u in[i/60 for i in range(61)]],.0085,6,grain(0x4a3420,0x7a5a38),angle=70)
    m.lathe([(0,-.112),(.006,-.106),(.018,-.090),(.020,-.078),(.0195,-.074)],12,two(0xb87a3a,0xe0b060,-.11,-.075),angle=40);m.lathe([(.0235,-.078),(.0250,-.070),(.020,-.060),(.010,-.054),(0,-.053)],12,spots(0x5a3d24,0x7a5838,90,0),angle=40);return m.finish(reach=F)
def w_sword_dead():
    m=Model('w_sword_dead');P=symm([(0,.985),(.022,.90),(.026,.72),(.023,.66),(.029,.62),(.030,.36),(.024,.30),(.034,.25),(.036,.10)])
    edged(m,P,.0098,.009,tone(0x3a3c48,.1,.95,.8,1.3,.08),hexc(0x9aa0b4))
    both(lambda M,s:slab(m,symm([(0,.60),(.0045,.55),(.0045,.20),(0,.15)]),.0085,.0108,two(0x4fd89a,0xc8ffe0,.15,.6),M=M,bevel=0,ao=.1))
    slab(m,symm([(0,.142),(.022,.134),(.044,.104),(.030,.070),(0,.066)]),-.0150,.0150,met(0x5a4a40),bevel=.0032)          # a coffin, lid and all
    both(lambda M,s:(slab(m,symm([(0,.132),(.016,.126),(.034,.103),(.023,.077),(0,.074)]),.0145,.0178,met(0x7a6450),M=M,bevel=.0012),[stud(m,M@Fz(y,.0170,x),.0040,zone=None,paint=met(0xc8b894)) for x,y in((0,.124),(-.024,.104),(.024,.104),(-.015,.083),(.015,.083))],slab(m,symm([(0,.113),(.0075,.103),(0,.093)]),.0175,.0200,met(0xb8a888),M=M,bevel=0)))
    for s in(1,-1):          # finger bones for a cross-guard
        for k,(x0,x1,y0,y1,r) in enumerate(((.040,.074,.100,.094,.0085),(.076,.102,.094,.100,.0070),(.104,.122,.100,.114,.0055))):m.tube([V3(s*lerp(x0,x1,u),lerp(y0,y1,u),0) for u in(0,.12,.3,.7,.88,1)],lambda u,r=r:r*(1.15 if u<.15 or u>.85 else .72),8,tone(0xe8dcc0,nz=.06),angle=60)
    m.tube([V3(0,y,0) for y in[lerp(-.056,.074,i/14) for i in range(15)]],lambda u:.0145+.0035*(math.cos(u*TAU*4.5)),10,tone(0xe8dcc0,-.06,.07,.85,1.02),angle=60);bands(m,(.066,-.055),.0200,.009,met(0x4a4a58));skull(m,TR(0,-.086,0),.0250)
    ribbon(m,[(-.018,-.052,.004),(-.034,-.080,.010),(-.028,-.120,.012),(-.042,-.160,.010),(-.034,-.190,.012)],lambda u:.0095*(1-.3*u),0x4a2a5a);return m.finish(reach=F)
def w_sword_machine():
    m=Model('w_sword_machine');P=[(.024,.11)]
    for i in range(12):y=.16+.058*i;P+=[(.026,y),(.043,y+.016),(.043,y+.026),(.026,y+.040)]
    P+=[(.024,.885),(.0,.925),(-.024,.885)]
    for i in range(11,-1,-1):y=.16+.058*i;P+=[(-.026,y+.040),(-.043,y+.026),(-.043,y+.016),(-.026,y)]
    P+=[(-.024,.11)];edged(m,P,.0065,.0045,tone(0x9aa4a8,None,None,nz=.10),hexc(0xe6eef0),angle=10)
    both(lambda M,s:(slab(m,[(-.013,.10),(.013,.10),(.013,.82),(0,.86),(-.013,.82)],.006,.0135,met(0xb87a30),M=M,bevel=.002),[stud(m,M@Fz(.20+.105*i,.0130),.0060,zone=None,paint=met(0x5a5f66)) for i in range(6)],slab(m,[(-.0055,.145),(.0055,.145),(.0055,.17),(-.0055,.17)],.013,.0146,hexc(0x4ae8c0),M=M,bevel=0,ao=.1)))
    both(lambda M,s:(gear(m,M@TR(0,.090,.016),.040,10,.0055,met(0x8a9096)),gear(m,M@TR(s*.044,.082,.0125),.024,8,.0050,met(0xc88a38))))
    m.box((.100,.034,.024),met(0x5a5f66),bevel=.005,segs=2,M=TR(0,.084,0),angle=30);rod(m,(-.050,.084,0),(-.064,.030,0),.0062,met(0xb87a30));m.tube(spline([(-.064,.030,0),(-.058,-.030,0),(-.030,-.066,0),(-.004,-.078,0)],4),.0062,8,met(0xb87a30),angle=70)
    m.tube([V3(0,y,0) for y in[lerp(-.056,.070,i/22) for i in range(23)]],lambda u:.0168+.0022*math.cos(u*TAU*11),12,tone(0x2c3038,nz=.1),angle=40);bands(m,(.066,-.056),.0205,.011,met(0xb87a30))
    m.lathe([(.014,-.060),(.026,-.064),(.026,-.088),(.020,-.094),(0,-.094)],6,met(0x8a9096),angle=20,bevel=.0015);return m.finish(reach=F)
def w_sword_under():
    m=Model('w_sword_under');crystal(m,TR(.002,.09,0)@RZ(-.02)@Matrix.Diagonal((1,1,.62,1)),.036,.86,0x5a2fa0,0xd8a8ff,6,.6)
    for (x,z,a,b,r,h) in((.020,.008,-.16,.10,.0185,.40),(-.022,-.004,.15,-.08,.0205,.52),(.010,-.014,-.08,-.18,.0150,.30),(-.010,.016,.10,.20,.0145,.26),(.034,0,-.42,0,.0125,.16),(-.036,0,.46,0,.0135,.19)):crystal(m,TR(x,.085,z)@RZ(a)@RX(b),r,h,0x3a5ac8 if h<.3 else 0x6a34b0,0xa8f0ff if h<.3 else 0xe8c0ff,6,.6)
    ro=lambda co,n,t:srgb(0x55505e)*(.8+.35*((t*7)%5)/5)
    m.loft([[V3(x,.080+q.x*h+.006*((i*3)%2),q.z*h) for q in ringpts(0,1,1,7,2)] for i,(x,h) in enumerate(((-.090,.006),(-.072,.016),(-.044,.018),(-.018,.027),(.016,.028),(.046,.018),(.074,.015),(.094,.005)))],ro,angle=6)
    grip(m,-.052,.062,.0170,7,paint=srgb(0x6a4a5a));m.lathe([(.016,-.056),(.026,-.066),(.030,-.082),(.022,-.098),(0,-.104)],7,ro,angle=6)
    for a in(0,2.1,4.2):crystal(m,TR(.012*math.sin(a),-.092,.012*math.cos(a))@RZ(math.pi+.5*math.sin(a))@RX(.5*math.cos(a)),.0085,.036,0x3a5ac8,0xa8f0ff)
    for i,(x,y) in enumerate(((-.060,.100),(.058,.098))):          # a glowcap or two grows on it
        m.lathe([(.0035,0),(.003,.014),(.0125,.015),(.0115,.020),(.006,.0255),(0,.0265)],10,lambda co,n,t:srgb(0x58f0c8) if co.y>y+.013 else srgb(0xe8f4e0),M=TR(x,y-.006,.004),angle=40,ao=.3)
    return m.finish(reach=F)
def w_sword_empire():
    m=Model('w_sword_empire');bl(m,.108,.78,lambda u:(.036-.006*math.sin(math.pi*min(1,u/.72))) if u<.72 else .036*(1-((u-.72)/.28)**1.12)+.0002,T(.0098,.0072,.8),0xd2dadf,full=None,edge=.60)
    both(lambda M,s:[slab(m,symm([(0,.150+.0),(.018,.138),(.026,.118),(0,.108)]),.0085,.0130,met(0xc8963c),M=M,bevel=.0015),slab(m,[(-.0035,.17),(.0035,.17),(.0025,.52),(-.0025,.52)],.0088,.0104,hexc(0x9a2030),M=M,bevel=0,ao=.1)])
    m.lathe([(0,.070),(.046,.072),(.050,.082),(.046,.096),(.030,.106),(0,.108)],16,tone(0xf0e8d6,.07,.11,.82,1.05),M=Matrix.Diagonal((1.12,1,.52,1)),angle=35);m.lathe([(.0505,.080),(.054,.084),(.0505,.088)],16,met(0xc8963c),M=Matrix.Diagonal((1.12,1,.54,1)),angle=35)
    m.tube([V3(0,y,0) for y in[lerp(-.052,.072,i/20) for i in range(21)]],lambda u:.0162+.0030*abs(math.sin(u*math.pi*4)),12,tone(0x9a2030,nz=.05),angle=60);ball(m,.0305,tone(0xf0e8d6,-.11,-.05,.8,1.06),M=TR(0,-.080,0));torus(m,.0300,.0036,met(0xc8963c),M=TR(0,-.080,0));stud(m,TR(0,-.108,0)@RX(math.pi),.0085,zone=None,paint=met(0xc8963c));return m.finish(reach=F)
def w_sword_giant():
    m=Model('w_sword_giant');st=lambda co,n,t:srgb(0xc6d0d8)*lerp(.75,1.18,sstep(-.6,.9,n.x*.6+n.z*.5))
    m.lathe([(0,.10),(.0150,.105),(.0165,.20),(.0160,.60),(.0125,.95),(.0060,1.13),(.0003,1.20)],12,st,angle=50)
    # the eye of the needle is the pommel end: a long loop with the thread through it
    torus(m,.0185,.0075,met(0xc6d0d8),M=TR(0,-.108,0)@RX(math.pi/2)@Matrix.Diagonal((.72,1,1.5,1)),seg=18);pole(m,-.080,.12,.0140,0xb8c2ca,0xd8e0e6,wob=0)
    wrap(m,-.066,.040,.0170,11,0xc8342c,.0052)
    m.lathe([(.028,.052),(.034,.053),(.046,.064),(.049,.086),(.0485,.112),(.0455,.112),(.045,.088),(.040,.070),(.028,.062)],22,lambda co,n,t:srgb(0xd9a441)*(1.12 if (int((math.atan2(co.x,co.z)+7)*9)+int(co.y*150))%2 else .84),angle=40)          # her thimble, for a guard
    m.tube(spline([(-.004,-.108,-.026),(0,-.106,0),(.010,-.118,.026),(.034,-.160,.034),(.020,-.215,.024),(.044,-.262,.030),(.030,-.300,.020)],5),.0046,6,hexc(0xc8342c),angle=70);m.tube(spline([(-.004,-.108,-.026),(-.022,-.140,-.036),(-.010,-.190,-.030),(-.030,-.232,-.026)],5),.0046,6,hexc(0xc8342c),angle=70)
    # a patch still pinned on
    slab(m,[(-.036,.36),(.040,.345),(.044,.415),(-.030,.430)],-.003,.003,lambda co,n,t:srgb(0x3f7ab8) if (int(co.x*70+9)+int(co.y*70))%2 else srgb(0x9cc4e8),M=TR(0,0,.0175)@RX(.05),bevel=.0008);return m.finish(reach=F)
def w_sword_bright():
    m=Model('w_sword_bright');bl(m,.110,.86,lambda u:(.0265+.0135*math.exp(-((u-.66)/.20)**2)) if u<.70 else (.0390)*(1-((u-.70)/.30)**1.45)+.0002,T(.0098,.0078,.82),0xe8c890,full=None,edge=.52,edge_b=1.25)
    both(lambda M,s:m.tube([V3(0,.12,.0098),V3(0,.5,.0100),V3(0,.80,.0068)],lambda u:.0052*(1-.6*u),6,met(0xb8863a),M=M,angle=60,ao=.2))
    for s in(1,-1):          # ram's-horn scrolls, white and blue
        m.tube([V3(s*(.050+(.030-.0036*i*.9)*math.sin(.30*i-1.4)),.090+(.030-.0036*i*.9)*math.cos(.30*i-1.4)-.012,0) for i in range(1,9)][::-1]+[V3(s*.022,.084,0),V3(0,.084,0)],lambda u:.0055+.0085*sstep(0,1,u),8,tone(0xf4f4f0,nz=.03),angle=70)
        both(lambda M,q,s=s:stud(m,M@Fz(.082,.0085,s*.052),.0098,zone=None,paint=hexc(0x2a6ad0)))
    slab(m,symm([(0,.120),(.020,.114),(.026,.090),(.018,.070),(0,.068)]),-.0145,.0145,tone(0xf4f4f0,nz=.03),bevel=.004);both(lambda M,s:slab(m,poly(4,.0110),.0140,.0165,hexc(0x2a6ad0),M=M@TR(0,.092,0),bevel=.001))
    grip(m,-.050,.064,.0162,6,paint=srgb(0x2a6ad0));bands(m,(.066,-.054),.0202,.010,met(0xe0b050))
    m.loft([[V3(x,y+q.x*h,q.z*h*.8) for q in ringpts(0,1,1,10)] for x,y,h in((-.040,-.090,.002),(-.032,-.080,.009),(-.016,-.074,.015),(.002,-.076,.0165),(.020,-.084,.012),(.032,-.096,.006),(.038,-.106,.002))],tone(0x7ab0e8,-.1,-.06,.85,1.15),angle=60)          # a dolphin
    for s in(1,-1):leaf(m,TR(.036,-.104,0)@RZ(-1.9+s*.6),.026,.008,0x4a86d0,0x9ac8f4,t=.003)
    leaf(m,TR(0,-.062,0)@RZ(.5),.020,.008,0x4a86d0,0x9ac8f4,t=.003);m.tube([(-.040,-.090,0),(-.052,-.094,0)],lambda u:.0048*(1-.4*u),6,hexc(0x9ac8f4));return m.finish(reach=F)
def w_sword_dream():
    m=Model('w_sword_dream');c=lambda u:.0125*math.sin(u*math.pi*5.2)*(1-.35*u)
    blade(m,.112,1.0,lambda u:.0225*(1-.25*u) if u<.86 else .0177*(1-((u-.86)/.14)**1.5)+.0002,T(.0088,.0060,.88),zone=None,st=[i/34 for i in range(35)],cx=c,full=None,edge=.60,paint=lambda co,n,k:lerp(lerp(srgb(0x3a2f98),srgb(0xb060d8),sstep(.1,.55,co.y)),srgb(0xffc8e8),sstep(.5,.98,co.y))*(1.35 if k in(0,6,7,14) else 1.0),angle=12)
    O=crv([(0,.084),(.034,.082),(.066,.098),(.084,.130),(.082,.166),(.066,.128),(.044,.112),(.018,.108),(0,.110)],4);edged(m,symm(O),.0088,.004,tone(0xf4e4a8,.08,.16,.85,1.06),hexc(0xfff6d0))
    both(lambda M,s:edged(m,star(5,.024,.45),.0052,.0040,hexc(0xffe88a),hexc(0xfffbe0),M=M@TR(0,.096,.0110)))
    for i,(x,y,r) in enumerate(((.050,.30,.0100),(-.046,.44,.0085),(.040,.62,.0080),(-.036,.78,.0065))):edged(m,star(4,r,.38),.0026,.0020,hexc(0xfff0a8),hexc(0xffffff),M=TR(x+c((y-.112)/.888),y,0),ao=0)
    hilt(m,0x3a3478,0xe8d48a,pm=None,y1=.072);edged(m,symm(crv([(0,-.058),(.024,-.062),(.032,-.084),(.022,-.106),(.030,-.110),(.010,-.120),(0,-.121)],3)),.0085,.0038,tone(0xf4e4a8,-.12,-.05),hexc(0xfff6d0));return m.finish(reach=F)
def w_sword_sky():
    m=Model('w_sword_sky');bl(m,.112,.99,W(.0265,.0215,.82,1.6),T(.0088,.0060),0xd4ecfa,full=(.72,.66),tip=0xffffff,ro=0x9ccdf0)
    W_=(0xffffff,0xf0f6fc,0xa8d4f0)
    for s in(1,-1):          # a pair of wings, half open
        for k,(a,L,w) in enumerate(((1.02,.150,.0150),(1.22,.142,.0150),(1.44,.126,.0145),(1.68,.104,.0135),(1.94,.080,.0120))):feather(m,TR(s*.012,.094,(.003*(k%2)-.0015))@Matrix.Diagonal((s,1,1,1))@RZ(-a)@RX(.03*k),L,w,W_,t=.0030,bend=-.16)
        m.tube(spline([(0,.090,0),(s*.034,.108,0),(s*.062,.110,0)],4),lambda u:.0130-.0075*u,8,tone(0xffffff,nz=.03),angle=70)
    ball(m,.0205,met(0xe8b850),M=TR(0,.092,0));both(lambda M,s:gem(m,M@Fz(.092,.0165),.0125,0x2a80d0,0xc8f0ff))
    hilt(m,0xe8eef6,0xe8b850,pm='tear',ps=1.05,y1=.066);return m.finish(reach=F)
def w_sword_market():
    m=Model('w_sword_market');bl(m,.106,.40,lambda u:.034,lambda u:.0088,0xc8d0d6,full=(1.2,.99),st=[0,.2,.5,.8,1]);bl(m,.395,.66,lambda u:.0265,lambda u:.0078,0xe0b868,full=None,st=[0,.3,.7,1],cx=lambda u:.004);bl(m,.655,.93,W(.029,.024,.55,1.4),T(.0076,.0060),0xb8d8d0,full=None,cx=lambda u:-.003)
    for y,h in((.397,0x8a6a4a),(.658,0x7a8088)):both(lambda M,s,y=y,h=h:(slab(m,[(-.038,y-.020),(.038,y-.016),(.038,y+.018),(-.038,y+.015)],.0070,.0128,met(h),M=M,bevel=.0014),[stud(m,M@Fz(y+q,.0126,x),.0044,zone=None,paint=met(0xd9a441)) for x in(-.028,.028) for q in(-.007,.009)]))
    for s,c in((1,0xc88a38),(-1,0x8a9aa8)):m.tube(spline([(0,.090,0),(s*.050,.090,0),(s*.088,.090+(.026 if s>0 else -.022),0),(s*.100,.104 if s>0 else .076,0)],4),lambda u:.0120-.005*u,8,met(c),angle=60);ball(m,.0098,met(c),M=TR(s*.100,.108 if s>0 else .070,0),seg=10,rows=6)
    ball(m,.0215,met(0x9a6a8a),M=TR(0,.090,0)@Matrix.Diagonal((1.15,.9,.85,1)))
    grip(m,.008,.066,.0165,4,paint=srgb(0x3a7a58));grip(m,-.050,.004,.0165,4,paint=srgb(0xb8483a));band(m,.006,.0200,.010,zone=None,paint=met(0xe0d8c0));band(m,.068,.0200,.010,zone=None,paint=met(0xc88a38));pom(m,'octa',-.092,0x8a9aa8,1.0)
    if 0:slab(m,[(.084,.052),(.116,.048),(.112,-.004),(.080,.0)],.010,.0126,hexc(0xf4e8c8),bevel=.0006)          # the ticket
    for i in range(0):m.box((.018-.004*(i%2),.0028,.001),hexc(0x8a2a20),bevel=0,M=TR(.0985-.001*i,.036-.012*i,.0130)@RZ(.06),ao=0)
    return m.finish(reach=F)
def w_sword_godbones():
    m=Model('w_sword_godbones');st=lambda co,n,t:np.minimum(1,lerp(srgb(0xb89a70),srgb(0xf4e6c4),sstep(-.2,.5,noise(co,16)+.5*n.z+.4*n.x))*lerp(.8,1.05,sstep(.1,.5,co.y)));R=[]
    for i in range(20):      # one rib, stone long since, ground to an edge on the outside
        u=i/19;y=lerp(.09,.96,u)-.02*u*u;x=-.050*math.sin(u*2.6)+.052*u*u;w=.0290*(1-.35*u)*(1 if u<.8 else (1-((u-.8)/.2)**1.7))+.0004;t=.0135*(1-.45*u)*(1 if u<.8 else max(.06,1-((u-.8)/.2)**1.6));R.append([V3(x-w,y,.0004),V3(x-w*.35,y,t*.8),V3(x+w*.45,y,t),V3(x+w*.9,y,t*.45),V3(x+w*.9,y,-t*.45),V3(x+w*.45,y,-t),V3(x-w*.35,y,-t*.8),V3(x-w,y,-.0004)])
    m.loft(R,st,angle=35)
    both(lambda M,s:[m.tube([V3(s*(-.050*math.sin(u*2.6)+.052*u*u+.004)+.010*math.sin(a*.8)*(1-a/9),lerp(.09,.96,u)+.010*math.cos(a*.8)*(1-a/9),.0138*(1-.45*u)) for a in range(9)],.0018,4,hexc(0x7a5c3a),M=M,ao=.1) for u in(.22,.42)])          # sea-shells, caught in it
    m.loft([[V3(x,.082+.006*math.cos(x*60)+q.x*h,q.z*h*.9) for q in ringpts(0,1,1,10,2.2)] for x,h in((-.084,.004),(-.078,.016),(-.062,.018),(-.040,.010),(-.018,.014),(0,.020),(.018,.014),(.040,.010),(.062,.018),(.078,.016),(.084,.004))],st,angle=50)
    wrap(m,-.050,.060,.0168,9,0x8a4a34,.0042);pole(m,-.060,.075,.0158,0xb89a70,0xe8d8b0)
    for k in range(5):a=TAU*k/5;m.loft([[V3((.012+r*.2)*math.sin(a)+q.x*r*.55,y,(.012+r*.2)*math.cos(a)+q.z*r*.55) for q in ringpts(0,1,1,7)] for y,r in((-.058,.006),(-.070,.017),(-.084,.020),(-.094,.012),(-.098,.002))],st,angle=50)
    return m.finish(reach=F)
