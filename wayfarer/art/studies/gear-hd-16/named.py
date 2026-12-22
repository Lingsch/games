from arms import *
def bend(m,i0,f):      # displace every part added since i0
    for ob,*_ in m.parts[i0:]:
        for v in ob.data.vertices: v.co=f(v.co.copy())
def disc_pommel(m,y,r,d,zone=2):
    m.lathe([(0,-d),(r*.62,-d),(r*.9,-d*.62),(r,-d*.2),(r,d*.2),(r*.9,d*.62),(r*.62,d),(0,d)],16,flat(1.0),zone=zone,M=TR(0,y,0)@RX(math.pi/2),angle=30)
def gem(m,M,r,a,b,h=.5): m.lathe([(r,0),(r*.92,r*h*.5),(r*.55,r*h),(0,r*h)],8,lambda co,n,t:lerp(srgb(a),srgb(b),sstep(-.4,.9,n.y*.7+n.x*.4)),M=M,angle=12,ao=.2)
Fz=lambda y,z,x=0:TR(x,y,z)@RX(math.copysign(math.pi/2,z))
def gildedhand():
    m=Model('gildedhand')
    blade(m,.108,.96,lambda u:.0265+.0055*math.sin(u*math.pi*1.05) if u<.8 else (.0265+.0055*math.sin(.84*math.pi))*(1-((u-.8)/.2)**1.8)+.0002,lambda u:lerp(.0090,.0062,u)*(1 if u<.82 else max(.04,1-((u-.82)/.18)**2*.95)),full=(.50,.44))
    for s in(1,-1):          # vine inlay climbing the fuller
        m.tube([V3(.0050*math.sin(u*22),lerp(.17,.50,u),s*.0062) for u in[i/26 for i in range(27)]],lambda u:.0021*(1-.6*u),5,hexc(0xb03030),angle=80,ao=.2)
        for i in range(7):plate(m,[(0,0),(.007,.004),(.012,.012),(.003,.010)],0,.0012,hexc(0xb03030),M=TR(0,.19+.042*i,s*.0052)@(Matrix.Diagonal(((-1)**i,1,s,1))),bevel=0)
    # two gilt hands hold the blade: wrist, palm, four fingers, thumb
    for s in(1,-1):
        S=Matrix.Diagonal((s,1,1,1))
        m.loft([[V3(x,y+q.x*h,q.z*d) for q in ringpts(0,1,1,10,2.6)] for x,y,h,d in((0,.090,.0150,.0170),(.024,.088,.0130,.0145),(.046,.088,.0110,.0120),(.058,.090,.0118,.0126),(.074,.095,.0170,.0145),(.092,.103,.0185,.0140),(.103,.109,.0150,.0115))],zg(.80,1.05,0,.09,0),zone=2,M=S,angle=50)
        m.loft([[V3(.052+dx,.089+q.x*r*1.0,q.z*r*1.12) for q in ringpts(0,1,1,12)] for dx,r in((-.007,.013),(-.006,.0172),(.004,.0185),(.006,.0140))],hexc(0x9c2430),M=S,angle=35)
        for k in range(4):
            z=lerp(-.0105,.0105,k/3);L=(.9,1.05,1.0,.82)[k]
            m.tube(spline([(.094,.108,z),(.108,.124,z*1.1),(.110,.124+.020*L,z*1.05),(.100,.124+.036*L,z*.95)],3),lambda u:.0052-.0013*u,7,zg(.92,1.18,.1,.16),zone=2,M=S,angle=80)
        m.tube(spline([(.074,.106,.008*s),(.076,.124,.010*s),(.067,.140,.007*s)],3),lambda u:.0056-.0015*u,7,flat(1.1),zone=2,M=S,angle=80)
        gem(m,Fz(.092,s*.0165),.0105,0x8c1622,0xff5a50)
    grip(m,-.052,.070,.0165,7,paint=srgb(0x8f2a34));band(m,.0715,.0208,.012);band(m,-.055,.0208,.012)
    m.lathe([(.013,-.062),(.021,-.066),(.029,-.078),(.031,-.090),(.026,-.103),(.013,-.112),(0,-.113)],10,zg(.8,1.12,-.11,-.065),zone=2,angle=25,bevel=.0008)
    for i in range(5):       # closed fist
        a=TAU*i/5;m.tube(spline([V3(.027*math.sin(a),-.070,.027*math.cos(a)),V3(.0345*math.sin(a),-.084,.0345*math.cos(a)),V3(.027*math.sin(a),-.101,.027*math.cos(a)),V3(.010*math.sin(a),-.112,.010*math.cos(a))],3),.0062,7,flat(1.12),zone=2,angle=80)
    return m.finish(reach=.03)
def kelloath():
    m=Model('kelloath')
    blade(m,.106,.97,lambda u:.0345-.0045*u if u<.80 else .0309*(1-((u-.80)/.20)**1.5)+.0002,lambda u:lerp(.0092,.0066,u)*(1 if u<.84 else max(.04,1-((u-.84)/.16)**2*.95)),full=(.80,.74),fw=.18,fd=.34)
    for s in(1,-1):          # the oath, cut in small strokes down the fuller
        r=random.Random(8)
        for i in range(17):
            y=.20+.030*i;k=r.randrange(4);P=[[(0,0,.017)],[(-.002,0,.017),(.0022,.003,.007)],[(0,-.002,.013),(0,.006,.0035)],[(.001,0,.017),(-.0022,-.003,.007)]][k]
            for x,dy,h in P:m.box((.0022,h,.0012),hexc(0x2d62c8),bevel=0,M=TR(x,y+dy,s*.0040)@RZ(.25*(k-1.5)*.4),ao=.1)
    guard(m,.120,.100,-.026,.0115,.0140,lobe=.0060,power=1.9,p=2.6)
    for s in(1,-1):
        for x in(-.107,.107):gem(m,TR(x,.080,s*.0135)@RX(s*math.pi/2),.0075,0xd8e4f4,0xffffff)
        plate(m,[(-.021,.088),(.021,.088),(.024,.106),(.014,.120),(0,.138),(-.014,.120),(-.024,.106)],s*.008,s*.0185,flat(.95),zone=2,bevel=.002,inset=.92)
        plate(m,[(-.013,.094),(.013,.094),(.015,.106),(0,.126),(-.015,.106)],s*.0165,s*.0200,hexc(0xf4f0e0),bevel=.001)
        [plate(m,[(0,-.0042),(.0036,0),(0,.0042),(-.0036,0)],0,.0022,hexc(0xd9a441),bevel=.0005,M=TR(x,.1075+y,s*.0195)) for x,y in((0,.0082),(0,-.0082),(.0072,0),(-.0072,0))]
    grip(m,-.055,.080,.0162,8,paint=srgb(0xe6dcc2));band(m,.083,.0210,.011,paint=hexc(0xd9a441),zone=None);band(m,.012,.0205,.009,paint=hexc(0xd9a441),zone=None);band(m,-.058,.0210,.011,paint=hexc(0xd9a441),zone=None)
    disc_pommel(m,-.089,.0300,.0150)
    for s in(1,-1):
        m.lathe([(.0215,-.001),(.0215,.0030),(.0180,.0030),(.0170,.0005)],18,hexc(0xd9a441),M=Fz(-.089,s*.0140),angle=35);gem(m,Fz(-.089,s*.0140),.0125,0x2a5cc0,0x9ccaff)
    # the oath-ribbon: tied under the guard, two tails
    for s,L in((1,.150),(-1,.120)):
        P=[]
        for i in range(12):
            u=i/11;c=V3(s*(.020+.030*u+.008*math.sin(u*6)),.078-L*u,.018+.012*math.sin(u*5+s));w=.0085*(1-.15*u);tip=(-.010 if i==11 else 0)
            P.append([c+V3(-w,tip*0,0),c+V3(0,-tip if i==11 else 0,.0012),c+V3(w,0,0),c+V3(0,-tip if i==11 else 0,-.0012)])
        m.loft(P,lambda co,nn,t:srgb(0x3f7be0)*(1 if math.sin(co.y*110)>-.3 else .85),angle=70,ao=.5)
    ball(m,.0085,hexc(0x2f62c0),M=TR(0,.078,.0205)@Matrix.Diagonal((1.3,1,.8,1)),seg=10,rows=6)
    return m.finish(reach=.03)
