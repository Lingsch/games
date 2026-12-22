from named import *
C=srgb
def mixp(a,b,f,s=0,lo=-.25,hi=.3): A,B=C(a),C(b); return lambda co,n,t:lerp(A,B,sstep(lo,hi,noise(co,f,s)))
def fold(p,n=3): return [(max(0,q.x),q.y) for q in spline(p,n)]
def leafy(m,M,L=.05,W=.012,a=0x4f7d2c,b=0x9cc04a):
    n=8;R=[]
    for i in range(n):
        u=i/(n-1);w=W*math.sin(math.pi*min(1,u**.72))**.85+.0004;c=V3(0,.4*L*math.sin(u*2.4)-.25*L*u*u,L*u);R.append([c+V3(-w,.3*w,0),c,c+V3(w,.3*w,0),c-V3(0,.0012,0)])
    m.loft(R,lambda co,nn,t:lerp(C(a),C(b),.5+.5*nn.y)*(1.12 if t in(1,2) else .92),M=M,angle=50,ao=.5)
def wrap_on(m,prof,a0,y0,da,h,col):       # painted highlight that hugs a lathe
    def on(a,y):
        i=max([k for k in range(len(prof)-1) if prof[k][1]<=y<=prof[k+1][1]] or [0]);d=prof[i+1][1]-prof[i][1] or 1;r=lerp(prof[i][0],prof[i+1][0],(y-prof[i][1])/d)+.0008;return V3(r*math.sin(a),y,r*math.cos(a))
    k=16;V=[on(a0,y0)]+[on(a0+da*math.cos(TAU*j/k)+.1*da*math.sin(TAU*j/k),y0+h*math.sin(TAU*j/k)) for j in range(k)]
    ob=m.mesh(V,[(0,1+j,1+(j+1)%k) for j in range(k)],hexc(col),angle=180,ao=0)
    if ob.data.polygons[0].normal.dot(V3(math.sin(a0),0,math.cos(a0)))<0:ob.data.flip_normals()
# ---- the shop's other two crates
def pear():
    m=Model('pear');pr=fold([(0,.006),(.012,.002),(.030,.001),(.062,.016),(.082,.048),(.082,.078),(.066,.110),(.045,.138),(.034,.160),(.022,.174),(.008,.176),(0,.172)],2)
    g,y,bl,ru=C(0x8fae3a),C(0xd6d65a),C(0xd98a4a),C(0x8c7434)
    def sk(co,n,t):
        a=math.atan2(co.x,co.z);c=lerp(g,y,sstep(.02,.13,co.y));c=lerp(c,bl,.55*sstep(.3,1,math.cos(a-.9))*sstep(.02,.07,co.y)*sstep(.15,.09,co.y));c=lerp(c,ru,.6*sstep(.155,.176,co.y));return lerp(c,ru,.45*sstep(.22,.42,noise(co,85)))
    f=lambda v,a:V3(v.x*(1+.03*math.cos(3*a))+.010*sstep(.09,.18,v.y),v.y,v.z*(1+.02*math.cos(2*a+1)))
    m.lathe(pr,28,sk,f,angle=75);m.tube(spline([(.009,.168,0),(.012,.186,0),(.022,.202,.002)],4),lambda u:.0040+.0022*u**4,8,grad(0x4a2c1c,0x8a5b34,.17,.2),angle=45);leafy(m,TR(.012,.184,0)@RY(1.2),.058,.016);wrap_on(m,pr,.70,.082,.17,.013,0xfaf6c8);return m.finish(reach=.05)
def orange():
    m=Model('orange');pr=fold([(0,.004),(.020,.003),(.050,.016),(.080,.050),(.088,.085),(.078,.124),(.050,.152),(.020,.162),(.007,.158),(0,.157)],2)
    a_,b_=C(0xd8641a),C(0xf9a035)
    def sk(co,n,t):c=lerp(a_,b_,sstep(.01,.15,co.y));return c*(1+.16*noise(co,120))
    m.lathe(pr,30,sk,lambda v,a:v*(1+.008*noise(v,70)),angle=80);m.lathe([(.0095,.156),(.0100,.161),(.0060,.1645),(0,.165)],5,hexc(0x5e7a30),angle=35);m.tube([(0,.160,0),(.002,.172,0)],.0032,6,hexc(0x6a4a2a))
    leafy(m,TR(0,.163,0)@RY(1.1),.062,.017);leafy(m,TR(0,.163,0)@RY(-1.3),.045,.013);wrap_on(m,pr,.72,.108,.17,.012,0xffe2b4);return m.finish(reach=.05)
