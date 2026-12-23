# Ships that sail (Build 16.42): your warship, those that come with you, and the dead ones that come out of the fog. 17 m on deck, bow to
# +z, the water at y 0, the deck at 1.30. The masts are bare here: what hangs on them comes apart (b_set, b_furl, b_rags), so that it can
# swing with the wind. js/shipart.js puts them together.
from p_build import *
L0,L1=-8.4,8.6;TI,DKW,DKD=0xa06a3e,0x5e3c24,0x3c2618
T_=lambda z:(z-L0)/(L1-L0)
def hw(t):return lerp(1.92,2.42,math.sin(math.pi/2*min(1,max(0,t)/.45))) if t<.45 else 2.42*max(0,1-((t-.45)/.55)**2.7)
def rail(t):return 2.16+(.62 if t>.45 else .34)*(abs(t-.45)/.55)**2
FU=((0,.0),(.16,.44),(.30,.70),(.45,.89),(.60,.985),(.72,1.0),(1.0,.93))
def fu(u):
    for (a,b),(c,d) in zip(FU,FU[1:]):
        if u<=c:return lerp(b,d,(u-a)/(c-a))
    return FU[-1][1]
def side(t,u,out=0):             # a point of the hull: t along it from the stern, u up it from the keel to the rail
    y=lerp(-1.5,rail(t),u);z=lerp(L0,L1,t)-.62*max(0,2.3-y)*sstep(.55,1,t)+.16*max(0,1.4-y)*sstep(.2,0,t);return V3(hw(t)*fu(u)+out*(1 if t<.97 else .4),y,z)
ST_=[0,.05,.12,.20,.28,.36,.44,.52,.60,.67,.74,.80,.86,.91,.955,.985,1.0]
def strakes(m,dead=0,seed=3):
    rn=random.Random(seed);U=[.20,.30,.39,.48,.565,.65,.735,.82,.91,1.0];n=len(ST_)
    for k in range(len(U)-1):
        u0,u1=U[k],U[k+1];wale=k==5;red=k<2;q=rn.uniform(.92,1.05)*(1.05 if k%2 else .97)
        for s in(-1,1):
            segs=[(0,n-1)]
            if dead and 2<=k<=7:
                segs=[];i=0
                while i<n-1:
                    j=min(n-1,i+rn.randint(3,7));segs.append((i,j));i=j+(rn.randint(1,2) if rn.random()<.62 else 0)
            for a,b in segs:
                R=[]
                for i in range(a,b+1):
                    t=ST_[i];o=.075 if wale else .040;P=[side(t,u0,-.03),side(t,u0,o),side(t,u1,.0 if not wale else .06)]
                    if wale:P.append(side(t,u1,-.03))
                    if dead and i in(a,b) and 0<i<n-1:dz=rn.uniform(-.16,.16);P=[p+V3(0,0,dz*(1 if j_%2 else .4)) for j_,p in enumerate(P)]
                    R.append([V3(s*p.x,p.y,p.z) for p in P])
                if dead:h=(0x4a5a56,0x56605a,0x3e4a4a)[k%3];pt,zo=(lambda co,nn,t,c=C(h),q=q:c*(lerp(.55,1.25,sstep(-.7,.9,nn.y*.8+abs(nn.x)*.35))*q*(1+.28*noise(V3(co.x*1.2,co.y*4,co.z*1.1),1)))),None
                elif red:pt,zo=(lambda co,nn,t,q=q:C(0x6a2a22)*(lerp(.6,1.2,sstep(-.7,.9,nn.y*.8+abs(nn.x)*.35))*q*(1+.12*noise(V3(co.x,co.y*4,co.z*1.4),1)))),None
                elif wale:pt,zo=wd(DKW,.7,1.3),None
                else:pt,zo=(lambda co,nn,t,q=q:lerp(.66,1.18,sstep(-.7,.9,nn.y*.8+abs(nn.x)*.35))*q*(1+.09*noise(V3(co.x,co.y*5,co.z*1.3),1))),0
                orient(m.loft(R,pt,closed=False,caps=False,angle=28,zone=zo),V3(s,.05,0))
    for u,h,z in((.735,.055,1),(1.0,.0,1)):                                     # a line of trim along the wale, and the rail over all
        for s in(-1,1):
            if u<1:
                if not dead:m.tube([V3(s*p.x,p.y+.03,p.z) for p in [side(t,u,.085) for t in ST_]],.045,5,zp(.8,1.3),zone=1,angle=60,ao=.4)
            else:orient(m.loft([[V3(s*(side(t,1).x+x),side(t,1).y+y,side(t,1).z) for x,y in((-.13,0),(-.13,.09),(.11,.09),(.11,0))] for t in ST_],wd(DKW if not dead else 0x46504c),caps=True,angle=30),V3(0,1,0))
    if dead:                                                                    # the dark within, and the ribs that show
        for s in(-1,1):orient(m.loft([[V3(s*side(t,u,-.17).x*1.0,side(t,u).y,side(t,u).z) for u in(.18,.40,.62,.84,.99)] for t in ST_[:-1]],flat3(0x10161a),closed=False,caps=False,angle=60,ao=0),V3(s,0,0))
        for i in range(9):
            t=.08+.095*i
            for s in(-1,1):m.tube([V3(s*side(t,u,-.085).x,side(t,u).y,side(t,u).z) for u in(.2,.4,.6,.8,.98)],.07,5,wd(0x5a645e),angle=50,ao=.6)
