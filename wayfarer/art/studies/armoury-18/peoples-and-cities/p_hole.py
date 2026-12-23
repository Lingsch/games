# The ways down (Build 17.2): sixteen kinds of deep place in the open country of the Far Lands (en_), what stands in their rooms (pr_ prison,
# lb_ library, fg_ forge, ns_ nest, ic_ ice, tm_ temple, gd_ garden, ft_ robbers' fort, sd_ sand, cr_ crystal), and the great things in the last
# chamber (ht_). Zone 0 is the land's own stone, zone 1 its own ground. A way in is about 2.6 wide and faces +z; a wall piece has the wall at z 0.
# buildo.py bakes them; packhole.py writes art/props/holes.bin (en_) and art/props/deep2.bin (the rest).
from p_held import *
from p_held import _wd,_stn,_irn
from p_dun import skull,skull2,bone,gear,urn,gauge
from p_kit import flame,rocky,leafpaper,flat3,nail,turned,edged
from p_city import quad,patch
from p_far2 import trunk
import p_kit as PK2
_zp=PK2.zp
SZ=lambda a=.60,b=1.14,nz=.18,f=2.2:tag(_zp(a,b,nz,f),2)
RZK=lambda a=.54,b=1.14,nz=.20,f=1.8:tag(_zp(a,b,nz,f),8)
GZ=lambda a=.66,b=1.12,nz=.16,f=1.6:tag(_zp(a,b,nz,f),0)
BLACK=0x0a080c
def sb(m,s,p,R=None,bev=.035,k=None):      # a block of the land's own stone
    q=k or RND.uniform(.88,1.08);z=SZ();m.box(s,tag(lambda co,n,t:z(co,n,t)*q,2),bevel=bev,segs=1,M=TR(*p)@(R or I4),zone=0)
