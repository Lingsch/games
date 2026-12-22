# The rest of what stands in the Far Lands (Build 16.39): what a secret leads you to (js/farfind.js), the founding stone and the society's
# hall (farguild.js), the travel posts (fartravel.js), what each ravage leaves (farrav2.js) and the Makers' Ground (farmakers.js).
from p_far2 import *
import p_out as PO
from p_kit import lit
ST=lambda c,a=.58,b=1.14,nz=.18,f=2.2:stn(c,a,b,nz,f)
def flw(m,p,c,s=1,h=.16,seed=0):tb(m,[(p[0],p[1],p[2]),(p[0]+.02*s,p[1]+h,p[2])],.007*s,0x4a7a38,4,1);[lf(m,(p[0]+.02*s,p[1]+h,p[2]),(math.sin(b+seed),.45,math.cos(b+seed)),(0,1,0),.075*s,.030*s,c,c) for b in(0,1.26,2.51,3.77,5.03)];ball(m,.018*s,flat3(GOLD),M=TR(p[0]+.02*s,p[1]+h+.012,p[2]),seg=6,rows=4)
def earth(m,sx,sy,sz,c0=0x5a4630,c1=0x8f7450,seed=1):m.lathe([(0,0),(1,0),(.93,.42),(.62,.84),(0,1)],18,lambda co,n,t:lerp(C(c0),C(c1),sstep(-.2,.9,n.y))*(1+.14*noise(co,7)),deform=lambda v,a:V3(v.x*sx*(1+.06*math.sin(a*5+seed)),v.y*sy*(1+.16*noise(V3(v.x*4+seed,0,v.z*4),1)),v.z*sz*(1+.05*math.sin(a*3+seed))),angle=60)
def turf(m,p,n,r,s=.16,c0=0x4a7a34,c1=0xa8d468,seed=3):
    rn=random.Random(seed)
    for i in range(n):a=rn.random()*TAU;q=r*math.sqrt(rn.random());[lf(m,(p[0]+q*math.sin(a),p[1],p[2]+q*math.cos(a)),(math.sin(a+b),1.5,math.cos(a+b)),(1,0,0),s*rn.uniform(.7,1.2),.018,c0,c1) for b in(0,2.1,4.2)]
def ff_grave():
    m=M_('ff_grave');earth(m,.92,.26,.52);rn=random.Random(3)
    for i in range(7):flw(m,(-.72+.24*i,.17+.07*(1-abs(i-3)/3),.24*math.sin(i*1.7)),(0xe0c040,0xd07080,0xf4f4f4,0x9070d0)[i%4],1.2,.15+.05*rn.random(),i)
    turf(m,(0,.02,0),14,1.0,.13);plate(m,[(-.32,-.20),(.30,-.22),(.34,.18),(-.28,.22)],0,.07,ST(0x9a9aa2),M=TR(-.10,.24,0)@RX(-math.pi/2+.05),bevel=.02);[rocky(m,(x,-.02,z),(.12,.09,.10),vr(0x8a8a90),i,7,4) for i,(x,z) in enumerate(((-1.0,.1),(-.8,.5),(1.0,.12),(.75,-.48),(-.72,-.46),(.2,.60)))];return m
def ff_cairn():
    m=M_('ff_cairn');rn=random.Random(5)
    for r,(y,R,k) in enumerate(((0,.70,8),(.26,.52,6),(.52,.34,5),(.78,.16,3))):
        for i in range(k):a=TAU*i/k+r*.5;s=rn.uniform(.22,.30);rocky(m,(R*math.sin(a),y-.04,R*math.cos(a)),(s,s*.62,s*.86),vr(0x86827a,.12),i+r*9,8,5,k=.2)
    rocky(m,(0,-.05,0),(.46,.60,.46),0x6a665e,4,9,6);rocky(m,(.02,.96,0),(.19,.14,.17),0xa09a8e,7,8,5);turf(m,(0,0,0),10,1.1,.15,seed=8);return m
def ff_chest():
    m=M_('ff_chest');earth(m,1.15,.24,.95,seed=4);M=TR(0,.10,.05)@RX(-.16)@RZ(.08)
    for i in range(5):m.box((.98,.10,.03),wd(vr(0x7a5230,.12)),bevel=.006,segs=1,M=M@TR(0,.08+.105*i,.30));m.box((.98,.10,.03),wd(vr(0x7a5230,.12)),bevel=.006,segs=1,M=M@TR(0,.08+.105*i,-.30))
    for s in(-1,1):m.box((.03,.52,.60),wd(0x6a4628),bevel=.006,segs=1,M=M@TR(s*.49,.29,0))
    m.loft([[M@V3(x,.55+.17*math.sin(a),.32*math.cos(a)) for a in [math.pi*i/8 for i in range(9)]] for x in(-.52,.52)],wd(0x8a6038),angle=30)
    for x in(-.34,.34,-.51,.51):m.loft([[M@V3(x+d,.55+.185*math.sin(a),.335*math.cos(a)) for d in(-.035,.035)] for a in [math.pi*i/8 for i in range(9)]],irn(),closed=False,caps=False,angle=30);m.box((.07,.54,.012),irn(),bevel=0,M=M@TR(x,.28,.322)) if abs(x)<.5 else None
    m.box((.15,.19,.04),brs(),bevel=.01,segs=1,M=M@TR(0,.50,.34));turf(m,(0,.12,0),16,1.05,.15,seed=6);[rocky(m,(x,-.02,z),(.16,.12,.14),vr(0x8a867c),i+3,7,4) for i,(x,z) in enumerate(((-1.0,.4),(.95,.5),(.8,-.6)))];return m
def ff_slab():
    m=M_('ff_slab');m.loft([[V3(x,y,z) for x,y in((-.25,0),(1.10,0),(1.15,1.0),(.75,1.45),(.2,1.2))] for z in(-.55,-.50)],lambda co,n,t:C(0x08080e),angle=20,ao=0)
    rocky(m,(-1.0,-.1,-.45),(.95,1.15,.75),0x74747e,3,10,7,k=.2);rocky(m,(1.55,-.1,-.45),(.75,1.0,.70),0x6c6c76,5,10,6,k=.2);rocky(m,(.35,.9,-.95),(1.35,.80,.62),0x7a7a84,8,10,6,k=.2)
    m.loft([[TR(.05,.05,.06)@RZ(.42)@V3(x*k,y,z) for x,z in((-.62,-.17),(.62,-.17),(.62,.17),(-.62,.17))] for y,k in((0,.94),(.6,1.02),(1.35,1.0),(1.85,.82))],ST(0x9a9aa6),angle=25,bevel=.06,segs=1)
    for x,z,s,i in((.9,.35,.20,1),(-.4,.6,.17,2),(1.5,.55,.24,3)):rocky(m,(x,-.03,z),(s,s*.7,s*.9),vr(0x86868e),i,7,4)
    turf(m,(0,0,.35),12,1.2,.17,seed=2);return m
def ff_bones():
    m=M_('ff_bones');rn=random.Random(7);earth(m,1.5,.07,.95,0x4a4034,0x6f614c)
    for i in range(5):
        x=-1.0+.5*i;z=.30*(-1)**i;skull(m,(x,.13,z+.12),1.15,RY(rn.uniform(-.8,.8))@RX(-.25));M=TR(x,.10,z-.22)@RY(rn.uniform(-.7,.7))
        for k in range(4):m.tube([M@V3(.17*math.sin(a),.02+.11*math.cos(a),-.09*k) for a in(-1.7,-1.0,-.3,.3,1.0,1.7)],.014,5,wd(0xe0d6bc),angle=60)
        bone(m,tuple(M@V3(-.15,.0,-.40)),tuple(M@V3(-.20,.0,-.78)),.020);bone(m,tuple(M@V3(.12,.0,-.40)),tuple(M@V3(.22,.0,-.76)),.020)
    rocky(m,(1.35,-.03,-.35),(.20,.17,.16),0x7a5a34,4,8,5);tb(m,[(1.22,.10,-.2),(1.42,.26,-.3),(1.52,.12,-.48)],.018,0x4a3420,5,3);ro(m,[(.17,-.02),(.18,.02),(.06,.06),(0,.07)],(-.45,.08,-.75),0x7a6a58,10,irn(0x6a5a4c),RX(-.3));tb(m,[(.2,.06,.72),(1.0,.08,.60)],.014,0x6a6a72,5,1,irn(0x7a7078));return m
