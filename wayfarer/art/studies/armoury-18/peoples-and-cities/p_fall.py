# Build 16.44: the fallen Vale, four ways (r_, fall.bin), a house burnt out, and the odd pieces of the coast, the Reach and Mourne. Metres, floor 0, front +z.
from p_small import *
PALE=0xbfffd8
def clod(m,L,seed,c=(0x3a2a1c,0x8a6a48)):[stone(m,(x,y,z),(s*1.15,s*.62,s),c,seed+i,RY(i*1.7),9,6,k=.30) for i,(x,y,z,s) in enumerate(L)]
def bone(m,a,b,r=.022,c=0xe4dcc4):
    a,b=V3(*a),V3(*b);m.tube([a,a.lerp(b,.15),a.lerp(b,.85),b],lambda u:r*(1.5 if u<.02 or u>.98 else .95),7,wd(c),angle=60);[m.lathe([(math.sin(math.pi*i/4),-math.cos(math.pi*i/4)) for i in range(5)],7,wd(c),M=TR(*p)@Matrix.Diagonal((r*1.7,r*1.5,r*1.7,1)),angle=60) for p in(a,b)]
# -- the singing dead --
def r_grave():      # a grave opened from below: 1.2 by 2.1, its stone at -z
    m=BM('r_grave',.45);m.mesh([V3(x,.045,z) for x,z in((-.42,-.72),(.40,-.76),(.47,-.1),(.42,.72),(.05,.82),(-.40,.76),(-.48,.05))],[tuple(range(7))[::-1]],lambda co,n,t:C(0x0a0807),ao=0)
    if m.parts[-1][0].data.polygons[0].normal.y<0:[p.flip() for p in m.parts[-1][0].data.polygons]
    rn=random.Random(5);L=[]
    for i in range(20):a=TAU*i/20+rn.uniform(-.1,.1);L.append((.56*math.sin(a)*(1+.10*rn.random()),.03,.90*math.cos(a)*(1+.08*rn.random()),rn.uniform(.10,.20)))
    clod(m,L+[(.86,.05,.35,.30),(.92,.05,-.10,.26),(.80,.14,.15,.22),(-.82,.03,.55,.20)],30)
    M=TR(0,-.05,-1.08)@RX(-.17)@RZ(.10);S=[]
    for y,w in((0,.33),(.55,.33),(.70,.31),(.82,.25),(.90,.15),(.93,.04)):S.append([M@V3(x*w,y,z) for x,z in((-1,-.075),(1,-.075),(1,.075),(-1,.075))])
    m.loft(S,stn(0x9a9c96,.55,1.2,.18,4),angle=30);m.box((.80,.16,.30),stn(0x8a8c88,.55,1.2,.18,4),bevel=.03,segs=1,M=M@TR(0,.04,0));tb2(m,[M@V3(x,y,.082) for x,y in((-.18,.55),(.18,.55))],.012,0x5a5c58);tb2(m,[M@V3(0,y,.082) for y in(.74,.30)],.012,0x5a5c58);[tb2(m,[M@V3(x,y,.082) for x in(-.2,-.02,.16+.03*k)],.008,0x6a6c68) for k,y in enumerate((.24,.17))]
    for i,(x,z,r,L_) in enumerate(((-.70,.10,.35,1.35),(-.86,.02,.10,1.5),(.30,.98,1.35,.9))):bx(m,(.17,.035,L_),(x,.10+.05*i,z),vr(0x6a4a30,.12),RY(r)@RX(.06*(i-1)),.008);[nail(m,(x+.03,.125+.05*i,z+q*L_*.4),RY(r),.012) for q in(-1,1)]
    H=V3(.12,.04,.30);bone(m,tuple(H),(.19,.44,.42),.020);bone(m,(.15,.03,.32),(.215,.43,.43),.016)          # a hand out of the ground
    for i in range(4):b=V3(.20,.45,.43);d=V3(-.05+.035*i,.085+.02*(i in(1,2)),.035-.01*i);tb2(m,[b,b+d,b+d*1.55+V3(0,-.015,.035)],.0095,0xe4dcc4)
    tb2(m,[V3(.20,.45,.43),V3(.245,.47,.45),V3(.262,.50,.475)],.0095,0xe4dcc4);[tuftg(m,x,z,.26,i,0x5a6a4a,0xa0b080) for i,(x,z) in enumerate(((-.62,-.95),(.62,-.9),(1.15,.5),(-1.05,.8)))];return m
def r_bowl():       # a pale fire in a stone bowl, .8 m up
    m=BM('r_bowl',.35);m.lathe([(.32,-.1),(.34,.04),(.26,.10),(.15,.18),(.12,.42),(.16,.50),(.34,.60),(.40,.72),(.38,.76),(.30,.70),(0,.62)],10,stn(0x7a7e7a,.50,1.2,.18,4),angle=30);[m.box((.05,.13,.05),stn(0x6a6e6a),bevel=.01,segs=1,M=RY(TAU*i/5)@TR(0,.80,.36)@RX(-.2)) for i in range(5)]
    flame(m,(0,.66,0),2.5,3,4,(0x4ac890,PALE,0xf4fff8));skull(m,RY(.0)@TR(0,.30,.13)@Matrix.Diagonal((1,1,1,1)),.105,eye=PALE,jaw=0,c=(0x6a6a60,0xd8d4c0));return m
def r_boards():     # three boards nailed over a doorway 1.5 wide: the threshold at 0, the wall at z 0
    m=M_('r_boards');m.reach=.2
    for y,a,w,c in((1.0,.35,.23,0x7a5e40),(1.72,-.30,.21,0x6e5438),(2.28,.10,.24,0x84684a)):
        R=RZ(a);bx(m,(1.95,w,.045),(0,y,.03),c,R,.008);[nail(m,tuple(V3(0,y,.056)+R@V3(s*(.88-.05*k),(k-.5)*w*.45,0)),None,.014,0x3a3a40) for s in(-1,1) for k in(0,1)];tb2(m,[V3(0,y,.054)+R@V3(x,-.02+.02*math.sin(x*7),0) for x in(-.7,-.3,.1,.5)],.004,0x3a2a1c)
    bx(m,(1.55,.18,.04),(.05,.42,.02),0x6a5036,RZ(-.09),.008);return m
def r_xboard():     # two crossed over a window
    m=M_('r_xboard');m.reach=.2
    for i,(a,c) in enumerate(((.5,0x7a5e40),(-.46,0x6a5036))):R=RZ(a);bx(m,(1.42,.19,.04),(0,0,.025+.03*i),c,R,.008);[nail(m,tuple(V3(s*.62,0,.050+.03*i) if 0 else V3(0,0,.050+.03*i)+R@V3(s*.62,0,0)),None,.014,0x3a3a40) for s in(-1,1)]
    return m
def r_moss():       # dead ivy and pale moss climbing a wall, a metre across
    m=M_('r_moss');m.reach=.2;rn=random.Random(3);[tb2(m,[V3(x0+.10*math.sin(i*1.4+x0*9)+.06*i*d,.02+.24*i,.012) for i in range(6)],.012,0x4a4438) for x0,d in((-.28,-.6),(.0,.4),(.30,.3))]
    leaves(m,[TR(rn.uniform(-.52,.52)*(1-.35*u),.05+1.25*u,.015) for u in [rn.random()**1.3 for _ in range(58)]],5,(.10,.19),(0x4e5e4a,0xa8bc94));return m
