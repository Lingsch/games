from w_bow import *
FACE=lambda *p:TR(*p)@RX(math.pi/2)          # lathe axis toward the viewer (+Z)
def disc(m,r,dome,face,back=None,t=.012,seg=32,rim=None,rr=.012,lv=(1,.86,.66,.42,.18,0),lip=0):
    m.lathe([(r*q,dome*(1-q*q)) for q in lv[::-1]],seg,face,M=FACE(0,0,0),angle=45,ao=.5);m.lathe([(r*q,dome*(1-q*q)-t) for q in lv],seg,back or grain(0x6a4a30,0x8a6644),M=FACE(0,0,0),angle=45)
    if rim:torus(m,r,rr,rim,M=FACE(0,0,-t*.4),seg=seg,s2=8)
def dz(r,dome):return lambda x,y:dome*(1-(x*x+y*y)/(r*r))
def shell(m,O,z,face,back=None,t=.014,rim=None,rr=.011,c=(0,0),lv=(1,.88,.68,.44,.2),ao=.5,sq=1):
    ring=lambda k,d:[V3(c[0]+(x-c[0])*k,c[1]+(y-c[1])*k,z(c[0]+(x-c[0])*k,c[1]+(y-c[1])*k)+d) for x,y in O]
    m.loft([ring(k,0) for k in lv],face,angle=45,ao=ao);m.loft([ring(k,-t) for k in lv],back or grain(0x6a4a30,0x8a6644),angle=45)
    if rim:P=[V3(x,y,z(x,y)-t*.5) for x,y in O];P.append(P[0]);m.tube(P,rr,8,rim,angle=60,caps=False)