def ff_altar():
    m=M_('ff_altar');m.loft([[V3(x*k,y,z*k) for x,z in((-.74,-.46),(-.1,-.58),(.66,-.50),(.78,.10),(.55,.52),(-.35,.56),(-.80,.12))] for y,k in((0,.86),(.14,.96),(.40,1.0),(.50,.95))],ST(0x8f8f98),angle=30,bevel=.04,segs=1)
    m.lathe([(0,.0),(.17,.0),(.12,.06),(.05,.10),(0,.115)],14,lambda co,n,t:lerp(C(0xa8823c),C(0xf0d488),sstep(-.2,1,n.y))*(1+.3*noise(co,40)),M=TR(-.32,.50,.05),angle=60);m.lathe([(0,.0),(.12,.0),(.07,.05),(0,.075)],12,lambda co,n,t:C(0xffffff)*lerp(.75,1.0,sstep(-.2,1,n.y)),M=TR(.26,.50,.14),angle=60)
    ro(m,[(.10,0),(.15,.05),(.14,.05),(.09,.015),(0,.012)],(.10,.50,-.20),0x9a5a34,12);[flw(m,(-.62+.1*i,.49,-.26+.03*i),(0xf4f4f4,0xe0c040,0x9070d0)[i%3],1,.07,i) for i in range(3)]
    for x,z,s,i in((-1.05,.45,.15,1),(1.05,-.42,.17,2),(.95,.62,.12,3),(-.9,-.6,.14,4)):rocky(m,(x,-.03,z),(s,s*.7,s*.9),vr(0x86868e),i,7,4)
    for a in(.5,.9,1.35):        # tracks: broad, three-toed, going round
        x,z=1.5*math.sin(a),1.5*math.cos(a);[m.lathe([(0,.012),(.8,.010),(1,.004)],8,flat3(0x3a3024),M=TR(x+.16*math.sin(a+1.57+q),0,z+.16*math.cos(a+1.57+q))@Matrix.Diagonal((.05,1,.10,1)),caps=False,ao=0) for q in(-.6,0,.6)];m.lathe([(0,.012),(.12,.010),(.15,.004)],10,flat3(0x3a3024),M=TR(x,0,z),caps=False,ao=0)
    return m
def ff_burnt():
    m=M_('ff_burnt');B=lambda co,n,t:lerp(C(0x0e0c0b),C(0x4a423c),sstep(-.2,1,n.y))*(1+.35*noise(co,14));m.lathe([(0,.02),(1.1,.018),(1.35,.0)],20,lambda co,n,t:C(0x2a2622)*(1+.3*noise(co,5)),deform=lambda v,a:v*(1+.12*math.sin(a*3)),caps=False)
    for i,(x0,y0,z0,x1,y1,z1,r) in enumerate(((-1.1,.08,-.4,.9,.14,.2,.11),(-.8,.10,.55,.7,.32,-.5,.10),(-.2,.05,-.8,.2,1.15,-.3,.09),(.75,.05,.6,.35,.75,-.2,.08),(-.95,.06,.1,-.5,.62,.3,.07),(.1,.06,.7,1.15,.10,.55,.09))):m.tube(spline([V3(x0,y0,z0),V3((x0+x1)/2+.04,(y0+y1)/2+.03,(z0+z1)/2),V3(x1,y1,z1)],3),lambda u,r=r:r*(1-.35*u),7,B,angle=50)
    ro(m,[(.10,0),(.13,.04),(.13,.17),(.05,.22),(.05,.29),(.035,.29)],(.35,.03,.50),0x7a848e,10,irn(0x8a949e),RZ(.9));bx(m,(.20,.09,.14),(-.35,.07,.78),0x6a5a48,RY(.5),paint=irn(0x7a6a58),bev=.012);[rocky(m,(x,-.02,z),(.11,.07,.10),0x2a2624,i,7,4) for i,(x,z) in enumerate(((-.4,.1),(.2,.0),(.5,-.6),(-.7,-.7)))];return m
def ff_stones():
    m=M_('ff_stones');rn=random.Random(4)
    for i in range(7):
        a=TAU*i/7+.2;h=rn.uniform(1.15,1.95);w=rn.uniform(.24,.32);M=TR(1.65*math.sin(a),-.05,1.65*math.cos(a))@RY(a)@RX(rn.uniform(-.10,.10))@RZ(rn.uniform(-.12,.12));c=vr(0x868892,.12)
        m.loft([[M@V3(x*w*k,y*h,z*w*.62*k) for x,z in((-1,-.8),(.1,-1),(1,-.6),(.95,.7),(-.1,1),(-1,.75))] for y,k in((0,1.08),(.35,1.0),(.75,.88),(.95,.62),(1.0,.34))],ST(c),angle=28,bevel=.03,segs=1);m.lathe([(0,-.01),(.20,.0),(.13,.05),(0,.07)],8,lambda co,n,t:C(0x5f8a3c)*lerp(.7,1.2,sstep(-.1,1,n.y)),M=M@TR(.05,h*.98,0),angle=60) if i%2 else turf(m,tuple(M@V3(0,.05,.2)),4,.3,.16,seed=i)
    return m
def ff_logs():
    m=M_('ff_logs')
    for i in range(5):
        a=TAU*i/5+.3;M=TR(1.40*math.sin(a),.17,1.40*math.cos(a))@RY(a);m.tube([M@V3(x,0,0) for x in(-.66,-.62,.62,.66)],lambda u:.185 if .02<u<.98 else .165,10,lambda co,n,t:lerp(C(0x4a3424),C(0x8f6a48),sstep(-.7,.9,n.y))*(1+.2*noise(co,8)),angle=50);[ro(m,[(.165,0),(.10,.004),(0,.006)],(0,0,0),0xd0a870,10,lambda co,n,t:C(0xd8b078)*(1-.25*(math.sin(co.length*70)>0)),M@TR(s*.66,0,0)@RZ(-s*math.pi/2)) for s in(-1,1)]
    for i in range(8):a=TAU*i/8;rocky(m,(.42*math.sin(a),-.03,.42*math.cos(a)),(.12,.10,.10),vr(0x7a7a80),i,7,4)
    m.lathe([(0,.05),(.36,.02)],10,lambda co,n,t:C(0x2a2624)*(1+.4*noise(co,20)),caps=False);[tb(m,[(.25*math.sin(a),.04,.25*math.cos(a)),(-.2*math.sin(a),.10,-.2*math.cos(a))],.045,0x1e1a18,6,1) for a in(.4,1.6,2.7)];bx(m,(.30,.14,.20),(1.32,.08,.98),0x9a9aa6,RY(.7),paint=irn(0xa8a8b2),bev=.014);return m
def ff_hut():
    m=M_('ff_hut');m.lathe([(1,0),(.96,.22),(.80,.52),(.52,.78),(.22,.90),(0,.92)],24,lambda co,n,t:lerp(C(0x3f6a2c),C(0x9ac860),sstep(-.1,.95,n.y))*(1+.18*noise(co,3)),deform=lambda v,a:V3(v.x*1.55*(1+.05*math.sin(a*4)),v.y*1.45,v.z*1.35*(1+.05*math.sin(a*3))),angle=60,caps=False)
    for s in(-1,1):
        tb(m,[(s*.52,-.05,1.50),(s*.50,1.16,1.44)],.09,0x5a4028,7,1);[rocky(m,(s*(.80+.05*(i%2)+.04*k),.24*i-.06,1.36-.26*k),(.20,.16,.20),vr(0x86867e),i+k*4+s*5,7,4) for i in range(5-k) for k in(0,1)] if 0 else None
        for k in range(3):[rocky(m,(s*(.78+.07*k),.24*i-.05,1.40-.24*k),(.19,.16,.19),vr(0x8a8a82,.12),i+k*5+s*7,7,4) for i in range(5)]
    tb(m,[(-.86,1.20,1.45),(.86,1.20,1.45)],.105,0x5a4028,8,1);plate(m,[(-.46,0),(.46,0),(.45,1.14),(-.45,1.14)],-.30,.0,lambda co,n,t:C(0x17120e),M=TR(0,0,1.40),bevel=0,ao=0);[bx(m,(.175,1.06,.05),(-.35+.185*i,.55,1.43),vr(0x6a4a2e,.12),bev=.006) for i in range(4)];bx(m,(.74,.075,.03),(-.07,.28,1.47),0x4a3420,bev=.005);bx(m,(.74,.075,.03),(-.07,.84,1.47),0x4a3420,bev=.005)
    m.loft([[V3(x,y,z) for x,y in((-.95,1.18),(-.5,1.40),(0,1.48),(.5,1.40),(.95,1.18))] for z in(1.56,1.30,.9)],lambda co,n,t:lerp(C(0x3f6a2c),C(0x9ac860),sstep(-.1,.95,n.y)),closed=False,caps=False,angle=60);m.loft([[V3(x,y,1.56) for x,y in((-.95,1.18),(-.5,1.40),(0,1.48),(.5,1.40),(.95,1.18))],[V3(x,1.20,1.55) for x in(-.95,-.5,0,.5,.95)]],lambda co,n,t:C(0x5a4630)*lerp(.8,1.2,sstep(1.2,1.5,co.y)),closed=False,caps=False,angle=60)
    turf(m,(0,1.05,-.2),20,.95,.20,seed=9);turf(m,(0,.02,1.75),9,1.1,.18,seed=4);tb(m,[(.62,.95,-.35),(.64,1.62,-.35)],.075,0x4a4a50,8,1,irn(0x4a4a50));return m
def ff_marks():
    m=M_('ff_marks');rocky(m,(0,-.15,-.15),(1.75,1.35,.62),0x7e7e88,3,14,9,k=.12);rocky(m,(-1.45,-.12,.0),(.55,.65,.45),0x74747e,6,9,6);rocky(m,(1.5,-.12,.1),(.48,.5,.42),0x74747e,7,9,6)
    m.loft([[V3(x,y,z) for x,y in((-1.18,.28),(1.12,.24),(1.20,1.62),(.6,1.98),(-.7,2.02),(-1.22,1.55))] for z in(.20,.58)],ST(0x9a9aa6),angle=25,bevel=.05,segs=1)
    for i in range(4):
        x=-.72+.42*i;R=[]
        for u in [k/8 for k in range(9)]:w=.075*math.sin(math.pi*min(1,.06+u*.94))**.6;p=V3(x+.42*u+.05*math.sin(u*3),1.78-1.30*u,.586);R.append([p+V3(-w,0,0),p+V3(0,0,.006),p+V3(w,0,0)])
        m.loft(R,lambda co,n,t:C(0x26262e),closed=False,caps=False,angle=20,ao=0);[tb(m,[tuple(V3(x+.42*u+s*.082+.05*math.sin(u*3),1.78-1.30*u,.588)) for u in(.05,.3,.6,.95)],.016,0xb4b4c0,4,2,ST(0xb4b4c0)) for s in(-1,1)]
    turf(m,(0,0,.6),12,1.5,.17,seed=5);return m
