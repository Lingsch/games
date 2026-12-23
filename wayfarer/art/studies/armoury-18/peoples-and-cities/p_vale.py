# The Vale's own works (Build 16.42): each stands where the plain one in js/places.js stood and is as big.
from p_dress import *
GRS,GRL=0x7a8094,0xc8ccd8;MO=PW.MO;LF=PW.LF;WM,mass=PW.WM,PW.mass
def gst(q=1.0,a=GRS,b=GRL):       # the Vale's grey stone, lighter on top
    A,B=C(a),C(b);return lambda co,n,t:lerp(A,B,sstep(-.85,.95,n.y*.75+n.z*.25+.14*noise(co,1.4)))*(q*(1+.10*noise(V3(co.x*3,co.y*3,co.z*3),2)))
def gb_(m,s,p,R=None,bev=.05,q=1.0,a=GRS,b=GRL,**k):m.box(s,gst(q,a,b),bevel=bev,segs=1,M=TR(*p)@(R or I4),**k)
def o_palisade():   # five paces of the raiders' fence: 4.75 m
    m=BM('o_palisade',.4);rn=random.Random(5)
    for i in range(8):x=-2.08+.594*i;spike(m,TR(x,-.35,rn.uniform(-.04,.04))@RZ(rn.uniform(-.03,.03))@RX(rn.uniform(-.03,.03)),3.95+rn.uniform(-.22,.30),rn.uniform(.21,.26),i)
    for y in(1.0,2.55):beam(m,(-2.42,y+rn.uniform(-.05,.05),-.30),(2.42,y+rn.uniform(-.05,.05),-.30),.15,TID);[lash(m,(-2.08+.594*i,y,-.06),.30,.32,2,.026) for i in(1,4,6)]
    tuftg(m,-1.4,.42,.32,2);tuftg(m,1.1,.40,.30,5);stone(m,(.2,.02,.42),(.30,.20,.24),(GRS,GRL),3,None,8,5);return m
def o_ossuary():    # the sealed house of bones on its round floor, 1.2 m up
    m=BM('o_ossuary',.8);rn=random.Random(7);D0,D1=0x646a7e,0xb8bccc
    for k,(r0,r1,y0,y1,n) in enumerate(((7.55,7.55,-.5,.32,18),(7.35,7.35,.32,.86,20),(7.52,7.52,.86,1.20,22))):
        for i in range(n):
            a0,a1=TAU*i/n+k*.13+.006,TAU*(i+1)/n+k*.13-.006;q=rn.uniform(.88,1.08);R=[]
            for rr,yy in((r0-.02,y0),(r0,y0+.05),(r1,y1-.05),(r1-.05,y1)):R.append([V3(rr*math.sin(lerp(a0,a1,j/3)),yy,rr*math.cos(lerp(a0,a1,j/3))) for j in range(4)]+[V3((rr-1.2)*math.sin(lerp(a1,a0,j/2)),yy,(rr-1.2)*math.cos(lerp(a1,a0,j/2))) for j in range(3)])
            m.loft(R,gst(q,D0,D1),angle=28)
    for r0,r1,n in((3.2,6.4,16),(.0,3.1,1)):
        for i in range(n):
            if n>1:a0,a1=TAU*i/n+.008,TAU*(i+1)/n-.008;P=[(r1*math.sin(lerp(a0,a1,j/3)),r1*math.cos(lerp(a0,a1,j/3))) for j in range(4)]+[(r0*math.sin(lerp(a1,a0,j/2)),r0*math.cos(lerp(a1,a0,j/2))) for j in range(3)];m.loft([[V3(x,yy,z) for x,z in P] for yy in(.9,1.165)]+[[V3(x*.995,1.19+.01*(i%2),z*.995) for x,z in P]],gst(rn.uniform(.86,1.05),D0,D1),angle=30)
            else:m.lathe([(3.15,1.0),(3.15,1.19),(0,1.20)],20,gst(.95,D0,D1),angle=30)
    for i in range(18):                                                      # skulls set in the drum
        a=TAU*i/18;skull2(m,tuple(RY(a)@V3(0,.60,7.36)),1.7,RY(a))
    X=TR(0,1.18,-1.0);gb_(m,(5.0,.34,5.5),(0,1.33,-1.0),None,.06,.95,D0,D1);courses(m,4.3,1.5,4.45,4.8,5,None,0x9aa0b2,TR(0,0,-1.0),seed=5,foot=.04)
    for s in(-1,1):courses(m,4.8,1.5,4.45,4.3,5,None,0x9aa0b2,TR(0,0,-1.0)@RY(math.pi/2),seed=8,foot=.04) if s>0 else None
    for sx in(-1,1):
        for sz in(-1,1):gb_(m,(.62,3.1,.62),(sx*2.12,3.0,-1+sz*2.36),None,.06,1.05,D0,D1);gb_(m,(.80,.26,.80),(sx*2.12,4.58,-1+sz*2.36),None,.05,1.1,D0,D1)
    gb_(m,(5.4,.34,5.9),(0,4.86,-1.0),None,.07,1.05,D0,D1);gb_(m,(5.0,.22,5.5),(0,5.13,-1.0),None,.06,1.0,D0,D1)
    for f in(1,-1):plate(m,[(-2.45,0),(2.45,0),(0,1.25)],0,.42,gst(1.02,D0,D1),M=TR(0,5.24,-1+f*2.72-(.42 if f>0 else 0)),bevel=.05)
    for s in(-1,1):                                                          # its roof of slabs
        for k in range(3):u0,u1=k/3,(k+1)/3+.05;p=lambda u:(s*lerp(2.66,0,u),lerp(5.20,6.56,u));(xa,ya),(xb,yb)=p(u0),p(min(1,u1));m.loft([[V3(xa,ya+.05*k+dy,z),V3(xb,yb+.05*k+dy,z)][::1]+[V3(xb,yb+.05*k+dy-.16,z),V3(xa,ya+.05*k+dy-.16,z)] for z,dy in((-3.78,.14),(1.78,.14))],gst(.80+.05*k,0x4a5064,0x9298ac),angle=30)
    skull(m,(0,5.62,1.80),2.9);[m.loft([[V3(s*(.30+1.55*u),5.52+.22*math.sin(u*3)-.55*u*u+h*(1-u)*.20,1.80+.03) for h in(-1,1)] for u in(0,.33,.66,1)],irn(0xb8bccc,.8),closed=False,caps=False,angle=60) for s in(-1,1)];[orient(p[0],V3(0,0,1)) for p in m.parts[-2:]]
    Z=1.50                                                                   # the door, chained and sealed
    gb_(m,(2.5,.34,.42),(0,4.02,Z),None,.05,1.1,D0,D1);[gb_(m,(.36,2.6,.40),(s*1.08,2.72,Z),None,.05,1.05,D0,D1) for s in(-1,1)]
    m.box((1.84,2.42,.14),irn(0x4a4e5c,1.2),bevel=.02,segs=1,M=TR(0,2.64,Z+.02));m.box((.03,2.40,.03),flat3(0x14161c),bevel=0,M=TR(0,2.64,Z+.10),ao=0)
    for s in(-1,1):
        for y in(1.80,2.64,3.48):m.box((.84,.13,.05),irn(0x34363e,1.3),bevel=.012,segs=1,M=TR(s*.46,y,Z+.10));[nail(m,(s*.46+x,y,Z+.13),None,.030,0x5a5e6a) for x in(-.30,0,.30)]
        skull2(m,(s*.46,3.08,Z+.12),1.5);m.tube([V3(s*.20+.09*math.sin(a),2.30+.09*math.cos(a),Z+.14) for a in [TAU*i/12 for i in range(13)]],.02,5,irn(0x7a7e8c,1.3),angle=60)
    for s in(-1,1):m.box((2.75,.26,.14),lambda co,nn,t:C(0xb8402e)*lerp(.62,1.18,sstep(-.7,.9,nn.y+nn.z*.3))*(1+.12*noise(V3(co.x*3,co.y*3,0),2)),bevel=.025,segs=1,M=TR(0,2.66,Z+.24+.05*s)@RZ(s*.62));[nail(m,(s*q*1.02,2.66+q*.73,Z+.34),None,.045) for q in(-1,1)]
    ro(m,[(.30,0),(.33,.03),(.29,.07),(.20,.06),(0,.07)],(0,2.66,Z+.36),0,14,flat3(0xc83a2a),RX(math.pi/2));star_4(m,TR(0,2.66,Z+.435),.17)
    for x,z,h in((-1.7,2.0,.34),(-1.5,2.25,.22),(1.62,2.1,.30),(1.85,1.95,.18),(1.45,2.35,.14)):ro(m,[(.07,0),(.075,.02),(.065,.05),(.06,h),(0,h+.01)],(x,1.20,z),0xf0e6cc,8,wd(0xf0e6cc,.75,1.1));flame(m,(x,1.20+h,z),.55,1,seed=int(x*10)%7)
    [vine(m,x,z,y0,y1,i) for i,(x,z,y0,y1) in enumerate(((2.5,.9,4.9,2.4),(2.5,-.4,4.9,3.1),(-2.5,.2,4.9,2.0),(-2.5,-1.6,4.9,3.2)))];[tuftg(m,7.7*math.sin(a),7.7*math.cos(a),.42,i,0x5a6a4a,0xa8b088) for i,a in enumerate((.3,1.5,2.4,3.6,4.4,5.6))]
    return m
