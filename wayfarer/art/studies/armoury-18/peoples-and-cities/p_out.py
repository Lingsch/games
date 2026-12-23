# Workshops, streets, churchyards, camps and boats (Build 16.38).
from p_kit import *
def M_(n):return Model(n)
def stones(m,w,h,d,p,rows,cols,h0,seed=1,face='z',gap=.012,bev=.014,out=.020,cols2=(0x8a8e9c,0xaeb2be,0xc4c0b8)):       # a coursed face of cut stone standing in front of a core
    rn=random.Random(seed);rh=h/rows
    for r in range(rows):
        n=cols if r%2==0 else cols+1;x=-w/2;cw=[w/cols]*cols if r%2==0 else [w/cols/2]+[w/cols]*(cols-1)+[w/cols/2]
        for q in cw:
            s=(q-gap,rh-gap,d+rn.uniform(0,out));c=vr(rn.choice(cols2),.06);bx(m,s,(p[0]+x+q/2,p[1]+rh*(r+.5),p[2]),c,paint=stn(c),bev=bev);x+=q
def hearth():
    m=M_('hearth');w=2.2
    for x in(-1,1):stones(m,.46,1.36,.62,(x*.87,0,.05),5,2,0,seed=3+x)
    bx(m,(2.10,1.30,.30),(0,.65,-.24),0x2a2226,paint=lambda co,n,t:C(0x2a2226)*lerp(.6,1.3,sstep(1.2,0,co.y)),bev=0)
    stones(m,1.30,.24,.62,(0,1.12,.05),1,5,0,seed=9);bx(m,(1.42,.08,.78),(0,.04,.22),0x7a7e8a,paint=stn(0x7a7e8a),bev=.016)
    bx(m,(2.46,.130,.96),(0,1.50,.06),DK,bev=.022);bx(m,(2.30,.060,.84),(0,1.405,.05),OAK,bev=.012)
    for x in(-1,1):m.loft([[V3(x*.93+a*.055,y,.38+z) for a,z in((-1,-.05),(1,-.05),(1,dz),(-1,dz))] for y,dz in((1.10,.02),(1.20,.05),(1.30,.12),(1.38,.15))],wd(DK),angle=40)
    stones(m,1.86,1.06,.62,(0,1.56,-.03),4,4,0,seed=5);bx(m,(2.02,.10,.74),(0,2.62,-.03),0x7a7e8a,paint=stn(0x7a7e8a),bev=.020)
    for i,(x,z,r,yy) in enumerate(((-.24,.20,.3,.16),(.22,.22,-.25,.16),(0,.12,.05,.155),(.03,.26,.55,.30))):m.lathe([(0,-.36),(.062,-.35),(.070,-.1),(.066,.35),(0,.36)],8,lambda co,n,t:C(0xd8a870) if t%1000<0 or abs(n.x)>.8 else C(0x4a2f1f)*lerp(.6,1.3,sstep(-.6,.8,n.y)),M=TR(x,yy,z)@RY(r)@RZ(math.pi/2),angle=40)
    for x in(-1,1):tb(m,[(x*.40,.02,.42),(x*.40,.20,.42),(x*.40,.34,.44)],.022,IR,6,3,irn());ball(m,.040,irn(),M=TR(x*.40,.38,.44),seg=8,rows=5);tb(m,[(x*.40,.12,.42),(x*.40,.12,.02)],.018,IR,6,1,irn())
    for i in range(5):rocky(m,(-.32+.16*i,.06,.20+.05*(i%2)),(.075,.05,.07),0xc8401a,i,6,4,paint=lambda co,n,t:lerp(C(0x6a1a10),C(0xff9a30),sstep(-.3,.8,n.y)))
    flame(m,(0,.24,.20),1.45,4,2);flame(m,(-.22,.22,.18),.95,2,5);flame(m,(.24,.22,.20),.90,2,6)
    ro(m,[(0,0),(.075,0),(.095,.05),(.070,.14),(.045,.17),(.060,.20),(0,.19)],(-.80,1.565,.22),0x3f6a8a,12);cy(m,.024,.022,.17,(.74,1.565,.24),CRM,8,flat3(0xf6eccc));cy(m,.024,.022,.12,(.84,1.565,.20),CRM,8,flat3(0xf6eccc));flame(m,(.74,1.735,.24),.26,1,3);flame(m,(.84,1.685,.20),.26,1,4);bx(m,(.26,.06,.17),(.30,1.595,.20),0x8a2f2a,RY(.2),bev=.008);return m
def anvil():
    m=M_('anvil');ro(m,[(0,0),(.335,0),(.315,.06),(.290,.28),(.300,.47),(.290,.48),(0,.48)],(0,0,0),0x7a5230,14,lambda co,n,t:C(0xcf9a5c)*(1+.12*math.sin(math.hypot(co.x,co.z)*90)) if n.y>.7 else C(0x6a4426)*(lerp(.7,1.2,sstep(-.5,.9,n.y+n.z*.5))+.10*math.sin(math.atan2(co.x,co.z)*11)))
    for y in(.12,.38):m.lathe([(.296,y-.022),(.316,y-.020),(.316,y+.020),(.296,y+.022)],14,irn(),angle=40,caps=False)
    pr=[(-.17,.48,.12),(.17,.48,.12),(.15,.51,.11),(.085,.55,.070),(.080,.60,.065),(.14,.645,.10),(.30,.665,.115),(.30,.735,.115),(-.24,.735,.115),(-.24,.665,.10),(-.13,.645,.09),(-.080,.60,.065),(-.085,.55,.070),(-.15,.51,.11)]
    m.loft([[V3(x,y,s*z*(1-.0)) for x,y,z in pr] for s in(-1,1)],irn(0x555966,1.8),angle=35,bevel=.007,segs=1)
    m.loft([[V3(x,.700+r*math.cos(a)*.72*(1 if math.cos(a)<0 else .50),r*1.05*math.sin(a)) for a in [TAU*i/10 for i in range(10)]] for x,r in((.29,.108),(.40,.090),(.50,.060),(.585,.022))],irn(0x555966,1.8),angle=50)
    bx(m,(.050,.05,.05),(-.17,.738,0),0x1a1a20,bev=0);bx(m,(.10,.085,.085),(-.02,.780,.02),IRL,RY(.5),bev=.012,paint=irn(IRL));tb(m,[(.02,.780,.03),(.24,.782,.13)],.017,OAK,7,1);return m
def forge():
    m=M_('forge');stones(m,1.80,.84,.16,(0,0,.61),4,5,0,seed=2,cols2=(0x9a4a34,0xb05a3e,0x8a4230))
    for x in(-1,1):
        for r in range(4):
            for k in range(3):c=vr(random.Random(r*3+k).choice((0x9a4a34,0xb05a3e,0x8a4230)));bx(m,(.16,.198,.425),(x*.82,.105+.21*r,-.46+.43*k+(.10 if r%2 else 0)*(1 if k<2 else 0)),c,paint=stn(c),bev=.012)
    bx(m,(1.66,.80,1.10),(0,.40,-.06),0x3a2420,bev=0);bx(m,(1.92,.090,.24),(0,.885,.62),0x8a8e9a,paint=stn(0x8a8e9a),bev=.018);bx(m,(1.92,.090,.20),(0,.885,-.62),0x8a8e9a,paint=stn(0x8a8e9a),bev=.018)
    for x in(-1,1):bx(m,(.24,.090,1.06),(x*.84,.885,0),0x8a8e9a,paint=stn(0x8a8e9a),bev=.018)
    rn=random.Random(4)
    for i in range(20):
        a=rn.random()*TAU;r=.46*math.sqrt(rn.random());hot=r<.30;ob=rocky(m,(1.25*r*math.sin(a),.86+.05*(1-r*2),r*math.cos(a)*.95-.02),(.085,.060,.080),0,i,6,4,paint=(lambda co,n,t,h=hot,j=i:(lerp(C(0xff5a14),C(0xffd060),(j%5)/5)) if h else lerp(C(0x1a1214),C(0xb03a14),sstep(-.2,.9,n.y)*.8)))
        if hot:lit(m,m.parts[-1][0])
    flame(m,(0,.92,-.04),1.15,4,3);flame(m,(.24,.90,.04),.7,2,8)
    H=[(1.62,1.52),(1.60,1.62),(1.02,2.10),(.74,2.36)]
    m.loft([[V3(x*w/2,y,-.12+z*w*.40-.18*(1.62-w)) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))] for w,y in H],irn(0x4a4038,.6),angle=25,bevel=.012,segs=1);m.loft([[V3(x*w/2,y,-.12+z*(w*.40)) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))] for w,y in((1.74,1.44),(1.74,1.54))],irn(BR,.8),angle=25,bevel=.010,segs=1)
    stones(m,.72,.95,.66,(0,2.28,-.58),4,2,0,seed=7,cols2=(0x9a4a34,0xb05a3e,0x8a4230))
    for x in(-1,1):tb(m,[(x*.80,.92,-.55),(x*.80,1.46,-.55)],.030,IR,7,1,irn());tb(m,[(x*.80,.92,.40),(x*.80,1.46,.40)],.030,IR,7,1,irn())
    return m
