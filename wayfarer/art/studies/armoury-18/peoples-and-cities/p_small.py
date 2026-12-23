# Build 16.44: the small things people carry, ride and leave about (g_, always there), the coast's and the Reach's odds and ends (k_, x_), and the fallen Vale (r_, fall.bin). Metres, floor 0, front +z.
from p_fort import *
def xf(m,fn,M):       # draw fn's parts, then move them by M
    n=len(m.parts);fn(m)
    for ob,*_ in m.parts[n:]:ob.data.transform(M)
# ---- the glider: hung from the hands 0.62 under its keel, flying towards +z ----
def g_glider():
    m=M_('g_glider');m.reach=.25;CAN=0xefe6cf
    def P(s,u,v,o=0):x=1.44*u;zf=.68-.16*u**2.2;zb=-.90+.22*u+.10*abs(math.sin(math.pi*3*u))-.02;return V3(s*x,.135*x-.05*u*u+.085*math.sin(math.pi*v)*(.35+.65*abs(math.sin(math.pi*3*u)))*(1-.35*u)+o,lerp(zf,zb,v))
    for s in(-1,1):
        G=[[P(s,i/12,j/6) for j in range(7)] for i in range(13)];m.loft([[q+V3(0,.007,0) for q in r]+[q-V3(0,.007,0) for q in r[::-1]] for r in G],lambda co,n,t:C(CAN)*lerp(.60,1.12,sstep(-.9,.9,n.y))*(1+.05*noise(co,6))*(1-.10*(1-abs(math.sin(math.pi*3*min(1,abs(co.x)/1.44)))**.4)),angle=50)
        for u0,u1,v0,v1,c in((.44,.80,.14,.50,0xb8483a),(.12,.36,.50,.78,0xd9a441)) if s>0 else ((.28,.62,.44,.80,0x3a62a8),(.70,.92,.16,.42,0xd9a441)):
            for o,sg in((.0125,1),(-.0125,-1)):
                N=3;V=[P(s,lerp(u0,u1,i/N),lerp(v0,v1,j/N),o) for i in range(N+1) for j in range(N+1)];F=[(i*4+j,i*4+j+1,i*4+j+5,i*4+j+4) for i in range(N) for j in range(N)];F=[tuple(f[::-1]) for f in F] if (s>0)==(sg>0) else F;raw(m,V,[t for f in F for t in((f[0],f[1],f[2]),(f[0],f[2],f[3]))],lambda co,n,t,c=c:C(c)*lerp(.72,1.12,sstep(-.9,.9,n.y)))
            E_=[(u0,v0,u1,v0),(u1,v0,u1,v1),(u1,v1,u0,v1),(u0,v1,u0,v0)]
            for a,b,c_,d in E_:
                k=max(3,int(abs(a-c_)*22+abs(b-d)*20))
                for i in range(k):q=(i+.5)/k;p=P(s,lerp(a,c_,q),lerp(b,d,q),.016);m.box((.030,.006,.010) if (i%2) else (.010,.006,.030),flat3(0x4a3a2c),bevel=0,M=TR(*p)@RY(.785),ao=0)
        for i in range(1,5):u=i/4*.98;tb(m,[tuple(P(s,u,v,-.022)) for v in(0,.25,.5,.75,1)],.012,OAK,5,2)
        m.tube([P(s,u,0,-.004) for u in [k/10 for k in range(11)]],lambda t:lerp(.032,.020,t),7,wd(OAK),angle=60)
        for u in(.06,.33,.66,.96):q=P(s,u,0,-.004);m.tube([q+V3(.0,.040*math.cos(a),.040*math.sin(a))+V3(s*.045*(a/TAU/2-.5),0,0) for a in [TAU*2*k/14 for k in range(15)]],.007,4,flat3(0x6a4a30),angle=80,ao=.3)
        tb(m,[(s*.06,-.07,.05),(s*.57,-.62,.10)],.021,OAK,6,1);tb(m,[(s*.10,-.60,.10),(s*.40,-.60,.10)],.031,0x7a4a30,7,1);tb(m,[(s*.72,.07,.12),(s*.52,-.55,.10)],.006,0xcbb890,4,1)
        for k in range(3):p=P(s,.98,.5+.18*k);PW.leafy(m,m.mesh([p,p+V3(s*.03,0,-.03),p+V3(s*(.10+.03*k),-.02,-.30),p+V3(s*(.05+.02*k),-.03,-.52)],[(0,1,2,3)],flat3((0xb8483a,0xd9a441,0x3a62a8)[k]),ao=0,angle=80))
    tb(m,[(0,-.055,.86),(0,-.05,.3),(0,-.05,-.6),(0,-.03,-1.02)],.034,OAK,8,3);tb(m,[(-.62,-.62,.10),(.62,-.62,.10)],.024,OAK,8,1)
    ro(m,[(.034,0),(.050,.03),(.046,.09),(.024,.15),(0,.17)],(0,-.055,.84),0x8a5a34,9,None,RX(math.pi/2));[ro(m,[(.040,-.03),(.046,-.02),(.046,.02),(.040,.03)],(0,-.052,z),IR,10,irn(),RX(math.pi/2)) for z in(.62,-.10,-.82)]
    return m
