# Underground (Build 16.38): what the walls, corners, doorways and floors of every dungeon are dressed with. Wall pieces stand with the
# wall face at z 0 and reach into the room (+z); floor pieces are centred. Zone 0 takes the colour of the place's own stone.
from p_out import *
ZS=lambda a=.60,b=1.14,nz=.20:zp(a,b,nz,3)
def blk(m,s,p,R=None,bev=.030,k=None):q=k or RND.uniform(.86,1.10);z=ZS();m.box(s,lambda co,n,t:z(co,n,t)*q,bevel=bev,segs=1,M=TR(*p)@(R or I4),zone=0)
def w_base():
    m=M_('w_base');x=-2
    for w in(1.12,.86,1.06,.96):blk(m,(w-.022,.36,.26+RND.uniform(0,.06)),(x+w/2,.17,.0));x+=w
    return m
def w_cap():
    m=M_('w_cap');z=ZS();m.loft([[V3(x,4.4+y,q) for y,q in((0,-.05),(0,.26),(-.09,.26),(-.13,.17),(-.22,.14),(-.27,.06),(-.27,-.05))] for x in(-2,2)],z,zone=0,angle=30)
    for i in range(4):blk(m,(.24,.13,.10),(-1.5+i,4.085,.05),bev=0)
    return m
def w_pier():
    h=4.4;m=M_('w_pier');z=ZS();blk(m,(.86,.34,.46),(0,.17,.10),k=.94);blk(m,(.74,.12,.38),(0,.40,.09),k=1.04);n=5
    for i in range(n):hh=(h-1.02)/n;blk(m,(.56 if i%2 else .60,hh-.020,.26),(0,.46+hh*(i+.5),.08),bev=.026)
    m.loft([[V3(x*w,y,q) for x,q in((-1,-.05),(1,-.05),(1,d),(-1,d))] for y,w,d in((h-.56,.30,.21),(h-.50,.33,.24),(h-.44,.33,.24),(h-.34,.44,.34),(h-.22,.46,.36))],z,zone=0,angle=25);blk(m,(1.02,.22,.52),(0,h-.11,.12),k=1.06);return m
def w_quoin():
    m=M_('w_quoin')
    for i in range(9):a=i%2;blk(m,(.94 if a else .56,.476,.56 if a else .94),(-.47+.055 if a else -.28+.055,.245+.489*i,-.28+.055 if a else -.47+.055),bev=.030)
    return m
def w_arch():
    m=M_('w_arch');R=1.62;yc=2.42
    for s in(-1,1):
        for i in range(5):blk(m,(.42 if i%2 else .38,.476,.80 if i%2 else .72),(s*(2-(.21 if i%2 else .19)),.245+.485*i,0))
        blk(m,(.50,.13,.88),(s*1.76,yc+.03,0),k=1.08)
    n=9
    for i in range(n):
        a0=math.pi*(i/n-.5);a1=math.pi*((i+1)/n-.5);k=1.10 if i==n//2 else RND.uniform(.88,1.06);r1=R+.40+(.10 if i==n//2 else 0);d=.40+(.05 if i==n//2 else 0);z=ZS()
        m.loft([[V3(q*math.sin(a)*(1.0),yc+.10+q*math.cos(a),zz) for q,a in((R,a0+.012),(R,(a0+a1)/2),(R,a1-.012),(r1,a1-.012),(r1,(a0+a1)/2),(r1,a0+.012))] for zz in(-d,d)],lambda co,nn,t,k=k,z=z:z(co,nn,t)*k,zone=0,angle=30,bevel=.022,segs=1)
    for s in(-1,1):m.loft([[V3(s*x,y,zz) for x,y in((2.0,2.5),(2.0,4.42),(.2,4.42),(.62,4.32),(1.2,4.02),(1.66,3.5),(1.93,2.85))] for zz in(-.30,.30)],lambda co,nn,t,z=ZS():z(co,nn,t)*.86,zone=0,angle=25)
    return m
def w_sconce():
    m=M_('w_sconce');bx(m,(.17,.42,.045),(0,2.02,.02),IR,paint=irn(),bev=.012)
    for y in(1.88,2.16):nail(m,(0,y,.043),r=.018)
    tb(m,[(0,1.94,.04),(0,1.90,.16),(0,2.02,.235)],.022,IR,6,4,irn());ro(m,[(.036,1.98),(.052,1.99),(.072,2.13),(.090,2.16),(.080,2.175),(.058,2.14),(.040,2.00)],(0,0,.25),IR,10,irn(),caps=False)
    ro(m,[(0,1.80),(.026,1.80),(.034,2.12),(.050,2.18),(.056,2.27),(0,2.29)],(0,0,.25),OAK,9);ro(m,[(.054,2.15),(.064,2.17),(.066,2.26),(.050,2.29)],(0,0,.25),0x3a2a20,9,caps=False);flame(m,(0,2.25,.25),1.30,3,2);return m
def w_banner():
    m=M_('w_banner');P=zp(.62,1.12,.05);tb(m,[(-.70,3.60,.13),(.70,3.60,.13)],.030,DK,8,1)
    for s in(-1,1):ball(m,.050,brs(),M=TR(s*.73,3.60,.13),seg=8,rows=5);tb(m,[(s*.50,3.60,.13),(s*.50,3.64,0)],.018,IR,6,1,irn())
    rn=random.Random(5);n=12;H=[2.05+.10*math.sin(i*2.3)+(.30 if i in(3,8) else 0)+rn.uniform(-.10,.10) for i in range(n+1)];zz=lambda x,y:.13+.035*math.sin(x*7)*(3.6-y)/1.6;R=[]
    for i in range(n+1):x=-.56+1.12*i/n;y0=3.60-H[i]*.98;R.append([V3(x,lerp(y0,3.585,t/5),zz(x,lerp(y0,3.585,t/5))+.012) for t in range(6)]+[V3(x,lerp(y0,3.585,t/5),zz(x,lerp(y0,3.585,t/5))-.012) for t in range(5,-1,-1)])
    m.loft(R,P,zone=0,angle=60)
    for x in(-.50,.50):m.loft([[V3(x+a*.028,y,zz(x,y)+.017) for a in(-1,1)]+[V3(x+a*.028,y,zz(x,y)+.013) for a in(1,-1)] for y in(3.56,3.0,2.4,1.86)],flat3(0xd8b050),angle=40,ao=.4)
    E=[(0,.36),(.09,.10),(.33,.10),(.15,-.05),(.22,-.32),(0,-.15),(-.22,-.32),(-.15,-.05),(-.33,.10),(-.09,.10)];plate(m,E,.158,.168,flat3(0xe0bc60),M=TR(0,2.82,0),bevel=0,ao=.3) if 0 else m.loft([[V3(.26*math.sin(a),2.80+.30*math.cos(a),.170+.0*k) for a in [TAU*i/16 for i in range(16)]] for k in(0,1)][:1]+[[V3(.26*math.sin(a),2.80+.30*math.cos(a),.180) for a in [TAU*i/16 for i in range(16)]]],flat3(0xe0bc60),angle=30);m.loft([[V3(.17*math.sin(a),2.80+.20*math.cos(a),z) for a in [TAU*i/4 for i in range(4)]] for z in(.178,.188)],P,zone=0,angle=20)
    return m
def w_chains():
    m=M_('w_chains')
    for s,L in((-1,7),(1,9)):
        bx(m,(.15,.15,.035),(s*.42,3.00,.018),IR,paint=irn(),bev=.010);m.tube([V3(s*.42+.040*math.sin(a),2.98+.045*math.cos(a),.050) for a in [TAU*i/8 for i in range(9)]],.011,5,irn(),angle=60)
        for i in range(L):y=2.90-.092*i;R=RY(math.pi/2*(i%2));m.tube([TR(s*.42+.02*math.sin(i*.6),y,.062+.004*i)@R@V3(.027*math.sin(a),.060*math.cos(a),0) for a in [TAU*k/8 for k in range(9)]],.0100,4,irn(0x565a68,1.8),angle=60)
        y=2.90-.092*L;m.lathe([(.062,-.035),(.075,-.035),(.075,.035),(.062,.035)],12,irn(0x4a4e5c),M=TR(s*.42,y-.05,.075)@RX(1.2),angle=30,caps=False)
    return m
