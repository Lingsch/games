from a_light import *
HK=lambda cl=.55,leg=.72:h_skirt(cl=cl,leg=leg)
def onSk(t,y,d=.003,roll=0,tilt=.18): return frame(suitmod.SK and V3(math.sin(t)*(suitmod.SK(y)+d)*1.10,y,math.cos(t)*(suitmod.SK(y)+d)*.92),V3(math.sin(t),tilt,math.cos(t)))@RZ(roll)
def P_(t,y,d=.003): r=suitmod.SK(y)+d;return V3(math.sin(t)*r*1.10,y,math.cos(t)*r*.92)
def flap(m,a0,a1,y0,y1,p,edge=None,d=.006,n=6,rows=6,tip=0,rag=0,seed=1,taper=0,er=.0050,hang=None,t=.004):          # a panel lying on the robe's skirt
    H=hang or HK();R_=random.Random(seed);cut=[R_.random()*rag for _ in range(n+1)]
    def P(u,v,o=0): c=(a0+a1)/2;w=(a1-a0)*(1-taper*v);yb=y1-tip*(1-abs(2*u-1))+cut[int(round(u*n))];y=lerp(y0,yb,v);return P_(c+(u-.5)*w,y,d+o)
    us=[j/n for j in range(n+1)];vs=[i/rows for i in range(rows+1)];m.loft([[P(u,v) for u in us]+[P(u,v,-t) for u in us[::-1]] for v in vs],p,caps=True,hang=H,angle=50)
    if edge:m.tube([P(0,v) for v in vs]+[P(u,1) for u in us[1:]]+[P(1,v) for v in vs[::-1][1:]],er,5,edge,hang=H,angle=60)
    return P
def stole(m,p,edge=None,w=.036,x=.075,y1=.50,d=.024,back=False):          # a band round the neck, both ends hanging down the front
    for q in(1,-1):
        T=lambda y:q*x/max(.05,Rt(0,y));A=[V3(q*.098,1.150,-.03),V3(q*.102,1.150,.035),V3(q*.098,1.105,.135)];C=A+[T_(q*.42,1.055,d+.004),T_(q*.44,.98,d+.004),T_(q*.44,.90,d+.004),T_(q*.44,.81,d+.010)]+[P_(q*.36,y,.010) for y in(.74,.64,y1)];C=spline(C,3);H=HK();R=[]
        for i,c in enumerate(C):
            o=V3(c.x,0,c.z).normalized() if c.y<1.09 else V3(c.x*.4,.8,c.z*.6).normalized();s_=V3(o.z,0,-o.x) if c.y<1.09 else V3(o.y if abs(c.x)>.09 and c.z<.06 else .8,-.2*q,-.3*q).normalized();s_=V3(1,0,0) if c.y<1.12 and c.z>.05 else V3(1,-.4*q,0).normalized();R.append([c-s_*w*.5,c+o*.005,c+s_*w*.5,c-o*.002])
        hh=lambda co:h_neck(co) if co.y>1.09 else h_trunk(co) if co.y>.80 else H(co);m.loft(R,p,hang=hh,angle=60)
        if edge:[m.tube([r[k]+V3(0,0,.002) for r in R],.0036,4,edge,hang=hh) for k in(0,2)]
def ropebelt(m,h=0xc8b080,y=.80,t=.12,L=.20,d=.032):
    p=grain(h,None,300);m.tube([T_(a,y,d) for a in[TAU*i/28 for i in range(29)]],.0105,7,p,caps=False);m.tube([T_(a,y-.018,d+.001) for a in[TAU*i/28 for i in range(29)]],.0095,7,p,caps=False);ball(m,.018,p,M=Matrix.Translation(T_(t,y-.008,d+.010)),seg=8,rows=6);H=HK(.4,.4)
    for q,l in((-.02,L),(.05,L*.8)):P=[T_(t+q,y-.02,d+.010),P_(t+q*1.6,y-l*.5,.012),P_(t+q*2.2,y-l,.012)];m.tube(P,.0085,6,p,hang=H);ball(m,.0125,p,M=Matrix.Translation(P[2]),seg=7,rows=5,hang=H)
def c_robe_blue():
    m=Suit('c_robe_blue',neck=1);p=cloth(0x3a62a8);tr=met(0xe0b050);li=lining(0x24407a);robe(m,p,trim=tr,lin=li,sash=cloth(0xe8dcc0),sashh=.050);collar(m,p,trim=tr)
    for k in range(5):y=1.02-.045*k;stud(m,onT(0,y,.030)@RX(pi/2),.0075,zone=None,paint=tr)
    m.tube([T_(0,y,.026) for y in(1.06,.98,.90,.84)],.0042,5,met(0x24407a));buckle(m,0,.80,.036,.018,tr);return m.finish()
def c_robe_grey():
    m=Suit('c_robe_grey',neck=1);p=cloth(0x9a9aa2,.76,1.12,nz=.07);li=lining(0x5a5a64);robe(m,p,lin=li,hem=.13,bell=.030);hooddown(m,p,li,y=1.105);ropebelt(m);pt=cloth(0x7a7488)
    for t,y,r in((.55,.42,.2),(-1.1,.55,-.15)):M=onSk(t,y,.003,r);slab(m,[(-.034,-.030),(.034,-.034),(.030,.034),(-.032,.030)],0,.003,pt,M=M,bevel=.0008,hang=HK());[m.tube([M@V3(x,y0,.003),M@V3(x*1.22,y0*1.22,.002)],.0022,4,hexc(0xe0d8c8),hang=HK()) for x,y0 in((-.030,-.02),(-.030,.0),(-.029,.02),(.030,-.022),(.030,.0),(.028,.022),(-.016,-.030),(.004,-.031),(.018,-.032),(-.014,.031),(.006,.032),(.018,.033))]
    both2(lambda s,g:slab(m,[(-.026,-.026),(.026,-.026),(.026,.028),(-.026,.028)],0,.004,pt,M=onL('fore'+s,pi,.02,.034),bevel=.001,hang=h_limb('fore'+s)));pouch(m,-.8,tone(0x6a4a30));return m.finish()