def ff_flag():
    m=M_('ff_flag');tb(m,[(0,-.05,0),(.02,1.2,0),(0,2.3,0)],.040,0x7a5a38,7,2);ball(m,.05,brs(),M=TR(0,2.33,0),seg=8,rows=5);m.loft([[V3(.03+x,y,.05*math.sin(x*7+.4)*x*2+z) for y in(2.20,2.02,1.86)]+[V3(.03+x,y,.05*math.sin(x*7+.4)*x*2+z-.012) for y in(1.86,2.02,2.20)] for x,z in((0,0),(.18,0),(.36,0),(.54,0))],lambda co,n,t:C(0xb8342a)*lerp(.72,1.1,sstep(-.6,.8,n.z+n.y)),angle=60);rocky(m,(.12,-.03,.10),(.15,.12,.13),0x8a867c,2,7,4);rocky(m,(-.13,-.03,.02),(.14,.10,.12),0x7a766c,3,7,4);return m
def fl_found():
    m=M_('fl_found');MB=ST(0xb8b2a4,.64,1.10,.12);bx(m,(1.50,.16,.90),(0,.06,0),0x8f897c,paint=ST(0x9a9488),bev=.03);bx(m,(1.26,.12,.70),(0,.19,0),0xa8a294,paint=ST(0xa8a294),bev=.025);m.loft([[V3(x*.52*k,y,z*.24*k) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))] for y,k in((.24,1.0),(1.02,.96))],MB,angle=25,bevel=.025,segs=1)
    pts=[(-.56,0),(.56,0),(.56,.10),(.30,.17),(0,.30),(-.30,.17),(-.56,.10)];plate(m,pts,-.28,.28,MB,M=TR(0,1.02,0),bevel=.02);plate(m,[(-.40,-.27),(.40,-.27),(.40,.27),(-.40,.27)],0,.03,irn(0xb8863a,1.1),M=TR(0,.64,.238),bevel=.010);plate(m,[(-.34,-.21),(.34,-.21),(.34,.21),(-.34,.21)],.028,.034,irn(0xe0ac4c,1.0),M=TR(0,.64,.238),bevel=0,ao=0);[m.box((w,.022,.006),flat3(0x5a3a18),bevel=0,M=TR(0,.76-.075*i,.275),ao=0) for i,w in enumerate((.36,.52,.48,.54,.30))]
    m.tube([V3(.11*math.sin(a),1.16+.0+.09*math.cos(a),.285) for a in [TAU*i/12 for i in range(13)]],.018,5,brs(),angle=60);[nail(m,(x,y,.268),None,.020,0x8a6226) for x in(-.36,.36) for y in(.41,.87)]
    bx(m,(.30,.03,.16),(.72,.155,.20),0x8a94a0,RY(.5),paint=irn(0x9aa4b0),bev=.006);tb(m,[(.62,.16,.27),(.50,.21,.36)],.022,OAK,6,1);[turf(m,(s*.78,0,.30),4,.25,.15,seed=3+s) for s in(-1,1)];return m
def fl_hall():
    m=M_('fl_hall');w,d,h=9.0,7.0,4.2;T=0x5a3a26;PL=lambda co,n,t:C(0xf4ead2)*lerp(.70,1.05,sstep(-.6,.8,n.y*.5+n.z*.4+.2));base_(m,w,d,.50,0x9a948a);core(m,w-.24,d-.24,.10,1.75,None,paint=ST(0x9a948c),bev=.02)
    for r in range(3):
        y=.55+.40*r;n=9
        for i in range(n):
            x=-w/2+w/n*(i+.5)+(.24 if r%2 else -.10);[bx(m,(w/n-.04,.36,.12),(x,y+.18,s*(d/2-.08)),vr(0xa8a298,.10),paint=ST(vr(0xa8a298,.10)),bev=.025) for s in(-1,1) if not(s==1 and abs(x)<1.35) and abs(x)<w/2-.35]
        for i in range(7):z=-d/2+d/7*(i+.5)+(.2 if r%2 else -.1);[bx(m,(.12,.36,d/7-.04),(s*(w/2-.08),y+.18,z),vr(0xa8a298,.10),paint=ST(vr(0xa8a298,.10)),bev=.025) for s in(-1,1) if abs(z)<d/2-.3]
    core(m,w-.30,d-.30,1.80,h-1.75,None,paint=PL,bev=.01);bx(m,(w+.06,.20,d+.06),(0,1.86,0),T,bev=.015);bx(m,(w+.02,.18,d+.02),(0,h,0),T,bev=.015)
    for s in(-1,1):
        for x in(-4.35,-2.9,-1.45,0,1.45,2.9,4.35):bx(m,(.20,h-1.9,.12),(x,(h+1.9)/2,s*(d/2-.10)),T,bev=.012)
        for z in(-3.3,-1.65,0,1.65,3.3):bx(m,(.12,h-1.9,.20),(s*(w/2-.10),(h+1.9)/2,z),T,bev=.012)
        for x,q in((-3.62,1),(3.62,-1)):bx(m,(.14,1.9,.10),(x,3.05,s*(d/2-.10)),T,RZ(q*.52),bev=.01)
        for x in(-2.17,-.72,.72,2.17):win(m,TR(x,3.10,s*(d/2-.13))@RY(0 if s>0 else math.pi),.72,1.10,T,1,None,1,0)
        for z in(-2.47,-.82,.82,2.47):win(m,RY(s*math.pi/2)@TR(-s*z,3.10,w/2-.13),.72,1.10,T,1,None,1,0)
    rise=3.3
    for z in(-1,1):plate(m,[(-w/2+.05,h),(w/2-.05,h),(0,h+rise)],-.06,.06,PL,M=TR(0,0,z*(d/2-.14)),bevel=0);bx(m,(.18,rise-.1,.10),(0,h+rise/2,z*(d/2-.06)),T,bev=.01);[bx(m,(.16,2.7,.10),(q*1.55,h+1.05,z*(d/2-.06)),T,RZ(q*.72),bev=.01) for q in(-1,1)];bx(m,(4.6,.16,.10),(0,h+1.62,z*(d/2-.05)),T,bev=.01);win(m,TR(0,h+.86,z*(d/2-.06))@RY(0 if z>0 else math.pi),.80,.80,T,1,None,1,1)
    slope(m,w+1.3,d+1.4,h-.36,rise+.62,8,9,1,th=.07);tb(m,[(0,h+rise+.42,-d/2-.75),(0,h+rise+.42,d/2+.75)],.15,0,8,1,zone=1);[ro(m,[(.10,0),(.16,.06),(.06,.16),(.12,.30),(0,.58)],(0,h+rise+.48,z*(d/2+.70)),GOLD,9,brs()) for z in(-1,1)]
    bx(m,(3.1,.22,1.0),(0,.11,d/2+.62),0x9a948a,paint=ST(0xa8a298),bev=.03);bx(m,(2.6,.22,.6),(0,.33,d/2+.42),0x9a948a,paint=ST(0xa8a298),bev=.03);M=TR(0,.44,d/2+.02)
    for s in(-1,1):dor(m,d/2+.05,2.35,.86,0x6a3f2a,None,x=s*.44,y=.44);bx(m,(.26,2.75,.34),(s*1.04,1.80,d/2+.06),T,bev=.02);lamp(m,(s*1.42,2.42,d/2+.30),s=1.5);tb(m,[(s*1.42,2.96,d/2),(s*1.42,3.0,d/2+.30),(s*1.42,2.86,d/2+.30)],.022,IR,5,2,irn())
    bx(m,(2.5,.26,.40),(0,3.02,d/2+.08),T,bev=.02);plate(m,[(-1.1,-.26),(1.1,-.26),(1.1,.26),(0,.42),(-1.1,.26)],-.04,.04,wd(0x3a5a62),M=TR(0,3.42,d/2+.16),bevel=.015);ro(m,[(.19,0),(.18,.03),(0,.04)],(0,3.44,d/2+.19),GOLD,14,brs(),RX(math.pi/2))
    for s in(-1,1):m.loft([[V3(s*3.62+x,y,d/2+.10+.05*math.sin(x*6+y)) for x in(-.42,.42)]+[V3(s*3.62+x,y,d/2+.07) for x in(.42,-.42)] for y in(3.95,3.3,2.6,2.05)],zp(.75,1.12,.03),zone=1,angle=50) if 0 else None
    chim(m,2.6,-1.6,h+1.6,h+rise+1.2,0x9a5a48,.60);tb(m,[(3.6,.0,d/2+.45),(3.6,7.6,d/2+.45)],.07,DK,8,1);ball(m,.12,brs(),M=TR(3.6,7.7,d/2+.45),seg=10,rows=6);m.loft([[V3(3.66+x,y,d/2+.45+.12*math.sin(x*3.2)*x) for y in(7.45,6.95,6.40)]+[V3(3.66+x,y,d/2+.43+.12*math.sin(x*3.2)*x) for y in(6.40,6.95,7.45)] for x in(0,.45,.9,1.35,1.8)],zp(.78,1.14,.02),zone=1,angle=60)
    for x,z,k in((-3.9,d/2+.45,0),(-3.2,d/2+.55,1)):ro(m,[(0,0),(.30,0),(.37,.35),(.36,.62),(.30,.92),(0,.92)],(x,0,z),0x8a6038,14);[ro(m,[(.345 if y<.3 or y>.6 else .385,-.03),(.345 if y<.3 or y>.6 else .385,.03)],(x,y,z),IR,14,irn(),caps=False) for y in(.12,.80)]
    return m
