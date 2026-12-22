# The landmarks of the eighteen towns of the home lands (Build 16.40). They stand on roofs, gates and older foundations that places.js,
# towns.js and the kits build, so each starts where the plain one in js/civic.js starts and is as big.
from p_civic import *
PEARL=0xffefcd
def tower(m,n,prof,c,trim=None,kind=0):m.loft([ng(n,r,y) for r,y in prof],(ST(c) if kind==0 else wd(c)),angle=20,caps=False);[m.tube([V3(r*math.sin(TAU*(i+.5)/n),y,r*math.cos(TAU*(i+.5)/n)) for r,y in prof],.085,6,irn(trim,1.0),angle=50) for i in range(n)] if trim else None
def band(m,n,r,y,h,c,metal=1):m.loft([ng(n,r,y),ng(n,r+.09,y+h*.25),ng(n,r+.09,y+h*.75),ng(n,r,y+h)],irn(c,1.0) if metal else ST(c),caps=False,angle=20)
def clock(m,M,r,hour=1.2,minute=.6):                          # a clock face on M's xy plane, facing +z
    ro(m,[(r*1.02,-.05),(r*1.12,.0),(r*1.12,.12),(r*1.0,.16),(r*.96,.08)],(0,0,0),0,32,irn(GOLD,1.2),M@RX(math.pi/2),caps=False);ob=ro(m,[(r*.98,.07),(0,.08)],(0,0,0),0,32,lambda co,n,t:C(0xfff6e0)*lerp(.92,1.0,sstep(-1,1,n.y)),M@RX(math.pi/2),ao=0);m.tube([M@V3(r*.72*math.sin(a),r*.72*math.cos(a),.09) for a in [TAU*i/32 for i in range(33)]],.018,4,flat3(0x8a6a3a),angle=60)
    for i in range(12):a=TAU*i/12;m.box((.075 if i%3 else .12,.26 if i%3 else .36,.02),flat3(INK if i%3 else RED),bevel=0,M=M@RZ(-a)@TR(0,r*.84,.095),ao=0)
    for a,L,w,c in((hour*TAU/12,r*.50,.11,INK),(minute*TAU,r*.76,.075,INK)):m.loft([[M@RZ(-a)@V3(x*w*q,y,z) for x,z in((-1,.10),(1,.10),(1,.13),(-1,.13))] for y,q in((-r*.12,1.0),(0,1.0),(L*.72,.8),(L*.78,1.7),(L,.05))],flat3(c),angle=30,ao=0)
    ro(m,[(.16,.10),(.14,.18),(0,.20)],(0,0,0),0,12,brs(),M@RX(math.pi/2))
def t_salt():
    m=M_('t_salt');X=TR(-1.9,0,1.9);n=8;C0=0x2a5a92;q=M_('q')
    def at(f):                                                 # everything built about the tower's own middle, then moved
        f();[None]
    m._base=X
    P=lambda L:[X@p for p in L];tw=[(2.42,9.6),(2.36,10.4),(2.30,15.6)];m.loft([P(ng(n,r,y)) for r,y in tw],wd(C0,.60,1.16,.08),angle=20,caps=False);[m.tube(P([V3((r+.02)*math.sin(TAU*(i+.5)/n),y,(r+.02)*math.cos(TAU*(i+.5)/n)) for r,y in tw]),.13,7,irn(0x3f8a7c,1.0),angle=50) for i in range(n)]
    for y,h in((10.6,.22),(13.0,.18),(15.3,.30)):m.loft([P(ng(n,2.36,y)),P(ng(n,2.50,y+h*.25)),P(ng(n,2.50,y+h*.75)),P(ng(n,2.36,y+h))],brs(),caps=False,angle=20)
    for i in range(n):
        M=X@RY(TAU*i/n);win(m,M@TR(0,14.2,2.32*math.cos(math.pi/n)+.02),.56,.90,0xf0e6cc,1,None,1,1);[m.box((1.35,.05,.03),wd(hx(C0,.8)),bevel=0,M=M@TR(0,10.95+.42*k,2.37*math.cos(math.pi/n)+.012)) for k in range(5)]
    m.loft([P(ng(n,2.35,15.5)),P(ng(n,3.2,15.95)),P(ng(n,3.24,16.10)),P(ng(n,.2,16.12))],wd(0xc89a5a),angle=20,caps=False);[m.tube(spline([X@RY(TAU*(i+.5)/n)@V3(0,14.7,2.36),X@RY(TAU*(i+.5)/n)@V3(0,15.4,2.6),X@RY(TAU*(i+.5)/n)@V3(0,15.95,3.1)],3),.08,6,wd(0xf0e6cc),angle=60) for i in range(n)]
    s=2.30;m.loft([[X@V3(x*k,y,z*k) for x,z in((-s,-s+.45),(-s+.45,-s),(s-.45,-s),(s,-s+.45),(s,s-.45),(s-.45,s),(-s+.45,s),(-s,s-.45))] for y,k in((16.1,1.02),(16.4,1.0),(20.3,1.0))],wd(C0,.60,1.16,.08),angle=20,caps=False)
    for i in range(4):
        M=X@RY(TAU*i/4);clock(m,M@TR(0,18.25,s+.03),1.72);ro(m,[(.20,0),(.22,.14),(.15,.26),(.14,3.45),(.20,3.60),(.22,3.78)],(0,0,0),0xfff2d8,12,None,M@TR(s-.12,16.4,s-.12),caps=False);[m.box((.9,.10,.06),brs(),bevel=.02,segs=1,M=M@TR(x,y,s+.03)@RZ(q)) for x,y,q in((-1.55,16.75,.78),(1.55,16.75,-.78),(-1.55,19.75,-.78),(1.55,19.75,.78))]
        [m.box((2*s-.3,.16,.12),brs(),bevel=.02,segs=1,M=M@TR(0,y,s+.02)) for y in(16.42,20.12)]
    CP=lambda co,nn,t:lerp(C(0x2a6a5c),C(0x7ad0b0),sstep(-.6,.95,nn.y*.8+nn.z*.35))*(1+.08*noise(co,1.6));m.loft([[X@V3(x*k,y,z*k) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))] for y,k in((20.15,2.55),(20.30,2.95),(20.52,2.95),(20.75,2.62))],brs(),angle=20,caps=False)
    m.loft([[X@V3(math.copysign(min(1,abs(1.42*math.sin(a))),math.sin(a))*k*(1 if y<22.5 else 1),y,math.copysign(min(1,abs(1.42*math.cos(a))),math.cos(a))*k) for a in [TAU*i/32 for i in range(32)]] for y,k in((20.70,2.72),(21.1,2.60),(21.9,2.15),(22.7,1.45),(23.3,.72),(23.7,.30))],CP,angle=40,caps=False);[m.tube([X@V3(sx*k,y+.03,sz*k) for y,k in((20.72,2.72),(21.1,2.60),(21.9,2.15),(22.7,1.45),(23.3,.72),(23.7,.30))],.09,6,brs(),angle=60) for sx in(-1,1) for sz in(-1,1)]
    for i in range(4):M=X@RY(TAU*i/4)@TR(0,21.75,2.18);ro(m,[(.44,-.6),(.46,.10),(.32,.18),(.30,.10)],(0,0,0),0,16,CP,M@RX(math.pi/2),caps=False);win_(m,ro(m,[(.31,.10),(0,.11)],(0,0,0),0xffe8a0,14,flat3(0xffe8a0),M@RX(math.pi/2),ao=0))
    p=X@V3(0,23.6,0);finial(m,tuple(p),1.1);tb(m,[X@V3(0,24.6,0),X@V3(0,27.6,0)],.075,GOLD,8,1,brs());M=X@TR(0,26.4,0);tb(m,[M@V3(-1.0,0,0),M@V3(1.0,0,0)],.05,GOLD,6,1,brs());tb(m,[M@V3(0,-.0,-1.0),M@V3(0,0,1.0)],.05,GOLD,6,1,brs())
    M=X@TR(0,27.35,0)@RY(.5);plate(m,[(-.80,.0),(-.62,-.26),(.55,-.26),(.86,.06),(.60,.02),(-.60,.02)],-.03,.03,irn(GOLD,1.2),M=M,bevel=.008);[m.loft([[M@V3(x,y,z) for y in(lo_,hi_)] for x,z in((x0,0),(x0+.05,.10),(x0+.34,.0))],irn(GOLD,1.2),closed=False,caps=False) for x0,lo_,hi_ in((-.42,.08,.78),(.02,.08,.92))];tb(m,[M@V3(-.42,.0,0),M@V3(-.42,.84,0)],.02,GOLD,5,1,brs());tb(m,[M@V3(.02,.0,0),M@V3(.02,.98,0)],.02,GOLD,5,1,brs())
    for i in range(4):                                         # signal flags down to the corners of the cornice
        a=TAU*(i+.5)/4;A=X@V3(0,25.6,0);B=X@V3(2.9*math.sin(a)*1.38,20.7,2.9*math.cos(a)*1.38);tb(m,[A,B],.018,CRM,4,1);[hang(m,tuple(A.lerp(B,(k+.6)/6.4)),.46,.50,(RED,PEARL,BLU,GOLD,JADE)[(k+i)%5],k+i,0,n=2) for k in range(6)]
    return m
