from w_spear import *
def st(m,a,b,g=None,mt=None,y1=1.14,r=.0195,wob=.004,butt=True,seg=9,top=None):
    pole(m,-.405,y1,(lambda v:lerp(r,top or r*1.08,v)),a,b,wob=wob,n=16,seg=seg)
    if g:grip(m,-.092,.202,r+.0010,10,paint=srgb(g),sw=.001,deep=.0024,sub=4,seg=12)
    if mt:bands(m,(-.100,.210) if g else (),r+.0040,.011,met(mt))
    if mt and butt:m.lathe([(.019,-.375),(.0265,-.380),(.0265,-.398),(.021,-.406),(.017,-.425),(0,-.436)],10,met(mt),angle=35)
GL=lambda a,b:(lambda co,n,t:lerp(srgb(a),srgb(b),sstep(-.5,.9,n.y*.55+n.z*.3+n.x*.35)))
def w_staff_firebolt():
    m=Model('w_staff_firebolt');st(m,0x4a2a20,0x7a4a38,0x8a2f1c,0x5c5a6a);ir=met(0x5c5a6a);m.lathe([(.020,1.09),(.030,1.10),(.026,1.12),(.052,1.150),(.066,1.185),(.068,1.200),(.060,1.200),(.054,1.186),(.030,1.165),(0,1.165)],8,ir,angle=25)
    for k in range(4):a=TAU*(k+.5)/4;m.tube(spline([(.060*math.sin(a),1.19,.060*math.cos(a)),(.082*math.sin(a),1.235,.082*math.cos(a)),(.066*math.sin(a),1.290,.066*math.cos(a)),(.078*math.sin(a),1.325,.078*math.cos(a))],4),lambda u:.0085*(1-.65*u),6,ir,angle=50)
    r=random.Random(2)
    for i in range(9):a=i*2.4;q=.040*math.sqrt((i+.5)/9);ball(m,.0155,lambda co,n,t,h=i%3:srgb((0x3a2c30,0xff7a1e,0x5a2a20)[h])*(1.1 if n.y>0 else .8),M=TR(q*math.sin(a),1.190,q*math.cos(a)),seg=6,rows=4)
    for (x,z,h,q) in((0,0,.200,.034),(.024,.010,.120,.021),(-.022,-.012,.140,.022),(-.006,.026,.095,.018)):flame(m,TR(x,1.180,z),q,h,(0xfff0b0,0xffa030,0xe84a18))
    return m.finish(reach=.05)
def w_staff_frost():
    m=Model('w_staff_frost');st(m,0x8a9aaa,0xc0d0dc,0x3a6a9a,0xc8d8e4);m.lathe([(.020,1.08),(.031,1.09),(.027,1.11),(.034,1.135),(.024,1.15)],8,met(0xc8d8e4),angle=25)
    for (a,b,h,q) in((0,0,.235,.030),(.55,.1,.150,.020),(-.55,-.1,.160,.021),(.15,.60,.130,.018),(-.1,-.62,.135,.018)):crystal(m,TR(0,1.125,0)@RZ(a)@RX(b),q,h,0x5ab0e0,0xeafaff,6,.7)
    for k in range(6):          # a snowflake behind it
        M=TR(0,1.225,-.006)@RZ(TAU*k/6);m.box((.0075,.130,.006),hexc(0xdff4ff),bevel=.001,M=M@TR(0,.065,0),ao=.3)
        for s in(1,-1):
            for y,L in((.060,.034),(.092,.026)):m.box((.0060,L,.005),hexc(0xdff4ff),bevel=.001,M=M@TR(0,y,0)@RZ(s*.9)@TR(0,L/2,0),ao=.3)
    for k in range(5):a=TAU*k/5;crystal(m,TR(.030*math.sin(a),1.090,.030*math.cos(a))@RX(math.pi),.0065,.030+.02*(k%2),0x7ac8f0,0xf4fdff,5,.3)
    return m.finish(reach=.05)
def w_staff_spark():
    m=Model('w_staff_spark');st(m,0x4a3a30,0x7a6250,0x3a4a6a,0xb87a30);cu=met(0xd08040);pole(m,1.10,1.235,.0150,0xd8d8e4,0xf4f4fc,wob=0);m.tube([V3(.0235*math.cos(u*TAU*6),lerp(1.110,1.215,u),.0235*math.sin(u*TAU*6)) for u in[i/84 for i in range(85)]],.0058,6,cu,angle=70)
    ball(m,.036,GL(0x9ad0e8,0xffffff),M=TR(0,1.268,0),seg=16,rows=10,ao=.3)
    for s in(1,-1):m.tube(spline([(s*.020,1.100,0),(s*.066,1.130,0),(s*.092,1.220,0),(s*.084,1.300,0),(s*.060,1.330,0)],5),lambda u:.0085-.002*u,8,cu,angle=60);ball(m,.0125,cu,M=TR(s*.056,1.334,0),seg=10,rows=6)
    for P in([(.050,1.33,0),(.030,1.322,.006),(.034,1.309,.002),(.012,1.303,.004)],[(-.050,1.33,0),(-.032,1.316,-.004),(-.022,1.326,.004),(-.008,1.305,0)]):m.tube([V3(*p) for p in P],.0032,4,hexc(0xf4ffb0),angle=20,ao=0)
    m.lathe([(.021,1.07),(.030,1.078),(.030,1.095),(.022,1.105)],8,met(0xb87a30),angle=25);return m.finish(reach=.05)
def w_staff_lightning():
    m=Model('w_staff_lightning');st(m,0x2a3050,0x4a5684,0xe8d060,0xd0d8f0);P=[(.012,1.520),(.075,1.505),(.040,1.395),(.086,1.390),(.022,1.250),(.056,1.240),(-.008,1.115),(.006,1.205),(-.034,1.215),(.004,1.335),(-.046,1.345)];edged(m,P,.0135,.009,two(0xf8c828,0xfff4a0,1.12,1.5),hexc(0xffffff),angle=10)
    for s in(1,-1):          # clouds, wrought in silver
        for (x,y,z,q) in((.030,1.105,.012,.026),(.056,1.115,.0,.024),(.078,1.104,.004,.017),(.040,1.086,-.010,.021)):ball(m,q,tone(0x8a98c0,1.07,1.14,.8,1.25,.02),M=TR(s*x,y,z*s),seg=11,rows=7)
    m.lathe([(.021,1.04),(.030,1.05),(.027,1.075),(.036,1.10),(.0,1.13)],10,met(0xd0d8f0),angle=30)
    for i in range(3):both(lambda M,s,i=i:edged(m,[(.004,.050),(.016,.048),(.008,.022),(.014,.022),(-.004,-.012),(.0,.012),(-.008,.013)],.0020,.0015,hexc(0xffe060),hexc(0xffffff),M=M@TR(0,.36+.22*i,.0205)@Matrix.Diagonal((.8,1,1,1)),ao=.1))
    return m.finish(reach=.05)