def c_robe_scholar():
    m=Suit('c_robe_scholar',neck=1);p=cloth(0x5a3a8a,.74,1.18);bk=cloth(0x241e34,.8,1.4);go=met(0xd8b050);wh=cloth(0xf4eee0);robe(m,p,lin=lining(0xb8963a),trim=bk,trimw=.050,bell=.060,r1=.305,open_=.13,under=cloth(0x2e2844),fold=8)
    for q in(1,-1):m.loft([[T_(q*lerp(.12,.42,u),y,.0225) if y>.80 else P_(q*lerp(.13,.40,u),y,.004) for u in(0,.5,1)] for y in(1.075,1.0,.92,.85,.805,.76,.62,.46,.30,.17)],bk,caps=False,closed=False,orient='T',angle=50,hang=lambda co:h_trunk(co) if co.y>.80 else HK()(co))
    both2(lambda s,g:[limb(m,'fore'+s,[(v,lambda t:.012+.060*(v/.86)*(.55+.45*math.cos(t-pi))+.006) for v in(a,a+.10)],bk,n=16) for a in(.12,.34,.56)])
    collar(m,wh,r=.092,y0=1.11,y1=1.18,gap=.30,flare=.016);[m.loft([[V3(q*x,y,z) for x in(.004,.034)] for y,z in((1.110,.128),(1.045,.166),(.985,.170))],wh,caps=False,closed=False,orient='T',hang=h_neck) for q in(1,-1)]
    beltT(m,.80,.034,.030,tone(0x3a2a22));buckle(m,0,.80,.034,.017,go);M=onT(1.05,.755,.070);m.box((.070,.088,.030),tone(0x7a2a2a),bevel=.004,segs=1,M=M);m.box((.062,.080,.022),hexc(0xf0e6cc),bevel=.001,segs=1,M=M@TR(.006,0,0));[m.box((.016,.016,.034),go,bevel=.002,segs=1,M=M@TR(x,y,0)) for x in(-.028,.028) for y in(-.037,.037)];m.tube([T_(1.0,.80,.034),M@V3(-.02,.044,0)],.0035,4,go);m.tube([T_(1.12,.80,.034),M@V3(.02,.044,0)],.0035,4,go);return m.finish()
def c_robe_silk():
    m=Suit('c_robe_silk',neck=1);p=lambda co,n,t:np.minimum(1,lerp(srgb(0xa898d0),srgb(0xf4ecff),sstep(-.5,.8,n.y*.4+n.z*.4+n.x*.3+.12*math.sin(co.y*22+co.x*9))));si=met(0xe8eef8);pk=cloth(0xe89ac0);robe(m,p,trim=si,trimw=.022,lin=lining(0xc88ab8),bell=.085,r1=.315,fold=11,wav=.07,sash=pk,sashh=.060);collar(m,p,r=.092,y0=1.10,y1=1.215,gap=.30,flare=.024,trim=si)
    R=mring(ks=(0,.15,.3,.6,.85,1),reach=.335,y0=1.00,front=.190,bump=.056,n=36);m.loft([[q+V3(0,.012*math.sin(j*TAU/36*9)*(i/5),0) for j,q in enumerate(r)] for i,r in enumerate(R)],lambda co,n,t:np.minimum(1,srgb(0xe8dcf8)*lerp(.85,1.08,sstep(-.5,.8,n.y+n.z*.3))),caps=False,hang=h_mantle,angle=60,orient='T');P=[q+V3(0,.012*math.sin(j*TAU/36*9),0) for j,q in enumerate(R[-1])];m.tube(P+[P[0]],.0048,5,si,caps=False,hang=h_mantle);[m.lathe([(0,-.013),(.0065,-.006),(.007,0),(0,.010)],7,met(0x9ad8f0),M=Matrix.Translation(P[j]+V3(0,-.012,0)),hang=h_mantle) for j in range(1,36,4)]
    r=random.Random(3)
    for k in range(13):          # blossom scattered up from the hem
        t=TAU*k/13+r.uniform(-.15,.15);y=.20+.22*r.random()**1.4;M=onSk(t,y,.004,r.uniform(0,6));[ball(m,.0095,pk if k%3 else hexc(0xffffff),M=M@RZ(TAU*j/5)@TR(0,.0115,.001)@Matrix.Diagonal((.85,1.15,.35,1)),seg=6,rows=4,hang=HK()) for j in range(5)];ball(m,.0055,si,M=M@TR(0,0,.003),seg=6,rows=4,hang=HK())
    ribbon(m,[T_(.25,.79,.040),P_(.30,.70,.014),P_(.34,.56,.016),P_(.30,.42,.018)],.020,0xe89ac0,t=.003,hang=HK());ribbon(m,[T_(.18,.79,.040),P_(.16,.68,.016),P_(.12,.52,.018)],.018,0xf4b8d4,t=.003,hang=HK());gem(m,onT(.22,.80,.040),.017,0x6a3ab8,0xe0c0ff);return m.finish()
def c_robe_fire():
    m=Suit('c_robe_fire',neck=1);bk=cloth(0x3a2226,.74,1.35);go=met(0xe8a83a);
    def fl(co,n,t): u=sstep(.80,.12,co.y);c=lerp(srgb(0x4a2226),srgb(0xb82a1a),sstep(.0,.45,u));c=lerp(c,srgb(0xf08a28),sstep(.45,1,u));return np.minimum(1,c*lerp(.80,1.12,sstep(-.7,.8,n.y*.35+n.z*.4+n.x*.25)))
    robe(m,fl,lin=lining(0xf0a83a),bell=.060,r1=.305,sash=cloth(0xe07a24),sashh=.052);collar(m,bk,r=.094,y0=1.11,y1=1.22,gap=.35,flare=.030,trim=go);H=HK(.6,.72)
    for row,(y0,L,n,cc,o) in enumerate(((.42,.30,11,(0xc8341a,0xf08a28),.006),(.60,.26,10,(0x9a2418,0xd8541e),.004))):          # tongues of cloth, each one hemmed in gold
        for i in range(n):
            t=TAU*(i+.5*row)/n;w=TAU/n*.50;A,B=srgb(cc[0]),srgb(cc[1]);R=[]
            for k in range(6):u=k/5;y=y0-L*u;s_=w*(1-u**2.2)*(1)+.004;b=.05*math.sin(u*5+i);R.append([P_(t-s_+b,y,o),P_(t+b,y,o+.012*math.sin(pi*u)+.004),P_(t+s_+b,y,o),P_(t+b,y,o-.002)])
            m.loft(R,lambda co,nn,tt,A=A,B=B,y0=y0,L=L:np.minimum(1,lerp(A,B,sstep(y0,y0-L,co.y))*(1.06 if tt%4 in(0,3) else .92)),hang=H,angle=40);m.tube([r[0] for r in R]+[r[2] for r in R[::-1]],.0034,4,go,hang=H)
    M=onT(0,.985,.034);[flame(m,M@TR(x,-.034,0)@RZ(-z)@Matrix.Diagonal((1,1,.35,1)),.021*s_,.085*s_,(0xffe890,0xffa030,0xe8481a)) for x,s_,z in((0,1,0),(-.026,.68,-.25),(.026,.68,.25))];torus(m,.050,.0055,go,M=M@TR(0,.002,0)@RX(pi/2),seg=20)
    both2(lambda s,g:(pauldron(m,s,((.074,.026,.052,.106),),bk,go,ed=.0045),[limb(m,'fore'+s,[(v0,lambda t:.012+.060*(v0/.86)*(.55+.45*math.cos(t-pi))+.005),(v0+.05,lambda t:.012+.060*((v0+.05)/.86)*(.55+.45*math.cos(t-pi))+.005)],go,n=16) for v0 in(.78,)]));return m.finish()