# ---- fish: one body, many cooks
def fish(name,L,H,back,belly,fin,stripe=None,eye=True,snout=0,cooked=None,wrap=False,split=False):
    m=Model(name);n=26;seg=16;A,B,Fc=C(back),C(belly),C(fin);R=[]
    prof=lambda u:(math.sin(math.pi*min(1,(u*(1-snout*.3)+snout*.10)/.78)**.62)**.8 if u<.78 else 1)*H*(1 if u<.45 else lerp(1,.20,sstep(.45,.93,u))) if u<.45 else H*lerp(1,.20,sstep(.42,.93,u))
    def h_(u): 
        q=math.sin(math.pi*.5*min(1,(u/.40)))**(.75+snout*.5);return H*(max(.10,q) if u<.40 else lerp(1,.20,sstep(.42,.95,u)))
    th=.42
    for i in range(n+1):
        u=i/n;h=h_(u);z=lerp(-L*.46,L*.36,u);b=.035*L*math.sin(u*5+.6);R.append([V3(h*math.cos(a)+b,max(.0012,h*th*math.sin(a)*(1 if math.sin(a)>0 else .8)+H*th*.8),z) for a in[TAU*j/seg for j in range(seg)]])
    def sk(co,nn,t):
        u=(co.z+L*.46)/(L*.82);b=.035*L*math.sin(u*5+.6);q=(co.x-b)/max(.004,h_(max(0,min(1,u))));c=lerp(B,A,sstep(-.55,.35,q));c=c*(1+.12*math.sin(co.z*520/ (L/.34))*math.cos(co.x*430/(L/.34))*sstep(.2,.3,u))
        if stripe is not None:c=lerp(c,C(stripe),.8*sstep(.35,.85,math.sin(u*34+q*1.2))*sstep(-.5,.1,q)*sstep(.2,.28,u))
        if u<.235:c=lerp(c,A*.8,.35)
        c=lerp(c,A*.55,.8*math.exp(-((u-.235-.02*math.cos(q*2))/.010)**2))
        if cooked:
            k=(co.z*.8+co.x)/L*17;c=lerp(c,C(0x3c2013),.85*sstep(.72,.9,math.sin(k*1.9))*sstep(.0,.4,nn.y));c=lerp(c,C(0xd58a3c),.25)
        return c
    m.loft(R,sk,angle=70,ao=.6);y=H*th*.8;be=lambda u:.035*L*math.sin(u*5+.6)
    fr=lambda co,nn,t:Fc*(1.15 if (t%2) else .82)
    x0=be(1);z0=L*.35;T=[]                         # tail
    for q in[lerp(-1,1,j/8) for j in range(9)]:T.append((V3(x0+H*.18*q,y,z0),V3(x0+H*1.0*q,y+.003*math.cos(q*9),z0+L*(.105+.06*abs(q)))))
    m.loft([[a+V3(0,.0016,0),b+V3(0,.0012,0),b-V3(0,.0012,0),a-V3(0,.0016,0)] for a,b in T],lambda co,nn,t:Fc*(1.1 if int((co.x-x0)/H*9+40)%2 else .84),angle=40)
    def finx(u0,u1,s,ln):                        # dorsal and belly fins
        P=[]
        for i in range(8):
            v=i/7;u=lerp(u0,u1,v);x=be(u)+s*h_(u)*.92;k=ln*math.sin(math.pi*min(1,.18+v*.80))**.6;z=lerp(-L*.46,L*.36,u);P.append([V3(x,y+.0015,z),V3(x+s*k,y+.001,z+k*.45),V3(x+s*k,y-.001,z+k*.45),V3(x,y-.0015,z)])
        m.loft(P,lambda co,nn,t:Fc*(1.1 if int(co.z/L*70+400)%2 else .85),angle=40,ao=.6)
    if snout<.5:finx(.30,.66,1,H*.52)
    finx(.70,.86,1,H*.34);finx(.66,.82,-1,H*.36)
    yy=H*th*1.62;P=[[V3(be(.3)-H*.12+w,yy-.004+.004*u,lerp(-L*.46,L*.36,.27)+u*L*.13) for w in(-.35*H*(.35+.65*u),0,.35*H*(.35+.65*u))]+[V3(be(.3)-H*.12,yy-.006,lerp(-L*.46,L*.36,.27)+u*L*.13)] for u in(0,.35,.7,1)];m.loft(P,lambda co,nn,t:Fc*1.05,angle=40,ao=.5)
    if eye:
        ex,ez=be(.12)+H*.22,lerp(-L*.46,L*.36,.12);r=H*.155;ey=H*th*.8+h_(.12)*th*math.sqrt(max(.1,1-(.22*H/h_(.12))**2))
        m.lathe([(r,-.001),(r,.002),(r*.8,.0035),(0,.0040)],12,hexc(0xf2e2a0 if not cooked else 0xf4f0e4),M=TR(ex,ey-.0012,ez),angle=50,ao=.2);m.lathe([(r*.55,0),(r*.5,.0014),(0,.0018)],10,hexc(0x18141c),M=TR(ex,ey+.0022,ez),ao=0)
    return m