def w_staff_icespear():
    m=Model('w_staff_icespear');st(m,0x3a4a6a,0x5a6e96,0xd8e4f0,0xd8dee8);crystal(m,TR(0,1.120,0)@Matrix.Diagonal((1,1,.72,1)),.040,.480,0x3a90d8,0xd8f6ff,6,1.2)
    for k in range(3):a=TAU*k/3+.5;m.tube(spline([(.018*math.sin(a),1.07,.018*math.cos(a)),(.058*math.sin(a),1.120,.050*math.cos(a)),(.060*math.sin(a),1.190,.046*math.cos(a)),(.036*math.sin(a),1.250,.026*math.cos(a))],5),lambda u:.0115*(1-.72*u),7,met(0xd8dee8),angle=50)
    m.lathe([(.021,1.045),(.031,1.055),(.029,1.082),(.020,1.10)],10,met(0xd8dee8),angle=30);[crystal(m,TR(.026*math.sin(a),1.12,.022*math.cos(a))@RZ(-.42*math.sin(a))@RX(.42*math.cos(a)),.0125,.125,0x3a90d8,0xe8faff,6,.7) for a in(1.5,3.6,5.7)];both(lambda M,s:gem(m,M@Fz(1.066,.0280),.0085,0x3a90d8,0xe8faff));return m.finish(reach=.05)
def w_staff_fireball():
    m=Model('w_staff_fireball');st(m,0x3a2024,0x6a3a3a,0xc8762a,0xb83a24);cl=lambda co,n,t:lerp(srgb(0x7a1c1c),srgb(0xc83a2a),sstep(1.07,1.24,co.y))*(1.1 if n.y>.2 else .9);C_=V3(0,1.258,0)
    ball(m,.062,lambda co,n,t:lerp(srgb(0xff9a20),srgb(0xfff2a0),sstep(-.5,.5,noise(co,22)+.5*n.y)),M=TR(*C_),seg=16,rows=11,ao=.2)
    for k in range(7):a=TAU*k/7+.3;flame(m,TR(*C_)@RY(a)@RZ(-.55-.25*(k%2))@TR(0,.040,0),.017,.075+.02*(k%2),(0xffe890,0xff8a20,0xe03a14))
    flame(m,TR(0,1.300,0),.024,.110,(0xffe890,0xff8a20,0xe03a14))
    m.lathe([(.021,1.04),(.030,1.06),(.034,1.10),(.030,1.150),(.034,1.175),(0,1.19)],10,cl,angle=45)
    for k in range(4):
        a=TAU*k/4+.6;d=lambda q:(q*math.sin(a),q*math.cos(a));P=spline([(d(.026)[0],1.150,d(.026)[1]),(d(.070)[0],1.180,d(.070)[1]),(d(.082)[0],1.245,d(.082)[1]),(d(.066)[0],1.296,d(.066)[1])],4);m.tube(P,lambda u:.0145-.004*u+.0025*math.cos(u*13),7,cl,angle=50);e=P[-1];m.lathe([(.0095,0),(.0075,.015),(.0002,.046)],6,hexc(0x2a1c20),M=TR(*e)@RY(a)@RX(-.95)@RZ(0),angle=30)
    for i in range(5):y=.32+.15*i;[m.loft([[V3(q.x*.0095,j*.0-q.z*.0+.020*u,.0195+.0075*math.sin(math.pi*u)) for q in ringpts(0,1,1,4)] for u in(0,.5,1)],cl,M=RY(a)@TR(0,y,0)) for a in()]
    bands(m,(.40,.70,1.0),.0245,.014,met(0xc8762a));return m.finish(reach=.05)
def w_staff_chainlight():
    m=Model('w_staff_chainlight');st(m,0x3a3a5a,0x5e5e88,0x8ab0e8,0xc0c8e0);gd=met(0xc0c8e0);m.lathe([(.021,1.07),(.030,1.08),(.028,1.10),(.018,1.12)],10,gd,angle=30);torus(m,.092,.0095,gd,M=TR(0,1.218,0)@RX(math.pi/2),seg=30,s2=8)
    N=[(0,1.218,0,.030),(.092,1.250,0,.021),(-.092,1.250,0,.021),(0,1.318,0,.022)]
    for x,y,z,q in N:ball(m,q,GL(0x5a8af0,0xf0f8ff),M=TR(x,y,z),seg=13,rows=8,ao=.2)
    for x,y in((.092,1.250),(-.092,1.250),(0,1.318)):m.tube([V3(0,1.218,.024),V3(x*.35+.012*(1 if x>=0 else -1),1.218+(y-1.218)*.35+.012,.024),V3(x*.55,1.218+(y-1.218)*.55-.010,.022),V3(x*.8,1.218+(y-1.218)*.85+.006,.018)],.0042,4,hexc(0xf4ffc8),angle=20,ao=0)
    for s in(1,-1):chain(m,[(s*.090,1.200,0),(s*.092,1.172,.004),(s*.086,1.144,.004),(s*.090,1.116,.002)],r=.0085,w=.0022,h=0xc0c8e0);ball(m,.0125,GL(0x5a8af0,0xf0f8ff),M=TR(s*.090,1.098,.002),seg=10,rows=6,ao=.2)
    bands(m,(.45,.75,1.02),.0245,.012,gd);return m.finish(reach=.05)