def t_halwick():
    m=M_('t_halwick');CR=0xa03a48;n=8;tw=[(2.42,10.6),(2.34,11.6),(2.22,16.0)];tower(m,n,tw,CR,0xb8863a,1)
    for y,h in((11.2,.24),(15.4,.26)):band(m,n,2.32 if y<13 else 2.22,y,h,GOLD)
    for i in range(n):M=RY(TAU*i/n);(win(m,M@TR(0,13.4,2.30*math.cos(math.pi/n)+.0),.62,1.35,PEARL,1,None,1,1) if i%2==0 else [m.box((.85,1.9,.05),wd(hx(CR,1.18)),bevel=.02,segs=1,M=M@TR(0,13.4,2.30*math.cos(math.pi/n))),ro(m,[(.24,0),(.22,.05),(0,.07)],(0,0,0),0,14,brs(),M@TR(0,13.4,2.30*math.cos(math.pi/n)+.03)@RX(math.pi/2))])
    m.loft([ng(n,2.2,15.7),ng(n,3.45,16.35),ng(n,3.60,16.5),ng(n,3.60,16.72),ng(n,.2,16.74)],wd(0x8a5a38),angle=20,caps=False);[m.tube(spline([RY(TAU*(i+.5)/n)@V3(0,14.9,2.25),RY(TAU*(i+.5)/n)@V3(0,15.8,2.6),RY(TAU*(i+.5)/n)@V3(0,16.4,3.45)],4),.10,7,wd(0x6a4030),angle=60) for i in range(n)];rail(m,16.72,3.4,.72,n,0x6a4030,4);posts(m,16.72,2.85,3.35,PEARL,n,1,.15)
    bx(m,(5.0,.26,.26),(0,19.55,0),0x6a4030,bev=.03);bx(m,(.26,.26,5.0),(0,19.62,0),0x6a4030,bev=.03)
    for i in range(4):a=TAU*i/4;x,z=1.62*math.sin(a),1.62*math.cos(a);bigbell(m,(x,17.62,z),.98);tb(m,[(x,19.0,z),(x,19.5,z)],.10,IR,7,1,irn());m.tube([V3(x+.34*math.sin(b),19.12,z+.34*math.cos(b)) for b in [TAU*k/14 for k in range(15)]],.05,5,wd(0x6a4030),angle=60)
    band(m,n,3.02,20.0,.22,GOLD);roof8(m,20.15,4.15,3.7,CR,n,8,.22,1,GOLD,6,1.25)
    for i in range(4):M=RY(TAU*i/4)@TR(0,21.65,2.62);m.box((.85,.95,1.1),wd(PEARL),bevel=.02,segs=1,M=M@TR(0,0,-.35));win(m,M@TR(0,.02,.21),.42,.52,0x6a4030,1,None,1,1);[m.box((.74,.09,1.45),wd(CR),bevel=.02,segs=1,M=M@TR(s*.27,.68,-.28)@RZ(-s*.72)) for s in(-1,1)]
    tb(m,[(0,24.6,0),(0,27.0,0)],.06,GOLD,7,1,brs());M=TR(0,26.6,0)@RY(.4);plate(m,[(-.70,-.09),(.45,-.09),(.45,-.24),(.90,0),(.45,.24),(.45,.09),(-.70,.09),(-.92,.26),(-.92,-.26)],-.025,.025,irn(GOLD,1.2),M=M,bevel=.006);return m
def bird_(m,M,c=0xf4f2ea,s=1,wing=0,beak=0xe8a83a):
    M=M@Matrix.Scale(s,4);P=lambda co,n,t:C(c)*lerp(.66,1.06,sstep(-.7,.9,n.y));ro(m,[(0,-.30),(.09,-.22),(.17,-.02),(.14,.16),(.07,.25),(0,.27)],(0,0,0),c,12,P,M@RX(math.pi/2-.32),angle=60);ball(m,.095,P,M=M@TR(0,.19,.20),seg=10,rows=7);ro(m,[(.03,0),(0,.10)],(0,0,0),beak,5,flat3(beak),M@TR(0,.18,.28)@RX(math.pi/2));[ball(m,.016,flat3(0x1a1a20),M=M@TR(e*.075,.215,.245),seg=6,rows=4) for e in(-1,1)];plate(m,[(-.05,0),(.05,0),(.10,-.36),(-.10,-.36)],-.012,.012,lambda co,n,t:C(hx(c,.86)),M=M@TR(0,.02,-.20)@RX(1.15),bevel=0)
    for e in(-1,1):
        if wing:cloth(m,[[M@V3(e*(.10+.62*u),.10+.30*math.sin(u*2.4),.14-.34*v-.10*u) for v in(0,.5,1)] for u in(0,.33,.66,1)],hx(c,.94))
        else:ro(m,[(0,-.30),(.07,-.08),(.085,.06),(0,.16)],(0,0,0),hx(c,.9),8,lambda co,n,t:C(hx(c,.9))*lerp(.7,1.05,sstep(-.6,.9,n.y)),M@TR(e*.13,.04,-.02)@RX(math.pi/2-.32)@Matrix.Diagonal((.55,1,1,1)),angle=60)
def t_hollin():
    m=M_('t_hollin');PL=lambda co,n,t:C(0xf8f0dc)*lerp(.70,1.05,sstep(-.6,.8,n.y*.5+n.z*.4+.2))*(1+.03*noise(co,3));m.lathe([(1.66,5.0),(1.62,6.0),(1.58,10.1)],24,PL,caps=False);[band(m,24,1.60,y,.16,0x6a4630,0) for y in(6.1,7.6)];[m.box((.12,2.5,.06),wd(0x6a4630),bevel=.01,segs=1,M=RY(TAU*(i+.5)/8)@TR(0,7.4,1.60)) for i in range(0,8,2)]
    for r,y in((2.05,9.50),(1.95,8.18)):m.lathe([(1.55,y),(r,y),(r,y+.09),(1.55,y+.10)],24,wd(LTW),caps=False,angle=30);[tb(m,[RY(TAU*i/12)@V3(0,y-.34,1.60),RY(TAU*i/12)@V3(0,y-.02,r-.12)],.035,0x6a4630,5,1) for i in range(12)]
    for row,y in enumerate((8.72,10.0)):
        for i in range(8):M=RY(TAU*(i+.5*row)/8)@TR(0,y-.05 if row==0 else 9.86-.02,1.585);plate(m,[(-.17,-.22),(.17,-.22),(.17,.06),(.12,.17),(0,.22),(-.12,.17),(-.17,.06)],0,.03,flat3(0x2a2018),M=M@TR(0,-.02,0),bevel=0,ao=0) if row==0 else None;m.tube([M@V3(x,yy,.035) for x,yy in((-.20,-.24),(-.20,.06),(-.14,.19),(0,.25),(.14,.19),(.20,.06),(.20,-.24))],.035,5,wd(0x6a4630),angle=60) if row==0 else None
    m.lathe([(1.58,9.95),(1.80,10.1),(1.80,10.25),(1.6,10.3)],24,wd(0x6a4630),caps=False,angle=30);roof8(m,10.15,2.45,2.15,0xb8392e,12,7,.05,0,None,4,1.12);ro(m,[(.30,-.05),(.34,.06),(.22,.16),(.20,.60),(.30,.66),(.30,.74),(0,1.05)],(0,12.2,0),0xf4ead2,12);tb(m,[(0,13.1,0),(0,14.1,0)],.045,GOLD,6,1,brs());bird_(m,TR(0,14.32,0)@RY(.9),GOLD,1.15,1,GOLD)
    for a,y,r,w in((.5,9.60,1.84,0),(1.7,9.60,1.86,0),(3.1,8.28,1.80,0),(4.2,9.60,1.84,0),(5.4,8.28,1.80,0),(2.4,11.2,1.65,1)):bird_(m,TR(r*math.sin(a),y+.20,r*math.cos(a))@RY(a+(.3 if w else 0)),(0xf6f4ee,0xd0ccc8)[int(a)%2],.86,w)
    for s in(-1,1):tb(m,[(s*.20,5.2,2.35),(s*.18,9.5,1.82)],.035,0x7a5a38,5,1)
    for i in range(12):y=5.35+.34*i;z=2.35-.53*(y-5.2)/4.3;tb(m,[(-.20,y,z),(.20,y,z)],.022,LTW,5,1)
    return m