def c_robe_frost():
    m=Suit('c_robe_frost',neck=1);p=lambda co,n,t:np.minimum(1,lerp(srgb(0x6a9ad0),srgb(0xeaf6ff),sstep(.85,.15,co.y))*lerp(.80,1.08,sstep(-.7,.8,n.y*.35+n.z*.4+n.x*.25)));si=met(0xdce8f4);robe(m,p,lin=lining(0x3a5a98),bell=.050,trim=si,trimw=.018,sash=cloth(0x3a5a98),sashh=.048);W=(0xffffff,0xe4eef8,0xf4f8fc)
    r_=neckring(m,1.13,.135,.128,24);[furband(m,[(q+V3(0,dy,0),V3(q.x,.3,q.z).normalized(),V3(q.x*3.2,-.6,q.z*3.2).normalized()) for q in r_],L,W,.7,sd,hang=lambda co:(2,'spine','spine',0,0),w=1.3) for dy,L,sd in((-.02,.095,3),(.006,.080,8),(.03,.060,5))];[furL(m,'fore'+s,.84,.045,.042,W,n=14,out=.6) for s in LR];H=HK()
    for k in range(18):t=TAU*k/18;L=.055+.040*((k*7)%5)/4;M=Matrix.Translation(P_(t,.135,.004));spike(m,M@RX(pi),.0125,L*.62,lambda co,n,tt:lerp(srgb(0x8ac4f0),srgb(0xf4fcff),sstep(-.4,.8,n.z+n.y*.3)),seg=5,hang=H)
    M=onT(0,.965,.032);[m.tube([M,M@V3(.050*math.sin(a),.050*math.cos(a),0)] if 0 else [M@V3(0,0,0),M@V3(.052*math.sin(a),.052*math.cos(a),0)],.0042,5,si) for a in[TAU*k/6 for k in range(6)]];[m.tube([M@V3(.034*math.sin(a),.034*math.cos(a),.001),M@V3(.048*math.sin(a+e),.048*math.cos(a+e),.001)],.0032,4,si) for a in[TAU*k/6 for k in range(6)] for e in(.42,-.42)];gem(m,M@TR(0,0,.002),.0135,0x2a6ac0,0xb8f0ff)
    [starp(m,onSk(t,y,.004,t),.017,si,n=6,q=.30,hang=H) for t,y in((.35,.55),(-.6,.44),(1.2,.36),(-1.5,.58),(2.1,.50),(-2.4,.38),(2.9,.60),(.9,.66),(-.1,.33))];return m.finish()
def c_robe_elder():
    m=Suit('c_robe_elder',neck=1);p=cloth(0x5a7a3a,.74,1.2);vn=tone(0x5a4228);r=random.Random(6);robe(m,p,lin=lining(0x3a4a24),bell=.060,fold=8);H=HK();LC=((0x3e6a28,0x8ab848),(0x4a7a2c,0x9ac850),(0x5e8a30,0xb8d060))
    for row,(q,L,n) in enumerate(((.98,.115,22),(.68,.105,19),(.38,.090,15),(.12,.070,11))):
        for i,pt in enumerate(mring(ks=(q,),reach=.300,y0=1.045,front=.145,bump=.050,n=n)[0]):d=V3(pt.x,0,pt.z).normalized();leaf(m,frame(pt+d*.004,V3(d.x,.45,d.z))@RZ(pi+r.uniform(-.2,.2))@RX(-.15),L*r.uniform(.9,1.1),.034,*LC[(i+row)%3],t=.003,n=5,hang=h_mantle)
    m.loft(mring(ks=(0,.3,.6,.9),reach=.295,y0=1.05,front=.140,bump=.046),p,caps=False,hang=h_mantle,angle=50,orient='T');tubeT(m,lambda u:T_(u*TAU*2,.812-.022*u+.005*math.sin(u*TAU*6),.030),50,.0080,vn)
    for t,L in((.10,.30),(.22,.22)):P=[T_(t,.79,.036),P_(t+.03,.79-L*.5,.012),P_(t-.02,.79-L,.012)];m.tube(P,.0055,5,vn,hang=H);[leaf(m,frame(P[0].lerp(P[2],u),V3(math.sin(t),.1,math.cos(t)))@RZ(q*1.9),.032,.011,*LC[1],hang=H) for u,q in((.3,1),(.5,-1),(.75,1),(.95,-1))]
    for ph,y0,am in((0,.30,.05),(2.6,.36,.06)):tubeT(m,lambda u:P_(ph+u*TAU*.86,y0-.12*u+am*.4*math.sin(u*15),.005),34,.0058,vn,hang=H);[leaf(m,onSk(ph+u*TAU*.86,y0-.12*u+am*.4*math.sin(u*15),.008,(1 if i%2 else -1)*1.1),.044,.015,*LC[i%3],hang=H) for i,u in enumerate([.04+.075*k for k in range(13)])]
    for t,y,c in((.5,.255,0xf4d8e8),(1.8,.19,0xf8f0c0),(-.9,.30,0xf4d8e8),(3.0,.24,0xf8f0c0),(-2.0,.22,0xf4d8e8)):M=onSk(t,y,.008);[ball(m,.0105,hexc(c),M=M@RZ(TAU*j/6)@TR(0,.013,.001)@Matrix.Diagonal((.8,1.2,.35,1)),seg=6,rows=4,hang=H) for j in range(6)];ball(m,.0062,hexc(0xe8a020),M=M@TR(0,0,.004),seg=6,rows=4,hang=H)
    return m.finish()
