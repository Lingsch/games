from w_hammer import *
def ss(m,a,b,g=None,mt=None,y1=1.16,r=.0165,butt=True,wob=.0014,seg=9):
    pole(m,-.505,y1,lambda v:r-.0014*v,a,b,wob=wob,n=14,seg=seg)
    if g:grip(m,-.115,.135,r-.0002,10,paint=srgb(g),sw=.0012,deep=.0024,sub=4,seg=12)
    if g and mt:bands(m,(-.121,.141),r+.0030,.010,met(mt),12)
    if butt and mt:m.lathe([(.0165,-.475),(.0215,-.482),(.0215,-.500),(.0175,-.506),(.0155,-.525),(.0015,-.560)],10,met(mt),angle=35)
def sock(m,mt,y0=1.085,y1=1.23,r=.0205): m.lathe([(.0165,y0),(r,y0+.005),(r,y0+.015),(r-.002,y0+.020),(r-.001,y0+.065),(r+.004,y0+.080),(r+.004,y0+.093),(r-.004,y0+.105),(.0125,y1-.005),(.004,y1+.030)],12,met(mt),angle=35)
def w_spear_rusty():
    m=Model('w_spear_rusty');ss(m,0x5a4632,0x7a6048,wob=.005);P=[(0,1.46),(.012,1.415),(.028,1.38),(.022,1.355),(.038,1.32),(.036,1.27),(.018,1.215),(.012,1.17),(-.012,1.17),(-.020,1.22),(-.034,1.28),(-.034,1.35),(-.018,1.40)];ru=lambda co,n,t:lerp(srgb(0x8a7a6c),srgb(0x9c4f22),sstep(-.1,.3,noise(co,28)))
    edged(m,P,.0085,.009,ru,lambda co,n,t:srgb(0xa89a8e) if noise(co,34)<.1 else srgb(0xa86030),M=TR(0,1.17,0)@RZ(-.06)@TR(0,-1.17,0));wrap(m,1.10,1.185,.0185,8,0xb09a78,.0050);wrap(m,-.12,.13,.0172,14,0x8a7a5c,.0044);ribbon(m,[(.012,1.105,.010),(.034,1.06,.016),(.022,1.00,.012),(.038,.95,.014)],.009,0xb0a080);return m.finish(reach=.04)
def w_spear_steel():
    m=Model('w_spear_steel');ss(m,0x5a3a26,0x8a6040,0x274a86,0xb9c4ce);sock(m,0xa8b4be);bl(m,1.185,1.520,lambda u:(.016+.030*sstep(0,.22,u)) if u<.22 else .046*(1-((u-.22)/.78)**1.25)+.0002,T(.0120,.0080,.72),0xdfe8f0,full=None,edge=.46)
    for s in(1,-1):edged(m,[(s*.012,1.150),(s*.040,1.148),(s*.074,1.182),(s*.080,1.215),(s*.056,1.190),(s*.030,1.182),(s*.012,1.184)],.0080,.0045,met(0xc0ccd6),hexc(0xffffff))
    both(lambda M,s:slab(m,poly(4,.0125),.018,.0250,met(0x2f62b0),M=M@TR(0,1.166,0),bevel=.0014));ribbon(m,[(.012,1.080,.012),(.036,1.030,.020),(.020,.960,.014),(.040,.90,.020)],lambda u:.014*(1-.3*u),0x2f62b0);return m.finish(reach=.04)
def w_spear_silver():
    m=Model('w_spear_silver');ss(m,0x4a5468,0x7a86a0,0xe8e6ee,0xd8dee8);sock(m,0xc0ccde);bl(m,1.20,1.54,lambda u:.022*math.sin(math.pi*min(1,.12+u*.95))**.8+.0002,T(.0090,.0060,.75),0xf4f7fb,full=None,edge=.5)
    E=crv([(0,1.150),(.050,1.160),(.090,1.200),(.104,1.262),(.090,1.320),(.080,1.262),(.056,1.215),(.018,1.190),(0,1.190)],4);head(m,symm(E),set(range(6,16))|set(range(len(symm(E))-14,len(symm(E))-4)),.0085,met(0xe6ecf4),hexc(0xffffff),wide=.008);both(lambda M,s:gem(m,M@Fz(1.170,.0165),.0125,0x3f62b8,0xcfe2ff))
    for y in(.40,.70,1.0):bands(m,(y,),.0178,.012,met(0xd8dee8),12);chain(m,[(.06,1.170,.006),(.052,1.130,.008),(.050,1.095,.008)],r=.0055,h=0xd8dee8);gem(m,TR(.050,1.078,.008)@RX(math.pi/2),.0095,0x3f62b8,0xcfe2ff,1.0);return m.finish(reach=.04)