def g_kite():       # quartered: 0 and 1; string to -z... a diamond .88 across, its tail hanging
    m=M_('g_kite');h=.45
    for k,(a,b) in enumerate((((0,h),(h,0)),((h,0),(0,-h)),((0,-h),(-h,0)),((-h,0),(0,h)))):
        N=3;G=[[(lerp(0,lerp(a[0],b[0],j/N),i/N),lerp(0,lerp(a[1],b[1],j/N),i/N),.05*math.sin(math.pi*i/N)*(.4+.6*math.sin(math.pi*j/N))) for j in range(N+1)] for i in range(N+1)];sheet(m,G,lambda co,n,t:lerp(.80,1.12,sstep(-.5,.9,n.z)),zone=k%2,th=.008)
    tb(m,[(0,h+.01,-.012),(0,0,-.03),(0,-h-.01,-.012)],.011,OAK,5,3);tb(m,[(-h-.01,0,-.012),(0,0,-.05),(h+.01,0,-.012)],.011,OAK,5,3);m.tube([V3(.45*x,.45*y,.0) for x,y in((0,1),(1,0),(0,-1),(-1,0),(0,1))],.007,4,flat3(0xf0e8d4),angle=30,ao=0)
    T=spline([V3(0,-h,-.01)]+[V3(.09*math.sin(i*1.3),-.55-.24*i,.02*math.cos(i)) for i in range(5)]+[V3(-.05,-1.72,0)],4);PW.leafy(m,m.tube(T,.006,4,flat3(0xf0e8d4),angle=80,ao=0))
    for i in range(5):
        p=V3(.09*math.sin(i*1.3),-.55-.24*i,.02*math.cos(i))
        for s in(-1,1):M=TR(*p)@RZ((.5 if i%2 else -.5));m.mesh([M@V3(0,0,-.012),M@V3(s*.10,.045,0),M@V3(s*.10,-.045,0),M@V3(0,0,.012)],[(0,1,3),(3,1,2),(0,2,1),(0,3,2)],lambda co,n,t:1.05,zone=i%2,angle=20,ao=0)
    return m