def c_robe_dead():
    m=Suit('c_robe_dead',neck=1);p=cloth(0x322c3e,.70,1.5);gr=cloth(0x4a7a5a);bn=met(0xe0d8c0,.7,1.1);robe(m,p,lin=lining(0x2e5a44),bell=.055,hem=.17,r1=.285,open_=.10,under=gr);H=HK(.75,.70);[flap(m,c-.24,c+.24,.30,.045+.02*(i%3),p,None,d=.004,n=5,rows=4,rag=.11,seed=i+3,hang=H) for i,c in enumerate([.36+TAU*k/12*.955 for k in range(12)])]
    for k in range(5):
        y=1.035-.045*k
        for q in(1,-1):P=[T_(q*u,y-.016*(u/.5)**2,.026) for u in(.09,.2,.32,.44,.54)];m.tube(P,lambda u:.0078*(1-.55*u),7,bn);ball(m,.0098,bn,M=Matrix.Translation(P[0]),seg=7,rows=5)
    skull(m,onT(0,.80,.046),.036,0xe8dfc8,0x5af0a0);beltT(m,.80,.034,.030,tone(0x3a2c28));collar(m,p,r=.094,y0=1.11,y1=1.250,gap=.55,flare=.045,trim=bn,back=1.18)
    P=[T_(q,.765-.045*math.cos(q*1.6),.050) for q in[lerp(-1.0,1.0,i/14) for i in range(15)]];chain(m,P,r=.0075,w=.0018,h=0x7a8088)
    both2(lambda s,g:([spike(m,Matrix.Translation(onA(s,.050+.028*k,.078-.020*k,0))@RZ(-g*(.25+.35*k)),.0145-.002*k,.080-.012*k,bn,seg=7,hang=H_SH_(s)) for k in range(3)],dome(m,s,.092,.040,tone(0x3a2c28),None,y=.036,out=.0,rows=3)));return m.finish()
def c_robe_lamp():
    m=Suit('c_robe_lamp',neck=1);p=cloth(0xf4ecd8,.80,1.06);go=met(0xe8b440);am=cloth(0xe0862a);robe(m,p,trim=go,trimw=.026,lin=lining(0xd8a050),bell=.060,fold=8);stole(m,am,go,w=.050,y1=.36);H=HK();fl_=crv([(0,.042),(.009,.024),(.019,.010),(.018,-.008),(.008,-.018),(0,-.020)],3)
    for q in(1,-1):[slab(m,symm(fl_),0,.004,go,M=onSk(q*.36,y,.016),bevel=.0008,hang=H) for y in(.42,.60)];slab(m,symm(fl_),0,.004,go,M=onT(q*.44,.95,.034),bevel=.0008);[ribbon(m,[P_(q*.36+dx,.36,.010),P_(q*.36+dx,.33,.011)],.0055,0xe8b440,t=.002,hang=H) for dx in(-.06,-.02,.02,.06)]
    ropebelt(m,0xe8c060,y=.802,t=-.02,L=.26);collar(m,p,r=.092,y0=1.10,y1=1.180,gap=.28,trim=go);M=onT(-1.0,.735,.075);m.tube([T_(-1.0,.80,.038),M@V3(0,.040,0)],.0035,5,go);m.lathe([(0,.042),(.018,.034),(.022,.024),(.006,.020)],8,go,M=M,angle=20);m.lathe([(.0165,.022),(.0185,0),(.0165,-.022)],8,lambda co,n,t:lerp(srgb(0xffc050),srgb(0xfff4c0),.5+.5*n.y),M=M,ao=0);m.lathe([(.006,-.020),(.022,-.022),(.022,-.030),(0,-.032)],8,go,M=M,angle=20);[m.tube([M@V3(.0205*math.sin(a),.024,.0205*math.cos(a)),M@V3(.0205*math.sin(a),-.024,.0205*math.cos(a))],.0024,4,go) for a in[TAU*k/6 for k in range(6)]];return m.finish()
def c_robe_illusion():
    m=Suit('c_robe_illusion',neck=1);A,B=srgb(0x6a2f9a),srgb(0x1f8f96);p=lambda co,n,t:np.minimum(1,((A if co.x>0 else B) if abs(co.x)>.19 and co.y>.62 else (A if t%36<18 else B))*lerp(.78,1.16,sstep(-.7,.8,n.y*.35+n.z*.4+n.x*.25)));si=met(0xdce4ee);robe(m,p,trim=si,trimw=.020,lin=lining(0xd84a8a),bell=.065,fold=10,r1=.305);m.tube([T_(.10*math.sin(y*26)*1.2,y,.031-.001) for y in[lerp(1.07,.82,i/12) for i in range(13)]],.0052,5,si);H=HK();m.tube([P_(.075*math.sin(y*26),y,.004) for y in[lerp(.78,.12,i/20) for i in range(21)]],.0052,5,si,hang=H)
    def eye(M,s_,hg=None): O=[(s_*x,s_*.42*(1-abs(x)**1.6)*q) for q in(1,-1) for x in([lerp(-1,1,i/8) for i in range(9)] if q>0 else [lerp(1,-1,i/8) for i in range(1,8)])];slab(m,O,0,.0035,hexc(0xf4f0ff),M=M,bevel=.0006,hang=hg);m.tube([M@V3(x,y,.003) for x,y in O+[O[0]]],.0036*s_/.045+.001,4,si,hang=hg);ball(m,s_*.34,hexc(0xd8408a),M=M@TR(0,0,.003)@Matrix.Diagonal((1,1,.22,1)),seg=10,rows=5,ao=0,hang=hg);ball(m,s_*.16,hexc(0x1a1028),M=M@TR(0,0,.0042)@Matrix.Diagonal((1,1.2,.3,1)),seg=8,rows=4,ao=0,hang=hg)
    eye(onT(0,.965,.034),.052);[eye(onSk(t,y,.005,t*2),s_,H) for t,y,s_ in((.55,.50,.032),(-.65,.38,.036),(1.5,.44,.030),(-1.7,.56,.032),(2.5,.36,.036),(-2.6,.48,.030),(.95,.27,.028))];sash(m,.80,.050,.030,cloth(0xd84a8a),knot=-.4,tails=.22,ends=0xd84a8a);collar(m,p,r=.094,y0=1.11,y1=1.235,gap=.40,flare=.040,trim=si)
    both2(lambda s,g:[m.lathe([(.0155,-.002),(.016,.003),(.012,.005),(0,.0055)],10,si,M=onL('arm'+s,pi/2*g+a,v,.018)@RX(pi/2),hang=h_limb('arm'+s),angle=30) for a,v in((-.6,.30),(.6,.30),(0,.55),(-.6,.80),(.6,.80))]);return m.finish()
