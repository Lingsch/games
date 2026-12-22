from w_potion import *
def tie(m,p,r,col=0xd8b878,n=2,ax='y'):
    P=[V3(p[0]+r*math.sin(q),p[1]+.0022*q/TAU*2,p[2]+r*math.cos(q)) for q in[i*TAU/16 for i in range(16*n+1)]];m.tube(P,.0028,6,hexc(col),angle=60)
def lay(m0,M):      # lay a finished upright plant on its side
    for ob,*_ in m0.parts: ob.data.transform(M)
def i_sunwort():
    m=Model('i_sunwort')
    for a,l,s in((0,.17,1),(.45,.13,.8),(-.5,.12,.75)):
        P=[(0,0,0),(.02*math.sin(a),l*.5,.004),(l*.55*math.sin(a),l,.01)];stem(m,P,.0042);q=V3(*P[-1]);flower(m,Matrix.Translation(q)@RZ(-a*.6)@RX(.55),11,.040*s,.0105*s,0xf6b41c,0x8a4a1a,.12,0xffe46a,.014*s)
    leafy(m,TR(.004,.05,.002)@RY(1.2),.06,.014);leafy(m,TR(-.004,.07,.002)@RY(-1.4),.05,.012);tie(m,(0,.016,0),.009);lay(m,TR(0,.022,-.06)@RX(1.25));return m.finish(reach=.04)
def i_hollin():
    m=Model('i_hollin');stem(m,[(-.07,.010,0),(0,.022,.006),(.07,.018,-.004)],.0046,0x5a4028,0x9a7444);r=C(0xd42430)
    for i,(x,z,s) in enumerate(((-.03,.022,1),(-.008,.030,1.1),(.016,.022,1),(.036,.028,.9),(-.02,-.020,1),(.006,-.026,1.05),(.030,-.018,.95))):
        ball(m,.0155*s,lambda co,n,t:lerp(r*.62,r,.5+.5*n.y)+C(0xffffff)*(.75*sstep(.86,.95,n.dot(V3(.45,.8,.4).normalized()))),M=TR(x,.018*s,z),seg=14,rows=9);m.tube([(x*.8,.022,z*.2),(x,.030*s,z*.8)],.0015,5,hexc(0x6a7a3a),angle=60);ball(m,.0026,hexc(0x3a1a14),M=TR(x,.0325*s,z+.003),seg=6,rows=4)
    for x,ry in((-.055,.6),(-.035,2.6),(.05,-.7),(.062,.9),(.0,2.9)):
        M=TR(x,.022,0)@RY(ry);R=[]
        for i in range(8):u=i/7;w=.020*(math.sin(math.pi*min(1,u*.95+.05))**.7)*(1 if i%2 else .55)+.0004;R.append([V3(-w,.010*w/.02,.062*u),V3(0,-.001,.062*u),V3(w,.010*w/.02,.062*u),V3(0,-.0024,.062*u)])
        m.loft(R,lambda co,n,t:lerp(C(0x1f5a2c),C(0x4fa04a),.5+.5*n.y),M=M,angle=30,ao=.5)
    return m.finish(reach=.04)
def i_tuskroot():
    m=Model('i_tuskroot')
    for P,r in(([(-.075,.020,.0),(-.02,.026,.008),(.035,.024,0),(.085,.044,-.012)],.024),([(-.055,.016,.034),(-.01,.016,.042),(.050,.018,.034)],.014)):
        P=spline(P,6);m.tube(P,lambda u,r=r:r*(1-u)**.65+.0012,14,lambda co,n,t:lerp(C(0xc8a878),C(0xf4e8cc),sstep(-.07,.05,co.x))*(1+.12*math.sin(co.x*420+3*noise(co,30))*sstep(-.2,.6,n.y)),angle=60)
    for a in(-.9,-.3,.4,1.0):stem(m,[(-.072,.022,0),(-.10,.040,.016*a),(-.130,.050+.01*a,.040*a)],.004);leafy(m,TR(-.125,.046+.01*a,.038*a)@RY(-1.57-a*.6),.050,.013,0x3f7a34,0x8ac04a)
    for x,z in((-.03,.03),(.0,-.026),(.03,.020)):m.tube(spline([(x,.012,z*.7),(x+.01,.006,z*1.3),(x+.018,.003,z*1.8)],3),.0013,5,hexc(0xb89a70),angle=60)
    return m.finish(reach=.04)