def r_candle():     # grave candles on a step
    m=M_('r_candle');m.reach=.15
    for i,(x,z,h) in enumerate(((0,0,.26),(.13,.04,.17),(-.11,.06,.12),(.05,.13,.09))):m.lathe([(.048,0),(.040,.015),(.034,.03),(.033,h-.02),(.037,h-.005),(.026,h),(0,h-.012)],9,wd(0xdfe8d4,.7,1.15),M=TR(x,0,z),angle=40);[m.tube([V3(x+.034*math.sin(a),h-.01,z+.034*math.cos(a)),V3(x+.040*math.sin(a),h-.05-.02*k,z+.040*math.cos(a))],.007,5,wd(0xe8f0dc),angle=80) for k,a in enumerate((.4,2.6,4.4))];flame(m,(x,h-.004,z),.34,1,i,(0x4ac890,PALE,0xf4fff8))
    return m
# -- the counting town --
def r_shaft():      # the street fallen in: a hole 2 m across (stretched to 5 and 11), its edge broken paving and snapped beams
    m=BM('r_shaft',.4);n=22;rn=random.Random(7);E_=[(1.0+.07*math.sin(i*2.3)+.04*math.sin(i*5.1)) for i in range(n)]
    V=[V3(0,.030,0)]+[V3(q*E_[i]*math.sin(TAU*i/n),y,q*E_[i]*math.cos(TAU*i/n)) for q,y in((.70,.030),(.90,.036),(1.0,.05)) for i in range(n)]
    F=[(0,1+i,1+(i+1)%n) for i in range(n)]+[t for k in(0,1) for i in range(n) for t in((1+k*n+i,1+(k+1)*n+i,1+(k+1)*n+(i+1)%n),(1+k*n+i,1+(k+1)*n+(i+1)%n,1+k*n+(i+1)%n))]
    raw(m,V,F,lambda co,nn,t:lerp(C(0x050404),C(0x3a2e24),sstep(.68,1.04,math.hypot(co.x,co.z))**1.6));nocast(m,1)
    for i in range(n):
        a=TAU*(i+.5)/n;r=E_[i];tilt=rn.uniform(.10,.45);M=RY(a+rn.uniform(-.12,.12))@TR(0,.045,r+.02)@RX(tilt);m.box((.26*rn.uniform(.8,1.1),.075,.20*rn.uniform(.8,1.3)),stn(vr(0x8a7c68,.14),.55,1.18,.16,6),bevel=.014,segs=1,M=M)
        if i%2==0:M=RY(a)@TR(rn.uniform(-.05,.05),.03,r+.20)@RX(rn.uniform(-.05,.12))@RY(rn.uniform(-.3,.3));m.box((.24,.06,.17),stn(vr(0x7e705c,.14),.55,1.18,.16,6),bevel=.014,segs=1,M=M)
    clod(m,[(1.12*math.sin(a),.02,1.12*math.cos(a),rn.uniform(.05,.09)) for a in [rn.uniform(0,TAU) for _ in range(12)]],50,(0x3e3024,0x94806a))
    for a,l,b in((.5,.62,.10),(2.4,.50,-.08),(4.3,.70,.05)):p=V3(math.sin(a),0,math.cos(a));bx(m,(.085,.085,l),tuple(p*(1.05-l*.34)+V3(0,.10+b,0)),vr(0x6a4a2e,.1),RY(a)@RX(.16+b),.012);[m.mesh([V3(*q)+p*(1.05-l*.82)+V3(0,.10+b+.06,0) for q in((-.02,0,0),(.02,0,0),(0,.02,-.02),tuple(p*-.10))],[(0,1,3),(1,2,3),(2,0,3)],wd(0xc09a68),angle=10)]
    return m
def r_crack():      # a crack down a wall, 2.8 m, its edges chipped: the wall at z 0
    m=M_('r_crack');P=[(0,0,.03),(.20,-.45,.10),(-.12,-.95,.13),(.16,-1.40,.11),(-.18,-1.95,.09),(.05,-2.40,.055),(-.04,-2.80,.012)];L=[V3(x-w,y,.012) for x,y,w in P];R=[V3(x+w,y,.012) for x,y,w in P];n=len(P);raw(m,L+R,[t for i in range(n-1) for t in((i,i+1,n+i+1),(i,n+i+1,n+i))],flat3(0x14100c));nocast(m,1)
    for (x0,y0),(x1,y1),w in(((.18,-.45),(.72,-.72),.035),((-.14,-.98),(-.66,-1.20),.040),((.14,-1.42),(.58,-1.86),.030),((-.16,-1.94),(-.52,-2.30),.026)):raw(m,[V3(x0,y0+w,.012),V3(x0,y0-w,.012),V3(x1,y1,.012)],[(0,1,2) if x1>x0 else (0,2,1)],flat3(0x14100c))
    rn=random.Random(2)
    for i in range(16):
        k=rn.randrange(n-1);u=rn.random();s=rn.choice((-1,1));x=lerp(P[k][0],P[k+1][0],u)+s*(lerp(P[k][2],P[k+1][2],u)+.02);y=lerp(P[k][1],P[k+1][1],u);m.box((rn.uniform(.05,.12),rn.uniform(.05,.12),.03),stn(0xc4b8a2,.6,1.15,.1,8),bevel=.008,segs=1,M=TR(x,y,.012)@RZ(rn.uniform(0,1.5)))
    return m
def r_rubble():     # a fallen corner, 1.9 m across
    m=BM('r_rubble',.4);rn=random.Random(9)
    for i in range(30):
        r=.95*rn.random()**.7;a=rn.uniform(0,TAU);h=max(0,.62*(1-r/1.0));s=rn.uniform(.22,.40);m.box((s*1.25,s*.55,s*.8),stn(vr((0xa09078,0x8a7a64,0xb4a68e,0x9a5a42)[i%4],.10),.55,1.18,.16,5),bevel=.022,segs=1,M=TR(r*math.sin(a),h*rn.uniform(.3,1)+.06,r*math.cos(a))@RY(rn.uniform(0,3))@RX(rn.uniform(-.5,.5))@RZ(rn.uniform(-.5,.5)))
    for a,b in(((-.7,.05,.5),(.35,.95,-.2)),((.8,.05,.3),(-.1,.78,-.35)),((.1,.1,.95),(.15,.72,.05))):beam(m,a,b,.11,0x6e4e30)
    clod(m,[(.9*math.sin(a),.02,.9*math.cos(a),.13) for a in(.3,1.5,2.4,3.6,4.6,5.5)],70,(0x4a3c2e,0x9a8a72));return m
def r_door():       # a door off its hinges, lying: 1.1 by 2.1
    m=M_('r_door');m.reach=.2;R=RX(-math.pi/2+.10)@RZ(.0)
    X=TR(0,.10,0)@R;[m.box((.205,2.08,.055),wd(vr(0x9a6c40,.12)),bevel=.008,segs=1,M=X@TR(-.42+.21*i,0,0)) for i in range(5)];[m.box((1.0,.12,.05),wd(0x7a5230),bevel=.012,segs=1,M=X@TR(0,y,.05)) for y in(-.72,.72)];m.box((1.24,.10,.045),wd(0x7a5230),bevel=.012,segs=1,M=X@TR(0,0,.048)@RZ(.95))
    for y in(-.72,.72):m.box((.40,.055,.02),irn(),bevel=.006,segs=1,M=X@TR(-.36,y,.083));m.tube([X@V3(-.56+.03*math.cos(t),y,.075+.03*math.sin(t)) for t in [TAU*k/8 for k in range(9)]],.012,5,irn(),angle=60)
    m.tube([X@V3(.36+.055*math.sin(t),.0+.055*math.cos(t),.085) for t in [TAU*k/10 for k in range(11)]],.012,5,irn(),angle=60);return m
