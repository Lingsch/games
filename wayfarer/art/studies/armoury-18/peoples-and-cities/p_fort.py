# Build 16.43: the two old forts of the pass and the Keep of Mourne (forts.bin), and Saltmarrow's terraces and quay (coast.bin). Metres, ground at 0, front +z.
from p_build import *
import p_wild as PW
JB=0x1a1a24;GRN=0x7affc8;MOSS=(0x3e5a2c,0x7f9f4c)
def leaves(m,Q,seed,L=(.16,.27),c=(0x2f6a34,0x86c458)):       # single ivy leaves, each on its own frame: x along the wall, y up, z out
    rn=random.Random(seed);V=[];F=[]
    for M in Q:
        l=rn.uniform(*L);a=rn.uniform(-.8,.8);o=len(V);V+=[M@V3(0,0,.02),M@V3(l*.5*math.cos(a)+l*.3,-l*.2,.06),M@V3(l*math.sin(a)*.4,-l,.10),M@V3(-l*.5*math.cos(a)-l*.1,-l*.25,.06)];F.append((o,o+3,o+2,o+1))
    leafy(m,raw(m,V,F,lambda co,n,t:lerp(C(c[0]),C(c[1]),((t*7)%10)/10)))
def ivy(m,x0,y0,y1,z,w,n,seed,X=None):
    rn=random.Random(seed+90);X=X or I4;Q=[]
    for i in range(n):u=rn.random()**1.25;Q.append(X@TR(x0+rn.uniform(-w,w)*(1-.55*u)+.25*math.sin(u*5+seed),lerp(y0,y1,u),z))
    leaves(m,Q,seed)
def rivy(m,a0,da,y0,y1,R,n,seed):
    rn=random.Random(seed+70);Q=[]
    for i in range(n):u=rn.random()**1.25;y=lerp(y0,y1,u);Q.append(RY(a0+rn.uniform(-da,da)*(1-.5*u))@TR(0,y,R(y)))
    leaves(m,Q,seed)
def blocks(m,L,seed,zone=0,c=None):        # squared stones lying where they fell
    rn=random.Random(seed);Z=zp(.60,1.16,.10,1.6)
    for x,y,z,s in L:m.box((s*rn.uniform(1.1,1.5),s*rn.uniform(.6,.8),s*rn.uniform(.8,1.0)),Z if c is None else (lambda co,n,t:C(c)*Z(co,n,t)),bevel=.05,segs=1,M=TR(x,y+s*.28,z)@RY(rn.uniform(0,3))@RX(rn.uniform(-.25,.25))@RZ(rn.uniform(-.25,.25)),zone=zone)
def mosstop(m,L,seed):            # moss where rain lies on a wall's top
    rn=random.Random(seed)
    for x,y,z,w,d in L:m.lathe([(1,0),(.86,.30),(.5,.52),(0,.60)],9,lambda co,n,t:lerp(C(MOSS[0]),C(MOSS[1]),sstep(.2,1.15,n.y)*(.7+.3*math.sin(co.x*7+co.z*5))),deform=lambda v,a,w=w,d=d:V3(v.x*w*(1+.18*math.sin(a*3+x)),v.y*.10,v.z*d*(1+.15*math.cos(a*2+x))),M=TR(x,y,z),angle=60,ao=.4)
def sheet(m,G,paint,zone=1,th=.02,d=(0,0,1)):       # a hanging cloth from a grid of points, closed at its edges so that both faces show; a tint cannot stir
    d=V3(*d)*th;return m.loft([[V3(*q) for q in r]+[V3(*q)-d for q in r[::-1]] for r in G],paint,zone=zone,angle=60)
# ---- Fort Kell and Fort Grimhold ----
def kp_wall():      # one length of the curtain wall, 6.1 by 5, its walk still whole: the outside to +z
    m=BM('kp_wall',1.0);W=6.1;courses(m,W,-.8,.55,2.05,1,seed=3,foot=.12);courses(m,W,.55,4.0,1.66,5,seed=15,foot=0)
    for y,d in((4.08,1.92),(4.21,2.10)):m.box((W,.13,d),zp(.62,1.16,.08,2),bevel=.035,segs=1,M=TR(0,y,.02),zone=0)
    for i in range(8):m.box((.22,.30,.24),zp(.6,1.1),bevel=.04,segs=1,M=TR(-W/2+W/8*(i+.5),3.90,.92),zone=0)
    Z=zp(.62,1.16,.08,2)
    for x,h,t in((-2.05,.78,0),(.0,.52,.05),(2.05,.80,0)):m.box((1.16,h,.44),Z,bevel=.05,segs=1,M=TR(x,4.27+h/2,.86)@RZ(t),zone=0)
    for x in(-2.05,2.05):m.box((1.26,.10,.54),Z,bevel=.03,segs=1,M=TR(x,5.10,.86),zone=0)
    slit(m,TR(1.0,2.7,.86));slit(m,TR(1.0,2.7,-.86)@RY(math.pi),.7);mosstop(m,((-1.1,4.27,.2,.9,.5),(1.4,4.27,-.3,.7,.45),(-2.1,5.14,.86,.42,.18)),4)
    for i,(x,z,s) in enumerate(((-2.4,1.22,.42),(.6,1.25,.36),(2.5,-1.15,.40),(-1.2,-1.15,.34))):tuftg(m,x,z,s,i+2,y=0)
    ivy(m,-2.0,.05,4.3,.84,.75,54,3);ivy(m,1.6,.05,2.9,-.84,.6,26,5,RY(math.pi));blocks(m,((2.5,0,1.35,.42),(1.9,0,1.5,.30)),6);return m
def kp_wallb():     # the same length with a bite out of it: whole at -x, down to the knee at +x
    m=BM('kp_wallb',1.0);W=6.1;H=.70;courses(m,W,-.8,.55,2.05,1,seed=13,foot=.12);E_=[6.1,5.7,5.0,4.3,3.3,2.3];Z=zp(.60,1.14,.10,1.6);rn=random.Random(5)
    for i,e in enumerate(E_):courses(m,e,.55+H*i,.55+H*(i+1),1.66,1,seed=20+i*3,foot=0,X=TR(-W/2+e/2+(.0),0,0),per=1.25 if i%2 else 1.45)
    for i,e in enumerate(E_[:-1]):
        n=E_[i+1];x=-W/2+n;g=e-n
        if g>.55:m.box((g*rn.uniform(.62,.86),H*rn.uniform(.55,.9),1.0),Z,bevel=.06,segs=1,M=TR(x+g*.45,.55+H*(i+1)+H*.34,rn.uniform(-.25,.25))@RY(rn.uniform(-.2,.2))@RZ(rn.uniform(-.10,.10)),zone=0)
    m.box((1.12,.62,.44),Z,bevel=.05,segs=1,M=TR(-2.35,.55+H*6+.30,.55)@RZ(-.04),zone=0)
    blocks(m,((2.1,0,1.45,.58),(2.9,0,1.1,.46),(1.2,0,1.6,.42),(2.6,0,1.9,.34),(3.2,0,-.2,.50),(2.3,0,-1.5,.52),(1.3,0,-1.45,.36),(2.9,0,-1.2,.40),(2.75,.45,1.2,.34)),9)
    mosstop(m,((-.2,.55+H*4,.1,.55,.6),(1.2,.55+H*3,-.1,.5,.6),(-1.6,.55+H*6,-.2,.7,.5)),8);ivy(m,-1.0,.05,3.6,.86,.8,50,8);tuftg(m,2.2,2.0,.44,3,y=0);tuftg(m,-2.0,1.24,.38,5,y=0);tuftg(m,.8,-1.2,.38,7,y=0)
    for i,(x,y) in enumerate(((.9,.55+H*3+.02),(1.9,.55+H*2+.02))):tuftg(m,x,.3,.26,i+11,y=y)
    return m