def t_gullsend():
    m=M_('t_gullsend');W0=wd(0x7a4630);tb(m,[(0,3.2,0),(0,8,0),(0,12.6,0)],lambda u:.36-.12*u,0x7a4630,12,3,W0);[ro(m,[(.33-.10*(y-3)/9.6,-.12),(.38-.10*(y-3)/9.6,-.07),(.38-.10*(y-3)/9.6,.07),(.33-.10*(y-3)/9.6,.12)],(0,y,0),0,12,irn(),caps=False) for y in(4.6,6.2,8.4,10.4,12.0)]
    A,B=V3(1.4,10.2,0),V3(-6.3,11.85,0);tb(m,[A,A.lerp(B,.5)+V3(0,.10,0),B],lambda u:.24-.08*u,0x7a4630,10,4,W0);tb(m,[(.1,6.9,0),(-2.2,9.0,0),(-4.4,11.25,0)],.15,0x9a6a3a,8,2);[ro(m,[(.27-.06*u,-.10),(.30-.06*u,0),(.27-.06*u,.10)],tuple(A.lerp(B,u)),0,10,irn(),RZ(math.pi/2+.21),caps=False) for u in(.12,.42,.70,.96)]
    tb(m,[(0,12.4,0),(-3.1,12.35,0),tuple(B+V3(.1,.12,0))],.028,CRM,5,3);tb(m,[(0,12.4,0),(1.3,11.4,0),tuple(A+V3(-.1,.1,0))],.028,CRM,5,3);bx(m,(1.1,1.0,1.0),(1.55,9.75,0),0x5a5a64,paint=irn(0x6a6a74),bev=.06);[bx(m,(.08,1.06,1.06),(1.55+x,9.75,0),IR,paint=irn(),bev=.01) for x in(-.4,.4)]
    for i,(u,L) in enumerate(((.98,3.9),(.78,3.0),(.58,3.6))):
        p=A.lerp(B,u);ro(m,[(.10,-.09),(.21,-.10),(.13,0),(.21,.10),(.10,.09)],(p.x,p.y-.42,p.z),0,14,irn(),RX(math.pi/2),caps=False);tb(m,[(p.x,p.y-.2,0),(p.x,p.y-.42,0)],.04,IR,5,1,irn());[tb(m,[(p.x+s*.18,p.y-.42,0),(p.x+s*.05,p.y-L,0)],.018,CRM,4,1) for s in(-1,1)];y=p.y-L
        tb(m,[(p.x,y,0),(p.x,y-.16,0),(p.x+.14,y-.34,0),(p.x+.02,y-.50,0),(p.x-.12,y-.38,0)],.035,IR,6,4,irn())
        if i==1:                                                # a net of the day's catch
            m.lathe([(0,-1.45),(.34,-1.35),(.55,-.95),(.46,-.45),(.10,0)],12,lambda co,n,t:lerp(C(0x4a6a86),C(0xc8dce8),sstep(-.5,.9,n.y+n.z*.4+.4*math.sin(co.x*17+co.y*13))),M=TR(p.x,y-.42,0),deform=lambda v,a:v*(1+.05*math.sin(a*6+v.y*8)),angle=60);[m.tube([V3(p.x+q*math.sin(a+t*yy),y-.42+yy,q*math.cos(a+t*yy)) for q,yy in((.12,0),(.48,-.45),(.57,-.95),(.36,-1.35),(0,-1.48))],.018,4,wd(CRM),angle=60) for a in [TAU*k/8 for k in range(8)] for t in(-.7,.7)]
        else:
            bx(m,(.95,.80,.80),(p.x,y-1.10,0),LTW,bev=.03);[bx(m,(1.0,.10,.86),(p.x,y-1.10+q,0),0x8a6038,bev=.01) for q in(-.34,.34)];[tb(m,[(p.x+a*.44,y-.70,b*.36),(p.x,y-.46,0)],.02,CRM,4,1) for a in(-1,1) for b in(-1,1)] if i==0 else [ball(m,.30,wd((RED,PEARL,RED)[k]),M=TR(p.x-.2+.2*k,y-.62+.02*k,.42),seg=10,rows=7) for k in range(0)]
    bx(m,(1.3,.12,1.3),(0,8.55,0),0x8a6038,bev=.02) if 0 else None;finial(m,(0,12.55,0),.6)
    tb(m,[(-3.0,12.95,0),(0,13.0,0),(3.0,12.95,0)],.07,0x7a4630,7,2);[hang(m,(s*(2.45-.97*i),12.90,0),.82,1.35+.30*i,PEARL if i==1 else JADE,i,1) for s in(-1,1) for i in range(3)]
    for a,x in((.4,-5.2),(2.0,-1.6)):bird_(m,TR(x,A.lerp(B,(1.4-x)/7.7).y+.42,0)@RY(a),0xf6f6f2,1.1,0)
    return m
def t_bramble():
    m=M_('t_bramble');n=8;PL=lambda co,nn,t:C(0xf8f0dc)*lerp(.70,1.05,sstep(-.6,.85,nn.y*.5+nn.z*.4+.2))*(1-.10*(math.sin(co.y*19)>.80));m.loft([ng(n,1.78,3.8),ng(n,1.62,5.2),ng(n,1.30,10.0)],PL,angle=20,caps=False);[m.tube([V3(r*math.sin(TAU*(i+.5)/n),y,r*math.cos(TAU*(i+.5)/n)) for r,y in((1.80,3.8),(1.64,5.2),(1.32,10.0))],.07,6,wd(0x5a3a26),angle=50) for i in range(n)]
    [win(m,RY(TAU*k/8)@TR(0,y,(1.62-.0667*(y-5.2))*math.cos(math.pi/8)+.02),.44,.62,0x5a3a26,1,0x3f7a4a) for y,k in((6.2,2),(6.2,6),(7.7,1),(7.7,7),(8.3,4),(6.4,4))];band(m,n,1.62,5.0,.20,0x5a3a26,0);m.loft([ng(n,1.34,9.7),ng(n,1.85,9.95),ng(n,1.85,10.2),ng(n,1.6,10.3)],wd(0x5a3a26),angle=20,caps=False);roof8(m,10.15,2.25,1.95,0xb8392e,n,7,.08,1,None,5,1.15)
    ro(m,[(.34,-1.0),(.36,.55),(.50,.62),(.50,.90),(0,1.02)],(0,9.7,1.10),0,14,wd(0x7a4a30),RX(math.pi/2-.05));ball(m,.30,irn(RED,1.0),M=TR(0,9.75,2.12),seg=12,rows=8)
    for k in range(4):
        M=TR(0,9.72,1.95)@RX(-.05)@RZ(TAU*k/4);m.box((.22,5.6,.20),wd(0x6a442c),bevel=.03,segs=1,M=M@TR(0,2.75,0));[m.box((1.30,.07,.06),wd(OAK),bevel=.01,segs=1,M=M@TR(.64,1.15+.47*j,.05+.02*j)) for j in range(10)];[m.box((.075,4.5,.06),wd(OAK),bevel=.01,segs=1,M=M@TR(x,3.25,.12)) for x in(.66,1.28)]
        G=[[M@V3(lerp(.13,1.26,u),1.15+4.2*v,.14+.09*v+.045*math.sin(v*9*math.pi)*math.sin(math.pi*u)) for u in(0,.25,.5,.75,1)] for v in [j/18 for j in range(19)]];cloth(m,G,lambda co:C(0xffe0a0)*.98)
    return m
