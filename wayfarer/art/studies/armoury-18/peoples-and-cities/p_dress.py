# What dresses the towns and the coast (Build 16.42): each stands where the plain one in js/towns.js or js/saltplaces.js stood and is as big.
from p_ship import *
# ---- the canyon ----
def x_lamp2():      # Ironwater's street lamp: two lights on one iron post, 2.9 m
    m=BM('x_lamp2',.3);I=irn(0x3e4250,1.4);ro(m,[(.17,0),(.18,.10),(.11,.18),(.10,.26),(.065,.34),(.055,1.6),(.075,1.64),(.055,1.70),(.045,2.72),(.07,2.76),(.03,2.86),(.05,2.92),(0,3.02)],(0,0,0),0,10,I)
    for s in(-1,1):
        tb(m,[(0,2.30,0),(s*.16,2.62,0),(s*.32,2.74,0),(s*.40,2.62,0)],.022,IR,6,4,I);m.tube([V3(s*(.20+.055*math.sin(a)),2.50+.055*math.cos(a),0) for a in [TAU*i/10 for i in range(11)]],.013,5,I,angle=60,ao=.4);lantern(m,(s*.40,2.62,0),0,.95)
    bx(m,(.5,.09,.5),(0,.02,0),0x9a7a62,None,.03,stn(0x9a7a62));return m
def x_arch():       # the way into Ironwater: two posts and a beam 9.6 m across (along z), the town's sign hung from it. Seen from both sides
    m=BM('x_arch',.6)
    for s in(-1,1):
        beam(m,(0,-.3,s*4.5),(0,5.9,s*4.5),.34);bx(m,(.62,.50,.62),(0,.14,s*4.5),0xa0684a,None,.05,stn(0xa0684a));beam(m,(0,3.9,s*4.4),(0,5.2,s*3.3),.18,TID)
        for y in(1.1,4.9):bx(m,(.40,.12,.40),(0,y,s*4.5),IR,None,.015,irn());ro(m,[(.12,0),(.20,.06),(.13,.14),(0,.30)],(0,5.88,s*4.5),0,8,brs())
        lantern(m,(0,4.75,s*3.0),0,1.15);tb(m,[(0,4.75,s*3.0),(0,5.2,s*3.0)],.015,IR,5,1)
        P=[(0,.02),(.06,.10),(.05,.30),(.02,.55),(0,.74)];tb(m,[(0,5.62,s*.55),(0,5.95,s*1.05),(0,6.55,s*1.15),(0,6.80,s*.92)],lambda u:.085*(1-u*.85),0xf0e6d0,7,5)      # the long horns over the middle
    bx(m,(.34,.46,10.1),(0,5.35,0),TIM,None,.04);bx(m,(.46,.14,10.4),(0,5.65,0),TID,None,.03)
    for s in(1,-1):skull2(m,(s*.10,5.60,0),2.6,RY(s*math.pi/2))
    m.box((.14,1.20,4.4),wd(0xd8b070,.7,1.15),bevel=.04,segs=1,M=TR(0,4.38,0));[bx(m,(.20,.12,4.55),(0,y,0),TID,None,.02) for y in(3.80,4.96)]
    for s in(-1,1):
        [tb(m,[(0,4.98,z),(0,5.16,z)],.022,IR,5,1,irn()) for z in(-1.7,1.7)]
        X=TR(s*.075,4.38,0)@RY(s*math.pi/2)                                      # an anvil and two stars burnt into the board
        plate(m,[(-.48,.08),(.34,.08),(.74,.27),(.74,.33),(-.48,.33)],0,.012,flat3(0x5a3220),M=X,bevel=0);plate(m,[(-.38,-.34),(.38,-.34),(.34,-.20),(.14,-.08),(.14,.09),(-.14,.09),(-.14,-.08),(-.34,-.20)],0,.012,flat3(0x5a3220),M=X,bevel=0);[star_4(m,X@TR(q*1.45,.02,.012),.30) for q in(-1,1)]
    return m
def x_mill():       # the tank and its legs under Ironwater's great wheel: 9 m of timber, the tank from 9 to 12.2
    m=BM('x_mill',.8);f=lambda y:lerp(1.92,1.40,y/9)
    for sx in(-1,1):
        for sz in(-1,1):beam(m,(sx*f(0),-.3,sz*f(0)),(sx*f(9),9.0,sz*f(9)),.30);bx(m,(.62,.44,.62),(sx*f(0),.06,sz*f(0)),0xa08a72,None,.04,stn(0xa08a72))
    for y0,y1 in((.6,3.0),(3.2,5.8),(6.0,8.7)):
        for s in(-1,1):
            beam(m,(-f(y0),y0,s*f(y0)),(f(y1),y1,s*f(y1)),.13,TID);beam(m,(f(y0),y0,s*f(y0)),(-f(y1),y1,s*f(y1)),.13,TID);beam(m,(s*f(y0),y0,-f(y0)),(s*f(y1),y1,f(y1)),.13,TID);beam(m,(s*f(y0),y0,f(y0)),(s*f(y1),y1,-f(y1)),.13,TID);beam(m,(-f(y1)-.2,y1+.1,s*f(y1)),(f(y1)+.2,y1+.1,s*f(y1)),.22);beam(m,(s*f(y1),y1+.12,-f(y1)-.2),(s*f(y1),y1+.12,f(y1)+.2),.22)
    m.lathe([(2.55,8.92),(2.62,8.96),(2.62,9.06),(0,9.06)],18,wd(TIM),angle=40);n=24
    for i in range(n):a=TAU*(i+.5)/n;q=vr(0xa8784a,.10);m.loft([[RY(a)@V3(x*2.30*math.pi/n*.985,y,2.28+dz*.09) for x,dz in((-1,0),(1,0),(1,-1),(-1,-1))] for y in(9.06,12.15)],wd(q),angle=30)
    for y in(9.45,10.6,11.8):m.loft([[V3(r*math.sin(TAU*i/26),yy,r*math.cos(TAU*i/26)) for i in range(26)] for r,yy in((2.32,y-.06),(2.37,y-.05),(2.37,y+.05),(2.32,y+.06))],irn(0x4a4a54,1.2),caps=False,angle=40)
    N=18
    for q in range(3):t0,t1=q/3,min(1,(q+1)/3+.05);g=lambda t:2.62*(1-t)+.04;y=lambda t:12.12+1.0*t;m.loft([[V3(g(t0)*math.sin(TAU*(i+q%2*.5)/N),y(t0),g(t0)*math.cos(TAU*(i+q%2*.5)/N)) for i in range(N)],[V3(g(t0)*math.sin(TAU*(i+q%2*.5)/N),y(t0)+.08,g(t0)*math.cos(TAU*(i+q%2*.5)/N)) for i in range(N)],[V3(g(t1)*math.sin(TAU*(i+q%2*.5)/N),y(t1)+.04,g(t1)*math.cos(TAU*(i+q%2*.5)/N)) for i in range(N)]],lambda co,nn,t:C(0x7a5238)*lerp(.6,1.2,sstep(-.6,.95,nn.y*.8+nn.z*.3))*(1.10 if t%2 else .88),caps=False,angle=26)
    for s in(-1,1):beam(m,(s*.24-1.1,.0,2.30),(s*.24-1.1,9.2,1.95+.55),.075,TID)
    for i in range(17):bx(m,(.50,.05,.06),(-1.1,.5+.52*i,2.32+.012*i),TID,None,.006)
    tb(m,[(.9,9.0,-.4),(.9,4.5,-.4),(.9,.3,-.4)],.09,IR,8,1,irn(0x6a6a74,1.2));return m
