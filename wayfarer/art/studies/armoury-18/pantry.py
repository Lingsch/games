from larder import *
from foods import *
def board(m,r=.13,z=1.0,h=.014):
    m.loft([[V3(r*k*q.x,y,r*z*k*q.z) for q in ringpts(0,1,1,28,2.8)] for y,k in((0,.95),(.003,1),(h-.003,1),(h,.96))],lambda co,n,t:lerp(C(0x8a5a34),C(0xc48f58),.5+.4*math.sin(co.x*210+2*noise(co,12))),angle=40)
def plate_(m,r=.13,glaze=0xeee6d2,band_=0x4f7f8f):
    m.lathe([(0,.004),(r*.55,.0),(r*.62,.0),(r*.97,.016),(r,.020),(r*.97,.0215),(r*.66,.0085),(r*.6,.007),(0,.007)],36,lambda co,n,t:lerp(C(glaze),C(band_),.9*sstep(r*.78,r*.80,math.hypot(co.x,co.z))*sstep(r*.90,r*.88,math.hypot(co.x,co.z))),angle=50)
def slab(m,O,h,top,side,M=None,dome=.25,n=3,**k):
    p=outline_full(O,n);c=(sum(x for x,_ in p)/len(p),sum(z for _,z in p)/len(p));R=[]
    for y,q in((0,.90),(h*.12,1),(h*.72,1.0),(h*.93,.95),(h,.86),(h*(1+dome*.4),.5),(h*(1+dome*.5),.12)):R.append([V3(c[0]+(x-c[0])*q,y,c[1]+(z-c[1])*q) for x,z in p])
    m.loft(R,lambda co,nn,t:(top if (t<0 or t//1000>=3) else side)(co,nn,t),angle=60,ringtag=True,M=M,**k)
def outline_full(O,n=3):
    P=[Vector((x,z,0)) for x,z in O];N=len(P);out=[]
    for i in range(N):
        a,b,c,d=P[i-1],P[i],P[(i+1)%N],P[(i+2)%N]
        for k in range(n):t=k/n;q=.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3);out.append((q.x,q.y))
    return out
ST=[(-.085,-.030),(-.050,-.072),(.010,-.078),(.066,-.056),(.096,-.004),(.074,.050),(.020,.060),(-.030,.046),(-.078,.036)]
def f_meat():
    m=Model('f_meat');red,dk,fat=C(0xc93a3a),C(0x96222c),C(0xf8e0cc);p=outline_full(ST,4)
    def edge(co): return min(math.hypot(co.x-x,co.z-z) for x,z in p)
    def top(co,nn,t):
        e=edge(co);c=lerp(red,dk,.5*sstep(-.1,.3,noise(co,22)));v=abs(math.sin(co.x*95+5*noise(co,15))*1.0+.9*noise(co,38));c=lerp(c,fat,.75*sstep(.20,.05,v)*sstep(.01,.02,e));return lerp(c,fat,sstep(.013,.008,e))
    slab(m,ST,.026,top,lambda co,nn,t:lerp(C(0xd9a08c),fat,sstep(.0,.018,co.y)),n=4,dome=.2)
    M=TR(-.040,.0265,-.014);m.lathe([(.017,-.004),(.017,.003),(.0125,.0045),(.0105,.002),(0,.0015)],14,lambda co,n,t:C(0xf4e8d0) if math.hypot(co.x+.04,co.z+.014)>.010 else C(0xd97a62),M=M,angle=40)
    return m.finish(reach=.04)
def f_roast():
    m=Model('f_roast');plate_(m,.150,0xe9dcc0,0x8c4a34);a,b=C(0x6a3018),C(0xc87430)
    def sk(co,n,t):
        g=math.sin(co.x*105)*1;c=lerp(a,b,.25+.55*sstep(.02,.09,co.y)+.35*noise(co,22));return lerp(c,C(0xf0b860),.35*sstep(.78,1,n.y)*sstep(0,.3,noise(co,14)))
    R=[]
    for i in range(20):
        u=i/19;x=lerp(-.088,.070,u);r=.050*max(.02,(1-abs(2*u-1)**2.6))**.5*(1+.03*math.cos(i*3.1));R.append([V3(x,max(.009,.051+r*.90*math.cos(q)),r*1.12*math.sin(q)) for q in[TAU*j/20 for j in range(20)]])
    m.loft(R,sk,angle=80)
    for x in(-.060,-.032,-.004,.024,.050):              # string
        r=.050*(1-abs(2*((x+.088)/.158)-1)**2.6)**.5;m.tube([V3(x+.002*math.sin(q*2),.051+r*.93*math.cos(q),r*1.155*math.sin(q)) for q in[lerp(-2,2,i/14) for i in range(15)]],.0023,5,hexc(0xf0ddb0),ao=.3)
    for i,(x,z,ry) in enumerate(((.062,.082,0),(.088,.060,0),(.110,.030,0))):     # carved slices
        m.loft([[V3(.036*g*q.x,d,.030*g*q.z) for q in ringpts(0,1,1,18)] for d,g in((-.0038,1),(.0038,1),(.0042,.80),(.0042,.25))],lambda co,n,t,x=x,z=z:C(0x7a3a1c) if t//1000<1 and t>=0 else lerp(C(0xf6aca0),C(0xc06a50),sstep(.010,.030,math.hypot(co.x-x,co.z-z))),angle=40,ringtag=True,M=TR(x,.017+.006*i,z)@RY(.75)@RZ(.30))
    for x,z in((-.10,.052),(-.06,.085),(-.105,-.045),(-.055,-.082),(.02,.092)):ball(m,.017,mixp(0xd99a3c,0xf6d27a,40),M=TR(x,.022,z)@Matrix.Diagonal((1.15,.85,1,1)),seg=12,rows=7)
    for x,z,r in((-.02,-.006,.4),(.0,.012,2.2)):herb(m,x,z,r,1.5,.098)
    return m.finish(reach=.05)
def f_jerky():
    m=Model('f_jerky');r=random.Random(6)
    for i,(x,ry,y) in enumerate(((-.036,.08,0),(-.012,-.06,.002),(.014,.05,.001),(.038,-.10,.003),(-.004,.55,.014))):
        R=[];n=14;L=.105*r.uniform(.9,1.08)
        for k in range(n):
            u=k/(n-1);w=.0115*(1+.16*math.sin(k*1.9+i))*(1 if 0<k<n-1 else .55);yy=.004+.0045*math.sin(u*7+i*2);R.append([V3(-w,yy+.002*math.sin(k),L*(2*u-1)),V3(0,yy+.0050,L*(2*u-1)),V3(w,yy+.001,L*(2*u-1)),V3(0,yy-.0015,L*(2*u-1))])
        m.loft(R,lambda co,nn,t:lerp(C(0x3e130e),C(0x9c3a22),.45+.9*noise(co,55)+.25*math.sin(co.x*600))*(1.15 if nn.y>.5 else .9),M=TR(x,y,0)@RY(ry),angle=45)
    for z in(-.004,.004):m.loft([[V3(x,y,z+w) for w in(-.0024,.0024)] for x,y in((-.056,.004),(-.050,.021),(0,.0245),(.050,.021),(.058,.004))],hexc(0xd2b078),caps=False,closed=False,angle=60)
    for s in(1,-1):m.tube(spline([(0,.0235,0),(s*.013,.034,.004),(s*.024,.025,.010),(0,.0235,.002)],3),.0021,5,hexc(0xd2b078))
    return m.finish(reach=.03)
def f_ham():
    m=Model('f_ham');board(m,.165,.72);a,b=C(0xa2482c),C(0xe28a50);R=[]
    for i in range(20):
        u=i/19;x=lerp(-.110,.092,u);r=lerp(.074,.026,sstep(.35,1,u))*(1 if u>.06 else .97);c=.014+r*.86;R.append([V3(x,max(.014,c+r*.9*math.cos(q)),r*math.sin(q)) for q in[TAU*j/24 for j in range(24)]])
    def sk(co,nn,t):
        if t==-1:
            d=math.hypot(co.y-.078,co.z);return C(0xf4a69c) if d<.055 else C(0xfbe6d2)
        u=(co.x+.11)/.2;q=math.atan2(co.z,co.y-.07);g=max(math.sin(co.x*95+q*6),math.sin(co.x*95-q*6));c=lerp(a,b,.45+.4*sstep(.02,.12,co.y));return lerp(c,C(0x6a2a18),.7*sstep(.93,.995,g)*sstep(.3,.6,nn.y+.4))
    m.loft(R,sk,angle=60)
    m.lathe([(.055,0),(.055,.0014),(0,.0016)],20,mixp(0xe8867c,0xf8b4a6,40),M=TR(-.1095,.078,0)@RZ(math.pi/2),ao=.2);m.lathe([(.013,.0),(.013,.005),(.008,.006),(0,.0035)],12,hexc(0xf4ead2),M=TR(-.1105,.082,.012)@RZ(math.pi/2),angle=40)
    m.lathe([(.013,-.02),(.0125,.03),(.011,.050),(.018,.060),(.017,.072),(.006,.076),(0,.072)],12,mixp(0xe6d6b0,0xf8f0dc,50),lambda v,a:V3(v.x*(1+.3*(v.y>.052)*math.cos(2*a)),v.y,v.z),M=TR(.090,.037,0)@RZ(-math.pi/2-.1+math.pi*0),angle=60)
    for i in range(5):                                  # cloves
        for j in(-1,0,1):
            x=-.075+.032*i;u=(x+.11)/.202;r=lerp(.074,.026,sstep(.35,1,u));q=.45*j;ball(m,.0040,hexc(0x3a1a10),M=TR(x,.014+r*.86+r*.9*math.cos(q),r*math.sin(q)),seg=6,rows=4,ao=0)
    return m.finish(reach=.05)
def f_egg():
    m=Model('f_egg')                                    # a clutch of three in straw
    r=random.Random(8)
    for i in range(46):
        a=r.random()*TAU;q=r.uniform(.045,.082);y=r.uniform(.003,.026);p=V3(q*math.sin(a),y,q*math.cos(a));d=V3(math.cos(a+r.uniform(-.5,.5)),r.uniform(-.12,.2),-math.sin(a+r.uniform(-.5,.5)))*r.uniform(.025,.045);m.tube([p-d,p+V3(0,.004,0),p+d],lambda u:.0022,4,hexc(r.choice((0xd9b458,0xf0d488,0xb98d3c))),angle=50,ao=.7)
    m.lathe([(0,.002),(.060,.002),(.068,.010),(.05,.012),(0,.008)],16,hexc(0xb08a40))
    for x,z,ry,c in((-.024,.016,.4,0xf3dcc0),(.028,.012,2,0xe8b890),(.002,-.026,4,0xfaf0de)):
        pr=[(.0245*math.sin(math.pi*k/14)*(1+.14*math.cos(math.pi*k/14)),-.031*math.cos(math.pi*k/14)) for k in range(15)];m.lathe(pr,18,lambda co,n,t,c=c:lerp(C(c),C(c)*.62,.75*sstep(.28,.42,noise(co,120))),M=TR(x,.032,z)@RY(ry)@RX(1.1),angle=80)
    return m.finish(reach=.04)
def f_eggs():
    m=Model('f_eggs');m.lathe([(0,.003),(.086,.003),(.104,.026),(.108,.027),(.106,.022),(.090,-.0),(0,0)],32,lambda co,n,t:lerp(C(0x3a3c46),C(0x23252e),.5*sstep(.0,.02,co.y)),angle=40)
    m.tube([(.102,.024,0),(.150,.034,0),(.225,.040,0)],lambda u:.0085+.0025*math.sin(u*3),8,lambda co,n,t:C(0x34363f) if co.x<.145 else C(0x7a4a2a),squash=.7,angle=60);m.lathe([(.0070,-.0015),(.0095,0),(.0070,.0015)],10,hexc(0x9aa0ac),M=TR(.224,.044,0),ao=.2)
    for x,z,s,ph in((-.030,.022,1,0),(.034,-.024,.94,2)):
        P=[(.046*(1+.12*math.sin(3*a+ph)+.07*math.sin(5*a+ph*2))) for a in[TAU*j/28 for j in range(28)]];m.loft([[V3(P[j]*k*math.sin(TAU*j/28),y,P[j]*k*math.cos(TAU*j/28)) for j in range(28)] for k,y in((.97,.0035),(1.0,.0058),(.93,.0085),(.6,.0095),(.1,.0095))],lambda co,n,t,x=x,z=z:lerp(C(0xffffff),C(0xc98a44),.85*sstep(.040,.052,math.hypot(co.x-x,co.z-z))),M=TR(x,0,z)@Matrix.Scale(s,4),angle=70)
        pr=[(.0185*math.cos(k/6*math.pi/2),.0095+.0115*math.sin(k/6*math.pi/2)) for k in range(7)];m.lathe(pr,18,grad(0xf08a12,0xffcc34,.009,.021),M=TR(x,0,z),angle=80);ball(m,.0042,hexc(0xfff6c8),M=TR(x+.006,.0195,z+.007)@Matrix.Diagonal((1.2,.35,.8,1)),seg=8,rows=4,ao=0)
    r=random.Random(2)
    for i in range(16):x,z=r.uniform(-.07,.07),r.uniform(-.06,.06);m.box((.0022,.0016,.0022),hexc(0x2a2020),bevel=0,M=TR(x,.0105,z),ao=0) if math.hypot(x,z)<.07 else None
    for q in((-.062,-.03,.4),(.05,.05,2.5)):herb(m,q[0],q[1],q[2],1.0,.006)
    return m.finish(reach=.04)
def f_ghostloaf():
    m=bread('_g',1.45,(-.05,.035));raise 0
def loafy(name,O,base,crust,flourc,extra=None,**k):pass
def f_sunbread():
    m=Model('f_sunbread');a,b,d=C(0xc9761c),C(0xffc348),C(0x7c3c0c)
    pr=fold([(0,.001),(.075,.001),(.102,.008),(.110,.028),(.100,.052),(.070,.068),(.036,.073),(0,.074)],3)
    petal=lambda v,q:v+V3(0,-.012*sstep(.045,.06,math.hypot(v.x,v.z))*sstep(.03,.05,v.y)*(abs(math.sin(q*6))**8),0)
    m.lathe(pr,60,lambda co,n,t:lerp(lerp(d,lerp(a,b,sstep(.03,.07,co.y)),sstep(0,.03,co.y)),C(0xfff0b0),.85*sstep(.036,.034,math.hypot(co.x,co.z))*0+.7*sstep(.045,.06,math.hypot(co.x,co.z))*sstep(.03,.05,co.y)*abs(math.sin(math.atan2(co.x,co.z)*6))**14),petal,angle=60)
    for i in range(12):                                 # plaited rays round the rim
        q=TAU*(i+.5)/12;M=RY(q);m.loft([[V3(w*math.cos(u),.026+w*.8*math.sin(u),z) for u in[TAU*j/8 for j in range(8)]] for z,w in((.092,.012),(.108,.020),(.124,.016),(.138,.007),(.144,.001))],lambda co,n,t:lerp(a,b,sstep(.015,.045,co.y)),M=M,angle=70)
    r=random.Random(5);k=0
    for i in range(60):                                 # sunwort seeds, set as they grow
        rr=.0046*math.sqrt(i);q=i*2.39996;m.loft([[V3(w*math.cos(u),.0,z) if 0 else V3(w*math.cos(u),w*.5*math.sin(u),z) for u in[TAU*j/5 for j in range(5)]] for z,w in((-.0050,.0004),(0,.0026),(.0050,.0004))],hexc((0x4a3020,0x6e4a2c)[i%2]),M=TR(rr*math.sin(q),.0755-.0008*(rr/.03)**2,rr*math.cos(q))@RY(q),angle=60,ao=.4)
    return m.finish(reach=.04)
def _recolor(m,f):
    for i,(ob,p,z,ao) in enumerate(m.parts):m.parts[i]=(ob,(lambda co,n,t,p=p:f(np.asarray(p(co,n,t)),co,n)),z,ao)
def base_bread(long,cuts):                             # bread() before its final bake
    keep=Model.finish;Model.finish=lambda s,**k:s
    try:return bread('_b',long,cuts)
    finally:Model.finish=keep
def f_ghostloaf():
    m=base_bread(1.40,(-.045,.035));m.name='f_ghostloaf'
    _recolor(m,lambda c,co,n:lerp(C(0x7f8aa8),C(0xf2f6ff),min(1,float(c.mean())*1.25)))
    for s,x in((1,.030),(-1,-.030)):                    # the holes that give it its name
        pass
    for x,y,z,q,tl in((-.024,.082,.0855,.0125,1.15),(.022,.082,.0855,.0125,1.15),(-.001,.053,.0965,.0100,1.5)):
        ball(m,q,hexc(0x2c3350),M=TR(x,y,z)@RX(tl)@Matrix.Diagonal((.85,.35,1.35,1)),seg=14,rows=7,ao=0)
    for a in(.3,1.4,2.6,3.9,5.1):
        P=[V3(math.sin(a)*(.10+.012*math.sin(u*6)),.125+.075*u,math.cos(a)*(.045+.010*math.cos(u*5))) for u in[i/8 for i in range(9)]];m.tube(P,lambda u:.0052*(1-u)**.8+.0003,6,hexc(0xc8dcff),ao=0)
    return m.finish(reach=.03)
def f_ashbread():
    m=Model('f_ashbread')
    for k,(x,z,y,ry) in enumerate(((0,0,0,0),(.012,-.008,.013,1.2),(-.008,.006,.026,2.6))):
        n=30;f=[1,.93,.7,.45,.2];q=lambda j:.108*(1+.035*math.sin(3*TAU*j/n+k)+.02*math.sin(7*TAU*j/n))
        def sk(co,nn,t,k=k):c=lerp(C(0xc99a5c),C(0xf0d49a),.55+.8*noise(co+V3(k,0,0),18));c=lerp(c,C(0x3a241a),.9*sstep(.24,.36,noise(co+V3(3+k,0,0),26))*sstep(0,.6,nn.y));return lerp(c,C(0x8a5a30),.6*sstep(.096,.108,math.hypot(co.x-x,co.z-z)))
        m.loft([[V3(q(j)*g*math.sin(TAU*j/n),h+.004*noise((math.sin(TAU*j/n)*g*3,math.cos(TAU*j/n)*g*3,k),1.3)*(h>.004),q(j)*g*math.cos(TAU*j/n)) for j in range(n)] for g,h in((.95,0),(1,.004),(.97,.010),(.85,.0125),(.55,.0125),(.2,.0125))],sk,M=TR(x,y,z)@RY(ry),angle=70)
    herb(m,.02,-.02,.5,1.4,.0405);herb(m,-.03,.03,2.5,1.2,.0405);return m.finish(reach=.03)
def pie(name,fill,kind):
    m=Model(name);cr,gl,dk=C(0xc77b2e),C(0xf3bd62),C(0x8a4a18)
    m.lathe([(0,0),(.090,0),(.112,.036),(.118,.038),(.116,.042),(.104,.040)],36,lambda co,n,t:lerp(C(0x9a4a34),C(0xc56a48),sstep(0,.04,co.y)),angle=40)
    m.lathe(fold([(.112,.040),(.100,.052),(.070,.062),(.035,.067),(0,.068)],3),44,lambda co,n,t:lerp(cr,gl,sstep(.04,.068,co.y)*.8+.35*noise(co,26)),angle=80)
    for i in range(26):                                 # crimped edge
        a=TAU*i/26;ball(m,.0142,lambda co,n,t:lerp(dk,gl,sstep(.034,.055,co.y)),M=TR(.111*math.sin(a),.044,.111*math.cos(a))@RY(a)@Matrix.Diagonal((.92,.72,1.2,1)),seg=8,rows=5)
    if kind=='turnip':
        for k in range(5):                              # vents over a violet filling, a pastry turnip in the middle
            a=TAU*k/5+.3;plate(m,[(-.005,0),(0,.026),(.005,0),(0,-.008)],0,.0016,hexc(fill),M=RY(a)@TR(0,.0650,.062)@RX(math.pi/2+.18),bevel=0,ao=.1)
        ball(m,.021,lambda co,n,t:lerp(gl,cr,sstep(.02,-.02,co.z)),M=TR(0,.0690,.004)@Matrix.Diagonal((1.15,.42,1.05,1)),seg=16,rows=6)
        for q in(-.6,0,.6):leafy(m,TR(0,.070,-.014)@RY(math.pi+q),.044,.013,0xc77b2e,0xf3bd62)
        m.tube([(0,.0685,.022),(.001,.068,.037)],lambda u:.004*(1-.85*u),6,hexc(0xe0a048))
    else:                                               # a pike looks out of the crust
        f=fish('_t',.26,.030,0x4c6a44,0xe6e2b4,0xb0703a,stripe=0xc8cf86,snout=1)
        for ob,p,z,ao in f.parts:
            ob.data.transform(TR(.0,.063,.0)@RY(.7));m.parts.append((ob,(lambda co,n,t,p=p:p((TR(0,.063,0)@RY(.7)).inverted()@co,n,t)),z,ao))
        m.loft([[V3(x,.0665+.027*math.sin(math.pi*u),w) for w in(-.018,-.006,.006,.018)]+[V3(x,.060+.027*math.sin(math.pi*u),w) for w in(.018,-.018)] for u,x in[(i/8,lerp(-.052,.052,i/8)) for i in range(9)]],lambda co,n,t:lerp(cr,gl,.7+.3*math.sin(co.z*400)),M=RY(.7),angle=50)
        for k in(1.9,2.6,4.8,5.6):plate(m,[(-.004,0),(0,.020),(.004,0),(0,-.006)],0,.0016,hexc(fill),M=RY(k)@TR(0,.0645,.066)@RX(math.pi/2+.18),bevel=0,ao=.1)
    return m.finish(reach=.04)
def f_pie(): return pie('f_pie',0x7a3060,'turnip')
def f_pikepie(): return pie('f_pikepie',0x5a6a2a,'pike')
def f_honeycake():
    m=Model('f_honeycake');plate_(m,.120)
    pr=[(0,.008),(.078,.008),(.084,.014),(.083,.050),(.077,.058),(0,.060)];m.lathe(pr,36,lambda co,n,t:lerp(C(0xa85a1c),C(0xe8a040),sstep(.01,.05,co.y)+.4*noise(co,50)),angle=40)
    n=48;drip=lambda a:.018+.014*max(0,math.sin(a*5+.6))+.010*max(0,math.sin(a*8+2))
    m.loft([[V3(r*math.sin(a),(y if y is not None else .058-drip(a)*k),r*math.cos(a)) for a in[TAU*j/n for j in range(n)]] for r,y,k in((.0835,None,1.05),(.0885,None,.9),(.0885,None,.35),(.080,.0625,0),(.05,.0645,0),(.01,.0645,0))],lambda co,nn,t:lerp(C(0xe08a10),C(0xffc93c),sstep(.03,.062,co.y)),angle=80,ao=.5)
    for i in range(8):a=TAU*i/8;m.loft([[V3(w*math.cos(u),.0665+w*.45*math.sin(u),z) for u in[TAU*j/7 for j in range(7)]] for z,w in((.044,.0008),(.050,.0055),(.060,.0068),(.070,.0010))],mixp(0xb8783a,0xf0cf98,70),M=RY(a),angle=60)
    M=TR(0,.066,0)                                     # a bee in marzipan
    ball(m,.0125,lambda co,n,t:C(0x2a2028) if int((co.z+.05)/.0055)%2 else C(0xffd040),M=M@Matrix.Diagonal((.85,.75,1.25,1)),seg=14,rows=9)
    for s in(1,-1):ball(m,.0095,hexc(0xf4faff),M=TR(s*.0095,.0765,-.002)@RZ(s*.4)@Matrix.Diagonal((1,.16,.7,1)),seg=10,rows=5,ao=.1)
    return m.finish(reach=.04)
def pot(m,iron=1):                                     # a small footed cauldron
    pr=fold([(0,.012),(.045,.014),(.090,.034),(.108,.066),(.104,.096),(.094,.108)],3)+[(.104,.112),(.106,.119),(.098,.121),(.088,.108),(.092,.096)]
    m.lathe(pr,36,lambda co,n,t:lerp(C(0x262830),C(0x4c505c),sstep(.01,.12,co.y))*(1+.2*noise(co,40)),angle=45);m.lathe([(.107,.070),(.1115,.073),(.1115,.079),(.107,.082)],36,hexc(0x5c616e),angle=35)
    for k in range(3):a=TAU*k/3+.5;m.tube([V3(.066*math.sin(a),.026,.066*math.cos(a)),V3(.080*math.sin(a),0,.080*math.cos(a))],lambda u:.0115-.003*u,7,hexc(0x30323c))
    for s in(1,-1):m.tube(spline([(s*.098,.098,-.022),(s*.128,.102,-.018),(s*.134,.100,0),(s*.128,.102,.018),(s*.098,.098,.022)],3),.0056,7,hexc(0x4c505c))
def f_huntpot():
    m=Model('f_huntpot');pot(m);m.lathe([(.092,.100),(.05,.099),(0,.100)],32,mixp(0x5c2c16,0x8c4a22,30));r=random.Random(3);y=.103
    for x,z,q in((-.045,.02,.2),(.012,-.045,1.6),(.045,.03,2.8)):m.loft([[V3(.024*math.sin(v)**.7*math.cos(a)*(1+.15*math.sin(a*3+i)),-.013*math.cos(v),.017*math.sin(v)**.7*math.sin(a)) for a in[TAU*j/12 for j in range(12)]] for i,v in[(i,max(.05,min(3.09,i/7*math.pi))) for i in range(8)]],mixp(0x5a2414,0xa85a30,40),M=TR(x,y,z)@RY(q),angle=60)
    for x,z in((-.01,.045),(.055,-.02),(-.05,-.03),(.02,.0)):                      # field mushrooms
        m.lathe(fold([(.004,-.006),(.005,.004),(.017,.004),(.016,.010),(.009,.016),(0,.017)],2),14,lambda co,n,t:lerp(C(0xf0dcb4),C(0xa8703c),sstep(y+.006,y+.015,co.y)),M=TR(x,y,z)@RX(r.uniform(-.5,.5))@RZ(r.uniform(-.5,.5)),angle=60)
    m.tube([(.03,.108,.055),(.075,.150,.10)],.0050,7,mixp(0xe8dcc0,0xfbf4e2,50));ball(m,.0088,hexc(0xf6ecd4),M=TR(.077,.153,.098));ball(m,.0080,hexc(0xf6ecd4),M=TR(.071,.156,.103))
    for q in((.0,.02,.4),(-.03,-.005,2.4),(.03,-.06,4)):herb(m,*q,1.4,.110)
    return m.finish(reach=.05)
def f_emberstew():
    m=Model('f_emberstew');bowl(m,C(0xb02408),C(0xff7a1c));top=.087;r=random.Random(9)
    _recolor(m,lambda c,co,n:lerp(C(0x24222c),C(0x5a5664),min(1,float(c.mean())*1.7)) if co.y<.0835 or math.hypot(co.x,co.z)>.1165 else c)
    for i in range(7):
        a=i*2.4;q=.022+.075*r.random();x,z=q*math.sin(a),q*math.cos(a);P=spline([(0,0,-.020),(.010,.005,-.006),(.008,.004,.010),(-.004,.002,.024)],4);m.tube(P,lambda u:.0072*(1-u)**.6+.0006,8,grad(0xb0140c,0xf2402a,top,top+.014),M=TR(x,top+.004,z)@RY(a),angle=80);M=TR(x,top+.004,z)@RY(a);m.tube([M@V3(0,0,-.019),M@V3(-.004,.006,-.029)],.0022,5,hexc(0x4f8a30))
    for x,z in((-.05,.05),(.052,-.012),(-.02,-.058),(.01,.02)):
        ob=m.box((.026,.018,.022),lambda co,n,t:C(0xffb040) if abs(noise(co,60))<.05 else C(0x3a1a18),bevel=.005,segs=2,M=TR(x,top+.003,z)@RY(x*40),angle=50)
    for a in(.4,2.2,4.1):P=[V3(math.sin(a)*(.035+.010*math.sin(u*6)),top+.012+.060*u,math.cos(a)*(.035+.008*math.cos(u*6))) for u in[i/8 for i in range(9)]];m.tube(P,lambda u:.0060*(1-u)+.0004,6,lambda co,n,t:lerp(C(0xffd050),C(0xff5a18),sstep(top,top+.07,co.y)),ao=0)
    return m.finish(reach=.05,strength=.55)
def f_duskcap():
    m=Model('f_duskcap');bowl(m,C(0x6a5a8c),C(0xb8a4d8));top=.087;r=random.Random(2)
    for i,(x,z,s) in enumerate(((-.030,.012,1.25),(.034,.028,1.0),(.012,-.040,1.15),(-.050,-.040,.8),(.062,-.018,.75),(-.010,.062,.8))):
        M=TR(x,top-.004,z)@RX(r.uniform(-.3,.3))@RZ(r.uniform(-.3,.3))@Matrix.Scale(s,4);m.lathe([(.0075,-.004),(.0060,.010),(.0065,.018)],10,hexc(0xf0e6d8),M=M,angle=80);pr=fold([(.006,.015),(.024,.012),(.0265,.017),(.020,.029),(.010,.036),(0,.038)],2);m.lathe(pr,18,lambda co,n,t,q=M:lerp(C(0x3a2a68),C(0x7a5cc0),sstep(top,top+.04,co.y)),M=M,angle=70)
        for k in range(6):a=k*2.4;q=.005+.0032*k;yy=.0385-.62*q**1.12*1.0*(q/.021)**.6-.0*q;m.lathe([(.0032,-.001),(.0032,.0008),(0,.0014)],7,hexc(0xd8f4ff),M=M@TR(q*math.sin(a),yy,q*math.cos(a))@RY(a)@RX(q*38),angle=50,ao=0)
    m.tube(spline([(.05,top+.001,.05),(.01,top+.0015,.035),(-.045,top+.001,.05),(-.07,top+.001,.01)],5),lambda u:.0042*math.sin(math.pi*min(.97,.1+u*.87)),5,hexc(0xfaf2ff),squash=1,ao=0)
    for q in((.03,.0,.7),(-.02,-.012,3)):herb(m,*q,1.2,.0885)
    return m.finish(reach=.05)
def f_ration():
    m=Model('f_ration');cl=lambda co,n,t:lerp(C(0x8c7a4e),C(0xd2bd86),.5+.35*math.sin(co.x*420)*math.sin(co.z*420)+.5*noise(co,14))
    m.loft([[V3(.085*k*q.x,y+.003*math.sin(q.x*7+q.z*5)*(y>.01),.064*k*q.z) for q in ringpts(0,1,1,28,3.6)] for y,k in((0,.93),(.006,1),(.040,1.0),(.050,.95),(.056,.75),(.0575,.3))],cl,angle=60)
    for a,b in(((-.088,0),(.088,0)),((0,-.068),(0,.068))):
        P=[V3(lerp(a[0],b[0],u),0,lerp(a[1],b[1],u)) for u in[i/10 for i in range(11)]];m.tube([p+V3(0,.0585-.050*sstep(.82,1,abs(2*i/10-1)),0) for i,p in enumerate(P)],.0036,6,hexc(0x7a5230))
    for s in(1,-1):m.tube(spline([(0,.060,0),(s*.018,.074,.006),(s*.034,.062,.012),(0,.060,.002)],4),.0034,6,hexc(0x7a5230));m.tube([V3(0,.060,0),V3(s*.018,.061,.026),V3(s*.026,.058,.044)],.0030,6,hexc(0x7a5230))
    # what's in it: biscuit, cheese, a strip of dried meat
    m.lathe([(0,0),(.026,0),(.028,.003),(.028,.009),(.026,.011),(0,.011)],18,lambda co,n,t:C(0xd9a45c)*(1+.3*noise(co,60)),M=TR(.078,.004,.052)@RZ(.5)@RX(.35),angle=40)
    m.loft([[V3(x,y,z) for x,z in((0,0),(.040,-.011),(.040,.011))] for y in(0,.018)],lambda co,n,t:C(0xffd25a),M=TR(-.104,0,.040)@RY(.6),bevel=.0015,angle=30);tag=TR(.02,.0595,-.03)@RY(.3);m.box((.034,.0024,.022),hexc(0xf3e6c4),bevel=0,M=tag);[m.box((.022,.0008,.0016),hexc(0x5a4030),bevel=0,M=tag@TR(.002,.0016,-.005+.005*k),ao=0) for k in range(3)]
    return m.finish(reach=.04)
def f_plantain():
    m=Model('f_plantain');m.loft([[V3(w*q,y,z) for q,y in((-1,.004),(-.5,.0055),(0,.002),(.5,.0055),(1,.004))]+[V3(w*q,y-.0015,z) for q,y in((1,.004),(0,.002),(-1,.004))] for z,w in((-.150,.002),(-.120,.040),(-.06,.062),(.02,.064),(.09,.046),(.130,.018),(.145,.001))],lambda co,n,t:lerp(C(0x3a7a34),C(0x8cbc4c),.5+.5*math.sin(co.z*230+abs(co.x)*180)),angle=50)
    for k,(x,ry) in enumerate(((-.026,.10),(.006,-.02),(.036,-.14))):
        n=12;P=[V3(.020*math.sin(u*math.pi)-.01,.019+.002*math.sin(u*3),lerp(-.078,.078,u)) for u in[i/n for i in range(n+1)]]
        m.tube(P,lambda u:.0165*max(.06,math.sin(math.pi*lerp(.04,.96,u)))**.42,10,lambda co,nn,t:lerp(lerp(C(0xd88a20),C(0xffcf5c),sstep(.01,.035,co.y)),C(0x5a2a10),.85*sstep(.80,.93,math.sin(co.z*210+co.x*90))*sstep(.2,.6,nn.y)),M=TR(x,0,0)@RY(ry),angle=70)
    m.lathe([(0,-.0025),(.017,-.0025),(.0185,0),(.017,.0025),(0,.0025)],14,lambda co,n,t:C(0x6aa830) if n.y<.6 else C(0xe2f0a0),M=TR(.052,.012,.080)@RX(.3),angle=40);r=random.Random(5)
    for i in range(12):m.box((.0028,.002,.0028),hexc(r.choice((0xffffff,0xd8402a))),bevel=0,M=TR(r.uniform(-.04,.05),.0365,r.uniform(-.05,.05)),ao=0)
    return m.finish(reach=.04)
def duckbody(m,sk,s=1,y=0):
    R=[]
    for i in range(18):
        u=i/17;z=lerp(-.110,.095,u);r=.066*max(.0004,(1-abs(2*u-1)**2.0))**.60*(1+.12*math.sin(u*3));R.append([V3(r*math.sin(a),y+max(0,.050+.012*math.sin(u*2.5)+r*.80*math.cos(a)),z) for a in[TAU*j/18 for j in range(18)]])
    m.loft(R,sk,angle=80)
def f_duck():
    m=Model('f_duck');a,b=C(0x7a6248),C(0xd8c6a0)
    duckbody(m,lambda co,n,t:lerp(b,a,sstep(.03,.09,co.y))*(1+.16*math.sin(co.z*230+co.x*120)) if co.z<.055 else lerp(C(0x7a3a24),C(0xa8583a),sstep(.02,.09,co.y))*(1+.14*math.sin(co.x*260+co.y*200)))
    for s in(1,-1):                                    # folded wings, long primaries, blue flash
        for k in range(6):
            L=.115-.012*k;m.loft([[V3(s*(.072+.008*math.sin(u*2.6)+.0022*k-.030*u*u),.099-.0105*k-.020*u+w*.9,.045-.006*k-L*u) for w in(-wd,0,wd)]+[V3(s*(.064+.008*math.sin(u*2.6)+.0022*k-.030*u*u),.099-.0105*k-.020*u,.045-.006*k-L*u)] for u,wd in((0,.002),(.2,.0095),(.7,.0085),(1,.0006))],lambda co,n,t,k=k:(C(0x2f62b8) if .02<co.z+.0*k<.030 and k>1 else lerp(C(0x5a4632),C(0xa08a68),(k%3)/2)),angle=60,ao=.6)
    g=C(0x1f6a42);P=spline([(0,.060,.055),(.016,.058,.095),(.050,.040,.118),(.086,.026,.100),(.098,.024,.068)],5);m.tube(P,lambda u:.026-.006*math.sin(u*2.4),12,lambda co,n,t:C(0xf6f0e2) if .078<co.z<.090 and co.x<.03 else lerp(g*.75,C(0x3aa066),sstep(.01,.06,co.y)),angle=80)
    ball(m,.0255,lambda co,n,t:lerp(g*.8,C(0x3aa066),sstep(.01,.045,co.y)),M=TR(.101,.026,.052),seg=14,rows=9)
    m.loft([[V3(.104+.010*u-w*q,.022+h*v+.004*u,.034-.044*u) for q,v in((-1,0),(-.6,1),(.6,1),(1,0),(.6,-.7),(-.6,-.7))] for u,w,h in((0,.0105,.0085),(.4,.0095,.0055),(.8,.0125,.0035),(1,.0070,.0020))],hexc(0xe8b030),angle=60)
    m.tube([V3(.111,.0475,.058),V3(.113,.0475,.051),V3(.111,.0470,.044)],.0017,5,hexc(0x14221c),ao=0)
    for k in(-.35,0,.35):m.loft([[V3(w*q+k*.05*u,.055+.010*u,-.100-.050*u) for q in(-1,0,1)]+[V3(k*.05*u,.052+.010*u,-.100-.050*u)] for u,w in((0,.012),(.5,.012),(1,.002))],hexc(0xe6dcc6),angle=50)
    for s in(1,-1):m.tube([V3(s*.022,.022,-.06),V3(s*.028,.010,-.120),V3(s*.030,.008,-.140)],.0042,6,hexc(0xe88a28));m.loft([[V3(s*.030+w*q,.007,-.140-.028*u) for q in(-1,0,1)]+[V3(s*.030,.004,-.140-.028*u)] for u,w in((0,.004),(1,.016))],hexc(0xf09a38),angle=40)
    return m.finish(reach=.04)
def f_roastduck():
    m=Model('f_roastduck');plate_(m,.165,0xf0e6d0,0xb8862c);a,b=C(0x8a3c12),C(0xe88c34)
    duckbody(m,lambda co,n,t:lerp(lerp(a,b,sstep(.02,.10,co.y)+.35*noise(co,24)),C(0xffd890),.45*sstep(.86,.98,n.y)*sstep(-.05,.2,noise(co,12))),y=.006)
    sk=lambda co,n,t:lerp(a,b,.35+.5*sstep(.02,.07,co.y)+.3*noise(co,30))
    for s in(1,-1):
        m.tube(spline([(s*.046,.040,-.050),(s*.070,.050,-.020),(s*.062,.060,.030),(s*.050,.068,.078)],5),lambda u:.027*(1-u)**.65+.0070,10,sk,angle=80);e=V3(s*.050,.068,.078);m.tube([e-V3(0,.002,.006),e+V3(-s*.004,.007,.028)],.0052,7,hexc(0xf6ead0));ball(m,.0080,hexc(0xf6ead0),M=TR(*(e+V3(-s*.009,.008,.031))),seg=8,rows=5);ball(m,.0080,hexc(0xf6ead0),M=TR(*(e+V3(s*.001,.010,.031))),seg=8,rows=5)
        m.tube(spline([(s*.050,.070,-.070),(s*.076,.056,-.050),(s*.074,.040,-.078),(s*.060,.034,-.096)],4),lambda u:.0145*(1-.55*u),8,sk,angle=80)
        m.lathe([(.0085,-.006),(.0100,0),(.0085,.006)],10,hexc(0xffffff),M=TR(*(e+V3(-s*.002,.004,.016)))@RX(1.2))
    for i in range(7):q=lerp(-2.6,2.6,i/6)+math.pi;x,z=.118*math.sin(q),.118*math.cos(q);m.lathe([(0,-.0028),(.019,-.0028),(.0205,0),(.019,.0028),(0,.0028)],14,lambda co,n,t:C(0xe8781c) if abs(n.y)<.55 else C(0xffbe52),M=TR(x,.0165,z)@RX(.25),angle=40)
    for i in range(6):q=i*1.05+.4;herb(m,.095*math.sin(q),.095*math.cos(q),q,1.6,.012)
    for i in range(9):q=i*.7;ball(m,.0075,hexc(0xb81e2e),M=TR(.104*math.sin(q+.2),.018,.104*math.cos(q+.2)),seg=9,rows=6)
    return m.finish(reach=.05)
def f_candyapple():
    keep=Model.finish;Model.finish=lambda s,**k:s
    try:m=apple('f_candyapple')
    finally:Model.finish=keep
    for ob,*_ in m.parts[1:3]:bpy.data.objects.remove(ob)
    m.parts=[m.parts[0]]+m.parts[3:]
    _recolor(m,lambda c,co,n:lerp(C(0x9c0c1c),C(0xf0283a),sstep(.0,.12,co.y)) if c[1]<.6 else C(0xffe4e0))
    n=30;m.loft([[V3(r*math.sin(a),y+0,r*math.cos(a)) for a in[TAU*j/n for j in range(n)]] for r,y in((.05,.0),(.072,.0),(.078,.003),(.070,.007),(.06,.011),(.045,.016))],hexc(0xd01a2c),angle=70)
    m.tube([(0,.095,0),(.004,.255,.002)],.0062,8,mixp(0xc79a60,0xe8c690,60),angle=50)
    m.tube(spline([(0,.168,.006),(.030,.190,.010),(.044,.172,.016),(.0,.168,.008)],4),.0036,6,hexc(0xf4ead0));m.tube(spline([(0,.168,.006),(-.030,.190,.010),(-.044,.172,.016),(.0,.168,.008)],4),.0036,6,hexc(0xf4ead0))
    r=random.Random(3)
    for i in range(34):                                 # nibbed nuts about the foot
        a=r.random()*TAU;y=r.uniform(.016,.038);rr=lerp(.062,.0775,sstep(.012,.045,y));m.box((.006,.005,.0045),hexc(r.choice((0xd9a55c,0xf0cf90))),bevel=0,M=TR(rr*math.sin(a),y,rr*math.cos(a))@RY(r.random()*3)@RX(r.random()*3),ao=.4)
    return m.finish(reach=.04)
def f_feast():
    m=Model('f_feast')                                  # the board, groaning
    m.loft([[V3(.250*k*q.x,y,.170*k*q.z) for q in ringpts(0,1,1,36,3.2)] for y,k in((0,.96),(.004,1),(.014,1),(.018,.97))],lambda co,n,t:lerp(C(0x7a4a28),C(0xb98050),.5+.4*math.sin(co.z*190+2*noise(co,9))),angle=40)
    keep=Model.finish;Model.finish=lambda s,**k:s
    try:kids=[(f_roastduck(),TR(-.02,.017,-.030)@RY(.5)@Matrix.Scale(.86,4)),(base_bread(1.3,(-.05,.035)),TR(.165,.017,.030)@RY(1.25)@Matrix.Scale(.60,4)),(apple('_a'),TR(-.195,.017,.045)@Matrix.Scale(.42,4)),(pear(),TR(-.180,.017,-.060)@Matrix.Scale(.42,4)),(cheese(),TR(.075,.017,.108)@RY(.2)@Matrix.Scale(.42,4)),(d_wine(),TR(.185,.017,-.090)@Matrix.Scale(.80,4))]
    finally:Model.finish=keep
    for k,M in kids:
        inv=M.inverted()
        for ob,p,z,ao in k.parts:ob.data.transform(M);m.parts.append((ob,(lambda co,n,t,p=p,inv=inv:p(inv@co,n,t)),z,ao))
    for i in range(16):r=random.Random(i);ball(m,.0088,hexc((0x5a2a6a,0x7a3a88)[i%2]),M=TR(-.105+r.uniform(-.030,.030),.026+.012*(i%3),.118+r.uniform(-.018,.018)),seg=8,rows=6)
    leafy(m,TR(-.105,.050,.118)@RY(1),.032,.013)
    return m.finish(reach=.05)
# ---- tools and lights; zones as the weapons use them
def hoe():
    m=Model('hoe');shaft(m,-.255,.925,lambda v:.0180-.002*math.sin(v*3),wob=.0025,n=13,seg=10);ball(m,.0215,woodz(),zone=1,M=TR(0,-.258,0),seg=12,rows=7)
    m.lathe([(.0190,.80),(.0225,.805),(.0225,.825),(.0205,.83),(.0215,.905),(.0225,.925),(.012,.940),(0,.942)],12,zg(.72,.95,.80,.93),zone=0,angle=38)
    m.tube(spline([(0,.915,.010),(0,.945,.030),(0,.955,.058),(0,.945,.082)],4),lambda u:.0115-.003*u,8,flat(.88),zone=0,angle=60)
    R=[]                                                # blade hangs off the neck, toward +Z then down
    for u in(0,.12,.35,.6,.85,1):
        w=lerp(.052,.090,u**.8);y=.955-.128*u;z=.080+.020*math.sin(u*1.8);T=lerp(.0060,.0006,u);R.append([V3(-w,y,z),V3(-w*.5,y,z+T+.003),V3(0,y,z+T+.004),V3(w*.5,y,z+T+.003),V3(w,y,z),V3(w*.5,y,z-T),V3(0,y,z-T),V3(-w*.5,y,z-T)])
    m.loft(R,lambda co,nn,t:lerp(.86,1.0,sstep(.95,.88,co.y))+.32*sstep(.850,.832,co.y)+.08*noise(co,30),zone=0,angle=30)
    for s in(1,-1):stud(m,TR(s*.022,.937,.093)@RX(math.pi/2),.0055,zone=0)
    stud(m,Fz(.865,.0205),.0048,zone=0);grip(m,-.115,.115,.0178,9,sw=.0006,deep=.0024,sub=4,seg=12)
    return m.finish(reach=.05)
def broom():
    m=Model('broom');shaft(m,-.255,.90,lambda v:.0172-.0015*math.sin(v*3),wob=.003,n=13,seg=9)
    r=random.Random(4);n=54
    for i in range(n):                                  # birch twigs, splayed and uneven
        a=i*2.39996;q=math.sqrt((i+.5)/n);L=r.uniform(.30,.36)-.03*q;b=V3(.030*q*math.cos(a),.86,.030*q*math.sin(a));d=V3(math.cos(a),0,math.sin(a));P=[b,b+d*.010*q+V3(0,.09,0),b+d*(.052*q)+V3(r.uniform(-.006,.006),.21,r.uniform(-.006,.006)),b+d*(.090*q)+V3(r.uniform(-.012,.012),L,r.uniform(-.012,.012))];m.tube(P,lambda u:.0058*(1-.72*u),4,(lambda c:lambda co,nn,t:c*lerp(.72,1.15,sstep(.88,1.15,co.y)))(C(r.choice((0xc9973e,0xe3b95c,0xa87a34)))),angle=60,ao=.8)
    for y,q in((.895,.0400),(.925,.0425),(.955,.0455)):
        for k in(-.0042,0,.0042):m.lathe([(q+.0024*math.cos(u),y+k+.0024*math.sin(u)) for u in[TAU*j/5 for j in range(6)]],18,hexc((0xb4382f,0xd8b06a,0xb4382f)[int(k/.0042)+1]),angle=80)
    m.lathe([(.018,.835),(.036,.856),(.040,.880),(.030,.89)],16,mixp(0xa87a34,0xd9ad54,50),angle=60);m.tube(spline([(0,-.235,.018),(.020,-.262,.012),(.0,-.292,0),(-.020,-.262,-.006),(0,-.235,.018)],4),.0030,5,hexc(0xb4382f));return m.finish(reach=.05)
def torch():
    m=Model('torch');shaft(m,-.105,.40,lambda v:.0165+.0070*v,wob=.002,n=8,seg=9)
    m.lathe([(.024,.352),(.0345,.366),(.0440,.400),(.0465,.440),(.0430,.472),(.030,.486),(0,.488)],14,lambda co,n,t:lerp(C(0x2a1a14),C(0x5a3a26),.5+.5*math.sin(co.y*260+math.atan2(co.x,co.z)*2)),angle=70)
    for k in range(4):m.tube([V3((.0365+.010*math.sin(math.pi*(u*.8+.1)))*math.sin(u*TAU*1.0+k*1.57),.366+.100*u,(.0365+.010*math.sin(math.pi*(u*.8+.1)))*math.cos(u*TAU*1.0+k*1.57)) for u in[i/12 for i in range(13)]],.0042,5,hexc(0x7a5436),squash=1.6,angle=70)
    for y in(.345,.358):band(m,y,.0255,.010,zone=None,paint=hexc(0x565a66))
    for k in range(3):a=TAU*k/3;m.tube([V3(.027*math.sin(a),.352,.027*math.cos(a)),V3(.0485*math.sin(a),.392,.0485*math.cos(a)),V3(.0535*math.sin(a),.448,.0535*math.cos(a)),V3(.0465*math.sin(a),.494,.0465*math.cos(a))],lambda u:.0046-.0015*u,5,hexc(0x565a66),angle=60)
    for q,h,c0,c1,tw in((1,.185,0xff6a14,0xffa028,0),(.68,.140,0xffa824,0xffd84a,.6),(.38,.092,0xffe67a,0xfff8d0,1.2)):     # three tongues of flame, nested
        R=[]
        for i in range(12):
            u=i/11;rr=.050*q*(math.sin(math.pi*min(1,(u*.86+.14))**.75))**.9*(1-.25*u)+.0004;c=V3(.012*math.sin(u*4+tw)*u,.462+h*u+.012*(1-q),.010*math.cos(u*4+tw)*u);R.append([c+V3(rr*(1+.20*u*math.sin(3*a+u*4+tw))*math.sin(a),.026*u*(1-u)*math.sin(3*a+tw)*2,rr*(1+.20*u*math.sin(3*a+u*4+tw))*math.cos(a)) for a in[TAU*j/12 for j in range(12)]])
        for zz in((0,) if q==1 else (1,-1)):m.loft(R,lambda co,n,t,c0=c0,c1=c1,h=h:lerp(C(c1),C(c0),sstep(.47,.47+h,co.y)),angle=80,ao=0,M=TR(0,0,zz*(.022 if q>.5 else .040)))
    grip(m,-.088,.090,.0172,7,sw=.001,deep=.0024,sub=4,seg=12);return m.finish(reach=.04)
def lantern_(name,lit=1,small=0):
    m=Model(name);Z=-.165 if not small else 0;ir=hexc(0x3f4350);br=hexc(0xd9a441)
    # hexagonal storm lantern, hung from its ring at the origin
    y=lambda v:v-.335
    H=lambda r,h,rot=0:[V3(r*math.sin(TAU*j/6+rot),y(h),r*math.cos(TAU*j/6+rot)) for j in range(6)]
    m.loft([H(.060,0),H(.066,.006),H(.066,.020),H(.054,.028)],lambda co,n,t:C(0x3f4350)*1.05,angle=25);m.lathe([(.040,y(.026)),(.036,y(.040)),(.030,y(.044)),(0,y(.044))],14,br,angle=40)
    m.loft([H(.056,.184),H(.074,.190),H(.072,.200),H(.040,.232),H(.030,.236),H(.030,.248),H(.036,.252),H(.020,.264)],lambda co,n,t:C(0x474c5a)*lerp(.85,1.25,sstep(y(.18),y(.26),co.y)),angle=25)
    for j in range(6):
        a=TAU*j/6;P=lambda r,h:V3(r*math.sin(a),y(h),r*math.cos(a));m.tube([P(.0585,.022),P(.0625,.105),P(.0595,.190)],.0052,5,ir,angle=50);ball(m,.0066,br,M=TR(*P(.074,.194)),seg=7,rows=5)
        b=a+TAU/12;ap=math.cos(TAU/12);g=[V3(rr*ap*math.sin(b)+s*w*math.cos(b),y(h),rr*ap*math.cos(b)-s*w*math.sin(b)) for rr,h,s,w in((.0570,.030,-1,.0262),(.0570,.030,1,.0262),(.0605,.105,1,.0278),(.0575,.184,1,.0262),(.0575,.184,-1,.0262),(.0605,.105,-1,.0278))]
        ob=m.mesh([p for p in g],[(0,1,2,5),(5,2,3,4)],(lambda co,n,t:lerp(C(0xffd672),C(0xff9c30),sstep(y(.10),y(.185),co.y))*1.0 if lit else lerp(C(0x9fb6bc),C(0x6c868e),sstep(y(.05),y(.18),co.y))),angle=60,ao=0)
        if ob.data.polygons[0].normal.dot(V3(math.sin(b),0,math.cos(b)))<0:ob.data.flip_normals()
        if lit:                                          # the flame, seen through every pane
            c=V3(.0612*ap*math.sin(b),0,.0612*ap*math.cos(b));ux=V3(math.cos(b),0,-math.sin(b))
            for k,cc,e in((1,0xfff3b8,.0008),(.5,0xffffff,.0016)):
                V=[c*(1+e*20)+ux*x*k+V3(0,y(.092+(h-.092)*k),0) for x,h in((0,.146),(.0085,.108),(.0095,.086),(.0055,.070),(0,.066),(-.0055,.070),(-.0095,.086),(-.0085,.108))];o2=m.mesh(V,[tuple(range(8))],hexc(cc),angle=180,ao=0)
                if o2.data.polygons[0].normal.dot(c)<0:o2.data.flip_normals()
    for h in(.060,.150):m.loft([H(.0632,h-.003),H(.0665,h-.002),H(.0665,h+.002),H(.0632,h+.003)],br,caps=False,angle=30)
    m.lathe([(.0125+.0032*math.cos(q),.0032*math.sin(q)) for q in[TAU*i/6 for i in range(7)]],14,ir,M=TR(0,y(.275),0)@RX(math.pi/2),angle=80)
    m.tube(spline([(-.052,y(.205),0),(-.050,y(.262),0),(-.026,y(.312),0),(0,y(.328),0),(.026,y(.312),0),(.050,y(.262),0),(.052,y(.205),0)],4),.0036,6,ir,angle=70);m.lathe([(.0080,-.024),(.0088,-.018),(.0088,.018),(.0080,.024)],10,hexc(0x8a5a34),M=TR(0,y(.327),0)@RZ(math.pi/2),angle=40)
    return m
def lantern(): return lantern_('lantern').finish(reach=.03)
def wicklamp():
    m=Model('wicklamp');b,g=C(0x9a6a34),C(0xe0b05c)
    pr=fold([(0,0),(.040,0),(.046,.005),(.030,.014),(.034,.022),(.060,.036),(.066,.052),(.050,.068),(.028,.074)],3)+[(.030,.080),(.018,.090),(.007,.096),(.009,.102),(0,.108)];m.lathe(pr,28,lambda co,n,t:lerp(b,g,sstep(0,.09,co.y)),angle=50)
    m.tube(spline([(.050,.050,0),(.082,.056,0),(.104,.070,0),(.114,.078,0)],4),lambda u:.0185-.0085*u,10,lambda co,n,t:lerp(b,g,sstep(.03,.08,co.y)),angle=70);m.lathe([(.0125,-.002),(.0135,.003),(.0095,.004),(.0085,-.003),(0,-.003)],12,lambda co,n,t:g if math.hypot(co.x-.115,co.z)>.009 else C(0x241a18),M=TR(.115,.079,0),angle=40);m.tube([(.115,.076,0),(.118,.090,0)],.0030,5,hexc(0x3a2c28))
    m.tube(spline([(-.056,.060,0),(-.088,.078,0),(-.104,.056,0),(-.086,.034,0),(-.060,.040,0)],4),.0056,8,lambda co,n,t:g,angle=70)
    for a in(.5,2.6,4.7):m.tube([V3(.0655*math.sin(a+.10*q),.052+.009*math.cos(q),.0655*math.cos(a+.10*q)) for q in[TAU*i/10 for i in range(11)]],.0016,4,hexc(0x4f8f8a),ao=0)
    return m.finish(reach=.03)
def rod():
    m=Model('rod');n=16
    m.tube([V3(0,lerp(-.20,1.60,u),.030*u**3) for u in[i/n for i in range(n+1)]],lambda u:.0145-.0110*u,8,lambda co,nn,t:lerp(.75,1.2,.5+.5*math.sin(co.y*42)),zone=1,angle=60)
    for y in(.32,.62,.92,1.20,1.42):q=(y+.2)/1.8;band(m,0,.0150-.0105*q,.010,M=TR(0,y,.030*q**3),seg=10);m.lathe([(.0060+.0014*math.cos(k),.0014*math.sin(k)) for k in[TAU*i/5 for i in range(6)]],10,flat(1.05),zone=2,M=TR(0,y,.030*q**3+.018)@Matrix.Scale(1.05-.4*q,4),angle=80)
    grip(m,-.180,.085,.0155,13,sw=.0025,deep=.0022,sub=4,seg=12,paint=C(0xc79a62));band(m,.092,.0180,.012);m.lathe([(0,-.212),(.015,-.210),(.019,-.200),(.016,-.188)],12,flat(1.0),zone=2,angle=40)
    M=TR(0,.150,.040)@RZ(math.pi/2)                     # brass reel, line, float and hook
    m.lathe([(0,-.017),(.030,-.017),(.032,-.013),(.030,-.011),(.013,-.010),(.013,.010),(.030,.011),(.032,.013),(.030,.017),(0,.017)],20,flat(1.05),zone=2,M=M,angle=35);m.lathe([(.013,-.0095),(.022,-.0085),(.0235,0),(.022,.0085),(.013,.0095)],16,hexc(0xf0ead8),M=M,angle=60);m.box((.014,.030,.018),flat(.9),zone=2,bevel=.003,M=TR(0,.150,.014));m.tube([(-.018,.150,.040),(-.026,.150,.040),(-.028,.166,.052),(-.028,.176,.058)],.0030,5,flat(1),zone=2);ball(m,.0078,woodz(),zone=1,M=TR(-.036,.176,.058),seg=9,rows=6)
    tip=V3(0,1.60,.030);m.tube([V3(0,.172,.044)]+[V3(0,y,.030*((y+.2)/1.8)**3+.0165) for y in(.32,.62,.92,1.20,1.42)]+[tip],.0011,3,hexc(0xf6f2e6),ao=0)
    m.tube([tip,V3(0,1.30,.066),V3(0,1.02,.070),V3(0,.94,.066)],.0011,3,hexc(0xf6f2e6),ao=0);m.lathe(fold([(0,-.026),(.010,-.012),(.0135,0),(.009,.016),(.003,.026),(0,.034)],2),12,lambda co,n,t:C(0xd8322a) if co.y>1.02 else C(0xfaf4e4),M=TR(0,1.02,.070),angle=70);m.tube(spline([(0,.945,.066),(0,.925,.066),(0,.912,.073),(0,.922,.080)],3),.0018,4,hexc(0xb8c0cc),ao=0)
    return m.finish(reach=.03)
