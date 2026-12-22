from w_axe import *
def mh(m,a,b,grp_=None,mt=None,y0=-.09,y1=.44,r=None,wob=0): 
    haft(m,a,b,y0=y0,y1=y1,r=r or (lambda v:.0168+.0040*sstep(.3,.7,v)),wob=wob)
    if grp_:grp(m,grp_,mt,y0=-.066,y1=.075,r=.0180)
def flange(m,n,P,t,face,edge,y=0,wide=.010,rot=0,sharp=None):
    for k in range(n):head(m,P,sharp if sharp is not None else set(range(1,len(P)-1)),t,face,edge,wide=wide,M=RY(TAU*k/n+rot))
def core(m,prof,p,seg=14,**k): m.lathe(prof,seg,p,angle=35,**k)
def w_mace_rusty():
    m=Model('w_mace_rusty');mh(m,0x5a4632,0x7a6048,wob=.003);ru=lambda co,n,t:lerp(srgb(0x8a7a6c),srgb(0x9c4f22),sstep(-.1,.3,noise(co,28)))
    core(m,[(.020,.405),(.028,.415),(.050,.450),(.062,.500),(.060,.550),(.044,.595),(.018,.615),(0,.618)],ru,seg=9);r=random.Random(6)
    for i,(y,n) in enumerate(((.455,6),(.515,7),(.575,5))):
        for k in range(n):
            if r.random()<.2:continue
            a=TAU*k/n+i*.4;q=(.050,.062,.052)[i];L=r.uniform(.022,.044);M=TR(q*math.sin(a),y,q*math.cos(a))@RY(a)@RX(math.pi/2+r.uniform(-.25,.25));m.lathe([(.0105,-.012),(.0095,0),(.0002,L)],5,ru,M=M,angle=15)
    wrap(m,.375,.410,.0215,3,0x8a7a5c,.0050);wrap(m,-.075,.070,.0178,11,0x8a7a5c,.0046);return m.finish(reach=R_)
def w_mace_steel():
    m=Model('w_mace_steel');mh(m,0x5a3a26,0x8a6040,0x274a86,0xb9c4ce);core(m,[(.022,.400),(.030,.408),(.026,.425),(.036,.440),(.040,.520),(.036,.600),(.026,.615),(.030,.628),(.020,.642),(.0065,.690),(0,.694)],met(0xa8b4be))
    flange(m,6,[(.030,.440),(.066,.455),(.106,.500),(.112,.540),(.092,.580),(.056,.604),(.030,.606)],.0090,met(0xcfd9e2),hexc(0xffffff),wide=.012)
    for k in range(6):
        for s in(1,-1):stud(m,RY(TAU*k/6)@TR(.070,.528,s*.0088)@RX(s*math.pi/2),.0095,zone=None,paint=met(0x2f62b0))
    bands(m,(.385,.30),.0225,.012,met(0xb9c4ce));return m.finish(reach=R_)
def w_mace_silver():
    m=Model('w_mace_silver');mh(m,0x4a5468,0x7a86a0,0xe8e6ee,0xd8dee8);core(m,[(.022,.398),(.032,.406),(.030,.418),(.022,.428),(.022,.62),(.030,.632),(.026,.646),(.010,.668),(0,.67)],met(0xb8c4d8))
    ball(m,.040,lambda co,n,t:lerp(srgb(0x5a82d8),srgb(0xf4faff),sstep(-.4,.8,n.y*.6+n.z*.3+n.x*.3)),M=TR(0,.525,0),seg=16,rows=10,ao=.3)
    for k in range(8):          # a cage of crescents round a moonstone
        E=crv([(.020,.425),(.066,.445),(.098,.490),(.104,.535),(.092,.585),(.058,.620),(.020,.632)],3);I=crv([(.030,.612),(.060,.585),(.074,.535),(.066,.480),(.034,.440)],3);P=E+I;head(m,P,set(range(3,len(E)-3)),.0062,met(0xe6ecf4),hexc(0xffffff),wide=.010,blunt=.0025,M=RY(TAU*k/8))
    m.lathe([(.014,.665),(.020,.675),(.008,.700),(0,.720)],8,met(0xe6ecf4),angle=30);return m.finish(reach=R_)