def cap(m,M,r,h,a,b,gill=0xe8d8c0,spots=0,flat_=.5):
    pr=fold([(r*.12,-.002),(r*.80,-h*.10),(r,.0),(r*.92,h*.42),(r*.55,h*.88),(0,h)],3);m.lathe(pr,20,lambda co,n,t,M=M:(lambda q:lerp(C(a),C(b),sstep(0,h,q.y)) if q.y>-.0005 else C(gill)*(.8+.25*(t%2)))(M.inverted()@co),M=M,angle=50)
    for i in range(spots):
        q=TAU*i*.618;y=h*(.35+.5*((i*7)%5)/5);ball(m,r*.12,hexc(0xf4ecf8),M=M@RY(q)@TR(0,y,rad_at(pr,y))@Matrix.Diagonal((1,.6,.6,1)),seg=8,rows=4)
def i_duskcap():
    m=Model('i_duskcap')
    for x,z,h,r,ti in((0,0,.085,.048,.08),(.044,.018,.055,.034,-.25),(-.042,.022,.050,.030,.3),(.010,.046,.036,.022,-.1),(-.012,-.040,.045,.026,.2)):
        stem(m,[(x*.7,0,z*.7),(x*.9,h*.5,z*.9),(x,h,z)],.0085*r/.03,0xb8a8b8,0xf0e6f0,9);cap(m,TR(x,h-.004,z)@RZ(ti),r,r*.72,0x4a2a78,0x9a6ad8,0xe0c8ea,5)
    m.lathe([(0,.004),(.040,.003),(.046,-.001)],18,mixp(0x4a3a28,0x7a6a3c,60),deform=lambda v,a:v*(1+.12*math.sin(a*5)),angle=70);return m.finish(reach=.05)
def i_gravebloom():
    m=Model('i_gravebloom');P=[(0,0,0),(.008,.07,0),(-.004,.125,.008)];stem(m,P,.004,0x4a5a4a,0x8a9a7a);M=TR(-.004,.122,.008)@RX(.5)
    for k,(n,L,w,li) in enumerate(((6,.056,.017,.05),(6,.044,.014,.75))):
        for j in range(n):leafy2(m,M@RY(TAU*(j+.5*k)/n)@RX(-li),L,w,0x8a9ad8,0xeef0ff,.35,7)
    ball(m,.010,hexc(0xb8f0d8),M=M@TR(0,.012,0));[m.tube([M@V3(0,.01,0),M@V3(.016*math.sin(a),.040,.016*math.cos(a))],.0011,5,hexc(0xb8f0d8),angle=60,ao=.2) for a in(0,1.3,2.5,3.8,5)]
    for a,l in((1.1,.07),(-1.2,.06),(2.9,.055)):leafy(m,TR(0,.02,0)@RY(a),l,.013,0x3a4a44,0x7a8a72)
    lay(m,TR(0,.024,-.05)@RX(1.0));return m.finish(reach=.04)
def i_ashthistle():
    m=Model('i_ashthistle')
    for a,l,s in((0,.115,1),(.6,.075,.7)):
        stem(m,[(0,0,0),(.03*math.sin(a),l*.5,0),(l*.6*math.sin(a),l,0)],.0042,0x5a5e58,0xa8b0a0);M=TR(l*.6*math.sin(a),l,0)@RZ(-a*.6);ball(m,.021*s,lambda co,n,t:C(0x7a8a7c)*(1.25 if t%2 else .75),M=M,seg=16,rows=8)
        for j in range(22):b=TAU*j*.618;k=.10+.75*(j/22);m.tube([M@V3(.010*s*k*math.sin(b),.014*s,.010*s*k*math.cos(b)),M@V3(.040*s*k*math.sin(b),(.052-.012*k)*s,.040*s*k*math.cos(b))],lambda u:.0024*(1-.5*u),5,hexc(0xb88ad8 if j%3 else 0xe0c0f4),angle=60,ao=.3)
        for j in range(8):b=TAU*j/8;m.lathe([(.0024*s,0),(0,.012*s)],4,hexc(0xd8dcc8),M=M@RY(b)@RX(1.2)@TR(0,.019*s,0),angle=30)
    for a,y in((1.3,.03),(-1.5,.05),(.4,.07)):
        R=[];M=TR(0,y,0)@RY(a)
        for i in range(8):u=i/7;w=.013*math.sin(math.pi*min(1,u*.95+.05))*(1 if i%2 else .35)+.0004;R.append([V3(-w,.02*u,.055*u),V3(0,.02*u-.001,.055*u),V3(w,.02*u,.055*u),V3(0,.02*u-.002,.055*u)])
        m.loft(R,lambda co,n,t:lerp(C(0x5a665c),C(0xb0bca8),.5+.5*n.y),M=M,angle=30,ao=.5)
    lay(m,TR(0,.022,-.05)@RX(1.1));return m.finish(reach=.04)