def o_folly():      # Gharro's Folly: a tower that stopped, and the scaffold round it
    m=BM('o_folly',.9);rn=random.Random(6);S0,S1=0xa8946a,0xf0e2b8;R=lambda u:lerp(4.78,4.20,u)
    def ring(y0,y1,r0,r1,n,skip=()):
        for i in range(n):
            if i in skip:continue
            a0,a1=TAU*i/n+.006+(y0*3)%1*.3,TAU*(i+1)/n-.006+(y0*3)%1*.3;q=rn.uniform(.86,1.08);d=rn.uniform(-.03,.04);L=[]
            for rr,yy in((r0+d-.05,y0+.01),(r0+d,y0+.06),(r1+d,y1-.06),(r1+d-.05,y1-.01)):L.append([V3(rr*math.sin(lerp(a0,a1,j/2)),yy,rr*math.cos(lerp(a0,a1,j/2))) for j in range(3)]+[V3((rr-.55)*math.sin(lerp(a1,a0,j)),yy,(rr-.55)*math.cos(lerp(a1,a0,j))) for j in(0,1)])
            m.loft(L,gst(q,S0,S1),angle=28)
    H=1.0
    for k in range(7):ring(k*H-(.4 if k==0 else 0),(k+1)*H,R(k/7),R((k+1)/7),20)
    m.lathe([(4.20,6.92),(4.42,7.0),(4.42,7.16),(4.20,7.24)],24,gst(1.08,S0,S1),caps=False,angle=30);ring(7.2,8.2,4.18,4.02,18);ring(8.2,9.1,4.02,3.92,18,(2,3,7,8,9,13))
    for i in range(18):
        if i in(4,5,10,11,14,15,16,0):a=TAU*(i+.5)/18;gb_(m,(.95,.70,.55),(3.66*math.sin(a),9.45,3.66*math.cos(a)),RY(a),.05,rn.uniform(.9,1.08),S0,S1)
    m.lathe([(3.72,9.20),(3.72,9.30),(0,9.31)],20,wd(0xa87c50),angle=30);[bx(m,(.44,.04,2*math.sqrt(max(.1,3.6**2-x*x))),(x,9.32,0),vr(0xa87c50,.12),None,.01) for x in [-3.3+.47*i for i in range(15)]]
    for a,y in((.9,3.6),(-.9,3.6),(2.2,5.2),(-2.2,5.2),(math.pi,3.4)):r=R(y/7);X=RY(a)@TR(0,y,r+.03);m.box((.98,1.5,.20),gst(1.1,S0,S1),bevel=.05,segs=1,M=X);m.mesh([X@V3(x,yy,.105) for x,yy in((-.32,-.58),(.32,-.58),(.32,.34),(.17,.58),(-.17,.58),(-.32,.34))],[(0,1,2,3,4,5)],lambda co,n,t:C(0x2a2030),ao=0);gb_(m,(1.24,.20,.36),(0,0,0),X@TR(0,-.80,.06),.04,1.1,S0,S1)
    Z=4.86;gold=irn(0xe0a83a,1.2);m.box((2.10,2.86,.34),gst(1.12,S0,S1),bevel=.06,segs=1,M=TR(0,1.36,Z));plate(m,[(-1.2,0),(1.2,0),(.9,.30),(0,.72),(-.9,.30)],-.20,.20,gold,M=TR(0,2.76,Z+.02),bevel=.03);m.box((1.50,2.36,.10),wd(0xe8b848,.7,1.15),bevel=.02,segs=1,M=TR(0,1.18,Z+.18));[m.box((.44,2.22,.05),wd(vr(0xf0c860,.06),.7,1.12),bevel=.012,segs=1,M=TR(-.48+.48*i,1.18,Z+.235)) for i in range(3)];[m.box((1.44,.12,.04),irn(0x8a5a2a),bevel=.01,segs=1,M=TR(0,y,Z+.27)) for y in(.5,1.9)];bx(m,(1.9,.16,.16),(0,1.22,Z+.36),0x6a4426,None,.02)
    m.lathe([(.20,-.06),(.24,0),(.20,.06),(.0,.09)],12,gold,M=TR(0,3.06,Z+.24)@RX(math.pi/2));[m.loft([[V3(s*(.20+.55*u),3.06+.10*math.sin(u*3)+h*(1-u)*.09,Z+.27) for h in(-1,1)] for u in(0,.5,1)],gold,closed=False,caps=False,angle=60) for s in(-1,1)];[orient(p[0],V3(0,0,1)) for p in m.parts[-2:]]
    # the scaffold: six poles 9 m high round it, two lifts of boards, a hoist
    PO=[(5.42*math.cos(i*1.05),5.42*math.sin(i*1.05)) for i in range(6)]
    for i,(x,z) in enumerate(PO):m.tube([V3(x,-.3,z),V3(x+.04,4.6,z),V3(x,9.4+.3*(i%3),z)],lambda u:.095-.02*u,7,wd(0x8a6238),angle=60);[m.tube([V3(x*(1+.02*math.cos(a)),y+.05*math.sin(a),z*(1+.02*math.cos(a+2))) for a in [TAU*k/6 for k in range(7)]],.03,4,wd(0xc8a878),angle=60,ao=.4) for y in(2.9,6.0)]
    for i in range(5):
        (x0,z0),(x1,z1)=PO[i],PO[i+1];c=V3((x0+x1)/2,0,(z0+z1)/2);d=V3(x1-x0,0,z1-z0);L=d.length;d=d/L;yaw=math.atan2(-d.z,d.x);nrm=V3(c.x,0,c.z).normalized()
        for y in(3+(i%2)*3,):
            [bx(m,(L+.5,.06,.27),tuple(c-nrm*(.06+.30*k)+V3(0,y+rn.uniform(-.01,.01),0)),vr(0xa87c50,.12),RY(yaw+rn.uniform(-.02,.02)),.012) for k in range(3)];tb(m,[(x0,y-.10,z0),(x1,y-.10,z1)],.06,0x8a6238,6,1);tb(m,[(x0,y+1.0,z0),(x1,y+1.0,z1)],.05,0x8a6238,6,1)
        beam(m,(x0,.4 if i%2 else 3.2,z0),(x1,2.8 if i%2 else 5.8,z1),.07,TID)
        for q,y in((0,3+(i%2)*3-.12),(1,3+(i%2)*3-.12)):p=PO[i+q];tb(m,[(p[0]*1.03,y,p[1]*1.03),(p[0]*.76,y,p[1]*.76)],.05,0x8a6238,6,1)
    for z in(.08,.92):beam(m,(5.38,-.1,z),(5.30,9.9,z),.09,TIM)                       # the ladder that goes up
    for i in range(21):bx(m,(.06,.06,.88),(5.34,.45+.45*i,.5),TIM,None,.006)
    bx(m,(1.8,.08,.95),(4.55,9.28,.5),0xa87c50,None,.012);beam(m,(-2.6,9.3,-2.4),(-2.6,11.4,-2.4),.15,TIM);beam(m,(-1.8,11.2,-1.7),(-4.9,11.35,-4.5),.13,TIM);beam(m,(-2.6,10.3,-2.4),(-3.7,11.25,-3.4),.09,TID);tb(m,[(-4.7,11.25,-4.32),(-4.7,6.0,-4.32)],.02,0xc8a878,5,1);ro(m,[(.10,-.05),(.13,0),(.10,.05)],(-4.7,11.2,-4.32),IR,9,irn(),RX(math.pi/2));gb_(m,(.7,.5,.5),(-4.7,5.75,-4.32),RY(.7),.05,1.0,S0,S1);[tb(m,[(-4.7+s*.28,6.02,-4.32-s*.24),(-4.7,6.5,-4.32)],.016,0xc8a878,4,1) for s in(-1,1)]
    bx(m,(.92,.52,.62),(-1.6,9.58,-1.2),TIM,None,.02);m.box((.5,.02,.7),wd(0xf2ead2),bevel=0,M=TR(-1.6,9.85,-1.2)@RY(.3));[m.box((.34,.004,.02),flat3(0x3a5a9a),bevel=0,M=TR(-1.6,9.862,-1.4+.1*i)@RY(.3),ao=0) for i in range(4)]
    cloth(m,[[V3(2.6-.8+1.6*i/5,6.1-3.0*j/6+(-.18 if j==6 and i%2 else 0),4.62+.10*math.sin(j*1.1+i*.6)-.16*abs(i/5-.5)*2) for i in range(6)] for j in range(7)],0xe0a83a);[leafy(m,p[0]) for p in m.parts[-2:]];tb(m,[(1.7,6.12,4.6),(3.5,6.12,4.45)],.045,0x8a6238,6,1);ro(m,[(.42,0),(.46,.03),(.40,.06),(0,.07)],(2.6,4.9,4.72),0,16,flat3(0x8a3a5a),RX(math.pi/2));star_4(m,TR(2.6,4.9,4.80),.30)
    for i in range(12):a=2.2+.33*i;r=5.7+rn.uniform(0,1.0);gb_(m,(rn.uniform(.4,.7),rn.uniform(.25,.4),rn.uniform(.35,.5)),(r*math.sin(a),.12,r*math.cos(a)),RY(rn.uniform(0,3)),.05,rn.uniform(.9,1.05),S0,S1) if i%4!=3 else None
    [tuftg(m,5.0*math.sin(a),5.0*math.cos(a),.40,i) for i,a in enumerate((.7,1.6,2.9,4.0,5.3))];return m