def fl_post():
    m=M_('fl_post');tb(m,[(0,-.1,0),(.02,1.6,0),(0,3.4,0)],.115,0x6a4a30,9,2);ro(m,[(.17,0),(.19,.05),(.05,.24),(0,.26)],(0,3.34,0),0x4a3220,8);PB=lambda co,n,t:C(0xf4ead0)*lerp(.74,1.04,sstep(-.6,.8,n.z*.4+n.y*.6))
    for y,w,s in((2.92,1.0,1),(2.36,.86,-1)):plate(m,[(-w*(1 if s<0 else .72),-.24),(w*(1 if s>0 else .72),-.24),(w*(1.22 if s>0 else .72),0),(w*(1 if s>0 else .72),.24),(-w*(1 if s<0 else .72),.24),(-w*(1.22 if s<0 else .72),0)],-.03,.03,wd(0xc89a5e),M=TR(0,y,.13)@RZ(.03*s),bevel=.010);plate(m,[(-w*.62,-.16),(w*.62,-.16),(w*.62,.16),(-w*.62,.16)],.028,.038,PB,M=TR(0,y,.13)@RZ(.03*s),bevel=0,ao=0);[m.box((w*k,.030,.004),flat3(0x3a5a8a),bevel=0,M=TR(0,y+.07-.07*i,.17)@RZ(.03*s),ao=0) for i,k in enumerate((.9,.7,.8))]
    rocky(m,(.16,-.05,.14),(.20,.16,.18),0x8a867c,2,8,5);rocky(m,(-.18,-.05,.06),(.18,.14,.16),0x7a766c,3,8,5);rocky(m,(.02,-.05,-.18),(.20,.15,.17),0x86827a,4,8,5);return m
def fl_coil():
    m=M_('fl_coil');PO.coil(m,(0,0,0),.32,5) if hasattr(PO,'coil') else [m.tube([V3(r*math.sin(a),y,r*math.cos(a)) for a in [TAU*i/20 for i in range(21)]],.050,7,lambda co,n,t:C(0xd0b07a)*lerp(.62,1.12,sstep(-.6,.9,n.y))*(1-.18*(math.sin(math.atan2(co.x,co.z)*40+co.y*60)>.3)),angle=60) for y,r in((.05,.34),(.14,.32),(.23,.34),(.32,.31))];return m
def fl_vines():
    m=M_('fl_vines');rn=random.Random(3)
    for s in(-1,1):tb(m,[(s,-.1,0),(s*1.02,2.4,0),(s,4.7,0)],.155,0x6a4a30,9,2);ro(m,[(.20,0),(.22,.05),(.06,.22),(0,.24)],(s,4.66,0),0x4a3220,8);m.tube([V3(s+.24*math.sin(a),4.28+.24*math.cos(a),.20) for a in [TAU*i/14 for i in range(15)]],.045,6,brs(),angle=60);rocky(m,(s*1.12,-.05,.12),(.22,.17,.2),0x7a7a70,5+s,8,5)
    Q=[V3(lerp(-1,1,u),4.28-.62*math.sin(math.pi*u),.20) for u in [i/14 for i in range(15)]];G=lambda co,n,t:lerp(C(0x2f6a2a),C(0x8ac858),sstep(-.5,.9,n.y));m.tube(Q,.055,7,G,angle=60)
    for i,p in enumerate(Q[1:-1]):[lf(m,tuple(p),(rn.uniform(-.5,.5),-1 if k%2 else .6,rn.uniform(-.8,.8)),(0,.4,1),.24,.075,0x2f6a2a,0x9ad860) for k in range(2)]
    for y,r in((.08,.44),(.24,.40),(.40,.43),(.55,.34)):m.tube([V3(-2.1+r*math.sin(a),y,.4+r*math.cos(a)) for a in [TAU*i/18 for i in range(19)]],.082,7,G,angle=60)
    for i in range(8):a=TAU*i/8;lf(m,(-2.1+.42*math.sin(a),.45,.4+.42*math.cos(a)),(math.sin(a),.8,math.cos(a)),(0,1,0),.24,.08,0x2f6a2a,0x9ad860)
    m.tube(spline([V3(1,4.28,.20),V3(1.12,2.8,.35),V3(.95,1.2,.42),V3(1.05,.35,.40)],5),.045,6,G,angle=60);return m
def fl_crane():
    m=M_('fl_crane');S=ST(0x7a7a86);m.loft([[V3(q*math.sin(TAU*(i+.5)/8),y,q*math.cos(TAU*(i+.5)/8)) for i in range(8)] for y,q in((-.1,.52),(.30,.44),(.36,.34),(3.6,.25),(3.75,.36),(3.95,.36))],S,angle=20,bevel=.025,segs=1)
    for y in(1.2,2.4):m.lathe([(.345-.028*y,y),(.365-.028*y,y),(.365-.028*y,y+.10),(.345-.028*y,y+.10)],8,irn(),angle=30,caps=False,deform=lambda v,a:v)
    bx(m,(2.9,.18,.30),(0,4.06,0),0x5a3a26,bev=.02);[tb(m,[(s*.28,3.35,0),(s*1.05,3.98,0)],.06,0x5a3a26,7,1) for s in(-1,1)]
    for s in(-1,1):tb(m,[(s*1.30,3.98,0),(s*1.30,3.58,0)],.018,IR,5,1,irn());ro(m,[(0,-.10),(.03,-.08),(.15,.0),(.19,.08),(.17,.08),(0,.03)],(s*1.30,3.36,0),IR,10,irn());flame(m,(s*1.30,3.40,0),1.15,3,3+s);[tb(m,[(s*1.30,3.60,0),(s*1.30+.16*math.sin(a),3.43,.16*math.cos(a))],.008,IR,4,1,irn()) for a in(0,2.1,4.2)]
    urn(m,(-1.05,0,.75),1.25,0xb8582a,0x2f7a6a);urn(m,(-.38,0,1.15),1.0,0x2f7a6a,0xe0a848);return m
# ---- what the four ravages leave ----
def rv_mast():
    m=M_('rv_mast');BL=wd(0x2a262c,.5,1.3);earth(m,2.1,.30,1.5,0x2a2624,0x4a443c,5)
    for s in(-1,1):
        for i in range(4):m.tube(spline([V3(-1.9,.25+.30*i,0),V3(-.6,.30+.30*i,s*(.55+.12*i)),V3(1.2,.28+.28*i,s*(.60+.14*i)),V3(1.9-.2*i,.26+.27*i,s*(.55+.14*i))],4),lambda u:.085*(1-.3*u),5,wd(vr(0x3a322e,.15),.5,1.25),angle=40)
    for i in range(4):x=1.25-.62*i;m.tube(spline([V3(x,.1,-.85),V3(x,1.7-.1*i,-.92),V3(x,2.0-.2*i,-.78)],3),lambda u:.07*(1-.5*u),6,BL,angle=50) if i%2 else m.tube(spline([V3(x,.1,.85),V3(x,1.6,.92),V3(x,2.1,.75)],3),lambda u:.07*(1-.5*u),6,BL,angle=50)
    tb(m,[(0,.1,0),(.12,4.6,.05),(.30,9.2,.10)],lambda u:.20-.10*u,0x2a262c,8,4,BL);tb(m,[(-1.75,7.5,.0),(.24,7.75,.15),(2.0,7.55,.1)],.085,0x2a262c,7,3,BL);R=[];rn=random.Random(2)
    for i in range(9):u=i/8;x=-1.6+3.4*u;b=3.9+.9*rn.random()+1.0*abs(u-.45);R.append([V3(x,lerp(7.55,b,k/5),.16+.55*math.sin(math.pi*k/5)*(.7+.3*math.sin(u*9)))for k in range(6)])
    m.loft(R,lambda co,n,t:lerp(C(0x0c0b10),C(0x3a3844),sstep(-.5,.9,n.z+n.y*.4))*(1+.2*noise(co,3)),closed=False,caps=False,angle=60);m.loft([[p+V3(0,0,-.02) for p in r][::-1] for r in R],lambda co,n,t:C(0x17161c),closed=False,caps=False,angle=60);skull(m,(1.95,.95,0),2.2,RY(math.pi/2));return m
