from w_staff import *
NY,NZ=.1664,.4226;B_=[(0,0),(.012,.08),(.040,.17),(.092,.30),(NY,NZ)]          # grip to nock, (y,z)
def limb(m,P,w,h,paint,n=6,seg=10,p=2.8,x=None,sides=(1,-1),ao=1,angle=50):
    for s in sides:
        C_=spline([(0,y,z*s) for y,z in P],n);N=len(C_);R=[]
        for i,c in enumerate(C_):
            u=i/(N-1);t=(C_[min(N-1,i+1)]-C_[max(0,i-1)]).normalized();nr=V3(0,-t.z*s,t.y*s);W=w(u) if callable(w) else w;H=h(u) if callable(h) else h;o=V3(x(u)*1.0,0,0) if x else V3(0,0,0)
            R.append([c+o+V3(q.x*W,0,0)+nr*(q.z*H) for q in ringpts(0,1,1,seg,p)])
        m.loft(R,(lambda co,nn,t,s=s:paint(co,nn,t)),angle=angle,ao=ao)
def zg_(m,z0,z1,r,turns,h,**k):
    grip(m,z0,z1,r,turns,paint=srgb(h),sw=.0045,deep=.0022,sub=4,**k);ob,pa,zn,ao=m.parts[-1];ob.data.transform(RX(math.pi/2));m.parts[-1]=(ob,lambda co,nn,t:pa(V3(co.x,co.z,-co.y),nn,t),zn,ao)
def zb(m,z,y,r,h,p,sq=1,tl=0,seg=12,s=None):
    for q in((1,-1) if s is None else (s,)):m.lathe([(r*.7,-h/2),(r*.93,-h/2),(r*1.08,-h*.2),(r*1.08,h*.2),(r*.93,h/2),(r*.7,h/2)],seg,p,M=TR(0,y,q*z)@RX(q*(math.pi/2-tl))@Matrix.Diagonal((1,1,sq,1)),angle=35)
def string(m,h=0xf2efe6,s=0xb4382f): m.tube([(0,NY+.001,-NZ),(0,NY+.001,0),(0,NY+.001,NZ)],.0016,5,hexc(h),angle=80,ao=0);m.tube([(0,NY+.001,-.020),(0,NY+.001,.020)],.0030,6,hexc(s),angle=80,ao=0)
def onl(P,u):
    q=spline([(0,y,z) for y,z in P],8);i=min(len(q)-2,int(u*(len(q)-1)));c=q[i];t=(q[i+1]-q[i]).normalized();return c.y,c.z,math.atan2(t.y,t.z)
def wrapz(m,P,u0,u1,r,n,h,w=.0032):
    q=spline([(0,y,z) for y,z in P],8);N=len(q)-1
    for s in(1,-1):
        S=[]
        for i in range(n*8+1):u=lerp(u0,u1,i/(n*8));f=u*N;k=min(N-1,int(f));c=q[k].lerp(q[k+1],f-k);t=(q[k+1]-q[k]).normalized();nr=V3(0,-t.z,t.y);a=TAU*i/8;R_=r(u) if callable(r) else r;c=c+V3(math.cos(a)*R_*1.25,0,0)+nr*math.sin(a)*R_;S.append(V3(c.x,c.y,c.z*s))
        m.tube(S,w,5,hexc(h),angle=70,ao=.5)
wd=lambda a,b:lambda u:lerp(a,b,u**.9)
def aim(p,d,side=V3(1,0,0)):          # +Y along d, flat side facing `side`
    y=V3(*d).normalized();z=V3(*side);z=(z-y*z.dot(y)).normalized();x=y.cross(z);return Matrix.Translation(V3(*p))@Matrix((x,y,z)).transposed().to_4x4()
def w_bow_rusty():
    m=Model('w_bow_rusty');P=B_;limb(m,P,wd(.0195,.0095),wd(.0135,.0070),grain(0x5a4632,0x8a7050,200));ru=lambda co,n,t:lerp(srgb(0x8a7a6c),srgb(0x9c4f22),sstep(-.1,.3,noise(co,40)))
    for u in(.30,.62,.93):y,z,t=onl(P,u);zb(m,z,y,.0215-.010*u,.022,ru,1,t)
    zg_(m,-.052,.052,.0145,7,0x7a6a50);wrapz(m,P,.42,.50,.0150,4,0xb09a78,.0040);string(m,0xc8bca0,0x7a6a50);m.tube([(0,NY,NZ-.004),(.004,NY+.03,NZ-.02),(.0,NY+.05,NZ-.05)],.0018,4,hexc(0xc8bca0));return m.finish(reach=.04)