# -- the ash Vale --
def r_fire():       # a pool of fire, 2 m across (stretched), under a broken crust
    m=BM('r_fire',.35);n=24;E_=[1.0+.06*math.sin(i*1.9)+.04*math.sin(i*4.3) for i in range(n)];raw(m,[V3(0,.050,0)]+[V3(q*E_[i]*math.sin(TAU*i/n),.050-.012*(q>.7),q*E_[i]*math.cos(TAU*i/n)) for q in(.55,1.0) for i in range(n)],[(0,1+i,1+(i+1)%n) for i in range(n)]+[t for i in range(n) for t in((1+i,1+n+i,1+n+(i+1)%n),(1+i,1+n+(i+1)%n,1+(i+1)%n))],lambda co,nn,t:lerp(C(0xffe07a),C(0xff6a18),sstep(.15,.95,math.hypot(co.x,co.z)+.22*noise(co,5))));PW.lit(m,m.parts[-1][0],253);nocast(m,1);rn=random.Random(5)
    for i in range(n):a=TAU*(i+.4)/n;k=rn.uniform(.10,.18);stone(m,(E_[i]*1.02*math.sin(a),.02,E_[i]*1.02*math.cos(a)),(k*1.2,k*.62,k),(0x1c1614,0x6a5a52),i+3,RY(a),8,5,k=.34)
    for i in range(11):a=rn.uniform(0,TAU);r=.72*rn.random()**.6;k=rn.uniform(.09,.20);plate(m,[(k*(1+.2*math.sin(j*2.1+i))*math.cos(TAU*j/6),k*.8*(1+.2*math.cos(j*1.7+i))*math.sin(TAU*j/6)) for j in range(6)],-.02,.028,stn(0x2a201c,.5,1.35,.2,8),M=TR(r*math.sin(a),.062,r*math.cos(a))@RY(rn.uniform(0,3))@RX(-math.pi/2+rn.uniform(-.10,.10)),bevel=.010)
    for a,r,s in((.6,.35,1.5),(2.7,.55,1.2),(4.6,.45,1.7),(5.6,.75,1.0)):flame(m,(r*math.sin(a),.04,r*math.cos(a)),s,1,int(a*9))
    return m
CH=(0x14100e,0x4a403a)
def r_ribs():       # what is left of a roof: for a house 8 by 6, set on the wall-heads at 0, the ridge along x at 2.4
    m=BM('r_ribs',.4);K=stn(0x2c2420,.45,1.6,.25,7);kb=lambda a,b,w:(lambda a,b:m.box((w,(b-a).length,w),K,bevel=.02,segs=1,M=TR(*((a+b)/2))@V3(0,1,0).rotation_difference((b-a).normalized()).to_matrix().to_4x4()))(V3(*a),V3(*b));rn=random.Random(8)
    for i in range(7):
        x=-3.9+1.3*i
        for s in(-1,1):
            u=1.0 if (i*2+(s>0))%5 not in(1,3) else rn.uniform(.35,.65);kb((x,-.05,s*3.15),(x+rn.uniform(-.1,.1),2.4*u-.05,s*3.15*(1-u)),.20)
            if u<1:q=V3(x,2.4*u-.05,s*3.15*(1-u));PW.lit(m,m.lathe([(0,-.05),(.10,-.02),(.09,.05),(0,.11)],6,flat3(0xff7a24),M=TR(*q)@RX(-s*.9),ao=0),253)
    kb((-4.1,2.38,0),(-.6,2.40,0),.24);kb((1.2,2.30,0),(4.1,2.38,0),.24);kb((-.5,2.36,.05),(.7,.55,.6),.22)
    for y in(.0,):[kb((-4.1,y,s*3.12),(4.1,y,s*3.12),.22) for s in(-1,1)]
    kb((-2.6,1.05,-1.75),(1.0,1.15,-1.72),.12);kb((-.4,.85,2.0),(2.8,1.0,1.9),.12);kb((-2.0,.1,.9),(-3.0,1.5,1.2),.16);kb((2.2,.0,-1.0),(1.4,1.6,-.9),.16);kb((.2,.02,-2.2),(1.6,.4,1.2),.18)
    clod(m,[(rn.uniform(-3.4,3.4),.02,rn.uniform(-2.4,2.4),rn.uniform(.16,.34)) for _ in range(12)],60,CH);[PW.lit(m,m.lathe([(0,-.03),(.09,0),(.07,.05),(0,.07)],6,flat3(0xff6a18),M=TR(rn.uniform(-3,3),.12,rn.uniform(-2.2,2.2)),ao=0),253) for _ in range(6)];return m
def r_soot():       # soot licked up a wall, 1.6 by 2.4, its foot at 0, the wall at z 0
    m=M_('r_soot')
    for k,(w,h,c,z) in enumerate(((.82,2.4,0x2c231d,.008),(.58,1.85,0x15100d,.016))):
        n=9;T=[(-w+2*w*i/(n-1),h*((.52,.80,.60,1.0,.72,.94,.58,.84,.50)[i])*(1-.12*abs(i/(n-1)*2-1))) for i in range(n)];B=[(-w*.80+1.6*w*i/(n-1),0) for i in range(n)];V=[V3(x,y,z) for x,y in B]+[V3(x,y*.45,z) for x,y in T]+[V3(x,y,z) for x,y in T];raw(m,V,[t for q in(0,1) for i in range(n-1) for t in((q*n+i,q*n+i+1,(q+1)*n+i+1),(q*n+i,(q+1)*n+i+1,(q+1)*n+i))],flat3(c));nocast(m,1)
    return m
