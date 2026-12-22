from w_book import *
def ringm(m,met,r=.030,w=.0055,M=None,tw=0,flat_=1.0):
    M=M or (TR(0,r+w*.9,0)@RX(-.30));P=mt(met);n=36;R=[]
    for i in range(n+1):
        q=TAU*i/n;R.append([M@V3((r+w*.72*math.cos(a+tw*q))*math.sin(q),(r+w*.72*math.cos(a+tw*q))*math.cos(q),w*flat_*math.sin(a+tw*q)*(1+.0*q)) for a in[TAU*j/10 for j in range(10)]])
    m.loft(R,P,caps=False,angle=45);return M
def setting(m,M,r,met,gem,n=8,s=.0115,claws=4,round_=False,h=.62):
    P=mt(met);T=M@TR(0,r+.0045,0);m.lathe([(s*.40,-.004),(s*.62,.0),(s*.92,.0050),(s*.96,.0070),(s*.70,.0072)],16,P,M=T,angle=40)
    a=lerp_hex(gem,.42)
    if round_:ball(m,s*.92,lambda co,nn,t:lerp(C(a),C(gem),.4+.5*nn.y)+C(0xffffff)*(.8*sstep(.88,.96,nn.dot(V3(.4,.85,.35).normalized()))),M=T@TR(0,.0105,0),seg=18,rows=10)
    else:cutgem(m,T@TR(0,.0092,0),s,n,a,gem,h=h)
    for i in range(claws):q=TAU*(i+.5)/claws;m.tube([T@V3(s*.90*math.sin(q),.004,s*.90*math.cos(q)),T@V3(s*1.04*math.sin(q),.0105,s*1.04*math.cos(q)),T@V3(s*.80*math.sin(q),.0140,s*.80*math.cos(q))],.0016,6,P,angle=60)
def j_ring_copper(): m=Model('j_ring_copper');ringm(m,CU,tw=0);M=TR(0,.030+.005,0)@RX(-.30);[ball(m,.0030,mt(CU),M=M@RZ(-q)@TR(0,.0345,0),seg=8,rows=5) for q in(-.5,-.25,0,.25,.5)];return m.finish(reach=.02)
def j_ring_silver(): m=Model('j_ring_silver');M=ringm(m,SV,flat_=1.25);[ln_(m,M@RZ(-q)@RX(-math.pi/2)@TR(0,0,.0338),[(-.004,-.004),(0,.004),(.004,-.004)],.0009,0x7a88a4,z=.0002) for q in[TAU*i/12 for i in range(12)]];return m.finish(reach=.02)
def j_ring_gold(): m=Model('j_ring_gold');ringm(m,GD,w=.0068);return m.finish(reach=.02)
def x_ring():
    m=Model('x_ring');M=TR(0,.036,0)@RX(-.30)
    for k in range(2):
        R=[]
        for i in range(61):q=TAU*i/60;d=.0038;R.append(M@V3((.030+d*math.cos(q*9+math.pi*k))*math.sin(q),(.030+d*math.cos(q*9+math.pi*k))*math.cos(q),d*math.sin(q*9+math.pi*k)))
        m.tube(R,.0034,7,mt(GD),angle=60)
    return m.finish(reach=.02)
def _jr(name,met,gem,**k): m=Model(name);M=ringm(m,met);setting(m,M,.030,met,gem,**k);return m.finish(reach=.02)
def j_ring_garnet(): return _jr('j_ring_garnet',SV,0xc23a5a,n=8)
def j_ring_jade(): return _jr('j_ring_jade',GD,0x5ad08a,round_=True,claws=6)
def j_ring_sapphire(): return _jr('j_ring_sapphire',SV,0x4a8af4,n=10,s=.0130)
def j_ring_diamond():
    m=Model('j_ring_diamond');M=ringm(m,GD);setting(m,M,.030,GD,0xf4fcff,n=12,s=.0135,h=.8)
    for q in(-.62,-.44,.44,.62):cutgem(m,M@RZ(-q)@TR(0,.0345,0),.0042,8,0x9ac8e8,0xffffff,glint=False)
    return m.finish(reach=.02)