def g_hook():       # a hooking-post, 4.6 m: a trimmed trunk, a yoke across it, two brass rings and a vine
    m=BM('g_hook',.5);PW.bole(m,[(0,-.2,0),(.03,1.2,.02),(-.02,2.8,-.02),(0,4.62,0)],.20,.135,0x4a3420,0x9a7448,n=11,k=5,roots=5,flare=.7,ridge=.06)
    for y in(.95,2.55,3.72):m.lathe([(.185-.012*y,y-.07),(.200-.012*y,y-.05),(.200-.012*y,y+.05),(.185-.012*y,y+.07)],12,flat3(0xc8a064),caps=False,angle=30)
    bx(m,(1.62,.17,.17),(0,4.30,0),0x7a5432,bev=.03);[bx(m,(.05,.23,.23),(s*.80,4.30,0),IR,bev=.015,paint=irn()) for s in(-1,1)];ro(m,[(.14,0),(.15,.03),(.06,.12),(0,.14)],(0,4.60,0),0x6a4628,10)
    for i in range(22):
        a=i*.62;p=V3(.155*math.sin(a),4.12+.017*i,.155*math.cos(a))
        if i:tb(m,[tuple(q),tuple(p)],.016,0xc8a878,5,1)
        q=p
    for s in(-1,1):
        m.tube([V3(s*.65,4.30+.115*math.cos(t),.115*math.sin(t)) for t in [TAU*k/12 for k in range(13)]],.022,6,irn(),angle=60);m.tube([V3(s*.65+.22*math.sin(t),4.03+.22*math.cos(t),0) for t in [TAU*k/18 for k in range(19)]],.044,8,brs(0xd9a441),angle=70)
    P=[V3((.20-.012*y)*1.06*math.sin(a),y,(.20-.012*y)*1.06*math.cos(a)) for y,a in [(.02+3.7*i/40,i*.42) for i in range(41)]];m.tube(P,.020,5,wd(0x4a8a3a),angle=70)
    for i in range(2,40,2):p=P[i];a=i*.42;leafy(m,raw(m,[p,p+V3(.10*math.cos(a)+.07*math.sin(a),.05,-.10*math.sin(a)+.07*math.cos(a)),p+V3(.17*math.sin(a),-.06,.17*math.cos(a)),p+V3(-.10*math.cos(a)+.07*math.sin(a),.02,.10*math.sin(a)+.07*math.cos(a))],[(0,2,1),(0,3,2),(0,1,2),(0,2,3)],lambda co,n,t:C((0x3f8a3a,0x7ac85a)[t%2])))
    for i in range(4):a=i*1.6+.5;tuftg(m,.34*math.sin(a),.34*math.cos(a),.30,i+3)
    return m
def g_butt():       # an archery butt: a straw boss 1.76 across at 1.25 m, its painted face to +z at .27
    m=BM('g_butt',.5);Y=1.25
    for i in range(9):r=.86-.02;a=0;z=-.22+.055*i;m.lathe([(r-.05,-.030),(r+.02*(1-abs(i-4)/5),0),(r-.05,.030)],26,lambda co,n,t,i=i:C(0xd8b468 if (i%2) else 0xc49a50)*(.86+.22*((t*5)%7)/7),M=TR(0,Y,z)@RX(math.pi/2),caps=False,angle=40)
    m.lathe([(0,0),(.84,0)][::-1],26,lambda co,n,t:C(0xc8a258)*(.80+.3*abs(math.sin(math.hypot(co.x,co.y-Y)*48))),M=TR(0,Y,-.235)@RX(-math.pi/2),angle=60)
    R_=[(.17,0xf0c030),(.34,0xd0402e),(.51,0x3a6ac8),(.68,0x2a2a30),(.85,0xf4f0e4)];q=0
    for r,c in R_:m.lathe([(q,.262),(r-.012,.262)] if q==0 else [(q,.262),(r-.010,.262)],28,lambda co,n,t,c=c:C(c)*(.92+.12*noise(co,9)),M=TR(0,Y,0)@RX(math.pi/2),caps=False,angle=60);m.lathe([(r-.012,.262),(r-.010,.266),(r,.266),(r+.002,.262)],28,flat3(0xe8dcc0),M=TR(0,Y,0)@RX(math.pi/2),caps=False,angle=60);q=r
    rn=random.Random(4)
    for i in range(26):a=rn.uniform(0,TAU);z=rn.uniform(-.2,.2);d=V3(math.cos(a),math.sin(a),0);p=V3(0,Y,z)+d*.84;PW.leafy(m,m.mesh([p,p+V3(-d.y,d.x,0)*.012,p+d*rn.uniform(.06,.15)+V3(-d.y,d.x,.3)*rn.uniform(-.06,.06)],[(0,1,2),(2,1,0)],flat3(0xe4c478),ao=0))
    for s in(-1,1):
        beam(m,(s*.72,0,.22),(s*.50,2.32,-.22),.085,0x7a5432);beam(m,(s*.60,.02,-.95),(s*.50,2.02,-.26),.075,0x6e4a2a);bx(m,(.10,.10,.30),(s*.66,.52,.02),0x7a5432)
    bx(m,(1.62,.095,.095),(0,.44,.10),0x8a5e38,bev=.02);bx(m,(1.30,.08,.08),(0,2.22,-.24),0x8a5e38,bev=.02);bx(m,(1.30,.07,.07),(0,.36,-.84),0x7a5432,bev=.02)
    for s in(-1,1):m.tube([V3(s*(.56),.44+.09*math.cos(t),.10+.09*math.sin(t)) for t in [TAU*k/10 for k in range(11)]],.017,5,wd(0xd8c090),angle=70)
    for i in range(5):tuftg(m,-.8+.4*i,.34*(-1)**i,.26,i+3)
    return m