def i_bogbean():
    m=Model('i_bogbean');
    for a,dx,l in((-.5,-.02,.11),(.1,.0,.12),(.7,.022,.10)):
        M=TR(dx,.012,0)@RY(a);R=[]
        for i in range(17):u=i/16;w=.011*(.30+.70*sstep(0,.15,u)*(1-sstep(.86,1,u)))*(1+.22*math.cos(u*TAU*5));R.append([V3(w*math.cos(q)+.012*math.sin(u*3),w*.85*math.sin(q),l*(u-.5)) for q in[TAU*j/10 for j in range(10)]])
        m.loft(R,lambda co,n,t:lerp(C(0x3f7a3a),C(0x9ad05a),.5+.5*n.y),M=M,angle=60)
    for x,z in((-.052,.045),(.058,.040),(.045,.062),(-.036,.062)):ball(m,.0100,lambda co,n,t:lerp(C(0x7a2a3a),C(0xd86a7a),.5+.5*n.y),M=TR(x,.0085,z)@Matrix.Diagonal((1.25,.85,.9,1)),seg=12,rows=7)
    flower(m,TR(.004,.026,-.050)@RX(-.3),5,.024,.009,0xf0d8e8,0xf0c050,.3,0xffffff,.006);return m.finish(reach=.04)
def i_moonmoss():
    m=Model('i_moonmoss');rnd=random.Random(3)
    for x,z,r in((0,0,.052),(.045,.02,.036),(-.042,.022,.038),(.012,-.040,.034),(-.006,.048,.030)):m.lathe([(r*math.sin(math.pi*.5*i/6),r*.62*(1-math.cos(math.pi*.5*(6-i)/6))*0+r*.62*math.cos(math.pi*.5*i/6)) for i in range(6,-1,-1)],16,lambda co,n,t:lerp(C(0x1f7a74),C(0x9af0d0),sstep(-.2,1,n.y)*(.7+.6*noise(co,160))),M=TR(x,0,z),deform=lambda v,a:v*(1+.16*noise(v+V3(x,0,z),70)),angle=70)
    for i in range(16):
        a=rnd.random()*TAU;d=.055*rnd.random()**.6;x,z=d*math.sin(a),d*math.cos(a);h=.032*(1-(d/.075)**2);m.tube([(x,h*.6,z),(x*1.05,h+.020+.01*rnd.random(),z*1.05)],.0012,5,hexc(0x5ac0a4),ao=.2,angle=60);ball(m,.0042,hexc(0xe8fff0),M=TR(x*1.05,h+.023+.005*rnd.random(),z*1.05),seg=8,rows=5)
    return m.finish(reach=.04)