def r_shell():      # a cottage burnt out, 7 by 6: 1.5 to 3 m of black wall, the chimney standing, a heap where the roof came in
    m=BM('r_shell',.6);W,D=7.0,6.0;K=stn(0x3a322e,.45,1.45,.22,4);rn=random.Random(6);X_=[(W,TR(0,0,D/2-.2),lambda x:2.6-1.3*sstep(-1,3,x)+.3*math.sin(x*2.2),(-.75,.75)),(W,TR(0,0,-D/2+.2)@RY(math.pi),lambda x:2.9-.8*sstep(0,3.4,-x)+.25*math.sin(x*3.1),None),(D,TR(W/2-.2,0,0)@RY(math.pi/2),lambda x:1.9+.9*math.sin(x*1.3+1),None),(D,TR(-W/2+.2,0,0)@RY(-math.pi/2),lambda x:2.8-.5*abs(x)/3+.2*math.sin(x*4),None)]
    for L,M,h,gap in X_:
        n=int(L/.62)
        for i in range(n):
            x=-L/2+L*(i+.5)/n;H=h(x);q=0;y=-.3
            if gap and gap[0]<x<gap[1]:continue
            while y<H:hh=.40;k=rn.uniform(.86,1.12);off=.0;m.box((L/n-.012,hh-.012,.42),lambda co,nn,t,k=k:K(co,nn,t)*k,bevel=.025,segs=1,M=M@TR(x+off,y+hh/2,rn.uniform(-.012,.012)));y+=hh
    for y in range(9):m.box((1.15-.04*y,.50,.90-.03*y),lambda co,nn,t,k=rn.uniform(.8,1.15):stn(0x6a4a40,.45,1.35,.22,5)(co,nn,t)*k,bevel=.03,segs=1,M=TR(-W/2+.75,.25+.5*y,-1.2))
    m.box((.95,.05,.70),flat3(0x0c0a0a),bevel=0,M=TR(-W/2+.75,4.51,-1.2),ao=0);kb=lambda a,b,w:(lambda a,b:m.box((w,(b-a).length,w),stn(0x2c2420,.45,1.6,.25,7),bevel=.02,segs=1,M=TR(*((a+b)/2))@V3(0,1,0).rotation_difference((b-a).normalized()).to_matrix().to_4x4()))(V3(*a),V3(*b))
    for a,b in(((-2.4,2.5,-2.7),(.6,.25,.9)),((1.0,2.4,-2.7),(1.3,.2,1.2)),((3.0,1.9,.6),(-.6,.3,-.4)),((-2.8,2.4,1.5),(.4,.35,1.9)),((2.6,2.3,-2.6),(3.0,.3,.2))):kb(a,b,.20)
    kb((-.85,-.1,D/2-.2),(-.85,2.35,D/2-.2),.20);kb((.85,-.1,D/2-.2),(.85,2.1,D/2-.2),.20);kb((-1.0,2.35,D/2-.2),(.95,2.12,D/2-.2),.20)
    clod(m,[(rn.uniform(-2.6,2.8),rn.uniform(.02,.32),rn.uniform(-2.2,2.0),rn.uniform(.25,.55)) for _ in range(20)],80,CH);[PW.lit(m,m.lathe([(0,-.03),(.11,0),(.09,.06),(0,.09)],6,flat3(0xff6a18),M=TR(rn.uniform(-2.4,2.4),.34,rn.uniform(-2,2)),ao=0),253) for _ in range(6)];[tuftg(m,x,z,.34,i,0x3a3a28,0x7a7a50) for i,(x,z) in enumerate(((-3.8,2.6),(3.8,1.4),(2.4,3.4),(-1.8,3.5)))];return m
# -- the drowned Vale --
def r_reeds():      # reeds and bulrushes, chest high
    m=M_('r_reeds');rn=random.Random(3);V=[];F=[]
    for i in range(26):
        a=rn.uniform(0,TAU);r=.42*rn.random()**.6;p=V3(r*math.sin(a),-.05,r*math.cos(a));h=rn.uniform(1.0,1.75);b=V3(math.sin(a),0,math.cos(a))*rn.uniform(.10,.42);w=V3(math.cos(a),0,-math.sin(a))*rn.uniform(.016,.028);o=len(V);V+=[p-w,p+w,p+b*.35+V3(0,h*.6,0)-w*.9,p+b*.35+V3(0,h*.6,0)+w*.9,p+b+V3(0,h,0)];F+=[(o,o+1,o+3),(o,o+3,o+2),(o+2,o+3,o+4),(o+1,o,o+3),(o+3,o,o+2),(o+3,o+2,o+4)]
    leafy(m,raw(m,V,F,lambda co,n,t:lerp(C(0x24502e),C(0x8ab85a),sstep(0,1.5,co.y))*(1 if t%2 else .86)))
    for i in range(5):a=i*1.3+.4;p=V3(.22*math.sin(a),0,.22*math.cos(a));h=1.35+.14*i%.5+.12*i*.5;leafy(m,m.tube([p,p*1.25+V3(0,h*.6,0),p*1.6+V3(0,h,0)],.011,5,wd(0x5a8a3c),angle=80));leafy(m,m.lathe([(0,-.13),(.030,-.11),(.034,0),(.030,.10),(.008,.12),(.006,.19),(0,.20)],8,wd(0x6a4428),M=TR(*(p*1.6+V3(0,h,0))),angle=50))
    return m
def r_drift():      # what the water left on a step: a bleached bough, a plank, weed, a shell or two
    m=BM('r_drift',.3);PW.bole(m,[(-1.15,.10,.05),(-.4,.13,-.06),(.4,.11,.05),(1.15,.17,-.02)],.115,.05,0x7a7060,0xd8ccb0,n=9,k=4,roots=0,flare=.25,ridge=.06);PW.bole(m,[(.25,.14,.0),(.55,.34,.18),(.70,.62,.22)],.055,.018,0x7a7060,0xd8ccb0,n=7,k=3,roots=0,flare=.3);PW.bole(m,[(-.45,.14,-.05),(-.70,.30,-.26),(-.95,.40,-.30)],.050,.016,0x7a7060,0xd8ccb0,n=7,k=3,roots=0,flare=.3)
    bx(m,(1.25,.045,.17),(-.1,.05,.36),0x9a8462,RY(.18)@RZ(.03),.008);rn=random.Random(4);V=[];F=[]
    for i in range(24):x=rn.uniform(-1.0,1.0);z=rn.uniform(-.10,.12);L=rn.uniform(.20,.42);s=rn.choice((-1,1));o=len(V);V+=[V3(x-.03,.22,z),V3(x+.03,.22,z),V3(x+.05,.09,z+s*L*.5),V3(x+rn.uniform(-.08,.08),.015,z+s*L)];F+=[(o,o+1,o+2),(o,o+2,o+3),(o+1,o,o+2),(o+2,o,o+3)]
    raw(m,V,F,lambda co,n,t:lerp(C(0x1e3a24),C(0x5a8a48),((t*5)%9)/9));[m.lathe([(0,0),(.05,.004),(.058,.02),(.03,.045),(0,.05)],9,wd(0xe8dccc),M=TR(x,.0,z)@RX(.2),angle=40) for x,z in((.75,.34),(-.85,.42))];return m
def r_tide():       # a metre of tide-line on a wall: slime from 0 to .9 up, weed hanging from its top edge, the wall at z 0
    m=M_('r_tide');n=9;T=[.90+.05*math.sin(i*2.1)-.04*math.cos(i*3.7) for i in range(n)];raw(m,[V3(-.5+i/(n-1),0,.016) for i in range(n)]+[V3(-.5+i/(n-1),T[i]*.55,.018) for i in range(n)]+[V3(-.5+i/(n-1),T[i],.012) for i in range(n)],[t for q in(0,1) for i in range(n-1) for t in((q*n+i,q*n+i+1,(q+1)*n+i+1),(q*n+i,(q+1)*n+i+1,(q+1)*n+i))],lambda co,nn,t:lerp(C(0x1c2c24),C(0x4a6448),sstep(.35,.95,co.y))*(1+.16*noise(co,6)));nocast(m,1);rn=random.Random(5);V=[];F=[]
    for i in range(15):x=-.48+.96*i/14+rn.uniform(-.02,.02);y=T[min(n-1,int((x+.5)*(n-1)))]-.02;L=rn.uniform(.14,.46);o=len(V);V+=[V3(x-.026,y,.024),V3(x+.026,y,.024),V3(x+.020,y-L*.6,.050),V3(x-.018,y-L*.62,.046),V3(x+rn.uniform(-.03,.03),y-L,.034)];F+=[(o,o+3,o+2),(o,o+2,o+1),(o+3,o+4,o+2)]
    raw(m,V,F,lambda co,nn,t:lerp(C(0x244a2c),C(0x7aa850),((t*4)%9)/9));[m.lathe([(.030,0),(.022,.016),(.012,.022),(0,.018)],6,flat3(0xd0ccb8),M=TR(rn.uniform(-.45,.45),rn.uniform(.15,.75),.018)@RX(math.pi/2),angle=40,ao=.3) for _ in range(7)];return m