def o_dock():       # Dunmere Dock: 3 m by 20, its boards at 1.12
    m=BM('o_dock',.5);rn=random.Random(9)
    for i in range(41):z=-9.85+.4925*i;bx(m,(3.05+rn.uniform(-.14,.12),.11,.45),(rn.uniform(-.04,.04),1.07+rn.uniform(-.012,.012),z),vr(0x9a7046,.13),RY(rn.uniform(-.02,.02)),.016)
    for x in(-1.1,1.1):bx(m,(.20,.24,19.8),(x,.90,0),TID,None,.02)
    for i in range(6):
        z=-9+3.6*i;bx(m,(3.0,.22,.22),(0,.72,z),TID,None,.02)
        for s in(-1,1):h=1.95 if i%2==0 else 1.35;m.tube([V3(s*1.45,-2.2,z),V3(s*1.42,h-.05,z)],lambda u:.17-.02*u,9,wd(0x6a4a2c),angle=60);ro(m,[(.15,0),(.17,.05),(.10,.10),(0,.11)],(s*1.42,h-.05,z),0x8a6238,9);[m.tube([V3(s*1.42+.19*math.sin(a),yy,z+.19*math.cos(a)) for a in [TAU*k/9 for k in range(10)]],.028,5,wd(0xc8a878),angle=60,ao=.5) for yy in(1.45,1.52)] if h>1.5 else None
    for s in(-1,1):
        for z0 in(-9,-1.8):tb(m,[(s*1.42,1.78,z0),(s*1.48,1.42,z0+3.6),(s*1.42,1.78,z0+7.2)],.03,0xc8a878,6,5)
    lamp(m,(1.42,2.05,9),s=1.7);m.lathe([(.10,0),(.26,.03),(.30,.10),(.26,.17),(.10,.20)],14,wd(0xc8a878),M=TR(-.9,1.13,8.3),angle=60);bx(m,(.62,.40,.46),(.95,1.33,-7.6),TIM,None,.02);[bx(m,(.66,.06,.05),(.95,1.33+q*.12,-7.6+f*.25),TID,None,.008) for q in(-1,1) for f in(-1,1)]
    beam(m,(-1.62,1.2,4.5),(-1.62,-1.6,4.5),.07,TIM);beam(m,(-1.62,1.2,5.1),(-1.62,-1.6,5.1),.07,TIM);[bx(m,(.05,.05,.6),(-1.62,.8-.38*i,4.8),TIM,None,.006) for i in range(6)];return m