def i_reed():
    m=Model('i_reed')
    for i,(x,a,l) in enumerate(((-.018,-.10,.30),(0,.03,.34),(.017,.14,.29),(.006,-.02,.26),(-.008,.09,.24))):
        M=TR(x,.012+.008*(i%2),-.13)@RY(a);m.tube([M@V3(0,0,l*u) for u in(0,.3,.6,.9,1.1)],.0034,7,lambda co,n,t:lerp(C(0x6a8a3a),C(0xb8c86a),.5+.5*n.y),angle=60);k=l*.72;m.tube([M@V3(0,0,k+.075*u) for u in(0,.06,.14,.5,.86,.94,1)],lambda u:.0118*min(1,math.sin(math.pi*min(1,max(0,u*.94+.03)))**.35+.05),12,lambda co,n,t:lerp(C(0x5a3420),C(0xa8683c),.5+.5*n.y)*(1+.25*noise(co,300)),angle=60)
    for a in(-.22,.30):m.loft([[V3(-.006*(1-u),.018,.30*u-.13),V3(0,.022,.30*u-.13),V3(.006*(1-u),.018,.30*u-.13),V3(0,.0165,.30*u-.13)] for u in(0,.3,.6,.85,1)],lambda co,n,t:lerp(C(0x5a8a34),C(0xaed06a),.5+.5*n.y),M=RY(a),angle=40)
    m.tube([V3(.032*math.cos(q),.013+.016*math.sin(q),-.03) for q in[i*TAU/20 for i in range(21)]],.0044,7,hexc(0xd8b878),angle=60);return m.finish(reach=.04)
def curved(m,P,r,a,b,rings=0,tip=None,sq=1,seg=16,k=8):
    P=spline(P,k);n=len(P)
    m.tube(P,r,seg,lambda co,nn,t:(lambda u:(lerp(C(a),C(b),u) if not tip or u<.86 else C(tip))*(1+(.10*math.sin(u*rings*TAU) if rings else 0)))(min(range(n),key=lambda i:(P[i]-co).length)/(n-1)),angle=60,squash=sq)
def i_tusk():
    m=Model('i_tusk');curved(m,[(-.075,.024,.02),(-.040,.022,-.024),(.018,.022,-.036),(.066,.030,-.006),(.082,.040,.044)],lambda u:.022*(1-u)**.62+.0010,0xc09a62,0xfaf4e0,9);m.lathe([(.0,-.004),(.015,-.004),(.0235,-.002),(.024,.004),(.020,.008)],16,hexc(0xb07a5a),M=TR(-.076,.024,.022)@RY(-.55)@RX(math.pi/2)@RX(math.pi),angle=40);return m.finish(reach=.04)
def i_wolftooth():
    m=Model('i_wolftooth')
    for P,r in(([(-.045,.018,.010),(-.018,.018,-.010),(.022,.017,-.006),(.056,.010,.022)],.018),([(-.030,.012,.046),(-.006,.012,.032),(.030,.008,.044)],.0115)):
        curved(m,P,lambda u,r=r:r*(.72+.55*u if u<.45 else (1-u)**.72*1.36)+.0008,0xcaa878,0xfffaec,0,None,1.25,14)
    m.tube(spline([(-.045,.020,.010),(-.058,.034,.000),(-.044,.040,-.016),(-.030,.012,-.030),(.010,.003,-.046),(.055,.003,-.036)],6),.0026,6,hexc(0x7a4a2a),angle=60);return m.finish(reach=.04)
def bone(m,A,B,r,k=1.7):
    A,B=V3(*A),V3(*B);d=(B-A).normalized();s=V3(-d.z,0,d.x).normalized();m.tube([lerp(A,B,u) for u in(0,.12,.3,.5,.7,.88,1)],lambda u:r*(1+.5*(2*u-1)**6),10,lambda co,n,t:lerp(C(0xc8b48a),C(0xf8f0d8),.5+.5*n.y),angle=60)
    for P,e in((A,-1),(B,1)):
        for q in(-1,1):ball(m,r*k,lambda co,n,t:lerp(C(0xc8b48a),C(0xfaf2dc),.5+.5*n.y),M=Matrix.Translation(P+s*q*r*1.15+d*e*r*.4),seg=10,rows=6)
def i_bonemeal():
    m=Model('i_bonemeal');pr=[(0,.004),(.040,.0),(.046,.002),(.070,.036),(.074,.048),(.070,.050),(.062,.036),(.0,.030)];m.lathe(pr,26,lambda co,n,t:lerp(C(0x6a4a34),C(0xb08458),sstep(0,.05,co.y)),angle=45)
    m.lathe([(.066,.040),(.050,.056),(.024,.072),(0,.078)],24,lambda co,n,t:C(0xf4eedc)*(1+.10*noise(co,190)),deform=lambda v,a:v*(1+.05*noise(v,60)),angle=70);bone(m,(-.030,.072,.020),(.052,.086,-.014),.0072);bone(m,(.066,.008,.052),(.102,.008,.000),.0058);return m.finish(reach=.05)