def stroud():
    m=Model('stroud');cx=lambda u:-.012*math.sin(u*math.pi*.5)+.092*u**2.1;i0=len(m.parts)
    # one edge (+x), thick spine (-x), clipped point
    R=[];st=[0,.04,.1,.2,.3,.4,.5,.6,.68,.75,.81,.86,.90,.94,.97,1]
    for u in st:
        y=lerp(.104,.930,u);w=.027+.013*sstep(.25,.78,u);e=w if u<.82 else w*(1-((u-.82)/.18)**1.7);b=w*.85 if u<.76 else w*.85*(1-.95*((u-.76)/.24)**.9)-.0*u
        T=.0078*(1-.25*u)*(1 if u<.86 else max(.05,1-((u-.86)/.14)**1.6*.95));f=sstep(.70,.62,u)*sstep(0,.06,u);c=cx(u)
        P=[(e,.0004),(e*.42,T),(e*.05,T*1.02),(-b*.05-.001,lerp(T,T*.4,f)),(-b*.55,lerp(T,T*.4,f)),(-b*.68,T*1.02),(-b,T*.82)]
        R.append([V3(c+x,y,z) for x,z in P]+[V3(c+x,y,-z) for x,z in P[::-1]])
    m.loft(R,lambda co,nn,t:1 if t<0 else {0:1.26,1:.98,2:.80,3:.70,4:.78,5:.95,6:.90}.get(t if t<7 else 13-t if t<13 else 1,1.1)*lerp(.9,1.05,sstep(.1,.5,co.y)),zone=0,angle=9)
    G=lambda b=1:hexc(0xd9a441,b)
    # shell guard of blue enamel, scalloped, brass-edged; knuckle bow
    for s in(1,-1):
        R=[]
        for i in range(6):
            u=i/5;R.append([V3(.008+(.020+.050*u)*math.cos(a)*(1+.05*u*math.cos(a*9)),.096-.036*u**1.6+.0*a,s*(.006+(.008+.040*u)*max(0,math.sin(a))*(1+.05*u*math.cos(a*9)))) for a in[math.pi*j/18 for j in range(19)]])
        m.loft([[p+V3(0,.0,0) for p in r]+[p-V3(0,.0035,0) for p in r[::-1]] for r in R],lambda co,nn,t:1.35 if (t%36) in(2,3,8,9,14,15) else 1.0,zone=2,angle=50)
        m.tube(R[-1],.0036,6,G(1.08),angle=80)
    m.tube(spline([(.052,.074,0),(.078,.050,0),(.084,.005,0),(.070,-.045,0),(.036,-.082,0),(.004,-.090,0)],4),lambda u:.0062-.0018*math.sin(u*math.pi),8,G(),squash=1.6,angle=70)
    m.tube(spline([(-.020,.093,0),(-.046,.092,0),(-.066,.104,0),(-.070,.120,0),(-.058,.124,0)],4),lambda u:.0082-.0035*u,8,G(),angle=70);ball(m,.0078,G(1.15),M=TR(-.056,.123,0))
    band(m,.094,.0265,.012,zone=None,paint=G());grip(m,-.060,.084,.0162,8,paint=srgb(0x243447));
    for y in(-.064,):band(m,y,.0205,.011,zone=None,paint=G())
    m.lathe([(.013,-.070),(.022,-.076),(.028,-.088),(.025,-.100),(.013,-.109),(0,-.111)],12,G(1.02),angle=45)
    for s in(1,-1):          # fouled anchor on the blade root
        M=TR(-.004,.150,s*.0040)@(Matrix() if s>0 else RY(math.pi));m.box((.0040,.040,.003),G(),bevel=.0006,M=M);m.box((.020,.0036,.003),G(),bevel=.0006,M=M@TR(0,.012,0))
        m.tube([M@V3(.0145*math.sin(a),-.008-.0125*math.cos(a),0) for a in[lerp(-1.35,1.35,i/10) for i in range(11)]],.0022,6,G(),angle=80);m.lathe([(.0048+.0014*math.cos(q),.0014*math.sin(q)) for q in[TAU*i/6 for i in range(7)]],12,G(),M=M@TR(0,.024,0)@RX(math.pi/2),angle=80)
    return m.finish(reach=.035)
def stariron():
    m=Model('stariron');r=random.Random(12);R=[];n=13
    for i in range(n+1):     # long knapped facets of sky-metal; never quite straight
        u=i/n;y=lerp(.095,.975,u);w=(.030+.0060*((i*5)%3-1))*(1 if u<.74 else (1-((u-.74)/.26)**1.6))+.0003;w2=(.030-.0055*((i*4)%3-1))*(1 if u<.74 else (1-((u-.74)/.26)**1.6))+.0003
        T=.0115*(1 if u<.8 else max(.05,1-((u-.8)/.2)**1.7));o=.0045*((i*3)%4-1.5)*(1-u)
        R.append([V3(w,y+.006*(i%2),.0004),V3(o+.011*(w/.03),y-.010*(i%2),T),V3(o-.010*(w2/.03),y+.010*(i%2),T),V3(-w2,y-.004*(i%2),.0004),V3(-w2,y-.004*(i%2),-.0004),V3(o-.010*(w2/.03),y+.010*(i%2),-T),V3(o+.011*(w/.03),y-.010*(i%2),-T),V3(w,y+.006*(i%2),-.0004)])
    def f(co,nn,t):
        k=t//1000;j=t%1000;h=((k*37+j*11)%7)/7
        return (.62+.62*h)*(1.12 if j in(0,2,4,6) else .88)
    m.loft(R,f,zone=0,angle=3,ringtag=True)
    for s in(1,-1):          # stars showing through the dark core
        P=[(-.0050,.15),(.0045,.20),(-.002,.29),(.0055,.37),(.0,.46),(-.0045,.56),(.003,.66)]
        for (x,y),q in zip(P,(.008,.0055,.009,.006,.0085,.006,.007)):
            for a in(0,math.pi/2):m.loft([[V3(-q*(1.5 if a else 1),0,0),V3(0,q*.2,0),V3(q*(1.5 if a else 1),0,0),V3(0,-q*.2,0)],[V3(-q*(1.5 if a else 1),0,.0012),V3(0,q*.2,.0012),V3(q*(1.5 if a else 1),0,.0012),V3(0,-q*.2,.0012)]],hexc(0xffffff),M=TR(x,y,s*.0118)@RZ(a),ao=0,angle=20)
    # guard: a fallen star, eight-pointed, about a ring of night
    for k,(L,w) in enumerate(((.098,.0145),(.034,.010),(.052,.012),(.034,.010),(.098,.0145),(.034,.010),(.026,.012),(.034,.010))):
        a=TAU*k/8;M=TR(0,.092,0)@RZ(a);C=[V3(.010,-w,0),V3(.012,0,.0145),V3(.010,w,0),V3(.012,0,-.0145)];m.loft([C,[V3(L*.45,-w*.62,0),V3(L*.45,0,.0100),V3(L*.45,w*.62,0),V3(L*.45,0,-.0100)],[V3(L,-.0003,0),V3(L,0,.0003),V3(L,.0003,0),V3(L,0,-.0003)]],lambda co,nn,t:(1.75 if t in(1,2) else 1.15),zone=2,M=M,angle=5)
    for s in(1,-1):m.lathe([(.0205,0),(.0205,.0045),(.0165,.0060),(.0150,.0035)],16,hexc(0xb9c6d8),M=Fz(.092,s*.0100),angle=30);gem(m,Fz(.092,s*.0110),.0145,0x2aa6c4,0xd8ffff,.7)
    grip(m,-.055,.066,.0162,7,paint=srgb(0x3a4a66));band(m,.068,.0205,.010,zone=None,paint=hexc(0xb9c6d8));band(m,-.058,.0205,.010,zone=None,paint=hexc(0xb9c6d8))
    m.lathe([(.013,-.064),(.026,-.080),(.026,-.090),(.013,-.108),(0,-.112)],6,lambda co,nn,t:.75+.6*((t*5)%6)/6,zone=0,angle=5)
    return m.finish(reach=.03)