def rk(m,p,s,seed=1,k=.24,R=None,seg=11,rows=7):rocky(m,p,s,0,seed,seg,rows,2.2,k,1,paint=RZK(),R=R,zone=0)
def dark(m,pts,z=-.1):m.loft([[V3(x,y,z) for x,y in pts],[V3(x,y,z+.02) for x,y in pts]],flat3(BLACK),angle=20,ao=0)
def archp(w,h,n=10,y0=0):r=w/2;return [(-r,y0)]+[(r*math.sin(a),h-r+r*math.cos(a)) for a in [math.pi*(i/n-.5) for i in range(n+1)]]+[(r,y0)]      # the outline of an arched way
def archs(m,w,h,z,d,t=.34,n=9,k=1.0,y0=0):       # an arch of cut stones round a way
    r=w/2;c=h-r;nj=max(1,round((c-y0)/.62))
    for s in(-1,1):
        for i in range(nj):sb(m,(t*(1.12 if i%2 else 1),(c-y0)/nj-.012,d),(s*(r+t/2),y0+(c-y0)*(i+.5)/nj,z),k=k*RND.uniform(.9,1.06))
    for i in range(n):
        a0=math.pi*(i/n-.5)+.014;a1=math.pi*((i+1)/n-.5)-.014;q=k*RND.uniform(.9,1.08);T=t*(1.25 if i==n//2 else 1);zz=SZ();m.loft([[V3(R_*math.sin(a),c+R_*math.cos(a),Z) for R_,a in((r,a0),(r,a1),(r+T,a1),(r+T,a0))] for Z in(z-d/2,z+d/2+(.05 if i==n//2 else 0))],tag(lambda co,nn,t_,q=q:zz(co,nn,t_)*q,2),zone=0,angle=30,bevel=.018,segs=1)
def bars(m,w,h,n,z,y0=0,c=0x4a4a56,r=.032,R=None,arch=0,x=0):
    M=TR(x,y0,z)@(R or I4)
    for i in range(n):q=-w/2+w*(i+.5)/n;H=h-(w/2-math.sqrt(max(0,(w/2)**2-q*q)) if arch else 0);tb(m,[tuple(M@V3(q,0,0)),tuple(M@V3(q,H,0))],r,c,6,1,irn(c))
    for y in(.22*h,.62*h):tb(m,[tuple(M@V3(-w/2,y,0)),tuple(M@V3(w/2,y,0))],r*1.15,c,6,1,irn(c))
def mound(m,rx,ry,rz,cz,seed=1,cx=0):m.lathe([(0,0),(1,0),(.98,.20),(.88,.50),(.68,.77),(.38,.94),(0,1)],30,GZ(),deform=lambda v,a:V3(cx+v.x*rx*(1+.05*math.sin(a*3+seed)+.03*math.sin(a*7+seed)),v.y*ry*(1+.07*noise(V3(v.x*3+seed,0,v.z*3),1)),cz+v.z*rz*(1+.04*math.sin(a*4+seed))),angle=60,zone=1)
def heap(m,p,sx,sy,sz,c0=0x5a4630,c1=0x8f7450,seed=1):m.lathe([(0,0),(1,0),(.93,.42),(.62,.84),(0,1)],18,tag(lambda co,n,t:lerp(C(c0),C(c1),sstep(-.2,.9,n.y))*(1+.14*noise(co,7)),8),M=TR(*p),deform=lambda v,a:V3(v.x*sx*(1+.06*math.sin(a*5+seed)),v.y*sy*(1+.16*noise(V3(v.x*4+seed,0,v.z*4),1)),v.z*sz*(1+.05*math.sin(a*3+seed))),angle=60)
def weeds(m,L,s=.42,seed=4):      # grass at the foot of things, in the ground's own colour
    rn=random.Random(seed)
    for x,y,z in L:
        for i in range(6):a=rn.random()*TAU;h=s*rn.uniform(.6,1.2);w=.035;q=V3(math.sin(a),0,math.cos(a));p=V3(x,y,z)+q*.05;m.mesh([p-V3(q.z,0,-q.x)*w,p+V3(q.z,0,-q.x)*w,p+q*h*.45+V3(0,h,0)],[(0,1,2),(2,1,0)],GZ(.7,1.1,.1),zone=1,ao=0)
def carve(m,P,r=.030,c=0x2a2622,z=None):tb(m,P,r,c,5,3,flat3(c))
def spiral(m,p,R0,turns=2.2,r=.028,n=26):carve(m,[(p[0]+R0*(i/n)*math.sin(TAU*turns*i/n),p[1]+R0*(i/n)*math.cos(TAU*turns*i/n),p[2]) for i in range(2,n+1)],r)
def candle(m,p,h=.2,r=.035,f=1):ro(m,[(0,0),(r*1.25,0),(r,.03),(r*.96,h),(0,h)],p,CRM,8,flat3(0xf0e4c4));f and flame(m,(p[0],p[1]+h,p[2]),.24,1,int(h*99))
CRM=0xf0e6cc
# ================================================================ sixteen ways in =============================================
def en_barrow():        # a grave the size of a hill, with a stone passage into it
    m=M_('en_barrow');mound(m,5.8,3.5,4.6,-5.75,2)
    for s in(-1,1):
        sb(m,(.50,2.7,.62),(s*1.62,1.22,.10),RZ(s*.03)@RY(s*.10));sb(m,(.46,2.5,.90),(s*1.55,1.12,-.72),RZ(s*.02))
        for i in range(8):a=.42+.21*i;h=(1.25,.95,1.05,.8,.9,.7,.8,.6)[i];sb(m,(.82,h,.42),(s*5.65*math.sin(a),h*.40,-5.70+4.55*math.cos(a)),RY(s*a)@RZ(RND.uniform(-.07,.07)))
        sb(m,(.72,3.1 if s<0 else 2.5,.44),(s*3.2,1.35 if s<0 else 1.1,2.3),RY(-s*.35)@RZ(s*.06),bev=.07)
    sb(m,(4.3,.66,1.0),(0,2.86,.0),RZ(.012),bev=.06);sb(m,(3.7,.52,1.1),(.05,2.80,-.95),bev=.05);dark(m,[(-1.36,0),(1.36,0),(1.36,2.55),(-1.36,2.55)],-1.05);sb(m,(2.7,.12,1.7),(0,.0,.25),k=.92);[spiral(m,(x,2.88,.515),.24) for x in(-1.2,0,1.2)]
    spiral(m,(-3.12,1.7,2.55),.26,2);ro(m,[(0,0),(.12,0),(.21,.10),(.19,.11),(.10,.03),(0,.03)],(.85,.06,.85),0x8a5a3a,12);skull(m,(-.85,.05,.8),1.4,RY(.4));[candle(m,(x,.06,z),h) for x,z,h in((-1.10,.95,.22),(-1.02,1.10,.14),(1.12,.72,.18))];weeds(m,[(-2.2,0,.9),(2.3,0,.7),(-3.5,0,2.0),(3.6,0,2.0),(-4.6,0,.4),(4.7,0,.2),(1.2,3.1,-3.1),(-1.5,3.0,-3.3),(0,3.4,-4.3)],.5);return m
def en_mine():          # an old working: timber, rails, and what was thrown out
    m=M_('en_mine');rk(m,(-3.1,-.2,-1.5),(1.9,2.3,1.6),3);rk(m,(3.2,-.2,-1.4),(1.8,2.0,1.6),5);rk(m,(0,2.1,-1.9),(3.3,1.25,1.7),8,.2);rk(m,(0,-.4,-4.0),(4.2,3.2,2.3),11);rk(m,(-4.6,-.2,.3),(.9,.8,.8),2);dark(m,[(-1.3,0),(1.3,0),(1.3,2.7),(-1.3,2.7)],-1.25);T=0x6a4a2c
    for z,k in((.12,1),(-.9,.92)):
        for s in(-1,1):post(m,s*1.42,z,-.1,2.85,.17*k,hx(T,k),9,-s*.10)
        box_(m,(3.7*k,.34,.36),(0,2.92,z),hx(T,k*1.1),bev=.05)
    [box_(m,(.30,.07,1.1),(-1.25+.42*i,3.13,-.4),vr(0x7a5a38,.14),RY(RND.uniform(-.05,.05))) for i in range(7)];[bar3(m,(s*1.32,2.2,.1),(s*.72,2.82,.1),.075,T,7) for s in(-1,1)]
    for i in range(8):box_(m,(1.55,.10,.24),(0,.03,-1.0+.68*i),vr(0x5a4028,.15),RY(RND.uniform(-.06,.06)))
    for s in(-1,1):tb(m,[(s*.48,.11,-1.2),(s*.48,.11,1.5),(s*.50,.10,4.2)],.042,IR,6,3,irn(0x6a5a52))
    M=TR(2.75,.62,2.5)@RZ(-1.18)@RY(.4);m.loft([[M@V3(x*w,y,z*w*1.25) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w in((-.10,.42),(.62,.60))],TM(0x5a4230),angle=30);m.loft([[M@V3(x*w,y,z*w*1.25) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w in((.625,.61),(.70,.62))],irn(0x5a5058),angle=30);[ro(m,[(0,-.05),(.20,-.05),(.22,0),(.20,.05),(0,.05)],tuple(M@V3(x*.46,-.12,z*.38)),IR,12,irn(0x4a4450),(M.to_3x3().to_4x4())@RZ(math.pi/2)) for x in(-1,1) for z in(-1,1)]
    for i in range(12):a=i*2.4;r=.34*math.sqrt(i);rocky(m,(2.2+.5*r*math.cos(a)-1.0,0,3.1+.8*r*math.sin(a)*.6),(.16+.05*(i%3),.13,.15),0x6a6068,i,7,5)
    heap(m,(-3.5,0,2.6),1.6,.95,1.3,0x4a4038,0x8a7a66,3);lantern(m,(-1.40,2.10,.42),.36);tb(m,[(-1.4,2.85,.30),(-1.4,2.6,.44)],.018,IR,5,1,irn());box_(m,(1.5,.62,.07),(0,3.45,.22),0xb08a5a,RZ(-.05));[tb(m,[(s*.42,3.26,.27),(-s*.42,3.64,.27)],.030,0x4a3020,6,1,TM(0x4a3020)) for s in(-1,1)];[tb(m,[(s*.62,3.50,.28),(s*.44,3.66,.285),(s*.20,3.68,.28)],.034,IR,6,4,irn()) for s in(-1,1)];return m
def en_prison():        # the stump of a tower, and a grating
    m=M_('en_prison');rn=random.Random(5);R0=3.4;n=22
    for j in range(8):
        for i in range(n):
            a=TAU*(i+(j%2)*.5)/n
            if j>=5+1.6*math.sin(a*1.5+1)+rn.uniform(-.5,.9) or(abs((a+math.pi)%TAU-math.pi)<.46 and j<6):continue
            sb(m,(.98,.50,.55),(R0*math.sin(a),.26+.51*j,-3.5+R0*math.cos(a)),RY(a)@RZ(rn.uniform(-.012,.012)),bev=.03)
    m.lathe([(R0-.25,0),(R0-.25,3.0)],n,flat3(0x2a2628),M=TR(0,0,-3.5),caps=False,ao=0);archs(m,2.3,3.0,-.12,.9,.42);dark(m,archp(2.3,3.0),-.42);bars(m,2.2,1.25,7,-.05,1.62,arch=1);[ro(m,[(.036,0),(0,-.16)],(-1.1+2.2*(i+.5)/7,1.64,-.05),IR,5,irn(0x4a4a56)) for i in range(7)]
    for a in(-1.1,1.15):p=(R0+.32)*math.sin(a),2.2,-3.5+(R0+.32)*math.cos(a);m.box((.16,.92,.06),flat3(BLACK),bevel=0,M=TR(*p)@RY(a),ao=0)
    post(m,3.7,1.6,-.2,4.1,.13,0x4a3626);bar3(m,(3.8,3.95,1.6),(2.4,3.95,1.6),.09,0x4a3626);bar3(m,(3.7,3.1,1.6),(3.0,3.92,1.6),.06,0x4a3626);tb(m,[(2.55,3.9,1.6),(2.55,3.35,1.6)],.022,IR,5,1,irn());c=(2.55,2.05,1.6)
    [m.tube([V3(c[0]+r*math.sin(a),c[1]+y,c[2]+r*math.cos(a)) for a in [TAU*i/14 for i in range(15)]],.026,5,irn(0x4a4450),angle=60) for y,r in((.0,.26),(.5,.34),(1.0,.28))];[tb(m,[(c[0]+.10*math.sin(a),c[1]-.12,c[2]+.10*math.cos(a)),(c[0]+.34*math.sin(a),c[1]+.5,c[2]+.34*math.cos(a)),(c[0]+.28*math.sin(a),c[1]+1.0,c[2]+.28*math.cos(a)),(c[0],c[1]+1.32,c[2])],.020,IR,5,3,irn(0x4a4450)) for a in [TAU*i/7 for i in range(7)]];skull(m,(2.55,2.55,1.62),1.5,RY(-.5));bone(m,(2.40,2.05,1.55),(2.52,2.5,1.62),.028);bone(m,(2.70,2.05,1.66),(2.58,2.5,1.60),.028)
    sb(m,(3.2,.16,1.3),(0,.02,.75),k=.94);[sb(m,(.7,.42,.5),(x,.16,z),RY(a)@RZ(.2)) for x,z,a in((-3.2,1.1,.5),(-2.5,1.7,1.1),(-4.1,.4,.2))];weeds(m,[(-3.4,0,.7),(3.2,0,.2),(-1.9,0,1.3),(2.0,0,1.2),(4.0,0,2.0)]);return m
def fcol(m,x,z,y0,h,r,k=1,brk=0):      # a fluted column
    zz=SZ(.62,1.14,.10);sb(m,(r*2.9,.22,r*2.9),(x,y0+.11,z),k=k);m.lathe([(r*1.30,.22),(r*1.34,.30),(r*1.12,.40),(r*1.04,.46),(r*.92,h*.75),(r*.86,h-.42)]+([(0,h-.30)] if brk else [(r*.92,h-.36),(r*1.22,h-.22)]),20,tag(lambda co,n,t:zz(co,n,t)*(k-.10*(math.sin(math.atan2(co.x-x,co.z-z)*10)>.2)),2),M=TR(x,y0,z),zone=0,angle=30)
    if not brk:sb(m,(r*2.9,.22,r*2.9),(x,y0+h-.11,z),k=k*1.05)
def en_temple():        # half a temple
    m=M_('en_temple');[sb(m,(7.0-.7*i,.26,4.6-.5*i),(0,.13+.26*i-.02,-2.0-.05*i),k=1.0-.03*i,bev=.03) for i in range(3)];y=.76;[fcol(m,x,-.2,y,3.7,.36) for x in(-2.4,2.4)];fcol(m,-1.0,-3.3,y,3.7,.3) if 0 else None;fcol(m,2.55,-3.0,y,3.7,.34);fcol(m,-2.55,-3.0,y,2.1,.34,.95,1)
    sb(m,(5.9,.52,.86),(0,y+3.96,-.2),k=1.0,bev=.04);sb(m,(6.3,.20,1.1),(0,y+4.32,-.2),k=1.08);zz=SZ();m.loft([[V3(x,yy,z) for x,yy in((-3.1,y+4.42),(3.1,y+4.42),(1.7,y+5.05),(.75,y+5.42),(.35,y+5.20),(-.3,y+5.35),(-1.2,y+5.12))] for z in(-.62,.10)],zz,zone=0,angle=25,bevel=.03,segs=1);ro(m,[(0,-.05),(.40,-.05),(.44,.02),(.32,.06),(0,.03)],(.05,y+4.86,.10),0,18,zz,RX(math.pi/2),0)
    sb(m,(1.55,3.7,.5),(-2.0,y+1.85,-2.3),k=.9);sb(m,(1.55,3.7,.5),(2.0,y+1.85,-2.3),k=.92);sb(m,(2.7,.7,.5),(0,y+3.35,-2.3),k=.94);[sb(m,(.30,3.0,.66),(s*1.20,y+1.5,-2.26),k=1.1) for s in(-1,1)];sb(m,(2.9,.32,.70),(0,y+3.05,-2.24),k=1.1);dark(m,[(-1.06,y),(1.06,y),(1.06,y+2.9),(-1.06,y+2.9)],-2.12);box_(m,(2.2,.05,2.0),(0,y+.02,-1.1),0x7a2a30,paint=CL(0x7a2a30))
    for s in(-1,1):p=(s*1.75,y,.25);ro(m,[(0,0),(.26,0),(.28,.05),(.11,.14),(.09,.70),(.14,.78),(.36,.96),(.40,1.08),(.34,1.08),(.28,.98),(0,.95)],p,0,14,SZ(),zone=0);flame(m,(p[0],p[1]+1.0,p[2]),1.5,4,3+s)
    zz2=SZ(.62,1.14,.10);M=TR(-3.9,.38,1.9)@RY(.5)@RZ(math.pi/2);m.lathe([(0,-1.2),(.36,-1.2),(.38,1.2),(0,1.2)],20,zz2,M=M,zone=0,angle=30);sb(m,(1.0,.34,1.0),(-2.3,.12,2.6),RY(.9)@RZ(.22));[sb(m,(.5,.3,.4),(x,.1,z),RY(a)) for x,z,a in((3.6,1.6,.3),(4.1,.9,1.2),(-4.9,.6,.8))];weeds(m,[(-3.6,0,1.2),(3.4,0,1.1),(-4.6,0,2.6),(4.0,0,1.7),(-1.9,.74,-3.4)]);return m
def en_cistern():       # a drain that a cart would go through
    m=M_('en_cistern');rn=random.Random(8)
    for j in range(8):
        n=8;off=.5*(j%2)
        for i in range(n+1):
            x=-3.55+7.1*(i+off-.25)/n
            if abs(x)<1.95 and .47*j<3.35 or abs(x)>3.6:continue
            sb(m,(.86,.45,.6),(x,.22+.47*j,-.55),bev=.028)
    sb(m,(7.7,.24,.95),(0,3.90,-.5),k=1.1);[sb(m,(.62,.30,.62),(s*3.4,4.15,-.5),k=1.05) for s in(-1,1)];archs(m,2.9,3.2,-.36,.95,.46,11,1.06);dark(m,archp(2.9,3.2),-.62);rk(m,(0,-.4,-3.0),(4.3,3.6,2.4),4,.18)
    for s in(-1,1):[sb(m,(.55,2.6-.62*i,.95),(s*(3.72+.10*i),1.2-.31*i,.25+.95*i),RY(s*.10),k=.95) for i in range(4)];[sb(m,(.34,.22,.9),(s*1.62,.08,.3+.92*i),k=1.02) for i in range(5)]
    m.box((2.9,.04,5.2),lambda co,n,t:lerp(C(0x1f4a4a),C(0x5a9a8a),sstep(-.2,.6,noise(V3(co.x*1.2,0,co.z*.7),2)))*(1.0 if n.y>.5 else .6),bevel=0,M=TR(0,.07,2.0),ao=.2);M=TR(-1.45,0,.12)@RY(-1.15);[tb(m,[tuple(M@V3(.12+.36*i,.1,0)),tuple(M@V3(.12+.36*i,1.75+1.35*math.sin(math.pi*min(1,(.12+.36*i)/2.8)),0))],.040,0x5a4a44,6,1,irn(0x5a4a44)) for i in range(8)];[tb(m,[tuple(M@V3(.05,y,0)),tuple(M@V3(2.72,y,0))],.045,0x5a4a44,6,1,irn(0x5a4a44)) for y in(.5,1.5)]
    for i in range(16):x=rn.uniform(-3.3,3.3);L=rn.uniform(.4,1.3);y=3.8;tb(m,[(x,y,.02),(x+.05,y-L*.5,.05),(x-.03,y-L,.03)],lambda q:.045*(1-.7*q),0x4a6a38,4,3,PT((0x3f5f34,0x5a7a3c)[i%2]))
    gauge(m,(2.45,2.25,-.18),.24,.6);weeds(m,[(-2.0,0,1.6),(2.0,0,2.2),(-2.1,0,3.4),(2.2,0,3.9),(-4.4,0,1.0),(4.4,0,1.0)],.5);return m
def en_cave():          # a mouth in the rock, and what was carried up to it
    m=M_('en_cave');rk(m,(-2.55,-.3,-.7),(1.5,2.6,1.6),3);rk(m,(2.65,-.3,-.8),(1.6,2.3,1.6),7);rk(m,(-.2,2.35,-1.1),(2.9,1.15,1.7),12,.2);rk(m,(0,-.4,-3.6),(4.4,3.8,2.5),21);rk(m,(-4.4,-.2,-.2),(1.2,1.1,1.1),9);rk(m,(4.3,-.2,.2),(1.1,.9,1.0),14);rk(m,(1.3,3.6,-2.0),(1.7,1.0,1.4),17);dark(m,[(-1.45,0),(1.4,0),(1.52,1.1),(1.22,2.2),(.5,2.75),(-.5,2.80),(-1.25,2.3),(-1.55,1.2)],-1.0)
    for i,(x,L) in enumerate(((-.95,.55),(-.5,.8),(-.1,.42),(.35,.7),(.8,.5),(1.1,.32))):ro(m,[(.13,0),(.08,-L*.4),(0,-L)],(x,2.72-.10*abs(x),-.55),0,7,RZK(),zone=0)
    rn=random.Random(4)
    for i in range(9):x=-1.7+.42*i;L=rn.uniform(.5,1.5);tb(m,[(x,3.0,.15),(x+rn.uniform(-.1,.1),3.0-L*.5,.45),(x+rn.uniform(-.2,.2),3.0-L,.38)],lambda q:.040*(1-.7*q),0x5a4028,5,3,TM(0x6a4c30))
    for i in range(4):tb(m,[(-2.55+.22*i,2.0-.05*i,.80+.02*i),(-2.45+.22*i,1.3,.98),(-2.30+.22*i,.75,.96)],.035,0x1c1614,4,3,flat3(0x241c1a))
    for i in range(5):tb(m,[(1.5+.30*i,.02,1.5),(1.35+.30*i,.75-.05*i,1.75),(1.7+.30*i,.95-.10*i,2.35)],lambda q:.055*(1-.6*q),0xe4d8ba,6,4,tag(lambda co,n,t:C(0xe4d8ba)*lerp(.62,1.08,sstep(-.7,.9,n.y)),0))
    bone(m,(1.2,.12,1.45),(3.1,.10,1.55),.07);skull(m,(-1.3,.0,1.35),1.7,RY(.5));bone(m,(-1.9,.06,1.6),(-1.2,.06,1.9),.03);bone(m,(-.9,.05,1.75),(-.4,.05,1.35),.028);weeds(m,[(-3.2,0,.9),(3.3,0,.9),(-4.7,0,1.0),(.8,4.4,-1.8)]);return m
RUNEP=lambda c=0x7af0e0:(lambda co,n,t:C(c))
def en_vault():         # a round door of metal in the living rock
    m=M_('en_vault');rk(m,(0,-.4,-3.4),(4.6,4.0,2.4),6,.16);rk(m,(-4.2,-.3,-1.0),(1.3,1.7,1.4),3);rk(m,(4.3,-.3,-1.0),(1.3,1.5,1.4),8)
    for s in(-1,1):[sb(m,(1.25,1.0,1.1),(s*2.75,.50+1.02*i,-.55),k=(.94,1.02,.96,1.04)[i],bev=.05) for i in range(4)]
    sb(m,(7.0,.72,1.25),(0,4.42,-.55),k=1.06,bev=.06);sb(m,(4.4,.75,.7),(0,3.72,-.72),k=.92);sb(m,(4.4,.34,.7),(0,.16,-.72),k=.92);[sb(m,(.52,.52,.7),(s*1.92,y,-.72),RZ(math.pi/4),k=.9) for s in(-1,1) for y in(.70,3.10)]
    dark(m,[(1.62*math.sin(a),1.92+1.62*math.cos(a)) for a in [TAU*i/26 for i in range(26)]],-.50);m.tube([V3(1.70*math.sin(a),1.92+1.70*math.cos(a),-.36) for a in [TAU*i/30 for i in range(31)]],.17,8,irn(0x7a7a86),angle=60)
    for i in range(16):a=TAU*i/16;lit3(m,m.box((.14,.20,.02),RUNEP(),bevel=0,M=TR(2.18*math.sin(a),1.92+2.18*math.cos(a),-.345 if abs(2.18*math.sin(a))<2.1 else -.34)@RZ(-a),ao=0),253)
    H=TR(-1.85,1.92,-.12)@RY(-1.22);D=lambda x,y,z:tuple(H@V3(x+1.72,y,z));m.lathe([(0,-.18),(1.58,-.18),(1.66,-.10),(1.66,.10),(1.52,.18),(1.28,.18),(1.22,.10),(.62,.10),(.56,.20),(0,.20)],30,irn(0x6a7078,1.3),M=H@TR(1.72,0,0)@RX(math.pi/2),angle=30)
    for i in range(8):a=TAU*i/8+.2;ro(m,[(0,0),(.10,0),(.10,.07),(.05,.11),(0,.11)],(0,0,0),BR,8,brs(),H@TR(1.72+1.40*math.sin(a),1.40*math.cos(a),.16)@RX(math.pi/2))
    m.tube([V3(*D(.42*math.sin(a),.42*math.cos(a),.34)) for a in [TAU*i/16 for i in range(17)]],.045,7,brs(),angle=60);[tb(m,[D(0,0,.30),D(.42*math.sin(a),.42*math.cos(a),.34)],.036,BR,6,1,brs()) for a in [TAU*i/5 for i in range(5)]];[ro(m,[(0,-.30),(.15,-.30),(.17,0),(.15,.30),(0,.30)],(-2.05,y,-.05),IR,10,irn(0x4a4e58)) for y in(1.0,2.85)]
    [sb(m,(3.4-.3*i,.16,.55),(0,.06+.10*(2-i)-.06,1.15-.5*(2-i)),k=1-.04*i) for i in range(3)];gear(m,(3.15,1.7,.05),.62,12,.13,0x9a7a3a);gear(m,(3.62,2.55,.05),.36,8,.12,0x6a7078,.3);weeds(m,[(-3.6,0,.5),(3.8,0,.6),(-4.8,0,.3)]);return m
def robed(m,p,H=2.6,R=None,book=1,k=1.0):       # a figure in stone, hooded, its face worn away
    M=TR(*p)@(R or I4)@Matrix.Scale(H/2.6,4);zz=SZ(.58,1.14,.12);P=tag(lambda co,n,t:zz(co,n,t)*k,2);m.lathe([(0,0),(.56,0),(.54,.10),(.44,.60),(.36,1.20),(.40,1.62),(.36,1.92),(.20,2.10),(.0,2.12)],18,P,M=M,zone=0,deform=lambda v,a:V3(v.x*(1+.09*math.sin(a*9)*max(0,1-v.y/1.7)),v.y,v.z*.78*(1+.09*math.sin(a*9)*max(0,1-v.y/1.7))),angle=50)
    m.lathe([(0,-.05),(.22,.02),(.27,.20),(.24,.40),(.12,.54),(0,.58)],14,P,M=M@TR(0,2.0,.02),zone=0,deform=lambda v,a:V3(v.x*.92,v.y,v.z*1.05),angle=60);m.lathe([(0,0),(.15,.004),(.17,-.03)],12,flat3(0x1a1618),M=M@TR(0,2.22,.24)@RX(math.pi/2)@Matrix.Diagonal((.85,1,1.2,1)),angle=60,ao=0)
    for s in(-1,1):m.tube([M@V3(*q) for q in spline([V3(s*.36,1.82,0),V3(s*.48,1.42,.12),V3(s*.24,1.24,.42)],4)],lambda u:.15-.04*u,8,P,zone=0,angle=60)
    if book:
        for s in(-1,1):m.box((.34,.05,.44),P,bevel=.012,segs=1,M=M@TR(s*.17,1.36,.50)@RX(-.55)@RZ(s*.16),zone=0);m.box((.29,.03,.38),tag(lambda co,n,t:zz(co,n,t)*1.12*k,2),bevel=0,M=M@TR(s*.165,1.40,.50)@RX(-.55)@RZ(s*.16),zone=0)
def bookrow(m,x0,x1,y,z,hh=.30,dp=.2,seed=1,lean=.12,M=I4,cols=(0x7a2a2a,0x2f4a6a,0x4a5a2a,0x8a6a2a,0x5a3a6a,0x3a3a44,0x9a6a3a),gap=.06):
    rn=random.Random(seed);x=x0
    while x<x1-.04:
        w=rn.uniform(.045,.10);h=hh*rn.uniform(.72,1.0);c=cols[rn.randrange(len(cols))]
        if rn.random()<gap:x+=w*2;continue
        q=rn.random()<lean;m.box((w-.006,h,dp*rn.uniform(.85,1)),CL(c),bevel=0,M=M@TR(x+w/2,y+h/2,z)@(RZ(rn.uniform(-.16,.16)) if q else I4),ao=.35)
        if w>.06:m.box((w+.001,.014,dp*.5),flat3(0xd8b04a),bevel=0,M=M@TR(x+w/2,y+h*.74,z+dp*.27)@I4,ao=0)
        x+=w+(.03 if q else .002)
def en_library():       # a small round house, with the ones who wrote things down standing on either side
    m=M_('en_library');[sb(m,(6.8-.8*i,.22,4.6-.5*i),(0,.11+.22*i-.03,-2.1),k=1-.03*i) for i in range(2)];y=.40;zz=SZ();m.lathe([(2.35,0),(2.35,3.5),(2.62,3.62),(2.62,3.86),(2.30,3.95)],10,zz,M=TR(0,y,-2.55)@RY(math.pi/10),zone=0,angle=25);m.lathe([(2.42,3.95),(2.36,4.4),(2.05,5.05),(1.45,5.60),(.70,5.90),(.30,5.98),(.30,6.2),(0,6.2)],20,tag(lambda co,n,t:lerp(C(0x3f7a6a),C(0x9ad0b4),sstep(-.3,.9,n.y))*(1+.12*noise(co,3)),6),M=TR(0,y,-2.55),angle=40);finial(m,(0,y+6.2,-2.55),.55)
    archs(m,2.1,3.05,-.02,.5,.34,9,1.08,y);dark(m,archp(2.1,3.05,10,y),-.08);W=0x6a4426
    for s in(-1,1):
        M=TR(s*1.05,y,.10)@RY(-s*1.0 if s>0 else .25);X=lambda q:s*-q;[m.box((.24,1.92,.09),TM(vr(W,.10)),bevel=.01,segs=1,M=M@TR(-s*(.13+.25*i),.98,0)) for i in range(4)];[m.box((.98,.10,.03),irn(),bevel=0,M=M@TR(-s*.5,yy,.06)) for yy in(.35,1.6)];robed(m,(s*2.45,y,.05),2.75,RY(-s*.12));sb(m,(1.3,.5,1.1),(s*2.45,.18,.05),k=.96)
    m.lathe([(0,0),(.58,0)],20,lambda co,n,t:lerp(C(0x2a3a6a),C(0xffd98a),sstep(-.2,.5,noise(V3(co.x*3,co.y*3,0),1))),M=TR(0,y+3.34,-.16)@RX(math.pi/2),caps=False,ao=0);orient(m.parts[-1][0],V3(0,0,1));lit3(m,m.parts[-1][0],254)
    bookrow(m,-1.7,1.7,y+3.95,-.18,.42,.34,6,.1,I4,(0xb8b0a0,0xa8a090,0xc8c0b0),.02);rn=random.Random(3);[leafpaper(m,.24,.32,TR(rn.uniform(-2.0,2.0),.025 if 1 else 0,rn.uniform(1.0,3.0))@RY(rn.random()*6)@RX(.06),4) for i in range(9)];weeds(m,[(-3.3,0,.6),(3.4,0,.6),(-3.9,0,-1.6)]);return m
def slag(m,p,s,seed=1):rocky(m,p,s,0x3a3034,seed,9,6,2.4,.26,1,paint=RK(0x4a4044))
def en_forge():         # a hearth you walk into
    m=M_('en_forge');z=RK(0x5a4c4a,.5,1.1);m.loft([[V3(x*w,y,zz) for x,zz in((-1,-4.6),(1,-4.6),(1,f),(-1,f))] for y,w,f in((0,3.5,.0),(1.2,3.3,-.08),(3.3,2.55,-.55),(4.3,1.7,-1.2))],z,angle=25,bevel=.06,segs=1)
    for j in range(7):[sb(m,(.72,.40,.34),(s*(3.05-.11*j),.22+.44*j,.06-.07*j),RZ(s*-.10),k=.62+.05*(j%2)) for s in(-1,1)]
    archs(m,2.5,2.75,.12,.9,.42,9,.66);dark(m,archp(2.5,2.75),.10);o=m.loft([[V3(x,yy,.13) for x,yy in archp(2.3,1.5)],[V3(x,yy,.15) for x,yy in archp(2.3,1.5)]],lambda co,n,t:lerp(C(0xffd060),C(0x8a1a08),sstep(.1,1.4,co.y+.25*noise(co,3))),angle=20,ao=0);lit3(m,o,253)
    [tb(m,[(-1.1+.36*i,1.5,.22),(-1.1+.36*i,2.72-.45*abs(-1.1+.36*i)**1.6,.22)],.045,IR,6,1,irn(0x3a3438)) for i in range(7)];tb(m,[(-1.25,1.55,.22),(1.25,1.55,.22)],.05,IR,6,1,irn(0x3a3438))
    m.loft([[V3(x*w,y,-2.9+zz*w) for x,zz in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w in((3.6,1.05),(6.4,.72),(7.9,.62),(8.0,.78),(8.35,.78))],z,angle=25,bevel=.05,segs=1);lit3(m,m.box((1.1,.06,1.1),flat3(0xff8a30),bevel=0,M=TR(0,8.36,-2.9),ao=0),253)
    [slag(m,p,s,i) for i,(p,s) in enumerate((((-3.6,-.1,1.3),(1.1,.75,.9)),((3.7,-.1,1.0),(1.0,.6,.8)),((-2.5,-.05,2.2),(.5,.35,.5)),((2.7,-.05,2.0),(.45,.3,.4))))];[lit3(m,tb(m,q,.030,0xff8a30,5,3,flat3(0xffa040)) or m.parts[-1][0],253) for q in(((-4.2,.35,1.9),(-3.6,.66,2.05),(-3.1,.4,2.1)),((3.2,.35,1.6),(3.7,.52,1.72),(4.3,.3,1.6)))]
    anvil(m,(2.05,0,2.7),RY(-.5),1.15);return m
def anvil(m,p,R=None,s=1.0,block=1):
    M=TR(*p)@(R or I4)@Matrix.Scale(s,4);y=.52 if block else 0
    if block:m.lathe([(0,0),(.36,0),(.33,.06),(.31,.50),(0,.52)],14,TM(0x6a4a2e),M=M,angle=40);[m.lathe([(.33,yy),(.345,yy+.03),(.33,yy+.06)],14,irn(),M=M,caps=False) for yy in(.12,.38)]
    m.loft([[M@V3(x*w,y+yy,zz*d) for x,zz in((-1,-1),(1,-1),(1,1),(-1,1))] for yy,w,d in((0,.26,.17),(.07,.26,.17),(.12,.14,.10),(.24,.13,.10),(.30,.34,.15),(.42,.36,.15))],irn(0x5a5c68,1.4),angle=30,bevel=.008,segs=1);m.tube([M@V3(.34,y+.37,0),M@V3(.52,y+.385,0),M@V3(.72,y+.40,0)],lambda u:.10*(1-.86*u),9,irn(0x5a5c68,1.4),angle=60)
def en_nest():          # chewed earth, and a hole that somebody comes and goes by
    m=M_('en_nest');P=lambda co,n,t:lerp(C(0x4a3a2a),C(0xc0a070),sstep(-.4,.9,n.y*.6+n.z*.4))*(1+.20*noise(V3(co.x*1.4,co.y*5.5,co.z*1.4),2));Pt=tag(P,8)
    m.lathe([(0,0),(1,0),(1.03,.10),(.94,.18),(.97,.27),(.84,.38),(.86,.47),(.70,.60),(.70,.68),(.50,.80),(.46,.88),(.22,.97),(0,1)],26,Pt,deform=lambda v,a:V3(v.x*4.6*(1+.07*math.sin(a*4+1)),v.y*4.7,-3.6+v.z*3.7*(1+.06*math.sin(a*5))),angle=60);m.lathe([(0,0),(1,0),(1.02,.14),(.9,.30),(.92,.42),(.66,.66),(.60,.80),(0,1)],18,Pt,deform=lambda v,a:V3(4.0+v.x*1.6,v.y*2.4,-1.6+v.z*1.5),angle=60)
    H=lambda x,y,z,r,R,q=1.0:(m.tube([V3(x+r*math.sin(a),y+r*q*math.cos(a),z) if R is None else V3(x,y,z)+R@V3(r*math.sin(a),r*q*math.cos(a),0) for a in [TAU*i/18 for i in range(19)]],r*.24,7,Pt,angle=60),m.loft([[V3(x,y,z)+(R or I4)@V3(r*math.sin(a),r*q*math.cos(a),k) for a in [TAU*i/16 for i in range(16)]] for k in(-.02,.01)],flat3(BLACK),angle=20,ao=0))
    H(0,1.42,.02,1.36,None,1.02);H(-2.6,2.0,-1.35,.46,RY(-.6)@RX(-.25));H(2.2,2.7,-1.75,.40,RY(.5)@RX(-.4));H(-1.1,3.55,-1.95,.36,RX(-.5));H(3.9,1.35,-.15,.44,RX(-.15))
    W=flat3(0xe4e8ec);[tb(m,[a,((a[0]+b[0])/2,(a[1]+b[1])/2-.12,(a[2]+b[2])/2+.05),b],.013,0xe4e8ec,4,3,W) for a,b in(((-1.3,2.4,.2),(-2.9,.1,1.5)),((-1.0,2.6,.2),(-2.3,.1,1.9)),((-1.5,1.9,.25),(-3.3,.2,1.0)),((1.3,2.3,.2),(2.7,.1,1.7)),((1.45,1.8,.25),(3.0,.6,.6)),((-1.0,2.6,.2),(1.0,2.6,.2)),((-2.5,1.2,.85),(-1.9,.95,1.05)),((-2.2,1.7,.55),(-1.7,1.45,.85)))]
    eggs(m,(-2.7,0,1.5),6,.24);eggs(m,(2.9,0,1.3),4,.20,3);skull(m,(1.25,0,1.6),1.5,RY(-.4));bone(m,(.6,.05,2.0),(1.3,.05,2.2),.03);weeds(m,[(-4.4,0,.5),(4.9,0,.4),(-3.8,0,1.6)]);return m
def eggs(m,p,n,r,seed=1,c0=0xb8782a,c1=0xffe0a0):
    rn=random.Random(seed)
    for i in range(n):a=i*2.4;q=r*1.5*math.sqrt(i);k=rn.uniform(.8,1.15);o=ball(m,r*k,lambda co,n,t:lerp(C(c0),C(c1),sstep(-.5,.9,n.y*.6+n.z*.5)),M=TR(p[0]+q*math.sin(a),p[1]+r*k*1.05,p[2]+q*math.cos(a))@Matrix.Diagonal((1,1.35,1,1)),seg=11,rows=8);i%2==0 and lit3(m,m.parts[-1][0],254)
def en_hold():          # a hull turned over, and a door under it
    m=M_('en_hold');n=11;L=4.3;T=TM(0x6a5038)
    prof=lambda u:[(s,) for s in ()]
    R=[]
    for i in range(n):
        u=-1+2*i/(n-1);w=2.15*(1-abs(u)**2.6*.86);h=1.75*(1-abs(u)**3*.42);x=L*u;R.append([V3(x,1.75+h*math.cos(a)*(1 if abs(a)<1.57 else 0)+(0 if abs(u)<.9 else .12),-1.7+w*math.sin(a)) for a in [math.pi*(k/12-.5) for k in range(13)]])
    m.loft([[p+V3(0,0,0) for p in r] for r in R],T,closed=False,caps=False,angle=35);m.loft([[V3(p.x*.985,p.y-.06,-1.7+(p.z+1.7)*.965) for p in r][::-1] for r in R],TM(0x3a2c22),closed=False,caps=False,angle=35)
    for k in(2,4,8,10):tb(m,[tuple(r[k]+V3(0,.02,.02 if k>6 else -.02)) for r in R],.035,0x4a3626,5,1,TM(0x4a3626))
    tb(m,[(-4.6,1.95,-1.7),(-4.1,2.9,-1.7),(-2.5,3.55,-1.7),(2.5,3.55,-1.7),(4.1,2.9,-1.7),(4.6,1.95,-1.7)],.10,0x4a3626,7,4,TM(0x4a3626))
    [post(m,x,z,-.1,1.95,.12,0x5a4430) for x in(-3.2,3.2) for z in(-3.0,.10)];[box_(m,(.30,1.95,.09),(x,.92,.12),vr(0x7a5c3e,.13)) for x in(-3.0,-2.68,-2.36,-2.04,-1.72,-1.40,1.40,1.72,2.04,2.36,2.68,3.0)];box_(m,(6.6,.18,.16),(0,1.86,.14),0x5a4430);[post(m,s*1.18,.14,-.1,2.3,.12,0x4a3626) for s in(-1,1)];box_(m,(2.9,.22,.26),(0,2.36,.14),0x4a3626);dark(m,[(-1.06,0),(1.06,0),(1.06,2.25),(-1.06,2.25)],-.05)
    for s in(-1,1):M=TR(s*1.06,.0,.22)@RY(s*1.9 if s<0 else -.35);[m.box((.24,2.05,.07),TM(vr(0x6a4c32,.12)),bevel=.008,segs=1,M=M@TR(-s*(.13+.25*i),1.05,0)) for i in range(4)]
    for x,z,r in((-3.9,1.2,.36),(-3.2,1.6,.32),(-3.55,2.2,.30)):ro(m,[(0,0),(r*.80,0),(r,.42),(r*.80,.86),(r*.72,.86),(r*.72,.82),(0,.82)],(x,0,z),0x8a6238,14,TM(0x8a6238));[m.lathe([(r*.87,y),(r*.90,y+.04),(r*.87,y+.08)],14,irn(),M=TR(x,0,z),caps=False) for y in(.14,.64)]
    box_(m,(.8,.62,.7),(3.5,.31,1.5),0x9a7044);box_(m,(.6,.5,.55),(3.45,.87,1.45),0x8a6238,RY(.3));lantern(m,(-1.18,1.74,.42),.36);tb(m,[(-1.18,2.3,.32),(-1.18,2.2,.44)],.018,IR,5,1,irn());tb(m,[(1.6,.02,1.2),(2.0,.08,1.8),(2.6,.02,2.2),(3.4,.05,2.6)],.05,0xc8b080,6,5,CL(0xc8b080));anch=(2.3,0,1.0);tb(m,[(2.3,.1,1.0),(2.45,1.35,.55)],.05,IR,7,1,irn());tb(m,[(1.95,.45,1.25),(2.2,.12,1.15),(2.75,.18,1.0),(2.95,.55,.85)],.05,IR,7,5,irn());return m
def shield_(m,M,r=.42,c=0x8a2a26):ro(m,[(0,0),(r*.98,0),(r,.03),(r*.9,.05),(.0,.09)],(0,0,0),c,16,PT(c),M@RX(math.pi/2));m.tube([M@V3(r*math.sin(a),r*math.cos(a),.03) for a in [TAU*i/16 for i in range(17)]],.030,6,irn(),angle=60);ro(m,[(0,0),(.13,.0),(.10,.07),(0,.10)],(0,0,0),IR,10,irn(0x8a8a94),M@TR(0,0,.07)@RX(math.pi/2))
def en_fort():          # robbers: sharpened logs and a gate
    m=M_('en_fort');mound(m,5.2,2.9,3.2,-4.3,4);rn=random.Random(7)
    for i in range(23):
        a=-1.32+2.64*i/22;x=5.0*math.sin(a);z=-4.4+4.9*math.cos(a)
        if abs(x)<1.5:continue
        h=rn.uniform(2.9,3.5);r=rn.uniform(.17,.22);tb(m,[(x,-.2,z),(x+rn.uniform(-.05,.05),h,z)],r,vr(0x7a5a3a,.14),8,1,TM(vr(0x7a5a3a,.14)));ro(m,[(r,0),(.02,.46),(0,.47)],(x,h-.01,z),0xb89060,8,TM(0xb89060))
    for y in(1.0,2.3):[tb(m,[(s*1.6,y,.75),(s*3.3,y,-.05),(s*4.9,y,-2.6)],.07,0x5a4028,6,4,TM(0x5a4028)) for s in(-1,1)]
    for s in(-1,1):post(m,s*1.45,.55,-.2,4.0,.21,0x5a4028,9);ro(m,[(.21,0),(.02,.5),(0,.51)],(s*1.45,3.98,.55),0xb89060,9,TM(0xb89060));shield_(m,TR(s*1.45,2.2,.80)@RZ(s*.1),.46,(0x8a2a26,0x2f4a6a)[s>0]);M=TR(s*1.24,0,.45)@RY(-s*1.25);[m.box((.25,2.5,.10),TM(vr(0x6a4c30,.12)),bevel=.01,segs=1,M=M@TR(-s*(.14+.26*i),1.3,0)) for i in range(4)];[m.box((1.0,.13,.05),irn(),bevel=0,M=M@TR(-s*.52,y,.07)) for y in(.55,2.0)]
    tb(m,[(-1.9,3.35,.55),(1.9,3.35,.55)],.16,0x6a4c30,8,1,TM(0x6a4c30));[skull(m,(x,3.50,.60),1.7,RY(-x*.3)) for x in(-.8,0,.8)];dark(m,[(-1.22,0),(1.22,0),(1.22,2.9),(-1.22,2.9)],-.55);[box_(m,(.34,2.9,.3),(s*1.38,1.45,-.35),0x5a4028) for s in(-1,1)];box_(m,(3.1,.34,.34),(0,3.0,-.35),0x5a4028)
    [tb(m,[(x,0,1.4),(x*1.02,1.35,2.2)],.07,0x8a6844,6,1,TM(0x8a6844)) for x in(-3.6,-3.0,-2.4,2.4,3.0,3.6)];[ro(m,[(.07,0),(0,.3)],(x*1.02,1.33,2.19),0xc8a070,6,TM(0xc8a070),RX(.5)) for x in(-3.6,-3.0,-2.4,2.4,3.0,3.6)];tb(m,[(-3.8,.7,1.82),(-2.2,.7,1.82)],.06,0x5a4028,6,1,TM(0x5a4028));tb(m,[(2.2,.7,1.82),(3.8,.7,1.82)],.06,0x5a4028,6,1,TM(0x5a4028));post(m,3.7,-.7,2.5,5.4,.06,0x5a4028);quad(m,[V3(3.7,5.3,-.7),V3(5.0,5.1,-.55),V3(4.7,4.6,-.6),V3(3.7,4.5,-.7)],CL(0x8a2a26),up=(0,0,1));quad(m,[V3(3.7,5.3,-.7),V3(5.0,5.1,-.55),V3(4.7,4.6,-.6),V3(3.7,4.5,-.7)],CL(0x6a2020),up=(0,0,-1));return m
def en_engine():        # a shutter of metal, half up
    m=M_('en_engine');K=0x5a6470;rk(m,(0,-.4,-3.6),(4.4,3.6,2.3),13,.16)
    for s in(-1,1):box_(m,(.9,4.0,1.2),(s*1.95,2.0,-.5),K,paint=irn(K,1.0),bev=.05);[box_(m,(1.0,.16,1.3),(s*1.95,y,-.5),BR,paint=brs(),bev=.02) for y in(.25,1.9,3.75)];gear(m,(s*2.95,2.45,-.05),.95,15,.16,(0x9a6a3a,0xb88a3a)[s>0],.2*s);gear(m,(s*3.45,1.05,-.05),.55,9,.15,0x6a7884,.1)
    box_(m,(5.2,.85,1.3),(0,4.35,-.5),K,paint=irn(K,1.05),bev=.06);box_(m,(5.4,.14,1.4),(0,4.84,-.5),BR,paint=brs(),bev=.02);gauge(m,(0,4.36,.20),.36,-.7);[lit3(m,ball(m,.10,RUNEP(0x9af4ff),M=TR(x,4.36,.18),seg=9,rows=6) or m.parts[-1][0],253) for x in(-1.7,-1.1,1.1,1.7)];dark(m,[(-1.5,0),(1.5,0),(1.5,3.9),(-1.5,3.9)],-.75)
    for i in range(6):box_(m,(3.05,.36,.14),(0,2.38+.30*i+.0,-.42+.03*(i%2)),0x7a8490,paint=irn(0x7a8490,1.1),bev=.03)
    tb(m,[(-1.5,2.22,-.40),(1.5,2.22,-.40)],.07,BR,8,1,brs());[tb(m,[(s*.7,4.0,-.2),(s*.7,2.3,-.28)],.045,IR,6,1,irn(0x8a8a94)) for s in(-1,1)]
    for s,c in((-1,0xa8683a),(1,0x6a7884)):tb(m,[(s*2.3,4.6,-.9),(s*3.3,4.9,-.9),(s*4.1,4.2,-.8),(s*4.2,1.4,-.7),(s*4.4,-.1,-.4)],.17,c,10,6,irn(c,1.2));[ro(m,[(.23,-.07),(.26,-.07),(.26,.07),(.23,.07)],(s*4.17,y,-.74),BR,12,brs()) for y in(1.6,3.2)]
    box_(m,(3.4,.10,2.0),(0,.02,.9),K,paint=irn(K,.9),bev=.02);[box_(m,(3.2,.03,.06),(0,.085,.1+.32*i),0x8a949e,paint=irn(0x8a949e),bev=0) for i in range(6)];weeds(m,[(-4.6,0,.4),(4.7,0,.4)]);return m
def rose(m,Q,n,seed,z=V3(0,0,1),c=(0xd84a5a,0xf4e4e0,0xe87a9a)):rn=random.Random(seed);leafy(m,Q,n,.24,seed,z);[ball(m,.075*rn.uniform(.8,1.2),PT(c[i%3]),M=TR(*(Q[rn.randrange(len(Q))]+V3(rn.uniform(-.2,.2),rn.uniform(-.2,.2),.12))),seg=8,rows=5) for i in range(max(3,n//5))]
def en_garden():        # a gate in a wall, and nobody has cut anything back for a long time
    m=M_('en_garden');rn=random.Random(2)
    for s in(-1,1):
        for j in range(5):[sb(m,(.78,.46,.5),(s*(2.35+.80*i+.4*(j%2)),.22+.48*j,-.3),bev=.03) for i in range(4 if j<3 else 3-(j-2))]
        sb(m,(.86,3.3,.80),(s*1.62,1.6,-.25),k=1.0,bev=.04);sb(m,(1.08,.24,1.02),(s*1.62,3.34,-.25),k=1.1);urn(m,(s*1.62,3.44,-.25),1.35,0xb8a890,0x8a7a64);tuft(m,s*1.62,4.45,-.25,.42,0x2a5a26,0x7ac04a,.8,s+4)
    archs(m,2.4,3.75,-.25,.5,.30,11,1.05,2.4);dark(m,archp(2.4,3.7),-.5);[bars(m,1.16,2.75,5,.16,0,0x3a4a44,.030,RY(R),0,x) for x,R in((-1.62,-1.0),(1.60,.9))];
    [tuft(m,x,y,z,r,0x1e4a22,0x5f9e3c,.95,i+3) for i,(x,y,z,r) in enumerate(((0,2.0,-3.1,2.35),(-2.4,1.3,-2.7,1.75),(2.4,1.3,-2.7,1.75),(-1.1,3.5,-2.9,1.35),(1.2,3.5,-3.0,1.4),(-3.9,.9,-2.3,1.2),(3.9,.9,-2.3,1.2)))]
    for s in(-1,1):
        Q=stem(m,[(s*4.6,0,.05),(s*4.0,1.3,.12),(s*3.0,2.2,.10),(s*2.1,2.9,.25),(s*1.3,3.7,.15),(s*.3,4.05,.10)],.075,s+3);rose(m,Q,46,s+5);Q=stem(m,[(s*2.6,0,.05),(s*2.9,.9,.10),(s*3.6,1.7,.08),(s*4.4,1.9,.05)],.055,s+8);rose(m,Q,26,s+9);Q=stem(m,[(s*.9,4.0,.05),(s*.95,3.3,.2),(s*.8,2.75,.15)],.03,s+12);rose(m,Q,12,s+13)
        trunk(m,[(s*4.4,-.1,-2.2),(s*4.3,1.6,-2.3),(s*4.6,3.2,-2.1)],.22,.10);[trunk(m,[(s*4.6,3.1,-2.1),(s*4.6+dx,3.9,-2.1+dz),(s*4.6+dx*1.8,4.7,-2.1+dz*1.5)],.09,.02,seg=6) for dx,dz in((-.7,.2),(.6,.1),(.1,-.6))]
    [sb(m,(.62,.12,.5),(RND.uniform(-.7,.7),.0,.4+.55*i),RY(RND.uniform(-.4,.4)),k=.95) for i in range(5)];weeds(m,[(-1.0,0,1.4),(1.1,0,1.0),(-2.4,0,.5),(2.5,0,.5),(-3.6,0,.5),(3.7,0,.5),(.8,0,2.6),(-.9,0,2.9)],.55);return m
def en_catacomb():      # a small house for a great many people
    m=M_('en_catacomb');[sb(m,(5.6-.6*i,.24,4.6-.5*i),(0,.12+.24*i-.03,-1.9),k=1-.03*i) for i in range(3)];y=.66;sb(m,(4.0,3.0,3.0),(0,y+1.5,-2.35),k=.9,bev=.05);sb(m,(4.5,.30,3.5),(0,y+3.12,-2.3),k=1.06);zz=SZ();m.loft([[V3(x,yy,z) for x,yy in((-2.25,y+3.27),(2.25,y+3.27),(0,y+4.45))] for z in(-4.0,-.52)],zz,zone=0,angle=25,bevel=.04,segs=1)
    for s in(-1,1):fcol(m,s*1.62,-.42,y,3.0,.24);urn(m,(s*2.25,.40,.35),1.5,0x8a8078,0x4a4048);sb(m,(.72,.46,.72),(s*2.25,.18,.35))
    archs(m,1.7,2.45,-.72,.4,.26,9,1.08,y);dark(m,archp(1.7,2.45,10,y),-.78);bars(m,.82,1.65,4,-.45,y,0x4a4450,.026,RY(-1.05),0,-.80);skull(m,(0,y+3.42,-.42),4.2);[tb(m,[(s*.35,y+3.42,-.46),(s*.85,y+3.55,-.46),(s*1.25,y+3.42,-.46)],lambda u:.13*(1-.7*u),0,7,4,SZ(),zone=0) for s in(-1,1)]
    [skull2(m,(-1.45+.29*i,y+2.98,-.60),1.45,I4,vr(0xe0d4b4,.10)) for i in range(11)];[candle(m,(x,yy,z),h,.045) for x,yy,z,h in((-1.15,.24*3-.05,.12,.30),(-1.02,.67,.24,.20),(-1.28,.67,.26,.14),(1.10,.67,.16,.24),(1.24,.67,.28,.34),(.95,.43,.52,.16))];[flw(m,(x,.43,.45),c,2.6,.05,i) for i,(x,c) in enumerate(((-.55,0xf4f0f0),(-.40,0xd84a5a),(.42,0xf4e060)))];weeds(m,[(-2.9,0,.5),(3.0,0,.4),(-2.8,0,-3.0)]);return m
def en_pit():           # two tusks and a door between them
    m=M_('en_pit');rk(m,(0,-.4,-3.3),(4.0,3.2,2.2),9,.18);IV=tag(lambda co,n,t:lerp(C(0x8a7450),C(0xfff4dc),sstep(.2,3.2,co.y+.5*noise(co,2)))*lerp(.74,1.08,sstep(-.6,.9,n.y*.5+n.z*.5)),0)
    for s in(-1,1):m.tube(spline([V3(s*2.0,-.3,.5),V3(s*2.75,1.3,.62),V3(s*2.7,2.9,.55),V3(s*1.75,4.3,.45),V3(s*.25,5.0,.35)],7),lambda u:.40*(1-.88*u**1.4),12,IV,angle=60);[m.lathe([(r,-.09),(r+.05,0),(r,.09)],14,irn(0x5a4a44),M=TR(s*x,y,z)@RZ(s*a),caps=False) for x,y,z,r,a in((2.42,.62,.58,.40,-.4),(2.78,1.85,.60,.345,-.05))]
    [box_(m,(.42,3.0,.5),(s*1.42,1.45,.0),0x5a3c26,bev=.05) for s in(-1,1)];box_(m,(3.6,.46,.56),(0,3.05,.0),0x6a4a2e,bev=.06);dark(m,[(-1.2,0),(1.2,0),(1.2,2.85),(-1.2,2.85)],-.22);[ro(m,[(.06,0),(.09,.03),(.07,.09),(0,.11)],(-1.4+.4*i,3.05,.28),IR,6,irn(),RX(math.pi/2)) for i in range(8)]
    for s in(-1,1):M=TR(s*3.9,0,.9)@RY(-s*.3);post(m,s*3.9,.9,-.1,4.4,.08,0x4a3424);hang(m,(s*3.9,4.2,1.0),1.0,2.5,(0x8a2a26,0xd9a441)[s>0],s+2);ro(m,[(.09,0),(.02,.5),(0,.5)],(s*3.9,4.38,.9),IR,6,irn())
    [tb(m,[(s*.95,3.40,.10),(-s*.95,4.55,.16)],.045,0x7a5a38,6,1,TM(0x7a5a38)) for s in(-1,1)];[plate(m,[(-.10,0),(.10,0),(.13,.35),(0,.62),(-.13,.35)],-.02,.02,irn(0x9a9aa8,1.3),M=TR(s*-.95,4.50,.16)@RZ(s*.69),bevel=.012) for s in(-1,1)];skull(m,(0,3.62,.32),2.8);[tb(m,[(s*1.62,2.6,.35),(s*1.3,2.0,.45),(s*.7,1.72,.45),(0,1.62,.45)],.045,IR,6,5,irn(0x5a5058)) for s in(-1,1)] if 0 else None
    for i in range(14):a=TAU*i/14;p=(-3.0+.0*i,0,0);[ob for ob in ()]
    [sb(m,(.8,.34,.5),(x,.12,z),RY(a),k=.95) for x,z,a in((-2.4,2.2,.6),(2.6,2.1,-.5),(-3.2,1.7,.9),(3.3,1.8,-.8))];weeds(m,[(-3.0,0,1.0),(3.0,0,1.0)]);return m
# ================================================================ rooms: a prison ============================================
def cagew(m,p,w,h,c=0x5a5058,door=0,open_=0,n=6,r=.024):      # an iron cage standing at p
    P=irn(c)
    for y in(.06,h*.52,h):[tb(m,[(p[0]+a*w/2,p[1]+y,p[2]+b*w/2),(p[0]+c_*w/2,p[1]+y,p[2]+d*w/2)],r*1.5,c,6,1,P) for a,b,c_,d in((-1,-1,1,-1),(1,-1,1,1),(1,1,-1,1),(-1,1,-1,-1))]
    for i in range(n+1):
        q=-w/2+w*i/n
        for a,b in((q,-w/2),(q,w/2),(-w/2,q),(w/2,q)):
            if door and b==w/2 and abs(a)<w*.28:continue
            tb(m,[(p[0]+a,p[1]+.04,p[2]+b),(p[0]+a,p[1]+h,p[2]+b)],r,c,5,1,P)
        tb(m,[(p[0]+q,p[1]+h,p[2]-w/2),(p[0]+q,p[1]+h,p[2]+w/2)],r,c,5,1,P)
def pr_cage():m=M_('pr_cage');box_(m,(1.5,.10,1.5),(0,.05,0),0x5a4028);cagew(m,(0,.06,0),1.4,1.9);skull(m,(.30,.11,.28),1.3,RY(.6));[bone(m,a,b,.024) for a,b in(((-.4,.14,.1),(0,.14,.35)),((-.3,.14,-.3),(.1,.14,-.2)),((.1,.15,.0),(.4,.13,-.2)))];return m
def pr_gibbet():       # hangs from the roof on a chain; stands at nought
    m=M_('pr_gibbet');c=(0,1.15,0);P=irn(0x4a4450);[m.tube([V3(r*math.sin(a),c[1]+y,r*math.cos(a)) for a in [TAU*i/14 for i in range(15)]],.026,5,P,angle=60) for y,r in((.0,.30),(.55,.38),(1.15,.32))];[tb(m,[(.10*math.sin(a),c[1]-.14,.10*math.cos(a)),(.38*math.sin(a),c[1]+.55,.38*math.cos(a)),(.32*math.sin(a),c[1]+1.15,.32*math.cos(a)),(0,c[1]+1.55,0)],.020,IR,5,3,P) for a in [TAU*i/8 for i in range(8)]];chain(m,(0,2.72,0),(0,4.4,0));skull(m,(0,1.72,.04),1.4,RY(.4));bone(m,(-.14,1.12,0),(-.05,1.68,.02),.028);bone(m,(.15,1.12,.05),(.06,1.68,.0),.028);return m
def chain(m,a,b,r=.05,t=.013,c=IR):
    a,b=V3(*a),V3(*b);L=(b-a).length;n=max(2,int(L/(r*1.75)));d=(b-a).normalized();u=d.orthogonal().normalized();w=d.cross(u)
    for i in range(n):p=a+d*(L*(i+.5)/n);q=u if i%2 else w;m.tube([p+q*(r*.62*math.sin(k))+d*(r*math.cos(k)) for k in [TAU*j/8 for j in range(9)]],t,4,irn(c),angle=60,ao=.3)
def pr_irons():        # where somebody was kept against a wall
    m=M_('pr_irons')
    for s in(-1,1):blk_(m,(.26,.26,.10),(s*.62,2.25,.04),0x4a4a56);chain(m,(s*.62,2.22,.12),(s*.56,1.62,.16));m.tube([V3(s*.55+.085*math.sin(a),1.55,.18+.085*math.cos(a)) for a in [TAU*i/12 for i in range(13)]],.026,6,irn(0x5a5058),angle=60)
    for i in range(5):tb(m,[(-1.45+.12*i,2.6,.012),(-1.45+.12*i,2.25,.012)] if i<4 else [(-1.55,2.32,.014),(-.98,2.55,.014)],.012,0xd8d0c0,4,1,flat3(0xd8d0c0))
    for i in range(3):tb(m,[(-1.45+.12*i,2.05,.012),(-1.45+.12*i,1.72,.012)],.012,0xd8d0c0,4,1,flat3(0xd8d0c0))
    straw(m,(0,0,.62),1.0,.62);skull(m,(-.35,.10,.50),1.3,RY(.9));bone(m,(-.1,.10,.7),(.35,.10,.55),.024);ro(m,[(0,0),(.11,0),(.18,.09),(.16,.09),(.10,.02),(0,.02)],(.75,.06,.75),0x8a5a3a,12);return m
def blk_(m,s,p,c,R=None):box_(m,s,p,c,R,.02,irn(c))
def straw(m,p,rx,rz,seed=2,c0=0x8a6a2a,c1=0xe8c870):
    rn=random.Random(seed);m.lathe([(0,0),(1,0),(.7,.6),(0,1)],14,tag(lambda co,n,t:lerp(C(c0),C(c1),sstep(-.1,.9,n.y+.4*noise(V3(co.x*9,0,co.z*3),2))),5),M=TR(*p),deform=lambda v,a:V3(v.x*rx*(1+.12*math.sin(a*5)),v.y*.12,v.z*rz*(1+.10*math.sin(a*4))),angle=60)
    for i in range(26):a=rn.random()*TAU;q=math.sqrt(rn.random())*1.05;x,z=p[0]+rx*q*math.sin(a),p[2]+rz*q*math.cos(a);b=rn.random()*TAU;L=rn.uniform(.10,.22);tb(m,[(x-L*math.sin(b),p[1]+.03+.09*(1-q),z-L*math.cos(b)),(x+L*math.sin(b),p[1]+.06+.09*(1-q),z+L*math.cos(b))],.008,c1,3,1,CL(vr(c1,.14)))
def pr_rack():         # a bed that nobody slept in
    m=M_('pr_rack');box_(m,(.95,.12,2.1),(0,.72,0),0x5a3c26,bev=.03);[box_(m,(.12,.70,.12),(s*.42,.35,z),0x4a3020) for s in(-1,1) for z in(-.92,.92)];[ro(m,[(0,-.62),(.07,-.62),(.07,.62),(0,.62)],(0,.92,z),0x6a4a2e,10,TM(0x6a4a2e),RZ(math.pi/2)) for z in(-1.0,1.0)];[tb(m,[(s*.58+.16*math.sin(a),.92+.16*math.cos(a),1.0),(s*.58-.16*math.sin(a),.92-.16*math.cos(a),1.0)],.018,IR,5,1,irn()) for s in(-1,1) for a in(0,1.57)];[chain(m,(x,.84,z*.95),(x*.8,.84,z*.45),.035,.010) for x in(-.25,.25) for z in(-1,1)];box_(m,(.9,.02,.5),(0,.79,.1),0x3a1c18,paint=CL(0x4a201c));return m
def pr_keys():         # the board the keys hang on, and the rota beside it
    m=M_('pr_keys');box_(m,(1.7,.72,.07),(-.25,1.95,.05),0x6a4a2e,bev=.015);rn=random.Random(4)
    for i in range(7):
        x=-.95+.235*i;ro(m,[(.022,0),(.022,.07),(0,.08)],(x,2.12,.08),IR,6,irn(),RX(math.pi/2))
        if i in(2,5):continue
        m.tube([V3(x+.055*math.sin(a),2.03+.055*math.cos(a),.13) for a in [TAU*k/10 for k in range(11)]],.011,5,irn(0x8a7a4a),angle=60);tb(m,[(x,1.975,.13),(x+rn.uniform(-.02,.02),1.76,.12)],.013,IR,5,1,irn(0x8a7a4a));box_(m,(.06,.05,.014),(x+.03,1.79,.12),IR,paint=irn(0x8a7a4a),bev=0)
    leafpaper(m,.52,.70,TR(1.05,1.95,.034)@RX(math.pi/2),7);box_(m,(.62,.80,.03),(1.05,1.95,.01),0x5a3c26);box_(m,(1.3,.08,.40),(-.25,1.08,.22),0x6a4a2e);[bar3(m,(x,.72,.03),(x,1.05,.32),.03,0x5a3c26,6) for x in(-.75,.25)];ro(m,[(0,0),(.08,0),(.09,.16),(.075,.16),(.07,.02),(0,.02)],(-.55,1.12,.22),0x8a8a94,10,irn(0x8a8a94));candle(m,(0,1.12,.22),.18,.03);return m
# ================================================================ rooms: a library ===========================================
def case(m,x0,x1,H,seed,full=1.0,dp=.42,shelves=6,c=0x5a3a24):
    W=x1-x0;xm=(x0+x1)/2;[box_(m,(.09,H,dp),(x,H/2,dp/2),c,bev=.012) for x in(x0,x1)];box_(m,(W+.24,.14,dp+.10),(xm,H+.05,dp/2),hx(c,1.15),bev=.03);box_(m,(W,.16,dp),(xm,.08,dp/2),c);m.box((W,H,.04),TM(hx(c,.62)),bevel=0,M=TR(xm,H/2,.03),ao=0);rn=random.Random(seed)
    for k in range(shelves):
        y=.18+(H-.30)*k/shelves;box_(m,(W-.06,.045,dp-.04),(xm,y,dp/2),hx(c,1.1),bev=0);hh=(H-.30)/shelves-.10
        if rn.random()<full:a=x0+.07+(rn.uniform(0,.5) if full<1 else 0);b=x1-.05-(rn.uniform(0,.9) if full<1 else 0);bookrow(m,a,b,y+.025,dp*.52,hh,dp*.62,seed*9+k,.10,gap=.05 if full==1 else .16)
        elif rn.random()<.6:skull(m,(xm+rn.uniform(-.4,.4),y+.02,dp*.55),1.1) if rn.random()<.4 else bookrow(m,x0+.1,x0+.5,y+.025,dp*.52,hh,dp*.6,seed*5+k,.4)
def lb_case():m=M_('lb_case');case(m,-1.72,1.72,3.7,3);return m
def lb_case2():       # one that has given way
    m=M_('lb_case2');case(m,-1.55,-.05,3.5,7,.72);case(m,.10,1.55,3.5,12,.55);rn=random.Random(5)
    for i in range(13):x=rn.uniform(-1.3,1.4);z=rn.uniform(.55,1.05);h=.05+.07*(i%3);m.box((.24,.06,.32),CL((0x7a2a2a,0x2f4a6a,0x4a5a2a,0x8a6a2a,0x5a3a6a)[i%5]),bevel=.008,segs=1,M=TR(x,h,z)@RY(rn.random()*3)@RX(rn.uniform(-.15,.15)));m.box((.22,.045,.33),flat3(0xe8dcc0),bevel=0,M=TR(x+.004,h,z)@RY(rn.random()*.01),ao=0) if 0 else None
    [leafpaper(m,.22,.30,TR(rn.uniform(-1.4,1.4),.03,rn.uniform(.6,1.4))@RY(rn.random()*6),4) for i in range(6)];return m
def lb_books():
    m=M_('lb_books');rn=random.Random(8);C_=(0x7a2a2a,0x2f4a6a,0x4a5a2a,0x8a6a2a,0x5a3a6a,0x3a3a44)
    for (x,z,n) in((0,0,9),(.44,.18,5),(-.40,.22,6),(.10,.48,3)):
        y=0
        for i in range(n):h=rn.uniform(.055,.10);w=rn.uniform(.26,.36);d=rn.uniform(.34,.44);M=TR(x+rn.uniform(-.03,.03),y+h/2,z+rn.uniform(-.03,.03))@RY(rn.uniform(-.5,.5)+(1.57 if i%3==0 else 0));m.box((w,h,d),CL(C_[rn.randrange(6)]),bevel=.008,segs=1,M=M);m.box((w*.96,h*.72,d+.006),flat3(0xe8dcc0),bevel=0,M=M@TR(.012,0,0),ao=.2);y+=h
    M=TR(.0,.0,0);candle(m,(0,sum((0,)),0),0,.001,0) if 0 else None;leafpaper(m,.24,.32,TR(-.55,.02,.62)@RY(.5),5);leafpaper(m,.24,.32,TR(.62,.02,.60)@RY(-.9),5);return m
def lb_desk():         # somebody was in the middle of something
    m=M_('lb_desk');c=0x6a4428;box_(m,(1.7,.09,.86),(0,.84,0),c,bev=.02);[box_(m,(.46,.78,.74),(s*.58,.40,0),hx(c,.9),bev=.02) for s in(-1,1)];[box_(m,(.38,.18,.03),(s*.58,.20+.23*i,.38),hx(c,1.15),bev=.01) for s in(-1,1) for i in range(3)];[ball(m,.022,brs(),M=TR(s*.58,.20+.23*i,.41),seg=6,rows=4) for s in(-1,1) for i in range(3)]
    for s in(-1,1):m.box((.30,.03,.40),flat3(0xf0e4c8),bevel=0,M=TR(s*.15,.915,.05)@RZ(s*.10),ao=.2);[m.box((.22,.004,.012),flat3(0x4a3a30),bevel=0,M=TR(s*.15,.934,-.08+.045*i)@RZ(s*.10),ao=0) for i in range(7)]
    m.box((.64,.02,.44),CL(0x7a2a2a),bevel=0,M=TR(0,.895,.05));candle(m,(-.62,.885,-.18),.26,.036);candle(m,(-.50,.885,-.26),.15,.034);ro(m,[(0,0),(.05,0),(.055,.05),(.03,.08),(.022,.08),(0,.05)],(.52,.885,-.12),0x2a2a34,9);tb(m,[(.52,.94,-.12),(.60,1.10,-.18),(.70,1.24,-.20)],lambda u:.006+.016*math.sin(math.pi*u),0xf4f0e8,4,3,flat3(0xf4f0e8));bookrow(m,.38,.78,.885,-.28,.26,.18,4);skull(m,(-.66,.885,.16),1.0,RY(.4))
    box_(m,(.50,.06,.46),(.05,.48,.86),c);[box_(m,(.05,.48,.05),(.05+x,.24,.86+z),c) for x in(-.2,.2) for z in(-.18,.18)];[box_(m,(.05,.62,.05),(.05+x,.76,1.06),c) for x in(-.2,.2)];box_(m,(.46,.22,.04),(.05,.92,1.06),hx(c,1.1));return m
def lb_globe():        # the world, as somebody thought it was
    m=M_('lb_globe');P=lambda co,n,t:C(0xc8a860 if noise(V3(co.x*3+2,co.y*3,co.z*3+1),2)>.08 else 0x3f7a8a)*lerp(.66,1.10,sstep(-.6,.9,n.y));ball(m,.50,tag(P,0),M=TR(0,1.12,0),seg=22,rows=14);m.tube([V3(.58*math.sin(a),1.12+.58*math.cos(a),0) for a in [TAU*i/26 for i in range(27)]],.026,6,brs(),angle=60);m.tube([V3(.64*math.sin(a),1.12,.64*math.cos(a)) for a in [TAU*i/26 for i in range(27)]],.030,6,TM(0x6a4428),angle=60)
    for i in range(4):a=TAU*i/4+.6;turned(m,(.56*math.sin(a),0,.56*math.cos(a)),1.10,.045,0x6a4428)
    [bar3(m,(.56*math.sin(a),.22,.56*math.cos(a)),(0,.22,0),.026,0x6a4428,6) for a in [TAU*i/4+.6 for i in range(4)]];return m
def lb_scrolls():      # pigeon-holes full of rolls
    m=M_('lb_scrolls');c=0x6a4a30;W,H=2.9,2.7;box_(m,(W+.16,.12,.52),(0,H+.06,.26),c,bev=.02);box_(m,(W+.16,.14,.52),(0,.07,.26),c);[box_(m,(.08,H,.48),(s*W/2,H/2,.25),c) for s in(-1,1)];m.box((W,H,.04),TM(hx(c,.55)),bevel=0,M=TR(0,H/2,.03),ao=0);n,k=7,6;rn=random.Random(3)
    [box_(m,(.035,H,.44),(-W/2+W*i/n,H/2,.24),c,bev=0) for i in range(1,n)];[box_(m,(W,.035,.44),(0,.14+(H-.14)*j/k,.24),c,bev=0) for j in range(1,k)]
    for i in range(n):
        for j in range(k):
            x=-W/2+W*(i+.5)/n;y=.17+(H-.14)*j/k
            for q in range(rn.choice((0,2,3,3,4))):r=.052;px=x+(-.09,.09,0,.02)[q];py=y+(.055,.055,.15,.24)[q];ro(m,[(0,-.17),(r,-.17),(r,.21),(r*.5,.21),(0,.19)],(px,py,.27),0xe8d8b0,7,tag(lambda co,n_,t,h=rn.uniform(.86,1.06):C(0xe8d8b0)*h*lerp(.7,1.06,sstep(-.6,.9,n_.y+n_.z*.4)),4),RX(math.pi/2))
    return m
# ================================================================ rooms: a forge =============================================
def fg_anvil():m=M_('fg_anvil');anvil(m,(0,0,0),RY(.3),1.25);hammer(m,TR(.05,1.20,.04)@RY(.7));hammer(m,TR(.55,.06,.55)@RY(-.6));[tb(m,[(-.62,.03,.3+.12*i),(-.10,.03,.5+.12*i)],.022,0x8a8a94,5,1,irn(0x8a8a94)) for i in range(3)];return m
def hammer(m,M,s=1):tb(m,[tuple(M@V3(-.36*s,0,0)),tuple(M@V3(.12*s,0,0))],.022*s,0x8a6038,6,1,TM(0x8a6038));m.box((.11*s,.10*s,.26*s),irn(0x6a6a76,1.4),bevel=.014,segs=1,M=M@TR(.14*s,0,0))
def fg_bellows():
    m=M_('fg_bellows');[box_(m,(.12,1.0,.12),(x,.5,z),0x5a3c26) for x in(-.55,.55) for z in(-.5,.5)];[box_(m,(1.22,.12,.12),(0,.86,z),0x6a4a2e) for z in(-.5,.5)];[box_(m,(.12,.12,1.12),(x,.42,0),0x6a4a2e) for x in(-.55,.55)];pts=[(0,1.05),(.42,.75),(.52,.20),(.34,-.35),(.10,-.62),(-.10,-.62),(-.34,-.35),(-.52,.20),(-.42,.75)]
    for y,q in((.92,1),(1.42,1)):plate(m,[(a,b) for a,b in pts],-.035,.035,TM(0x7a5434),M=TR(0,y,0)@RX(-math.pi/2+(.10 if y>1 else 0)),bevel=.012)
    m.loft([[V3(a*k,y,-b*k) for a,b in pts] for y,k in((.95,.96),(1.05,.88),(1.12,.98),(1.20,.88),(1.28,.98),(1.36,.90))],CL(0x7a4a34),angle=30,caps=False);ro(m,[(.10,0),(.05,.45),(0,.45)],(0,1.05,.60),IR,8,irn(),RX(math.pi/2));tb(m,[(0,1.5,-.95),(0,1.75,-1.2),(0,1.9,-.9)],.035,0x8a6038,6,3,TM(0x8a6038));return m
def fg_hearth():       # let into the wall, and still burning
    m=M_('fg_hearth');D=lambda s,p,R=None,k=1.0:box_(m,s,p,0,R,.03,RK(hx(0x6a5a56,k)))
    [D((.55,1.9,.8),(s*1.15,.95,.38),None,.95) for s in(-1,1)];D((3.0,.36,.95),(0,2.0,.42),None,1.1);D((2.2,.55,.85),(0,.27,.40),None,.9);[D((2.4-.42*i,.62,.72-.08*i),(0,2.48+.62*i,.34-.03*i),None,1.0-.05*i) for i in range(3)];dark(m,[(-.9,.5),(.9,.5),(.9,1.85),(-.9,1.85)],.05)
    for i in range(15):a=i*2.4;r=.62*math.sqrt(i/15);h=i%3<2;rocky(m,(1.15*r*math.sin(a),.55,.45+.42*r*math.cos(a)),(.14,.09,.13),0,i,6,4,paint=(lambda co,n,t,h=h:lerp(C(0xd83a10),C(0xffc050),sstep(-.2,.9,n.y)) if h else C(0x2a1a18)*lerp(.6,1.6,sstep(-.3,.9,n.y))));h and lit3(m,m.parts[-1][0],253)
    flame(m,(-.28,.62,.45),2.4,4,3);flame(m,(.32,.62,.42),1.9,3,8);[tb(m,[(-.7+.32*i,1.98,.86),(-.7+.32*i,1.55-.08*(i%2),.92)],.020,IR,5,1,irn()) for i in range(5)];return m
def fg_tools():
    m=M_('fg_tools');box_(m,(2.9,.13,.09),(0,2.35,.05),0x5a3c26);[ro(m,[(.022,0),(.022,.12),(0,.13)],(-1.3+.37*i,2.35,.08),IR,6,irn(),RX(math.pi/2)) for i in range(8)]
    for x in(-1.3,-.19):[tb(m,[(x+s*.02,2.28,.14),(x+s*.10,1.70,.14),(x-s*.05,1.45,.14),(x-s*.02,1.24,.15)],.017,IR,5,3,irn(0x5a5a66)) for s in(-1,1)]
    hammer(m,TR(-.93,2.0,.15)@RZ(math.pi/2)@RX(1.57));hammer(m,TR(.18,2.0,.15)@RZ(math.pi/2)@RX(1.57),1.2);tb(m,[(.55,2.30,.14),(.55,1.25,.14)],.018,IR,5,1,irn());ball(m,.10,irn(0x5a5a66),M=TR(.55,1.22,.14)@Matrix.Diagonal((1,.5,.9,1)),seg=9,rows=6)
    m.tube([V3(.93+.17*math.sin(a),2.08+.17*math.cos(a),.13) for a in [TAU*i/14 for i in range(15)]],.032,6,irn(0x8a8a94),angle=60);chain(m,(1.29,2.32,.14),(1.29,1.0,.16),.055,.014);tb(m,[(1.29,1.02,.16),(1.38,.88,.16),(1.29,.78,.16),(1.18,.88,.16)],.026,IR,6,4,irn());plate(m,[(-.05,0),(.05,0),(.045,.72),(0,.82),(-.045,.72)],-.008,.008,irn(0xb8bcc8,1.3),M=TR(-.56,1.42,.13),bevel=.006);box_(m,(.24,.04,.05),(-.56,1.42,.13),BR,paint=brs());tb(m,[(-.56,1.40,.13),(-.56,1.22,.13)],.02,0x4a2a1a,6,1,TM(0x4a2a1a));return m
def fg_ingots():
    m=M_('fg_ingots');rn=random.Random(2)
    for j,(n,c) in enumerate(((4,0x8a8a96),(3,0x8a8a96),(2,0xc88a3a))):
        for i in range(n):x=(i-(n-1)/2)*.30;y=.08+.15*j;m.loft([[V3(x+a*w,y+yy,b*.36) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))] for yy,w in((-.07,.135),(.07,.105))],irn(c,1.35),angle=30,bevel=.010,segs=1)
    box_(m,(1.35,.05,.86),(0,.0,0),0x5a4028);ro(m,[(0,0),(.20,0),(.26,.36),(.24,.36),(.18,.05),(0,.05)],(.88,0,.35),0x4a4450,12,irn(0x4a4450));[rocky(m,(.88+.08*math.sin(a),.28,.35+.08*math.cos(a)),(.09,.07,.08),0x2a2626,i,6,4) for i,a in enumerate((0,1.3,2.6,3.9,5.2))];return m
def fg_pour():         # metal, waiting
    m=M_('fg_pour');[bar3(m,(math.sin(a)*.95,0,math.cos(a)*.95),(0,2.45,0),.05,IR,7) or None for a in(.3,2.4,4.5)];chain(m,(0,2.40,0),(0,1.52,0),.06,.016);tb(m,[(-.42,1.10,0),(-.30,1.48,0),(0,1.60,0),(.30,1.48,0),(.42,1.10,0)],.030,IR,6,4,irn());ro(m,[(0,.46),(.26,.48),(.40,.70),(.44,1.10),(.48,1.14),(.42,1.16),(.38,1.10),(.36,1.02)],(0,0,0),0x4a4450,18,irn(0x4a4450));o=m.lathe([(0,1.03),(.37,1.03)],18,lambda co,n,t:lerp(C(0xff7a1a),C(0xfff0a0),sstep(-.3,.6,noise(V3(co.x*5,0,co.z*5),2)+.3)),caps=False,ao=0);orient(m.parts[-1][0],V3(0,1,0));lit3(m,m.parts[-1][0],253)
    box_(m,(.9,.14,.34),(0,.07,0),0x6a5a56,paint=RK(0x6a5a56));lit3(m,m.box((.7,.02,.14),flat3(0xffa030),bevel=0,M=TR(0,.146,0),ao=0),253);return m
# ================================================================ rooms: a nest ==============================================
WX=lambda c0=0x8a5a1a,c1=0xf0c050:tag(lambda co,n,t:lerp(C(c0),C(c1),sstep(-.5,.9,n.y*.5+n.z*.6))*(1+.12*noise(co,5)),0)
def ns_eggs():m=M_('ns_eggs');eggs(m,(0,0,0),11,.27,5);W=flat3(0xe4e8ec);[tb(m,[(1.05*math.sin(a),.02,1.05*math.cos(a)),(.5*math.sin(a),.42,.5*math.cos(a)),(-.2*math.sin(a),.66,-.2*math.cos(a))],.012,0xe4e8ec,3,3,W) for a in [i*.785 for i in range(8)]];return m
def silk(m,L,H,n=10,k=9,c0=0xb0b4bc,c1=0xf4f6fa,seed=1):       # a wrapped thing: threads round a long shape
    pass
def cocoon(m,p,L,r,M=None,c0=0x9a98a0,c1=0xf4f2ee):
    M=TR(*p)@(M or I4);P=tag(lambda co,n,t:lerp(C(c0),C(c1),sstep(-.5,.9,n.y*.4+n.z*.7))*(1+.10*math.sin(co.y*34+co.x*9)),4);m.lathe([(0,-L/2),(r*.55,-L*.42),(r*.95,-L*.15),(r,L*.08),(r*.78,L*.28),(r*.62,L*.36),(r*.55,L*.44),(0,L*.5)],14,P,M=M,deform=lambda v,a:V3(v.x*(1+.05*math.sin(v.y*21+a*2)),v.y,v.z*(1+.05*math.sin(v.y*17+a))),angle=60)
def ns_cocoon():       # hangs from the roof; stands at nought
    m=M_('ns_cocoon');cocoon(m,(0,1.75,0),1.9,.36);cocoon(m,(.52,2.6,.25),1.1,.24);W=flat3(0xe4e8ec);[tb(m,[(math.sin(a)*.10,2.62,math.cos(a)*.10),(math.sin(a)*.35,3.5,math.cos(a)*.35),(math.sin(a)*.9,4.4,math.cos(a)*.9)],.012,0xe4e8ec,3,2,W) for a in [i*1.05 for i in range(6)]];[tb(m,[(.52,3.1,.25),(.52+.3*math.sin(a),4.4,.25+.3*math.cos(a))],.010,0xe4e8ec,3,1,W) for a in(0,2.1,4.2)];return m
def ns_web():          # a wall of it
    m=M_('ns_web');W=flat3(0xdfe6ee);c=V3(.2,2.3,.16);N=13;A=[]
    for i in range(N):a=TAU*i/N;d=V3(math.sin(a),math.cos(a),0);t=min((1.95-c.x*(1 if d.x>0 else -1))/abs(d.x) if abs(d.x)>.01 else 9,(4.35-c.y)/d.y if d.y>.01 else (c.y-.05)/-d.y if d.y<-.01 else 9);A.append(c+d*t+V3(0,0,-.10))
    [tb(m,[tuple(c),tuple(p)],.011,0xdfe6ee,3,1,W) for p in A]
    for t in(.12,.24,.37,.51,.66,.82):
        for p,q in zip(A,A[1:]+A[:1]):a=c.lerp(p,t);b=c.lerp(q,t);tb(m,[tuple(a),tuple((a+b)/2+(c-(a+b)/2)*.12),tuple(b)],.008,0xdfe6ee,3,2,W)
    cocoon(m,(-.55,1.75,.24),.72,.15,RZ(.5));cocoon(m,(.9,2.9,.22),.5,.11,RZ(-.7));return m
def ns_comb():         # cells, as big as buckets
    m=M_('ns_comb');rn=random.Random(5);s=.31
    m.lathe([(0,0),(1,0),(1,.10),(.9,.16)],20,WX(0x6a4214,0xb87a28),M=TR(0,2.05,-.02)@RX(math.pi/2),deform=lambda v,a:V3(v.x*1.85*(1+.10*math.sin(a*3+1)),v.y*1.2,v.z*1.75*(1+.08*math.sin(a*5))),angle=60)
    for i in range(-4,5):
        for j in range(-5,6):
            x=(i+.5*(j%2))*s*1.02;y=2.05+j*s*.88
            if (x/1.62)**2+((y-2.05)/1.50)**2>1+.10*math.sin(i*2+j):continue
            d=.16+.05*rn.random();f=rn.random();m.lathe([(s*.40,.0),(s*.52,.0),(s*.52,d),(s*.42,d+.012),(s*.40,d-.01),(s*.38,.02)],6,WX(),M=TR(x,y,.11)@RX(math.pi/2),caps=False,angle=20);m.lathe([(0,0),(s*.40,0)],6,flat3(0xffc83a if f<.42 else 0x2a1a08 if f<.8 else 0xe8d8b0),M=TR(x,y,.11+(d-.03 if f<.42 or f>=.8 else .02))@RX(math.pi/2),caps=False,ao=0);orient(m.parts[-1][0],V3(0,0,1));f<.42 and lit3(m,m.parts[-1][0],254)
    [tb(m,[(x,y,.24),(x+.02,y-L*.6,.26),(x,y-L,.25)],lambda u:.045*(1-.5*u),0xffb830,6,3,WX(0xc87a10,0xffd860)) for x,y,L in((-.6,.95,.45),(.35,.75,.35),(1.0,1.1,.5))];return m
def ns_husk():         # it has grown out of this one
    m=M_('ns_husk');P=tag(lambda co,n,t:lerp(C(0x7a5a34),C(0xe0c088),sstep(-.5,.9,n.y))*(1+.14*noise(co,4)),0)
    for i in range(6):z=-.72+.30*i;r=(.20,.28,.33,.33,.28,.20)[i];m.lathe([(r*.86,-.13),(r,-.05),(r*.98,.09),(r*.80,.15)],14,P,M=TR(0,.30,z)@RX(math.pi/2+.0),deform=lambda v,a,r=r:V3(v.x*1.25,v.y,v.z*.86),caps=False,angle=50)
    [tb(m,[(s*.26,.30,z),(s*.66,.52,z+.05),(s*.92,.02,z+.12)],lambda u:.034*(1-.5*u),0x9a7444,5,3,P) for s in(-1,1) for z in(-.35,0,.35)];[tb(m,[(s*.10,.34,.92),(s*.22,.36,1.18),(s*.06,.30,1.36)],lambda u:.05*(1-.7*u),0x5a3c1c,6,4,P) for s in(-1,1)];return m
# ================================================================ rooms: ice =================================================
ICE=lambda c0=0x5a9ac8,c1=0xf0fcff:tag(lambda co,n,t:lerp(C(c0),C(c1),sstep(-.4,.95,n.y*.6+n.z*.5+.25*noise(co,2))),0)
def shard(m,p,h,r,R=None,seg=6,P=None):m.lathe([(r*.82,0),(r,h*.18),(r*.84,h*.66),(r*.40,h*.90),(0,h)],seg,P or ICE(),M=TR(*p)@(R or I4),angle=20)
def ic_hang():         # a row along the head of a wall
    m=M_('ic_hang');rn=random.Random(6);m.lathe([(0,0),(1,0),(.9,.5),(0,.7)],16,ICE(0x9ac8e8),M=TR(0,4.38,.05)@RX(math.pi),deform=lambda v,a:V3(v.x*1.95,v.y*.32*(1+.4*math.sin(a*5)),abs(v.z)*.42),angle=50)
    for i in range(15):x=-1.8+.257*i+rn.uniform(-.06,.06);h=rn.uniform(.5,1.6)*(1.2 if i%4==1 else .8);r=.06+.045*h;m.lathe([(r,0),(r*.72,h*.35),(r*.34,h*.72),(0,h)],7,ICE(),M=TR(x,4.30,.14+.10*rn.random())@RX(math.pi),deform=lambda v,a:V3(v.x*(1+.10*math.sin(v.y*14)),v.y,v.z*(1+.10*math.sin(v.y*14))),angle=50)
    return m
def ic_shard():m=M_('ic_shard');[shard(m,(x,-.05,z),h,r,RZ(a)@RX(b)) for x,z,h,r,a,b in((0,0,1.9,.26,.06,-.05),(.36,.10,1.25,.20,-.32,.10),(-.34,.06,1.4,.21,.30,.04),(.12,.36,.8,.16,-.10,.42),(-.20,-.30,1.0,.17,.14,-.34),(.58,-.12,.62,.13,-.6,0),(-.62,.22,.55,.12,.62,.2))];heap(m,(0,-.02,0),.85,.16,.75,0xb8d4e8,0xffffff,3);return m
def ic_man():          # somebody who stopped to rest
    m=M_('ic_man');S=tag(lambda co,n,t:lerp(C(0x2f5070),C(0x5a86a8),sstep(-.5,.9,n.y+n.z*.3)),0);m.lathe([(0,0),(.26,0),(.30,.35),(.24,.95),(.20,1.32),(.08,1.42),(0,1.44)],12,S,M=TR(0,.35,.52),deform=lambda v,a:V3(v.x*1.05,v.y,v.z*.78),angle=60);ball(m,.19,S,M=TR(.02,1.95,.56),seg=12,rows=8);[tb(m,[(s*.24,1.60,.52),(s*.42,1.22,.56),(s*.16,1.04,.76)],.080,0,7,4,S) for s in(-1,1)]
    m.lathe([(0,0),(.86,0),(.90,.5),(.78,1.5),(.60,2.3),(.34,2.75),(0,2.85)],9,tag(lambda co,n,t:lerp(C(0x7ab8dc),C(0xf4fdff),sstep(-.3,.95,n.y*.6+n.z*.3+.3*noise(co,2))),0),M=TR(0,-.05,.22),deform=lambda v,a:V3(v.x*(1+.08*math.sin(a*3)),v.y,v.z*.62*(1+.08*math.sin(a*4))) if not(abs(math.sin(a))<.62 and math.cos(a)>0 and .3<v.y<2.35) else V3(v.x*.95,v.y,v.z*.30),angle=20);[shard(m,(x,0,.5),h,.14,RZ(a)) for x,h,a in((-.9,.9,.2),(.95,.7,-.25),(.7,1.1,-.1))];heap(m,(0,-.02,.6),1.3,.20,.55,0xb8d4e8,0xffffff,5);return m
def ic_drift():m=M_('ic_drift');heap(m,(0,-.03,.10),1.75,.62,.95,0xa8c8e0,0xffffff,2);heap(m,(.9,-.03,.35),.9,.34,.7,0xa8c8e0,0xffffff,6);return m
# ================================================================ rooms: a temple ============================================
def tm_saint():m=M_('tm_saint');sb(m,(1.15,.42,1.0),(0,.21,0),bev=.05);sb(m,(.98,.12,.86),(0,.46,0),k=1.08);robed(m,(0,.50,0),2.5,None,0);candle(m,(-.42,.42,.44),.16,.034);candle(m,(.40,.42,.46),.24,.034);candle(m,(.26,.42,.50),.10,.032);return m
def tm_altar():
    m=M_('tm_altar');sb(m,(2.1,.16,1.15),(0,.08,0));sb(m,(1.6,.72,.72),(0,.50,0),k=.96);sb(m,(1.95,.15,.98),(0,.93,0),k=1.10);[spiral(m,(x,.52,.372),.17,2,.018) for x in(-.45,.45)];q=[[V3(x,1.015+.0,z) for x in(-.42,.42)] for z in(-.52,.50)]+[[V3(x,.62,.515) for x in(-.42,.42)]]
    m.loft([[V3(-.42,1.012,z) if k==0 else V3(.42,1.012,z) for k in(0,1)] for z in(-.50,.50)]+[[V3(-.42,.55,.505),V3(.42,.55,.505)]],CL(0x8a2a34),closed=False,caps=False,angle=30);m.parts[-1][0].data.flip_normals() if m.parts[-1][0].data.polygons[0].normal.y<0 else None;ro(m,[(0,0),(.12,0),(.05,.05),(.04,.18),(.13,.26),(.17,.38),(.15,.38),(.11,.28),(0,.27)],(0,1.02,0),GOLD,14,GOLDP());[candle(m,(x,1.005,z),h,.04) for x,z,h in((-.75,.10,.34),(-.62,-.12,.22),(.72,.08,.28),(.60,-.14,.40),(.84,-.10,.16))];return m
def tm_candles():      # a stand of iron with a light for everybody who is asked for
    m=M_('tm_candles');ro(m,[(0,0),(.30,0),(.30,.05),(.07,.12),(.045,.2),(.045,1.0),(0,1.0)],(0,0,0),IR,10,irn())
    for j,(y,r,n) in enumerate(((1.0,.46,10),(1.35,.30,7),(1.65,.14,3))):m.tube([V3(r*math.sin(a),y,r*math.cos(a)) for a in [TAU*i/18 for i in range(19)]],.022,5,irn(),angle=60);[candle(m,(r*math.sin(TAU*i/n+j),y+.01,r*math.cos(TAU*i/n+j)),.10+.06*((i*7+j)%3),.026,(i*5+j)%4>0) for i in range(n)];[tb(m,[(0,y-.10,0),(r*math.sin(a),y,r*math.cos(a))],.014,IR,4,1,irn()) for a in(0,2.1,4.2)]
    tb(m,[(0,.9,0),(0,1.66,0)],.03,IR,6,1,irn());return m
def tm_mural():        # a painted wall: a figure with its arms out, and people under it
    m=M_('tm_mural');z=.02;Q=lambda pts,c,dz=0:(m.mesh([V3(x,y,z+dz) for x,y in pts],[tuple(range(len(pts)))],tag(lambda co,n,t:C(c)*(1+.16*noise(V3(co.x*3,co.y*3,0),2)),0),ao=.1),orient(m.parts[-1][0],V3(0,0,1)))
    Q([(-1.72,.65),(1.72,.65),(1.72,3.7),(-1.72,3.7)],0xc8a878);[box_(m,(w,h,.07),(x,y,.04),0,paint=SZ(),zone=0) for w,h,x,y in((3.64,.12,0,.62),(3.64,.12,0,3.74),(.12,3.2,-1.78,2.18),(.12,3.2,1.78,2.18))]
    m.lathe([(0,0),(.62,0)],24,flat3(0xe0a030),M=TR(0,2.95,z+.012)@RX(math.pi/2),caps=False,ao=0);orient(m.parts[-1][0],V3(0,0,1));[Q([(.68*math.sin(a-.07),2.95+.68*math.cos(a-.07)),(.92*math.sin(a),2.95+.92*math.cos(a)),(.68*math.sin(a+.07),2.95+.68*math.cos(a+.07))],0xe0a030,.012) for a in [TAU*i/14 for i in range(14)]]
    Q([(-.42,1.45),(.42,1.45),(.26,2.6),(-.26,2.6)],0x8a2a30,.018);Q([(-.24,2.45),(-1.25,2.70),(-1.30,2.55),(-.26,2.15)],0x8a2a30,.018);Q([(.24,2.45),(.26,2.15),(1.30,2.55),(1.25,2.70)],0x8a2a30,.018);m.lathe([(0,0),(.21,0)],16,flat3(0x3a2a22),M=TR(0,2.86,z+.024)@RX(math.pi/2),caps=False,ao=0);orient(m.parts[-1][0],V3(0,0,1))
    for i in range(9):x=-1.45+.36*i;Q([(x-.10,.74),(x+.10,.74),(x+.06,1.16),(x-.06,1.16)],(0x2f4a6a,0x5a6a3a,0x6a4a2a)[i%3],.018);m.lathe([(0,0),(.065,0)],10,flat3(0x3a2a22),M=TR(x,1.24,z+.02)@RX(math.pi/2),caps=False,ao=0);orient(m.parts[-1][0],V3(0,0,1))
    return m
def tm_curtain():
    m=M_('tm_curtain');tb(m,[(-1.8,3.75,.18),(1.8,3.75,.18)],.05,BR,8,1,brs());[ball(m,.09,brs(),M=TR(s*1.85,3.75,.18),seg=9,rows=6) for s in(-1,1)];c=0x6a2a44
    for s in(-1,1):R=[[V3(s*(1.75-(.55 if y>1.4 else .50)*(1-abs(y-1.5)/2.6)*i/10*(1.9 if y>2.9 else 1.0)),y,.16+.09*math.sin(i*1.9)) for y in(3.72,3.0,2.2,1.5,.9,.06)] for i in range(11)];cloth(m,R,c,hx(c,.7));m.tube([V3(s*1.52+.22*math.sin(a),1.5,.17+.15*math.cos(a)) for a in [TAU*i/12 for i in range(13)]],.030,6,GOLDP(),angle=60)
    return m
def tm_bowl():m=M_('tm_bowl');ro(m,[(0,0),(.34,0),(.36,.07),(.14,.18),(.11,.66),(.18,.76),(.46,.92),(.52,1.04),(.45,1.04),(.38,.95),(0,.93)],(0,0,0),0,18,SZ(),zone=0);m.lathe([(0,.985),(.43,.985)],18,lambda co,n,t:lerp(C(0x2a6a8a),C(0x9ae0f0),sstep(-.2,.5,noise(V3(co.x*6,0,co.z*6),1))),caps=False,ao=0);orient(m.parts[-1][0],V3(0,1,0));[ro(m,[(0,-.006),(.05,-.004),(.05,.004),(0,.006)],(.22*math.sin(i*1.9),.995,.22*math.cos(i*1.9)),GOLD,9,GOLDP()) for i in range(6)];return m
# ================================================================ rooms: a garden under the ground ============================
def gd_bed():
    m=M_('gd_bed');[sb(m,(1.9,.42,.22),(0,.21,s*.66)) for s in(-1,1)];[sb(m,(.22,.42,1.14),(s*.84,.21,0)) for s in(-1,1)];heap(m,(0,.28,0),.80,.22,.60,0x3a2a1c,0x6a5034,2);rn=random.Random(3)
    for i in range(13):x,z=rn.uniform(-.62,.62),rn.uniform(-.44,.44);h=rn.uniform(.25,.62);flw(m,(x,.42,z),(0x8a7af0,0xf4f0ff,0x60d8d0,0xf08ad0)[i%4],3.0,h,i);[lf(m,(x,.42,z),(math.sin(a+i),.9,math.cos(a+i)),(0,1,0),.26,.07,0x1f5a3a,0x5ac07a) for a in(0,2.1,4.2)]
    return m
def gd_tree():         # it has never seen the sun, and has grown anyway
    m=M_('gd_tree');trunk(m,[(0,-.05,0),(.08,.8,.04),(-.06,1.6,0),(.04,2.4,.03)],.17,.09,0x5a5a62,0xc8c4c0);[trunk(m,[(.0,1.7+.2*i,0),(.42*math.sin(a),2.3+.2*i,.42*math.cos(a)),(.85*math.sin(a),2.75+.18*i,.85*math.cos(a))],.055,.018,0x5a5a62,0xc8c4c0,6) for i,a in enumerate((.4,2.0,3.6,5.1))];[tuft(m,x,y,z,s,0x3a7a8a,0xb8f0e0,.72,i+2) for i,(x,y,z,s) in enumerate(((0,3.1,0,.78),(.55,2.85,.45,.50),(-.60,2.95,.15,.52),(.15,2.8,-.62,.50),(-.25,2.75,.60,.42)))];[(lit3(m,ball(m,.055,flat3(0xfff0b0),M=TR(x,y,z),seg=7,rows=5) or m.parts[-1][0],254)) for x,y,z in((.5,2.45,.6),(-.7,2.5,.35),(.2,2.35,-.75),(-.15,2.3,.8))];return m
def gd_trellis():
    m=M_('gd_trellis');[bar3(m,(-1.6+.53*i,.02,.08),(-1.6+.53*i,3.5,.08),.030,0x8a7a5a,5) for i in range(7)];[bar3(m,(-1.7,.45+.55*j,.10),(1.7,.45+.55*j,.10),.026,0x8a7a5a,5) for j in range(6)]
    for i,(x,h) in enumerate(((-1.2,3.3),(-.2,2.6),(.7,3.5),(1.4,2.2))):Q=stem(m,[(x,0,.16),(x+.25,h*.35,.18),(x-.2,h*.7,.17),(x+.1,h,.16)],.05,i,0x2a4a3a,0x6a9a6a);leafy(m,Q,34,.24,i+3,V3(0,0,1),(0x1f5a4a,0x5ab890));[(lit3(m,ball(m,.075,lambda co,n,t:lerp(C(0xa070ff),C(0xf0e0ff),sstep(-.3,.9,n.z)),M=TR(*(Q[k]+V3(.10,0,.12))),seg=8,rows=6) or m.parts[-1][0],254)) for k in(5,9)]
    return m
def gd_lamp():         # a flower as tall as a man, that shines
    m=M_('gd_lamp');Q=stem(m,[(0,0,0),(.12,.8,.05),(.05,1.6,.0),(.25,2.15,.12)],.075,2,0x2a5a4a,0x7ac0a0);[lf(m,(.02,.05,0),(math.sin(a),1.0,math.cos(a)),(0,1,0),.95,.24,0x1f5a4a,0x5ab890) for a in(0,1.3,2.5,3.8,5.0)]
    for i in range(7):a=TAU*i/7;b=V3(.25,2.15,.12);d=V3(math.sin(a),0,math.cos(a));m.loft([[b+d*r+V3(-d.z*w,y,d.x*w),b+d*(r+.03)+V3(0,y-.02,0),b+d*r+V3(d.z*w,y,-d.x*w)] for r,y,w in((.05,.02,.05),(.24,-.10,.14),(.34,-.38,.13),(.30,-.60,.02))],lambda co,n,t:lerp(C(0xfff4c0),C(0xf080c0),sstep(1.9,1.55,co.y)),closed=False,caps=False,angle=60);m.parts[-1][0];lit3(m,m.parts[-1][0],254);m.loft([[b+d*r*.98+V3(d.z*w,y,-d.x*w),b+d*(r+.02)*.98+V3(0,y-.02,0),b+d*r*.98+V3(-d.z*w,y,d.x*w)] for r,y,w in((.05,.02,.05),(.24,-.10,.14),(.34,-.38,.13),(.30,-.60,.02))],lambda co,n,t:C(0xfff0b0),closed=False,caps=False,angle=60);lit3(m,m.parts[-1][0],254)
    lit3(m,ball(m,.10,flat3(0xffffff),M=TR(.25,1.88,.12),seg=9,rows=6) or m.parts[-1][0],253);return m
def gd_basin():m=M_('gd_basin');bowl(m,(0,0,0),.85,.42,0xb8b0a0,None,20,.12,0x3a8a7a);ro(m,[(.16,.1),(.10,.5),(.18,.80),(.10,.86)],(0,0,0),0,12,SZ(),zone=0);bowl(m,(0,.84,0),.40,.16,0xb8b0a0,None,16,.06,0x5ab0a0);[lf(m,(.45*math.sin(a),.37,.45*math.cos(a)),(math.sin(a),.02,math.cos(a)),(0,1,0),.22,.20,0x2a6a3a,0x6ac05a) for a in(.5,2.2,4.4)];[lf(m,(x,.42,z),(dx,-.8,dz),(dx,.3,dz),.42,.09,0x2a5a3a,0x5a9a5a) for x,z,dx,dz in((.8,.2,1,.2),(.7,-.4,.8,-.5),(-.8,.1,-1,.1),(-.6,.5,-.6,.7),(.1,.82,.1,1))];return m
# ================================================================ rooms: a robbers' fort =====================================
def ft_rack():         # what they carry, on the wall
    m=M_('ft_rack');[box_(m,(2.8,.12,.12),(0,y,.07),0x5a3c26) for y in(1.0,2.0)];[box_(m,(.12,1.5,.09),(s*1.3,1.5,.05),0x6a4a2e) for s in(-1,1)]
    for i in range(4):
        x=-1.0+.36*i
        if i%2:tb(m,[(x,.35,.18),(x,2.7,.15)],.022,0x8a6238,6,1,TM(0x8a6238));plate(m,[(-.05,0),(.05,0),(.06,.16),(0,.36),(-.06,.16)],-.012,.012,irn(0xa8acb8,1.3),M=TR(x,2.68,.15),bevel=.008)
        else:plate(m,[(-.045,0),(.045,0),(.04,.95),(0,1.08),(-.04,.95)],-.010,.010,irn(0xb8bcc8,1.3),M=TR(x,1.05,.17),bevel=.008);box_(m,(.26,.05,.05),(x,1.05,.17),BR,paint=brs());tb(m,[(x,1.03,.17),(x,.80,.17)],.022,0x4a2a1a,6,1,TM(0x4a2a1a))
    tb(m,[(.42,.55,.18),(.42,1.95,.16)],.024,0x8a6238,6,1,TM(0x8a6238));plate(m,[(0,-.10),(.20,-.20),(.26,0),(.20,.20),(0,.10)],-.02,.02,irn(0xa8acb8,1.3),M=TR(.42,1.78,.16),bevel=.010);shield_(m,TR(.92,1.55,.14),.40,0x2f4a6a);tb(m,[(1.28,1.1,.16),(1.42,1.5,.16),(1.28,1.95,.16)],.020,0x7a4a2a,5,5,TM(0x7a4a2a)) if 0 else None;return m
def ft_bunk():
    m=M_('ft_bunk');[box_(m,(.10,1.75,.10),(x,.87,z),0x5a3c26) for x in(-.95,.95) for z in(-.42,.42)]
    for y,c in((.42,0x7a3a30),(1.28,0x3a5a6a)):box_(m,(1.95,.08,.86),(0,y,0),0x6a4a2e);box_(m,(1.80,.12,.76),(0,y+.09,0),0,paint=CL(0xc8b88a),bev=.03);box_(m,(1.15,.10,.82),(.30,y+.16,.01),0,paint=CL(c),bev=.03);box_(m,(.36,.12,.52),(-.72,y+.18,0),0,paint=CL(0xe0d8c4),bev=.04)
    [box_(m,(.06,.05,.05),(.95,.7+.28*i,.5),0x6a4a2e) for i in ()];lad_(m,(1.02,0,.46),1.7);return m
def lad_(m,p,h):[tb(m,[(p[0]-.18*s,p[1],p[2]+.12),(p[0]-.18*s,p[1]+h,p[2])],.026,0x7a5636,6,1,TM(0x7a5636)) for s in(-1,1)];[tb(m,[(p[0]-.18,p[1]+.25+.28*i,p[2]+.10-.018*i),(p[0]+.18,p[1]+.25+.28*i,p[2]+.10-.018*i)],.018,0x8a6644,5,1,TM(0x8a6644)) for i in range(int((h-.2)/.28))]
def ft_table():        # the game was not finished
    m=M_('ft_table');box_(m,(1.7,.09,.95),(0,.78,0),0x7a5636,bev=.02);[bar3(m,(s*.7,0,z*.42),(s*.62,.76,-z*.30),.045,0x5a3c26,6) for s in(-1,1) for z in(-1,1)];[(box_(m,(.36,.05,.36),(x,.45,z),0x6a4a2e),[box_(m,(.05,.44,.05),(x+a,.22,z+b),0x5a3c26) for a in(-.13,.13) for b in(-.13,.13)]) for x,z in((-.5,.82),(.55,.78),(.1,-.80))]
    for x,z in((-.45,.2),(.35,.25),(.05,-.25)):ro(m,[(0,0),(.055,0),(.06,.14),(.05,.14),(.045,.02),(0,.02)],(x,.825,z),0x8a6238,9,TM(0x8a6238))
    [m.box((.05,.05,.05),flat3(0xf4ecd8),bevel=.006,segs=1,M=TR(x,.85,z)@RY(a)) for x,z,a in((-.05,.08,.4),(.08,.02,1.1))];[ro(m,[(0,0),(.028,0),(.028,.007),(0,.007)],(.15+.05*math.sin(i*2.4),.825+.007*(i%4),.12+.05*math.cos(i*2.4)),GOLD,8,GOLDP()) for i in range(9)];candle(m,(-.70,.825,-.25),.14,.036);[m.box((.075,.004,.11),flat3((0xf4ecd8,0x8a2a2a)[i%2]),bevel=0,M=TR(-.55+.09*i,.829,-.12)@RY(-.3+.2*i),ao=0) for i in range(4)];box_(m,(.05,.012,.22),(.6,.835,-.2),IR,RY(.7),paint=irn(0xb8bcc8));return m
def ft_loot():m=M_('ft_loot');box_(m,(.9,.55,.65),(-.35,.28,0),0x8a6238,bev=.02);box_(m,(.7,.50,.6),(.50,.25,.12),0x7a5636,RY(.3),.02);m.lathe([(0,0),(.26,0),(.32,.20),(.26,.42),(.12,.50),(.15,.58),(0,.56)],14,CL(0xb89868),M=TR(-.30,.55,.05),angle=60);ro(m,[(0,0),(.09,0),(.13,.12),(.06,.24),(.05,.30),(.08,.32),(0,.32)],(.42,.50,.10),GOLD,12,GOLDP());ro(m,[(0,0),(.08,0),(.03,.04),(.025,.12),(.09,.20),(.10,.28),(.085,.28),(0,.18)],(.70,.50,.22),0xc8ccd8,12,irn(0xc8ccd8,1.3));m.tube([V3(-.75+.0,.30,.36)]*2,.01,4,brs()) if 0 else None;[ro(m,[(0,0),(.032,0),(.032,.008),(0,.008)],(.05+.22*math.sin(i*2.4)*math.sqrt(i/16),.004,.62+.2*math.cos(i*2.4)*math.sqrt(i/16)),GOLD,8,GOLDP()) for i in range(16)];cloth_=CL(0x6a2a5a);m.tube(spline([V3(-.80,.56,.30),V3(-.4,.60,.36),V3(.05,.40,.40),V3(.30,.06,.52)],4),lambda u:.09*(1-.3*u),8,cloth_,angle=60);return m
# ================================================================ rooms: sand ================================================
def sd_drift():m=M_('sd_drift');heap(m,(0,-.03,.05),1.7,.80,1.15,0xa87a40,0xf4d898,4);heap(m,(1.0,-.03,.45),.95,.36,.8,0xa87a40,0xf4d898,7);ro(m,[(.13,.03),(.20,.16),(.245,.32),(.225,.46),(.125,.56),(.16,.66),(.14,.67),(.095,.60)],(-.9,.10,.75),0x9a5434,12,wd(0x9a5434),RZ(1.1));return m
def sd_sarc():         # stands against the wall, and looks at you
    m=M_('sd_sarc');c=[0x2a6a7a,0xd9a441,0x8a2a26];P=[(0,0,.30),(.25,.10,.36),(1.0,.44,.42),(1.55,.56,.46),(1.95,.42,.44),(2.25,.36,.44),(2.62,.30,.40),(2.80,.14,.28)]
    m.loft([[V3(w_*x,y,.05+d*z) for x,z in((-1,0),(-.86,.7),(-.45,1),(.45,1),(.86,.7),(1,0))] for y,w_,d in((.0,.34,.42),(.25,.38,.46),(1.0,.50,.52),(1.6,.62,.58),(1.95,.50,.56),(2.10,.38,.54),(2.45,.42,.58),(2.72,.32,.46),(2.82,.10,.25))],lambda co,n,t:C(c[1] if co.y>1.98 or int(co.y*5)%3==0 else c[0] if int(co.y*5)%3==1 else c[2])*lerp(.66,1.10,sstep(-.5,.9,n.z+n.y*.4)),angle=30)
    face_=tag(lambda co,n,t:C(0xe8b860)*lerp(.7,1.1,sstep(-.4,.9,n.z)),6);m.lathe([(0,-.19),(.11,-.15),(.17,-.02),(.16,.12),(.09,.20),(0,.21)],14,face_,M=TR(0,2.36,.60)@Matrix.Diagonal((1.45,1.30,.62,1)),angle=60);[m.box((.105,.030,.01),flat3(0x141014),bevel=0,M=TR(s*.095,2.40,.705)@RY(s*.25),ao=0) for s in(-1,1)];m.box((.10,.018,.01),flat3(0x5a2a1a),bevel=0,M=TR(0,2.23,.695),ao=0);[tb(m,[(s*.46,1.62,.50),(s*.20,1.35,.68),(-s*.14,1.55,.70)],.055,0xe8b860,7,4,face_) for s in(-1,1)];tb(m,[(-.14,1.55,.72),(-.22,1.86,.72),(-.12,1.95,.70)],.022,0x2a6a7a,6,4,irn(0x2a6a7a));tb(m,[(.14,1.55,.72),(.24,1.95,.70)],.022,0xd9a441,6,1,GOLDP());sb(m,(1.25,.16,.85),(0,.02,.42));return m
def sd_glyph():        # a wall of writing, cut and painted
    m=M_('sd_glyph');rn=random.Random(7);sb(m,(3.5,3.0,.10),(0,1.95,.03),k=1.0,bev=.03);c=(0x2a6a7a,0x8a2a26,0xc88a2a,0x2a2420)
    F=lambda pts,col:(m.mesh([V3(x,y,.088) for x,y in pts],[tuple(range(len(pts)))],flat3(col),ao=0),orient(m.parts[-1][0],V3(0,0,1)))
    for i in range(6):
        x=-1.42+.57*i;[F([(x+.26,.55),(x+.275,.55),(x+.275,3.35),(x+.26,3.35)],0x5a4a3a)] if i<5 else None
        for j in range(8):
            y=3.12-.345*j;q=rn.randrange(6);k=c[rn.randrange(4)]
            if q==0:m.lathe([(0,0),(.10,0)],12,flat3(k),M=TR(x,y,.088)@RX(math.pi/2),caps=False,ao=0);orient(m.parts[-1][0],V3(0,0,1))
            elif q==1:F([(x-.13,y-.06),(x+.13,y-.06),(x+.13,y-.02),(x-.13,y-.02)],k);F([(x-.08,y+.03),(x+.08,y+.03),(x,y+.12)],k)
            elif q==2:[F([(x-.13+.10*s,y-.10),(x-.09+.10*s,y-.10),(x-.09+.10*s,y+.10),(x-.13+.10*s,y+.10)],k) for s in range(3)]
            elif q==3:F([(x-.13,y),(x,y+.09),(x+.13,y),(x,y-.09)],k);F([(x-.035,y),(x,y+.035),(x+.035,y),(x,y-.035)],0xf4e8d0) if 0 else None
            elif q==4:F([(x-.10,y-.11),(x+.02,y-.11),(x+.02,y+.02),(x+.10,y+.09),(x+.04,y+.12),(x-.05,y+.06)],k)
            else:F([(x-.12,y-.10),(x+.12,y-.10),(x+.08,y-.04),(x-.08,y-.04)],k);F([(x-.02,y-.04),(x+.02,y-.04),(x+.02,y+.12),(x-.02,y+.12)],k)
    return m
def sd_jars():m=M_('sd_jars');[ (urn(m,p,s,c,b)) for p,s,c,b in(((0,0,0),1.5,0xe0c890,0x2a6a7a),((.56,0,.16),1.05,0xc88a5a,0x8a2a26),((-.50,0,.20),1.2,0xd8b878,0xc88a2a))];[ball(m,.11*s,tag(lambda co,n,t:C(0xe0c890)*lerp(.7,1.1,sstep(-.5,.9,n.y)),0),M=TR(x,y,z)@Matrix.Diagonal((1,1.3,1.1,1)),seg=10,rows=7) for x,y,z,s in((0,1.10,0,1.3),(.56,.78,.16,1.0),(-.50,.88,.20,1.1))];return m
# ================================================================ rooms: crystal =============================================
CRY=lambda c0=0x6a2ab8,c1=0xf0c8ff:tag(lambda co,n,t:lerp(C(c0),C(c1),sstep(-.4,.95,n.y*.55+n.z*.5+.3*noise(co,1.6))),0)
def cr_cluster():
    m=M_('cr_cluster');rk(m,(0,-.1,0),(.80,.32,.70),4);P=[CRY(),CRY(0x2a5ab8,0xc8f0ff),CRY(0xa82a7a,0xffd0e8)]
    for i,(x,z,h,r,a,b) in enumerate(((0,0,2.1,.25,.05,0),(.34,.12,1.3,.19,-.34,.1),(-.32,.10,1.55,.20,.28,.05),(.08,.38,.9,.15,-.08,.46),(-.16,-.32,1.1,.16,.12,-.36),(.58,-.16,.7,.13,-.62,-.1),(-.60,.26,.6,.12,.66,.2),(.36,.44,.5,.10,-.5,.5))):shard(m,(x,.12,z),h,r,RZ(a)@RX(b),6,P[i%3]);i%3==0 and lit3(m,m.parts[-1][0],254)
    return m
def cr_vein():
    m=M_('cr_vein');P=[CRY(),CRY(0x2a5ab8,0xc8f0ff)];rn=random.Random(4)
    for i in range(17):t=i/16;x=-1.5+3.0*t+rn.uniform(-.1,.1);y=.9+2.4*t+.35*math.sin(t*7);h=rn.uniform(.35,.95);shard(m,(x,y,-.10),h,.075+.10*h,RX(math.pi/2-rn.uniform(.1,.7))@RZ(rn.uniform(-.8,.8)),6,P[i%2]);i%4==0 and lit3(m,m.parts[-1][0],254)
    [rk(m,(-1.5+3.0*t,.62+2.4*t+.35*math.sin(t*7),-.02),(.34,.24,.16),i+2) for i,t in enumerate((.05,.25,.45,.65,.85))];return m
def cr_geode():        # a stone, broken open
    m=M_('cr_geode');M=TR(0,.62,0)@RX(.75)@RY(.2);m.lathe([(0,-.66),(.42,-.54),(.68,-.20),(.74,.06),(.70,.10),(.60,.06),(.52,-.18),(.30,-.36),(0,-.42)],16,RZK(),M=M,zone=0,deform=lambda v,a:v*(1+.06*math.sin(a*4)),angle=40);rn=random.Random(2)
    for i in range(26):a=i*2.4;r=.56*math.sqrt((i+.5)/26);y=-.40+.62*(r/.6)**2*.62;d=V3(-math.sin(a)*r*1.1,1,-math.cos(a)*r*1.1).normalized();q=V3(0,1,0).rotation_difference(d).to_matrix().to_4x4();m.lathe([(.055,0),(.060,.10),(.038,.19),(0,.25)],6,CRY(),M=M@TR(r*math.sin(a),y,r*math.cos(a))@q,angle=20);i%5==0 and lit3(m,m.parts[-1][0],254)
    rk(m,(.62,-.05,.42),(.26,.18,.24),6);return m
# ================================================================ the last chamber ===========================================
def ht_seat():         # a throne of stone
    m=M_('ht_seat');[sb(m,(3.6-.7*i,.24,2.6-.5*i),(0,.12+.24*i,.1-.12*i),k=1-.03*i) for i in range(2)];y=.48;sb(m,(1.5,.62,1.15),(0,y+.31,0),k=.95);sb(m,(1.7,2.9,.42),(0,y+1.45,-.62),k=1.0,bev=.06);[sb(m,(.32,.62,1.2),(s*.78,y+.90,.02),k=1.05,bev=.05) for s in(-1,1)];[sb(m,(.40,3.3,.5),(s*1.0,y+1.65,-.66),k=.9,bev=.05) for s in(-1,1)];[ro(m,[(.20,0),(.10,.30),(0,.62)],(s*1.0,y+3.28,-.66),0,4,SZ(),RY(.785),0,20) for s in(-1,1)];box_(m,(1.05,.10,.9),(0,y+.66,.08),0,paint=CL(0x6a2430),bev=.03);spiral(m,(0,y+2.25,-.40),.36,2.5,.034);skull(m,(0,y+2.95,-.42),1.6);return m
def ht_tomb():         # a king's box, its lid pushed over
    m=M_('ht_tomb');sb(m,(3.0,.22,1.9),(0,.11,0));sb(m,(2.6,.95,1.4),(0,.68,0),k=.95,bev=.05);[spiral(m,(x,.70,.715),.24,2.2,.024) for x in(-.75,0,.75)];sb(m,(2.8,.24,1.6),(.55,1.28,.42),RY(.22)@RX(.10),k=1.08,bev=.05);dark(m,[(0,0)]*3,0) if 0 else None;m.box((2.2,.02,1.0),flat3(BLACK),bevel=0,M=TR(0,1.165,0),ao=0);skull(m,(-1.0,1.15,-.30),1.5,RY(.7));return m
def ht_grave():        # open
    m=M_('ht_grave');m.box((1.25,.02,2.3),flat3(BLACK),bevel=0,M=TR(0,.03,0),ao=0);[heap(m,(s*.95,-.03,.1),.42,.30,1.25,0x3a2e24,0x7a6248,s+3) for s in(-1,1)];heap(m,(0,-.03,1.38),.7,.22,.34,0x3a2e24,0x7a6248,6);sb(m,(.95,1.35,.24),(0,.60,-1.35),RX(-.08)@RZ(.05),k=1.05,bev=.05);spiral(m,(0,.86,-1.215),.24,2.2,.020);return m
def ht_lamp():         # a tall fire
    m=M_('ht_lamp');sb(m,(1.05,.20,1.05),(0,.10,0));[tb(m,[(.42*math.sin(a),.20,.42*math.cos(a)),(.16*math.sin(a),1.1,.16*math.cos(a)),(.42*math.sin(a),1.95,.42*math.cos(a))],.045,IR,7,5,irn()) for a in [TAU*i/4+.785 for i in range(4)]];m.tube([V3(.175*math.sin(a),1.12,.175*math.cos(a)) for a in [TAU*i/12 for i in range(13)]],.034,6,brs(),angle=60);ro(m,[(0,1.72),(.25,1.74),(.50,1.96),(.58,2.18),(.60,2.24),(.54,2.24),(.48,2.10),(0,2.02)],(0,0,0),0x4a4450,16,irn(0x4a4450));[rocky(m,(.36*math.sin(i*2.4)*math.sqrt(i/9),2.06,.36*math.cos(i*2.4)*math.sqrt(i/9)),(.13,.09,.12),0x2a2222,i,6,4) for i in range(10)];return m
def ht_face():         # the wall itself, looking down: five wide
    m=M_('ht_face');zz=SZ(.52,1.14,.16);P=tag(zz,2);m.lathe([(0,-2.0),(1.05,-1.75),(1.75,-.75),(1.85,.45),(1.55,1.45),(.85,2.0),(0,2.15)],22,P,M=TR(0,2.3,.0),zone=0,deform=lambda v,a:V3(v.x,v.y,max(-.05,v.z*.42)),angle=60)
    [m.box((1.15,.34,.42),P,bevel=.08,segs=1,M=TR(s*.78,3.02,.72)@RZ(s*.16),zone=0) for s in(-1,1)];m.loft([[V3(x*w,y,.62+d*z) for x,z in((-1,0),(0,1),(1,0))] for y,w,d in((2.95,.17,.18),(2.4,.26,.36),(1.95,.40,.50),(1.80,.34,.20))],P,zone=0,angle=30);[m.lathe([(0,0),(.36,.0),(.40,-.05)],12,flat3(BLACK),M=TR(s*.76,2.62,.765)@RX(math.pi/2)@Matrix.Diagonal((1.05,1,.55,1)),angle=60,ao=0) for s in(-1,1)];[(lit3(m,ball(m,.12,flat3(0xff9a3a),M=TR(s*.76,2.60,.80),seg=9,rows=6) or m.parts[-1][0],253)) for s in(-1,1)]
    m.box((1.35,.05,.03),flat3(BLACK),bevel=0,M=TR(0,1.30,.80),ao=0);m.loft([[V3(x*w,1.345+y,.60+d*z) for x,z in((-1,0),(-.5,1),(0,.92),(.5,1),(1,0))] for y,w,d in((0,.72,.26),(.09,.62,.24),(.17,.36,.16))],P,zone=0,angle=30);m.loft([[V3(x*w,1.255-y,.60+d*z) for x,z in((-1,0),(-.5,1),(0,1),(.5,1),(1,0))] for y,w,d in((.17,.40,.18),(.09,.60,.25),(0,.70,.26))],P,zone=0,angle=30);[tb(m,[(s*1.05,2.75,.80),(s*1.25,2.2,.66),(s*1.0,1.55,.72)],.03,0,5,4,flat3(0x3a3430)) for s in(-1,1)];return m
def ht_engine():       # what the pipes were for
    m=M_('ht_engine');K=0x5a6470;ro(m,[(0,0),(1.5,0),(1.55,.14),(1.35,.30),(1.25,.45),(0,.45)],(0,0,0),K,22,irn(K,1.0));lit3(m,ball(m,.86,lambda co,n,t:lerp(C(0x1a7ab0),C(0xe8ffff),sstep(-.5,.9,n.y*.4+n.z*.5+.5*noise(co,2.4))),M=TR(0,1.75,0),seg=22,rows=14) or m.parts[-1][0],253)
    for i in range(6):a=TAU*i/6;tb(m,[(1.15*math.sin(a),.40,1.15*math.cos(a)),(1.28*math.sin(a),1.5,1.28*math.cos(a)),(.75*math.sin(a),2.85,.75*math.cos(a)),(.30*math.sin(a),3.2,.30*math.cos(a))],.085,BR,8,5,brs())
    [m.tube([V3(r*math.sin(a),y,r*math.cos(a)) for a in [TAU*i/26 for i in range(27)]],.075,7,irn(0x7a8490),angle=60) for y,r in((1.10,1.26),(1.75,1.26),(2.40,1.02))];ro(m,[(.45,0),(.50,.12),(.34,.30),(.30,1.3),(.36,1.4)],(0,3.1,0),K,16,irn(K));[gear(m,(1.45*math.sin(a),.95,1.45*math.cos(a)-.06),.42,10,.12,0x9a6a3a,i*.3) for i,a in enumerate((-.7,.7))];return m
def ht_cage():m=M_('ht_cage');box_(m,(2.3,.14,2.3),(0,.07,0),0x4a3424);cagew(m,(0,.10,0),2.2,2.5,0x5a5058,0,0,8,.030);ro(m,[(.06,0),(.09,.05),(.07,.18),(.10,.22)],(0,2.6,0),IR,8,irn());straw(m,(.1,.13,-.1),.8,.7,5);box_(m,(.16,.24,.08),(.30,1.25,1.14),BR,paint=brs(),bev=.02);return m
def ht_bell():         # one bell, on its frame
    m=M_('ht_bell')
    for s in(-1,1):[bar3(m,(s*1.55,-.05,z),(s*1.15,3.3,z*.3),.13,0x4a3424,8) for z in(-.8,.8)];box_(m,(.20,.22,2.1),(s*1.52,.14,0),0x4a3424,bev=.03)
    box_(m,(3.1,.30,.34),(0,3.32,0),0x5a4030,bev=.04);bigbell(m,(0,1.62,0),.80);ro(m,[(.11,0),(.11,.5)],(0,2.75,0),IR,8,irn());return m
def ht_root():         # it came down through the roof, and went on
    m=M_('ht_root');B=lambda co,n,t:lerp(C(0x2a2018),C(0x8a7450),sstep(-.6,.9,n.y*.4+n.z*.5+.2))*(1+.20*noise(co,2.2));K=6
    for i in range(K):a=TAU*i/K;m.tube(spline([V3(2.3*math.sin(a),-.15,2.3*math.cos(a)),V3(1.2*math.sin(a+.2),.40,1.2*math.cos(a+.2)),V3(1.02*math.sin(a+.5),1.5,1.02*math.cos(a+.5)),V3(.72*math.sin(a+1.1),3.0,.72*math.cos(a+1.1)),V3(.70*math.sin(a+1.5),4.5,.70*math.cos(a+1.5))],5),lambda u:lerp(.10,.30,sstep(0,.32,u)),8,tag(B,3),angle=60)
    lit3(m,ball(m,.72,lambda co,n,t:lerp(C(0x7ad86a),C(0xf8ffd0),sstep(-.2,.9,n.y+.3*noise(co,3))),M=TR(0,1.85,0)@Matrix.Diagonal((1,1.35,1,1)),seg=16,rows=11) or m.parts[-1][0],253);return m
def ht_step():m=M_('ht_step');sb(m,(3.2,.55,3.2),(0,.20,0),bev=.08);sb(m,(2.7,.14,2.7),(0,.52,0),k=1.08,bev=.04);return m      # a dry place to stand
def ht_pier():         # holds the roof up
    m=M_('ht_pier');sb(m,(1.5,.36,1.5),(0,.18,0),bev=.05);[sb(m,(1.06,.66,1.06),(0,.69+.66*i,0),RY(.02*(-1)**i),k=(.95,1.02,.92,1.0,.96)[i],bev=.05) for i in range(5)];sb(m,(1.5,.40,1.5),(0,4.18,0),k=1.05,bev=.05);return m
def ht_pier0():        # does not
    m=M_('ht_pier0');sb(m,(1.5,.36,1.5),(0,.18,0),bev=.05);sb(m,(1.06,.60,1.06),(0,.66,0),k=.95,bev=.05);[sb(m,(s,s*.72,s*.9),(x,s*.30,z),RY(a)@RZ(b),bev=.05) for x,z,s,a,b in((1.25,.5,.85,.4,.2),(-1.1,.9,.75,1.1,-.25),(.4,1.5,.9,.2,.15),(-.9,-1.1,.6,.7,.3),(1.5,-.8,.5,.3,.1),(1.9,1.4,.4,.9,.4))];return m