def c_robe_dream():
    m=Suit('c_robe_dream',neck=1);p=lambda co,n,t:np.minimum(1,lerp(srgb(0x4a3a8a),srgb(0x1a2252),sstep(.10,.75,co.y))*lerp(.78,1.25,sstep(-.7,.8,n.y*.35+n.z*.4+n.x*.25)));go=met(0xf4e0a0);robe(m,p,trim=go,trimw=.020,lin=lining(0x6a5ab8),bell=.075,r1=.312,fold=9,sash=cloth(0x8a7ad8),sashh=.046);H=HK();r=random.Random(12);L=[(r.uniform(-pi,pi),r.uniform(.18,.70)) for _ in range(34)]
    [starp(m,onSk(t,y,.004,r.uniform(0,2)),r.uniform(.007,.015),go,n=(5,4)[i%2],q=(.45,.30)[i%2],hang=H) for i,(t,y) in enumerate(L)]
    for S in(((.20,.62),(.42,.54),(.30,.44),(.55,.36),(.80,.40)),((-.9,.60),(-.65,.50),(-.95,.42),(-.7,.31)),((2.4,.62),(2.75,.55),(3.05,.60),(3.3,.50),(3.1,.40),(2.7,.42),(2.75,.55))):m.tube([P_(t,y,.005) for t,y in S],.0022,4,go,hang=H,ao=0);[ball(m,.0085,hexc(0xfff8d8),M=Matrix.Translation(P_(t,y,.006)),seg=6,rows=4,ao=0,hang=H) for t,y in S]
    slab(m,crescent(.060,.40),0,.006,go,M=onT(0,.955,.030),bevel=.0015);starp(m,onT(0,.975,.030),.020,hexc(0xfff8d8),ao=0);m.loft([[V3(math.sin(t)*(rr),y+dy*(1-math.cos(t))*.5,math.cos(t)*rr*.95) for t in[lerp(.70,TAU-.70,j/24) for j in range(25)]] for rr,y,dy in((.150,1.075,.02),(.120,1.115,.03),(.135,1.17,.05),(.185,1.20,.10),(.180,1.196,.10),(.128,1.165,.05),(.100,1.13,.03))],p,caps=False,closed=False,hang=h_neck,angle=50);m.tube([V3(math.sin(t)*.186,1.201+.10*(1-math.cos(t))*.5,math.cos(t)*.186*.95) for t in[lerp(.70,TAU-.70,j/24) for j in range(25)]],.0058,6,go,hang=h_neck)
    gem(m,onT(0,.80,.040),.017,0x5a4ad8,0xe0d8ff);return m.finish()
def c_robe_conj():
    m=Suit('c_robe_conj',neck=1);p=cloth(0x6a1f2e,.70,1.25);bk=cloth(0x2a1a26,.8,1.5);gl=hexc(0xff7ab0);go=met(0xc89a50);robe(m,p,trim=bk,trimw=.070,lin=lining(0x2a1a26),bell=.058,open_=.16,under=bk,fold=8);H=HK();M=onT(0,.950,.036);torus(m,.056,.0044,gl,M=M@RX(pi/2),seg=26,ao=0);torus(m,.040,.0030,gl,M=M@RX(pi/2),seg=22,ao=0);S=star(3,.052,.5);m.tube([M@V3(.052*math.sin(TAU*k/3),.052*math.cos(TAU*k/3),.001) for k in(0,1,2,0)],.0032,4,gl,ao=0);m.tube([M@V3(.052*math.sin(TAU*k/3+pi),.052*math.cos(TAU*k/3+pi),.001) for k in(0,1,2,0)],.0032,4,gl,ao=0);ball(m,.010,hexc(0xffe0f0),M=M@TR(0,0,.004),seg=8,rows=5,ao=0)
    G=(((-1,-1),(-1,1),(1,0)),((-1,1),(1,1),(0,-1),(0,.2)),((0,-1),(0,1),(1,.3)),((-1,-1),(0,1),(1,-1)),((-1,0),(1,0),(0,1),(0,-1)),((1,1),(-1,.4),(1,-.3),(-1,-1)))
    for k in range(17):t=.32+(TAU-.64)*k/16;Mm=onSk(t,.150,.008);m.tube([Mm@V3(x*.011,y*.015,.001) for x,y in G[k%6]],.0027,4,gl,ao=0,hang=H)
    beltT(m,.80,.040,.030,tone(0x3a2024));P=[T_(t,.768-.018*math.cos(t*3),.044) for t in[TAU*i/44 for i in range(45)]];chain(m,P,r=.0070,w=.0017,h=0xc89a50);M=onT(.95,.735,.060);m.tube([T_(.95,.79,.034),M@V3(0,.030,0)],.0032,4,go);skull(m,M,.026,0xe8d8c0,0xff7ab0);M=onT(-1.0,.735,.060);m.tube([T_(-1.0,.79,.034),M@V3(0,.034,0)],.0032,4,go);m.lathe([(0,-.030),(.014,-.024),(.017,-.006),(.009,.012),(.007,.026),(.010,.030),(0,.030)],9,lambda co,n,t:lerp(srgb(0x8a1a5a),srgb(0xff9ac8),sstep(-.4,.9,n.y+n.z)),M=M,ao=.2)
    collar(m,bk,r=.096,y0=1.11,y1=1.255,gap=.62,flare=.050,trim=go,back=1.15);both2(lambda s,g:pauldron(m,s,((.076,.030,.050,.104),(.036,-.004,.098,.114)),bk,go,ed=.0045));return m.finish()