def w_spear_bark():
    m=Model('w_spear_bark');ss(m,0x5a3a20,0x8a6038,wob=.006,butt=False);A,B=srgb(0x6a4426),srgb(0xb0824c);P=symm([(0,1.52),(.018,1.44),(.034,1.35),(.036,1.27),(.020,1.19),(.013,1.14)]);edged(m,P,.0125,.010,lambda co,n,t:lerp(A,B,.5+.5*math.sin(co.x*300+3*noise(V3(co.x*3,co.y*.6,0),11))),hexc(0xf0c878))
    for s in(1,-1):leaf(m,TR(0,1.155,0)@RZ(-s*1.0)@RX(.1),.105,.026,0x3a7f3c,0x8fd060,curl=.1,t=.004);leaf(m,TR(0,1.150,s*.010)@RX(s*.8)@RZ(.2),.085,.022,0x3a7f3c,0x8fd060,curl=.1,t=.003)
    m.tube([V3(.0185*math.sin(u*TAU*3.2),lerp(.52,1.14,u),.0185*math.cos(u*TAU*3.2)) for u in[i/46 for i in range(47)]],lambda u:.0052*(1-.3*u),6,hexc(0x4f9a4a),angle=70)
    for (u,L) in((.60,.050),(.76,.056),(.93,.050)):a=(u-.52)/.62*TAU*3.2;leaf(m,TR(.0185*math.sin(a),u,.0185*math.cos(a))@RY(a)@RX(1.0),L,.0150,0x3f8a3f,0x9ada6a,t=.002)
    wrap(m,-.12,.13,.0172,14,0x5f9a48,.0040);m.lathe([(.0165,-.47),(.021,-.485),(.014,-.52),(.001,-.57)],8,grain(0x7a5230,0xb98a54),angle=45);return m.finish(reach=.04)
def w_spear_kiln():
    m=Model('w_spear_kiln');ss(m,0x4a2a20,0x6a4434,0x7a2f1c,0x5c5a6a);sock(m,0x5c5a6a,r=.0225);P=symm([(0,1.53),(.030,1.42),(.050,1.30),(.050,1.235),(.018,1.195),(.016,1.17)]);edged(m,P,.0135,.012,tone(0x4c4a5c,1.18,1.5,.85,1.2,.1),hexc(0xb8b4c4))
    both(lambda M,s:(slab(m,symm([(0,1.44),(.0150,1.38),(.0190,1.29),(.0120,1.24),(0,1.235)]),.0125,.0155,met(0x35333f),M=M,bevel=.0012),slab(m,symm([(0,1.425),(.0095,1.375),(.0125,1.295),(.0075,1.252),(0,1.250)]),.0150,.0166,two(0xffe08a,0xff5a14,1.26,1.42),M=M,bevel=0,ao=.1)))
    for s in(1,-1):slab(m,[(s*.014,1.150),(s*.050,1.140),(s*.064,1.160),(s*.050,1.180),(s*.014,1.182)],-.0120,.0120,met(0x5c5a6a),bevel=.003);both(lambda M,q,s=s:stud(m,M@Fz(1.161,.012,s*.046),.0065,zone=None,paint=hexc(0xff8a2a)))
    bands(m,(.42,.78),.0190,.018,met(0x5c5a6a),8);return m.finish(reach=.04)
def w_spear_lamp():
    m=Model('w_spear_lamp');ss(m,0x7a3a24,0xa8603c,0xb8462a,0xd9a441);m.lathe([(.0165,1.08),(.024,1.086),(.036,1.105),(.034,1.115),(0,1.115)],8,met(0xd9a441),angle=25);m.lathe([(0,1.198),(.034,1.198),(.038,1.206),(.022,1.224),(.014,1.24),(0,1.245)],8,met(0xd9a441),angle=25)
    for k in range(4):a=TAU*(k+.5)/4;rod(m,(.029*math.sin(a),1.112,.029*math.cos(a)),(.029*math.sin(a),1.202,.029*math.cos(a)),.0040,met(0xe8b860),6)
    flame(m,TR(0,1.114,0),.0190,.078,(0xfff6c0,0xffc040,0xf07a20));bl(m,1.235,1.530,lambda u:(.012+.026*sstep(0,.25,u)) if u<.25 else .038*(1-((u-.25)/.75)**1.35)+.0002,T(.0100,.0070,.72),0xf7e9c4,full=None,edge=.5,edge_b=1.12);both(lambda M,s:gem(m,M@Fz(1.310,.0085),.0105,0xf09020,0xfff4b0,.5));bands(m,(.40,.72,1.02),.0180,.011,met(0xd9a441),12);return m.finish(reach=.04)