def x_mothring():
    m=Model('x_mothring');M=ringm(m,SV,w=.0045);T=M@TR(0,.036,0)@RX(-math.pi/2+.9)
    for q in(-1,1):P_(m,T,sm([(0,.004),(q*.016,.014),(q*.024,.006),(q*.018,-.004),(0,-.002)],3),0xc8b8e0,.0016);P_(m,T,sm([(0,-.002),(q*.014,-.006),(q*.012,-.016),(q*.004,-.012)],3),0xe8dcf4,.0016);P_(m,T,dsc(.0032,q*.015,.006,10),0x5a4a8a,.0024)
    m.tube([T@V3(0,.008,.002),T@V3(0,-.012,.002)],.0026,7,mt(SV),angle=60);return m.finish(reach=.02)
def j_deaconring():
    m=Model('j_deaconring');M=ringm(m,IR,w=.0070);T=M@TR(0,.0385,0)@RX(-math.pi/2+.75);P_(m,T,sm([(-.014,-.014),(.014,-.014),(.014,.014),(-.014,.014)],2),0x2a2630,.0030);e_skull(m,T@TR(0,0,.0028),.011,0xe8e0c8,0x9a5af0);return m.finish(reach=.02)
def j_coldtide():
    m=Model('j_coldtide');M=ringm(m,(0x2a6a8a,0xb0e8f4),w=.0058);R=[]
    m.tube([M@V3((.036+.0045*math.sin(q*8))*math.sin(q),(.036+.0045*math.sin(q*8))*math.cos(q),.0) for q in[lerp(-1.3,1.3,j/50) for j in range(51)]],.0026,7,hexc(0xe8fcff),angle=60);setting(m,M,.034,(0x2a6a8a,0xb0e8f4),0x5ad8f0,round_=True,s=.0105);return m.finish(reach=.02)
def x_cranering():
    m=Model('x_cranering');M=ringm(m,GD,w=.0070);T=M@TR(0,.0385,0)@RX(-math.pi/2+.75);P_(m,T,[(p[0]*1.0,p[1]*1.25) for p in dsc(.0135,n=20)],0xf0c040,.0030);P_(m,T,[(p[0]*1.0,p[1]*1.25) for p in dsc(.0110,n=20)],0x7a1a2a,.0036)
    ln_(m,T,[(-.002,-.011),(-.001,-.003)],.0008,0xffe8a0,z=.0042);P_(m,T,sm([(-.005,-.002),(.004,-.004),(.003,.003),(-.002,.002)],3),0xffe8a0,.0044);ln_(m,T,[(.002,.001),(.005,.005),(.002,.009),(-.003,.010)],.0010,0xffe8a0,z=.0044);return m.finish(reach=.02)