def cinderblade():
    m=Model('cinderblade');gl,gh,hot,core=srgb(0x17161d),srgb(0x4a4658),srgb(0xff7a1e),srgb(0xffd77a);R=[];n=17
    for i in range(n+1):     # flaked black glass; a jagged edge each side
        u=i/n;y=lerp(.100,.965,u);sh=(1 if u<.70 else 1-((u-.70)/.30)**1.7);w=(.0325+.0055*(1 if i%2 else -1)*(1-.5*u))*sh+.0003;w2=(.0325+.0055*(-1 if i%2 else 1)*(1-.5*u))*sh+.0003;T=.0120*(1 if u<.8 else max(.05,1-((u-.8)/.2)**1.7));d=.008*(1 if i%2 else -1)
        L=[(w,.0004,0),(w*.55,T*.72,d),(.0062,T,0),(-.0062,T,0),(-w2*.55,T*.72,-d),(-w2,.0004,0)];R.append([V3(x,y+q,z) for x,z,q in L]+[V3(x,y+q,-z) for x,z,q in L[::-1]])
    def f(co,nn,t):
        k=t//1000;j=t%1000;h=((k*29+j*13)%8)/8
        if j in(0,4,6,10,5,11):return lerp(srgb(0xb8340c),hot,sstep(.6,.1,co.y))*(.75+.5*h) if j in(5,11) or j in(0,4,6,10) and h>.8 else lerp(gl,gh,.25+.75*h)
        return lerp(gl,gh,h*.8)
    m.loft(R,f,angle=3,ringtag=True,ao=.4)
    for s in(1,-1):          # the vein
        r=random.Random(5);P=[];y=.108;i=0
        while y<.90:P.append(V3(.0068*(1 if i%2 else -1)*(1-.6*y),y,s*(.0122 if y<.74 else .0122*(1-((y-.74)/.24)**1.7*.9))));y+=.026+.02*r.random();i+=1
        m.tube(P,lambda u:.0046*(1-.75*u),4,lambda co,nn,t:lerp(core,hot,sstep(.1,.75,co.y)),squash=.6,angle=20,ao=0)
        for q in range(1,len(P)-3,2):m.tube([P[q],P[q]+V3(math.copysign(.011,P[q].x),.012,-s*.0012),P[q]+V3(math.copysign(.019,P[q].x),.032,-s*.0042)],lambda u:.0024*(1-.8*u),4,hexc(0xff8a2a),angle=20,ao=0)
    ho=lambda co,nn,t:srgb(0x3a3742)*(.8+.55*sstep(-.3,.9,nn.y))
    for s in(1,-1):          # guard of two basalt horns, cracked and lit
        P=[]
        for i in range(9):
            u=i/8;x=s*(.006+.112*u);y=.090-.010*math.sin(u*math.pi)+.046*u**3;q=(.0205-.0165*u)*(1+.10*(i%2));P.append([V3(x,y+v.x*q,v.z*q*.95) for v in ringpts(0,1,1,6,2)])
        m.loft(P,ho,angle=10)
        for z in(1,-1):m.tube([(s*.020,.092,z*.0185),(s*.038,.084,z*.0165),(s*.055,.088,z*.0140),(s*.074,.086,z*.0118)],lambda u:.0030*(1-.7*u),4,hexc(0xff8a2a),angle=20,ao=0)
    for z in(1,-1):gem(m,Fz(.093,z*.0190),.0125,0xe0480e,0xffe08a,.8)
    grip(m,-.055,.068,.0165,7,paint=srgb(0x5a2a20));band(m,.070,.0212,.012,zone=None,paint=ho,seg=8);band(m,-.058,.0212,.012,zone=None,paint=ho,seg=8)
    m.lathe([(.013,-.064),(.029,-.079),(.031,-.090),(.019,-.108),(0,-.116)],6,ho,angle=10);gem(m,Fz(-.086,.0262),.0095,0xe0480e,0xffe08a,.6);gem(m,Fz(-.086,-.0262),.0095,0xe0480e,0xffe08a,.6)
    return m.finish(reach=.03)
def pipsword():
    m=Model('pipsword');wd=lambda co,n,t:lerp(.72,1.16,.5+.5*math.sin(co.x*330+2.5*math.sin(co.y*9)+3*noise(co,9)))
    O=[(-.031,-.02),(.031,-.02),(.032,.18),(.0325,.300),(.0245,.312),(.0275,.322),(.0235,.334),(.0325,.346),(.0315,.500),(.0230,.512),(.0265,.524),(.0300,.532),(.029,.620),(.018,.700),(.002,.742),(-.014,.716),(-.029,.640),(-.0305,.450),(-.0225,.440),(-.0265,.428),(-.0220,.416),(-.0315,.404),(-.032,.200)]
    m.loft([[V3(x,y+.105,z) for x,y in O] for z in(-.0095,.0095)],wd,zone=0,bevel=.0035,segs=2,angle=40)
    for s in(1,-1):          # a crayon star and a proud stripe
        m.tube([V3((.018 if k%2==0 else .008)*math.sin(TAU*k/10),.235+(.018 if k%2==0 else .008)*math.cos(TAU*k/10),s*.0100) for k in range(11)],.0021,5,hexc(0xf0c040),angle=60,ao=0)
        m.tube([V3(.006*math.sin(u*9),lerp(.29,.52,u),s*.0100) for u in[i/12 for i in range(13)]],.0021,5,hexc(0x3a7ac8),angle=70,ao=0)
    m.box((.205,.034,.030),wd,zone=1,bevel=.006,segs=2,M=TR(0,.094,0)@RZ(.045),angle=40)
    for s in(1,-1):
        m.tube([V3(s*x_,y,z) for x_,y,z in((-.026,.074,.017),(0,.095,.0195),(.026,.116,.017))],.0042,6,hexc(0xd8c08a),angle=70);m.tube([V3(s*x_,y,-z) for x_,y,z in((-.026,.074,.017),(0,.095,.0195),(.026,.116,.017))],.0042,6,hexc(0xd8c08a),angle=70)
        for z in(1,-1):m.tube([V3(s*.026,.074,z*.017),V3(s*.029,.074,0),V3(s*.026,.074,-z*.017)],.0042,6,hexc(0xd8c08a),angle=70)
        stud(m,Fz(.092,.0150,s*.070),.0058,zone=None,paint=hexc(0x8a9098));stud(m,Fz(.092,-.0150,s*.070),.0058,zone=None,paint=hexc(0x8a9098))
    m.loft([[V3(q.x*.0165,y,q.z*.0125) for q in ringpts(0,1,1,12,3)] for y in(-.095,-.05,0,.05,.085)],wd,zone=0,angle=45)
    grip(m,-.048,.052,.0175,8,paint=srgb(0xd8c08a),sw=.0006,deep=.0034,sub=4)
    ball(m,.0215,wd,zone=1,M=TR(0,-.102,0),seg=12,rows=7)
    return m.finish(reach=.03)
