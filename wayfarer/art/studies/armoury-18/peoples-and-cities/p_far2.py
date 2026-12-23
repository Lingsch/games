# What grows in the Far Lands, and what stands at the roadside there (Build 16.39). From plant() and build() in js/farland.js.
from p_far import *
from p_delve import d_lectern as _lect
from p_kit import lit
def stir(m,k):                                           # every part from the k-th on moves with the wind (zone 252)
    for p in m.parts[k:]:lit(m,p[0],252)
def tuft(m,x,y,z,s,c0,c1,sq=.78,seed=1,seg=13,rows=8):       # a ball of leaves: rough edge, light on top
    k_=len(m.parts);m.lathe([(s*math.sin(math.pi*i/rows),-s*sq*math.cos(math.pi*i/rows)) for i in range(rows+1)],seg,lambda co,n,t:lerp(C(c0),C(c1),sstep(-.5,.9,n.y))*(1+.15*noise(co,1.8)),M=TR(x,y,z),deform=lambda v,a:v*(1+.12*math.sin(a*4+v.y*2.1+seed)+.06*math.sin(a*9+seed)),angle=46)
    stir(m,k_)
def trunk(m,P,r0,r1,c0=0x4a3222,c1=0x9a7048,seg=9,k=4):m.tube(spline([V3(*p) for p in P],k),lambda u:lerp(r0,r1,u)*(1+.35*max(0,1-u*7)),seg,lambda co,n,t:lerp(C(c0),C(c1),sstep(-.7,.9,n.z*.4+n.y*.5+.2))*(1+.14*noise(co,5)),angle=60)
def fp_pine():
    m=M_('fp_pine');trunk(m,[(0,-.1,0),(.02,1.2,0),(0,2.4,0)],.20,.12);k=16;k_=len(m.parts)
    for r,(y,R,H,c0,c1) in enumerate(((1.05,1.28,1.25,0x1f4a30,0x4a9058),(1.80,1.06,1.15,0x235236,0x569a60),(2.55,.80,1.05,0x28583a,0x62a468),(3.25,.52,1.15,0x2d6040,0x70b074))):
        ring=lambda q,yy,j,ph:[V3(q*(1 if i%2 else .74)*math.sin(TAU*i/k+ph),yy-(j if i%2 else 0),q*(1 if i%2 else .74)*math.cos(TAU*i/k+ph)) for i in range(k)]
        ph=r*.4;m.loft([ring(R*.30,y+.10,0,ph),ring(R,y,.22,ph),ring(R*.60,y+H*.42,.08,ph),ring(R*.10,y+H,0,ph)],lambda co,n,t,c0=c0,c1=c1,y=y,H=H:lerp(C(c0),C(c1),sstep(-.5,.8,n.y)*.7+.3*sstep(y,y+H,co.y)),angle=34)
    stir(m,k_);return m
def fp_oak():
    m=M_('fp_oak');trunk(m,[(0,-.1,0),(.05,.9,.02),(-.02,1.9,0),(.05,2.6,0)],.30,.17);trunk(m,[(.02,1.6,0),(.55,2.2,.2),(.95,2.7,.3)],.11,.06,seg=6,k=2);trunk(m,[(0,1.7,0),(-.5,2.3,-.2),(-.85,2.8,-.2)],.11,.06,seg=6,k=2)
    for i,(x,y,z,s) in enumerate(((0,3.25,0,1.22),(.98,2.98,.32,.84),(-.96,3.02,-.18,.88),(.20,2.85,.92,.78),(-.10,2.90,-.95,.78),(.32,3.95,.10,.74))):tuft(m,x,y,z,s,0x2f6a2a,0x9ad05c,seed=i*1.7)
    return m