def kp_tower():     # a corner tower, 8 m to its floor: battlements with teeth missing
    m=BM('kp_tower',1.0);R=lambda u:lerp(2.98,2.60,u);rcourses(m,(-.8,6.9,R),10,seed=4,per=10);rcourses(m,(6.9,8.0,lambda u:2.96),1,seed=6,per=11);m.lathe([(2.56,6.40),(3.02,6.92),(2.2,6.92),(2.56,6.40)],20,zp(.55,1.0),zone=0,caps=False,angle=40);Z=zp(.62,1.16,.08,2)
    for i in range(12):m.box((.30,.42,.40),zp(.6,1.1),bevel=.05,segs=1,M=RY(TAU*i/12)@TR(0,6.70,2.72),zone=0)
    m.lathe([(0,7.93),(2.90,7.96)],20,stn(0x6a6c78),caps=False,angle=30)
    for i in range(10):
        if i in(3,4):continue
        h=.46 if i in(2,7) else .92;m.box((1.02,h,.46),Z,bevel=.05,segs=1,M=RY(TAU*i/10)@TR(0,8.0+h/2,2.68)@RZ(.06 if h<.6 else 0),zone=0)
        if h>.6:m.box((1.12,.10,.56),Z,bevel=.03,segs=1,M=RY(TAU*i/10)@TR(0,8.97,2.68),zone=0)
    for y,r in((.10,3.08),(3.75,2.86)):m.lathe([(r-.10,y-.10),(r,y-.05),(r,y+.05),(r-.10,y+.10)],20,zp(.7,1.22),zone=0,caps=False,angle=30)
    for a,y in((0,2.4),(math.pi,2.4),(1.57,5.2),(-1.57,5.2),(.7,5.2),(math.pi+.7,5.2)):slit(m,RY(a)@TR(0,y,R((y+.8)/7.7)+.015),1.0)
    rivy(m,.75,.42,.05,7.4,lambda y:R((y+.8)/7.7)+.02,96,3);rivy(m,-2.4,.3,.05,3.4,lambda y:R((y+.8)/7.7)+.02,34,7);mosstop(m,((1.4,7.98,1.1,.8,.6),(-1.2,7.98,-.6,.9,.7)),6);a=TAU*3.5/10;blocks(m,((3.7*math.sin(a),0,3.7*math.cos(a),.50),(3.3*math.sin(a+.24),0,3.4*math.cos(a+.24),.40),(4.3*math.sin(a+.1),0,4.3*math.cos(a+.1),.34)),12)
    for i in range(5):b=i*1.35+.4;tuftg(m,3.15*math.sin(b),3.15*math.cos(b),.38,i+4,y=0)
    return m
def kp_towerb():    # a corner tower that has come down: a third of its drum standing, the floor hanging out of it
    m=BM('kp_towerb',1.0);R=lambda u:lerp(2.98,2.76,u);rcourses(m,(-.8,3.9,R),6,seed=14,per=10);Z=zp(.60,1.14,.10,1.6);rn=random.Random(4);n=16;y0=3.9
    m.lathe([(0,3.84),(2.70,3.88)],20,stn(0x50525e),caps=False,angle=30)
    for q in range(7):
        y=y0+.62*q
        for i in range(n):
            a=TAU*(i+(.5 if q%2 else 0))/n;t=(1+math.cos(a-2.6))/2
            if t*7.4+.35*math.sin(i*5.1+q*2.3)<q+1.1:continue
            k=rn.uniform(.93,1.07);m.box((1.03,.60,.62),lambda co,nn,tt,k=k:Z(co,nn,tt)*k,bevel=.05,segs=1,M=RY(a)@TR(0,y+.31,2.42),zone=0)
    for a,b in(((-1.9,5.7,-1.2),(.7,5.35,.9)),((-.9,5.75,-2.0),(1.5,5.0,.0)),((.3,5.7,-2.2),(1.9,5.2,-1.2))):beam(m,a,b,.24,0x6a4a30)
    for i in range(4):m.box((.34,.06,1.9),wd(vr(0x7a5636,.12)),bevel=.01,segs=1,M=TR(-1.25+.38*i,5.78-.05*i,-1.35+.12*i)@RX(.05+.02*i)@RY(.12*(i%2)),zone=None)
    a=2.6+math.pi;blocks(m,[(r*math.sin(a+d),0,r*math.cos(a+d),s) for r,d,s in((3.5,0,.62),(3.9,.35,.50),(3.6,-.4,.54),(4.6,.12,.44),(4.9,-.25,.36),(4.2,.62,.38),(5.4,.2,.30),(3.5,.75,.42),(4.4,-.62,.32))]+[(3.55*math.sin(a+.05),.42,3.55*math.cos(a+.05),.38)],15);blocks(m,((.6,3.9,.7,.42),(-.4,3.9,1.3,.34),(1.3,3.9,-.2,.36)),16)
    m.lathe([(r-.10+0,y) for r,y in((3.0,.0),(3.10,.05),(3.10,.15),(3.0,.20))],20,zp(.7,1.22),zone=0,caps=False,angle=30)
    for b,y in((2.6,2.2),(2.6+1.9,2.2),(2.6-1.7,2.2)):slit(m,RY(b)@TR(0,y,R((y+.8)/4.7)+.015),1.0)
    rivy(m,1.9,.5,.05,6.6,lambda y:R(min(1,(y+.8)/4.7))+.02,90,11);rivy(m,-1.0,.35,.05,3.4,lambda y:R((y+.8)/4.7)+.02,36,12);mosstop(m,((.5,3.9,.9,1.1,.8),(-.9,3.9,.2,.8,.7)),3)
    for i in range(6):b=i*1.1+.2;tuftg(m,3.2*math.sin(b),3.2*math.cos(b),.40,i+14,y=0)
    for i,(x,z) in enumerate(((.2,1.5),(1.4,.6),(-.9,.9))):tuftg(m,x,z,.34,i+31,y=3.9)
    return m