def magsknife():
    m=Model('magsknife')
    R=[]
    for u in(0,.05,.12,.25,.4,.55,.68,.78,.86,.92,.97,1):
        y=lerp(.082,.470,u);e=.034 if u>.06 else .020;e=e*(1 if u<.55 else 1-((u-.55)/.45)**2.0*.98);b=.013-.004*u-(.010*sstep(.7,1,u));T=.0062*(1-.45*u)
        R.append([V3(e,y,.0003),V3(e*.45,y,T*.75),V3(-b,y,T),V3(-b,y,-T),V3(e*.45,y,-T*.75),V3(e,y,-.0003)])
    m.loft(R,lambda co,nn,t:{0:1.24,4:1.24,1:.93,3:.93,2:.72,5:1.3}.get(t,1)*(1+.08*noise(co,40)),zone=0,angle=9)
    for s in(1,-1):          # maker's mark, an M, and years of whetstone
        m.tube([V3(-.004+x,.135+y,s*.0052) for x,y in((-.006,-.008),(-.006,.008),(0,0),(.006,.008),(.006,-.008))],.0013,4,flat(.5),zone=0,ao=0)
    m.loft([[V3(q.x*a+c,y,q.z*b) for q in ringpts(0,1,1,12,2.6)] for y,a,b,c in((.060,.0190,.0150,0),(.066,.0215,.0170,0),(.080,.0225,.0165,.001),(.088,.0200,.0130,.002))],zg(.85,1.12,.06,.085),zone=2,angle=35)
    H=[(.062,.0165,.0130,0),(.040,.0160,.0135,.001),(.012,.0185,.0150,.002),(-.022,.0195,.0150,.001),(-.050,.0170,.0140,-.002),(-.072,.0190,.0145,-.005),(-.090,.0230,.0150,-.009),(-.100,.0190,.0125,-.010)]
    m.loft([[V3(q.x*a+c,y,q.z*b) for q in ringpts(0,1,1,14,2.6)] for y,a,b,c in H][::-1],lambda co,nn,t:srgb(0x6a4028)*(.72+.6*(.5+.5*math.sin(co.x*420+co.y*16+3*noise(co,14)))),angle=60)
    for y,c in((.036,.001),(-.006,.002),(-.048,-.002)):
        for s in(1,-1):m.lathe([(.0070,-.001),(.0070,.0016),(.0050,.0022),(.0044,.0012),(.0030,.0026),(0,.0030)],10,flat(1.15),zone=2,M=Fz(y,s*.0138,c),angle=40)
    m.lathe([(.0075+.0022*math.cos(q),.0022*math.sin(q)) for q in[TAU*i/6 for i in range(7)]],12,flat(1.0),zone=2,M=TR(-.010,-.105,0)@RX(math.pi/2),angle=80)
    m.tube(spline([(-.010,-.110,0),(.004,-.128,.004),(-.004,-.150,.002),(-.018,-.136,-.002),(-.010,-.110,0)],4),.0024,5,hexc(0xb4382f),angle=70)
    return m.finish(reach=.03)
def greyfang():
    m=Model('greyfang');R=[];iv,dk=srgb(0xf6efda),srgb(0xb59a70)
    for i in range(17):      # one great tooth, curved, fluted, yellowed at the root
        u=i/16;y=lerp(.070,.450,u)-.030*u**3;x=-.018*math.sin(u*1.5)+.085*u**2.2;r=.0310*(1-u**1.5)**.72*(.86+.14*math.sin(min(1,u*3.2)*math.pi*.5))+.0004;R.append([V3(x+r*math.cos(a)*(1+.035*math.cos(a*7)),y-.18*r*math.cos(a)*u,r*.66*math.sin(a)*(1+.035*math.cos(a*7))) for a in[TAU*j/14 for j in range(14)]])
    m.loft(R,lambda co,nn,t:lerp(lerp(dk,iv,sstep(.09,.20,co.y)),srgb(0xffffff),.7*sstep(.33,.44,co.y))*(1 if t%2 else .92),angle=50)
    fur=[srgb(0x5c6068),srgb(0x9aa0a8),srgb(0xd4d8dc)];r=random.Random(3)
    for ring,(y,n,L) in enumerate(((.082,13,.050),(.074,13,.060),(.066,11,.050))):    # a ruff of the old wolf's mane
        for k in range(n):
            a=TAU*k/n+ring*.24+r.uniform(-.1,.1);d=V3(math.sin(a),0,math.cos(a)*.8);l=L*r.uniform(.8,1.15);R=[];side=V3(d.z,0,-d.x).normalized()
            for i in range(5):
                u=i/4;c=d*(.020+.022*math.sin(u*2.0))+V3(0,y+.014*math.sin(u*2.4)-l*u*.8,0);w=.0085*(1-u)**.7+.0004;R.append([c-side*w,c+d*w*.55,c+side*w,c-d*w*.35])
            C=fur[(k+ring)%3];m.loft(R,lambda co,nn,t,C=C,y=y,l=l:C*lerp(1.1,.72,sstep(y,y-l*.8,co.y)),angle=50,ao=.6)
    H=[(.066,.0165),(.050,.0150),(.030,.0142),(.0,.0140),(-.030,.0146),(-.052,.0165),(-.066,.0215),(-.080,.0245),(-.092,.0190),(-.098,.0085)]
    m.loft([[V3(r*math.cos(a)*(1+(.22*math.cos(2*a) if y<-.06 else 0)),y,r*.88*math.sin(a)) for a in[TAU*j/14 for j in range(14)]] for y,r in H][::-1],lambda co,nn,t:lerp(srgb(0xc2b08a),srgb(0xf0e6cc),.5+.5*noise(co,40)),angle=60)
    grip(m,-.040,.034,.0150,9,sw=.0008,deep=.0022,sub=4,paint=srgb(0x5a5a62))
    m.tube(spline([(.012,-.044,.010),(.026,-.062,.016),(.024,-.092,.014)],4),.0020,5,hexc(0x4a3a30));ball(m,.0065,hexc(0xb4382f),M=TR(.024,-.096,.014),seg=10,rows=6)
    m.loft([[V3(.024+w*q.x,y,.014+w*.6*q.z) for q in ringpts(0,1,1,6)] for y,w in((-.101,.0045),(-.112,.0060),(-.128,.0035),(-.142,.0004))],hexc(0xf4ecd6),angle=60)
    return m.finish(reach=.03)