def deckp(m,z0,z1,y,n=15,inset=.10,c=TI,seed=2,dead=0):       # a deck in planks, cut to the shape of the hull
    rn=random.Random(seed);Z=[lerp(z0,z1,i/8) for i in range(9)];W=2*2.42
    for k in range(n):
        a,b=-W/2+W*k/n+.012,-W/2+W*(k+1)/n-.012;R=[];q=rn.uniform(.86,1.10)
        if dead and rn.random()<.22:continue
        for z in Z:
            t=T_(z);w=max(.02,hw(t)*fu((y+1.5)/(rail(t)+1.5))-inset) if y<rail(t) else hw(t)*.93-inset;x0,x1=max(-w,min(w,a)),max(-w,min(w,b));R.append([V3(x0,y,z),V3(x1,y,z)])
        if max(abs(r[1].x-r[0].x) for r in R)<.03:continue
        orient(m.loft(R,lambda co,nn,t,q=q:C(c)*(q*1.02*(1+.14*noise(V3(co.x*3,0,co.z*.8),1))),closed=False,caps=False,angle=60),V3(0,1,0))
def gun(m,x,z,s):       # a gun run out through its port
    M=TR(x,1.30,z)@RY(s*math.pi/2);BZ=irn(0x3a3e4a,1.5)
    for q in(-1,1):plate(m,[(-.44,.10),(.40,.10),(.40,.36),(.10,.46),(-.10,.30),(-.30,.26),(-.44,.20)],-.04,.04,wd(0x7a3a2a),M=M@TR(q*.17,0,0)@RY(-math.pi/2),bevel=.012);[m.lathe([(0,-.04),(.10,-.04),(.10,.04),(0,.04)],10,wd(DKW),M=M@TR(q*.24,.10,zz)@RZ(math.pi/2),angle=40) for zz in(-.28,.26)]
    m.lathe([(0,-.62),(.05,-.61),(.06,-.55),(.03,-.51),(.14,-.48),(.155,-.42),(.135,-.38),(.125,-.05),(.145,-.02),(.115,.03),(.095,.62),(.125,.68),(.13,.76),(.105,.80),(.07,.80),(.065,.60),(0,.58)],12,BZ,M=M@TR(0,.48,.10)@RX(math.pi/2),angle=38)
    p=side(T_(z),(1.72+1.5)/(rail(T_(z))+1.5),.03);X=TR(s*p.x,1.78,z)@RY(s*math.pi/2);m.box((.74,.66,.05),flat3(0x141619),bevel=0,M=X,ao=0)
    for a,b,w,h in((-.40,0,.08,.80),(.40,0,.08,.80),(0,.37,.88,.08),(0,-.37,.88,.08)):m.box((w,h,.09),wd(DKW,.7,1.3),bevel=.012,segs=1,M=X@TR(a,b,.02))
    m.box((.76,.60,.06),wd(0x9a3a2c),bevel=.015,segs=1,M=X@TR(0,.40,.03)@RX(-1.02)@TR(0,.31,0));[m.box((.07,.50,.02),irn(0x3a3e4a,1.3),bevel=0,M=X@TR(q,.40,.03)@RX(-1.02)@TR(0,.29,.035),ao=0) for q in(-.22,.22)]
def shroud(m,z,top,s,c=0x4a3a2c,dead=0):
    F=[V3(s*(side(T_(z+d),1).x+.10),side(T_(z+d),1).y+.05,z+d) for d in(-1.0,-.35,.35)];P=V3(s*.10,top,z)
    for i,f in enumerate(F):
        if dead and i==1:continue
        m.tube([f,f.lerp(P,.5)+V3(0,-.03,0),P],.026,4,wd(c),angle=60,ao=.3);ro(m,[(.07,-.04),(.075,.0),(.07,.04)],tuple(f+V3(0,.10,0)),0x2a1c12,7,wd(0x2a1c12),RX(math.pi/2)@RZ(0),ao=.4)
    for k in range(1,11):
        if dead and k%3==1:continue
        u=k/11.5;m.tube([F[0].lerp(P,u),F[1].lerp(P,u)+V3(0,-.03,0),F[2].lerp(P,u)],.017,4,wd(0x8a7050),angle=60,ao=.3)