def w_mace_bark():
    m=Model('w_mace_bark');mh(m,0x5a3a20,0x8a6038,y1=.46,wob=.004);A,B=srgb(0x5a3820),srgb(0xb0824c);r=random.Random(3)          # a burl
    m.lathe([(.020,.380),(.034,.410),(.070,.450),(.090,.510),(.086,.565),(.058,.612),(.024,.630),(0,.632)],14,lambda co,n,t:lerp(A,B,.5+.5*math.sin(co.y*150+5*noise(co,10))),deform=lambda v,a:v*1+V3(math.sin(a),0,math.cos(a))*(.014*math.sin(3*a+v.y*20)+.010*math.sin(5*a-v.y*34))*min(1,math.hypot(v.x,v.z)/.05),angle=60)
    for i in range(13):a=i*2.4;y=.440+.0125*i;q=.078*math.sin(math.pi*(y-.37)/.30)**.6;m.lathe([(.0125,-.010),(.0115,.006),(.0002,.046)],6,lambda co,n,t:srgb(0xf0c878)*(1.1 if n.y>0 else .85),M=TR(q*math.sin(a),y,q*math.cos(a))@RY(a)@RX(math.pi/2-.25),angle=20)
    for (x,z,a,b,L) in((.01,.0,-.5,.1,.066),(-.01,.0,.5,-.1,.058),(0,.01,.1,.5,.050)):leaf(m,TR(x,.625,z)@RZ(a)@RX(b),L,.0185,0x3f8a3f,0x9ada6a,t=.003)
    wrap(m,-.075,.070,.0178,10,0x5f9a48,.0040);wrap(m,.340,.392,.0225,5,0x5f9a48,.0044);ball(m,.0235,grain(0x7a5230,0xb98a54),M=TR(0,-.098,0));return m.finish(reach=R_)
def w_mace_kiln():
    m=Model('w_mace_kiln');mh(m,0x4a2a20,0x6a4434,0x7a2f1c,0x5c5a6a);core(m,[(.022,.400),(.034,.410),(.034,.428),(.060,.440),(.068,.455),(.068,.600),(.060,.615),(.036,.622),(.030,.640),(0,.642)],tone(0x4c4a5c,.4,.64,.85,1.2,.08),seg=8)
    for k in range(4):M=RY(TAU*(k+.5)/4+math.pi/8*0);slab(m,[(-.020,.470),(.020,.470),(.020,.585),(-.020,.585)],.0585,.0660,met(0x35333f),M=M,bevel=.002);slab(m,[(-.012,.482),(.012,.482),(.012,.573),(-.012,.573)],.0650,.0672,two(0xff5a14,0xffd070,.48,.57),M=M,bevel=0,ao=.1)
    for k in range(4):
        for y in(.472,.528,.584):m.loft([[V3(x*q,y+z*q,.060+d) for x,z in((-.021,-.021),(.021,-.021),(.021,.021),(-.021,.021))] for d,q in((0,1),(.016,1),(.050,.12))],tone(0x6a6878,nz=.08),M=RY(TAU*k/4),angle=15)
    bands(m,(.385,.30),.0235,.014,met(0x5c5a6a));return m.finish(reach=.04)
def w_mace_lamp():
    m=Model('w_mace_lamp');mh(m,0x7a3a24,0xa8603c,0xb8462a,0xd9a441);core(m,[(.022,.398),(.034,.404),(.058,.420),(.060,.432),(.030,.440),(0,.440)],met(0xd9a441),seg=6);core(m,[(0,.590),(.060,.590),(.064,.600),(.040,.632),(.022,.646),(.018,.664),(0,.666)],met(0xd9a441),seg=6)
    m.lathe([(.046,.440),(.048,.450),(.048,.580),(.046,.590)],6,lambda co,n,t:lerp(srgb(0xffc048),srgb(0xfff6c8),sstep(.44,.52,co.y)*sstep(.60,.54,co.y)),angle=20,ao=.1)
    for k in range(6):a=TAU*k/6;rod(m,(.052*math.sin(a),.432,.052*math.cos(a)),(.052*math.sin(a),.596,.052*math.cos(a)),.0055,met(0xe8b860),6);head(m,[(.050,.450),(.078,.470),(.100,.515),(.078,.560),(.050,.580)],{1,2,3},.0060,met(0xd9a441),hexc(0xffe89a),wide=.010,M=RY(a+math.pi/2))
    torus(m,.013,.0042,met(0xd9a441),M=TR(0,.678,0)@RX(math.pi/2),seg=12);bands(m,(.385,.30),.0225,.012,met(0xd9a441));return m.finish(reach=R_)