def g_peg():        # the shooting mark: a post with a red rag
    m=M_('g_peg');m.lathe([(.085,-.15),(.075,.0),(.066,.6),(.060,1.16),(.045,1.21),(0,1.22)],9,wd(0x8a6038),angle=40);[m.lathe([(.070,y-.03),(.078,y-.02),(.078,y+.02),(.070,y+.03)],10,flat3(c),caps=False,angle=30) for y,c in((.62,0xf4f0e4),(.70,0xd0402e))];m.lathe([(.062,.98),(.076,1.0),(.074,1.08),(.060,1.10)],9,wd(0xc83a2a),caps=False,angle=40)
    PW.leafy(m,m.mesh([V3(.02,1.08,.06),V3(.02,.99,.06),V3(.07,1.06,.24),V3(.05,.93,.23),V3(.02,1.07,.43),V3(.0,.86,.40)],[(0,1,3,2),(2,3,5,4)],lambda co,n,t:C(0xd0402e)*(1.05-.25*abs(co.x*9)),ao=0,angle=80));PW.leafy(m,m.mesh([V3(.015,1.08,.06),V3(.015,.99,.06),V3(.065,1.06,.24),V3(.045,.93,.23),V3(.015,1.07,.43),V3(-.005,.86,.40)],[(2,3,1,0),(4,5,3,2)],flat3(0xa8301f),ao=0,angle=80));[tuftg(m,.16*math.sin(a),.16*math.cos(a),.22,int(a*9)) for a in(.4,2.4,4.4)];return m
def g_bell():       # a ferry bell on its post
    m=M_('g_bell');m.lathe([(.115,-.2),(.100,.0),(.082,.5),(.070,2.18),(.05,2.26),(0,2.28)],9,wd(0x7a5432),angle=40);bx(m,(.74,.075,.075),(.27,2.10,0),0x8a5e38,bev=.018);beam(m,(.05,1.76,0),(.40,2.07,0),.055,0x7a5432);[m.lathe([(.078+.0,y-.03),(.092,y-.02),(.092,y+.02),(.078,y+.03)],10,irn(),caps=False,angle=30) for y in(1.74,2.10,.42)]
    m.tube([V3(.48,2.06+.045*math.cos(t),.045*math.sin(t)) for t in [TAU*k/8 for k in range(9)]],.012,5,irn(),angle=60)
    m.lathe([(.0,2.025),(.045,2.02),(.075,1.985),(.088,1.93),(.098,1.87),(.126,1.815),(.140,1.79),(.140,1.775),(.122,1.78),(.09,1.86),(.0,1.96)],16,brs(0xd8aa44),M=TR(.48,0,0),angle=40);m.lathe([(.099,1.865),(.106,1.858),(.106,1.846),(.103,1.84)],16,brs(0xf0c860),M=TR(.48,0,0),caps=False,angle=30);m.lathe([(0,1.72),(.026,1.735),(.026,1.76),(.008,1.78),(.008,1.90)],8,irn(),M=TR(.48,0,0),angle=40)
    tb(m,[(.48,1.73,0),(.47,1.45,.02),(.49,1.15,-.01),(.48,1.02,0)],.012,0xd8bc84,5,3);m.lathe([(0,.96),(.026,.97),(.030,1.02),(.018,1.06),(0,1.07)],8,wd(0xd8bc84),M=TR(.48,0,0),angle=50);[tuftg(m,.17*math.sin(a),.17*math.cos(a),.26,int(a*7)) for a in(.9,2.9,5.0)];return m