def mast(m,z,H,r,c=0x8a5a36,nest=0,dead=0):
    m.tube([V3(0,1.2,z),V3(0,4.5,z),V3(0,8,z),V3(0,H,z)],lambda u:lerp(r,r*.45,u),10,wd(c),angle=60)
    for y in(1.42,3.2,6.9):m.lathe([(r*1.05,-.10),(r*1.28,-.08),(r*1.28,.08),(r*1.05,.10)],12,irn(0x3a3e4a,1.3),M=TR(0,y,z),caps=False,angle=40)
    ro(m,[(.02,0),(.12,.04),(.13,.12),(.05,.20),(0,.24)],(0,H-.04,z),0,10,wd(0x4a544e) if dead else zp(.8,1.3),zone=None if dead else 1)
    if nest:
        m.lathe([(.18,7.05),(.62,7.40),(.72,7.42),(.72,7.50),(0,7.50)],14,wd(DKW),M=TR(0,0,z),angle=35);m.lathe([(.70,8.10),(.76,8.12),(.76,8.20),(.70,8.22)],14,wd(DKW),M=TR(0,0,z),caps=False,angle=35)
        for i in range(10):a=TAU*i/10;m.box((.10,.70,.03),wd(vr(0x9a6c40)),bevel=.01,segs=1,M=TR(0,7.84,z)@RY(a)@TR(0,0,.70))