def f_fish(): return fish('f_fish',.36,.062,0x5a7a3a,0xf0e2b0,0xd8683a,stripe=0x2f4a28).finish(reach=.04)
def f_pike(): return fish('f_pike',.54,.052,0x4c6a44,0xe6e2b4,0xb0703a,stripe=0xc8cf86,snout=1).finish(reach=.04)
def f_grilled():
    m=fish('f_grilled',.36,.060,0x9a5a28,0xe2a95a,0x7a4320,cooked=1)
    for z,x in((-.02,.012),(.045,-.004)):
        m.lathe([(0,-.0025),(.019,-.0025),(.0205,0),(.019,.0025),(0,.0025)],16,lambda co,n,t,q=V3(x,.050,z):C(0xf2cf3a) if (co-q).length>.0165 else C(0xfdf2b0) if int(math.atan2(co.x-q.x,co.z-q.z)/TAU*8+16)%1==0 else C(0xf7e27a),M=TR(x,.050,z)@RX(.12),angle=40)
    for q in((.02,-.075,.4),(-.02,.09,2.2)):herb(m,q[0],q[1],q[2],1.3,.049)
    return m.finish(reach=.04)
def f_saltcod():
    m=Model('f_saltcod')                           # split, dried stiff, tail on
    O=[(0,-.20),(.030,-.205),(.075,-.165),(.105,-.09),(.100,0),(.070,.075),(.036,.130),(.020,.155),(.062,.215),(.030,.205),(0,.180)];P=O+[(-x,z) for x,z in O[-2:0:-1]];n=len(P);f=(1,.72,.4,.12)
    top=[[V3(x*k,.010+.016*(1-k)*0+.014*abs(x*k)/.1+.004*math.sin(z*40),z*k if k==1 else z*lerp(1,k,.75)) for x,z in P] for k in f]
    def sk(co,nn,t):
        c=lerp(C(0xf3e6c4),C(0xd2ac6c),sstep(.45,1,abs(co.x)/.1)+.25*noise(co,30));c=lerp(c,C(0xa87a44),.7*math.exp(-(co.x/.004)**2));c=lerp(c,C(0xb58c58),.5*sstep(.7,1,math.sin(co.z*140+abs(co.x)*160)));return lerp(c,C(0xffffff),.75*sstep(.24,.4,noise(co,70)))
    m.loft(top,sk,angle=60);m.loft([[p-V3(0,.008,0) for p in top[0]],[V3(p.x*.5,.001,p.z*.6) for p in top[0]]],hexc(0xe6d0a0),angle=60)
    m.loft([top[0],[p-V3(0,.008,0) for p in top[0]]],hexc(0xb99258),caps=False,angle=50)
    for i in range(9):
        z=-.14+.028*i;l=.070-.0045*i
        for s in(1,-1):m.tube([V3(s*.004,.0145,z),V3(s*l*.55,.022,z+.012),V3(s*l,.029,z+.020)],lambda u:.0014*(1-.6*u),4,hexc(0xfff6e0),ao=0)
    r=random.Random(2)
    for i in range(22):x,z=r.uniform(-.07,.07),r.uniform(-.14,.08);m.box((.0055,.0045,.0055),hexc(0xffffff),bevel=0,M=TR(x,.0165+.15*abs(x),z)@RY(r.random()*3),ao=.3)
    m.tube(spline([(.0,.018,.150),(.028,.030,.165),(.010,.036,.205),(-.026,.026,.170),(0,.018,.150)],4),.0026,5,hexc(0xb98d4e));return m.finish(reach=.04)