def g_mark():       # the pocket waystone set down: a hand-high standing stone with the star on it
    m=M_('g_mark');S=[]
    for y,w,d in((-.06,.150,.110),(.05,.155,.112),(.30,.130,.092),(.48,.105,.074),(.56,.070,.050),(.585,.030,.022)):S.append([V3(math.copysign(abs(math.sin(a))**.6,math.sin(a))*w,y+.012*math.sin(a*3),math.copysign(abs(math.cos(a))**.6,math.cos(a))*d) for a in [TAU*i/12 for i in range(12)]])
    m.loft(S,lambda co,nn,t:C(0x8f97a8)*lerp(.60,1.20,sstep(-.9,.95,nn.y*.8+nn.z*.35))*(1+.16*noise(co,9)),angle=34);f=lambda y:lerp(.116,.086,(y-.05)/.42)
    lit(m,tb2(m,[V3((.062 if i%2==0 else .018)*math.sin(TAU*i/8),.34+(.062 if i%2==0 else .018)*math.cos(TAU*i/8),f(.34)) for i in range(9)],.0065,0x9af4ff));lit(m,tb2(m,[V3(.026*math.sin(t*4.2),.24-.17*t,f(.24-.17*t)+.002) for t in [k/12 for k in range(13)]],.006,0x9af4ff))
    for i in range(6):a=i*1.05;stone(m,(.20*math.sin(a),.02,.17*math.cos(a)),(.045,.030,.04),(0x5a5c66,0xb0b4c0),i+3,None,7,4)
    return m