def reckoning():
    m=Model('reckoning');shaft(m,-.125,.700,lambda v:.0225+.0040*math.cos(v*5.5),wob=.002,n=14,seg=10)
    E=[(.625,.800,.130),(.622,.792,.196),(.602,.735,.250),(.580,.655,.274),(.555,.565,.270),(.530,.470,.244),(.505,.385,.196),(.490,.330,.130)]
    # long since sharpened past the old line: a deep hollow grind
    axehead(m,E,back=.012,thick=.0260)
    m.box((.070,.165,.066),zg(.66,.92,.48,.66),zone=0,bevel=.011,segs=2,M=TR(-.004,.560,0),angle=30)
    P=[[V3(-x,.572-.040*u+h*q.x,d*q.z) for q in ringpts(0,1,1,6,3)] for u,x,h,d in((0,.030,.036,.024),(.25,.070,.028,.018),(.6,.120,.017,.011),(1,.176,.0012,.0012))]
    m.loft(P,lambda co,nn,t:.80+.40*sstep(-.10,-.17,co.x),zone=0,angle=25)               # pick spike
    for s in(1,-1):
        for y in(.500,.560,.620):stud(m,Fz(y,s*.0325,-.004),.0082,zone=2,paint=flat(1.1))
        for i in range(9):       # his tally, in fives
            if i%5==4:m.tube([V3(.052+.011*(i-4),.545,s*.0215),V3(.052+.011*(i-.6)-.004,.600,s*.0195)],.0022,4,flat(1.1),zone=2,ao=0)
            else:
                x=.052+.0115*(i-(i>4));m.tube([V3(x,.548,s*(.0225-.03*(x-.05)*.9)),V3(x+.002,.594,s*(.0222-.03*(x-.05)*.9))],.0021,4,flat(1.1),zone=2,ao=0)
    for y in(.458,.440,.665):band(m,y,.0265,.014,seg=14)
    m.box((.030,.030,.012),flat(.95),zone=0,bevel=.003,M=TR(0,.706,0))
    for i in range(6):m.box((.020,.0045,.010),flat(.45),zone=1,bevel=0,M=TR(0,.395-.020*i,.0215),ao=0)      # and more on the haft
    grip(m,-.085,.085,.0215,8,sw=.0015,deep=.0028,sub=4);grip(m,.170,.270,.0225,5,sw=.001,deep=.0028,sub=4)
    for y in(.092,-.092,.163,.277):band(m,y,.0245,.010,seg=14)
    m.lathe([(.021,-.100),(.031,-.110),(.033,-.124),(.026,-.138),(0,-.142)],8,flat(.8),zone=0,bevel=.0015,angle=30)
    # his brass lamp-check on a chain
    for i in range(4):m.lathe([(.0052+.0013*math.cos(q),.0013*math.sin(q)) for q in[TAU*k/5 for k in range(6)]],8,flat(.9),zone=2,M=TR(.030,.452-.0095*i,.012)@RY(i*math.pi/2)@RX(math.pi/2),angle=80)
    m.lathe([(0,-.0022),(.0145,-.0022),(.0155,0),(.0145,.0022),(.0110,.0010),(0,.0010)],16,flat(1.12),zone=2,M=TR(.030,.402,.012)@RX(math.pi/2),angle=35)
    return m.finish(reach=.04)
def merrow():
    m=Model('merrow');mast=lambda co,n,t:lerp(srgb(0x4d5b57),srgb(0x94a394),.5+.5*math.sin(co.x*700+co.y*7+3*noise(co,6)))
    shaft(m,-.52,1.12,lambda v:.0190+.002*math.sin(v*17),zone=None,paint=mast,wob=.0022,n=20,seg=9)
    cA,cB=srgb(0xd8503f),srgb(0xffa184);coral=lambda co,n,t:lerp(cA,cB,sstep(1.05,1.45,co.y)*.7+.3*(.5+.5*noise(co,60)))
    m.lathe([(.020,1.060),(.029,1.072),(.031,1.100),(.027,1.130),(.036,1.155),(.040,1.175),(.028,1.200),(.010,1.215)],12,coral,angle=60)
    for s in(-1,0,1):        # three tines: pearl-shell blades on coral
        P=[(s*.020,1.165,0),(s*.075,1.180,0),(s*.092,1.225,0),(s*.082,1.290,0)] if s else [(0,1.18,0),(0,1.24,0),(0,1.31,0)]
        m.tube(spline(P,5),lambda u:.0150-.0050*u,8,coral,angle=70)
        x,y=(s*.082,1.275) if s else (0,1.295);tl=RZ(.10*s);L=.190 if s else .235;R=[]
        for i in range(9):
            u=i/8;w=(.012+.0125*math.sin(math.pi*min(1,u/.36)*.5))*(1 if u<.36 else 1-((u-.36)/.64)**1.5)+.0002;T=.0085*(1-u**2)+.0002;R.append([V3(w,L*u,0),V3(0,L*u,T),V3(-w,L*u,0),V3(0,L*u,-T)])
        m.loft(R,lambda co,nn,t:(1.18 if t in(0,2) else .92)*lerp(.85,1.1,sstep(1.28,1.45,co.y)),zone=0,M=TR(x,y,0)@tl,angle=8)
        for q in(1,-1):m.loft([[V3(q*(.010+a),b+c_*.0+.001,0),V3(q*(.010+a),b-.004,.0035),V3(q*(.010+a),b-.010,0),V3(q*(.010+a),b-.004,-.0035)] for a,b,c_ in((0,.046,0),(.013,.036,0))]+[[V3(q*.030,.018,0)]*4],lambda co,nn,t:1.1,zone=0,M=TR(x,y,0)@tl,angle=20) if s==0 or q==s else None
    for a,y,l in((.6,1.13,.05),(2.4,1.11,.042),(4.2,1.14,.046),(5.4,1.09,.035)):    # branchlets
        d=V3(math.sin(a),0,math.cos(a));b=V3(0,y,0)+d*.022;m.tube(spline([b,b+d*l*.5+V3(0,l*.2,0),b+d*l*.7+V3(0,l*.8,0)],3),lambda u:.0075-.0035*u,6,coral,angle=70);m.tube([b+d*l*.45+V3(0,l*.18,0),b+d*l*1.0+V3(0,l*.35,0)],lambda u:.0055-.0025*u,6,coral,angle=70)
    pearl=lambda co,n,t:lerp(srgb(0xcfc4d8),srgb(0xffffff),sstep(-.5,.7,n.y+n.z*.4))
    for s in(1,-1):ball(m,.0170,pearl,M=TR(0,1.168,s*.034),ao=.3)
    for x,y,z,r in((.034,1.150,.012,.0085),(-.033,1.146,.014,.0095),(.026,1.142,-.022,.008),(-.028,1.152,-.020,.0075)):ball(m,r,pearl,M=TR(x,y,z),seg=10,rows=6,ao=.3)
    rp=srgb(0xc9b07a);grip(m,-.120,.150,.0185,14,sw=0,deep=.0036,sub=4,seg=12,paint=rp);grip(m,.96,1.055,.0190,6,sw=0,deep=.0040,sub=4,seg=12,paint=rp)
    r=random.Random(9)
    for i in range(13):      # barnacles where the mast lay
        a=r.random()*TAU;y=r.uniform(.42,.86);q=r.uniform(.0055,.0095);d=V3(math.sin(a),0,math.cos(a));Q=V3(0,1,0).rotation_difference(d).to_matrix().to_4x4();m.lathe([(q,0),(q*.62,q*.9),(q*.42,q*.95),(q*.30,q*.4),(0,q*.35)],7,lambda co,nn,t:srgb(0xe6e2d2)*(1 if t%2 else .82),M=TR(*(d*.0175+V3(0,y,0)))@Q,angle=25)
    for a,l in((.4,.16),(2.9,.12)):            # weed
        P=[]
        for i in range(9):u=i/8;d=V3(math.sin(a+.5*u),0,math.cos(a+.5*u));w=.0065*math.sin(math.pi*min(.97,.25+u*.75));c=d*(.024+.010*math.sin(u*7))+V3(0,.985-l*u,0);sd=V3(d.z,0,-d.x);P.append([c-sd*w,c+d*.0012,c+sd*w,c-d*.0012])
        m.loft(P,grad(0x2f6b4a,0x7fc07a,.82,.98),angle=60,ao=.5)
    m.lathe([(.019,-.50),(.023,-.505),(.023,-.525),(.015,-.540),(0,-.570)],9,coral,angle=50)
    return m.finish(reach=.05)