def w_mace_isles():
    m=Model('w_mace_isles');P=symm(crv([(0,.660),(.040,.650),(.060,.600),(.058,.520),(.036,.420),(.022,.340)],4));edged(m,P,.0170,.008,grain(0x8a6040,0xc89a68,150),hexc(0x6a4830),mid=(.5,.8))
    for s in(1,-1):
        for i in range(6):
            u=i/5;y=lerp(.44,.625,u);x=(.040+.020*math.sin(math.pi*min(1,u*.9+.15)))*1;M=TR(s*x,y,0)@Matrix.Diagonal((s,1,1,1))@RZ(.5*(u-.4));edged(m,[(-.006,-.016),(.018,-.008),(.034,.006),(.014,.012),(-.006,.016)],.0075,.007,hexc(0xf4f2ea),hexc(0xffffff),angle=8,M=M)
    both(lambda M,s:([m.tube([V3(.018*math.sin(u*TAU)*(1-u*.2),lerp(.40+.06*k,.46+.06*k,u),.0175) for u in[i/12 for i in range(13)]],.0030,4,hexc(0x3aa0a8),M=M,ao=.1) for k in range(3)],gem(m,M@Fz(.612,.0165),.0130,0xe8a898,0xfff0e8,.5)))
    haft(m,0x8a6040,0xc89a68,y0=-.10,y1=.36,r=lambda v:.0178+.002*v);wrap(m,-.075,.080,.0182,12,0x3a8a96,.0046);wrap(m,.300,.352,.0205,5,0x3a8a96,.0046);m.lathe([(.019,-.090),(.027,-.100),(.022,-.118),(0,-.122)],9,tone(0xf0a890,nz=.1),angle=45)
    m.tube(spline([(0,-.110,.012),(.020,-.135,.020),(.018,-.175,.016),(-.006,-.180,.012),(-.014,-.140,.018),(0,-.110,.012)],4),.0030,5,hexc(0xe8dcb8));return m.finish(reach=R_)
def w_mace_peaks():          # a temple bell; everybody hears you coming
    m=Model('w_mace_peaks');mh(m,0x7a2a20,0xa84a34,0x3a3a42,0xd0a040);bz=lambda co,n,t:lerp(srgb(0x8a6424),srgb(0xf0c860),sstep(-.6,.9,n.y*.5+n.z*.3+n.x*.4))
    m.lathe([(.024,.392),(.032,.400),(.030,.412),(.020,.420),(.020,.640),(.026,.650),(.016,.672),(0,.680)],12,met(0xc89038),angle=35);m.lathe([(.070,.432),(.095,.428),(.100,.436),(.088,.460),(.072,.500),(.064,.560),(.056,.600),(.034,.626),(.020,.632)],20,bz,angle=40);m.lathe([(.070,.432),(.066,.470),(.058,.550),(.040,.600),(0,.610)],16,hexc(0x4a3214),angle=60)
    for y,r in((.470,.0850),(.482,.0800),(.585,.0605)):torus(m,r,.0036,met(0xffd878),M=TR(0,y,0),seg=22,s2=5)
    for k in range(8):a=TAU*k/8;m.tube([V3((.0712+.0)*math.sin(a+d),.525+q,.0712*math.cos(a+d)) for d,q in((-.10,-.016),(-.10,.016),(.0,.020),(.10,.016),(.10,-.016))],.0026,4,hexc(0xffe08a),ao=.1)
    ball(m,.0175,met(0x6a4a1c),M=TR(0,.436,0));wrap(m,.330,.386,.0215,5,0xf0c040,.0048);tassel(m,(.026,.356,.010),.110,0xc8281c,r=.0090);bands(m,(.32,),.0225,.012,met(0xd0a040));return m.finish(reach=.04)