def rack():
    m=M_('rack')
    for x in(-1,1):tb(m,[(x*.80,0,.10),(x*.80,.80,.0),(x*.80,1.62,-.04)],.046,DK,8,3);bx(m,(.09,.07,.46),(x*.80,.035,.0),DK,bev=.014)
    for y in(.36,1.50):tb(m,[(-.92,y,.0),(0,y+.012,-.004),(.92,y,0)],.036,OAK,8,3)
    N=20;P=[];rn=random.Random(3)
    for i in range(N):
        a=TAU*i/N;x=.60*math.copysign(abs(math.sin(a))**.65,math.sin(a));y=.92+.43*math.copysign(abs(math.cos(a))**.65,math.cos(a));k=1+.10*math.sin(a*4+.6)+rn.uniform(-.04,.04);P.append((x*k,.92+(y-.92)*k))
    m.loft([[V3(x,y,z+.02*math.cos(x*4)) for x,y in P] for z in(-.012,.012)],lambda co,n,t:lerp(C(0xd8a468),C(0x9a6236),sstep(.25,.62,math.hypot(co.x*.8,(co.y-.92)*1.2))),angle=40)
    for x,y in P[::2]:
        q=(x*1.02,.92+(y-.92)*1.02);T=(q[0]*1.0,1.50) if q[1]>1.20 else (q[0],.36) if q[1]<.66 else (math.copysign(.80,q[0]),q[1]);tb(m,[(q[0],q[1],.014),(T[0],T[1],.02)],.008,CRM,4,1)
    return m
def cauldron():
    m=M_('cauldron');ro(m,[(0,.10),(.20,.11),(.36,.22),(.425,.40),(.405,.58),(.350,.68),(.415,.71),(.425,.745),(.385,.755),(.330,.70),(.345,.60),(0,.60)],(0,0,0),IR,18,irn(0x3a3c48,1.4))
    lit(m,ro(m,[(.34,.655),(.20,.668),(0,.662)],(0,0,0),0x7ad860,16,lambda co,n,t:lerp(C(0xb8ff8a),C(0x4ab83a),sstep(0,.32,math.hypot(co.x,co.z)))))
    for x,z,r in((.12,.10,.050),(-.14,.04,.036),(.02,-.15,.042),(-.05,.17,.026)):lit(m,ball(m,r,lambda co,n,t:lerp(C(0x7ad860),C(0xeaffc8),sstep(.2,.9,n.y)),M=TR(x,.665,z),seg=9,rows=6) or m.parts[-1][0])
    for i in range(3):a=i*2.1+.5;tb(m,[(math.cos(a)*.27,.20,math.sin(a)*.27),(math.cos(a)*.34,.08,math.sin(a)*.34),(math.cos(a)*.37,0,math.sin(a)*.37)],lambda u:.040+.012*u,IR,7,3,irn(0x3a3c48))
    for x in(-1,1):m.tube([V3(x*(.405+.075*math.sin(math.pi*i/8)),.60-.03*math.sin(math.pi*i/8),.10*math.cos(math.pi*i/8)) for i in range(9)],.017,6,irn(),angle=60)
    tb(m,[(.10,.66,-.05),(.27,.92,-.14),(.36,1.08,-.20)],.018,OAK,7,3);return m
def bench_(m):
    w,d=1.5,.8
    for i in range(4):bx(m,(w,.055,d/4-.006),(0,.795,-d/2+d/8+i*d/4),vr(OAK,.10),bev=.008)
    for x in(-1,1):
        for z in(-1,1):bx(m,(.075,.77,.075),(x*(w/2-.10),.385,z*(d/2-.09)),DK,bev=.010)
        bx(m,(.040,.070,d-.22),(x*(w/2-.10),.22,0),DK)
    bx(m,(w-.24,.09,.030),(0,.72,d/2-.09),DK);bx(m,(w-.24,.09,.030),(0,.72,-d/2+.09),DK);bx(m,(w-.18,.030,d-.26),(0,.26,0),OAK)
def gl(m,x,z,c,k=1,kind=0,y=.822):
    c0,c1=C(c),C(hx(c,1.5));gw=C(0xd8ecec)
    if kind==0:ro(m,[(0,0),(.050*k,0),(.076*k,.045*k),(.070*k,.085*k),(.026*k,.125*k),(.024*k,.170*k),(.032*k,.178*k),(0,.176*k)],(x,y,z),c,12,lambda co,n,t:(lerp(c0*.7,c1,sstep(-.4,.9,n.y*.4+n.x*-.5+n.z*.5)) if co.y-y<.098*k else gw))
    if kind==1:ro(m,[(0,0),(.072*k,0),(.080*k,.012*k),(.026*k,.130*k),(.024*k,.180*k),(.034*k,.186*k),(0,.184*k)],(x,y,z),c,12,lambda co,n,t:(lerp(c0*.7,c1,sstep(-.4,.9,n.y*.4-n.x*.5+n.z*.5)) if co.y-y<.085*k else gw))
    ro(m,[(.018*k,0),(.021*k,.026*k),(0,.030*k)],(x,y+.172*k,z),0xc89a5a,7)
def alch():
    m=M_('alch');bench_(m);gl(m,.06,-.16,0xd8403a,1.1);gl(m,.28,-.20,0x3a84d8,1.0,1);gl(m,.48,-.16,0x5ab83a,1.15);gl(m,.40,.06,0xd8a02a,.8,1)
    ro(m,[(0,0),(.075,0),(.060,.022),(.095,.060),(.110,.115),(.092,.118),(.070,.060),(0,.045)],(-.44,.822,.06),0xc8c4b8,14,stn(0xc8c4b8));tb(m,[(-.44,.88,.06),(-.36,1.03,.10)],lambda u:.017+.008*(1-u),0xb0aca0,8,1,stn(0xb0aca0))
    for x in(-1,1):tb(m,[(-.10+x*.09,.822,-.24),(-.10+x*.07,1.12,-.24)],.010,BR,6,1,brs())
    ro(m,[(0,0),(.070,.02),(.088,.080),(.060,.135),(.022,.170),(0,.17)],(-.10,1.03,-.24),0x7a4ab8,12,lambda co,n,t:lerp(C(0x5a2a98),C(0xc8a0f0),sstep(-.3,.9,n.y*.5-n.x*.4+n.z*.4)));tb(m,[(-.10,1.19,-.24),(-.06,1.27,-.24),(.05,1.22,-.22),(.06,1.03,-.17)],.010,0xd8ecec,6,4,flat3(0xd8ecec));flame(m,(-.10,.90,-.24),.42,1,2);cy(m,.040,.030,.075,(-.10,.822,-.24),BR,9,brs())
    for k,c in enumerate((0x3a5a3a,0x7a2f3a)):bx(m,(.24,.045,.18),(-.50,.845+.046*k,-.22),c,RY(.15-.3*k),bev=.007)
    leafpaper(m,.22,.28,TR(-.10,.8235,.18)@RY(.12),6);bx(m,(.17,.022,.12),(.14,.833,.20),OAK,bev=.006)
    for i in range(3):leafy2(m,TR(.14,.846,.20)@RY(2.1*i)@RX(-.2),.075,.020,0x3a6a2a,0x7ab04a)
    return m