def kp_keep():      # the keep between them, 8 m square, its face at z 0 and the stair going down inside: 0 the stone, 1 the cloth
    m=BM('kp_keep',1.0);Z=zp(.62,1.16,.08,2);H=.71;y1=.55+H*7;dw=1.18
    for s in(-1,1):courses(m,4-dw,-.6,.55,1.20,1,seed=3,foot=0,both=0,X=TR(s*(4+dw)/2,0,-.55));courses(m,4-dw,.55,.55+H*4,1.0,4,seed=7+s,foot=0,both=0,X=TR(s*(4+dw)/2,0,-.5))
    courses(m,8.0,.55+H*4,y1,1.0,3,seed=9,foot=0,both=0,X=TR(0,0,-.5))
    for X,w,sd in((TR(0,0,-7.5)@RY(math.pi),8.0,21),(TR(3.5,0,-4)@RY(math.pi/2),6.1,22),(TR(-3.5,0,-4)@RY(-math.pi/2),6.1,23)):courses(m,w,-.6,.55,1.12,1,seed=sd,foot=0,both=0,X=X);courses(m,w,.55,y1,1.0,7,seed=sd+5,foot=0,both=0,X=X)
    n=11;r=1.50                                                               # the arch of the door
    for i in range(n):a=math.pi*(i+.5)/n;m.box((.47,.44,1.16 if i!=n//2 else 1.30),zp(.66,1.22,.10,2),bevel=.045,segs=1,M=TR(-r*math.cos(a),2.02+r*.86*math.sin(a),-.48)@RZ(math.pi/2-a),zone=0)
    for s in(-1,1):
        for q in range(4):m.box((.42,.48,1.16),zp(.66,1.22,.10,2),bevel=.045,segs=1,M=TR(s*(r+(.05 if q%2 else -.02)),.22+.49*q,-.48),zone=0)
    DKK=flat3(0x0d0d13)
    for X,w,h in((TR(0,1.0,-3.0),2.6,6.0),(TR(-1.28,1.0,-1.9)@RY(math.pi/2),3.4,6.0),(TR(1.28,1.0,-1.9)@RY(-math.pi/2),3.4,6.0)):m.box((w,h,.05),lambda co,nn,t:C(0x3a3a46)*sstep(-3.1,-.7,co.z),bevel=0,M=X,ao=0);nocast(m,1)
    m.box((2.6,.05,3.0),DKK,bevel=0,M=TR(0,3.45,-2.0),ao=0);m.box((2.6,.02,3.0),DKK,bevel=0,M=TR(0,.012,-2.2),ao=0)
    for i in range(8):m.box((2.5,.03,.40),(lambda q:(lambda co,nn,t:C(0x8a8c98)*q*(1.15 if co.z>-.36-.36*i+.14 else .8)))(.86*.60**i),bevel=0,M=TR(0,.035-.0015*i,-.36-.36*i),ao=0);nocast(m,1)
    for s,ang in((-1,1.9),):                                                  # one leaf of the door, thrown back against the wall; the other is gone
        M=TR(s*1.62,.02,.13)@RY(-.10);[m.box((.27,2.75-.10*abs(i-1.5),.09),wd(vr(0x5a3e28,.12)),bevel=.015,segs=1,M=M@TR(s*(.15+.28*i),1.38-.05*abs(i-1.5),0)) for i in range(4)];[m.box((1.14,.12,.12),irn(0x3e4048),bevel=.02,segs=1,M=M@TR(s*.57,y,.02)) for y in(.55,2.15)];m.tube([M@V3(s*.92+.10*math.sin(t),1.35+.10*math.cos(t),.10) for t in [TAU*k/10 for k in range(11)]],.018,5,irn(0x3e4048),angle=70,ao=0)
    for x in(-3.86,3.86):
        for z,k in((.02,1),(-8.02,-1)):m.loft([[V3(x+a*w,y,z+b*d*k*(1 if b>0 else 1)) for a,b in((-1,-.3),(1,-.3),(1,1),(-1,1))][::k] for y,w,d in((-.6,.56,.86),(1.5,.54,.80),(1.62,.47,.66),(3.7,.44,.52),(4.6,.38,.12))],zp(.60,1.14,.10,1.6),angle=25,zone=0)
    slit(m,TR(-2.75,1.9,.015),1.0);slit(m,TR(2.75,1.9,.015),1.0)
    M=TR(0,4.35,.01);m.box((1.10,1.24,.12),Z,bevel=.05,segs=1,M=M,zone=0);m.box((.80,.96,.03),flat3(0x14161e),bevel=0,M=M@TR(0,0,.055),ao=0);nocast(m,1);[m.box((.05,.98,.05),irn(0x3e4048),bevel=.01,segs=1,M=M@TR(x,0,.08),ao=0) for x in(-.22,0,.22)];[m.box((.82,.05,.05),irn(0x3e4048),bevel=.01,segs=1,M=M@TR(0,y,.08),ao=0) for y in(-.2,.22)]
    for X in(I4,TR(0,0,-8)@RY(math.pi),TR(4,0,-4)@RY(math.pi/2),TR(-4,0,-4)@RY(-math.pi/2)):
        m.box((8.36,.15,.40),Z,bevel=.035,segs=1,M=X@TR(0,y1+.08,.0),zone=0);[m.box((.22,.32,.30),zp(.6,1.1),bevel=.04,segs=1,M=X@TR(-3.6+.9*i,y1-.12,.12),zone=0) for i in range(9)]
        for i,x in enumerate((-3.45,-1.72,0,1.72,3.45)):
            h=(.92,.40,.92,.92,.60)[(i+int(abs(X[0][3])))%5];m.box((1.0,h,.44),Z,bevel=.05,segs=1,M=X@TR(x,y1+.16+h/2,-.04),zone=0)
            if h>.8:m.box((1.10,.10,.54),Z,bevel=.03,segs=1,M=X@TR(x,y1+.16+h+.04,-.04),zone=0)
    m.box((7.6,.10,7.6),stn(0x6a6c78),bevel=0,M=TR(0,y1+.04,-4));mosstop(m,((-1.6,y1+.09,-2.6,1.2,.8),(1.9,y1+.09,-4.8,1.0,.9)),9)
    for s in(-1,1):                                                           # the garrison's colours
        x=s*2.45;tb(m,[(x-.62,5.10,.20),(x+.62,5.10,.20)],.035,OAK,6,1);sheet(m,[[(x-.50+1.0*i/4,5.06-2.05*j/5-(.16*(1-abs(i-2)/2) if j==5 else 0),.17+.035*math.sin(i*1.7+j*.8)) for i in range(5)] for j in range(6)],lambda co,nn,t:1.02+.10*math.sin(co.x*9+co.y*3))
        [m.box((.07,2.02,.03),flat3(0xe0b04a),bevel=0,M=TR(x+e*.47,4.05,.215),ao=0) for e in(-1,1)]
    tb(m,[(2.9,y1+.1,-6.9),(2.9,y1+4.1,-6.9)],.055,OAK,7,1);sheet(m,[[(2.95+1.6*i/5,y1+4.02-q*(1.0-.62*(i/5))-.10*(i/5),-6.9+.10*math.sin(i*1.4)) for q in(0,.5,1)] for i in range(6)],lambda co,nn,t:1.0)
    ivy(m,3.3,.05,5.6,.03,.8,80,4);ivy(m,-1.5,.05,4.4,.03,.6,40,6,TR(0,0,-8)@RY(math.pi))
    for i,(x,z) in enumerate(((-3.2,.7),(2.2,.6),(3.4,.9),(-4.5,-2),(4.5,-5),(-2,-8.6),(1.6,-8.6))):tuftg(m,x,z,.40,i+3,y=0)
    blocks(m,((-2.0,0,1.5,.40),(-2.7,0,1.2,.32),(4.9,0,-7.6,.5),(5.3,0,-6.9,.36)),7);return m
def ringsign(m,x,y,z,r,c):m.tube([V3(x+r*math.sin(TAU*i/20),y+r*math.cos(TAU*i/20),z) for i in range(21)],.028,4,flat3(c),angle=80,ao=0)
def kp_sigk():      # Kell's sign, on both banners: a watch-fire on a tower
    m=BM('kp_sigk',.4)
    for s in(-1,1):
        x,y,z=s*2.45,4.05,.235;c=0xf4ead0;ringsign(m,x,y,z,.36,c);[m.box((w,h,.02),flat3(c),bevel=0,M=TR(x+a,y+b,z),ao=0) for a,b,w,h in((0,-.13,.20,.26),(0,.03,.30,.07),(-.12,.09,.06,.06),(.12,.09,.06,.06))];raw(m,[V3(x-.06,y+.09,z+.01),V3(x+.06,y+.09,z+.01),V3(x+.075,y+.17,z+.01),V3(x,y+.29,z+.01),V3(x-.075,y+.17,z+.01)],[(0,1,2),(0,2,3),(0,3,4)],flat3(0xffa83a))
    return m
def kp_sigg():      # Grimhold's: a moon over water
    m=BM('kp_sigg',.4)
    for s in(-1,1):
        x,y,z=s*2.45,4.05,.235;c=0xf4ead0;ringsign(m,x,y,z,.36,c);A=[(.21*math.sin(a),.21*math.cos(a)) for a in [lerp(-.5,math.pi+.5,i/10) for i in range(11)]];B=[(.07-.0+.17*math.sin(a)-.03,.17*math.cos(a)) for a in [lerp(-.25,math.pi+.25,i/10) for i in range(11)]]
        V=[V3(x-.02+p[0]*-1,y+.05+p[1],z+.01) for p in A]+[V3(x+.04+q[0]*-1+.05,y+.05+q[1],z+.01) for q in B];m.mesh(V,[(i+1,i,11+i,12+i) for i in range(10)]+[(i,i+1,12+i,11+i) for i in range(10)],flat3(c),ao=0)
        [m.tube([V3(x-.22+.44*i/8,y-.19-.06*k+.022*math.sin(i*1.6+k),z+.01) for i in range(9)],.013,4,flat3(c),angle=80,ao=0) for k in(0,1)]
    return m

# ---- the Keep of Mourne: black stone, green light ----
BST=(0x2a2a36,0x7c7c90)
def bz(m,s,p,R=None,bev=.06,q=1.0,M=None):Z=zp(.55,1.20,.10,1.4);m.box(s,lambda co,n,t:Z(co,n,t)*q,bevel=bev,segs=1,M=(M or I4)@TR(*p)@(R or I4),zone=0)
def tooth(m,M,w,h,d,q=1.0):Z=zp(.55,1.25,.10,1.4);m.loft([[M@V3(sx*w*k,y*h,sz*d*k+o) for sx,sz in((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))] for y,k,o in((0,1,0),(.42,.94,0),(.50,.78,0),(1,.10,.02))],lambda co,n,t:Z(co,n,t)*q,angle=24,zone=0)
def skull(m,M,r,eye=GRN,jaw=1,c=(0x2c2c36,0x96949a),horns=0):       # a skull cut in stone, r across the brow, looking along +z
    Mi=M.inverted();E1=C(0x07070b);sock=lambda q:min(math.hypot((abs(q.x)-.37)/.27,(q.y+.03-.06*(abs(q.x)-.37))/.24),9)
    P=lambda co,n,t:lerp(C(c[0]),C(c[1]),sstep(-.7,.95,n.y*.6+n.z*.45))*(1+.12*noise(co,2/r));DK=flat3(0x07070b)
    def PS(co,n,t):q=(Mi@V3(*co))/r;return lerp(E1,P(co,n,t),sstep(.80,1.02,sock(q)) if q.z>.2 else 1)
    def cr(v,a):
        x,y,z=v.x*(1.0-.20*max(0,-v.y)),v.y*.95,v.z*1.10
        if z>0:d=sock(V3(x,y+.12,0));z-=.42*max(0,1-d/1.15)**.45
        return V3(x*r,y*r,z*r)
    m.lathe([(math.sin(math.pi*i/20),-math.cos(math.pi*i/20)) for i in range(21)],32,PS,deform=cr,M=M@TR(0,.12*r,0),angle=40)
    m.loft([[M@V3(x*r,y*r,z*r) for x,z in((-w,-.05),(w,-.05),(w*.94,f*.62),(w*.60,f),(w*.22,f+.10),(-w*.22,f+.10),(-w*.60,f),(-w*.94,f*.62))] for y,w,f in((-1.00,.40,.70),(-.80,.50,.80),(-.55,.52,.84),(-.34,.62,.86),(-.26,.54,.80))],P,angle=30)
    for s in(-1,1):
        PW.lit(m,m.lathe([(math.sin(math.pi*i/5),-math.cos(math.pi*i/5)) for i in range(6)],8,flat3(eye),M=M@TR(s*.37*r,-.03*r,.70*r)@Matrix.Diagonal((.10*r,.10*r,.08*r,1)),ao=0),253)
        m.tube([M@V3(s*r*x,r*y,r*z) for x,y,z in((.04,.17,1.10),(.20,.27,1.12),(.44,.34,1.01),(.68,.22,.80),(.78,.0,.62))],lambda u:r*lerp(.095,.06,abs(u-.4)*1.6),7,P,angle=70);m.tube([M@V3(s*r*x,r*y,r*z) for x,y,z in((.82,-.06,.40),(.72,-.33,.70),(.46,-.40,.90),(.20,-.34,.98))],lambda u:r*lerp(.055,.075,u),6,P,angle=70)
        A,B_,D_=V3(s*.015,-.17,1.07),V3(s*.015,-.47,.985),V3(s*.15,-.49,.955);raw(m,[M@(q*r) for q in(A,B_,D_)],[(0,1,2) if s>0 else (0,2,1)],DK);nocast(m,1)
        if jaw:m.tube([M@V3(s*r*x,r*y,r*z) for x,y,z in((.60,-.42,.12),(.58,-.9,.14),(.50,-1.40,.24))],r*.11,6,P,angle=60)
        if horns:m.tube([M@V3(s*r*x*horns,r*(.35+y*horns),r*z) for x,y,z in((.62/horns,.05,.05),(1.05,.18,-.02),(1.42,.55,.10),(1.50,1.05,.34),(1.34,1.50,.62))],lambda u:r*(.24*(1-u)**.8+.012),9,lambda co,n,t:lerp(C(0x1c1c24),C(0x6a6874),sstep(-.7,.9,n.y*.6+n.z*.4))*(1+.18*math.sin(co.y*9/r)),angle=50)
    TP=lambda co,n,t:lerp(C(c[0]),C(c[1]),sstep(-.7,.9,n.y*.6+n.z*.6))*1.2
    for i in range(8):x=-.385+.11*i;m.box((.092*r,.20*r,.10*r),TP,bevel=.022*r,segs=1,M=M@TR(x*r,-1.05*r,(.82-.75*x*x)*r)@RY(x*.9))
    if jaw:
        m.loft([[M@V3(x*r,y*r,z*r) for x,z in((-w,-.1),(w,-.1),(w*.94,f*.6),(w*.55,f),(-w*.55,f),(-w*.94,f*.6))] for y,w,f in((-1.70,.30,.62),(-1.58,.44,.74),(-1.34,.50,.76))],P,angle=30)
        for i in range(8):x=-.36+.103*i;m.box((.086*r,.17*r,.09*r),TP,bevel=.02*r,segs=1,M=M@TR(x*r,-1.27*r,(.74-.75*x*x)*r)@RY(x*.9))
    m.box((.80*r,.40*r,.04*r),DK,bevel=0,M=M@TR(0,-1.16*r,.40*r),ao=0);nocast(m,1)
def lancet(m,M,w,h,lit=1,zone=0,lean=0):       # a tall window with a pointed head, green light behind iron: on M's xy plane, its sill at 0
    M=M@RX(-lean)@TR(0,0,.075);Z=zp(.60,1.25,.08,2);n=5;arc=[(w/2*(1-(i/n)**1.6),h*.70+h*.30*(i/n)) for i in range(n+1)];P=[(-w/2,0),(w/2,0)]+arc[:-1]+[(0,h)]+[(-x,y) for x,y in arc[:-1][::-1]]
    c=(0,h*.45);fr=[(c[0]+(x-c[0])*(1+.30/w*1.1),c[1]+(y-c[1])*(1+.20/h*1.6)) for x,y in P];k=len(P)
    m.mesh([M@V3(x,y,.16) for x,y in fr]+[M@V3(x,y,.16) for x,y in P]+[M@V3(x,y,-.10) for x,y in fr]+[M@V3(x,y,-.02) for x,y in P],[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)]+[(2*k+i,2*k+(i+1)%k,(i+1)%k,i) for i in range(k)]+[(k+i,k+(i+1)%k,3*k+(i+1)%k,3*k+i) for i in range(k)],Z,zone=zone,angle=30)
    pane=raw(m,[M@V3(x,y,.0) for x,y in P],[(0,i,i+1) for i in range(1,k-1)],(lambda co,n,t:C(GRN)*(.62+.38*sstep(-.4,.6,math.sin(co.y*2.1+co.x)))) if lit else flat3(0x0c0c12));nocast(m,1)
    if lit:PW.lit(m,pane,253)
    m.box((.05,h*.98,.05),flat3(0x14141c),bevel=0,M=M@TR(0,h*.48,.05),ao=0);[m.box((w*.98,.05,.05),flat3(0x14141c),bevel=0,M=M@TR(0,h*q,.05),ao=0) for q in(.25,.50,.72)]
def seam(m,P,w=.03):PW.lit(m,m.tube([V3(*p) for p in P],w,3,flat3(GRN),angle=80,ao=0),253)
def mk_wall():      # one length of the ring wall, 7.15 by 9 to the walk: the outside to +z
    m=BM('mk_wall',1.3);W=7.15;courses(m,W,-1.4,.9,2.7,1,seed=2,foot=.10,jc=JB,per=1.8);courses(m,W,.9,8.3,2.15,6,seed=5,foot=0,jc=JB,per=1.7)
    for y,d in((8.38,2.5),(8.54,2.8)):bz(m,(W,.16,d),(0,y,0),q=1.1)
    for i,(x,h) in enumerate(((-2.95,1.35),(-1.75,2.05),(-.58,1.5),(.62,2.15),(1.8,1.4),(2.95,1.95))):tooth(m,TR(x,8.6,1.05)@RZ(.03*(-1)**i),.86,h,.60)
    bz(m,(W,.55,.30),(0,8.88,-1.15))
    m.loft([[V3(sx*w,y,z) for sx,z in((-1,.8),(1,.8),(1,d),(-1,d))] for y,w,d in((-1.4,.50,2.55),(1.0,.48,2.45),(1.2,.40,2.15),(5.6,.34,1.75),(7.2,.30,1.5))],zp(.55,1.2,.1,1.4),angle=24,zone=0);tooth(m,TR(0,7.1,1.35),.52,3.9,.52,1.05);skull(m,TR(0,5.1,1.98)@RX(.10),.50,jaw=0)
    for s in(-1,1):lancet(m,TR(s*2.15,3.4,1.075),.62,2.5)
    lancet(m,TR(0,3.0,-1.075)@RY(math.pi),.6,2.2,0);blocks(m,((-3.0,-.15,1.7,.55),(-2.3,-.15,2.0,.38),(3.1,-.15,-1.8,.45)),3);return m
def mk_tower():     # a tower of the ring, 14 m to its teeth, a spire on it
    m=BM('mk_tower',1.3);R=lambda u:lerp(3.42,2.88,u);rcourses(m,(-1.4,12.4,R),10,seed=4,per=9,jc=JB);rcourses(m,(12.4,13.9,lambda u:lerp(3.06,3.52,u)),2,seed=6,per=11,jc=JB);m.lathe([(2.80,11.8),(3.10,12.42),(2.4,12.42),(2.80,11.8)],20,zp(.50,.9),zone=0,caps=False,angle=40);m.lathe([(0,13.80),(3.44,13.84)],20,stn(0x34343e),caps=False,angle=30);Rr=lambda y:R((y+1.4)/13.8)
    for i in range(8):
        a=TAU*(i+.5)/8;M=RY(a);m.loft([[M@V3(sx*w,y,r) for sx,r in((-1,Rr(min(12.4,y))-.2),(1,Rr(min(12.4,y))-.2),(1,Rr(min(12.4,y))+d),(-1,Rr(min(12.4,y))+d))] for y,w,d in((-1.4,.34,1.05),(2.0,.32,.95),(2.2,.27,.66),(9.5,.22,.42),(12.2,.20,.62),(13.9,.20,.86))],zp(.55,1.2,.1,1.4),angle=24,zone=0);tooth(m,M@TR(0,13.85,3.42),.50,2.5,.52,1.05)
        if i%2==0:lancet(m,RY(TAU*i/8)@TR(0,7.6,Rr(7.6)),.72,3.1,lean=.039)
        else:lancet(m,RY(TAU*i/8)@TR(0,3.0,Rr(3)),.60,2.3,i%4==1,lean=.039)
        tooth(m,RY(TAU*i/8)@TR(0,13.85,3.28),1.05,1.1,.50)
    N=16;H=7.4
    for q in range(9):
        t0,t1=q/9,min(1,(q+1)/9+.03);f=lambda t:3.05*(1-t)**1.22+.03;y=lambda t:13.7+H*t;off=(q%2)*.5
        m.loft([[V3(f(t0)*math.sin(TAU*(i+off)/N),y(t0)-(.12 if i%2 else 0),f(t0)*math.cos(TAU*(i+off)/N)) for i in range(N)],[V3((f(t0)+.02)*math.sin(TAU*(i+off)/N),y(t0)+.09,(f(t0)+.02)*math.cos(TAU*(i+off)/N)) for i in range(N)],[V3(f(t1)*math.sin(TAU*(i+off)/N),y(t1)+.05,f(t1)*math.cos(TAU*(i+off)/N)) for i in range(N)]],lambda co,n,t,q=q:C(0x34344a)*(lerp(.55,1.35,sstep(-.6,.95,n.y*.8+n.z*.3))*(1.12 if t%2 else .88)),caps=False,angle=26)
    ro(m,[(.16,0),(.20,.12),(.07,.3),(.05,1.6),(.0,2.3)],(0,13.6+H,0),0x3a3a4c,8,irn(0x4a4a60));m.tube([V3(.30*math.sin(a),13.6+H+1.0+.30*math.cos(a),0) for a in [lerp(.5,TAU-.5,i/12) for i in range(13)]],.045,5,irn(0x4a4a60),angle=70);return m
def mk_gate():      # the way in: two towers 10 m apart and a skull over the arch between them
    m=BM('mk_gate',1.3)
    for s in(-1,1):
        R=lambda u:lerp(3.02,2.56,u);X=TR(s*5,0,0);rcourses(m,(-1.4,10.8,R),9,seed=4+s,per=8,jc=JB,X=X);rcourses(m,(10.8,12.0,lambda u:lerp(2.72,3.06,u)),1,seed=6,per=9,jc=JB,X=X);m.lathe([(2.48,10.25),(2.76,10.82),(2.1,10.82),(2.48,10.25)],20,zp(.50,.9),zone=0,caps=False,angle=40,M=X);m.lathe([(0,11.88),(2.98,11.92)],20,stn(0x34343e),caps=False,angle=30,M=X);Rr=lambda y:R((min(y,10.8)+1.4)/12.2)
        for i in range(8):
            a=TAU*(i+.5)/8;M=X@RY(a);m.loft([[M@V3(sx*w,y,r) for sx,r in((-1,Rr(y)-.2),(1,Rr(y)-.2),(1,Rr(y)+d),(-1,Rr(y)+d))] for y,w,d in((-1.4,.28,.62),(1.8,.26,.55),(2.0,.22,.40),(8.5,.18,.32),(10.8,.17,.48),(12.0,.17,.70))],zp(.55,1.2,.1,1.4),angle=24,zone=0);tooth(m,M@TR(0,11.95,2.98),.44,2.1,.46,1.05);tooth(m,X@RY(TAU*i/8)@TR(0,11.95,2.86),.92,.9,.44)
        lancet(m,X@TR(0,6.6,Rr(6.6)),.70,2.8,lean=.038);lancet(m,X@RY(math.pi)@TR(0,6.6,Rr(6.6)),.70,2.8,lean=.038)
        N=16;H=5.6
        for q in range(7):
            t0,t1=q/7,min(1,(q+1)/7+.03);f=lambda t:2.62*(1-t)**1.2+.03;y=lambda t:11.8+H*t;off=(q%2)*.5
            m.loft([[X@V3(f(t0)*math.sin(TAU*(i+off)/N),y(t0)-(.12 if i%2 else 0),f(t0)*math.cos(TAU*(i+off)/N)) for i in range(N)],[X@V3((f(t0)+.02)*math.sin(TAU*(i+off)/N),y(t0)+.09,(f(t0)+.02)*math.cos(TAU*(i+off)/N)) for i in range(N)],[X@V3(f(t1)*math.sin(TAU*(i+off)/N),y(t1)+.05,f(t1)*math.cos(TAU*(i+off)/N)) for i in range(N)]],lambda co,n,t,q=q:C(0x34344a)*(lerp(.55,1.35,sstep(-.6,.95,n.y*.8+n.z*.3))*(1.12 if t%2 else .88)),caps=False,angle=26)
        ro(m,[(.14,0),(.18,.10),(.06,.26),(.04,1.3),(0,1.9)],(s*5,11.7+H,0),0x3a3a4c,8,irn(0x4a4a60))
    courses(m,7.4,8.6,11.4,2.3,3,seed=9,foot=0,jc=JB,per=1.6);bz(m,(7.2,.18,2.7),(0,11.5,0),q=1.1);[tooth(m,TR(-2.4+1.2*i,11.58,z),.74,1.5 if i%2 else 1.0,.44) for i in range(5) for z in(1.0,-1.0)]
    n=13
    for i in range(n):                                                          # a pointed arch
        a=math.pi*(i+.5)/n;x=-2.75*math.cos(a);y=5.4+3.1*math.sin(a)**.8;bz(m,(.78,.66,2.5 if i!=n//2 else 2.8),(x,y,0),RZ(math.pi/2-a),q=1.12)
    for i in range(9):x=-2.2+.55*i;h=2.2-.05*abs(i-4);m.box((.13,h,.13),irn(0x3e4050),bevel=.015,segs=1,M=TR(x,7.6+.55-(abs(x)/2.75)**2*1.6,.35));ro(m,[(.07,0),(.07,.02),(0,-.34)],(x,7.6+.55-(abs(x)/2.75)**2*1.6-h/2,.35),IR,4,irn(0x3e4050))
    for y in(7.5,8.2):m.box((4.6-(.0 if y>8 else .6),.12,.12),irn(0x3e4050),bevel=.015,segs=1,M=TR(0,y,.38))
    skull(m,TR(0,10.45,1.15)@RX(.12),1.35,horns=1.0);skull(m,TR(0,10.35,-1.15)@RY(math.pi)@RX(.12),1.1)
    for s in(-1,1):                                                             # chains from the towers to the jaw
        P=[V3(s*lerp(1.2,2.9,i/14),lerp(9.0,10.9,i/14)-1.1*math.sin(math.pi*i/14),1.45+.25*i/14) for i in range(15)]
        for i in range(14):q=(P[i]+P[i+1])/2;d=(P[i+1]-P[i]).normalized();M=TR(*q)@V3(0,1,0).rotation_difference(d).to_matrix().to_4x4()@RY(math.pi/2*(i%2));m.tube([M@V3(.075*math.sin(t),.135*math.cos(t),0) for t in [TAU*k/8 for k in range(9)]],.028,4,irn(0x4a4a60),angle=70,ao=.4)
    return m
def mk_keep():      # the great tower: 26 m to its crown, 40 to the point; its door to +z at 5.5, its middle 4 m back
    m=BM('mk_keep',1.6);X=TR(0,0,-4);R=lambda u:lerp(9.45,7.9,u);rcourses(m,(-1.6,24.4,R),13,seed=4,per=20,seg=30,jc=JB,X=X);Rr=lambda y:R((min(y,24.4)+1.6)/26);rcourses(m,(24.4,26.2,lambda u:lerp(8.3,9.3,u)),2,seed=6,per=24,seg=30,jc=JB,X=X);m.lathe([(7.80,23.3),(8.34,24.42),(7.2,24.42),(7.80,23.3)],30,zp(.50,.9),zone=0,caps=False,angle=40,M=X);m.lathe([(0,26.05),(9.2,26.10)],30,stn(0x34343e),caps=False,angle=30,M=X)
    for y,r in((9.0,.30),(17.4,.36)):m.lathe([(Rr(y)-.1,y-.25),(Rr(y)+r,y-.08),(Rr(y)+r,y+.12),(Rr(y)-.1,y+.25)],30,zp(.6,1.3),zone=0,caps=False,angle=30,M=X)
    for i in range(10):
        a=TAU*(i+.5)/10;M=X@RY(a);m.loft([[M@V3(sx*w,y,r) for sx,r in((-1,Rr(y)-.3),(1,Rr(y)-.3),(1,Rr(y)+d),(-1,Rr(y)+d))] for y,w,d in((-1.6,.66,1.9),(4.6,.62,1.7),(5.1,.52,1.25),(15.6,.44,.85),(16.2,.36,.52),(24.4,.32,.62),(26.2,.32,1.35))],zp(.55,1.2,.1,1.4),angle=24,zone=0);tooth(m,M@TR(0,26.1,9.1),.86,4.6,.86,1.05);tooth(m,M@TR(0,5.0,Rr(5)+1.45),.62,2.0,.62,1.05)
        b=TAU*i/10;Y=X@RY(b)
        for y,w,h in((10.4,1.05,4.4),(18.4,1.0,4.0)):0 if i==0 and y>18 else lancet(m,Y@TR(0,y,Rr(y)),w,h,1 if (i+int(y))%3 else 0,lean=.06)
        if i not in(0,1,9):lancet(m,Y@TR(0,3.4,Rr(3.4)),.85,3.2,i%2,lean=.06)
        for k in(-1,0,1):tooth(m,X@RY(b+k*.19)@TR(0,26.1,9.0),1.15,1.5,.62)
    skull(m,TR(0,23.6,Rr(23)-4+.55)@RX(.14),1.5,jaw=1,horns=1.15)
    N=20;H=13.2
    for q in range(13):
        t0,t1=q/13,min(1,(q+1)/13+.02);f=lambda t:8.55*(1-t)**1.24+.04;y=lambda t:25.7+H*t;off=(q%2)*.5
        m.loft([[X@V3(f(t0)*math.sin(TAU*(i+off)/N),y(t0)-(.16 if i%2 else 0),f(t0)*math.cos(TAU*(i+off)/N)) for i in range(N)],[X@V3((f(t0)+.03)*math.sin(TAU*(i+off)/N),y(t0)+.13,(f(t0)+.03)*math.cos(TAU*(i+off)/N)) for i in range(N)],[X@V3(f(t1)*math.sin(TAU*(i+off)/N),y(t1)+.06,f(t1)*math.cos(TAU*(i+off)/N)) for i in range(N)]],lambda co,n,t,q=q:C(0x34344a)*(lerp(.55,1.35,sstep(-.6,.95,n.y*.8+n.z*.3))*(1.12 if t%2 else .88)),caps=False,angle=26)
    ro(m,[(.26,0),(.34,.2),(.12,.5),(.09,2.6),(0,3.8)],(0,25.5+H,-4),0x3a3a4c,8,irn(0x4a4a60));m.tube([V3(.62*math.sin(a),25.5+H+1.9+.62*math.cos(a),-4) for a in [lerp(.5,TAU-.5,i/14) for i in range(15)]],.08,5,irn(0x4a4a60),angle=70)
    z=5.35                                                                       # the door: a porch, two leaves of iron, green light in their seams
    for i,(w,d) in enumerate(((6.0,1.5),(5.3,1.0),(4.7,.5))):bz(m,(w,.20,1.6),(0,.10+.20*i,z+d-.75),q=1.05)
    for s in(-1,1):
        bz(m,(.80,.5,.80),(s*2.15,.75,z+.12));cy(m,.32,.27,3.6,(s*2.15,1.0,z+.12),0x50505f,10,stn(0x62626f));bz(m,(.78,.32,.78),(s*2.15,4.72,z+.12));tooth(m,TR(s*2.15,4.85,z+.12),.62,1.9,.62,1.05)
        M=TR(s*.78,.6,z-.02);m.box((1.52,3.85,.16),irn(0x3a3c4a),bevel=.03,segs=1,M=M@TR(0,1.92,0));[m.box((1.40,.14,.07),irn(0x5a5c6e),bevel=.02,segs=1,M=M@TR(0,y,.10)) for y in(.5,1.6,2.7,3.5)];[stud(m,M@TR(x,y,.13)@RX(math.pi/2),.055,None,irn(0x6a6c80),6) for y in(.5,1.6,2.7,3.5) for x in(-.55,-.18,.18,.55)];seam(m,[(s*.78-.72,.75,z+.07),(s*.78-.72,4.3,z+.07)],.018)
        m.tube([V3(s*.30+.17*math.sin(t),2.35+.17*math.cos(t),z+.17) for t in [TAU*k/12 for k in range(13)]],.032,6,irn(0x8a8ca0),angle=70,ao=0)
        x=s*3.5;ro(m,[(.42,0),(.34,.12),(.16,.24),(.13,1.05),(.30,1.22),(.50,1.42),(.50,1.50),(.40,1.46),(0,1.38)],(x,0,z+.95),0x3a3a4c,10,irn(0x4a4a60));flame(m,(x,1.42,z+.95),3.4,3,5+s,(0x1fae7e,0x7affc8,0xe8fff4))
    seam(m,[(0,.65,z+.08),(0,4.4,z+.08)],.026)
    n=11
    for i in range(n):a=math.pi*(i+.5)/n;bz(m,(.62,.58,.95),(-1.72*math.cos(a),4.4+1.55*math.sin(a)**.85,z-.05),RZ(math.pi/2-a),q=1.15)
    raw(m,[V3(-1.6,4.4,z-.02),V3(1.6,4.4,z-.02),V3(1.1,5.4,z-.02),V3(0,5.9,z-.02),V3(-1.1,5.4,z-.02)],[(0,1,2),(0,2,3),(0,3,4)],flat3(0x101018));skull(m,TR(0,5.25,z+.18),.56,jaw=0);return m
# ---- Saltmarrow: the terraces, the trees in tubs, the quay ----
NVY,LIN,OCH=0x24405e,0xe9dfc4,0xd29a3c
def tubpine(n,seed,h,lean):      # a coast pine in a stone tub, 2.2 m across
    m=BM(n,.7);R=lambda k:[V3(k*math.sin(TAU*(i+.5)/8),0,k*math.cos(TAU*(i+.5)/8)) for i in range(8)];ring=lambda k,y:[q+V3(0,y,0) for q in R(k)]
    m.loft([ring(k,y) for k,y in((.86,0),(.90,.06),(1.03,.84),(1.03,.88))],stn(0xa9b0bc,.55,1.2,.14,2),angle=22);m.loft([ring(k,y) for k,y in((1.05,.84),(1.17,.88),(1.17,1.02),(1.08,1.07),(.94,1.07),(.92,.96))],stn(0xdfe2e6,.62,1.15,.10,2),caps=False,angle=22);m.loft([ring(k,y) for k,y in((.955,.40),(.975,.42),(.995,.56),(.985,.58))],wd(NVY,.6,1.3),caps=False,angle=30)
    m.lathe([(0,.99),(.93,.97)][::-1],10,stn(0x5a4030,.7,1.2,.3,4),angle=60)
    for i in range(7):a=i*.93+seed;tuftg(m,.62*math.sin(a),.62*math.cos(a),.24,i+seed,y=.98)
    top=V3(h*lean,h+.9,.0);PW.bole(m,[(0,.9,0),(h*lean*.10,.9+h*.33,.04),(h*lean*.52,.9+h*.70,-.05),tuple(top)],.27,.12,0x3c2e28,0x8a705a,n=10,k=4,roots=4,flare=.5,ridge=.07);B=[(top.x+.30,top.y+.25,0,1.18,.40)];rn=random.Random(seed)
    for i,(u,L,dz,up) in enumerate(((.55,-.85,.35,.34),(.66,1.05,-.45,.30),(.78,-.95,-.35,.26),(.90,1.30,.45,.22))):
        p=V3(h*lean*(.10+.9*u*u),.9+h*u,0);e=p+V3(L,up,dz);PW.bole(m,[tuple(p),tuple(p.lerp(e,.5)+V3(0,.10,0)),tuple(e)],.075,.03,0x3c2e28,0x8a705a,n=6,k=2,roots=0,flare=.3);B+=[(e.x,e.y+.12,e.z,.92-.05*i,.36)]
    PW.mass(m,B,0x1c4a44,0x64b684,cards=40,L=.30,W=.055,seed=seed,seg=12,rows=6,bump=.12);return m
def k_tubpine0():return tubpine('k_tubpine0',3,3.2,.10)
def k_tubpine1():return tubpine('k_tubpine1',7,3.9,-.13)
def k_bmast():      # a mast for the bunting, 6.7 m: painted, banded with brass, a stone at its foot
    m=BM('k_bmast',.5);m.loft([[V3(k*math.sin(TAU*(i+.5)/8),y,k*math.cos(TAU*(i+.5)/8)) for i in range(8)] for k,y in((.42,-.1),(.42,.10),(.36,.16),(.31,.82),(.35,.88),(.35,1.0),(.20,1.06))],stn(0xb8bec8,.55,1.2,.14,2),angle=22)
    m.lathe([(.145-.045*(y-1)/5.4,y) for y in(1.0,2.9,4.7,6.4)],14,lambda co,n,t:C(LIN if t//1000==1 else NVY)*lerp(.62,1.22,sstep(-.8,.9,n.y*.3+n.z*.5+n.x*.2)),caps=False,angle=60,ringtag=True)
    for y,r in((1.08,.18),(2.9,.155),(4.7,.135),(6.3,.125)):ro(m,[(r*.8,-.05),(r,-.035),(r,.035),(r*.8,.05)],(0,y,0),OCH,12,brs(OCH))
    ro(m,[(.09,0),(.16,.05),(.19,.16),(.15,.27),(.05,.33),(.03,.40),(0,.60)],(0,6.36,0),OCH,12,brs(OCH));m.tube([V3(.10,6.0,0),V3(.22,6.0,0)],.02,5,irn());m.tube([V3(0,2.0,.12),V3(0,2.0,.24),V3(0,2.12,.24)],.018,5,irn());[m.tube([V3(.05*math.sin(i*1.2),1.75+.03*i,.17+.03*math.cos(i*1.2)) for i in range(10)],.018,5,wd(0xd8bc84),angle=60)];return m
def k_hoist():      # the dock crane: a post, a braced arm out to +x, a load on its hook 4 m up
    m=BM('k_hoist',.8);m.lathe([(.62,-.2),(.62,.18),(.50,.26),(.44,.30)],12,stn(0xa9b0bc,.55,1.2,.14,2),caps=False,angle=24);m.lathe([(.40-.08*i/10,.2+8.3*i/10) for i in range(11)],12,wd(0x8a5e38),caps=True,angle=50)
    for y,r in((.55,.42),(1.0,.415),(5.35,.375),(7.0,.36),(8.25,.345)):ro(m,[(r*.9,-.09),(r+.03,-.07),(r+.03,.07),(r*.9,.09)],(0,y,0),IR,12,irn(NVY))
    bx(m,(8.0,.36,.36),(1.5,7.55,0),0x94643a,bev=.05);beam(m,(.22,4.7,0),(3.05,7.42,0),.28,0x7e5430);beam(m,(-.2,5.9,0),(-1.7,7.42,0),.24,0x7e5430)
    for x in(3.05,-1.7,5.2):bx(m,(.16,.46,.46),(x,7.55,0),IR,bev=.03,paint=irn(NVY))
    bx(m,(1.25,1.15,1.3),(-1.55,6.72,0),0x6a6e7a,bev=.08,paint=stn(0x8a909c,.55,1.2,.16,2));[bx(m,(.10,1.20,1.36),(-1.55+x,6.72,0),IR,bev=.02,paint=irn(NVY)) for x in(-.4,.4)]
    M=TR(4.82,7.18,0);m.lathe([(.10,-.09),(.26,-.07),(.20,0),(.26,.07),(.10,.09)],14,irn(0x5a5e6a),M=M@RX(math.pi/2),angle=40);[bx(m,(.34,.48,.05),(4.82,7.28,z),IR,bev=.03,paint=irn()) for z in(-.13,.13)]
    for z in(-.06,.06):tb(m,[(4.82+.2*(1 if z>0 else -1),7.15,z*.3),(4.82+.2*(1 if z>0 else -1),6.15,z*.3)],.026,0xd8bc84,5,1)
    ro(m,[(.10,0),(.16,.06),(.16,.20),(.10,.26)],(4.82,5.98,0),IR,10,irn());m.tube([V3(4.82,5.98,0),V3(4.82,5.86,0),V3(4.93,5.76,0),V3(4.95,5.66,0),V3(4.84,5.58,0),V3(4.73,5.64,0)],.034,6,irn(),angle=60)
    tb(m,[(.36,1.2,0),(.60,1.2,0)],.05,IR,6,1,irn());m.lathe([(.05,-.28),(.22,-.26),(.17,-.20),(.17,.20),(.22,.26),(.05,.28)],12,wd(0x8a5e38),M=TR(.72,1.2,0)@RX(math.pi/2),angle=40);m.tube([V3(.72+.19*math.cos(i*.7),1.2+.19*math.sin(i*.7),-.17+.0125*i) for i in range(28)],.024,4,wd(0xd8bc84),angle=60);m.tube([V3(.72,1.2,.28),V3(.72,1.2,.40),V3(.72,1.52,.40),V3(.72,1.52,.62)],.028,5,irn(),angle=50);tb(m,[(.72,1.40,0),(.62,4.2,0),(.55,7.2,0)],.022,0xd8bc84,4,1)
    c=(4.82,4.55,0);bx(m,(1.70,1.30,1.50),c,0xc08a4c,bev=.02)                       # the load: a crate in slings
    for z in(-.76,.76):
        [bx(m,(1.78,.16,.06),(c[0],c[1]+y,z),0x9a6a38,bev=.015) for y in(-.57,.57)];[bx(m,(.16,1.30,.06),(c[0]+x,c[1],z),0x9a6a38,bev=.015) for x in(-.80,.80)];beam(m,(c[0]-.72,c[1]-.5,z),(c[0]+.72,c[1]+.5,z),.13,0x9a6a38,.05)
    for x in(-.86,.86):[bx(m,(.06,.16,1.56),(c[0]+x,c[1]+y,0),0x9a6a38,bev=.015) for y in(-.57,.57)]
    for x in(-.62,.62):tb(m,[(c[0]+x,c[1]-.67,.80),(c[0]+x,c[1]+.67,.80),(4.84,5.62,0),(c[0]+x,c[1]+.67,-.80),(c[0]+x,c[1]-.67,-.80)],.026,0xe0c890,5,1)
    return m
def k_stub():       # the end of a terrace's stair: a stone pier 1.36 by 5.5, its top at 1 (stretched to the height of the stair)
    m=BM('k_stub',.7);courses(m,5.5,-.35,.90,1.30,3,seed=3,foot=.0,X=RY(math.pi/2),per=1.2,zone=0);[courses(m,1.28,-.35,.90,.06,3,seed=5,foot=0,X=TR(0,0,s*2.74)@(I4 if s>0 else RY(math.pi)),per=.9,both=0) for s in(-1,1)];Z=zp(.66,1.18,.08,2)
    m.box((1.52,.045,5.74),Z,bevel=.012,segs=1,M=TR(0,.915,0),zone=0);m.box((1.62,.075,5.84),Z,bevel=.02,segs=1,M=TR(0,.965,0),zone=0);return m
def k_pot():        # a clay pot 1 m across with a clipped bush and flowers in it
    m=BM('k_pot',.5);m.lathe([(.30,0),(.36,.03),(.47,.42),(.50,.46),(.56,.48),(.56,.60),(.50,.62),(.46,.56)],16,wd(0xc0683e,.6,1.2),caps=False,angle=40);m.lathe([(.505,.445),(.515,.45),(.52,.47)],16,flat3(0x8a4428),caps=False,angle=40);m.lathe([(0,.56),(.48,.55)][::-1],12,stn(0x4a3426),angle=60)
    for i in range(8):a=TAU*i/8;m.box((.09,.09,.02),wd(0xe0a878),bevel=0,M=RY(a)@TR(0,.27,.437)@RX(-.24)@RZ(math.pi/4))
    PW.mass(m,[(0,1.02,0,.50,.86),(.26,.82,.16,.30,.80),(-.24,.84,-.14,.32,.80),(-.12,.80,.28,.28,.80)],0x2a6a3a,0x8ccc60,cards=60,L=.13,W=.035,seed=5,seg=12,rows=7,bump=.10);rn=random.Random(4)
    for i in range(16):
        a=rn.uniform(0,TAU);e=rn.uniform(.1,1.15);d=V3(math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e));p=V3(0,1.02,0)+V3(d.x*.50,d.y*.43,d.z*.50);M=TR(*p)@V3(0,1,0).rotation_difference(d).to_matrix().to_4x4();c=(0xffe27a,0xff8aa0,0xffffff)[i%3];m.mesh([M@V3(0,.02,0)]+[M@V3((.075 if j%2==0 else .038)*math.sin(TAU*j/10),.035 if j%2==0 else .012,(.075 if j%2==0 else .038)*math.cos(TAU*j/10)) for j in range(10)],[(0,1+j,1+(j+1)%10) for j in range(10)],flat3(c),ao=.3,angle=80)
    return m
def k_quay():       # a length of the quay wall, 9.84 m, its walk at 0 and its foot 4.8 down in the harbour; the sea to +z
    m=BM('k_quay',1.0);W=9.84;courses(m,W,-4.8,-.30,2.0,6,seed=7,foot=.06,per=1.5);Z=zp(.66,1.18,.08,2)
    m.box((W,.16,2.24),Z,bevel=.04,segs=1,M=TR(0,-.24,.06),zone=0);m.box((W,.18,2.44),Z,bevel=.05,segs=1,M=TR(0,-.08,.08),zone=0)
    for x in(-W/2+.62,W/2-.62):m.box((.34,4.5,.34),wd(0x5e4630),bevel=.04,segs=1,M=TR(x,-2.35,1.16));[m.box((.42,.12,.40),irn(),bevel=.02,segs=1,M=TR(x,y,1.17)) for y in(-.7,-3.2)]
    for x in(-2.3,2.3):m.tube([V3(x+.20*math.sin(t),-1.28-.20+.20*math.cos(t),1.13+.03*math.cos(t)) for t in [TAU*k/14 for k in range(15)]],.035,6,irn(0x5a4a40),angle=70);m.box((.18,.20,.10),irn(0x4a4640),bevel=.02,segs=1,M=TR(x,-1.28,1.05))
    for s in(-1,1):tb(m,[(s*.24,.10,1.40),(s*.24,-4.6,1.22)],.035,IR,6,1,irn(0x5a4a40))      # a ladder
    for i in range(12):tb(m,[(-.24,-.35-.36*i,1.375-.0135*i),(.24,-.35-.36*i,1.375-.0135*i)],.022,IR,5,1,irn(0x5a4a40))
    rn=random.Random(6);V=[];F=[]                                              # weed along the tide line
    for i in range(54):x=rn.uniform(-W/2+.1,W/2-.1);y=-3.15+rn.uniform(-.25,.15);L=rn.uniform(.30,.75);o=len(V);V+=[V3(x-.07,y,1.03),V3(x+.07,y,1.03),V3(x+.05+rn.uniform(-.05,.05),y-L*.6,1.10),V3(x+rn.uniform(-.06,.06),y-L,1.06)];F+=[(o,o+3,o+2),(o,o+2,o+1)]
    raw(m,V,F,lambda co,n,t:lerp(C(0x24442c),C(0x5c8a3c),((t*7)%10)/10))
    for i in range(16):x=rn.uniform(-W/2+.3,W/2-.3);m.lathe([(.075,0),(.05,.05),(.025,.07),(0,.06)],6,flat3(0xc8c4b4),M=TR(x,-3.0+rn.uniform(-.6,.2),1.0+.02)@RX(math.pi/2),angle=40,ao=.3)
    return m
def zz_skull():m=BM('zz_skull',.6);skull(m,TR(0,1.7,0),1.0,horns=1.0);return m