def eel(name,a,b,cooked=0):
    m=Model(name);P=[]
    for i in range(46):
        u=i/45;an=u*TAU*1.45;r=lerp(.040,.108,u);P.append(V3(r*math.sin(an),.020+.004*math.sin(u*9)+(.012*sstep(.85,1,u)),r*math.cos(an)))
    P=P[::-1];A,B=C(a),C(b);path=P
    def rad(u):return .0215*(math.sin(math.pi*.5*min(1,u/.07+.25))**.7 if u<.06 else lerp(1,.12,u**2.2))
    def sk(co,n,t):
        c=lerp(B,A,sstep(-.5,.3,n.y));
        if cooked:c=lerp(c,C(0xf0b050),.35*sstep(.55,.95,n.y));c=c*(1+.2*math.sin(math.atan2(co.x,co.z)*34))
        else:c=lerp(c,A*1.6,.35*sstep(.2,.4,noise(co,60)))
        return c
    m.tube(P,rad,10,sk,squash=1.0,angle=80)
    R=[]                                          # the long fin
    for i in range(12,46):
        u=i/45;p=P[i];h=.010*math.sin(math.pi*min(1,(u-.26)/.74*.9+.05))**.5;o=V3(p.x,0,p.z).normalized();q=p+V3(0,rad(u)*.92,0);R.append([q-o*.001,q+V3(0,h,0),q+o*.001])
    m.loft(R,lambda co,n,t:A*1.5 if int(math.atan2(co.x,co.z)*20+90)%2 else A*1.1,angle=40,ao=.5)
    h=P[1];t=(P[0]-P[3]).normalized();sd=V3(t.z,0,-t.x)
    for s in(1,-1):ball(m,.0042,hexc(0xf0d060 if not cooked else 0xf4f0e4),M=TR(*(h+sd*s*.0095+V3(0,.0090,0)-t*.004)),seg=8,rows=5,ao=0);ball(m,.0023,hexc(0x14101a),M=TR(*(h+sd*s*.0110+V3(0,.0118,0)-t*.002)),seg=6,rows=4,ao=0)
    if cooked:
        for an in(.9,3.0,5.0):herb(m,.075*math.sin(an),.075*math.cos(an),an,1.1,.041)
        m.tube([V3(.105*math.cos(q),.026+.004*math.sin(q*3),.012+.0*q) if 0 else V3(-.060+.024*math.sin(q),.030+.024*math.cos(q)*.9,.0) for q in[TAU*i/14 for i in range(15)]],.0024,5,hexc(0xc99c5a))
    return m.finish(reach=.04)