def c_robe_alter():
    m=Suit('c_robe_alter',neck=1);st=cloth(0xb8b0a0,.78,1.10);tl=cloth(0x2f6f72,.74,1.2);br=met(0xc88a3a);robe(m,st,trim=tl,trimw=.060,lin=lining(0x2f6f72),bell=.045,fold=6,wav=.035,open_=0);H=HK()
    flap(m,-.30,.30,.79,.13,tl,br,d=.007,n=5,rows=8,er=.0048);trunk(m,[(lerp(1.06,.80,i/6),.0245+.012*gau(lerp(1.06,.80,i/6),.98,.09)) for i in range(7)],tl,n=6,a0=-.36,a1=.36);[seam(m,lambda y:T_(q*.36,y,.026+.010*gau(y,.98,.09)),1.06,.81,7,.0045,br,seg=5) for q in(1,-1)]
    for i,(y,n,q) in enumerate(((.98,3,.034),(.885,4,.030))):M=onT(0,y,.040);m.tube([M@V3(q*math.sin(TAU*k/n+(pi/4 if n==4 else 0)),q*math.cos(TAU*k/n+(pi/4 if n==4 else 0)),0) for k in range(n+1)],.0042,5,br)
    for i,(y,n,q) in enumerate(((.66,5,.036),(.53,6,.038),(.40,8,.040),(.27,24,.040))):M=onSk(0,y,.012);m.tube([M@V3(q*math.sin(TAU*k/n),q*math.cos(TAU*k/n),0) for k in range(n+1)],.0042,5,br,hang=H)          # a triangle turning by steps into a circle
    beltT(m,.80,.044,.032,tone(0x5a4030));[torus(m,.017,.0040,br,M=onT(t,.80,.040)@RX(pi/2),seg=14) for t in(.55,.85,-.55,-.85,1.5,-1.5,2.4,-2.4)];collar(m,tl,r=.096,y0=1.11,y1=1.195,gap=.25,trim=br)
    both2(lambda s,g:(pauldron(m,s,((.074,.012,.050,.112),),tl,br,a=(-1.7,1.7),ed=.0045),limb(m,'fore'+s,[(.60,lambda t:.012+.045*.70*(.55+.45*math.cos(t-pi))+.004),(.875,lambda t:.012+.045*(.55+.45*math.cos(t-pi))+.005)],tl,n=16),[slab(m,poly(4+k,.018,0),0,.004,br,M=Matrix.Translation(onA(s,.074+.026*k,.052-.034*k,0))@RY(g*pi/2)@RX(-.9+.4*k),bevel=.001,hang=H_SH_(s)) for k in range(2)]));return m.finish()
def wavehem(m,y,n,p,d=.005,h=.030,r_=.0052,hang=None):          # curling wave crests round the hem
    for k in range(n):
        t=TAU*k/n;w=TAU/n;P=[P_(t+w*u,y+h*v,d) for u,v in((0,0),(.25,.10),(.50,.45),(.66,.90),(.86,1.0),(1.0,.72),(.94,.42),(.80,.44),(.78,.62))];m.tube(P,lambda u:r_*(1-.45*u),5,p,hang=hang or HK())
def c_robe_river():
    m=Suit('c_robe_river',neck=1);p=cloth(0x9ad0d8,.80,1.10);dk=cloth(0x1f5a78,.76,1.2);wh=cloth(0xf8f4ea);go=met(0xe8c060);jd=met(0x4ab88a,.75,1.2);robe(m,p,trim=dk,trimw=.075,lin=lining(0x1f5a78),bell=.100,r1=.310,fold=9,hem=.10);H=HK()
    for q in(1,-1):P=[[T_(-q*lerp(-.55,.95,u),lerp(1.085,.835,u)+o,.034+(.004 if q>0 else 0)) for u in[i/12 for i in range(13)]] for o in(.024,-.024)];m.loft(P,dk,caps=False,closed=False,orient='T');P=[[T_(-q*lerp(-.55,.95,u),lerp(1.085,.835,u)+o,.0345+(.004 if q>0 else 0)) for u in[i/12 for i in range(13)]] for o in(.036,.026)];m.loft(P,wh,caps=False,closed=False,orient='T')
    m.loft([neckring(m,1.10,.126,.120),neckring(m,1.15,.108),neckring(m,1.172,.110),neckring(m,1.168,.096)],dk,caps=False,hang=h_neck,orient='T');beltT(m,.805,.090,.034,dk,n=30);[hoopT(m,y,.0355,.0042,go) for y in(.848,.762)];m.tube([T_(t,.805+.004*math.sin(t*7),.041) for t in[TAU*i/28 for i in range(29)]],.0070,6,cloth(0xe05a4a),caps=False);ball(m,.017,cloth(0xe05a4a),M=Matrix.Translation(T_(0,.805,.048)),seg=8,rows=6)
    for q,L in((-.05,.30),(.05,.24)):P=[T_(q,.795,.048),P_(q*1.4,.795-L*.5,.020),P_(q*1.7,.795-L,.020)];m.tube(P,.0052,5,cloth(0xe05a4a),hang=H);torus(m,.015,.0060,jd,M=frame(P[1],V3(0,0,1))@RX(pi/2),seg=14,hang=H);tassel(m,P[2],.055,0xe05a4a,r=.0085,hang=H)
    wavehem(m,.110,15,wh);wavehem(m,.148,15,hexc(0x7ac0d8),h=.026,r_=.0042);[tubeT(m,lambda u:onSk(t,y,.005)@V3(lerp(-.045,.045,u),.010*math.sin(u*pi*2)+.006*math.sin(u*pi*5),0),10,.0036,wh,hang=H) for t,y in((.7,.42),(-.8,.50),(1.7,.36),(-1.9,.44),(2.7,.50))];both2(lambda s,g:hoopL(m,'fore'+s,.70,.0,.001,go) if 0 else None);return m.finish()
def stripes(cols,f): 
    C=[srgb(c) for c in cols]
    return lambda co,n,t:np.minimum(1,C[int(t)%len(C)]*lerp(.80,1.10,sstep(-.7,.8,n.y*.35+n.z*.4+n.x*.25)))
def c_robe_sands():
    m=Suit('c_robe_sands',neck=1);st=stripes((0xf4e6c4,0xf4e6c4,0xc8842e,0xf4e6c4,0xf4e6c4,0x2a5a9a),36);go=met(0xf0b83a);lp=cloth(0x2a4a9a);robe(m,st,trim=lp,trimw=.040,lin=lining(0xc8842e),bell=.050,n=36,fold=9,wav=.05);H=HK();vest(m,lp,go,a=.34,d=.028,y0=.60,r1=.236)
    for q in(1,-1):[slab(m,poly(4,.013,0),0,.004,go,M=onT(q*.52,y,.034),bevel=.001) for y in(1.03,.975,.92,.865)]
    sash(m,.80,.066,.034,cloth(0xb8402a),knot=.42,tails=.26,ends=0xb8402a);[tassel(m,P_(t,.135,.006),.048,0xf0b83a,r=.0078,hang=H) for t in[TAU*k/14 for k in range(14)]];M=onT(0,.985,.030);m.lathe([(.030,-.002),(.031,.004),(.025,.008),(0,.007)],16,go,M=M@RX(pi/2),angle=30);O=[(.020*x,.011*(1-abs(x)**1.7)*q) for q in(1,-1) for x in([lerp(-1,1,i/6) for i in range(7)] if q>0 else [lerp(1,-1,i/6) for i in range(1,6)])];slab(m,O,.007,.010,hexc(0xf8f4e8),M=M,bevel=0);ball(m,.0070,hexc(0x1a2a5a),M=M@TR(0,0,.010)@Matrix.Diagonal((1,1,.3,1)),seg=8,rows=4,ao=0);m.tube([T_(q,1.06-.060*math.cos(q*1.9),.033) for q in[lerp(-.72,.72,i/14) for i in range(15)]],.0045,5,go)
    collar(m,st,r=.094,y0=1.10,y1=1.170,gap=.35,trim=go);both2(lambda s,g:hoopL(m,'arm'+s,.06,.020,.0056,go));return m.finish()