def rv_lantern():
    m=M_('rv_lantern');tb(m,[(0,-.05,0),(.04,1.0,0),(-.02,2.1,0),(.10,2.6,0)],lambda u:.062-.02*u,0x2a2830,7,3,wd(0x34323c,.5,1.3));tb(m,[(.10,2.58,0),(.30,2.78,0),(.42,2.62,0)],.026,0x2a2830,6,3,irn(0x3a3844));ro(m,[(0,0),(.09,.0),(.15,.10),(.15,.30),(.09,.40),(0,.40)],(.42,2.08,0),0x2a2830,6,irn(0x3a3844),angle=20);lit(m,ro(m,[(0,.0),(.155,.09),(.160,.20),(.155,.31),(0,.40)],(.42,2.08,0),0x9af0e0,6,lambda co,n,t:lerp(C(0x2ab8a0),C(0xe8fffa),sstep(.02,.17,.17-abs(co.y-2.28))),angle=12))
    for i in range(6):a=TAU*(i+.5)/6;tb(m,[(.42+.165*math.sin(a),2.17,.165*math.cos(a)),(.42+.165*math.sin(a),2.40,.165*math.cos(a))],.014,0x2a2830,4,1,irn(0x2a2830))
    skull(m,(.0,.16,.10),1.3,RY(.4));rocky(m,(-.14,-.04,-.05),(.18,.13,.16),0x3a3a42,2,7,4);return m
def rv_pit():
    m=M_('rv_pit');m.lathe([(0,-.02),(.85,.03),(1.02,.10)],18,lambda co,n,t:lerp(C(0x0a0806),C(0x4a3a26),sstep(.55,1.0,math.hypot(co.x,co.z))),caps=False,ao=0);m.lathe([(1.0,.06),(1.12,.20),(1.32,.17),(1.62,.0)],20,lambda co,n,t:lerp(C(0x5a4630),C(0xa8875a),sstep(-.2,.9,n.y))*(1+.2*noise(co,6)),deform=lambda v,a:V3(v.x*(1+.08*math.sin(a*5)),v.y*(1+.4*math.sin(a*7)),v.z*(1+.08*math.sin(a*4))),caps=False,angle=60);earth(m,.001,.001,.001) if 0 else None
    m.lathe([(0,.72),(.30,.60),(.62,.28),(.95,.0)],14,lambda co,n,t:lerp(C(0x6a4a28),C(0xb08a58),sstep(-.2,.9,n.y))*(1+.25*noise(co,7)),M=TR(1.75,0,.4),deform=lambda v,a:v*(1+.08*math.sin(a*4)),angle=60,caps=False);[rocky(m,(1.75+.5*math.sin(a),.12+.2*(i%2),.4+.5*math.cos(a)),(.10,.08,.09),0xe8b84a if i%3==0 else 0x9a7a54,i,6,4) for i,a in enumerate((.3,1.4,2.6,3.9,5.1))]
    for s in(-1,1):tb(m,[(s*.62,0,-1.05),(s*.10,1.75,-.55)],.055,0x7a5a38,7,1);tb(m,[(s*.62,0,.45),(s*.10,1.75,-.45)],.055,0x7a5a38,7,1)
    tb(m,[(-.22,1.72,-.50),(.22,1.72,-.50)],.07,0x5a4028,7,1);tb(m,[(0,1.66,-.50),(0,.30,-.45)],.015,CRM,5,1);ro(m,[(0,0),(.13,0),(.17,.24),(.155,.24),(.12,.03)],(0,.10,-.45),0x7a5232,10)
    tb(m,[(-1.45,-.05,.5),(-1.43,1.35,.5)],.045,0x7a5a38,7,1);plate(m,[(-.34,-.17),(.34,-.15),(.32,.17),(-.36,.15)],-.02,.02,wd(0xc83a2a),M=TR(-1.43,1.14,.56)@RZ(.07),bevel=.008);[m.box((w,.028,.005),flat3(0xfff0d0),bevel=0,M=TR(-1.43,1.20-.09*i,.585)@RZ(.07),ao=0) for i,w in enumerate((.44,.34))];tb(m,[(-1.0,.10,1.05),(-.4,.42,1.25)],.022,0x8a6038,6,1);tb(m,[(-.62,.55,1.10),(-.38,.44,1.26),(-.30,.22,1.34)],.030,0x8a94a0,5,3,irn(0x8a94a0));return m
def rv_bank():
    m=M_('rv_bank');MB=lambda c=0xece8de:(lambda co,n,t:C(c)*lerp(.68,1.05,sstep(-.6,.85,n.y*.6+n.z*.35+.2)));w,d,h=5.0,4.0,3.4
    for i in range(2):bx(m,(w+.7-.3*i,.16,d+.9-.3*i),(0,.08+.16*i,.08),0,paint=MB(0xd8d4c8),bev=.02)
    core(m,w-.3,d-.5,.30,h-.3,None,paint=MB(),bev=.03)
    for s in(-1,1):m.lathe([(.32,0),(.33,.08),(.25,.14),(.235,.2),(.20,2.55),(.24,2.62),(.32,2.72),(.32,2.80)],16,MB(),deform=lambda v,a:V3(v.x*(1-.05*(round(a/TAU*16)%2)*(.2<v.y<2.5)),v.y,v.z*(1-.05*(round(a/TAU*16)%2)*(.2<v.y<2.5))),M=TR(s*1.6,.32,d/2+.05),angle=40,caps=False);win(m,RY(s*math.pi/2)@TR(0,1.8,w/2-.13),.62,1.1,0xb88a30,0,None,1,0);win(m,TR(s*1.6,1.7,d/2-.24),.56,.9,0xb88a30,0)
    bx(m,(w+.4,.40,d+.4),(0,h+.0,.05),0,paint=MB(),bev=.03);bx(m,(w+.5,.12,d+.5),(0,h+.26,.05),GOLD,paint=irn(0xe8c040,1.2),bev=.02);m.loft([[V3(x*k,y,.05+z*k2) for x,z in((-w/2-.1,-d/2-.1),(w/2+.1,-d/2-.1),(w/2+.1,d/2+.1),(-w/2-.1,d/2+.1))] for y,k,k2 in((h+.32,1,1),(h+.62,.90,.86),(h+1.02,.42,.30))],irn(0xe8c040,1.25),angle=25,bevel=.04,segs=1)
    dor(m,d/2-.24,2.1,1.2,0x5a4430,0xb88a30,y=.32);plate(m,[(-1.15,-.26),(1.15,-.26),(1.15,.26),(-1.15,.26)],0,.06,wd(0x2a3a3a),M=TR(0,2.95,d/2+.22),bevel=.015);lit(m,(plate(m,[(-1.05,-.18),(1.05,-.18),(1.05,.18),(-1.05,.18)],.058,.064,lambda co,n,t:lerp(C(0xe8a82a),C(0xffe890),sstep(-.2,.2,co.y-2.95)),M=TR(0,2.95,d/2+.22),bevel=0,ao=0),m.parts[-1][0])[1]);[m.box((.10,.20,.01),flat3(0x5a3a10),bevel=0,M=TR(-.72+.24*i,2.95,d/2+.288),ao=0) for i in range(7)];ro(m,[(.42,0),(.44,.04),(.34,.09),(0,.11)],(0,h+.62,d/2+.12),GOLD,18,irn(0xf0cc58,1.2),RX(math.pi/2-.30));return m
def rv_stockade():
    m=M_('rv_stockade');rn=random.Random(6)
    for x0,z0,x1,z1 in((-2.5,-2,2.5,-2),(2.5,-2,2.5,2),(-2.5,2,-2.5,-2),(-2.5,2,-.8,2),(.8,2,2.5,2)):
        n=round(math.hypot(x1-x0,z1-z0)/.36)
        for i in range(n+1):t=i/n;h=rn.uniform(1.25,2.05);x,z=lerp(x0,x1,t),lerp(z0,z1,t);c=vr(0x7a5a3a,.16);ro(m,[(.17,-.1),(.165,h-.24),(.02,h)],(x,0,z),c,7,wd(c),RX(rn.uniform(-.05,.05))@RZ(rn.uniform(-.05,.05)))
        tb(m,[(x0,.75,z0),(x1,.75,z1)],.055,0x5a4028,6,1)
    for s in(-1,1):tb(m,[(s*.95,0,2.05),(s*.95,2.75,2.05)],.11,0x5a4028,8,1)
    tb(m,[(-1.25,2.62,2.05),(1.25,2.70,2.05)],.09,0x5a4028,8,1);plate(m,[(-.95,-.25),(.95,-.25),(.95,.25),(-.95,.25)],-.03,.03,wd(0xe0cc9c),M=TR(0,2.22,2.12)@RZ(.10),bevel=.012);[m.box((w,.040,.006),flat3(0x5a3a24),bevel=0,M=TR(0,2.32-.13*i,2.16)@RZ(.10),ao=0) for i,w in enumerate((1.3,.9))];[bx(m,(1.0,.10,.8),(x,.42,z),vr(LTW,.1),RY(q),bev=.012) for x,z,q in((-1.3,-.9,.2),(1.2,-.7,-.2))];[tb(m,[(x+a*.4,0,z+b*.3),(x+a*.4,.40,z+b*.3)],.04,DK,6,1) for x,z in((-1.3,-.9),(1.2,-.7)) for a in(-1,1) for b in(-1,1)];return m