def w_spear_frost():          # one long twisted tooth
    m=Model('w_spear_frost');ss(m,0x7a6a5a,0xa89884,None,None,y1=.92,wob=.003);A,B=srgb(0xe0cfa4),srgb(0xfffaf0);R=[];n=46
    for i in range(n+1):u=i/n;y=lerp(.86,1.56,u);r=.0225*(1-u)**.8+.0004;R.append([V3(r*math.cos(a)*(1+.16*math.cos(2*(a-u*26))),y,r*math.sin(a)*(1+.16*math.cos(2*(a-u*26)))) for a in[TAU*j/10 for j in range(10)]])
    m.loft(R,lambda co,nn,t:lerp(A,B,sstep(.95,1.4,co.y)*.6+.4*(.5+.5*math.cos(2*(math.atan2(co.z,co.x)-(co.y-.86)/.70*26)))),angle=50);fur(m,.905,.020,.070,(0xe8eef2,0xb8c4cc,0x8a98a4),12,3,out=.45);wrap(m,.915,.965,.0225,4,0x5a7a9a,.0058);wrap(m,-.12,.13,.0172,14,0x5a7a9a,.0044);wrap(m,.50,.54,.0168,3,0x5a7a9a,.0044)
    for k,(y,L) in enumerate(((.62,.0),(.0,.0))):pass
    m.loft([[V3(r*math.cos(a),y,r*math.sin(a)) for a in[TAU*j/9 for j in range(9)]] for y,r in((-.56,.001),(-.53,.014),(-.50,.020),(-.47,.0165))],tone(0xe8dcc0,-.56,-.46),angle=50)
    for i in range(5):both(lambda M,s,i=i:m.tube([V3(-.010,.60+.035*i,.0135),V3(.010,.612+.035*i,.0135)],.0022,4,hexc(0x3a6a9a),M=M,ao=.1))
    return m.finish(reach=.04)
def w_spear_storm():          # a harpoon, and all the rope
    m=Model('w_spear_storm');ss(m,0x4a5a6a,0x6a7e90,None,0x8a98a0,y1=.98,wob=.002);m.lathe([(.0165,.92),(.022,.926),(.022,.95),(.014,.985),(.0085,1.02),(.0080,1.36),(0,1.36)],10,met(0x9aaab2),angle=40);P=[(0,1.54),(.022,1.44),(.052,1.345),(.044,1.340),(.018,1.375),(.0095,1.350),(-.0095,1.350),(-.018,1.375),(-.044,1.340),(-.052,1.345),(-.022,1.44)];edged(m,P,.0085,.006,tone(0xb0c0c8,1.34,1.54,.86,1.1),hexc(0xffffff));torus(m,.0145,.0040,met(0x9aaab2),M=TR(.018,1.06,0)@RX(math.pi/2),seg=12)
    ro=0xe0d2a8;m.tube(spline([(.018,1.045,.004),(.034,.98,.018),(.026,.88,.024),(.030,.78,.020),(.018,.70,.016)],5),.0052,7,hexc(ro),angle=70);wrap(m,.56,.72,.0205,14,ro,.0062)
    for k in range(4):m.tube(spline([(.012,.565,.016),(.040+.010*k,.50-.01*k,.026-.010*k),(.052+.008*k,.40-.022*k,.018-.012*k),(.026,.33-.030*k,.020-.012*k),(-.004,.40-.02*k,.024-.010*k),(.004,.555,.018)],4),.0052,6,hexc(ro),angle=70,ao=.7)
    wrap(m,-.12,.13,.0172,14,0x3a6a8a,.0046);ball(m,.034,lambda co,n,t:srgb(0xd8402c) if co.y>.232 else srgb(0xf4f0e4),M=TR(-.030,.235,.010),seg=12,rows=8);return m.finish(reach=.04)
def w_spear_plains():          # a rider's lance
    m=Model('w_spear_plains');ss(m,0x8a3a24,0xc06a40,0x3a2c26,0xc89038);sock(m,0xc89038);bl(m,1.195,1.515,lambda u:(.012+.018*sstep(0,.3,u)) if u<.3 else .030*(1-((u-.3)/.7)**1.5)+.0002,T(.0110,.0075,.72),0xdce4ea,full=None,edge=.48)
    P=[]          # swallow-tailed pennant
    c1,c2=srgb(0xc8281c),srgb(0xf0c040);R=[]
    for i in range(13):u=i/12;x=.016+.30*u;z=.022*math.sin(u*7.5)*u**.6;h=.074*(1-.28*u);mid=1.04-.030*u;R.append([V3(x,mid+h,z),V3(x,mid+h*.30,z+.0012),V3(x,mid-h*.30,z+.0012),V3(x,mid-h,z),V3(x,mid-h*.30,z-.0012),V3(x,mid+h*.30,z-.0012)])
    m.loft(R,lambda co,n,t:c2 if t%6 in(1,4) else c1,angle=60,ao=.4)
    for s in(1,-1):m.loft([[V3(.316+x,1.010+s*(q)+d,z) for x,d in((0,.030),(0,-.022))]+[V3(.316+x,1.010+s*(q)+d,z-.0014) for x,d in((0,-.022),(0,.030))] for x,q,z in((0,.030,.021),(.05,.036,.010),(.10,.050,-.012))],lambda co,n,t:c1,angle=60,ao=.4)
    for y in(.96,1.105):wrap(m,y-.006,y+.006,.0170,2,0xf0c040,.0040)
    fur(m,1.095,.018,.120,(0x2a1c18,0x4a3428,0x3a2820),12,2,out=.28);bands(m,(.40,.76),.0178,.011,met(0xc89038),12);tassel(m,(.0,-.565,0),.07,0xc8281c,cap=0xc89038);return m.finish(reach=.04)