def w_staff_nettlelash():
    m=Model('w_staff_nettlelash');gr=grain(0x4a3a24,0x7a6238);m.tube([V3(.0105*math.cos(u*13),lerp(-.41,1.12,u),.0105*math.sin(u*13)) for u in[i/60 for i in range(61)]],lambda u:.0135,8,gr,angle=65);m.tube([V3(-.0105*math.cos(u*13),lerp(-.40,1.12,u),-.0105*math.sin(u*13)) for u in[i/60 for i in range(61)]],lambda u:.0125,8,grain(0x3a4a24,0x6a8238),angle=65)
    S=[V3((.090*(1-u)**.7+.006)*math.sin(u*TAU*1.6+math.pi),1.12+.0+.145+(.145*(1-u)**.7)*-math.cos(u*TAU*1.6),.0+.012*math.sin(u*9)) for u in[i/44 for i in range(45)]];m.tube(S,lambda u:.0160*(1-.68*u),8,gr,angle=65)
    for i in range(3,42,4):p=S[i];o=(p-V3(0,1.265,0)).normalized();m.lathe([(.0058,0),(.0045,.010),(.0002,.028)],5,hexc(0xe8d8a0),M=Matrix.Translation(p)@o.to_track_quat('Y','Z').to_matrix().to_4x4()@TR(0,.008,0),angle=30)
    for i in range(12):u=i/11;y=lerp(.26,1.06,u);a=i*2.4;m.lathe([(.0055,0),(.0042,.010),(.0002,.026)],5,hexc(0xe8d8a0),M=TR(.018*math.sin(a),y,.018*math.cos(a))@RY(a)@RX(math.pi/2-.5),angle=30)
    for (x,y,a,L) in((.075,1.20,-2.2,.058),(-.085,1.30,.9,.062),(.01,1.40,.0,.066),(-.05,1.38,.5,.054),(.070,1.36,-.8,.056)):leaf(m,TR(x,y,.006)@RZ(a),L,.0190,0x3a7a2c,0x8ac850,curl=.2,t=.002)
    for (x,y) in((.012,1.275),(-.010,1.262),(.004,1.248)):ball(m,.0125,GL(0x6a1a5a,0xd850a8),M=TR(x,y,.006),seg=9,rows=6)
    wrap(m,-.09,.20,.0240,15,0x6a8a3a,.0040);return m.finish(reach=.05)
def w_staff_holyspark():
    m=Model('w_staff_holyspark');st(m,0xe8dcc0,0xfff8e8,0xb8462a,0xd9a441,y1=1.18);gd=met(0xd9a441);m.tube(spline([(0,1.14,0),(-.006,1.26,0),(.030,1.345,0),(.085,1.345,0),(.104,1.300,0)],6),lambda u:.0190-.008*u,9,grain(0xe8dcc0,0xfff8e8),angle=60);torus(m,.010,.0034,gd,M=TR(.105,1.284,0)@RX(math.pi/2),seg=12);C_=V3(.105,0,0)
    L=lambda P,p,**k:m.lathe(P,6,p,M=TR(*C_),angle=20,**k);L([(0,1.278),(.012,1.276),(.020,1.258),(.044,1.236),(.046,1.228),(.036,1.226)],gd);L([(.036,1.226),(.036,1.144)],lambda co,n,t:lerp(srgb(0xffc850),srgb(0xfffbe0),sstep(1.14,1.18,co.y)*sstep(1.228,1.19,co.y)),ao=.05);L([(.036,1.146),(.046,1.142),(.044,1.128),(.020,1.120),(.012,1.104),(0,1.102)],gd)
    for k in range(6):a=TAU*k/6;rod(m,C_+V3(.0375*math.sin(a),1.142,.0375*math.cos(a)),C_+V3(.0375*math.sin(a),1.230,.0375*math.cos(a)),.0038,gd,6)
    m.tube(spline([(0,1.17,.010),(.03,1.20,.016),(.046,1.26,.014),(.050,1.33,.008)],4),lambda u:.0062*(1-.3*u),6,gd,angle=60);both(lambda M,s:gem(m,M@Fz(1.13,.0190),.0110,0xe08a1a,0xfff0a0));bands(m,(.45,.75,1.08),.0245,.014,gd);tassel(m,(.105,1.094,0),.06,0xc8281c,r=.0075);return m.finish(reach=.05)
def w_staff_sunlance():
    m=Model('w_staff_sunlance');st(m,0xa8582a,0xe08a48,0xf4ecd8,0xe8b040);gd=met(0xe8b040);C_=1.270;m.lathe([(.021,1.06),(.032,1.07),(.028,1.10),(.040,1.140),(.030,1.170)],10,gd,angle=30)
    for k in range(16):L=.066 if k%2 else .042;c=TAU*k/16;edged(m,[(0,.078+L),(.0165,.070),(-.0165,.070)],.0080,.006,met(0xffc848 if k%2 else 0xe89a28),hexc(0xfff0a0),M=TR(0,C_,0)@RZ(c))
    for s in(1,-1):          # he looks quite pleased about it
        m.lathe([(.080,0),(.078,.008),(.066,.016),(.040,.024),(0,.028)],24,GL(0xf0a020,0xffe890),M=Fz(C_,s*.001),angle=50);[m.tube([V3(x-.012,C_+.012,s*.0245),V3(x,C_+.007,s*.0255),V3(x+.012,C_+.012,s*.0245)],.0030,5,hexc(0x8a3a10),ao=.1) for x in(-.028,.028)]
        m.tube(spline([(-.020,C_-.030,s*.0230),(0,C_-.033,s*.0235),(.020,C_-.030,s*.0230)],5),.0032,5,hexc(0x8a3a10),ao=.1);m.tube([V3(0,C_+.010,s*.0285),V3(0,C_-.012,s*.0300)],lambda u:.0040+.0035*u,6,hexc(0xffd878),ao=.2)
    bands(m,(.45,.75,1.0),.0245,.016,gd);return m.finish(reach=.05)
def w_staff_gravechill():
    m=Model('w_staff_gravechill');P=spline([(.0,-.41,0),(.010,-.1,0),(-.004,.2,0),(.012,.55,0),(-.010,.9,0),(.004,1.12,0),(-.030,1.27,0),(-.010,1.40,0),(.060,1.42,0),(.096,1.365,0)],6);bk=grain(0x2a2430,0x5a4e60);m.tube(P,lambda u:.0205-.010*max(0,u-.62)/.38,8,bk,angle=60)
    for (a,b,c) in(((-.026,1.25,0),(-.066,1.30,.01),(-.070,1.36,.01)),((-.004,1.02,0),(.040,1.07,-.01),(.050,1.12,-.01))):m.tube(spline([a,b,c],4),lambda u:.0095*(1-.8*u),6,bk,angle=60)
    chain(m,[(.096,1.360,0),(.098,1.338,0),(.096,1.316,0)],r=.0075,w=.002,h=0x6a6a78);cg=met(0x5a5c6c);C_=TR(.096,1.240,0);m.lathe([(0,.080),(.012,.076),(.034,.056),(.040,.048)],10,cg,M=C_,angle=30);m.lathe([(.040,-.052),(.036,-.062),(0,-.064)],10,cg,M=C_,angle=30)
    for k in range(6):a=TAU*k/6;m.tube([C_@V3(.0385*math.sin(a),y,.0385*math.cos(a)) for y in(-.054,-.02,.02,.052)],.0034,5,cg)
    skull(m,C_@TR(0,-.004,0),.030,h=0xd8f0e0,eye=0x1f8a6a);[ball(m,.0045,hexc(0x8affd0),M=C_@TR(q*.0120,.0004-.004,.0235),seg=6,rows=4,ao=0) for q in(1,-1)]
    ribbon(m,[(-.012,1.06,.018),(-.040,1.00,.026),(-.024,.92,.022),(-.046,.84,.026),(-.030,.78,.022)],lambda u:.016*(1-.4*u),0x3a5a5a);wrap(m,-.09,.20,.0225,15,0x6a6a7a,.0046);bands(m,(1.045,),.0260,.020,met(0x5a5c6c));return m.finish(reach=.05)