def w_bow_steel():
    m=Model('w_bow_steel');P=[(0,0),(.004,.08),(.020,.17),(.070,.30),(NY-.012,NZ-.02),(NY,NZ)];stl=lambda co,n,t:srgb(0xcfd9e2)*(1.12 if n.y<-.3 else .92);limb(m,P,wd(.0215,.0085),lambda u:.0085-.0030*u,stl,p=6);limb(m,[(NY-.004,NZ-.006),(NY+.004,NZ+.022),(NY-.016,NZ+.044)],lambda u:.0085*(1-.5*u),lambda u:.0062*(1-.5*u),met(0xb9c4ce),n=4)
    for u in(.22,.50,.80):y,z,t=onl(P,u);zb(m,z,y,.0245-.0135*u,.012,met(0x2f62b0),.55,t)
    m.box((.030,.030,.150),met(0xa8b4be),bevel=.006,segs=2,M=TR(0,.002,0),angle=30);zg_(m,-.050,.050,.0165,7,0x274a86);both(lambda M,s:0);[slab(m,poly(4,.0100),0,.0045,met(0xe8eef2),M=TR(0,-.0125,z)@RX(math.pi/2),bevel=.001) for z in(.064,-.064)];string(m);return m.finish(reach=.04)
def w_bow_silver():
    m=Model('w_bow_silver');P=[(.006,0),(-.004,.07),(.018,.17),(.086,.31),(NY,NZ)];limb(m,P,lambda u:.0085+.0120*math.sin(math.pi*min(1,u*1.05))**1.5,lambda u:.0095-.0035*u,met(0xe6ecf4),p=2.4)
    for s in(1,-1):O=crv([(NY-.006,NZ-.012),(NY+.018,NZ+.010),(NY+.014,NZ+.042),(NY-.020,NZ+.056),(NY+.000,NZ+.034),(NY-.004,NZ+.012)],3,True);edged(m,[(z*s,y) for y,z in O],.0055,.003,met(0xe6ecf4),hexc(0xffffff),M=RY(-math.pi/2))
    for s in(1,-1):gem(m,TR(0,-.0125,s*.070)@RX(math.pi),.0085,0x3f62b8,0xcfe2ff,.8);[m.lathe([(r,0),(r,.0012),(0,.0014)],10,hexc(0x4c6ea8),M=TR(0,y-.0088,s*z)@RX(math.pi-s*t),ao=.1) for u,r in((.36,.0085),(.50,.0072),(.64,.0058)) for y,z,t in[onl(P,u)]]
    zg_(m,-.046,.046,.0140,7,0xe8e6ee);zb(m,.050,.0,.0175,.010,met(0xd8dee8));string(m,0xffffff,0x3f62b8);return m.finish(reach=.04)
def w_bow_bark():
    m=Model('w_bow_bark');P=[(0,0),(.008,.08),(.034,.17),(.088,.30),(NY,NZ)];limb(m,P,lambda u:.0210-.0105*u+.0022*math.sin(u*30),lambda u:.0155-.0070*u+.0016*math.sin(u*24),grain(0x5a3a20,0xa87a48,240));limb(m,[(NY-.004,NZ-.008),(NY-.004,NZ+.020),(NY-.030,NZ+.040),(NY-.050,NZ+.030)],lambda u:.0090*(1-.6*u),lambda u:.0085*(1-.6*u),grain(0x5a3a20,0xa87a48),n=4)
    for s in(1,-1):
        for u,a,L in((.34,.6,.052),(.52,-.7,.056),(.72,.5,.046),(.96,-.3,.050)):y,z,t=onl(P,u);leaf(m,TR(0,y-.008,s*z)@RX(-s*(1.2))@RZ(a*1.4)@RX(math.pi*.5*0-.9),L,.0150,0x3f8a3f,0x9ada6a,t=.002)
    wrapz(m,P,.16,.82,lambda u:.0190-.0100*u,3,0x4f9a4a,.0036);zg_(m,-.052,.052,.0150,7,0x5f7a38);string(m,0xe8e4c0,0x4f9a4a);return m.finish(reach=.04)
def w_bow_kiln():
    m=Model('w_bow_kiln');P=[(0,0),(-.006,.09),(.030,.15),(.070,.29),(NY-.004,.36),(NY,NZ)];dk=tone(0x4c4a5c,nz=.08);limb(m,P,lambda u:.0265-.0140*u,lambda u:.0130-.0040*u,dk,p=7,n=3,angle=25)
    for s in(1,-1):
        for u,L in((.30,.030),(.50,.028),(.70,.024)):y,z,t=onl(P,u);M=TR(0,y,s*z)@RX(-s*t);m.box((.030-.012*u,.030-.008*u,L+.008),met(0x35333f),bevel=.002,M=M);m.box((.016-.006*u,.0325-.008*u,L-.006),two(0xff5a14,0xffc060,-.02,.02,0),bevel=.001,M=M,ao=.1)
        m.box((.024,.030,.034),met(0x5c5a6a),bevel=.004,M=TR(0,NY-.004,s*(NZ+.004)))
    m.box((.040,.036,.130),met(0x5c5a6a),bevel=.007,segs=2,M=TR(0,-.004,0),angle=30);zg_(m,-.046,.046,.0200,6,0x7a2f1c);string(m,0xffe0b0,0xff7a1e);return m.finish(reach=.04)