def f_eel(): return eel('f_eel',0x39452f,0xc9bc80)
def f_smokedeel(): return eel('f_smokedeel',0x7a3a18,0xc07a34,1)
def f_spicefish():
    m=fish('_x',.34,.054,0xb5552a,0xf0b060,0x8a3a1c,cooked=1);m.name='f_spicefish';G,H=C(0x3f7a35),C(0x86b24a)
    R=[]                                          # broad leaf, folded over the middle
    for i in range(13):
        u=i/12;z=lerp(-.050,.135,u);w=.074*(1-.45*u**2)*(.93+.07*math.cos(i*2.6));R.append([V3(w*math.sin(a),.026+.031*math.cos(a)*(1-.25*u),z+.006*math.sin(a*3)) for a in[lerp(-2.0,2.0,j/12) for j in range(13)]])
    def lf(co,nn,t):c=lerp(G,H,.5+.5*math.sin(co.z*260+abs(co.x)*190));return lerp(c,C(0xd9e08a),.8*math.exp(-(co.x/.003)**2)) if nn.y>-.2 else c*.7
    m.loft([r+[p-V3(p.x*.035,.0015,0) for p in r[::-1]] for r in R],lf,angle=50)
    for z in(-.022,.050):m.tube([V3(.0755*math.sin(q)*(1-.13*(z>0)),.0265+.034*math.cos(q),z) for q in[lerp(-2.1,2.1,i/14) for i in range(15)]],.0027,5,hexc(0xd9b878),angle=80)
    for s in(1,-1):m.tube(spline([(0,.060,.050),(s*.014,.071,.054),(s*.024,.062,.058),(0,.060,.050)],3),.0022,5,hexc(0xd9b878))
    r=random.Random(4)
    for i in range(14):m.lathe([(.0045,-.001),(.0050,.0012),(.0028,.0012),(.0024,-.001)],7,hexc((0xd8281e,0xf0a020)[i%2]),M=TR(r.uniform(-.018,.018),.0375,r.uniform(-.105,-.060))@RX(r.uniform(-.3,.3)),angle=40,ao=.3)
    return m.finish(reach=.04)
# ---- drinks
def tankard(name,foam,wood_=(0x7d4a28,0xb87c48),hoop=0x8d929c,top=0xfff6da):
    m=Model(name);A,B=C(wood_[0]),C(wood_[1])
    n=10
    for i in range(n):                            # staves
        a0,a1=TAU*i/n+.018,TAU*(i+1)/n-.018;sh=(.92,1.08,1.0,.86,1.05)[i%5];R=[]
        for y,r in((0,.072),(.004,.075),(.080,.0665),(.158,.063),(.162,.061)):
            q=[V3(r*math.sin(a),y,r*math.cos(a)) for a in(a0,(a0+a1)/2,a1)];R.append(q+[V3(p.x*.82,p.y,p.z*.82) for p in q[::-1]])
        m.loft(R,lambda co,nn,t,sh=sh:lerp(A,B,.35+.5*sstep(0,.16,co.y)+.25*math.sin(co.x*300+co.y*20))*sh,angle=30)
    m.lathe([(.060,.004),(0,.004)],20,hexc(wood_[0]))
    for y,r in((.026,.0745),(.128,.0650)):m.lathe([(r-.004,y-.009),(r+.0025,y-.008),(r+.0020,y+.008),(r-.005,y+.009)],24,hexc(hoop),angle=35);[stud(m,TR(math.sin(a)*(r+.002),y,math.cos(a)*(r+.002))@RY(a)@RX(math.pi/2),.0036,zone=None,paint=hexc(hoop,1.35),seg=7) for a in(.6,)]
    m.tube(spline([(.062,.136,0),(.098,.142,0),(.118,.112,0),(.112,.066,0),(.090,.034,0),(.070,.030,0)],4),lambda u:.0088-.001*math.sin(u*math.pi),8,lambda co,nn,t:lerp(A,B,.6),squash=1.35,angle=60)
    if foam:
        P=fold([(.0,.150),(.052,.152),(.061,.158),(.0665,.168),(.0645,.179),(.050,.188),(.025,.192),(0,.192)],2);m.lathe(P,24,lambda co,nn,t:lerp(C(top)*.86,C(top),sstep(.155,.185,co.y)),lambda v,a:v*(1+.05*math.sin(a*5+1)*sstep(.15,.17,v.y))+V3(0,.004*math.sin(a*3)*sstep(.16,.18,v.y),0),angle=80)
        r=random.Random(3)
        for i in range(9):a=r.random()*TAU;q=r.uniform(.01,.045);ball(m,r.uniform(.007,.013),hexc(top),M=TR(q*math.sin(a),.189,q*math.cos(a)),seg=8,rows=5,ao=.5)
        m.loft([[V3(.0675*math.sin(.75+w),y,.0675*math.cos(.75+w)) for w in(-k,0,k)]+[V3(.063*math.sin(.75),y,.063*math.cos(.75))] for y,k in((.165,.16),(.145,.11),(.120,.075),(.108,.09),(.100,.03))],hexc(top),angle=80,ao=.2)
    else:m.lathe([(.053,.150),(.030,.1505),(0,.150)],20,hexc(top))
    return m