def castle(m,dead=0):             # the cabin aft, the deck over it and the great stern lights
    z1=-4.35;DW=0x46504c if dead else DKW;G_=wd(0x4e5a56) if dead else None;Zn=None if dead else 0
    for s in(-1,1):
        for k in range(4):                                                      # its sides, carried up from the rail
            R=[]
            for z in(L0,-7.4,-6.4,-5.4,z1):t=T_(z);a=side(t,1);y0,y1=[lerp(a.y+.07,3.62+.10*(1-t*3),u) for u in(k/4,(k+1)/4)];x=lambda y:a.x-(y-a.y)*.16;R.append([V3(s*(x(y0)-.03),y0,z),V3(s*(x(y0)+.035),y0,z),V3(s*x(y1),y1,z)])
            if dead and k==2:R=R[:4]
            orient(m.loft(R,G_ or (lambda co,nn,t,q=(.95,1.05)[k%2]:lerp(.66,1.18,sstep(-.7,.9,nn.y*.8+abs(nn.x)*.35))*q),closed=False,caps=False,angle=28,zone=Zn),V3(s,0,0))
        R=[]
        for z in(L0,-7.4,-6.4,-5.4,z1):t=T_(z);a=side(t,1);yt=3.62+.10*(1-t*3);x=a.x-(yt-a.y)*.16;R.append([V3(s*(x+dx),yt+dy,z) for dx,dy in((-.12,0),(-.12,.09),(.10,.09),(.10,0))])
        orient(m.loft(R,wd(DW),angle=30),V3(0,1,0));orient(m.loft([[V3(s*(p[0].x*s-.02),2.2,p[0].z),V3(s*(p[0].x*s-.02),3.62,p[0].z)] for p in R],G_ or wd(0x7a5236),closed=False,caps=False,angle=60),V3(-s,0,0))
        for z in(-7.35,-5.75):                                                  # a window each side of it
            a=side(T_(z),1);X=TR(s*(a.x-.045),2.98,z)@RY(s*math.pi/2)@RX(-.15);m.box((.62,.66,.06),wd(DW) if dead else zp(.8,1.3),bevel=.03,segs=1,M=X,zone=None if dead else 1);lit(m,m.mesh([X@V3(x,y,.034) for x,y in((-.22,-.24),(.22,-.24),(.22,.24),(-.22,.24))],[(0,1,2,3)],flat3(0x6affb0 if dead else 0xffc860),ao=0),253 if dead else 254)
            m.box((.03,.50,.02),wd(DW),bevel=0,M=X@TR(0,0,.045),ao=0);m.box((.46,.03,.02),wd(DW),bevel=0,M=X@TR(0,0,.045),ao=0)
    W=side(T_(z1),1).x*.93*2                                                    # the front of it, with its door
    for k in range(5):m.box((W,.325,.10),G_ or (lambda co,nn,t,q=(1.0,.93)[k%2]:lerp(.7,1.12,sstep(-.8,.9,nn.y*.6+nn.z*.4))*q),bevel=.012,segs=1,M=TR(0,1.46+.33*k,z1),zone=Zn)
    m.box((.92,1.48,.06),wd(DKD if not dead else 0x1a2222),bevel=.02,segs=1,M=TR(0,2.02,z1+.06));[m.box((.27,1.36,.05),wd(vr(0x8a5a36 if not dead else 0x3a4644)),bevel=.012,segs=1,M=TR(-.29+.29*i,2.0,z1+.10)) for i in range(3)];[m.box((.80,.09,.03),irn(0x3a3e4a,1.3),bevel=.008,segs=1,M=TR(0,y,z1+.135)) for y in(1.62,2.42)];ro(m,[(.04,0),(.05,.03),(0,.06)],(.30,2.0,z1+.13),0,8,brs(),RX(math.pi/2))
    for s in(-1,1):X=TR(s*1.25,2.28,z1+.06);m.box((.62,.62,.05),wd(DW) if dead else zp(.8,1.3),bevel=.02,segs=1,M=X,zone=None if dead else 1);lit(m,m.mesh([X@V3(x,y,.03) for x,y in((-.23,-.23),(.23,-.23),(.23,.23),(-.23,.23))],[(0,1,2,3)],flat3(0x6affb0 if dead else 0xffc860),ao=0),253 if dead else 254);m.box((.03,.50,.02),wd(DW),bevel=0,M=X@TR(0,0,.04),ao=0);m.box((.50,.03,.02),wd(DW),bevel=0,M=X@TR(0,0,.04),ao=0)
    deckp(m,L0+.06,z1+.12,3.02,13,.12,TI if not dead else 0x4a5450,5,dead);bx(m,(W+.10,.16,.16),(0,2.99,z1+.12),DW)
    for i in range(9):x=-W/2+.12+(W-.24)*i/8;(abs(x)<1.55 or i in(0,8)) and (not dead or i%3) and ro(m,[(.045,0),(.05,.05),(.03,.12),(.055,.28),(.03,.46),(.045,.54),(.045,.62)],(x,3.05,z1+.12),0,7,zp(.8,1.3) if not dead else wd(0x56605a),zone=None if dead else 1)
    bx(m,(W*.80,.09,.14),(0,3.70,z1+.12),DW)
    for s in(-1,1):                                                             # steps up to it, either side
        for i in range(6):bx(m,(.62,.055,.20),(s*1.78,1.54+.27*i,z1+.92-.145*i),vr(TI if not dead else 0x56605a))
        for q in(-1,1):beam(m,(s*1.78+q*.33,1.30,z1+1.10),(s*1.78+q*.33,3.05,z1+.16),.07,DW)
    # the stern: a flat face with a row of lights, a carved head to it and two lanterns
    N=5
    for k in range(9):
        y0,y1=-.55+.47*k,-.55+.47*(k+1)-.015;y1=min(y1,3.62);f=lambda y:(side(0,(y+1.5)/(rail(0)+1.5)).x if y<rail(0) else side(0,1).x-(y-rail(0))*.16);z_=lambda y:side(0,min(1,(y+1.5)/(rail(0)+1.5))).z
        if dead and k in(4,):continue
        m.loft([[V3(x*f(y),y,z_(y)-dz) for x,y,dz in((-1,y0,0),(1,y0,0),(1,y1,0),(-1,y1,0))],[V3(x*(f(y)+.01),y,z_(y)-dz) for x,y,dz in((-1,y0,.05),(1,y0,.05),(1,y1,.03),(-1,y1,.03))]],(wd(0x4a5652) if dead else (lambda co,nn,t:C(0x6a2a22)*lerp(.7,1.15,sstep(-.6,.9,nn.y))) if k<2 else (lambda co,nn,t,q=(1.0,.92)[k%2]:lerp(.7,1.15,sstep(-.6,.9,nn.y*.7-nn.z*.3))*q)),angle=28,zone=None if dead or k<2 else 0)
    for i in range(4):
        x=-1.05+.70*i;X=TR(x,2.72,L0-.05)@RY(math.pi);m.box((.56,.80,.07),wd(DW) if dead else zp(.8,1.3),bevel=.03,segs=1,M=X,zone=None if dead else 1);lit(m,m.mesh([X@V3(a,b,.04) for a,b in((-.20,-.30),(.20,-.30),(.20,.22),(.10,.32),(-.10,.32),(-.20,.22))],[(0,1,2,3,4,5)],flat3(0x6affb0 if dead else 0xffc860),ao=0),253 if dead else 254);m.box((.03,.62,.02),wd(DW),bevel=0,M=X@TR(0,0,.05),ao=0);m.box((.42,.03,.02),wd(DW),bevel=0,M=X@TR(0,-.02,.05),ao=0)
    P=[(-1.72,3.56),(1.72,3.56),(1.66,3.78),(1.20,3.92),(.70,4.06),(.35,4.32),(0,4.42),(-.35,4.32),(-.70,4.06),(-1.20,3.92),(-1.66,3.78)];plate(m,P,-.06,.06,wd(0x4a5652) if dead else zp(.75,1.2),M=TR(0,0,L0),bevel=.03,zone=None if dead else 1)
    if not dead:ro(m,[(.30,-.01),(.34,.03),(.30,.07),(.26,.05),(0,.05)],(0,4.02,L0-.05),0,18,zp(.7,1.2),RX(-math.pi/2),zone=0);star_4(m,TR(0,4.02,L0-.12)@RY(math.pi),.26)
    for s in(-1,1):tb(m,[(s*1.55,3.80,L0),(s*1.58,4.25,L0-.12),(s*1.60,4.42,L0-.30)],.03,IR,6,3,irn());lantern(m,(s*1.60,4.30,L0-.32),dead)