def w_mace_river():          # a lotus, half open
    m=Model('w_mace_river');haft(m,0x241c22,0x4a3a42,y0=-.09,y1=.44,r=lambda v:.0168+.0035*sstep(.3,.7,v),wob=0);grp(m,0x9a2030,0xd9a441,y0=-.066,y1=.075,r=.0180);m.lathe([(.022,.396),(.034,.408),(.026,.424),(.040,.442),(.050,.460),(0,.470)],14,met(0xd9a441),angle=35)
    for ring,(n,L,w,tl,r0,a,b) in enumerate(((8,.150,.034,.72,.030,0xd84a80,0xffc0d4),(8,.160,.032,.40,.024,0xe86a98,0xffd8e4),(5,.150,.026,.12,.012,0xf490b4,0xfff0f4))):
        for k in range(n):
            A_=TAU*(k+.5*(ring%2))/n;M=RY(A_)@TR(0,.450+.006*ring,r0)@RX(tl);A,B=srgb(a),srgb(b);R=[]
            for i in range(8):u=i/7;W=w*math.sin(math.pi*min(1,.10+u*.90))**.7+.0004;z=-.32*L*u*u;R.append([V3(-W,L*u,z+.5*W),V3(-W*.4,L*u,z+.08*W),V3(W*.4,L*u,z+.08*W),V3(W,L*u,z+.5*W),V3(W*.4,L*u,z+.08*W-.0042),V3(-W*.4,L*u,z+.08*W-.0042)])
            m.loft(R,lambda co,nn,t,I=M.inverted(),A=A,B=B,L=L:lerp(B,A,sstep(.45,1,(I@co).y/L)),M=M,angle=45,ao=.7)
    ball(m,.0290,two(0xc88a20,0xffe070,.52,.60),M=TR(0,.560,0)@Matrix.Diagonal((1,1.3,1,1)));bands(m,(.385,.26),.0225,.011,met(0xd9a441));tassel(m,(0,-.122,.0),.080,0xc8281c);return m.finish(reach=.04)
def w_mace_machine():
    m=Model('w_mace_machine');haft(m,0x4a5058,0x6a727a,y0=-.09,y1=.65,r=lambda v:.0170+.003*v,wob=0)
    for i,(y,r,n,c,rot) in enumerate(((.450,.088,12,0x8a9096,0),(.505,.104,14,0xc88a38,.12),(.560,.092,12,0x8a9096,.2),(.608,.064,9,0xb0653a,.0))):gear(m,TR(0,y,0)@RX(math.pi/2)@RZ(rot),r,n,.0165,met(c),hole=.32,bevel=.003)
    m.lathe([(.034,.628),(.030,.650),(.020,.664),(.008,.690),(0,.692)],6,met(0x5a5f66),angle=20);m.lathe([(.022,.392),(.036,.400),(.040,.426),(.030,.434)],6,met(0x5a5f66),angle=20)
    m.tube([V3(0,y,0) for y in[lerp(-.066,.072,i/26) for i in range(27)]],lambda u:.0185+.0022*math.cos(u*TAU*12),12,tone(0x7a3a2a,nz=.1),angle=40);bands(m,(.080,-.075,.24,.34),.0222,.013,met(0xb87a30));m.lathe([(.017,-.081),(.026,-.085),(.026,-.105),(0,-.109)],6,met(0x8a9096),angle=20)
    rod(m,(.022,.36,.004),(.022,.12,.010),.0042,met(0xb87a30));return m.finish(reach=.04)
def w_mace_market():          # an honest pound, on a stick
    m=Model('w_mace_market');mh(m,0x6a2a4a,0x9a4a6a,0x3a7a58,0xd9a441);br=lambda co,n,t:srgb(0xd9a441)*lerp(.72,1.18,sstep(-.6,.9,n.y*.5+n.z*.3+n.x*.4))
    m.lathe([(.020,.392),(.060,.400),(.084,.408),(.088,.420),(.088,.530),(.080,.542),(.044,.556),(.034,.572),(.040,.590),(.050,.610),(.046,.632),(.030,.646),(0,.650)],18,br,angle=32);torus(m,.0885,.0035,met(0xffd878),M=TR(0,.436,0),seg=22,s2=5);torus(m,.0885,.0035,met(0xffd878),M=TR(0,.515,0),seg=22,s2=5)
    both(lambda M,s:(slab(m,[(-.030,.450),(.030,.450),(.030,.502),(-.030,.502)],.080,.0905,met(0x8a5a1c),M=M,bevel=.0015),[m.box((w,h,.002),hexc(0xffe8a8),bevel=0,M=M@TR(x,y,.0910),ao=0) for x,y,w,h in((-.012,.476,.006,.034),(-.012,.476,.0,.0),(.010,.488,.018,.005),(.010,.464,.018,.005),(.002,.476,.005,.024),(.018,.476,.005,.024))]))
    for k in range(3):chain(m,[V3(.030*math.sin(TAU*k/3+u*.2),.385-.05*u,.030*math.cos(TAU*k/3+u*.2)) for u in(0,.33,.66,1)],r=.0068,w=.0016,h=0xd9a441)
    bands(m,(.36,.26),.0225,.012,met(0xd9a441));return m.finish(reach=.04)