def fp_palm():
    m=M_('fp_palm');Q=spline([V3(0,-.1,0),V3(.10,1.1,0),V3(.32,2.3,0),V3(.62,3.45,0)],4);n=len(Q)
    m.tube(Q,lambda u:(.175-.06*u)*(1+.12*(int(u*16)%2)),9,lambda co,nn,t:lerp(C(0x7a5a38),C(0xc8a470),sstep(-.6,.9,nn.z*.5+nn.y*.6+.2))*(1.0 if (t//1000)%2 else .82),ringtag=True,angle=50);T=V3(.62,3.45,0);k_=len(m.parts)
    for i in range(10):
        a=TAU*i/10+.2*(i%2);L=1.75 if i%2 else 1.45;up=.42 if i%2 else .62;M=TR(*T)@RY(a);k=11;R=[]
        for j in range(k):u=j/(k-1);w=.30*math.sin(math.pi*min(1,.10+u*.88))*(1 if j%2 else .55);c=V3(0,up*math.sin(u*2.3)-.75*u*u,L*u);R.append([M@(c+V3(-w,-w*.45,-.10*(j%2))),M@(c+V3(0,.02,0)),M@(c+V3(w,-w*.45,-.10*(j%2))),M@(c+V3(0,-.006,0))])
        m.loft(R,lambda co,nn,t:lerp(C(0x2a7a34),C(0xa8e068),sstep(-.4,.9,nn.y))*(.90 if t in(2,3) else 1),angle=40)
    for a in(.3,1.9,3.6):ball(m,.12,lambda co,n,t:C(0x6a4426)*lerp(.6,1.4,sstep(-.6,.9,n.y+n.z*.3)),M=TR(T.x+.15*math.sin(a),T.y-.14,T.z+.15*math.cos(a)),seg=9,rows=6)
    stir(m,k_);return m
def ribbed(m,P,r,n=9,c0=0x2f6f3e,c1=0x86c47c,k=5):
    Q=spline([V3(*p) for p in P],k);up=None;R=[]
    for i,p in enumerate(Q):
        t=(Q[min(i+1,len(Q)-1)]-Q[max(0,i-1)]).normalized();up=up or t.orthogonal().normalized();up=(up-t*up.dot(t)).normalized();sd=t.cross(up);u=i/(len(Q)-1);q=r*(1 if u<.86 else math.sqrt(max(0,1-((u-.86)/.145)**2)))*(.86+.14*min(1,u*6));R.append([p+(up*math.cos(TAU*j/(n*2))+sd*math.sin(TAU*j/(n*2)))*q*(1 if j%2 else .80) for j in range(n*2)])
    m.loft(R,lambda co,nn,t:lerp(C(c0),C(c1),sstep(-.6,.9,nn.y*.6+nn.z*.4))*(1.12 if t%2 else .90),angle=60)
def fp_cactus():
    m=M_('fp_cactus');ribbed(m,[(0,-.1,0),(.02,1.1,0),(0,2.45,0)],.25);ribbed(m,[(.16,1.05,0),(.52,1.10,.02),(.62,1.38,.02),(.60,2.0,.02)],.140,7);ribbed(m,[(-.16,.80,0),(-.44,.84,0),(-.52,1.05,0),(-.50,1.55,0)],.120,7)
    for x,y in((0,2.45),(.60,2.0)):[lf(m,(x,y,0),(math.sin(q),.6,math.cos(q)),(0,1,0),.16,.06,0xe84a8a,0xffb0d0) for q in [TAU*k/6 for k in range(6)]]
    for x,z,s,i in((.35,.25,.13,1),(-.30,.22,.10,2)):rocky(m,(x,-.02,z),(s,s*.7,s*.9),0xb08a62,i,7,4)
    return m
def fp_shroom():
    m=M_('fp_shroom')
    for x,z,h,r,s in((0,0,2.0,1.25,1),(1.05,.35,.95,.55,2),(-.85,.55,.70,.42,3)):
        m.lathe([(0,-.05),(r*.26,-.02),(r*.17,h*.25),(r*.13,h*.7),(r*.17,h)],12,lambda co,n,t:lerp(C(0xb8a890),C(0xfff4e0),sstep(-.6,.9,n.z*.4+n.y*.3+.3)),M=TR(x,0,z),angle=60);m.lathe([(r*.15,h-.02),(r*.70,h-.08),(r*.97,h-.02)],28,lambda co,n,t:C(0xe8c8f0)*(.9 if int(math.atan2(co.x-x,co.z-z)/TAU*56)%2 else .68),M=TR(x,0,z),caps=False,angle=30)
        lit(m,m.lathe([(r*.96,h-.02),(r*1.02,h+.05),(r*.92,h+.24*r),(r*.62,h+.46*r),(r*.28,h+.56*r),(0,h+.58*r)],24,lambda co,n,t,h=h,r=r:lerp(C(0x6a3a9a),C(0xe8b8ff),sstep(-.1,1,(co.y-h)/(r*.6))),M=TR(x,0,z),angle=60))
        for k in range(6):a=k*1.05+s;q=.62 if k%2 else .40;ball(m,r*.10,flat3(0xfff4ff),M=TR(x+r*q*math.sin(a),h+r*(.50 if q<.5 else .40),z+r*q*math.cos(a)),seg=7,rows=4,sq=(1,.5,1))
    return m
def fp_crystal():
    m=M_('fp_crystal')
    for x,z,h,r,tx,tz in((0,0,2.0,.26,.03,.02),(.42,.18,1.35,.20,-.30,.14),(-.40,.12,1.5,.21,.26,.10),(.12,.46,.95,.15,-.08,.36),(-.14,-.38,1.1,.17,.08,-.30),(.66,-.20,.62,.12,-.42,-.10)):lit(m,ro(m,[(0,-.05),(r*.72,-.05),(r,h*.24),(r*.86,h*.72),(0,h)],(x,0,z),0x60b0d0,6,lambda co,n,t:lerp(C(0x3a8ac8),C(0xe8ffff),sstep(-.7,.9,n.x*-.4+n.y*.5+n.z*.6)),RZ(tx)@RX(tz),angle=12))
    for x,z,s,i in((.30,.40,.17,1),(-.42,.30,.15,2),(.10,-.30,.19,3)):rocky(m,(x,-.04,z),(s,s*.6,s*.9),0x5a6a7a,i,7,4)
    return m
def fp_dead():
    m=M_('fp_dead');K=(0x3a302a,0x8a7a68);trunk(m,[(0,-.1,0),(.10,.8,.04),(-.04,1.7,0),(.12,2.5,.06),(.02,3.1,0)],.26,.05,*K,seg=8)
    for P,r in(([(.0,1.5,0),(.45,1.95,.05),(.62,2.45,0),(.98,2.75,.1)],.10),([(-.02,1.75,0),(-.42,2.05,.12),(-.52,2.5,.1),(-.86,2.72,.3)],.09),([(.08,2.3,.04),(.30,2.62,-.25),(.24,2.98,-.4)],.06),([(.55,2.25,.02),(.92,2.20,.2)],.045),([(-.46,2.25,.1),(-.82,2.15,-.05)],.045),([(.02,1.0,.02),(-.25,1.22,.3),(-.30,1.45,.45)],.06)):trunk(m,P,r,.018,*K,seg=6,k=3)
    for a in(.4,2.2,4.1,5.3):trunk(m,[(0,.18,0),(.30*math.sin(a),.05,.30*math.cos(a)),(.55*math.sin(a),-.06,.55*math.cos(a))],.09,.03,*K,seg=6,k=2)
    return m
def fp_bamboo():
    m=M_('fp_bamboo');rn=random.Random(3)
    for i in range(7):
        a=i*2.4;q=.12+.09*i*.8;x,z=q*math.sin(a),q*math.cos(a);H=3.1+rn.uniform(0,1.4);lx,lz=.28*math.sin(a),.28*math.cos(a);n=round(H/.42);Q=[V3(x+lx*(j/n)**2,H*j/n-.05,z+lz*(j/n)**2) for j in range(n+1)]
        for p,q_ in zip(Q,Q[1:]):m.tube([p+(q_-p)*t for t in(0,.06,.94,1)],lambda u:.052 if .03<u<.97 else .064,7,lambda co,nn,t:lerp(C(0x4a8a38),C(0xb8dc78),sstep(-.6,.9,nn.z*.5+nn.y*.3+.2)),angle=50,ao=.6)
        for j in range(3,n+1):
            for s in range(2):b=a+j*1.9+s*2.6;lf(m,tuple(Q[j]),(math.sin(b),.10,math.cos(b)),(0,1,0),.46,.050,0x3a7a2e,0xa8dc68)
    stir(m,0);return m
def fp_reed():
    m=M_('fp_reed');rn=random.Random(4)
    for i in range(16):a=i*2.4;q=.10*math.sqrt(i);x,z=q*math.sin(a),q*math.cos(a);H=rn.uniform(.8,1.5);b=rn.random()*TAU;m.loft([[V3(x+s*w*math.cos(b)+.24*u*u*math.sin(a),H*u,z-s*w*math.sin(b)+.24*u*u*math.cos(a)) for s in(-1,1)]+[V3(x+.24*u*u*math.sin(a)+.004,H*u,z+.24*u*u*math.cos(a)+.004)] for u,w in((0,.022),(.5,.026),(1,.002))],lambda co,n,t:lerp(C(0x4a6a2c),C(0xc0d080),sstep(0,1.3,co.y)),angle=60)
    for i in range(5):a=i*1.35+.4;x,z=.24*math.sin(a),.24*math.cos(a);H=1.35+.12*(i%3);tb(m,[(x,0,z),(x*1.2,H,z*1.2)],.012,0x8a9a50,5,1);ro(m,[(0,0),(.034,.02),(.038,.22),(.030,.26),(.006,.27),(.005,.36),(0,.36)],(x*1.2,H-.26,z*1.2),0x6a4022,7)
    stir(m,0);return m
def fp_ice():
    m=M_('fp_ice');P=lambda co,n,t:lerp(C(0x5aa8d0),C(0xf8ffff),sstep(-.6,.9,n.y*.5+n.z*.4-n.x*.3))
    for x,z,h,r,tx,tz in((0,0,2.7,.40,.02,.03),(.50,.16,1.7,.28,-.22,.10),(-.42,.20,1.45,.26,.24,.12),(.12,-.40,1.2,.22,.0,-.26),(-.20,.55,.8,.17,.10,.36),(.78,-.12,.72,.15,-.4,0)):ro(m,[(0,-.05),(r,-.05),(r*.86,h*.30),(r*.52,h*.68),(0,h)],(x,0,z),0,6,P,RZ(tx)@RX(tz),angle=12)
    m.lathe([(0,0),(1.05,0),(.80,.09),(.4,.16),(0,.18)],16,lambda co,n,t:C(0xf4fbff)*lerp(.72,1.04,sstep(-.2,.9,n.y)),deform=lambda v,a:v*(1+.12*math.sin(a*3)),angle=60);return m
def fp_giant():
    m=M_('fp_giant');K=(0x3f2a1c,0x94683f);m.lathe([(0,-.2),(1.55,-.2),(1.10,.35),(.86,1.2),(.72,3.0),(.66,5.0),(.80,6.6),(0,6.8)],18,lambda co,n,t:lerp(C(K[0]),C(K[1]),sstep(-.7,.9,n.z*.4+n.y*.5+.25))*(1+.18*math.sin(math.atan2(co.x,co.z)*9+co.y*.8)),deform=lambda v,a:V3(v.x*(1+.20*math.sin(a*5)**2*max(0,1-v.y/1.4)),v.y,v.z*(1+.20*math.sin(a*5)**2*max(0,1-v.y/1.4))),angle=60)
    for a,L in((.5,2.6),(2.5,2.4),(4.4,2.7)):trunk(m,[(.3*math.sin(a),4.9,.3*math.cos(a)),(L*.55*math.sin(a),6.2,L*.55*math.cos(a)),(L*math.sin(a),7.0,L*math.cos(a))],.34,.14,*K,seg=8,k=3)
    for i,(x,y,z,s) in enumerate(((0,8.6,0,2.9),(2.3,7.8,1.0,2.0),(-2.2,7.9,.8,2.1),(.3,7.7,-2.4,2.0),(-.4,7.6,2.4,1.9),(1.0,10.1,.3,1.8),(-1.1,9.9,-.5,1.7))):tuft(m,x,y,z,s,0x23552a,0x84c258,.72,i*1.3,14,8)
    return m
def fp_gear():
    m=M_('fp_gear');P=irn(0xa87a34,1.2);R=1.15;n=14;pts=[]
    for i in range(n):
        for dd,qq in((-.30,.84),(-.18,1.0),(.18,1.0),(.30,.84)):a=TAU*(i+dd)/n;pts.append((R*qq*math.sin(a),R*qq*math.cos(a)))
    M=TR(0,.72,0)@RY(.3)@RX(.26)@RZ(.2);k=len(pts);I=[(R*.60*math.sin(TAU*(i-.30*4)/k),R*.60*math.cos(TAU*(i-.30*4)/k)) for i in range(k)];V=[V3(x,y,z) for z in(-.12,.12) for L in(pts,I) for x,y in L];F=[]
    for i in range(k):j=(i+1)%k;F+=[(2*k+i,2*k+j,3*k+j,3*k+i),(j,i,k+i,k+j),(i,j,2*k+j,2*k+i),(k+j,k+i,3*k+i,3*k+j)]
    m.mesh(V,F,lambda co,nn,t:lerp(P(co,nn,t),C(0x5a8a78)*lerp(.6,1.1,sstep(-.5,.9,nn.y)),.75*sstep(.15,.6,noise(co,2)+.2)),M=M,angle=30)
    for i in range(5):a=TAU*i/5;m.tube([M@V3(q*math.sin(a),q*math.cos(a),0) for q in(.12,R*.66)],.085,7,P,angle=50)
    ro(m,[(0,-.20),(.20,-.20),(.24,-.14),(.24,.14),(.20,.20),(0,.20)],(0,0,0),0,12,brs(),M@RX(math.pi/2));tb(m,[(-1.0,-.1,.55),(-.9,.45,.6),(-.5,.62,.75),(.2,.55,.9),(.5,-.1,.95)],.09,0x7a5a3a,8,4,irn(0x8a5a34));rocky(m,(.6,-.06,.35),(.34,.2,.3),0x8a7a5a,3,7,4);rocky(m,(-.55,-.06,-.25),(.40,.22,.32),0x8a7a5a,5,7,4);return m
def fp_thorn():
    m=M_('fp_thorn');rn=random.Random(5)
    for i in range(9):
        a=TAU*i/9+rn.uniform(-.2,.2);L=rn.uniform(.9,1.35);H=rn.uniform(.55,.95);Q=spline([V3(.08*math.sin(a),-.03,.08*math.cos(a)),V3(L*.35*math.sin(a+.2),H,L*.35*math.cos(a+.2)),V3(L*.80*math.sin(a),H*.75,L*.80*math.cos(a)),V3(L*math.sin(a),.02,L*math.cos(a))],4);m.tube(Q,lambda u:.050-.026*u,6,lambda co,n,t:lerp(C(0x4a3a24),C(0x9a8a50),sstep(-.6,.9,n.y)),angle=60)
        for j in range(1,len(Q)-1):
            p=Q[j];b=rn.random()*TAU;d=V3(math.sin(b),.7,math.cos(b)).normalized();ro(m,[(.020,-.01),(0,.13)],tuple(p),0xe0d4b0,4,flat3(0xd8c898),V3(0,1,0).rotation_difference(d).to_matrix().to_4x4())
            if j%2:[lf(m,tuple(p),(math.sin(b+q),.3,math.cos(b+q)),(0,1,0),.19,.065,0x4a6a2a,0xa8b858) for q in(1.5,4.4)]
            if j%4==2:ball(m,.048,lambda co,n,t:C(0xb82a4a)*lerp(.6,1.4,sstep(-.4,.9,n.y+n.z*.4)),M=TR(p.x,p.y-.06,p.z),seg=7,rows=5)
    return m
def fp_rock():
    m=M_('fp_rock');c=C(vr(0x9a9688,.04))
    def moss(co,n,t):
        q=c*lerp(.60,1.18,sstep(-.75,.95,n.y*.75+n.z*.25))*(1+.13*noise(co,2.6));g=sstep(.55,.88,n.y+.30*noise(co,2.1))
        return lerp(q,lerp(C(0x4c6e38),C(0x9cc068),sstep(.3,1,n.y))*(1+.16*noise(co,6)),g)
    for i,(x,z,s,k) in enumerate(((0,0,.82,.70),(.72,.26,.44,.8),(-.62,.34,.38,.7),(.18,.70,.27,.75),(-.30,-.55,.33,.8))):rocky(m,(x,-.08,z),(s*1.15,s*k*.86,s),vr(0x9a9688,.08),i+4,11 if i==0 else 9,7 if i==0 else 6,k=.26,paint=moss if i==0 else None)
    return m
def fl_cairn():
    m=M_('fl_cairn')
    for i,(y,s) in enumerate(((0,.62),(.52,.46),(.90,.34),(1.18,.22))):rocky(m,(.03*math.sin(i*2),y-.04,.03*math.cos(i)),(s,s*.52,s*.9),vr(0x8f8a80,.08),i+2,9,5,k=.14)
    for x,z,s,i in((.62,.25,.18,1),(-.55,.35,.16,2),(.10,.66,.14,3)):rocky(m,(x,-.03,z),(s,s*.7,s*.9),0x8a867c,i,7,4)
    tb(m,[(1.2,-.05,0),(1.21,.8,0),(1.2,1.86,0)],.055,DK,8,2);M=TR(1.2,1.50,.07)@RZ(-.04);plate(m,[(-.54,-.24),(.44,-.24),(.60,0),(.44,.24),(-.54,.24),(-.48,.06)],-.022,.022,wd(LTW),M=M,bevel=.008);[m.box((w,.028,.004),flat3(0x5a3a24),bevel=0,M=M@TR(-.04,.09-.09*k,.024),ao=0) for k,w in enumerate((.70,.56,.64))];return m
def fl_deep():
    m=M_('fl_deep');rn=random.Random(6);ST=lambda c:stn(c,.52,1.14,.2,1.6);core(m,6.6,4.3,-.2,4.0,None,paint=ST(0x4a4c58),bev=.1) if 0 else m.box((6.4,4.5,1.7),ST(0x4a4c58),bevel=0,M=TR(0,2.15,-1.1))
    for r in range(7):
        for i in range(8):
            x=-3.45+6.9*(i+.5)/8+(.22 if r%2 else -.10);y=.33+.66*r
            if abs(x)<1.70 and y<3.7:continue
            rocky(m,(x,y-.36,-.30-.10*abs(x)*.3),(.52,.40,.34),vr(0x6a6e7c,.16),r*9+i,8,5,k=.13,flatb=0) if abs(x)<3.3+.2*rn.random() and y<4.4+.5*rn.random() else None
    for s in(-1,1):
        for r in range(4):rocky(m,(s*3.2,.33+.98*r-.36,-1.2),(.40,.52,.95),vr(0x6a6e7c,.16),r+s*7,8,5,k=.13,flatb=0)
        for i in range(6):c=vr(0x8a8e9c,.12);bx(m,(.66 if i%2 else .56,.60,.66),(s*1.72,.30+.62*i,.18),c,paint=ST(c),bev=.045)
        bx(m,(.90,.20,.84),(s*1.72,3.80,.20),0x9a9eac,paint=ST(0x9a9eac),bev=.04)
    n=7
    for i in range(n):a0=math.pi*(i/n-.5);a1=math.pi*((i+1)/n-.5);k=vr(0x92969f,.12) if i!=3 else 0xb0b4c0;m.loft([[V3(q*math.sin(a),3.05+q*.92*math.cos(a),z) for q,a in((1.42,a0+.02),(1.42,a1-.02),(2.0+(.16 if i==3 else 0),a1-.02),(2.0+(.16 if i==3 else 0),a0+.02))] for z in(-.15,.52+(.08 if i==3 else 0))],ST(k),angle=30,bevel=.035,segs=1)
    pts=[(-1.44,0),(1.44,0),(1.44,3.05)]+[(1.44*math.sin(a),3.05+1.32*math.cos(a)) for a in [math.pi/2-math.pi*i/10 for i in range(1,10)]]+[(-1.44,3.05)];m.loft([[V3(x,y,z) for x,y in pts] for z in(-.26,-.20)],lambda co,n,t:lerp(C(0x05050a),C(0x1c1a28),sstep(2.0,.0,co.y)),angle=20,ao=0)
    for i in range(4):bx(m,(2.9-.12*i,.16,.44),(0,.06-.10*i+.04,.62-.34*i),0x7a7e8c,paint=ST(0x7a7e8c),bev=.03) if i<2 else None
    skull(m,(0,4.28,.62),2.6,None,0xd8d0bc)
    for s in(-1,1):tb(m,[(s*1.72,3.20,.50),(s*1.72,3.18,.86)],.040,IR,6,1,irn());ro(m,[(0,0),(.10,.02),(.20,.12),(.23,.20),(.19,.20),(0,.14)],(s*1.72,3.18,.92),IR,10,irn());flame(m,(s*1.72,3.32,.92),1.6,3,3+s)
    for x,z,s,i in((-2.6,.6,.36,1),(2.7,.5,.42,2),(-3.3,.1,.30,3),(2.2,1.0,.22,4),(3.4,-.2,.5,5)):rocky(m,(x,-.08,z),(s,s*.7,s*.9),vr(0x6a6e7c,.1),i+12,8,5)
    for x in(-2.3,2.4,-1.0,.9):[lf(m,(x+rn.uniform(-.4,.4),4.3-.24*k,.10+.1*rn.random()),(rn.uniform(-1,1),-.7,.7),(0,.5,.8),.30,.09,0x2f6a34,0x86c050) for k in range(7)]
    return m
def fl_way():
    m=M_('fl_way');rn=random.Random(3);n=7
    for i in range(n):a0=TAU*i/n;a1=a0+TAU/n-.06;c=vr(0x969aaa,.08);m.loft([[V3(q*math.sin(a),y,q*math.cos(a)) for q,y in((.42,-.05),(1.05,-.05),(1.0,.14),(.42,.18))] for a in(a0,(a0+a1)/2,a1)],stn(c),angle=30,bevel=.022,segs=1)
    m.loft([[V3(q*math.sin(TAU*(i+.5)/6),y,q*math.cos(TAU*(i+.5)/6)) for i in range(6)] for y,q in((.05,.62),(.40,.54),(1.7,.40),(2.2,.42),(2.36,.50),(2.46,.48))],lambda co,nn,t:C(0x8f95a8)*lerp(.60,1.14,sstep(-.9,.95,nn.y*.8+nn.z*.35))*(1+.12*noise(co,3)),angle=20,bevel=.028,segs=1)
    for f in range(3):
        M=RY(TAU*f/3);z=lambda y:.54*math.cos(math.pi/6)*lerp(1,.76,(y-.4)/1.3)+.012;G=lambda P,r=.015:lit(m,tb2(m,[M@V3(x,y,z(y)) for x,y in P],r,0x9affd8));G([(.13*math.sin(a),1.42+.13*math.cos(a)) for a in [TAU*i/14 for i in range(15)]]);G([(0,1.24),(0,.72)]);[G([(-.09,y+.05),(0,y),(.09,y+.05)],.012) for y in(1.08,.90)]
    for i in range(3):a=TAU*i/3+.5;m.tube([V3(q*math.sin(a),y,q*math.cos(a)) for q,y in((.36,2.40),(.42,2.66),(.24,2.98))],.028,6,brs(),angle=60)
    lit(m,ro(m,[(0,0),(.20,.20),(.26,.38),(.16,.62),(0,.84)],(0,2.46,0),0x7affc8,6,lambda co,nn,t:lerp(C(0x2ac890),C(0xeafff4),sstep(-.6,.9,nn.y*.5+nn.z*.5-nn.x*.3)),angle=12));return m
def fl_book():
    m=_lect();m.name='fl_book';return m