def star_4(m,M,r):raw(m,[M@V3((r if i%2==0 else r*.36)*math.sin(TAU*i/10),(r if i%2==0 else r*.36)*math.cos(TAU*i/10),0) for i in range(10)]+[M@V3(0,0,.03)],[((i+1)%10,i,10) for i in range(10)],irn(0xffcf50,1.0))
def lantern(m,p,dead=0,s=1.0):
    M=TR(*p)@Matrix.Scale(s,4);IRN=irn(0x3a3e4a,1.3);m.lathe([(.04,.02),(.17,.0),(.19,-.04),(.10,-.02)],8,IRN,M=M,angle=30,caps=False);m.lathe([(0,.14),(.05,.10),(.18,-.02),(.0,-.03)],8,IRN,M=M,angle=30);lit(m,m.lathe([(.12,-.05),(.155,-.25),(.11,-.44)],8,lambda co,n,t:lerp(C(0x3adf8a if dead else 0xffb84a),C(0xd0ffe4 if dead else 0xfff4c0),sstep(-.2,.9,n.y+.5)),M=M,angle=20,caps=False),253 if dead else 254);m.lathe([(0,-.54),(.06,-.50),(.14,-.45),(.12,-.42),(0,-.42)],8,IRN,M=M,angle=30)
    for i in range(4):a=TAU*(i+.5)/4;m.tube([M@V3(.135*math.sin(a),-.04,.135*math.cos(a)),M@V3(.17*math.sin(a),-.25,.17*math.cos(a)),M@V3(.12*math.sin(a),-.45,.12*math.cos(a))],.014,4,IRN,angle=60,ao=.3)
def head(m,dead=0):               # bowsprit, figurehead and anchors
    c=0x8a5a36 if not dead else 0x56605a;m.tube([V3(0,2.55,6.6),V3(0,3.22,8.8),V3(0,4.15,11.8)],lambda u:lerp(.17,.07,u),9,wd(c),angle=60)
    m.loft([[V3(x*w,y-dz*.62,z+dz) for x,dz in((-1,-.16),(1,-.16),(1,.12),(-1,.12))] for y,z,w in((-1.45,6.32,.09),(-.6,6.86,.10),(.2,7.36,.11),(1.2,7.98,.12),(2.1,8.54,.12),(2.86,8.70,.11))],wd(DKW if not dead else 0x46504c),angle=30)       # the stem
    if dead:skull(m,(0,2.45,8.92),2.3)
    else:                                                                       # a heron with its wings laid back
        Z1=zp(.72,1.25,.05);m.tube(spline([V3(0,1.25,8.02),V3(0,1.80,8.62),V3(0,2.38,8.98),V3(0,2.72,8.88),V3(0,2.96,9.02)],4),lambda u:lerp(.20,.09,u),9,Z1,zone=1,angle=60);m.lathe([(0,-.13),(.09,-.08),(.115,.02),(.07,.12),(0,.15)],9,Z1,M=TR(0,2.98,9.08)@RX(.9),zone=1,angle=50);m.loft([[V3(x*w,2.96+y*w-.20*d,9.16+d) for x,y in((-1,0),(0,1),(1,0),(0,-1))] for d,w in((0,.055),(.30,.03),(.52,.006))],irn(0xf0b040,1.0),angle=30)
        for s in(-1,1):
            m.lathe([(0,.0),(.022,.004),(0,.02)],6,flat3(0x14161a),M=TR(s*.095,3.03,9.13)@RZ(-s*math.pi/2),ao=0)
            for k in range(4):m.loft([[V3(s*(.15+.30*u+.02*k),1.62+.27*k*(1-u*.35)+.50*u+h*(1-u*.8)*.15,8.72-1.25*u*(1-.10*k)) for h in(-1,1)] for u in(0,.35,.7,1)],zp(.7,1.2),closed=False,caps=False,angle=60,zone=1);orient(m.parts[-1][0],V3(s,.2,0))
    for s in(-1,1):                                                             # anchors at the bow
        if dead and s>0:continue
        t=T_(6.1);p=side(t,.86);X=TR(s*(p.x+.16),1.35,6.1)@RY(s*.32);IRN=irn(0x4a4e5a,1.3);m.tube([X@V3(0,.62,0),X@V3(0,-.62,0)],.045,6,IRN,angle=60);m.tube([X@V3(0,-.62+.30*(1-math.cos(a)),.44*math.sin(a)) for a in [lerp(-1.15,1.15,i/8) for i in range(9)]],.05,6,IRN,angle=60);m.tube([X@V3(0,.44,-.32),X@V3(0,.44,.32)],.05,6,wd(DKW),angle=60);m.tube([X@V3(0,.72+.10*math.cos(a),.10*math.sin(a)) for a in [TAU*i/10 for i in range(11)]],.022,5,IRN,angle=60);tb(m,[tuple(X@V3(0,.80,0)),tuple(X@V3(-s*.10,1.15,.05)),(s*(side(t,1).x-.05),side(t,1).y+.12,6.1)],.03,0xc8a878,5,3)