def pts_on(O,n):
    L=[0]
    for i in range(len(O)):a,b=O[i],O[(i+1)%len(O)];L.append(L[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    out=[]
    for k in range(n):
        d=L[-1]*k/n;i=max(j for j in range(len(O)) if L[j]<=d);u=(d-L[i])/max(1e-9,L[i+1]-L[i]);a,b=O[i],O[(i+1)%len(O)];out.append((lerp(a[0],b[0],u),lerp(a[1],b[1],u)))
    return out
def studs(m,O,z,n,k,r,p):
    for x,y in pts_on(O,n):stud(m,FACE(x*k,y*k,z(x*k,y*k)),r,zone=None,paint=p,seg=8)
def boss(m,r,h,p,x=0,y=0,z=0):m.lathe([(r*1.5,0),(r*1.48,.006),(r*1.12,.009),(r,.016),(r*.92,h*.55),(r*.6,h*.88),(0,h)],20,p,M=FACE(x,y,z),angle=35)
def sh_frost():
    m=Model('sh_frost');z=dz(.30,.040);disc(m,.300,.040,lambda co,n,t:lerp(srgb(0xb8a88a),srgb(0xe8dcc4),.5+.5*noise(co,14)));bo=lambda co,n,t:lerp(srgb(0xd8c49c),srgb(0xfff8e8),sstep(-.3,.4,noise(co,18)+.4*n.y))
    for k in range(7):          # whale ribs over sealskin
        x=lerp(-.235,.235,k/6);h=math.sqrt(max(0,.292**2-x*x));m.tube([V3(x*(1-.10*math.cos(v*math.pi/2)),h*v,z(x,h*v)+.013) for v in[i/8*2-1 for i in range(17)][0:9:1]+[i/8 for i in range(1,9)]] if 0 else [V3(x*(1-.12*math.cos(v*math.pi/2)),h*v,z(x,h*v)+.011) for v in[i/8-1 for i in range(17)]],lambda u:.0165-.006*abs(u*2-1),8,bo,angle=60)
    torus(m,.300,.0155,bo,M=FACE(0,0,-.002),seg=32,s2=8);boss(m,.062,.060,met(0x8a98a4),0,0,.040);[crystal(m,TR(.030*math.sin(a),.030*math.cos(a),.082)@RX(math.pi/2-.35*math.cos(a))@RZ(-.35*math.sin(a)),.0125,.062,0x5ab0e0,0xeafaff,6,.6) for a in(0,2.1,4.2)];crystal(m,TR(0,0,.082)@RX(math.pi/2),.018,.085,0x5ab0e0,0xeafaff,6,.6)
    for k in range(16):a=TAU*k/16;m.tube([V3(.286*math.sin(a),.286*math.cos(a),.012),V3(.318*math.sin(a),.318*math.cos(a),.004),V3(.300*math.sin(a+.03),.300*math.cos(a+.03),-.016)],.0044,5,hexc(0x5a7a9a),ao=.4)
    straps(m,.09);return m.finish(reach=.06)
def sh_storm():          # planks off a hull, and the porthole that came with them
    m=Model('sh_storm');W,T_=.225,.330;zz=lambda x,y=0:.045*(1-(x/W)**2);r=random.Random(5);C_=(0x2f5a7a,0x3a6a8c,0x2a5070,0x44789a,0x2f5a7a,0x3a6a8c,0x2a5070)
    for i in range(7):
        y1=T_-i*.098;y0=y1-.0935;w0=W-r.uniform(0,.018);w1=W-r.uniform(0,.018);R=[]
        for q in range(9):
            u=q/8;x=lerp(-w0,w1,u);R.append([V3(x,y0+.004*math.sin(x*20+i),zz(x)),V3(x,y0+.006,zz(x)+.014),V3(x,y1-.006,zz(x)+.018),V3(x,y1,zz(x)+.010),V3(x,y1,zz(x)-.008),V3(x,y0,zz(x)-.010)])
        m.loft(R,lambda co,n,t,c=srgb(C_[i]):(c*(1+.14*math.sin(co.x*46+4*noise(co,9)+i)) if n.z>-.3 else srgb(0x5a4632)) if noise(co,21)<.34 else srgb(0x8a6a48),angle=30);[stud(m,FACE(x,(y0+y1)/2,zz(x)+.016),.0062,zone=None,paint=met(0x8a5a3a)) for x in(-W*.86,W*.86)]
    torus(m,.098,.0175,met(0xd9a441),M=FACE(0,.030,.058),seg=26,s2=8);m.lathe([(0,.010),(.088,.004)],24,lambda co,n,t:lerp(srgb(0x4a90b8),srgb(0xd8f4ff),sstep(-.06,.08,co.x+co.y-.03)),M=FACE(0,.030,.058),ao=.2);[stud(m,FACE(.098*math.sin(a),.030+.098*math.cos(a),.072),.0082,zone=None,paint=met(0xffd878)) for a in[TAU*i/8 for i in range(8)]]
    P=[V3(x*1.0,y,zz(x)+.020) for x,y in((-.21,.30),(-.10,.285),(0,.30),(.11,.28),(.21,.305))];m.tube(spline(P,4),.0085,7,hexc(0xe0d2a8),angle=70);[m.lathe([(.017,-.004),(.0135,.008),(.0065,.014),(.0055,.008),(0,.007)],8,hexc(0xf0ece0),M=FACE(x,y,zz(x)+.014),angle=30) for x,y in((-.15,-.20),(-.12,-.24),(.16,-.12),(.14,.22))];leaf(m,TR(.17,.285,.055)@RX(math.pi-.1),.16,.018,0x3a6a3a,0x7aa850,curl=.05,t=.002);leaf(m,TR(.145,.285,.058)@RX(math.pi-.1)@RZ(.15),.12,.015,0x3a6a3a,0x7aa850,curl=.05,t=.002)
    straps(m,.09);return m.finish(reach=.06)
def sh_isles():          # its last owner was a turtle
    m=Model('sh_isles');O=crv([(0,.325),(.13,.300),(.232,.190),(.262,.03),(.225,-.15),(.135,-.275),(0,-.330),(-.135,-.275),(-.225,-.15),(-.262,.03),(-.232,.190),(-.13,.300)],3,True);z=lambda x,y:.085*(1-(x/.27)**2*.9-(y/.34)**2*.9);shell(m,O,z,lambda co,n,t:srgb(0x4a5a34),rim=tone(0xa8a060,nz=.1),rr=.018,c=(0,0))
    def scute(P,h):
        cx=sum(p[0] for p in P)/len(P);cy=sum(p[1] for p in P)/len(P);R=[[V3(cx+(x-cx)*k,cy+(y-cy)*k,z(cx+(x-cx)*k,cy+(y-cy)*k)+d) for x,y in P] for k,d in((.95,.002),(.90,h*.75),(.62,h),(.58,h*.86),(.30,h*1.05))]
        m.loft(R,lambda co,n,t,cx=cx,cy=cy:lerp(srgb(0xc8b060),srgb(0x4f7a3c),sstep(.010,.048,math.hypot(co.x-cx,co.y-cy)))*(1+.10*noise(co,30)),angle=25,caps=True)
    hx=lambda cx,cy,sx,sy:[(cx+sx*math.cos(a),cy+sy*math.sin(a)) for a in[TAU*i/6 for i in range(6)]]
    for cy in(-.190,-.063,.064,.191):scute(hx(0,cy,.086,.072),.016)
    for s in(1,-1):
        for cy,sx in((-.125,.070),(.0,.078),(.127,.070)):scute([(s*x,y) for x,y in((.060,cy),(.092,cy+.062),(.092+sx*1.0,cy+.062-(.02 if cy>.1 else 0)),(.100+sx*1.35,cy),(.092+sx*1.0,cy-.062+(.02 if cy<-.1 else 0)),(.092,cy-.062))],.014)
    for a in(.0,):m.tube(spline([V3(-.05,-.10,z(-.05,-.10)+.018),V3(-.02,-.02,z(0,0)+.022),V3(.03,.02,z(.03,.02)+.020)],4),.0030,4,hexc(0xf4ecd8),ao=.1)
    [wrapc(m,x,y,z(x,y)) for x,y in()];straps(m,.09);return m.finish(reach=.06)
def sh_plains():
    m=Model('sh_plains');r=.285;z=dz(r,.050);A,B=srgb(0xf4ead8),srgb(0x7a4428);disc(m,r,.050,lambda co,n,t:B*(1+.1*noise(co,40)) if noise(co,5.5)>.02 else A*(1+.05*noise(co,40)),rim=tone(0x5a3020,nz=.1),rr=.015)          # piebald hide
    for k in range(20):a=TAU*k/20;m.tube([V3(.268*math.sin(a),.268*math.cos(a),z(0,.268)+.004),V3(.303*math.sin(a+.04),.303*math.cos(a+.04),.004)],.0050,5,hexc(0xc89038),ao=.4)
    boss(m,.055,.058,met(0xc89038),0,0,.048);[stud(m,FACE(.074*math.sin(a),.074*math.cos(a),.055),.0070,zone=None,paint=met(0xffd878)) for a in[TAU*i/8 for i in range(8)]]
    for q in(0,1,2,3):a=TAU*q/4+math.pi/4;M=TR(.165*math.sin(a),.165*math.cos(a),z(.165,0)+.002);slab(m,crv([(0,.036),(.014,.014),(.036,0),(.014,-.014),(0,-.036),(-.014,-.014),(-.036,0),(-.014,.014)],2,True),0,.006,met(0xc89038),M=M@RZ(-a),bevel=.001);stud(m,M@FACE(0,0,.005),.0085,zone=None,paint=hexc(0xb02a20))
    for k,x in enumerate((-.09,-.045,0,.045,.09)):y=-math.sqrt(.285**2-x*x);tassel(m,(x,y-.006,.008),.085+.02*(k%2),(0xc8281c,0x2a1c18)[k%2],r=.0080,cap=0xc89038)
    straps(m,.09);return m.finish(reach=.06)
def sh_sands():
    m=Model('sh_sands');r=.280;z=dz(r,.060);gd=met(0xe0a838);disc(m,r,.060,lambda co,n,t:(srgb(0x12868e) if int((math.atan2(co.x,co.y)+math.pi)/TAU*16+.5)%2 else srgb(0xf4e8cc))*lerp(.9,1.05,sstep(.05,.28,math.hypot(co.x,co.y))),seg=64,rim=gd,rr=.0165)
    for k in range(16):a=TAU*k/16;L=.150 if k%2==0 else .105;M=RZ(-a);R=[]
    for k in range(16):
        a=TAU*k/16;L=.248 if k%2==0 else .190;P=[(-.018,.092),(.018,.092),(0,L)];m.loft([[V3(x*c+y*s_,-x*s_+y*c,z(x*c+y*s_,-x*s_+y*c)+d) for x,y in P for c,s_ in[(math.cos(a),math.sin(a))]] for d in(-.002,.0075)],gd,angle=20)
    torus(m,.094,.0095,gd,M=FACE(0,0,z(.094,0)+.002),seg=30);m.lathe([(.090,0),(.080,.012),(.050,.024),(.020,.030),(0,.031)],26,gd,M=FACE(0,0,z(.09,0)),angle=40);gem(m,FACE(0,0,z(0,0)+.018),.034,0x12868e,0x80f0e0,.6);[gem(m,FACE(.066*math.sin(a),.066*math.cos(a),z(.06,0)+.016),.0100,0xa8231c,0xff8a70,.6) for a in[TAU*i/8 for i in range(8)]];straps(m,.09);return m.finish(reach=.06)
def sh_jungle():          # a jaguar, carved, not in a good mood
    m=Model('sh_jungle');O=crv([(0,.290),(.085,.285),(.135,.335),(.200,.330),(.222,.250),(.232,.120),(.220,-.04),(.170,-.190),(.085,-.300),(0,-.335),(-.085,-.300),(-.170,-.190),(-.220,-.04),(-.232,.120),(-.222,.250),(-.200,.330),(-.135,.335),(-.085,.285)],3,True);z=lambda x,y:.062*(1-(x/.25)**2*.9-(y/.36)**2*.5)
    A,B=srgb(0xe8a838),srgb(0x3a2418);shell(m,O,z,lambda co,n,t:B if .02<noise(V3(co.x,co.y,0),24)-.30*sstep(.13,.02,abs(co.x))-.5*sstep(.0,-.1,co.y)*sstep(.12,.05,abs(co.x)) else A*(1+.08*noise(co,12)),rim=met(0x1f8a5c),rr=.0145)
    g=lambda P,h,p,n=3,b=.002:m.loft([[V3(cx+(x-cx)*k,cy+(y-cy)*k,z(cx+(x-cx)*k,cy+(y-cy)*k)+d) for x,y in Q] for k,d in((1,-.002),(.92,h*.8),(.6,h))],p,angle=35) if [Q:=crv(P,n,True),cx:=sum(q[0] for q in Q)/len(Q),cy:=sum(q[1] for q in Q)/len(Q)] else None
    for s in(1,-1):
        g([(s*.030,.115),(s*.080,.150),(s*.140,.140),(s*.150,.105),(s*.095,.085)],.010,hexc(0x2a1810));g([(s*.050,.115),(s*.085,.138),(s*.128,.128),(s*.128,.108),(s*.090,.098)],.018,hexc(0xb8f070));g([(s*.084,.136),(s*.096,.118),(s*.084,.100),(s*.076,.118)],.024,hexc(0x1c1620));g([(s*.028,.150),(s*.090,.190),(s*.165,.180),(s*.160,.158),(s*.090,.160)],.020,hexc(0x1f8a5c));g([(s*.145,.300),(s*.185,.300),(s*.192,.250),(s*.150,.245)],.010,hexc(0xc85a50));g([(s*.008,.020),(s*.060,.030),(s*.098,-.010),(s*.085,-.060),(s*.020,-.062)],.030,hexc(0xfff0d0))
        [m.tube([V3(s*.070,-.012-.018*k,z(.07,0)+.030),V3(s*.200,.006-.030*k,z(.2,0)+.014)],.0028,4,hexc(0xffffff),ao=.1) for k in range(3)]
    g([(-.042,.060),(.042,.060),(.030,.030),(0,.012),(-.030,.030)],.040,hexc(0x3a1a18));g([(-.085,-.070),(.085,-.070),(.100,-.130),(.060,-.200),(0,-.215),(-.060,-.200),(-.100,-.130)],.008,hexc(0x5a1a1c))
    for s in(1,-1):[m.lathe([(r,0),(r*.7,L*.5),(.0004,L)],8,hexc(0xfff8e0),M=TR(s*x,y,z(x,y)+.014)@RX(math.pi*(1 if L0>0 else 0)),angle=50) for x,y,r,L,L0 in((.066,-.068,.0145,.070,1),(.034,-.068,.0095,.030,1),(.012,-.068,.0095,.030,1),(.058,-.196,.0130,.052,-1),(.028,-.200,.0085,.026,-1))]
    for k,(x,c) in enumerate(((-.12,(0x1a7a90,0x20a070,0x8ae8c0)),(-.06,(0x8a1c20,0xd83a2a,0xf0c040)),(0,(0x1a7a90,0x20a070,0x8ae8c0)),(.06,(0x8a1c20,0xd83a2a,0xf0c040)),(.12,(0x1a7a90,0x20a070,0x8ae8c0)))):y=-.335+abs(x)*.75;feather(m,TR(x,y,.0)@RZ(math.pi-x*1.6),.110,.0165,c)
    straps(m,.09);return m.finish(reach=.06)
def sh_river():          # woven cane, painted wave
    m=Model('sh_river');r=.300;z=lambda x,y:.105*(1-math.hypot(x,y)/r)**.85;m.lathe([(r*q,z(r*q,0)) for q in(0,.06,.14,.24,.36,.5,.64,.78,.9,1)],36,lambda co,n,t:lerp(srgb(0xb8883c),srgb(0xf0d080),.5+.5*math.sin(math.hypot(co.x,co.y)*230)*math.cos(math.atan2(co.x,co.y)*36)),M=FACE(0,0,0),angle=60,ao=.4);m.lathe([(r*q,z(r*q,0)-.012) for q in(1,.8,.6,.4,.2,0)],30,grain(0x8a6a38,0xc8a058),M=FACE(0,0,0),angle=50);torus(m,r,.0125,hexc(0x9a2030),M=FACE(0,0,-.004),seg=36)
    for q in(.33,.66):torus(m,r*q,.0050,hexc(0x9a2030),M=FACE(0,0,z(r*q,0)+.002),seg=36,s2=6)
    on=lambda x,y,d=.006:V3(x,y,z(x,y)+d)
    for k in range(5):          # five waves chase each other round the rim
        a0=TAU*k/5
        def W_(u,v):a=a0+u;q=v;return on(q*math.sin(a),q*math.cos(a))
        for (w,h) in((.0,0x2a6ab0),(.012,0xf4f8ff)):m.tube(spline([W_(-.10,.275-w),W_(.25,.268-w),W_(.55,.235-w),W_(.75,.180-w),W_(.62,.150),W_(.46,.168),W_(.52,.196)],4),lambda u,w=w:(.0105 if w==0 else .0045)*(1-.55*u),6,hexc(h),ao=.2)
    boss(m,.040,.034,met(0xd9a441),0,0,z(.03,0)-.004);tassel(m,(0,-.312,.006),.10,0xc8281c,r=.0095);straps(m,.09);return m.finish(reach=.06)
def sh_machine():          # the door of a boiler. the boiler has been told
    m=Model('sh_machine');O=crv([(.0,.300),(.150,.294),(.225,.225),(.240,.0),(.225,-.225),(.150,-.314),(0,-.320),(-.150,-.314),(-.225,-.225),(-.240,.0),(-.225,.225),(-.150,.294)],3,True);z=lambda x,y:.030*(1-(x/.25)**4);ir=lambda co,n,t:srgb(0x5a6268)*(1+.12*noise(co,9))*(1.0 if noise(co,16)<.30 else .82);shell(m,O,z,ir,back=tone(0x4a5056),rim=met(0xb87a30),rr=.0145);I=[(x*.86,y*.88) for x,y in O];studs(m,I,z,22,1,.0085,met(0xc88a38))
    m.lathe([(.128,0),(.126,.012),(.110,.020),(.100,.018),(.096,.008),(0,.008)],30,met(0x7a828a),M=FACE(0,.060,.026),angle=30);m.lathe([(.094,.0085),(0,.010)],24,two(0xff5a14,0xffc060,-.03,.15),M=FACE(0,.060,.026),ao=.1)
    for k in range(4):y=.060+(k-1.5)*.044;h=math.sqrt(max(0,.098**2-(y-.060)**2));m.box((h*2,.013,.012),met(0x4a5056),bevel=.002,M=TR(0,y,.042))
    for y in(.140,-.020):m.box((.050,.034,.022),met(0xb87a30),bevel=.004,M=TR(-.150,y,.040));rod(m,(-.150,y-.030,.050),(-.150,y+.030,.050),.0085,met(0x8a9096))
    torus(m,.044,.0075,met(0xc83a2c),M=FACE(.0,-.180,.064),seg=20);[rod(m,(0,-.180,.064),(.044*math.sin(a),-.180+.044*math.cos(a),.064),.0055,met(0xc83a2c),6) for a in[TAU*i/5 for i in range(5)]];rod(m,(0,-.180,.025),(0,-.180,.072),.0105,met(0x8a9096));m.tube(spline([(.130,-.250,.036),(.180,-.200,.046),(.186,-.08,.050),(.150,.0,.046)],4),.0090,8,met(0xc88a38),angle=70);m.lathe([(.034,0),(.034,.012),(.028,.016),(.026,.012)],16,met(0xb87a30),M=FACE(-.120,-.190,.028));m.lathe([(0,.013),(.027,.013)],14,hexc(0xf4ecd8),M=FACE(-.120,-.190,.028),ao=.1);m.box((.003,.022,.002),hexc(0xc8281c),bevel=0,M=TR(-.116,-.184,.043)@RZ(-.6),ao=0)
    straps(m,.09);return m.finish(reach=.06)
def sh_empire():
    m=Model('sh_empire');W,H=.225,.345;zz=lambda x,y=0:.085*(1-(x/W)**2);gd=met(0xc8963c);n=14;R=[]
    for i in range(n+1):
        x=lerp(-W,W,i/n);c=.040*(abs(x)/W)**4;R.append([V3(x,lerp(-H+c,H-c,v/6),zz(x)) for v in range(7)]+[V3(x,lerp(H-c,-H+c,v/6),zz(x)-.014) for v in range(7)])
    m.loft(R,lambda co,nn,t:srgb(0x9a2030)*lerp(.88,1.08,sstep(-.3,.3,co.y)) if t%14<6 else srgb(0x6a4a30),angle=40,ao=.5);O=[(lerp(-W,W,i/n),H-.040*(abs(lerp(-W,W,i/n))/W)**4) for i in range(n+1)];O=O+[(x,-y) for x,y in O[::-1]];P=[V3(x,y,zz(x)-.005) for x,y in O];m.tube(P+[P[0]],.0120,8,gd,angle=60,caps=False)
    def on(P,h,p,k=1):m.loft([[V3(x,y,zz(x)+d) for x,y in P] for d in(-.004,h)],p,angle=25,ao=.3)
    for s in(1,-1):
        for t in(1,-1):          # wings and lightning, gilt
            for k in range(4):a=.55+.24*k;L=.150-.016*k;c,s_=math.cos(a),math.sin(a);on([(s*x,t*y) for x,y in[(.046*c+q*s_*.012+u*L*c,.066+.046*s_*.3-q*c*.012+u*L*s_) for u,q in((0,-1),(.75,-1.1),(1,0),(.75,1.1),(0,1))]],.0055,gd)
        on([(s*x,y) for x,y in((.085,.014),(.150,.022),(.142,.006),(.205,.0),(.142,-.006),(.150,-.022),(.085,-.014))],.0055,gd)
    boss(m,.056,.056,gd,0,0,zz(0)-.004);both(lambda M,s:0);m.box((.030,.120,.006),gd,bevel=.002,M=TR(0,.235,zz(0)+.002));m.box((.030,.120,.006),gd,bevel=.002,M=TR(0,-.235,zz(0)+.002));[on([(sx*(W-.030),sy*(H-.055)),(sx*(W-.012),sy*(H-.075)),(sx*(W-.012),sy*(H-.150)),(sx*(W-.040),sy*(H-.105)),(sx*(W-.095),sy*(H-.040)),(sx*(W-.050),sy*(H-.030))],.005,gd) for sx in(1,-1) for sy in(1,-1)];straps(m,.09);return m.finish(reach=.06)
def sh_giant():          # off somebody's best coat
    m=Model('sh_giant');r=.290;f=lambda co,n,t:lerp(srgb(0x2a5aa0),srgb(0x6aa0e0),sstep(.02,.27,math.hypot(co.x,co.y)));m.lathe([(0,.012),(.040,.012),(.150,.012),(.205,.022),(.232,.044),(.262,.052),(.284,.040),(r,.012),(.284,-.014),(.232,-.022),(.150,-.018),(0,-.018)],40,f,M=FACE(0,0,0),angle=50)
    for sx in(1,-1):
        for sy in(1,-1):m.lathe([(.040,.010),(.038,.020),(.030,.021),(.026,.010)],18,f,M=FACE(sx*.058,sy*.058,0),angle=40);m.lathe([(.027,.0135),(0,.0135)],16,hexc(0x1a2436),M=FACE(sx*.058,sy*.058,0),ao=0)
    th=hexc(0xf0d060)
    for a,b,h in(((-.058,-.058),(.058,.058),.034),((-.058,.058),(.058,-.058),.044)):
        for o in(-.012,0,.012):d=V3(b[0]-a[0],b[1]-a[1],0).normalized();q=V3(-d.y,d.x,0)*o;m.tube(spline([V3(*a,.006)+q,V3(a[0]*.8,a[1]*.8,h-.004)+q,V3(0,0,h)+q,V3(b[0]*.8,b[1]*.8,h-.004)+q,V3(*b,.006)+q],4),.0072,7,th,angle=70)
    m.tube(spline([(.058,-.058,.02),(.10,-.12,.05),(.09,-.22,.058),(.13,-.30,.03),(.10,-.38,.01)],5),.0066,7,th,angle=70);m.tube(spline([(.058,-.058,.02),(.07,-.14,.048),(.04,-.24,.056),(.06,-.33,.02)],5),.0066,7,th,angle=70);straps(m,.09);return m.finish(reach=.06)
def sh_hive():
    m=Model('sh_hive');O=poly(6,.315,0);z=lambda x,y:.050*(1-(x*x+y*y)/.1);shell(m,O,z,tone(0xc87a14,nz=.06),rim=met(0xe8a020),rr=.0165);r=random.Random(9);R_=.0505
    for q in range(-4,5):
        for w in range(-4,5):
            x=R_*1.74*(q+w/2);y=R_*1.5*w
            if max(abs(x)/.273,(abs(x)*.5+abs(y)*.866)/.273)>.84:continue
            k=r.random();c=0xffd860 if k<.45 else 0xf0a828 if k<.8 else 0x7a4a14;P=poly(6,R_*.94);m.loft([[V3(x+a*s_,y+b*s_,z(x,y)+d) for a,b in P] for s_,d in((1,-.004),(1,.010),(.82,.012),(.76,.002 if c==0x7a4a14 else .0075),(.4,.002 if c==0x7a4a14 else .009))],lambda co,n,t,c=c,x=x,y=y:(srgb(0xe8b040) if math.hypot(co.x-x,co.y-y)>R_*.66 else srgb(c)*(1.15 if n.y>.2 else 1)),angle=25,ao=.5)
    hn=lambda co,n,t:lerp(srgb(0xe88a10),srgb(0xffd860),sstep(-.4,.9,n.y*.6+n.z*.4))
    for x,y0,y1 in((-.05,-.235,-.350),(.04,-.24,-.395),(.11,-.215,-.320)):m.tube([V3(x,lerp(y0,y1,u),z(x,y0)+.010-.014*u) for u in[i/8 for i in range(9)]],lambda u:.0105+.0065*sstep(.7,.95,u)-.004*math.sin(u*2.6),8,hn,angle=70,ao=.2)
    for (x,y,a) in((.09,.10,.4),(-.12,-.04,2.3)):          # two of the staff
        M=TR(x,y,z(x,y)+.030)@RZ(a);ball(m,.0155,lambda co,n,t,I=M.inverted():srgb(0x2a1c14) if math.sin((I@co).x*290+1)>.1 else srgb(0xf8c030),M=M@Matrix.Diagonal((1.5,1,1,1)),seg=9,rows=8);ball(m,.0100,hexc(0x2a1c14),M=M@TR(.0245,.0,0),seg=8,rows=5);[leaf(m,M@TR(0,0,.012)@RZ(s*.8+1.57),.034,.0110,0xd8ecf8,0xffffff,t=.0014) for s in(1,-1)]
    straps(m,.09);return m.finish(reach=.06)
def sh_shire():          # the lid of a barrel, tap included
    m=Model('sh_shire');r=.280;xs=[-r*.97+2*r*.97*i/6 for i in range(7)]
    for i in range(6):
        a,b=xs[i]+.0015,xs[i+1]-.0015;R=[];c=srgb((0xc88a48,0xb87838,0xd09850,0xc08040,0xd8a058,0xb87838)[i])
        for k in range(9):
            v=k/8*2-1;row=[(x,math.sqrt(max(0,(r*.97)**2-x*x))*v) for x in(a,(a+b)/2,b)];R.append([V3(x,y,.014) for x,y in row]+[V3(x,y,-.010) for x,y in row[::-1]])
        m.loft(R,lambda co,n,t,c=c,i=i:c*(1+.12*math.sin(co.x*160+3*noise(V3(co.x*2,co.y*.6,0),8)+i)),angle=30)
    R=[]
    for q,zz in((.960,.020),(.985,.026),(1.03,.024),(1.045,.0),(1.03,-.018),(.97,-.014)):R.append([V3(r*q*math.sin(TAU*j/36),r*q*math.cos(TAU*j/36),zz) for j in range(36)])
    m.loft(R+[R[0]],met(0x7a8488),caps=False,angle=35)
    for y in(.105,-.105):h=math.sqrt((r*.95)**2-y*y);m.box((h*2,.040,.012),grain(0x9a6430,0xc88a48),bevel=.003,M=TR(0,y,.020));[stud(m,FACE(x,y+d,.026),.0062,zone=None,paint=met(0x9aa4a8)) for x in(-h*.82,-h*.4,0,h*.4,h*.82) for d in(-.010,.010)]
    # a sheaf of wheat, painted
    for k in range(7):t=(k-3)*.19;m.tube([V3(.020*math.sin(t*2),-.052,.0165),V3(.012*math.sin(t),-.010,.0170),V3(.105*math.sin(t),.012+.070*math.cos(t),.0165)],.0040,5,hexc(0xf0cc58),ao=.1);[leaf(m,TR(.105*math.sin(t)*(.80+.13*j),.012+.070*math.cos(t)*(.80+.13*j),.0165)@RZ(-t*1.25+q*.45),.026,.0066,0xc88a20,0xffe48a,curl=0,t=.0020) for j in range(3) for q in(1,-1)]
    m.box((.052,.013,.008),hexc(0xb83a2a),bevel=.002,M=TR(0,-.016,.0175),ao=.2)
    straps(m,.09);return m.finish(reach=.06)
def sh_dead():          # the lid
    m=Model('sh_dead');O=[(-.105,.345),(.105,.345),(.190,.170),(.120,-.405),(-.120,-.405),(-.190,.170)];z=lambda x,y:.030*(1-(x/.21)**2);R=[]
    shell(m,[p for i in range(6) for p in[(lerp(O[i][0],O[(i+1)%6][0],k/4),lerp(O[i][1],O[(i+1)%6][1],k/4)) for k in range(4)]],z,lambda co,n,t:lerp(srgb(0x4a3a3c),srgb(0x7a6058),.5+.5*math.sin(co.x*150+3*noise(V3(co.x*2,co.y*.5,0),8))),rim=met(0x5a5c6c),rr=.0125)
    I=[(x*.80,(y+.02)*.84-.02) for x,y in O];P=[V3(x,y,z(x,y)+.006) for x,y in I];m.tube(P+[P[0]],.0062,6,met(0x9a8a60),angle=30,caps=False);[stud(m,FACE(x*.92,(y+.02)*.93-.02,z(x*.92,0)+.002),.0098,zone=None,paint=met(0x9a9aa8)) for x,y in O]
    skull(m,TR(0,.150,.050)@Matrix.Diagonal((1,1,.7,1)),.066);[ball(m,.0098,hexc(0x5affc0),M=TR(s*.026,.152,.088),seg=8,rows=5,ao=0) for s in(1,-1)]
    for s in(1,-1):          # crossed shovels, the sexton's arms
        M=TR(0,-.055,.040)@RZ(s*.62);m.lathe([(.0072,-.13),(.0072,.09)],7,grain(0x8a6a48,0xb8946a),M=M);slab(m,symm(crv([(0,-.215),(.022,-.190),(.028,-.150),(.026,-.125),(0,-.122)],3)),-.004,.004,met(0x9aa4a8),M=M,bevel=.0014);m.tube([M@V3(-.020,.098,0),M@V3(.020,.098,0)],.0062,7,grain(0x8a6a48,0xb8946a))
    m.box((.110,.036,.008),met(0x9a8a60),bevel=.002,M=TR(0,-.300,.034));[m.box((w,.0035,.002),hexc(0x3a2c28),bevel=0,M=TR(0,y,.039),ao=0) for y,w in((-.292,.070),(-.301,.084),(-.310,.050))];straps(m,.08);return m.finish(reach=.06)
def sh_under():
    m=Model('sh_under');r=.300;A,B=srgb(0x7a2ac0),srgb(0xd070f0);z=dz(r,.095);disc(m,r,.095,lambda co,n,t:lerp(B,A,sstep(.0,.29,math.hypot(co.x,co.y))),back=lambda co,n,t:srgb(0xf0dcf8)*(1.05 if int((math.atan2(co.x,co.y)+math.pi)/TAU*56)%2 else .74),seg=56,rim=tone(0xe8b0ff,nz=.04),rr=.0150,t=.016)
    rr=random.Random(6)
    for i in range(24):a=i*2.4;u=math.sqrt((i+.6)/25);x,y=.272*u*math.sin(a),.272*u*math.cos(a);n_=V3(x*2*.095/.09,y*2*.095/.09,1).normalized();q=rr.uniform(.013,.032)*(1.15-.5*u);m.lathe([(q,-.006),(q*.94,.004),(q*.55,.009),(0,.010)],12,hexc((0x78ffe0,0xffffff,0xfff0b8)[i%3]),M=Matrix.Translation(V3(x,y,z(x,y)))@n_.to_track_quat('Y','X').to_matrix().to_4x4(),angle=50,ao=.2)
    for (x,y,q,h) in((.20,-.26,.032,.050),(.245,-.215,.022,.036),(-.24,-.20,.026,.040)):m.lathe([(.32*q,-h),(.28*q,0),(q,.05*q),(.9*q,.45*q),(.5*q,.75*q),(0,.85*q)],11,lambda co,n,t,y=y:srgb(0x18a088) if co.y>y else srgb(0xf0e6d8),M=TR(x,y,.010)@RZ(-x*1.2),angle=50)
    straps(m,.09);return m.finish(reach=.06)
def sh_dream():
    m=Model('sh_dream');r=.300;O=[(r*math.sin(a),r*math.cos(a)) for a in[TAU*i/40 for i in range(40)]];z=dz(r,.045);disc(m,r,.045,lambda co,n,t:lerp(srgb(0x2a2478),srgb(0x8a58c8),sstep(-.28,.24,co.y)),back=tone(0x3a3478),seg=40,rim=met(0xe8d48a),rr=.0140)
    C_=[];n=22          # the moon asleep
    for i in range(n):a=lerp(-.55,math.pi+.55,i/(n-1))-math.pi/2+2.2;C_.append((-.02+.205*math.cos(a),.0+.205*math.sin(a)))
    D=[]
    for i in range(n):a=lerp(math.pi+.35,-.35,i/(n-1))-math.pi/2+2.2;D.append((.052+.150*math.cos(a),-.055+.150*math.sin(a)))
    M_=C_+D;m.loft([[V3(x,y,z(x,y)+d) for x,y in M_] for d in(-.003,.012)],lambda co,n,t:lerp(srgb(0xf0d070),srgb(0xfffbe0),sstep(-.2,.15,-co.x)),angle=25,ao=.4)
    e=V3(-.128,.050,0);m.tube([V3(-.150+.018*k,.045-.008*math.sin(k/3*math.pi),z(-.13,.05)+.0145) for k in range(4)],.0034,5,hexc(0x7a5a28),ao=.1);m.tube(spline([(-.110,-.055,z(.12,0)+.0145),(-.096,-.066,z(.12,0)+.0145),(-.080,-.060,z(.12,0)+.0145)],3),.0030,5,hexc(0x7a5a28),ao=.1)
    for (x,y,q,k) in((.10,.13,.044,5),(.19,.02,.026,5),(.06,.02,.020,4),(.15,-.12,.030,5),(.02,-.10,.016,4),(.05,.235,.018,4),(-.03,-.245,.020,4),(.215,.13,.016,4)):edged(m,star(k,q,.45 if k==5 else .36),.006,.004,hexc(0xffe07a),hexc(0xfffbe0),M=TR(x,y,z(x,y)+.007)@RZ(x*4),ao=.2)
    for i,(x,y,q) in enumerate(((.16,-.235,.044),(.105,-.265,.050),(.045,-.285,.040),(.205,-.205,.034),(.09,-.225,.036))):ball(m,q,hexc(0xe0d0fa if i%2 else 0xf8f0ff),M=TR(x,y,.026)@Matrix.Diagonal((1.15,.9,.7,1)),seg=12,rows=7,ao=.5)
    straps(m,.09);return m.finish(reach=.06)
def sh_sky():          # sky-silk over a lath frame
    m=Model('sh_sky');O=[(0,.340),(.235,.110),(0,-.390),(-.235,.110)];z=lambda x,y:.040*(1-abs(x)/.24);C_=(0x3a8ad0,0xdcecf8,0x3a8ad0,0xdcecf8);R=[]
    Q=[p for i in range(4) for p in[(lerp(O[i][0],O[(i+1)%4][0],k/5),lerp(O[i][1],O[(i+1)%4][1],k/5)) for k in range(5)]]
    for i,(a,b,c) in enumerate(((0,1,None),(1,2,None),(2,3,None),(3,0,None))):
        A,B=O[a],O[b];c0=(0,.110);R=[[V3(*c0,z(0,0)+d) for _ in(0,1)] for d in()];tri=[c0,A,B]
        m.loft([[V3(x,y,z(x,y)+d) for x,y in[(lerp(c0[0],lerp(A[0],B[0],u),v),lerp(c0[1],lerp(A[1],B[1],u),v)) for u in[k/6 for k in range(7)]]]+[V3(x,y,z(x,y)-.010) for x,y in[(lerp(c0[0],lerp(A[0],B[0],u),v),lerp(c0[1],lerp(A[1],B[1],u),v)) for u in[k/6 for k in range(6,-1,-1)]]] for v in(.02,.35,.7,1.0) for d in(.004,)],hexc(C_[i]),angle=40,ao=.5)
    st_=grain(0xb8843c,0xe8c078);m.tube([V3(0,y,z(0,0)+.010) for y in(-.395,0,.350)],.0085,8,st_);m.tube(spline([(-.245,.110,.004),(-.12,.112,.032),(0,.110,z(0,0)+.018),(.12,.112,.032),(.245,.110,.004)],4),.0085,8,st_);P=[V3(x,y,z(x,y)-.002) for x,y in Q];m.tube(P+[P[0]],.0062,6,hexc(0xffffff),angle=60,caps=False);[wrap(m,.095,.125,.0125,3,0xffffff,.0034) for _ in()];ball(m,.0165,met(0xe8b850),M=TR(0,.110,z(0,0)+.018),seg=10,rows=6)
    [ribbon(m,[(q*.006,-.385,.004),(q*.030,-.44,.014),(q*.016,-.50,.004),(q*.040,-.56,.012)],lambda u:.0115*(1-.4*u),0xffffff) for q in(1,-1)]
    edged(m,star(12,.062,.62),.006,.004,met(0xe8b850),hexc(0xfff0a0),M=TR(0,-.060,z(0,0)+.004),ao=.3)
    straps(m,.08);return m.finish(reach=.06)
def sh_fire():
    m=Model('sh_fire');r=.285;rr=random.Random(12);O=[(r*(1+rr.uniform(-.07,.05))*math.sin(a),r*(1+rr.uniform(-.07,.05))*math.cos(a)) for a in[TAU*i/18 for i in range(18)]];z=dz(r,.050);shell(m,O,z,lambda co,n,t:lerp(srgb(0xffd860),srgb(0xff5a14),sstep(.0,.28,math.hypot(co.x,co.y))),back=tone(0x3a343e,nz=.15),ao=0)
    cells=[(0,0)]+[(.118*math.sin(TAU*k/6+.3),.118*math.cos(TAU*k/6+.3)) for k in range(6)]+[(.222*math.sin(TAU*k/11),.222*math.cos(TAU*k/11)) for k in range(11)]          # crust, floating on it
    for i,(x,y) in enumerate(cells):
        n=6+(i%2);q=.060 if i<7 else .062;P=[(x+q*(1+rr.uniform(-.13,.13))*math.sin(TAU*k/n+i),y+q*(1+rr.uniform(-.13,.13))*math.cos(TAU*k/n+i)) for k in range(n)];h=rr.uniform(.016,.030);m.loft([[V3(x+(a-x)*k,y+(b-y)*k,z(x+(a-x)*k,y+(b-y)*k)+d) for a,b in P] for k,d in((1,-.004),(.96,h*.7),(.72,h))],lambda co,nn,t,i=i:srgb(0x45404c)*(.82+.35*((t*5+i*3)%6)/6),angle=8,ao=.4)
    for k in range(7):a=TAU*k/7+.2;flame(m,TR(.285*math.sin(a),.285*math.cos(a),.0)@RZ(-a*.35),.020,.085,(0xffe890,0xff8a20,0xe03a14),seg=6) if math.cos(a)>-.3 else None
    straps(m,.09);return m.finish(reach=.06)
def sh_bright():
    m=Model('sh_bright');r=.295;z=dz(r,.070);disc(m,r,.070,lambda co,n,t:srgb(0xf8f8f4) if math.hypot(co.x,co.y)<.205 else srgb(0x2a6ad0),seg=48,rim=met(0xe0b050),rr=.0150,lv=(1,.86,.70,.69,.42,.18,0))
    for k in range(20):          # a running key
        a0=TAU*k/20;w=TAU/20;G=lambda a,q:V3(q*math.sin(a),q*math.cos(a),z(q,0)+.005);m.tube([G(a0,.226),G(a0,.262),G(a0+w*.72,.262),G(a0+w*.72,.240),G(a0+w*.36,.240),G(a0+w*.36,.226),G(a0+w,.226)],.0040,4,hexc(0xffffff),angle=20,ao=.1)
    oc=lambda co,n,t:lerp(srgb(0xc84a2a),srgb(0xff9a60),sstep(-.4,.8,n.y*.5+n.z*.5));on=lambda x,y,d:V3(x,y,z(x,y)+d);ball(m,.050,oc,M=TR(0,.070,z(0,.07)+.010)@Matrix.Diagonal((1,1.25,.5,1)),seg=16,rows=10)          # octopus
    for k in range(8):s=1 if k%2 else -1;j=k//2;a=.35+.62*j;P=[on(s*.018*math.sin(a),.030,.012)];P+=[on(s*(.050+.034*j)*math.sin(min(1.5,.5+.3*j))*u*1.35+s*.018*math.sin(u*7+j),.030-(.165-.030*j)*u+.030*j*u*u,.012) for u in(.3,.6,.85)];e=P[-1];P+=[on(e.x+s*.020,e.y+.012,.012),on(e.x+s*.010,e.y+.026,.012)];m.tube(spline(P,4),lambda u:.0145*(1-.78*u),7,oc,angle=60,ao=.4)
    [ (ball(m,.0085,hexc(0x3a1a14),M=TR(s*.022,.060,z(0,0)+.030),seg=9,rows=6),ball(m,.0026,hexc(0xffe8c0),M=TR(s*.020,.063,z(0,0)+.038),seg=6,rows=4,ao=0)) for s in(1,-1)];straps(m,.09);return m.finish(reach=.06)
def sh_elder():
    m=Model('sh_elder');O=symm(crv([(0,.340),(.060,.300),(.130,.310),(.150,.235),(.225,.215),(.205,.130),(.255,.060),(.200,.0),(.215,-.090),(.140,-.120),(.120,-.220),(.050,-.250),(.0,-.370)],3));z=lambda x,y:.055*(1-(x/.27)**2*.9-(y/.38)**2*.6);shell(m,O,z,lambda co,n,t:lerp(srgb(0x2f7a48),srgb(0x8ac860),sstep(-.35,.32,co.y+.4*abs(co.x))),back=tone(0x4a7a3c,nz=.08),rim=grain(0x5a4028,0x8a6a44),rr=.0125)          # one oak leaf. some oak
    on=lambda x,y,d=.006:V3(x,y,z(x,y)+d);wd=grain(0x5a4028,0x9a7a4c);m.tube([on(0,y) for y in(-.42,-.3,-.15,0,.15,.31)],lambda u:.0145*(1-.7*u),7,wd,angle=60)
    for s in(1,-1):[m.tube(spline([on(0,y0),on(s*x*.55,y0+(y1-y0)*.45),on(s*x,y1)],4),lambda u:.0082*(1-.7*u),6,wd,angle=60) for y0,x,y1 in((-.20,.115,-.150),(-.10,.175,-.050),(.02,.195,.085),(.12,.165,.205),(.20,.085,.285))]
    m.lathe([(0,.060),(.022,.050),(.034,.028),(.036,.008),(.034,0)],14,two(0xb87a3a,0xe8b868,0,.1,2),M=FACE(0,.020,z(0,0)+.004),angle=50);torus(m,.036,.0085,spots(0x5a3d24,0x7a5838,90,0),M=FACE(0,.020,z(0,0)+.006),seg=18)
    for (x,y,a) in((-.16,.20,.5),(.17,.10,-.6)):m.lathe([(0,.020),(.012,.016),(.016,.004),(.014,0)],10,hexc(0xd8402c),M=FACE(x,y,z(x,y)+.002));[ball(m,.0026,hexc(0x1c1620),M=TR(x+q*.007,y+w*.005,z(x,y)+.019),seg=6,rows=4,ao=0) for q in(1,-1) for w in(1,-1)];ball(m,.0070,hexc(0x1c1620),M=TR(x+.014*math.sin(-a),y+.014*math.cos(a),z(x,y)+.008),seg=7,rows=5)          # ladybirds
    straps(m,.08);return m.finish(reach=.06)
def sh_godbones():          # one scale. there are drawings of the rest
    m=Model('sh_godbones');O=symm(crv([(0,.350),(.105,.310),(.205,.215),(.245,.070),(.215,-.100),(.130,-.255),(.0,-.385)],5));z=lambda x,y:.070*(1-(x/.26)**2*.9)-.05*(y/.38)**2;bo=lambda co,n,t:lerp(srgb(0xa07c4c),srgb(0xf0dcb0),.5+.5*math.sin(math.hypot(co.x*1.25,co.y+.385)*88+1.5*noise(co,7)))*(1+.08*noise(co,30));shell(m,O,z,bo,back=tone(0x8a6a44,nz=.1),rim=lambda co,n,t:lerp(srgb(0xb8925c),srgb(0xf4e8cc),.5+.5*noise(co,20)),rr=.0165)
    m.loft([[V3(x,y,z(0,y)+d) for x,d in((-w,.0),(-w*.3,.022),(w*.3,.022),(w,.0))] for y,w in((.335,.006),(.20,.026),(.0,.034),(-.20,.024),(-.365,.004))],bo,angle=40)
    for (x,y,q,k) in((.115,.120,.052,1),(-.125,-.030,.040,-1),(.095,-.140,.030,1)):          # ammonites, stuck fast
        m.tube([V3(x+k*(.003+(q-.010)*u**1.15)*math.sin(u*TAU*2.4),y+(.003+(q-.010)*u**1.15)*math.cos(u*TAU*2.4),z(x,y)+.010) for u in[i/46 for i in range(47)]],lambda u,q=q:.0028+.23*q*u,8,lambda co,n,t,x=x,y=y:lerp(srgb(0x8a5a30),srgb(0xe8c080),.5+.5*math.sin(math.atan2(co.x-x,co.y-y)*18)),angle=60,ao=.6)
    for a in((-.10,.215),(-.055,.250),(.030,-.265)):m.lathe([(.0135,-.004),(.0100,.006),(0,.010)],8,hexc(0xd8b888),M=FACE(a[0],a[1],z(*a)+.002))
    [m.tube([V3(s*.17,y,-.006),V3(s*.235,y+.010,.012),V3(s*.165,y+.018,z(.165,0)+.008)],.0062,6,hexc(0x8a4a34)) for s in(1,-1) for y in(.06,.10)];straps(m,.09);return m.finish(reach=.06)