def x_walk():       # a boardwalk, 22 m by 2.2, its top at .20
    m=BM('x_walk',.3);rn=random.Random(4);x=-10.9
    while x<10.85:w=rn.uniform(.34,.48);bx(m,(w-.02,.09,2.2+rn.uniform(-.06,.08)),(x+w/2,.155+rn.uniform(-.008,.008),rn.uniform(-.02,.02)),vr(0xa87c50,.12),RY(rn.uniform(-.012,.012)),.012);x+=w
    for z in(-.92,0,.92):bx(m,(21.8,.18,.16),(0,.03,z),TID,None,.02)
    for i in range(9):bx(m,(.24,.30,.24),(-10.4+2.6*i,-.06,1.02),TID,None,.03);bx(m,(.24,.30,.24),(-10.4+2.6*i,-.06,-1.02),TID,None,.03)
    return m
def x_pump():       # Dustwell's wind pump: the tower under the wheel, its rod and the trough it fills
    m=BM('x_pump',.5);f=lambda y:lerp(1.12,.34,y/7.1)
    for sx in(-1,1):
        for sz in(-1,1):beam(m,(sx*f(0),-.2,sz*f(0)),(sx*f(7.1),7.1,sz*f(7.1)),.16);bx(m,(.40,.30,.40),(sx*f(0),.04,sz*f(0)),0xa08a72,None,.03,stn(0xa08a72))
    for y0,y1 in((.4,2.2),(2.3,4.1),(4.2,6.2)):
        for s in(-1,1):beam(m,(-f(y0),y0,s*f(y0)),(f(y1),y1,s*f(y1)),.07,TID);beam(m,(f(y0),y0,s*f(y0)),(-f(y1),y1,s*f(y1)),.07,TID);beam(m,(s*f(y0),y0,-f(y0)),(s*f(y1),y1,f(y1)),.07,TID);beam(m,(-f(y1)-.1,y1+.05,s*f(y1)),(f(y1)+.1,y1+.05,s*f(y1)),.12);beam(m,(s*f(y1),y1+.06,-f(y1)-.1),(s*f(y1),y1+.06,f(y1)+.1),.12)
    for i in range(12):x=-f(.5+.5*i)-.07;bx(m,(.05,.05,.42),(x,.5+.5*i,0),TIM,None,.006)
    bx(m,(1.3,.10,1.3),(0,6.62,0),TIM,None,.015);ro(m,[(.16,0),(.18,.10),(.12,.16),(.11,.80),(.15,.86),(.05,.92),(0,.94)],(0,0,0),0,10,irn(0x6a6a74,1.2));tb(m,[(.10,.62,0),(.55,.66,0),(.95,.64,0),(1.05,.52,0)],.055,IR,8,4,irn(0x6a6a74,1.2))
    X=TR(1.85,0,0);n=16                                                       # the trough
    for i in range(n):a=TAU*(i+.5)/n;m.loft([[X@RY(a)@V3(x*.80*math.pi/n*.985,y,(.78+.05*(y>.3))+dz*.06) for x,dz in((-1,0),(1,0),(1,-1),(-1,-1))] for y in(-.05,.70)],wd(vr(0xa07448,.10)),angle=30)
    for y in(.14,.54):m.loft([[X@V3(r*math.sin(TAU*i/20),yy,r*math.cos(TAU*i/20)) for i in range(20)] for r,yy in((.80,y-.04),(.86,y-.03),(.86,y+.03),(.80,y+.04))],irn(0x5a5a64,1.2),caps=False,angle=40)
    m.lathe([(0,.58),(.40,.585),(.77,.575)],18,lambda co,nn,t:lerp(C(0x9adcea),C(0x3a8aa8),sstep(0,.7,math.hypot(co.x-1.85,co.z))),M=X,caps=False,angle=60,ao=.3);[tuftg(m,1.85+.95*math.sin(a),.95*math.cos(a),.36,i,0x6a8a3a,0xc8d86a,6) for i,a in enumerate((.4,1.9,3.5,5.2))];return m
# ---- the jungle ----
def j_avenue():     # a stretch of Itzala's avenue: 6 m wide, 11.5 long (along z), kerbs either side, a band of red across it
    m=BM('j_avenue',.4);rn=random.Random(3);z=-5.75
    for r in range(8):
        d=11.5/8;k=4 if r%2 else 5;xs=[-2.95+5.9*i/k+(rn.uniform(-.14,.14) if 0<i<k else 0) for i in range(k+1)]
        for i in range(k):q=rn.uniform(.86,1.06);w=xs[i+1]-xs[i];m.box((w-.05,.30,d-.05),(lambda co,nn,t,q=q:jst(1.0,JS)(co,nn,t)*q),bevel=.045,segs=1,M=TR((xs[i]+xs[i+1])/2,-.005+rn.uniform(-.012,.012),z+d/2))
        z+=d
    for s in(-1,1):
        z=-5.75
        for i in range(6):d=11.5/6;jb(m,(.52,.50,d-.05),(s*3.22,.16,z+d/2),None,.06,rn.uniform(.92,1.08));z+=d
    m.box((5.86,.02,.34),lambda co,nn,t:C(0xb8402a)*(1+.3*noise(V3(co.x*2,0,co.z*6),2)),bevel=0,M=TR(0,.152,-2.9),ao=0);[m.box((.16,.022,.16),flat3(0xf0c860),bevel=0,M=TR(-2.6+.65*i,.153,-2.9)@RY(math.pi/4),ao=0) for i in range(9)]
    [tuftg(m,s*2.98,zz,.26,i,y=.10) for i,(s,zz) in enumerate(((1,-4.2),(-1,-1.0),(1,2.2),(-1,4.6)))];return m
def j_brazier():    # a stand of stone with a bowl of fire on it, 1.65 to the bowl
    m=BM('j_brazier',.35);jb(m,(1.16,.26,1.16),(0,.06,0),None,.05,.92);jb(m,(.92,1.10,.92),(0,.74,0),None,.05,.98);jb(m,(1.12,.22,1.12),(0,1.38,0),None,.05,1.06);jb(m,(.86,.12,.86),(0,1.53,0),None,.04,1.0)
    for i in range(4):glyph(m,RY(i*math.pi/2)@TR(0,.76,.465),.62,i)
    ro(m,[(.16,0),(.20,.05),(.40,.22),(.50,.36),(.52,.42),(.44,.40),(.34,.28),(0,.24)],(0,1.58,0),0,12,irn(0xd8a040,1.2));[rocky(m,(.20*math.sin(i*2.1),1.84,.20*math.cos(i*2.1)),(.12,.09,.11),0x2a2220,i,7,4) for i in range(4)];flame(m,(0,1.88,0),2.6,5,seed=3)
    vine(m,.47,.2,1.30,.35,2);tuftg(m,-.58,.45,.26,3);tuftg(m,.55,-.50,.24,5);return m
def lily(m,x,z,r,k,flower=0,y=.545):
    a0=k*1.7;P=[V3(x+r*math.sin(a0+a),y,z+r*math.cos(a0+a)) for a in [lerp(.22,TAU-.22,i/9) for i in range(10)]];raw(m,[V3(x,y+.012,z)]+P,[(0,i,i+1) for i in range(1,10)],lambda co,n,t:lerp(C(0x3a8a48),C(0x86d06a),sstep(0,r,math.hypot(co.x-x,co.z-z))))
    if flower:
        for ring,(n,h,w,c0,c1) in enumerate(((7,.13,.17,0xf07aa8,0xffd0e0),(5,.17,.10,0xf8a0c4,0xfff0f4))):
            for i in range(n):a=TAU*(i+.5*ring)/n;d=V3(math.sin(a),0,math.cos(a));s=V3(d.z,0,-d.x);b=V3(x,y+.02,z);raw(m,[b,b+d*w*.6+s*.05+V3(0,h*.5,0),b+d*w+V3(0,h,0),b+d*w*.6-s*.05+V3(0,h*.5,0)],[(0,1,2),(0,2,3),(2,1,0),(3,2,0)],lambda co,n_,t,c0=c0,c1=c1,h=h:lerp(C(c0),C(c1),sstep(y,y+h,co.y)))
        m.lathe([(.03,.0),(.035,.05),(0,.07)],7,flat3(0xffd24a),M=TR(x,y+.02,z),angle=40)