def i_wispash():
    m=Model('i_wispash');n=8;Pp=C(0xd8ccae)
    m.lathe([(0,.002),(.060,.004),(.088,.018),(.094,.016),(.064,.0),(0,.0)],n,lambda co,nn,t:Pp*(.85+.2*(t%2)),deform=lambda v,a:v+V3(0,.012*math.sin(a*3)*sstep(.05,.09,math.hypot(v.x,v.z)),0),angle=20);m.lathe([(.056,.006),(.040,.022),(.018,.036),(0,.041)],20,lambda co,nn,t:lerp(C(0x4a4e5a),C(0xb8c2d2),sstep(0,.04,co.y)+.6*noise(co,130)),deform=lambda v,a:v*(1+.10*noise(v,50)),angle=60)
    for a,h in((0,.10),(2.1,.075),(4.2,.085)):m.tube(spline([(.008*math.sin(a),.036,.008*math.cos(a)),(.022*math.sin(a+.8),.036+h*.35,.018),(.010*math.sin(a+2.2),.036+h*.7,.0),(.026*math.sin(a+3),.036+h,.006)],6),lambda u:.0085*(1-u)**.8+.0006,8,hexc(0xa8f0e4),angle=70,ao=.1)
    return m.finish(reach=.04)
def spool(m,M,r,h,col,col2,wood_=0x8a5a34):
    m.lathe([(0,0),(r*1.25,0),(r*1.28,.004),(r*1.22,.010),(r*.5,.011),(r*.5,h-.011),(r*1.22,h-.010),(r*1.28,h-.004),(r*1.25,h),(0,h)],18,grad(wood_,0xc49060,0,h),M=M,angle=35)
    k=16;m.lathe([(r*.52,.0115)]+[(r*(.98+.06*math.sin(math.pi*i/k))+(.0014 if i%2 else 0),lerp(.012,h-.012,i/k)) for i in range(k+1)]+[(r*.52,h-.0115)],24,lambda co,n,t:lerp(C(col),C(col2),.5+.5*n.y+.1*math.sin(t)),M=M,angle=30)
def i_silk():
    m=Model('i_silk');spool(m,TR(-.012,0,0),.036,.092,0xa8b4c4,0xffffff,0x5a4a5a);m.tube(spline([(.026,.040,.012),(.050,.030,.030),(.064,.004,.026),(.080,.003,-.012),(.056,.003,-.044)],6),.0016,5,hexc(0xf4f8ff),angle=60,ao=.2);return m.finish(reach=.04)
def sheaf(m,n,L,r,ca,cb,head=None,tw=.10,seed=2,tiec=0xd8a858):
    rnd=random.Random(seed)
    for i in range(n):
        a=TAU*i*.618;d=r*math.sqrt((i+.5)/n);x,z=d*math.sin(a),d*math.cos(a);l=L*(.90+.18*rnd.random());f=lambda u,x=x,z=z:V3(x*(1+1.6*abs(u-.36)**1.4*2.6),l*u,z*(1+1.6*abs(u-.36)**1.4*2.6));P=[f(u) for u in(0,.2,.36,.6,.82,1)];m.tube(P,.0026,5,lambda co,n,t:lerp(C(ca),C(cb),sstep(0,L,co.y)),angle=60,ao=.6)
        if head:head(m,P[-1],(P[-1]-P[-2]).normalized(),rnd)
    m.tube([V3((r*1.12)*math.sin(q),L*.36+.004*q/TAU,(r*1.12)*math.cos(q)) for q in[i*TAU/18 for i in range(37)]],.0042,7,hexc(tiec),angle=60)
def ear(m,p,d,rnd,ca=0xc8902c,cb=0xf8d878):
    M=Matrix.Translation(p)@V3(0,1,0).rotation_difference(d).to_matrix().to_4x4()
    for i in range(5):
        for s in(0,1):ball(m,.0062,lambda co,n,t:lerp(C(ca),C(cb),.5+.5*n.y),M=M@RY(math.pi*s+.8*(i%2))@TR(0,.006+i*.0085,.0052)@RX(.35)@Matrix.Diagonal((.75,1.35,.7,1)),seg=7,rows=5)
    for a in(0,2.1,4.2):m.tube([M@V3(0,.04,0),M@V3(.010*math.sin(a),.074,.010*math.cos(a))],.0007,4,hexc(cb),ao=.1,angle=60)