def runebench():
    m=M_('runebench');bench_(m);bx(m,(.56,.075,.44),(-.04,.860,-.02),STN,paint=stn(0x8a8ea0),bev=.018)
    g=lambda P,r=.010:lit(m,tb2(m,P,r,0x8ff0ff))
    g([V3(-.04+.155*math.sin(a),.899,-.02+.155*math.cos(a)) for a in [TAU*i/20 for i in range(21)]],.0085)
    for P in([(-.04,-.13),(-.04,.09)],[(-.04,-.09),(.05,-.02),(-.04,.03)],[(-.04,-.02),(-.12,.05)]):g([V3(x,.900,z) for x,z in P])
    for i,(x,z,r) in enumerate(((.36,.10,.5),(.42,.02,.4),(.48,-.06,.3))):M=TR(x,.836,z)@RY(r)@RX(math.pi/2);ro(m,[(0,0),(.012,.0),(.015,.09),(.011,.11),(0,.11)],(0,0,0),OAK,7,None,M);ro(m,[(.007,.11),(.006,.18),(.011,.21),(0,.22)],(0,0,0),IRL,6,irn(IRL),M)
    cy(m,.030,.030,.12,(.36,.850,.20),DK,8,R=RY(.6)@RZ(math.pi/2)@TR(0,-.06,0));tb(m,[(.36,.855,.20),(.52,.855,.27)],.012,OAK,6,1)
    for x,z,s,rz in((-.50,-.18,1.0,.1),(-.57,-.10,.7,-.25),(-.45,-.09,.55,.35)):lit(m,ro(m,[(0,0),(.034*s,.01),(.042*s,.13*s),(0,.21*s)],(x,.822,z),0x7fe0ff,6,lambda co,n,t:lerp(C(0x3a9ad8),C(0xe0ffff),sstep(-.6,.8,n.x*-.6+n.y*.6)),RZ(rz),angle=10))
    leafpaper(m,.20,.26,TR(-.50,.8235,.16)@RY(-.2),6);return m
def tb2(m,P,r,h):m.tube(P,r,5,flat3(h),angle=60,ao=0);return m.parts[-1][0]
def tanrack():
    m=M_('tanrack')
    for x in(-1,1):
        for s in(-1,1):tb(m,[(x*.80,0,-.25+s*.30),(x*.80,1.00,-.25+s*.12),(x*.80,2.02,-.25-s*.04)],.042,DK,8,3)
        m.tube([V3(x*.80+.055*math.sin(a),1.80+.012*math.cos(a*2),-.25+.075*math.cos(a)) for a in [TAU*i/10 for i in range(11)]],.013,5,wd(0xc8a870),angle=60);tb(m,[(x*.80,.42,-.47),(x*.80,.42,-.03)],.022,DK,6,1)
    tb(m,[(-1.0,1.84,-.25),(0,1.83,-.25),(1.0,1.84,-.25)],.038,OAK,8,2);rn=random.Random(5)
    R=[]
    for x in [-.62+1.24*i/10 for i in range(11)]:
        e=abs(x)/.62;b=.62+.16*e**2+rn.uniform(-.04,.05);R.append([V3(x,y,-.25+s*(.012 if y<1.80 else .055)+.03*math.sin(x*5+y*2)*(1.84-y)) for y,s in((b,-1),(1.1,-1),(1.60,-1),(1.86,-1),(1.86,1),(1.60,1),(1.1,1),(b+.05,1))])
    m.loft(R,lambda co,n,t:lerp(C(0x9a6236),C(0xd8a468),sstep(.55,1.15,co.y+.15*math.cos(co.x*4)))*lerp(.82,1.1,sstep(-.5,.9,n.z+n.y)),angle=50);return m
def well():
    m=M_('well');rn=random.Random(2)
    for r in range(3):
        n=11
        for i in range(n):
            a0=TAU*(i+(.5 if r%2 else 0))/n;a1=a0+TAU/n-.035;y0,y1=.02+.27*r,.02+.27*(r+1)-.018;ri,ro_=.92,1.16+rn.uniform(-.02,.03)-r*.012;c=vr(rn.choice((0x8a8e9c,0xaeb2be,0xc4c0b8)),.06)
            m.loft([[V3(q*math.sin(a),y,q*math.cos(a)) for q,y in((ri,y0),(ro_,y0),(ro_,y1),(ri,y1))] for a in(a0,(a0+a1)/2,a1)],stn(c),angle=35,bevel=.018,segs=1)
    n=12
    for i in range(n):
        a0=TAU*i/n;a1=a0+TAU/n-.03;c=vr(0xc4c8d2,.05);m.loft([[V3(q*math.sin(a),y,q*math.cos(a)) for q,y in((.88,.83),(1.24,.83),(1.24,.965),(.88,.965))] for a in(a0,(a0+a1)/2,a1)],stn(c),angle=35,bevel=.020,segs=1)
    ro(m,[(.93,.50),(0,.50)],(0,0,0),0x2a70c8,18,lambda co,n,t:lerp(C(0x5ab0e8),C(0x1a4a88),sstep(.3,.95,math.hypot(co.x,co.z))),angle=20);ro(m,[(.93,0),(.93,.9)],(0,0,0),0x4a4e5a,18,stn(0x4a4e5a),caps=False)
    for x in(-1,1):bx(m,(.15,1.95,.15),(x*1.02,1.83,0),DK,bev=.018);m.loft([[V3(x*(1.02-t*.42),2.36+t*.36+dy,s*.05) for dy,s in((-.05,-1),(-.05,1),(.05,1),(.05,-1))] for t in(0,1)],wd(DK),angle=30)
    bx(m,(2.5,.12,.12),(0,2.78,0),DK,bev=.014)
    for s in(-1,1):
        rows=4
        for r in range(rows):
            t0,t1=r/rows,(r+1)/rows+.06;n=7
            for i in range(n):
                c=vr(rn.choice((0xc04a34,0xd85a3e,0xb04030)),.07);x=-1.30+2.6*(i+.5+(.0 if r%2 else .0))/n;w=2.6/n-.02;P=lambda t:(3.36-t*.86,s*t*1.12);y0,z0=P(t0);y1,z1=P(min(1.06,t1));nx=(s*.60,.80);h=.035
                m.loft([[V3(xx,y0+q*nx[1]*h,z0+q*nx[0]*h),V3(xx,y1+(q+.9)*nx[1]*h,z1+(q+.9)*nx[0]*h)][::1]+[V3(xx,y1+(q+.0)*nx[1]*h-.01,z1+q*nx[0]*h),V3(xx,y0+(q-1)*nx[1]*h,z0+(q-1)*nx[0]*h)] for q in(1,) for xx in(x-w/2,x+w/2)],wd(c,.70,1.12),angle=30)
    bx(m,(2.74,.10,.16),(0,3.40,0),0x8a3226,bev=.024)
    cy(m,.075,.075,1.96,(-.98,2.18,0),OAK,10,R=RZ(-math.pi/2));m.tube([V3(.10*math.sin(i*.9)*0+(-.20+.4*i/40),2.18+.088*math.cos(i*.9),.088*math.sin(i*.9)) for i in range(41)],.017,5,wd(0xd8b878),angle=60)
    tb(m,[(1.10,2.18,0),(1.24,2.18,0),(1.24,1.94,0),(1.36,1.94,0)],.022,IR,6,1,irn());tb(m,[(.16,2.10,.085),(.16,1.42,.085)],.014,0xd8b878,5,1)
    ro(m,[(0,0),(.115,0),(.150,.24),(.130,.24),(.10,.03),(0,.03)],(.16,1.08,.085),OAK,12)
    for y in(.05,.19):ro(m,[(.118+y*.14,y-.013),(.130+y*.14,y-.013),(.130+y*.14,y+.013),(.118+y*.14,y+.013)],(.16,1.08,.085),IR,12,irn(),caps=False)
    m.tube([V3(.16+.148*math.cos(math.pi*i/8),1.32+.11*math.sin(math.pi*i/8),.085) for i in range(9)],.010,5,irn(),angle=60);return m
def lamppost():
    m=M_('lamppost');ro(m,[(0,0),(.21,0),(.22,.06),(.17,.11),(.15,.24),(.10,.30),(.075,.36),(.066,1.1),(.092,1.14),(.092,1.19),(.060,1.23),(.050,2.95),(.078,2.99),(.078,3.04),(.045,3.08),(.060,3.14),(.030,3.22),(0,3.25)],(0,0,0),IR,10,irn(0x3e4250,1.3))
    m.tube(spline([V3(.04,3.02,0),V3(.20,3.10,0),V3(.36,3.10,0),V3(.42,3.03,0)],5),.020,6,irn(),angle=60);m.tube([V3(.04+.17*u+.0,2.72+.30*u-.05*math.sin(u*math.pi),0) for u in [i/8 for i in range(9)]]+[V3(.24+.035*math.sin(a),3.00-.035+.035*math.cos(a),0) for a in(.8,1.8,2.9,4.0)],.013,6,irn(),angle=60)
    c=.42;ro(m,[(.030,0),(.030,.05),(.155,.07),(.170,.10),(0,.10)][::-1],(c,2.56,0),IR,6,irn(0x3e4250));
    lit(m,ro(m,[(0,0),(.118,.0),(.135,.26),(0,.26)],(c,2.655,0),0xfff0b0,6,lambda co,n,t:lerp(C(0xffc85a),C(0xfff6cc),sstep(-.3,.15,math.cos(co.y*22-1.2)*.3-abs(n.y)*.2)),angle=20),254)
    for i in range(6):a=TAU*i/6;tb(m,[(c+.122*math.sin(a),2.655,.122*math.cos(a)),(c+.140*math.sin(a),2.92,.140*math.cos(a))],.011,IR,5,1,irn())
    ro(m,[(.165,0),(.185,.020),(.110,.085),(.045,.115),(.050,.14),(.022,.165),(0,.18)],(c,2.910,0),IR,6,irn(0x3e4250),angle=25);return m