def o_bridge():     # the bridge over the Hollin: 24 m of it over water, three arches, 7 m wide; its road at 0, along z
    m=BM('o_bridge',1.0);rn=random.Random(5);W,L=7.0,30.0;D0,D1=GRS,GRL
    y=lambda z:0.0
    for i in range(20):                                                      # the road, laid across
        z=-L/2+L/20*(i+.5);k=5 if i%2 else 6;xs=[-W/2+.10+(W-.20)*j/k+(rn.uniform(-.12,.12) if 0<j<k else 0) for j in range(k+1)];[gb_(m,(xs[j+1]-xs[j]-.05,.30,L/20-.05),((xs[j]+xs[j+1])/2,-.16+rn.uniform(-.012,.006),z),None,.05,rn.uniform(.88,1.05),0x8a8478,0xd4ccb8) for j in range(k)]
    AR=((-10,3.4),(0,3.9),(10,3.4))                                            # the sides: stone over three arches
    def bottom(z):
        for c,r in AR:
            if abs(z-c)<r:return -4.1+math.sqrt(max(0,1-((z-c)/r)**2))*3.0
        return -4.6
    Zs=sorted(set([-L/2]+[c+r*math.sin(lerp(-math.pi/2,math.pi/2,i/12)) for c,r in AR for i in range(13)]+[L/2]))
    for s in(-1,1):
        x=s*(W/2-.02);V=[];F=[]
        for z in Zs:V+=[V3(x,-.05,z),V3(x,-.70,z),V3(x,min(-.75,bottom(z)),z)]
        n=len(Zs)
        for i in range(n-1):
            for j in(0,1):a=i*3+j;b=(i+1)*3+j;F.append((a,b,b+1,a+1))
        orient(raw(m,V,F,lambda co,nn,t:lerp(C(0x5a6072),C(0xa8aebe),sstep(-4.4,-.2,co.y))*(1+.12*noise(V3(0,co.y*1.6,co.z*.9),1))),V3(s,0,0))
        for c,r in AR:                                                       # the ring of each arch, and its throat
            N=11
            for i in range(N):a=lerp(-math.pi/2,math.pi/2,(i+.5)/N);z,yy=c+(r+.20)*math.sin(a),-4.1+3.18*math.cos(a);gb_(m,(.34,.52,r*math.pi/N*1.02),(s*(W/2+.02),yy,z),RX(-math.atan2(-3.0*math.sin(a),r*math.cos(a))*-1 if 0 else math.atan2(3.0*math.sin(a),r*math.cos(a))),.05,rn.uniform(.95,1.12),D0,D1)
        for i in range(12):z=-L/2+L/12*(i+.5);gb_(m,(.56,.92,L/12-.05),(s*(W/2-.1),.46,z),None,.06,rn.uniform(.92,1.06),D0,D1);gb_(m,(.72,.20,L/12-.03),(s*(W/2-.1),1.02,z),None,.05,rn.uniform(1.0,1.10),D0,D1)
        for z in(-L/2+.4,L/2-.4):gb_(m,(1.0,1.75,1.0),(s*(W/2-.1),.80,z),None,.08,1.05,D0,D1);gb_(m,(1.2,.22,1.2),(s*(W/2-.1),1.76,z),None,.06,1.1,D0,D1);ro(m,[(.34,0),(.36,.05),(.22,.12),(.30,.30),(.20,.50),(0,.56)],(s*(W/2-.1),1.86,z),0,12,gst(1.1,D0,D1))
        for z in(-5,5):                                                      # piers with their noses to the river
            m.loft([[V3(s*(W/2-.6)+s*q*k_,yy,z+dz*k_) for q,dz in((0,-1.35),(1.9,0),(0,1.35))] for yy,k_ in((-6,1.0),(-1.9,.96),(-1.4,.80),(-.95,.30))],gst(1.0,0x5a6072,0xb4b9c8),angle=28)
    for c,r in AR:
        N=12;orient(m.loft([[V3(x,-4.1+3.0*math.cos(a),c+r*math.sin(a)) for x in(-W/2+.05,W/2-.05)] for a in [lerp(-math.pi/2,math.pi/2,i/N) for i in range(N+1)]],lambda co,nn,t:lerp(C(0x3a4052),C(0x6a7084),sstep(-1.2,-4.0,co.y)),closed=False,caps=False,angle=60),V3(0,-1,0))
    for z in(-5,5):gb_(m,(W-1.2,4.0,2.5),(0,-3.9,z),None,.06,.95,0x5a6072,0xb4b9c8)
    for z in(-L/2+.1,L/2-.1):m.box((W-.1,4.4,.2),flat3(0x6a7084),bevel=0,M=TR(0,-2.4,z),ao=0)
    for i,(s,z,L_) in enumerate(((1,-7.5,2.2),(1,-2.2,1.4),(-1,3.0,2.4),(-1,8.2,1.6),(1,6.4,1.8))):vine(m,s*(W/2+.24),z,.95,.95-L_,i)
    [tuftg(m,s*(W/2-.62),z,.26,i,y=-.02) for i,(s,z) in enumerate(((1,-12),(-1,-6),(1,2),(-1,9),(1,13)))];return m
def o_grael():      # the Graels' kiln: a dome of blocks, fire in its mouth (+z), a stack behind
    m=BM('o_grael',.8);rn=random.Random(4);D0,D1=0x5e5a62,0xb0a898;R=3.2;rows=6
    for k in range(rows):
        t0,t1=math.pi/2*k/rows*.93,math.pi/2*(k+1)/rows*.93;n=max(5,int(17*math.cos(t0)))
        for i in range(n):
            a0,a1=TAU*i/n+(k%2)*.18+.012,TAU*(i+1)/n+(k%2)*.18-.012;am=(a0+a1)/2
            if k<3 and abs((am+math.pi)%TAU-math.pi)<(.36,.34,.22)[k]:continue
            q=rn.uniform(.84,1.10);d=rn.uniform(-.05,.06);P=lambda a,t,rr:V3(rr*math.cos(t)*math.sin(a),rr*.96*math.sin(t),rr*math.cos(t)*math.cos(a));m.loft([[P(a0,t0+.012,rr),P(a1,t0+.012,rr),P(a1,t1-.012,rr),P(a0,t1-.012,rr)] for rr in(R-.5,R+d-.06)]+[[P(lerp(a0,a1,.05),t0+.03,R+d),P(lerp(a0,a1,.95),t0+.03,R+d),P(lerp(a0,a1,.95),t1-.03,R+d),P(lerp(a0,a1,.05),t1-.03,R+d)]],gst(q,D0,D1),angle=26)
    m.lathe([(.95,2.85),(.80,3.05),(.66,4.55),(.80,4.65),(.80,4.85),(.60,4.90),(.55,4.3)],12,gst(1.0,D0,D1),caps=False,angle=30);[m.lathe([(r,y-.05),(r+.05,y),(r,y+.05)],12,irn(0x3a3e4a,1.3),caps=False,angle=40) for r,y in((.76,3.5),(.70,4.2))]
    for s in(-1,1):gb_(m,(.50,1.72,.80),(s*.86,.80,2.92),None,.07,1.05,D0,D1)
    gb_(m,(2.5,.48,1.05),(0,1.84,2.80),None,.08,1.1,D0,D1);gb_(m,(2.1,.18,1.0),(0,.02,3.1),None,.05,1.0,D0,D1);m.box((1.3,1.6,.1),flat3(0x1c0e0a),bevel=0,M=TR(0,.85,2.30),ao=0)
    m.lathe([(2.72*math.cos(math.pi/2*k/6),2.62*math.sin(math.pi/2*k/6)) for k in range(7)],16,flat3(0x201a1c),caps=False,angle=60,ao=0)
    for i in range(9):a=i*2.4;r=.10+.045*i;lit(m,m.lathe([(.15*math.sin(math.pi*j/5),.11-.13*math.cos(math.pi*j/5)) for j in range(6)],7,lambda co,n,t:lerp(C(0xff5a10),C(0xffd060),sstep(-.2,.9,n.y)),M=TR(r*math.sin(a),.12,2.62+.5*r*math.cos(a)),angle=30,ao=0),253)
    flame(m,(0,.22,2.55),3.4,5,seed=2);[bx(m,(.05,.9,.05),(-.42+.21*i,.62,3.02),IR,None,.008,irn()) for i in()]
    X=TR(-2.0,0,3.1)@RY(-.5);m.box((.95,.12,1.5),wd(0x6a4426),bevel=.03,segs=1,M=X@TR(0,.62,0));m.loft([[X@V3(x*w,.70+h,z) for x in(-1,1) for _ in(0,)] +[X@V3(0,.70+h+.22*math.sin(math.pi*u),z)] for u,(z,w,h) in enumerate(((-.7,.40,0),(-.2,.42,.05),(.5,.16,.05),(.85,.05,.04)))],wd(0x7a3a2a),angle=50);ro(m,[(.05,0),(.045,.5)],tuple(X@V3(0,.76,.8)),IR,7,irn(),RY(-.5)@RX(math.pi/2));[beam(m,tuple(X@V3(sx*.38,-.05,sz*.6)),tuple(X@V3(sx*.32,.60,sz*.55)),.09,TID) for sx in(-1,1) for sz in(-1,1)]
    for i in range(22):a=rn.uniform(0,TAU);r=rn.uniform(0,.75);rocky(m,(2.55+r*math.sin(a),.02+.32*(1-r/.75),2.75+r*math.cos(a)),(.15,.11,.14),0x24242a,i,6,4)
    beam(m,(2.05,.0,2.95),(2.35,1.75,2.25),.05,TIM);m.box((.30,.36,.04),irn(),bevel=.02,segs=1,M=TR(2.02,.14,3.02)@RX(-.35));beam(m,(-3.1,.0,1.6),(-2.7,2.1,1.35),.05,TIM);m.box((.44,.24,.24),irn(0x5a5e6a,1.3),bevel=.03,segs=1,M=TR(-2.69,2.12,1.34)@RY(.6));[tuftg(m,3.35*math.sin(a),3.35*math.cos(a),.38,i) for i,a in enumerate((1.6,2.5,3.5,4.4,5.1))];return m