def skull(m,p,s=1,R=None,col=0xe8dcc0):
    M=TR(*p)@(R or I4)@Matrix.Scale(s,4);P=lambda co,n,t:C(col)*lerp(.62,1.08,sstep(-.7,.9,n.y));m.lathe([(0,-.075),(.055,-.070),(.082,-.020),(.088,.030),(.062,.085),(0,.105)],11,P,M=M@TR(0,.09,-.012),deform=lambda v,a:V3(v.x*.92,v.y,v.z*1.12),angle=60);m.box((.090,.060,.050),P,bevel=.012,segs=1,M=M@TR(0,.030,.055))
    for x in(-1,1):m.lathe([(0,.006),(.024,.004),(.026,-.004)],8,flat3(0x1c1410),M=M@TR(x*.033,.088,.084)@RX(math.pi/2)@RY(0),angle=30,ao=0)
    m.box((.014,.020,.010),flat3(0x1c1410),bevel=0,M=M@TR(0,.060,.082),ao=0)
    for x in(-.024,-.008,.008,.024):m.box((.003,.020,.004),flat3(0x3a2c22),bevel=0,M=M@TR(x,.014,.081),ao=0)
def skull2(m,p,s=1,R=None,col=0xe8dcc0):      # the same, for a wall of them
    M=TR(*p)@(R or I4)@Matrix.Scale(s,4);P=lambda co,n,t:C(col)*lerp(.62,1.08,sstep(-.7,.9,n.y));m.lathe([(.050,-.070),(.084,-.015),(.084,.045),(.045,.098),(0,.105)],7,P,M=M@TR(0,.09,-.012),angle=60);m.box((.085,.060,.050),P,bevel=0,M=M@TR(0,.030,.055))
    for x in(-1,1):
        ob=m.mesh([V3(x*.034+.024*a,.090+.024*b,.086) for a,b in((-1,0),(0,-1),(1,0),(0,1))],[(0,1,2,3)],flat3(0x1c1410),M=M,ao=0)
        if ob.data.polygons[0].normal.dot(M.to_3x3()@V3(0,0,1))<0:ob.data.flip_normals()
def bone(m,a,b,r=.018,col=0xe4d8ba):
    a,b=V3(*a),V3(*b);P=lambda co,n,t:C(col)*lerp(.62,1.08,sstep(-.7,.9,n.y));m.tube([a,a.lerp(b,.12),a.lerp(b,.5),a.lerp(b,.88),b],lambda u:r*(1.5 if u<.05 or u>.95 else .95 if .1<u<.9 else 1.1),6,P,angle=60)
def w_niche():
    m=M_('w_niche');z=ZS();n=7;R=.50;yc=1.72;m.loft([[V3(x,y,.012) for x,y in((-.48,.84),(.48,.84),(.48,yc),(.34,yc+.34),(0,yc+.48),(-.34,yc+.34),(-.48,yc))],[V3(x,y,.022) for x,y in((-.48,.84),(.48,.84),(.48,yc),(.34,yc+.34),(0,yc+.48),(-.34,yc+.34),(-.48,yc))]],flat3(0x14121a),angle=20,ao=0)
    blk(m,(1.42,.15,.40),(0,.80,.16),k=1.06);blk(m,(1.10,.12,.26),(0,.67,.10),k=.92)
    for s in(-1,1):
        for i in range(2):blk(m,(.20,.415,.20),(s*.585,1.09+.425*i,.07))
    for i in range(n):a0=math.pi*(i/n-.5);a1=math.pi*((i+1)/n-.5);k=RND.uniform(.9,1.1);m.loft([[V3(q*math.sin(a),yc+.02+q*math.cos(a),zz) for q,a in((R,a0+.02),(R,a1-.02),(R+.20,a1-.02),(R+.20,a0+.02))] for zz in(-.02,.17)],lambda co,nn,t,k=k:z(co,nn,t)*k,zone=0,angle=30)
    skull(m,(-.06,.875,.15),1.35,RY(.25));bone(m,(-.32,.90,.22),(.16,.90,.26),.020);bone(m,(-.24,.90,.30),(.22,.90,.20),.018)
    for x,h in((.28,.22),(.37,.13),(-.36,.16)):cy(m,.032,.028,h,(x,.875,.14),CRM,8,flat3(0xf0e4c4));flame(m,(x,.875+h,.14),.24,1,2)
    return m
def w_relief():
    m=M_('w_relief');z=ZS();blk(m,(1.50,.16,.24),(0,1.28,.08),k=1.05);blk(m,(1.50,.16,.24),(0,3.12,.08),k=1.05)
    for s in(-1,1):blk(m,(.16,1.68,.18),(s*.67,2.20,.06),k=.95)
    m.box((1.2,1.70,.06),lambda co,n,t:z(co,n,t)*.80,bevel=0,M=TR(0,2.20,.02),zone=0)
    m.lathe([(0,-.60),(.24,-.54),(.40,-.26),(.44,.06),(.38,.36),(.20,.56),(0,.60)],16,z,M=TR(0,2.20,.04),deform=lambda v,a:V3(v.x,v.y,max(-.02,v.z*.46)),zone=0,angle=50)
    for s in(-1,1):
        m.lathe([(0,.0),(.095,.0),(.10,-.02)],10,lambda co,n,t:.30,M=TR(s*.17,2.30,.205)@RX(math.pi/2-.25)@RZ(0),zone=0,angle=30,ao=0);m.tube(spline([V3(s*.05,2.40,.24),V3(s*.18,2.47,.22),V3(s*.32,2.38,.15)],4),.042,6,z,zone=0,angle=60)
    m.loft([[V3(x*w,y,q) for x,q in((-1,.15),(0,d),(1,.15))] for y,w,d in((2.42,.035,.25),(2.20,.055,.31),(2.08,.085,.30))],z,zone=0,angle=30);m.loft([[V3(.17*math.sin(a),1.92+.085*math.cos(a),zz) for a in [TAU*i/12 for i in range(12)]] for zz in(.14,.225)],lambda co,n,t:.24,zone=0,angle=20,ao=0)
    m.tube([V3(.18*math.sin(a),1.92+.095*math.cos(a),.215) for a in [TAU*i/14 for i in range(15)]],.030,6,z,zone=0,angle=60);return m
def w_crack():
    m=M_('w_crack');J=[(-.05,3.7),(.10,3.2),(-.08,2.7),(.14,2.2),(.02,1.7),(.24,1.2),(.12,.7)];m.loft([[V3(x-w,y,.006),V3(x,y+.02,.012),V3(x+w,y,.006)] for (x,y),w in zip(J,(.01,.05,.07,.10,.09,.13,.03))],flat3(0x0c0a10),angle=20,ao=0,caps=False)
    m.loft([[V3(x-w,y,.006),V3(x,y+.02,.012),V3(x+w,y,.006)] for (x,y),w in zip([(.14,2.2),(.42,2.35),(.62,2.62)],(.06,.045,.005))],flat3(0x0c0a10),angle=20,ao=0,caps=False)
    for x,y,r in((-.36,2.45,.10),(.48,1.75,-.14),(-.26,1.35,.20)):blk(m,(.52,.30,.16),(x,y,.03),RZ(r)@RX(.08))
    for i,(x,z,s) in enumerate(((-.42,.38,.20),(.10,.52,.27),(.55,.34,.18),(-.05,.24,.16),(.36,.70,.12),(-.66,.66,.10))):rocky(m,(x,-.02,z),(s,s*.70,s*.86),0,i+3,7,5,zone=0)
    return m
def f_rubble():
    m=M_('f_rubble')
    for i,(x,z,s,y) in enumerate(((0,0,.42,0),(.52,.12,.27,0),(-.50,.16,.30,0),(.14,.56,.24,0),(-.24,.62,.16,0),(.74,.52,.13,0),(-.80,.52,.12,0),(.10,.08,.26,.42),(.42,-.28,.30,.10))):rocky(m,(x,y-.03,z),(s,s*.72,s*.88),0,i+5,8,5,zone=0)
    blk(m,(.62,.26,.34),(-.18,.40,-.22),RY(.6)@RZ(.35));blk(m,(.44,.24,.30),(.62,.13,-.10),RY(-.5)@RZ(-.12));return m
def f_slab():
    m=M_('f_slab')
    for x,z,w,d,r,t,h in((-.52,-.46,.96,.86,.03,.05,.045),(.50,-.52,.92,.78,-.05,-.03,.03),(-.48,.50,.84,.92,.06,-.05,.05),(.52,.44,.98,.94,-.03,.04,.035)):blk(m,(w,.11,d),(x,h-.02,z),RY(r)@RZ(t),bev=.022)
    rocky(m,(.02,-.03,.02),(.13,.08,.11),0,3,7,4,zone=0);rocky(m,(1.10,-.03,.10),(.09,.06,.08),0,4,6,4,zone=0);return m