def j_pool():       # a pool of lilies, 6 m by 15, the water at .53
    m=BM('j_pool',.4);rn=random.Random(6)
    for s in(-1,1):
        z=-7.5
        for i in range(9):d=15/9;jb(m,(.60,.62,d-.04),(s*2.72,.26,z+d/2),None,.06,rn.uniform(.90,1.08));z+=d
        for i in range(3):d=4.84/3;jb(m,(d-.04,.62,.60),(-2.42+d*(i+.5),.26,s*7.22),None,.06,rn.uniform(.90,1.08))
    for sx in(-1,1):
        for sz in(-1,1):jb(m,(.86,.90,.86),(sx*2.70,.36,sz*7.20),None,.07,1.05);stone(m,(sx*2.70,.98,sz*7.20),(.24,.22,.24),(JD,0xc4ccac),int(3+sx+sz*2),None,9,6)
    NX,NZ=6,14;V=[V3(-2.45+4.9*i/NX,.53,-6.95+13.9*j/NZ) for j in range(NZ+1) for i in range(NX+1)];raw(m,V,[t for j in range(NZ) for i in range(NX) for t in((j*(NX+1)+i,(j+1)*(NX+1)+i,(j+1)*(NX+1)+i+1),(j*(NX+1)+i,(j+1)*(NX+1)+i+1,j*(NX+1)+i+1))],lambda co,n,t:lerp(C(0x4ab8b0),C(0x1e6a78),sstep(.0,2.4,abs(co.x)+.5*noise(V3(co.x,0,co.z*.6),1)))*(1.0))
    for i in range(13):x,z,r=rn.uniform(-2.0,2.0),-6.2+.96*i+rn.uniform(-.3,.3),rn.uniform(.24,.42);lily(m,x,z,r,i,i%3==0,.545+.002*i)
    for i in range(5):x,z=rn.choice((-1,1))*2.15,-6+3*i+rn.uniform(-.6,.6);tuftg(m,x,z,.95,i,0x3a7a3a,0x9ac860,5,.5)
    return m
def pole_(m,H,c=0x6a4426):bole(m,[(0,-.2,0),(.02,H*.5,0),(0,H,0)],.17,.11,0x4e321e,0x9a6a42,n=9,k=2,roots=0,flare=0,ridge=.03);[ro(m,[(.19,0),(.21,.04),(.21,.16),(.19,.20)],(0,y,0),0,10,brs(),caps=False) for y in(1.0,3.4,H-.7)];jb(m,(.9,.36,.9),(0,.06,0),None,.06);[rocky(m,(.46*math.sin(i*1.5),.10,.46*math.cos(i*1.5)),(.16,.12,.15),0x8a9474,i,7,4) for i in range(4)]
def banner_(m,c0,c1,fn):
    W=.95
    for f in(1,-1):orient(m.loft([[V3(-W/2+W*i/4,7.05-3.05*j/7+(-.32 if j==7 and i==2 else (.10 if j==7 and i in(0,4) else 0)),f*(.23+.05*math.sin(j*.9+i*.5))) for i in range(5)] for j in range(8)],lambda co,n,t,f=f:lerp(C(c1),C(c0),sstep(4.2,6.6,co.y))*lerp(.72,1.12,sstep(-.6,.9,n.z*f*.8+n.y*.3)),closed=False,caps=False,angle=70,ao=.3),V3(0,0,f));[leafy(m,p[0]) for p in m.parts[-1:]];fn(f)
    beam(m,(-.62,7.12,0),(.62,7.12,0),.09,TIM);[ro(m,[(.05,0),(.07,.05),(0,.11)],(s*.62,7.12,0),0,8,brs(),RZ(-s*math.pi/2)) for s in(-1,1)]
def j_sunpole():    # the Sun's standard, 10 m
    m=BM('j_sunpole',.4);pole_(m,7.6);G=irn(0xe8b030,1.2)
    m.lathe([(0,-.16),(1.05,-.14),(1.18,-.05),(1.18,.05),(1.05,.14),(0,.16)],24,G,M=TR(0,8.62,0)@RX(math.pi/2),angle=36);[PW.lit(m,m.lathe([(.86,.0),(.62,.05),(0,.09)],20,lambda co,n,t:lerp(C(0xfff4c0),C(0xffa820),sstep(0,.86,math.hypot(co.x,co.y-8.62))),M=TR(0,8.62,s*.145)@RX(s*math.pi/2),caps=False,angle=50,ao=0),253) for s in(1,-1)]
    for i in range(16):a=TAU*i/16;L=.62 if i%2==0 else .36;m.loft([[TR(0,8.62,0)@RZ(-a)@V3(x*w,y,z) for x,z in((-1,-.05),(1,-.05),(1,.05),(-1,.05))] for y,w in((1.16,.15),(1.16+L*.55,.085),(1.16+L,.012))],G,angle=24)
    def pic(f):[plate(m,[(-.22,y-.09),(0,y+.09),(.22,y-.09),(.22,y-.02),(0,y+.17),(-.22,y-.02)],0,.012,flat3(0xffd870),M=TR(0,0,f*.30)@(I4 if f>0 else RY(math.pi)),bevel=0) for y in(6.3,5.8,5.3)]
    banner_(m,0xc8443a,0xe8a030,pic);return m
def j_moonpole():   # the Moon's, set against it
    m=BM('j_moonpole',.4);pole_(m,7.6);S=irn(0xc4cce4,1.4);n=22
    P=[(1.16*math.sin(a),1.16*math.cos(a)) for a in [lerp(.62,TAU-.62,i/n) for i in range(n+1)]]+[(.30+.92*math.sin(a),.92*math.cos(a)) for a in [lerp(TAU-.86,.86,i/n) for i in range(n+1)]];P=[(-x if 0 else x,y) for x,y in P];plate(m,[(-x,y) for x,y in P][::-1],-.13,.13,S,M=TR(0,8.62,0),bevel=.03)
    for s in(1,-1):PW.lit(m,m.lathe([(.0,.10),(.17,.05),(.20,.0)],14,flat3(0xe8f4ff),M=TR(-.42,8.62,s*.02)@RX(s*math.pi/2),caps=False,angle=60,ao=0),253)
    def pic(f):[ro(m,[(.15,0),(0,.004)],(0,y,f*.30),0,14,flat3(0xf0f4ff),RX(f*math.pi/2),ao=0) for y in(6.3,5.7,5.1)]
    banner_(m,0x5a6ac8,0xc8d0f0,pic);return m