def o_oak():        # the Hollow Oak: 23 m of it, its door in the root at +z
    m=WM('o_oak',2.2);K=(0x4a3020,0x9a6e44);n=26
    P=[V3(0,-.6,0),V3(.1,1.2,0),V3(-.1,4,0),V3(.15,7.5,.1),V3(0,11.4,0)];Q=spline(P,4);L=len(Q)-1;Rr=[]
    for i,p in enumerate(Q):
        u=i/L;r=lerp(3.75,3.0,min(1,u*1.6))*(1+.10*max(0,u-.75)*4);fl=1.0*max(0,1-u*4.2)**2;row=[]
        for j in range(n):
            a=TAU*j/n;door=max(0,1-abs(a if a<math.pi else a-TAU)/.42)*max(0,1-max(0,p.y-2.4)/1.6);k=1+(.055 if j%2 else -.055)+fl*(.35+.55*max(0,math.cos(5*a+.6)))*(1-door*.8);row.append(p+V3(math.sin(a),0,math.cos(a))*r*k)
        Rr.append(row)
    m.loft(Rr,lambda co,nn,t:lerp(C(K[0]),C(K[1]),sstep(-.7,.9,nn.z*.35+nn.y*.4-nn.x*.2+.2))*(1.08 if t%2 else .82)*(1+.18*noise(V3(co.x*1.2,co.y*.45,co.z*1.2),1)),angle=62)
    arch=lambda s_,z:[V3(1.08*s_*math.sin(lerp(-1.72,1.72,i/14)),1.62+1.52*s_*math.cos(lerp(-1.72,1.72,i/14))*(1.0 if abs(i-7)<7 else .9),z) for i in range(15)]
    Z=4.02;V=arch(.98,Z)+[V3(1.0,-.2,Z),V3(-1.0,-.2,Z),V3(0,1.4,Z-.02)];orient(raw(m,V,[(i,i+1,17) for i in range(14)]+[(14,15,17),(15,16,17),(16,0,17)],lambda co,nn,t:lerp(C(0x0c0706),C(0x3a2014),sstep(.5,1.7,math.hypot(co.x,(co.y-1.4)*.7)))),V3(0,0,1))
    m.loft([[p for p in [V3(1.12,-.3,z)]+[V3(q.x,q.y,z) for q in arch(k,z)][::-1]+[V3(-1.12,-.3,z)]] for k,z in((1.0,Z-.05),(1.05,Z+.18),(1.20,Z+.22),(1.38,Z+.02),(1.50,Z-.5))],lambda co,nn,t:lerp(C(0x5a3a26),C(0xb0804e),sstep(-.6,.9,nn.y*.6+nn.z*.4))*(1.05 if t%2 else .88),closed=False,caps=False,angle=50);orient(m.parts[-1][0],V3(0,.2,1))
    for i in range(9):                                                       # roots like the backs of beasts
        a=.62+i*TAU/9*.92;s,c=math.sin(a),math.cos(a);q=6.6+1.4*((i*5)%3)/2;bole(m,[(3.4*s,1.5,3.4*c),(5.0*s+.4*c,.55,5.0*c-.4*s),(q*s-.3*c,-.25,q*c+.3*s)],.62,.16,*K,n=8,k=3,roots=0,flare=0,ridge=.07)
    for a,y,l,u,r in((.5,8.2,5.6,3.6,.95),(2.6,8.8,5.2,3.8,.9),(4.4,7.6,5.8,3.4,1.0),(1.6,9.8,4.0,4.4,.8),(3.6,9.6,3.6,5.0,.8),(5.6,9.0,4.8,3.4,.85)):s,c=math.sin(a),math.cos(a);bole(m,[(1.6*s,y,1.6*c),(l*.55*s,y+u*.40,l*.55*c),(l*s,y+u,l*c)],r,r*.35,*K,n=9,k=3,roots=0,flare=.3)
    B=[(0,15.2,0,7.6,.74),(6.2,12.8,2.2,5.0,.72),(-5.8,13.2,-3.2,5.3,.72),(1.2,12.6,6.4,4.7,.70),(-1,19.2,-1,4.9,.74),(-6.0,12.4,3.8,3.9,.72),(4.6,13.0,-5.2,4.4,.72)]
    mass(m,B,*LF,cards=300,L=1.15,W=.36,seed=7,seg=17,rows=10,bump=.09)
    for a,y in((.95,1.6),(1.15,2.5),(-1.05,2.0),(-.9,3.0),(2.2,1.3)):                 # brackets of fungus, and lights in the bark
        X=RY(a)@TR(0,y,3.95-.12*y);m.lathe([(0,-.05),(.30,-.02),(.42,.06),(.30,.14),(0,.18)],10,lambda co,nn,t:lerp(C(0xa8603a),C(0xf0c890),sstep(-.4,.9,nn.y)),M=X@Matrix.Diagonal((1.2,1,.9,1)),angle=50)
    for s in(-1,1):lit(m,m.lathe([(.10*math.sin(math.pi*k/8),.13*math.cos(math.pi*k/8)*-1) for k in range(9)],8,flat3(0xc8ff9a),M=TR(s*1.95,2.35,4.05),angle=60,ao=0),254);tb(m,[(s*1.95,2.48,4.05),(s*1.92,2.85,3.9),(s*1.75,3.05,3.7)],.03,0x5a7a3a,5,3)
    for i,(x,z,y0,y1) in enumerate(((3.4,2.4,10.2,6.4),(-3.0,2.9,10.0,5.2),(2.2,-3.2,10.0,6.0),(-3.6,-1.4,10.4,5.8),(.9,3.7,9.6,5.6))):vine(m,x,z,y0,y1,i)
    [tuftg(m,5.4*math.sin(a),5.4*math.cos(a),.55,i) for i,a in enumerate((.35,-.35,1.3,2.0,2.9,3.8,4.7,5.4))];[PW.mush(m,(x,0,z),s_) if hasattr(PW,'mush') else ro(m,[(.05*s_,0),(.045*s_,.16*s_),(.16*s_,.15*s_),(.12*s_,.24*s_),(0,.28*s_)],(x,0,z),0,8,lambda co,nn,t:lerp(C(0xf0e0c8),C(0xc84a3a),sstep(.1,.5,nn.y))) for x,z,s_ in((2.6,5.0,1.4),(3.0,4.7,1.0),(-2.7,5.1,1.2),(-3.2,4.6,.9))]
    return m