def t_cragwick():
    m=M_('t_cragwick');n=8;S0=0x3a3c4a;tower(m,n,[(1.46,4.6),(1.40,5.6),(1.18,10.2)],S0,0x8a5a3a);[band(m,n,r,y,.22,0xb8863a) for r,y in((1.42,5.2),(1.30,7.6))];[win(m,RY(TAU*k/8)@TR(0,y,(1.40-.048*(y-5.6))*math.cos(math.pi/8)+.02),.34,.66,0x8a5a3a,1,None,1,1) for y,k in((6.5,0),(6.5,4),(8.7,2),(8.7,6),(8.7,0))]
    m.lathe([(1.14,9.9),(1.7,10.5),(2.45,11.1),(2.82,11.5),(2.86,11.7),(2.62,11.72),(2.2,11.35),(0,11.2)],24,irn(0xb8663a,1.1),angle=26,caps=False);[nail(m,tuple(RY(TAU*i/16)@V3(0,11.6,2.85)),RY(TAU*i/16),.06,GOLD) for i in range(16)];[m.tube(spline([RY(TAU*(i+.5)/n)@V3(0,9.3,1.22),RY(TAU*(i+.5)/n)@V3(0,10.4,1.9),RY(TAU*(i+.5)/n)@V3(0,11.5,2.78)],4),.09,6,irn(S0,1.0),angle=60) for i in range(n)]
    glo(m,m.lathe([(0,11.42),(1.6,11.40),(2.4,11.36)],20,lambda co,nn,t:lerp(C(0xffd060),C(0xe83a0a),sstep(0,2.6,math.hypot(co.x,co.z)+.6*noise(co,1.5))),caps=False,ao=0));[rocky(m,(q*math.sin(i*2.4),11.30,q*math.cos(i*2.4)),(.34,.26,.30),0x2a2428,i,7,5) for i,q in enumerate((1.9,1.5,2.0,1.2,1.8,1.6,2.05,.9,1.7))]
    H=((0xff7a1a,0xe83a0a),(0xffb83a,0xff6a1a),(0xfff0a8,0xffc83a))
    def tongue(x,z,s,w,tw,c):glo(m,ro(m,[(0,0),(w*.72,.05*s),(w,.20*s),(w*.80,.45*s),(w*.42,.72*s),(0,s)],(x,11.35,z),0,9,lambda co,nn,t,c=c:lerp(C(c[0]),C(c[1]),sstep(11.4,11.4+s*.9,co.y)),deform=lambda v,a,s=s,tw=tw:v+V3(tw*math.sin(v.y/s*3.2),0,tw*.7*math.sin(v.y/s*4.1+1)),angle=60,ao=0))
    tongue(0,0,3.1,1.0,.26,H[0]);tongue(0,.40,2.3,.70,.2,H[1]);tongue(0,-.40,2.3,.70,.2,H[1]);tongue(0,.75,1.5,.42,.14,H[2]);tongue(0,-.75,1.5,.42,.14,H[2]);[tongue(1.15*math.sin(a),1.15*math.cos(a),1.9,.42,.16,H[i%2]) for i,a in enumerate([TAU*k/6+.3 for k in range(6)])]
    posts(m,11.55,2.55,3.35,S0,n,1,.10);band(m,n,2.66,14.80,.24,0xb8863a);roof8(m,14.95,3.25,2.1,0x2c3448,n,6,.18,1,0xb8863a,5,1.2);return m
def t_blackwater():
    m=M_('t_blackwater');tb(m,[(0,4.4,0),(0,10,0),(0,17.4,0)],lambda u:.30-.15*u,0x5a3a2a,12,4);[ro(m,[(.31-.15*(y-4.4)/13,-.11),(.36-.15*(y-4.4)/13,-.06),(.36-.15*(y-4.4)/13,.06),(.31-.15*(y-4.4)/13,.11)],(0,y,0),0,12,irn(),caps=False) for y in(6.2,8.8,11.8,15.4)];BK=lambda k:(lambda co:lerp(C(0x1c1a22),C(0x4a4656),sstep(0,1,k)))
    for i,(y,w,h) in enumerate(((16.0,3.1,3.1),(12.4,4.5,3.6))):
        tb(m,[(-w-.3,y,0),(0,y+.12,0),(w+.3,y,0)],lambda u:.17-.08*abs(u-.5)*2,0x5a3a2a,9,4);[ball(m,.12,brs(),M=TR(s*(w+.32),y,0),seg=8,rows=5) for s in(-1,1)]
        G=[]                                                    # a black square sail, bellied, with a torn foot
        for j in range(9):
            v=j/8;ww=w+.30*v;row=[]
            for k in range(13):u=-1+k/6;tear=(.30*abs(math.sin(u*7.3+i))+.18*abs(math.sin(u*17)))*(v>.99);row.append(V3(u*ww,y-.10-h*v+tear+.22*(u*u)*v,.18+1.15*math.sin(math.pi*min(1,v*.92+.04))*(1-u*u*.72)))
            G.append(row)
        cloth(m,G,lambda co,y=y,h=h:lerp(C(0x4c4858),C(0x1e1c26),sstep(y-h,y,co.y)));[tb(m,[G[0][k]+V3(0,.02,0),G[0][k]+V3(0,.20,-.18)],.022,CRM,4,1) for k in range(0,13,2)]
        for s in(-1,1):m.tube([V3(s*(w+.1),y,0),V3(s*.25,y+1.9,0)],.022,4,wd(CRM),angle=60);m.tube([G[-1][0 if s<0 else -1],V3(s*(w*.5),y-h-1.9,-.6)],.022,4,wd(CRM),angle=60)
    M=TR(0,10.72,1.46);WH_=0xe8e4da                              # an anchor on the greater sail, in white
    m.tube([M@V3(.17*math.sin(a),.98+.17*math.cos(a),-.02) for a in [TAU*k/14 for k in range(15)]],.045,5,flat3(WH_),angle=60);m.tube([M@V3(0,.82,.0),M@V3(0,.0,.02),M@V3(0,-.86,-.10)],.050,5,flat3(WH_),angle=60);m.tube([M@V3(-.42,.60,-.02),M@V3(0,.62,.02),M@V3(.42,.60,-.02)],.045,5,flat3(WH_),angle=60);m.tube([M@V3(.95*math.sin(a),-.05-.82*math.cos(a),-.16-.10*abs(math.sin(a))) for a in [lerp(-1.25,1.25,k/14) for k in range(15)]],.055,5,flat3(WH_),angle=60);[plate(m,[(-.20,-.08),(.20,-.08),(0,.24)],-.01,.01,flat3(WH_),M=M@TR(s*.92,-.26,-.24)@RZ(-s*.25),bevel=0,ao=0) for s in(-1,1)]
    G=[[V3(.12+2.9*u,17.25-1.0*v+(-.38*u*(1-2*v)),.30*math.sin(u*5)*u) for v in(0,.33,.66,1)] for u in [k/8 for k in range(9)]];cloth(m,G,RED);ro(m,[(.10,0),(.19,.06),(.19,.18),(0,.30)],(0,17.3,0),GOLD,10,brs())
    for s in(-1,1):
        for k in range(12):v=k/12;yy=5.2+6.4*v;w0=lerp(1.35,.30,v);tb(m,[(s*w0,yy,-.5+.35*v),(s*w0,yy,.5-.35*v)],.02,0x4a3a2c,4,1)
        for z in(-.5,.5):tb(m,[(s*1.45,4.7,z),(s*.24,12.0,z*.25)],.026,0x4a3a2c,5,1)
    return m
def t_shellhome():
    m=M_('t_shellhome');n=11;rows=12;PK=lambda co:lerp(lerp(C(0xe87a78),C(0xffd0b8),sstep(1,7,co.y)),C(0xfff4e8),sstep(7.2,8.6,math.hypot(co.x,co.y-1.0)))
    for f in(1,-1):                                             # one great scallop, ridged, both faces
        G=[]
        for j in range(rows+1):
            v=j/rows;q=1.3+6.9*v;row=[]
            for k in range(n*6+1):a=-1.22+2.44*k/(n*6);rib=abs(math.sin((k/6)*math.pi));L=q*(1-.10*(abs(a)/1.22)**2.4)*(1+(.055*rib if j==rows else 0));row.append(V3(L*math.sin(a),1.0+L*math.cos(a),(.10+.42*rib*(.35+.65*v))*f+.75*(1-v)*0-.35*math.sin(math.pi*v*.6)+.10*f))
            G.append(row)
        m.loft(G,lambda co,nn,t:PK(co)*lerp(.62,1.08,sstep(-.7,.9,nn.y*.5+nn.z*.6*f+.1)),closed=False,caps=False,angle=60);orient(m.parts[-1][0],V3(0,0,f))
    E=[V3(8.2*(1-.10*(abs(a)/1.22)**2.4)*(1+.055*abs(math.sin((k/6)*math.pi)))*math.sin(a),1.0+8.2*(1-.10*(abs(a)/1.22)**2.4)*(1+.055*abs(math.sin((k/6)*math.pi)))*math.cos(a),-.33) for k,a in [(k,-1.22+2.44*k/(n*6)) for k in range(n*6+1)]];m.tube(E,.20,7,lambda co,nn,t:C(0xfff4e6)*lerp(.7,1.05,sstep(-.7,.9,nn.y+nn.z*.4)),angle=60)
    for s in(-1,1):m.loft([[V3(s*x,y,z) for x,y,z in((.6,1.0,-.35),(2.6,1.05,-.35),(2.9,2.0,-.35),(1.2,2.5,-.35))],[V3(s*x,y,z) for x,y,z in((.6,1.0,.55),(2.6,1.05,.55),(2.9,2.0,.55),(1.2,2.5,.55))]],lambda co,nn,t:C(0xffd8c8)*lerp(.64,1.06,sstep(-.6,.9,nn.y+nn.z*.4)),angle=30,bevel=.16,segs=2)
    glo(m,ball2(m,1.70,lambda co,nn,t:lerp(lerp(C(0x4a88ac),C(0xd8b8cc),sstep(-.7,.8,nn.y*.6+nn.z*.4+.3*math.sin(co.x*2.2+co.y*1.7))),C(0xf4ecf0),.7*sstep(.6,.95,nn.y*.6+nn.z*.7)),TR(0,5.0,1.05)));m.lathe([(.9,3.05),(1.45,3.25),(1.62,3.75),(1.50,3.85),(1.2,3.6)],20,irn(GOLD,1.1),M=TR(0,0,1.05),caps=False,angle=40);[tb(m,[(1.52*math.sin(a),3.7,1.05+1.52*math.cos(a)),(1.86*math.sin(a),4.7,1.05+1.86*math.cos(a)),(1.60*math.sin(a),5.6,1.05+1.60*math.cos(a))],lambda u:.10-.06*u,GOLD,6,4,brs()) for a in [TAU*(k+.5)/6 for k in range(6)]]
    for i in range(12):a=TAU*i/12*.5-1.5;x=3.6*math.sin(a*.95);[lf(m,(x,1.2,.9),(math.sin(a+q),2.2,.4*math.cos(q)),(0,0,1),1.5+.4*(i%3),.10,0x1f6a58,0x8ad8a8) for q in(-.3,.3)] if abs(x)>1.9 else None
    return m