def signpost():
    m=M_('signpost');tb(m,[(0,0,0),(.008,1.2,0),(0,2.42,0)],lambda u:.078-.018*u,DK,9,3);ro(m,[(.062,0),(.085,.02),(0,.11)],(0,2.42,0),DK,9)
    def bd(y,ry,s,c):
        L=[(-.10,-.13),(.78,-.13),(.96,0),(.78,.13),(-.10,.13),(-.07,.05),(-.11,-.02)];M=TR(0,y,0)@RY(ry)@TR(0,0,.075);plate(m,[(a*s,b) for a,b in L] if s>0 else [(a*s,b) for a,b in L][::-1],-.022,.022,wd(c),M=M,bevel=.008)
        for q in(.02,.24):nail(m,(0,0,0),M@TR(q*s,0,.022),r=.013)
        for k in range(3):m.box((.40-.10*k if k else .5,.016,.004),flat3(0x4a2f1c),bevel=0,M=M@TR(.36*s,.050-.05*k,.0235),ao=0)
    bd(2.12,0,1,OAK);bd(1.79,.5,-1,LTW);bd(1.47,-.7,1,OAK)
    for x,z in((.12,.05),(-.10,.08),(.02,-.13)):rocky(m,(x,-.02,z),(.09,.07,.08),0x9a9eaa,int(x*100)+3,7,4)
    return m
def fence():
    m=M_('fence');L=3
    for x in(-1,1):bx(m,(.125,1.06,.125),(x*L/2,.53,0),DK,bev=.014);ro(m,[(.100,0),(.090,.02),(0,.10)],(x*L/2,1.055,0),DK,4,None,RY(math.pi/4),angle=20)
    for y,s in((.40,1),(.70,-1),(.98,1)):
        m.loft([[V3(x,y+.014*math.sin(x*2.2+y*9)+b*(.052+.006*math.sin(x*5)),(.070 if y!=.70 else .066)+a*.022) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))] for x in [-L/2-.05+(L+.10)*i/6 for i in range(7)]],wd(vr(OAK,.10)),angle=40)
        for x in(-1,1):nail(m,(x*L/2,y+.01,.094),r=.012)
    return m
def mound(m):m.lathe([(0,0),(1,0),(.92,.45),(.60,.86),(0,1)],14,lambda co,n,t:lerp(C(0x6a5238),C(0x8f7650),sstep(-.2,.9,n.y))*(1+.10*noise(co,9)),deform=lambda v,a:V3(v.x*.42,v.y*.13*(1+.18*noise(V3(v.x,v.z,3),5)),v.z*.86+.90),angle=70)
def leafs(m,p,n,c0,c1,L=.12,seed=1):
    rn=random.Random(seed)
    for i in range(n):leafy2(m,TR(*p)@RY(rn.random()*TAU)@RX(-rn.uniform(.5,1.3)),L*rn.uniform(.7,1.2),L*.16,c0,c1,n=4)
def headstone0():
    m=M_('headstone0');bx(m,(.74,.12,.30),(0,.05,0),0x868a98,paint=stn(0x868a98),bev=.020)
    pts=[(-.30,.08),(.30,.08),(.30,.80)]+[(.30*math.cos(a),.80+.30*math.sin(a)) for a in [math.pi*i/10 for i in range(1,10)]]+[(-.30,.80)];plate(m,pts,-.075,.075,stn(0xa8acba),bevel=.018)
    plate(m,[(x*.80,.20+(y-.08)*.86) for x,y in pts],.072,.079,stn(0x989cac),bevel=.004)
    bx(m,(.050,.24,.016),(0,.90,.082),0xc8ccd6,paint=stn(0xc8ccd6),bev=.006);bx(m,(.16,.045,.016),(0,.935,.082),0xc8ccd6,paint=stn(0xc8ccd6),bev=.006)
    for k,w in enumerate((.34,.26,.30)):bx(m,(w,.020,.006),(0,.64-.085*k,.081),0x5e6270,paint=flat3(0x5e6270),bev=0)
    mound(m);leafs(m,(-.30,.02,.12),5,0x3a6a2a,0x7ab04a,.16,2);leafs(m,(.32,.02,.10),4,0x3a6a2a,0x7ab04a,.14,3);return m
def headstone1():
    m=M_('headstone1');bx(m,(.60,.16,.42),(0,.07,0),0x868a98,paint=stn(0x868a98),bev=.024);bx(m,(.42,.12,.30),(0,.19,0),0x9a9eac,paint=stn(0x9a9eac),bev=.020)
    P=[(-.075,.24),(.075,.24),(.060,.74),(.24,.72),(.27,.76),(.27,.86),(.24,.90),(.060,.88),(.075,1.10),(.045,1.16),(-.045,1.16),(-.075,1.10),(-.060,.88),(-.24,.90),(-.27,.86),(-.27,.76),(-.24,.72),(-.060,.74)];plate(m,P,-.055,.055,stn(0xb4b8c4),bevel=.014)
    m.tube([V3(.155*math.sin(a),.81+.155*math.cos(a),0) for a in [TAU*i/20 for i in range(21)]],.026,6,stn(0xa4a8b6),angle=60);ball(m,.045,stn(0xd0d4dc),M=TR(0,.81,.055),seg=9,rows=5,sq=(1,1,.6))
    mound(m);leafs(m,(-.26,.02,.20),5,0x3a6a2a,0x7ab04a,.15,5);return m
def headstone2():
    m=M_('headstone2');pts=[(-.33,-.06),(.33,-.06),(.34,.40),(.22,.52),(.13,.47),(.03,.60),(-.12,.55),(-.30,.62),(-.35,.36)];plate(m,pts,-.09,.09,stn(0x9296a6),M=RX(-.12)@RZ(-.09),bevel=.018)
    for k,w in enumerate((.36,.28)):bx(m,(w,.022,.006),(-.02,.34-.09*k,.093),0x5e6270,RX(-.12)@RZ(-.09),paint=flat3(0x5e6270),bev=0)
    rocky(m,(.42,-.02,.20),(.15,.10,.12),0x8a8e9e,4,7,5);rocky(m,(-.40,-.02,.26),(.10,.07,.09),0x9a9eae,6,7,4)
    m.lathe([(0,-.0),(.15,.02),(.11,.055),(0,.075)],10,lambda co,n,t:C(0x5a8a3a)*lerp(.7,1.15,sstep(0,1,n.y)),M=TR(-.18,.56,-.0)@RX(-.12),angle=60);mound(m);leafs(m,(.28,.02,.16),6,0x3a6a2a,0x7ab04a,.17,7);return m
def pillar():
    m=M_('pillar');h=4.0;c=0xa8acba;bx(m,(1.20,.22,1.20),(0,.11,0),STN,paint=stn(STN),bev=.030);ro(m,[(0,.20),(.58,.20),(.60,.27),(.56,.33),(.49,.36),(.52,.42),(.50,.47),(.45,.50),(0,.50)],(0,0,0),c,16,stn(c))
    n=16;dr=5
    for k in range(dr):
        y0=.50+(h-.35)*k/dr;y1=.50+(h-.35)*(k+1)/dr;r=.440-.010*k;cc=C(vr(c,.05));m.lathe([(0,y0),(r-.018,y0),(r,y0+.022),(r-.006,y1-.022),(r-.024,y1),(0,y1)],n*2,lambda co,nn,t,cc=cc:cc*lerp(.66,1.12,sstep(-.9,.95,nn.y*.6+nn.z*.45+.3))*(1+.12*noise(co,4))*(.80 if t%2 else 1),deform=lambda v,a:V3(v.x*(1-(.045 if round(a/TAU*n*2)%2 else 0)),v.y,v.z*(1-(.045 if round(a/TAU*n*2)%2 else 0))),angle=26)
    ro(m,[(0,h+.13),(.42,h+.13),(.45,h+.17),(.42,h+.21),(.46,h+.26),(.56,h+.36),(.58,h+.40),(0,h+.40)],(0,0,0),0xc2c7d2,16,stn(0xc2c7d2));bx(m,(1.16,.18,1.16),(0,h+.48,0),0xc2c7d2,paint=stn(0xc2c7d2),bev=.030)
    for a in range(4):M=RY(a*math.pi/2+math.pi/4);m.loft([[M@V3(x,y,z) for x,y,z in((-.09*w,h+.16+.24*u,.40+.20*u**2),(.09*w,h+.16+.24*u,.40+.20*u**2),(.06*w,h+.17+.24*u,.45+.24*u**2),(-.06*w,h+.17+.24*u,.45+.24*u**2))] for u,w in((0,1.2),(.5,1),(1,.5))],stn(0xd0d4dc),angle=40)
    return m