def w_bow_frost():          # antler
    m=Model('w_bow_frost');P=[(0,0),(.010,.08),(.038,.17),(.092,.30),(NY,NZ)];an=lambda co,n,t:lerp(srgb(0xa88a64),srgb(0xf4ead4),sstep(-.3,.4,noise(co,26)+1.4*abs(co.z)-.25));limb(m,P,lambda u:.0195-.0100*u,lambda u:.0175-.0095*u,an,p=2)
    for s in(1,-1):
        for (u,dy,dz,L) in((.30,-.9,.5,.080),(.52,-.8,.75,.072),(.74,-.75,.9,.054)):y,z,t=onl(P,u);a=V3(0,y,s*z);d=V3(.10*s,dy,dz*s).normalized();m.tube(spline([a,a+d*L*.5+V3(0,-.006,0),a+d*L+V3(0,.004,s*.018)],4),lambda q:.0110*(1-q)**.8+.0006,7,an,angle=60)
        limb(m,[(NY-.004,NZ-.006),(NY-.006,NZ+.030),(NY-.036,NZ+.062)],lambda u:.0085*(1-u)+.0006,lambda u:.0085*(1-u)+.0006,an,n=4,sides=(s,))
    zg_(m,-.050,.050,.0150,7,0x5a7a9a);[fur(m,0,.016,.040,(0xe8eef2,0xb8c4cc),10,2,M=TR(0,0,s*.070)@RX(s*math.pi/2),out=.5) for s in(1,-1)];string(m,0xf4f8fa,0x5a7a9a);return m.finish(reach=.04)
def w_bow_plains():          # short, thick, and very much bent
    m=Model('w_bow_plains');P=[(0,0),(-.004,.05),(-.018,.13),(.030,.235),(.120,.300),(NY+.012,.360),(NY,NZ)];limb(m,P,lambda u:.0235-.0130*u,lambda u:.0125-.0045*u,lambda co,n,t:srgb(0xb0502c)*(1.08 if n.y>0 else .9) if n.y>-.25 else srgb(0x2c1c18),p=3)
    limb(m,[(NY,NZ-.014),(NY-.022,NZ+.030),(NY-.058,NZ+.052)],lambda u:.0088*(1-.3*u),lambda u:.0090*(1-.3*u),met(0xc89038),n=4);[(wrapz(m,P,u,u+.055,.0170-.0075*u,4,0xf0c040,.0034)) for u in(.26,.52,.78)]
    for s in(1,-1):tassel(m,(0,NY-.064,s*(NZ+.056)),.055,0xc8281c,r=.0060,cap=0xc89038);both(lambda M,q:0);slab(m,crv([(0,.030),(.010,.012),(.0,-.030),(-.010,.012)],3,True),0,.0022,met(0xc89038),M=TR(0,-.024,s*.150)@RX(math.pi/2+s*.25),bevel=0,ao=.2)
    zg_(m,-.044,.044,.0150,6,0x3a2c26);string(m,0xf4ecd8,0xc8281c);return m.finish(reach=.04)
def w_bow_sands():          # two oryx horns and a gold hand-piece
    m=Model('w_bow_sands');P=[(.0,.05),(.012,.11),(.046,.20),(.098,.32),(NY,NZ)];hn=lambda co,n,t:srgb(0x3a2c28)*(1+.35*math.sin(math.hypot(co.y,co.z)*190)) if abs(co.z)<.24 else lerp(srgb(0x3a2c28),srgb(0x8a7060),sstep(.24,.40,abs(co.z)));limb(m,P,lambda u:.0190*(1-.62*u)*(1+.05*math.sin(u*60)),lambda u:.0180*(1-.62*u)*(1+.05*math.sin(u*60)),hn,p=2,n=10,angle=40)
    for u,r in((.02,.0235),(.40,.0180),(.93,.0105)):y,z,t=onl(P,u);zb(m,z,y,r,.016,met(0xe0a838),1,t)
    limb(m,[(NY,NZ-.004),(NY-.004,NZ+.018)],lambda u:.0088*(1-.7*u),lambda u:.0088*(1-.7*u),met(0xe0a838),n=4);m.box((.036,.034,.120),met(0xe0a838),bevel=.010,segs=2,M=TR(0,-.002,0),angle=30);zg_(m,-.040,.040,.0178,5,0xf0ead8);[gem(m,TR(0,-.0165,s*.050)@RX(math.pi),.0095,0x12868e,0x80f0e0,.7) for s in(1,-1)];string(m,0xffffff,0x12868e);return m.finish(reach=.04)