def bladewheel(m,M,r,n,c0,c1,hub=GOLD):                         # a pumping mill's wheel, facing M's +z
    for q in(1.0,.52):m.tube([M@V3(q*r*math.sin(a),q*r*math.cos(a),0) for a in [TAU*k/(n*3) for k in range(n*3+1)]],.075,6,irn(0x5a5a66,1.1),angle=60)
    for i in range(n):
        a=TAU*i/n;R=M@RZ(-a);tb(m,[R@V3(0,.2,0),R@V3(0,r*1.0,0)],.045,INK,5,1,irn());w0,w1=r*.20,TAU*r/n*.62;G=[[R@RY(.42)@V3(lerp(-1,1,k/4)*lerp(w0,w1,v)*.5,lerp(r*.40,r*1.10,v),.10+.10*math.sin(math.pi*k/4)) for k in range(5)] for v in(0,.33,.66,1)];cloth(m,G,c0 if i%2 else c1);tb(m,[G[-1][0],G[-1][-1]],.03,INK,4,1,irn())
    ro(m,[(0,-.42),(.34,-.42),(.46,-.20),(.46,.14),(.30,.34),(.12,.52),(0,.54)],(0,0,0),0,18,brs(),M@RX(math.pi/2))
def t_ironwater():
    m=M_('t_ironwater');bx(m,(8.4,.34,1.0),(0,12.2,0),0x4a4048,paint=irn(0x4a4652),bev=.05);[bx(m,(.10,.46,1.1),(x,12.2,0),0,paint=brs(),bev=.02) for x in(-3.6,-1.2,1.2,3.6)]
    for x in(-3.9,3.9):bx(m,(.32,5.1,.32),(x,9.7,0),0,paint=irn(0xa8623a,1.0),bev=.04);tb(m,[(x*.55,12.1,0),(x*.98,9.9,0)],.08,0,6,1,irn(0xa8623a,1.0));[bx(m,(.44,.14,.44),(x,y,0),0,paint=brs(),bev=.02) for y in(7.4,9.6,11.8)]
    ro(m,[(.30,-.4),(.30,2.75)],(0,11,-.1),0,14,irn(0x4a4652),RX(math.pi/2),caps=False);bx(m,(1.0,1.1,1.3),(0,11.1,.55),0,paint=irn(0x6a5a5a),bev=.08);bladewheel(m,TR(0,11,2.78),3.95,16,0xd8642f,0xfff0d0);[m.box((2.0*0+.10,.10,3.0),irn(),bevel=.01,segs=1,M=TR(s*.42,11.75,1.2)) for s in(-1,1)]
    M=TR(0,11.25,-1.4);tb(m,[(0,11.2,-.4),(0,11.3,-3.4)],.09,INK,7,1,irn());G=[[V3(.05*math.sin(v*4),11.3+(u-.5)*lerp(.5,2.1,v),-3.2-2.0*v) for u in(0,.33,.66,1)] for v in(0,.33,.66,1)];cloth(m,G,0xd8642f);return m
def t_dustwell():
    m=M_('t_dustwell');Y=RY(.6);O=lambda x,y,z:Y@V3(x,y,z);ro(m,[(.22,-.5),(.22,1.0)],(0,0,0),0,12,irn(0x4a4652),Y@TR(0,7.3,.1)@RX(math.pi/2),caps=False);m.box((.85,.95,1.2),irn(0x6a5a5a),bevel=.07,segs=2,M=Y@TR(0,7.35,-.05));bladewheel(m,Y@TR(0,7.3,1.22),3.4,12,RED,PEARL)
    tb(m,[O(0,7.4,-.6),O(0,7.55,-3.0)],.07,INK,7,1,irn());cloth(m,[[O(.04*math.sin(v*4),7.5+(u-.5)*lerp(.45,1.7,v),-2.8-1.6*v) for u in(0,.33,.66,1)] for v in(0,.33,.66,1)],RED);tb(m,[O(0,6.8,.0),O(0,.4,.0)],.045,INK,6,1,irn());return m
def t_hollow():
    m=M_('t_hollow');A=lambda c:(lambda co,n,t:C(c)*lerp(.60,1.10,sstep(-.6,.85,n.y*.6+n.z*.35+.2))*(1+.12*noise(co,1.8)))
    for i in range(-2,3):h=6-abs(i)*1.7;x=i*1.7;m.lathe([(1.26,2.8),(1.18,3.6),(1.0,3.2+h*.7),(.92,4+h-.3),(1.10,4+h-.05),(1.26,4+h+.05),(1.24,4+h+.30),(.90,4+h+.34),(.80,4+h),(0,3.7+h)],18,A((0xc87850,0xb86a44)[i%2]),M=TR(x,0,0),angle=50);[m.lathe([(q,y),(q+.05,y+.06),(q,y+.12)],18,wd(c),M=TR(x,0,0),caps=False,angle=40) for q,y,c in((1.03,3.1+h*.62,0x2f7a6a),(1.0,3.35+h*.62,PEARL))];[plate(m,[(-.16,0),(0,-.18),(.16,0),(0,.18)],0,.03,wd((0x2f7a6a,PEARL)[k%2]),M=TR(x,0,0)@RY(TAU*k/8)@TR(0,3.4+h*.44,1.09),bevel=.005) for k in range(8)]
    tb(m,[(-4.2,8.1,1.31),(0,8.16,1.36),(4.2,8.1,1.31)],.14,0x7a4a30,8,3);tb(m,[(-4.0,9.0,0),(0,9.06,0),(4.0,9.0,0)],.10,0x7a4a30,8,2);[hang(m,(s*(3.45-.97*i),8.98,.25+1.0*0),.82,1.30+.30*i,PEARL if i==1 else JADE,i,1) for s in(-1,1) for i in range(3)]
    for k in range(9):
        x=-3.6+.9*k;[[tb(m,[(x+.02*a,8.0-.14*j,1.42),(x+.07*a,7.90-.14*j,1.47)],lambda u:.028*(1-.7*u),0xc83a26,5,1) for a in(-1,1)] for j in range(5+(k%3))] if k%2 else None
    for d in(-1,1):bx(m,(.44,4.1,.62),(d*1.68,2.0,5.23),0,paint=A(0xe0a878),bev=.08);[bx(m,(.50,.16,.68),(d*1.68,y,5.23),0x2f7a6a,bev=.02) for y in(.9,2.0,3.1)]
    bx(m,(4.3,.52,2.1),(0,4.1,4.95),0,paint=A(0xc87850),bev=.10);[tb(m,[(-1.7+.85*i,3.86,4.2),(-1.7+.85*i,3.84,6.35)],.085,0x6a4428,7,1) for i in range(5)];plate(m,[(-1.44,0),(1.44,0),(1.44,3.1),(.8,3.75),(-.8,3.75),(-1.44,3.1)],-.10,.10,lambda co,n,t:lerp(C(0x0c080a),C(0x2a1a18),sstep(3,.2,co.y)),M=TR(0,.05,5.16),bevel=0,ao=0)
    for s in(-1,1):tb(m,[(s*1.68,3.0,5.55),(s*1.68,3.05,5.85)],.035,IR,5,1,irn());lamp(m,(s*1.68,2.55,5.88),0xffa83a,0xfff0b0,1.7)
    return m