def j_facegate():   # the stone gate at the Landing: two watching pillars and a stepped head, 6.4 m wide, seen from both sides
    m=BM('j_facegate',.7);rn=random.Random(5)
    for s in(-1,1):
        jb(m,(1.36,.42,1.36),(s*2.4,.02,0),None,.07,.9);y=.23
        for i,h in enumerate((.92,.86,.90,.84,.80)):jb(m,(1.02+rn.uniform(-.03,.05),h-.02,1.02+rn.uniform(-.03,.05)),(s*2.4+rn.uniform(-.02,.02),y+h/2,0),RY(rn.uniform(-.02,.02)),.07,rn.uniform(.92,1.08));y+=h
        jb(m,(1.30,.26,1.26),(s*2.4,4.62,0),None,.06,1.05)
        for f in(1,-1):
            X=TR(s*2.4,3.10,f*.52)@(I4 if f>0 else RY(math.pi));jb2=lambda sz,p,q=1.0,b=.04:m.box(sz,(lambda co,nn,t,q=q:jst(1.0,JS)(co,nn,t)*q),bevel=b,segs=1,M=X@TR(*p))
            jb2((.92,.20,.16),(0,.44,.06),1.08);jb2((.24,.52,.24),(0,.06,.10),1.05,.06);jb2((.70,.12,.14),(0,-.36,.05),1.05);jb2((.56,.12,.12),(0,-.52,.05),1.0)
            for e in(-1,1):jb2((.34,.24,.10),(e*.27,.16,.03),.98);m.box((.24,.12,.03),flat3(0x18201a),bevel=0,M=X@TR(e*.27,.17,.085),ao=0);lit(m,m.box((.10,.07,.02),flat3(0xffd060),bevel=0,M=X@TR(e*.27,.17,.105),ao=0),253)
            glyph(m,TR(s*2.4,1.35,f*.54)@(I4 if f>0 else RY(math.pi)),.78,2+int(s))
    x=-3.25
    for i,w in enumerate((1.55,1.9,1.6,1.45)):jb(m,(w-.03,.78,1.16),(x+w/2,5.14,0),None,.08,rn.uniform(.92,1.06));x+=w
    for w,y in((4.6,5.72),(2.9,6.06)):jb(m,(w,.34,1.02),(0,y,0),None,.06,1.04)
    for i in range(6):jb(m,(.40,.40,.70),(-2.95+1.18*i,5.72 if i in(0,5) else 5.72,0),None,.05,1.0) if i in(0,5) else None
    for f in(1,-1):ro(m,[(.42,0),(.46,.05),(.36,.10),(0,.12)],(0,6.0,f*.50),0,16,irn(0xe0a840,1.2),RX(f*math.pi/2));[glyph(m,TR(xx,5.14,f*.585)@(I4 if f>0 else RY(math.pi)),.60,i) for i,xx in enumerate((-2.2,-.75,.75,2.2))]
    for i,(x,L,z) in enumerate(((-2.9,1.6,.60),(-1.2,.9,.60),(.4,1.2,-.60),(2.0,1.5,.60),(3.1,2.4,.60),(-2.0,2.2,-.60),(2.9,1.1,-.60))):vine(m,x,z,4.80,4.80-L,i)
    [frond_clump(m,s*2.4+dx,dz,.75,i) for i,(s,dx,dz) in enumerate(((-1,-.75,.5),(1,.8,-.45),(1,.6,.7)))];return m
# ---- the Cinderlands ----
def e_chimney():    # Cragholm's great flue: seven columns of basalt about a throat of fire, 21 m
    m=BM('e_chimney',1.1);rn=random.Random(3)
    for i in range(7):
        a=TAU*i/7;H=(16.5,19.8,18.0,20.6,17.2,19.2,18.4)[i];c=V3(math.sin(a)*1.95,0,math.cos(a)*1.95);y=-.6;R0=1.46
        while y<H:
            h=min(H-y,rn.uniform(2.2,3.6));r0=lerp(R0,1.18,max(0,y)/21);r1=lerp(R0,1.18,(y+h)/21);q=rn.uniform(.82,1.12);ro_=a+rn.uniform(-.05,.05);m.loft([[c+V3(r*math.sin(ro_+TAU*k/6),yy,r*math.cos(ro_+TAU*k/6)) for k in range(6)] for r,yy in((r0-.05,y),(r0,y+.06),(r1,y+h-.08),(r1-.06,y+h-.01))],(lambda co,nn,t,q=q:lerp(C(0x1e1e26),C(0x5c5c6a),sstep(-.7,.95,nn.y*.7+nn.z*.3+.12*noise(co,1.2)))*q),angle=24);y+=h
        m.loft([[c+V3(r*math.sin(a+TAU*k/6),yy,r*math.cos(a+TAU*k/6)) for k in range(6)] for r,yy in((1.12,H-.02),(1.30,H+.10),(1.30,H+.30),(.95,H+.42))],lambda co,nn,t:lerp(C(0x26262e),C(0x6c6c7a),sstep(-.7,.95,nn.y)),angle=24)
    lit(m,m.lathe([(0,20.0),(1.0,20.02),(1.7,19.9)],14,lambda co,n,t:lerp(C(0xfff0a0),C(0xff6a18),sstep(0,1.5,math.hypot(co.x,co.z))),caps=False,angle=60,ao=0),253)
    for y in(4.6,9.8,15.0):
        for k,dy in((0,-.14),(1,.14)):m.loft([[V3(r*math.sin(TAU*i/28),y+dy+yy,r*math.cos(TAU*i/28)) for i in range(28)] for r,yy in((3.30,-.10),(3.42,-.08),(3.42,.08),(3.30,.10))],irn(0xb8763a,1.3),caps=False,angle=40)
        for i in range(14):a=TAU*i/14;m.box((.16,.62,.14),irn(0x3e3e48,1.3),bevel=.02,segs=1,M=RY(a)@TR(0,y,3.44));nail(m,tuple(RY(a)@V3(0,y+.18,3.52)),RY(a),.05,0xd8a050);nail(m,tuple(RY(a)@V3(0,y-.18,3.52)),RY(a),.05,0xd8a050)
    for i in range(7):                                                       # the fire shows between them
        a=TAU*(i+.5)/7;d=V3(math.sin(a),0,math.cos(a));s=V3(d.z,0,-d.x)
        for y0,y1 in((1.6,4.0),(5.6,9.0),(10.8,14.2)):lit(m,raw(m,[d*2.52+s*x+V3(0,y,0) for x,y in((-.16,y0+.3),(0,y0),(.16,y0+.3),(.16,y1-.3),(0,y1),(-.16,y1-.3))],[(0,1,2),(0,2,3),(0,3,5),(3,4,5)],lambda co,n,t,y0=y0,y1=y1:lerp(C(0xffd060),C(0xff5a14),abs(co.y-(y0+y1)/2)/((y1-y0)/2))),253)
    X=RY(.35);m.box((1.9,2.9,.5),lambda co,nn,t:lerp(C(0x26262e),C(0x6c6c7a),sstep(-.7,.95,nn.y*.8+nn.z*.4)),bevel=.12,segs=1,M=X@TR(0,1.2,3.35));lit(m,m.box((1.0,1.5,.06),lambda co,n,t:lerp(C(0xfff0a0),C(0xff5a14),sstep(.2,2.0,co.y)),bevel=0,M=X@TR(0,1.0,3.63),ao=0),253);[bx(m,(.09,1.55,.10),(0,0,0),IR,X@TR(-.36+.24*k,1.0,3.68),.01,irn()) for k in range(4)];bx(m,(1.5,.22,.30),(0,0,0),IR,X@TR(0,1.95,3.66),.03,irn(0xb8763a,1.2))
    for i in range(10):a=TAU*i/10+.2;stone(m,(3.7*math.sin(a),-.05,3.7*math.cos(a)),(rn.uniform(.5,.85),rn.uniform(.35,.6),rn.uniform(.5,.8)),BASL,i,None,8,6)
    return m