def f_ale(): return tankard('f_ale',1).finish(reach=.05)
def d_cider():
    m=tankard('d_cider',0,(0x8a5a30,0xc9925a),0xb87a3a,0xe8a030)
    for x,z,a in((.018,.010,.3),(-.022,-.014,2)):m.lathe([(0,-.0025),(.018,-.0025),(.0195,0),(.018,.0025),(0,.0025)],14,lambda co,n,t:C(0xc83a2a) if n.y<.6 else C(0xfbeec2),M=TR(x,.153,z)@RZ(.12),angle=40)
    for q in(-1,1):leafy(m,TR(.050,.158,-.02)@RY(q*.8+1),.034,.009)
    return m.finish(reach=.05)
def d_mead():
    m=Model('d_mead');G,B=C(0xb07a24),C(0xf2c85a)     # a horn on a brass stand
    P=spline([(-.105,.035,0),(-.070,.050,0),(-.020,.075,0),(.030,.115,0),(.060,.168,0)],6);n=len(P)-1
    m.tube(P,lambda u:lerp(.006,.043,u**.9),14,lambda co,nn,t:lerp(C(0x4a3626),C(0xf0e0ba),sstep(-.10,.03,co.x))*(1+.1*math.sin(co.x*230)),angle=75)
    d=(P[-1]-P[-3]).normalized();Q=V3(0,1,0).rotation_difference(d).to_matrix().to_4x4();M=TR(*P[-1])@Q;br=hexc(0xd9a441)
    m.lathe([(.040,-.014),(.0465,-.012),(.0470,.004),(.0440,.007),(.038,.006),(.036,-.006)],20,br,M=M,angle=35);m.lathe([(.037,.0),(0,.0005)],18,grad(0xd98f1c,0xf7c64a,.15,.19),M=M,ao=0);m.tube([P[0]+V3(.004,0,0),P[0]-V3(.012,.004,0)],lambda u:.0085*(1-.8*u),8,br)
    for x,yy in((-.050,.056),(.030,.112)):
        for s in(1,-1):m.tube(spline([(x,yy-.018,s*.012),(x,.030,s*.026),(x+.004,.004,s*.044)],4),.0050,6,br,angle=70);ball(m,.0070,br,M=TR(x+.004,.006,s*.046),seg=9,rows=6)
    r=random.Random(1)
    for i in range(5):a=i*1.3;ball(m,.0045,hexc(0xffe9a8),M=M@TR(.022*math.cos(a),.0015,.022*math.sin(a)),seg=7,rows=4,ao=0)
    return m.finish(reach=.04)
def d_milk():
    m=Model('d_milk');pr=fold([(0,0),(.042,0),(.050,.006),(.064,.040),(.066,.070),(.052,.105),(.041,.125),(.042,.142),(.053,.158)],3);inn=[(.048,.158),(.037,.142),(.036,.134)]
    g=lambda co,n,t:lerp(C(0xf6efe0),C(0x4a7ab0),.9*(sstep(.052,.055,co.y)*sstep(.074,.071,co.y) if int(math.atan2(co.x,co.z)/TAU*20+40)%2 else 0)+.85*(sstep(.080,.082,co.y)*sstep(.088,.086,co.y))+.85*(sstep(.040,.042,co.y)*sstep(.048,.046,co.y)))
    m.lathe(pr+inn,40,g,lambda v,a:v+V3(math.sin(a)*.016,.006,math.cos(a)*.016)*sstep(.145,.158,v.y)*math.exp(-((a-math.pi*.75)/.32)**2),angle=60);m.lathe([(.038,.137),(0,.138)],20,hexc(0xfffaf0),ao=.3)
    m.tube(spline([(-.040,.148,.0),(-.075,.146,0),(-.090,.110,0),(-.078,.070,0),(-.062,.060,0)],4),.0075,8,hexc(0xf6efe0),angle=70)
    m.tube(spline([(.010,.1395,-.010),(-.004,.1400,.012),(-.020,.1395,.002),(-.008,.1400,-.016),(.012,.1395,-.018)],4),.0030,5,hexc(0xe8a020),ao=0)     # honey
    m.tube([(.006,.120,.0),(.024,.190,-.012)],.0048,7,woodless(0xb07a48));[m.lathe([(.0095,-.002),(.0110,0),(.0095,.002)],10,hexc(0xc08a50),M=TR(lerp(.010,.0155,k/3),lerp(.135,.155,k/3),-.003)@RZ(-.25)) for k in range(4)]
    return m.finish(reach=.05)