def w_spear_jungle():
    m=Model('w_spear_jungle');ss(m,0x6a3f22,0x9a6a40,0xc8402c,0xe8b040);P=symm([(0,1.520),(.016,1.475),(.030,1.40),(.040,1.32),(.034,1.245),(.016,1.195),(.012,1.15)]);edged(m,P,.0110,.013,tone(0x2a2832,None,None,nz=.45,f=50),lambda co,n,t:srgb(0x5a5870)*(1.25 if t%2 else .8),angle=6,mid=(.5,.72))
    wrap(m,1.135,1.200,.0185,6,0xe8b040,.0056)
    for k in range(9):a=TAU*k/9;feather(m,TR(.016*math.sin(a),1.130,.016*math.cos(a))@RY(a)@RX(math.pi-.55),.150 if k%2 else .125,.0165,((0x1a7a90,0x20a070,0x8ae8c0),(0x8a1c20,0xd83a2a,0xf0c040))[k%2],bend=.02)
    for i,c in enumerate((0xc8402c,0xf0c040,0x20a070,0xf4ecd8)):bands(m,(1.02-.022*i,),.0178,.018,hexc(c),12)
    both(lambda M,s:gem(m,M@Fz(1.165,.0220),.0120,0x1f8a5c,0x9af0b8));tassel(m,(.0,-.565,0),.06,0x20a070,cap=0xe8b040);return m.finish(reach=.04)
def w_spear_river():          # a river-glaive
    m=Model('w_spear_river');ss(m,0x241c22,0x4a3a42,0x9a2030,0xd9a441,y1=1.02);O=crv([(.014,1.04),(.030,1.12),(.060,1.22),(.080,1.33),(.072,1.42),(.030,1.545)],5)+crv([(.030,1.545),(.020,1.46),(-.006,1.40),(-.040,1.385),(-.014,1.33),(-.022,1.25),(-.022,1.14),(-.014,1.04)],4)[1:];n=len(O);edged(m,O,.0092,[.004]+[.018]*24+[.005]*(n-25),tone(0xe0e8ea,1.05,1.5,.86,1.1),lambda co,nn,t:srgb(0xffffff) if t%n<26 else srgb(0xaab6ba))
    both(lambda M,s:(m.tube([V3(s*(.006+.012*math.sin(u*9)),lerp(1.10,1.36,u),.0098) for u in[i/22 for i in range(23)]],lambda u:.0040*(1-.6*u),5,met(0xd9a441),M=M,ao=.1),stud(m,M@Fz(1.375,.0092,s*.018),.0065,zone=None,paint=hexc(0xc8281c))))
    # the river-dragon holds it in his teeth
    m.loft([[V3(q.x*a+x,y,q.z*b) for q in ringpts(0,1,1,12,2.4)] for y,a,b,x in((.945,.0165,.0165,0),(.965,.026,.022,0),(.995,.034,.026,.003),(1.030,.034,.024,.006),(1.062,.026,.018,.008),(1.075,.018,.012,.008))],met(0xd9a441),angle=45)
    for s in(1,-1):ball(m,.0070,hexc(0xffffff),M=TR(.014,1.030,s*.0235),seg=8,rows=5);ball(m,.0040,hexc(0x1c1620),M=TR(.016,1.031,s*.0290),seg=6,rows=4);m.tube(spline([(-.010,1.02,s*.022),(-.040,1.03,s*.030),(-.062,1.065,s*.026)],4),lambda u:.0060*(1-.8*u),6,met(0xf0c860),angle=60);[m.lathe([(.0045,0),(.0002,.020)],5,hexc(0xfff8e8),M=TR(x,1.066,s*.014)) for x in(-.010,.026)]
    tassel(m,(.040,1.00,.0),.130,0xc8281c,r=.0105);m.tube(spline([(.030,1.04,0),(.044,1.03,0),(.040,1.005,0)],3),.0025,5,hexc(0xc8281c));bands(m,(.40,.72,.925),.0180,.012,met(0xd9a441),12);return m.finish(reach=.04)
def w_spear_fen():          # for eels
    m=Model('w_spear_fen');ss(m,0x4a4a34,0x7a7a54,None,0x6a7a5a,y1=1.10,wob=.005);ir=tone(0x8a9a94,1.1,1.5,.85,1.12,.1);m.lathe([(.0165,1.04),(.022,1.046),(.022,1.075),(.030,1.10),(.030,1.125),(0,1.13)],10,met(0x6a7a74),angle=35)
    for k in range(5):
        x=(k-2);P=spline([(x*.010,1.11,0),(x*.030,1.17,0),(x*.034,1.28,0),(x*.031,1.40+(.055 if x==0 else .02 if abs(x)==1 else 0),0)],5);m.tube(P,lambda u:.0085*(1-.35*u),7,ir,angle=60);e=P[-1];edged(m,[(e.x,e.y+.052),(e.x+.013,e.y-.006),(e.x+.005,e.y+.004),(e.x-.005,e.y+.004),(e.x-.013,e.y-.006)],.0050,.0035,ir,hexc(0xeef6f0))
    m.loft([[V3(x,1.125+.010*math.cos(x*30)+q.x*.010,q.z*.010) for q in ringpts(0,1,1,8)] for x in[-.066+.132*i/10 for i in range(11)]],ir,angle=50);wrap(m,.96,1.035,.0180,8,0xb8b06a,.0046);wrap(m,-.12,.13,.0172,14,0xb8b06a,.0042)
    P=[]          # one that did not get away
    for i in range(24):u=i/23;a=u*TAU*1.5+.6;P.append(V3((.026+.006*math.sin(u*9))*math.sin(a)+.0,1.02-.34*u,(.026)*math.cos(a)))
    m.tube(P,lambda u:.0135*math.sin(math.pi*min(1,.18+u*.82))**.6+.001,8,lambda co,n,t:lerp(srgb(0x3a4a3a),srgb(0xa8b080),.8 if t%8 in(3,4) else .15),angle=70);p=P[1];[ball(m,.0032,hexc(0xffe060),M=TR(p.x*1.25+q,p.y+.004,p.z*1.45),seg=6,rows=4) for q in(-.006,.006)];return m.finish(reach=.04)