# -- what people did about it --
def r_barr():       # a piece of the Watch's barricade, 3.4 m: a cart on its side, doors, stakes to +z
    m=BM('r_barr',.45)
    for i in range(5):bx(m,(.27,2.0-.12*(i%2),.06),(-1.25+.28*i,.95,.0),vr(0x8a6038,.12),RX(-.20)@RZ(.03*(i-2)),.012)
    for y in(.45,1.5):bx(m,(1.55,.13,.07),(-.70,y,.06-.2*(y-1)),0x6e4a2a,RX(-.20),.015)
    wheel_(m,TR(.55,.92,.18)@RY(math.pi/2-.12)@RX(.2),.72);beam(m,(.05,.15,.05),(1.7,.75,.05),.14,0x6e4a2a);beam(m,(.2,1.25,-.05),(1.65,.35,.0),.12,0x7a5432);bx(m,(1.35,.62,.62),(1.05,.31,-.30),0x9a6c40,RY(.15),.03);bx(m,(.62,.55,.55),(1.15,.88,-.28),0x8a5e38,RY(-.3),.03)
    [m.lathe([(0,0),(.26,0),(.31,.10),(.30,.24),(.20,.32),(0,.33)],10,wd(vr(0xb89a6a,.1)),M=TR(x,y,z)@RZ(r)@Matrix.Diagonal((1.25,1,.85,1)),angle=50) for x,y,z,r in((-1.35,0,-.42,0),(-.72,0,-.48,0),(-.10,0,-.46,0),(-1.02,.27,-.44,.06),(-.40,.27,-.46,-.05),(-.70,.53,-.45,0))]
    for i,x in enumerate((-1.45,-.75,.0,.8,1.5)):spike(m,TR(x,.10,.35)@RX(.95+.06*(i%2))@RZ(.10*(i-2)*.4),1.75,.075,i)
    PW.leafy(m,m.mesh([V3(-1.32,2.0,-.12),V3(-1.32,1.45,-.10),V3(-.95,1.95,-.16),V3(-.98,1.50,-.06),V3(-.62,2.02,-.10),V3(-.66,1.54,-.14)],[(0,1,3,2),(2,3,5,4)],flat3(0x2f4f9a),ao=0,angle=80));PW.leafy(m,m.mesh([V3(-1.32,2.0,-.125),V3(-1.32,1.45,-.105),V3(-.95,1.95,-.165),V3(-.98,1.50,-.065),V3(-.62,2.02,-.105),V3(-.66,1.54,-.145)],[(2,3,1,0),(4,5,3,2)],flat3(0x24407c),ao=0,angle=80));return m
def r_ward():       # one of Harron's warding stones, 1.9 m, still lit
    m=BM('r_ward',.4);S=[]
    for y,w,d in((-.2,.46,.32),(.10,.45,.31),(.8,.38,.27),(1.5,.31,.22),(1.75,.22,.16),(1.88,.08,.06)):S.append([V3(math.copysign(abs(math.sin(a))**.6,math.sin(a))*w,y+.05*math.sin(a*2+1),math.copysign(abs(math.cos(a))**.6,math.cos(a))*d) for a in [TAU*i/12 for i in range(12)]])
    m.loft(S,lambda co,nn,t:C(0x565a6c)*lerp(.50,1.35,sstep(-.9,.95,nn.y*.8+nn.z*.35))*(1+.18*noise(co,4)),angle=32);f=lambda y:lerp(.325,.235,(y-.1)/1.4)
    for k,y in enumerate((1.30,.88,.46)):
        for z in(1,-1):rune(m,(I4 if z>0 else RY(math.pi))@TR(0,y,f(y)),.23,((2,6,5),(3,5,2))[z<0][k],0xffb45a)
    for i in range(7):a=i*.9;stone(m,(.62*math.sin(a),.02,.54*math.cos(a)),(.14,.09,.12),(0x2a2624,0x7a706a),i+3,None,8,5)
    return m
def r_note():       # a sheet of paper under a stone
    m=M_('r_note');m.reach=.12;leafpaper(m,.50,.38,TR(0,.024,0)@RY(.1),7);m.mesh([V3(.18,.027,.12),V3(.27,.027,.15),V3(.255,.075,.20)],[(0,1,2),(2,1,0)],flat3(0xf8f0d8),ao=0);stone(m,(-.17,.045,-.11),(.075,.05,.065),(0x5a5a60,0xb4b4ba),4,None,9,6);return m
# -- the coast, the Reach, Mourne --
def k_flagpole():   # where the Kestrel puts in: a pole and a blue pennant
    m=BM('k_flagpole',.3);m.lathe([(.075,-.2),(.066,.1),(.052,2.62),(.030,2.68),(0,2.69)],9,lambda co,n,t:wd(0xf0e6d0)(co,n,t) if 1.35<co.y<1.75 else wd(0x7a5432)(co,n,t),angle=40);ro(m,[(.05,0),(.075,.03),(.075,.07),(.04,.11),(0,.12)],(0,2.66,0),OCH,10,brs())
    for i in range(5):a=i*1.3;stone(m,(.17*math.sin(a),.03,.17*math.cos(a)),(.12,.08,.10),(0x5a5c66,0xb0b4c0),i+3,None,8,5)
    G=[[(.055+.86*i/6,2.58-.60*(j/3)*(1-.55*(i/6)**1.2)-.06*(i/6),.05*math.sin(i*1.25)*(i/6)) for j in range(4)] for i in range(7)];ob=m.loft([[V3(*q)+V3(0,0,.006) for q in r]+[V3(*q)-V3(0,0,.006) for q in r[::-1]] for r in G],lambda co,n,t:C(0x3a62a8)*lerp(.8,1.15,.5+.5*math.sin(co.x*9)),angle=70);PW.leafy(m,ob);tb(m,[(.06,2.56,0),(.075,1.9,.02),(.07,1.05,.05)],.008,0xd8bc84,4,3);m.tube([V3(.055,1.0,.05),V3(.10,1.0,.05),V3(.10,1.10,.05)],.012,5,irn());return m
def k_ropewalk():   # one bay of the ropewalk, 4 m to -z: a post with a notched yoke, the long rope sagging to the next
    m=BM('k_ropewalk',.3);m.lathe([(.095,-.2),(.085,.0),(.074,1.02),(.05,1.06),(0,1.07)],9,wd(0x7a5432),angle=40);bx(m,(.62,.085,.09),(0,1.0,0),0x8a5e38,bev=.02);[bx(m,(.05,.15,.07),(x,1.08,0),0x8a5e38,bev=.012) for x in(-.27,-.09,.09,.27)];[beam(m,(s*.05,.62,0),(s*.25,.97,0),.045,0x6e4a2a) for s in(-1,1)]
    for x,r,c in((-.18,.034,0xd8bc84),(.0,.040,0xcaa868),(.18,.030,0xe0c890)):m.tube([V3(x+.012*math.sin(i*.9+x*9),1.075-.13*math.sin(math.pi*i/12),-4*i/12) for i in range(13)],r,7,lambda co,n,t,c=c:C(c)*lerp(.62,1.15,sstep(-.8,.9,n.y))*(1+.16*math.sin(co.z*46+math.atan2(co.y-1,co.x)*2)),angle=70)
    [tuftg(m,.2*math.sin(a),.2*math.cos(a),.26,int(a*9)) for a in(.6,3.4)];return m