def w_mace_shire():          # a small millstone on an ash haft
    m=Model('w_mace_shire');mh(m,0x9a6a3c,0xd0a060,0x9a5a2c,0x8a949a);stn=lambda co,n,t:srgb(0xb8ac98)*(1+.10*noise(co,26))*lerp(.84,1.06,sstep(-.6,.9,n.y*.5+n.z*.3+n.x*.3))
    P=[(0,-.046),(.026,-.046),(.026,-.040),(.094,-.034),(.104,-.026),(.104,.026),(.094,.034),(.026,.040),(.026,.046),(0,.046)];M=TR(0,.530,0)@RX(math.pi/2);m.lathe(P,22,stn,M=M,angle=30)
    both(lambda Q,s:[m.tube([Q@V3(.030*math.sin(a),.530+.030*math.cos(a),.0400),Q@V3(.092*math.sin(a+.22),.530+.092*math.cos(a+.22),.0350)],.0030,4,hexc(0x7a7060),ao=.1) for a in[TAU*k/11 for k in range(11)]])
    torus(m,.1045,.0085,met(0x7a848a),M=M,seg=26,s2=6);both(lambda Q,s:m.lathe([(.026,0),(.026,.006),(.018,.011),(0,.012)],12,met(0x7a848a),M=Q@Fz(.530,.044),angle=30))
    m.box((.046,.050,.040),met(0x7a848a),bevel=.006,segs=2,M=TR(0,.424,0),angle=30);m.lathe([(.020,.630),(.026,.638),(.018,.655),(0,.662)],10,met(0x7a848a),angle=30);bands(m,(.385,.28),.0225,.012,met(0x8a949a));return m.finish(reach=.04)
def w_mace_dead():
    m=Model('w_mace_dead');mh(m,0x3a3034,0x5a4c50,0x4a2a5a,0x4a4a58);skull(m,TR(0,.530,0),.086);skull(m,TR(0,.530,-.012)@RY(math.pi),.084)
    for k,(a,b,L) in enumerate(((0,0,.080),(.55,.0,.070),(-.55,0,.070))):m.lathe([(.0125,0),(.0115,.010),(.0085,.03),(.0002,L)],6,met(0x5a5c6c),M=TR(0,.600,0)@RZ(a)@TR(0,.004,0),angle=30)
    for s in(1,-1):m.lathe([(.0145,0),(.0125,.012),(.0002,.074)],6,met(0x5a5c6c),M=TR(s*.076,.545,0)@RZ(-s*1.45),angle=30)
    m.lathe([(.022,.392),(.040,.400),(.036,.420),(.028,.436)],10,met(0x4a4a58),angle=30);bands(m,(.375,.28),.0225,.013,met(0x4a4a58));both(lambda M,s:ball(m,.0125,hexc(0x4fe8a8),M=M@TR(s*.034 if 0 else .034,.532,.060),seg=8,rows=5,ao=0))
    both(lambda M,s:ball(m,.0125,hexc(0x4fe8a8),M=M@TR(-.034,.532,.060),seg=8,rows=5,ao=0));return m.finish(reach=.04)