def pillarb():
    m=M_('pillarb');c=0xa8acba;bx(m,(1.20,.22,1.20),(0,.11,0),STN,paint=stn(STN),bev=.030);ro(m,[(0,.20),(.58,.20),(.60,.27),(.56,.33),(.49,.36),(.52,.42),(.50,.47),(.45,.50),(0,.50)],(0,0,0),c,16,stn(c));n=16
    def drum(y0,y1,r,M=None,jag=0):cc=C(vr(c,.05));m.lathe([(0,y0),(r-.018,y0),(r,y0+.022),(r-.006,y1-.022),(r-.030,y1),(0,y1-(.10 if jag else 0))],n*2,lambda co,nn,t:cc*lerp(.66,1.12,sstep(-.9,.95,nn.y*.6+nn.z*.45+.3))*(1+.12*noise(co,4)),deform=lambda v,a:V3(v.x*(1-(.045 if round(a/TAU*n*2)%2 else 0)),v.y+(jag*noise(V3(v.x*3,v.z*3,1),2) if v.y>y1-.05 else 0),v.z*(1-(.045 if round(a/TAU*n*2)%2 else 0))),M=M,angle=26)
    drum(.50,1.22,.44);drum(1.22,1.86,.43,None,.45);drum(-.36,.36,.42,TR(.85,.40,.55)@RY(.7)@RZ(math.pi/2-.03),.12)
    for i,(x,z,s) in enumerate(((-.75,.55,.20),(-.60,-.70,.15),(.30,.92,.13),(.98,-.30,.17),(-.98,.10,.11))):rocky(m,(x,-.02,z),(s,s*.72,s*.9),0x9a9eae,i+2,7,5)
    return m
def tent1():
    m=M_('tent1');h=2.5;P=zp(.60,1.14,.05)
    for s in(-1,1):
        R=[]
        for j in range(9):
            z=-1.42+2.84*j/8;sag=.10*math.sin(math.pi*j/8);R.append([V3(s*(1.56*u-(.12*math.sin(math.pi*u)*(1 if 1 else 0))),h-h*u-sag*(1-u)*.6-.02*math.sin(z*5)*math.sin(math.pi*u),z*(1+.02*u)) for u in [i/6 for i in range(7)]]+[V3(s*(1.56*u-.12*math.sin(math.pi*u)-.03),h-.045-h*u*.985-sag*(1-u)*.6,z*(1+.02*u)) for u in [i/6 for i in range(6,-1,-1)]])
        m.loft(R,P,zone=0,angle=60)
        m.loft([[V3(s*(1.52*u),h-h*u,1.40+.03*k) for u in(.05,.35,.7,1)]+[V3(s*(1.52*u*lerp(.30,.62,u)),h-h*u,1.40+.05*math.sin(u*9)+.03*k) for u in(1,.7,.35,.05)] for k in(0,1)],lambda co,n,t:P(co,n,t)*.86,zone=0,angle=40)
        tb(m,[(s*1.42,.16,1.34),(s*1.98,.02,1.70)],.010,CRM,4,1);tb(m,[(s*1.42,.16,-1.34),(s*1.98,.02,-1.70)],.010,CRM,4,1)
        for z in(1.70,-1.70):cy(m,.022,.018,.16,(s*1.98,-.04,z),DK,6,R=RZ(-s*.35))
    m.loft([[V3(x,y,-1.40-.03*k) for x,y in((-1.52,0),(1.52,0),(0,h-.05))] for k in(0,1)],lambda co,n,t:P(co,n,t)*.72,zone=0,angle=30)
    for z in(-1.41,1.41):tb(m,[(0,0,z),(0,h+.26,z)],.040,DK,8,1);ball(m,.052,brs(),M=TR(0,h+.30,z),seg=8,rows=5)
    m.tube([V3(0,h+.005-.10*math.sin(math.pi*i/8)*.6,-1.5+3.0*i/8) for i in range(9)],.050,7,lambda co,n,t:C(0xe0b060)*lerp(.7,1.15,sstep(-.6,.9,n.y)),angle=60)
    m.box((.80,.09,1.70),wd(0xb89a68),bevel=.04,segs=2,M=TR(-.55,.05,-.2));bx(m,(.46,.12,.26),(-.55,.13,-.86),CRM,bev=.05,segs=2);return m
def tent2():
    m=M_('tent2');h=2.6;P=zp(.60,1.14,.05);n=24
    def d(v,a):f=abs(math.cos(a*4));k=1-.085*f*(1-v.y/h)**.5*(v.y<h*.97);return V3(v.x*k,v.y,v.z*k)
    m.lathe([(2.20,0),(1.96,.30),(1.30,1.10),(.72,1.76),(.30,2.28),(.075,2.60),(.03,2.60)],n,lambda co,nn,t:P(co,nn,t),deform=d,zone=0,angle=60,caps=False)
    m.lathe([(1.335,1.02),(1.385,1.04),(1.225,1.22),(1.18,1.22)],n,lambda co,nn,t:C(0xe8c070)*lerp(.7,1.1,sstep(-.5,.9,nn.y)),deform=d,angle=60,caps=False)
    m.loft([[V3(x,y,z) for x,y,z in((-.62*u,1.62-1.62*u,.86+1.14*u),(-.02,1.62-1.62*u,.90+1.16*u),(.62*u,1.62-1.62*u,.86+1.14*u))] for u in(.02,.5,1)],flat3(0x1c1418),angle=30)
    for s in(-1,1):m.loft([[V3(s*(.62*u+.05),1.62-1.62*u,.90+1.16*u),V3(s*(.62*u+.30*u*.9),1.62-1.60*u,.92+1.06*u),V3(s*(.62*u+.20*u),1.62-1.60*u,.98+1.20*u)] for u in(.05,.35,.7,1)],lambda co,nn,t:P(co,nn,t)*1.05,zone=0,angle=50)
    for i in range(7):a=TAU*i/7+.3;tb(m,[(.06*math.sin(a),2.50,.06*math.cos(a)),(.24*math.sin(a+3.1),3.18+.12*(i%3),.24*math.cos(a+3.1))],.024,DK,6,1)
    for i in range(6):a=TAU*(i+.5)/6;tb(m,[(1.98*math.sin(a),.28,1.98*math.cos(a)),(2.55*math.sin(a),.02,2.55*math.cos(a))],.010,CRM,4,1);cy(m,.024,.018,.17,(2.55*math.sin(a),-.04,2.55*math.cos(a)),DK,6)
    return m
def campfire():
    m=M_('campfire');rn=random.Random(1)
    for i in range(10):a=TAU*i/10+rn.uniform(-.1,.1);r=.56+rn.uniform(-.03,.04);s=rn.uniform(.115,.155);rocky(m,(r*math.sin(a),-.02,r*math.cos(a)),(s,s*.78,s*.95),vr(0x9498a6,.10),i,7,5)
    ro(m,[(.50,.012),(.30,.035),(0,.045)],(0,0,0),0x2a2220,12,lambda co,n,t:lerp(C(0xd8501a),C(0x2a2220),sstep(.05,.36,math.hypot(co.x,co.z))))
    for i in range(5):
        a=TAU*i/5;M=TR(0,.16,0)@RY(a)@RX(1.18);m.lathe([(0,-.05),(.055,-.05),(.066,.12),(.060,.46),(0,.46)],8,lambda co,n,t:C(0xd8a870) if n.dot(M.to_3x3()@V3(0,1,0))>.8 else lerp(C(0x1c1614),C(0x6a4428),sstep(.10,.42,math.hypot(co.x,co.z)))*lerp(.7,1.25,sstep(-.6,.9,n.y)),M=M,angle=40)
    flame(m,(0,.10,0),1.75,5,4);return m