def k_ghost():      # somebody drowned, walking the rope: it gives its own light
    m=M_('k_ghost');Gc=lambda a,b:(lambda co,n,t:lerp(C(a),C(b),sstep(-.7,.9,n.y*.5+n.z*.5))*(.72+.40*sstep(0,1.5,co.y)));nn=16
    R=[]
    for y,w,d,z in((.0,.36,.30,-.10),(.10,.33,.28,-.08),(.45,.24,.20,-.03),(.85,.185,.15,.0),(1.10,.20,.145,.02),(1.28,.215,.13,.04),(1.36,.12,.10,.05)):R.append([V3(w*math.sin(a)*(1+(.10 if y<.5 else .03)*math.sin(a*5)),y+(.05*math.sin(a*3) if y<.05 else 0),z+d*math.cos(a)*(1+(.10 if y<.5 else .03)*math.sin(a*5))) for a in [TAU*i/nn for i in range(nn)]])
    lit(m,m.loft(R,Gc(0x2e4c5c,0x86b4c4),angle=50));H=TR(0,1.50,.10)@RX(.30);lit(m,m.lathe([(math.sin(math.pi*i/8),-math.cos(math.pi*i/8)) for i in range(9)],14,Gc(0x6a98a4,0xc4e4ea),M=H@Matrix.Diagonal((.095,.12,.105,1)),angle=60))
    for s in(-1,1):m.mesh([H@V3(s*.038+x,.012+y,.102) for x,y in((-.018,0),(0,.012),(.018,0),(0,-.014))],[(0,1,2,3),(3,2,1,0)],flat3(0x0c1a22),ao=0);lit(m,m.tube([V3(s*.20,1.27,.05),V3(s*.25,1.05,.08),V3(s*.21,.83,.17)],lambda u:lerp(.058,.040,u),8,Gc(0x2e4c5c,0x86b4c4),angle=60));lit(m,m.lathe([(math.sin(math.pi*i/5),-math.cos(math.pi*i/5)) for i in range(6)],8,flat3(0xa8d0d8),M=TR(s*.205,.775,.19)@Matrix.Diagonal((.028,.060,.034,1)),ao=0))
    rn=random.Random(4)
    for i in range(16):a=lerp(1.25,TAU-1.25,i/15);p=H@V3(.085*math.sin(a),.09,.095*math.cos(a));L=rn.uniform(.32,.62);lit(m,m.tube([p,p+V3(.05*math.sin(a),-L*.45,.05*math.cos(a)-.01),p+V3(.06*math.sin(a)+rn.uniform(-.03,.03),-L,.06*math.cos(a)-.02)],lambda u:.020*(1-u*.75),5,flat3((0x24464e,0x34606a,0x1e3a44)[i%3]),angle=80,ao=0))
    for i in range(7):a=i*.9+.3;p=V3(.21*math.sin(a),1.26-.03*(i%3),.04+.14*math.cos(a));leafy(m,raw(m,[p,p+V3(.03,0,0),p+V3(.05*math.sin(a)+.02,-.24,.05*math.cos(a)),p+V3(.04*math.sin(a),-.40-.05*(i%2),.04*math.cos(a))],[(0,1,2),(0,2,3),(1,0,2),(2,0,3)],flat3(0x3a7a52)))
    [lit(m,m.lathe([(0,-.022),(.009,-.004),(.007,.008),(0,.026)],5,flat3(0xc8f0ff),M=TR(.27*math.sin(a),y,.24*math.cos(a)),ao=0)) for a,y in((.4,.62),(1.9,.35),(3.6,.72),(5.0,.28),(2.6,.9))];return m
def k_skin():       # a sealskin folded on a rock
    m=BM('k_skin',.3);stone(m,(0,.10,0),(.62,.27,.48),(0x4a5058,0xb4babc),7,None,12,7);stone(m,(.55,.02,.30),(.24,.15,.20),(0x4a5058,0xb4babc),9,None,9,6);SK=lambda co,n,t:lerp(C(0x2e343c),C(0x8a949e),sstep(-.6,.95,n.y*.7+n.x*.3))*(.80 if noise(co,16)>.34 else 1.06)
    Y=lambda x,z:max(.055,.115+.275*max(0,1-(x/.66)**2-(z/.52)**2)**.5)+.018;G=[]
    W=lambda u:.17*math.exp(-((u-.80)/.13)**2)+.31*math.exp(-((u-.12)/.40)**2)+.10+.17*math.exp(-((u-.28)/.075)**2)+.16*math.exp(-((u+.80)/.10)**2)-.05*math.exp(-((u+.62)/.10)**2)
    for i in range(27):
        u=-.92+1.86*i/26;w=W(u)*min(1,(.96-abs(u-.02))/.10+.12);G.append([V3(u*.86+.05*math.sin(v*2),Y(u*.86,v*w)+.012*math.sin(u*14+v*5),v*w-.05*(abs(v)>.6)*0-.10*max(0,abs(v)-.55)*(1 if u<.4 else 0)*0) for v in [-1+j/5 for j in range(11)]])
    m.loft([[q+V3(0,.012,0) for q in r]+[q-V3(0,.006,0) for q in r[::-1]] for r in G],SK,angle=60)
    for s in(-1,1):m.lathe([(0,-.012),(.018,0),(0,.012)],8,flat3(0x0c0c10),M=TR(.70,Y(.70,.0)+.028,s*.075)@RX(math.pi/2*0),ao=0)
    m.lathe([(0,-.012),(.022,0),(0,.014)],8,flat3(0x14161a),M=TR(.80,Y(.80,0)+.022,0),ao=0);return m