def t_redmesa():
    m=M_('t_redmesa');tb(m,[(0,0,0),(0,5,0),(0,11.4,0)],lambda u:.27-.12*u,0x7a4630,12,3);R=5.45;K=40
    m.lathe([(R,3.95),(R*.84,4.45),(R*.58,5.45),(R*.32,6.65),(R*.12,7.9),(.28,8.4)],K,lambda co,n,t:lerp(C(0x8a1f1c),C(0xe8483a),sstep(-.5,.95,n.y))*(1.0 if int((math.atan2(co.x,co.z)/TAU+1)*20)%2 else 1.18),deform=lambda v,a:V3(v.x*(1-.012*(round(a/TAU*K)%2)),v.y,v.z*(1-.012*(round(a/TAU*K)%2))),caps=False,angle=40);m.lathe([(.22,8.1),(R*.12-.12,7.6),(R*.32-.14,6.42),(R*.58-.16,5.22),(R*.84-.14,4.24),(R*.985,3.86)],K,lambda co,n,t:C(0x6a1a18),caps=False)
    for i in range(20):
        a0,a1=TAU*i/20,TAU*(i+1)/20;cl=(GOLD,PEARL)[i%2];L=[[V3(R*math.sin(lerp(a0,a1,k/6)),3.96,R*math.cos(lerp(a0,a1,k/6))) for k in range(7)],[V3((R+.06)*math.sin(lerp(a0,a1,k/6)),3.96-.60*(1-abs(k-3)/3)-.10,(R+.06)*math.cos(lerp(a0,a1,k/6))) for k in range(7)]];am=(a0+a1)/2
        for f in(1,-1):m.loft([list(r) for r in L],lambda co,n,t,cl=cl:C(cl)*lerp(.72,1.06,sstep(-.6,.8,n.y+n.z*.3)),closed=False,caps=False,angle=60);orient(m.parts[-1][0],V3(math.sin(am),0,math.cos(am))*f)
        ball(m,.08,brs(),M=TR((R+.06)*math.sin(am),3.20,(R+.06)*math.cos(am)),seg=7,rows=5)
    for i in range(10):a=TAU*i/10;m.tube([V3(q*math.sin(a),y,q*math.cos(a)) for q,y in((R,3.99),(R*.84,4.49),(R*.58,5.49),(R*.32,6.69),(R*.12,7.94))],.05,5,brs(),angle=60);tb(m,[(R*.98*math.sin(a),3.95,R*.98*math.cos(a)),(R*1.0*math.sin(a),0,R*1.0*math.cos(a))],.075,0x7a4630,7,1) if i%2==0 else tb(m,[(R*math.sin(a),3.95,R*math.cos(a)),(R*1.32*math.sin(a),.05,R*1.32*math.cos(a))],.022,CRM,4,1)
    [ro(m,[(.30-.012*y,-.10),(.36-.012*y,0),(.30-.012*y,.10)],(0,y,0),0,12,brs(),caps=False) for y in(1.2,2.6,8.5,10.0)];tb(m,[(-3.6,10.4,0),(0,10.5,0),(3.6,10.4,0)],.09,0x7a4630,7,2);[hang(m,(s*(2.95-.97*i),10.34,0),.82,1.35+.35*i,PEARL if i==1 else RED,i,1) for s in(-1,1) for i in range(3)];finial(m,(0,11.3,0),.9);return m
def t_landing():
    m=M_('t_landing');bx(m,(1.8,.55,7.2),(0,6.0,0),0,paint=ST(0x3a8a78),bev=.08);[bx(m,(1.95,.16,.30),(0,6.0,z),0,paint=brs(),bev=.02) for z in(-3.2,-1.6,1.6,3.2)];[bx(m,(1.2,.3,.9),(0,6.4,z),0,paint=ST(0x8aa890),bev=.05) for z in(-3.0,3.0)]
    # a great river bird, wings spread along the beam's length from side to side, looking up the landing
    B=lambda c0,c1:(lambda co,n,t:lerp(C(c0),C(c1),sstep(-.6,.95,n.y*.7+n.z*.4))*(1+.07*noise(co,3)));ro(m,[(0,-1.25),(.42,-1.0),(.78,-.2),(.80,.45),(.55,1.0),(.36,1.35),(0,1.45)],(0,0,0),0,18,B(0x1f4a86,0x5ab0e8),TR(0,8.05,-.10)@RX(.62),angle=60);ro(m,[(0,-1.15),(.30,-.85),(.60,-.1),(.62,.45),(.40,.95),(0,1.1)],(0,0,0),0,16,B(0xc8a860,0xfff0c0),TR(0,7.98,.16)@RX(.62),angle=60)
    ball(m,.56,B(0x1f4a86,0x6ac0f0),M=TR(0,9.35,.66),seg=16,rows=11,sq=(.95,1,1.08));ro(m,[(.24,0),(.20,.35),(.10,.75),(0,1.05)],(0,0,0),GOLD,10,irn(GOLD,1.2),TR(0,9.28,1.12)@RX(math.pi/2+.18));[ro(m,[(.13,-.01),(.11,.05),(0,.07)],(0,0,0),0,12,flat3(0xe8a83a),TR(s*.44,9.48,.95)@RY(s*.95)@RX(math.pi/2)) for s in(-1,1)];[ball(m,.055,flat3(0x1a1a22),M=TR(s*.49,9.48,.99),seg=8,rows=5) for s in(-1,1)]
    for i in range(5):lf(m,(0,9.75,.45),((i-2)*.28,1.2,-.55),(1,0,0),1.15-.12*abs(i-2),.12,(RED,GOLD,JADE,GOLD,RED)[i],0xffe08a)
    for d in(-1,1):
        for i in range(8):                                      # long feathers, coverts laid over them
            a=.30-.20*i;L=4.5-.42*i;p=V3(d*.55,8.75-.13*i,-.10-.06*i);D=V3(d*math.cos(a),math.sin(a)+.10,-.16).normalized();U=V3(0,0,1);S=D.cross(U).normalized();G=[]
            for v in [k/6 for k in range(7)]:w=.40*math.sin(math.pi*min(1,.16+v*.80))**.7;q=p+D*(L*v)+V3(0,.42*math.sin(v*2.2)-.35*v*v,0);G.append([q+S*(w*x)+V3(0,0,.05*(1-x*x)) for x in(-1,0,1)])
            cloth(m,G,lambda co,p=p,L=L,i=i:lerp(C((0x135a72,0x1a7a70)[i%2]),C((0x3ab0d8,0x6ae0a8)[i%2]),sstep(.1,.7,(co-p).length/L)) if (co-p).length/L<.82 else C((GOLD,RED)[i%2]))
        for i in range(6):a=.22-.20*i;L=1.9-.12*i;p=V3(d*.50,8.80-.12*i,.05);D=V3(d*math.cos(a),math.sin(a)+.12,-.05).normalized();S=D.cross(V3(0,0,1)).normalized();cloth(m,[[p+D*(L*v)+S*(.26*math.sin(math.pi*min(1,.2+v*.76))*x)+V3(0,.20*math.sin(v*2.2),.06*(1-x*x)) for x in(-1,0,1)] for v in(0,.33,.66,1)],lambda co:lerp(C(0x1f4a86),C(0x6ac0f0),sstep(7.6,9.6,co.y)))
    for i in range(7):k=i-3;p=V3(0,7.1,-.55);D=V3(k*.16,-.30-.0*abs(k),-1).normalized();S=D.cross(V3(0,1,0)).normalized();G=[[p+D*(2.5-.16*abs(k))*v+S*(.24*math.sin(math.pi*min(1,.22+v*.72))*x)+V3(0,-.35*v*v,0) for x in(-1,0,1)] for v in(0,.33,.66,1)];cloth(m,G,lambda co,k=k:lerp(C(0x1a7a70),C((0x6ae0a8,0x3ab0d8)[k%2]),sstep(-1,-3,co.z)))
    for s in(-1,1):tb(m,[(s*.30,7.2,.15),(s*.34,6.7,.35),(s*.34,6.35,.35)],.09,GOLD,7,3,irn(GOLD,1.0));[tb(m,[(s*.34,6.36,.35),(s*.34+a*.22,6.30,.35+b)],.055,GOLD,6,1,irn(GOLD,1.0)) for a,b in((-1,.28),(0,.36),(1,.28),(0,-.26))]
    return m