def chain(m,met,k=26,r=.0030,drop=.058,beads=None):
    P=spline([(.0,.006,.030),(.030,.005,.018),(.056,.004,-.014),(.050,.004,-.056),(.0,.004,-.076),(-.050,.004,-.056),(-.056,.004,-.014),(-.030,.005,.018),(.0,.006,.030)],7)
    if beads:
        for i,p in enumerate(P[:-1]):
            if i%2==0:ball(m,beads[0],hexc(beads[1][(i//2)%len(beads[1])]),M=Matrix.Translation(p+V3(0,beads[0]*.4,0)),seg=9,rows=6)
        m.tube(P,.0012,5,hexc(met[0]),angle=60);return
    for i,(a,b) in enumerate(zip(P,P[1:])):
        d=(b-a).normalized();c=(a+b)/2;s=V3(-d.z,0,d.x);u=V3(0,1,0) if i%2 else s;v=s if i%2 else V3(0,1,0);L=(b-a).length*.72;m.tube([c+V3(0,.0014,0)+d*L*math.cos(q)+(s if i%2==0 else V3(0,1,0))*r*.85*math.sin(q) for q in[TAU*j/10 for j in range(11)]],.00125,5,mt(met),angle=60)
def _am(name,met,E): m=Model(name);chain(m,met);T=TR(0,.006,.052);E(m,T);m.tube([V3(.0035*math.sin(q),.007+.0035*math.cos(q),.034) for q in[TAU*j/12 for j in range(13)]],.0014,5,mt(met),angle=60);return m.finish(reach=.02)
UP=RX(-math.pi/2)
def _bez(m,T,r,met,gem,n=10,round_=False,sq=1.0):
    m.lathe([(0,-.004),(r*1.20,-.004),(r*1.32,-.001),(r*1.28,.0030),(r*1.02,.0040)],24,mt(met),M=T@Matrix.Diagonal((1,1,sq,1)),angle=40);a=lerp_hex(gem,.42)
    if round_:ball(m,r,lambda co,nn,t:lerp(C(a),C(gem),.4+.5*nn.y)+C(0xffffff)*(.8*sstep(.88,.96,nn.dot(V3(.4,.85,.35).normalized()))),M=T@TR(0,.002,0)@Matrix.Diagonal((1,.62,sq,1)),seg=20,rows=10)
    else:cutgem(m,T@TR(0,.0036,0)@Matrix.Diagonal((1,1,sq,1)),r,n,a,gem)
def j_amulet_silver(): return _am('j_amulet_silver',SV,lambda m,T:(m.lathe([(0,-.002),(.020,-.002),(.0215,.0),(.020,.002),(.016,.0026),(.0155,.0014),(0,.0014)],24,mt(SV),M=T,angle=35),e_moon(m,T@TR(0,.0016,0)@UP,.013,0x8a98b4,0xffffff)))
def j_amulet_gold(): return _am('j_amulet_gold',GD,lambda m,T:(P_(m,T@UP,starpts(.026,12,.72),mt(GD),.0040,-.002),m.lathe([(0,.0020),(.0120,.0020),(.0110,.0038),(0,.0050)],18,hexc(0xffe89a),M=T,angle=40)))
def j_amulet_bone():
    m=Model('j_amulet_bone');chain(m,(0x6a4426,0x9a6a40),beads=(.0046,(0xe8dcc0,0x9a5a3a,0xe8dcc0,0x3a7a7a)));curved(m,[(0,.008,.030),(.003,.008,.052),(.016,.006,.074)],lambda u:.0085*(1-u)**.6+.0006,0xc8a878,0xfffaec);return m.finish(reach=.02)
def x_necklace(): 
    m=Model('x_necklace');chain(m,SV)
    for i,(x,z,l) in enumerate(((0,.036,.026),(-.020,.026,.018),(.020,.026,.018),(-.037,.010,.013),(.037,.010,.013))):M=TR(x,.006,z)@RY(-x*9);m.lathe([(0,.0),(.0050,.006),(.0055,l*.55),(.0024,l),(0,l*1.03)],10,mt(SV),M=M@RX(math.pi/2),angle=45);ball(m,.0032,hexc(0xd8ecff),M=M@TR(0,.004,l*.62),seg=8,rows=5)
    return m.finish(reach=.02)
def j_amulet_ruby(): return _am('j_amulet_ruby',GD,lambda m,T:(_bez(m,T,.0160,GD,0xff5a50,8,sq=1.2),[stud(m,T@TR(.0225*math.sin(q),.0,.0265*math.cos(q)),.0030,None,mt(GD)) for q in[TAU*i/10 for i in range(10)]]))
def j_amulet_pearl(): return _am('j_amulet_pearl',SV,lambda m,T:(P_(m,T@UP@TR(0,.004,0),[(.024*k*math.sin(q),-.004+.022*k*math.cos(q)) for q,k in[(lerp(-2.4,2.4,j/20),1+.08*(j%2)) for j in range(21)]],mt(SV),.0030,-.002),ball(m,.0115,lambda co,n,t:lerp(C(0xd8b8d8),C(0xffffff),.4+.5*n.y),M=T@TR(0,.009,-.002),seg=18,rows=10)))
def j_amulet_amber(): return _am('j_amulet_amber',CU,lambda m,T:(_bez(m,T,.0165,CU,0xffb03a,round_=True,sq=1.3),ball(m,.0024,hexc(0x3a1a08),M=T@TR(-.002,.0122,.003)@Matrix.Diagonal((1.7,.4,1,1)),seg=7,rows=4)))
def j_amulet_star(): return _am('j_amulet_star',GD,lambda m,T:(P_(m,T@UP,starpts(.028,6,.52),mt(GD),.0040,-.003),cutgem(m,T@TR(0,.0036,0),.0120,6,0xf0c030,0xfffbe0),[P_(m,T@TR(x,.010,z)@UP,starpts(r,4,.25),0xfffbe8,.0006,bev=0) for x,z,r in((.026,.018,.007),(-.024,-.014,.006))]))
def j_widowwick(): return _am('j_widowwick',IR,lambda m,T:(m.lathe([(0,-.003),(.013,-.003),(.0145,.0),(.0120,.004),(.0075,.0060),(.0075,.018),(0,.0185)],16,mt(IR),M=T@RX(math.pi/2)@TR(0,-.010,0),angle=40),m.lathe([(.0072,.0),(.0070,.016),(.004,.0175),(0,.0170)],12,hexc(0x2a2430),M=T@RX(math.pi/2)@TR(0,.006,0),angle=45),e_flame(m,T@TR(0,.004,.036)@RX(-math.pi/2)@RZ(math.pi),.0130,0x8a5af0,0xe8d8ff)))
def j_keeperlens(): return _am('j_keeperlens',BR,lambda m,T:(m.lathe([(.0215,-.003),(.0250,-.002),(.0250,.002),(.0215,.003)],28,mt(BR),M=T,angle=40,caps=False),ball(m,.0222,lambda co,n,t:lerp(C(0x5ab0d8),C(0xf0fcff),.35+.6*max(0,n.y)*(1 if n.x>-.2 else .5)),M=T@Matrix.Diagonal((1,.24,1,1)),seg=24,rows=10),e_light(m,T@TR(0,.0050,0)@UP,.0105,0xffe89a,0xffffff)))
def x_marshalstar(): return _am('x_marshalstar',BR,lambda m,T:(P_(m,T@UP,starpts(.029,5,.50),mt((0x9a6a1a,0xf8d468)),.0040,-.002),[ball(m,.0036,mt(BR),M=T@TR(.0295*math.sin(TAU*i/5),0,-.0295*math.cos(TAU*i/5)),seg=9,rows=6) for i in range(5)],m.lathe([(0,.002),(.0110,.002),(.0105,.0036),(0,.0036)],18,hexc(0x24489a),M=T,angle=40),P_(m,T@TR(0,.0036,0)@UP,starpts(.0070,5,.45),0xffe89a,.0010)))
# ---------- furniture, small enough to carry as a flat pack ----------
def hf_bed():
    m=Model('hf_bed');W2=(0x7a4a28,0xc48a50)
    for z,h in((-.50,.62),(.50,.36)):
        for x in(-.30,.30):m.lathe([(0,0),(.034,.0),(.034,h),(.044,h+.01),(.040,h+.05),(0,h+.07)],10,mt(W2),M=TR(x,0,z),angle=40)
        m.box((.56,h*.52,.030),WD(*W2,.05),.006,M=TR(0,h*.62,z))
    for x in(-.30,.30):m.box((.036,.11,1.0),mt(W2),.006,M=TR(x,.22,0))
    m.box((.58,.10,.98),lambda co,n,t:C(0xf4ead4)*(.8+.25*n.y),.030,segs=3,M=TR(0,.30,0));m.box((.62,.07,.66),lambda co,n,t:(C(0xb8443a) if int((co.x+1)/.10)%2 else C(0xf0d8a0))*(.78+.26*n.y),.026,segs=3,M=TR(0,.335,.17));fluff(m,TR(0,.385,-.34)@Matrix.Diagonal((1.55,.55,.80,1)),.14,0xe8e0d0,0xffffff,1,1,20,12,.04,9);return m.finish(reach=.14)
def hf_chest():
    m=Model('hf_chest');W2=(0x6a3f22,0xb07844);m.box((.62,.30,.38),WD(*W2,.05),.008,M=TR(0,.15,0));n=12;m.loft([[V3(x,.30+.17*math.sin(q),.19*math.cos(q)) for q in[math.pi*j/n for j in range(n+1)]] for x in(-.31,-.30,.30,.31)],WD(*W2,.05),angle=30)
    for x in(-.24,0,.24):m.loft([[V3(x+d,.30+.178*math.sin(q),.198*math.cos(q)) for q in[math.pi*j/n for j in range(n+1)]] for d in(-.026,.026)],mt(IR),angle=30);m.box((.052,.30,.392),mt(IR),.003,M=TR(x,.150,0));[stud(m,TR(x,y,.197)@RX(math.pi/2),.011,None,mt((0x5a5e68,0xb8c0cc))) for y in(.06,.24)]
    m.box((.10,.12,.03),mt(BR),.006,M=TR(0,.285,.205));P_(m,TR(0,.285,.221),sm([(0,.022),(.012,.008),(.006,-.004),(.010,-.028),(-.010,-.028),(-.006,-.004),(-.012,.008)],2),0x2a1c10,.002);return m.finish(reach=.10)
def hf_table():
    m=Model('hf_table');W2=(0x84532c,0xd09a5c);[m.box((1.0,.035,.128),WD(*W2,.05),.005,M=TR(0,.44,-.195+.13*i)) for i in range(4)]
    for x in(-.40,.40):[m.box((.055,.42,.055),mt(W2),.006,M=TR(x,.21,z)) for z in(-.18,.18)];m.box((.05,.06,.38),mt(W2),.006,M=TR(x,.12,0))
    m.box((.80,.05,.04),mt(W2),.006,M=TR(0,.12,0))
    for z in(-.42,.42):m.box((.92,.030,.16),WD(*W2,.05),.005,M=TR(0,.25,z));[m.box((.040,.24,.13),mt(W2),.005,M=TR(x,.12,z)) for x in(-.36,.36)]
    return m.finish(reach=.12)
def hf_shelf():
    m=Model('hf_shelf');W2=(0x6a4024,0xb47c48);[m.box((.040,.96,.26),WD(*W2,.05),.006,M=TR(x,.48,0)) for x in(-.36,.36)];[m.box((.70,.030,.25),mt(W2),.004,M=TR(0,y,0)) for y in(.05,.35,.65,.93)];m.box((.72,.92,.014),mt((0x4a2c18,0x8a5a34)),.002,M=TR(0,.48,-.12));m.box((.80,.045,.30),mt(W2),.008,M=TR(0,.965,0));rnd=random.Random(2)
    for y in(.065,.365,.665):
        x=-.325
        while x<.28:
            w=.030+.028*rnd.random();h=.17+.07*rnd.random();c=rnd.choice((0x9a3a2e,0x2f6a8a,0x3f7a4a,0x7a4a9a,0xc8963a,0x4a5468,0xb8684a))
            if rnd.random()<.12:x+=.05;continue
            boxm(m,(w,h,.17),TR(x+w/2,y+h/2,.01),c,.004);[boxm(m,(w+.001,.006,.004),TR(x+w/2,y+h*q,.096),0xe8c870,0,ao=0) for q in(.2,.8)];x+=w+.003
    return m.finish(reach=.10)
def hf_rack():
    m=Model('hf_rack');W2=(0x6a4024,0xb47c48);[m.box((.050,.80,.050),mt(W2),.006,M=TR(x,.40,0)) for x in(-.38,.38)];[m.box((.09,.045,.32),mt(W2),.006,M=TR(x,.022,0)) for x in(-.38,.38)];[m.box((.80,.050,.045),mt(W2),.006,M=TR(0,y,0)) for y in(.28,.62)]
    for x,k in((-.24,0),(-.08,1),(.08,2),(.24,0)):
        M=TR(x,.10,.045)
        if k==0:m.box((.034,.48,.008),mt(SV),.003,M=M@TR(0,.40,0));m.lathe([(.017,0),(0,.05)],4,mt(SV),M=M@TR(0,.64,0)@Matrix.Diagonal((1,1,.25,1)),angle=20);m.box((.12,.022,.022),mt(BR),.004,M=M@TR(0,.155,0));m.tube([M@V3(0,.04,0),M@V3(0,.15,0)],.011,8,hexc(0x5a3420));ball(m,.018,mt(BR),M=M@TR(0,.03,0))
        if k==1:m.tube([M@V3(0,0,0),M@V3(0,.60,0)],.012,8,mt(WDc));P_(m,M@TR(.0,.52,-.006),sm([(.0,.06),(.10,.12),(.13,.0),(.10,-.12),(.0,-.05)],3),mt(IR),.012)
        if k==2:m.tube([M@V3(0,-.05,0),M@V3(0,.72,0)],.010,8,mt(WDc));m.lathe([(.0,0),(.030,.04),(.0,.16)],4,mt(SV),M=M@TR(0,.70,0)@Matrix.Diagonal((1,1,.3,1)),angle=20)
    return m.finish(reach=.08)
def hf_loom():
    m=Model('hf_loom');W2=(0x7a4c2a,0xc48c54);[m.box((.055,.92,.055),mt(W2),.006,M=TR(x,.46,z)) for x in(-.38,.38) for z in(-.20,.20)];[m.box((.055,.05,.46),mt(W2),.006,M=TR(x,y,0)) for x in(-.38,.38) for y in(.10,.90)];[m.tube([(-.42,y,z),(.42,y,z)],.024,10,mt(W2)) for y,z in((.46,.20),(.86,-.16),(.16,.18))];m.box((.72,.14,.028),mt(W2),.004,M=TR(0,.60,.02))
    m.loft([[V3(x,lerp(.485,.60,u)+e,lerp(.20,.03,u)) for x,e in((-.29,0),(.29,0),(.29,.006),(-.29,.006))] for u in[i/8 for i in range(9)]],lambda co,n,t:C((0xb83a3a,0xf0d8a0,0x2f6a8a,0xf0d8a0)[int((co.z+.5)/.022)%4]),angle=30)
    for i in range(20):x=-.28+i*.0295;m.tube([V3(x,.60,.03),V3(x,.86,-.14)],.0028,4,hexc(0xf4ead0),ao=.2)
    m.tube([V3(-.12,.560,.09),V3(.02,.562,.09)],lambda u:.016*math.sin(math.pi*(.1+.8*u)),8,mt((0x4a2c18,0x8a5a34)));return m.finish(reach=.10)
def hf_bench():
    m=Model('hf_bench');W2=(0x6e4426,0xb88050);m.box((.98,.07,.42),WD(*W2,.05),.008,M=TR(0,.50,0));[m.box((.075,.47,.075),mt(W2),.008,M=TR(x,.235,z)) for x in(-.40,.40) for z in(-.14,.14)];m.box((.90,.035,.34),mt(W2),.005,M=TR(0,.16,0));m.box((.14,.12,.07),mt(IR),.008,M=TR(-.36,.49,.235));m.tube([(-.36,.49,.24),(-.36,.49,.33)],.014,8,mt(IR));m.tube([(-.42,.49,.325),(-.30,.49,.325)],.009,7,mt(WDc));m.box((.15,.12,.025),mt(W2),.004,M=TR(-.36,.49,.285))
    N=TR(.18,.552,.02)@RY(.6);m.tube([N@V3(-.12,0,0),N@V3(.10,0,0)],.011,8,mt(WDc));m.box((.05,.045,.10),mt(IR),.006,M=N@TR(.10,.008,0));m.box((.26,.004,.09),mt(SV),.001,M=TR(-.06,.540,.09)@RY(-.2));m.box((.08,.026,.05),mt(WDc),.006,M=TR(-.215,.552,.058)@RY(-.2))
    for x,c in((-.24,0x8a5a34),(.0,0x9a6a3c),(.22,0x7a4a2c)):boxm(m,(.18,.13,.22),TR(x,.245,0),c,.006)
    return m.finish(reach=.12)
def hf_door():
    m=Model('hf_door');W2=(0x7a4a28,0xbc8248);n=5
    for i in range(n):x=-.27+.135*i;h=.92+.10*math.cos((i-2)*.62);m.box((.130,h,.045),WD(*W2,.05),.006,M=TR(x,h/2,0))
    for y in(.18,.74):m.box((.60,.055,.016),mt(IR),.004,M=TR(-.02,y,.030));[stud(m,TR(x,y,.038)@RX(math.pi/2),.013,None,mt((0x5a5e68,0xb8c0cc))) for x in(-.26,-.12,.02,.16)];P_(m,TR(.27,y,.022),sm([(-.03,-.05),(.05,0),(-.03,.05)],2),mt(IR),.016)
    m.tube([V3(.20+.040*math.sin(q),.46+.044*math.cos(q),.045) for q in[TAU*j/18 for j in range(19)]],.009,7,mt(IR));stud(m,TR(.20,.505,.030)@RX(math.pi/2),.017,None,mt(IR));return m.finish(reach=.08)
def hf_window():
    m=Model('hf_window');W2=(0x7a4a28,0xc48c54);G_=lambda co,n,t:lerp(C(0x8ac4dc),C(0xe8f8ff),sstep(-.5,.6,math.sin((co.x+co.y)*9)))
    m.box((.60,.72,.012),G_,.0,M=TR(0,.42,0));[m.box((.055,.86,.07),mt(W2),.006,M=TR(x,.43,0)) for x in(-.32,.32)];[m.box((.72,.060,.075),mt(W2),.006,M=TR(0,y,0)) for y in(.03,.83)];m.box((.80,.045,.16),mt(W2),.008,M=TR(0,.0,.03));m.box((.030,.76,.034),mt(W2),.004,M=TR(0,.43,0));[m.box((.62,.028,.032),mt(W2),.004,M=TR(0,y,0)) for y in(.30,.56)]
    m.box((.030,.05,.02),mt(BR),.004,M=TR(.03,.43,.026));return m.finish(reach=.08)