def k_cave():       # the mouth of a sea cave: 3 m wide in a ring of black rock, weed hanging in it
    m=BM('k_cave',.7);rn=random.Random(6)
    for i in range(13):a=math.pi*(-.10+1.20*i/12);r=2.35+rn.uniform(-.10,.14);k=rn.uniform(.62,.90);stone(m,(-r*math.cos(a),.1+2.45*math.sin(a),rn.uniform(-.15,.15)),(k*1.05,k*.90,k*1.05),(0x2e3a42,0x9aaab0),i+3,RY(rn.uniform(0,3)),10,7,mossy=(0x2e4a34,0x6a9a58) if i%3==0 else None)
    raw(m,[V3(0,1.2,-.30)]+[V3(-2.2*math.cos(a),.05+2.3*math.sin(a),-.30) for a in [math.pi*(-.12+1.24*i/16) for i in range(17)]],[(0,i+2,i+1) for i in range(16)]+[(0,1,17)],lambda co,n,t:lerp(C(0x04080c),C(0x16262e),sstep(.8,2.3,math.hypot(co.x,co.y-1))));nocast(m,1);V=[];F=[]
    for i in range(22):a=math.pi*(.10+.80*rn.random());p=V3(-1.75*math.cos(a),.15+1.85*math.sin(a),.35+rn.uniform(-.1,.2));L=rn.uniform(.35,1.05);o=len(V);V+=[p-V3(.045,0,0),p+V3(.045,0,0),p+V3(.035,-L*.55,.05),p+V3(-.035,-L*.55,.05),p+V3(rn.uniform(-.05,.05),-L,.02)];F+=[(o,o+3,o+2),(o,o+2,o+1),(o+3,o+4,o+2),(o+2,o+3,o),(o+1,o+2,o),(o+2,o+4,o+3)]
    leafy(m,raw(m,V,F,lambda co,n,t:lerp(C(0x1e4a34),C(0x6aa858),((t*4)%9)/9)));[stone(m,(x,.0,z),(s*1.2,s*.7,s),(0x2e3a42,0x9aaab0),i+30,None,9,6) for i,(x,z,s) in enumerate(((-2.7,.9,.55),(2.8,.8,.62),(-1.9,1.5,.34),(2.0,1.4,.40)))];return m