def w_bow_jungle():          # feathered serpents
    m=Model('w_bow_jungle');P=B_;limb(m,P,lambda u:.0200-.0080*u,lambda u:.0145-.0045*u,lambda co,n,t:srgb((0x1f8a5c,0x2fb878,0xe8b040)[int(abs(co.z)*70)%3])*(1.08 if n.y<0 else .88),p=2.4)
    for s in(1,-1):          # heads at the tips
        M=TR(0,NY-.004,s*(NZ+.012));m.loft([[M@V3(q.x*a,y+q.z*b,s*z) for q in ringpts(0,1,1,10,2.6)] for z,a,b,y in((-.022,.011,.010,0),(-.004,.0175,.015,-.002),(.016,.0165,.013,-.004),(.034,.011,.008,-.006),(.040,.002,.002,-.006))],hexc(0x1f8a5c),angle=50);[stud(m,TR(q*.0150,NY-.012,s*(NZ+.018))@RZ(-q*math.pi/2),.0052,zone=None,paint=hexc(0xffd040)) for q in(1,-1)]
        for k,c in enumerate(((0x8a1c20,0xd83a2a,0xf0c040),(0x1a7a90,0x20a070,0x8ae8c0),(0x8a1c20,0xd83a2a,0xf0c040))):feather(m,aim((0,NY-.012,s*(NZ-.014)),(0,-1.0,s*(.75-.62*k))),.085,.0120,c)
    for u in(.30,.55,.78):y,z,t=onl(P,u);zb(m,z,y,.0205-.0095*u,.012,met(0xe8b040),1,t)
    zg_(m,-.052,.052,.0150,7,0xc8402c);string(m,0xfff8e8,0xc8402c);return m.finish(reach=.04)
def w_bow_river():          # bamboo
    m=Model('w_bow_river');P=[(0,0),(.006,.08),(.028,.17),(.080,.30),(NY,NZ)];limb(m,P,lambda u:.0165-.0070*u+.0022*sum(math.exp(-((u-c)/.018)**2) for c in(.24,.46,.67,.87)),lambda u:.0125-.0050*u+.0022*sum(math.exp(-((u-c)/.018)**2) for c in(.24,.46,.67,.87)),two(0xc8a850,0xe8d890,0,.4,2),n=12,p=2.2)
    for u in(.35,.57,.77):y,z,t=onl(P,u);zb(m,z,y,.0165-.0070*u,.026,hexc(0x9a2030),1,t);[zb(m,z+d*math.cos(t),y+d*math.sin(t),.0175-.0070*u,.0055,met(0xd9a441),1,t) for d in(.015,-.015)]
    limb(m,[(NY-.004,NZ-.012),(NY-.006,NZ+.016),(NY-.026,NZ+.036)],lambda u:.0090*(1-.3*u),lambda u:.0090*(1-.3*u),hexc(0x241c22),n=4);zg_(m,-.052,.052,.0142,8,0x9a2030);[zb(m,.056,0,.0172,.010,met(0xd9a441)) for _ in(0,)];tassel(m,(0,NY-.030,-(NZ+.040)),.085,0xc8281c,r=.0070);string(m);return m.finish(reach=.04)
def w_bow_sky():
    m=Model('w_bow_sky');P=B_;limb(m,P,wd(.0150,.0075),wd(.0120,.0065),tone(0xf4f8fc,nz=.02))
    for s in(1,-1):          # flight feathers all down the back
        for k in range(8):u=.20+.105*k;y,z,t=onl(P,u);L=.120-.006*abs(k-3)*2;feather(m,TR(0,y-.006,s*z)@RX(s*(math.pi/2+.85-.055*k))@RZ(math.pi*0)@RY(math.pi/2),L,.0145,(0xffffff,0xf0f6fc,0x9ccdf0),bend=.10*s)
    m.lathe([(0,-.034),(.020,-.026),(.026,0),(.020,.026),(0,.034)],12,met(0xe8b850),M=TR(0,-.004,.070)@RX(math.pi/2),angle=40);m.lathe([(0,-.034),(.020,-.026),(.026,0),(.020,.026),(0,.034)],12,met(0xe8b850),M=TR(0,-.004,-.070)@RX(math.pi/2),angle=40);[gem(m,TR(0,-.027,s*.070)@RX(math.pi),.0100,0x2a80d0,0xc8f0ff,.6) for s in(1,-1)]
    zg_(m,-.046,.046,.0142,7,0x4a8ac8);zb(m,NZ-.010,NY-.004,.0105,.014,met(0xe8b850),1,.8);string(m,0xffffff,0x4a8ac8);return m.finish(reach=.04)