def moonspear():
    m=Model('moonspear');pa,pb=srgb(0xa99c82),srgb(0xf4ecd6);wd=lambda co,n,t:lerp(pa,pb,.55+.45*math.sin(co.x*500+co.y*13+2.5*noise(co,9)))
    ax=lambda y,k:V3(.0092*math.cos(y*11+k*TAU/3),y,.0092*math.sin(y*11+k*TAU/3))
    for k in range(3):       # three roots grown as one
        n=34;m.tube([ax(lerp(-.52,1.13,i/n),k)*1 for i in range(n+1)],lambda u:.0128-.0030*abs(u*2-1)**3,7,wd,angle=75)
    for k,(y,a) in enumerate(((.62,.5),(.80,3.3),(.97,1.8))):       # living sprigs
        d=V3(math.sin(a),0,math.cos(a));b=V3(0,y,0)+d*.018;m.tube(spline([b,b+d*.014+V3(0,.018,0),b+d*.018+V3(0,.042,0)],3),lambda u:.0040-.0022*u,5,wd)
        for q in(-1,1):
            M=TR(*(b+d*.017+V3(0,.034,0)))@RY(a+q*.7)@RX(.7);m.loft([[V3(-w,l,0),V3(0,l,.002),V3(w,l,0),V3(0,l,-.0012)] for l,w in((0,.001),(.010,.0070),(.022,.0078),(.034,.0042),(.042,.0003))],grad(0x5c9a58,0xb9e09a,.6,1.05),M=M,angle=40,ao=.5)
    # crescent, horns up, and the leaf of moon-silver between them
    R=[];cy=1.262
    for i in range(25):
        a=lerp(-2.25,2.25,i/24);u=abs(a)/2.25;ro=.108;t=.034*(1-u**1.9)+.0006;c=V3(math.sin(a),-math.cos(a),0);T=.0105*(1-u**2.2)+.0004;C=V3(0,cy,0);R.append([C+c*ro,C+c*(ro-t*.42)+V3(0,0,T),C+c*(ro-t)+V3(0,.0,0),C+c*(ro-t*.42)-V3(0,0,T)])
    m.loft(R,lambda co,nn,t:1.24 if t in(0,3) else .84,zone=0,angle=14)
    blade(m,1.170,1.500,lambda u:.010+.0245*math.sin(math.pi*min(1,u/.40)*.5) if u<.40 else .0345*(1-((u-.40)/.60)**1.5)+.0002,lambda u:lerp(.0115,.0080,u)*(1 if u<.7 else max(.04,1-((u-.7)/.3)**2*.95)),full=None,st=[0,.08,.16,.26,.36,.46,.58,.70,.82,.9,.96,1])
    for s in(1,-1):
        gem(m,Fz(1.165,s*.0175),.0150,0x8fa6e8,0xffffff,.8);m.lathe([(.0205,-.003),(.0205,.0030),(.0165,.0045),(.0150,.0020)],16,flat(1.3),zone=2,M=Fz(1.165,s*.0165),angle=35)
        for a in(-1.35,-.9,.9,1.35):ball(m,.0048,hexc(0xffffff),M=TR(.094*math.sin(a),cy-.094*math.cos(a),s*.0080),seg=8,rows=5,ao=0)
        # silver roots holding the head
    for k in range(4):
        a=TAU*k/4+.78;m.tube(spline([V3(.0215*math.sin(a),1.055,.0215*math.cos(a)),V3(.0235*math.sin(a+.4),1.095,.0235*math.cos(a+.4)),V3(.024*math.sin(a+.7),1.135,.020*math.cos(a+.7)),V3(.012*math.sin(a+.9),1.168,.013*math.cos(a+.9))],3),lambda u:.0062-.0022*u,6,flat(.95),zone=0,angle=70)
    for y in(1.050,.155,-.125):band(m,y,.0245,.011,seg=14,paint=flat(1.4))
    grip(m,-.118,.148,.0212,11,sw=0,deep=.0024,sub=4,seg=12,paint=srgb(0x5a6a9a))
    m.lathe([(.020,-.495),(.0255,-.503),(.0255,-.520),(.014,-.545),(0,-.580)],8,flat(1.0),zone=0,angle=30)
    return m.finish(reach=.05)
def bonemaul():
    m=Model('bonemaul');b0,b1=srgb(0xb39f78),srgb(0xf6eed6);bn=lambda co,n,t:lerp(b0,b1,.72+.5*noise(co,24))
    def bone(P,r,seg=12): m.lathe(P,seg,bn,angle=70)
    m.loft([[V3(r*math.cos(a)*(1+k*math.cos(2*a)),y,r*.92*math.sin(a)) for a in[TAU*j/12 for j in range(12)]] for y,r,k in((-.128,.010,.2),(-.120,.026,.30),(-.104,.030,.32),(-.088,.022,.18),(-.060,.0175,0),(.05,.0165,0),(.20,.0175,0),(.34,.0200,0),(.42,.0245,.1),(.46,.030,.2))],bn,angle=70)
    # head: a drum of fused bone, iron coin-dies let into both faces
    for s in(1,-1):
        R=[[V3(s*x,.530+rr*math.cos(a)*(1+.035*math.cos(a*8)),rr*math.sin(a)*(1+.035*math.cos(a*8))) for a in[TAU*j/24 for j in range(24)]] for x,rr in((0,.062),(.030,.060),(.048,.066),(.062,.080),(.092,.086),(.108,.080),(.112,.066))];m.loft(R,bn,angle=55)
        m.lathe([(.064,0),(.064,.007),(.057,.011),(.053,.008),(0,.008)],24,hexc(0x4a4650),M=TR(s*.111,.530,0)@RZ(-s*math.pi/2),angle=30)
        # the die: a skull, struck in reverse
        M=TR(s*.1195,.530,0)@RY(s*math.pi/2);ball(m,.030,hexc(0x8b8694),M=M@TR(0,.008,0)@Matrix.Diagonal((1,1,.22,1)),seg=14,rows=8,ao=.4);m.box((.032,.022,.009),hexc(0x8b8694),bevel=.003,M=M@TR(0,-.020,.0))
        for q in(1,-1):ball(m,.0082,hexc(0x1e1a24),M=M@TR(q*.0115,.006,.0050)@Matrix.Diagonal((1,1.15,.35,1)),seg=9,rows=5,ao=0)
        m.box((.005,.009,.003),hexc(0x1e1a24),bevel=.001,M=M@TR(0,-.008,.0060),ao=0)
        for q in(-.009,-.003,.003,.009):m.box((.0018,.013,.003),hexc(0x1e1a24),bevel=0,M=M@TR(q,-.024,.0040),ao=0)
        for x in(.030,):m.loft([[V3(s*(x+d),.530+rr*math.cos(a),rr*math.sin(a)) for a in[TAU*j/20 for j in range(20)]] for d,rr in((-.007,.060),(-.005,.0665),(.005,.0665),(.007,.060))],flat(1.05),zone=2,angle=35)
    for k in range(8):       # ribs clasped over the drum
        a=TAU*k/8+.2;c,s=math.cos(a),math.sin(a);m.tube([V3(x,.530+r_*c,r_*s) for x,r_ in((-.026,.062),(-.012,.072),(.012,.072),(.026,.062))],lambda u:.0075,6,bn,angle=70)
    m.tube(spline([(0,.590,0),(.006,.622,0),(-.004,.650,.004)],4),lambda u:.020-.016*u,8,bn,angle=70)
    vi=srgb(0x7a6a8a);grip(m,-.070,.085,.0180,8,sw=.0005,deep=.0028,sub=4,paint=vi*.9);grip(m,.395,.450,.0245,4,sw=0,deep=.0036,sub=4,paint=vi*.9)
    for x,L in((.026,.070),(-.024,.055)):     # knuckle-bones on cords
        m.tube(spline([(x,.400,.012),(x*1.35,.385-L*.4,.020),(x*1.25,.400-L,.018)],3),.0020,5,hexc(0x4a3a58));m.lathe([(0,-.013),(.0065,-.011),(.0042,0),(.0065,.011),(0,.013)],8,bn,M=TR(x*1.25,.392-L,.018),angle=70)
    return m.finish(reach=.05)