def w_mace_godbones():
    m=Model('w_mace_godbones');mh(m,0x9a7a54,0xc8a878,wob=.004);bo=lambda co,n,t:lerp(srgb(0xb8925c),srgb(0xf4e8cc),sstep(-.35,.4,noise(co,18)+.4*n.z+.2*n.x))
    for i,(y,r) in enumerate(((.440,.050),(.510,.060),(.580,.052))):          # three knuckles of a spine
        m.lathe([(0,y-.030),(r*.80,y-.030),(r,y-.022),(r*.76,y),(r,y+.022),(r*.80,y+.030),(0,y+.030)],14,bo,angle=50)
        for k in range(5):a=TAU*k/5+i*.6;L=.062 if k%2 else .050;m.loft([[V3(q.x*w*1.0,q.z*w*.9+.010*u*u*2,(r*.6)+L*u*1.25) for q in ringpts(0,1,1,8,2.4)] for u,w in((0,.020),(.3,.0165),(.7,.0120),(.92,.0085),(1.0,.0010))],bo,M=TR(0,y,0)@RY(a),angle=50)
    m.lathe([(.030,.606),(.036,.616),(.020,.640),(.008,.672),(0,.676)],10,bo,angle=50);wrap(m,.350,.404,.0220,6,0x8a4a34,.0050);wrap(m,-.075,.075,.0180,11,0x8a4a34,.0046);ball(m,.0260,bo,M=TR(0,-.102,0),seg=11,rows=7);return m.finish(reach=.04)
def w_mace_hive():          # a honey dipper
    m=Model('w_mace_hive');haft(m,0xc88a48,0xf0c080,y0=-.09,y1=.42,r=lambda v:.0165+.0030*sstep(.3,.7,v),wob=0);P=[(.018,.400)]
    for i in range(6):y=.424+.034*i;r=.080*math.sin(math.pi*(i+1.15)/7.3)**.75;P+=[(.030,y-.006),(r,y-.002),(r*1.02,y+.006),(r,y+.014),(.030,y+.018)]
    P+=[(.022,.624),(.026,.634),(.016,.650),(0,.654)];m.lathe(P,16,grain(0xc88a48,0xf0c080,120),angle=35)
    hn=lambda co,n,t:lerp(srgb(0xe88a10),srgb(0xffd860),sstep(-.4,.9,n.y*.6+n.z*.4))          # it runs, slowly
    m.lathe([(.016,.655),(.036,.650),(.052,.630),(.066,.604),(.060,.598),(.046,.604),(.030,.612)],14,hn,deform=lambda v,a:v+V3(0,-.030*max(0,math.sin(a*3+1))*sstep(.02,.07,math.hypot(v.x,v.z)),0),angle=70,ao=.3)
    for (a,y0,y1,q) in((.4,.60,.47,.080),(2.3,.60,.500,.080),(4.3,.59,.440,.078)):m.tube([V3(q*math.sin(a),lerp(y0,y1,u),q*math.cos(a)) for u in[i/8 for i in range(9)]],lambda u:.0062+.0052*sstep(.7,.95,u)-.003*math.sin(u*2.6),8,hn,angle=70,ao=.2)
    grp(m,0x2a1c14,0xe8a020,y0=-.066,y1=.075,r=.0176);bands(m,(.385,.30,.26),.0215,.011,met(0xe8a020));both(lambda M,s:slab(m,poly(6,.0200),.0165,.0225,met(0xe8a020),M=M@TR(0,.342,0),bevel=.002));return m.finish(reach=.03)
def w_mace_dream():          # an hourglass
    m=Model('w_mace_dream');mh(m,0x3a2f78,0x6a58b8,0xf0a8c8,0xe8d48a);gl=lambda co,n,t:lerp(srgb(0x9ac0f0),srgb(0xf4f8ff),sstep(-.5,.9,n.y*.4+n.z*.4+n.x*.5))
    for y in(.412,.640):m.lathe([(0,y-.012),(.066,y-.012),(.076,y-.006),(.076,y+.006),(.066,y+.012),(0,y+.012)],10,met(0x8a68d8),angle=28)
    m.lathe([(.050,.424),(.056,.440),(.050,.485),(.022,.516),(.012,.526),(.022,.536),(.050,.567),(.056,.612),(.050,.628)],16,gl,angle=70,ao=.2);m.lathe([(0,.426),(.0565,.426),(.0575,.442),(.044,.462),(.012,.482),(0,.484)],16,two(0xff9ac0,0xffe0a0,.42,.49),angle=60,ao=.1)
    for k in range(4):a=TAU*(k+.5)/4;m.tube(spline([(.064*math.sin(a),.420,.064*math.cos(a)),(.070*math.sin(a+.25),.480,.070*math.cos(a+.25)),(.070*math.sin(a+.45),.570,.070*math.cos(a+.45)),(.064*math.sin(a+.7),.632,.064*math.cos(a+.7))],4),lambda u:.0082-.002*math.sin(u*math.pi),7,met(0xe8d48a),angle=60)
    for k in range(5):edged(m,star(5,.0165,.45),.0045,.0032,hexc(0xffe88a),hexc(0xfffbe0),M=RY(TAU*k/5)@TR(0,.412,.078));edged(m,star(5,.0165,.45),.0045,.0032,hexc(0xffe88a),hexc(0xfffbe0),M=RY(TAU*k/5+.6)@TR(0,.640,.078))
    edged(m,symm(crv([(0,.652),(.020,.660),(.030,.684),(.026,.710),(.016,.686),(.006,.674),(0,.673)],3)),.008,.003,met(0xf4e4a8),hexc(0xfffbe0));bands(m,(.385,),.0225,.012,met(0xe8d48a));return m.finish(reach=.04)