def stall():
    m=M_('stall');P=zp(.62,1.14,.04);WH=lambda co,n,t:C(0xf8f0dc)*lerp(.70,1.08,sstep(-.8,.9,n.y))
    for i in range(4):bx(m,(2.64,.050,.275),(0,.800,-.42+.28*i),vr(OAK,.08),bev=.008)
    for x in(-1,1):
        for z in(-1,1):tb(m,[(x*1.30,0,z*.60),(x*1.30,2.42 if z>0 else 2.92,z*.60)],.050,DK,8,1)
        bx(m,(.05,.08,1.20),(x*1.30,.40,0),DK)
    tb(m,[(-1.42,2.88,-.60),(1.42,2.88,-.60)],.036,DK,7,1);tb(m,[(-1.42,2.38,.60),(1.42,2.38,.60)],.036,DK,7,1)
    bx(m,(2.60,.60,.024),(0,.47,.60),OAK,bev=.004);n=9;W=3.05;yy=lambda u,x:2.98-.62*u-.07*math.sin(math.pi*u)-.025*math.cos(x*math.pi*2/(W/n)*.5);zz=lambda u:-.72+1.80*u
    for k in range(n):
        x0=-W/2+W*k/n;x1=x0+W/n;zn=0 if k%2==0 else None;R=[]
        for u in [i/5 for i in range(6)]:R.append([V3(x0,yy(u,0)+.02,zz(u)),V3((x0+x1)/2,yy(u,0)+.045,zz(u)),V3(x1,yy(u,0)+.02,zz(u)),V3(x1,yy(u,0)-.004,zz(u)),V3(x0,yy(u,0)-.004,zz(u))])
        m.loft(R,P if zn==0 else WH,zone=zn,angle=40)
        e=yy(1,0);pts=[(x0,e+.015),(x1,e+.015),(x1,e-.13)]+[((x0+x1)/2+(W/n/2)*math.cos(a),e-.13-.085*math.sin(a)) for a in(.6,1.2,math.pi/2,1.94,2.54)]+[(x0,e-.13)];plate(m,pts,1.080,1.100,P if zn==0 else WH,zone=zn,bevel=0)
    for k in range(9):
        x0=-1.31+2.62*k/9;x1=x0+2.62/9;zn=0 if k%2==0 else None;plate(m,[(x0,.84),(x1,.84),(x1,.52),((x0+x1)/2,.42),(x0,.52)],.612,.628,P if zn==0 else WH,zone=zn,bevel=0)
    return m
def cart():
    m=M_('cart')
    for i in range(5):bx(m,(.248,.045,2.20),(-.50+.25*i,.68,0),vr(OAK,.10),bev=.006)
    for x in(-1,1):
        for k in range(2):bx(m,(.040,.165,2.20),(x*(.65+.012*k),.80+.18*k,0),vr(LTW,.08),bev=.008)
        for z in(-1.0,-.05,.95):bx(m,(.060,.46,.075),(x*.695,.82,z),DK,bev=.010)
        W=TR(x*.80,.50,-.20)@RZ(math.pi/2);m.lathe([(.40,-.045),(.50,-.045),(.50,.045),(.40,.045),(.40,-.045)],22,wd(DK),M=W,angle=30,caps=False);m.lathe([(.498,-.050),(.518,-.050),(.518,.050),(.498,.050)],22,irn(),M=W,angle=30,caps=False)
        ro(m,[(0,-.10),(.080,-.10),(.092,-.04),(.092,.04),(.080,.10),(0,.10)],(0,0,0),OAK,10,None,W);
        for i in range(8):a=TAU*i/8;tb(m,[W@V3(.07*math.sin(a),0,.07*math.cos(a)),W@V3(.42*math.sin(a),0,.42*math.cos(a))],.026,LTW,6,1)
        tb(m,[(x*.44,.62,.9),(x*.44,.66,1.7),(x*.40,.78,2.62)],.038,DK,8,3)
    for z in(-1.10,1.10):bx(m,(1.28,.34,.040),(0,.86,z),vr(LTW,.06),bev=.008)
    bx(m,(1.50,.075,.095),(0,.50,-.20),DK,bev=.010);bx(m,(.12,.12,1.9),(-.40,.61,0),DK,bev=.010);bx(m,(.12,.12,1.9),(.40,.61,0),DK,bev=.010);bx(m,(.84,.055,.06),(0,.76,2.50),DK,bev=.010)
    return m
def altar():
    m=M_('altar');c=0xc8ccd6;bx(m,(1.96,.14,1.04),(0,.07,0),STN,paint=stn(STN),bev=.026);bx(m,(1.70,.76,.80),(0,.52,0),c,paint=stn(c),bev=.018);bx(m,(1.94,.13,1.02),(0,.965,0),0xd8dce4,paint=stn(0xd8dce4),bev=.030)
    for x in(-1,0,1):
        plate(m,[(x*.53-.21,.20),(x*.53+.21,.20),(x*.53+.21,.62)]+[(x*.53+.21*math.cos(a),.62+.20*math.sin(a)) for a in(.5,1.0,math.pi/2,2.14,2.64)]+[(x*.53-.21,.62)],.398,.414,stn(0x9a9eae),bevel=.008)
        q=x*.53;plate(m,[(q,.30),(q+.09,.46),(q,.66),(q-.09,.46)],.412,.428,brs(),bevel=.006)
    for x in(-1,1):ro(m,[(.060,.14),(.075,.18),(.052,.22),(.048,.80),(.075,.86),(.080,.90)],(x*.83,0,.39),c,10,stn(c),caps=False)
    RD=lambda co,n,t:C(0xa02a34)*lerp(.70,1.12,sstep(-.7,.9,n.y+n.z*.4));m.loft([[V3(x,y,z) for y,z in((1.034,-.50),(1.046,-.50),(1.046,.50),(1.034,.53),(.62,.545),(.62,.530),(1.020,.515))] for x in(-.30,.30)],RD,angle=40)
    for x in(-.27,.27):bx(m,(.022,.004,1.0),(x,1.048,0),BR,paint=flat3(0xe8c060),bev=0);bx(m,(.022,.40,.004),(x,.82,.549),BR,paint=flat3(0xe8c060),bev=0)
    for i in range(7):tb(m,[(-.27+.09*i,.62,.54),(-.27+.09*i,.55,.54)],.012,BR,5,1,flat3(0xe8c060))
    for x in(-1,1):ro(m,[(0,0),(.095,0),(.10,.02),(.030,.05),(.040,.10),(.022,.14),(.060,.19),(.062,.21),(0,.21)],(x*.66,1.03,-.06),BR,12,brs());cy(m,.030,.027,.20,(x*.66,1.235,-.06),CRM,9,flat3(0xf8f0d4));flame(m,(x*.66,1.435,-.06),.34,1,3)
    ro(m,[(0,0),(.075,0),(.030,.03),(.026,.09),(.095,.15),(.11,.23),(.095,.23),(.08,.16),(0,.13)],(0,1.046,-.10),BR,14,brs());return m
def bars():
    m=M_('bars');w=3.0;n=10
    for i in range(n+1):x=-w/2+.05+(w-.10)*i/n;tb(m,[(x,.06,0),(x,2.60,0)],.026,IR,7,1,irn(0x484c5a))
    for y in(.08,1.30,2.52):bx(m,(w,.075,.050),(0,y,0),IR,paint=irn(0x3e4250),bev=.010)
    for i in range(0,n+1,1):x=-w/2+.05+(w-.10)*i/n;ro(m,[(.022,0),(.014,.010),(0,.013)],(x,1.30,.025),IRL,6,irn(IRL),RX(math.pi/2))
    return m
def statue():
    m=M_('statue');P=zp(.58,1.16,.12,3);bx(m,(.98,.16,.98),(0,.08,0),STN,paint=stn(STN),bev=.026);bx(m,(.80,.30,.80),(0,.30,0),0xa8acba,paint=stn(0xa8acba),bev=.020);bx(m,(.90,.09,.90),(0,.485,0),STN,paint=stn(0xb8bcc8),bev=.024);bx(m,(.44,.13,.014),(0,.30,.404),BR,paint=brs(),bev=.006)
    def rb(v,a):f=.050*math.sin(a*7+1)*sstep(1.75,.6,v.y);k=1+f/max(.15,math.hypot(v.x,v.z))*(v.y<1.8);return V3(v.x*k,v.y,v.z*k*.86)
    m.lathe([(0,.53),(.34,.53),(.335,.60),(.27,1.00),(.215,1.36),(.205,1.48),(.255,1.74),(.275,1.86),(.20,1.98),(.095,2.02),(.085,2.10),(0,2.10)],26,P,deform=rb,zone=0,angle=50)
    m.lathe([(0,-.17),(.085,-.150),(.128,-.05),(.140,.05),(.105,.14),(0,.17)],16,P,M=TR(0,2.24,.015),deform=lambda v,a:V3(v.x*.88,v.y,v.z),zone=0,angle=60)
    m.lathe([(.175,-.24),(.180,-.08),(.186,.05),(.150,.17),(.06,.235),(0,.24)],18,P,M=TR(0,2.24,-.020),deform=lambda v,a:V3(v.x*(1-.0),v.y,v.z-.055*max(0,math.cos(a))**2*(v.y<.16)-(.10*max(0,math.cos(a))**6 if v.y<.10 else 0)),zone=0,angle=60,caps=False)
    m.loft([[V3(.020*w,2.27-u*.085,.145+.030*u),V3(-.020*w,2.27-u*.085,.145+.030*u),V3(0,2.27-u*.085,.165+.040*u)] for u,w in((0,.6),(1,1))],P,zone=0,angle=50)
    for s in(-1,1):
        m.tube(spline([V3(s*.24,1.84,0),V3(s*.32,1.62,.06),V3(s*.24,1.44,.20),V3(s*.04,1.42,.285)],5),lambda u:.082+.030*math.sin(u*2.4)+.022*u,10,P,zone=0,angle=60);ball(m,.052,P,zone=0,M=TR(s*.030,1.43,.315),seg=9,rows=6);bx(m,(.030,.012,.010),(s*.052,2.285,.142),0x5a5e6a,zone=0,bev=0,paint=lambda co,n,t:.42)
    blade(m,-.88,0,lambda u:.036*(1-.8*max(0,u-.9)/.1),lambda u:.012,paint=P,zone=0) if 0 else None
    m.loft([[V3(x,y,z+.335) for x,z in((-.038*w,0),(0,.014),(.038*w,0),(0,-.014))] for y,w in((.55,.12),(.66,1),(1.34,1.05))],P,zone=0,angle=20);bx(m,(.25,.040,.045),(0,1.36,.335),0,zone=0,bev=.010);tb(m,[(0,1.37,.335),(0,1.54,.335)],.020,0,8,1,zone=0);ball(m,.032,P,zone=0,M=TR(0,1.565,.335),seg=8,rows=5);return m