def shroom(m,M,s,cap,sp=0xf4ecd8,hang=None): m.lathe([(0,0),(.010*s,0),(.0075*s,.012*s),(.0085*s,.026*s)],7,hexc(0xe8dcc4),M=M,hang=hang);m.lathe([(.0070*s,.022*s),(.022*s,.024*s),(.024*s,.030*s),(.017*s,.042*s),(.006*s,.048*s),(0,.049*s)],10,cap,M=M,hang=hang);[ball(m,.0032*s,hexc(sp),M=M@TR(.013*s*math.sin(a),.0405*s,.013*s*math.cos(a)),seg=5,rows=3,hang=hang) for a in(0,1.3,2.6,3.9,5.2)]
def c_robe_fen():
    m=Suit('c_robe_fen',neck=1);p=cloth(0x5a5a3a,.72,1.2,nz=.08);p2=cloth(0x6a4a34,.74,1.2,nz=.08);rp=grain(0x8a7a4a,0xb0a068,300);robe(m,p,lin=lining(0x3a3a24),bell=.045,hem=.15,r1=.290,fold=8);H=HK(.6,.7);PC=(cloth(0x6a4a34),cloth(0x4a5a3a),cloth(0x7a6a44),cloth(0x3e4a40))
    for row,(y0,y1,n,o) in enumerate(((.46,.075,9,.004),(.70,.34,8,.010))):[flap(m,TAU*(k+.5*row)/n-.40,TAU*(k+.5*row)/n+.40,y0,y1+.03*((k*5)%3),PC[(k+row)%4],None,d=o+.003*(k%2),n=5,rows=5,rag=.06,seed=k+10*row,hang=H) for k in range(n)]
    R=mring(ks=(0,.15,.3,.6,.85,1),reach=.325,y0=1.00,front=.192,bump=.056,n=30,drop=.05);m.loft(R,p2,caps=False,hang=h_mantle,angle=50,orient='T');P=R[-1];[ribbon(m,[q,q+V3(q.x*.04,-.040,q.z*.04),q+V3(q.x*.05,-.075-.02*(j%3),q.z*.05)],.0070,(0x6a4a34,0x8a6a44)[j%2],t=.002,hang=h_mantle) for j,q in enumerate(P)];ropebelt(m,0x9a8a54,t=-.25,L=.24)
    for t,k in((.55,0),(.85,1),(1.2,2),(-.8,1),(-1.2,0)):
        M=onT(t,.765,.050)@RZ(pi)
        if k==0:[m.tube([M@V3(x*.3,0,0),M@V3(x,.055,.002)],.0026,4,tone(0x6a8a3a)) for x in(-.012,-.004,.004,.012)];[ball(m,.0062,hexc((0xc8a0e0,0xe8d890)[i%2]),M=M@TR(x,.058,.003),seg=6,rows=4) for i,x in enumerate((-.012,-.004,.004,.012))];ball(m,.0085,rp,M=M@TR(0,.012,0),seg=6,rows=4)
        elif k==1:m.lathe([(.006,-.004),(.007,.008),(.014,.018),(.016,.036),(.011,.048),(0,.050)],9,lambda co,n,tt:lerp(srgb(0x4a7a5a),srgb(0xb8e8a0),sstep(-.4,.9,n.y+n.z)),M=M,ao=.3)
        else:[leaf(m,M@RZ(a),.055,.012,0x4a6a2e,0x8a9a4a) for a in(-.35,0,.35)]
    for x,z,s_ in((.045,.02,1.25),(.075,-.025,.95),(.015,-.030,.85)):shroom(m,Matrix.Translation(onA('L',x,.058-.25*x,z))@RZ(-.45),s_,met(0xb8482e,.75,1.15),hang=H_SH_('L'))
    for x,z,s_ in((.050,-.01,1.05),(.022,.035,.80)):shroom(m,Matrix.Translation(onA('R',x,.056-.25*x,z))@RZ(.40),s_,met(0xb8883e,.75,1.15),hang=H_SH_('R'))
    return m.finish()
def c_robe_hive():
    m=Suit('c_robe_hive',neck=1);p=cloth(0xe8a83a,.78,1.12);dk=cloth(0x4a2e1c,.8,1.25);go=met(0xffd060);robe(m,p,trim=dk,trimw=.045,lin=lining(0x7a4a1e),bell=.055,fold=6,wav=.03);H=HK();fz=(0xf4d8a0,0xe8b860,0xfaeac8)
    for i,(y,n) in enumerate(((.225,13),(.275,13),(.325,13),(.375,13),(.425,13))):
        for k in range(n):
            t=TAU*(k+.5*(i%2))/n
            if (k*7+i*3)%5<4-i*.55:M=onSk(t,y,.004);m.tube([M@V3(.030*math.cos(a),.030*math.sin(a),0) for a in[TAU*j/6 for j in range(7)]],.0042,5,dk,hang=H);slab(m,[(.024*math.cos(a),.024*math.sin(a)) for a in[TAU*j/6 for j in range(6)]],-.001,.002,hexc((0xffc850,0xf0a020,0xffe090)[(k+i)%3]),M=M,bevel=0,hang=H) if (k+i)%3 else None
    r_=neckring(m,1.13,.132,.126,24);[furband(m,[(q+V3(0,dy,0),V3(q.x,.35,q.z).normalized(),V3(q.x*3,-.7,q.z*3).normalized()) for q in r_],L,fz,.7,sd,hang=lambda co:(2,'spine','spine',0,0),w=1.3) for dy,L,sd in((-.016,.085,3),(.010,.070,8),(.032,.052,5))];beltT(m,.80,.056,.032,dk);[hoopT(m,y,.0325,.0040,go) for y in(.826,.774)];M=onT(0,.80,.036);slab(m,poly(6,.032,pi/6),0,.007,go,M=M,bevel=.002);gem(m,M@TR(0,0,.007),.017,0xb85a08,0xffe080)
    M=onT(0,.965,.032);ball(m,.017,dk,M=M@TR(0,-.012,0)@Matrix.Diagonal((1,1.6,.5,1)),seg=9,rows=7);ball(m,.0125,go,M=M@TR(0,.018,0)@Matrix.Diagonal((1,1,.6,1)),seg=8,rows=5);[ball(m,.026,hexc(0xfff4d0),M=M@TR(q*.026,.010,-.001)@RZ(q*.9)@Matrix.Diagonal((.5,1.2,.14,1)),seg=8,rows=5) for q in(1,-1)];[hoopT(m,y,.0,.001,go) for y in()];both2(lambda s,g:[limb(m,'arm'+s,[(v,.0165),(v+.09,.0185)],dk,n=14) for v in(.30,.56,.82)]);return m.finish()