def o_mine():       # the way into the mines: a hump of grey rock with a timbered mouth, 3.2 m wide, facing +z
    m=BM('o_mine',.8);SC=(0x5a5e6e,0xb0b4c0)
    for i,(x,y,z,a,b,d) in enumerate(((0,2.0,-3.15,3.4,2.5,2.2),(-2.7,1.2,-1.2,1.6,1.9,1.7),(2.8,1.4,-1.3,1.7,2.1,1.7),(-1.2,3.7,-1.7,1.9,1.0,1.5),(1.6,3.9,-1.9,1.7,.9,1.4),(-3.4,.4,.5,.95,.85,.9),(3.5,.45,.4,1.0,.9,.95),(-2.4,.2,1.5,.50,.42,.46),(2.5,.2,1.6,.55,.40,.50),(3.2,.12,1.9,.32,.26,.30),(-3.1,.1,1.7,.30,.24,.30))):stone(m,(x,y,z),(a,b,d),SC,i+3,RY(i*1.3),13 if i==0 else 9,8 if i==0 else 6,k=.20)
    m.box((3.3,3.4,.12),flat3(0x0c0a10),bevel=0,M=TR(0,1.6,-.62),ao=0)
    for z in(.12,-.42):
        for s in(-1,1):beam(m,(s*1.72,-.3,z),(s*1.55,3.45,z),.40 if z>0 else .30,0x7a5434)
        beam(m,(-2.15,3.55,z),(2.15,3.60,z),.44 if z>0 else .32,0x7a5434)
    for s in(-1,1):beam(m,(s*1.56,2.55,.14),(s*.85,3.35,.14),.20,TID);[lash(m,(s*1.56,3.42,.12),.30,.30,2,.03) for _ in(0,)]
    for i in range(6):m.box((1.12,.40,.09),wd(vr(0x6a4a30,.12)),bevel=.015,segs=1,M=TR(-1.05+.42*i*0+(1.05 if i%2 else -.0)*1.0,.5+.0*i,-.40)) if 0 else None
    for s in(-1,1):m.box((.07,.09,3.2),irn(0x6a5a52,1.1),bevel=.01,segs=1,M=TR(s*.42,.05,1.0));[m.box((1.3,.08,.18),wd(0x5a3c28),bevel=.015,segs=1,M=TR(0,.0,-.3+.62*i)) for i in range(5)] if s>0 else None
    lamp(m,(1.1,3.02,.40),s=2.0);tb(m,[(1.1,3.05,.40),(1.1,3.38,.30)],.02,IR,5,1);m.box((1.15,.62,.07),wd(0xb8885a),bevel=.02,segs=1,M=TR(-.55,4.12,.30)@RZ(.05));[beam(m,(-.55+s*.42,3.6,.28),(-.55+s*.42,4.0,.28),.07,TID) for s in(-1,1)];X=TR(-.55,4.12,.345)@RZ(.05);[m.box((.62,.07,.02),flat3(0x3a2618),bevel=0,M=X@RZ(q),ao=0) for q in(.7,-.7)];[plate(m,[(-.17,-.02),(0,.06),(.17,-.02),(.15,.05),(0,.12),(-.15,.05)],0,.015,flat3(0x3a2618),M=X@RZ(q)@TR(.0,.0,0)@TR(.28*(1 if q>0 else -1),0,.0)@RZ(-math.pi/2*(1 if q>0 else -1)),bevel=0) for q in(.7,-.7)]
    for i,(x,z,s,c) in enumerate(((-1.25,.75,.42,0x9a9eac),(-.75,1.0,.30,0xa8643a),(1.25,.8,.36,0x9a9eac),(1.0,1.15,.24,0xa8643a),(-1.5,1.15,.26,0x9a9eac))):rocky(m,(x,0,z),(s,s*.75,s*.9),c,i+3,8,5)
    beam(m,(2.2,.0,.95),(2.05,1.55,.42),.055,TIM);plate(m,[(-.42,-.05),(-.18,.035),(0,.06),(.18,.035),(.42,-.05),(.18,-.02),(0,.0),(-.18,-.02)],-.03,.03,irn(0x6a6e7a,1.3),M=TR(2.06,1.50,.44)@RY(math.pi/2),bevel=.008);[tuftg(m,x,z,.40,i,0x6a6a5a,0xb0ae94) for i,(x,z) in enumerate(((-3.9,1.2),(3.9,1.3),(-2.0,1.9),(2.0,2.0)))];return m
def o_post():       # a post box, red, on its own post
    m=BM('o_post',.25);RD=wd(0xd0402e,.62,1.15);bole(m,[(0,-.15,0),(.01,.55,0),(0,1.10,0)],.085,.075,0x4e321e,0x8a6040,n=8,k=2,roots=0,flare=0,ridge=.03);bx(m,(.40,.06,.34),(0,1.09,0),TID,None,.012);[beam(m,(0,.86,s*.02),(s*.17,1.07,0),.045,TID) for s in(-1,1)]
    A=[(.25*math.cos(a),1.52+.25*math.sin(a)) for a in [math.pi*i/10 for i in range(11)]];plate(m,[(.25,1.13)]+A+[(-.25,1.13)],-.205,.205,RD,bevel=.018);plate(m,[(.268,1.50)]+[(x*1.07,1.52+(y-1.52)*1.07) for x,y in A]+[(-.268,1.50),(-.25,1.50)]+[(x,y) for x,y in A[::-1]]+[(.25,1.50)],-.23,.23,wd(0xa82c22,.62,1.2),bevel=.0)
    m.box((.31,.045,.02),flat3(0x1c100c),bevel=0,M=TR(0,1.50,.212),ao=0);m.box((.37,.03,.05),irn(0xd8a040,1.1),bevel=.008,segs=1,M=TR(0,1.545,.222));m.box((.20,.12,.012),wd(0xf4ecd8),bevel=.004,segs=1,M=TR(0,1.31,.213));[m.box((.13,.010,.004),flat3(0x4a3a2a),bevel=0,M=TR(0,1.335-.025*i,.222),ao=0) for i in range(3)]
    m.tube([V3(.10*math.sin(a),1.70+.028*math.cos(a)+.0,.222) for a in [lerp(-2.2,2.2,i/10) for i in range(11)]],.014,5,brs(),angle=60);ro(m,[(.034,0),(.038,.012),(.02,.03),(0,.032)],(.10,1.70,.215),0,8,brs(),RX(math.pi/2));m.box((.02,.24,.05),wd(0xf0c040),bevel=.004,segs=1,M=TR(.262,1.40,.02)@RX(.0));tuftg(m,.14,.08,.26,2);tuftg(m,-.13,-.06,.22,5);return m