def t_itzala():
    m=M_('t_itzala');O=TR(0,0,-1)
    for f in(1,-1):
        M=O@TR(0,23,0)@RY(0 if f>0 else math.pi);ro(m,[(3.62,0),(3.80,.12),(3.74,.34),(3.30,.40),(3.26,.20)],(0,0,0),0,48,irn(GOLD,1.2),M@RX(math.pi/2),caps=False);ro(m,[(3.28,.14),(2.5,.36),(1.4,.52),(0,.58)],(0,0,0),0,40,irn(0xff9a30,1.1),M@RX(math.pi/2));[m.tube([M@V3(q*math.sin(a),q*math.cos(a),z) for a in [TAU*k/48 for k in range(49)]],.10,6,irn(0xfff0b0,1.2),angle=60) for q,z in((2.55,.40),(1.45,.56))]
        for i in range(16):a=TAU*i/16;m.box((.20,.80,.10),irn((GOLD,0x2f9a86)[i%2],1.1),bevel=.03,segs=1,M=M@RZ(a)@TR(0,2.05,.50))
        for i in range(8):a=TAU*(i+.5)/8;ro(m,[(.17,0),(.14,.08),(0,.11)],(0,0,0),0,12,wd(0x2f9a86),M@RZ(a)@TR(0,3.02,.34)@RX(math.pi/2))
    for i in range(24):a=TAU*i/24;L=(2.35,1.35)[i%2];m.loft([[O@TR(0,23,0)@RZ(-a)@V3(x*(.46 if i%2==0 else .34)*q+.16*math.sin(y*3)*(i%2),3.70+L*y,z*.16*q) for x,z in((-1,0),(0,-1),(1,0),(0,1))] for y,q in((0,1),(.35,.86),(.7,.5),(1.0,.04))],irn((GOLD,0xe8782a)[i%2],1.2),angle=25)
    for d in(-1,1):
        for i in range(5):                                      # tall standards of feathers to both sides, set in a gold stand
            x=d*(3.05+i*.64);L=3.9+i*1.0;y0=16.7+i*.05;feather(m,(x,y0,-1.0),0.045*d*i,L,.34,(0x135a4c,0x9a2a26)[i%2],(0x3ac890,0xf0883a)[i%2],(GOLD,0xffe8a0)[i%2],lean=.0);
        m.box((3.6,.42,1.0),irn(GOLD,1.0),bevel=.06,segs=2,M=O@TR(d*4.35,16.75,0));[plate(m,[(-.20,0),(0,-.17),(.20,0),(0,.17)],0,.05,wd((RED,0x1f6a8a)[k%2]),M=O@TR(d*(3.0+.55*k),16.75,.50),bevel=.01) for k in range(6)]
    [m.tube(spline([O@V3(d*1.5,17.6,0),O@V3(d*1.9,18.8,0),O@V3(d*1.7,20.0,0)],4),.22,8,irn(GOLD,1.1),angle=60) for d in(-1,1)];return m
def t_moontemple():
    m=M_('t_moontemple');SV=0x9aa0d8
    for i in range(6):M=RY(TAU*i/6);m.loft([[M@V3(x*.22*k,y+yy*.26*k,z) for x,yy in((-1,-1),(1,-1),(1,1),(-1,1))] for z,y,k in((2.2,8.62,1.0),(5.0,8.80,.9),(8.2,8.62,.8))],irn(SV,1.2),angle=25,bevel=.03,segs=1);ro(m,[(.20,0),(.24,.08),(.10,.22),(0,.34)],tuple(M@V3(0,8.80,8.2)),0,10,irn(0xe8ecff,1.2));M2=M@TR(0,8.95,5.2);m.tube([M2@V3(.55*math.sin(a),.55*math.cos(a)+.45,0) for a in [lerp(-2.4,2.4,k/14) for k in range(15)]],lambda u:.03+.10*math.sin(math.pi*u),6,irn(0xf0f2ff,1.2),angle=60)
    m.tube([V3(7.52*math.sin(a),8.62,7.52*math.cos(a)) for a in [TAU*k/72 for k in range(73)]],.24,8,irn(0x7ac8f0,1.2),angle=60);[ro(m,[(.24,0),(.26,.10),(.16,.20),(.15,1.75),(.22,1.9),(.26,2.1)],tuple(RY(TAU*(i+.5)/12)@V3(0,6.45,7.5)),0xf4f0ff,10,ST(0xf0ecff,.7,1.05,.04),caps=False) for i in range(12)]
    for i,(q,rx,ry,c) in enumerate(((6.18,-.54+math.pi/2*0,1.24,0x7ac8f0),(4.88,1.08,2.48,GOLD),(5.5,.55,.3,0xe8ecff))):
        M=TR(0,8.6,0)@RY(ry)@RX(rx);m.tube([M@V3(q*math.sin(a),0,q*math.cos(a)) for a in [TAU*k/64 for k in range(65)]],.17,8,irn(c,1.2),angle=60);[ball(m,.22 if k%4==0 else .13,irn((GOLD,0xf0f2ff)[k%4!=0],1.2),M=M@TR(q*math.sin(TAU*k/16),0,q*math.cos(TAU*k/16)),seg=9,rows=6) for k in range(16)]
    rn=random.Random(4);cr=[(V3(rn.uniform(-1,1),rn.uniform(-1,1),rn.uniform(-.2,1)).normalized(),rn.uniform(.16,.34)) for _ in range(11)]
    glo(m,ball2(m,2.42,lambda co,n,t:lerp(C(0x5a62ac),C(0xc8c6ea),sstep(-.8,.9,n.y*.6+n.z*.4+.2*noise(co,1.2)))*(1-.16*max([sstep(r*1.1,r*.6,(n-d).length) for d,r in cr])),TR(0,8.6,0)));m.lathe([(1.0,6.1),(1.5,6.25),(1.62,6.6),(1.45,6.7)],20,irn(GOLD,1.1),caps=False,angle=40);[tb(m,[(1.45*math.sin(a),6.5,1.45*math.cos(a)),(2.35*math.sin(a),7.4,2.35*math.cos(a)),(2.50*math.sin(a),8.5,2.50*math.cos(a))],lambda u:.11-.05*u,GOLD,6,4,brs()) for a in [TAU*(k+.5)/6 for k in range(6)]];return m
def t_cragholm():
    m=M_('t_cragholm');BS=lambda c=0x34343e:ST(c,.5,1.3,.16,1.6);CU=0xb8622e
    for i in range(6):
        M=RY(TAU*i/6);A=lambda x,y,z:M@V3(x,y,z)
        m.box((.95,15.6,1.1),BS(),bevel=.08,segs=1,M=M@TR(0,10,3.0));[m.box((1.12,.34,1.26),irn(CU,1.0),bevel=.05,segs=1,M=M@TR(0,y,3.0)) for y in(3.6,7.2,11.0,14.6,17.4)];glo(m,(m.box((.34,13.4,.08),lambda co,n,t:lerp(C(0xffc040),C(0xe83a08),sstep(3,17,co.y)),bevel=0,M=M@TR(0,10,3.58),ao=0),m.parts[-1][0])[1]);[m.box((.62,.12,.16),irn(CU,1.0),bevel=.02,segs=1,M=M@TR(0,3.9+1.3*k,3.60)) for k in range(10)]
        m.loft([[A(x*k,y,z+dz) for x,z in((-.44,-.44),(.44,-.44),(.44,.44),(-.44,.44))] for y,k,dz in((4.0,1.15,4.62),(9.0,1.0,4.34),(13.6,.9,4.10))],irn(CU,1.05),angle=22,bevel=.06,segs=1);[m.box((1.1,.24,2.5),irn(0x4a4652),bevel=.04,segs=1,M=M@TR(0,y,3.7)) for y in(5,13)]
        m.lathe([(1.62,12.6),(1.52,13.4),(1.38,22.2),(1.30,22.9)],14,BS(0x2c2c36),M=M@TR(0,0,4.24),angle=40,caps=False);[m.lathe([(r,y),(r+.14,y+.06),(r+.14,y+.40),(r,y+.46)],14,irn(CU,1.0),M=M@TR(0,0,4.24),caps=False,angle=30) for r,y in((1.52,13.0),(1.46,16.6),(1.40,20.0),(1.32,22.4))];glo(m,m.lathe([(1.26,22.86),(.7,22.70),(0,22.66)],14,lambda co,n,t:lerp(C(0xffd060),C(0xe83a0a),sstep(0,1.3,(co-(M@V3(0,co.y,4.24))).length)),M=M@TR(0,0,4.24),caps=False,ao=0));[nail(m,tuple(M@TR(0,0,4.24)@RY(b)@V3(0,17.0,1.55)),M@RY(b),.10,GOLD) for b in(-1.0,0,1.0)]
        for k in range(3):tb(m,[A(-.9+.9*k*0,6.2+3.0*k,3.4),A(-1.5,6.6+3.0*k,3.6),A(-1.9,7.4+3.0*k,3.2)],.13,CU,7,3,irn(CU,1.1))
    m.lathe([(3.4,15.0),(3.75,15.1),(3.75,15.5),(3.4,15.6)],12,irn(GOLD,1.0),caps=False,angle=30);m.lathe([(3.5,18.0),(2.9,20),(2.35,24),(2.1,27)],16,BS(0x2c2c36),angle=30,caps=False)
    for i in range(4):r=2.62-.13*i;m.lathe([(r-.1,24+i*.95),(r+.12,24.06+i*.95),(r+.12,24.40+i*.95),(r-.1,24.46+i*.95)],16,irn((CU,0xf07a2a)[i%2],1.1),caps=False,angle=30)
    m.lathe([(2.05,26.9),(2.35,27.1),(2.35,27.5),(2.0,27.6),(1.7,27.2)],16,irn(CU,1.0),caps=False,angle=30);glo(m,m.lathe([(1.95,27.35),(1.0,27.12),(0,27.05)],16,lambda co,n,t:lerp(C(0xfff0a0),C(0xf0480a),sstep(0,2,math.hypot(co.x,co.z)+.6*noise(co,1.2))),caps=False,ao=0));return m