def f_bones():
    m=M_('f_bones');rn=random.Random(8)
    m.lathe([(0,0),(.62,.0),(.48,.09),(.24,.16),(0,.18)],12,lambda co,n,t:C(0xb8a888)*lerp(.6,1.0,sstep(-.2,.9,n.y))*(1+.18*noise(co,9)),deform=lambda v,a:V3(v.x*(1+.16*math.sin(a*3)),v.y,v.z*(.86+.10*math.cos(a*2))),angle=60)
    for i in range(12):a=rn.random()*TAU;r=rn.uniform(.0,.42);L=rn.uniform(.16,.27);t=rn.random()*TAU;x,z=r*math.sin(a),r*math.cos(a);y=.17*(1-r/.62)+.03;bone(m,(x-L*math.sin(t),y+rn.uniform(-.01,.05),z-L*math.cos(t)),(x+L*math.sin(t),y+rn.uniform(-.01,.05),z+L*math.cos(t)),.019)
    skull(m,(.10,.15,.10),1.25,RY(.5));skull(m,(-.34,.06,.20),1.15,RY(-.7)@RX(-.2));skull(m,(.42,.03,.26),1.1,RY(1.1)@RZ(.5))
    for i in range(5):a=.35+i*.22;m.tube([V3(-.10+.16*math.sin(q)*1.0,.10+.15*math.cos(q),-.30+.075*i) for q in [-1.3+2.6*k/7 for k in range(8)]],.012,5,lambda co,n,t:C(0xe4d8ba)*lerp(.62,1.08,sstep(-.7,.9,n.y)),angle=60)
    return m
def f_skel():
    m=M_('f_skel');skull(m,(.03,.80,.26),1.35,RZ(.28)@RX(.30));tb(m,[(0,.10,.20),(0,.45,.12),(.02,.80,.20)],.026,0xe0d4b4,6,4,lambda co,n,t:C(0xe0d4b4)*lerp(.6,1.05,sstep(-.7,.9,n.y)))
    for i in range(5):y=.42+.075*i;w=.150-.012*abs(i-2.4);m.tube([V3(w*math.sin(q),y-.030*math.cos(q),.13+.0+.115*(1-math.cos(q))*.9) for q in [-2.7+5.4*k/12 for k in range(13)]],.0135,5,lambda co,n,t:C(0xe4d8ba)*lerp(.6,1.08,sstep(-.7,.9,n.y)),angle=60)
    m.lathe([(.05,-.05),(.135,.0),(.165,.07),(.13,.09),(.06,.03)],10,lambda co,n,t:C(0xd8ccb0)*lerp(.6,1.05,sstep(-.7,.9,n.y)),M=TR(0,.09,.20),deform=lambda v,a:V3(v.x*1.1,v.y,v.z*.7),angle=50,caps=False)
    bone(m,(.12,.10,.24),(.22,.34,.58),.026);bone(m,(.22,.34,.58),(.26,.03,.90),.022);bone(m,(-.12,.09,.24),(-.26,.07,.66),.026);bone(m,(-.26,.07,.66),(-.34,.04,1.08),.022)
    for s,F in((1,(.26,.03,.90)),(-1,(-.34,.04,1.08))):
        for k in(-1,0,1):bone(m,F,(F[0]+.03*k,.03,F[2]+.15),.010)
    bone(m,(.17,.74,.16),(.33,.44,.22),.020);bone(m,(.33,.44,.22),(.36,.10,.42),.018);bone(m,(-.17,.74,.16),(-.36,.48,.18),.020);bone(m,(-.36,.48,.18),(-.46,.08,.34),.018);bone(m,(-.17,.755,.17),(.17,.755,.17),.014)
    for s,H in((1,(.36,.10,.42)),(-1,(-.46,.08,.34))):
        for k in(-1,0,1):bone(m,H,(H[0]+.030*k,.025,H[2]+.10),.007)
    m.loft([[V3(x*w,y,z) for x,z in((-1,.06),(1,.06),(1.05,.24),(-1.05,.24))] for y,w in((.02,.20),(.13,.18),(.17,.16))],lambda co,n,t:C(0x5a4234)*lerp(.6,1.1,sstep(-.6,.9,n.y)),angle=40);return m