def woodless(h): return lambda co,n,t:C(h)*(1+.15*math.sin(co.y*300+co.x*500))
def cup(name,tea,glaze,band_,steam=0,leaves=0x5c8a3a):
    m=Model(name);G=C(glaze)
    m.lathe([(0,.004),(.050,.004),(.075,.010),(.088,.018),(.086,.021),(.070,.015),(.045,.010),(0,.009)],32,lambda co,n,t:lerp(G,C(band_),.9*sstep(.076,.079,math.hypot(co.x,co.z))*sstep(.086,.084,math.hypot(co.x,co.z))),angle=60)
    pr=fold([(0,.010),(.022,.010),(.026,.014),(.040,.026),(.050,.046),(.054,.070)],3)+[(.0505,.070),(.047,.052),(.042,.050)]
    m.lathe(pr,32,lambda co,n,t:lerp(G,C(band_),.9*sstep(.054,.0555,co.y)*sstep(.063,.0615,co.y)),angle=60);m.lathe([(.0475,.0585),(0,.059)],24,lambda co,n,t:C(tea)*(1+.25*sstep(.038,.046,math.hypot(co.x,co.z))),ao=.4)
    m.tube(spline([(.049,.060,0),(.070,.062,0),(.076,.046,0),(.064,.032,0),(.044,.030,0)],4),.0050,8,hexc(glaze),angle=70)
    for a in(.5,2.4,4.4):leafy(m,TR(.016*math.sin(a),.0592,.016*math.cos(a))@RY(a),.020,.0055,leaves,0xa8c860)
    m.tube([(-.062,.0195,.030),(-.040,.021,.064),(-.030,.022,.080)],.0024,6,hexc(0xc4ccd6));ball(m,.0105,hexc(0xd8e0ea),M=TR(-.066,.0195,.022)@RY(-.5)@Matrix.Diagonal((.8,.3,1.25,1)),seg=10,rows=6)
    return m
def d_tea(): return cup('d_tea',0xa8a83a,0xf2ead6,0x4f8a5a).finish(reach=.04)
def d_smoketea():
    m=cup('d_smoketea',0x4a1c10,0x3a4250,0xd9883a,leaves=0x3a2418);m.lathe([(0,-.0022),(.017,-.0022),(.0185,0),(.017,.0022),(0,.0022)],14,lambda co,n,t:C(0xe07a1c) if abs(n.y)<.6 else C(0xf6b050),M=TR(.034,.069,.030)@RX(.9)@RY(.4),angle=40);return m.finish(reach=.04)