def c_robe_peaks():
    m=Suit('c_robe_peaks',neck=1);sf=cloth(0xf0982a,.78,1.12);cr=cloth(0x9a2a24,.76,1.18);go=met(0xe8c060);robe(m,cr,trim=sf,trimw=.030,lin=lining(0x5a1a18),bell=.030,fold=8);H=HK();n=20
    def D(u,v):          # the long cloth, over the left shoulder and round under the right arm
        t=lerp(-1.75,1.05,u);y=lerp(lerp(.845,1.125,sstep(.10,.95,u)),lerp(.62,.90,sstep(.2,1,u)),v);d=.030+.006*math.sin(v*17+u*4)
        return T_(t,y,d) if y>.80 else P_(t,y,.012+.006*math.sin(v*17+u*4))
    def B(u,v): t=pi+lerp(1.40,-1.10,u)*1.0;y=lerp(lerp(.845,1.125,sstep(.10,.95,1-u)),lerp(.62,.90,sstep(.2,1,1-u)),v);d=.030+.006*math.sin(v*17+u*4);return T_(pi+lerp(-1.10,1.55,1-u) if 0 else pi+lerp(1.55,-1.05,1-u),y,d) if y>.80 else P_(pi+lerp(1.55,-1.05,1-u),y,.012)
    hh=lambda co:h_trunk(co) if co.y>.80 else H(co);m.loft([[D(i/n,v/12) for i in range(n+1)] for v in range(13)],sf,caps=False,closed=False,orient='T',angle=50,hang=hh);m.loft([[B(i/n,v/12) for i in range(n+1)] for v in range(13)],sf,caps=False,closed=False,orient='T',angle=50,hang=hh);A=AT['armL']
    S=[[A+V3(lerp(-.115,.098,u),.0+.105*math.sin(pi*lerp(.22,.92,u))+.004*math.sin(k*2.1),lerp(-.135,.135,k/9)*(1-.12*u)) for u in[i/8 for i in range(9)]] for k in range(10)];m.loft(S,sf,caps=False,closed=False,hang=lambda co:(2,'armL','spine',.45,0),angle=55)
    m.loft([[p_+V3(0,-.006,0) for p_ in r] for r in S[::-1]],sf,caps=False,closed=False,hang=lambda co:(2,'armL','spine',.45,0),angle=55)
    P=[T_(q,1.075-.150*math.cos(q*1.55),.046) for q in[lerp(-.85,.85,i/22) for i in range(23)]];[ball(m,.0115,met(0x7a4a2a,.7,1.3) if k%6 else go,M=Matrix.Translation(q),seg=7,rows=5) for k,q in enumerate(P)];tassel(m,P[11]+V3(0,-.012,.004),.045,0xc83a2a,r=.0080);collar(m,cr,r=.092,y0=1.10,y1=1.160,gap=.30);return m.finish()
def c_robe_tide():
    m=Suit('c_robe_tide',neck=1);p=lambda co,n,t:np.minimum(1,lerp(srgb(0x7ad8c8),srgb(0x1a5a8a),sstep(.12,.62,co.y))*lerp(.78,1.14,sstep(-.7,.8,n.y*.35+n.z*.4+n.x*.25)));wh=hexc(0xf0fbf8);sh_=met(0xf4e0cc,.8,1.08);robe(m,p,trim=wh,trimw=.014,lin=lining(0x7ad8c8),bell=.070,fold=11,wav=.075,r1=.305);H=HK();rp=grain(0xb8a878,0xd8c8a0,300);wavehem(m,.150,14,wh,h=.034,r_=.0058)
    for q in(1,-1):          # a fishing net over the shoulders, hung with shells
        for k in range(11):tubeT(m,lambda u:T_(TAU*k/11+q*u*.62,lerp(1.055,.90,u),.028+.012*u),6,.0036,rp)
    m.tube([T_(t,.90-.012*abs(math.sin(t*5.5)),.041) for t in[TAU*i/44 for i in range(45)]],.0055,5,rp,caps=False)
    for k in range(11):
        t=TAU*(k+.31)/11;M=onT(t,.882,.044)
        if k%2:m.loft([[M@V3(.019*u*math.sin(a),-.019*u*math.cos(a)*1.0+.006,.007*math.sin(pi*min(1,u+.1))+(.0022 if j%2 else 0)) for j,a in enumerate([lerp(-1.25,1.25,i/8) for i in range(9)])] for u in(.12,.5,.85,1)],sh_,caps=False,closed=False,angle=20);m.box((.012,.006,.005),sh_,M=M@TR(0,.004,.001),bevel=.001,segs=1)
        else:starp(m,M@TR(0,-.004,0),.020,hexc(0xe8784a),n=5,q=.42)
    sash(m,.80,.050,.030,cloth(0x2a8a9a),knot=.3,tails=.24,ends=0x3aa0a8);collar(m,wh,r=.094,y0=1.11,y1=1.205,gap=.40,flare=.032);M=onT(0,1.0,.036);ball(m,.015,met(0xf8f4ff,.85,1.05),M=M@Matrix.Diagonal((1,1,.7,1)),seg=10,rows=7);torus(m,.019,.0036,met(0xd8e4ec),M=M@RX(pi/2),seg=16);return m.finish()