def e_channel():    # a gutter of running fire out from the heart: along z from 4 to 17, a bridge over it at 13
    m=BM('e_channel',.4);rn=random.Random(4);NX,NZ=2,26;V=[V3((-.62+.62*i)*(1+.06*math.sin(j*1.3)),.045,4+13*j/NZ) for j in range(NZ+1) for i in range(NX+1)];lit(m,raw(m,V,[t for j in range(NZ) for i in range(NX) for t in((j*3+i,(j+1)*3+i,(j+1)*3+i+1),(j*3+i,(j+1)*3+i+1,j*3+i+1))],lambda co,n,t:lerp(C(0xffe07a),C(0xff5a10),sstep(-.35,.75,abs(co.x)*1.1+.55*noise(V3(co.x*2,0,co.z*1.1),1)))),253)
    for i in range(9):x,z=rn.uniform(-.36,.36),4.6+1.4*i;plate(m,[(rn.uniform(.10,.2)*math.cos(TAU*k/6),rn.uniform(.14,.26)*math.sin(TAU*k/6)) for k in range(6)],0,.03,flat3(0x3a1c14),M=TR(x,.05,z)@RX(-math.pi/2),bevel=.008,ao=.3)
    for s in(-1,1):
        z=4.0
        while z<16.95:d=min(17-z,rn.uniform(.9,1.5));bas(m,(.40,.34,d-.04),(s*.84,.04+rn.uniform(-.02,.02),z+d/2),RY(rn.uniform(-.02,.02)),.05,rn.uniform(.9,1.12));z+=d
        for i in range(3):
            z=5.5+2.6*i;m.loft([[V3(s*1.5+r*math.sin(TAU*k/6),y,z+r*math.cos(TAU*k/6)) for k in range(6)] for r,y in((.17,-.1),(.14,.10),(.11,.80),(.16,.88),(.13,1.0),(.02,1.10))],lambda co,nn,t:lerp(C(0x26262e),C(0x6c6c7a),sstep(-.7,.95,nn.y*.7+nn.z*.3)),angle=24)
            if i<2:tb(m,[(s*1.5,.82,z),(s*1.5,.62,z+1.3),(s*1.5,.82,z+2.6)],.035,IR,6,5,irn(0x5a5a62,1.3))
    for i in range(6):a=lerp(-1,1,i/5);bas(m,(.62,.26,2.9),(a*1.52,.36-.16*a*a,13),RZ(-a*.20),.05,.95+.08*(i%2))
    for s in(-1,1):bas(m,(3.7,.30,.26),(0,.56,13+s*1.42),None,.05,1.05)
    return m
def e_beacon():     # the watch fire at Last Ember: 7 m of timber, the platform under the bowl
    m=BM('e_beacon',.6);f=lambda y:lerp(1.42,.98,y/7)
    for sx in(-1,1):
        for sz in(-1,1):beam(m,(sx*f(0),-.3,sz*f(0)),(sx*f(7),7.0,sz*f(7)),.26,0x6a4a34);bx(m,(.6,.46,.6),(sx*f(0),.08,sz*f(0)),0x54545e,None,.05,stn(0x54545e))
    for y0,y1 in((.5,2.4),(2.6,4.5),(4.7,6.6)):
        for s in(-1,1):beam(m,(-f(y0),y0,s*f(y0)),(f(y1),y1,s*f(y1)),.12,TID);beam(m,(s*f(y0),y0,f(y0)),(s*f(y1),y1,-f(y1)),.12,TID);beam(m,(-f(y1)-.15,y1+.08,s*f(y1)),(f(y1)+.15,y1+.08,s*f(y1)),.17,0x6a4a34);beam(m,(s*f(y1),y1+.09,-f(y1)-.15),(s*f(y1),y1+.09,f(y1)+.15),.17,0x6a4a34)
    for i in range(8):bx(m,(.40,.11,3.3),(-1.44+.412*i,7.0,0),vr(0x7a5638,.10),None,.015)
    for s in(-1,1):
        for q in(-1,1):beam(m,(s*1.52,7.0,q*1.52),(s*1.52,7.85,q*1.52),.12,TID)
        beam(m,(-1.6,7.80,s*1.52),(1.6,7.80,s*1.52),.10,TIM);beam(m,(s*1.52,7.78,-1.6),(s*1.52,7.78,1.6),.10,TIM) if s<0 else None
        beam(m,(1.62+0*s,-.1,s*.32),(1.34,7.3,s*.32),.085,TIM)
    for i in range(14):y=.4+.5*i;bx(m,(.06,.055,.66),(1.62-.0378*(y+.1)*1.0,y,0),TIM,None,.006)
    for y in(1.0,3.9):[tb(m,[(-f(y)-.16,y,s*f(y)),(-f(y),y+.02,s*(f(y)+.18)),(-f(y)+.16,y,s*f(y)),(-f(y),y-.02,s*(f(y)-.18)),(-f(y)-.16,y,s*f(y))],.032,0xb89868,5,3) for s in(-1,1)]
    [stone(m,(x,.02,z),(a,.24,a),(0x26262c,0x74747f),i,None,8,5) for i,(x,z,a) in enumerate(((-1.9,.4,.42),(.2,1.95,.36),(1.0,-1.9,.40),(-1.2,-1.7,.30)))];return m
# ---- the coast ----
def k_mast():       # a harbour light: a white spar 9 m high, a yard with two signal balls, a lamp at the head
    m=BM('k_mast',.4);m.tube([V3(0,-.3,0),V3(0,4.5,0),V3(0,8.9,0)],lambda u:lerp(.21,.12,u),12,wd(0xe8e8e0,.72,1.06),angle=60);RD=wd(0xc8443a)
    for y0,y1 in((1.75,2.35),(3.75,4.3),(5.75,6.25)):m.lathe([(lerp(.21,.12,(y+.3)/9.2)+.012,y) for y in(y0,y1)],12,RD,caps=False,angle=60)
    jb=None;ro(m,[(.52,-.2),(.54,.10),(.44,.20),(.32,.24),(0,.24)],(0,0,0),0,10,stn(0x9094a2));m.tube([V3(-1.05,7.6,0),V3(1.05,7.6,0)],lambda u:.055,8,wd(0x4a3626),angle=60);[tb(m,[(s*.9,7.6,0),(0,8.5,0)],.012,0x4a3a2c,4,1) for s in(-1,1)]
    for s,c in((-1,0xf0f0e8),(1,0xc8443a)):tb(m,[(s*.8,7.6,0),(s*.8,7.35,0)],.014,0x4a3a2c,4,1);m.lathe([(.26*math.sin(math.pi*i/8),7.12-.26*math.cos(math.pi*i/8)) for i in range(9)],14,wd(c,.62,1.15),M=TR(s*.8,0,0),angle=60);m.lathe([(.265,7.09),(.275,7.12),(.265,7.15)],14,wd(0x4a3626),M=TR(s*.8,0,0),caps=False,angle=60)
    m.lathe([(.10,8.85),(.36,8.92),(.38,8.98),(0,8.99)],10,irn(0x3e4250,1.3),angle=30);lit(m,m.lathe([(.26,9.0),(.29,9.28),(.25,9.56)],10,lambda co,n,t:lerp(C(0xffd070),C(0xfffbe0),sstep(9.0,9.45,co.y)),caps=False,angle=30,ao=0),253);[m.tube([V3(.31*math.sin(a),8.98,.31*math.cos(a)),V3(.30*math.sin(a),9.58,.30*math.cos(a))],.016,4,irn(0x3e4250,1.3),angle=60) for a in [TAU*i/6 for i in range(6)]];m.lathe([(.42,9.54),(.44,9.60),(.26,9.80),(.07,9.96),(.05,10.06),(0,10.12)],10,irn(0x4aa890,1.2),angle=30)
    for i in range(16):m.box((.34,.035,.05),wd(0x4a3626),bevel=.006,segs=1,M=TR(0,.9+.40*i,0)@RY(math.pi/2)@TR(0,0,.16 if 0 else 0),ao=.4)
    tb(m,[(.16,1.15,.12),(.13,4.5,.12),(.10,7.5,.08)],.012,0xc8a878,4,2);[m.tube([V3(.17+.05*math.cos(a)*0,1.1+.13*math.sin(a),.13+.10*math.cos(a)) for a in [TAU*k/9 for k in range(10)]],.016,4,wd(0xc8a878),angle=60,ao=.4)];return m