def corwinstick():
    m=Model('corwinstick');wd=lambda co,n,t:lerp(srgb(0x3b2519),srgb(0x8c6038),.5+.5*math.sin(co.x*520+co.y*11+4*noise(co,8)));R=[]
    ax=lambda y:V3(.010*math.sin(y*4.3)+.004*math.sin(y*13),y,.007*math.cos(y*5.1))
    P=[ax(lerp(-.42,1.12,i/26)) for i in range(27)];e=P[-1];P+=[e+V3(*q) for q in((-.006,.050,0),(-.004,.100,0),(.014,.145,0),(.050,.172,0),(.090,.168,0),(.116,.138,0),(.116,.100,0),(.094,.078,0))]
    m.tube(P,lambda u:.0185+.0045*u+.0022*math.sin(u*39)-(.0105*max(0,(u-.86)/.14)),9,wd,angle=75)
    for y,a in((.33,.4),(.56,2.6),(.78,4.4),(.98,1.2)):      # cut knots
        c=ax(y);d=V3(math.sin(a),.25,math.cos(a)).normalized();Q=V3(0,1,0).rotation_difference(d).to_matrix().to_4x4();m.lathe([(.0135,0),(.0125,.016),(.0095,.0205),(0,.0205)],8,lambda co,nn,t:wd(co,nn,t) if t%1000<99 and nn.dot(d)<.8 else srgb(0xd0a46c),M=TR(*(c+d*.010))@Q,angle=40)
    # the ember lamp hung in the crook
    o=e+V3(.056,.052,0);G=hexc(0xd9a441);m.tube([e+V3(.056,.158,0),e+V3(.056,.108,0)],.0022,5,G)
    m.lathe([(.0045,.056),(.012,.050),(.028,.038),(.031,.032),(.027,.030)],8,G,M=TR(*o),angle=30);m.lathe([(0,-.044),(.012,-.042),(.027,-.034),(.029,-.028),(.025,-.026)],8,G,M=TR(*o),angle=30)
    for k in range(4):a=TAU*k/4+.4;m.tube([o+V3(.027*math.sin(a),-.030,.027*math.cos(a)),o+V3(.0325*math.sin(a),0,.0325*math.cos(a)),o+V3(.027*math.sin(a),.034,.027*math.cos(a))],.0026,5,G)
    m.lathe([(0,-.027),(.016,-.020),(.0235,-.002),(.017,.017),(0,.030)],7,lambda co,nn,t:lerp(.72,1.35,sstep(-.5,.9,nn.y*.6+nn.z*.4+nn.x*.3)),zone=3,M=TR(*o),angle=14,ao=.2)
    grip(m,-.092,.180,.0205,10,sw=0,deep=.0024,sub=4,seg=12,axis=ax,paint=srgb(0x8c3428))
    for y in(.188,-.100,1.05):band(m,0,.0245,.012,zone=None,paint=G,M=TR(*ax(y)))
    for k,(a,L) in enumerate(((.3,.10),(.9,.08))):           # ribbon of the College
        c=ax(1.045);P=[]
        for i in range(8):u=i/7;d=V3(math.sin(a),0,math.cos(a));p=c+d*(.026+.008*math.sin(u*5))+V3(0,-L*u,0);s=V3(d.z,0,-d.x)*.0075;P.append([p-s,p+d*.0011,p+s,p-d*.0011])
        m.loft(P,hexc((0xc2402e,0xe8b84a)[k]),angle=60,ao=.4)
    m.lathe([(.017,-.395),(.0245,-.402),(.0245,-.420),(.016,-.440),(0,-.446)],10,G,M=TR(ax(-.42).x,0,ax(-.42).z),angle=35)
    return m.finish(reach=.05)