def w_staff_callwolf():
    m=Model('w_staff_callwolf');st(m,0x5a4632,0x8a7050,0x4a5058,None,butt=False);wd=lambda co,n,t:lerp(srgb(0x6a5038),srgb(0xb8946a),.5+.5*math.sin(co.y*150+co.x*80+3*noise(co,14)))
    # a wolf, head thrown back
    HD=lambda L,p,an=50:m.loft([[V3(x+q.x*a*math.cos(an_),y-q.x*a*math.sin(an_),q.z*b) for q in ringpts(0,1,1,12,2.3)] for x,y,a,b,an_ in L],p,angle=an)
    HD([(-.004,1.09,.026,.026,0),(-.012,1.14,.042,.038,.1),(-.014,1.19,.052,.044,.3),(-.004,1.235,.054,.047,.6),(.022,1.268,.044,.040,.85),(.040,1.292,.028,.027,1.0),(.058,1.326,.022,.021,1.0),(.072,1.352,.017,.016,1.0),(.076,1.360,.004,.004,1.0)],wd)
    HD([(.030,1.232,.020,.026,.6),(.058,1.250,.016,.021,.75),(.084,1.276,.011,.015,.8),(.094,1.288,.003,.004,.8)],wd);slab(m,[(.036,1.250),(.062,1.268),(.082,1.290),(.070,1.312),(.052,1.292)],-.012,.012,hexc(0x8a2a2a),bevel=0,ao=.2)
    for s in(1,-1):
        m.loft([[V3(-.030+q.x*w-.030*u,1.250+.085*u,s*(.026+.010*u)+q.z*w*.5) for q in ringpts(0,1,1,7,2)] for u,w in((0,.022),(.35,.019),(.75,.010),(1,.001))],wd,angle=45);stud(m,TR(.018,1.282,s*.0365)@RX(s*math.pi/2),.0078,zone=None,paint=hexc(0xffd860));[m.lathe([(.0045,0),(.0002,.017)],5,hexc(0xfff8e8),M=TR(x,y,s*.011)@RZ(a_),angle=30) for x,y,a_ in((.070,1.330,-2.4),(.078,1.284,.5))]
    ball(m,.0095,hexc(0x2a2020),M=TR(.076,1.358,0),seg=8,rows=5);fur(m,1.120,.034,.095,(0x5a6068,0x9aa0a8,0xd4d8dc),14,3,out=.42)
    O=crv([(.115,1.415),(.140,1.43),(.158,1.46),(.150,1.495),(.128,1.515),(.140,1.48),(.134,1.445)],3,True);edged(m,O,.006,.003,hexc(0xf4f0d8),hexc(0xffffff),M=TR(-.075,.045,0));m.tube(spline([(-.03,1.22,-.03),(-.050,1.36,-.02),(-.012,1.46,-.01),(.046,1.475,0)],4),lambda u:.0060*(1-.4*u),6,wd)
    wrap(m,-.09,.20,.0212,15,0x4a5058,.0046);wrap(m,1.045,1.09,.0225,4,0x8a5a38,.0052)
    for k,(a,L) in enumerate(((.3,.05),(-.1,.06),(-.5,.05))):m.lathe([(.006,0),(.005,-.02),(.0003,-L)],6,hexc(0xf4ecd8),M=TR(.012*k-.012,1.04,.024)@RZ(a*.4),angle=40)
    ball(m,.0265,wd,M=TR(0,-.41,0));return m.finish(reach=.05)
def w_staff_raiseskel():
    m=Model('w_staff_raiseskel');bo=lambda co,n,t:srgb(0xeee2c4)*lerp(.78,1.05,sstep(-.6,.8,n.y*.5+n.z*.4+n.x*.2));n=17
    for i in range(n):y=lerp(-.36,1.06,i/(n-1));m.lathe([(.012,-.040),(.021,-.034),(.0225,-.022),(.014,0),(.0225,.022),(.021,.034),(.012,.040)],9,bo,M=TR(.004*math.sin(i*.9),y,.003*math.cos(i*.7)),angle=45);m.loft([[V3(q.x*w,q.z*w+.012*u,-.016-.030*u) for q in ringpts(0,1,1,6)] for u,w in((0,.010),(.6,.007),(1,.001))],bo,M=TR(.004*math.sin(i*.9),y,.003*math.cos(i*.7)),angle=45) if i>5 else None
    pole(m,-.42,1.10,.0130,0x4a4038,0x6a5c50,wob=0);skull(m,TR(0,1.186,.004),.072)
    for s in(1,-1):          # and a pair of ram's horns, somebody else's
        m.tube([V3(s*(.062+.040*math.sin(u*4.6)),1.218+.050*math.cos(u*4.6)-.03*u,-.020+.050*u) for u in[i/16 for i in range(17)]],lambda u:.0200*(1-u)**.8*(1+.10*math.cos(u*60))+.0008,8,tone(0x6a5a4a,nz=.12),angle=50);ball(m,.0105,hexc(0xb878ff),M=TR(s*.0290,1.188,.054),seg=8,rows=5,ao=0)
        for k in range(3):m.tube(spline([(0,1.09-.035*k,-.01),(s*(.050-.006*k),1.085-.035*k,.004),(s*(.052-.008*k),1.060-.035*k,.034),(s*.020,1.050-.035*k,.046)],4),lambda u:.0065*(1-.4*u),6,bo,angle=60)
    wrap(m,-.09,.20,.0245,14,0x5a3a7a,.0050);m.lathe([(.016,-.40),(.024,-.41),(.018,-.44),(0,-.455)],9,bo,angle=45);return m.finish(reach=.05)