def b_war():        # the hull, the deck and everything on it but the canvas: 0 the paint of the hull, 1 the trim
    m=BM('b_war',.7);strakes(m);deckp(m,-4.4,6.0,1.30);deckp(m,5.4,8.0,1.98,11,.10,TI,7);castle(m);head(m)
    bx(m,(3.05,.72,.10),(0,1.64,5.42),0x7a5236)
    for s in(-1,1):orient(m.loft([[V3(s*(side(T_(z),(1.30+1.5)/(rail(T_(z))+1.5)).x-.07),1.30,z),V3(s*(side(T_(z),1).x-.07),rail(T_(z)),z)] for z in(-4.3,-3,-1.5,0,1.5,3,4.5,5.4)],wd(0x7a5236,.8,1.1),closed=False,caps=False,angle=60),V3(-s,0,0));[gun(m,s*1.62,z,s) for z in(-3.5,-1.1,1.3,3.7)]
    mast(m,3.0,10.2,.17);mast(m,-2.6,11.4,.19,nest=1);[shroud(m,z,7.1,s) for z in(3.0,-2.6) for s in(-1,1)]
    for a,b in(((0,10.0,3.0),(0,4.12,11.7)),((0,6.8,3.0),(0,3.28,9.0)),((0,11.2,-2.6),(0,7.0,3.0)),((0,11.2,-2.6),(0,4.40,L0)),((0,7.0,-2.6),(0,1.4,2.6))):m.tube([V3(*a),V3(*a).lerp(V3(*b),.5)+V3(0,-.10,0),V3(*b)],.022,4,wd(0x4a3a2c),angle=60,ao=.2)
    # on deck: a hatch, the capstan, coils of rope, a barrel of water and shot by the guns
    bx(m,(1.35,.20,1.35),(0,1.39,.45),DKW,None,.02);bx(m,(1.12,.06,1.12),(0,1.475,.45),0x1c140e);[bx(m,(1.12,.05,.07),(0,1.51,.45-.42+.21*i),0x9a6c40) for i in range(5)];[bx(m,(.07,.05,1.12),(-.42+.21*i,1.52,.45),0x9a6c40) for i in range(5)]
    ro(m,[(.34,0),(.36,.10),(.22,.16),(.19,.62),(.34,.70),(.36,.92),(.0,.94)],(0,1.30,4.55),0x8a5a36,12);[bx(m,(.05,.05,.05),(.28*math.sin(TAU*i/6),2.10,4.55+.28*math.cos(TAU*i/6)),0x141414) for i in range(6)]
    for x,z in((-1.15,2.55),(1.25,-2.35),(.95,4.75)):[m.tube([V3(x+r*math.sin(a),1.33+.045*k,z+r*math.cos(a)) for a in [TAU*i/14 for i in range(15)]],.035,5,wd(0xc8a878),angle=60,ao=.5) for k,r in enumerate((.24,.22,.23,.20))]
    for s in(-1,1):
        for z in(-2.3,.1,2.5):[m.lathe([(.075*math.sin(math.pi*i/6),-.075*math.cos(math.pi*i/6)) for i in range(7)],8,irn(0x2a2e38,1.4),M=TR(s*2.0+dx,1.38+dy,z+dz),angle=60) for dx,dy,dz in((0,0,-.08),(0,0,.08),(-s*.12,0,0),(-s*.05,.11,0))]
    X=TR(0,3.02,-5.15)                                                          # the wheel, on the deck aft
    bx(m,(.30,.72,.26),(0,3.38,-5.32),DKW,None,.02);m.tube([X@V3(.46*math.sin(a),.92+.46*math.cos(a),0) for a in [TAU*i/20 for i in range(21)]],.038,6,wd(0x9a6238),angle=60);ro(m,[(.10,-.07),(.11,0),(.08,.09),(0,.11)],(0,3.94,-5.15),0,10,brs(),RX(math.pi/2));[m.tube([X@V3(.08*math.sin(a),.92+.08*math.cos(a),0),X@V3(.64*math.sin(a),.92+.64*math.cos(a),0)],.024,5,wd(0x9a6238),angle=60) for a in [TAU*i/8 for i in range(8)]]
    lantern(m,(0,5.4,-2.36),0,.9);tb(m,[(0,5.44,-2.40),(0,5.58,-2.62)],.02,IR,5,1);return m