def k_shell(H=3.5,seed=1,ribs=11):       # a house of the sea-folk: a whelk stood on its mouth, its door to +z. 0 its colour
    m=BM('k_shell',.6);N=36;rows=26;Zp=lambda co,n,t:lerp(.62,1.10,sstep(-.75,.9,n.y*.6+n.z*.35+.1))*(1+.05*noise(co,3))*(1.0-.10*sstep(.3,.0,co.y))
    prof=lambda u:1.45*min(1,.35+u*3)**.5*(1-u)**.62+.03
    R=[]
    for j in range(rows+1):
        u=j/rows;y=-.15+(H+.15)*u**.92;r=prof(u)*(1+.055*math.sin(u*TAU*4.6)*(1-u*.5));R.append([V3(r*(1+.045*math.cos(ribs*(TAU*i/N)+u*9.5))*math.sin(TAU*i/N)+.12*math.sin(u*7)*u,y,r*(1+.045*math.cos(ribs*(TAU*i/N)+u*9.5))*math.cos(TAU*i/N)+.12*math.cos(u*7)*u) for i in range(N)])
    m.loft(R,Zp,caps=False,angle=60,zone=0)
    for k in range(3):                                                       # the turns of it, marked by a raised lip
        pts=[]
        for i in range(30):q=lerp(.10 if k==0 else 0,1,i/29);u=.20+.24*k+.24*q;a=TAU*q+k*0;r=prof(u)*1.045;pts.append(V3(r*math.sin(a)+.12*math.sin(u*7)*u,-.15+(H+.15)*u**.92,r*math.cos(a)+.12*math.cos(u*7)*u))
        m.tube(pts,lambda q,k=k:.075-.016*k-.012*q,6,lambda co,n,t:C(0xfff4ea)*lerp(.66,1.08,sstep(-.7,.9,n.y+n.z*.2)),angle=60,ao=.5)
    # the door: a round mouth with a pearled rim and a curtain of weed drawn aside
    X=TR(0,.92,1.36)@RX(-.10);K=22;m.loft([[X@V3(x*.62*q,y_*.80*q,z) for x,y_ in [(math.sin(TAU*i/K),math.cos(TAU*i/K)) for i in range(K)]] for q,z in((1.16,-.34),(1.20,.04),(1.10,.16),(.94,.14),(.88,.02))],lambda co,n,t:C(0xffe8d0)*lerp(.62,1.10,sstep(-.7,.9,n.y*.7+n.z*.4)),caps=False,angle=50)
    raw(m,[X@V3(.60*math.sin(TAU*i/K),.76*math.cos(TAU*i/K),.03) for i in range(K)]+[X@V3(0,0,-.02)],[((i+1)%K,i,K) for i in range(K)][::1],lambda co,n,t:lerp(C(0x1a2a44),C(0x3a6a8a),sstep(.2,1.4,co.y)));orient(m.parts[-1][0],V3(0,0,1))
    for i in range(12):a=TAU*i/12+.13;m.lathe([(.055*math.sin(math.pi*k/6),-.055*math.cos(math.pi*k/6)) for k in range(7)],8,lambda co,n,t:C(0xf8f8ff)*lerp(.75,1.05,sstep(-.6,.9,n.y)),M=X@TR(.665*math.sin(a),.855*math.cos(a),.17),angle=60,ao=.4)
    for s in(-1,1):[tb(m,[tuple(X@V3(s*(.12+.09*k),.70,.05)),tuple(X@V3(s*(.30+.07*k),.20,.10)),tuple(X@V3(s*(.46+.03*k),-.62,.07))],lambda u:.030*(1-.5*u),(0x2f8a6a,0x4aaa7a,0x3a9a8a)[k],5,3) for k in range(3)]
    lit(m,m.lathe([(.10*math.sin(math.pi*k/8),-.10*math.cos(math.pi*k/8)) for k in range(9)],10,lambda co,n,t:lerp(C(0x8ae8ff),C(0xf4ffff),sstep(-.4,.9,n.y)),M=TR(.98,1.75,1.12),angle=60,ao=0),254);tb(m,[(.80,2.05,.98),(.98,2.02,1.12),(.98,1.86,1.12)],.018,0xffe0c0,5,3)
    for i in range(6):a=.9+i*.88;stone(m,(1.42*math.sin(a),.02,1.42*math.cos(a)),(.26,.16,.22),(0x8a7a6a,0xe8d8c0),i,None,8,5)
    coral_(m,-1.05,1.15,.55,2);coral_(m,1.25,.95,.42,5);[ro(m,[(.10,0),(.14,.03),(.08,.06),(0,.07)],(x,.02,z),0,8,lambda co,n,t,c=c:C(c)*lerp(.7,1.1,sstep(-.6,.9,n.y))) for x,z,c in((.35,1.95,0xffb0a0),(-.45,2.05,0xc8b0f0),(.62,1.75,0xfff0d0))];return m
def coral_(m,x,z,s,seed,c=None):
    rn=random.Random(seed);c=c or ((0xe8503a,0xffb090),(0xa85ae0,0xe0b8ff),(0x2ab8a0,0xb0fff0),(0xf08a2a,0xffe0a0))[seed%4]
    def br(p,d,L,r,k):
        q=p+d*L;m.tube([p,p.lerp(q,.5)+V3(rn.uniform(-.04,.04),0,rn.uniform(-.04,.04))*L,q],lambda u,r=r:r*(1-.32*u),6,lambda co,n,t:lerp(C(c[0]),C(c[1]),sstep(0,1.7*s,co.y))*lerp(.72,1.12,sstep(-.6,.9,n.y+n.z*.3)),angle=60,ao=.6);m.lathe([(r*.72,-.01),(r*.55,r*.4),(0,r*.62)],6,lambda co,n,t:C(c[1]),M=TR(*q)@V3(0,1,0).rotation_difference(d).to_matrix().to_4x4(),angle=60,ao=0)
        if k:
            for i in range(2 if k<3 else 3):a=rn.uniform(0,TAU);e=(d+V3(math.sin(a)*.62,.30,math.cos(a)*.62)).normalized();br(q-d*r*.5,e,L*rn.uniform(.62,.84),r*.70,k-1)
    br(V3(x,-.05,z),V3(rn.uniform(-.1,.1),1,rn.uniform(-.1,.1)).normalized(),.52*s,.105*s,3);stone(m,(x,0,z),(.30*s,.16*s,.28*s),(0x8a7a6a,0xe0d0b8),seed,None,8,5)