def w_staff_mend():
    m=Model('w_staff_mend');wh=grain(0xe8e0cc,0xffffff);st(m,0xe8e0cc,0xffffff,0x6ab87a,0xe8c860);C_=1.262
    for s in(1,-1):          # two shoots, grown into a heart
        m.tube(spline([(0,1.10,0),(s*.046,1.160,0),(s*.090,1.240,0),(s*.082,1.315,0),(s*.040,1.340,0),(s*.004,1.300,0)],6),lambda u:.0145*(1-.5*u),8,wh,angle=60)
        for (x,y,a,L) in((.078,1.20,-1.9,.050),(.094,1.27,-1.2,.056),(.070,1.335,-.5,.056),(.036,1.345,.2,.046)):leaf(m,TR(s*x,y,.004)@RZ(s*a),L,.0170,0x3a9a5a,0xa8f0a0,curl=.15,t=.002)
    ball(m,.034,GL(0x4ac878,0xf0fff0),M=TR(0,C_-.012,0)@Matrix.Diagonal((1,1.08,.9,1)),seg=14,rows=9,ao=.2);both(lambda M,s:(slab(m,[(-.0055,-.017),(.0055,-.017),(.0055,.017),(-.0055,.017)],.0285,.0325,hexc(0xffffff),M=M@TR(0,C_-.010,0),bevel=.001,ao=.1),slab(m,[(-.017,-.0055),(.017,-.0055),(.017,.0055),(-.017,.0055)],.0284,.0324,hexc(0xffffff),M=M@TR(0,C_-.010,0),bevel=.001,ao=.1)))
    for k,(y,a) in enumerate(((1.13,.4),(1.12,2.6),(1.135,4.5))):
        M=TR(.024*math.sin(a),y,.024*math.cos(a))@RY(a)@RX(1.0);[leaf(m,M@RY(TAU*j/5)@RX(.95),.021,.0080,0xf8a8c0,0xffffff,curl=.2,t=.0012) for j in range(5)];ball(m,.0062,hexc(0xffd850),M=M@TR(0,.004,0),seg=7,rows=5)
    m.tube([V3(.0235*math.sin(u*TAU*3.2),lerp(.62,1.0,u),.0235*math.cos(u*TAU*3.2)) for u in[i/44 for i in range(45)]],.0062,5,hexc(0xfff4e8),squash=2.0,angle=70);ribbon(m,[(.018,.62,.016),(.036,.57,.022),(.026,.51,.018)],.011,0xfff4e8);bands(m,(.45,1.06),.0245,.013,met(0xe8c860));return m.finish(reach=.05)
def w_staff_dream():
    m=Model('w_staff_dream');st(m,0x3a2f78,0x6a58b8,0xf0a8c8,0xe8d48a);gd=lambda co,n,t:lerp(srgb(0xf0d070),srgb(0xfffbe0),sstep(1.15,1.42,co.y));O=crv([(.024,1.110),(.100,1.160),(.140,1.250),(.124,1.350),(.052,1.425),(.096,1.340),(.100,1.250),(.066,1.175),(.0,1.150),(-.014,1.125)],4,True);edged(m,O,.0110,.006,gd,hexc(0xffffff),M=TR(-.030,0,0));m.lathe([(.021,1.06),(.031,1.07),(.028,1.095),(.036,1.120),(.020,1.150)],10,met(0xe8d48a),angle=30)
    for (x,y,L,k) in((.022,1.425,.115,0),(-.002,1.38,.0,1),(.034,1.345,.090,2),(.056,1.30,.085,3)):
        if L:m.tube([V3(x,y,0),V3(x,y-L,0)],.0012,3,hexc(0xfff4c0));(edged(m,star(5,.0265,.45),.0065,.0045,hexc(0xffd86a),hexc(0xfffbe0),M=TR(x,y-L-.020,0)) if k==0 else ball(m,.0150,GL(0x8a6ae0,0xf0e8ff) if k==2 else GL(0xe87ab0,0xfff0f8),M=TR(x,y-L-.012,0),seg=11,rows=7))
    for i,(x,y,r) in enumerate(((-.050,1.30,.013),(-.062,1.20,.010),(.0,1.47,.012),(.130,1.40,.010))):edged(m,star(4,r,.38),.003,.002,hexc(0xfff0a8),hexc(0xffffff),M=TR(x,y,0),ao=0)
    for i in range(3):both(lambda M,s,i=i:edged(m,star(5,.0125,.45),.002,.0015,hexc(0xffe07a),hexc(0xffffff),M=M@TR(0,.42+.22*i,.0205),ao=.1))
    bands(m,(1.03,),.0245,.012,met(0xe8d48a));return m.finish(reach=.05)
def w_staff_sky():          # a weathercock, and some weather
    m=Model('w_staff_sky');st(m,0xe8eef4,0xffffff,0x4a8ac8,0xe8b850,y1=1.20);gd=met(0xe8b850);m.lathe([(.021,1.08),(.030,1.09),(.026,1.11),(.012,1.20),(.010,1.255),(0,1.26)],10,gd,angle=35)
    for a,l in((0,'E'),(math.pi/2,'N'),(math.pi,'W'),(math.pi*1.5,'S')):rod(m,(0,1.165,0),(.090*math.cos(a),1.165,.090*math.sin(a)),.0045,gd,6);ball(m,.0105,hexc(0xc8342c if l=='N' else 0xffffff),M=TR(.092*math.cos(a),1.165,.092*math.sin(a)),seg=8,rows=5)
    C_=crv([(-.012,1.262),(.012,1.262),(.046,1.300),(.052,1.345),(.040,1.372),(.034,1.350),(.004,1.330),(-.034,1.345),(-.074,1.400),(-.092,1.385),(-.086,1.330),(-.056,1.290)],3,True);slab(m,C_,-.0065,.0065,gd,bevel=.0025)          # cockerel
    slab(m,crv([(.030,1.372),(.034,1.394),(.042,1.380),(.050,1.392),(.054,1.370),(.060,1.366)],2),-.005,.005,hexc(0xc8342c),bevel=.001);edged(m,[(.052,1.358),(.072,1.350),(.053,1.343)],.004,.002,hexc(0xffa030),hexc(0xffc870));both(lambda M,s:(stud(m,M@Fz(1.357,.0062,s*.042),.0036,zone=None,paint=hexc(0x1c1620)),m.tube(spline([(s*-.030,1.318,.0068),(s*-.004,1.300,.0068),(s*.022,1.318,.0068)],3),.0030,5,hexc(0x8a5a1c),M=M,ao=.1)))
    for (x,y,z,q) in((.030,1.125,.030,.026),(.056,1.120,.020,.021),(.008,1.118,.038,.021),(-.030,1.122,-.030,.024),(-.054,1.116,-.020,.018),(-.006,1.115,-.036,.019)):ball(m,q,tone(0xf4f8ff,1.09,1.15,.82,1.02,.0),M=TR(x,y,z),seg=11,rows=7)
    for (x,z,L) in((.034,.034,.030),(.054,.022,.040),(.014,.040,.036)):leaf(m,TR(x,1.080,z)@RX(math.pi),.022,.0055,0x4a9ae0,0xb8e4ff,curl=0,t=.004)
    bands(m,(.45,.75,1.02),.0245,.012,gd);return m.finish(reach=.05)