def rv_tree():
    m=M_('rv_tree');K=lambda co,n,t:lerp(C(0x3a2a18),C(0x86643c),sstep(-.7,.9,n.z*.4+n.y*.5+.2))*(1+.16*noise(co,5))
    for a0 in(0,2.1,4.2):m.tube(spline([V3(.55*math.sin(a0),-.05,.55*math.cos(a0)),V3(.24*math.sin(a0+.9),1.0,.24*math.cos(a0+.9)),V3(.18*math.sin(a0+2.4),2.3,.18*math.cos(a0+2.4)),V3(.40*math.sin(a0+3.4),3.8,.40*math.cos(a0+3.4))],6),lambda u:.20-.09*u,8,K,angle=60)
    for i,(x,y,z,s) in enumerate(((0,4.6,0,1.35),(.95,4.2,.3,.85),(-.9,4.25,-.2,.9),(.1,4.1,.95,.8))):tuft(m,x,y,z,s,0x1e4a1a,0x6ab83e,.8,i*1.3)
    rn=random.Random(4)
    for i in range(6):
        a=TAU*i/6+.3;L=rn.uniform(1.1,1.9);Q=spline([V3(.3*math.sin(a),.12,.3*math.cos(a)),V3(.7*L*math.sin(a+.2),.30,.7*L*math.cos(a+.2)),V3(L*math.sin(a),.02,L*math.cos(a))],4);m.tube(Q,lambda u:.07-.045*u,6,lambda co,n,t:lerp(C(0x2a5a22),C(0x6aa844),sstep(-.5,.9,n.y)),angle=60);[lf(m,tuple(p),(math.sin(a+s),.5,math.cos(a+s)),(0,1,0),.24,.09,0x2a5a22,0x8ad050) for p in Q[2::3] for s in(-1.2,1.2)]
    for i in range(7):a=i*.9;L=rn.uniform(.8,1.8);x,z=1.1*math.sin(a),1.1*math.cos(a);tb(m,[(x,4.0,z),(x*1.04,4.0-L*.5,z*1.04),(x,4.0-L,z)],.018,0x3a7a2e,4,2);flw(m,(x,4.0-L,z),(0xd070b0,0xf0d040,0xf4f4f4)[i%3],1.8,-.05,i)
    return m
def rv_person():                                    # somebody taken: rooted, face to the sun, in flower
    m=M_('rv_person');G=lambda co,n,t:lerp(C(0x3a4a24),C(0x94a862),sstep(-.6,.9,n.y*.6+n.z*.4))*(1+.16*noise(co,7));m.lathe([(.46,-.03),(.30,.10),(.20,.40),(.17,.80),(.22,1.02),(.24,1.22),(.13,1.34),(.08,1.40)],14,G,deform=lambda v,a:V3(v.x*(1+.10*math.sin(a*4+v.y*5)),v.y,v.z*(1+.10*math.sin(a*4+v.y*5))),angle=60);ball(m,.185,G,M=TR(0,1.56,-.03)@RX(-.55),seg=13,rows=9,sq=(.92,1.08,1));
    for s in(-1,1):m.tube(spline([V3(s*.20,1.20,0),V3(s*.36,1.0,.05),V3(s*.48,1.18,.16),V3(s*.54,1.46,.20)],4),lambda u:.062-.025*u,7,G,angle=60);[lf(m,(s*.54,1.44,.20),(s*.5*math.sin(q)+s*.2,1.0,.5*math.cos(q)),(0,.3,1),.22,.07,0x3a7a2e,0xa8e068) for q in(0,1.05,2.1,3.14,4.2,5.2)];ball(m,.018,flat3(0x2a3018),M=TR(s*.065,1.64,.115),seg=6,rows=4,sq=(1.5,.5,1))
    rn=random.Random(3)
    for i in range(15):a=i*2.4;y=.35+.075*i;r=.21 if y<1.3 else .17;[lf(m,(r*math.sin(a),y,r*math.cos(a)),(math.sin(a+q),.5,math.cos(a+q)),(0,1,0),.17,.065,0x3a7a2e,0x9ad860) for q in(-.6,.6)] if i%3 else flw(m,(r*math.sin(a),y,r*math.cos(a)),(0xd070b0,0xf0d040,0xf4f4f4,0xe05040)[i%4],1.5,.05,i)
    for i in range(8):a=TAU*i/8;flw(m,(.13*math.sin(a),1.69,-.09+.13*math.cos(a)),(0xf0d040,0xf4f4f4,0xd070b0)[i%3],1.35,.05,i)
    for i in range(6):a=TAU*i/6;tb(m,[(.25*math.sin(a),.10,.25*math.cos(a)),(.52*math.sin(a+.2),.06,.52*math.cos(a+.2)),(.78*math.sin(a),-.03,.78*math.cos(a))],lambda u:.05-.03*u,0x5a4a30,6,3)
    return m
def rv_print():                                     # where the Walker trod: the ground gone to warm glass. Six by nine paces, toes to +z
    m=M_('rv_print');GL_=lambda co,n,t:lerp(C(0x12283c),C(0x5aa0c0),sstep(.55,1.0,n.y+.18*noise(co,2)))*(1+.3*noise(co,1.2));pr=[(0,.03),(.6,.035),(1.2,.04),(1.8,.045),(2.3,.05),(2.75,.10),(3.05,.26),(3.35,.24),(3.8,.0)]
    m.lathe(pr,28,lambda co,n,t:GL_(co,n,t) if math.hypot(co.x,co.z/1.4)<2.9 else lerp(C(0x3a3430),C(0x8a7a68),sstep(-.2,.9,n.y))*(1+.2*noise(co,3)),deform=lambda v,a:V3(v.x*(1+.04*math.sin(a*5)),v.y*(1+.3*math.sin(a*7)),v.z*1.42),angle=60,caps=False,ao=0)
    for i in range(4):x=-2.1+1.4*i;z=4.55+.75*math.sin(math.pi*(i+.5)/4);m.lathe([(0,.05),(.62,.08),(.80,.28),(1.05,.0)],16,lambda co,n,t,x=x,z=z:GL_(co,n,t) if math.hypot(co.x-x,co.z-z)<.7 else lerp(C(0x3a3430),C(0x8a7a68),sstep(-.2,.9,n.y)),M=TR(x,0,z),angle=60,caps=False)
    for i in range(9):a=i*2.4;q=.5+.24*i;L=[V3(q*math.sin(a),.075,1.4*q*math.cos(a)),V3((q+.35)*math.sin(a+.3),.08,1.4*(q+.35)*math.cos(a+.3)),V3((q+.6)*math.sin(a+.1),.085,1.4*(q+.6)*math.cos(a+.1))];lit(m,(m.tube(L,.022,4,flat3(0xffa04a),angle=60,ao=0),m.parts[-1][0])[1])
    return m
def rv_shard():
    m=M_('rv_shard');rn=random.Random(5)
    for i in range(5):
        a=i*1.3;s=(1.0,.62,.7,.45,.5)[i];x,z=(.0 if i==0 else .42*math.sin(a)),(.0 if i==0 else .42*math.cos(a));lit(m,ro(m,[(0,-.05),(.20*s,-.05),(.26*s,.35*s),(.17*s,1.2*s),(0,1.85*s)],(x,0,z),0,5,lambda co,n,t,s=s:lerp(C(0xc8380a),C(0xffd890),sstep(.0,1.7*s,co.y+.3*n.x)),RZ(.35*math.sin(a) if i else .06)@RX(.35*math.cos(a) if i else .05),angle=12))
    earth(m,1.25,.20,1.15,0x2e2e32,0x77777c,3);[rocky(m,(x,-.02,z),(s,s*.6,s*.85),0x4a4a50,i,7,4) for i,(x,z,s) in enumerate(((.9,.3,.2),(-.8,.5,.24),(.3,-.9,.18),(1.6,.7,.3)))];return m