def w_bow_elder():          # it is still growing
    m=Model('w_bow_elder');P=[(.004,0),(.0,.08),(.036,.18),(.086,.29),(NY,NZ)];gr=grain(0x5a4028,0x9a7a4c,220)
    for k in range(3):limb(m,P,lambda u:.0100*(1-.45*u),lambda u:.0100*(1-.45*u),gr if k else grain(0x4a3420,0x7a5a38,220),x=lambda u,k=k:(.0105*(1-.4*u))*math.sin(u*9+k*TAU/3),p=2,n=10,seg=8)
    for s in(1,-1):
        m.tube(spline([(0,NY-.004,s*(NZ-.004)),(.006,NY-.020,s*(NZ+.034)),(-.004,NY-.052,s*(NZ+.050)),(.0,NY-.070,s*(NZ+.026)),(.0,NY-.052,s*(NZ+.014))],5),lambda u:.0080*(1-.65*u),7,gr,angle=60)
        for u,a,L in((.30,.9,.050),(.44,-.8,.056),(.60,.7,.052),(.76,-.7,.046),(.95,.4,.052)):y,z,t=onl(P,u);leaf(m,TR(.004*math.copysign(1,a),y-.004,s*z)@RX(s*1.9)@RZ(a),L,.0165,0x3a8a48,0xa8e070,t=.002)
        [ball(m,.0072,GL(0xd8402c,0xffa080),M=TR(.013*(-1)**i,y-.010,s*z),seg=8,rows=5) for i,u in enumerate((.37,.41,.68)) for y,z,t in[onl(P,u)]]
    zg_(m,-.044,.044,.0148,7,0x6a8a4a);string(m,0xe8f4c8,0x6a8a4a);return m.finish(reach=.04)
def w_bow_machine():
    m=Model('w_bow_machine');P=[(-.002,.05),(.0,.10),(.036,.19),(.092,.31),(NY,NZ)]
    for k in range(3):limb(m,[(y+.0075*k*(1-.0*z),z*(1-.14*k)) for y,z in P],lambda u,k=k:.0185-.0060*u,lambda u:.0034,lambda co,n,t,k=k:srgb((0xb0babe,0x8a9096,0x6a7076)[k])*(1.1 if n.y<0 else .85),p=8,angle=30)          # leaf springs
    for u in(.42,.66):y,z,t=onl(P,u);[m.box((.044-.012*u,.036-.008*u,.014),met(0xb87a30),bevel=.002,M=TR(0,y+.008,s*z)@RX(-s*t)) for s in(1,-1)]
    for s in(1,-1):          # pulleys at the tips
        torus(m,.0205,.0052,met(0xc88a38),M=TR(0,NY-.014,s*(NZ+.002))@RZ(math.pi/2),seg=16);m.lathe([(0,-.006),(.018,-.006),(.018,.006),(0,.006)],12,met(0x5a5f66),M=TR(0,NY-.014,s*(NZ+.002))@RZ(math.pi/2),angle=30);[stud(m,TR(q*.006,NY-.014,s*(NZ+.002))@RZ(-q*math.pi/2),.0062,zone=None,paint=met(0xe8b850)) for q in(1,-1)]
        m.tube([V3(.0215*math.cos(u*TAU*4),-.004+.0215*math.sin(u*TAU*4),s*lerp(.058,.104,u)) for u in[i/48 for i in range(49)]],.0036,5,met(0x9aa4a8),angle=70)
    m.box((.036,.038,.110),met(0x5a5f66),bevel=.006,segs=2,M=TR(0,-.002,0),angle=30);m.tube([V3(0,0,z) for z in[lerp(-.046,.046,i/18) for i in range(19)]],lambda u:.0205+.0020*math.cos(u*TAU*8),12,tone(0x7a3a2a,nz=.1),angle=40);gear(m,TR(.0215,-.004,.0)@RY(math.pi/2),.020,8,.0040,met(0xc88a38))
    m.tube([V3(.012,NY-.010,-NZ),V3(.012,NY-.010,NZ)],.0012,4,hexc(0x9aa4a8),ao=0);string(m,0xd8dee2,0xb87a30);return m.finish(reach=.04)
def w_bow_godbones():
    m=Model('w_bow_godbones');P=[(0,0),(.012,.09),(.046,.19),(.100,.31),(NY,NZ)];bo=lambda co,n,t:lerp(srgb(0xb8925c),srgb(0xf4e8cc),sstep(-.35,.4,noise(co,18)+.4*n.x));limb(m,P,lambda u:.0130+.0060*math.sin(math.pi*u)-.0040*u,lambda u:.0190-.0110*u,bo,p=2.2)
    for s in(1,-1):
        limb(m,[(NY-.002,NZ-.004),(NY-.010,NZ+.022),(NY-.030,NZ+.034)],lambda u:.0085*(1-.3*u),lambda u:.0090*(1-.3*u),bo,n=4,sides=(s,))
        for u in(.34,.47,.60,.73):y,z,t=onl(P,u);m.loft([[V3(q.x*w,y-.010-.034*v,s*(z+.018*v*v)+q.z*w) for q in ringpts(0,1,1,7)] for v,w in((0,.0105-.004*u),(.4,.0078-.003*u),(.8,.0040),(1,.0005))],bo,angle=55)
        m.lathe([(.017,-.030),(.026,-.022),(.018,0),(.026,.022),(.017,.030)],12,bo,M=TR(0,-.002,s*.072)@RX(math.pi/2),angle=50)
    zg_(m,-.044,.044,.0148,7,0x8a4a34);[wrapz(m,P,u,u+.04,.0165-.006*u,3,0x8a4a34,.0036) for u in(.88,)];string(m,0xf0e4c8,0x8a4a34);return m.finish(reach=.04)