def bottle(name,glass,liquid,label,ink,squat=0,seal=None,wicker=0):
    m=Model(name);w=lerp(.045,.066,squat);h=lerp(.150,.105,squat);G,Q=C(glass),C(liquid)
    pr=fold([(0,.004),(w*.7,.0),(w,.008),(w*1.01,h*.5),(w*.98,h*.86),(w*.72,h*1.08),(.018,h*1.24),(.0155,h*1.40),(.0155,h*1.40+.040)],3)+[(.0205,h*1.40+.042),(.0205,h*1.40+.054),(.012,h*1.40+.056)]
    m.lathe(pr,28,lambda co,n,t:lerp(Q,G,sstep(h*.86,h*.95,co.y))*(1+.25*sstep(h*.80,h*.86,co.y)*sstep(h*.90,h*.86,co.y)),angle=50,ao=.5)
    T=h*1.40+.050;m.lathe([(.0125,T),(.0135,T+.018),(.0120,T+.021),(0,T+.021)],12,mixp(0xb98a58,0xd9b484,90),angle=40)
    if seal:m.lathe([(.0215,T-.022),(.0225,T-.014),(.0220,T+.010),(.0165,T+.024),(0,T+.026)],16,hexc(seal),lambda v,a:v+V3(0,-.007*max(0,math.sin(a*3+1))*(v.y<T-.018),0),angle=55)
    if wicker:
        for i in range(9):
            y=.006+i*.0088;m.lathe([(w*1.01+.0045*math.cos(q),y+.0046*math.sin(q)) for q in[TAU*k/6 for k in range(7)]],24,lambda co,n,t,i=i:C(0xc9995a)*(1.12 if int(math.atan2(co.x,co.z)/TAU*24+48+i)%2 else .78),lambda v,a,i=i:v*(1+.018*math.cos(a*12+i*math.pi)),angle=70)
    else:
        y0,y1=h*.20,h*.74;P=[[V3((w*1.02+.0008)*math.sin(q),y,(w*1.02+.0008)*math.cos(q)) for y in(y0,y0+.004,y1-.004,y1)] for q in[lerp(-.75,.75,i/12) for i in range(13)]];m.loft(P,lambda co,n,t:C(ink) if t in(0,2) else C(label),caps=False,closed=False,angle=20,ao=.3)
    for a0,k in((1.15,.10),(1.42,.03)):
        P=[[V3((w*1.015+.0008)*math.sin(a0+s*k*math.sin(math.pi*lerp(.08,.92,v))**.4),lerp(h*(.16 if not wicker else .78),h*.82,v),(w*1.015+.0008)*math.cos(a0+s*k*math.sin(math.pi*lerp(.08,.92,v))**.4)) for s in(-1,0,1)] for v in[i/8 for i in range(9)]];m.loft(P,hexc(0xf6fff0),caps=False,closed=False,angle=180,ao=0) if not wicker else None
    m.R=w*1.03;m.H=h;return m
def emb(m,pts,y,col,s=1):                       # a flat emblem set on the label
    plate(m,[(x*s,yy*s) for x,yy in pts],0,.0022,hexc(col),bevel=0,M=TR(0,y,m.R),angle=20,ao=.1)
def d_rum():
    m=bottle('d_rum',0x5a3a20,0x6a2a10,0xf0e2ba,0x9c2a24,squat=1,seal=0x9c2a24);emb(m,[(-.003,-.018),(.003,-.018),(.003,.004),(.013,.004),(.013,.009),(.003,.009),(.003,.014),(-.003,.014),(-.003,.009),(-.013,.009),(-.013,.004),(-.003,.004)],m.H*.48,0x2f4a78);m.tube([V3(.017*math.sin(q),m.H*.48-.004-.015*math.cos(q),m.R+.001) for q in[lerp(-1.3,1.3,i/10) for i in range(11)]],.0026,5,hexc(0x2f4a78),ao=0);return m.finish(reach=.04)
def d_whiskey():
    m=bottle('d_whiskey',0xb98a4a,0xc8701c,0xf3e4c0,0x4a2a1a,seal=None);emb(m,[(0,.017),(.005,.005),(.017,.005),(.007,-.003),(.011,-.015),(0,-.008),(-.011,-.015),(-.007,-.003),(-.017,.005),(-.005,.005)],m.H*.47,0xa83a24);return m.finish(reach=.04)
def d_wine():
    m=bottle('d_wine',0x2f4a34,0x24301f,0xf6ecd0,0x7a1f38,seal=0x7a1f38)
    for x,y in((-.009,.008),(0,.008),(.009,.008),(-.0045,0),(.0045,0),(0,-.008)):ball(m,.0052,hexc(0x7a2452),M=TR(x,m.H*.46+y,m.R)@Matrix.Diagonal((1,1,.4,1)),seg=8,rows=5,ao=.1)
    leafy(m,TR(0,m.H*.46+.012,m.R+.001)@RX(-1.2),.015,.006);return m.finish(reach=.04)
def d_palm(): return bottle('d_palm',0xd8d8a0,0xe8dca0,0,0,squat=1,wicker=1).finish(reach=.04)