def w_staff_shire():          # he used to have a job in a field
    m=Model('w_staff_shire');st(m,0xa8743c,0xd8a860,0x3f7ab8,None,butt=False);C_=1.250;M=TR(0,C_,0);R=[]
    for i in range(13):th=math.pi*i/12;R.append([V3((.088*math.sin(th)*(1+.075*math.cos(8*a)*math.sin(th)))*math.sin(a),-.070*math.cos(th)-(.010*math.exp(-(math.sin(th)/.3)**2) if i>6 else 0),(.088*math.sin(th)*(1+.075*math.cos(8*a)*math.sin(th)))*math.cos(a)) for a in[TAU*j/32 for j in range(32)]])
    m.loft(R,lambda co,n,t:lerp(srgb(0xc85a14),srgb(0xff9a30),.5+.5*math.cos(8*math.atan2(co.x,co.z)))*lerp(.85,1.08,sstep(-.6,.8,n.y)),M=M,caps=False,angle=60)
    gw=hexc(0xffe880)
    def onp(x,y): z=math.sqrt(max(0,1-(y/.070)**2))*.0905; return math.sqrt(max(.0001,z*z-x*x))
    for P in([(-.044,.020),(-.016,.020),(-.030,.042)],[(.016,.020),(.044,.020),(.030,.042)],[(-.008,-.002),(.008,-.002),(0,.012)],[(-.048,-.016),(-.030,-.018),(-.022,-.010),(-.010,-.020),(.0,-.012),(.010,-.020),(.022,-.010),(.030,-.018),(.048,-.016),(.028,-.038),(0,-.044),(-.028,-.038)]):m.loft([[V3(x,y,onp(x,y)+d) for x,y in P] for d in(-.004,.0025)],gw,M=M,angle=20,ao=0)
    st_=lambda co,n,t:srgb(0xe8c060)*(1+.16*math.sin(math.atan2(co.x,co.z)*30+co.y*60))          # straw hat
    m.lathe([(.040,1.300),(.120,1.300),(.132,1.292),(.126,1.306),(.070,1.318),(.060,1.360),(.040,1.392),(.0,1.400)],20,st_,deform=lambda v,a:v+V3(0,.010*math.sin(a*2+.6)*sstep(.06,.12,math.hypot(v.x,v.z)),0),angle=45);m.lathe([(.0690,1.318),(.0725,1.324),(.0680,1.342),(.0640,1.343)],20,hexc(0xb83a2a),angle=30)
    for k in range(12):a=TAU*k/12;m.tube([V3(.022*math.sin(a),1.185,.022*math.cos(a)),V3(.046*math.sin(a+.1),1.160,.046*math.cos(a+.1)),V3(.052*math.sin(a+.2),1.115-.02*(k%2),.052*math.cos(a+.2))],.0038,4,hexc((0xf0cc58,0xd8a838,0xffe48a)[k%3]),angle=40,ao=.6)
    bl_=hexc(0x2a2a3a);M2=TR(.076,1.345,-.010)          # his friend
    m.loft([[M2@V3(x,y+q.x*r,q.z*r*.9) for q in ringpts(0,1,1,9)] for x,y,r in((-.046,-.010,.002),(-.030,-.004,.010),(-.008,.0,.0165),(.012,.010,.014),(.022,.022,.0115),(.032,.026,.0085),(.036,.026,.002))],bl_,angle=60);m.lathe([(.0048,0),(.0002,.018)],5,hexc(0xffa030),M=M2@TR(.034,.025,0)@RZ(-math.pi/2-.1),angle=30);[ball(m,.0022,hexc(0xffffff),M=M2@TR(.0275,.029,s*.0085),seg=6,rows=4,ao=0) for s in(1,-1)]
    ribbon(m,[(.0,1.10,.026),(.030,1.05,.034),(.020,.98,.030)],.015,0xb83a2a);ball(m,.026,grain(0xa8743c,0xd8a860),M=TR(0,-.41,0));return m.finish(reach=.05)
def w_staff_machine():
    m=Model('w_staff_machine');st(m,0x4a5058,0x6a727a,None,0xb87a30,wob=0);C_=1.262;br=met(0xc88a38)
    m.lathe([(.090,-.020),(.098,-.014),(.098,.014),(.090,.020),(.082,.018),(.080,.010),(0,.010)],28,br,M=TR(0,C_,0)@RX(math.pi/2),angle=30);m.lathe([(.082,.018),(.080,.010),(0,.0105)],28,br,M=TR(0,C_,0)@RX(-math.pi/2),angle=30)
    both(lambda M,s:(m.lathe([(.079,.0112),(0,.0114)],28,hexc(0xf8f0da),M=M@Fz(C_,.0),ao=.15),[m.box((.0042 if k%3 else .0070,.012 if k%3 else .018,.002),hexc(0x2a2430),bevel=0,M=M@TR(.066*math.sin(TAU*k/12),C_+.066*math.cos(TAU*k/12),.0122)@RZ(-TAU*k/12),ao=0) for k in range(12)],slab(m,[(-.0045,-.010),(.0045,-.010),(.002,.036),(-.002,.036)],.0125,.0145,hexc(0x2a2430),M=M@TR(0,C_,0)@RZ(1.0),bevel=0,ao=0),slab(m,[(-.0035,-.012),(.0035,-.012),(.0012,.056),(-.0012,.056)],.0145,.0162,hexc(0xb83a24),M=M@TR(0,C_,0)@RZ(-.75),bevel=0,ao=0),stud(m,M@Fz(C_,.0155),.0068,zone=None,paint=br)))
    for (x,y,r,n_,c,z) in((.104,1.330,.034,9,0x8a9096,0),(.128,1.278,.024,8,0xc88a38,.002),(-.102,1.200,.030,9,0x8a9096,0)):gear(m,TR(x,y,z),r,n_,.0065,met(c))
    m.lathe([(.022,1.06),(.034,1.07),(.034,1.10),(.026,1.12),(.030,1.150),(.022,1.17)],8,met(0x5a5f66),angle=22);0;m.lathe([(.016,0),(.020,.010),(.010,.026),(.0002,.050)],8,br,M=TR(0,C_+.092,0),angle=30)
    m.tube([V3(0,y,0) for y in[lerp(-.092,.202,i/40) for i in range(41)]],lambda u:.0212+.0022*math.cos(u*TAU*19),12,tone(0x7a3a2a,nz=.1),angle=40);bands(m,(-.102,.212,.5,.8),.0240,.014,met(0xb87a30));return m.finish(reach=.05)