def scarecrow():
    m=M_('scarecrow');tb(m,[(0,-.05,0),(.01,1.0,0),(0,2.0,0)],.046,DK,8,2);tb(m,[(-.78,1.52,0),(0,1.56,0),(.78,1.50,0)],.036,DK,8,2);SH=lambda co,n,t:C(0xa8573c)*lerp(.66,1.14,sstep(-.7,.9,n.y+n.z*.4))*(.80 if int((co.y+4)*9)%2 else 1)
    m.lathe([(.27,.94),(.25,1.10),(.24,1.40),(.255,1.60),(.17,1.70),(.07,1.74)],16,SH,deform=lambda v,a:V3(v.x*(1.12+(.05*math.sin(a*9) if v.y<1 else 0)),v.y+(.05*math.sin(a*8) if v.y<1 else 0),v.z*.72),angle=60,caps=False)
    for s in(-1,1):
        m.tube([V3(s*.18,1.60,0),V3(s*.42,1.555,.01),V3(s*.64,1.52,0)],lambda u:.105-.020*u,9,SH,angle=60)
        for i in range(8):a=TAU*i/8;tb(m,[(s*.62,1.52,0),(s*(.80+.05*(i%3)),1.52+.075*math.sin(a),.075*math.cos(a))],.013,0xe8c060,4,1)
    for i in range(10):a=TAU*i/10;tb(m,[(.16*math.sin(a),1.02,.12*math.cos(a)),(.25*math.sin(a),.78-.05*(i%3),.19*math.cos(a))],.016,0xe0b850,4,1)
    m.lathe([(0,-.19),(.10,-.18),(.175,-.08),(.195,.03),(.155,.15),(0,.20)],14,lambda co,n,t:C(0xd0b47c)*lerp(.68,1.12,sstep(-.7,.9,n.y+n.z*.4)),M=TR(0,1.95,.0),angle=60);m.tube([V3(.10*math.sin(a),1.765,.10*math.cos(a)) for a in [TAU*i/10 for i in range(11)]],.020,6,wd(0x8a5a30),angle=60)
    for s in(-1,1):
        for r in(-.6,.6):bx(m,(.066,.014,.010),(s*.072,1.985,.182),0x2a1a14,RZ(r+math.pi/4*0),paint=flat3(0x2a1a14),bev=0)
    m.tube([V3(-.075+.15*i/6,1.875-.022*math.sin(math.pi*i/6),.180) for i in range(7)],.0065,4,flat3(0x2a1a14),angle=60)
    for i in range(5):bx(m,(.007,.030,.008),(-.06+.03*i,1.868-.016*math.sin(math.pi*(i+.5)/5),.185),0x2a1a14,paint=flat3(0x2a1a14),bev=0)
    HT=lambda co,n,t:C(0x7a5a36)*lerp(.62,1.15,sstep(-.5,.9,n.y));m.lathe([(.0,.0),(.34,-.02),(.36,.0),(.20,.045),(.165,.09),(.140,.24),(.06,.30),(0,.29)],16,HT,M=TR(0,2.08,-.01)@RX(-.10)@RZ(.08),deform=lambda v,a:V3(v.x,v.y+.030*math.sin(a*2) if v.y<.03 else v.y,v.z),angle=50);m.lathe([(.172,.06),(.182,.07),(.178,.105),(.165,.11)],16,flat3(0x8a2f2a),M=TR(0,2.08,-.01)@RX(-.10)@RZ(.08),angle=40,caps=False);return m
def board():
    m=M_('board')
    for x in(-1,1):bx(m,(.125,2.36,.125),(x*.94,1.18,0),DK,bev=.016);m.loft([[V3(x*(.94+.0),.0+.40*t,s*(.34-.30*t)+d*.03) for d in(-1,1)]+[V3(x*(.94+.05),.0+.40*t,s*(.34-.30*t)+d*.03) for d in(1,-1)] for s in(1,) for t in(0,1)],wd(DK),angle=30)
    for i in range(5):bx(m,(1.80,.250,.040),(0,1.08+.262*i,0),vr(OAK,.08),bev=.008)
    for y in(.93,2.28):bx(m,(1.98,.085,.090),(0,y,.012),DK,bev=.014)
    for s in(-1,1):
        for r in range(2):m.loft([[V3(x,2.72-.16*r-q[0],s*(.04+.20*r+q[1])) for q in((0,0),(.19,.25),(.215,.24),(.04,-.01))] for x in(-1.18,1.18)],wd(0xb84a34 if r%2==0 else 0xa84030,.70,1.12),angle=30)
    bx(m,(2.42,.075,.11),(0,2.745,0),0x8a3226,bev=.020)
    for x,y,w,h,c,r,n in((-.56,1.82,.36,.46,0xf2e8cc,.06,6),(-.10,1.90,.32,.38,0xe8d8b0,-.05,4),(.36,1.76,.40,.52,0xf6eed6,.03,7),(-.62,1.24,.30,.36,0xe8d8b0,-.08,4),(-.16,1.28,.38,.46,0xf2e8cc,.04,6),(.32,1.20,.26,.32,0xf6eed6,.10,3),(.66,1.30,.24,.44,0xe0d0a4,-.04,5)):M=TR(x,y,.026)@RZ(r)@RX(math.pi/2);leafpaper(m,w,h,M,n,c);ball(m,.018,flat3(0xc83a2a if n%2 else 0x3a6ab0),M=TR(x,y+h*.44,.034),seg=7,rows=4)
    return m
def waystone():
    m=M_('waystone');rn=random.Random(3);n=9
    for i in range(n):a0=TAU*i/n;a1=a0+TAU/n-.05;c=vr(0x969aaa,.08);m.loft([[V3(q*math.sin(a),y,q*math.cos(a)) for q,y in((.80,0),(1.66,0),(1.60,.20+.03*(i%2)),(.80,.24))] for a in(a0,(a0+a1)/2,a1)],stn(c),angle=30,bevel=.030,segs=1)
    ro(m,[(.92,0),(.90,.30),(0,.32)],(0,0,0),0xb4b8c6,14,stn(0xb4b8c6))
    H=3.72;S=[]
    for u in [0,.10,.28,.5,.72,.88,.97,1]:w=(.56-.17*u)*(1 if u<.9 else 1-.55*((u-.9)/.1)**1.6);d=(.37-.11*u)*(1 if u<.9 else 1-.5*((u-.9)/.1)**1.6);S.append([V3(math.copysign(abs(math.sin(a))**.55,math.sin(a))*w*(1+.06*noise(V3(math.sin(a)*2,u*5,math.cos(a)*2),1.5)),.28+(H-.28)*u,math.copysign(abs(math.cos(a))**.55,math.cos(a))*d) for a in [TAU*(i+.5)/14 for i in range(14)]])
    m.loft(S,lambda co,nn,t:C(0x9498aa)*lerp(.60,1.16,sstep(-.9,.95,nn.y*.8+nn.z*.35))*(1+.16*noise(co,3))*lerp(.82,1,sstep(.3,1.1,co.y)),angle=34)
    f=lambda y:.37-.11*(y-.28)/(H-.28)+.012;G=lambda P,r=.020:lit(m,tb2(m,[V3(x,y,f(y)) for x,y in P],r,0x9af4ff))
    G([(.235*math.sin(a),2.58+.235*math.cos(a)) for a in [TAU*i/22 for i in range(23)]],.021);G([((.165 if i%2==0 else .048)*math.sin(TAU*i/8),2.58+(.165 if i%2==0 else .048)*math.cos(TAU*i/8)) for i in range(9)],.017)      # a four-pointed star in a ring, and a road winding down from it: signs of the game's own
    G([(.085*math.sin(TAU*1.5*t/20),2.22-.72*t/20) for t in range(21)],.017)
    for y in(2.10,1.86,1.62):G([(.0,y+.035),(.035,y),(.0,y-.035),(-.035,y),(.0,y+.035)],.009)
    m.lathe([(0,0),(.26,.015),(.20,.055),(0,.075)],12,lambda co,nn,t:C(0x5a8a3a)*lerp(.7,1.15,sstep(0,1,nn.y)),M=TR(-.16,3.60,-.04)@RZ(.25),angle=60);leafs(m,(-.62,.30,.30),7,0x3a6a2a,0x7ab04a,.24,3);leafs(m,(.60,.30,-.20),6,0x3a6a2a,0x7ab04a,.22,4);return m