def i_wheat():
    m=Model('i_wheat');sheaf(m,11,.20,.018,0xb8862c,0xe8c060,ear);lay(m,TR(0,.030,-.11)@RX(1.45));return m.finish(reach=.04)
def i_straw():
    m=Model('i_straw');sheaf(m,17,.20,.019,0xc89a38,0xffe69a,None,tiec=0x7a5ad8);lay(m,TR(0,.030,-.10)@RX(1.45))
    for x,y,z,r in((.036,.062,.0,.010),(-.034,.058,.040,.008),(.018,.074,-.052,.007),(-.020,.070,-.020,.006)):plate(m,starpts(r,4,.3),-.0012,.0012,hexc(0xe8d8ff),M=TR(x,y,z)@RX(-.5),bevel=.0003,ao=0)
    return m.finish(reach=.04)
def i_antler():
    m=Model('i_antler');a,b=0x7a5434,0xf0dfbc;curved(m,[(-.105,.014,.030),(-.065,.018,-.004),(-.010,.022,-.022),(.055,.030,-.014),(.110,.044,.020)],lambda u:.0125*(1-.72*u),a,b,0);
    for p,q,e in((-.060,(-.070,.036,-.036),(-.058,.064,-.056)),(-.008,(.0,.044,-.052),(.022,.074,-.068)),(.050,(.066,.052,-.040),(.096,.078,-.052))):
        curved(m,[(p,.019,-.006 if p<-.05 else -.020),q,e],lambda u:.0088*(1-u)**.7+.0008,0x8a6440,b,0,None,1,10,5)
    m.lathe([(.0,-.004),(.015,-.004),(.0185,.0),(.015,.006),(.011,.007)],12,lambda co,n,t:C(0xb8946a)*(1.15 if t%2 else .8),M=TR(-.104,.014,.030)@RY(-.85)@RX(-math.pi/2),angle=30);return m.finish(reach=.04)
def i_honey():
    m=Model('i_honey');H=lambda r:[(r*math.sin(TAU*i/6),r*math.cos(TAU*i/6)) for i in range(6)];wx=lambda co,n,t:lerp(C(0xc87a1c),C(0xf8c84a),.5+.5*n.y)
    r=.0165;cells=[(q*r*1.74+(p%2)*r*.87,p*r*1.51) for p in range(-2,3) for q in range(-3,3) if math.hypot((q*1.74+(p%2)*.87),p*1.51)<4.2]
    for i,(x,z) in enumerate(cells):
        A=[V3(x+a,0,z+b) for a,b in H(r*1.02)];B_=[V3(x+a,.026,z+b) for a,b in H(r*1.02)];D_=[V3(x+a,.026,z+b) for a,b in H(r*.80)];E=[V3(x+a,.014+.008*(i%3),z+b) for a,b in H(r*.78)];m.loft([A,B_,D_,E],lambda co,n,t:wx(co,n,t),caps=True,angle=30,ao=.7);m.loft([[V3(x+a,.0145+.008*(i%3),z+b) for a,b in H(r*k)] for k in(.76,.02)],hexc(0xf0a020 if i%4 else 0xffd66a),angle=30,caps=False)
    m.loft([[V3(.060+q.x*w,y,.020+q.z*w) for q in ringpts(0,1,1,14)] for y,w in((.0005,.034),(.004,.032),(.007,.020),(.0075,.004))],lambda co,n,t:lerp(C(0xd8860e),C(0xffd04a),.5+.5*n.y),angle=60);return m.finish(reach=.03)
def i_feather():
    m=Model('i_feather');feather(m,TR(-.01,.010,-.11)@RY(.12),.22,.030,0x2a2a38,0x4a4a62,0x8a8a94);feather(m,TR(.035,.008,-.07)@RY(-.45),.15,.020,0x22222e,0x44445a,0x8a8a94);return m.finish(reach=.03)