def w_staff_isles():
    m=Model('w_staff_isles');st(m,0xa8906a,0xd8c49a,None,None,wob=.007,butt=False);sh=lambda co,n,t:lerp(srgb(0xe89a78),srgb(0xfff4e4),.5+.5*math.sin(co.y*120+co.x*60));R=[]          # a conch
    for i in range(70):u=i/69;a=u*TAU*3.6;q=.004+.050*u**1.5;r=.006+.040*u**1.35;y=1.420-.215*u**.9;R.append((V3(q*math.sin(a),y,q*math.cos(a)),r))
    m.loft([[p+V3(r*math.sin(b)*math.sin(i/69*TAU*3.6),r*math.cos(b)*1.05,r*math.sin(b)*math.cos(i/69*TAU*3.6)) for b in[TAU*j/9 for j in range(9)]] for i,(p,r) in enumerate(R)],sh,angle=60);p,r=R[-1]
    M=TR(0,1.205,0);m.loft([[V3(.052+.030*u+.0*b,1.20+(.085*math.cos(b))*(.7+.4*u)-.010,.012+(.034*math.sin(b))*(.6+.6*u)) for b in[TAU*j/14 for j in range(14)]] for u in(0,.5,1.0)],lambda co,n,t:hexc(0xf8a8a0)(co,n,t),angle=60,caps=False);m.loft([[V3(.052+.030*u-.004,1.20+(.078*math.cos(b))*(.7+.4*u)-.010,.012+(.027*math.sin(b))*(.6+.6*u)) for b in[TAU*j/14 for j in range(14)]] for u in(1.05,.5,.1)],hexc(0xe87a80),angle=60)
    for k in range(6):u=.55+.08*k;a=u*TAU*3.6;q=.004+.050*u**1.5+.006+.040*u**1.35;m.lathe([(.010,-.004),(.0002,.024)],6,sh,M=TR(q*math.sin(a)*.92,1.420-.215*u**.9+.012,q*math.cos(a)*.92)@RY(a)@RX(.95),angle=40)
    def coral(p,d,L,w,k,c):
        q=p+d*L;m.tube([p,p+d*L*.5+V3(0,.004,0),q],lambda u:w*(1-.35*u),6,hexc(c),angle=60)
        if k:
            for s in(1,-1):coral(q,(d+d.cross(V3(0,0,1))*.62*s+V3(0,.1,.12*s)).normalized(),L*.72,w*.72,k-1,c)
        else:ball(m,w*.95,hexc(0xffb0a0),M=TR(*q),seg=7,rows=5)
    coral(V3(-.012,1.095,.006),V3(-.55,.8,.1).normalized(),.048,.0092,2,0xe8504a);coral(V3(.008,1.075,-.008),V3(.65,.7,-.2).normalized(),.036,.0080,1,0xe8504a)
    wrap(m,1.055,1.120,.0225,6,0x3a8a96,.0052);wrap(m,-.09,.20,.0212,15,0x3a8a96,.0046);[ball(m,.0088,GL(0xd8d0e8,0xffffff),M=TR(.026*math.sin(a),1.045,.026*math.cos(a)),seg=8,rows=5) for a in(0,1.05,2.1,3.14,4.2,5.25)]
    for k,L in enumerate((.09,.12,.10)):m.tube(spline([(.012*k-.012,1.04,.022),(.018*k-.020,1.0,.030),(.016*k-.016,1.04-L,.026)],3),.0020,4,hexc(0xe8dcb8));edged(m,poly(7,.012),.003,.002,hexc((0xf4ecd8,0xf8b8a8,0xb8e8e0)[k]),hexc(0xffffff),M=TR(.016*k-.016,1.03-L,.026))
    ball(m,.0265,grain(0xa8906a,0xd8c49a),M=TR(0,-.41,0));return m.finish(reach=.05)
def w_staff_under():
    m=Model('w_staff_under');st(m,0x4a4050,0x7a6c84,None,None,wob=.008,butt=False,top=.026)
    def cap(x,y,z,q,h,a,b,tilt=0,tw=0):
        A,B=srgb(a),srgb(b);M=TR(x,y,z)@RY(tw)@RZ(tilt);m.lathe([(.30*q,-h),(.24*q,-.4*h),(.26*q,0)],9,hexc(0xf0e6d8),M=M,angle=60);m.lathe([(.22*q,-.02*q),(.98*q,-.16*q),(1.0*q,-.06*q),(.94*q,.22*q),(.70*q,.52*q),(.34*q,.70*q),(0,.75*q)],16,lambda co,n,t:lerp(A,B,sstep(-.2,.95,n.y)) if n.y>-.35 else B*.9,M=M,angle=55,ao=.5)
        for i in range(6):an=i*2.4;u=.30+.55*((i*37%10)/10);v=V3(u*q*math.sin(an),q*(.75-.62*u**2.2),u*q*math.cos(an));m.lathe([(.085*q,-.004),(.07*q,.018*q),(0,.03*q)],7,hexc(0xffffff),M=M@TR(*v),ao=0)
    cap(0,1.330,0,.080,.200,0x18a088,0x78ffe0);cap(.070,1.235,.022,.052,.120,0x3a6ad8,0xa0d8ff,-.30);cap(-.062,1.262,-.012,.046,.130,0x7a4ad8,0xd8b0ff,.28);cap(-.034,1.180,.040,.034,.07,0x18a088,0x78ffe0,.2);cap(.036,1.160,-.036,.030,.06,0x7a4ad8,0xd8b0ff,-.2)
    for k in range(6):a=TAU*k/6;m.tube(spline([(.022*math.sin(a),.98,.022*math.cos(a)),(.030*math.sin(a+.3),1.05,.030*math.cos(a+.3)),(.044*math.sin(a+.5),1.10,.044*math.cos(a+.5)),(.030*math.sin(a+.8),1.155,.030*math.cos(a+.8))],4),lambda u:.0085*(1-.5*u),6,grain(0x4a4050,0x7a6c84),angle=60)
    r=random.Random(4);[m.lathe([(.0035,0),(.003,.010),(.010,.011),(.009,.015),(.004,.019),(0,.020)],8,lambda co,n,t,y=y:srgb(0x78ffe0) if co.y>y+.009 else srgb(0xf0e6d8),M=TR(.021*math.sin(a),y,.021*math.cos(a))@RY(a)@RX(.0),angle=40,ao=.3) for y,a in((.42,.4),(.47,.9),(.68,3.0),(.73,2.4),(.92,.2))]
    wrap(m,-.09,.20,.0212,15,0x5a4a8a,.0046);ball(m,.027,grain(0x4a4050,0x7a6c84),M=TR(0,-.41,0));return m.finish(reach=.05)