def w_spear_shire():
    m=Model('w_spear_shire');ss(m,0xa8743c,0xe0b870,None,None,y1=1.10,wob=.003);ir=met(0x8a949a);m.lathe([(.0165,1.00),(.0215,1.006),(.0205,1.08),(.0150,1.13),(0,1.14)],10,ir,angle=40)
    for x in(-1,0,1):P=spline([(0,1.11,0),(x*.052,1.150,-.004),(x*.064,1.22,-.012),(x*.062,1.34,-.008),(x*.060,1.485 if x else 1.505,.010)],5);m.tube(P,lambda u:.0098*(1-.62*u)*(1 if u<.9 else (1.02-u)/.12),8,ir,angle=60)
    m.tube([(-.052,1.150,-.004),(0,1.143,-.002),(.052,1.150,-.004)],.0085,8,ir,angle=60);hay=[srgb(x) for x in(0xf0cc58,0xd8a838,0xffe48a)];r=random.Random(3)          # and what it was last used for
    for i in range(0):x=r.uniform(-.075,.075);y=r.uniform(1.20,1.34);a=r.uniform(-1.4,1.4);L=r.uniform(.05,.095);z=r.uniform(-.022,.022);C=hay[i%3];m.tube([V3(x-math.sin(a)*L*.5,y-math.cos(a)*L*.5,z),V3(x+math.sin(a)*L*.1,y+math.cos(a)*L*.1,z+.012),V3(x+math.sin(a)*L*.5,y+math.cos(a)*L*.5,z+r.uniform(-.01,.01))],.0030,4,lambda co,n,t,C=C:C*(1.05 if n.y>0 else .85),angle=40,ao=.7)
    wrap(m,-.10,.11,.0172,9,0x9a5a2c,.0046);ribbon(m,[(.014,.985,.010),(.040,.94,.018),(.028,.88,.014)],.012,0x3f7ab8);ball(m,.019,grain(0xa8743c,0xe0b870),M=TR(0,-.505,0));return m.finish(reach=.04)
def w_spear_empire():          # a legion javelin: long soft neck, small hard point
    m=Model('w_spear_empire');ss(m,0x7a4a2c,0xa87242,0x9a2030,0xc8963c,y1=.78);m.loft([[V3(q.x*w,y,q.z*w) for q in ringpts(0,1,1,8,5)] for y,w in((.70,.0170),(.72,.0270),(.80,.0255),(.83,.0150))],met(0xc8963c),angle=30);both(lambda M,s:[stud(m,M@Fz(y,.0255),.0060,zone=None,paint=met(0x6a4a1c)) for y in(.735,.785)])
    m.lathe([(.0110,.82),(.0085,.90),(.0075,1.38),(.0,1.38)],9,met(0xa8b4ba),angle=50);edged(m,symm([(0,1.53),(.020,1.42),(.0205,1.395),(.008,1.365)]),.0095,.008,met(0xd2dadf),hexc(0xffffff),mid=(.4,.8))
    ball(m,.0300,met(0xc8963c),M=TR(0,.640,0),seg=14,rows=8);torus(m,.0300,.0045,hexc(0x9a2030),M=TR(0,.640,0),seg=18)          # the lead ball that makes it bite
    slab(m,[(.012,.60),(.135,.595),(.135,.44),(.074,.41),(.012,.44)],-.0012,.0012,hexc(0x9a2030),M=TR(0,0,.010),bevel=0);slab(m,[(.020,.590),(.127,.586),(.127,.578),(.020,.582)],.0113,.0126,hexc(0xf0cc68),bevel=0,ao=0);slab(m,star(8,.030,.62),.0113,.0126,hexc(0xf0cc68),M=TR(.074,.510,0),bevel=0,ao=0);bands(m,(.605,.44),.0185,.012,met(0xc8963c),12);return m.finish(reach=.04)