def k_necro():      # a black stone the dead set up in the squares of Saltmarrow: 3.6 m, a skull in it, a pale fire on top
    m=BM('k_necro',.5);Z=stn(0x4a4a58,.45,1.45,.18,3);m.loft([[V3(w*x,y,w*z) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w in((-.2,.95),(.28,.92),(.34,.80),(.62,.78),(.68,.62),(2.70,.40),(2.78,.50),(2.98,.50),(3.02,.36))],Z,angle=24)
    for i in range(4):R=RY(i*math.pi/2);tooth_=[(x,h) for x,h in((-.36,.42),(.36,.42))];[m.loft([[R@V3(x+a*w,y,.38+b*w) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w in((2.9,.09),(3.12,.07),(3.12+h,.008))],Z,angle=24) for x,h in tooth_];rune(m,R@TR(0,1.12,.585)@RX(-.11),.42,i*2+1,GRN);seam(m,[R@V3(x,y,.80-.0) for x,y in((-.42,.48),(-.1,.42),(.2,.52),(.5,.45))],.018)
    skull(m,TR(0,2.05,.44)@RX(-.05),.27,jaw=1);skull(m,RY(math.pi)@TR(0,2.05,.44)@RX(-.05),.27,jaw=1);flame(m,(0,2.98,0),3.6,3,7,(0x1fae7e,GRN,0xe8fff4));return m
def mk_throne():    # the Gravelord's seat, 3.6 m wide: steps to +z, a back of black blades, a horned skull over it
    m=BM('mk_throne',.6);Z=stn(0x4a4a5a,.45,1.45,.18,3)
    for i,(w,d) in enumerate(((3.6,2.6),(3.0,2.0),(2.5,1.5))):m.box((w,.26,d),Z,bevel=.05,segs=1,M=TR(0,.13+.26*i,-.1-.25*i))
    m.box((1.5,.62,1.05),Z,bevel=.06,segs=1,M=TR(0,1.08,-.55));m.box((1.30,.12,.95),wd(0x6a1f3a,.6,1.25),bevel=.05,segs=2,M=TR(0,1.44,-.50))
    for s in(-1,1):m.box((.30,.95,1.10),Z,bevel=.05,segs=1,M=TR(s*.90,1.25,-.55));skull(m,TR(s*.90,1.86,-.02),.20,jaw=0);x=s*1.42;ro(m,[(.20,0),(.15,.05),(.07,.12),(.06,1.15),(.13,1.24),(.20,1.32),(.17,1.33),(0,1.28)],(x,.26,.55),0x3a3a4c,9,irn(0x4a4a60));flame(m,(x,1.56,.55),1.7,3,5+s,(0x1fae7e,GRN,0xe8fff4))
    m.box((1.9,2.3,.34),Z,bevel=.06,segs=1,M=TR(0,2.1,-1.15))
    for i,(x,h) in enumerate(((-1.15,2.2),(-.82,2.9),(-.48,3.4),(.48,3.4),(.82,2.9),(1.15,2.2))):m.loft([[V3(x*(1+.10*u)+a*w,y,-1.18+b*w*.5) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w,u in((.6,.17,0),(1.2+h*.55,.15,.4),(1.2+h*.8,.11,.8),(1.2+h,.01,1.2))],Z,angle=24)
    skull(m,TR(0,3.45,-1.0)@RX(.10),.46,jaw=1,horns=1.1);[seam(m,[(x,1.65,-.965),(x+.08,2.1,-.965),(x-.05,2.6,-.965),(x+.04,2.95,-.965)],.018) for x in(-.55,.55)]
    for i in range(9):a=rnd9(i);bone(m,(-1.3+.33*i,.56,.55+.1*a),(-1.15+.33*i,.60,.95-.12*a),.026)
    return m
def rnd9(i):return math.sin(i*12.9898)
def x_cairn():      # four red stones on top of one another
    m=BM('x_cairn',.4);[stone(m,(.03*math.sin(i*2.3),y,.03*math.cos(i*1.7)),(r,h,r*.92),(0x7a3a26,0xe0906a),i+3,RY(i*1.1),12,7) for i,(y,r,h) in enumerate(((.24,.54,.27),(.66,.44,.22),(1.02,.35,.19),(1.32,.26,.16)))];[stone(m,(.75*math.sin(a),.02,.7*math.cos(a)),(.15,.09,.13),(0x7a3a26,0xe0906a),i+20,None,8,5) for i,a in enumerate((.4,1.8,3.1,4.6,5.7))];[tuftg(m,.8*math.sin(a),.8*math.cos(a),.3,int(a*7),0xa08a4a,0xe8d890) for a in(1.1,3.9)];return m
def x_grave():      # a grave in the red ground: a heap of stones, a cross of two sticks, a hat on it. The head at -z
    m=BM('x_grave',.4);rn=random.Random(5)
    for i in range(24):u=rn.random();v=rn.uniform(-1,1);k=rn.uniform(.14,.24);stone(m,(v*.42*(1-.3*abs(u-.5)),.06+.17*(1-abs(v))*(1-abs(u-.5)),-.72+1.55*u),(k*1.1,k*.7,k),(0x7a3a26,0xe0906a),i+3,None,8,5)
    beam(m,(0,-.2,-1.02),(.02,1.12,-1.05),.095,0x7a5a3a);beam(m,(-.36,.80,-1.02),(.36,.84,-1.0),.085,0x7a5a3a);m.tube([V3(.075*math.sin(a),.82+.05*math.sin(a*.5+1),-1.03+.075*math.cos(a)) for a in [TAU*2*k/18 for k in range(19)]],.014,5,wd(0xd8bc84),angle=70)
    X=TR(.02,1.05,-1.05)@RZ(-.14);m.lathe([(0,.17),(.09,.165),(.105,.06),(.24,.03),(.25,.02),(.235,.012),(0,.012)],16,wd(0x7a5232),M=X,angle=40);m.lathe([(.104,.065),(.112,.068),(.108,.095),(.100,.098)],16,flat3(0x2e2018),M=X,caps=False,angle=40);[tuftg(m,x,z,.30,i,0xa08a4a,0xe8d890) for i,(x,z) in enumerate(((.62,-.8),(-.6,.4),(.5,.95)))];return m
def r_hole():       # where fire went through a roof: on the slope itself (up is out of it), 2.4 across, the burnt rafters showing
    m=BM('r_hole',.3);n=20;E_=[1.05+.20*math.sin(i*2.7)+.13*math.sin(i*5.9+1) for i in range(n)];P=lambda q,y:[V3(q*E_[i]*math.sin(TAU*i/n),y,q*E_[i]*math.cos(TAU*i/n)*.86) for i in range(n)]
    raw(m,[V3(0,.045,0)]+P(.72,.045)+P(1.0,.05)+P(1.24,.012),[(0,1+i,1+(i+1)%n) for i in range(n)]+[t for k in(0,1) for i in range(n) for t in((1+k*n+i,1+(k+1)*n+i,1+(k+1)*n+(i+1)%n),(1+k*n+i,1+(k+1)*n+(i+1)%n,1+k*n+(i+1)%n))],lambda co,nn,t:lerp(C(0x060404),C(0x3a2c24),sstep(.62,1.35,math.hypot(co.x,co.z/.86))**1.3));nocast(m,1);rn=random.Random(3);K=stn(0x2c2420,.45,1.7,.25,9)
    for i,(x,a,b) in enumerate(((-.62,-.80,.70),(-.18,-.95,.20),(.26,-.30,.95),(.66,-.85,.62))):m.box((.13,.12,b-a),K,bevel=.018,segs=1,M=TR(x,.075,(a+b)/2)@RY(rn.uniform(-.06,.06)))
    m.box((1.5,.08,.10),K,bevel=.012,segs=1,M=TR(-.05,.135,.42)@RY(.12));m.box((.9,.08,.10),K,bevel=.012,segs=1,M=TR(.2,.135,-.48)@RY(-.10))
    for i in range(18):
        a=TAU*i/18+rn.uniform(-.1,.1);r=1.12*(1.05+.20*math.sin((a/TAU*n)*2.7));m.box((.26,.035,.20),lambda co,nn,t,k=rn.uniform(.6,1.3):stn(0x3c2e28,.5,1.4,.2,8)(co,nn,t)*k,bevel=.008,segs=1,M=TR(r*math.sin(a),.05,r*math.cos(a)*.86)@RY(a)@RX(rn.uniform(-.55,-.10))@RZ(rn.uniform(-.25,.25)))
    for i in range(9):a=rn.uniform(0,TAU);r=rn.uniform(.3,1.0);PW.lit(m,m.lathe([(0,-.02),(.045,0),(.035,.03),(0,.045)],6,flat3((0xff7a24,0xffb040)[i%2]),M=TR(r*math.sin(a),.085,r*math.cos(a)*.86),ao=0),253)
    return m
def r_stall():      # a market stall nobody came back to: a post gone, the awning down across the counter, fruit gone bad. 2.7 by 1.3, tint 0 the canvas
    m=BM('r_stall',.3);P=zp(.50,1.06,.07);n=9;rn=random.Random(8);WH=lambda co,nn,t:C(0xd8d0bc)*lerp(.62,1.06,sstep(-.8,.9,nn.y))*(1+.14*noise(co,6))
    for i in range(4):
        z=-.42+.28*i
        if i==2:bx(m,(1.35,.05,.275),(-.65,.80,z),vr(0x7e5c3a,.10),bev=.008);bx(m,(1.30,.05,.27),(.66,.55,z+.05),vr(0x7e5c3a,.10),RZ(-.42),.008)
        else:bx(m,(2.64,.05,.275),(0,.80,z),vr(0x7e5c3a,.10),bev=.008)
    for x,z,h,a,b in((-1.30,-.60,2.90,.05,.03),(1.30,-.60,1.12,-.02,.03),(-1.30,.60,.98,.02,.0),(1.30,.60,.78,.0,.05)):
        M=TR(x,0,z)@RZ(a)@RX(b);m.lathe([(.05,0),(.05,h)]+([(0,h+.01)] if h>2 else [(.045,h+.05),(.022,h+.13),(.03,h+.16),(0,h+.24)]),8,lambda co,nn,t,h=h:C(0xb08a5c) if co.y>h+.02 else wd(DK)(co,nn,t),M=M,angle=40)
    for x in(-1,1):bx(m,(.05,.08,1.20),(x*1.30,.40,0),DK)
    bx(m,(2.60,.56,.024),(.06,.40,.66),0x8a6440,RZ(-.10)@RX(.16),.006);tb(m,[(1.9,.06,.9),(.5,.10,1.75)],.05,DK,8,1);tb(m,[(-1.42,2.80,-.62),(.2,1.95,-.60),(1.44,1.10,-.56)],.036,DK,7,2)
    bl,br,fl,fr=V3(-1.46,2.84,-.62),V3(1.52,1.16,-.58),V3(-1.72,.74,1.06),V3(1.66,.06,1.46)
    def pos(s,u):
        p=bl.lerp(br,s).lerp(fl.lerp(fr,s),u);p.y-=.34*math.sin(math.pi*u)*(1-.55*s)+.10*math.sin(math.pi*s*3)*u*.5+.05*math.sin(s*17+u*5);p.z+=.07*math.sin(s*11+u*3);y=.875 if abs(p.x)<1.36 and abs(p.z)<.62 else .04;p.y=max(p.y,y+.02*math.sin(s*23));return p
    for k,L in enumerate((1,.74,1,.92,.52,1,.86,1,.66)):
        R=[]
        for i in range(9):
            u=i/8*L;w=1-.55*(i==8 and L<1);s0,s1=(k+.5-.5*w)/n,(k+.5+.5*w)/n;A,B=pos(s0,u),pos(s1,u);R.append([A+V3(0,.012,0),pos((s0+s1)/2,u)+V3(0,.036,0),B+V3(0,.012,0),B-V3(0,.012,0),A-V3(0,.012,0)])
        m.loft(R,P if k%2==0 else WH,zone=0 if k%2==0 else None,angle=50)
    for i in range(13):
        a=rn.uniform(0,TAU);r=rn.uniform(.1,.62);x,z=(-.9+r*math.sin(a)*.8,1.45+r*math.cos(a)*.6);k=rn.uniform(.055,.08);m.lathe([(0,-k),(k*.75,-k*.62),(k,0),(k*.78,k*.6),(k*.2,k*.78),(0,k*.66)],8,lambda co,nn,t,c=(0x7a3a2a,0x5a4a2a,0x6a5a34,0x4a3226)[i%4]:C(c)*lerp(.6,1.25,sstep(-.7,.9,nn.y)),M=TR(x,k*.8,z)@RX(rn.uniform(-1,1))@RZ(rn.uniform(-1,1)),angle=60)
    M=TR(-1.05,.21,1.02)@RY(.5)@RX(1.25);[m.box((.62,.09,.03),wd(vr(0xa07a4a,.1)),bevel=.006,segs=1,M=M@TR(0,y,z)) for y in(-.12,.0,.12) for z in(-.24,.24)];[m.box((.03,.09,.48),wd(vr(0xa07a4a,.1)),bevel=.006,segs=1,M=M@TR(x,y,0)) for y in(-.12,.0,.12) for x in(-.31,.31)];m.box((.62,.03,.48),wd(0x7a5a34),bevel=.006,segs=1,M=M@TR(0,-.17,0))
    return m
