from w_mat import *
BR=(0x8a5a1c,0xf2c04a);IR=(0x3c4048,0x8f98a6);SV=(0x8a96a8,0xf2f6fc);CU=(0x8a4a26,0xe89a64);BN=(0xb8a07a,0xf8f0d8);GD=(0xc07a12,0xffe07a);WDc=(0x7a4e2c,0xc48f58)
mt=lambda c,k=.5:(lambda co,n,t:lerp(C(c[0]),C(c[1]),.42+.5*n.y+.12*n.x+.08*n.z))
# ---------- keys ----------
def _key(name,met,bow,bits,L=.110,r=.0062,ribbon=None,gem=None):
    m=Model(name);P=mt(met);m.tube([(0,r,-L*.30),(0,r,0),(0,r,L*.62)],r,9,P,angle=50)
    for z in(-L*.28,L*.0,L*.60):m.lathe([(r*.9,-.0035),(r*1.55,-.002),(r*1.55,.002),(r*.9,.0035)],10,P,M=TR(0,r,z)@RX(math.pi/2),angle=35)
    for i,(w,z,h) in enumerate(bits):m.box((w,r*1.1,h),P,.0012,M=TR(w/2+r*.4,r,L*z))
    z0=-L*.30
    if bow=='ring':m.tube([V3(.022*math.sin(q),r,z0-.024+.022*math.cos(q)) for q in[TAU*j/20 for j in range(21)]],r*.86,8,P,angle=60)
    if bow=='clover':
        for a in(0,2.2,-2.2):m.tube([V3(.017*math.sin(a+math.pi)*(-1)+.013*math.sin(q),r,z0-.026-.014*math.cos(a)*1+.013*math.cos(q)) for q in[TAU*j/16 for j in range(17)]],r*.75,8,P,angle=60)
        ball(m,r*1.2,P,M=TR(0,r,z0-.022),seg=10,rows=6)
    if bow=='skull':
        S=mt(BN);ball(m,.022,S,M=TR(0,r+.004,z0-.026)@Matrix.Diagonal((1,.6,1.05,1)),seg=16,rows=9);boxm(m,(.022,.012,.014),TR(0,r+.001,z0-.004),0xeadfc4,.003)
        for s in(-1,1):ball(m,.0058,hexc(0x1c1a1a),M=TR(.009*s,r+.0145,z0-.024)@Matrix.Diagonal((1,.5,1.1,1)),seg=10,rows=6)
        for x in(-.006,0,.006):boxm(m,(.0016,.004,.010),TR(x,r+.0065,z0-.002),0x5a4a3a,0)
    if bow=='heart':m.tube([V3(x,r,z0-.026-z) for x,z in heartpts(.028,24)]+[V3(heartpts(.028,24)[0][0],r,z0-.026-heartpts(.028,24)[0][1])],r*.8,8,P,angle=60)
    if bow=='shield':plate(m,[(-.022,.020),(0,.026),(.022,.020),(.020,-.006),(0,-.024),(-.020,-.006)],-.004,.004,P,M=TR(0,r,z0-.022)@RX(-math.pi/2),bevel=.0015);plate(m,starpts(.011,4,.4),0,.0022,hexc(gem or 0xf0d890),M=TR(0,r+.004,z0-.024)@RX(-math.pi/2),bevel=.0004)
    if bow=='gem':m.tube([V3(.021*math.sin(q),r,z0-.024+.024*math.cos(q)) for q in[TAU*j/20 for j in range(21)]],r*.8,8,P,angle=60);cutgem(m,TR(0,r-.002,z0-.024),.012,8,lerp_hex(gem,.5),gem,glint=False)
    if bow=='wave':
        m.tube(spline([(0,r,z0),(.020,r,z0-.012),(.024,r,z0-.034),(.006,r,z0-.046),(-.010,r,z0-.036),(-.006,r,z0-.022),(.006,r,z0-.024)],5),r*.85,8,P,angle=60);m.tube(spline([(0,r,z0),(-.018,r,z0-.008),(-.024,r,z0-.022)],5),lambda u:r*.85*(1-.5*u),8,P,angle=60)
    if ribbon:m.tube(spline([(.0,r*1.6,z0-.045),(.022,.004,z0-.062),(.050,.003,z0-.056),(.062,.003,z0-.030)],6),.0038,6,hexc(ribbon),angle=60);boxm(m,(.030,.003,.022),TR(.064,.003,z0-.018)@RY(.3),0xe8d6a4,.0006)
    return m.finish(reach=.03)
def lerp_hex(h,k):return int((h>>16&255)*k)<<16|int((h>>8&255)*k)<<8|int((h&255)*k)
B1=[(.024,.54,.010),(.018,.40,.008)];B2=[(.022,.55,.007),(.022,.44,.007),(.014,.33,.007)];B3=[(.026,.50,.024)]
def k_cellar(): return _key('k_cellar',IR,'ring',B1,ribbon=0x9a4a30)
def k_mourne(): return _key('k_mourne',CU,'heart',B2,ribbon=0x5a3a7a)
def k_jail(): return _key('k_jail',IR,'shield',B3,.125,.0074,gem=0x9ab8e8)
def k_bank(): return _key('k_bank',GD,'clover',B2,.125,.0074)
def k_registrar(): return _key('k_registrar',BR,'shield',B2,ribbon=0x2f6a4a,gem=0xf4ead0)
def k_crypt(): return _key('k_crypt',IR,'skull',B1,.118)
def k_ossuary(): return _key('k_ossuary',BN,'skull',B2,.130,.0076)
def k_deacon(): return _key('k_deacon',SV,'gem',B1,gem=0x9a5af0)
def k_pearler(): return _key('k_pearler',(0x1f7a78,0x9ae8d0),'wave',B2,.122)
def z_key(): return _key('z_key',BR,'ring',B1)
def lockpick():
    m=Model('lockpick');P=mt(IR)
    for i,(a,tip) in enumerate(((-.22,[(0,0,0),(.004,0,.006),(.009,0,.006)]),(0,[(0,0,0),(-.003,0,.005),(.003,0,.010),(-.003,0,.014)]),(.24,[(0,0,0),(.010,0,.001)]))):
        M=TR(.004*(i-1),.004+.004*i,-.05)@RY(a);m.tube([M@V3(0,0,z) for z in(0,.04,.08,.118)]+[M@V3(x,y,.118+z) for x,y,z in tip],.0024,7,P,angle=60);m.box((.011,.005,.050),mt(WDc),.0018,M=M@TR(0,0,.004))
    m.tube([V3(.012*math.sin(q),.009+.008*math.cos(q),-.044) for q in[TAU*j/14 for j in range(15)]],.0022,6,hexc(0xb83a2a),angle=60);return m.finish(reach=.02)