def w_bow_dream():
    m=Model('w_bow_dream');P=[(0,0),(.004,.08),(.030,.18),(.086,.31),(NY,NZ)];gd=lambda co,n,t:lerp(srgb(0xf0d070),srgb(0xfffbe0),sstep(.0,.40,abs(co.z)));limb(m,P,lambda u:.0100,lambda u:.0285*math.sin(math.pi*min(1,.30+u*.68))**1.2+.001,gd,p=1.8,n=8)          # the crescent
    for s in(1,-1):
        edged(m,star(5,.026,.45),.0065,.0045,hexc(0xffd86a),hexc(0xfffbe0),M=TR(0,NY-.006,s*(NZ+.022))@RY(math.pi/2))
        for (u,d,r) in((.34,-.044,.0110),(.58,-.050,.0085),(.80,-.040,.0105)):y,z,t=onl(P,u);edged(m,star(4,r,.38),.0026,.002,hexc(0xfff0a8),hexc(0xffffff),M=TR(0,y+d,s*z)@RY(math.pi/2),ao=0)
        [ball(m,q,hexc(0xe0d0fa if i%2 else 0xf8f0ff),M=TR(x,y,s*z),seg=10,rows=6,ao=.5) for i,(x,y,z,q) in enumerate(((.0,.004,.066,.0210),(.012,-.010,.082,.0165),(-.012,-.008,.086,.0165),(0,.014,.092,.0155)))]
    both(lambda M,q:[ball(m,.0058,hexc(0x5a48a8),M=TR(q*.0095,onl(P,u)[0],s*onl(P,u)[1]),seg=7,rows=4,ao=.1) for u in(.40,.55,.70) for s in(1,-1)]);zg_(m,-.046,.046,.0150,7,0xf0a8c8);string(m,0xe8d8ff,0xf0a8c8);return m.finish(reach=.04)
def w_bow_under():          # strung by a spider
    m=Model('w_bow_under');P=[(0,0),(-.004,.09),(.034,.18),(.094,.30),(NY,NZ)];limb(m,P,lambda u:.0190-.0090*u,lambda u:.0160-.0070*u,lambda co,n,t:srgb(0x5c5666)*(.80+.40*((t*7)%5)/5),p=2,n=2,seg=7,angle=8)
    for s in(1,-1):
        for (u,a,L,r,c) in((.28,.55,.085,.0130,0),(.36,.95,.060,.0100,1),(.52,.65,.074,.0115,0),(.68,.80,.058,.0095,1),(.84,.75,.050,.0085,0),(.97,1.0,.058,.0090,0)):y,z,t=onl(P,u);crystal(m,TR(0,y-.004,s*z)@RX(s*(math.pi-a*.9)),r,L,(0x6a34b0,0x3a5ac8)[c],(0xe8c0ff,0xa8f0ff)[c],6,.6)
        for (u0,u1) in((.36,.62),(.50,.80)):a_,b_=onl(P,u0),onl(P,u1);m.tube([V3(0,a_[0],s*a_[1]),V3(0,(a_[0]+b_[0])/2+.032,s*(a_[1]+b_[1])/2),V3(0,b_[0],s*b_[1])],.0012,3,hexc(0xffffff),ao=0)
    ball(m,.0125,hexc(0x2a2030),M=TR(0,.092,.235),seg=9,rows=6);ball(m,.0080,hexc(0x3a2c44),M=TR(0,.090,.219),seg=8,rows=5);[m.tube(spline([(q*.004,.092,.224),(q*.020,.108,.224+.012*(k-1.5)),(q*.027,.090,.224+.019*(k-1.5))],3),.0014,4,hexc(0x2a2030),ao=.1) for q in(1,-1) for k in range(4)];[ball(m,.0022,hexc(0x78ffe0),M=TR(q*.004,.094,.2115),seg=6,rows=4,ao=0) for q in(1,-1)]
    zg_(m,-.048,.048,.0155,7,0x6a4a5a);string(m,0xffffff,0x78ffe0);return m.finish(reach=.04)