# ---- the Makers' Ground ----
PAPER=0xf4ecd6;TRIM=0x4a5058
def mk_machine():
    m=M_('mk_machine');R=6.0;k=24
    for i in range(3):m.lathe([(R*(1.18-.05*i),.0+.18*i),(R*(1.18-.05*i),.16+.18*i),(R*(1.12-.05*i),.18+.18*i)],48,ST(0xc8c4b4),caps=False,angle=25)
    m.lathe([(R*.99,.5),(R*.955,3.6),(R*.99,3.75),(0,3.8)],48,irn(0x4a5460,.8),angle=30,caps=False)
    for i in range(k):
        a=TAU*i/k;M=RY(a)
        for y0,y1 in((.62,1.95),(2.05,3.45)):m.box((1.36,y1-y0,.12),irn(vr(0x6a7684,.10),1.0),bevel=.03,segs=1,M=M@TR(0,(y0+y1)/2,R*.985))
        for y in(.74,1.83,2.17,3.33):[nail(m,tuple(M@V3(x,y,R*.995+.05)),M,.045,0xb08a40) for x in(-.56,.56)]
        if i%2==0:m.box((.26,3.2,.30),irn(0xb8863a,1.0),bevel=.03,segs=1,M=RY(a+TAU/k/2)@TR(0,2.05,R*1.0))
        if i%4==1:lit(m,ro(m,[(.30,0),(.28,.05),(0,.07)],(0,0,0),0,14,lambda co,n,t:lerp(C(0x4ad8c0),C(0xf0fffa),sstep(-.2,1,n.y)),M@TR(0,2.72,R*.985+.07)@RX(math.pi/2)));ro(m,[(.38,-.02),(.40,.05),(.30,.09),(.29,.03)],(0,0,0),0xb8863a,16,brs(),M@TR(0,2.72,R*.985+.05)@RX(math.pi/2),caps=False)
        if i%4==3:
            for j in range(4):m.box((.09,.80,.05),irn(0xe0b45a,1.0),bevel=.01,segs=1,M=M@TR(-.33+.17*j,2.74,R*.985+.08))
            m.box((.95,.09,.05),irn(0xe0b45a,1.0),bevel=.01,segs=1,M=M@TR(-.07,2.74,R*.985+.12)@RZ(.52))
    for y,q,t in((.52,1.02,.12),(2.0,1.01,.09),(3.58,1.02,.16)):m.lathe([(R*q-.05,y-t),(R*q+.10,y-t*.8),(R*q+.10,y+t*.8),(R*q-.05,y+t)],48,brs(),caps=False,angle=30)
    m.lathe([(R*1.03,3.74),(R*1.03,3.90),(R*.92,4.02),(R*.62,4.18),(R*.50,4.6),(R*.46,4.62)],48,irn(0xb8863a,1.1),caps=False,angle=25)
    for i in range(8):                                           # gears set into the top
        a=TAU*i/8;G_=TR(4.35*math.sin(a),4.12,4.35*math.cos(a));r=1.0 if i%2 else .72;n=14 if i%2 else 10;pts=[]
        for j in range(n):
            for dd,qq in((-.30,.84),(-.18,1.0),(.18,1.0),(.30,.84)):b=TAU*(j+dd)/n;pts.append((r*qq*math.sin(b),r*qq*math.cos(b)))
        plate(m,pts,0,.16,irn(0x8a94a0 if i%2 else 0xc8963f,1.1),M=G_@RX(-math.pi/2),bevel=.012);ro(m,[(.22,.16),(.22,.30),(.10,.36),(0,.36)],(0,0,0),0,10,brs(),G_)
    for i in range(4):a=TAU*(i+.5)/4;m.tube(spline([V3(2.75*math.sin(a),4.5,2.75*math.cos(a)),V3(3.5*math.sin(a),5.8,3.5*math.cos(a)),V3(3.55*math.sin(a),7.4,3.55*math.cos(a))],5),lambda u:.24-.08*u,8,irn(0xb8863a,1.1),angle=60);ball(m,.30,brs(),M=TR(3.55*math.sin(a),7.4,3.55*math.cos(a)),seg=12,rows=8)
    lit(m,ball2(m,2.55,lambda co,n,t:lerp(C(0x1f8a86),C(0xe0fff8),sstep(-.7,.95,n.y*.7+n.z*.3+.35*noise(co,1.1))),TR(0,7.4,0)))
    for i,(rx,ry,q) in enumerate(((0,0,3.55),(.9,.6,3.95),(1.7,1.4,4.35))):
        M=TR(0,7.4,0)@RY(ry)@RX(rx);m.tube([M@V3(q*math.sin(a),0,q*math.cos(a)) for a in [TAU*j/48 for j in range(49)]],.115,7,irn(0x8a94a0 if i else 0xd8a850,1.2),angle=60);[ball(m,.24 if j%5==4 else .17,brs() if j%5!=4 else irn(0xc83a2a),M=M@TR(q*math.sin(TAU*j/20),0,q*math.cos(TAU*j/20)),seg=8,rows=6) for j in range(20)]
    return m
def ball2(m,r,P,M):m.lathe([(r*math.sin(math.pi*i/14),-r*math.cos(math.pi*i/14)) for i in range(15)],28,P,M=M,angle=70,ao=0);return m.parts[-1][0]
def mk_pillar():
    m=M_('mk_pillar');S=ST(0xe0dcce,.62,1.06,.08);bx(m,(.86,.30,.86),(0,.12,0),0,paint=ST(0xc8c4b4),bev=.04);m.loft([[V3(x*k,y,z*k) for x,z in((-.28,-.28),(.28,-.28),(.28,.28),(-.28,.28))] for y,k in((.25,1.06),(1.7,1.0),(3.18,.94))],S,angle=20,bevel=.045,segs=1);bx(m,(.72,.14,.72),(0,3.24,0),0,paint=ST(0xd0ccbc),bev=.03);bx(m,(.60,.12,.60),(0,3.36,0),0,paint=brs(),bev=.02);[bx(m,(.60,.07,.60),(0,y,0),0,paint=brs(),bev=.012) for y in(.62,2.85)]
    for i in range(4):m.box((.045,.62,.02),flat3(0x3a3a44),bevel=0,M=TR(-.105+.07*i,1.72,.288),ao=0)
    m.box((.36,.045,.02),flat3(0x3a3a44),bevel=0,M=TR(0,1.72,.292)@RZ(.55),ao=0);return m
def mk_beam():
    m=M_('mk_beam');S=ST(0xd8d4c4,.62,1.06,.08);m.loft([[V3(x,y*k,z*k) for y,z in((-.22,-.22),(.22,-.22),(.22,.22),(-.22,.22))] for x,k in((-5.75,.86),(-5.6,1.0),(0,1.06),(5.6,1.0),(5.75,.86))],S,angle=20,bevel=.035,segs=1);[bx(m,(.16,.54,.54),(x,0,0),0,paint=brs(),bev=.02) for x in(-4.6,-1.6,1.6,4.6)];return m
def mk_hall():
    m=M_('mk_hall');MB=lambda c=0xece6d6:ST(c,.66,1.06,.06,1.2)
    for i in range(3):bx(m,(17.2-.6*i,.24,13.2-.6*i),(0,.0+.22*i,.15),0,paint=MB(0xd8d2c0),bev=.03)
    core(m,13.8,8.8,.5,6.9,None,paint=MB(0xe4decc),bev=.05);[m.box((13.9,.14,8.9),MB(0xcac4b2),bevel=.02,segs=1,M=TR(0,y,0)) for y in(2.2,4.0,5.8)]
    for i in range(6):
        for z in(4.75,):x=-6.5+2.6*i;m.lathe([(.66,0),(.68,.16),(.52,.28),(.48,.40),(.40,6.2),(.46,6.35),(.62,6.55),(.62,6.7)],20,MB(0xf4eee0),deform=lambda v,a:V3(v.x*(1-.045*(round(a/TAU*20)%2)*(.4<v.y<6.1)),v.y,v.z*(1-.045*(round(a/TAU*20)%2)*(.4<v.y<6.1))),M=TR(x,.62,z),angle=40,caps=False);bx(m,(1.35,.16,1.35),(x,7.36,z),0,paint=MB(),bev=.03)
    bx(m,(16.5,.55,12.0),(0,7.70,.1),0,paint=MB(0xe0dac8),bev=.04);bx(m,(16.9,.22,12.4),(0,8.06,.1),0,zone=0,paint=zp(.70,1.10,.03),bev=.03);bx(m,(16.4,.26,11.9),(0,8.28,.1),0,paint=MB(0xd0caba),bev=.03)
    for i in range(16):x=-7.5+i;bx(m,(.42,.36,.10),(x,7.72,6.14),0,paint=MB(0xc0baa8),bev=.015)
    for s in(-1,1):
        for z in(-3,-.4,2.2):win(m,RY(s*math.pi/2)@TR(-s*z,4.2,6.92),1.0,2.6,0xb8863a,1,None,1,0,0x9ae8d8,0xf0fffa)
    plate(m,[(-1.5,0),(1.5,0),(1.5,4.4)]+[(1.5*math.cos(a),4.4+1.0*math.sin(a)) for a in [math.pi*i/8 for i in range(1,8)]]+[(-1.5,4.4)],0,.05,lambda co,n,t:lerp(C(0x06060a),C(0x24242e),sstep(5,.4,co.y)),M=TR(0,.62,4.42),bevel=0,ao=0)
    for s in(-1,1):bx(m,(.42,4.5,.42),(s*1.75,2.85,4.55),0,zone=0,paint=zp(.72,1.12,.03),bev=.04)
    m.tube([V3(1.72*math.cos(a),5.05+1.18*math.sin(a),4.55) for a in [math.pi*i/12 for i in range(13)]],.22,8,zp(.72,1.12,.03),zone=0,angle=50);return m
def mk_bay():        # a raised bay over the hall: one, two or three of them tell the halls apart. Stands at nought, 2.1 m high (stretch it)
    m=M_('mk_bay');MB=ST(0xe4decc,.66,1.06,.06,1.2);bx(m,(3.9,2.1,9.6),(0,1.05,0),0,paint=MB,bev=.05);bx(m,(4.2,.36,10.0),(0,2.12,0),0,zone=0,paint=zp(.70,1.12,.03),bev=.04);bx(m,(3.6,.14,9.4),(0,2.36,0),0,paint=ST(0xd0caba),bev=.03)
    for s in(-1,1):[win(m,RY(s*math.pi/2)@TR(-s*z,1.1,1.95),.8,1.1,0xb8863a,1,None,1,0,0x9ae8d8,0xf0fffa) for z in(-3,0,3)]
    bx(m,(.50,1.55,.16),(0,1.02,4.88),0,paint=brs(),bev=.03);return m