SAILS=((5.55,5.95,3.15,6.10,.85),(4.25,5.05,6.42,8.72,.62))       # width at the head, at the foot, foot, head, belly
def yards(m,c=0x8a5a36,dead=0):
    for w0,w1,y0,y1,b in SAILS:m.tube([V3(-w0*.55,y1+.05,.24),V3(0,y1+.06,.24),V3(w0*.55,y1+.05,.24)],lambda u:.085-.040*abs(u-.5)*2,7,wd(c),angle=60);m.lathe([(.18,-.06),(.21,0),(.18,.06)],10,irn(0x3a3e4a,1.3),M=TR(0,y1+.06,.10)@RX(math.pi/2),caps=False,angle=40)
def b_set():        # one mast's canvas, set and drawing: 0 its colour. The mast is the y axis
    m=BM('b_set',.4);yards(m);NX,NY=8,6
    for w0,w1,y0,y1,b in SAILS:
        def P(i,j):u=i/NX*2-1;v=j/NY;w=lerp(w0,w1,v**.8)/2;return V3(u*w*(1-.05*math.sin(math.pi*v)),lerp(y1,y0,v)+(.22*(1-u*u) if j==NY else 0),.30+b*math.sin(math.pi*min(1,v*.92+.04))**.8*(1-.55*u*u)+.10*v)
        G=[[P(i,j) for i in range(NX+1)] for j in range(NY+1)]
        for f in(1,-1):orient(m.loft([[p+V3(0,0,-.012 if f<0 else 0) for p in r] for r in G],lambda co,n,t,f=f:lerp(.70,1.10,sstep(-.5,.9,n.y*.55+abs(n.z)*.5))*(1.0 if f>0 else .90)*(1.0-.05*(int((co.x+9)*1.45)%2)),closed=False,caps=False,angle=70,zone=0,ao=.35),V3(0,0,f))
        m.tube([p+V3(0,0,.0) for p in [r[0] for r in G]]+[p for p in G[-1][1:]]+[r[NX] for r in G[::-1]][1:],.026,5,wd(0xc8a878),angle=60,ao=.3)
        for i in range(1,NX):[tb(m,[tuple(P(i,2)+V3(0,0,f*.02)),tuple(P(i,2)+V3(.02,-.24,f*.05))],.010,0xd8c8a0,4,1) for f in(1,)]
        for i in range(NX+1):x=(i/NX*2-1)*w0/2;m.tube([V3(x+.09*math.cos(a)*0,y1+.05+.10*math.cos(a),.24+.10*math.sin(a)) for a in [TAU*k/6 for k in range(7)]],.014,4,wd(0xc8a878),angle=60,ao=.3)
    for s in(-1,1):tb(m,[(s*2.9,3.25,.55),(s*2.6,2.55,-.6),(s*2.2,2.25,-1.4)],.016,0x6a5840,4,3)
    return m
def b_furl():       # the same, rolled up on the yards
    m=BM('b_furl',.3);yards(m);rn=random.Random(4)
    for w0,w1,y0,y1,b in SAILS:
        n=18;R=[]
        for i in range(n+1):
            u=i/n;x=(u*2-1)*w0*.50;r=.17*(1-.30*abs(u*2-1))*(1.0 if i%3 else .74)*(1+rn.uniform(-.08,.08)) if 0<i<n else .06;R.append([V3(x,y1-.10+r*1.15*math.cos(TAU*k/9)-(.05 if i%3 else 0),.30+r*math.sin(TAU*k/9)) for k in range(9)])
        m.loft(R,lambda co,nn,t:lerp(.66,1.12,sstep(-.8,.9,nn.y*.8+nn.z*.3)),angle=60,zone=0)
        for i in range(0,n+1,3):x=(i/n*2-1)*w0*.50;m.tube([V3(x,y1-.03+.17*math.cos(a),.28+.17*math.sin(a)) for a in [TAU*k/8 for k in range(9)]],.018,4,wd(0xb89868),angle=60,ao=.3)
    return m
def b_flag():       # the colours, from the masthead: 0
    m=BM('b_flag',.3);m.tube([V3(0,-.1,0),V3(0,1.35,0)],.026,6,wd(0x4a3020),angle=60);NX=9
    for f in(1,-1):orient(m.loft([[V3(.03+1.75*i/NX,1.28-.90*j/3*(1-.22*i/NX)-.10*(i/NX)**2,.13*math.sin(i*.95+j*.3)*(i/NX)**.7-(.01 if f<0 else 0)) for i in range(NX+1)] for j in range(4)],lambda co,n,t:lerp(.72,1.14,sstep(-.8,.9,n.z*f*.8+n.y*.3)),closed=False,caps=False,angle=70,zone=0,ao=.2),V3(0,0,f));leafy(m,m.parts[-1][0]) if 0 else None
    return m