def hullp(m,inner=1):
    n=13;Z=[-2.0+4.0*i/(n-1) for i in range(n)];W=lambda z:.76*max(.0,1-abs(z/2.04)**2.7)**.72*(1-.10*(z<-1.2));Y0=lambda z:-.20+.34*abs(z/2)**3.0;Y1=lambda z:.305+.16*abs(z/2)**2.4
    def sec(z,o):w,a,b=W(z)-o+.012,Y0(z)+o,Y1(z);return [V3(w*math.sin(q)**.62*1 if q<math.pi/2 else w,lerp(a,b,(1-math.cos(min(q,math.pi/2)))**.9),z) for q in(0,.35,.7,1.05,1.35,math.pi/2)]
    for s in(-1,1):
        R=[]
        for z in Z:o=[V3(s*p.x,p.y,p.z) for p in sec(z,0)];i=[V3(s*max(0,p.x),p.y,p.z*.985) for p in sec(z,.045)];R.append(o+i[::-1])
        m.loft(R,lambda co,nn,t:C([0x7a4e2c,0x94643a,0x865a34,0xa06c40,0x8a5c36,0xb07a48][min(5,int((t%1000)%12)) if (t%1000)<6 else 1])*lerp(.66,1.14,sstep(-.8,.9,nn.y*.6+nn.z*.2+.2)),angle=28)
        m.tube([V3(s*(W(z)+.022),Y1(z)+.010,z) for z in Z],.034,7,wd(DK),angle=60)
    bx(m,(.055,.62,.12),(0,.14,2.0),DK,RX(.14),bev=.012);bx(m,(.10,.48,.055),(0,.18,-1.97),DK,bev=.012);tb(m,[(0,-.19,-1.7),(0,-.225,0),(0,-.17,1.6),(0,.05,1.98)],.034,DK,6,4)
    return W,Y1
def boat():
    m=M_('boat');W,Y1=hullp(m)
    for z in(-1.0,-.05,.90):bx(m,(2*W(z)-.03,.040,.27),(0,.235,z),vr(OAK,.08),bev=.008)
    for i in range(4):bx(m,(.195,.022,2.0),(-.30+.20*i,-.060,0),vr(LTW,.10),bev=0)
    for z in(-1.45,-.52,.42,1.35):
        for s in(-1,1):m.tube([V3(s*(W(z)-.050)*math.sin(q)**.62,lerp(-.15,Y1(z)-.02,(1-math.cos(q))**.9),z) for q in(.2,.6,1.0,1.3,1.55)],.020,5,wd(DK),angle=60)
    for s in(-1,1):
        tb(m,[(s*.36,.285,-1.35),(s*.44,.285,1.10)],.021,LTW,7,1);m.loft([[V3(s*(.445+.0)+a*w,.285+b*.010,z) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))] for z,w in((1.05,.025),(1.20,.062),(1.62,.070),(1.68,.055))],wd(LTW),angle=30)
        for z in(-.10,.10):cy(m,.012,.012,.10,(s*(W(0)+.018),.31,z),IR,6,irn())
    m.tube([V3((.20-.0014*i)*math.sin(i*.55)*(.5+.5*(i%24)/24),-.05+.0016*i,-1.42+(.20-.0014*i)*math.cos(i*.55)*(.5+.5*(i%24)/24)) for i in range(48)],.016,5,wd(0xd8b878),angle=60);return m
def sailboat():
    m=M_('sailboat');W,Y1=hullp(m);n=9
    m.loft([[V3(-(W(z)-.05),.262,z),V3(W(z)-.05,.262,z),V3(W(z)-.05,.285,z),V3(-(W(z)-.05),.285,z)] for z in [-1.86+3.72*i/12 for i in range(13)]],lambda co,nn,t:C(0xb8824a)*(.80 if int((co.x+3)*8)%2 else 1.02)*lerp(.8,1.08,sstep(0,1,nn.y)),angle=30)
    for i in range(-3,4):bx(m,(.012,.004,3.2-abs(i)*.34),(i*.17,.288,0),DK,paint=flat3(0x6a4426),bev=0)
    bx(m,(1.24,.050,.28),(0,.40,-.30),OAK,bev=.012);bx(m,(1.0,.050,.26),(0,.40,1.06),OAK,bev=.012)
    for x in(-1,1):bx(m,(.05,.10,.22),(x*.50,.335,-.30),DK);bx(m,(.05,.10,.20),(x*.40,.335,1.06),DK)
    ro(m,[(.095,.28),(.10,.34),(.062,.40),(.058,1.6),(.045,3.16),(.060,3.18),(.060,3.22),(0,3.25)],(0,0,.70),DK,10,wd(0x7a4e2c))
    for y in(.46,1.10,2.40):ro(m,[(.056,y-.03),(.068,y-.03),(.066,y+.03),(.054,y+.03)],(0,0,.70),IR,10,irn(),caps=False)
    for s in(-1,1):tb(m,[(s*.72,.40,.34),(s*.03,2.95,.70)],.011,CRM,4,1)
    tb(m,[(0,.52,1.96),(0,3.02,.72)],.011,CRM,4,1)
    plate(m,[(-.05,-.52),(.21,-.50),(.17,.02),(.06,.34),(-.05,.34)],-.024,.024,wd(DK),M=TR(0,.16,-2.0)@RY(math.pi/2),bevel=.008);tb(m,[(0,.50,-2.04),(0,.58,-1.80),(0,.60,-1.44)],.024,OAK,7,3)
    m.loft([[V3(-.006*k,3.10-.02*u,.70-.02-u*.46),V3(-.006*k,2.92+.05*u,.70-.02-u*.46)] for k in(1,) for u in(0,.5,1)]+[],flat3(0xc8452f),angle=60,caps=False) if 0 else None
    m.mesh([V3(.004,3.17,.69),V3(.004,2.93,.69),V3(.03,3.05,.24),V3(-.004,3.17,.69),V3(-.004,2.93,.69),V3(.022,3.05,.24)],[(0,1,2),(5,4,3)],flat3(0xc8452f));return m
def sail():
    m=M_('sail');tb(m,[(0,.78,.02),(0,.78,-1.68)],.030,DK,8,1);P=lambda y,z,s:V3(.10*math.sin(math.pi*min(1,max(0,-z/1.6)))*math.sin(math.pi*min(1,(y-.8)/2.4))+s*.008,y,z);R=[]
    for u in [i/9 for i in range(10)]:
        y=lerp(.86,3.02,u);z1=lerp(-1.60,-.06,u);R.append([P(y,lerp(-.05,z1,t),1) for t in [j/6 for j in range(7)]]+[P(y,lerp(-.05,z1,t),-1) for t in [j/6 for j in range(6,-1,-1)]])
    RDS=lambda co,n,t:C(0xc8452f if 1.46<co.y<1.92 else 0xf4ecd8)*lerp(.78,1.06,sstep(-.6,.8,n.y+abs(n.x)*.5));m.loft(R,RDS,angle=60)
    for y in(1.0,1.5,2.0,2.5,2.9):m.tube([V3(.052*math.sin(a),y,.02+.052*math.cos(a)) for a in [TAU*i/8 for i in range(9)]],.008,4,wd(DK),angle=60)
    for i in range(4):z=-.35-.35*i;tb(m,[(.03,1.18,z),(.055,1.02,z)],.007,CRM,4,1)
    return m