def w_spear_giant():          # her second-best fork
    m=Model('w_spear_giant');sv=lambda co,n,t:srgb(0xc8d2da)*lerp(.74,1.18,sstep(-.6,.9,n.x*.4+n.z*.6+n.y*.2))
    m.loft([[V3(q.x*a,y,q.z*b+z) for q in ringpts(0,1,1,12,2.6)] for y,a,b,z in((-.56,.006,.006,.0),(-.55,.030,.010,0),(-.48,.036,.012,0),(-.38,.028,.012,0),(-.15,.0165,.0145,0),(.20,.0160,.0140,0),(.70,.0150,.0125,-.004),(.98,.0165,.0110,-.012),(1.10,.030,.0095,-.016),(1.16,.052,.0085,-.014),(1.20,.060,.0075,-.010))],sv,angle=50)
    for k in range(4):x=(k-1.5)*.0325;m.loft([[V3(x*(1+.02*u)+q.x*w,lerp(1.185,1.50,u),q.z*.0068*(1-.4*u)-.010+.034*u*u) for q in ringpts(0,1,1,8,2.6)] for u,w in((0,.0125),(.15,.0100),(.6,.0085),(.88,.0060),(1,.0008))],sv,angle=50)
    both(lambda M,s:[m.tube([V3(s*(.018*math.sin(a)),-.485+.040*math.cos(a)*(1 if k else .5),.0128) for a in[TAU*i/16 for i in range(17)]],.0022,4,hexc(0x8a98a4),M=M,ao=.1) for k in(0,1)]);wrap(m,-.12,.13,.0162,13,0x8a3a2c,.0052);return m.finish(reach=.04)
def w_spear_hive():
    m=Model('w_spear_hive');ss(m,0x2a1c14,0x4a3424,None,0xe8a020)
    for i in range(7):bands(m,(.22+.115*i,),.0178,.045,hexc(0xf0b030),12)
    m.loft([[V3(r*math.cos(a),y,r*math.sin(a)) for a in[TAU*j/14 for j in range(14)]] for y,r in((1.08,.017),(1.10,.034),(1.14,.046),(1.19,.044),(1.235,.030),(1.26,.017))],lambda co,n,t:srgb(0x2a1c14) if math.sin(co.y*150-1.0)>.05 else srgb(0xf8c030),angle=60);m.lathe([(.017,1.25),(.0135,1.30),(.0085,1.40),(.0040,1.48),(.0003,1.545)],9,lambda co,n,t:lerp(srgb(0x4a2c18),srgb(0xffb52a),sstep(1.26,1.46,co.y)),angle=60)
    for s in(1,-1):
        for y in(1.36,1.42):edged(m,[(s*.006,y),(s*.028,y-.026),(s*.005,y+.022)],.0034,.003,hexc(0xffc850),hexc(0xffe08a))
        for k,(a,L) in enumerate(((1.15,.150),(1.65,.115))):leaf(m,TR(s*.030,1.165,-.012)@RZ(-s*a)@RX(-.25),L,.034-.006*k,0xc8e4f4,0xffffff,curl=-.12,t=.002)
    fur(m,1.085,.026,.036,(0xfff0c0,0xf0c860),12,2,out=.6);wrap(m,-.12,.13,.0172,14,0xf0b030,.0044);return m.finish(reach=.04)
def w_spear_under():
    m=Model('w_spear_under');ss(m,0x4a4450,0x7a7084,0x6a4a5a,0x8a7aa0);ro=lambda co,n,t:srgb(0x6a6476)*(.78+.45*((t*7)%5)/5);r=random.Random(8);R=[]
    for i in range(9):u=i/8;R.append([V3((.040*(1-u)**.85+.0004)*math.cos(TAU*j/7)*(1+r.uniform(-.10,.10)),1.16+.38*u,(.040*(1-u)**.85+.0004)*math.sin(TAU*j/7)*(1+r.uniform(-.10,.10))) for j in range(7)])
    m.loft(R,ro,angle=6);[crystal(m,TR(.022*math.sin(a),1.175+.05*k,.022*math.cos(a))@RY(a)@RX(.75-.08*k),.0125,.075-.008*k,0x3a5ac8,0xa8f0ff,6,.6) for k,a in enumerate((.4,2.5,4.4,1.4,5.6))]
    for k in range(5):a=TAU*k/5+.3;m.tube(spline([(.016*math.sin(a),1.04,.016*math.cos(a)),(.024*math.sin(a+.4),1.09,.024*math.cos(a+.4)),(.042*math.sin(a+.7),1.150,.042*math.cos(a+.7)),(.034*math.sin(a+1.0),1.215,.034*math.cos(a+1.0))],4),lambda u:.0075*(1-.5*u),6,met(0x8a7aa0),angle=60)
    for (x,y,z) in((-.016,.96,.010),(.016,.90,.008),(-.014,.84,-.010)):m.lathe([(.004,0),(.0035,.012),(.013,.013),(.012,.018),(.006,.024),(0,.025)],10,lambda co,n,t,y=y:srgb(0x58f0c8) if co.y>y+.011 else srgb(0xe8f4e0),M=TR(x,y,z),angle=40,ao=.3)
    return m.finish(reach=.04)