def w_staff_river():          # the carp who climbed the waterfall
    m=Model('w_staff_river');st(m,0x241c22,0x4a3a42,0x2f9a70,0xd9a441);gd=met(0xd9a441);C_=V3(0,1.29,0);P=[];n=16
    for i in range(n+1):u=i/n;a=lerp(-1.9,1.75,u);P.append(V3(.070*math.sin(a)*1.0,1.275+.082*math.cos(a)*1.0,.010*math.sin(u*6)))
    rad=[.004,.010,.015,.0195,.0235,.0265,.029,.0305,.031,.0305,.0295,.0285,.0270,.0245,.0200,.0125,.002];R=[]
    for i,p in enumerate(P):
        t=(P[min(n,i+1)]-P[max(0,i-1)]).normalized();up=V3(-t.y,t.x,0)*-1;R.append([p+up*rad[i]*1.12*math.cos(b)+V3(0,0,rad[i]*.82*math.sin(b)) for b in[TAU*j/12 for j in range(12)]])
    def koi(co,nn,t):return srgb(0xe8482a)*(1.0 if nn.y>-.2 else .9) if noise(co,17)>-.02 else srgb(0xfff8ee)
    m.loft(R,koi,angle=60);T_=P[0]
    for a,L in((2.55,.075),(1.75,.070)):leaf(m,TR(*T_)@RZ(a),L,.020,0xe8482a,0xffc0a0,curl=.05,t=.002)
    for s in(1,-1):leaf(m,TR(P[10].x,P[10].y-.018,s*.020)@RZ(math.pi-.4)@RX(s*-.6),.045,.0165,0xe8482a,0xffc0a0,curl=.1,t=.0015);h=P[14];ball(m,.0062,hexc(0x1c1620),M=TR(h.x+.004,h.y+.006,s*.0175),seg=8,rows=5);m.tube(spline([(P[15].x,P[15].y-.004,s*.008),(P[15].x+.018,P[15].y-.018,s*.018),(P[15].x+.012,P[15].y-.036,s*.022)],3),lambda u:.0024*(1-.6*u),4,hexc(0xffc0a0))
    leaf(m,TR(P[8].x,P[8].y+.026,0)@RZ(.9),.050,.0125,0xe8482a,0xffc0a0,curl=0,t=.003)
    for k in range(7):          # water, under him
        a=TAU*k/7;m.tube(spline([(.016*math.sin(a),1.10,.016*math.cos(a)),(.050*math.sin(a),1.135,.050*math.cos(a)),(.074*math.sin(a),1.175,.074*math.cos(a)),(.090*math.sin(a),1.168,.090*math.cos(a)),(.084*math.sin(a),1.150,.084*math.cos(a))],4),lambda u:.0135*(1-.70*u),7,lambda co,n,t:lerp(srgb(0x2a70b8),srgb(0xe8f8ff),sstep(1.11,1.18,co.y)),angle=60)
    m.tube([V3(0,1.10,0),V3(.004,1.18,0),V3(-.003,1.26,0),V3(.0,1.335,0)],lambda u:.0145-.006*u,8,lambda co,n,t:lerp(srgb(0x2a70b8),srgb(0xe8f8ff),sstep(1.10,1.30,co.y)),angle=60,ao=.2)
    for (x,y,z) in((.10,1.22,.03),(-.095,1.23,-.02),(.02,1.215,.085),(-.05,1.21,.06)):ball(m,.0068,hexc(0xe8f8ff),M=TR(x,y,z),seg=7,rows=5,ao=0)
    m.lathe([(.021,1.05),(.032,1.06),(.028,1.085),(.034,1.105),(.0,1.12)],10,gd,angle=30);bands(m,(.45,.75,1.0),.0245,.014,gd);both(lambda M,s:gem(m,M@Fz(1.068,.0290),.0088,0x2f9a70,0xb0f4d0));return m.finish(reach=.05)
def w_staff_sands():
    m=Model('w_staff_sands');st(m,0x2a2430,0x4a4054,0x12868e,0xe0a838);gd=met(0xe0a838);P=spline([(.0,1.02,.026),(.030,1.05,.0),(.0,1.08,-.028),(-.030,1.11,0),(.0,1.14,.030),(.030,1.17,.006),(.012,1.20,-.022),(-.006,1.24,-.016),(0,1.30,-.004),(.0,1.345,.012),(.0,1.352,.050)],6);n=len(P)          # a cobra
    def sn(co,nn,t):k=t%10;return (srgb(0x12868e) if (int(co.y*110)+k)%3==0 else srgb(0xe0a838))*lerp(.82,1.12,sstep(-.6,.8,nn.y*.5+nn.z*.5))
    m.tube(P,lambda u:.0135*(1-.0*u)*(.55+.45*sstep(0,.2,u)) if u<.62 else .0150,10,sn,angle=60)
    O=[(1.185,.016),(1.22,.040),(1.26,.066),(1.295,.072),(1.325,.052),(1.348,.026)]
    m.loft([[V3(-w,y,-.012+.016),V3(-w*.5,y,-.012+.002),V3(0,y,-.012-.008),V3(w*.5,y,-.012+.002),V3(w,y,-.012+.016),V3(w*.5,y,-.012+.012),V3(0,y,-.012+.010),V3(-w*.5,y,-.012+.012)] for y,w in O],lambda co,nn,t:srgb(0xe0a838)*(1.1 if (int(co.y*85)%2) else .82) if nn.z<.2 else (srgb(0x12868e) if int((co.y-1.18)*62)%2 else srgb(0xf4e4b0)),angle=50)
    m.loft([[V3(q.x*a,1.352+q.z*b+dy,z) for q in ringpts(0,1,1,12,2.4)] for z,a,b,dy in((-.004,.016,.012,0),(.014,.026,.017,.003),(.036,.0245,.015,.002),(.056,.016,.010,-.002),(.064,.004,.003,-.003))],gd,angle=50)
    for s in(1,-1):gem(m,TR(s*.0195,1.362,.040)@RZ(-s*.9)@RX(.5),.0068,0xa8231c,0xff8a70,.8);m.lathe([(.0032,0),(.0002,-.018)],5,hexc(0xffffff),M=TR(s*.0085,1.345,.054),angle=30);m.tube(spline([(0,1.345,.060),(s*.003,1.340,.080),(s*.010,1.336,.092)],3),.0018,4,hexc(0xc8281c))
    m.lathe([(.022,.985),(.030,.992),(.028,1.012),(.022,1.02)],12,gd,angle=30);bands(m,(.45,.72),.0245,.016,gd);bands(m,(.425,.695),.0235,.010,hexc(0x12868e));m.lathe([(.0195,1.14),(.026,1.15),(.022,1.17),(0,1.175)],10,gd,angle=35);return m.finish(reach=.05)