def mk_tally():
    m=M_('mk_tally');S=ST(0xb8b2a2,.62,1.08,.10);bx(m,(2.7,.26,1.0),(0,.08,0),0,paint=ST(0x9a9486),bev=.03);m.loft([[V3(x*k,y,z) for x,z in((-1.08,-.27),(1.08,-.27),(1.08,.27),(-1.08,.27))] for y,k in((.2,1.0),(2.3,.97),(2.55,.86))],S,angle=20,bevel=.05,segs=1);bx(m,(2.0,.12,.60),(0,2.60,0),0,paint=brs(),bev=.02)
    for i in range(4):x=-.60+.40*i;m.box((.19,1.42,.03),ST(0x8f897a),bevel=.012,segs=1,M=TR(x,1.43,.268));m.box((.115,1.32,.02),flat3(0x26262e),bevel=0,M=TR(x,1.43,.280),ao=0)
    return m
def mk_stone():
    m=M_('mk_stone');M=RX(-.12);S=ST(0xc4c2b6,.62,1.08,.10);bx(m,(1.8,.22,.75),(0,.06,0),0,paint=ST(0x9a988c),bev=.03);pts=[(-.75,0),(.75,0),(.75,1.55)]+[(.75*math.cos(a),1.55+.38*math.sin(a)) for a in [math.pi*i/8 for i in range(1,8)]]+[(-.75,1.55)];plate(m,pts,-.17,.17,S,M=M@TR(0,.08,0),bevel=.03);plate(m,[(-.52,.40),(.52,.40),(.52,1.50),(-.52,1.50)],.168,.178,lambda co,n,t:C(0x3a4a5a)*lerp(.8,1.1,sstep(.3,1.6,co.y)),M=M@TR(0,.08,0),bevel=0,ao=0)
    [m.box((w,.040,.006),flat3(0xd8d4c0),bevel=0,M=M@TR(-.40+w/2,1.46-.12*i,.182),ao=0) for i,w in enumerate((.50,.80,.72,.80,.64,.78,.30))];m.tube([M@V3(x,y,.19) for x,y in((-.58,.42),(.58,.42),(.58,1.64),(-.58,1.64),(-.58,.42))],.026,5,brs(),angle=50);return m
def mk_abacus():       # frame four paces to each side of the middle; the rods carry no beads: those are mk_bead
    m=M_('mk_abacus')
    for s in(-1,1):tb(m,[(s*4,-.1,0),(s*4,3,0),(s*4,6.1,0)],.25,0x7a5636,10,2);ro(m,[(.34,0),(.36,.10),(.27,.16)],(s*4,.0,0),0,12,brs(),caps=False);ro(m,[(.27,0),(.33,.06),(.12,.30),(.16,.42),(0,.62)],(s*4,6.05,0),0,10,brs())
    for y in(1.6,3.3,5.0):tb(m,[(-4,y,0),(4,y,0)],.062,0x4a4a52,8,1,irn(0x5a5a64));[ro(m,[(.30,-.13),(.30,.13)],(s*4,y,0),0,12,brs(),caps=False) for s in(-1,1)]
    tb(m,[(-4.2,6.0,0),(4.2,6.0,0)],.13,0x6a4a30,8,1);return m
def mk_bead():
    m=M_('mk_bead');m.lathe([(.10,-.36),(.26,-.35),(.42,-.17),(.46,0),(.42,.17),(.26,.35),(.10,.36)],16,zp(.60,1.20,.04),zone=0,M=RZ(math.pi/2),angle=50);[m.lathe([(.445,-.03+y),(.468,-.03+y),(.468,.03+y),(.445,.03+y)],16,brs(),M=RZ(math.pi/2),angle=40,caps=False) for y in(0,)];return m
def mk_papers():       # a stack a metre high; stretch it
    m=M_('mk_papers');rn=random.Random(4);y=0
    for i in range(9):h=rn.uniform(.08,.14);q=rn.uniform(-.12,.12);c=vr(PAPER,.05);bx(m,(.86,h-.008,1.16),(rn.uniform(-.03,.03),y+h/2,rn.uniform(-.03,.03)),c,RY(q),paint=lambda co,n,t,c=c:C(c)*lerp(.72,1.04,sstep(-.4,.9,n.y))*(1-.10*(math.sin(co.y*260)>.2)*(abs(n.y)<.5)),bev=.006);y+=h
    m.box((.92,.03,1.22),wd(0x7a3a2a),bevel=.006,segs=1,M=TR(0,y+.01,0)@RY(.06));tb(m,[(-.45,y+.03,0),(0,y+.045,0),(.45,y+.03,0)],.014,0x8a2a2a,5,1);return m
def mk_desk():
    m=M_('mk_desk');O=0x7a5030
    for s in(-1,1):
        bx(m,(1.15,.92,1.45),(s*1.55,.52,0),O,paint=wd(0x6a442a),bev=.02);[bx(m,(1.0,.24,.05),(s*1.55,.24+.29*i,.735),vr(0x8a5c38,.08),bev=.015) for i in range(3)];[ball(m,.038,brs(),M=TR(s*1.55,.24+.29*i,.79),seg=8,rows=5) for i in range(3)];bx(m,(1.25,.10,1.55),(s*1.55,.05,0),0x4a3020,bev=.02)
    bx(m,(4.6,.14,1.75),(0,1.05,0),0x8a5c38,bev=.03);bx(m,(1.9,.70,.05),(0,.66,-.55),0x6a442a,bev=.01);M=TR(0,1.13,.05)@RX(.06)
    m.box((2.55,.07,1.36),wd(0x3a2a4a),bevel=.015,segs=1,M=M@TR(0,.03,0))
    for s in(-1,1):m.loft([[M@V3(s*x,y,z) for x,y in((.02,.10),(.25,.27),(.7,.25),(1.18,.13),(1.18,.07),(.02,.07))][::s] for z in(-.62,.62)],lambda co,n,t:C(PAPER)*lerp(.74,1.05,sstep(-.4,.9,n.y)),angle=30);[m.box((.72,.010,.020),flat3(0x4a5a7a),bevel=0,M=M@TR(s*.62,.262-.02*0,-.44+.125*i)@RZ(-s*.10),ao=0) for i in range(8)]
    m.box((.06,.01,1.6),flat3(0xb83a2a),bevel=0,M=M@TR(.10,.215,.10),ao=0);tb(m,[(1.95,1.12,-.35),(1.95,1.95,-.35),(1.80,2.30,-.30)],.035,IR,7,3,irn());lit(m,ball2(m,.21,lambda co,n,t:lerp(C(0x3ac8b0),C(0xf4fffc),sstep(-.7,.8,n.y)),TR(1.78,2.42,-.30)));ro(m,[(.17,0),(.18,.03),(.05,.07)],(1.95,1.12,-.35),0,12,brs())
    ro(m,[(.09,0),(.10,.04),(.08,.13),(.05,.14)],(-1.62,1.12,.25),0x2a3a5a,10);tb(m,[(-1.62,1.22,.25),(-1.50,1.52,.18),(-1.30,1.78,.10)],lambda u:.010+.018*math.sin(math.pi*u),PAPER,5,4);bx(m,(.34,.09,.26),(-1.9,1.17,-.35),PAPER,RY(.3),paint=lambda co,n,t:C(PAPER)*lerp(.7,1.04,sstep(-.4,.9,n.y)),bev=.005);return m
def fl_standard():       # stands to either side of the door of a town's great house: the banner takes the colour of its roof
    m=M_('fl_standard');bx(m,(.62,.30,.62),(0,.10,0),0x8f897c,paint=ST(0x9a9488),bev=.05);tb(m,[(0,.2,0),(.02,3.4,0),(0,7.0,0)],lambda u:.085-.03*u,0x6a4630,8,3)
    for y in(.5,2.6,5.0,6.3):ro(m,[(.09,-.07),(.12,-.04),(.12,.04),(.09,.07)],(0,y,0),GOLD,9,brs(),caps=False)
    ro(m,[(.09,0),(.17,.05),(.17,.16),(.07,.24),(.13,.36),(.14,.48),(.05,.62),(0,.98)],(0,6.95,0),GOLD,10,irn(GOLD,1.2));tb(m,[(-.62,6.55,.10),(0,6.62,.12),(.62,6.55,.10)],.045,0x6a4630,7,3);[ball(m,.075,brs(),M=TR(s*.64,6.55,.10),seg=8,rows=5) for s in(-1,1)]
    for f in(0,1):
        R=[]
        for j in range(10):u=j/9;R.append([V3(x*(.52-.03*u),6.50-3.7*u-(.34*(1-abs(x))*-1 if j==9 else 0),.14+.16*math.sin(u*5+x*.8)*u-(.02 if f else 0)) for x in(-1,-.5,0,.5,1)])
        ob=m.loft(R,zp(.70,1.14,.03),closed=False,caps=False,zone=1,angle=60) or m.parts[-1][0];ob=m.parts[-1][0];d=V3(0,0,-1 if f else 1)
        if sum(p.normal.dot(d)*p.area for p in ob.data.polygons)<0:ob.data.flip_normals()
    for x in(-.5,.5):m.tube([V3(x*(1-.06*u)*1.0,6.50-3.7*u,.155+.16*math.sin(u*5+x*1.6)*u) for u in [k/9 for k in range(10)]],.028,5,irn(GOLD,1.2),angle=60)
    ro(m,[(.21,0),(.19,.03),(0,.045)],(0,5.35,.30),GOLD,14,irn(GOLD,1.2),RX(math.pi/2));[tb(m,[(s*.5,6.5,.12),(s*.36,6.66,.05),(0,6.72,.0)],.012,CRM,4,2) for s in(-1,1)];return m