def w_spear_market():          # a parasol of oiled silk with a spear inside it
    m=Model('w_spear_market');ss(m,0x6a4028,0x9a6a40,None,None,y1=1.28);C_=(0xc8342c,0xf4ecd8);n=16;R=[]
    for u,r in((0,.020),(.10,.044),(.35,.052),(.7,.036),(.93,.022),(1,.018)):R.append([V3(r*(1+.30*(j%2)*math.sin(math.pi*min(1,u*1.1+.05)))*math.sin(TAU*j/n+u*.7),lerp(.66,1.30,u),r*(1+.30*(j%2)*math.sin(math.pi*min(1,u*1.1+.05)))*math.cos(TAU*j/n+u*.7)) for j in range(n)])
    m.loft(R,lambda co,nn,t:srgb(C_[(t//2)%2])*(1.05 if t%2 else .85),angle=20);bands(m,(.80,),.058,.014,met(0xd9a441),14);stud(m,Fz(.80,.060),.0095,zone=None,paint=met(0xd9a441));m.lathe([(.022,1.285),(.024,1.30),(.014,1.32),(.009,1.36),(.0002,1.50)],8,met(0xc8d2d8),angle=40)
    for j in range(8):a=TAU*(j+.5)/8+.0;ball(m,.0058,met(0xd9a441),M=TR(.0265*math.sin(a),.650,.0265*math.cos(a)),seg=7,rows=5)
    m.tube(spline([(0,-.48,0),(0,-.535,0),(.022,-.580,0),(.056,-.575,0),(.070,-.535,0),(.066,-.505,0)],5),.0150,9,grain(0x7a3a24,0xb86a40),angle=60);bands(m,(-.46,),.0198,.018,met(0xd9a441),12);wrap(m,-.12,.13,.0170,14,0x3a7a58,.0042);tassel(m,(.074,-.500,0),.06,0xf0c040);return m.finish(reach=.04)
def w_spear_machine():          # a drill
    m=Model('w_spear_machine');ss(m,0x4a5058,0x6a727a,None,0x8a9096,wob=0);R=[];n=52          # fluted bit
    for i in range(n+1):u=i/n;y=lerp(1.20,1.535,u);r=(.036*(1-u*.35) if u<.72 else .0269*(1-(u-.72)/.28))+.0003;R.append([V3(r*q*math.cos(a+u*11),y,r*q*math.sin(a+u*11)) for a,q in[(TAU*j/8,(1,.86,.46,.80)[j%4]) for j in range(8)]])
    m.loft(R,lambda co,nn,t:srgb(0xd4dce0)*(1.15 if t%4==0 else .92 if t%4==3 else .62),angle=30);m.loft([[V3(q.x*w,y,q.z*w) for q in ringpts(0,1,1,12,2)] for y,w in((1.03,.022),(1.045,.044),(1.14,.046),(1.155,.040),(1.18,.040),(1.21,.028))],met(0xb87a30),angle=28)
    for k in range(6):a=TAU*k/6;stud(m,TR(.046*math.sin(a),1.09,.046*math.cos(a))@RY(a)@RX(math.pi/2),.0070,zone=None,paint=met(0x5a5f66))
    gear(m,TR(0,1.010,0)@RX(math.pi/2),.040,10,.010,met(0x8a9096),hole=.45);m.tube(spline([(.044,1.10,0),(.074,1.08,0),(.076,.98,.008),(.044,.88,.014),(.020,.80,.014),(.018,.40,.012)],5),.0062,7,met(0xc83a2c),angle=70);m.box((.044,.062,.040),met(0x5a5f66),bevel=.005,M=TR(0,.42,0));both(lambda M,s:m.lathe([(0,.0205),(.0125,.0205),(.0140,.018)],12,hexc(0x4ae8c0),M=M@Fz(.42,.0),ao=0))
    m.tube([V3(0,y,0) for y in[lerp(-.12,.13,i/34) for i in range(35)]],lambda u:.0175+.0020*math.cos(u*TAU*16),12,tone(0x2c3038,nz=.1),angle=40);bands(m,(-.13,.14,.72),.0195,.012,met(0xb87a30),12);return m.finish(reach=.04)
def w_spear_sands():          # sun on a stick
    m=Model('w_spear_sands');ss(m,0xe8dcc0,0xfff8e8,0x12868e,0xe0a838);sock(m,0xe0a838,y0=1.06,y1=1.16);m.lathe([(.060,-.010),(.066,0),(.060,.010),(.046,.012),(.042,.006),(0,.007)],24,met(0xe0a838),M=TR(0,1.225,0)@RX(math.pi/2),angle=35);m.lathe([(.042,.006),(0,.008)],20,met(0xe0a838),M=TR(0,1.225,0)@RX(-math.pi/2),angle=35)
    for k in range(9):
        a=lerp(-2.25,2.25,k/8);L=.105 if k!=4 else .305;w=.0150 if k!=4 else .030
        if k==4:bl(m,1.270,1.535,lambda u:(.018+.014*sstep(0,.2,u)) if u<.2 else .032*(1-((u-.2)/.8)**1.3)+.0002,T(.0105,.0070,.72),0xdfe6ea,full=None,edge=.5)
        else:c=1 if abs(k-4)%2 else .82;edged(m,[(0,.045+L*c),(.0110,.062),(.0120,.046),(-.0120,.046),(-.0110,.062)],.0060,.004,met(0xe0a838),hexc(0xffe89a),M=TR(0,1.225,0)@RZ(-a))
    both(lambda M,s:(gem(m,M@Fz(1.225,.0070),.0240,0x12868e,0x80f0e0,.6),[stud(m,M@Fz(1.225+.036*math.cos(a),.0065,.036*math.sin(a)),.0045,zone=None,paint=hexc(0xc8402c)) for a in[TAU*i/8 for i in range(8)]]));bands(m,(.42,.74,1.0),.0180,.014,met(0xe0a838),12);bands(m,(.39,.71,.97),.0178,.009,hexc(0x12868e),12);return m.finish(reach=.04)
def w_spear_dream():          # the lamplighter's pole, from a town that lights the stars
    m=Model('w_spear_dream');ss(m,0x3a2f78,0x6a58b8,0xf0a8c8,0xe8d48a);m.tube(spline([(0,1.12,0),(-.010,1.22,0),(-.050,1.30,0),(-.094,1.28,0),(-.104,1.22,0),(-.080,1.185,0),(-.058,1.205,0)],5),lambda u:.0120*(1-.6*u),8,met(0xe8d48a),angle=60);bl(m,1.215,1.535,lambda u:.024*math.sin(math.pi*min(1,.14+u*.93))**.8+.0002,T(.0088,.0058,.75),0xc0a8f8,full=None,edge=.5,tip=0xffd8f0,ro=0x7a60d8)
    m.tube([V3(-.103,1.22,0),V3(-.103,1.170,0)],.0014,4,hexc(0xfff4c0));edged(m,star(5,.034,.45),.0085,.0060,hexc(0xffd86a),hexc(0xfffbe0),M=TR(-.103,1.140,0));m.lathe([(.0165,1.085),(.024,1.094),(.022,1.125),(.028,1.150),(.018,1.200),(.010,1.24)],10,met(0xe8d48a),angle=35)
    for i,(x,y,r) in enumerate(((.050,1.40,.013),(-.044,1.44,.010),(.058,1.27,.009),(.034,1.06,.011),(-.030,.98,.009))):edged(m,star(4,r,.38),.003,.002,hexc(0xfff0a8),hexc(0xffffff),M=TR(x,y,0),ao=0)
    m.tube([V3(.0178*math.sin(u*TAU*4),lerp(.34,1.05,u),.0178*math.cos(u*TAU*4)) for u in[i/60 for i in range(61)]],.0040,5,hexc(0xf0a8c8),angle=70);return m.finish(reach=.04)
def w_spear_peaks():          # a guide's staff-spear with a bell and flags
    m=Model('w_spear_peaks');ss(m,0xb8843c,0xe0b870,0x3a3a42,0xc0c8cc);sock(m,0xc0c8cc);bl(m,1.20,1.525,lambda u:(.016+.026*sstep(0,.12,u)) if u<.12 else .042*(1-((u-.12)/.88)**1.0)**.9+.0002,T(.0105,.0065,.72),0xd4dce0,full=None,edge=.5)
    edged(m,crv([(.012,1.150),(.05,1.150),(.096,1.120),(.112,1.070)],4)+crv([(.104,1.074),(.08,1.140),(.05,1.178),(.012,1.184)],4),.0085,.004,met(0xc0c8cc),hexc(0xf4f8fa));m.tube([V3(-.010,1.155,0),V3(-.045,1.160,0)],lambda u:.0085-.003*u,7,met(0xc0c8cc));bz=met(0xf0c040);m.lathe([(.024,0),(.026,.003),(.018,.018),(.015,.036),(.007,.044),(0,.045)],14,bz,M=TR(-.044,1.095,0),angle=45);torus(m,.007,.002,bz,M=TR(-.044,1.147,0)@RX(math.pi/2),seg=10);ball(m,.0065,met(0x8a5a1c),M=TR(-.044,1.094,0),seg=7,rows=5)
    m.tube(spline([(.014,1.06,.010),(.09,1.00,.020),(.17,.99,.010),(.26,1.02,-.010)],5),.0020,4,hexc(0xe8dcb8))
    for i,c in enumerate((0x3f7be0,0xf4f0e4,0xd83a2a,0x3f9a4a,0xf0c040)):x=.030+.045*i;y=(1.045,1.012,.992,.990,1.000)[i];z=(.013,.018,.018,.011,.001)[i];m.loft([[V3(x+dx,y-d,z+.010*math.sin(d*40+i)+q) for dx,q in((0,0),(.038,0),(.038,-.0014),(0,-.0014))] for d in(0,.025,.05,.075)],hexc(c),angle=60,ao=.3)
    for a,b,c in((.44,.50,0x3f7be0),(.62,.66,0xf0c040),(.80,.84,0xd83a2a)):wrap(m,a,b,.0172,5,c,.0040)
    return m.finish(reach=.04)