# ---------- goods for the hobby shelf ----------
def g_skep():
    m=Model('g_skep');R=[(.074,0)]+[(.076*math.cos(max(0,(i/11-.18))*1.72)+.0050*(1 if i%1==0 else 0),i*.0115+.004) for i in range(12)];pr=[]
    for i in range(11):r=.078*math.cos(max(0,(i/11-.2))*1.70)+.004;y=.006+i*.0120;pr+=[(r-.004,y-.006),(r+.0035,y-.003),(r+.0035,y+.003)]
    pr=[(0,0)]+pr+[(.010,.140),(0,.142)];m.lathe(pr,26,lambda co,n,t:lerp(C(0xb07a2a),C(0xf4cf72),.5+.4*n.y+.18*math.sin(t*2.6+co.y*260)),angle=50);m.lathe([(.014,-.002),(.017,.0),(.014,.003),(0,.002)],14,lambda co,n,t:C(0x3a2414) if t//1<99 and math.hypot(co.x,(co.y-.028))<.0135 else C(0xd8a848),M=TR(0,.028,.080)@RX(math.pi/2),angle=40)
    for a,y in((.6,.10),(-.7,.07)):
        M=TR(.085*math.sin(a),y,.085*math.cos(a));ball(m,.0075,lambda co,n,t:C(0xf8c030) if t%4<2 else C(0x2a2018),M=M@RY(a)@Matrix.Diagonal((1.5,1,1,1)),seg=10,rows=6)
        for s in(-1,1):ball(m,.006,hexc(0xeaf4fa),M=M@TR(0,.007,.004*s)@Matrix.Diagonal((.7,.3,1.1,1)),seg=7,rows=4)
    return m.finish(reach=.04)
def g_paints():
    m=Model('g_paints');boxm(m,(.170,.030,.110),TR(0,.015,0),0x9a6438,.004);boxm(m,(.156,.004,.096),TR(0,.0305,0),0x5a3620,.001)
    for i,c in enumerate((0xd83a2a,0xf0a820,0xf4e85a,0x3f9a3e,0x2f6ad0,0x7a3ab0,0xf4f0e6,0x2a2430)):x=-.057+.038*(i%4);z=-.022+.040*(i//4);m.lathe([(.0145,-.001),(.0155,.0),(.0155,.0035),(.0125,.0040),(.0105,.0022),(0,.0030)],16,lambda co,n,t,c=c,x=x,z=z:C(0xd8c49a) if math.hypot(co.x-x,co.z-z)>.0128 else C(c)*(.9+.2*n.y),M=TR(x,.032,z),angle=40)
    m.tube([(-.060,.043,.052),(.0,.046,.046),(.060,.044,.036)],.0032,7,mt(WDc),angle=60);m.tube([(.060,.044,.036),(.072,.0435,.034)],.0040,8,mt(SV),angle=60);ball(m,.0055,hexc(0x3a2a20),M=TR(.080,.0434,.0325)@RY(1.35)@Matrix.Diagonal((.8,.8,1.7,1)),seg=9,rows=6);return m.finish(reach=.03)
def g_strings():
    m=Model('g_strings')
    for x,z,r,c in((-.022,-.010,.040,0xf0e2bc),(.026,.012,.036,0xd8b878),(.004,.004,.030,0xe8c890)):
        for i in range(4):m.tube([V3(x+(r+.002*(i%2))*math.sin(q),.003+.0036*(i//2)+(0 if x<0 else .008)+(.008 if r<.032 else 0),z+(r+.002*(i%2))*math.cos(q)) for q in[TAU*j/26 for j in range(27)]],.0017,5,hexc(c),angle=60)
    m.tube(spline([(.026,.012,.048),(.050,.004,.060),(.074,.002,.040),(.082,.002,.012)],6),.0015,5,hexc(0xd8b878),angle=60);boxm(m,(.034,.0018,.024),TR(-.030,.012,-.014)@RY(.4),0xf4ead0,.0005);return m.finish(reach=.03)
def pouch(m,M,r,a,b,tiec,tall=1,neck=.45,lace=True):
    pr=fold([(0,.0),(r*.66,.001),(r,r*.42*tall),(r*.92,r*.92*tall),(r*neck,r*1.40*tall)],4);m.lathe(pr+[(r*neck*1.05,r*1.46*tall),(r*neck*1.75,r*1.86*tall),(r*neck*1.60,r*1.90*tall),(r*neck*.6,r*1.55*tall)],26,lambda co,n,t:lerp(C(a),C(b),.45+.35*n.y+.25*math.sin(t*1.45)),deform=lambda v,q:v*(1+.045*math.sin(q*7)*sstep(r*.3,r*1.5*tall,v.y)),M=M,angle=70)
    m.tube([M@V3(r*neck*1.10*math.sin(q),r*1.43*tall+.002*q/TAU,r*neck*1.10*math.cos(q)) for q in[TAU*j/18 for j in range(37)]],r*.055,6,hexc(tiec),angle=60)
    if lace:
        for s in(-1,1):m.tube([M@V3(*p) for p in spline([(0,r*1.43*tall,r*neck*1.12),(r*.30*s,r*1.05*tall,r*1.02),(r*.42*s,r*.62*tall,r*1.14)],5)],r*.045,5,hexc(tiec),angle=60)
def g_spice():
    m=Model('g_spice');n=20;P=C(0xe8d8b0);R=[]
    for i in range(11):u=i/10*2-1;r=.030*(1-abs(u)**6)+.004*(1 if abs(u)<.99 else 0);r=lerp(r,.018,sstep(.70,1,abs(u)));R.append([V3(.080*u,.030+r*math.sin(q)*(1+.08*math.sin(q*5+u*9)),r*math.cos(q)*(1+.08*math.sin(q*4+u*6))) for q in[TAU*j/n for j in range(n)]])
    m.loft(R,lambda co,nn,t:lerp(P*.72,P*1.05,.5+.5*nn.y+.15*math.sin(t*2)),angle=60);boxm(m,(.030,.002,.030),TR(0,.0605,.004)@RX(.1),0xc84a2a,.0004);[m.tube([V3(x,.030+.021*math.cos(q),.021*math.sin(q)) for q in[TAU*j/14 for j in range(15)]],.0024,6,hexc(0x9a3a2a),angle=60) for x in(-.062,.062)]
    for x,z in((.070,.044),(.082,.036),(.060,.052),(.090,.048)):plate(m,starpts(.010,6,.5),0,.004,hexc(0x8a4a22),M=TR(x,.0,z)@RX(-math.pi/2),bevel=.0008)
    m.tube([(-.07,.006,.045),(-.02,.006,.052)],.0052,8,lambda co,n,t:lerp(C(0x8a4a24),C(0xc8804a),.5+.5*n.y),angle=60);return m.finish(reach=.03)
def g_thread():
    m=Model('g_thread');plate(m,[(-.050,-.040),(.050,-.040),(.050,.040),(-.050,.040)],0,.003,hexc(0xf0e2c0),M=RX(-math.pi/2),bevel=.0008)
    for i,c in enumerate((0xd83a3a,0xf0a030,0xf0e05a,0x4aa04a,0x3a7ad0,0x8a4ab8)):
        for k in range(4):m.tube([V3(-.052,.0038,-.030+i*.012+k*.0022-.003),V3(0,.0052,-.030+i*.012+k*.0022-.003),V3(.052,.0038,-.030+i*.012+k*.0022-.003)],.0014,5,hexc(c),ao=.4,angle=60)
    m.tube([(-.020,.008,-.046),(.040,.0085,.050)],.0011,6,mt(SV),angle=60);m.tube(spline([(.040,.0085,.050),(.062,.004,.058),(.074,.002,.030),(.066,.002,.004)],5),.0011,5,hexc(0xd83a3a),angle=60);return m.finish(reach=.02)
def g_millet():
    m=Model('g_millet');pr=fold([(0,.0),(.044,.001),(.062,.026),(.058,.060),(.050,.076)],3)+[(.056,.080),(.058,.088),(.050,.090),(.042,.082)];m.lathe(pr,24,lambda co,n,t:lerp(C(0xa88a5a),C(0xe8d4a4),.5+.5*n.y+.12*math.sin(t*3+co.y*400)),deform=lambda v,a:v*(1+.03*math.sin(a*6)),angle=70);m.lathe([(.046,.080),(.030,.090),(0,.096)],22,lambda co,n,t:lerp(C(0xc89a2a),C(0xffe08a),.5+.5*noise(co,320)),angle=70)
    rnd=random.Random(3)
    for i in range(16):a=rnd.random()*TAU;d=.066+.03*rnd.random();ball(m,.0034,hexc(0xf0c050),M=TR(d*math.sin(a)*.8,.003,abs(d*math.cos(a))),seg=6,rows=4)
    label(m,pr,0,.9,.026,.056,lambda u,v:C(0x8a5a2a) if abs(abs(u)-.0)<.12 or abs(v-.4*abs(u))<.16 else C(0xf0e2bc));return m.finish(reach=.03)
def die_(m,M,s,a,b,dots):
    ob=m.box((s,s,s),lambda co,n,t:lerp(C(a),C(b),.55+.4*n.y),s*.14,segs=2,M=M)
    F={1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)]}
    for k,R in zip(dots,(Matrix(),RX(math.pi/2),RZ(-math.pi/2))):
        for x,z in F[k]:m.lathe([(s*.085,0),(s*.07,s*.012),(0,s*.013)],10,hexc(0x2a2024),M=M@R@TR(x*s*.26,s*.5,z*s*.26),angle=60,ao=0)
def g_dice(): m=Model('g_dice');die_(m,TR(-.020,.018,.004)@RY(.4),.036,0xc8b48c,0xfaf2dc,(5,3,1));die_(m,TR(.026,.018,.010)@RY(-.35),.036,0xc8b48c,0xfaf2dc,(6,2,4));return m.finish(reach=.03)
def x_dice(): m=Model('x_dice');die_(m,TR(-.021,.018,.002)@RY(.5),.036,0x7a1a22,0xe04a4a,(6,6,6));die_(m,TR(.024,.018,.012)@RY(-.2),.036,0x7a1a22,0xe04a4a,(6,6,6));return m.finish(reach=.03)
def g_ink():
    m=Model('g_ink');pr=[(0,0),(.040,0),(.044,.004),(.044,.038),(.030,.050),(.017,.056),(.016,.068),(.022,.071),(.021,.077),(.013,.078)];m.lathe(pr,8,glass(0x1c2440,0x4a5a9a,.040,0xb8c4d4,hi=(.4,.8)),angle=20);cork(m,.072,.014);label(m,pr,0,1.3,.008,.034,lambda u,v:C(0xf0e4c4) if abs(u)<.85 and abs(v)<.8 else C(0x6a4a2a));feather(m,TR(.052,.006,-.05)@RY(-.12),.12,.013,0xd8d0c0,0x9a8a7a);return m.finish(reach=.03)
def g_wood():
    m=Model('g_wood');m.box((.060,.050,.120),lambda co,n,t:lerp(C(0xd8b888),C(0xf8e6c0),.5+.5*math.sin(math.hypot(co.x+.05,co.y+.04)*520)) if abs(n.z)>.6 else lerp(C(0xd8b888),C(0xf4dcb0),.5+.4*n.y+.12*math.sin(co.x*400)),.003,M=TR(-.012,.025,0));M=TR(.046,.0075,.020)@RY(.25);m.tube([M@V3(0,0,z) for z in(-.05,-.03,0,.01)],lambda u:.0085*(.8+.3*math.sin(u*3)),9,mt(WDc),angle=60);m.box((.010,.0028,.050),mt(SV),.0008,M=M@TR(0,0,.034))
    for x,z,r in((-.010,.080,.3),(.018,.084,1.2),(.0,.092,2.2)):m.tube([V3(x+.007*math.sin(q+r),.004+.0015*q,z+.007*math.cos(q+r)) for q in[j*.6 for j in range(9)]],.0014,4,hexc(0xf4dcb0),angle=60)
    return m.finish(reach=.03)
def g_stones():
    m=Model('g_stones')
    for i in range(7):q=i*2.4;d=.030*math.sqrt(i/6);W_=i%2;ball(m,.0165,lambda co,n,t,W_=W_:(lerp(C(0xc8c0b4),C(0xffffff),.5+.5*n.y) if W_ else lerp(C(0x1c1e28),C(0x5a6070),.4+.6*max(0,n.y))),M=TR(d*math.sin(q)*1.3,.0085+(.012 if i<2 else 0),d*math.cos(q)*1.2)@Matrix.Diagonal((1,.52,1,1)),seg=16,rows=8)
    m.loft([[V3(x,-.0,z) for x,z in((-.066,-.056),(.066,-.056),(.066,.056),(-.066,.056))],[V3(x,.0035,z) for x,z in((-.066,-.056),(.066,-.056),(.066,.056),(-.066,.056))]],lambda co,n,t:C(0xd8a868)*(1 if (int((co.x+.066)/.0221)+int((co.z+.056)/.0221))%2 else .8),angle=30);return m.finish(reach=.03)
def scrollroll(m,M,r,L,col=0xf0e2bc,rib=None,wax=None,rod=None,cap_=None):
    k=18;m.loft([[M@V3(r*s*math.sin(TAU*j/k),r*s*math.cos(TAU*j/k),z*L/2) for j in range(k)] for z,s in((-1,.35),(-.985,.92),(-.97,1),(-.3,1.02),(.3,.99),(.97,1),(.985,.92),(1,.35))],lambda co,n,t:C(col)*(.80+.30*max(0,n.y)+(.0 if t>=0 else -.1)),angle=50)
    for s in(-1,1):m.tube([M@V3(r*.62*math.sin(q)*(1-q/14),r*.62*math.cos(q)*(1-q/14),s*L*.502) for q in[j*.6 for j in range(16)]],r*.05,4,hexc(lerp_hex(col,.72)),ao=0,angle=60)
    m.loft([[M@V3(r*(1.02 if w else 1.0)*math.sin(q),r*(1.02 if w else 1.0)*math.cos(q),z) for z,w in((-L*.485,1),(L*.485,1),(L*.485,0),(-L*.485,0))] for q in[.35+.09*i for i in range(6)]],hexc(lerp_hex(col,.92)),angle=60)
    if rod:
        for s in(-1,1):m.lathe([(0,0),(r*.42,0),(r*.42,r*.7),(r*.80,r*.9),(r*.80,r*1.3),(r*.40,r*1.7),(0,r*1.9)],12,rod,M=M@TR(0,0,s*L*.5)@RX(math.pi/2*(1 if s>0 else -1)),angle=40)
    if rib:
        m.tube([M@V3(r*1.05*math.sin(q),r*1.05*math.cos(q),.0) for q in[TAU*j/20 for j in range(21)]],r*.17,6,hexc(rib),angle=60)
        for s in(-1,1):m.tube([M@V3(*p) for p in spline([(r*.3,r*1.05,0),(r*1.0,r*1.0,L*.10*s),(r*1.7,r*.2,L*.18*s),(r*2.0,-r*.8,L*.14*s)],4)],r*.13,5,hexc(rib),angle=60)
    if wax:m.lathe([(r*.52,0),(r*.56,r*.10),(r*.44,r*.20),(r*.36,r*.13),(0,r*.13)],14,lambda co,n,t:C(wax)*(.85+.3*n.y),M=M@TR(r*.28,r*1.02,0)@RZ(-.28),deform=lambda v,a:v*(1+.08*math.sin(a*5)),angle=40)
def g_songs():
    m=Model('g_songs');
    for i,(x,z,ry) in enumerate(((-.004,-.002,.10),(.006,.004,-.14),(0,0,.02))):paper(m,.110,.150,TR(x,.002+.004*i,z)@RY(ry),0xf4e8ca if i<2 else 0xfaf2dc,0,curl=.004)
    for g in range(4):
        z0=-.052+g*.032
        for l in range(4):boxm(m,(.088,.0006,.0010),TR(0,.0118+.0015*abs(z0/.05),z0+l*.0044)@RY(.02),0x6a5a4a,0,ao=0)
        for k in range(6):x=-.036+k*.0145;zz=z0+((k*7+g*3)%5)*.0030;ball(m,.0034,hexc(0x2a2024),M=TR(x,.0128+.001*abs(z0/.05),zz)@Matrix.Diagonal((1.2,.25,.9,1)),seg=8,rows=4,ao=0);boxm(m,(.0009,.0006,.013),TR(x+.0034,.0128+.001*abs(z0/.05),zz-.007),0x2a2024,0,ao=0)
    return m.finish(reach=.02)
def g_hooks():
    m=Model('g_hooks');paper(m,.100,.080,TR(0,.001,0),0xe8d8b0,0,curl=.004);P=mt(SV)
    for i in range(5):
        x=-.034+i*.017;M=TR(x,.008,-.022);m.tube([M@V3(0,0,z) for z in(0,.02,.034)]+[M@V3(.0065-.0065*math.cos(q),0,.034+.0085*math.sin(q)) for q in[.4*j for j in range(1,9)]]+[M@V3(.0095,.001,.026)],.0014,6,P,angle=60);m.tube([M@V3(.0026*math.sin(q),0,-.0026+.0026*math.cos(q)) for q in[TAU*j/10 for j in range(11)]],.0009,5,P,angle=60)
    m.tube(spline([(-.05,.007,-.028),(-.02,.010,-.026),(.02,.007,-.028),(.05,.009,-.026)],5),.0013,5,hexc(0xc83a2a),angle=60);return m.finish(reach=.02)
def g_seeds():
    m=Model('g_seeds');M=TR(0,.004,0)@RX(-.0);O=[(-.036,-.050),(.036,-.050),(.036,.046),(-.036,.046)];m.loft([[V3(x*s,y,z*s) for x,z in outline_full(O,1)] for y,s in((0,.96),(.004,1),(.012,.94),(.014,.5),(.0145,.05))],lambda co,n,t:C(0xf0dfb4)*(.85+.2*n.y),angle=40);boxm(m,(.066,.004,.018),TR(0,.0125,-.040)@RX(-.1),0xe0c894,.001)
    for j in range(7):leafy2(m,TR(0,.0155,.004)@RY(TAU*j/7)@RX(-.04),.021,.0075,0xd84a8a,0xffa0c8,.02,5)
    ball(m,.0055,hexc(0xf8d040),M=TR(0,.016,.004)@Matrix.Diagonal((1,.4,1,1)),seg=10,rows=5);m.tube([(0,.0155,.016),(.004,.015,.036)],.0014,5,hexc(0x4a8a3a),ao=0)
    for x,z in((.050,.030),(.058,.040),(.046,.046),(.062,.026),(.054,.052)):ball(m,.0040,hexc(0x6a4424),M=TR(x,.003,z)@RY(x*90)@Matrix.Diagonal((1.5,.7,.8,1)),seg=8,rows=5)
    return m.finish(reach=.02)
def g_leaf():
    m=Model('g_leaf');pouch(m,Matrix(),.052,0x6a4426,0xb07a48,0xe8d2a0,.92,.46)
    for a,l in((.3,.05),(1.7,.046),(3.1,.052),(4.4,.045),(5.4,.05)):leafy(m,TR(.012*math.sin(a),.078,.012*math.cos(a))@RY(a)@RX(-.95),l,.014,0x5a6a2a,0xb0b85a)
    m.lathe([(0,.0),(.013,.001),(.0165,.012),(.0155,.026),(.0125,.026),(.0115,.012),(0,.010)],14,mt(WDc),M=TR(.066,.0,.040)@RX(.2),angle=45);m.tube(spline([(.066,.008,.052),(.056,.010,.072),(.026,.008,.088)],5),.0040,7,hexc(0x3a2a20),angle=60);return m.finish(reach=.03)
# ---------- things from the quests ----------
def sack(m,M,s,a,b,mark=None):
    pr=fold([(0,.0),(.10*s,.002),(.125*s,.05*s),(.115*s,.14*s),(.060*s,.21*s),(.045*s,.225*s)],3)+[(.070*s,.262*s),(.064*s,.266*s),(.03*s,.235*s)];m.lathe(pr,28,lambda co,n,t:lerp(C(a),C(b),.45+.4*n.y+.15*math.sin(t*1.7)),M=M,deform=lambda v,q:v*(1+.035*math.sin(q*6+v.y*9)*sstep(0,.2*s,v.y)),angle=70);m.tube([M@V3(.052*s*math.sin(q),.226*s+.004*s*q/TAU,.052*s*math.cos(q)) for q in[TAU*j/18 for j in range(37)]],.007*s,6,hexc(0x9a7444),angle=60)
def x_flour():
    m=Model('x_flour');sack(m,Matrix(),1.0,0xb8a27a,0xf4e8cc);label(m,[(.128,.03),(.128,.12)],0,.9,.040,.115,lambda u,v:C(0xb08040) if (abs(u)<.09 and v>-.7) or min(abs(v-.55*abs(u)-c) for c in(-.4,-.05,.3))<.10 and abs(u)<.6 else C(0xf4e8cc)*.98,off=.004,nx=16,ny=16);m.lathe([(.05,.0),(.03,.006),(0,.010)],14,hexc(0xfaf6ea),M=TR(.14,0,.06),angle=60);return m.finish(reach=.05)
def marble(m,M,r,a,b,c):ball(m,r,lambda co,n,t:lerp(lerp(C(a),C(b),sstep(-.2,.2,math.sin(math.atan2(n.x,n.z)*2+n.y*5))),C(c),sstep(.8,.95,math.sin(math.atan2(n.x,n.z)*2+n.y*5)))+C(0xffffff)*(.85*sstep(.90,.96,n.dot(V3(.45,.8,.4).normalized()))),M=M,seg=30,rows=18)
def x_marble(): m=Model('x_marble');marble(m,TR(0,.040,0),.040,0x1f5ad0,0x9adcff,0xffffff);return m.finish(reach=.03)
def x_lostmarble(): m=Model('x_lostmarble');marble(m,TR(0,.040,0),.040,0xc83a2a,0xffc05a,0x3a8a4a);return m.finish(reach=.03)
def x_sticks():
    m=Model('x_sticks')
    for i in range(5):
        M=TR(-.032+i*.016,.008+(.006 if i%2 else 0),(i%3-1)*.008)@RY((i-2)*.05);m.box((.012,.010,.150),mt((0x8a6238,0xe0b47a)),.002,M=M)
        for k in range(3+i%3*2):m.box((.0125,.004,.0024),hexc(0x4a2c18),0,M=M@TR(0,.0045,-.055+k*.013),ao=0)
    m.tube([V3(.044*math.cos(q),.012+.012*math.sin(q),.050) for q in[TAU*j/18 for j in range(19)]],.0028,6,hexc(0xb83a2a),angle=60);return m.finish(reach=.03)
def x_snare():
    m=Model('x_snare');P=mt(IR);k=16
    for s in(-1,1):
        m.tube([V3(s*.004+s*.070*math.sin(q),.014+.012*math.sin(q)*0,.070*math.cos(q)) for q in[math.pi*j/12 for j in range(13)]],.0058,7,P,angle=60)
        for j in range(1,9):q=math.pi*(j+.3)/9.4;m.lathe([(.0060,0),(0,.024)],4,mt(SV),M=TR(s*(.004+.070*math.sin(q)),.016,.070*math.cos(q))@RY(math.atan2(s*math.sin(q),math.cos(q)))@RX(-.18),angle=20)
    m.box((.160,.007,.014),P,.002,M=TR(0,.007,0));m.lathe([(0,.0),(.020,.0),(.022,.004),(.018,.006),(0,.007)],14,mt(CU),M=TR(0,.011,0),angle=35)
    for s in(-1,1):m.lathe([(.009,-.012),(.011,-.008),(.011,.008),(.009,.012)],10,P,M=TR(0,.012,.072*s)@RZ(math.pi/2),angle=35)
    for i in range(6):q=TAU/2;M=TR(.084+i*.013,.005,.004*math.sin(i*1.5))@(RX(math.pi/2) if i%2 else Matrix());m.tube([M@V3(.0085*math.cos(a),0,.0055*math.sin(a)) for a in[TAU*j/10 for j in range(11)]],.0020,5,P,angle=60)
    return m.finish(reach=.03)
def x_queensac():
    m=Model('x_queensac');fluff(m,TR(0,.050,0),.050,0x4a7a1a,0xc8e85a,3,1.0,20,12,.07,30)
    for i in range(6):a=TAU*i/6;m.tube([V3((.0515+.003*math.sin(q*3))*math.sin(q)*math.sin(a),.050-.0515*math.cos(q),(.0515+.003*math.sin(q*3))*math.sin(q)*math.cos(a)) for q in[lerp(.3,2.7,j/10) for j in range(11)]],.0022,5,hexc(0x6a2a5a),ao=.2,angle=60)
    m.tube(spline([(0,.096,0),(.010,.116,.004),(-.006,.130,.010)],5),lambda u:.013*(1-.45*u),10,lambda co,n,t:lerp(C(0x5a2a4a),C(0xb06a9a),.5+.5*n.y),angle=60);ball(m,.0075,hexc(0xd8f06a),M=TR(.020,.004,.056)@Matrix.Diagonal((1.3,.6,1,1)),seg=10,rows=6);return m.finish(reach=.03)
def x_strainer():
    m=Model('x_strainer');P=mt(CU);pr=[(.0,.030),(.040,.034),(.058,.056),(.066,.090),(.062,.110),(.056,.112),(.058,.090),(.050,.060)];m.lathe(pr[1:],26,P,angle=50,caps=False);m.lathe([(.044,.034),(.047,.036),(.044,.040)],26,mt(IR),angle=40,caps=False)
    m.tube(spline([(.060,.080,0),(.090,.096,0),(.118,.112,0),(.122,.106,0)],6),lambda u:lerp(.013,.008,u),10,P,angle=60);m.tube([V3(0,.108+.052*math.sin(q),.058*math.cos(q)) for q in[math.pi*j/14 for j in range(15)]],.0036,7,mt(IR),angle=60);m.tube([V3(0,.1595,z) for z in(-.018,.018)],.0068,9,mt(WDc),angle=60);return m.finish(reach=.04)
def charmstr(m,items,col=0x7a4a2a):
    P=spline([(-.050,.006,-.030),(-.056,.006,.020),(-.026,.006,.050),(.026,.006,.050),(.056,.006,.020),(.050,.006,-.030),(.0,.006,-.056),(-.050,.006,-.030)],6);m.tube(P,.0026,6,hexc(col),angle=60)
def x_bonecharm():
    m=Model('x_bonecharm');charmstr(m,0);bone(m,(-.026,.010,.050),(.026,.010,.056),.0058)
    for x,z,c in((-.040,.040,0x3a8a9a),(.040,.040,0xb83a2a),(-.056,.014,0xe0b04a),(.056,.014,0xe0b04a)):ball(m,.0072,hexc(c),M=TR(x,.007,z),seg=10,rows=6)
    m.tube([V3(0,.008,.056),V3(0,.006,.080)],.0020,5,hexc(0x7a4a2a));curved(m,[(0,.007,.078),(.004,.007,.092),(.014,.006,.104)],lambda u:.0065*(1-u)**.6+.0006,0xc8a878,0xfffaec);return m.finish(reach=.03)
def x_brincharm():
    m=Model('x_brincharm');charmstr(m,0,0x3a5a7a);S=mt(BN);ball(m,.024,S,M=TR(0,.018,.056)@Matrix.Diagonal((1,.7,1,1)),seg=16,rows=10);m.tube([(0,.014,.070),(0,.012,.094)],lambda u:.013*(1-.4*u),10,S,angle=60)
    for s in(-1,1):ball(m,.0070,hexc(0x2a8ac8),M=TR(.010*s,.029,.060)@Matrix.Diagonal((1,.6,1.1,1)),seg=10,rows=6);curved(m,[(.016*s,.022,.046),(.034*s,.026,.036),(.042*s,.030,.018)],lambda u:.0062*(1-u)**.6+.0008,0x8a6a44,0xf0e0c0)
    for i in range(3):M=TR(-.016+.016*i,.006,.094+.006*(i==1));feather(m,M@RY((i-1)*.35),.05,.0075,(0x3a7ad0,0xf0e8d8,0xd85a3a)[i],(0x1f4a9a,0xc8b89a,0x9a3a20)[i])
    return m.finish(reach=.03)
def x_crowfeather(): m=Model('x_crowfeather');feather(m,TR(-.010,.010,-.12)@RY(.10),.26,.034,0x2a2a3a,0x50506c,0x9a9aa6);return m.finish(reach=.03)
def x_hollowfeather():
    m=Model('x_hollowfeather');feather(m,TR(-.010,.010,-.11)@RY(.10),.22,.030,0xc87a3a,0xf8e0b0,0xf0e6cc,1);m.tube([V3(.004*math.sin(q)-.010,.0102+.004*math.cos(q),-.128+.0016*q) for q in[j*.5 for j in range(26)]],.0018,5,hexc(0x2f8a9a),angle=60)
    for i,c in enumerate((0x2f8a9a,0xc83a2a,0xf0c040)):ball(m,.0058,hexc(c),M=TR(-.016+.006*i,.006,-.146-.012*i),seg=9,rows=6)
    return m.finish(reach=.03)
def x_admtoken():
    m=Model('x_admtoken');M=TR(0,.004,0);m.lathe([(0,-.004),(.040,-.004),(.043,-.002),(.043,.003),(.040,.005),(.034,.0035),(0,.0035)],8,mt(BR),M=M@RY(TAU/16),angle=25);P=hexc(0x1f4a7a);m.tube([(0,.0082,-.020),(0,.0082,.022)],.0030,6,P,angle=60,ao=0);m.tube([(-.012,.0082,-.010),(.012,.0082,-.010)],.0026,6,P,angle=60,ao=0);m.tube([V3(.020*math.sin(q),.0082,.004+.018*math.cos(q)) for q in[lerp(-1.35,1.35,j/12) for j in range(13)]],.0030,6,P,angle=60,ao=0);m.tube([V3(.0055*math.sin(q),.0082,-.0255+.0055*math.cos(q)) for q in[TAU*j/12 for j in range(13)]],.0018,5,P,angle=60,ao=0)
    m.tube(spline([(0,.008,-.040),(-.018,.004,-.058),(-.050,.003,-.052),(-.062,.003,-.022)],6),.0036,6,hexc(0x2a5a9a),angle=60);return m.finish(reach=.02)
def x_redds():
    m=Model('x_redds');curved(m,[(0,0,0)]+[(.0,.0,.0001)],lambda u:.001,0,0) if 0 else None;book(m,(.150,.036,.200),0x2a4a5a,0x4a7a8a,strap=0x6a4426,wet=1);return m.finish(reach=.04)
def book(m,S,a,b,strap=None,wet=0,corners=None,clasp=None,emb=None,M=None,pages=0xf4e8cc,bands=3,ribbon=None,worn=0,thick=.004):
    M=M or Matrix();w,h,l=S;k=C(a);k2=C(b);cv=lambda co,n,t:lerp(k,k2,.40+.45*n.y+.12*n.x+(.10*noise(co,40+wet*30) if wet or worn else .04*noise(co,90)))
    for y in(thick/2,h-thick/2):m.box((w,thick,l),cv,.0014,M=M@TR(0,y,0))
    R=[]                                  # spine, rounded
    for z in(-l/2,l/2):R.append([V3(-w/2-.010*math.sin(math.pi*j/8),lerp(.0,h,j/8),z) for j in range(9)]+[V3(-w/2+.004,lerp(h,.0,j/4),z) for j in range(5)])
    m.loft(R,cv,M=M,angle=50)
    m.box((w-.012,h-thick*2,l-.012),lambda co,n,t:C(pages)*(.80+.16*math.sin((M.inverted()@co).y*2400)+.12*n.y),.0008,M=M@TR(-.001,h/2,0))
    for i in range(bands):
        z=lerp(-l*.34,l*.34,i/max(1,bands-1));m.loft([[V3(-w/2-(.0125 if e else .010)*math.sin(math.pi*j/8)-.0008,lerp(-.0004,h+.0004,j/8),z+d) for j in range(9)] for d,e in((-.004,0),(-.002,1),(.002,1),(.004,0))],hexc(b if not corners else corners),M=M,angle=60,caps=False,closed=False)
    if corners:
        for x in(-1,1):
            for z in(-1,1):
                if x<0:continue
                plate(m,[(0,0),(-.026,0),(0,-.026)] if z>0 else [(0,0),(0,.026),(-.026,0)],0,.0016,mt((lerp_hex(corners,.6),corners)),M=M@TR(w/2+.0008,h,-z*(l/2+.0008))@RX(-math.pi/2),bevel=.0004)
    if clasp:m.box((.016,h+.004,.018),mt((lerp_hex(clasp,.55),clasp)),.002,M=M@TR(w/2,h/2,0));m.box((.030,.0026,.012),mt((lerp_hex(clasp,.55),clasp)),.0008,M=M@TR(w/2-.014,h+.001,0))
    if strap:
        for z in(-l*.26,l*.26) if strap is not True else ():m.box((w+.004,h+.004,.013),hexc(strap),.0014,M=M@TR(.001,h/2,z));m.box((.010,.0036,.017),hexc(0xd8b04a),.0008,M=M@TR(w*.18,h+.003,z))
    if ribbon:m.loft([[V3(.01+e,lerp(h*.62,.002,sstep(0,.7,u))+.0008*s,l/2-.006+u*.045) for e,s in((-.005,-1),(.005,-1),(.005,1),(-.005,1))] for u in(0,.15,.4,.7,1)],hexc(ribbon),M=M,angle=60)
    if emb:emb(M@TR(.004,h,0)@RX(-math.pi/2))
def x_tidepearl(): m=Model('x_tidepearl');ball(m,.036,lambda co,n,t:lerp(lerp(C(0x3a7ab8),C(0xc8f4f0),.5+.5*n.y+.2*math.sin(co.x*90+co.y*60)),C(0xf0d8ff),.35+.35*n.x)+C(0xffffff)*(.7*sstep(.88,.97,n.dot(V3(.4,.85,.35).normalized()))),M=TR(0,.040,0),seg=26,rows=16);[m.tube(spline([(.020*math.sin(a),.004,.020*math.cos(a)),(.046*math.sin(a),.014,.046*math.cos(a)),(.050*math.sin(a+.5),.034,.050*math.cos(a+.5)),(.040*math.sin(a+.9),.050,.040*math.cos(a+.9))],5),lambda u:.0085*(1-u)**.7+.0008,8,lambda co,n,t:lerp(C(0x1f5a7a),C(0x8adcd8),.5+.5*n.y),angle=60) for a in(0,1.26,2.5,3.77,5.03)];return m.finish(reach=.03)
def x_woodmuddle(): m=Model('x_woodmuddle');curved(m,[(-.085,.014,-.01),(-.02,.014,.0),(.05,.014,.006)],lambda u:.0095+.0035*math.sin(u*8)**2,0x8a5a30,0xd8a468);m.lathe([(0,-.004),(.017,-.004),(.021,.004),(.021,.026),(.016,.036),(0,.037)],14,lambda co,n,t:lerp(C(0x7a4a26),C(0xc88a50),.5+.5*n.y+.1*math.sin(t*2)),M=TR(.050,.021,.006)@RY(math.pi/2)@RX(math.pi/2),angle=45);ball(m,.0135,mt(WDc),M=TR(-.088,.014,-.010),seg=12,rows=7);return m.finish(reach=.03)
def x_goodrod():
    m=Model('x_goodrod');P=[(-.21,.008,.06),(-.08,.010,.02),(.08,.012,-.01),(.23,.018,-.03)];curved(m,P,lambda u:lerp(.0066,.0022,u),0x9a5a2c,0xe8b070,11);m.tube([V3(*P[0]).lerp(V3(*P[1]),u) for u in(-.04,.2,.5)],.0098,10,lambda co,n,t:lerp(C(0x9a7a50),C(0xe8cf9a),.5+.5*noise(co,200)),angle=60)
    M=TR(-.115,.022,.030)@RX(math.pi/2);m.lathe([(0,-.011),(.017,-.011),(.017,-.008),(.010,-.007),(.010,.007),(.017,.008),(.017,.011),(0,.011)],16,mt(BR),M=M,angle=35);m.tube(spline([(.23,.018,-.03),(.236,.006,.004),(.215,.003,.042),(.190,.004,.052)],6),.0011,5,hexc(0xf0ece0),ao=.2);ball(m,.0085,lambda co,n,t:C(0xd8342a) if (co.y>.008) else C(0xf6f2ea),M=TR(.188,.0085,.052),seg=12,rows=8);m.tube([(.176,.004,.055),(.168,.003,.058),(.166,.003,.050),(.172,.004,.048)],.0011,5,mt(IR));return m.finish(reach=.03)
def x_newsail(): m=Model('x_newsail');folded(m,.200,.130,.060,5,0xd8ccb0,0xfffaea);[m.tube([V3(x,-.0,.066) if 0 else V3(x,y,z) for y,z in((.0,.068),(.030,.069),(.061,.066),(.063,0),(.061,-.066),(.030,-.069),(.0,-.068))],.0042,6,hexc(0xb88a50),angle=60) for x in(-.055,.055)];[m.lathe([(.0045,0),(.0065,.0012),(.0045,.0022)],10,mt(BR),M=TR(-.075+i*.03,.0615,.054),angle=40,caps=False) for i in range(6)];return m.finish(reach=.04)
def x_bell():
    m=Model('x_bell');pr=fold([(.300,.0),(.290,.030),(.225,.090),(.190,.200),(.170,.300),(.120,.350),(.040,.370),(0,.372)],3);m.lathe(pr,36,lambda co,n,t:lerp(lerp(C(0x3f7a62),C(0x9ad0b0),.5+.4*n.y+.3*noise(co,9)),C(0xb8803a),.55*sstep(.1,.35,noise(co,6,4))),angle=60);m.lathe([(.295,.004),(.262,.010),(.200,.090),(.0,.200)],30,hexc(0x2a4a3e),angle=60,caps=False)
    for y in(.105,.285):m.lathe([(rad_at(pr,y)+.001,y-.008),(rad_at(pr,y)+.010,y),(rad_at(pr,y+.008),y+.008)],36,mt((0x5a8a70,0xb8e0c0)),angle=50,caps=False)
    m.tube([V3(.052*math.cos(q),.375+.052*math.sin(q),0) for q in[lerp(-.3,math.pi+.3,j/14) for j in range(15)]],.017,9,mt((0x3f6a54,0x9ac8a8)),angle=60);ball(m,.045,mt(IR),M=TR(0,.010,.0),seg=14,rows=9);return m.finish(reach=.15)
def x_ribbon():
    m=Model('x_ribbon');A=lambda co,n,t:lerp(C(0x1f4ac0),C(0x7ab8ff),.5+.5*n.y)
    for s in(-1,1):
        m.loft([[V3(s*(.004+.052*math.sin(math.pi*u)),.012+.022*math.sin(TAU*u)*s*0+.020*math.sin(TAU*u),w+ .004*math.sin(u*6)) for w in(-.013,.013)]+[V3(s*(.004+.050*math.sin(math.pi*u)),.0105+.018*math.sin(TAU*u),w) for w in(.013,-.013)] for u in[j/16 for j in range(17)]],A,angle=60);m.loft([[V3(s*(.004+.06*u)+w*.4*s,.008*(1-u)+.0012+.004*math.sin(u*9),.012+.075*u+w) for w in(-.011,.011)]+[V3(s*(.004+.06*u)+w*.4*s,.008*(1-u)+.0002+.004*math.sin(u*9),.012+.075*u+w) for w in(.011,-.011)] for u in[j/10 for j in range(11)]],A,angle=60)
    ball(m,.0105,A,M=TR(0,.012,0)@Matrix.Diagonal((1,.9,1.3,1)),seg=12,rows=7);return m.finish(reach=.03)
def x_star():
    m=Model('x_star');P=starpts(.170,5,.50);
    for s in(-1,1):m.loft([[V3(x,.0,z) for x,z in P],[V3(x*.0001,s*.062,z*.0001) for x,z in P]],lambda co,n,t:lerp(C(0xf0b020),C(0xfffbd0),(.35 if t%2 else .85)),caps=False,angle=5,M=TR(0,.075,0)@RX(.35))
    for a,r in((.4,.21),(2.2,.23),(4.0,.20),(5.3,.22)):plate(m,starpts(.022,4,.25),-.001,.001,hexc(0xfff6c0),M=TR(r*math.sin(a),.05+.05*(r-.2)*20*0+.06,r*math.cos(a))@RX(-.4),bevel=.0003,ao=0)
    return m.finish(reach=.06,strength=.3)
def x_goldcarp():
    m=fish('x_goldcarp',.52,.105,0xd88a10,0xffe88a,0xffb82a,0xfff6c8);return m if hasattr(m,'data') else m.finish(reach=.05)
def x_collar():
    m=Model('x_collar');m.lathe([(.058,-.010),(.0615,-.011),(.0615,.011),(.058,.010)],30,lambda co,n,t:lerp(C(0xb87a14),C(0xffe48a),.5+.5*n.y+.2*n.z),M=TR(0,.012,0),angle=40,caps=False);m.lathe([(.058,.010),(.055,.010),(.055,-.010),(.058,-.010)],30,hexc(0x9a3a3a),M=TR(0,.012,0),angle=40,caps=False)
    for i in range(10):a=TAU*i/10+.3;stud(m,RY(a)@TR(0,.012,.0612)@RX(math.pi/2),.0052,None,hexc([0xd83a4a,0x3a8ad8][i%2]))
    m.lathe([(0,-.0015),(.0135,-.0015),(.0135,.0015),(0,.0015)],14,mt(GD),M=TR(0,.004,.078)@RX(-.35),angle=30);boxm(m,(.020,.012,.006),TR(0,.012,.064),0xf0c050,.002);return m.finish(reach=.03)
def x_boot():
    m=Model('x_boot');n=16;R=[]
    for y,x0,x1,w in((.002,-.040,.100,.036),(.010,-.044,.108,.040),(.030,-.042,.104,.040),(.052,-.040,.078,.038),(.070,-.038,.048,.036),(.090,-.038,.036,.035),(.130,-.040,.036,.036),(.170,-.044,.040,.040),(.190,-.046,.042,.042)):R.append([V3((x0+x1)/2+(x1-x0)/2*math.cos(q),y,w*math.sin(q)*(1 if math.cos(q)<.2 else .92)) for q in[TAU*j/n for j in range(n)]])
    m.loft(R,lambda co,nn,t:lerp(C(0x4a3020),C(0x9a6a40),.4+.4*nn.y+.25*nn.z+.2*noise(co,20)),angle=60,caps=False);m.loft([[V3((p.x-.030)*k+.030,.186-.03*(1-k)*3,p.z*k) for p in R[-1]] for k in(.98,.86,.80)],hexc(0x2a1a12),caps=True,angle=60);m.loft([[V3(p.x*1.05,y,p.z*1.08) for p in R[1]] for y in(0,.010)],hexc(0x2a1c14),angle=30)
    m.lathe([(.040,-.012),(.046,-.010),(.046,.010),(.040,.012)],n,lambda co,nn,t:lerp(C(0x7a4a2c),C(0xb8804c),.5+.5*nn.y),M=TR(-.003,.180,0)@Matrix.Diagonal((1.02,1,1.0,1)),angle=40,caps=False)
    for i in range(4):m.tube([(.062-.012*i,.060+.016*i*1.1,-.018),(.066-.012*i,.066+.016*i*1.1,0),(.062-.012*i,.060+.016*i*1.1,.018)],.0026,5,hexc(0xe0c896),angle=60)
    leafy(m,TR(-.03,.19,.01)@RX(-.6)@RY(.5),.05,.010,0x4a7a4a,0x8ab87a);return m.finish(reach=.06)
def x_vi_laundry_note():
    m=Model('x_vi_laundry_note');paper(m,.092,.120,TR(0,.002,0),0xf6ead0,7,0x3a4a8a,curl=.006,seed=4)
    for s in(-1,1):m.box((.0058,.0075,.062),lambda co,n,t:lerp(C(0x9a6a3a),C(0xe2b67a),.5+.5*n.y),.0014,M=TR(.0,.0,0)@TR(-.018,.0065+.0050*s,-.050)@RX(.05*s))
    m.tube([V3(-.018+.0060*math.sin(q),.0065+.0100*math.cos(q),-.054) for q in[TAU*j/14 for j in range(15)]],.0011,5,mt(SV),ao=0);return m.finish(reach=.02)
def x_ford_cart_receipt():
    m=Model('x_ford_cart_receipt');paper(m,.060,.150,TR(0,.002,0),0xeadcb4,8,0x4a3a2a,curl=.007,seed=8,edge=1);M=TR(.004,.0052,-.050)@RX(-math.pi/2);ink=hexc(0xa83a2a)
    m.tube([M@V3(.016*math.sin(q),.016*math.cos(q),0) for q in[TAU*j/20 for j in range(21)]],.0013,4,ink,ao=0,angle=60);m.tube([M@V3(.004*math.sin(q),.004*math.cos(q),0) for q in[TAU*j/10 for j in range(11)]],.0012,4,ink,ao=0,angle=60)
    for i in range(6):a=TAU*i/6;m.tube([M@V3(.004*math.sin(a),.004*math.cos(a),0),M@V3(.0155*math.sin(a),.0155*math.cos(a),0)],.0011,4,ink,ao=0)
    return m.finish(reach=.02)
def x_cat_apple_bill():
    m=Model('x_cat_apple_bill');paper(m,.100,.134,TR(0,.002,0),0xf4e8cc,6,0x4a2f26,curl=.005,seal=0x9a2430,seed=11,head=0);M=TR(-.030,.0052,-.050)@RX(-math.pi/2);ap=[(0,.008),(.007,.011),(.0125,.004),(.010,-.008),(.004,-.012),(-.004,-.012),(-.010,-.008),(-.0125,.004),(-.007,.011)]
    m.loft([[M@V3(x*k,y*k,z) for x,y in spline2(ap)] for k,z in((1,0),(.9,.0014),(.1,.0018))],lambda co,n,t:lerp(C(0xa8242a),C(0xe85a44),.5+.4*n.y+.2*n.z),angle=50,ao=0);m.tube([M@V3(0,.008,.001),M@V3(.002,.016,.001)],.0011,5,hexc(0x5a3a1c),ao=0);leafy2(m,M@TR(.002,.013,.0012)@RZ(-1.1)@RX(-math.pi/2),.011,.0042,0x4a8a30,0x7cc050,cup=.05,n=5);return m.finish(reach=.02)
def spline2(P,k=3):
    n=len(P);o=[]
    for i in range(n):
        a,b,c,d=[P[(i+j)%n] for j in(-1,0,1,2)]
        for q in range(k):t=q/k;o.append(tuple(.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t**3) for e in(0,1)))
    return o
def x_props():
    m=Model('x_props');rnd=random.Random(6);r=.036
    for row,(n,y) in enumerate(((4,r),(3,r*2.73),(2,r*4.46))):
        for i in range(n):
            x=(i-(n-1)/2)*2*r*1.01;z=rnd.uniform(-.014,.014);a=rnd.uniform(0,TAU);bk=lambda co,nn,t,a=a:lerp(C(0x5e3f24),C(0x9a6f42),.45+.35*nn.y+.25*math.sin(co.z*60+a))
            m.lathe([(r*.90,-.26),(r,-.250),(r*.97,-.10),(r,.05),(r*.98,.250),(r*.90,.26)],12,bk,M=TR(x,y,z)@RX(math.pi/2),caps=False,deform=lambda v,q:v+V3(v.x,0,v.z)*.05*noise(v+V3(a,a,a),24),angle=50)
            for s in(-1,1):m.lathe([(r*.90,0),(r*.60,.0010),(0,.0012)],12,lambda co,nn,t,s=s:lerp(C(0xc89a5c),C(0xf0cf96),.5+.5*math.sin(math.hypot(co.x-x,co.y-y)*900)),M=TR(x,y,z+.260*s)@RX(math.pi/2*s),angle=60)
    H=[(-4.15*r,.2*r),(-4.15*r,1.6*r),(-2.2*r,5.0*r),(-1.0*r,5.55*r),(1.0*r,5.55*r),(2.2*r,5.0*r),(4.15*r,1.6*r),(4.15*r,.2*r),(3.4*r,-.04*r),(-3.4*r,-.04*r)]
    for z in(-.135,.135):
        for d in(-.0065,.0065):P=[V3(x*1.01,y*1.01,z+d) for x,y in H];m.tube(P+[P[0]],.0060,7,lambda co,n,t:lerp(C(0x9a7a44),C(0xe2c688),.5+.3*n.y+.25*math.sin((co.x+co.y+co.z)*520)),angle=60)
        ball(m,.014,lambda co,n,t:lerp(C(0xa8884e),C(0xe6cc90),.5+.5*n.y),M=TR(.006,5.68*r,z),seg=10,rows=6)
    return m.finish(reach=.06)
def x_wardbook():
    m=Model('x_wardbook');book(m,(.096,.030,.128),0x17141c,0x3c3546,bands=3,pages=0xe4d6b4);st=lambda co,n,t:lerp(C(0xa8946a),C(0xe8dab4),.5+.5*n.y)
    for P in([(-.060,.0315,0),(.0495,.0315,0),(.0495,-.0015,0),(-.060,-.0015,0),(-.060,.0315,0)],[(0,.0315,-.0655),(0,.0315,.0655),(0,-.0015,.0655),(0,-.0015,-.0655),(0,.0315,-.0655)]):m.tube([V3(*p) for p in P],.0019,6,st,ao=0,angle=60)
    m.lathe([(.017,0),(.0185,.0022),(.0155,.0046),(.0130,.0034),(0,.0032)],18,lambda co,n,t:C(0xa8242c)*(.85+.35*n.y),M=TR(0,.0312,0),deform=lambda v,a:v*(1+.07*math.sin(a*5)+.04*math.sin(a*3)),angle=40)
    for i in range(4):a=TAU*i/4+.4;m.tube([TR(0,.0348,0)@V3(.003*math.sin(a),0,.003*math.cos(a)),TR(0,.0348,0)@V3(.010*math.sin(a),0,.010*math.cos(a))],.0010,4,hexc(0xe86a5a),ao=0)
    for s in(-1,1):m.tube([V3(.014*s,.033,.004),V3(.030*s,.0325,.022),V3(.026*s,.0325,.036)],.0017,5,st,ao=0)
    return m.finish(reach=.03)
def x_floodmark():
    m=Model('x_floodmark');w,h=.190,.150;nx,ny=26,20;z=lambda x,y:.010*(2*x/w)**4+.002*math.sin(y*40);dig={'6':[(.8,1),(.2,.8),(0,.35),(.2,0),(.7,0),(.9,.28),(.7,.55),(.1,.45)],'1':[(.2,.75),(.55,1),(.55,0)]}
    V=[V3(x,z(x,y)+.002,y) for y in[lerp(-h/2,h/2,i/ny) for i in range(ny+1)] for x in[lerp(-w/2,w/2,j/nx) for j in range(nx+1)]];n0=len(V);F=[(i*(nx+1)+j,(i+1)*(nx+1)+j,(i+1)*(nx+1)+j+1,i*(nx+1)+j+1) for i in range(ny) for j in range(nx)]
    rub=lambda co,n,t:lerp(C(0xeee2c2),C(0x3a3836),min(1,max(0,sstep(.0,.030,min(w/2-abs(co.x),h/2-abs(co.z))+.012*noise(co,60))*(.62+.55*noise(co,110)+.25*noise(co,40))))) if n.y>0 else C(0xeee2c2)
    E=[(i,i+1) for i in range(nx)]+[(ny*(nx+1)+i+1,ny*(nx+1)+i) for i in range(nx)]+[((i+1)*(nx+1),i*(nx+1)) for i in range(ny)]+[(i*(nx+1)+nx,(i+1)*(nx+1)+nx) for i in range(ny)];m.mesh(V+[v-V3(0,.0016,0) for v in V],F+[tuple(n0+i for i in f[::-1]) for f in F]+[(b,a,a+n0,b+n0) for a,b in E],rub,angle=40);lt=hexc(0xf4ead0);G=lambda x,y:V3(x,z(x,y)+.0036,y)
    m.tube([G(lerp(-.078,.078,i/12),.026+.0015*math.sin(i)) for i in range(13)],.0030,5,lt,ao=0,squash=.35,angle=60)
    m.tube([G(-.078+.006*i,.026+(.007 if i%2 else 0)) for i in range(5)],.0014,4,lt,ao=0)
    x=-.032;m.tube([G(x-.010,-.040),G(x-.013,-.030)],.0022,4,lt,ao=0)
    for ch in '61':m.tube([G(x+a*.030,.004-b*.044) for a,b in(spline2o(dig[ch]) if ch=='6' else dig[ch])],.0030,5,lt,ao=0,squash=.4,angle=60);x+=.036
    return m.finish(reach=.03)
def spline2o(P,k=4):return [(p.x,p.y) for p in spline([(a,b,0) for a,b in P],k)]