def t_lastember():
    m=M_('t_lastember');S0=0x34343e;m.lathe([(1.45,6.95),(1.9,7.2),(2.7,7.9),(2.86,8.05),(2.86,8.3),(2.5,8.32),(2.1,7.95),(0,7.8)],18,irn(0x4a4652,1.1),angle=26,caps=False);[nail(m,tuple(RY(TAU*i/14)@V3(0,8.17,2.86)),RY(TAU*i/14),.06,GOLD) for i in range(14)];posts(m,8.2,2.52,2.45,0x9a5a34,8,1,.09);m.loft([ng(8,2.75,10.55),ng(8,2.95,10.62),ng(8,2.95,10.80),ng(8,2.6,10.86),ng(8,2.3,10.80)],irn(S0,1.1),angle=20,caps=False)
    H=((0xff7a1a,0xe83a0a),(0xffb83a,0xff6a1a),(0xfff0a8,0xffc83a))
    def tongue(x,z,s,w,tw,c):glo(m,ro(m,[(0,0),(w*.72,.05*s),(w,.20*s),(w*.80,.45*s),(w*.42,.72*s),(0,s)],(x,7.9,z),0,9,lambda co,nn,t,c=c:lerp(C(c[0]),C(c[1]),sstep(7.9,7.9+s*.9,co.y)),deform=lambda v,a,s=s,tw=tw:v+V3(tw*math.sin(v.y/s*3.2),0,tw*.7*math.sin(v.y/s*4.1+1)),angle=60,ao=0))
    glo(m,m.lathe([(0,7.98),(1.4,7.96),(2.1,7.92)],18,lambda co,nn,t:lerp(C(0xffd060),C(0xe83a0a),sstep(0,2.2,math.hypot(co.x,co.z)+.5*noise(co,1.5))),caps=False,ao=0));tongue(0,0,5.4,1.35,.30,H[0]);tongue(0,.5,3.9,.95,.24,H[1]);tongue(0,-.5,3.9,.95,.24,H[1]);tongue(0,1.0,2.4,.55,.16,H[2]);tongue(0,-1.0,2.4,.55,.16,H[2]);[tongue(1.45*math.sin(a),1.45*math.cos(a),2.7,.50,.18,H[i%2]) for i,a in enumerate([TAU*k/6+.3 for k in range(6)])];[rocky(m,(1.7*math.sin(i*2.4),7.85,1.7*math.cos(i*2.4)),(.30,.24,.28),0x2a2428,i,7,5) for i in range(8)]
    for i in range(3):a=TAU*i/3;tb(m,[(2.2*math.sin(a),7.4,2.2*math.cos(a)),(1.35*math.sin(a),6.6,1.35*math.cos(a)),(1.2*math.sin(a),5.6,1.2*math.cos(a))],.09,IR,6,3,irn())
    return m
def t_deepforge():
    m=M_('t_deepforge');BS=ST(0x3a3a46,.5,1.3,.16,1.6);CU=0xb8622e
    for d in(-1,1):                                             # two giants of stone, hammer in hand, over the way in
        X=TR(d*5,0,0);m.loft([[X@V3(x*k,y,z*k) for x,z in((-1.8,-2),(1.8,-2),(1.8,2),(-1.8,2))] for y,k in((8.5,1.04),(9.4,1.0),(12.6,.96),(13.4,1.06),(14.2,1.06),(14.6,.80))],BS,angle=22,bevel=.14,segs=2);[m.box((4.2,.62,4.6),irn(CU,1.0),bevel=.08,segs=2,M=X@TR(0,y,0)) for y in(14.45,9.1)];[m.box((.55,3.6,.35),BS,bevel=.08,segs=1,M=X@TR(x,11.2,2.0)) for x in(-1.4,1.4)]
        for f in(1,):
            M=X@TR(0,11.55,2.02);m.box((1.9,.42,.42),ST(0x5a5a66),bevel=.08,segs=2,M=M@TR(0,.80,.05));[(m.box((.50,.26,.10),flat3(0x1a1418),bevel=.03,segs=1,M=M@TR(s*.46,.42,.02)),glo(m,(m.box((.34,.14,.06),lambda co,n,t:C(0xffa030),bevel=.02,segs=1,M=M@TR(s*.46,.42,.08),ao=0),m.parts[-1][0])[1])) for s in(-1,1)];m.loft([[M@V3(x,y,z) for x,z in((-.24*k,0),(0,.50*k),(.24*k,0))] for y,k in((.62,.7),(.0,1.1),(-.18,1.2))],ST(0x5a5a66),angle=30);[m.loft([[M@V3(sx*w+.0,y,z) for sx,z in((-1,.02),(1,.02),(1,.30*w+.10),(-1,.30*w+.10))] for y,w in((-.30,.95),(-1.1,.85),(-2.2,.42),(-2.7,.12))],ST(0x6a6470),angle=26,bevel=.05,segs=1)];[m.box((.08,1.7,.08),irn(GOLD,1.0),bevel=.01,segs=1,M=M@TR(x,-1.2,.42)) for x in(-.35,0,.35)]
        Q=[V3(d*(5-i*1.26),14-i*.54,2.45) for i in range(4)];
        for i in range(7):t=i/6*3;k=min(2,int(t));p=Q[k].lerp(Q[k+1],t-k);M=TR(p.x,p.y,2.55)@RZ(d*.42)@(I4 if i%2 else RX(math.pi/2));m.tube([M@V3(.72*math.cos(a),.40*math.sin(a),0) for a in [TAU*k/16 for k in range(17)]],.17,8,irn((CU,GOLD)[i%2],1.1),angle=60)
    m.box((8.2,2.1,3.0),BS,bevel=.12,segs=2,M=TR(0,11,0));m.box((8.4,.40,3.2),irn(CU,1.0),bevel=.05,segs=1,M=TR(0,12.0,0));[m.box((.9,1.3,.14),ST(0x5a5a66),bevel=.04,segs=1,M=TR(x,10.9,1.52)) for x in(-2.9,2.9)]
    M=TR(0,11,2.45)@RZ(math.pi/4);glo(m,(m.box((2.7,2.7,.62),lambda co,n,t:lerp(C(0xffd060),C(0xf0581a),sstep(.2,2.0,math.hypot(co.x,co.y-11)+.4*noise(co,1.2))),bevel=.12,segs=2,M=M,ao=0),m.parts[-1][0])[1]);[m.box((3.05,.26,.74),irn(0x4a4652,1.1),bevel=.05,segs=1,M=M@RZ(q*math.pi/2)@TR(0,1.42,0)) for q in range(4)];H_=TR(0,11,2.85);m.box((.24,1.55,.14),irn(0x2a2a34,1.1),bevel=.03,segs=1,M=H_@RZ(.0)@TR(0,-.20,0));m.box((1.15,.55,.22),irn(0x2a2a34,1.1),bevel=.05,segs=1,M=H_@TR(0,.55,0));return m