def w_bow_isles():
    m=Model('w_bow_isles');P=[(0,0),(.012,.07),(.034,.18),(.098,.29),(NY,NZ)];limb(m,P,lambda u:.0195-.0090*u+.0020*math.sin(u*22),lambda u:.0145-.0060*u+.0018*math.sin(u*17+1),grain(0xa8906a,0xd8c49a,200))
    for s in(1,-1):
        O=[(.004,-.030),(-.020,-.006),(-.034,.020),(-.022,.022),(-.030,.044),(-.014,.038),(-.012,.058),(.004,.042)];slab(m,[(s*z,y) for y,z in O],-.0028,.0028,two(0x2a9aa8,0xa8f0e8,.10,.17),M=TR(0,NY,s*(NZ-.010))@RY(-math.pi/2),bevel=.0008) if 0 else None
        for k in range(3):leaf(m,aim((0,NY-.010,s*(NZ-.006)),(0,-math.sin(.5*k-.3),s*math.cos(.5*k-.3))),.058-.006*k,.0160,0x2a9aa8,0xb8f4ec,curl=0,t=.0026)
        for u,c in((.30,0xf4ecd8),(.36,0xe8504a),(.42,0xf4ecd8)):y,z,t=onl(P,u);zb(m,z,y,.0190-.0085*u,.010,hexc(c),1,t,s=s)
        y,z,t=onl(P,.60);edged(m,[(-.006,-.011),(.030,-.002),(-.006,.013)],.0045,.004,hexc(0xf4f2ea),hexc(0xffffff),M=TR(0,y-.012,s*z)@RY(math.pi/2)@RZ(-math.pi/2));y,z,t=onl(P,.72);edged(m,[(-.006,-.010),(.026,-.002),(-.006,.011)],.0042,.004,hexc(0xf4f2ea),hexc(0xffffff),M=TR(0,y-.010,s*z)@RY(math.pi/2)@RZ(-math.pi/2))
    zg_(m,-.052,.052,.0148,8,0x3a8a96);m.tube(spline([(.012,.0,.062),(.018,.030,.066),(.014,.058,.070)],3),.0016,4,hexc(0xe8dcb8));edged(m,poly(7,.0115),.003,.002,hexc(0xf8b8a8),hexc(0xffffff),M=TR(.014,.070,.071)@RY(math.pi/2));string(m,0xfff8e8,0xe8504a);return m.finish(reach=.04)
def w_bow_hive():
    m=Model('w_bow_hive');P=B_;limb(m,P,lambda u:.0185-.0085*u,lambda u:.0140-.0055*u,lambda co,n,t:srgb(0x2a1c14) if math.sin(abs(co.z)*95)>.15 else srgb(0xf4b830),p=2.4,n=14)
    for s in(1,-1):
        for k,(L,w,a) in enumerate(((.175,.044,.55),(.125,.034,1.0))):leaf(m,aim((0,-.004,s*.066),(0,-math.sin(a),s*math.cos(a))),L,w,0xc8e4f4,0xffffff,curl=0,t=.0022)
        m.lathe([(.0085,0),(.0060,.016),(.0004,.046)],8,two(0x4a2c18,0xffb52a,NZ,NZ+.04,2),M=TR(0,NY-.002,s*(NZ-.006))@RX(s*(math.pi/2-.7)),angle=50)
    slab(m,poly(6,.032),-.0105,.0105,met(0xe8a020),M=TR(0,-.012,0)@RY(math.pi/2)@RZ(0),bevel=.003);[slab(m,poly(6,.0092),.0100,.0128,hexc(c),M=TR(0,-.012,0)@RY(q*math.pi/2)@TR(x,y,0),bevel=.001,ao=.3) for q in(1,-1) for x,y,c in((0,0,0xffd860),(.0168,.0097,0x7a4a14),(-.0168,.0097,0xffd860),(.0168,-.0097,0xffd860),(-.0168,-.0097,0x7a4a14),(0,.0194,0x7a4a14),(0,-.0194,0xffd860))]
    fur(m,0,.016,.034,(0xfff0c0,0xf0c860),10,2,M=TR(0,0,.060)@RX(math.pi/2),out=.6);fur(m,0,.016,.034,(0xfff0c0,0xf0c860),10,2,M=TR(0,0,-.060)@RX(-math.pi/2),out=.6);string(m,0xffe48a,0x2a1c14);return m.finish(reach=.04)