def w_mace_under():          # a geode, cracked open
    m=Model('w_mace_under');mh(m,0x4a4450,0x7a7084,0x6a4a5a,0x8a7aa0);r=random.Random(7);ro=lambda co,n,t:srgb(0x5c5666)*(.80+.40*((t*7)%5)/5)
    m.lathe([(.020,.385),(.050,.410),(.084,.460),(.096,.520),(.086,.575),(.052,.620),(0,.636)],9,ro,deform=lambda v,a:v+V3(math.sin(a),0,math.cos(a))*(-.036 if -.75<((a+math.pi)%TAU-math.pi)<.75 and .44<v.y<.60 else .006*math.sin(5*a+v.y*40)),angle=6)
    for s_ in(0,2.4,-2.3):
        for i in range(8 if s_==0 else 4):
            a=s_+r.uniform(-.55,.55)*(1 if s_==0 else .5);y=.52+r.uniform(-.062,.062)*(1 if s_==0 else .7);q=.046 if s_==0 else .080;crystal(m,TR(q*math.sin(a),y,q*math.cos(a))@RY(a)@RX(math.pi/2+(.52-y)*5),r.uniform(.011,.0165),r.uniform(.048,.074),0x7a3ac8,0xf0c8ff,6,.6)
    for (x,z,y) in((-.05,-.04,.598),(.046,-.05,.585)):m.lathe([(.005,0),(.004,.018),(.017,.019),(.0155,.026),(.008,.033),(0,.034)],10,lambda co,n,t,y=y:srgb(0x58f0c8) if co.y>y+.016 else srgb(0xe8f4e0),M=TR(x,y,z),angle=40,ao=.3)
    bands(m,(.375,.28),.0225,.013,met(0x8a7aa0));return m.finish(reach=.04)
def w_mace_plains():          # a bronze hoof
    m=Model('w_mace_plains');mh(m,0x7a4a2c,0xb07a4a,0x3a2c26,0xc89038);hf=lambda co,n,t:lerp(srgb(0x3a2a22),srgb(0x8a6648),sstep(.60,.46,co.y))*(1+.08*math.sin(math.atan2(co.x,co.z)*18))
    m.loft([[V3(q.x*a,y,q.z*b+z) for q in ringpts(0,1,1,16,2.3)] for y,a,b,z in((.440,.034,.036,0),(.470,.050,.054,.004),(.520,.064,.072,.010),(.575,.076,.086,.016),(.590,.074,.084,.016))],hf,angle=45)
    U=crv([(-.046,-.052),(-.070,-.010),(-.066,.040),(-.036,.076),(0,.086),(.036,.076),(.066,.040),(.070,-.010),(.046,-.052)],4)+crv([(.026,-.044),(.044,-.006),(.040,.030),(.022,.052),(0,.058),(-.022,.052),(-.040,.030),(-.044,-.006),(-.026,-.044)],4);slab(m,[(x,-z-.016) for x,z in U],0,.0150,met(0xc89038),M=TR(0,.588,0)@RX(-math.pi/2),bevel=.0025)
    for i in(4,9,14,20,25,29):x,z=U[i];stud(m,TR(x*.90,.602,z*.90+.016)@Matrix.Identity(4),.0056,zone=None,paint=met(0x6a4a1c))
    fur(m,.462,.036,.060,(0x5a3a28,0x7a5238,0x9a7250),14,3,out=.45);m.lathe([(.022,.392),(.030,.400),(.034,.420),(.036,.445)],12,met(0xc89038),angle=35);bands(m,(.375,.27),.0225,.012,met(0xc89038));tassel(m,(.026,.258,.006),.095,0xc8281c,r=.0085);return m.finish(reach=.04)