def f_coffin():
    m=M_('f_coffin');z=ZS();blk(m,(1.16,.14,2.40),(0,.07,0),k=.92);blk(m,(.96,.56,2.16),(0,.42,0),k=1.0)
    for s in(-1,1):
        for k in(-1,0,1):m.box((.05,.34,.50),lambda co,n,t:z(co,n,t)*.84,bevel=.012,segs=1,M=TR(s*.475,.42,k*.68),zone=0)
    m.loft([[V3(x*w+.10,y,zz*d+.0) for x,zz in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w,d in((.70,.56,1.18),(.80,.56,1.18),(.92,.40,1.04))],lambda co,n,t:z(co,n,t)*1.08,zone=0,angle=25,bevel=.022,segs=1,M=RY(.07))
    m.loft([[V3(.10+x*.13*w,.915+y,zz) for x,y in((-1,0),(-.6,.10),(.6,.10),(1,0))] for zz,w in((-.55,.5),(-.40,1.35),(.10,1.15),(.70,.80),(.82,.5))],z,zone=0,angle=50,M=RY(.07));m.lathe([(0,-.12),(.10,-.09),(.125,0),(.09,.10),(0,.12)],10,z,M=RY(.07)@TR(.10,.985,-.72)@RX(math.pi/2)@Matrix.Diagonal((1,1,.7,1)),zone=0,angle=60)
    m.loft([[V3(.10+x*w,1.03,zz) for x in(-1,1)]+[V3(.10+x*w,1.055,zz) for x in(1,-1)] for zz,w in((-.42,.02),(.42,.022))],z,zone=0,angle=20,M=RY(.07));m.box((.24,.025,.045),z,bevel=0,M=RY(.07)@TR(.10,1.045,-.22),zone=0);return m
def urn(m,p,s,c,band,broke=0):
    pr=[(0,0),(.12,0),(.13,.03),(.20,.16),(.245,.32),(.225,.46),(.125,.56),(.115,.60),(.16,.66),(.14,.67),(.095,.60),(0,.58)] if not broke else [(0,0),(.12,0),(.13,.03),(.20,.16),(.245,.32),(.225,.34),(.18,.17),(0,.04)]
    A=C(c);B=C(band);M=TR(*p)@Matrix.Scale(s,4);pr=edged(pr,(.24,.30,.36,.39));m.lathe(pr,14,lambda co,n,t:(B if (.24*s<co.y-p[1]<.30*s or .36*s<co.y-p[1]<.39*s) else A)*lerp(.62,1.14,sstep(-.8,.9,n.y*.6+n.z*.4)),M=M,deform=(lambda v,a:V3(v.x,v.y+(.09*math.sin(a*3+1) if v.y>.3 else 0),v.z)) if broke else None,angle=50)
def f_urns():
    m=M_('f_urns');urn(m,(0,0,0),1.15,0xa8623a,0x3a2a24);urn(m,(.46,0,.14),.80,0x8a7a62,0x5a2a20);urn(m,(-.40,0,.22),.95,0x9a5434,0xe0c890,1)
    for x,z,r in((-.62,.40,.4),(-.24,.50,1.2),(-.52,.06,2.2)):plate(m,[(-.08,-.05),(.06,-.07),(.09,.05),(-.03,.08)],-.010,.010,wd(0x9a5434),M=TR(x,.012,z)@RY(r)@RX(math.pi/2-.1),bevel=0)
    return m
def f_candles():
    m=M_('f_candles');m.lathe([(0,0),(.40,0),(.30,.030),(.12,.045),(0,.045)],14,lambda co,n,t:C(0xe8dcc0)*lerp(.7,1.04,sstep(-.2,.9,n.y)),deform=lambda v,a:V3(v.x*(1+.20*math.sin(a*4)),v.y,v.z*(1+.16*math.cos(a*3))),angle=60)
    for x,z,h,r in((0,0,.36,.050),(.14,.05,.24,.044),(-.13,.07,.28,.046),(.04,.17,.15,.042),(-.08,-.13,.19,.044),(.20,-.10,.11,.040),(-.24,-.03,.10,.038)):
        ro(m,[(0,0),(r*1.25,0),(r*1.06,.03),(r,h*.85),(r*1.05,h),(r*.6,h-.012),(0,h-.014)],(x,.02,z),CRM,9,lambda co,n,t:C(0xf6ecd0)*lerp(.74,1.05,sstep(-.6,.9,n.y+n.z*.3)));flame(m,(x,.02+h-.01,z),.27,1,int(h*100))
    return m
def f_brazier():
    m=M_('f_brazier')
    for i in range(3):a=TAU*i/3+.3;tb(m,[(.13*math.sin(a),.86,.13*math.cos(a)),(.20*math.sin(a),.46,.20*math.cos(a)),(.36*math.sin(a),0,.36*math.cos(a))],.024,IR,6,3,irn())
    m.tube([V3(.215*math.sin(a),.42,.215*math.cos(a)) for a in [TAU*i/12 for i in range(13)]],.016,5,irn(),angle=60);ro(m,[(0,.80),(.16,.81),(.31,.95),(.365,1.10),(.385,1.13),(.36,1.14),(.33,1.09),(0,1.06)],(0,0,0),IR,14,irn(0x3e4250,1.3))
    for i in range(11):a=i*2.4;r=.27*math.sqrt(i/11);hot=i<7;rocky(m,(r*math.sin(a),1.04,r*math.cos(a)),(.075,.055,.07),0,i,6,4,paint=(lambda co,n,t,h=hot:lerp(C(0xd83a10),C(0xffb040),sstep(-.2,.9,n.y)) if h else C(0x2a1a18)*lerp(.6,1.6,sstep(-.3,.9,n.y))));hot and lit(m,m.parts[-1][0])
    flame(m,(0,1.08,0),1.55,4,6);return m
def f_web():
    m=M_('f_web');W=flat3(0xdfe6ee);c=V3(0,4.36,.03);A=[V3(1.25,4.34,.04),V3(1.05,3.98,.05),V3(.72,3.55,.05),V3(.35,3.30,.05),V3(.05,3.12,.05)]
    def ln(a,b,w=.007):n=(b-a).cross(V3(0,0,1)).normalized()*w;m.mesh([a-n,a+n,b+n*.7,b-n*.7,a-n+V3(0,0,-.002),a+n+V3(0,0,-.002),b+n*.7+V3(0,0,-.002),b-n*.7+V3(0,0,-.002)],[(0,1,2,3),(7,6,5,4)],W,ao=0)
    for p in A:ln(c,p)
    for t in(.26,.44,.62,.80,.95):
        for p,q in zip(A,A[1:]):a=c.lerp(p,t);b=c.lerp(q,t);mid=(a+b)/2+(c-(a+b)/2)*.10;ln(a,mid,.0055);ln(mid,b,.0055)
    return m
def w_loculi():
    m=M_('w_loculi');z=ZS()
    for r in range(3):
        y=.40+1.22*r;m.loft([[V3(x,yy,q) for x,yy in((-1.42,y+.10),(1.42,y+.10),(1.42,y+.78),(1.20,y+.94),(-1.20,y+.94),(-1.42,y+.78))] for q in(.010,.020)],flat3(0x100e16),angle=20,ao=0);blk(m,(3.10,.17,.42),(0,y+.02,.17),k=1.04)
        for s in(-1,1):blk(m,(.24,.92,.18),(s*1.55,y+.60,.06))
        sk=-1 if r%2 else 1;skull(m,(sk*1.02,y+.11,.18),1.35,RY(-sk*.5)@RZ(sk*.2));
        for k in range(6):bone(m,(sk*(.78-.30*k*.9),y+.14,.10+.07*(k%3)),(sk*(.50-.30*k*.9),y+.14+.02*(k%2),.14+.05*((k+1)%3)),.021)
    blk(m,(3.4,.20,.26),(0,4.02,.08),k=1.0);return m
def w_skulls():
    m=M_('w_skulls');blk(m,(3.9,.14,.34),(0,.96,.12),k=1.04);blk(m,(3.9,.14,.34),(0,1.92,.12),k=1.04);m.box((3.8,.84,.02),flat3(0x1a1614),bevel=0,M=TR(0,1.44,.015),ao=0);rn=random.Random(4)
    for r in range(3):
        for i in range(11):skull2(m,(-1.72+.345*i+(.06 if r%2 else 0),1.04+.27*r,.10),1.45,RY(rn.uniform(-.25,.25))@RZ(rn.uniform(-.12,.12)),hx(0xe4d8ba,rn.uniform(.86,1.06)))
    return m
def w_bones():                                # a shelf of the dead: long bones stacked end on, with a row of skulls above
    m=M_('w_bones');rn=random.Random(6);blk(m,(3.98,.16,.40),(0,.42,.14),k=1.04);blk(m,(3.98,.16,.40),(0,1.98,.14),k=1.04)
    for s in(-1,1):blk(m,(.20,1.42,.34),(s*1.90,1.20,.12),k=.96)
    m.box((3.7,1.44,.02),flat3(0x2a2420),bevel=0,M=TR(0,1.20,.012),ao=0)
    for r in range(5):
        for i in range(11):
            c=hx(0xe6dabc,rn.uniform(.78,1.06));q=rn.uniform(.118,.150);x=-1.58+.305*i+(.150 if r%2 else 0);y=.645+.272*r;d=.24+rn.uniform(0,.06);z0=[V3(x+q*math.cos(TAU*k/6),y+q*math.sin(TAU*k/6),.02) for k in range(6)];z1=[V3(x+q*.80*math.cos(TAU*k/6),y+q*.80*math.sin(TAU*k/6),d) for k in range(6)]
            if x>1.68:continue
            m.mesh(z0+z1,[(k,(k+1)%6,6+(k+1)%6,6+k) for k in range(6)]+[tuple(range(6,12)),tuple(range(5,-1,-1))],lambda co,n,t,c=c:C(c)*lerp(.60,1.10,sstep(-.4,.9,n.z+n.y*.5)),angle=30)
    for i in range(5):skull2(m,(-1.50+.75*i,2.06,.13),1.45,RY(rn.uniform(-.4,.4))@RZ(rn.uniform(-.10,.10)),hx(0xeaddc0,rn.uniform(.86,1.06)))
    return m
# --- under the sea
def s_coral1():
    m=M_('s_coral1');rn=random.Random(2)
    def br(p,d,L,r,k):
        q=p+d*L;m.tube([p,p.lerp(q,.5)+V3(rn.uniform(-.02,.02),0,rn.uniform(-.02,.02)),q],lambda u:r*(1-.28*u),6,lambda co,n,t:lerp(C(0xd84a5a),C(0xffb0a0),sstep(.1,.95,co.y))*lerp(.7,1.12,sstep(-.7,.9,n.y)),angle=60)
        if k:
            for i in range(2):e=(d+V3(rn.uniform(-.8,.8),rn.uniform(.0,.4),rn.uniform(-.6,.6))).normalized();br(q-d*.02,e,L*.76,r*.70,k-1)
    for x,z in((0,0),(.18,.10),(-.16,.08)):br(V3(x,0,z),V3(x*1.6,1,z).normalized(),.30,.062,3)
    rocky(m,(0,-.06,.03),(.36,.16,.26),0x6a7a80,3,8,4);return m
def s_coral2():
    m=M_('s_coral2');P=lambda co,n,t:lerp(C(0x6a3a9a),C(0xe8a0f0),sstep(0,.95,co.y))*lerp(.75,1.12,sstep(-.6,.9,n.y));rocky(m,(0,-.06,0),(.32,.15,.24),0x6a7a80,6,8,4)
    for x,z,s,r in((0,0,1,.1),(.22,.12,.62,.7),(-.20,.10,.70,-.6)):
        n=13;pts=[(s*(.05 if i in(0,n) else (.40+.05*math.sin(i*2.4))*math.sin(lerp(-1.25,1.25,(i-1)/(n-2)))),s*(.02 if i in(0,n) else .20+(.62+.06*math.sin(i*2.4))*math.cos(lerp(-1.25,1.25,(i-1)/(n-2))))) for i in range(n+1)];plate(m,pts,-.018,.018,P,M=TR(x,.05,z)@RY(r),bevel=0)
        for i in range(5):a=-.9+.45*i;tb(m,[(0,.05,0),TR(x,.05,z)@RY(r)@V3(s*.38*math.sin(a),s*(.20+.55*math.cos(a)),0)],.014,0xf0c0f8,4,1,flat3(0xf0c8f8)) if x==0 else None
    return m
def s_shells():
    m=M_('s_shells');rn=random.Random(3)
    for i,(x,z,s,r,c) in enumerate(((0,0,.20,.3,0xf0d0b0),(.32,.12,.13,1.4,0xe8a898),(-.28,.18,.15,-.8,0xf4e8d0),(.08,.36,.10,2.2,0xd8b8d0))):
        n=9;M=TR(x,.02,z)@RY(r)@RX(-.35);m.loft([[M@V3(s*q*math.sin(a),s*.42*(1-q*q)*(1.0 if k==0 else .7)+s*.04*math.cos(a*9)*q,s*q*math.cos(a)) for q in(.12,.45,.75,1.0)]+[M@V3(s*q*math.sin(a),s*.30*(1-q*q)-.01,s*q*math.cos(a)) for q in(1.0,.75,.45,.12)] for k,a in [(0,lerp(-1.25,1.25,j/14)) for j in range(15)]],lambda co,nn,t,c=c:C(c)*lerp(.66,1.10,sstep(-.6,.9,nn.y)),angle=40)
    for x,z in((-.10,-.22),(.44,-.12)):
        M=TR(x,.045,z)@RY(rn.random()*6);
        for k in range(5):a=TAU*k/5;m.loft([[M@V3(math.cos(a)*r-math.sin(a)*w*s,h,math.sin(a)*r+math.cos(a)*w*s) for s,h in((-1,-.03),(0,.035*(1-r/.2)+.005),(1,-.03))] for r,w in((0,.045),(.10,.036),(.17,.006))],lambda co,n,t:C(0xf09048)*lerp(.7,1.1,sstep(-.3,.9,n.y)),angle=50)
    return m
def s_weed():
    m=M_('s_weed');rn=random.Random(5);G=lambda co,n,t:lerp(C(0x1e5a3a),C(0x8ac85a),sstep(0,2.0,co.y))*lerp(.8,1.1,sstep(-.6,.8,n.z))
    for i in range(7):
        a=TAU*i/7;x,z=.20*math.sin(a),.14*math.cos(a);H=rn.uniform(1.1,2.2);ph=rn.random()*6;m.loft([[V3(x+.13*math.sin(u*5+ph)*u+s*w,H*u,z+.07*math.cos(u*4+ph)*u+d) for s,d in((-1,0),(0,.012),(1,0),(0,-.012))] for u,w in((0,.03),(.2,.065),(.4,.050),(.6,.070),(.8,.048),(1,.004))],G,angle=60)
    rocky(m,(0,-.05,0),(.34,.13,.26),0x5a6a70,2,8,4);return m
def s_net():
    m=M_('s_net');Y=lambda x,r:lerp(3.05,1.0,r)-.30*math.sin(math.pi*(x+1.2)/2.4)*(.5+.6*r);Z=lambda x,r:.06+.10*math.sin(r*3+x*2)*.5+.05
    for k in range(7):x=-1.2+.4*k;m.tube([V3(x*(1-.10*r/1),Y(x,r),Z(x,r)) for r in [i/8 for i in range(9)]],.011,4,wd(0xc8a870),angle=60,ao=.3)
    for k in range(7):r=k/6;m.tube([V3(x*(1-.10*r),Y(x,r),Z(x,r)) for x in [-1.2+2.4*i/10 for i in range(11)]],.011,4,wd(0xc8a870),angle=60,ao=.3)
    for x in(-1.2,0,1.2):nail(m,(x,Y(x,0)+.02,.03),r=.03)
    for x,r in((-.8,1),(0,1),(.8,1),(-.4,.67)):ball(m,.080,lambda co,n,t:C(0x3a9aa8)*lerp(.6,1.4,sstep(-.6,.9,n.y+n.z*.4)),M=TR(x*.92,Y(x,r)-.04,Z(x,r)+.05),seg=10,rows=6)
    return m
def s_anchor():
    m=M_('s_anchor');M=TR(0,.0,.42)@RX(-.22)@RZ(.16);A=irn(0x4a5a5e,1.0);RU=lambda co,n,t:lerp(A(co,n,t),C(0x8a5030)*lerp(.6,1.1,sstep(-.6,.9,n.y)),sstep(.05,.5,noise(co,4)+.25))
    m.tube([M@V3(0,y,0) for y in(.10,.6,1.2,1.72)],lambda u:.070-.020*u,8,RU,angle=60);m.tube([M@V3(.72*math.sin(a),.62-.60*math.cos(a),0) for a in [lerp(-1.25,1.25,i/12) for i in range(13)]],lambda u:.075-.045*abs(u*2-1),8,RU,angle=60)
    for s in(-1,1):p=(.72*math.sin(1.25)*s,.62-.60*math.cos(1.25));plate(m,[(p[0]-s*.20,p[1]-.02),(p[0]+s*.02,p[1]+.24),(p[0]+s*.12,p[1]-.06)] if s>0 else [(p[0]+s*.12,p[1]-.06),(p[0]+s*.02,p[1]+.24),(p[0]-s*.20,p[1]-.02)],-.035,.035,RU,M=M,bevel=.010)
    m.tube([M@V3(x,1.50,0) for x in(-.50,0,.50)],.042,7,wd(DK),angle=60);m.tube([M@V3(.13*math.sin(a),1.84+.13*math.cos(a),0) for a in [TAU*i/12 for i in range(13)]],.028,6,RU,angle=60);return m
# --- roots, moss and stone heads
def j_roots():
    m=M_('j_roots');rn=random.Random(6);P=lambda co,n,t:.0+lerp(.58,1.16,sstep(-.8,.9,n.y*.6+n.z*.5))*(1+.14*noise(co,5))
    for x0,x1,x2,r in((-1.5,-1.2,-1.7,.10),(-.6,-.9,-.3,.14),(.1,.5,.2,.09),(.9,.6,1.2,.13),(1.6,1.5,1.9,.08)):
        m.tube(spline([V3(x0,4.45,.05),V3(lerp(x0,x1,.6),3.2,.12),V3(x1,1.9,.08),V3(lerp(x1,x2,.6),.8,.18),V3(x2,.05,.42),V3(x2*1.05,-.05,.86)],4),lambda u,r=r:r*(1.25-.75*u)+.03*(u>.85),7,P,zone=0,angle=60)
        m.tube(spline([V3(x1,1.9,.08),V3(x1+.25*(1 if x2>x1 else -1),1.2,.10),V3(x1+.5*(1 if x2>x1 else -1),.30,.16)],4),lambda u,r=r:r*(.55-.38*u),5,P,zone=0,angle=60)
    return m
def lf(m,p,d,up,L,w,c0,c1):                 # one flat leaf, both sides, four triangles
    a=V3(*p);d=V3(*d).normalized();n=d.cross(V3(*up)).normalized();b=a+d*L*.45+n*w-V3(0,L*.06,0);c=a+d*L*.45-n*w-V3(0,L*.06,0);e=a+d*L-V3(0,L*.22,0);o=V3(*up).normalized()*.003
    m.mesh([a,b,e,c,a-o,b-o,e-o,c-o],[(0,1,2,3),(7,6,5,4)],lambda co,nn,t:lerp(C(c0),C(c1),sstep(0,1,(co-a).length/L)),angle=180,ao=.2)
def j_vines():
    m=M_('j_vines');rn=random.Random(7)
    for k in range(8):
        x=-1.75+.50*k+rn.uniform(-.1,.1);H=rn.uniform(1.0,2.7);Q=spline([V3(x,4.42,.04),V3(x+.09,4.4-H*.5,.15),V3(x-.06,4.4-H,.10)],5);m.tube(Q,.017,4,lambda co,n,t:C(0x3a5a26),angle=60,ao=.3)
        for i,p in enumerate(Q[1:]):
            for s in(-1,1):
                for q in(0,.5):lf(m,p.lerp(Q[i],q),(s*.8,-.35,.55+.3*q),(0,.6,.8),rn.uniform(.20,.28),.075,0x2f7030,rn.choice((0x8ac850,0x6ab044,0x9ad860)))
    return m
def j_fern():
    m=M_('j_fern')
    for i in range(11):
        a=TAU*i/11+.25*(i%2);T=1.0 if i%2 else .70;M=RY(a);n=11;R=[]
        for k in range(n):u=k/(n-1);w=.150*T*math.sin(math.pi*min(1,u*.93+.07))*(1 if k%2 else .42);c=V3(0,.04+.62*T*math.sin(u*2.15),.74*T*u);R.append([M@(c+V3(-w,-w*.25,-w*.25)),M@(c+V3(0,.010,0)),M@(c+V3(w,-w*.25,-w*.25)),M@(c+V3(0,-.004,0))])
        m.loft(R,lambda co,nn,t:lerp(C(0x2a6a2a),C(0x9ad860),sstep(.05,.72,math.hypot(co.x,co.z)))*lerp(.8,1.08,sstep(-.4,.8,nn.y)),angle=50,ao=.4)
    return m
def j_idol():
    m=M_('j_idol');z=ZS();blk(m,(1.30,.30,1.10),(0,.15,.0),k=.92)
    m.loft([[V3(math.copysign(abs(math.sin(a))**.6,math.sin(a))*w,y,math.copysign(abs(math.cos(a))**.6,math.cos(a))*d) for a in [TAU*(i+.5)/16 for i in range(16)]] for y,w,d in((.28,.46,.38),(.60,.54,.44),(1.10,.56,.46),(1.55,.52,.42),(1.70,.48,.40))],z,zone=0,angle=35)
    blk(m,(1.22,.26,1.00),(0,1.80,.0),k=1.06);blk(m,(.92,.20,.76),(0,2.02,0),k=.96)
    for i in range(5):blk(m,(.16,.36+.10*(2-abs(i-2)),.12),(-.40+.20*i,2.28+.05*(2-abs(i-2)),.05),k=1.08)
    blk(m,(.96,.16,.22),(0,1.36,.42),k=1.05);m.loft([[V3(x*w,y,q) for x,q in((-1,.38),(0,d),(1,.38))] for y,w,d in((1.32,.07,.52),(1.02,.13,.62),(.92,.17,.60),(.88,.15,.44))],z,zone=0,angle=30)
    for s in(-1,1):lit(m,ro(m,[(0,.0),(.085,.0),(.070,.03),(0,.045)],(s*.24,1.20,.43),0x9af47a,10,lambda co,n,t:lerp(C(0x4ab83a),C(0xeaffb0),sstep(.2,1,n.z)),RX(math.pi/2)));m.tube([V3(s*.24+.115*math.sin(a),1.20+.10*math.cos(a),.44) for a in [TAU*i/10 for i in range(11)]],.030,5,z,zone=0,angle=60);blk(m,(.14,.66,.26),(s*.60,1.14,.0),k=.95)
    m.box((.56,.14,.10),lambda co,n,t:.22,bevel=.02,segs=1,M=TR(0,.70,.42),zone=0,ao=0)
    for i in range(5):blk(m,(.085,.085,.06),(-.20+.10*i,.735,.455),k=1.15,bev=.012)
    return m
def j_mush():
    m=M_('j_mush');rn=random.Random(4)
    for x,z,h,r in((0,0,.42,.17),(.22,.10,.26,.12),(-.20,.12,.30,.13),(.06,.26,.16,.085),(-.10,-.16,.20,.10),(.30,-.10,.13,.07)):
        tb(m,[(x,0,z),(x+.02,h*.6,z+.01),(x,h,z)],lambda u,r=r:r*(.30-.10*u),0xe8e0c8,7,3,lambda co,n,t:C(0xe4dcc8)*lerp(.7,1.08,sstep(-.7,.9,n.y+n.z*.5)))
        lit(m,ro(m,[(0,-.02),(r*.9,-.025),(r,.0),(r*.82,r*.42),(r*.42,r*.68),(0,r*.74)],(x,h,z),0x6af0d8,12,lambda co,n,t,h=h,r=r:lerp(C(0x1a9a9a),C(0xc8fff0),sstep(-.1,1,(co.y-h)/r+.2*n.y))))
        for k in range(4):a=k*1.7+x*9;ball(m,r*.12,flat3(0xf4fff8),M=TR(x+r*.62*math.sin(a),h+r*.46,z+r*.62*math.cos(a)),seg=6,rows=4)
    return m
def o_fungus():
    m=M_('o_fungus')
    for i,(x,y,s) in enumerate(((0,2.35,.42),(.28,1.95,.34),(-.26,1.72,.38),(.08,1.35,.26))):m.lathe([(0,-.05),(.6,-.06),(.98,-.01),(1,.03),(.86,.09),(.4,.15),(0,.16)],16,lambda co,n,t,y=y:lerp(C(0xf4e4c0),C(0xc8703a),sstep(.2,.9,n.y))*(1+.10*math.sin(math.hypot(co.x-x,co.z)*40)),M=TR(x,y,0)@Matrix.Scale(s,4),deform=lambda v,a:V3(v.x,v.y*1.3,max(0,v.z)*.95),angle=50)
    return m
# --- fire under the ground
def l_crack():
    m=M_('l_crack');G=lambda co,n,t:lerp(C(0xff5a10),C(0xffe070),sstep(.0,1,1-abs(noise(co,2.2))*2))
    for P,W in(([(-1.7,-.5),(-1.0,-.1),(-.3,-.25),(.3,.15),(1.0,.05),(1.7,.6)],(.01,.07,.12,.11,.08,.01)),([(-.3,-.25),(-.1,-.8),(.2,-1.4)],(.09,.06,.005)),([(.3,.15),(.15,.8),(-.2,1.5)],(.09,.06,.005)),([(1.0,.05),(1.25,-.6)],(.06,.005))):lit(m,m.loft([[V3(x-w*.7,.016,z+w),V3(x+w*.7,.016,z-w)] for (x,z),w in zip(P,W)],G,caps=False,closed=False,angle=180,ao=0))
    for ob,*_ in m.parts:
        if ob.data.polygons[0].normal.y<0:ob.data.flip_normals()
    for x,z,s,i in((-.72,.22,.16,1),(.62,-.24,.13,2),(-.05,.42,.11,3),(.36,.62,.14,4),(-.42,-.62,.13,5)):rocky(m,(x,-.05,z),(s,s*.5,s*.8),0x2e2224,i,7,4)
    return m
def l_basalt():
    m=M_('l_basalt');rn=random.Random(3);P=[]
    for r in range(3):
        for c in range(6):
            x=-1.0+.40*c+(.20 if r%2 else 0);z=.16+.34*r;H=lerp(2.6,.45,r/2)*rn.uniform(.7,1.15)*(1-.18*abs(x));cc=C(vr(0x3a3238,.14));m.loft([[V3(x+.225*math.sin(TAU*(i+.5)/6),y,z+.225*math.cos(TAU*(i+.5)/6)) for i in range(6)] for y in(-.02,H)],lambda co,n,t,cc=cc:cc*(1.5 if n.y>.5 else lerp(.7,1.2,sstep(-.6,.9,n.z+n.x*.4))),angle=20,bevel=.018,segs=1)
    return m
def l_spikes():
    m=M_('l_spikes')
    for x,z,h,r,tx,tz in((0,0,1.35,.19,.05,.05),(.30,.10,.85,.14,.28,.12),(-.28,.08,.95,.15,-.25,.10),(.10,.34,.55,.11,.08,.25),(-.14,-.24,.70,.13,-.12,-.2),(.42,-.18,.40,.09,.3,-.1)):ro(m,[(0,-.02),(r*.8,-.02),(r,h*.20),(r*.62,h*.70),(0,h)],(x,0,z),0x2a2030,5,lambda co,n,t:lerp(C(0x1c1420),C(0x8a6a9a),sstep(.1,.95,n.x*-.4+n.y*.5+n.z*.6)),RZ(-tx*.6)@RX(tz*.6),angle=12)
    return m
def l_vein():
    m=M_('l_vein');G=lambda co,n,t:lerp(C(0xff4a0a),C(0xffd860),sstep(.0,1,1-abs(noise(co,2))*2))
    for P,W in(([(-.9,.4),(-.5,1.1),(-.6,1.8),(0,2.4),(.1,3.1),(.6,3.9)],(.03,.08,.10,.11,.07,.01)),([(0,2.4),(.6,2.2),(1.1,2.6)],(.08,.05,.005)),([(-.6,1.8),(-1.1,2.2),(-1.3,2.9)],(.06,.04,.005))):lit(m,m.loft([[V3(x-w,y-w*.4,.014),V3(x+w,y+w*.4,.014)] for (x,y),w in zip(P,W)],G,caps=False,closed=False,angle=180,ao=0))
    for ob,*_ in m.parts:
        if ob.data.polygons[0].normal.z<0:ob.data.flip_normals()
    for x,y,i in((-.78,1.3,1),(-.36,2.2,2),(.36,2.7,3),(-.22,1.6,4)):rocky(m,(x,y-.1,.02),(.17,.13,.09),0,i,7,4,zone=0,flatb=0)
    return m
# --- the makers' works
PIP=0x9a6a3a
def h_pipes():
    m=M_('h_pipes');CU=irn(0xa8683a,1.3);GY=irn(0x5a6874,1.2)
    for y,r,P in((3.55,.115,CU),(3.18,.075,GY),(.62,.095,GY)):
        m.tube([V3(-2,y,.18),V3(2,y,.18)],r,9,P,angle=50)
        for x in(-1.6,-.2,1.2):ro(m,[(r*1.28,-.055),(r*1.36,-.045),(r*1.36,.045),(r*1.28,.055)],(x,y,.18),0,10,P,RZ(math.pi/2),caps=False);bx(m,(.05,.05,.18),(x,y,.08),IR,paint=irn(),bev=0)
    m.tube(spline([V3(.55,3.18,.18),V3(.55,2.6,.20),V3(.55,1.4,.20),V3(.55,.62,.18)],3),.062,8,CU,angle=60)
    m.tube([V3(.55+.19*math.sin(a),1.80+.19*math.cos(a),.36) for a in [TAU*i/14 for i in range(15)]],.024,6,irn(0xb83a2a,1.0),angle=60)
    for i in range(4):a=TAU*i/4+.4;tb(m,[(.55,1.80,.36),(.55+.18*math.sin(a),1.80+.18*math.cos(a),.36)],.014,0xb83a2a,5,1,irn(0xb83a2a,1.0))
    tb(m,[(.55,1.80,.22),(.55,1.80,.38)],.030,IR,7,1,irn());gauge(m,(-.70,2.72,.12),.20,.9);tb(m,[(-.70,2.90,.12),(-.70,3.12,.16)],.024,PIP,6,1,CU);return m
def gauge(m,p,r,q):
    ro(m,[(0,-.05),(r*.98,-.05),(r*1.08,.0),(r*1.08,.05),(r*.92,.065),(r*.90,.04),(0,.04)],p,BR,16,brs(),RX(math.pi/2));M=TR(p[0],p[1],p[2]+.045);lit(m,ro(m,[(r*.88,0),(0,.002)],(0,0,0),0xd8fbff,14,flat3(0xd8f6f0),M@RX(math.pi/2)))
    for i in range(7):a=lerp(-2.2,2.2,i/6);m.box((.010,r*.16,.006),flat3(0x2a3a44),bevel=0,M=M@RZ(-a)@TR(0,r*.70,.006),ao=0)
    m.box((.016,r*.66,.008),flat3(0xd83a2a),bevel=0,M=M@RZ(-q)@TR(0,r*.28,.011),ao=0);ball(m,r*.11,brs(),M=M@TR(0,0,.012),seg=7,rows=4)
def gear(m,p,r,n,h=.10,c=PIP,ph=0,spokes=5):
    P=irn(c,1.2);pts=[]
    for i in range(n):
        for d,q in((-.30,.84),(-.18,1.0),(.18,1.0),(.30,.84)):a=TAU*(i+d+ph)/n;pts.append((r*q*math.sin(a),r*q*math.cos(a)))
    k=len(pts);I=[(r*.62*math.sin(TAU*i/k-TAU*.30/n+TAU*ph/n),r*.62*math.cos(TAU*i/k-TAU*.30/n+TAU*ph/n)) for i in range(k)];V=[V3(p[0]+x,p[1]+y,p[2]+z) for z in(0,h) for L in(pts,I) for x,y in L];F=[]
    for i in range(k):j=(i+1)%k;a,b=0,k;c_,d=2*k,3*k;F+=[(c_+i,c_+j,d+j,d+i),(a+j,a+i,b+i,b+j),(a+i,a+j,c_+j,c_+i),(b+j,b+i,d+i,d+j)]
    m.mesh(V,F,P,angle=30)
    for i in range(spokes):a=TAU*i/spokes;tb(m,[(p[0],p[1],p[2]+h/2),(p[0]+r*.66*math.sin(a),p[1]+r*.66*math.cos(a),p[2]+h/2)],r*.085,c,6,1,P)
    ro(m,[(0,-.01),(r*.22,-.01),(r*.22,h+.03),(r*.12,h+.05),(0,h+.05)],p,c,10,brs(),RX(math.pi/2))
def h_gears():
    m=M_('h_gears');gear(m,(-.45,2.30,.05),.78,14,.11,0x9a6a3a);gear(m,(.72,2.72,.06),.50,9,.10,0x6a7884,.3);gear(m,(.60,1.62,.05),.42,8,.10,0xb88a3a,.1,4);bx(m,(2.5,.10,.05),(.05,1.10,.03),IR,paint=irn(),bev=.012);bx(m,(2.5,.10,.05),(.05,3.38,.03),IR,paint=irn(),bev=.012);return m
def h_panel():
    m=M_('h_panel');bx(m,(1.50,1.30,.30),(0,1.55,.14),0x4a5a68,paint=irn(0x4a5a68,.8),bev=.030);bx(m,(1.60,.12,.40),(0,.90,.17),0x3a4854,paint=irn(0x3a4854,.8),bev=.020);bx(m,(1.60,.12,.40),(0,2.20,.17),0x3a4854,paint=irn(0x3a4854,.8),bev=.020);bx(m,(1.20,.90,.24),(0,.42,.10),0x3a4854,paint=irn(0x3a4854,.8),bev=.020)
    gauge(m,(-.44,1.82,.31),.19,.5);gauge(m,(.02,1.86,.31),.15,-1.1);lit(m,m.box((.40,.26,.02),lambda co,n,t:lerp(C(0x1a6a7a),C(0x8af4ff),sstep(-.3,.6,math.sin(co.x*38)*.4+math.sin(co.y*50)*.3)),bevel=0,M=TR(.48,1.82,.302)));bx(m,(.46,.32,.02),(.48,1.82,.292),BR,paint=brs(),bev=.006)
    for i,c in enumerate((0x5af07a,0xffc84a,0xff5a4a,0x6ae0ff,0x5af07a,0x6ae0ff)):lit(m,ball(m,.036,lambda co,n,t,c=c:lerp(C(c),C(0xffffff),sstep(.4,1,n.z)*.6),M=TR(-.56+.15*i,1.46,.295),seg=8,rows=5) or m.parts[-1][0])
    for i in range(4):x=-.50+.24*i;bx(m,(.05,.18,.015),(x,1.18,.295),IR,paint=irn(),bev=.004);tb(m,[(x,1.18,.30),(x,1.18+(.06 if i%2 else -.06),.40)],.014,IRL,6,1,irn(IRL));ball(m,.028,flat3(0xc83a2a),M=TR(x,1.18+(.07 if i%2 else -.07),.41),seg=7,rows=4)
    gear(m,(.54,1.18,.29),.14,8,.04,0xb88a3a,0,3);return m
def h_tank():
    m=M_('h_tank');ro(m,[(0,0),(.62,0),(.64,.06),(.58,.14),(.54,.30),(0,.30)],(0,0,0),0x4a5a68,18,irn(0x4a5a68,1.0));ro(m,[(0,2.30),(.54,2.30),(.58,2.42),(.52,2.54),(.30,2.66),(.12,2.70),(.10,2.90),(0,2.90)],(0,0,0),0x4a5a68,18,irn(0x4a5a68,1.0))
    lit(m,ro(m,[(.46,.30),(.47,.32),(.47,2.28),(.46,2.30)],(0,0,0),0x6ae0ff,18,lambda co,n,t:lerp(lerp(C(0x1a6a9a),C(0x7af0ff),sstep(.2,2.2,co.y)),C(0xffffff),.55*sstep(.86,.98,n.x*-.5+n.z*.84)),caps=False))
    for i in range(4):a=TAU*i/4+.4;tb(m,[(.52*math.sin(a),.26,.52*math.cos(a)),(.52*math.sin(a),2.36,.52*math.cos(a))],.030,BR,7,1,brs())
    for y in(1.0,1.65):ro(m,[(.485,y-.03),(.515,y-.03),(.515,y+.03),(.485,y+.03)],(0,0,0),BR,18,brs(),caps=False)
    m.tube(spline([V3(0,2.86,0),V3(0,3.2,-.10),V3(0,3.5,-.45),V3(0,3.55,-.9)],4),.085,8,irn(0xa8683a,1.3),angle=60);return m
def h_coil():
    m=M_('h_coil');ro(m,[(0,0),(.56,0),(.58,.08),(.50,.18),(.30,.24),(.20,.30),(.17,1.60),(.24,1.66),(.24,1.72),(0,1.74)],(0,0,0),0x5a6874,14,irn(0x5a6874,1.2))
    for i in range(5):m.tube([V3((.40-.045*i)*math.sin(a),.46+.24*i,(.40-.045*i)*math.cos(a)) for a in [TAU*k/16 for k in range(17)]],.040,7,irn(0xa8683a,1.4),angle=60)
    lit(m,ball(m,.20,lambda co,n,t:lerp(C(0x3ab8f0),C(0xf0ffff),sstep(-.2,.9,n.y+n.z*.4)),M=TR(0,1.90,0),seg=12,rows=8) or m.parts[-1][0])
    for i in range(3):a=TAU*i/3;tb(m,[(.22*math.sin(a),1.70,.22*math.cos(a)),(.29*math.sin(a),1.92,.29*math.cos(a)),(.16*math.sin(a),2.13,.16*math.cos(a))],.020,BR,6,3,brs())
    return m
def h_grate():
    m=M_('h_grate');bx(m,(1.72,.03,1.72),(0,.0,0),0x0a0e14,paint=flat3(0x0c141c),bev=0)
    for s in(-1,1):bx(m,(1.80,.07,.10),(0,.035,s*.85),IR,paint=irn(0x4a5664),bev=.012);bx(m,(.10,.07,1.80),(s*.85,.035,0),IR,paint=irn(0x4a5664),bev=.012)
    for i in range(8):bx(m,(.055,.05,1.62),(-.70+.20*i,.040,0),IR,paint=irn(0x566472),bev=0)
    for z in(-.4,.4):bx(m,(1.62,.045,.06),(0,.030,z),IR,paint=irn(0x4a5664),bev=0)
    return m
# --- mines
def m_prop():
    m=M_('m_prop');W=lambda:wd(vr(0x8a5e34,.08))
    for s in(-1,1):tb(m,[(s*1.82,-.05,0),(s*1.78,1.7,0),(s*1.74,3.42,0)],lambda u:.150-.012*u,0x8a5e34,9,3);tb(m,[(s*1.76,2.62,0),(s*1.08,3.40,0)],.085,0x7a5230,8,1);tb(m,[(s*1.79,2.52,.16),(s*1.79,2.52,-.16)],.022,IR,6,1,irn());rocky(m,(s*1.70,-.04,.24),(.20,.14,.16),0x6a625c,s+4,7,4)
    tb(m,[(-2.05,3.56,0),(0,3.60,0),(2.05,3.55,0)],.160,0x8a5e34,9,2)
    for x in(-1.72,1.72):m.tube([V3(x+.0,3.57+.185*math.cos(a),.185*math.sin(a)) for a in [TAU*i/12 for i in range(13)]],.018,5,wd(0xc8a870),angle=60)
    for i in range(3):bx(m,(.62,.05,.9),(-.9+.9*i,3.78,0),vr(LTW,.12),RZ(.03*(i-1)),bev=0)
    return m
def m_track():
    m=M_('m_track')
    for i in range(5):bx(m,(1.50,.09,.22),(0,.03,-1.6+.8*i),vr(0x6a4a2c,.12),RY(.04*((i%3)-1)),bev=.012)
    for s in(-1,1):m.loft([[V3(s*.46+x,y,z) for x,y in((-.055,.075),(.055,.075),(.020,.100),(.020,.150),(.036,.160),(.036,.185),(-.036,.185),(-.036,.160),(-.020,.150),(-.020,.100))] for z in(-2,2)],irn(0x6a6e7c,1.6),angle=30)
    return m
def m_cart():
    m=M_('m_cart');P=irn(0x5a5f6c,1.0);m.loft([[V3(x*w,y,z*d) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w,d in((.34,.40,.62),(.44,.46,.70),(1.02,.58,.86))],P,angle=25,bevel=.018,segs=1);m.loft([[V3(x*w,y,z*d) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w,d in((1.00,.62,.90),(1.07,.62,.90))],irn(0x40444f),angle=25,bevel=.012,segs=1)
    for s in(-1,1):
        for z in(-.44,.44):ro(m,[(0,-.05),(.17,-.05),(.19,-.03),(.185,.05),(.215,.055),(.215,.08),(0,.08)],(s*.42,.31,z),IR,14,irn(0x3e424e),RZ(-s*math.pi/2));ball(m,.045,irn(IRL),M=TR(s*.51,.31,z),seg=7,rows=4)
        for z in(-.4,.0,.4):bx(m,(.035,.62,.07),(s*.545,.72,z),IR,RZ(-s*.19),paint=irn(0x40444f),bev=0)
    rn=random.Random(3)
    for i in range(12):a=i*2.4;r=.46*math.sqrt(i/12);c=(0x6a625c,0x7a7068,0xd8923a)[i%3 if i%5==0 else i%2];rocky(m,(r*math.sin(a)*.85,.95+.12*(1-r*1.6),r*math.cos(a)*1.4),(.17,.13,.15),c,i,7,4,paint=stn(c) if c!=0xd8923a else irn(0xd8923a,1.6))
    return m
def m_ore():
    m=M_('m_ore');rn=random.Random(9)
    for i,(x,y,s) in enumerate(((0,1.5,.34),(.42,1.85,.24),(-.40,1.20,.26),(.30,1.08,.22),(-.24,1.98,.22))):rocky(m,(x,y-.25,.02),(s,s*.85,s*.5),0,i+2,8,5,zone=0,flatb=0)
    B=((0,1.5,.34),(.42,1.85,.24),(-.40,1.20,.26),(.30,1.08,.22),(-.24,1.98,.22))
    for i in range(15):x,y,s_=B[i%5];a=rn.random()*TAU;q0=rn.uniform(.15,.62);x+=s_*q0*math.cos(a);y+=s_*.8*q0*math.sin(a);d=V3(math.cos(a)*q0*1.1,math.sin(a)*q0*1.1,.9).normalized();h=rn.uniform(.12,.24);r=.045+.022*rn.random();q=V3(0,1,0).rotation_difference(d).to_matrix().to_4x4();ro(m,[(0,-.07),(r*.9,-.07),(r,h*.55),(0,h)],(x,y-.25,.02+s_*.44*math.sqrt(max(0,1-q0*q0))),0xe8a83a,5,lambda co,n,t:lerp(C(0xa86a1a),C(0xffe08a),sstep(-.3,.9,n.y*.6+n.z*.3-n.x*.4)),q,angle=12)
    return m
def m_tools():
    m=M_('m_tools');M=TR(-.24,0,.24)@RX(-.20)@RZ(-.12);m.tube([M@V3(0,y,0) for y in(0,.5,1.02)],.026,7,wd(OAK),angle=60);m.loft([[M@V3(x,1.00-.18*(x/.38)**2+h*d,z*d) for h,z in((-1,-1),(-1,1),(1,1),(1,-1))] for x,d in((-.38,.004),(-.22,.022),(0,.034),(.22,.022),(.38,.004))],irn(0x6a6e7c,1.6),angle=30)
    M=TR(.30,0,.26)@RX(-.24)@RZ(.16);m.tube([M@V3(0,y,0) for y in(.24,.7,1.16)],.024,7,wd(OAK),angle=60);m.loft([[M@V3(x*w,y,z+.03*abs(x)) for x,z in((-1,.0),(0,-.02),(1,.0),(1,.014),(0,-.004),(-1,.014))] for y,w in((0,.02),(.06,.10),(.26,.12),(.30,.10))],irn(0x6a6e7c,1.6),angle=40);m.tube([M@V3(x,1.18,0) for x in(-.08,.08)],.022,6,wd(OAK),angle=60)
    ro(m,[(0,0),(.105,0),(.11,.03),(.09,.05),(0,.05)],(.02,0,.50),IR,10,irn());lit(m,ro(m,[(.072,.05),(.082,.14),(.072,.23)],(.02,0,.50),0xffd070,10,lambda co,n,t:lerp(C(0xff9a30),C(0xfff0b0),sstep(.05,.20,co.y)),caps=False),254);ro(m,[(.095,.23),(.085,.26),(.03,.30),(0,.30)],(.02,0,.50),IR,10,irn())
    m.tube([V3(.02+.085*math.sin(a),.29+.10*math.cos(a),.50) for a in [-1.5+3*i/8 for i in range(9)]],.008,4,irn(),angle=60);return m