def b_dead():       # a ship that went down and did not stay there
    m=BM('b_dead',.7);strakes(m,1,5);deckp(m,-4.4,6.0,1.30,15,.14,0x4e5a55,4,1);castle(m,1);head(m,1);G=0x56605a
    mast(m,3.0,10.0,.17,G,dead=1);m.tube([V3(0,1.2,-2.6),V3(.02,3.4,-2.6),V3(.10,5.6,-2.7)],lambda u:lerp(.19,.15,u),10,wd(G),angle=60);[m.loft([[V3(.10+.05*q*math.cos(a)+.10*math.cos(a),y,-2.7+.10*math.sin(a)) for a in [TAU*k/5 for k in range(5)]] for y,q in((5.55,1),(6.1,-1.2))],wd(0x8a948c),angle=20)]
    m.tube([V3(.35,5.4,-2.5),V3(1.7,3.4,-.6),V3(2.45,2.2,.9),V3(3.1,1.2,2.2)],lambda u:lerp(.13,.07,u),8,wd(G),angle=60)                          # the rest of it, down across the rail
    [shroud(m,3.0,7.1,s,0x3a4440,1) for s in(-1,1)];m.tube([V3(0,9.9,3.0),V3(0,6.6,7.6),V3(0,4.12,11.7)],.022,4,wd(0x3a4440),angle=60,ao=.2)
    rn=random.Random(8)
    for i in range(26):                                                         # weed over the side, and what grows there
        t=.04+.90*(i//2)/12.5+rn.uniform(-.02,.02);s=1 if i%2 else -1;p=side(t,1,.06);y0=p.y+.10;L=rn.uniform(.5,1.5);m.tube([V3(s*p.x,y0,p.z),V3(s*(p.x+.07),y0-L*.4,p.z+rn.uniform(-.06,.06)),V3(s*(p.x+.04),y0-L,p.z+rn.uniform(-.14,.14))],lambda u:lerp(.050,.012,u),5,wd(0x2e5a44,.7,1.4),angle=60,ao=.4)
    for i in range(34):t=rn.uniform(.05,.93);s=rn.choice((-1,1));u=rn.uniform(.32,.60);p=side(t,u,.05);r=rn.uniform(.04,.085);m.lathe([(r,0),(r*.55,r*1.1),(r*.28,r*1.0),(0,r*.6)],6,lambda co,n,q:C(0xc8d0c0)*lerp(.6,1.1,sstep(-.8,.8,n.y)),M=TR(s*p.x,p.y,p.z)@RZ(-s*math.pi/2),angle=30,ao=.4)
    for x,z,a in((-.9,1.9,.7),(1.0,-.6,2.3),(.3,3.9,4.0)):skull(m,(x,1.46,z),1.5)
    lit(m,m.lathe([(0,1.34),(.55,1.345),(.95,1.33)],16,lambda co,nn,t:lerp(C(0xc0ffe0),C(0x2a8a62),sstep(0,.9,math.hypot(co.x,co.z-.45))),M=TR(0,0,.45),caps=False,angle=60),253);bx(m,(1.35,.12,.12),(0,1.38,1.1),0x3a4642);bx(m,(1.35,.12,.12),(0,1.38,-.2),0x3a4642)
    return m
def b_rags():       # what is left of a dead ship's canvas on one mast
    m=BM('b_rags',.3);yards(m,0x56605a);rn=random.Random(6);NX,NY=10,7
    for q,(w0,w1,y0,y1,b) in enumerate(SAILS):
        P=lambda i,j:(lambda u,v:V3(u*lerp(w0,w1,v)/2,lerp(y1,y0,v)+(rn_[i%len(rn_)]*.55 if j==NY else 0),.30+b*.7*math.sin(math.pi*min(1,v*.92+.04))*(1-.5*u*u)+.06*math.sin(i*1.7+j)))(i/NX*2-1,j/NY)
        rn_=[rn.uniform(-.6,1.1) for _ in range(11)];hole={(2,4),(3,4),(3,5),(7,2),(7,3),(5,6),(8,5),(8,6),(1,6),(0,5)} if q==0 else {(2,3),(6,4),(7,4),(7,5),(1,5),(4,6),(9,6)};V=[P(i,j) for j in range(NY+1) for i in range(NX+1)];F=[]
        for j in range(NY):
            for i in range(NX):
                a=j*(NX+1)+i;b_,c,d=a+1,a+NX+2,a+NX+1
                if (i,j) in hole:
                    if (i+j)%3==0:F.append((a,d,b_))
                    continue
                F+=[(a,d,c),(a,c,b_)]
        for f in(1,-1):raw(m,[v+V3(0,0,-.012 if f<0 else 0) for v in V],[t if f>0 else t[::-1] for t in F],lambda co,n,t,f=f:C(0x7a8a86)*(lerp(.55,1.12,sstep(-.6,.9,n.y*.4+abs(n.z)*.6))*(1.0 if f>0 else .8)*(1+.25*noise(V3(co.x*1.1,co.y*1.5,q*7),2))))
        for i in range(0,NX+1,2):x=(i/NX*2-1)*w0/2;m.tube([V3(x,y1+.05+.10*math.cos(a),.24+.10*math.sin(a)) for a in [TAU*k/6 for k in range(7)]],.014,4,wd(0x5a5a4a),angle=60,ao=.3)
    return m