def w_mace_canyon():          # it is a cactus
    m=Model('w_mace_canyon');mh(m,0xa8683c,0xd09860,0x7a4a2c,0x3ab8b0)
    def limb(P,r,n=9):
        P=[V3(*p) for p in P];m.tube(P,lambda u:r*(1 if u<.86 else math.sqrt(max(0.0,1-((u-.86)/.142)**2))),n*2,lambda co,nn,t:lerp(srgb(0x2f7a40),srgb(0x7ac860),.85 if t%2 else .15),angle=30)
    limb([(0,lerp(.385,.680,u),0) for u in[i/12 for i in range(13)]],.060);limb(spline([(.050,.480,0),(.090,.484,0),(.108,.510,0),(.108,.575,0)],4),.0265,6);limb(spline([(-.050,.525,0),(-.084,.530,0),(-.098,.552,0),(-.098,.600,0)],4),.0225,6);r=random.Random(1)
    for i in range(34):a=i*2.4;y=.41+.24*(i/34);q=.060;d=V3(math.sin(a),.25,math.cos(a)).normalized();p=V3(q*math.sin(a),y,q*math.cos(a));m.tube([p,p+d*.026],lambda u:.0024*(1-.9*u),4,hexc(0xfff4d0),angle=30,ao=.1)
    for k in range(6):leaf(m,TR(0,.676,0)@RY(TAU*k/6)@RX(.85),.044,.0145,0xe8407a,0xffa8c8,curl=.3,t=.002)
    ball(m,.0125,hexc(0xffd860),M=TR(0,.690,0),seg=9,rows=6);m.lathe([(.024,.372),(.048,.380),(.066,.402),(.066,.414),(.058,.418)],14,tone(0xb8623a,nz=.08),angle=35);bands(m,(.355,.26),.0225,.012,met(0x3ab8b0));return m.finish(reach=.04)
def w_mace_jungle():          # maize, in gold and stone
    m=Model('w_mace_jungle');mh(m,0x6a3f22,0x9a6a40,0xc8402c,0xe8b040);C_=(0xffd050,0xf0b030,0xffe48a,0xd88a20)
    for i in range(9):
        y=.432+.0215*i;r=.056*math.sin(math.pi*(i+2.2)/12.2)**.75;n=12
        for k in range(n):
            a=TAU*(k+.5*(i%2))/n;m.lathe([(.0145,-.004),(.0135,.008),(.0075,.0135),(0,.0145)],6,hexc(C_[(i*3+k*5)%4]),M=TR(r*math.sin(a),y,r*math.cos(a))@RY(a)@RX(math.pi/2)@Matrix.Diagonal((1,1,.80,1)),angle=60,ao=.6)
    m.lathe([(0,.41),(.040,.415),(.050,.50),(.036,.60),(.012,.636),(0,.64)],12,hexc(0xa8701c))
    for k in range(6):a=TAU*k/6;leaf(m,TR(.026*math.sin(a),.398,.026*math.cos(a))@RY(a)@RX(.42),.165,.034,0x1f7a58,0x5fd0a0,curl=-.25,t=.004)
    for k in range(5):m.tube(spline([(0,.625,0),(.012*math.sin(k*1.3),.660,.012*math.cos(k*1.3)),(.036*math.sin(k*1.3),.690,.036*math.cos(k*1.3))],3),lambda u:.0030*(1-.6*u),4,hexc(0xf4e8c0))
    m.lathe([(.022,.378),(.034,.388),(.036,.404),(.026,.414)],12,met(0xe8b040),angle=30);bands(m,(.36,.27),.0225,.012,met(0xe8b040));both(lambda M,s:gem(m,M@Fz(.315,.0190),.0105,0x1f8a5c,0x9af0b8));return m.finish(reach=.03)