def w_bow_bright():          # it plays, too
    m=Model('w_bow_bright');P=[(0,0),(-.008,.07),(.0,.17),(.060,.30),(NY,NZ)];wh=tone(0xf4f4f0,nz=.03);limb(m,P,lambda u:.0180-.0075*u,lambda u:.0145-.0050*u,wh)
    for s in(1,-1):
        S=[V3(0,NY-.026+(.030-.0044*i*.8)*math.cos(.62*i-.6),s*(NZ+.012+(.030-.0044*i*.8)*math.sin(.62*i-.6))) for i in range(8)];m.tube(S,lambda u:.0088*(1-.45*u),8,wh,angle=70);ball(m,.0088,hexc(0x2a6ad0),M=TR(*S[-1]),seg=9,rows=6)
        for u in(.34,.62,.90):y,z,t=onl(P,u);zb(m,z,y,.0195-.0080*u,.012,met(0xe0b050),1,t,s=s)
        for i in range(5):y,z,t=onl(P,.40+.045*i);m.box((.010,.004,.008),hexc(0x2a6ad0),bevel=0,M=TR(0,y-.0125,s*z)@RX(-s*t),ao=.1)
    for i,x in enumerate((-.0075,.0075)):m.tube([(x,.120,-.350),(x,.120,.350)],.0009,3,hexc(0xffe8a8),ao=0)
    m.lathe([(0,-.050),(.012,-.048),(.022,-.030),(.026,0),(.022,.030),(.012,.048),(0,.050)],14,hexc(0x2a6ad0),M=TR(0,-.002,0)@RX(math.pi/2)@Matrix.Diagonal((1,1,.8,1)),angle=60) if 0 else None;zg_(m,-.046,.046,.0150,7,0x2a6ad0);zb(m,.050,.012,.0180,.011,met(0xe0b050));string(m,0xffffff,0x2a6ad0);return m.finish(reach=.04)
def w_bow_fire():
    m=Model('w_bow_fire');P=[(0,0),(.004,.09),(.034,.18),(.092,.30),(NY,NZ)];limb(m,P,lambda u:.0185-.0080*u,lambda u:.0130-.0040*u,lambda co,n,t:srgb(0x3f3a46)*(.85+.5*max(-.2,noise(co,30))),p=2.2,n=4,seg=8,angle=20)
    for s in(1,-1):
        for k in range(7):u=.24+.11*k;y,z,t=onl(P,u);flame(m,TR(0,y-.004,s*z)@RX(s*(math.pi/2+.95) if s>0 else -(math.pi/2+.95)),.0115,.066-.004*k,(0xffe890,0xff8a20,0xe03a14),seg=6)
        S=[onl(P,.16+.09*i) for i in range(10)];[m.tube([V3(q*(.0165-.007*i/9)+.002*math.sin(i*2.6),y,s*z) for i,(y,z,t) in enumerate(S)],.0030,4,hexc(0xff9a30),angle=30,ao=0) for q in(1,-1)]
    m.box((.034,.034,.112),lambda co,n,t:srgb(0x4a4450)*(1.1 if n.y<0 else .85),bevel=.010,M=TR(0,-.002,0),angle=20);zg_(m,-.044,.044,.0180,6,0x8a2f1c);[gem(m,TR(0,-.0165,s*.052)@RX(math.pi),.0090,0xe0480e,0xffe08a,.8) for s in(1,-1)];string(m,0xffe0a0,0xff7a1e);return m.finish(reach=.04)
def w_bow_canyon():          # one cactus rib and some rattlesnake
    m=Model('w_bow_canyon');P=B_;limb(m,P,lambda u:.0185-.0090*u,lambda u:.0130-.0055*u,lambda co,n,t:lerp(srgb(0xc89868),srgb(0xe8c898),.5+.5*math.sin(co.x*500)) if n.y>-.2 else (srgb(0x7a5a3c) if (int(abs(co.z)*62+abs(co.x)*60)%2) else srgb(0xd8b888)),n=12,p=2.6)
    for s in(1,-1):
        limb(m,[(NY-.004,NZ-.006),(NY-.004,NZ+.022)],lambda u:.0085*(1-.4*u),lambda u:.0085*(1-.4*u),met(0x3ab8b0),n=4,sides=(s,))
        for k in range(4):M=TR(0,NY-.006,s*(NZ+.022+.010*k));ball(m,.0082-.0012*k,tone(0xe8d0a0),M=M@Matrix.Diagonal((1,1,.75,1)),seg=8,rows=5)          # the rattles
        for u,c in((.28,0xc8402c),(.33,0x3ab8b0),(.38,0xf0c040)):y,z,t=onl(P,u);zb(m,z,y,.0185-.0085*u,.0125,hexc(c),1,t,s=s)
    zg_(m,-.052,.052,.0148,8,0x9a5a30);[m.tube(spline([(.006-.004*i,.014,-.050),(.010-.006*i,.040,-.056),(.004-.004*i,.075+.008*(i%2),-.052)],3),.0018,4,hexc(0x9a5a30)) for i in range(4)];feather(m,TR(-.004,.060,-.052)@RY(math.pi/2),.075,.0115,(0xf4f0e6,0xf4f0e6,0x8a2a20));string(m,0xf0e4c8,0xc8402c);return m.finish(reach=.04)