def o_buoy():       # a buoy on Dunmere, its flag at 1.4
    m=BM('o_buoy',.3);N=14
    for y0,y1,c in((-.38,-.05,0xc83a2a),(-.05,.22,0xf4f0e8),(.22,.46,0xc83a2a)):m.lathe([(.52*math.sqrt(max(.02,1-((y-.06)/.46)**2)),y) for y in [lerp(y0,y1,i/4) for i in range(5)]],N,wd(c,.62,1.15),caps=False,angle=60)
    m.lathe([(.545,.0),(.565,.04),(.545,.08)],N,irn(0x3e4250,1.3),caps=False,angle=40);ro(m,[(.16,.44),(.18,.50),(.10,.54),(0,.55)],(0,0,0),0,10,irn(0x3e4250,1.3));tb(m,[(0,.5,0),(0,1.58,0)],.03,0x4a3626,6,1);cloth(m,[[V3(.02+.46*i/4,1.54-.30*j/2*(1-.8*i/4)-.02*i,.05*math.sin(i*1.4)*(i/4)) for i in range(5)] for j in range(3)],0xffcf40);[leafy(m,p[0]) for p in m.parts[-2:]];[m.tube([V3(.53*math.sin(a)+.07*math.sin(b)*math.sin(a),.04+.08*math.cos(b),.53*math.cos(a)+.07*math.sin(b)*math.cos(a)) for b in [TAU*k/8 for k in range(9)]],.016,4,irn(0x3e4250,1.3),angle=60,ao=.4) for a in(0,math.pi/2,math.pi,math.pi*1.5)];return m
def o_totem():      # the Varr's pole: three beasts, one over another, 4.6 m
    m=BM('o_totem',.45);bole(m,[(0,-.3,0),(.02,2.3,0),(0,4.4,0)],.40,.30,0x4e321e,0x9a6a42,n=12,k=3,roots=0,flare=0,ridge=.04)
    for i,(y,c,d) in enumerate(((1.15,0xc84a3a,0xffa080),(2.45,0xe0a83a,0xffe49a),(3.70,0x3f8f52,0xa8e08a))):
        P=wd(c,.62,1.2);r=.50-.03*i;m.lathe([(r*.80,y-.52),(r*1.02,y-.42),(r*1.10,y-.05),(r*1.04,y+.36),(r*.84,y+.50)],10,P,caps=False,angle=34);[m.lathe([(r*.86,yy-.05),(r*.96,yy),(r*.86,yy+.05)],10,wd(0xf0e6d0,.7,1.1),caps=False,angle=40) for yy in(y-.56,)]
        m.box((.46,.30,.42),P,bevel=.07,segs=2,M=TR(0,y-.10,r+.12));m.box((.36,.12,.30),wd(0x2a1a14),bevel=.02,segs=1,M=TR(0,y-.27,r+.10));[m.lathe([(.05,0),(.012,-.17)],6,wd(0xf4ecd8,.8,1.1),M=TR(s*.15,y-.22,r+.27),angle=50) for s in(-1,1)];m.box((.20,.09,.06),wd(0x2a1a14),bevel=.02,segs=1,M=TR(0,y+.0,r+.335))
        for s in(-1,1):
            m.box((.26,.13,.10),wd(d,.8,1.1),bevel=.03,segs=1,M=TR(s*.22,y+.18,r-.0)@RY(s*.35)@RZ(s*-.22));lit(m,m.box((.12,.07,.04),flat3(0xfff2b0),bevel=0,M=TR(s*.21,y+.17,r+.055)@RY(s*.35)@RZ(s*-.22),ao=0),254);m.box((.22,.36,.10),P,bevel=.04,segs=1,M=TR(s*(r-.02),y+.46,-.02)@RZ(-s*.42)) if i!=1 else m.lathe([(.12,0),(.14,.10),(0,.17)],8,P,M=TR(s*(r-.06),y+.44,0)@RZ(-s*.5),angle=50)
            m.tube(spline([V3(s*(r-.02),y-.05,.12),V3(s*(r+.42),y+.02,.22),V3(s*(r+.62),y+.42,.24)],4),lambda u:.095*(1-u*.88),7,lambda co,nn,t:C(0xf4ead2)*lerp(.68,1.08,sstep(-.6,.9,nn.y)),angle=60)
    for a in range(7):q=lerp(-1.1,1.1,a/6);m.loft([[V3(math.sin(q)*L*.62+x*w*math.cos(q),4.42+math.cos(q)*L,.0+z) for x,z in((-1,-.012),(1,-.012),(1,.012),(-1,.012))] for L,w in((.0,.05),(.42,.085),(.72,.05),(.86,.008))],lambda co,n,t,a=a:lerp(C((0xc84a3a,0xf0e6d0,0x3a6a9a)[a%3]),C(0xfff4e0),sstep(4.9,4.6,co.y)*.4),angle=40)
    for y in(.42,1.80,3.08):[m.tube([V3((.40-.03*y/1.6)*math.sin(a),y+.05*k,(.40-.03*y/1.6)*math.cos(a)) for a in [TAU*i/14 for i in range(15)]],.028,5,wd(0xc8a878),angle=60,ao=.5) for k in range(2)]
    [rocky(m,(.55*math.sin(i*1.05),0,.55*math.cos(i*1.05)),(.22,.16,.20),0x8a8e9a,i,8,5) for i in range(6)];return m
def o_tusks():      # the tusks over a Varr tent, crossed at 3.4 m, hung with charms. n of them says whose it is
    m=BM('o_tusks',.3)
    for s in(-1,1):m.tube(spline([V3(-s*.14,2.62,.02*s),V3(s*.12,3.10,.02*s),V3(s*.56,3.62,.02*s),V3(s*.62,4.20,.02*s)],4),lambda u:.105*(1-u*.90),8,lambda co,nn,t:C(0xf4ead2)*lerp(.66,1.08,sstep(-.6,.9,nn.y)),angle=60);[m.tube([V3(s*x+.115*math.cos(a),y+.09*math.sin(a),.115*math.sin(a+1)) for a in [TAU*k/8 for k in range(9)]],.02,4,wd(c),angle=60,ao=.4) for x,y,c in((.18,3.17,0xc84a3a),(.30,3.31,0x3a6a9a))]
    for k in range(3):[m.tube([V3(.14*math.sin(a),2.92+.05*k,.14*math.cos(a)) for a in [TAU*i/10 for i in range(11)]],.026,5,wd(0xc8a878),angle=60,ao=.4)]
    for s,L,c in((-1,.55,0xc84a3a),(1,.42,0xe0a83a)):tb(m,[(s*.40,3.44,.10),(s*.40,3.44-L,.13)],.012,0x5a4030,4,1);ro(m,[(0,0),(.05,.03),(.05,.09),(0,.12)],(s*.40,3.32-L,.13),0,7,wd(c));m.loft([[V3(s*.40+x*w,3.32-L-y,.13+z) for x,z in((-1,-.006),(1,-.006),(1,.006),(-1,.006))] for y,w in((0,.03),(.12,.05),(.28,.008))],wd(0xf0e6d0),angle=40)
    return m