def g_hide():       # a barrel with somebody in it: the lid lifted at the front, two eyes in the dark
    m=M_('g_hide');n=16;Sh=[(.355,0),(.375,.02),(.435,.28),(.468,.58),(.440,.88),(.380,1.14),(.360,1.165)]
    m.lathe(Sh,n*2,lambda co,nn,t:C([0x9a6a3c,0xa87646,0x8e6036,0xb07e4c][int(t%(n*2))//2%4])*(1.0 if int(t)%2 else .90)*lerp(.60,1.22,sstep(-.8,.9,nn.y*.4+nn.z*.45+nn.x*.15)),caps=False,angle=40);m.lathe([(0,0),(.36,0)][::-1],16,wd(0x5a3e28),angle=40);m.lathe([(.358,1.165),(.330,1.165),(.325,.98)],24,wd(0x6a4a30),caps=False,angle=30);m.lathe([(0,1.0),(.335,1.0)][::-1],16,flat3(0x0c0a0a),angle=60)
    for y,r in((.12,.404),(.33,.446),(.84,.449),(1.05,.406)):m.lathe([(r-.004,y-.028),(r+.010,y-.025),(r+.010,y+.025),(r-.004,y+.028)],24,irn(0x4a4e5a),caps=False,angle=30)
    M=TR(0,1.245,-.03)@RX(-.27);m.lathe([(0,-.022),(.372,-.022),(.382,-.010),(.382,.012),(.370,.024),(0,.024)],24,wd(0x9a6c40),M=M,angle=30);[m.box((.72-.10*abs(i),.020,.045),wd(0x7a5230),bevel=.006,segs=1,M=M@TR(0,.032,i*.20)) for i in(-1,1)]
    for s in(-1,1):e=TR(s*.105,1.188,.272);lit(m,m.lathe([(math.sin(math.pi*i/6),-math.cos(math.pi*i/6)) for i in range(7)],10,flat3(0xf6f4ec),M=e@Matrix.Diagonal((.056,.062,.034,1)),ao=0));m.lathe([(math.sin(math.pi*i/5),-math.cos(math.pi*i/5)) for i in range(6)],8,flat3(0x141418),M=e@TR(-s*.008,.002,.026)@Matrix.Diagonal((.026,.034,.014,1)),ao=0)
    return m
def g_stick():      # the Varr throwing-stick, lying flat: an elbow of pale wood, red at both ends
    m=M_('g_stick');P=spline([V3(.46,0,0),V3(.22,.004,-.022),V3(.0,.008,-.034),V3(-.095,.010,.0),V3(-.095,.010,.085),V3(-.045,.006,.24),V3(.045,0,.42)],5);L=len(P)-1;R=[]
    for i,p in enumerate(P):
        t=(P[min(L,i+1)]-P[max(0,i-1)]).normalized();sd=t.cross(V3(0,1,0)).normalized();u=i/L;w=.050*(1-.55*max(0,abs(u-.5)*2-.75)/.25)*(1+.18*math.exp(-((u-.52)/.10)**2));h=.015*(1-.6*max(0,abs(u-.5)*2-.8)/.2);R.append([p+sd*(w*math.cos(a))+V3(0,h*math.sin(a),0) for a in [TAU*k/10 for k in range(10)]])
    m.loft(R,lambda co,n,t:C(0xb8483a if min((co-P[0]).length,(co-P[-1]).length)<.095 else 0xf0e6cc if min((co-P[0]).length,(co-P[-1]).length)<.120 else 0xb08250)*lerp(.60,1.18,sstep(-.8,.9,n.y))*(1+.07*noise(co,20)),angle=50)
    for q in(.36,.64):p=P[int(q*L)];t=(P[int(q*L)+1]-P[int(q*L)]).normalized();sd=t.cross(V3(0,1,0));[m.mesh([p+t*(-.006+.022*j)+sd*(-.034)+V3(0,.0155,0),p+t*(.006+.022*j)+sd*(-.034)+V3(0,.0155,0),p+t*(.006+.022*j)+sd*.034+V3(0,.0155,0),p+t*(-.006+.022*j)+sd*.034+V3(0,.0155,0)],[(0,1,2,3),(3,2,1,0)],flat3(0x3a2a1c),ao=0) for j in(-1,0,1)]
    return m
def g_body():       # somebody who lay down here and was not found: a cloak over him (0), boots to -z, his hat beside him
    m=BM('g_body',.4);R=[]
    for z,w,h in((-.62,.10,.06),(-.52,.19,.13),(-.25,.23,.17),(.02,.25,.20),(.30,.29,.25),(.55,.31,.26),(.72,.22,.20),(.84,.06,.07)):R.append([V3(w*1.25*math.cos(a)+.02*math.sin(z*9+a*3),max(.005,h*math.sin(a)*(1+.10*math.sin(a*5+z*11))),z) for a in [math.pi*k/12 for k in range(13)]]+[V3(w*1.22*math.cos(a),.0,z) for a in(math.pi*.75,math.pi*.5,math.pi*.25)])
    m.loft(R,lambda co,n,t:lerp(.60,1.16,sstep(-.6,.95,n.y))*(1+.10*math.sin(co.z*22+co.x*13)*.6),zone=0,angle=40)
    for s in(-1,1):m.lathe([(0,0),(.060,.0),(.066,.04),(.056,.20),(.060,.30),(0,.31)],10,wd(0x4a3426),M=TR(s*.085,.075,-.56)@RY(math.pi+s*.25)@RX(math.pi/2-.1),angle=50);bx(m,(.085,.10,.17),(s*.11,.085,-.86),0x3a281c,RX(-.35)@RY(s*.3),.03)
    m.lathe([(math.sin(math.pi*i/7),-math.cos(math.pi*i/7)) for i in range(8)],12,wd(0x5a3e28),M=TR(.02,.105,.955)@Matrix.Diagonal((.092,.088,.105,1)),angle=60);m.lathe([(math.sin(math.pi*i/8),-math.cos(math.pi*i/8)) for i in range(7)],14,lambda co,n,t:lerp(.55,1.12,sstep(-.6,.95,n.y)),M=TR(.02,.115,.895)@RX(math.pi/2+.12)@Matrix.Diagonal((.128,.165,.122,1)),zone=0,angle=50)
    m.tube([V3(.27,.10,.52),V3(.42,.055,.66),V3(.50,.035,.86)],.038,7,lambda co,n,t:.95,zone=0,angle=60);m.lathe([(math.sin(math.pi*i/5),-math.cos(math.pi*i/5)) for i in range(6)],8,wd(0xc8a07c),M=TR(.52,.034,.93)@RY(.3)@Matrix.Diagonal((.036,.022,.062,1)),angle=60)
    m.lathe([(0,.10),(.10,.095),(.115,.03),(.235,.012),(.245,.004),(.225,.0),(0,.0)],16,wd(0x6a4c30),M=TR(-.42,.02,.98)@RZ(.16)@RX(-.10),angle=40);m.lathe([(.112,.032),(.121,.034),(.116,.058),(.108,.060)],16,flat3(0x2e2018),M=TR(-.42,.02,.98)@RZ(.16)@RX(-.10),caps=False,angle=40)
    for i in range(5):a=i*1.3+.3;tuftg(m,.45*math.sin(a),.15+.75*math.cos(a),.26,i+2)
    return m