def k_coral1():m=BM('k_coral1',.3);coral_(m,0,0,1.35,4);coral_(m,.55,.25,.75,8);return m
def k_coral2():m=BM('k_coral2',.3);coral_(m,0,0,1.2,5);coral_(m,-.5,.3,.85,9);return m
def k_fan():        # a sea fan, and a tuft of tubes beside it
    m=BM('k_fan',.3);n=11
    for i in range(n):
        a=lerp(-1.15,1.15,i/(n-1));L=1.55*(1-.22*abs(a));p=lambda u,a=a,L=L:V3(math.sin(a)*L*u,.08+math.cos(a)*L*u,.10*math.sin(u*3+a*2));m.tube([p(0),p(.35),p(.7),p(1)],lambda u:.034*(1-.55*u),5,lambda co,nn,t:lerp(C(0xb03a7a),C(0xffb0d0),sstep(.1,1.6,co.y)),angle=60,ao=.4)
        if i<n-1:
            b=lerp(-1.15,1.15,(i+1)/(n-1));Lb=1.55*(1-.22*abs(b))
            for u in(.42,.60,.78,.94):q=V3(math.sin(b)*Lb*u,.08+math.cos(b)*Lb*u,.10*math.sin(u*3+b*2));m.tube([p(u),q],.014,4,flat3(0xe87aa8),angle=60,ao=0)
    for i in range(6):a=i*1.05;r=.10+.05*(i%2);h=.45+.12*(i%3);x,z=.62+.20*math.sin(a),.18+.20*math.cos(a);m.lathe([(r*.7,-.05),(r,h*.5),(r*1.05,h),(r*.75,h+.01),(r*.6,h*.6)],9,lambda co,nn,t:lerp(C(0x2a7aa8),C(0x9af0e0),sstep(0,.6,co.y)),M=TR(x,0,z)@RZ(-.16*math.sin(a))@RX(.16*math.cos(a)),caps=False,angle=50)
    stone(m,(0,0,0),(.40,.18,.30),(0x8a7a6a,0xe0d0b8),3,None,9,5);stone(m,(.62,-.02,.18),(.34,.14,.32),(0x8a7a6a,0xe0d0b8),6,None,8,5);return m
def k_jolly():      # the black flag of the Free Captains, 6 m
    m=BM('k_jolly',.4);bole(m,[(0,-.2,0),(.03,3,0),(0,6.1,0)],.105,.06,0x4a3424,0x8a6444,n=8,k=2,roots=0,flare=0,ridge=.03);ro(m,[(0,0),(.09,.04),(.10,.12),(.05,.20),(0,.30)],(0,6.05,0),0,8,brs());F=lambda x,y:.16*math.sin(x/1.75*7*1.05+.3)*(x/1.75)
    cloth(m,[[V3(.05+1.75*i/7,5.95-1.12*j/4*(1-.10*i/7)-.10*(i/7)**2-(.12*abs(math.sin(i*2.1+1)) if j==4 else 0),.16*math.sin(i*1.05+j*.35)*(i/7)) for i in range(8)] for j in range(5)],0x20222c);[leafy(m,p[0]) for p in m.parts[-2:]]
    for s in(1,-1):skull2(m,(.88,5.46,F(.88,5.4)+s*.05),2.0,(I4 if s>0 else RY(math.pi)));[m.box((.70,.075,.03),flat3(0xe8e0c8),bevel=.01,segs=1,M=TR(.88,5.16,F(.88,5.2)+s*.035)@RZ(q),ao=0) for q in(.42,-.42)]
    for i in range(5):a=i*1.3;stone(m,(.30*math.sin(a),.03,.30*math.cos(a)),(.18,.14,.16),(0x7a7c86,0xc0c4cc),i,None,7,4)
    return m
def k_watch():      # Cragwick's watchtower: 8 m of stone, a timber stage and a shingled roof over a bell
    m=BM('k_watch',.9);R=lambda u:lerp(2.62,2.20,u);rcourses(m,(-.6,7.7,R),8,None,0xb0b4c0,seed=7,per=9)
    for a,y in((0,3.4),(1.9,3.4),(-1.9,3.4),(1.0,6.0),(-1.0,6.0),(math.pi,6.0)):slit(m,RY(a)@TR(0,y,R((y+.6)/8.3)+.015),.95)
    m.parts[:]=m.parts
    X=TR(0,0,2.52);m.box((1.10,2.06,.16),wd(TID),bevel=.03,segs=1,M=X@TR(0,1.0,.02));[m.box((.27,1.80,.08),wd(vr(0x7a5030,.08)),bevel=.012,segs=1,M=X@TR(-.42+.28*i,.92,.10)) for i in range(4)];[m.box((1.0,.10,.04),irn(),bevel=.01,segs=1,M=X@TR(0,y,.155)) for y in(.42,1.42)];bx(m,(1.5,.24,.7),(0,.02,2.85),0x9a9eaa,None,.04,stn(0x9a9eaa));bx(m,(1.42,.26,.34),(0,2.12,2.54),0xb8bcc8,None,.04,stn(0xb8bcc8))
    for i in range(8):a=TAU*i/8+.39;beam(m,tuple(RY(a)@V3(0,6.7,2.18)),tuple(RY(a)@V3(0,7.95,2.95)),.20,TID)
    for z in(-1.95,0,1.95):bx(m,(5.5,.24,.24),(0,7.92,z),TID,None,.02)
    for i in range(12):bx(m,(.43,.10,5.4+RND.uniform(-.08,.08)),(-2.48+.451*i,8.10,0),vr(0x9a6c40,.10),None,.014)
    for sx in(-1,1):
        for sz in(-1,1):beam(m,(sx*2.45,8.0,sz*2.45),(sx*2.45,10.45,sz*2.45),.20,TIM);[beam(m,(sx*2.45,9.75,sz*2.45),(sx*(2.45-.6*q),10.35,sz*(2.45-.6*(1-q))),.11,TID) for q in(0,1)]
    for s in(-1,1):
        for y,w in((8.62,.09),(9.05,.12)):bx(m,(4.9,w,.09),(0,y,s*2.45),TIM,None,.015);bx(m,(.09,w,4.9),(s*2.45,y,0),TIM,None,.015)
        for i in range(7):bx(m,(.07,.92,.06),(-1.95+.65*i,8.60,s*2.45),vr(0x8a6038),None,.01);bx(m,(.06,.92,.07),(s*2.45,8.60,-1.95+.65*i),vr(0x8a6038),None,.01)
        bx(m,(5.3,.18,.18),(0,10.45,s*2.45),TIM,None,.02);bx(m,(.18,.18,5.3),(s*2.45,10.45,0),TIM,None,.02)
    for q in range(6):                                                       # its roof, four sides laid in rows
        t0,t1=q/6,min(1,(q+1)/6+.04);w=lambda t:3.25*(1-t)+.10;y=lambda t:10.36+2.35*t**1.08
        for f in range(4):
            Y=RY(f*math.pi/2);n=7;A=[];B=[];Cc=[]
            for i in range(n+1):u=i/n*2-1;A.append(Y@V3(u*w(t0),y(t0)-(.05 if i%2 else 0),w(t0)));B.append(Y@V3(u*w(t0),y(t0)+.08,w(t0)+.02));Cc.append(Y@V3(u*w(t1),y(t1)+.04,w(t1)))
            orient(m.loft([A,B,Cc],lambda co,nn,t:C(0x4c6088)*lerp(.6,1.25,sstep(-.6,.95,nn.y*.8+nn.z*.3))*(1.09 if t%2 else .90),closed=False,caps=False,angle=26),Y@V3(0,.6,1))
    m.loft([[V3(x*w,10.40,z*w) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))] for w in(3.2,.1)],wd(TID),caps=False,angle=60);orient(m.parts[-1][0],V3(0,-1,0));finial(m,(0,12.70,0),.8)
    m.lathe([(0,.62),(.10,.60),(.16,.50),(.22,.22),(.34,.02),(.36,-.04),(.30,-.03),(.0,.2)],14,brs(0xc8923a),M=TR(0,9.35,0),angle=40);ro(m,[(0,-.10),(.06,-.05),(0,.02)],(0,9.30,0),IR,7,irn());beam(m,(-2.4,10.35,0),(2.4,10.35,0),.16,TIM);tb(m,[(0,9.95,0),(0,10.35,0)],.03,IR,5,1,irn());tb(m,[(.02,9.26,0),(.10,8.7,.05),(.05,8.35,.0)],.02,0xc8a878,5,3)
    lantern(m,(2.2,10.2,2.2),0,1.3);return m