def o_cairn():      # a marker of the Beast-Graves: three stones, a skull and antlers
    m=BM('o_cairn',.3);[stone(m,p,s_,(0x7a7e8e,0xc4c8d4),i+2,RY(i*1.7),10,6,mossy=MO if i==0 else None) for i,(p,s_) in enumerate((((0,.20,0),(.46,.28,.38)),((.03,.56,.01),(.32,.20,.27)),((0,.82,-.02),(.22,.13,.18))))];skull(m,(0,1.0,.03),1.35)
    for s in(-1,1):
        A=[V3(s*.07,1.08,0),V3(s*.22,1.26,-.02),V3(s*.34,1.50,.02),V3(s*.32,1.74,.06)];Pn=lambda co,nn,t:C(0xe8dcc0)*lerp(.66,1.1,sstep(-.6,.9,nn.y));m.tube(spline(A,4),lambda u:.034*(1-u*.72),6,Pn,angle=60);[m.tube([a,a.lerp(b,.5)+V3(0,.02,0),b],lambda u:.022*(1-u*.8),5,Pn,angle=60) for a,b in((A[1],V3(s*.42,1.34,.10)),(A[2],V3(s*.54,1.62,.02)),(A[2],V3(s*.20,1.68,-.04)))]
    [tuftg(m,.42*math.sin(a),.40*math.cos(a),.26,i) for i,a in enumerate((.6,2.2,3.9,5.3))];tb(m,[(-.20,.70,.18),(0,.60,.29),(.20,.70,.18)],.012,0x8a3a2a,4,3);[ro(m,[(0,0),(.028,.02),(0,.05)],(x,.61+.02*abs(x)*5,.27-abs(x)*.3),0,6,wd(c)) for x,c in((-.10,0xe0a83a),(0,0xf0e6d0),(.10,0x3a6a9a))];return m
def o_stones3():    # three stones set one on another by a man who meant to come back
    m=BM('o_stones3',.3);[stone(m,p,s_,(0x74788a,0xc0c4d0),i+5,RY(i*2.1),11,7,mossy=MO if i==0 else None) for i,(p,s_) in enumerate((((0,.24,0),(.56,.32,.46)),((.08,.68,.0),(.36,.23,.31)),((0,1.00,.05),(.23,.17,.21))))];[tuftg(m,.5*math.sin(a),.46*math.cos(a),.30,i) for i,a in enumerate((.4,2.0,3.6,5.0))];return m
def o_nest():       # a stingers' nest: turns of grey paper, one over another, a hole in its side
    m=BM('o_nest',.3);prof=[]
    for i in range(6):y0=.02+.235*i;r=(.50,.60,.58,.48,.35,.18)[i];prof+=[(r*.86,y0),(r*1.03,y0+.05),(r,y0+.16),(r*.80,y0+.225)]
    m.lathe([(0,-.05)]+prof+[(0,1.46)],20,lambda co,nn,t:lerp(C(0x8a7650),C(0xe4d6a6),sstep(-.8,.9,nn.y*.6+nn.z*.3+.2*math.sin(co.y*46)))*(1+.14*noise(co,5)),deform=lambda v,a:v+V3(.03*math.sin(a*3+v.y*7),0,.03*math.cos(a*2+v.y*5)),angle=40)
    X=TR(0,.52,.60);m.loft([[X@V3(r*math.sin(TAU*i/14),r*1.2*math.cos(TAU*i/14),z) for i in range(14)] for r,z in((.10,-.05),(.115,.03),(.155,.05),(.185,-.02))],lambda co,nn,t:C(0xc8b482)*lerp(.66,1.1,sstep(-.6,.9,nn.y+nn.z*.4)),caps=False,angle=40);orient(raw(m,[X@V3(.11*math.sin(TAU*i/12),.13*math.cos(TAU*i/12),.0) for i in range(12)]+[X@V3(0,0,-.01)],[((i+1)%12,i,12) for i in range(12)],flat3(0x140c08)),V3(0,0,1))
    for x,y,z,L in((.44,.30,.42,.30),(-.40,.75,.36,.22),(.22,1.0,.34,.16)):lit(m,m.tube([V3(x,y,z),V3(x*1.02,y-L*.6,z*1.05),V3(x*1.02,y-L,z*1.05)],lambda u:.030+.014*math.sin(u*3.1),6,lambda co,nn,t:lerp(C(0xd8820a),C(0xffd860),sstep(-.3,.9,nn.y+nn.z*.5)),angle=60,ao=.2),255)
    for i in range(5):a=i*1.35+.5;X=TR(.80*math.sin(a),.9+.16*((i*2)%3),.80*math.cos(a))@RY(a+1.4);m.lathe([(0,-.06),(.026,-.02),(.028,.02),(0,.055)],7,lambda co,nn,t:C(0xffc83a) if int((co.y*40)%2) else C(0x2a1c10),M=X@RX(math.pi/2),angle=50);[raw(m,[X@V3(0,.02,0),X@V3(s*.09,.07,-.02),X@V3(s*.07,.03,.05)],[(0,1,2),(0,2,1)],flat3(0xe8f4ff)) for s in(-1,1)]
    [tuftg(m,.62*math.sin(a),.62*math.cos(a),.34,i) for i,a in enumerate((1.0,2.4,3.9,5.4))];return m
def o_blamp():      # one of the Sallow's cold lamps, 3.4 m
    m=BM('o_blamp',.3);bole(m,[(0,-.15,0),(.05,1.2,.02),(-.03,2.2,0),(.02,2.95,0)],.075,.05,0x3a3a4a,0x8a8a9a,n=8,k=3,roots=3,flare=.9,ridge=.08);tb(m,[(.02,2.92,0),(.10,3.30,0),(.0,3.52,0),(-.12,3.36,0)],lambda u:.034*(1-u*.5),0x5a5a6a,6,4);I=irn(0x3a3e4e,1.3);m.lathe([(0,3.46),(.05,3.42),(.20,3.30),(.16,3.29),(0,3.31)],8,I,angle=30)
    lit(m,m.lathe([(0,2.94),(.09,2.97),(.14,3.10),(.10,3.24),(0,3.30)],8,lambda co,n,t:lerp(C(0x4ab8e8),C(0xeafcff),sstep(-.5,.9,n.y+.4)),angle=20,ao=0),253);[m.tube([V3(.17*math.sin(a),3.30,.17*math.cos(a)),V3(.185*math.sin(a),3.10,.185*math.cos(a)),V3(.10*math.sin(a),2.92,.10*math.cos(a))],.014,4,I,angle=60,ao=.3) for a in [TAU*(i+.5)/4 for i in range(4)]];m.lathe([(0,2.86),(.06,2.90),(.12,2.93),(0,2.95)],8,I,angle=30)
    [tuftg(m,.14*math.sin(a),.14*math.cos(a),.24,i,0x3a6a6a,0x9ae0d0) for i,a in enumerate((.5,2.6,4.6))];return m