def oakstaff():
    m=Model('oakstaff');wd=lambda co,n,t:lerp(srgb(0x5a3b22),srgb(0xb07c48),.5+.5*math.sin(co.x*430+co.z*300+co.y*9+4*noise(co,8)))
    ax=lambda y:V3(.008*math.sin(y*5.2),y,.006*math.cos(y*4.4));R=[]
    for i in range(28):
        y=lerp(-.41,1.10,i/27);r=.0220+.0035*math.sin(y*23)*.5+.012*sstep(.90,1.10,y);c=ax(y);R.append([c+V3(r*math.cos(a)*(1+.10*math.cos(4*a+y*7)),0,r*math.sin(a)*(1+.10*math.cos(4*a+y*7))) for a in[TAU*j/12 for j in range(12)]])
    m.loft(R,wd,angle=70);c=ax(1.10);H=c+V3(0,.125,0)
    # the heart: split heartwood about a green light
    for k in range(5):
        a=TAU*k/5+.3;P=[c+V3(math.cos(a+.5*u)*rr,-.03+h,math.sin(a+.5*u)*rr) for u,rr,h in((0,.018,0),(.25,.058,.055),(.55,.070,.125),(.8,.056,.195),(1,.022,.250 if k%2 else .235))];m.tube(spline(P,3),lambda u:.0155-.0080*u,7,wd,angle=70)
        if k%2==0:           # twigs and oak leaves
            q=c+V3(math.cos(a+.45)*.040,.205,math.sin(a+.45)*.040);t=q+V3(math.cos(a+.6)*.050,.055,math.sin(a+.6)*.050);m.tube([q,(q+t)/2+V3(0,.010,0),t],lambda u:.0055-.003*u,5,wd)
            for j,(da,tl) in enumerate(((-.8,1.0),(.1,.75),(.95,1.05))):
                M=TR(*(t-V3(0,.006,0)))@RY(math.pi/2-a-.6+da)@RX(tl);w=(.001,.0085,.0055,.0125,.0075,.0140,.0085,.0100,.0004);n=len(w);m.loft([[V3(-x,.052*i/(n-1),-.005*(i/(n-1))**2),V3(0,.052*i/(n-1),.0022-.005*(i/(n-1))**2),V3(x,.052*i/(n-1),-.005*(i/(n-1))**2),V3(0,.052*i/(n-1),-.0014-.005*(i/(n-1))**2)] for i,x in enumerate(w)],lambda co,nn,t:srgb(0x6cab3c)*(1.12 if t in(0,1) else .75),M=M,angle=40,ao=.5)
    for a in(1.2,3.9):       # acorns
        p=c+V3(math.cos(a)*.058,.045,math.sin(a)*.058);ball(m,.0115,grad(0xa8702c,0xe0b050,p.y-.02,p.y+.01),M=TR(*p)@Matrix.Diagonal((1,1.3,1,1)),seg=10,rows=7);m.lathe([(.0125,.004),(.0135,.009),(.0090,.0165),(.0020,.0185),(.0020,.026)],10,hexc(0x6a4526),M=TR(*p),angle=45)
    m.lathe([(0,-.050),(.024,-.036),(.040,-.008),(.036,.020),(.018,.042),(0,.050)],9,lambda co,nn,t:lerp(.72,1.35,sstep(-.5,.9,nn.y*.6+nn.z*.4+nn.x*.3)),zone=3,M=TR(*H),angle=14,ao=.3)
    for a0,y0,y1 in((0,.30,.92),(2.6,.26,.70)):      # ivy up the shaft
        P=[ax(lerp(y0,y1,i/22))+V3(.0265*math.cos(a0+i*.42),0,.0265*math.sin(a0+i*.42)) for i in range(23)];m.tube(P,.0034,5,hexc(0x4c7a34),angle=70)
        for i in range(2,22,3):
            a=a0+i*.42;m.loft([[V3(-w,l,0),V3(0,l,.002),V3(w,l,0),V3(0,l,-.001)] for l,w in((0,.001),(.006,.010),(.014,.0080),(.026,.0003))],hexc((0x5f9a3c,0x86bf4c)[i%2]),M=TR(*P[i])@RY(math.pi/2-a)@RX(.9),angle=40,ao=.4)
    grip(m,-.095,.200,.0225,10,sw=0,deep=.0026,sub=4,seg=12,axis=ax,paint=srgb(0x4f6b3a))
    m.lathe([(.022,-.385),(.027,-.392),(.026,-.412),(.015,-.436),(0,-.446)],9,wd,M=TR(ax(-.41).x,0,ax(-.41).z),angle=40)
    return m.finish(reach=.05)
def clatter():
    m=Model('clatter');lo,hi,cr=srgb(0x7a2f28),srgb(0xe0714a),srgb(0xf4d9b0);n=52;f=[1.0,.95,.86,.76,.66,.56,.46,.36,.26,.14]
    def pt(k,a,dz=0):
        rx=.310*(1+.0*k);x=math.sin(a)*rx*k*(1+.05*math.cos(2*a));y=math.cos(a)*.255*k-.012+.030*k*abs(math.sin(a))**2;sp=.034*(k>.97)*max(0,math.cos(a*13))*(1 if math.cos(a)>-.35 else .2)
        x+=math.sin(a)*sp;y+=math.cos(a)*sp
        g=-.020*math.exp(-((abs(x)-.090-.25*(y+.02)**2/.1)/.016)**2)*sstep(.98,.8,k)-.016*math.exp(-((y-.055+.5*abs(x))/.016)**2)*sstep(.98,.8,k)
        return V3(x,y,.118*(1-k**2.4)+g+dz)
    R=[[pt(k,TAU*j/n) for j in range(n)] for k in f]
    def sh(co,nn,t):
        r=math.hypot(co.x/.31,(co.y+.01)/.26);gr=max(math.exp(-((abs(co.x)-.090-.25*(co.y+.02)**2/.1)/.018)**2),math.exp(-((co.y-.055+.5*abs(co.x))/.018)**2));c=lerp(hi,lo,sstep(.45,.95,r)*.8);c=lerp(c,srgb(0x541c1c),.75*gr*sstep(.95,.8,r));c=lerp(c,cr,.85*sstep(.93,1.03,r));return c
    m.loft(R,sh,angle=75);m.loft([[pt(k,TAU*j/n,-.016) for j in range(n)] for k in(1.0,.6,.2)],hexc(0xc9a27a),angle=70)
    m.loft([[pt(1.0,TAU*j/n,z)*(1+q)-V3(0,0,0) for j in range(n)] for z,q in((.004,-.01),(.008,.005),(-.010,.010),(-.018,-.01))],hexc(0xf0d2a4),caps=False,angle=50)
    r=random.Random(21)
    for i in range(26):      # tubercles
        a=r.random()*TAU;k=r.uniform(.2,.85);p=pt(k,a);q=r.uniform(.006,.012);ball(m,q,lambda co,nn,t:lerp(hi,cr,.55),M=TR(*p)@Matrix.Diagonal((1,1,.7,1)),seg=8,rows=5)
    for x,y,q in((.150,.075,.019),(.176,.045,.014),(.132,.050,.012),(-.185,-.055,.017),(-.160,-.085,.013)):       # barnacles
        a=math.atan2(x/.31,(y+.012)/.255);k=min(.95,math.hypot(x/.31,(y+.012)/.255));p=pt(k,a);m.lathe([(q,-.003),(q*.66,q*.8),(q*.46,q*.86),(q*.34,q*.35),(0,q*.3)],9,lambda co,nn,t:srgb(0xeee8d8)*(1 if t%2 else .80),M=TR(*p)@RX(math.pi/2),angle=25)
    # where the harpoon struck: a starred chip, plugged with brass
    p=pt(.36,5.5);m.lathe([(.024,.0),(.022,.006),(.014,.0085),(.012,.005),(0,.0065)],10,hexc(0xd9a441),M=TR(*p)@RX(math.pi/2),angle=35)
    for k in range(6):a=TAU*k/6+.3;m.tube([p+V3(.020*math.sin(a),.020*math.cos(a),.003),p+V3(.036*math.sin(a+.15),.036*math.cos(a+.15),0),p+V3(.054*math.sin(a),.054*math.cos(a),-.004)],lambda u:.0030*(1-.8*u),4,hexc(0x3e1614),ao=0)
    straps(m,.09);return m.finish(reach=.06)
def artglb(name,file):
    """The art chat's approved HD props, painted from their own materials."""
    m=Model(name);old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath='/home/claude/art/wayfarer/art/animations/weapons/03-hd/Models/'+file)
    for ob in [o for o in bpy.data.objects if o not in old and o.type=='MESH']:
        me=ob.data;W=RX(-math.pi/2)@ob.matrix_world;cols=[]
        for mt in me.materials:
            b=mt.node_tree.nodes.get('Principled BSDF');cols.append(np.array(b.inputs['Base Color'].default_value[:3]))
        V=[W@v.co for v in me.vertices];F=[tuple(p.vertices) for p in me.polygons];m.mesh(V,F,lambda co,n,t:cols[t]*1.15+.012,tags=[p.material_index for p in me.polygons],angle=30)
    return m.finish(reach=.05,strength=.5)
def tidebreaker(): return artglb('tidebreaker','Axe.glb')
def hummer(): return artglb('hummer','Hammer.glb')