def k_light():      # the Gullwatch Light: 21 m of banded stone, a gallery, the lamp room open to the sea. The light itself comes apart (k_lens)
    m=BM('k_light',1.0);R=lambda u:lerp(2.86,1.82,u**.9);H=20.4;n=6
    for i in range(n):
        y0,y1=H*i/n,H*(i+1)/n;c=0xc03a30 if i%2==0 else 0xf0ece2;k=3
        for j in range(k):
            a0,a1=lerp(y0,y1,j/k),lerp(y0,y1,(j+1)/k);q=1.0-.05*(j%2);m.lathe([(R(a0/H)-.03,a0+.0-(.5 if i==0 and j==0 else 0)),(R(a0/H),a0+.04),(R(a1/H),a1-.04),(R(a1/H)-.03,a1)],24,lambda co,nn,t,c=C(c),q=q:c*(lerp(.62,1.12,sstep(-.9,.95,nn.y*.6+nn.z*.4+nn.x*.15))*q*(1+.07*noise(co,1.4))),caps=False,angle=40)
        m.lathe([(R(y1/H)+.0,y1-.09),(R(y1/H)+.10,y1-.05),(R(y1/H)+.10,y1+.05),(R(y1/H),y1+.09)],24,stn(0xb8b4aa),caps=False,angle=40) if i<n-1 else None
    m.lathe([(3.5,-.5),(3.5,.18),(3.3,.30),(2.8,.32)],20,stn(0x8a8f9c),caps=False,angle=35);m.lathe([(1.80,19.5),(2.0,19.9),(2.60,20.35),(2.72,20.50),(2.72,20.66),(0,20.68)],24,stn(0xc4c0b6),angle=35)
    for i in range(12):a=TAU*i/12;m.box((.22,.62,.42),stn(0xb0aca2),bevel=.04,segs=1,M=RY(a)@TR(0,19.95,2.12)@RX(.62))
    for k,(a,y) in enumerate(((.5,5.0),(2.6,8.4),(-1.4,11.8),(.9,15.2),(-2.4,17.0),(0,9.6))):
        r=R(y/H);X=RY(a)@TR(0,y,r+.02);m.box((.74,1.10,.16),stn(0xd8d4c8),bevel=.04,segs=1,M=X);lit(m,m.mesh([X@V3(x,yy,.09) for x,yy in((-.24,-.40),(.24,-.40),(.24,.24),(.12,.42),(-.12,.42),(-.24,.24))],[(0,1,2,3,4,5)],flat3(0xffc860),ao=0),254);m.box((.04,.80,.03),wd(TID),bevel=0,M=X@TR(0,0,.10),ao=0);m.box((.48,.04,.03),wd(TID),bevel=0,M=X@TR(0,0,.10),ao=0)
    X=TR(0,0,2.80);m.box((1.62,2.62,.34),stn(0xc4c0b6),bevel=.06,segs=1,M=X@TR(0,1.22,.02));m.box((1.18,2.14,.10),wd(0x2a4a6a),bevel=.03,segs=1,M=X@TR(0,1.10,.20));[m.box((.34,2.02,.06),wd(vr(0x3a628a,.06)),bevel=.012,segs=1,M=X@TR(-.36+.36*i,1.08,.25)) for i in range(3)];[m.box((1.08,.10,.03),irn(),bevel=.01,segs=1,M=X@TR(0,y,.29)) for y in(.5,1.7)];ro(m,[(.05,0),(.06,.03),(0,.07)],(.36,1.08,3.09),0,8,brs(),RX(math.pi/2));bx(m,(2.0,.18,.9),(0,.34,3.35),0x9a9eaa,None,.04,stn(0x9a9eaa));lantern(m,(1.12,2.35,3.12),0,1.1);tb(m,[(1.12,2.40,3.12),(1.12,2.62,3.05),(1.0,2.62,2.80)],.025,IR,5,3)
    for i in range(16):a=TAU*i/16;m.tube([V3(2.52*math.sin(a),20.66,2.52*math.cos(a)),V3(2.52*math.sin(a),21.55,2.52*math.cos(a))],.03,5,irn(0x3e4250,1.3),angle=60,ao=.5)
    for y in(21.10,21.55):m.tube([V3(2.52*math.sin(a),y,2.52*math.cos(a)) for a in [TAU*i/32 for i in range(33)]],.032 if y<21.5 else .045,5,irn(0x3e4250,1.3),angle=60,ao=.4)
    m.lathe([(1.52,20.66),(1.55,20.72),(1.55,21.10),(1.42,21.16),(1.30,21.16)],16,wd(0x2a4a6a),caps=False,angle=30)
    for i in range(8):a=TAU*i/8;m.box((.12,1.86,.12),irn(0x3e4250,1.3),bevel=.015,segs=1,M=RY(a)@TR(0,22.08,1.40));b=a+TAU/16;[m.tube([V3(1.42*math.sin(a),y0,1.42*math.cos(a)),V3(1.42*math.sin(a+TAU/8),y1,1.42*math.cos(a+TAU/8))],.022,4,irn(0x3e4250,1.3),angle=60,ao=.3) for y0,y1 in((21.2,22.98),(22.98,21.2))]
    m.lathe([(1.66,22.94),(1.80,23.02),(1.80,23.12),(1.52,23.26),(1.22,23.80),(.72,24.24),(.24,24.46),(.16,24.62),(.22,24.76),(.10,24.92),(0,24.94)],20,irn(0x2f6f73,1.2),angle=30);m.lathe([(1.64,22.96),(1.2,23.0),(0,23.1)],16,wd(0x3a3a44),caps=False,angle=60);orient(m.parts[-1][0],V3(0,-1,0))
    tb(m,[(0,24.9,0),(0,26.3,0)],.035,IR,6,1,irn());plate(m,[(-.75,-.05),(.35,-.05),(.35,-.18),(.80,.02),(.35,.22),(.35,.09),(-.45,.09),(-.75,.30)],-.02,.02,irn(0xe0a840,1.2),M=TR(0,26.0,0)@RY(.7),bevel=.006);m.lathe([(0,-.08),(.08,0),(0,.08)],8,brs(),M=TR(0,26.32,0));return m
def k_lens():       # and its light, burning in rings of glass
    m=BM('k_lens',.1)
    for y0,y1,r0,r1 in((-.72,-.48,.42,.70),(-.44,-.18,.74,.84),(-.14,.14,.88,.88),(.18,.44,.84,.74),(.48,.72,.70,.42)):lit(m,m.lathe([(r0,y0),(r1,y1)],16,lambda co,n,t:lerp(C(0xffd870),C(0xfffbe8),sstep(-.8,.9,n.y+.3*(t%2))),caps=False,angle=20,ao=0),253)
    lit(m,m.lathe([(0,-.70),(.40,-.68)],16,flat3(0xffd870),caps=False,ao=0),253);lit(m,m.lathe([(.40,.68),(0,.70)],16,flat3(0xfffbe8),caps=False,ao=0),253);return m