def i_ectoplasm():
    m=Model('i_ectoplasm');pr=fold([(0,.002),(.040,.001),(.048,.010),(.048,.076),(.038,.090),(.034,.100),(.038,.104),(.037,.110),(.026,.111)],3);A,B_=C(0x6ab8e0),C(0xf0fcff)
    m.lathe(spline_y(pr,1),40,lambda co,n,t:C(0xffffff) if .55<math.atan2(co.x,co.z)<.85 else lerp(A,B_,sstep(-.7,.9,math.sin(math.atan2(co.x,co.z)*3+co.y*90)+.6*math.sin(co.y*170-math.atan2(co.x,co.z)*2))),angle=60);m.lathe([(.035,.104),(.044,.106),(.045,.126),(.040,.131),(0,.132)],18,lambda co,n,t:C(0x8a5a34)*(1.15 if t%2 else .9),angle=35);cord(m,pr,.094,0xe6d2a0,.0026,2,knot=.022)
    for a,y in((.3,.012),(1.9,.02),(3.7,.012),(5.2,.02),(-.4,.066)):m.lathe([(.007,-.004),(.006,.010),(0,.022)],5,lambda co,n,t:C(0xe8faff)*(1 if t%2 else .85),M=RY(a)@TR(0,y,.045)@RX(1.1),angle=20)
    return m.finish(reach=.04)
def i_sap():
    m=Model('i_sap');R=[]
    for i in range(9):u=i/8*2-1;R.append([V3(.052*math.sin(q)*(1-.10*u*u),.052*math.cos(q)-.022,.085*u) for q in[lerp(-1.15,1.15,j/10) for j in range(11)]]+[V3(.040*math.sin(q)*(1-.10*u*u),.040*math.cos(q)-.022,.085*u) for q in[lerp(1.15,-1.15,j/10) for j in range(11)]])
    m.loft(R,lambda co,n,t:lerp(C(0x4a3222),C(0x8a6440),.5+.5*noise(V3(co.x*3,co.y,co.z*.6),60)) if t<10 else C(0xd8b07a),angle=30);G_=lambda co,n,t:lerp(C(0x9a4a10),C(0xffb43a),.4+.6*max(0,n.y))+C(0xffffff)*(.7*sstep(.90,.97,n.dot(V3(.4,.85,.35).normalized())))
    for x,y,z,sx,sy,sz in((0,.032,-.030,.020,.013,.026),(.018,.026,.012,.016,.014,.022),(-.014,.031,.036,.015,.011,.020)):ball(m,1,G_,M=TR(x,y,z)@Matrix.Diagonal((sx,sy,sz,1)),seg=16,rows=9)
    for P in([(.030,.022,.014),(.043,.008,.018),(.047,-.004,.020)],):m.tube(spline(P,5),lambda u:.0062*(1-.2*u),9,G_,angle=70);ball(m,.0085,G_,M=TR(.048,-.004,.020))
    lay(m,TR(0,.014,0));return m.finish(reach=.04)
def i_venom():
    m=Model('i_venom');curved(m,[(-.060,.022,.0),(-.020,.030,.0),(.022,.026,.004),(.062,.010,.010)],lambda u:.017*(1-u)**.8+.0008,0x1c1a22,0x6a5a3a,5,0xd8c86a);ball(m,.026,lambda co,n,t:lerp(C(0x3a4a1a),C(0xa8d83a),.5+.5*n.y),M=TR(-.066,.026,0)@Matrix.Diagonal((1.1,.95,.95,1)),seg=16,rows=9)
    for a in(-.6,.6,1.8,3.0):m.tube([V3(-.066,.026,0)+V3(.026*math.cos(q)*1.12,.0252*math.sin(q)*math.cos(a),.0252*math.sin(q)*math.sin(a)) for q in[lerp(.1,3.0,i/10) for i in range(11)]],.0013,5,hexc(0x2a3a14),ao=.2,angle=60)
    for x,z,r in((.074,.016,.0075),(.086,.030,.005)):ball(m,r,hexc(0xc8f04a),M=TR(x,r*.7,z)@Matrix.Diagonal((1,.8,1,1)),seg=10,rows=6)
    return m.finish(reach=.04)
